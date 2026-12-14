import { test, expect, act, enter, fixture, disconnect, data, field, submit, download } from './base.js';
import { readFile } from 'node:fs/promises';
async function makeExcel(p, rows) {
  return Buffer.from(
    await p.evaluate((rows) => {
      const w = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(w, XLSX.utils.aoa_to_sheet(rows), 'Prueba');
      return XLSX.write(w, { bookType: 'xlsx', type: 'base64' });
    }, rows),
    'base64',
  );
}
async function importSheet(p, module, buf, name = 'archivo.xlsx') {
  await act(p, 'tableImport:' + module);
  await p.locator('#tableFile').setInputFiles({
    name,
    buffer: buf,
    mimeType: name.endsWith('.csv')
      ? 'text/csv'
      : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  await submit(p);
  await expect(p.locator('#dialogTitle')).toContainText('2 de 4');
  await submit(p);
  await expect(p.locator('#dialogTitle')).toContainText('3 de 4');
  await submit(p);
  await expect(p.locator('#dialogTitle')).toContainText('4 de 4');
}
test('asistencia matricial real XLSX, 233 válidos más 7 errores, bloqueo y corrección', async ({
  page: p,
}) => {
  const d = fixture();
  d.students = Array.from({ length: 24 }, (_, i) => ({
    id: 'st' + i,
    name: 'Persona ' + i,
    dni: String(1000 + i),
    subjectId: 's',
  }));
  await enter(p, d);
  await act(p, 'attendance');
  const headers = ['DNI', ...Array.from({ length: 10 }, (_, i) => i + 1 + '/04/2025')];
  const rows = [
    headers,
    ...d.students.map((s, i) => [
      s.dni,
      ...Array.from({ length: 10 }, (_, j) =>
        i === 0 && j < 7 ? 'X' : ['P', 'A', 'J', 'T'][(i + j) % 4],
      ),
    ]),
  ];
  await importSheet(p, 'attendance', await makeExcel(p, rows));
  await expect(p.locator('#modalForm')).toContainText('233 nuevos · 0 duplicados omitidos · 7 errores');
  await expect(p.locator('#modalForm')).toContainText('Celda Excel B2');
  await submit(p);
  expect((await data(p)).attendance).toEqual([]);
  await p.locator('#closeModal').click();
  rows[1] = rows[1].map((v) => (v === 'X' ? 'T' : v));
  const file = await makeExcel(p, rows);
  await importSheet(p, 'attendance', file);
  await expect(p.locator('#modalForm')).toContainText('240 nuevos');
  await submit(p);
  const stored = await data(p);
  expect(stored.attendance).toHaveLength(10);
  expect(stored.attendance[0].attendance.st0).toBe('T');
  await act(p, 'attendance');
  await importSheet(p, 'attendance', file);
  await expect(p.locator('#modalForm')).toContainText('240 duplicados omitidos');
  await submit(p);
  expect((await data(p)).attendance).toEqual(stored.attendance);
  await act(p, 'students');
  await act(p, 'studentCard:st0');
  await expect(p.locator('#studentReport')).toContainText('01/04/2025 · Tardanza');
});
test('CSV de alumnos con tildes, ceros, comillas y pegado con duplicados', async ({ page: p }) => {
  await enter(p);
  await act(p, 'students');
  await act(p, 'bulk');
  await field(p, 'rows').fill('Alfa, Ana\tL1\t00123\nCruz, Carmen\tL7\t00789\ta@example.org');
  await submit(p);
  await expect(p.locator('#modalForm')).toContainText('1 nuevos · 1 duplicados');
  await submit(p);
  await act(p, 'students');
  const csv = Buffer.from(
    '\uFEFF"Apellido";"Nombre";"DNI";"Legajo";"Observaciones"\r\n"Pérez";"Inés";"00035";"001";"dato; con separador"\r\n',
  );
  await importSheet(p, 'students', csv, 'alumnos.csv');
  await submit(p);
  const d = await data(p);
  expect(d.students.at(-1)).toMatchObject({
    name: 'Pérez, Inés',
    dni: '00035',
    legajo: '001',
    observations: 'dato; con separador',
  });
  await act(p, 'students');
  await act(p, 'tableExport:students');
  await field(p, 'format').selectOption('csv');
  const out = await download(p, () => submit(p));
  const text = await readFile(await out.path(), 'utf8');
  expect(text).toContain('"00035"');
  expect(text).toContain('Inés');
  await act(p, 'template:students');
  await field(p, 'mode').selectOption('roster');
  const sample = await download(p, () => submit(p));
  expect(sample.suggestedFilename()).toMatch(/\.xlsx$/);
});
test('Excel de notas cero y coma decimal, exportación sin red y reimportación de matriz', async ({
  page: p,
  context,
  offlineOrigin,
  browserName,
}) => {
  await enter(p, undefined, offlineOrigin.url);
  await act(p, 'grades');
  const file = await makeExcel(p, [
    ['DNI', 'Parcial 1', 'TP'],
    ['00123', '0', '8,5'],
    ['00456', '9', '-'],
  ]);
  await importSheet(p, 'grades', file);
  await submit(p);
  const stored = await data(p);
  expect(stored.grades.map((g) => g.value)).toEqual([0, 8.5, 9]);
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await disconnect(p, offlineOrigin, browserName);
  await p.reload();
  await expect(p.locator('h1')).toBeVisible();
  await act(p, 'openInstitution:i');
  await act(p, 'openSubject:s');
  await act(p, 'grades');
  await act(p, 'tableExport:grades');
  const dl = await download(p, () => submit(p));
  const bytes = await readFile(await dl.path());
  expect(bytes.slice(0, 2).toString()).toBe('PK');
  await p.evaluate(() => mutate((d) => (d.grades = [])));
  await importSheet(p, 'grades', bytes);
  await submit(p);
  expect((await data(p)).grades.map((g) => g.value)).toEqual([0, 8.5, 9]);
  await context.setOffline(false);
});
test('JSON por módulo conserva datos personales, omite repetidos y rechaza referencias inválidas', async ({
  page: p,
}) => {
  await enter(p);
  await act(p, 'students');
  const dl = await download(p, () => act(p, 'exportModule:students'));
  const raw = await readFile(await dl.path());
  await p.evaluate(() => mutate((d) => d.students.pop()));
  await act(p, 'importModule:students');
  await p
    .locator('#moduleFile')
    .setInputFiles({ name: 'datos.json', mimeType: 'application/json', buffer: raw });
  await submit(p);
  expect((await data(p)).students[1].dni).toBe('00456');
  await act(p, 'grades');
  await act(p, 'importModule:grades');
  await p.locator('#moduleFile').setInputFiles({
    name: 'notas.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        app: 'AulaDoc-module',
        kind: 'grades',
        students: [],
        rows: [{ studentId: 'no-existe', eval: 'Prueba', value: 9 }],
      }),
    ),
  });
  await submit(p);
  await expect(p.locator('.snackbar')).toContainText('inválid');
  expect((await data(p)).grades).toHaveLength(0);
});
test('libro desde planilla y Excel general con las ocho hojas', async ({ page: p }) => {
  await enter(p);
  await act(p, 'topics');
  await importSheet(
    p,
    'topics',
    await makeExcel(p, [
      ['Fecha', 'Clase', 'Contenido', 'Actividades'],
      ['25/03/2025', '1', 'Potencia', 'Resolver'],
    ]),
  );
  await submit(p);
  expect((await data(p)).topics[0].date).toBe('2025-03-25');
  await act(p, 'fullExport:subject');
  const dl = await download(p, () => submit(p));
  const base64 = (await readFile(await dl.path())).toString('base64');
  const names = await p.evaluate((x) => XLSX.read(x, { type: 'base64' }).SheetNames, base64);
  expect(names).toEqual([
    'Información general',
    'Alumnos',
    'Asistencia',
    'Asistencia registros',
    'Calificaciones',
    'Notas registros',
    'Libro de temas',
    'Resumen académico',
  ]);
});

