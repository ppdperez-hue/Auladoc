import { test, expect, open, fixture, act, field, download } from './base.js';
import { readFile } from 'node:fs/promises';

function school() {
  const d = fixture();
  const s = d.subjects[0];
  Object.assign(s, {
    career: 'Ciencias',
    regime: 'Cuatrimestral',
    semester: '1º',
    evaluations: [
      { name: 'Parcial', required: true },
      { name: 'Recuperatorio', parent: 'Parcial' },
    ],
  });
  d.subjects.push({ ...s, id: 'later', start: '2026-03-01', end: '2026-12-01', semester: '2º' });
  d.students.push({ id: 'c', subjectId: 'later', name: 'Gama, Noé', situation: 'Baja' });
  d.grades = [
    { id: 'g', studentId: 'a', subjectId: 's', eval: 'Parcial', value: 0 },
    { id: 'g2', studentId: 'c', subjectId: 'later', eval: 'Parcial', value: 8 },
  ];
  d.attendance = [
    { id: 'first', subjectId: 's', date: '2025-03-03', attendance: { a: 'A' } },
    { id: 'second', subjectId: 'later', date: '2026-03-03', attendance: { c: 'P' } },
  ];
  d.topics = [
    { id: 't', subjectId: 's', date: '2025-03-03', number: 1, content: 'Medición', hours: 2 },
  ];
  d.tasks = [{ id: 'tx', institutionId: 'i', subjectId: 's', title: 'Actas', done: false }];
  return d;
}
test('los ocho indicadores del tablero abren los registros que suman, con filtro y acceso a la ficha', async ({
  page: p,
}) => {
  await open(p, school());
  await act(p, 'dashboard');
  await p.locator('#cycle').selectOption('2025');
  const detail = p.locator('#summaryDetail');
  for (const [i, count] of [2, 1, 1, 1, 1, 1, 2, 1].entries()) {
    const card = p.locator('[data-summary="' + i + '"]');
    await expect(card.locator('b')).toHaveText(String(count));
    await card.click();
    if (i === 7) {
      await expect(p.locator('#followTasks p')).toContainText('Actas');
      await expect(detail).toBeHidden();
      continue;
    }
    await expect(detail.locator('.item')).toHaveCount(count);
    await expect(detail).not.toContainText('Gama');
    if (i === 3) await expect(detail).toContainText('Medición');
    if (i === 4 || i === 5) {
      await expect(detail).toContainText('Alfa');
      await expect(detail).not.toContainText('Beta');
    }
    if (i === 6) {
      await expect(detail).toContainText('Lista · 03/03/2025');
      await expect(detail).toContainText('Obligatoria · Parcial');
    }
  }
  await p.locator('[data-summary="4"]').click();
  await p.locator('#closeDetail').click();
  await expect(p.locator('[data-summary="4"]')).toBeFocused();
  await p.locator('[data-summary="4"]').click();
  await detail.getByRole('button', { name: 'Ficha' }).click();
  await expect(p.locator('#studentReport')).toContainText('Alfa, Ana');
});
test('comparativo entre ciclos y cuatrimestres conserva cero, deja vacíos sin datos y exporta la diferencia real', async ({
  page: p,
}) => {
  const d = school();
  d.subjects[0].archived = true;
  d.subjects.push({ ...d.subjects[0], id: 'out', name: 'Otra carrera', career: 'Letras' });
  await open(p, d);
  await act(p, 'dashboard');
  await field(p, 'careerFilter').selectOption('Ciencias');
  await p.locator('#comparePeriods').click();
  await expect(field(p, 'periodA')).toHaveValue('year-2025');
  await expect(field(p, 'periodB')).toHaveValue('year-2026');
  await expect(field(p, 'periodB').locator('option[value="subject-out"]')).toHaveCount(0);
  const cells = (t) => p.locator('.period-table tbody tr').filter({ hasText: t }).locator('td');
  await expect(cells('Asistencia media')).toHaveText(['0%', '100%', '+100 pp']);
  await expect(cells('Promedio ponderado medio')).toHaveText(['0 / 10', '8 / 10', '+8']);
  await expect(cells('Inscripciones')).toHaveText(['2', '1', '-1']);
  await p.setViewportSize({ width: 320, height: 720 });
  const comparison = p.getByRole('table', { name: 'Comparación de períodos' });
  await expect(comparison.getByRole('columnheader')).toHaveCount(4);
  expect(
    await comparison.evaluate((el) => el.parentElement.scrollWidth - el.parentElement.clientWidth),
  ).toBeLessThanOrEqual(1);
  const title = await comparison
    .getByRole('rowheader', { name: 'Promedio ponderado medio' })
    .boundingBox();
  const value = await cells('Promedio ponderado medio').first().boundingBox();
  expect(title.y + title.height).toBeLessThanOrEqual(value.y + 1);
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1);
  const dl = await download(p, () => p.locator('#periodExport').click());
  const sheet = await p.evaluate(
    (b) => {
      const wb = XLSX.read(b, { type: 'base64' });
      return XLSX.utils.sheet_to_json(wb.Sheets.Comparación, { header: 1 });
    },
    (await readFile(await dl.path())).toString('base64'),
  );
  expect(sheet.find((row) => row[0] === 'Asistencia media (%)')).toEqual([
    'Asistencia media (%)',
    0,
    100,
    100,
    'Puntos porcentuales',
  ]);
  await field(p, 'periodA').selectOption('term-2025-1');
  await field(p, 'periodB').selectOption('term-2026-2');
  await expect(cells('Asistencia media')).toHaveText(['0%', '100%', '+100 pp']);
  await field(p, 'periodB').selectOption('year-2025');
  await expect(p.locator('#periodResults')).toContainText('dos grupos');
  await expect(p.locator('#periodExport')).toHaveCount(0);
  await p.locator('#backDashboard').click();
  await expect(field(p, 'careerFilter')).toHaveValue('Ciencias');
});
test('el comparativo evita mezclar escalas, períodos vacíos y filtros sin materias', async ({
  page: p,
}) => {
  const d = school();
  d.subjects[1].alertRules = { maximum: 100 };
  d.subjects.push({ ...d.subjects[0], id: 'empty', name: 'Sin datos', semester: '2º' });
  d.institutions.push({ id: 'other', name: 'Sin materias' });
  await open(p, d);
  await act(p, 'dashboard');
  await p.locator('#comparePeriods').click();
  await expect(
    p.locator('tr').filter({ hasText: 'Promedio ponderado medio' }).locator('td'),
  ).toHaveText(['0 / 10', '8 / 100', '—']);
  await field(p, 'periodA').selectOption('subject-empty');
  await expect(p.locator('tr').filter({ hasText: 'Asistencia media' }).locator('td')).toHaveText([
    '—',
    '100%',
    '—',
  ]);
  await p.locator('#backDashboard').click();
  await p.locator('#org').selectOption('other');
  await p.locator('#comparePeriods').click();
  await expect(p.locator('#periodResults')).toContainText('al menos dos cursadas');
});

