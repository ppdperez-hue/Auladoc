import test from 'node:test';
import assert from 'node:assert/strict';
import { memory } from './memory.test-helper.mjs';
import { createAdapter } from './transaction.mjs';
import { secureStore } from './store.mjs';
import { linkPrivate } from './replica.mjs';
import { budget } from './limits.mjs';
globalThis.window = new EventTarget();
const owner = 'demo',
  passphrase = 'Clave exclusiva de ensayo';
const empty = () => ({ version: 61, grades: [], attendance: [], topics: [], tasks: [] });
const note = (value) => ({
  id: 'nota',
  subjectId: 'curso',
  studentId: 'alumno',
  eval: 'TP1',
  value,
});
const diff = (from, to) =>
  Object.keys(empty())
    .filter((k) => k !== 'version')
    .flatMap((k) =>
      [...new Set([...from[k], ...to[k]].map((x) => x.id))]
        .map((id) => ({
          k,
          id,
          old: from[k].find((x) => x.id === id),
          next: to[k].find((x) => x.id === id),
        }))
        .filter((x) => JSON.stringify(x.old) !== JSON.stringify(x.next)),
    );
async function device(initial = {}, options = {}) {
  let rev = 1,
    db = { ...empty(), ...initial },
    link = null;
  const access = {
    read: () => link,
    revision: () => rev,
    copy: () => structuredClone(db),
    startData: empty,
    diff,
    validate: (d) => d,
    commit: async (fn, expected, d) => {
      assert.equal(rev, expected);
      const next = fn(link);
      if (d) {
        db = d;
        rev++;
      }
      link = next;
    },
  };
  const store = secureStore(access, { owner });
  const auth = { currentUser: { uid: owner } };
  const r = await linkPrivate({ auth, store, passphrase, approveInitial: true, ...options });
  return {
    r,
    access,
    async edit(fields) {
      const next = { ...db, ...fields };
      link = await store.local(db, next, diff(db, next));
      db = next;
      rev++;
    },
  };
}
async function pair() {
  const lab = memory(),
    auth = { currentUser: { uid: owner } };
  const remote = createAdapter({ ...lab, auth });
  const a = await device({ grades: [note(0)] });
  await a.r.run(remote);
  const b = await device({}, { pairing: await remote.pairing() });
  await b.r.run(remote);
  return { a, b, remote, lab, auth };
}
test('una confirmación perdida tras escribir se recupera aun con una revisión ajena posterior', async () => {
  const { a, b, remote } = await pair();
  const flaky = {
    ...remote,
    async compareAndSet(...args) {
      await remote.compareAndSet(...args);
      throw Object.assign(Error('sin confirmación'), { code: 'unavailable' });
    },
  };
  await a.edit({ grades: [note(5)] });
  await assert.rejects(a.r.run(flaky), /sin confirmación/);
  assert.equal((await a.r.status()).pending, 1);
  await b.r.run(remote);
  await b.edit({ grades: [note(7)] });
  await b.r.run(remote);
  const result = await a.r.run(remote);
  assert.equal(result.pending, 0);
  assert.deepEqual(a.access.copy().grades, [note(7)]);
  assert.equal(await remote.tip(), 3);
  a.r.lock();
  b.r.lock();
});
test('cupo, pausa y cierre preservan operaciones. El siguiente día habilita el reintento', async () => {
  const { a, b, remote } = await pair();
  await a.edit({ tasks: [{ id: 't', title: 'Ensayo' }] });
  const limited = {
    ...remote,
    async compareAndSet() {
      throw Object.assign(Error('cupo'), { code: 'resource-exhausted' });
    },
  };
  await assert.rejects(a.r.run(limited), /cupo/);
  const status = await a.r.status();
  assert.equal(status.pending, 1);
  assert.equal(status.warning, 95);
  await assert.rejects(a.r.run(remote), /Límite/);
  const meta = a.access.read().rows.find((r) => r.id === 'sync:meta');
  meta.usage = budget({}, Date.now() - 86400000);
  await a.r.config({ paused: true });
  await assert.rejects(a.r.run(remote), /pausa/);
  await a.r.config({ paused: false });
  await a.r.run(remote);
  await b.r.run(remote);
  assert.deepEqual(b.access.copy().tasks, a.access.copy().tasks);
  a.r.lock();
  b.r.lock();
});
test('restauración de la cola en pausa con otro identificador, conflicto de baja y cambio posterior a la vista previa', async () => {
  const { a, b, remote } = await pair();
  await a.edit({ grades: [] });
  await b.edit({ grades: [note(6)] });
  await b.r.run(remote);
  await a.r.run(remote);
  const pack = await a.r.archive();
  assert.equal(pack.ops.length, 1);
  assert(!JSON.stringify(pack).includes(passphrase));
  const wrong = structuredClone(pack);
  wrong.ops[0].envelope.ciphertext[0] ^= 1;
  await assert.rejects(device({}, { recovery: wrong }));
  const broken = structuredClone(pack);
  broken.data.grades = [note(3)];
  await assert.rejects(device({}, { recovery: broken }));
  const c = await device({}, { recovery: pack });
  assert.equal((await c.r.status()).paused, true);
  assert.notEqual((await c.r.status()).device, (await a.r.status()).device);
  a.r.lock();
  await c.r.config({ paused: false, auto: true });
  const [conflict] = await c.r.conflicts();
  assert.equal(conflict.local, null);
  assert.equal(conflict.remote.value, 6);
  await b.edit({ grades: [note(9)] });
  await b.r.run(remote);
  await assert.rejects(c.r.resolve(remote, conflict, 'local'), /comparar/);
  const [latest] = await c.r.conflicts();
  assert.equal(latest.remote.value, 9);
  await c.r.resolve(remote, latest, 'remote');
  await c.r.run(remote);
  assert.deepEqual(c.access.copy().grades, [note(9)]);
  assert.equal((await c.r.status()).decisions, 1);
  c.r.lock();
  b.r.lock();
});
test('tres grupos de salida y tres páginas, modificaciones disjuntas y renuncia a una entrega incompleta', async () => {
  const { a, b, remote } = await pair();
  const tasks = Array.from({ length: 60 }, (_, i) => ({ id: 't' + i, title: 'Ensayo ' + i }));
  await a.edit({ tasks });
  await b.edit({ grades: [note(2)] });
  for (const n of [35, 10, 0]) assert.equal((await a.r.run(remote)).pending, n);
  const incomplete = {
    ...remote,
    async pull(cursor, n) {
      return cursor > 1 ? [] : remote.pull(cursor, n);
    },
  };
  await assert.rejects(b.r.run(incomplete), /incompleta/);
  assert.equal(b.access.copy().tasks.length, 0);
  await b.r.run(remote);
  await a.r.run(remote);
  assert.deepEqual(a.access.copy(), b.access.copy());
  assert.equal(b.access.copy().tasks.length, 60);
  a.r.lock();
  b.r.lock();
});