test('errores de filas individuales señalan la celda original al corregir filas y columnas vacías', async ({
  page: p,
}) => {
  await enter(p);
  await act(p, 'grades');
  const file = await makeExcel(p, [
    [],
    [],
    [null, null, 'Nota', null, 'DNI', null, 'Evaluación'],
    [],
    [null, null, '0', null, '00123', null, 'Parcial 1'],
    [],
    [null, null, '11', null, '00456', null, 'Parcial 1'],
    [null, null, '8', null, '00000', null, 'TP'],
  ]);
  await importSheet(p, 'grades', file);
  const form = p.locator('#modalForm');
  await expect(form).toContainText('Celda Excel C7: Nota inválida');
  await expect(form).toContainText('Celda Excel E8: Alumno no encontrado');
  await submit(p);
  expect((await data(p)).grades).toEqual([]);
  await p.locator('#rowEditor summary').click();
  await field(p, 'review2').fill('6');
  await p.locator('#applyRow').click();
  await expect(form).not.toContainText('Celda Excel C7');
  await expect(form).toContainText('Celda Excel E8');
  await p.locator('#rowEditor summary').click();
  await field(p, 'review0').fill('00456');
  await p.locator('#applyRow').click();
  await submit(p);
  expect((await data(p)).grades.map((x) => x.value)).toEqual([0, 6, 8]);
});
test('errores matriciales distinguen la celda de identidad de la celda de asistencia', async ({
  page: p,
}) => {
  await enter(p);
  await act(p, 'attendance');
  const file = await makeExcel(p, [
    [],
    [null, 'DNI', null, '03/03/2025'],
    [],
    [null, '999', null, 'T'],
    [null, '00123', null, 'X'],
  ]);
  await importSheet(p, 'attendance', file);
  await expect(p.locator('#modalForm')).toContainText('Celda Excel B4: Alumno no encontrado');
  await expect(p.locator('#modalForm')).toContainText('Celda Excel D5: Estado no admitido');
  await submit(p);
  expect((await data(p)).attendance).toEqual([]);
});
