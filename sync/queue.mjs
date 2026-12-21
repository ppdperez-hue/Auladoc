import { seal, open, confirm, identifier, push } from './core.mjs';
import { toFirestore } from './firestore-codec.mjs';
const req = (r) =>
  new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
export async function createQueue(owner, factory = globalThis.indexedDB) {
  if (!identifier(owner)) throw new Error('Owner required');
  const request = factory.open('AulaDocSyncExperimental', 2);
  request.onupgradeneeded = () => {
    const d = request.result;
    if (!d.objectStoreNames.contains('outbox'))
      d.createObjectStore('outbox', { keyPath: ['owner', 'operation'] });
    if (!d.objectStoreNames.contains('academic'))
      d.createObjectStore('academic', { keyPath: ['owner', 'recordId'] });
  };
  const db = await req(request);
  async function transact(mode, fn, stores = ['outbox']) {
    const tx = db.transaction(stores, mode);
    const done = new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error || new Error('Aborted'));
      tx.onerror = () => reject(tx.error);
    });
    try {
      const value = await fn(tx.objectStore('outbox'), tx);
      await done;
      return value;
    } catch (e) {
      try {
        tx.abort();
      } catch {}
      await done.catch(() => {});
      throw e;
    }
  }
  function check(item) {
    if (
      item.envelope.version !== 2 ||
      item.recordId !== item.envelope.recordId ||
      item.owner !== owner ||
      !/^[-_a-zA-Z0-9]{1,128}$/.test(item.recordId) ||
      item.envelope.owner !== owner ||
      item.operation !== item.envelope.operation
    )
      throw new Error('Invalid queue item');
    toFirestore(item.envelope, { fromUint8Array: (v) => v });
  }
  return {
    async saveAcademic(recordId, envelope) {
      const item = { owner, operation: envelope.operation, recordId, envelope };
      check(item);
      await transact(
        'readwrite',
        async (s, tx) => {
          const academic = tx.objectStore('academic');
          const prior = await req(academic.get([owner, recordId]));
          if (
            envelope.revision !== (prior ? prior.envelope.revision + 1 : 0) ||
            (prior && (prior.envelope.version !== 2 || prior.envelope.kind !== envelope.kind))
          )
            throw new Error('Stale local revision');
          await req(s.add(item));
          await req(academic.put({ owner, recordId, envelope }));
        },
        ['outbox', 'academic'],
      );
      return item;
    },
    async readAcademic(recordId) {
      return transact(
        'readonly',
        (_, tx) => req(tx.objectStore('academic').get([owner, recordId])),
        ['outbox', 'academic'],
      );
    },
    async add(recordId, envelope) {
      const item = { owner, operation: envelope.operation, recordId, envelope };
      check(item);
      await transact('readwrite', (s) => req(s.add(item)));
      return item;
    },
    async list() {
      return transact('readonly', async (s) =>
        (await req(s.getAll()))
          .filter((x) => x.owner === owner)
          .sort(
            (a, b) =>
              a.recordId.localeCompare(b.recordId) || a.envelope.revision - b.envelope.revision,
          ),
      );
    },
    async acknowledge(item, result) {
      check(item);
      await confirm(item.envelope, result);
      await transact('readwrite', async (s) => {
        const k = [owner, item.operation];
        const old = await req(s.get(k));
        if (old && JSON.stringify(old) === JSON.stringify(item)) await req(s.delete(k));
      });
    },
    async resolve(item, current, choice, key) {
      check(item);
      if (!current || current.owner !== owner || current.revision < item.envelope.revision)
        throw new Error('Invalid conflict');
      await open(key, owner, current, item.envelope);
      if (!['remote', 'local'].includes(choice)) throw new Error('Explicit choice required');
      const next =
        choice === 'local'
          ? await seal(
              key,
              owner,
              current.revision + 1,
              crypto.randomUUID(),
              await open(key, owner, item.envelope, item.envelope),
              item.envelope,
            )
          : null;
      return transact(
        'readwrite',
        async (s, tx) => {
          const k = [owner, item.operation];
          const old = await req(s.get(k));
          if (!old || JSON.stringify(old) !== JSON.stringify(item))
            throw new Error('Queue changed');
          const later = (await req(s.getAll())).some(
            (x) =>
              x.owner === owner && x.recordId === item.recordId && x.operation !== item.operation,
          );
          if (later) throw new Error('Resolve dependent edits first');
          if (next) {
            const replacement = {
              owner,
              operation: next.operation,
              recordId: item.recordId,
              envelope: next,
            };
            check(replacement);
            await req(s.add(replacement));
          }
          await req(
            tx
              .objectStore('academic')
              .put({ owner, recordId: item.recordId, envelope: next ?? current }),
          );
          await req(s.delete(k));
          return next;
        },
        ['outbox', 'academic'],
      );
    },
    close() {
      db.close();
    },
  };
}
export async function flush(queue, adapter) {
  const results = [];
  const blocked = new Set();
  for (const item of await queue.list()) {
    if (blocked.has(item.recordId)) continue;
    const result = await push(adapter, item.envelope);
    if (result.status === 'conflict') blocked.add(item.recordId);
    else await queue.acknowledge(item, result);
    results.push({ item, result });
  }
  return results;
}
