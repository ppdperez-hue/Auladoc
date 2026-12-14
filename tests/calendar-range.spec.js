import { test, expect, open, enter, fixture, field, act, data, submit, download } from './base.js';
import { readFile } from 'node:fs/promises';

async function readSheet(p, k) {
  const dl = await download(p, () => act(p, 'exportWork:' + k));
  const bytes = (await readFile(await dl.path())).toString('base64');
  return p.evaluate((b) => {
    const wb = XLSX.read(b, { type: 'base64' });
    return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
  }, bytes);
}
const recess = {
  id: 'e',
  title: 'Receso de prueba',
  type: 'Receso',
  scope: 'subjects',
  targets: ['s'],
  cancel: true,
  date: '2025-03-14',
  recessEnd: '2025-03-18',
};
test('receso por materia, calendario diario, libro, horario, ICS, Excel y edición de los extremos', async ({
  page: p,
}) => {
  const d = fixture();
  d.subjects.push({ ...d.subjects[0], id: 'other', name: 'Física II' });
  await p.clock.setFixedTime(new Date('2025-03-17T19:00:00Z'));
  await open(p, d);
  await act(p, 'calendar');
  await act(p, 'eventNew');
  await expect(field(p, 'recessEnd')).toHaveCount(0);
  await field(p, 'type').selectOption('Receso');
  await field(p, 'title').fill(recess.title);
  await field(p, 'scope').selectOption('subjects');
  await p.locator('[name=target][value=s]').check();
  await field(p, 'date').fill(recess.date);
  await field(p, 'recessEnd').fill('2025-03-12');
  await submit(p);
  await expect(p.locator('.snackbar')).toContainText('final del receso');
  expect((await data(p)).events).toEqual([]);
  await field(p, 'recessEnd').fill(recess.recessEnd);
  await submit(p);
  const [event] = (await data(p)).events;
  expect(event).toMatchObject({ ...recess, id: event.id });
  await expect(p.locator('#appView')).toContainText('14/03/2025 al 18/03/2025');
  await expect(p.locator('#appView')).toContainText('hasta el 18/03/2025');
  const getBlocked = () =>
    p.evaluate(() => {
      const d = db();
      return d.subjects.map((s) => [
        excludedDates(s, d).length,
        autoTopics(s, d).map((t) => [t.date, t.content]),
        slotApplies({ subjectId: s.id, day: 1 }, d, '2025-03-17'),
      ]);
    });
  const dates = ['2025-03-14', '2025-03-17', '2025-03-18'];
  expect(await getBlocked()).toEqual([
    [5, dates.map((date) => [date, recess.title]), false],
    [0, [], true],
  ]);
  const ics = await download(p, () => act(p, 'eventICS:' + event.id));
  expect(await readFile(await ics.path(), 'utf8')).toContain(
    'DTSTART;VALUE=DATE:20250314\r\nDTEND;VALUE=DATE:20250319',
  );
  const agenda = await readSheet(p, 'events');
  expect(agenda).toHaveLength(1);
  expect(agenda[0]).toMatchObject({
    Evento: recess.title,
    Fecha: recess.date,
    'Hasta inclusive': recess.recessEnd,
  });
  await act(p, 'agendaRange');
  await expect(p.locator('#rangeList')).toContainText(recess.title);
  await field(p, 'range').selectOption('Mes');
  await expect(p.locator('#rangeList [data-action="eventEdit:' + event.id + '"]')).toHaveCount(5);
  await act(p, 'eventEdit:' + event.id);
  await field(p, 'recessEnd').fill('2025-03-16');
  await submit(p);
  expect((await getBlocked())[0]).toEqual([3, [[dates[0], recess.title]], true]);
  await act(p, 'eventDelete:' + event.id);
  expect((await getBlocked())[0]).toEqual([0, [], true]);
  expect((await data(p)).events).toEqual([]);
});