test('tablero en vertical, al girar y en escritorio conserva cada palabra, cada valor y los dos accesos', async ({
  page: p,
}) => {
  const d = school();
  d.subjects[1].name = 'Matemática y Estadística Aplicada';
  d.institutions[0].name = 'Escuela "El Sol"';
  d.subjects[0].career = 'Profesorado de Educación Secundaria en Matemática';
  await open(p, d);
  await act(p, 'dashboard');
  const table = p.getByRole('table', { name: 'Resumen por materia' });
  const rows = table.locator('tbody tr');
  await expect(rows).toHaveCount(2);
  await expect(table.getByRole('columnheader')).toHaveCount(8);
  const first = rows.first();
  const labels = first.locator('.stat-label');
  await expect(labels).toHaveText([
    'Alumnos',
    'Asistencia',
    'Promedio',
    'Condiciones',
    'Avance',
    'Bajas y abandonos',
    'Alertas',
  ]);
  await expect(first.locator('.stat-value').nth(1)).toContainText('0%');
  await expect(first.locator('.stat-value').nth(2)).toHaveText(/^0\s*1 recuperatorio/);
  const widths = [320, 360, 388, 412, 800, 1024, 1280];
  const sizes = [...widths.map((width) => [width, 100]), [320, 200]];
  for (const [width, zoom] of sizes) {
    await p.locator('html').evaluate((el, size) => {
      el.style.fontSize = size + '%';
    }, zoom);
    await p.setViewportSize({ width, height: width === 800 ? 360 : 800 });
    const narrow = width < 1280;
    await expect(labels.first()).toBeVisible({ visible: narrow });
    const defects = await table.evaluate((t, cards) => {
      const errors = [];
      for (const el of [
        document.documentElement,
        t.parentElement,
        ...t.querySelectorAll('tbody tr, tbody td, tbody th, .btn'),
      ]) {
        if (el.scrollWidth > el.clientWidth + 1) errors.push(el.tagName + ' desborda');
      }
      // Una tabla que cabe aún puede ser ilegible. Medir cada palabra renderizada.
      const words = document.createTreeWalker(cards ? t.tBodies[0] : t, NodeFilter.SHOW_TEXT);
      const r = new Range();
      while (words.nextNode()) {
        const node = words.currentNode;
        for (const m of node.data.matchAll(/\S+/g)) {
          r.setStart(node, m.index);
          r.setEnd(node, m.index + m[0].length);
          if (new Set([...r.getClientRects()].map((rect) => Math.round(rect.top))).size > 1)
            errors.push(m[0] + ' partida');
        }
      }
      return errors;
    }, narrow);
    expect(defects, width + ' px, letra al ' + zoom + '%').toEqual([]);
  }
  await p.locator('html').evaluate((el) => el.style.removeProperty('font-size'));
  await p.setViewportSize({ width: 360, height: 800 });
  await first.getByRole('button', { name: /^Detalle · Física I/ }).click();
  await expect(p.locator('#appView')).toContainText('Alfa, Ana');
  await expect(p.locator('#appView')).not.toContainText('Gama, Noé');
  await act(p, 'dashboard');
  await rows
    .last()
    .getByRole('button', { name: /^Abrir · Matemática/ })
    .click();
  expect(await p.evaluate(() => subject().id)).toBe('later');
});

test('una materia vacía se distingue del cero real y los filtros no dejan fichas anteriores', async ({
  page: p,
}) => {
  const d = fixture();
  d.students = [];
  d.institutions.push({ id: 'other', name: 'Sin cursadas' });
  Object.assign(d.subjects[0], {
    name: 'Mate',
    start: '2026-03-02',
    end: '2026-07-06',
    weekdays: [1],
  });
  await p.setViewportSize({ width: 388, height: 825 });
  await open(p, d);
  await act(p, 'dashboard');
  const card = p.locator('#stats tbody tr');
  await expect(card.locator('strong')).toHaveText('Mate · 2026');
  await expect(card.locator('.stat-value')).toHaveText([
    '0',
    /Sin registros\s*0 de 19 listas/,
    /Sin notas\s*0 recuperatorios/,
    'Sin alumnos',
    /Sin plan/,
    '0',
    /Sin alertas · 0\s*0 faltantes/,
  ]);
  await expect(card.locator('button')).toHaveCount(2);
  await p.locator('#org').selectOption('other');
  await expect(p.locator('#stats')).toContainText('No hay materias');
  await expect(card).toHaveCount(0);
  await p.locator('#org').selectOption('i');
  await expect(card).toHaveCount(1);
});
