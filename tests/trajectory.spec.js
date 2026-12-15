import { test, expect, enter, act, fixture, field, data, submit } from './base.js';
import { readFileSync } from 'node:fs';
function records() {
  const d = fixture(),
    s = d.subjects[0];
  Object.assign(s, { commission: 'A', career: 'Ciencias' });
  d.institutions.push({ id: 'other', name: 'Escuela independiente' });
  d.subjects.push(
    { ...s, id: 'parallel', commission: 'B' },
    { ...s, id: 'past', start: '2024-03-01', end: '2024-12-20', archived: true },
    { ...s, id: 'outside', institutionId: 'other', name: 'Otro instituto' },
    { ...s, id: 'different', name: 'Química', commission: 'C' },
  );
  d.students.push(
    { ...d.students[0], id: 'old', subjectId: 'past' },
    { ...d.students[0], id: 'foreign', subjectId: 'outside' },
    { name: 'Alfa, Ana', id: 'twin', subjectId: 'different', dni: '99999' },
  );
  d.grades = [
    { id: 'g', studentId: 'a', subjectId: 's', eval: 'Parcial 1', value: 0 },
    { id: 'h', studentId: 'old', subjectId: 'past', eval: 'Parcial 1', value: 4 },
    { id: 'i', studentId: 'old', subjectId: 'past', eval: 'Recuperatorio 1', value: 8 },
    { id: 'j', studentId: 'foreign', subjectId: 'outside', eval: 'Prohibido', value: 10 },
    { id: 'k', studentId: 'twin', subjectId: 'different', eval: 'Homónimo', value: 6 },
  ];
  d.attendance = [{ id: 'a1', subjectId: 's', date: '2025-03-04', attendance: { a: 'A', b: 'T' } }];
  return d;
}
async function card(p, d) {
  await enter(p, d);
  await act(p, 'students');
  await act(p, 'studentCard:a');
}
test('trayectoria docente separa instituciones, homónimos, archivo, escalas, ceros e informe individual', async ({
  page: p,
}) => {
  const d = records();
  d.subjects.find((s) => s.id === 'past').alertRules = { maximum: 100 };
  await card(p, d);
  const initial = await data(p);
  await act(p, 'trajectory:a');
  const rows = p.locator('.trajectory-row');
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText('0%');
  await expect(rows.first()).toContainText('0 / 10');
  await expect(rows.last()).toContainText('Sin registros');
  await expect(rows.last()).toContainText('8 / 100');
  await expect(rows.last()).toContainText('Archivada');
  await rows.last().locator('summary').click();
  await expect(rows.last()).toContainText('Recuperatorio 1 · 8');
  await expect(p.locator('#trajectory')).not.toContainText(/Prohibido|Homónimo|Observación privada/);
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await p.emulateMedia({ media: 'print' });
  await expect(p.locator('#trajectory')).toBeHidden();
  await p.emulateMedia({ media: 'screen' });
  await rows.last().getByRole('button').click();
  await expect(p.locator('#studentReport')).toContainText('Recuperatorio 1');
  await expect(p.locator('[data-action="transfer:old"]')).toHaveCount(0);
  const exported = await p.evaluate(() => {
    openSubjectById('s');
    return individualReport('a');
  });
  expect(exported).not.toMatch(/Recuperatorio 1|2024|Trayectoria|Prohibido|Homónimo/);
  expect(await data(p)).toEqual(initial);
});
test('identificadores contradictorios o ausentes nunca unen inscripciones por nombre', async ({
  page: p,
}) => {
  const d = records();
  d.students.find((x) => x.id === 'old').name = 'Otra identidad';
  await card(p, d);
  await act(p, 'trajectory:a');
  await expect(p.locator('#trajectory')).toContainText('datos contradictorios');
  await expect(p.locator('.trajectory-row')).toHaveCount(1);
  expect(
    await p.evaluate(() => {
      const d = db(),
        st = d.students[0],
        old = d.students.find((x) => x.id === 'old');
      old.name = st.name;
      delete st.dni;
      delete old.dni;
      const legajo = trajectoryRows(d, st).entries.length;
      delete st.legajo;
      delete old.legajo;
      return [legajo, trajectoryRows(d, st).entries.length];
    }),
  ).toEqual([2, 1]);
});
test('cambio de comisión exige confirmación, conserva historia y separa listas en la fecha efectiva', async ({
  page: p,
}) => {
  await card(p, records());
  const initial = await data(p);
  await act(p, 'transfer:a');
  await expect(field(p, 'destination').locator('option')).toHaveCount(2);
  await field(p, 'destination').selectOption('parallel');
  await field(p, 'effective').fill('2025-03-04');
  await field(p, 'reason').fill('Cambio de turno');
  await submit(p);
  expect(await data(p)).toEqual(initial);
  await field(p, 'verified').check();
  await submit(p);
  await expect(p.locator('#modalForm')).toContainText('Hay asistencias de origen');
  expect(await data(p)).toEqual(initial);
  await field(p, 'effective').fill('2025-03-05');
  await submit(p);
  await expect(p.locator('#studentReport')).toContainText('Alfa, Ana');
  const after = await data(p),
    dest = after.students.find((x) => x.subjectId === 'parallel');
  expect(after.students.length).toBe(initial.students.length + 1);
  expect(dest.enrolled).toBe('2025-03-05');
  expect(dest.observations).toBeUndefined();
  expect(dest.condition).toBeUndefined();
  expect(after.grades).toEqual(initial.grades);
  expect(after.attendance).toEqual(initial.attendance);
  expect(after.students[0].situation).toBe('Traslado');
  expect(
    await p.evaluate(() =>
      ['s', 'parallel'].map((id) => {
        const st = db().students.find((x) => x.subjectId === id);
        return ['2025-03-04', '2025-03-05'].map((date) => activeOn(st, date));
      }),
    ),
  ).toEqual([
    [true, false],
    [false, true],
  ]);
  await act(p, 'trajectory:' + dest.id);
  await expect(p.locator('.trajectory-row')).toHaveCount(3);
  await expect(p.locator('.trajectory-row').first()).toContainText('Sin notas');
  await p.reload();
  await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
  expect(await data(p)).toEqual(after);
});
test('traslado con identificador ya registrado en destino se rechaza sin baja', async ({
  page: p,
}) => {
  const d = records();
  d.students.push({ ...d.students[0], subjectId: 'parallel', id: 'repeat', name: 'Otro nombre' });
  await card(p, d);
  const initial = await data(p);
  await act(p, 'transfer:a');
  await field(p, 'destination').selectOption('parallel');
  await field(p, 'effective').fill('2025-03-05');
  await field(p, 'reason').fill('Cambio de turno');
  await field(p, 'verified').check();
  await submit(p);
  await expect(p.locator('#modalForm')).toContainText('ya figura en destino');
  expect(await data(p)).toEqual(initial);
});
test('conciliar desde ambos historiales prepara la fecha correcta sin escrituras hasta guardar', async ({
  page: p,
}) => {
  const d = fixture();
  d.topics = [{ id: 't', subjectId: 's', date: '2025-04-03', number: 1, content: 'Mediciones' }];
  d.attendance = [{ id: 'a1', subjectId: 's', date: '2025-04-04', attendance: { a: 'A', b: 'J' } }];
  d.holidays = [{ id: 'h', subjectId: 's', date: '2025-04-07', reason: 'Suspensión' }];
  await enter(p, d);
  const initial = await data(p);
  await act(p, 'attendance');
  await act(p, 'attendanceHistory');
  await act(p, 'reconcile:attendance');
  await expect(p.locator('#classReview .item')).toHaveCount(2);
  await expect(p.locator('#classReview')).not.toContainText('07/04/2025');
  await p.getByRole('button', { name: 'Completar libro' }).click();
  await expect(field(p, 'date')).toHaveValue('2025-04-04');
  await expect(p.locator('#topicForm .date-mask')).toHaveValue('04/04/2025');
  expect(await data(p)).toEqual(initial);
  await field(p, 'number').fill('2');
  await field(p, 'content').fill('Introducción a la medición');
  await submit(p, '#topicForm');
  await act(p, 'reconcile:topics');
  await expect(p.locator('#classReview .item')).toHaveCount(1);
  await p.getByRole('button', { name: 'Preparar lista' }).click();
  await expect(p.locator('#appView')).toContainText('03/04/2025');
  expect((await data(p)).attendance).toEqual(initial.attendance);
  await act(p, 'setAttendance:a:T');
  await act(p, 'saveAttendance');
  await act(p, 'reconcile:attendance');
  await expect(p.locator('#classReview')).toContainText('No hay diferencias');
  expect((await data(p)).attendance.map((x) => x.attendance)).toEqual([
    { a: 'A', b: 'J' },
    { a: 'T', b: 'P' },
  ]);
});
test('las nuevas vistas y el traslado tienen controles etiquetados y sin desborde en móvil', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 760 });
  await card(p, records());
  await p.evaluate(readFileSync('node_modules/axe-core/axe.min.js', 'utf8'));
  const violations = await p.evaluate(async () => {
    const errors = [];
    for (const show of [
      () => trajectoryView('a'),
      () => reconcileView('attendance'),
      () => {
        studentCard('a');
        transferForm('a');
      },
    ]) {
      show();
      await Promise.all(document.getAnimations().map((animation) => animation.finished));
      const report = await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
        resultTypes: ['violations'],
      });
      errors.push(...report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]));
      if (document.documentElement.scrollWidth > innerWidth + 1) errors.push('desborde');
    }
    return errors;
  });
  expect(violations).toEqual([]);
});
