import { test, expect, open, act, fixture, data, upload, submit, field, download } from './base.js';
import { readFile } from 'node:fs/promises';

const closure = () => {
  const d = fixture();
  d.subjects[0].archived = true;
  d.subjects.push({ ...d.subjects[0], id: 'open', name: 'Matemática', archived: false });
  return d;
};
const suspension = {
  id: 'event',
  scope: 'all',
  targets: [],
  cancel: true,
  title: 'Suspensión',
  date: '2025-03-17',
};
const stored = (p) =>
  p.evaluate(async () => {
    const snapshot = {};
    for (const key of ['state', 'backups', 'history', 'records', 'trash'])
      snapshot[key] = await localStore.read(key);
    return snapshot;
  });

test('la copia parcial conserva el ciclo cerrado y se admite tras una reapertura registrada', async ({
  page: p,
}) => {
  await open(p, closure());
  const original = await stored(p);
  const payload = await p.evaluate(() => sliceSchool(db(), 'subjects', 's'));
  payload.grades.push({ id: 'nuevo', subjectId: 's', studentId: 'a', eval: 'Final', value: 0 });
  const file = JSON.stringify({
    app: 'AulaDoc-scope',
    kind: 'subjects',
    version: 1,
    id: 's',
    data: payload,
  });
  await upload(p, 'cursada.json', file);
  await expect(p.locator('.snackbar')).toContainText('Cursada archivada');
  await expect(p.locator('#modalForm')).toHaveCount(0);
  expect(await stored(p)).toEqual(original);
  await act(p, 'openInstitution:i');
  await act(p, 'cycles');
  await field(p, 'method').selectOption('open');
  await field(p, 'reason').fill('Rectificación de acta');
  await submit(p);
  await upload(p, 'cursada.json', file);
  await field(p, 'add').check();
  await submit(p);
  await p.reload();
  await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
  const after = await data(p);
  expect(after.grades).toEqual(payload.grades);
  expect(after.subjects[0].archiveLog.at(-1).reason).toBe('Rectificación de acta');
  expect(
    await p.evaluate(async () =>
      (await localStore.read('backups')).some(
        (x) => x.id.startsWith('before-') && JSON.parse(x.raw).grades.length === 0,
      ),
    ),
  ).toBe(true);
});

test('una suspensión indirecta no cambia clases cerradas y se puede acotar a la cursada abierta', async ({
  page: p,
}) => {
  await open(p, closure());
  const original = await stored(p);
  await act(p, 'calendar');
  await act(p, 'eventNew');
  await field(p, 'type').selectOption('Receso');
  await field(p, 'date').fill('2025-03-16');
  await field(p, 'recessEnd').fill('2025-03-17');
  await field(p, 'title').fill('Feriado de prueba');
  await field(p, 'scope').selectOption('all');
  await submit(p);
  await expect(p.locator('#modalForm .snackbar')).toContainText('Cursada archivada');
  expect(await stored(p)).toEqual(original);
  await field(p, 'scope').selectOption('subjects');
  await p.locator('[name=target][value=open]').check();
  await submit(p);
  await expect(p.locator('#modalForm')).toHaveCount(0);
  expect(await p.evaluate(() => db().subjects.map((s) => autoTopics(s).length))).toEqual([0, 1]);
});

test('cambiar el alcance, borrar el feriado o mover datos hacia el archivo queda bloqueado incluso con respaldo previo', async ({
  page: p,
}) => {
  const d = closure();
  d.events = [suspension];
  d.tasks = [{ id: 't', title: 'Clase', subjectId: 'open' }];
  await open(p, d);
  const original = await stored(p);
  const verdict = await p.evaluate(async () => {
    const messages = [];
    for (const edit of [
      (d) => d.events.pop(),
      (d) => {
        d.events[0].title = 'Otro motivo';
      },
      (d) => Object.assign(d.events[0], { scope: 'subjects', targets: ['open'] }),
      (d) => {
        d.tasks[0].subjectId = 's';
      },
    ]) {
      const draft = db();
      edit(draft);
      try {
        await commit(draft, 'Cambio', { snapshot: true });
        messages.push('permitido');
      } catch (e) {
        messages.push(e.message);
      }
    }
    return messages;
  });
  expect(verdict.filter((x) => x.includes('Cursada archivada'))).toHaveLength(4);
  expect(await stored(p)).toEqual(original);
  await p.evaluate(() =>
    mutate((d) => {
      d.events[0].notes = 'Aviso administrativo';
      d.events.push({ ...d.events[0], id: 'next', date: '2026-03-17' });
      d.events.push({ ...d.events[0], id: 'notice', cancel: false });
    }),
  );
  expect((await data(p)).events).toHaveLength(3);
});

test('la restauración completa exige confirmación y respalda también el archivo cerrado', async ({
  page: p,
}) => {
  await open(p, closure());
  const original = await data(p);
  const file = await download(p, () => p.locator('#btnBackup').click());
  const backup = JSON.parse(await readFile(await file.path(), 'utf8'));
  backup.data.students[0].name = 'Datos recuperados';
  await upload(p, 'completa.json', JSON.stringify(backup));
  await expect(p.locator('#modalForm')).toContainText('reemplazarán todos');
  expect(await data(p)).toEqual(original);
  await field(p, 'approved').check();
  await submit(p);
  expect(await data(p)).toEqual(backup.data);
  expect(
    await p.evaluate(async () => JSON.parse((await localStore.read('backups', 'previous')).raw)),
  ).toEqual(original);
});