test('impide publicar una nota huérfana cuando se elimina su vínculo en otro equipo', async () => {
  const lab = memory(),
    auth = { currentUser: { uid: owner } };
  const remote = createAdapter({ ...lab, auth });
  const a = await device({ tasks: [{ id: 'padre', title: 'Vínculo para la prueba' }] });
  await a.r.run(remote);
  const b = await device({}, { pairing: await remote.pairing() });
  await b.r.run(remote);
  // En la aplicación esta restricción se aplica en validateData, antes de guardar.
  b.access.validate = (d) => {
    if (d.grades.length && !d.tasks.length) throw Error('Falta el registro asociado');
    return d;
  };
  await a.edit({ tasks: [] });
  await a.r.run(remote);
  const before = await remote.tip();
  await b.edit({ grades: [note(1)] });
  await assert.rejects(b.r.run(remote), /relacionados incompatibles/);
  assert.equal(await remote.tip(), before);
  assert.equal((await b.r.status()).pending, 1);
  a.r.lock();
  b.r.lock();
});
test('si otro dispositivo publica después de validar, se vuelve a comparar antes de confirmar', async () => {
  const { a, b, remote } = await pair();
  await a.edit({ tasks: [{ id: 'a', title: 'Otro registro' }] });
  await b.edit({ grades: [note(3)] });
  const other = (await a.r.archive()).ops[0].envelope;
  const race = {
    ...remote,
    async compareAndSet(...args) {
      await remote.compareAndSet(other, other.recordId);
      return remote.compareAndSet(...args);
    },
  };
  await assert.rejects(b.r.run(race), /servidor avanzó/);
  assert.equal((await b.r.status()).pending, 1);
  await b.r.run(remote);
  await a.r.run(remote);
  assert.deepEqual(a.access.copy(), b.access.copy());
  a.r.lock();
  b.r.lock();
});
