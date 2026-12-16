// Únicamente el simulador de 127.0.0.1. La aplicación docente no importa este módulo.
import { Outbox } from './outbox.js';
const utf8 = new TextEncoder();
const storeName = 'pendientes';
function openJournal() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('AulaDocPiloto', 1);
    req.onupgradeneeded = () => req.result.createObjectStore(storeName);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
}

// El cifrado sucede fuera de la transacción. Se contrasta la revisión al escribir,
// incluso si otra pestaña resolvió un conflicto mientras llegaba el acuse.
async function access(scope, update) {
  const db = await openJournal();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, update ? 'readwrite' : 'readonly');
      const store = tx.objectStore(storeName);
      const current = store.get(scope);
      let changed = false;
      tx.onabort = () =>
        reject(
          changed
            ? Error('Otra pestaña cambió los pendientes. Pulsá Actualizar antes de continuar.')
            : Error('No se pudo guardar la cola local. Revisá el espacio y volvé a intentar.'),
        );
      tx.oncomplete = () => resolve(current.result);
      current.onsuccess = () => {
        if (!update) return;
        if (current.result?.stamp !== update.previous) {
          changed = true;
          tx.abort();
          return;
        }
        if (update.record) store.put(update.record, scope);
        else store.delete(scope);
      };
    });
  } finally {
    db.close();
  }
}

export async function localQueue({ scope, seal }) {
  const key = await crypto.subtle.importKey(
    'raw',
    Uint8Array.from(seal.match(/../g), (part) => parseInt(part, 16)),
    'AES-GCM',
    false,
    ['encrypt', 'decrypt'],
  );
  const params = (iv, stamp) => ({
    name: 'AES-GCM',
    iv,
    additionalData: utf8.encode(JSON.stringify([1, scope, stamp])),
  });
  let queue = new Outbox(),
    stamp;
  async function read() {
    const saved = await access(scope);
    let items = [];
    if (saved) {
      try {
        const bytes = await crypto.subtle.decrypt(
          params(saved.iv, saved.stamp),
          key,
          saved.payload,
        );
        items = JSON.parse(new TextDecoder().decode(bytes));
      } catch {
        throw Error(
          'No se pudo verificar la cola local. Se conservó la copia y se detuvo el envío.',
        );
      }
    }
    queue = new Outbox(items);
    stamp = saved?.stamp;
  }
  async function save(next) {
    const items = next.list();
    let record;
    if (items.length) {
      const iv = crypto.getRandomValues(new Uint8Array(12)),
        token = crypto.randomUUID();
      const payload = await crypto.subtle.encrypt(
        params(iv, token),
        key,
        utf8.encode(JSON.stringify(items)),
      );
      record = { stamp: token, iv, payload };
    }
    await access(scope, { previous: stamp, record });
    queue = next;
    stamp = record?.stamp;
  }
  return {
    list: () => queue.list(),
    async add(id, base, value) {
      const next = new Outbox(queue.list());
      next.add(id, base, value);
      await save(next);
    },
    async resolve(id, mine) {
      const next = new Outbox(queue.list());
      next.resolve(id, mine);
      await save(next);
    },
    async flush(send) {
      await read();
      const items = queue.list();
      if (!items.some((x) => !x.conflict)) return;
      const next = new Outbox(items);
      // Si falla la red o la persistencia, el reintento reutiliza los UUID originales.
      await next.flush(send);
      await save(next);
    },
  };
}
