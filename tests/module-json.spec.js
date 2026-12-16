import { test, expect, fixture, enter, act, submit, download, data } from './base.js';
import { readFile } from 'node:fs/promises';

async function loadModule(p, kind, rows, students, extra = {}) {
  await act(p, 'importModule:' + kind);
  const payload = { app: 'AulaDoc-module', kind, rows, students, ...extra };
  await p
    .locator('#moduleFile')
    .setInputFiles({
      name: 'copia.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(payload)),
    });
  await submit(p);
}

test('una discrepancia tardía detiene todas las fechas y las notas del JSON', async ({
  page: p,
}) => {
  const d = fixture();
  d.grades = [{ id: 'g', subjectId: 's', studentId: 'a', eval: 'Final', value: 0 }];
  d.attendance = [{ id: 'r', subjectId: 's', date: '2025-03-07', attendance: { a: 'T' } }];
  await enter(p, d);
  const orig = await data(p);
  await act(p, 'attendance');
  await loadModule(
    p,
    'attendance',
    [
      { date: '2025-03-05', attendance: { a: 'J' } },
      { date: '2025-03-07', attendance: { a: 'P' } },
    ],
    d.students,
  );
  await expect(p.locator('#modalForm')).toContainText('Registro 2 · La asistencia difiere');
  expect(await data(p)).toEqual(orig);
  await p.locator('#closeModal').click();
  await act(p, 'backSubject');
  await act(p, 'grades');
  await loadModule(
    p,
    'grades',
    [
      { studentId: 'b', eval: 'Parcial', value: 6 },
      { studentId: 'a', eval: 'Final', value: 2 },
    ],
    d.students,
  );
  await expect(p.locator('#modalForm')).toContainText('Registro 2 · La nota difiere');
  expect(await data(p)).toEqual(orig);
});
test('conflicto DNI y legajo o dos referencias a una misma persona no mezclan identidades', async ({
  page: p,
}) => {
  const d = fixture();
  d.students[1].legajo = 'L2';
  await enter(p, d);
  await act(p, 'grades');
  const orig = await data(p);
  const mark = { studentId: 'a', eval: 'Parcial', value: 0 };
  await loadModule(p, 'grades', [mark], [{ ...d.students[0], legajo: 'L2' }]);
  await expect(p.locator('#modalForm')).toContainText('Conflicto de identidad');
  await p.locator('#closeModal').click();
  await loadModule(
    p,
    'grades',
    [mark, { ...mark, studentId: 'c' }],
    [...d.students, { ...d.students[0], id: 'c' }],
  );
  await expect(p.locator('#modalForm')).toContainText('mismo alumno de destino');
  expect(await data(p)).toEqual(orig);
});
test('JSON de asistencia y notas sin observaciones ni contactos, con cero, tardanza e historial', async ({
  page: p,
}) => {
  const d = fixture();
  d.students[0].phone = '55500000';
  d.grades = [
    {
      id: 'g',
      subjectId: 's',
      studentId: 'a',
      value: 0,
      eval: 'Final',
      history: [{ date: '2025-04-12', value: 2 }],
    },
  ];
  d.attendance = [{ id: 'r', subjectId: 's', date: '2025-03-07', attendance: { a: 'T', b: 'J' } }];
  await enter(p, d);
  for (const kind of ['attendance', 'grades']) {
    await act(p, kind);
    const dl = await download(p, () => act(p, 'exportModule:' + kind));
    const raw = await readFile(await dl.path(), 'utf8');
    expect(raw).not.toMatch(/55500000|Observación privada/);
    if (kind === 'grades') expect(raw).not.toContain('Beto');
    const obj = JSON.parse(raw);
    await p.evaluate(
      (k) =>
        mutate((d) => {
          d[k] = [];
        }),
      kind,
    );
    await loadModule(p, kind, obj.rows, obj.students);
    const restored = await data(p);
    expect(restored[kind]).toHaveLength(1);
    const { id, ...content } = d[kind][0];
    expect(restored[kind][0]).toMatchObject(content);
  }
});
test('libro JSON conserva modalidad, actividades, horas y recursos y ubica la unidad de destino por nombre', async ({
  page: p,
}) => {
  const d = fixture();
  d.units = [{ id: 'here', subjectId: 's', title: 'Luz', hours: 4 }];
  const entry = {
    date: '2025-03-07',
    number: 1,
    content: 'Espejos',
    activities: 'Dibujo',
    hours: 2,
    resources: 'Lámina',
    modality: 'Virtual',
    unitId: 'old',
  };
  await enter(p, d);
  await act(p, 'topics');
  await loadModule(p, 'topics', [entry], [], { units: [{ id: 'old', title: 'Luz' }] });
  expect((await data(p)).topics[0]).toMatchObject({ ...entry, unitId: 'here' });
});
