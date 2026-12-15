import { test, expect, open, enter, act, fixture, field, data, submit } from './base.js';
import { readFileSync } from 'node:fs';
test('navegación por teclado, Escape, etiquetas y foco de diálogo', async ({ page: p }) => {
  await enter(p);
  const b = p.locator('[data-action=documents]');
  await b.focus();
  await p.keyboard.press('Enter');
  await act(p, 'newDocument');
  await expect(p.getByRole('dialog')).toBeVisible();
  await expect(p.locator('#modalForm select[name=category]')).toBeFocused();
  await p.keyboard.press('Shift+Tab');
  await expect(p.locator('#modalForm .primary')).toBeFocused();
  await p.keyboard.press('Escape');
  await expect(p.getByRole('dialog')).toHaveCount(0);
  await expect(p.locator('[data-action=newDocument]').first()).toBeFocused();
});
test('pantallas sin desplazamiento horizontal externo y controles accesibles', async ({ page: p }) => {
  await open(p);
  await p.evaluate(readFileSync('node_modules/axe-core/axe.min.js', 'utf8'));
  const problems = [];
  async function check(screen) {
    const issues = await p.evaluate(async () => {
      const results = await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
        resultTypes: ['violations'],
      });
      return results.violations.map((x) => [x.id, x.nodes.map((n) => n.target.join(' ')).slice(0, 4)]);
    });
    if (issues.length) problems.push({ screen, issues });
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      screen,
    ).toBeLessThanOrEqual(1);
  }
  await check('inicio');
  await act(p, 'dashboard');
  await check('tablero académico');
  await act(p, 'home');
  await act(p, 'openInstitution:i');
  await act(p, 'openSubject:s');
  await check('materia');
  await act(p, 'attendance');
  await check('lista');
  await act(p, 'backSubject');
  await act(p, 'grades');
  await check('notas');
  await act(p, 'gradesGrid');
  await check('grilla');
  await act(p, 'grades');
  await act(p, 'backSubject');
  await act(p, 'rules');
  await check('reglas');
  await act(p, 'backSubject');
  await act(p, 'students');
  await act(p, 'newStudent');
  await check('formulario');
  expect(problems).toEqual([]);
});
test('validación de copias inválidas y datos con caracteres especiales', async ({ page: p }) => {
  const d = fixture();
  d.students[0].name = 'Apellido <A> & "B"';
  await enter(p, d);
  const checks = await p.evaluate(() => {
    const cases = [
      (x) => x.institutions.push(x.institutions[0]),
      (x) => (x.students[0].id = 'a" b'),
      (x) => x.grades.push({ id: 'g', subjectId: 's', studentId: 'a', eval: 'Nota', value: 12 }),
      (x) => x.attendance.push({ id: 'r', subjectId: 's', date: '2025-02-30', attendance: { a: 'P' } }),
      (x) => x.attendance.push({ id: 'r', subjectId: 's', date: '2025-03-03', attendance: { a: 'X' } }),
      (x) => (x.subjects[0].minAttendance = -1),
      (x) => (x.topics = {}),
      (x) => (x.version = 900),
    ];
    return cases.map((fn) => {
      const x = db();
      fn(x);
      try {
        parseDB(JSON.stringify(x));
        return false;
      } catch {
        return true;
      }
    });
  });
  expect(checks.every(Boolean)).toBe(true);
  await act(p, 'students');
  await expect(p.getByText(d.students[0].name)).toBeVisible();
});
test('volumen de una cursada grande y persistencia de 12.000 celdas', async ({ page: p }) => {
  const d = fixture();
  d.students = Array.from({ length: 200 }, (_, i) => ({
    id: 'p' + i,
    name: 'Persona ' + i,
    subjectId: 's',
  }));
  d.attendance = Array.from({ length: 60 }, (_, i) => ({
    id: 'r' + i,
    subjectId: 's',
    date: new Date(Date.UTC(2025, 2, 1 + i)).toISOString().slice(0, 10),
    attendance: Object.fromEntries(d.students.map((x) => [x.id, 'P'])),
  }));
  await enter(p, d);
  const result = await p.evaluate(async () => {
    const start = performance.now(),
      m = metrics(db(), subject());
    await mutate((d) => (d.attendance[0].attendance.p101 = 'J'));
    return [m.people.size, m.people.get('p101').n, Math.round(performance.now() - start)];
  });
  expect(result.slice(0, 2)).toEqual([200, 60]);
  console.log('12.000 registros · cálculo y escritura, ms', result[2]);
  await p.reload();
  await expect(p.locator('h1')).toBeVisible();
  expect((await data(p)).attendance[0].attendance.p101).toBe('J');
});
test('grilla de 12.000 celdas, búsqueda, borrador entre páginas y guardado atómico', async ({
  page: p,
}) => {
  const d = fixture();
  d.students = Array.from({ length: 200 }, (_, i) => ({
    id: 'p' + i,
    name: 'Persona ' + i,
    subjectId: 's',
  }));
  d.attendance = Array.from({ length: 60 }, (_, i) => ({
    id: 'r' + i,
    subjectId: 's',
    date: new Date(Date.UTC(2025, 2, 1 + i)).toISOString().slice(0, 10),
    attendance: Object.fromEntries(d.students.map((x) => [x.id, 'P'])),
  }));
  await enter(p, d);
  await p.evaluate(() => academicGrid('attendance'));
  await expect(p.locator('.ad-grid select')).toHaveCount(800);
  await field(p, '0_0').selectOption('J');
  await p.getByText('Columnas →').click();
  await p.getByText('Filas →').click();
  await field(p, '40_20').selectOption('T');
  await p.locator('#gridSearch').fill('Persona 199');
  await field(p, '199_20').selectOption('A');
  await submit(p, '#academicGrid');
  const after = await data(p);
  d.attendance[0].attendance.p0 = 'J';
  d.attendance[20].attendance.p40 = 'T';
  d.attendance[20].attendance.p199 = 'A';
  expect(after.attendance).toEqual(d.attendance);
});
test('fecha local no acepta un día inexistente y mantiene el ISO al guardar', async ({ page: p }) => {
  await enter(p);
  await act(p, 'topics');
  const input = p.locator('#topicForm .date-local .date-mask').first();
  await input.fill('31042025');
  await input.press('Tab');
  expect(await input.evaluate((el) => el.validity.valid)).toBe(false);
  await input.fill('30042025');
  await input.press('Tab');
  await expect(input).toHaveValue('30/04/2025');
  await expect(field(p, 'date')).toHaveValue('2025-04-30');
  await field(p, 'number').fill('4');
  await field(p, 'content').fill('Mediciones');
  await submit(p, '#topicForm');
  expect((await data(p)).topics[0].date).toBe('2025-04-30');
});
test('menú completo y regreso al inicio', async ({ page: p }) => {
  await open(p);
  for (const [action, text] of [
    ['dashboard', 'Tablero académico'],
    ['weekly', 'Mi horario semanal'],
    ['tasks', 'Tareas'],
    ['calendar', 'Calendario general'],
    ['allAlerts', 'Alertas'],
    ['library', 'Biblioteca'],
    ['archive', 'Datos y recuperación'],
    ['archive:trash', 'Papelera'],
    ['archive:history', 'Historial'],
  ]) {
    const fromMenu = async (id) => {
      const button = p.locator('#menu [data-action="' + id + '"]');
      if (!(await button.isVisible())) await p.locator('#menuToggle').click();
      await button.click();
      await expect(p.locator('#menuToggle')).toHaveAttribute('aria-expanded', 'false');
    };
    await fromMenu(action);
    await expect(p.locator('#appView')).toContainText(new RegExp(text, 'i'));
    await fromMenu('home');
    await expect(p.locator('h1')).toBeVisible();
  }
});
