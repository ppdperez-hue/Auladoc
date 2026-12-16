import {
  test,
  expect,
  enter,
  act,
  fixture,
  data,
  field,
  submit,
  download,
  upload,
} from './base.js';
import { readFile } from 'node:fs/promises';
async function card(p) {
  const d = fixture();
  d.grades = [{ id: 'g', studentId: 'a', subjectId: 's', value: 7, eval: 'Parcial' }];
  await enter(p, d);
  await act(p, 'students');
  await act(p, 'studentCard:a');
}
async function called(p, date = '2025-12-17', name = 'Segundo llamado') {
  await act(p, 'sittingAdd:a');
  await field(p, 'examDate').fill(date);
  await field(p, 'sittingTitle').fill(name);
  await field(p, 'reference').fill('Folio privado 742');
}
test('mesa con cero y fecha real, corrección justificada, copia y anulación sin alterar el promedio', async ({
  page: p,
}) => {
  await card(p);
  const before = await data(p);
  await called(p);
  await submit(p);
  expect((await data(p)).students[0].sittings).toBeUndefined();
  await field(p, 'examScore').fill('0');
  await submit(p);
  await expect(p.locator('#sittings')).toContainText('17/12/2025');
  await expect(p.locator('#sittings')).toContainText('Nota 0 / 10');
  const e = (await data(p)).students[0].sittings[0];
  expect(e.date).toBe('2025-12-17');
  await act(p, 'sittingEdit:a:' + e.id);
  await field(p, 'examScore').fill('8,5');
  await field(p, 'sittingReason').fill('Se corrigió el acta');
  await submit(p);
  const changed = await data(p);
  expect(changed.students[0].sittings[0]).toMatchObject({
    id: e.id,
    score: 8.5,
    history: [{ score: 0, reason: 'Se corrigió el acta' }],
  });
  expect(changed.grades).toEqual(before.grades);
  expect(changed.students[1]).toEqual(before.students[1]);
  const file = await download(p, () => p.locator('#btnBackup').click());
  const raw = await readFile(await file.path(), 'utf8');
  expect(await p.evaluate((x) => decodeBackup(x), raw)).toEqual(changed);
  await act(p, 'sittingCancel:a:' + e.id);
  await field(p, 'sittingReason').fill('Acta anulada');
  await submit(p);
  await p.reload();
  await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
  const result = await data(p);
  expect(result.students[0].sittings[0].cancelled.reason).toBe('Acta anulada');
  expect(result.grades).toEqual(before.grades);
});

test('se distinguen ausencia, nota vacía y duplicado, con referencia reservada fuera del informe individual', async ({
  page: p,
}) => {
  await card(p);
  await called(p);
  await field(p, 'outcome').selectOption('Ausente');
  await expect(p.locator('#numericExam')).toBeHidden();
  await submit(p);
  const current = await data(p);
  expect(current.students[0].sittings[0].score).toBeNull();
  await called(p, '2025-12-17', ' SEGUNDO  LLAMADO ');
  await field(p, 'examScore').fill('5');
  await submit(p);
  await expect(p.locator('#modalForm')).toContainText('Ya existe esa mesa');
  await p.locator('#closeModal').click();
  expect(await data(p)).toEqual(current);
  await act(p, 'trajectory:a');
  await expect(p.locator('#trajectory')).toContainText('Segundo llamado · Ausente');
  await act(p, 'studentCard:a');
  await act(p, 'report:a');
  const file = await download(p, () => act(p, 'studentFile:a'));
  expect(await readFile(await file.path(), 'utf8')).not.toMatch(/Segundo llamado|Folio privado/);
});

test('historial de mesas rechaza fechas futuras, otra escala y copias dañadas sin guardar parcialmente', async ({
  page: p,
}) => {
  await card(p);
  await called(p, '2099-01-01');
  await field(p, 'examScore').fill('3');
  await submit(p);
  await expect(p.locator('#modalForm')).toContainText('fecha real');
  await field(p, 'examDate').fill('2025-03-23');
  await field(p, 'examScore').fill('12');
  await submit(p);
  await expect(p.locator('#modalForm')).toContainText('entre 0 y 10');
  await field(p, 'examScore').fill('7');
  await submit(p);
  const current = await data(p),
    copy = structuredClone(current);
  copy.students[0].sittings[0].date = '2025-02-30';
  await upload(p, 'mal.json', JSON.stringify({ app: 'AulaDoc', version: 63, data: copy }));
  await expect(p.locator('.snackbar')).toContainText('No se restauró');
  expect(await data(p)).toEqual(current);
});
