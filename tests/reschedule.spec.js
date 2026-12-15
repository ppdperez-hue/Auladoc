import { test, expect, act, open, fixture, field, data, submit, download } from './base.js';
import { readFile } from 'node:fs/promises';
function setup() {
  const d = fixture();
  d.workSlots = [
    { id: 'lesson', subjectId: 's', institutionId: 'i', day: 1, start: '11:00', end: '12:20' },
    {
      id: 'office',
      institutionId: 'i',
      label: 'Consultas',
      day: 2,
      year: 2025,
      term: 1,
      start: '13:00',
      end: '14:00',
    },
  ];
  d.holidays = [{ id: 'h', date: '2025-04-07', subjectId: 's', reason: 'Feriado' }];
  return d;
}
async function start(p, d = setup()) {
  await open(p, d);
  await act(p, 'weekly');
  await p.locator('#scheduleYear').selectOption('2025');
  await p.locator('#scheduleTerm').selectOption('1');
  await act(p, 'moveSlot:lesson');
  await field(p, 'moveFrom').fill('2025-04-07');
  await field(p, 'moveTo').fill('2025-04-15');
  await field(p, 'moveReason').fill('Recuperación de un feriado');
}
test('reprogramar una sola clase suspendida actualiza semana, agenda y Excel sin alterar el patrón y permite anular', async ({
  page: p,
}) => {
  await start(p);
  await submit(p);
  const slot = p.locator('.slot').filter({ hasText: 'Reprogramado del' });
  await expect(slot).toContainText('Reprogramado del 07/04/2025');
  await expect(p.locator('.weekGrid')).toContainText('15/04/2025');
  await expect(p.locator('.slot')).toHaveCount(3);
  const changes = await data(p);
  expect(changes.attendance).toEqual([]);
  expect(changes.topics).toEqual([]);
  expect(changes.holidays).toEqual(setup().holidays);
  expect(changes.workSlots[0].day).toBe(1);
  const dl = await download(p, () => act(p, 'exportWork:slots'));
  const row = await p.evaluate(
    (b) => {
      const book = XLSX.read(b, { type: 'base64' });
      return XLSX.utils.sheet_to_json(book.Sheets.Reprogramaciones, { header: 1 })[1];
    },
    (await readFile(await dl.path())).toString('base64'),
  );
  expect(row.slice(2, 7)).toEqual([
    '2025-04-07',
    '2025-04-15',
    '11:00',
    '12:20',
    'Recuperación de un feriado',
  ]);
  await p.reload();
  await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
  await p.evaluate(() => agendaRange());
  await field(p, 'day').fill('2025-04-15');
  await expect(p.locator('#rangeList')).toContainText('Reprogramado del 07/04/2025');
  await field(p, 'day').fill('2025-04-07');
  await expect(p.locator('#rangeList')).not.toContainText('Física I');
  await act(p, 'weekly');
  await expect(p.locator('.slot')).toHaveCount(2);
  await act(p, 'moveSlot:lesson');
  await p.getByRole('button', { name: 'Anular cambio' }).click();
  await expect(p.locator('#modalForm')).toHaveCount(0);
  await field(p, 'effective').fill('2025-04-15');
  await expect(p.locator('.slot')).toHaveCount(2);
  const final = await data(p);
  expect(final.workSlots[0].moves[0].cancelled).toBeTruthy();
  expect(final.holidays).toEqual(changes.holidays);
});

test('los cruces, fechas suspendidas y registros académicos impiden reprogramar sin perder datos', async ({
  page: p,
}) => {
  const d = setup();
  d.topics = [{ id: 't', subjectId: 's', date: '2025-04-14', number: 1, content: 'Mediciones' }];
  await start(p, d);
  const initial = await data(p);
  const error = p.locator('#modalForm .snackbar');
  await field(p, 'moveStart').fill('13:20');
  await field(p, 'moveEnd').fill('14:20');
  await submit(p);
  await expect(error).toContainText('otra actividad');
  await field(p, 'moveTo').fill('2025-04-07');
  await submit(p);
  await expect(error).toContainText('suspendido');
  await field(p, 'moveTo').fill('2025-04-14');
  await submit(p);
  await expect(error).toContainText('Ya hay una lista o clase');
  await field(p, 'moveTo').fill('2026-04-14');
  await submit(p);
  await expect(error).toContainText('vigencia');
  expect(await data(p)).toEqual(initial);
});
test('un cargo anual con dos fechas puede cruzar de año sin aparecer fuera de vigencia', async ({
  page: p,
}) => {
  await open(p, fixture());
  await act(p, 'weekly');
  await act(p, 'slotNew');
  await field(p, 'label').fill('Bedelía de verano');
  await field(p, 'year').fill('2025');
  await field(p, 'term').selectOption('0');
  await field(p, 'validFrom').fill('2025-12-15');
  await field(p, 'validTo').fill('2026-02-16');
  await field(p, 'day').selectOption('1');
  await field(p, 'start').fill('08:00');
  await field(p, 'end').fill('12:00');
  await submit(p);
  await expect(p.locator('#modalForm')).toHaveCount(0);
  await p.locator('#scheduleYear').selectOption('2026');
  await field(p, 'effective').fill('2026-01-19');
  await expect(p.locator('.slot')).toContainText('Bedelía de verano');
  await field(p, 'effective').fill('2026-02-23');
  await expect(p.locator('.slot')).toHaveCount(0);
  await field(p, 'effective').fill('2025-12-08');
  await expect(p.locator('.slot')).toHaveCount(0);
});
test('el traslado de una fecha hábil quita solo esa ocurrencia y la copia JSON valida el historial', async ({
  page: p,
}) => {
  await start(p);
  await field(p, 'moveFrom').fill('2025-04-14');
  await submit(p);
  await expect(p.locator('#modalForm')).toHaveCount(0);
  const result = await p.evaluate(() => {
    const d = parseDB(JSON.stringify(db()));
    const names = (date) => slotsOn(d, date).filter((x) => x.subjectId === 's').length;
    const counts = ['2025-04-14', '2025-04-15', '2025-04-21'].map(names);
    d.workSlots[0].moves[0].to = '2025-02-30';
    try {
      parseDB(JSON.stringify(d));
      return null;
    } catch {
      return counts;
    }
  });
  expect(result).toEqual([0, 1, 1]);
});

test('domingo generado y vigencia anual acotada respetan la semana y el cuatrimestre visibles', async ({
  page: p,
}) => {
  const d = fixture();
  Object.assign(d.subjects[0], { weekdays: [0], classStart: '15:00', classEnd: '16:00' });
  d.workSlots = [
    {
      id: 'winter',
      day: 2,
      year: 2025,
      term: 0,
      label: 'Receso de verano',
      validFrom: '2025-12-01',
      validTo: '2026-02-28',
      start: '10:00',
      end: '11:00',
    },
  ];
  await open(p, d);
  await p.evaluate(() => mutate((next) => generateSlots(next, next.subjects[0])));
  await act(p, 'weekly');
  await p.locator('#scheduleYear').selectOption('2025');
  await p.locator('#scheduleTerm').selectOption('1');
  await expect(p.locator('.slot')).toHaveCount(1);
  await expect(p.locator('.weekGrid .card').last()).toContainText('Física I');
  await p.locator('#scheduleTerm').selectOption('2');
  await expect(p.locator('.slot')).toHaveCount(2);
  await p.locator('#scheduleYear').selectOption('2026');
  await expect(p.locator('.slot')).toHaveCount(0);
  await p.locator('#scheduleTerm').selectOption('1');
  await expect(p.locator('.slot')).toHaveCount(1);
});
