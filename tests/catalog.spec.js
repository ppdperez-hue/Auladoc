import { test, expect, act, open, enter, field, data, fixture, submit } from './base.js';

const options = async (p, name) => field(p, name).locator('option').allTextContents();
test('módulo, segunda mitad del año y conservación de la modalidad', async ({ page: p }) => {
  await open(p);
  await act(p, 'openInstitution:i');
  await act(p, 'newSubject');
  expect(await options(p, 'type')).toEqual([
    'Asignatura',
    'Taller',
    'Seminario',
    'Práctica',
    'Laboratorio',
    'Módulo',
    'Otro',
  ]);
  await field(p, 'type').selectOption('Módulo');
  await field(p, 'name').fill('Módulo 4');
  await field(p, 'regime').selectOption('Cuatrimestral');
  await field(p, 'semester').selectOption({ index: 1 });
  await field(p, 'start').fill('01082025');
  await field(p, 'end').fill('30112025');
  await p.locator('[name=weekday][value="4"]').check();
  await p.locator('summary:has-text("Organización")').click();
  await field(p, 'modality').selectOption('Combinada');
  await field(p, 'commission').fill('3B');
  await field(p, 'division').fill('2ª');
  await submit(p, '#subjectForm');
  await p.reload();
  await expect(p.locator('h1')).toBeVisible();
  expect((await data(p)).subjects.at(-1)).toMatchObject({
    type: 'Módulo',
    semester: expect.stringMatching(/^2/),
    modality: 'Combinada',
    division: '2ª',
    commission: '3B',
  });
});
test('evaluaciones por tipo, peso y recuperación vinculada', async ({ page: p }) => {
  await enter(p);
  await act(p, 'grades');
  await act(p, 'evaluationConfig');
  await act(p, 'evalNew');
  expect(await options(p, 'type')).toEqual([
    'Parcial',
    'Trabajo Práctico',
    'Integrador',
    'Final',
    'Coloquio',
    'Proyecto',
    'Otra',
  ]);
  await field(p, 'type').selectOption('Proyecto');
  await field(p, 'number').fill('3');
  await field(p, 'weight').fill('20');
  await field(p, 'recovery').check();
  await submit(p);
  const tests = (await data(p)).subjects[0].evaluations;
  expect(tests.find((x) => x.name === 'Proyecto 3')).toMatchObject({ weight: 20 });
  expect(tests.at(-1).parent).toBe('Proyecto 3');
});
test('catálogo de materiales, aviso grupal y envío registrado a mano', async ({ page: p }) => {
  await enter(p);
  await act(p, 'documents');
  await act(p, 'newDocument');
  expect(await options(p, 'category')).toEqual(
    expect.arrayContaining([
      'DCP',
      'Programa',
      'Planificación',
      'Bibliografía',
      'Normativa',
      'Trabajo práctico',
      'Examen',
      'Recurso didáctico',
    ]),
  );
  await p.locator('#closeModal').click();
  await act(p, 'backSubject');
  await act(p, 'messages');
  await act(p, 'messageNew');
  await field(p, 'template').selectOption('Situación académica');
  await field(p, 'channel').selectOption('Correo electrónico');
  await field(p, 'delivery').selectOption('Enviado por el docente');
  await submit(p);
  const m = (await data(p)).messages[0];
  expect(m.studentId).toBeFalsy();
  expect(m).toMatchObject({ channel: 'Correo electrónico', delivery: 'Enviado por el docente' });
  expect(m.body).toContain('Física I');
});
test('agenda, eliminación de evento y reapertura de tarea completada', async ({ page: p }) => {
  const d = fixture();
  d.events = [
    {
      id: 'ev',
      date: '2025-04-25',
      type: 'Reunión',
      scope: 'all',
      targets: [],
      title: 'Consulta de práctica',
    },
  ];
  d.tasks = [{ id: 't', title: 'Acta', status: 'Completada', done: true }];
  await open(p, d);
  await act(p, 'calendar');
  await act(p, 'eventNew');
  expect(await options(p, 'type')).toEqual(
    expect.arrayContaining([
      'Feriado nacional',
      'Feriado provincial',
      'Suspensión',
      'Receso',
      'Mesa de examen',
      'Consulta',
      'Actividad institucional',
      'Parcial',
      'Reunión',
    ]),
  );
  await p.locator('#closeModal').click();
  await act(p, 'eventDelete:ev');
  expect((await data(p)).events).toHaveLength(0);
  await act(p, 'tasks');
  await act(p, 'taskToggle:t');
  await field(p, 'taskFilter').selectOption('Pendiente');
  await expect(p.locator('.taskRow:visible')).toHaveCount(1);
  expect((await data(p)).tasks[0]).toMatchObject({ done: false, status: 'Pendiente' });
});
