import { test, expect, enter, fixture, act, data } from './base.js';

function longNames() {
  const d = fixture();
  d.institutions[0].name = 'Instituto de Formación Técnica y Docente de la Región Andina';
  d.subjects[0].name = 'Probabilidad y Estadística Aplicada a las Ciencias de la Educación II';
  d.subjects[0].evaluations = [
    { name: 'Parcial 1', required: true },
    { name: 'Recuperatorio de Parcial 1', parent: 'Parcial 1' },
    { name: 'Práctico de interpretación de datos experimentales' },
  ];
  d.students[0].name = 'Fernández de la Torre, Alejandra Belén';
  d.grades = [{ id: 'g', subjectId: 's', studentId: 'a', eval: 'Parcial 1', value: 0 }];
  d.attendance = ['03', '04', '07'].map((day) => ({
    id: 'r' + day,
    subjectId: 's',
    date: '2025-04-' + day,
    attendance: { a: 'T', b: 'J' },
  }));
  d.topics = [{ id: 't', subjectId: 's', date: '2025-04-03', number: 1, content: 'Mediciones' }];
  return d;
}

test('materia, grillas y títulos con datos extensos sin palabras ni fechas partidas', async ({
  page: p,
}) => {
  await enter(p, longNames());
  for (const [width, size] of [
    [320, 100],
    [360, 100],
    [390, 100],
    [768, 100],
    [1280, 100],
    [320, 200],
  ]) {
    await p.setViewportSize({ width, height: 800 });
    const errors = await p.evaluate((zoom) => {
      document.documentElement.style.fontSize = zoom + '%';
      const bad = [];
      for (const show of [
        subjectView,
        () => attendanceView(),
        () => academicGrid('attendance'),
        gradesView,
        () => academicGrid('grades'),
        messagesView,
        planView,
        () => studentCard('a'),
      ]) {
        show();
        if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('ancho exterior');
        const walker = document.createTreeWalker(
          document.querySelector('#appView'),
          NodeFilter.SHOW_TEXT,
        );
        const r = new Range();
        while (walker.nextNode()) {
          const n = walker.currentNode;
          if (n.parentElement.closest('select,textarea,[hidden]')) continue;
          for (const m of n.data.matchAll(/[\p{L}\p{M}]{3,}|\d{2}\/\d{2}\/\d{4}/gu)) {
            r.setStart(n, m.index);
            r.setEnd(n, m.index + m[0].length);
            if (new Set([...r.getClientRects()].map((rect) => Math.round(rect.top))).size > 1)
              bad.push(m[0]);
          }
        }
      }
      return bad;
    }, size);
    expect(errors, width + ' px con letra al ' + size + '%').toEqual([]);
  }
});

test('mover columnas con botones o teclado mantiene el foco visible y conserva la carga', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 780 });
  await enter(p, longNames());
  await act(p, 'grades');
  await act(p, 'gradesGrid');
  const cells = p.locator('.ad-grid tr').nth(1).locator('input');
  const right = p.getByRole('button', { name: 'Ver columna siguiente' });
  const left = p.getByRole('button', { name: 'Ver columna anterior' });
  await expect(left).toBeDisabled();
  await cells.first().fill('7');
  const visible = (cell) =>
    cell.evaluate((el) => {
      const first = el.closest('tr').querySelector('th').getBoundingClientRect().right;
      const box = el.closest('.ad-grid-scroll');
      const pos = el.getBoundingClientRect();
      return (
        pos.left >= first - 1 && pos.right <= box.getBoundingClientRect().left + box.clientWidth + 1
      );
    });
  await right.click();
  await expect.poll(() => visible(cells.nth(1))).toBe(true);
  await right.click();
  await expect(right).toBeDisabled();
  await cells.last().focus();
  for (const i of [1, 0]) {
    await p.keyboard.press('Alt+ArrowLeft');
    await expect(cells.nth(i)).toBeFocused();
    await expect.poll(() => visible(cells.nth(i))).toBe(true);
  }
  await p.setViewportSize({ width: 900, height: 440 });
  await expect(p.locator('#gridMove')).toBeHidden();
  await cells.last().focus();
  await p.setViewportSize({ width: 320, height: 780 });
  await expect(p.locator('#gridMove')).toBeVisible();
  await expect(cells.last()).toBeFocused();
  await expect.poll(() => visible(cells.last())).toBe(true);
  await expect(cells.first()).toHaveValue('7');
  await p.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect.poll(async () => (await data(p)).grades.length).toBe(2);
  expect((await data(p)).grades.map((g) => g.value)).toEqual([0, 7]);
});

