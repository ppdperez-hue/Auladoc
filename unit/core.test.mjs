import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { laboratory } from '../pilot/model.mjs';
import { Outbox } from '../pilot/outbox.js';
import { startPilot } from '../pilot/server.mjs';

const core = vm.createContext({});
for (const name of ['metrics', 'workload'])
  vm.runInContext(readFileSync(name + '.js', 'utf8'), core);
const tests = [
  { name: 'Parcial', required: true, weight: 70 },
  { name: 'Recuperatorio', parent: 'Parcial' },
  { name: 'TP', weight: 30 },
];
const scores = (values) =>
  tests.flatMap((e, i) => (values[i] == null ? [] : [{ eval: e.name, value: values[i] }]));
const stats = (values, rules = {}) =>
  core.gradeStats(scores(values), tests, core.defaultRules({ alertRules: rules }));
test('Sin nota y cero son distintos', () => {
  assert.equal(stats([]).average, null);
  assert.equal(stats([0]).average, 0);
  assert.equal(stats([0]).pending[0], 'Parcial');
  assert.equal(stats([]).missing[0], 'Parcial');
});
test('El recuperatorio no duplica el peso y permite reemplazo explícito', () => {
  assert.equal(stats([8, 5, 10]).average, 8.6);
  assert.equal(stats([8, 5, 10], { recovery: 'replace' }).average, 6.5);
  assert.equal(stats([1, 6, 10]).passedTP, 1);
  assert.equal(stats([1, 6, 10]).failed.length, 0);
});
test('Escala, mínimos y redondeo por materia', () => {
  assert.equal(stats([60, 65, 80], { pass: 60, precision: '0' }).average, 70);
  assert.equal(stats([60, 65, 80], { pass: 70 }).failed.length, 1);
});
test('Mes bisiesto, fin de año y retroceso de día', () => {
  assert.equal(core.shiftDay('2024-02-28', 1), '2024-02-29');
  assert.equal(core.shiftDay('2025-03-01', -1), '2025-02-28');
  assert.equal(core.shiftDay('2026-12-31', 1), '2027-01-01');
});
function pilotCase(title, fn) {
  test(title, async () => {
    const lab = laboratory();
    try {
      await fn(lab);
    } finally {
      lab.close();
    }
  });
}
const change = (diff = {}) => ({ id: 'a', op: crypto.randomUUID(), base: 1, value: 9, ...diff });
pilotCase('Estudiante ve exclusivamente su inscripción y los campos publicados', (lab) => {
  const v = lab.view('Estudiante A');
  assert.equal(v.rows.length, 1);
  assert.deepEqual(Object.keys(v.rows[0]), ['materia', 'nota', 'estado']);
  assert.equal(lab.view('Estudiante B').rows.length, 2);
  assert(!JSON.stringify(v).includes('Beta'));
  for (const user of [
    'Estudiante A',
    'Administrador',
    'Directivo',
    'Bedelía',
    'Secretaría',
    'Otro docente',
    'Docente Sur',
  ])
    assert.throws(() => lab.apply(user, change()), { status: 403 });
  assert.equal(lab.count(), 0);
});
pilotCase('Permisos por institución y por materia', (lab) => {
  assert.throws(() => lab.apply('Docente', change({ id: 'd' })), { status: 403 });
  assert.equal(lab.view('Directivo').rows.length, 2);
  assert.equal(lab.view('Secretaría').rows.find((x) => x.materia === 'Física').promedio, 3.5);
  assert(!JSON.stringify(lab.view('Bedelía')).includes('nota'));
  assert(!JSON.stringify(lab.view('Administrador')).includes('estudiante'));
});
pilotCase('Reintentar después de perder el acuse no duplica la operación', async (lab) => {
  const q = new Outbox();
  q.add('a', 1, 0);
  await assert.rejects(
    q.flush(async (x) => {
      lab.apply('Docente', x);
      throw Error('Sin conexión');
    }),
  );
  assert.equal(q.list().length, 1);
  await q.flush((x) => lab.apply('Docente', x));
  assert.equal(lab.count(), 1);
  assert.equal(q.list().length, 0);
  assert.equal(lab.view('Estudiante A').rows[0].nota, 0);
});
pilotCase(
  'Conflicto entre dispositivos y resolución con tercera modificación intermedia',
  async (lab) => {
    const q = new Outbox();
    q.add('a', 1, 5);
    const send = (x) => lab.apply('Docente', x);
    send(change());
    await q.flush(send);
    assert.equal(q.list()[0].conflict.nota, 9);
    assert.equal(lab.count(), 1);
    q.resolve('a', true);
    send(change({ base: 2, value: 8 }));
    await q.flush(send);
    assert.equal(q.list()[0].conflict.nota, 8);
    q.resolve('a', false);
    assert.equal(q.list().length, 0);
    assert.equal(lab.count(), 2);
  },
);
pilotCase('Retirar una nota deja versión y evita reaparición automática', (lab) => {
  const op = change({ value: null });
  assert.equal(lab.apply('Docente', op).version, 2);
  assert.equal(lab.view('Estudiante A').rows[0].nota, null);
  assert.equal(lab.apply('Docente', change()).conflict.eliminado, 1);
  assert.equal(lab.count(), 1);
  assert.throws(() => lab.apply('Docente', { ...op, value: 2 }), { status: 422 });
  assert.throws(() => lab.apply('Docente', change({ value: 11 })), { status: 400 });
});
test('Código de un uso, sesión revocada y orígenes separados', async () => {
  const p = await startPilot();
  try {
    const post = (path, data, key, origin = p.url) =>
      fetch(p.url + '/' + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', origin, authorization: 'Bearer ' + key },
        body: JSON.stringify(data),
      });
    const code = p.invite('Estudiante A');
    assert.equal((await post('login', { code }, null, 'https://example.org')).status, 403);
    const { key } = await (await post('login', { code })).json();
    assert.ok(key);
    assert.equal((await post('login', { code })).status, 401);
    assert.equal(
      (await post('read', { actor: 'Docente' }, key).then((r) => r.json())).role,
      'Estudiante',
    );
    assert.equal((await post('write', change(), key)).status, 403);
    assert.equal((await post('logout', {}, key)).status, 200);
    assert.equal((await post('read', {}, key)).status, 401);
  } finally {
    p.close();
  }
});

