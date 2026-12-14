import { test, expect, open, enter, act, fixture, field, data, submit } from './base.js';
test('cierre por año con copia y reapertura justificada no toca el otro ciclo', async ({ page: p }) => {
  const d = fixture();
  d.subjects.push({ ...d.subjects[0], id: 'q', start: '2024-03-01', end: '2024-11-30' });
  await open(p, d);
  await act(p, 'openInstitution:i');
  await act(p, 'cycles');
  await field(p, 'reason').fill('Actas revisadas');
  await submit(p);
  expect((await data(p)).subjects.map((x) => !!x.archived)).toEqual([true, false]);
  expect(
    await p.evaluate(async () =>
      (await localStore.read('backups')).some((x) => x.label === 'Antes del cambio de ciclo'),
    ),
  ).toBe(true);
  await act(p, 'cycles');
  await field(p, 'method').selectOption('open');
  await field(p, 'reason').fill('Corrección documentada');
  await submit(p);
  expect((await data(p)).subjects[0].archiveLog[1].reason).toBe('Corrección documentada');
});
test('reprogramación confirmada salta asueto y fin de semana y conserva completadas', async ({
  page: p,
}) => {
  const d = fixture();
  d.units = [
    { id: 'u1', subjectId: 's', title: 'Luz', hours: 5, due: '2025-04-04', status: 'Pendiente' },
    { id: 'u2', subjectId: 's', title: 'Color', hours: 2, due: '2025-04-04', status: 'Completada' },
  ];
  d.holidays = ['2025-04-04', '2025-04-07'].map((date, i) => ({
    id: 'h' + i,
    date,
    reason: 'Suspensión',
    subjectId: 's',
  }));
  await enter(p, d);
  await act(p, 'plan');
  await act(p, 'replan');
  await expect(p.locator('#modalForm')).toContainText('08/04/2025');
  await submit(p);
  expect((await data(p)).units.map((x) => x.due)).toEqual(['2025-04-08', '2025-04-04']);
});
test('plantilla de reglas se aplica únicamente a materias nuevas de la institución', async ({
  page: p,
}) => {
  const d = fixture();
  d.subjects[0].minAttendance = 82;
  d.subjects.push({ ...d.subjects[0], id: 's2', name: 'Otro espacio' });
  await enter(p, d);
  await act(p, 'rules');
  await field(p, 'late').selectOption('0.5');
  await field(p, 'shared').check();
  await submit(p, '#rulesForm');
  await act(p, 'backInstitution');
  await act(p, 'newSubject');
  await expect(field(p, 'minAttendance')).toHaveValue('82');
  await field(p, 'name').fill('Álgebra');
  await field(p, 'start').fill('01032025');
  await field(p, 'end').fill('31032025');
  await p.locator('[name=weekday][value="1"]').check();
  await submit(p, '#subjectForm');
  const result = await data(p);
  expect(result.subjects[1].alertRules).toBeUndefined();
  expect(result.subjects[2].alertRules.late).toBe(0.5);
});
test('una nota o asistencia distinta bloquea la importación completa', async ({ page: p }) => {
  const d = fixture();
  d.attendance = [{ id: 'r', subjectId: 's', date: '2025-03-04', attendance: { a: 'P' } }];
  d.grades = [{ id: 'g', subjectId: 's', studentId: 'a', eval: 'Parcial 1', value: 6 }];
  await enter(p, d);
  await p.evaluate(() =>
    tablePreview('attendance', 's', [
      ['2025-03-04', '00456', 'T'],
      ['2025-03-04', '00123', 'A'],
    ]),
  );
  await expect(p.locator('#modalForm')).toContainText('difiere');
  await submit(p);
  const alert = p.locator('#modalForm > .snackbar');
  await expect(alert).toContainText('No se guardó ningún registro');
  const bounds = await alert.boundingBox();
  expect(bounds.y + bounds.height).toBeLessThanOrEqual((await p.locator('#closeModal').boundingBox()).y);
  await p.locator('#closeModal').click();
  await expect(alert).toHaveCount(0);
  await p.evaluate(() =>
    tablePreview('grades', 's', [
      ['00456', 'Parcial 1', '10'],
      ['00123', 'Parcial 1', '3'],
    ]),
  );
  await expect(p.locator('#modalForm')).toContainText('difiere');
  await submit(p);
  expect((await data(p)).attendance).toEqual(d.attendance);
  expect((await data(p)).grades).toEqual(d.grades);
});