test('vistas y formularios mantienen el ancho disponible para leer y guardar', async ({
  page: p,
}) => {
  await enter(p, longNames());
  for (const width of [320, 1280]) {
    await p.setViewportSize({ width, height: 800 });
    const errors = await p.evaluate(async () => {
      const views = {
        'home()': () => home(),
        'dashboard()': () => dashboard(),
        'institutionView()': () => institutionView(),
        'subjectView()': () => subjectView(),
        'studentsView()': () => studentsView(),
        'studentCard("a")': () => studentCard('a'),
        'attendanceView()': () => attendanceView(),
        'academicGrid("attendance")': () => academicGrid('attendance'),
        'gradesView()': () => gradesView(),
        'academicGrid("grades")': () => academicGrid('grades'),
        'evaluationConfig()': () => evaluationConfig(),
        'conditionsView()': () => conditionsView(),
        'topicsView()': () => topicsView(),
        'topicsView("history")': () => topicsView('history'),
        'planView()': () => planView(),
        'messagesView()': () => messagesView(),
        'documentsView()': () => documentsView(),
        'rulesView()': () => rulesView(),
        'weeklyView()': () => weeklyView(),
        'tasksView()': () => tasksView(),
        'calendarGeneral()': () => calendarGeneral(),
        'agendaRange()': () => agendaRange(),
        'allAlerts()': () => allAlerts(),
        'libraryView()': () => libraryView(),
        'archiveView()': () => archiveView(),
        'archiveView("trash")': () => archiveView('trash'),
        'archiveView("history")': () => archiveView('history'),
        'studentOutput("a")': () => studentOutput('a'),
        'attendanceReport()': () => attendanceReport(),
        'institutionForm()': () => institutionForm(),
        'subjectForm()': () => subjectForm(),
        'studentForm()': () => studentForm(),
        'calendarView()': () => calendarView(),
        'attendanceView("history")': () => attendanceView('history'),
        'attendanceView("summary")': () => attendanceView('summary'),
        'gradesView("summary")': () => gradesView('summary'),
        'evalForm()': () => evalForm(),
        'unitForm()': () => unitForm(),
        'eventForm()': () => eventForm(),
        'slotForm()': () => slotForm(),
        'taskForm()': () => taskForm(),
        'messageForm()': () => messageForm(),
        'conditionForm("a")': () => conditionForm('a'),
        'noteForm(subjectStudents()[0])': () => noteForm(subjectStudents()[0]),
        'campusesView()': () => campusesView(),
        'campusForm()': () => campusForm(),
        'sittingForm("a")': () => sittingForm('a'),
        'cycleDialog()': () => cycleDialog(),
        'fullExport("subject")': () => fullExport('subject'),
        'tableImport("attendance")': () => tableImport('attendance'),
        'tableImport("grades")': () => tableImport('grades'),
        'retentionDialog()': () => retentionDialog(),
        'bulkStudents()': () => bulkStudents(),
        'resultado cualitativo': () => {
          gradesView();
          document.querySelector('#gradeForm select').value = 'b';
          gradeMarkForm();
        },
        'institutionForm(institution())': () => institutionForm(institution()),
        'subjectForm(subject())': () => subjectForm(subject()),
        'studentForm(subjectStudents()[0])': () => studentForm(subjectStudents()[0]),
      };
      const bad = [];
      for (const [name, show] of Object.entries(views)) {
        if (document.querySelector('#modalForm')) closeDialog();
        openSubjectById('s');
        await show();
        const root =
          document.querySelector('[role="dialog"]') || document.querySelector('#appView');
        if (
          !root.innerText.trim() ||
          root.scrollWidth > root.clientWidth + 1 ||
          document.documentElement.scrollWidth > innerWidth + 1
        )
          bad.push(name);
      }
      return bad;
    });
    expect(errors, width + ' px').toEqual([]);
  }
});
