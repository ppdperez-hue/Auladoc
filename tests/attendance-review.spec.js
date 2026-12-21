import { test, expect, fixture, open, act, data } from './base.js';

function semester() {
  const d = fixture();
  d.attendance = [
    { id: 'later', date: '2025-03-04', subjectId: 's', attendance: { a: 'A', b: 'J' } },
    { id: 'early', date: '2025-03-03', subjectId: 's', attendance: { a: 'P', b: 'T' } },
  ];
  return d;
}
test('retomar una lista y ver las marcas reales sin editar ni suponer presentes', async ({
  page: p,
}) => {
  const d = semester();
  d.students.push(
    { id: 'c', name: 'Céspedes, Martín', subjectId: 's' },
    { id: 'e', name: 'Futura', subjectId: 's', enrolled: '2025-03-05' },
  );
  d.students[0].situation = 'Baja';
  await open(p, d);
  const before = await data(p);
  const rev = await p.evaluate(() => localStore.info().revision);
  await expect(p.locator('.roll-shortcut')).toContainText('04/03/2025');
  await expect(p.locator('.roll-shortcut')).not.toContainText('Ana');
  await act(p, 'rollView:later');
  const list = p.locator('#rollStudents');
  await expect(list.locator('[data-mark=X]')).toContainText('Sin registro');
  await expect(list.locator('[data-mark=A]')).toContainText('Alfa, Ana');
  await expect(list.locator('[data-mark=J]')).toContainText('Justificada');
  await expect(list.locator('li')).toHaveCount(3);
  await p.locator('#rollName').fill('cespe');
  await expect(list.locator('li:visible')).toHaveCount(1);
  await p.locator('#rollMark').selectOption('A');
  await expect(p.locator('#rollCount')).toContainText('Sin coincidencias');
  await p.locator('#rollName').fill('');
  await expect(list.locator('li:visible')).toContainText('Ana');
  await act(p, 'attendanceHistory');
  await act(p, 'rollView:early');
  await expect(list.locator('[data-mark=T]')).toContainText('Tardanza');
  await p.reload();
  await expect(p.locator('.roll-resume')).toContainText('03/03/2025');
  await act(p, 'rollView:early');
  expect(await data(p)).toEqual(before);
  expect(await p.evaluate(() => localStore.info().revision)).toBe(rev);
});
test('una corrección atrasada sigue a un toque del inicio al reabrir y respeta la materia', async ({
  page: p,
}) => {
  const d = semester();
  d.subjects.push({ ...d.subjects[0], id: 's2', name: 'Química' });
  d.students.push({ id: 'x', subjectId: 's2', name: 'Otra materia' });
  d.attendance.push({ id: 'other', subjectId: 's2', date: '2025-03-07', attendance: { x: 'P' } });
  await open(p, d);
  await act(p, 'openInstitution:i');
  await act(p, 'openSubject:s');
  await act(p, 'attendance');
  await expect(p.locator('.roll-shortcut')).toContainText('04/03/2025');
  await act(p, 'rollHistory:s');
  await act(p, 'rollView:early');
  await act(p, 'editAttendance:early');
  await act(p, 'setAttendance:a:J');
  await act(p, 'saveAttendance');
  await p.reload();
  await expect(p.locator('.roll-shortcut')).toContainText('03/03/2025');
  await act(p, 'rollView:early');
  await expect(p.locator('#rollStudents')).not.toContainText('Otra materia');
  await expect(p.locator('#rollStudents [data-mark=J]')).toContainText('Ana');
  await expect(p.locator('#rollStudents [data-mark=T]')).toContainText('Beto');
  await act(p, 'attendanceHistory');
  await act(p, 'deleteAttendance:early');
  await p.reload();
  await expect(p.locator('.roll-shortcut')).toContainText('Química');
  await expect(p.locator('.roll-resume')).toHaveCount(0);
  expect((await data(p)).attendance).toEqual([d.attendance[0], d.attendance[2]]);
});
test('sin datos, preferencia inválida y consulta de cursadas cerradas en pantalla pequeña', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 680 });
  await open(p);
  await expect(p.locator('.roll-shortcut')).toHaveCount(0);
  const d = semester();
  d.subjects[0].archived = true;
  d.students[0].name = 'Apellido <nombre> de un alumno de prueba con un nombre muy largo';
  await p.evaluate(async (d) => {
    localStorage.setItem('auladoc_roll_view', '{');
    await commit(parseDB(JSON.stringify(d)), 'Ejemplo');
    home();
  }, d);
  await act(p, 'rollView:later');
  await expect(p.locator('#rollStudents')).toContainText('<nombre>');
  await expect(p.locator('[data-action^="editAttendance"]')).toHaveCount(0);
  await expect(p.locator('#rollReview')).toContainText('Solo consulta');
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
