import { test, expect, act, open, enter, field, data, fixture, submit, download } from './base.js';
import { readFile } from 'node:fs/promises';
test('cruces de ciclos, días y cuatrimestres, filtros persistentes y semana efectiva', async ({
  page: p,
}) => {
  const d = fixture(),
    a = { id: 'block', subjectId: 's', institutionId: 'i', start: '11:00', end: '12:20', day: 1 };
  d.workSlots = [a];
  d.holidays.push({ id: 'h', date: '2025-04-07', reason: 'Feriado', subjectId: 's' });
  await open(p, d);
  const result = await p.evaluate(() => {
    const d = db(),
      a = d.workSlots[0],
      b = { id: 'w', start: '11:20', end: '13:00', day: 1, year: 2025, term: 1 };
    return [
      slotOverlap(a, b, d, 2025),
      slotOverlap(a, { ...b, year: 2026 }, d, 2025),
      slotOverlap(b, { ...b, term: 2 }, d, 2025),
      slotOverlap(a, { ...b, validFrom: '2025-04-07', validTo: '2025-04-07' }, d, 2025),
      slotOverlap(a, { ...b, start: '12:20' }, d, 2025),
    ];
  });
  expect(result).toEqual([true, false, false, false, false]);
  await act(p, 'weekly');
  await p.locator('#scheduleYear').selectOption('2025');
  await p.locator('#scheduleTerm').selectOption('1');
  await p.reload();
  await expect(p.locator('h1')).toBeVisible();
  await act(p, 'weekly');
  await expect(p.locator('#scheduleYear')).toHaveValue('2025');
  await expect(p.locator('#scheduleTerm')).toHaveValue('1');
  await field(p, 'effective').fill('2025-04-07');
  await expect(p.locator('.slot')).toHaveCount(0);
  await field(p, 'effective').fill('2025-04-14');
  await expect(p.locator('.slot')).toHaveCount(1);
  const file = await download(p, () => act(p, 'exportWork:slots'));
  expect(file.suggestedFilename()).toContain('.xlsx');
  await act(p, 'goSubject:s');
  await expect(p.locator('#appView h2').first()).toContainText('Física I');
});
test('tareas asociadas, agenda por rango y avisos de seguimiento', async ({ page: p }) => {
  await open(p);
  await act(p, 'tasks');
  await act(p, 'taskNew');
  await field(p, 'subjectId').selectOption('s');
  await field(p, 'status').selectOption('En proceso');
  await field(p, 'title').fill('Documentación');
  await field(p, 'owner').fill('Coordinación');
  await field(p, 'due').fill('2025-04-08');
  await field(p, 'remind').fill('2025-04-07');
  await submit(p);
  expect((await data(p)).tasks[0].institutionId).toBe('i');
  await field(p, 'taskFilter').selectOption('Vencidas');
  await expect(p.getByText('Documentación')).toBeVisible();
  await download(p, () => act(p, 'exportWork:tasks'));
  await act(p, 'calendar');
  await download(p, () => act(p, 'exportWork:events'));
  await act(p, 'agendaRange');
  await field(p, 'day').fill('2025-04-07');
  await expect(p.locator('#rangeList')).toContainText('Recordatorio');
  await field(p, 'range').selectOption('Semana');
  await expect(p.locator('#rangeList section')).toHaveCount(7);
  await expect(p.locator('#rangeList')).toContainText('Vencimiento');
  await field(p, 'range').selectOption('Mes');
  await expect(p.locator('#rangeList section')).toHaveCount(30);
  await act(p, 'allAlerts');
  await expect(p.locator('#appView')).toContainText('Tarea vencida');
  await p.locator('#rememberReview').click();
  await expect(p.locator('#appView details')).toHaveCount(1);
  await act(p, 'dashboard');
  await p.locator('#followTasks summary').click();
  await expect(p.getByText(/Coordinación/)).toBeVisible();
  const out = await download(p, () => p.locator('#summaryXlsx').click());
  expect((await readFile(await out.path())).length).toBeGreaterThan(1500);
});
test('plantillas sin envío automático y biblioteca por unidad', async ({ page: p }) => {
  const d = fixture();
  d.units = [
    { id: 'u', subjectId: 's', status: 'En curso', hours: 8, title: 'Óptica', due: '2025-03-05' },
  ];
  await enter(p, d);
  await act(p, 'messages');
  await act(p, 'messageNew');
  await field(p, 'template').selectOption('Recuperatorio');
  await field(p, 'channel').selectOption('WhatsApp');
  await submit(p);
  expect((await data(p)).messages[0]).toMatchObject({
    channel: 'WhatsApp',
    delivery: 'Preparado',
    title: 'Recuperatorio · Física I',
  });
  await act(p, 'backSubject');
  await act(p, 'plan');
  await download(p, () => act(p, 'exportWork:units'));
  await act(p, 'backSubject');
  await act(p, 'documents');
  await act(p, 'newDocument');
  await field(p, 'category').selectOption('Normativa');
  await field(p, 'title').fill('Documento');
  await field(p, 'unitId').selectOption('u');
  await field(p, 'url').fill('https://example.org/');
  await submit(p);
  await act(p, 'library');
  await p.locator('#findDoc').fill('optica');
  await expect(p.getByText('Documento')).toBeVisible();
});
test('exclusión institucional, historial automático y conflicto con clase dictada', async ({
  page: p,
}) => {
  const d = fixture();
  d.topics = [{ id: 'c', date: '2025-03-03', subjectId: 's', number: 1, content: 'Introducción' }];
  await open(p, d);
  await act(p, 'calendar');
  await act(p, 'eventNew');
  await field(p, 'type').selectOption('Suspensión');
  await field(p, 'title').fill('Sin clases');
  await field(p, 'date').fill('2025-03-03');
  await field(p, 'scope').selectOption('institutions');
  await field(p, 'target').check();
  await submit(p);
  await expect(p.locator('.snackbar')).toContainText('registros existentes');
  await field(p, 'date').fill('2025-03-04');
  await submit(p);
  expect(await p.evaluate(() => autoTopics(db().subjects[0]).map((x) => x.date))).toEqual([
    '2025-03-04',
  ]);
  await act(p, 'home');
  await act(p, 'openInstitution:i');
  await act(p, 'openSubject:s');
  await act(p, 'attendance');
  await act(p, 'chooseAttendanceDate');
  await field(p, 'date').fill('04032025');
  await submit(p);
  await act(p, 'saveAttendance');
  await expect(p.locator('.snackbar')).toContainText('sin cursado');
  expect((await data(p)).attendance).toHaveLength(0);
});
