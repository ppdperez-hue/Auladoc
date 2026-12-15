import { test, expect, open, enter, fixture, act, field, submit, download, data } from './base.js';
import { readFile } from 'node:fs/promises';

async function excel(p, selector, name) {
  const dl = await download(p, () => p.locator(selector).click());
  return p.evaluate(
    ([b, name]) => {
      const wb = XLSX.read(b, { type: 'base64' });
      return XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1 });
    },
    [(await readFile(await dl.path())).toString('base64'), name],
  );
}

test('semáforos opcionales validan límites y preservan el cero, el vacío, los filtros y Excel', async ({
  page: p,
}) => {
  const d = fixture();
  d.subjects.push({ ...d.subjects[0], id: 'empty', name: 'Otra comisión' });
  d.grades = [{ id: 'g', subjectId: 's', studentId: 'a', eval: 'Parcial 1', value: 0 }];
  await enter(p, d);
  await act(p, 'rules');
  const panel = p.locator('#signalRules');
  await panel.locator('summary').click();
  const initial = await data(p);
  await field(p, 'warn_attendance').fill('80');
  await submit(p, '#rulesForm');
  await expect(p.locator('.snackbar')).toContainText('dos límites');
  expect(await data(p)).toEqual(initial);
  await field(p, 'risk_attendance').fill('90');
  await submit(p, '#rulesForm');
  await expect(p.locator('.snackbar')).toContainText('dos límites');
  expect(await data(p)).toEqual(initial);
  const limits = {
    students: [3, 2],
    attendance: [80, 70],
    score: [65, 50],
    conditions: [25, 50],
    progress: [60, 40],
    drop: [0, 10],
    alerts: [100, 200],
  };
  for (const [key, [a, b]] of Object.entries(limits)) {
    await field(p, 'warn_' + key).fill(String(a));
    await field(p, 'risk_' + key).fill(String(b));
  }
  await submit(p, '#rulesForm');
  expect((await data(p)).subjects[0].alertRules.panelLimits).toEqual(limits);
  await p.reload();
  await act(p, 'dashboard');
  const labels = ['Atención', 'Sin datos', 'Crítico', 'Crítico', 'Sin datos', 'En rango', 'En rango'];
  await expect(p.locator('#stats .panel-signal')).toHaveText(labels);
  const sheet = await excel(p, '#summaryXlsx', 'Tablero');
  expect(sheet[1].slice(-7)).toEqual(labels);
  await field(p, 'courseFilter').selectOption('empty');
  await expect(p.locator('#stats .panel-signal')).toHaveCount(0);
  expect(
    await p.evaluate(() => {
      const d = db();
      d.subjects[0].alertRules.panelLimits.drop = [55, 30];
      try {
        parseDB(JSON.stringify(d));
        return false;
      } catch (e) {
        return e.message.includes('dos límites');
      }
    }),
  ).toBe(true);
});

function cohorts() {
  const d = fixture(),
    s = d.subjects[0];
  s.career = 'Ciencias';
  d.subjects.push(
    { ...s, id: 'next', start: '2026-03-01', end: '2026-12-30' },
    { ...s, id: 'earlier', start: '2024-03-01', end: '2024-12-30', archived: true },
    { ...s, id: 'repeat', name: 'Matemática' },
    { ...s, id: 'later', name: 'Lengua', start: '2026-03-01', end: '2026-12-30' },
    { ...s, id: 'third', name: 'Historia', career: 'Letras', start: '2026-03-01', end: '2026-12-30' },
  );
  d.students.push(
    { ...d.students[0], id: 'a2', subjectId: 'repeat' },
    { ...d.students[0], id: 'a3', subjectId: 'next', situation: 'Baja' },
    { ...d.students[0], id: 'a4', subjectId: 'later', situation: 'Abandono' },
    { ...d.students[1], id: 'other', subjectId: 'third' },
    { id: 'previous', subjectId: 'earlier', name: 'Primera cohorte', dni: '111' },
    { id: 'previous2', subjectId: 's', name: 'Primera cohorte', dni: '111' },
    { id: 'missing', subjectId: 's', name: 'Sin datos' },
    { id: 'ambiguous', subjectId: 's', name: 'Una persona', dni: '2000' },
    { id: 'ambiguous2', subjectId: 'next', name: 'Otra persona', dni: '2000' },
  );
  return d;
}
test('cohortes con ingreso previo, doble matrícula, conflictos, padrón incompleto y otra carrera', async ({
  page: p,
}) => {
  await open(p, cohorts());
  await act(p, 'dashboard');
  await p.locator('#cohortPanel summary').click();
  await expect(p.locator('#cohort')).toContainText('Elegí una institución');
  await p.locator('#org').selectOption('i');
  await field(p, 'careerFilter').selectOption('Ciencias');
  await p.locator('#cohortPanel summary').click();
  await field(p, 'cohortFrom').selectOption('2025');
  const result = p.locator('#cohortResult');
  await expect(result.locator('b')).toHaveText(['2', '1', '1', '1', '1', '1']);
  await expect(result).toContainText('50%');
  await expect(result).not.toContainText(/Alfa|Beta|00123|00456/);
  const rows = await excel(p, '#cohortExport', 'Cohorte');
  expect(rows.at(-1)).toEqual([
    'Escuela de prueba',
    'Ciencias',
    '2025',
    '2026',
    'Sin reinscripción observada (%)',
    50,
  ]);
  expect(JSON.stringify(rows)).not.toMatch(/Alfa|Beta|00123|00456/);
  await field(p, 'cohortFrom').selectOption('2024');
  await field(p, 'cohortTo').selectOption('2025');
  await expect(result.locator('b')).toHaveText(['1', '1', '0', '0', '0', '0']);
  await field(p, 'cohortFrom').selectOption('2025');
  await expect(field(p, 'cohortTo')).toHaveValue('2026');
  await field(p, 'careerFilter').selectOption('Letras');
  await expect(p.locator('#cohortResult')).toHaveCount(0);
});