test('receso que cubre una lista ya guardada se bloquea al editar y al restaurar', async ({
  page: p,
}) => {
  const d = fixture();
  d.attendance = [{ id: 'a1', date: '2025-03-17', subjectId: 's', attendance: { a: 'T', b: 'J' } }];
  d.events = [{ ...recess, recessEnd: '2025-03-16' }];
  await open(p, d);
  await act(p, 'calendar');
  await act(p, 'eventEdit:e');
  await field(p, 'recessEnd').fill(recess.recessEnd);
  await submit(p);
  await expect(p.locator('.snackbar')).toContainText('registros existentes');
  expect((await data(p)).events).toEqual(d.events);
  expect((await data(p)).attendance).toEqual(d.attendance);
  const errors = await p.evaluate(() =>
    ['2025-03-18', '2028-01-01', '2025-02-31', '2025-03-11'].map((recessEnd) => {
      const d = db();
      d.events[0].recessEnd = recessEnd;
      try {
        parseDB(JSON.stringify(d));
        return '';
      } catch (e) {
        return e.message;
      }
    }),
  );
  expect(errors[0]).toContain('Receso superpuesto');
  expect(errors.slice(1)).toEqual(Array(3).fill('Evento inválido'));
  await field(p, 'type').selectOption('Consulta');
  await submit(p);
  expect((await data(p)).events[0]).not.toHaveProperty('recessEnd');
});

test('avance por horas según clases hábiles, sin falsas alertas por el día actual o unidades terminadas', async ({
  page: p,
}) => {
  const d = fixture();
  d.subjects[0].weekdays = [1];
  d.events = [recess];
  d.units = [
    { id: 'u', subjectId: 's', title: 'Óptica', hours: 8, status: 'En curso', due: '2025-03-31' },
  ];
  d.topics = [
    { id: 'c', date: '2025-03-03', subjectId: 's', number: 1, unitId: 'u', content: 'Luz', hours: 2.5 },
    { id: 'f', date: '2025-03-31', subjectId: 's', number: 2, unitId: 'u', content: 'Color', hours: 1 },
  ];
  await p.clock.setFixedTime(new Date('2025-03-24T13:00:00Z'));
  await enter(p, d);
  await act(p, 'plan');
  await expect(p.locator('#appView')).not.toContainText('Avance a la fecha');
  await act(p, 'unitEdit:u');
  await field(p, 'plannedStart').fill('2025-04-01');
  await submit(p);
  await expect(p.locator('.snackbar')).toContainText('fecha objetivo');
  expect((await data(p)).units[0].plannedStart).toBeUndefined();
  await field(p, 'plannedStart').fill('2025-03-03');
  await submit(p);
  await expect(p.locator('#appView')).toContainText('2.5 h registradas · 4 h previstas');
  await expect(p.locator('#appView')).toContainText('1.5 h por debajo');
  const rows = await readSheet(p, 'units');
  expect(rows[0]).toMatchObject({
    'Inicio previsto': '2025-03-03',
    'Horas previstas hasta ayer': 4,
    'Horas registradas hasta hoy': 2.5,
    'Diferencia pendiente (h)': 1.5,
  });
  const result = await p.evaluate(() => {
    const d = db(),
      s = d.subjects[0],
      u = d.units[0];
    return ['2025-03-03', '2025-03-10', '2025-03-18', '2025-03-24', '2025-03-25', '2025-04-01'].map(
      (date) => unitPace(d, s, u, date).expected,
    );
  });
  expect(result).toEqual([0, 2, 4, 4, 6, 8]);
  await act(p, 'allAlerts');
  await expect(p.locator('#appView')).toContainText('1.5 h por debajo');
  await act(p, 'home');
  await act(p, 'openInstitution:i');
  await act(p, 'openSubject:s');
  await act(p, 'plan');
  await act(p, 'unitEdit:u');
  await field(p, 'status').selectOption('Completada');
  await submit(p);
  await act(p, 'allAlerts');
  await expect(p.locator('#appView')).not.toContainText('por debajo de lo previsto');
});
