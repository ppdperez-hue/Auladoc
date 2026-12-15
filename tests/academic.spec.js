import { test, expect, open, act, enter, fixture, idle, data, field, submit, download } from './base.js';
import { readFile } from 'node:fs/promises';
test('alta desde cero, fechas locales, edición de padrón y duplicado', async ({ page: p }) => {
  await open(p, null);
  await act(p, 'newInstitution');
  await field(p, 'name').fill('Instituto Central');
  await field(p, 'place').fill('Anexo Sur');
  await submit(p, '#institutionForm');
  await p.locator('[data-action^="openInstitution:"]').click();
  await act(p, 'newSubject');
  await field(p, 'name').fill('Matemática');
  await field(p, 'regime').selectOption({ label: 'Cuatrimestral' });
  await field(p, 'start').fill('01032025');
  await field(p, 'end').fill('31032025');
  await p.locator('[name=weekday][value="1"]').check();
  await expect(field(p, 'start')).toHaveValue('01/03/2025');
  await expect(p.locator('#estimateBox')).toContainText('5');
  await submit(p, '#subjectForm');
  await p.locator('[data-action^="openSubject:"]').click();
  await act(p, 'students');
  await act(p, 'newStudent');
  await field(p, 'apellido').fill('Cano');
  await field(p, 'nombre').fill('Ana');
  await field(p, 'dni').fill('00001');
  await submit(p, '#studentForm');
  const id = (await data(p)).students[0].id;
  await act(p, 'editStudent:' + id);
  await field(p, 'apellido').fill('Cánovas');
  await submit(p, '#studentForm');
  await expect(p.getByText('Cánovas, Ana')).toBeVisible();
  await act(p, 'newStudent');
  await field(p, 'apellido').fill('Otro');
  await field(p, 'dni').fill('00001');
  await submit(p, '#studentForm');
  await expect(p.locator('.snackbar')).toContainText('duplicado');
  expect((await data(p)).students).toHaveLength(1);
});
test('cambio de fecha precarga la lista correcta, conserva T y no fusiona clases', async ({
  page: p,
}) => {
  const d = fixture();
  d.attendance = [
    { id: 'a1', date: '2025-03-03', subjectId: 's', attendance: { a: 'T', b: 'J' } },
    { id: 'a2', date: '2025-03-04', subjectId: 's', attendance: { a: 'P', b: 'A' } },
  ];
  await enter(p, d);
  await act(p, 'attendance');
  await act(p, 'attendanceHistory');
  await act(p, 'editAttendance:a1');
  await expect(p.locator('[data-action="setAttendance:a:T"]')).toHaveAttribute('aria-pressed', 'true');
  await act(p, 'chooseAttendanceDate');
  await field(p, 'date').fill('04032025');
  await submit(p);
  await expect(p.locator('[data-action="setAttendance:b:A"]')).toHaveAttribute('aria-pressed', 'true');
  await act(p, 'setAttendance:b:T');
  await act(p, 'saveAttendance');
  const stored = await data(p);
  expect(stored.attendance).toHaveLength(2);
  expect(stored.attendance[0]).toEqual(d.attendance[0]);
  expect(stored.attendance[1].attendance).toEqual({ a: 'P', b: 'T' });
  await act(p, 'attendanceTake');
  await act(p, 'chooseAttendanceDate');
  await field(p, 'date').fill('01012100');
  await submit(p);
  await expect(p.locator('.snackbar')).toContainText('futura');
  await p.locator('#closeModal').click();
  await act(p, 'attendanceGrid');
  await p.locator('select[name="0_0"]').selectOption('A');
  await submit(p, '#academicGrid');
  expect((await data(p)).attendance[0].attendance.a).toBe('A');
});
test('alertas y reglas J/T se reflejan en ficha, resumen y Excel sin redondeo en el límite', async ({
  page: p,
}) => {
  const d = fixture();
  d.attendance = [
    { id: 'a1', date: '2025-03-03', subjectId: 's', attendance: { a: 'T', b: 'A' } },
    { id: 'a2', date: '2025-03-04', subjectId: 's', attendance: { a: 'J', b: 'A' } },
  ];
  await enter(p, d);
  await act(p, 'rules');
  await field(p, 'late').selectOption('0.5');
  await field(p, 'justified').selectOption('1');
  await submit(p, '#rulesForm');
  await act(p, 'attendance');
  await act(p, 'attendanceSummary');
  await expect(p.locator('#appView')).toContainText('75%');
  await act(p, 'studentCard:a');
  await expect(p.locator('#studentReport')).toContainText('75%');
  const result = await p.evaluate(() => {
    const d = db(),
      s = subject(),
      m = metrics(d, s);
    return [
      m.people.get('a').pct,
      reportSheets(d, [s], ['summary'])['Resumen académico'][1][11],
      m.alerts.some((a) => a.message.includes('consecutivas')),
    ];
  });
  expect(result).toEqual([75, 75, true]);
  await act(p, 'allAlerts');
  await expect(p.locator('#appView')).toContainText('ausencias consecutivas');
});
test('notas consecutivas, volver, búsquedas, grilla con cero y recuperatorio ponderado', async ({
  page: p,
}) => {
  await enter(p);
  await act(p, 'grades');
  await field(p, 'value').fill('3.5');
  await submit(p, '#gradeForm');
  await expect(field(p, 'student')).toHaveValue('b');
  await field(p, 'value').fill('9');
  await field(p, 'exit').click();
  await expect(p.getByText('Física I')).toBeVisible();
  await act(p, 'grades');
  await act(p, 'gradesGrid');
  await field(p, '0_1').fill('8');
  await field(p, '0_2').fill('6');
  await field(p, '1_2').fill('0');
  await p.locator('#gridSearch').fill('Alfa');
  await expect(p.locator('.ad-grid tbody tr:visible')).toHaveCount(1);
  await submit(p, '#academicGrid');
  expect((await data(p)).grades.map((x) => x.value)).toEqual([3.5, 9, 8, 6, 0]);
  await act(p, 'grades');
  await act(p, 'evaluationConfig');
  await act(p, 'evalEdit:0');
  await field(p, 'weight').fill('3');
  await field(p, 'custom').fill('Examen');
  await submit(p);
  expect(await p.evaluate(() => metrics(db(), subject()).people.get('a').average)).toBe(7.5);
  expect((await data(p)).grades[0].eval).toBe('Examen');
  expect((await data(p)).subjects[0].evaluations[1].parent).toBe('Examen');
  await act(p, 'grades');
  await act(p, 'gradesSummary');
  await act(p, 'studentCard:a');
  await expect(p.locator('#studentReport')).toContainText('7,5');
  const grade = (await data(p)).grades[0];
  await act(p, 'gradeEdit:' + grade.id);
  await field(p, 'note').fill('4');
  await submit(p);
  expect((await data(p)).grades[0].value).toBe(4);
  await act(p, 'gradeDelete:' + grade.id);
  expect((await data(p)).grades).toHaveLength(4);
});
test('planificación, horas, edición y excepciones sin duplicar el libro', async ({ page: p }) => {
  await enter(p);
  await act(p, 'plan');
  await act(p, 'unitNew');
  await field(p, 'title').fill('Luz');
  await field(p, 'hours').fill('6');
  await field(p, 'status').selectOption('Completada');
  await submit(p);
  await act(p, 'topics');
  await field(p, 'date').fill('2025-03-03');
  await field(p, 'number').fill('1');
  await field(p, 'unitId').selectOption({ label: 'Luz' });
  await field(p, 'hours').fill('2.5');
  await field(p, 'content').fill('Óptica');
  await submit(p, '#topicForm');
  const id = (await data(p)).topics[0].id;
  await act(p, 'editTopic:' + id);
  await field(p, 'content').fill('Reflexión');
  await submit(p);
  await expect(p.getByText('Reflexión')).toBeVisible();
  await act(p, 'plan');
  await expect(p.locator('#appView')).toContainText('2.5 / 6');
  await act(p, 'backSubject');
  await act(p, 'exceptions');
  await act(p, 'newHoliday');
  await field(p, 'date').fill('03032025');
  await field(p, 'reason').fill('Zonda');
  await submit(p);
  await expect(p.locator('.snackbar')).toContainText('registrada');
  await field(p, 'date').fill('04032025');
  await submit(p);
  const h = (await data(p)).holidays[0];
  await act(p, 'editHoliday:' + h.id);
  await field(p, 'reason').fill('Zonda corregido');
  await submit(p);
  await act(p, 'backSubject');
  await act(p, 'topics');
  await act(p, 'topicsHistory');
  await expect(p.getByText('Zonda corregido')).toHaveCount(1);
  await act(p, 'topicsNew');
  await field(p, 'date').fill('2025-03-04');
  await field(p, 'number').fill('2');
  await field(p, 'content').fill('Control');
  await submit(p, '#topicForm');
  await expect(p.locator('.snackbar')).toContainText('sin cursado');
  expect((await data(p)).topics).toHaveLength(1);
});
test('comunicaciones e informe individual sin DNI, observaciones ni datos de terceros', async ({
  page: p,
}) => {
  await enter(p);
  await act(p, 'students');
  await act(p, 'studentCard:a');
  await expect(p.locator('#studentReport')).toContainText('Sin registros');
  await act(p, 'condition:a');
  await field(p, 'condition').fill('Regular');
  await submit(p);
  await act(p, 'messageNew:a');
  await field(p, 'title').fill('Recordatorio');
  await field(p, 'body').fill('Traé la carpeta');
  await field(p, 'visible').check();
  await submit(p);
  await act(p, 'messageNew');
  await field(p, 'studentId').selectOption('b');
  await field(p, 'title').fill('Mensaje distinto');
  await field(p, 'body').fill('Solo Beto');
  await field(p, 'visible').check();
  await submit(p);
  await act(p, 'backSubject');
  await act(p, 'students');
  await act(p, 'studentCard:a');
  await act(p, 'report:a');
  const dl = await download(p, () => act(p, 'studentFile:a'));
  const html = await readFile(await dl.path(), 'utf8');
  expect(html).toContain('Traé la carpeta');
  expect(html).toContain('Regular');
  expect(html).not.toMatch(/00123|00456|Beto|privada|<script/i);
  const view = await p.context().newPage();
  await view.setContent(html);
  await expect(view.locator('h2')).toHaveText('Alfa, Ana');
  await view.close();
});
test('biblioteca, nueva cursada limpia y tablero filtrado', async ({ page: p }) => {
  await enter(p);
  await act(p, 'documents');
  await act(p, 'newDocument');
  await field(p, 'title').fill('Programa');
  await field(p, 'url').fill('https://example.org/archivo');
  await submit(p);
  await act(p, 'library');
  await p.locator('#findDoc').fill('fisica');
  await expect(p.getByText('Programa')).toBeVisible();
  await act(p, 'goSubject:s');
  await act(p, 'backInstitution');
  await act(p, 'cycle:s');
  await field(p, 'start').fill('2026-03-01');
  await field(p, 'end').fill('2026-12-01');
  await submit(p);
  const d = await data(p);
  expect(d.subjects).toHaveLength(2);
  expect(d.students).toHaveLength(2);
  expect(d.subjects[1].documents[0].id).not.toBe(d.subjects[0].documents[0].id);
  await act(p, 'dashboard:i');
  await p.locator('#cycle').selectOption('2026');
  await expect(p.locator('#stats tbody tr')).toHaveCount(1);
  await expect(p.locator('#stats tbody tr td .stat-value').first()).toHaveText('0');
});
test('agenda, tareas, exportación de evento ICS y horario anual sin cruces falsos', async ({
  page: p,
}) => {
  await open(p);
  await act(p, 'tasks');
  await act(p, 'taskNew');
  await field(p, 'title').fill('Preparar material');
  await field(p, 'due').fill('2024-01-01');
  await submit(p);
  const task = (await data(p)).tasks[0];
  await act(p, 'home');
  await expect(p.getByText('Tarea vencida')).toBeVisible();
  await act(p, 'tasks');
  await act(p, 'taskToggle:' + task.id);
  await act(p, 'home');
  await expect(p.getByText('Tarea vencida')).toHaveCount(0);
  await act(p, 'weekly');
  await act(p, 'slotNew');
  await field(p, 'label').fill('Consulta');
  await field(p, 'term').selectOption('0');
  await field(p, 'start').fill('18:30');
  await field(p, 'end').fill('20:00');
  await submit(p);
  await expect(p.locator('#appView')).toContainText('1 h 30 min');
  await p.locator('#scheduleTerm').selectOption('2');
  await expect(p.getByText('Consulta', { exact: true })).toBeVisible();
  await act(p, 'home');
  await act(p, 'eventNew');
  await field(p, 'type').selectOption('Mesa de examen');
  await field(p, 'title').fill('Mesa final');
  await field(p, 'time').fill('18:30');
  await submit(p);
  const ev = (await data(p)).events[0];
  expect(ev.cancel).toBe(false);
  const dl = await download(p, () => act(p, 'eventICS:' + ev.id));
  const contents = await readFile(await dl.path(), 'utf8');
  expect(contents).toContain('SUMMARY:Mesa final');
  expect(contents).toContain('TRIGGER:-PT1H');
  await act(p, 'eventEdit:' + ev.id);
  await field(p, 'title').fill('Mesa modificada');
  await submit(p);
  await act(p, 'home');
  await expect(p.getByText('Mesa modificada')).toBeVisible();
});