test('el margen admite solo ausencias completas compatibles con la asistencia mínima y las clases restantes', () => {
  // Oráculo independiente. Probar cada cantidad de faltas futuras y suponer asistencia al resto.
  for (const planned of [0, 1, 3, 10, 21, 100])
    for (const minimum of [0, 50, 66.67, 75, 80, 100]) {
      for (let n = 0; n <= planned + 1; n++)
        for (let credit = 0; credit <= n; credit += 0.5) {
          let expected = 0;
          for (let absent = 1; absent <= planned - n; absent++) {
            const final = credit + planned - n - absent;
            if (final * 100 >= planned * minimum) expected = absent;
          }
          assert.equal(core.absenceBudget(planned, n, credit, minimum).remaining, expected);
        }
    }
});

test('la clave de pendientes pertenece al docente y a una ejecución del laboratorio', async () => {
  const one = await startPilot(),
    two = await startPilot();
  try {
    const auth = async (pilot, user) => {
      const response = await fetch(pilot.url + '/login', {
        method: 'POST',
        headers: { origin: pilot.url, 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: pilot.invite(user) }),
      });
      assert.equal(response.status, 200);
      return response.json();
    };
    const a = await auth(one, 'Docente'),
      b = await auth(one, 'Docente');
    assert.notEqual(a.key, b.key);
    assert.match(a.journal.scope, /^[0-9a-f]{64}$/);
    assert.match(a.journal.seal, /^[0-9a-f]{64}$/);
    assert.notEqual(a.journal.seal, a.key);
    assert.deepEqual(a.journal, b.journal);
    for (const c of [
      await auth(one, 'Otro docente'),
      await auth(one, 'Docente Sur'),
      await auth(two, 'Docente'),
    ]) {
      assert.notEqual(a.journal.scope, c.journal.scope);
      assert.notEqual(a.journal.seal, c.journal.seal);
    }
    for (const user of ['Directivo', 'Estudiante A', 'Bedelía', 'Administrador', 'Secretaría'])
      assert.equal((await auth(one, user)).journal, undefined);
  } finally {
    one.close();
    two.close();
  }
});
