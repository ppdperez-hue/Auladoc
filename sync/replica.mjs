import { packRecovery, validateQueue, packageInfo } from './emergency.mjs';
import {
  bytes,
  deriveMaterial,
  sessionKey,
  fingerprint,
  identifier,
  open,
  push,
  recordKey,
  seal,
} from './core.mjs';
import { budget, level, reserve } from './limits.mjs';

const META = 'sync:meta',
  OP = 'sync:op:',
  uuid = () => crypto.randomUUID();
const kinds = new Set([
  'institutions',
  'subjects',
  'students',
  'attendance',
  'grades',
  'topics',
  'holidays',
  'events',
  'tasks',
  'workSlots',
  'units',
  'messages',
  'settings',
]);
const check = (condition, message) => {
  if (!condition)
    throw Object.assign(
      Error(message),
      message.includes('Otra sesión') ? { code: 'local-busy' } : {},
    );
};
const ordered = (rows) =>
  rows.filter((r) => r.id.startsWith(OP)).sort((a, b) => a.number - b.number);
// Dos altas offline de una misma clase o evaluación pueden traer UUID distintos.
// La clave lógica reproduce las restricciones de validateData. El ID original va cifrado.
function identity(kind, x) {
  if (kind === 'attendance' || kind === 'topics') return JSON.stringify([x.subjectId, x.date]);
  if (kind === 'grades') return JSON.stringify([x.subjectId, x.studentId, x.eval]);
  return x.id;
}
function tombstone(k, x) {
  if (k === 'attendance' || k === 'topics')
    return { id: x.id, subjectId: x.subjectId, date: x.date };
  if (k === 'grades')
    return { id: x.id, subjectId: x.subjectId, studentId: x.studentId, eval: x.eval };
  return { id: x.id };
}
function perIdentity(edits) {
  const entries = new Map();
  for (const { k, old } of edits) if (old) entries.set(k + ':' + identity(k, old), { k, old });
  for (const { k, next } of edits) if (next) entries.set(k + ':' + identity(k, next), { k, next });
  return entries.values();
}
const proof = { kind: 'profile', recordId: 'verification' };
async function head(e) {
  return { revision: e.revision, operation: e.operation, digest: await fingerprint(e) };
}