test('inscripción tardía opcional, fracciones y suspensión conservan la lista original y coinciden en ficha y Excel', async ({
  page: p,
}) => {
  const d = fixture();
  Object.assign(d.subjects[0], { end: '2025-03-31', weekdays: [1], minAttendance: 50 });
  d.students[0].enrolled = '2025-03-10';
  d.holidays = [{ id: 'h', subjectId: 's', date: '2025-03-17', reason: 'Asueto' }];
  d.attendance = [
    { id: 'a1', subjectId: 's', date: '2025-03-03', attendance: { a: 'A', b: 'P' } },
    { id: 'a2', subjectId: 's', date: '2025-03-10', attendance: { a: 'J', b: 'P' } },
    { id: 'a3', subjectId: 's', date: '2025-03-24', attendance: { a: 'T', b: 'P' } },
  ];
  await enter(p, d);
  const statsNow = () =>
    p.evaluate(() => {
      const d = db(),
        s = subject(),
        m = metrics(d, s);
      return [
        m.people.get('a'),
        m.people.get('b'),
        reportSheets(d, [s], ['summary'])['Resumen académico'][1],
      ];
    });
  expect((await statsNow())[0]).toMatchObject({ n: 3, planned: 4, remaining: 0, prior: 0 });
  await act(p, 'rules');
  await field(p, 'attendanceBasis').selectOption('enrollment');
  await field(p, 'late').selectOption('0.5');
  await field(p, 'justified').selectOption('1');
  await submit(p, '#rulesForm');
  const [a, b, excel] = await statsNow();
  expect(a).toMatchObject({ pct: 75, remaining: 1, planned: 3, n: 2, prior: 1 });
  expect(b).toMatchObject({ pct: 100, remaining: 1, planned: 4, n: 3, prior: 0 });
  expect(excel[11]).toBe(75);
  expect(excel.slice(-3)).toEqual([3, 1, 1]);
  await act(p, 'attendance');
  await act(p, 'attendanceSummary');
  await expect(p.locator('#appView')).toContainText('3 clases previstas · 1 falta estimada restante');
  await act(p, 'studentCard:a');
  await expect(p.locator('#studentReport')).toContainText('75%');
  await expect(p.locator('#studentReport')).toContainText('fuera del cálculo');
  expect((await data(p)).attendance).toEqual(d.attendance);
});
test('una alerta de nota por grupo y conservación del historial al resolver un recuperatorio', async ({
  page: p,
}) => {
  const d = fixture();
  d.grades = [
    { id: 'g1', subjectId: 's', studentId: 'a', eval: 'Parcial 1', value: 0 },
    { id: 'g2', subjectId: 's', studentId: 'a', eval: 'Recuperatorio 1', value: 9 },
    { id: 'g3', subjectId: 's', studentId: 'b', eval: 'Parcial 1', value: 2 },
    { id: 'g4', subjectId: 's', studentId: 'b', eval: 'Recuperatorio 1', value: 5 },
    { id: 'g5', subjectId: 's', studentId: 'a', eval: 'Recuperatorio 2', value: 6 },
  ];
  d.students[0].marks = [{ name: 'Parcial 2', status: 'Ausente' }];
  await enter(p, d);
  await act(p, 'allAlerts');
  await expect(p.locator('#appView')).not.toContainText('Alfa, Ana');
  await expect(p.locator('#appView')).toContainText('Parcial 1 (con recuperatorio) · 5');
  await expect(p.locator('#appView').getByText(/por debajo del umbral/)).toHaveCount(1);
  expect(
    await p.evaluate(() => {
      const d = db();
      d.subjects[0].alertRules = { recovery: 'replace' };
      d.grades[0].value = 8;
      d.grades[1].value = 1;
      return metrics(d, d.subjects[0])
        .alerts.filter((a) => a.level === 'danger' && a.id === 'a')
        .map((a) => a.message);
    }),
  ).toEqual(['Parcial 1 (con recuperatorio) · 1 por debajo del umbral.']);
  expect((await data(p)).grades).toEqual(d.grades);
  expect((await data(p)).students[0].marks).toEqual(d.students[0].marks);
});
