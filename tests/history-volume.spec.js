import { test, expect, fixture, open, field, data, act, download, upload, submit } from './base.js';
import { readFile } from 'node:fs/promises';
function years() {
  const d = fixture(),
    model = d.subjects[0];
  d.subjects = [];
  d.students = [];
  for (let y = 2022; y <= 2026; y++) {
    const subjectId = y === 2026 ? 's' : 's' + y;
    d.subjects.push({
      ...model,
      id: subjectId,
      start: y + '-03-01',
      end: y + '-12-01',
      archived: y !== 2026,
      career: 'Prueba',
    });
    const people = Array.from({ length: 200 }, (_, i) => ({
      id: subjectId + 'p' + i,
      name: 'Persona ' + i,
      dni: String(90000000 + i),
      subjectId,
    }));
    d.students.push(...people);
    for (let day = 0; day < 60; day++)
      d.attendance.push({
        id: subjectId + 'r' + day,
        subjectId,
        date: new Date(Date.UTC(y, 2, day + 1)).toISOString().slice(0, 10),
        attendance: Object.fromEntries(
          people.map((p, j) => [p.id, ['P', 'A', 'J', 'T'][(day + j) % 4]]),
        ),
      });
  }
  return d;
}
// En la primera apertura se crea el índice de cinco años en una sola transacción.
// Este presupuesto solo se aplica a la migración inicial de la base grande.
async function migrateYears(p) {
  const d = years();
  const start = performance.now();
  await open(p, d, 'auladoc_v061', './', 15000);
  const duration = Math.round(performance.now() - start);
  test
    .info()
    .annotations.push({ type: 'Apertura con migración (ms)', description: String(duration) });
  console.log('Apertura y migración de 5 ciclos en ' + duration + ' ms');
  const imported = await data(p);
  expect(imported.students).toEqual(d.students);
  expect(imported.attendance).toEqual(d.attendance);
}
test('cinco ciclos y 60.000 marcas sobreviven a un respaldo y recuperación completos', async ({
  page: p,
}) => {
  test.setTimeout(90000);
  await migrateYears(p);
  const start = await data(p);
  const file = await download(p, () => p.locator('#btnBackup').click());
  const raw = await readFile(await file.path());
  expect(JSON.parse(raw).data).toEqual(start);
  await p.evaluate(() =>
    mutate((d) => {
      d.attendance.at(-1).attendance.sp0 = 'A';
    }, 'Corrección de prueba'),
  );
  expect((await data(p)).attendance.at(-1).attendance.sp0).toBe('A');
  await upload(p, 'historia.json', raw);
  await field(p, 'approved').check();
  await submit(p);
  await p.reload();
  await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
  expect(await data(p)).toEqual(start);
  expect(
    await p.evaluate(() => {
      const d = db();
      return [
        cohortSummary(d, 'i', 'Prueba', '2022', '2026').again,
        trajectoryRows(d, d.students.at(-1)).entries.map((v) => v.p.n),
      ];
    }),
  ).toEqual([200, [60, 60, 60, 60, 60]]);
});
test('una lectura por vista y un borrador no pisan cambios de otra revisión', async ({
  page: p,
}) => {
  test.setTimeout(60000);
  await migrateYears(p);
  await act(p, 'openInstitution:i');
  await act(p, 'openSubject:s');
  const counts = await p.evaluate(() => {
    const origin = localStore.copy;
    const result = [];
    let calls = 0;
    localStore.copy = () => {
      calls++;
      return origin();
    };
    try {
      for (const render of [
        home,
        institutionView,
        subjectView,
        () => academicGrid('grades'),
        () => academicGrid('attendance'),
      ]) {
        openSubjectById('s');
        calls = 0;
        render();
        result.push(calls);
      }
      return result;
    } finally {
      localStore.copy = origin;
    }
  });
  expect(counts).toEqual([1, 1, 1, 1, 1]);
  await expect(p.locator('.ad-grid select')).toHaveCount(800);
  await field(p, '0_0').selectOption('A');
  await p.evaluate(() =>
    mutate((d) => {
      d.attendance.find((x) => x.id === 'sr0').attendance.sp0 = 'T';
    }, 'Cambio posterior'),
  );
  await submit(p, '#academicGrid');
  await expect(p.locator('.snackbar')).toContainText('datos cambiaron');
  expect((await data(p)).attendance.find((x) => x.id === 'sr0').attendance.sp0).toBe('T');
});
