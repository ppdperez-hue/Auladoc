import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdapter } from './transaction.mjs';
import { deriveKey, seal, fingerprint, confirm, push } from './core.mjs';
import { memory } from './memory.test-helper.mjs';
async function scenario() {
  const lab = memory(),
    auth = { currentUser: { uid: 'teacher' } };
  const adapter = createAdapter({ ...lab, auth });
  const key = await deriveKey('synthetic passphrase', new Uint8Array(16));
  const wrap = (revision, operation, grade, recordId = 'record') =>
    seal(key, 'teacher', revision, operation, { grade }, { kind: 'grades', recordId });
  return { lab, auth, adapter, wrap };
}
test('offline retry, lost acknowledgement, concurrent edits and account isolation', async () => {
  const { lab, auth, adapter, wrap } = await scenario();
  const a = await wrap(0, 'a', 8),
    b = await wrap(0, 'b', 9);
  lab.offline = true;
  await assert.rejects(adapter.compareAndSet(a, 'record'), /offline/);
  lab.offline = false;
  lab.drop = true;
  await assert.rejects(adapter.compareAndSet(a, 'record'), /lost/);
  assert.equal((await push(adapter, a)).status, 'duplicate');
  assert.equal((await push(adapter, b)).status, 'conflict');
  const c = await wrap(1, 'c', 7),
    d = await wrap(1, 'd', 6);
  assert.deepEqual(
    (await Promise.all([push(adapter, c), push(adapter, d)])).map((x) => x.status).sort(),
    ['accepted', 'conflict'],
  );
  auth.currentUser = { uid: 'other' };
  await assert.rejects(push(adapter, a));
  await assert.rejects(adapter.pull());
});
test('confirmación histórica incluso con cambios posteriores y borrado lógico', async () => {
  const { adapter, wrap } = await scenario();
  const first = await wrap(0, 'first', 0);
  const ack = await push(adapter, first);
  await push(adapter, await wrap(1, 'second', 6));
  const late = await push(adapter, first);
  assert.deepEqual(late, { ...ack, status: 'duplicate' });
  assert.equal((await adapter.get('record')).revision, 1);
  await assert.rejects(push(adapter, await wrap(2, 'first', 8)), /reused/);
  await assert.rejects(push(adapter, await wrap(0, 'first', 2, 'other')), /reused/);
  await assert.rejects(confirm(first, { ...ack, recordId: 'other' }));
  await assert.rejects(confirm(first, { ...ack, digest: '0'.repeat(64) }));
  await assert.rejects(adapter.compareAndSet(first, 'another'));
  assert.equal((await adapter.pull(1))[0].envelope.operation, 'second');
  assert.equal((await adapter.pull(2)).length, 0);
  await assert.rejects(adapter.pull(-1));
  await assert.rejects(adapter.pull(0, 26));
});
test('no repite una denegación sin avance del reloj ni cambia permisos', async () => {
  const { lab, adapter, wrap } = await scenario();
  let attempts = 0;
  const submit = lab.sdk.runTransaction;
  lab.sdk.runTransaction = (db, fn) =>
    submit(db, async (tx) => {
      await fn(tx);
      attempts++;
      throw Object.assign(Error('denegada'), { code: 'permission-denied' });
    });
  const a = createAdapter({ ...lab, auth: { currentUser: { uid: adapter.owner } } });
  await assert.rejects(push(a, await wrap(0, 'x', 1)), /denegada/);
  assert.equal(attempts, 1);
  assert.equal(lab.store.size, 0);
});
test('el primer equipo fija un código, el siguiente lo comprueba y el cierre impide usarlo', async () => {
  const { auth, adapter, wrap } = await scenario();
  const salt = new Uint8Array(16);
  const test = await seal(
    await deriveKey('prueba sin datos reales', salt),
    adapter.owner,
    0,
    'control',
    { protocol: 2 },
    { kind: 'profile', recordId: 'verification' },
  );
  const kit = { owner: adapter.owner, salt: Array.from(salt), test };
  const tag = await fingerprint(test);
  await assert.rejects(adapter.claimProfile(''));
  await assert.rejects(adapter.claimProfile(tag), /Falta/);
  assert.equal(await adapter.claimProfile(tag, true, kit), tag);
  assert.equal(await adapter.claimProfile(tag), tag);
  await assert.rejects(adapter.claimProfile('8'.repeat(64), true), /diferente/);
  auth.currentUser = null;
  await assert.rejects(adapter.claimProfile(tag), /Account/);
  const older = await scenario();
  await push(older.adapter, await wrap(0, 'older', 3));
  await assert.rejects(older.adapter.claimProfile(tag, true, kit), /Falta/);
});
test('una carrera comprobada del reloj admite una sola nueva transacción', async () => {
  const { lab, adapter, auth, wrap } = await scenario();
  let attempts = 0;
  const one = await wrap(0, 'a', 1, 'one');
  const two = await wrap(0, 'b', 2, 'two');
  const submit = lab.sdk.runTransaction;
  lab.sdk.runTransaction = async (db, fn) => {
    attempts++;
    if (attempts !== 1) return submit(db, fn);
    await fn({ get: async () => ({ exists: () => false }), set() {} });
    await push(adapter, one);
    throw Object.assign(Error('conflicto comprobado'), { code: 'permission-denied' });
  };
  const other = createAdapter({ ...lab, auth });
  assert.equal((await push(other, two)).seq, 2);
  assert.equal(attempts, 2);
});