// Una réplica por perfil privado. El transporte requiere además una sesión de Google vigente.
export async function linkPrivate({
  store,
  auth,
  passphrase,
  material,
  pairing,
  approveInitial = false,
  recovery,
  beforeReceive = () => {},
}) {
  const owner = auth.currentUser?.uid;
  check(identifier(owner), 'Falta una cuenta activa');
  let key,
    closed = false,
    active = false,
    ready = false;
  const assertOpen = () => {
    check(!closed && owner === auth.currentUser?.uid, 'Desbloqueá la cuenta original');
  };
  const bridge = store.bindSync({ prepare });
  function lock() {
    closed = true;
    key = null;
    bridge.detach();
    window.removeEventListener('pagehide', lock);
  }
  window.addEventListener('pagehide', lock);
  function apply(start, next, mutate = () => {}) {
    return (box, actual) => {
      assertOpen();
      check(
        (!start && !actual) ||
          (start &&
            actual &&
            actual.owner === owner &&
            actual.serial === start.serial &&
            actual.device === start.device),
        'Otra sesión modificó la cola. Reintentá.',
      );
      mutate(box);
      box.put({ ...next, id: META, serial: (start?.serial ?? 0) + 1 });
    };
  }
  async function commit(start, next, mutate, data, revision = store.info().revision) {
    const plan = apply(start, next, mutate);
    if (data && JSON.stringify(data) !== JSON.stringify(store.copy()))
      await bridge.receive(data, plan, revision);
    else await bridge.change(plan, revision);
  }
  async function snapshot() {
    assertOpen();
    const rows = await bridge.rows();
    const meta = rows.find((r) => r.id === META),
      ops = ordered(rows);
    check(
      meta?.owner === owner &&
        meta.protocol === 2 &&
        ops.every(
          (r) =>
            r.owner === owner && r.id === OP + r.envelope.operation && r.envelope.owner === owner,
        ),
      'Perfil o cola inconsistente',
    );
    assertOpen();
    return { meta, ops };
  }
  async function encoded(e) {
    assertOpen();
    check(kinds.has(e.kind) && e.version === 2, 'Tipo de registro desconocido');
    const data = await open(key, owner, e, { kind: e.kind, recordId: e.recordId });
    check(
      typeof data.id === 'string' &&
        data.id.length > 0 &&
        (await recordKey(owner, e.kind, identity(e.kind, data))) === e.recordId,
      'El identificador no coincide',
    );
    assertOpen();
    return data;
  }
  async function enqueue(meta, edits) {
    const additions = [];
    for (const { k, old, next } of perIdentity(edits)) {
      assertOpen();
      check(kinds.has(k), 'Colección no habilitada');
      const rid = await recordKey(owner, k, identity(k, next ?? old));
      const revision = (meta.heads[rid]?.revision ?? -1) + 1;
      const e = await seal(key, owner, revision, uuid(), next ?? tombstone(k, old), {
        kind: k,
        recordId: rid,
        deleted: !next,
      });
      meta.heads[rid] = await head(e);
      additions.push({
        id: OP + e.operation,
        number: ++meta.last,
        owner,
        envelope: e,
        at: new Date().toISOString(),
      });
    }
    return (box) => {
      for (const row of additions) box.add(row);
    };
  }
  async function prepare(edits) {
    assertOpen();
    check(ready, 'Terminá de vincular el perfil');
    const meta = await bridge.getMeta();
    check(meta?.owner === owner, 'Cuenta diferente');
    if (edits.length) delete meta.checkedTip;
    return apply(meta, meta, await enqueue(meta, edits));
  }
  let kit;
  try {
    const revision = store.info().revision;
    const stored = await bridge.getMeta();
    if (recovery) {
      check(
        !stored && !pairing && approveInitial && (await bridge.rows()).length === 0,
        'Usá una base vacía sin vincular.',
      );
      packageInfo(recovery, owner);
    }
    const supplied = stored?.kit ?? recovery?.meta.kit ?? pairing;
    check(
      !stored || (stored.owner === owner && stored.protocol === 2),
      'Usá un perfil independiente',
    );
    check(
      supplied ? supplied.owner === owner : approveInitial,
      'Confirmá el perfil y la carga inicial',
    );
    const salt = supplied
      ? bytes(supplied.salt, 16, 16)
      : crypto.getRandomValues(new Uint8Array(16));
    const raw = material ?? (await deriveMaterial(passphrase, salt));
    key = await sessionKey(raw);
    if (!stored) bridge.setKey(raw);
    raw.fill(0);
    passphrase = null;
    assertOpen();
    if (supplied) {
      check((await open(key, owner, supplied.test, proof)).protocol === 2, 'Perfil incompatible');
      kit = { owner, salt: Array.from(salt), test: supplied.test };
    } else
      kit = {
        owner,
        salt: Array.from(salt),
        test: await seal(key, owner, 0, uuid(), { protocol: 2 }, proof),
      };
    if (recovery) {
      check(
        !bridge.initial().length &&
          revision >= 1 &&
          Object.keys(store.copy()).every((k) => k === 'version' || kinds.has(k)),
        'Usá una base vacía sin vincular.',
      );
      await validateQueue(recovery, owner, encoded, identity);
      const m = recovery.meta;
      const next = {
        protocol: 2,
        kit,
        owner,
        device: uuid(),
        mustExist: m.mustExist,
        heads: m.heads,
        cursor: m.cursor,
        last: m.last,
        usage: m.usage,
        decisions: m.decisions,
        paused: true,
        auto: false,
        failures: 0,
        retryAt: 0,
      };
      beforeReceive();
      await commit(
        null,
        next,
        (box) => {
          for (const row of recovery.ops) box.add(row);
        },
        recovery.data,
        revision,
      );
    } else if (!stored) {
      const initial = bridge.initial();
      check(
        !pairing || !initial.length,
        'Usá un perfil vacío para recibir la copia de otro equipo.',
      );
      const meta = {
        owner,
        kit,
        mustExist: !!pairing,
        protocol: 2,
        device: uuid(),
        heads: {},
        cursor: 0,
        last: 0,
        paused: false,
        auto: true,
        decisions: [],
      };
      await commit(null, meta, await enqueue(meta, initial), null, revision);
    }
    assertOpen();
    ready = true;
  } catch (err) {
    lock();
    throw err;
  }
  async function status() {
    const { meta, ops } = await snapshot();
    const usage = budget(meta.usage);
    const newBlocked = new Set(ops.filter((r) => r.conflict).map((r) => r.envelope.recordId));
    return {
      device: meta.device,
      pending: ops.length,
      conflicts: ops.filter((r) => r.conflict).length,
      available: ops.some((row) => !newBlocked.has(row.envelope.recordId)),
      cursor: meta.cursor,
      lastOK: meta.lastOK,
      paused: meta.paused,
      auto: meta.auto,
      usage,
      warning: level(usage),
      decisions: meta.decisions.length,
      retryAt: meta.retryAt || 0,
      failures: meta.failures || 0,
    };
  }
  async function config(changes) {
    const { meta } = await snapshot();
    const next = { ...meta, failures: 0, retryAt: 0 };
    for (const k of ['paused', 'auto']) if (typeof changes[k] === 'boolean') next[k] = changes[k];
    await commit(meta, next);
  }
  function adapterOK(adapter) {
    assertOpen();
    check(
      adapter?.owner === owner && adapter.live?.() !== false,
      'El transporte pertenece a otra cuenta',
    );
  }
  async function allocate(meta, action, n = 1) {
    check(!meta.paused, 'Sincronización en pausa');
    const next = { ...meta, usage: reserve(meta.usage, action, n) };
    await commit(meta, next);
    return { ...next, serial: meta.serial + 1 };
  }
  function replace(data, e, value) {
    const items = data[e.kind];
    const i = items.findIndex((x) => identity(e.kind, x) === identity(e.kind, value));
    if (e.deleted) {
      if (i >= 0) items.splice(i, 1);
    } else if (i === -1) items.push(value);
    else items[i] = value;
  }
  async function send(adapter, onProgress, expectedTip) {
    const { meta, ops } = await snapshot();
    const blocked = new Set(ops.filter((r) => r.conflict).map((r) => r.envelope.recordId));
    const batch = ops.filter((r) => !blocked.has(r.envelope.recordId)).slice(0, 25);
    if (!batch.length) return 0;
    // Dos escrituras locales por lote. Si se pierde una confirmación se repiten los
    // mismos UUID. El recibo remoto identifica incluso una revisión ya reemplazada.
    let usage = meta.usage;
    for (const _ of batch) usage = reserve(usage, 'send');
    await commit(meta, { ...meta, usage });
    const paid = { ...meta, usage, serial: meta.serial + 1 };
    const decisions = [];
    let count = 0;
    try {
      for (const row of batch) {
        const e = row.envelope;
        if (blocked.has(e.recordId)) continue;
        await encoded(e);
        adapterOK(adapter);
        const r = await push(adapter, e, expectedTip);
        adapterOK(adapter);
        if (r.status === 'conflict') {
          check(
            r.current &&
              r.current.recordId === e.recordId &&
              r.current.kind === e.kind &&
              r.current.revision >= e.revision,
            'Revisión remota ausente o anterior. Revisá la copia.',
          );
          await encoded(r.current);
          blocked.add(e.recordId);
          decisions.push((box) => box.put({ ...row, conflict: r.current }));
        } else {
          expectedTip = Math.max(expectedTip, r.seq);
          decisions.push((box) => box.delete(row.id));
          count++;
          if (count % 5 === 0 || count === batch.length)
            onProgress({ sent: count, left: ops.length - count });
        }
      }
    } finally {
      // Exigir el número de serie original. Un guardado concurrente obliga a reconciliar.
      if (decisions.length && !closed && adapter.live?.() !== false)
        await commit(paid, { ...paid, checkedTip: expectedTip }, (box) =>
          decisions.forEach((run) => run(box)),
        );
    }
    return count;
  }
  async function receive(adapter, onProgress, preview = false) {
    let { meta, ops } = await snapshot();
    if (ops.length && !preview) {
      if (meta.failures || meta.retryAt) await commit(meta, { ...meta, failures: 0, retryAt: 0 });
      return false;
    }
    const tip = await adapter.tip();
    adapterOK(adapter);
    check(tip >= meta.cursor, 'El servidor retrocedió. Conservá tu copia.');
    if (preview && tip === meta.cursor) return tip;
    // Si solo cambió el reloj por envíos propios no volver a leer las páginas
    // de la carga inicial. Un cambio ajeno obliga a validar de nuevo.
    if (preview && tip === meta.checkedTip) return tip;
    const pending = new Set(ops.map((row) => row.envelope.recordId));
    if (tip === meta.cursor) {
      const next = { ...meta, lastOK: new Date().toISOString(), failures: 0, retryAt: 0 };
      await commit(meta, next);
      return true;
    }
    const revision = store.info().revision;
    const data = store.copy(),
      heads = structuredClone(meta.heads);
    let cursor = meta.cursor,
      received = 0;
    const pageSize = 25;
    // No aplicar ni avanzar una página incompleta si quedan referencias por validar.
    for (let page = 0; page < 2000; page++) {
      meta = await allocate(meta, 'pull', Math.min(pageSize, Math.max(1, tip - cursor)));
      adapterOK(adapter);
      const batch = await adapter.pull(cursor, pageSize);
      adapterOK(adapter);
      check(Array.isArray(batch) && batch.length <= pageSize, 'Página inválida');
      for (const { seq, envelope: e } of batch) {
        check(Number.isSafeInteger(seq) && seq > cursor, 'Orden de descarga inconsistente');
        const value = await encoded(e);
        meta.usage.bytes += Math.max(0, Math.ceil((e.ciphertext.length * 4) / 3) + 560 - 1024);
        if (preview && pending.has(e.recordId)) {
          cursor = seq;
          received++;
          continue; // La transacción decide coincidencia, recibo o conflicto.
        }
        const prev = heads[e.recordId],
          current = await head(e);
        if (prev && e.revision <= prev.revision)
          check(current.digest === prev.digest, 'Revisión repetida o antigua');
        else {
          replace(data, e, value);
          heads[e.recordId] = current;
        }
        cursor = seq;
        received++;
      }
      onProgress({ received });
      check(batch.length || cursor >= tip, 'Recepción incompleta');
      const done = batch.length < pageSize && cursor >= tip;
      if (done) {
        beforeReceive();
        check(cursor === (await adapter.tip()), 'Cambiaron datos durante la descarga. Reintentá.');
        adapterOK(adapter);
        if (preview) {
          try {
            store.validate(data);
          } catch {
            throw Error(
              'Hay datos relacionados incompatibles entre equipos. No se enviaron los cambios. Guardá un paquete de continuidad y revisá las altas y bajas.',
            );
          }
          return tip;
        }
        const next = { ...meta, heads, cursor, checkedTip: cursor, failures: 0, retryAt: 0 };
        next.lastOK = new Date().toISOString();
        await commit(meta, next, nullMutation, data, revision);
        return done;
      }
    }
    throw Error('La descarga supera el límite de esta versión.');
  }
  function nullMutation() {}
  async function conflicts() {
    const { ops } = await snapshot();
    const out = [];
    for (const row of ops.filter((o) => o.conflict)) {
      const pending = ops.filter((o) => o.envelope.recordId === row.envelope.recordId);
      const local = pending.at(-1).envelope,
        remote = row.conflict;
      out.push({
        token: row.id,
        recordId: local.recordId,
        kind: local.kind,
        latest: local.operation,
        server: remote.operation,
        count: pending.length,
        at: pending.at(-1).at,
        local: local.deleted ? null : await encoded(local),
        remote: remote.deleted ? null : await encoded(remote),
      });
    }
    assertOpen();
    return out;
  }
  async function decideMany(adapter, selections) {
    check(
      Array.isArray(selections) && selections.length >= 1 && selections.length <= 50,
      'Elegí de uno a 50 registros para conciliar.',
    );
    const { meta, ops } = await snapshot(),
      revision = store.info().revision;
    const touched = new Set(),
      changes = [],
      remove = [];
    const data = store.copy();
    let paid = meta;
    for (const { item: selection, choice } of selections) {
      check(['local', 'remote'].includes(choice), 'Elegí una versión explícitamente');
      const row = ops.find((r) => r.id === selection.token);
      check(row?.conflict && row.conflict.operation === selection.server, 'El conflicto cambió');
      const rid = row.envelope.recordId;
      check(!touched.has(rid), 'Selección repetida.');
      touched.add(rid);
      const pending = ops.filter((r) => r.envelope.recordId === rid),
        local = pending.at(-1).envelope;
      check(
        local.operation === selection.latest && selection.count === pending.length,
        'Revisá los nuevos cambios locales',
      );
      paid = await allocate(paid, 'get');
      adapterOK(adapter);
      const current = await adapter.get(rid);
      adapterOK(adapter);
      check(
        current?.recordId === rid &&
          current.kind === local.kind &&
          current.revision >= row.conflict.revision,
        'Revisión remota inválida',
      );
      const remote = await encoded(current);
      if ((await fingerprint(current)) !== (await fingerprint(row.conflict))) {
        await commit(paid, paid, (box) => box.put({ ...row, conflict: current }));
        throw Error('La otra versión cambió. Volvé a comparar.');
      }
      const value = await encoded(local);
      if (choice === 'remote') replace(data, current, remote);
      changes.push({ local, choice, rid, value, current, count: pending.length });
      remove.push(...pending);
    }
    const next = structuredClone(paid),
      edits = [];
    const at = new Date().toISOString(),
      batch = uuid();
    for (const { local, choice, rid, value, current, count } of changes) {
      next.heads[rid] = await head(current);
      if (choice === 'local')
        edits.push({ k: local.kind, old: value, next: local.deleted ? undefined : value });
      next.decisions.push({
        choice,
        recordId: rid,
        local: local.operation,
        remote: current.operation,
        count,
        at,
        batch,
      });
    }
    next.decisions = next.decisions.slice(-100);
    delete next.checkedTip;
    const add = await enqueue(next, edits);
    beforeReceive();
    // La elección se aplica al conjunto dentro de la misma transacción que escribe los datos.
    await commit(
      paid,
      next,
      (box) => {
        for (const row of remove) box.delete(row.id);
        add(box);
      },
      data,
      revision,
    );
  }
  async function archive() {
    return exclusive(async () => {
      beforeReceive();
      const revision = store.info().revision;
      const { meta, ops } = await snapshot();
      const pack = packRecovery(meta, ops, store.copy());
      await validateQueue(pack, owner, encoded, identity);
      const current = await bridge.getMeta();
      assertOpen();
      check(
        current?.serial === meta.serial && revision === store.info().revision,
        'La copia cambió durante la preparación.',
      );
      return pack;
    });
  }

  async function exclusive(action) {
    assertOpen();
    check(!active, 'Sincronización en curso');
    active = true;
    try {
      if (!navigator.locks) return await action();
      return await navigator.locks.request(
        'AulaDoc:sync:' + owner,
        { ifAvailable: true },
        (lock) => {
          check(lock, 'Otra pestaña está sincronizando');
          return action();
        },
      );
    } finally {
      active = false;
    }
  }
  async function run(adapter, { automatic = false, onProgress = () => {} } = {}) {
    return exclusive(async () => {
      adapterOK(adapter);
      const before = await status();
      check(!before.paused, 'Sincronización en pausa');
      if (automatic) check(before.auto && before.retryAt <= Date.now(), 'Reintento detenido');
      try {
        const { meta } = await snapshot();
        const tag = await fingerprint(kit.test);
        const paid = await allocate(meta, meta.mustExist ? 'get' : 'send');
        adapterOK(adapter);
        check(
          (await adapter.claimProfile(tag, !meta.mustExist, kit)) === tag,
          'El servidor no confirmó el perfil',
        );
        adapterOK(adapter);
        if (!meta.mustExist) await commit(paid, { ...paid, mustExist: true });
        // Antes de enviar, controlar que los cambios recibidos no dejen datos
        // huérfanos (por ejemplo una calificación concurrente con la baja del alumno).
        const pending = (await status()).available;
        const tip = pending ? await receive(adapter, onProgress, true) : null;
        const sent = pending ? await send(adapter, onProgress, tip) : 0;
        const complete = await receive(adapter, onProgress);
        return { ...(await status()), sent, complete };
      } catch (err) {
        if (!closed && auth.currentUser?.uid === owner) {
          const { meta } = await snapshot();
          const usage = budget(meta.usage);
          if (err.code === 'resource-exhausted' || err.code === 'local-limit')
            usage.exhausted = true;
          const transient =
            /Cambiaron datos|Cambios concurrentes|Finalizá la edición|guardado en curso/.test(
              err.message,
            ) ||
            [
              'unavailable',
              'aborted',
              'deadline-exceeded',
              'local-busy',
              'resource-exhausted',
              'local-limit',
            ].includes(err.code);
          const failures = transient ? Math.min(4, (meta.failures || 0) + 1) : 4;
          await commit(meta, {
            ...meta,
            usage,
            failures,
            retryAt: !transient
              ? Number.MAX_SAFE_INTEGER
              : Date.now() +
                (usage.exhausted ? 900000 : failures >= 4 ? 300000 : 1000 * 2 ** failures),
          });
        }
        throw err;
      }
    });
  }
  return {
    status,
    config,
    conflicts,
    run,
    archive,
    resolve: (adapter, item, choice) => exclusive(() => decideMany(adapter, [{ item, choice }])),
    resolveBatch: (adapter, selections) => exclusive(() => decideMany(adapter, selections)),
    lock,
    pairing: () => {
      assertOpen();
      return structuredClone(kit);
    },
  };
}
