import {
  test,
  expect,
  open,
  act,
  data,
  fixture,
  enter,
  field,
  submit,
  upload,
  download,
} from './base.js';
import { readFile } from 'node:fs/promises';
for (const key of ['auladoc_v05', 'auladoc_v061']) {
  test('migración única, sin borrar ' + key, async ({ page: p }) => {
    const d = fixture();
    d.foreign = { preserved: true };
    d.subjects[0].plan = [
      { id: 'u1', title: 'Unidad RC1', contents: 'Contenido', hours: 4, status: 'En desarrollo' },
    ];
    if (key === 'auladoc_v05') d.version = 5;
    await open(p, d, key);
    expect(await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)).toEqual(d);
    const first = await data(p);
    expect(first.units[0]).toMatchObject({ content: 'Contenido', status: 'En curso' });
    expect(first.foreign.preserved).toBe(true);
    await p.evaluate(() => localStorage.setItem('auladoc_v061', '{}'));
    await p.reload();
    await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
    expect(await data(p)).toEqual(first);
    expect(await p.evaluate(() => localStore.info().revision)).toBe(1);
  });
}
test('origen corrupto no se sobrescribe y admite recuperación confirmada', async ({ page: p }) => {
  await p.addInitScript(() => localStorage.setItem('auladoc_v061', 'dato roto'));
  await p.goto('./');
  await expect(p.locator('#bootFailure')).toBeVisible();
  expect(await p.evaluate(() => localStorage.getItem('auladoc_v061'))).toBe('dato roto');
  await upload(p, 'bien.json', JSON.stringify({ app: 'AulaDoc', version: 63, data: fixture() }));
  await field(p, 'approved').check();
  await p.locator('#modalForm .primary').click();
  await expect(p.locator('#appView').locator('b').filter({hasText:'Escuela de prueba'})).toBeVisible();
});
test('respaldo externo, cancelación, contraseña, datos dañados y vuelta atrás', async ({
  page: p,
}) => {
  await open(p);
  const original = await data(p),
    dl = await download(p, () => p.locator('#btnBackup').click());
  const raw = await readFile(await dl.path(), 'utf8');
  expect(JSON.parse(raw).data).toEqual(original);
  for (const version of [5, 61, 63, 70])
    expect(
      await p.evaluate(
        ([raw, v]) =>
          decodeBackup(JSON.stringify({ ...JSON.parse(raw), version: v })).students.length,
        [raw, version],
      ),
    ).toBe(2);
  const invalid = fixture();
  invalid.students[0].subjectId = 'otra';
  await upload(p, 'mal.json', JSON.stringify({ app: 'AulaDoc', version: 63, data: invalid }));
  await expect(p.locator('.snackbar')).toContainText('No se restauró');
  expect(await data(p)).toEqual(original);
  await act(p, 'archive');
  await act(p, 'seal');
  await field(p, 'pass').fill('clave-prueba-01');
  await field(p, 'verify').fill('clave-prueba-01');
  const protectedFile = await download(p, () => submit(p));
  const encrypted = await readFile(await protectedFile.path(), 'utf8');
  expect(encrypted).not.toContain('Escuela');
  await upload(p, 'test.json', encrypted);
  await field(p, 'pass').fill('clave-erronea');
  await submit(p);
  await expect(p.locator('.snackbar')).toContainText('incorrecta');
  await field(p, 'pass').fill('clave-prueba-01');
  await submit(p);
  await expect(field(p, 'approved')).toBeVisible();
  await p.locator('#closeModal').click();
  const changed = fixture();
  changed.institutions[0].name = 'Nueva';
  await upload(p, 'test.json', JSON.stringify({ app: 'AulaDoc', version: 70, data: changed }));
  await field(p, 'approved').check();
  await submit(p);
  await expect(p.locator('#appView').locator('b').filter({hasText:/^Nueva$/})).toBeVisible();
  await act(p, 'undoLocal');
  await field(p, 'approved').check();
  await submit(p);
  expect(await data(p)).toEqual(original);
});
test('fallo transaccional no confirma cambios ni deja historial fantasma', async ({ page: p }) => {
  await open(p);
  const before = await data(p);
  const result = await p.evaluate(async () => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (row) {
      if (this.name === 'state') throw new DOMException('Simulado', 'QuotaExceededError');
      return original.call(this, row);
    };
    try {
      await mutate((d) => (d.institutions[0].name = 'Falso'));
      return false;
    } catch {
      return true;
    } finally {
      IDBObjectStore.prototype.put = original;
    }
  });
  expect(result).toBe(true);
  await expect(p.locator('#dataNotice')).toContainText('No se guardó');
  expect(await p.evaluate(async () => (await localStore.read('history')).length)).toBe(1);
  await p.reload();
  await expect(p.locator('h1')).toBeVisible();
  expect(await data(p)).toEqual(before);
});
test('dos pestañas con la misma revisión no pisan datos', async ({ page: p, context }) => {
  await open(p);
  const other = await context.newPage();
  await open(other, null);
  const update = (page, name) =>
    page.evaluate(async (n) => {
      try {
        await mutate((d) => (d.institutions[0].name = n));
        return true;
      } catch {
        return false;
      }
    }, name);
  const res = await Promise.all([update(p, 'Uno'), update(other, 'Dos')]);
  expect(res.filter(Boolean)).toHaveLength(1);
  await p.reload();
  await expect(p.locator('h1')).toBeVisible();
  expect((await data(p)).institutions[0].name).toBe(res[0] ? 'Uno' : 'Dos');
  await other.close();
});
test('papelera restaura alumno y dependencias sin pisar cambios de compañeros', async ({
  page: p,
}) => {
  const d = fixture();
  d.grades = [{ id: 'g', subjectId: 's', studentId: 'a', eval: 'Parcial 1', value: 9 }];
  d.attendance = [{ id: 'r', date: '2025-03-03', subjectId: 's', attendance: { a: 'T', b: 'P' } }];
  await enter(p, d);
  await act(p, 'students');
  await act(p, 'deleteStudent:a');
  expect((await data(p)).grades).toEqual([]);
  await p.evaluate(() => mutate((d) => (d.attendance[0].attendance.b = 'A')));
  await act(p, 'archive:trash');
  await p.locator('[data-recover]').click();
  await expect(p.locator('[data-recover]')).toHaveCount(0);
  const after = await data(p);
  expect(after.attendance[0].attendance).toEqual({ a: 'T', b: 'A' });
  expect(after.grades).toEqual(d.grades);
  await act(p, 'archive:history');
  await expect(p.getByText('Recuperación desde papelera')).toBeVisible();
});
test('papelera institucional, respaldo diario y manual', async ({ page: p }) => {
  const d = fixture();
  d.workSlots = [
    { id: 'w', subjectId: 's', institutionId: 'i', day: 2, start: '12:00', end: '13:00' },
  ];
  d.events = [{ id: 'e', targets: ['s'], scope: 'subjects', title: 'Clase', date: '2025-04-01' }];
  await open(p, d);
  const first = await data(p);
  await act(p, 'deleteInstitution:i');
  const now = await data(p);
  for (const k of ['events', 'workSlots', 'students', 'subjects', 'institutions'])
    expect(now[k]).toEqual([]);
  await act(p, 'archive:trash');
  await p.locator('[data-recover]').click();
  await expect(p.locator('[data-recover]')).toHaveCount(0);
  expect(await data(p)).toEqual(first);
  await act(p, 'archive:backups');
  await act(p, 'snapshot');
  await expect(p.getByText('Copia manual', { exact: true })).toBeVisible();
  await expect(p.getByText('Cierre diario')).toHaveCount(1);
});
test('respaldo parcial no expone otras instituciones ni reemplaza cambios locales', async ({
  page: p,
}) => {
  const d = fixture();
  d.institutions.push({ id: 'i2', name: 'Otra escuela' });
  d.subjects.push({ ...d.subjects[0], institutionId: 'i2', id: 's2', name: 'No incluir' });
  d.students.push({ id: 'f', name: 'Docente externo', subjectId: 's2' });
  await enter(p, d);
  const file = await download(p, () => act(p, 'scopeSubject:s'));
  const raw = await readFile(await file.path(), 'utf8');
  expect(raw).not.toMatch(/No incluir|Otra escuela|Docente externo/);
  await p.evaluate(() =>
    mutate((d) => {
      d.students = d.students.filter((s) => s.id !== 'a');
      d.students[0].name = 'Editado';
    }),
  );
  await upload(p, 'parcial.json', raw);
  await field(p, 'add').check();
  await submit(p);
  const restored = await data(p);
  expect(restored.students.map((s) => s.name).sort()).toEqual([
    'Alfa, Ana',
    'Docente externo',
    'Editado',
  ]);
  await act(p, 'openInstitution:i');
  const other = await download(p, () => act(p, 'scopeInstitution:i'));
  expect(JSON.parse(await readFile(await other.path(), 'utf8')).kind).toBe('institutions');
});
test('índices de consulta, política configurable y compatibilidad con archivo experimental', async ({
  page: p,
}) => {
  const d = fixture();
  d.attendance = [{ id: 'r1', subjectId: 's', date: '2025-05-12', attendance: { a: 'T' } }];
  await p.addInitScript(() => {
    if (!location.href.startsWith('http')) return;
    const q = indexedDB.open('AulaDocArchive', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('snapshots', { keyPath: 'id' });
    q.onsuccess = () => {
      q.result
        .transaction('snapshots', 'readwrite')
        .objectStore('snapshots')
        .put({ id: 'latest', raw: localStorage.getItem('auladoc_v061'), at: '2025-05-13T20:00:00Z' });
      q.result.close();
    };
  });
  await open(p, d);
  expect(
    await p.evaluate(() => localStore.query('attendance', 's', '2025-05-01', '2025-05-31')),
  ).toEqual(d.attendance);
  await act(p, 'archive');
  await expect(p.getByText('antigua-latest')).toBeVisible();
  await act(p, 'retention');
  await field(p, 'days').fill('5');
  await submit(p);
  expect((await data(p)).preferences.days).toBe(5);
  await p.evaluate(() => mutate((d) => (d.attendance = [])));
  expect(await p.evaluate(() => localStore.query('attendance', 's'))).toEqual([]);
});

test('la limpieza de papelera preserva legajos y vínculos al superar 100 borrados ordinarios', async ({
  page: p,
}) => {
  test.setTimeout(90000);
  const d = fixture();
  d.grades = [{ id: 'g', studentId: 'a', subjectId: 's', eval: 'Parcial 1', value: 0 }];
  d.attendance = [{ id: 'r', subjectId: 's', date: '2025-04-03', attendance: { a: 'T', b: 'J' } }];
  d.tasks = Array.from({ length: 101 }, (_, i) => ({
    id: 't' + i,
    title: 'Tarea ' + i,
    done: false,
  }));
  await enter(p, d);
  await act(p, 'students');
  await act(p, 'deleteStudent:a');
  const counts = await p.evaluate(async () => {
    for (let n = 0; n < 101; n++)
      await mutate((x) => {
        x.tasks.shift();
      }, 'Eliminar tarea ' + n);
    const rows = await localStore.read('trash');
    return [
      rows.length,
      rows.filter(protectedGroup).length,
      rows.some((x) => x.reason === 'Eliminar tarea 0'),
    ];
  });
  expect(counts).toEqual([101, 1, false]);
  await p.reload();
  await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
  await act(p, 'archive:trash');
  await p.getByRole('button', { name: 'Solo protegidos · 1' }).click();
  await expect(p.locator('[data-recover]')).toHaveCount(1);
  await p.getByRole('button', { name: 'Recuperar grupo' }).click();
  await expect(p.locator('#protectedTrash')).toHaveCount(0);
  const final = await data(p);
  expect(final.grades).toEqual(d.grades);
  expect(final.attendance).toEqual(d.attendance);
  expect(final.students).toHaveLength(2);
  expect(final.tasks).toEqual([]);
});
