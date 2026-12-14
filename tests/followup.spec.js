import { test, expect, open, enter, act, fixture, field, data, submit, idle, download } from './base.js';
import { readFile } from 'node:fs/promises';
test('inscripción, homónimos, filtro, baja, intervención y cambio de condición', async ({ page: p }) => {
  await enter(p);
  await act(p, 'students');
  await act(p, 'newStudent');
  await field(p, 'apellido').fill('Alfa');
  await field(p, 'nombre').fill('Ana');
  await field(p, 'dni').fill('987');
  await field(p, 'enrolled').fill('2025-05-01');
  await field(p, 'commission').fill('Norte');
  await submit(p, '#studentForm');
  expect((await data(p)).students).toHaveLength(3);
  await field(p, 'rosterOrder').selectOption('dni');
  await p.locator('#studentSearch').fill('987');
  await expect(p.locator('.studentSearchRow:visible')).toHaveCount(1);
  await p.locator('.studentSearchRow:visible input').check();
  await act(p, 'multiStatus');
  await field(p, 'status').selectOption('Baja');
  await submit(p);
  await field(p, 'rosterStatus').selectOption('Baja');
  await expect(p.locator('.studentSearchRow:visible')).toHaveCount(1);
  await p.locator('.studentSearchRow:visible [data-action^="studentCard:"]').click();
  await p.locator('[data-action^="note:"]').click();
  await field(p, 'body').fill('Acompañamiento');
  await submit(p);
  await expect(p.getByText(/Acompañamiento/)).toBeVisible();
  const id = (await data(p)).students[2].id;
  await act(p, 'condition:' + id);
  await field(p, 'condition').fill('Libre');
  await submit(p);
  await act(p, 'condition:' + id);
  await field(p, 'condition').fill('Regular');
  await field(p, 'reason').fill('Acta verificada');
  await submit(p);
  expect((await data(p)).students[2].conditionLog).toHaveLength(2);
  await act(p, 'students');
  await act(p, 'conditions');
  await field(p, 'conditionFilter').selectOption('Regular');
  await expect(p.locator('.conditionRow:visible')).toHaveCount(1);
  await act(p, 'students');
  await act(p, 'backSubject');
  await act(p, 'attendance');
  await expect(p.locator('.state')).toHaveCount(8);
});
test('grilla pega rangos y cancela bloques inválidos, navegación por teclado', async ({ page: p }) => {
  await enter(p);
  await act(p, 'grades');
  await act(p, 'gradesGrid');
  const box = field(p, '0_0');
  await box.focus();
  await p.keyboard.press('Enter');
  await expect(field(p, '1_0')).toBeFocused();
  const paste = (raw) =>
    box.evaluate((el, raw) => {
      const event = new Event('paste', { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'clipboardData', { value: { getData: () => raw } });
      el.dispatchEvent(event);
    }, raw);
  await paste('8\t7\n4\t11');
  await expect(box).toHaveValue('');
  await paste('0\t7\n4\t8,5');
  await submit(p, '#academicGrid');
  expect((await data(p)).grades.map((x) => x.value)).toEqual([0, 7, 4, 8.5]);
});
test('rúbrica, escala 100, redondeo, obligatorio, estados sin nota y corrección', async ({
  page: p,
}) => {
  await enter(p);
  await act(p, 'rules');
  await p.locator('summary:has-text("Escala")').click();
  await field(p, 'maximum').fill('100');
  await field(p, 'minTP').fill('1');
  await field(p, 'precision').selectOption('0');
  await field(p, 'pass').fill('60');
  await field(p, 'promotion').fill('80');
  await field(p, 'levels').fill('Satisfactorio, En proceso');
  await submit(p, '#rulesForm');
  await act(p, 'grades');
  await act(p, 'evaluationConfig');
  await act(p, 'evalEdit:0');
  await field(p, 'rubric').fill('Explica\nCalcula');
  await field(p, 'practical').check();
  await field(p, 'required').check();
  await submit(p);
  await act(p, 'grades');
  await act(p, 'rubric');
  await field(p, 'c0').fill('80');
  await field(p, 'c1').fill('81');
  await submit(p);
  await expect(field(p, 'value')).toHaveValue('80.5');
  await submit(p, '#gradeForm');
  await act(p, 'mark');
  await field(p, 'status').selectOption('En proceso');
  await submit(p);
  await expect(p.locator('#studentReport')).toContainText('En proceso');
  const stats = await p.evaluate(() => metrics(db(), subject()).people.get('a'));
  expect(stats.average).toBe(81);
  expect(stats.passedTP).toBe(1);
  expect(stats.grades[0].rubric).toHaveLength(2);
});
test('fechas de informe, acción masiva, faltas y coherencia con el libro', async ({ page: p }) => {
  const d = fixture();
  d.topics.push({ id: 't', date: '2025-04-08', subjectId: 's', number: 1, content: 'Cinemática' });
  await enter(p, d);
  await expect(p.locator('#appView')).toContainText('Clase sin lista');
  await act(p, 'attendance');
  await act(p, 'chooseAttendanceDate');
  await field(p, 'date').fill('08042025');
  await submit(p);
  await act(p, 'allPresent:T');
  await act(p, 'saveAttendance');
  await act(p, 'attendanceReport');
  await field(p, 'from').fill('2025-04-01');
  await field(p, 'span').selectOption('month');
  await field(p, 'person').selectOption('a');
  await expect(p.locator('#reportList')).toContainText('1 T');
  await expect(p.locator('#reportList')).not.toContainText('Beta');
  await field(p, 'span').selectOption('first');
  await expect(p.locator('#reportList')).toContainText('1 T');
  await field(p, 'span').selectOption('year');
  await expect(p.locator('#reportList')).toContainText('100%');
});
test('corregir una fila de la vista previa, actualizar por DNI y cancelar identidad conflictiva', async ({
  page: p,
}) => {
  await enter(p);
  await act(p, 'students');
  await act(p, 'bulk');
  await field(p, 'rows').fill('Alfa, Andrea\tL1\t00123\talfa@example.org');
  await submit(p);
  await p.locator('#useUpdate').click();
  await p.locator('#rowEditor summary').click();
  await p.locator('#splitName').click();
  await p.locator('#applyRow').click();
  await expect(p.locator('#modalForm')).toContainText('1 actualizados');
  await submit(p);
  expect((await data(p)).students[0]).toMatchObject({
    nombre: 'Andrea',
    apellido: 'Alfa',
    observations: 'Observación privada',
  });
  await act(p, 'students');
  await act(p, 'bulk');
  await field(p, 'rows').fill('Otro\tL1\t00456');
  await submit(p);
  await expect(p.locator('#modalForm')).toContainText('Conflicto entre DNI y legajo');
  await submit(p);
  expect((await data(p)).students).toHaveLength(2);
});
test('institución, sedes, horario generado y reapertura de la materia', async ({ page: p }) => {
  await open(p);
  await act(p, 'editInstitution:i');
  await field(p, 'level').selectOption('Superior');
  await field(p, 'sites').fill('Sur, Centro');
  await field(p, 'color').selectOption('#164e86');
  await submit(p, '#institutionForm');
  await act(p, 'openInstitution:i');
  await act(p, 'editSubject:s');
  await p.locator('summary:has-text("Organización")').click();
  await field(p, 'site').fill('Sur');
  await field(p, 'career').fill('Docencia');
  await field(p, 'periodMinutes').fill('40');
  await field(p, 'classStart').fill('18:00');
  await field(p, 'classEnd').fill('19:20');
  await submit(p, '#subjectForm');
  expect((await data(p)).workSlots).toHaveLength(5);
  await act(p, 'archiveSubject:s');
  expect((await data(p)).subjects[0].archived).toBe(true);
  expect(
    await p.evaluate(() =>
      mutate((d) => d.students.pop()).then(
        () => false,
        () => true,
      ),
    ),
  ).toBe(true);
  await act(p, 'archiveSubject:s');
  expect((await data(p)).subjects[0].archived).toBe(false);
});

test('copiar rectángulo de notas con cero y huecos desde teclado, sin copiar identidades', async ({
  page: p,
}) => {
  await enter(p);
  await act(p, 'grades');
  await act(p, 'gradesGrid');
  await field(p, '0_0').fill('0');
  await field(p, '1_0').fill('7');
  await field(p, '1_1').fill('8.5');
  await field(p, '0_0').focus();
  await p.keyboard.press('Shift+ArrowRight');
  await p.keyboard.press('Shift+ArrowDown');
  await expect(p.locator('.grid-picked')).toHaveCount(4);
  const txt = await field(p, '1_1').evaluate((el) => {
    const event = new Event('copy', { bubbles: true, cancelable: true });
    let payload;
    Object.defineProperty(event, 'clipboardData', {
      value: { setData: (type, t) => (payload = [type, t]) },
    });
    el.dispatchEvent(event);
    return payload;
  });
  expect(txt).toEqual(['text/plain', '0\t\n7\t8.5']);
  await p.keyboard.press('Escape');
  await expect(p.locator('#gridCopy')).toBeDisabled();
  expect((await data(p)).grades).toHaveLength(0);
  await submit(p, '#academicGrid');
  expect((await data(p)).grades.map((g) => g.value)).toEqual([0, 7, 8.5]);
});
test('copiar asistencia por dos esquinas sin permiso de portapapeles y limpiar al filtrar', async ({
  page: p,
}) => {
  const d = fixture();
  d.attendance = [
    { id: 'r', date: '2025-03-03', subjectId: 's', attendance: { a: 'T', b: 'A' } },
    { id: 'r2', date: '2025-03-04', subjectId: 's', attendance: { a: 'J', b: 'P' } },
  ];
  await enter(p, d);
  await act(p, 'attendance');
  await act(p, 'attendanceGrid');
  await p.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
  );
  await p.locator('#gridSelect').click();
  const cell = (n) => p.locator('.ad-grid tbody td').nth(n);
  await cell(3).click();
  await cell(0).click();
  await p.locator('#gridCopy').click();
  await expect(p.locator('#gridText')).toHaveValue('T\tJ\nA\tP');
  await p.locator('#gridSearch').fill('Alfa');
  await expect(p.locator('#gridCopy')).toBeDisabled();
  await expect(p.locator('#gridText')).toBeHidden();
  expect((await data(p)).attendance).toEqual(d.attendance);
});
