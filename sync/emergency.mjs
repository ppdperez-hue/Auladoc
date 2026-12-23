// Paquetes de continuidad exclusivos del laboratorio. El envoltorio cifrado es el de AulaDoc.
import { fingerprint, identifier } from './core.mjs';
const bad = 'Paquete de recuperación incompatible o incompleto.';
function check(v) {
  if (!v) throw Error(bad);
}
const seq = (n) => Number.isSafeInteger(n) && n >= 0;
const digest = (s) => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);
const entry = (x) => x && seq(x.revision) && identifier(x.operation) && digest(x.digest);
export const recoveryType = 'AulaDoc-sync-local';
export function packageInfo(p, owner) {
  check(
    p?.app === recoveryType &&
      p.version === 1 &&
      p.meta?.protocol === 2 &&
      p.meta.owner === owner &&
      p.meta.kit?.owner === owner,
  );
  const { meta: m, ops } = p;
  check(
    p.data &&
      Array.isArray(ops) &&
      ops.length <= 50000 &&
      seq(m.last) &&
      seq(m.cursor) &&
      typeof m.mustExist === 'boolean',
  );
  check(m.heads && typeof m.heads === 'object' && !Array.isArray(m.heads));
  for (const [rid, v] of Object.entries(m.heads)) check(digest(rid) && entry(v));
  check(Array.isArray(m.decisions) && m.decisions.length <= 100);
  if (m.usage)
    check(
      typeof m.usage.date === 'string' && [m.usage.reads, m.usage.writes, m.usage.bytes].every(seq),
    );
  return {
    pending: ops.length,
    conflicts: ops.filter((row) => row?.conflict).length,
    cursor: m.cursor,
  };
}
export async function validateQueue(p, owner, encoded, identity) {
  packageInfo(p, owner);
  const seen = new Set(),
    pending = new Map(),
    conflicts = new Set();
  let last = 0;
  for (const row of p.ops) {
    const e = row?.envelope;
    check(
      e?.owner === owner &&
        row.owner === owner &&
        row.id === 'sync:op:' + e.operation &&
        !seen.has(row.id),
    );
    check(seq(row.number) && row.number > last && row.number <= p.meta.last);
    check(typeof row.at === 'string' && Number.isFinite(Date.parse(row.at)));
    last = row.number;
    seen.add(row.id);
    const data = await encoded(e),
      prev = pending.get(e.recordId);
    if (prev) check(prev.envelope.revision + 1 === e.revision && prev.envelope.kind === e.kind);
    if (row.conflict) {
      const r = row.conflict;
      check(
        !conflicts.has(e.recordId) &&
          !prev &&
          r.recordId === e.recordId &&
          r.kind === e.kind &&
          r.owner === owner &&
          r.revision >= e.revision,
      );
      await encoded(r);
      conflicts.add(e.recordId);
    }
    pending.set(e.recordId, { envelope: e, data });
  }
  const byKind = new Map();
  for (const [rid, { envelope: e, data }] of pending) {
    const head = p.meta.heads[rid];
    check(
      head?.revision === e.revision &&
        head.operation === e.operation &&
        head.digest === (await fingerprint(e)),
    );
    if (!byKind.has(e.kind))
      byKind.set(e.kind, new Map(p.data[e.kind].map((x) => [identity(e.kind, x), x])));
    const actual = byKind.get(e.kind).get(identity(e.kind, data));
    check(e.deleted ? !actual : actual && JSON.stringify(actual) === JSON.stringify(data));
  }
}
export function packRecovery(meta, ops, data) {
  return { app: recoveryType, version: 1, at: new Date().toISOString(), data, meta, ops };
}
