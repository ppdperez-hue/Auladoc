'use strict';
function scaleMax(s) {
  return s?.alertRules?.maximum ?? 10;
}
const nonNumeric = ['Ausente', 'Pendiente', 'No evaluado', 'Desaprobado'];
function markList(s) {
  return [...new Set([...nonNumeric, ...(s.alertRules?.qualitative || [])])];
}
function scaleFields(r) {
  return `<details><summary>Escala, redondeo y trabajos prácticos</summary>
 ${inputGroup('maximum', 'Máximo de la escala numérica desde cero', r.maximum ?? 10, 'number', 'required min="1" max="1000"')}
 ${inputGroup('levels', 'Niveles cualitativos, separados por coma', (r.qualitative || []).join(', '))}
 ${selectGroup(
   'precision',
   'Redondeo del promedio ponderado',
   [
     ['raw', 'Sin redondeo para decidir'],
     ['0', 'Al entero'],
     ['1', 'Un decimal'],
     ['2', 'Dos decimales'],
   ],
   r.precision || 'raw',
 )}
 ${inputGroup('minTP', 'Trabajos prácticos aprobados requeridos', r.minTP ?? 0, 'number', 'min="0" max="100" required')}
 <p>Los niveles sin nota se registran aparte. El promedio ponderado usa solo resultados numéricos. No se cambia el máximo después de cargar notas.</p></details>`;
}
function parseScale(f, r, next) {
  next.maximum = Number(f.get('maximum'));
  next.minTP = Number(f.get('minTP'));
  next.precision = f.get('precision');
  next.qualitative = [
    ...new Set(
      f
        .get('levels')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];
  required(
    !subjectGrades().length || (r.maximum ?? 10) === next.maximum,
    'Con notas cargadas se conserva la escala anterior.',
  );
  required(
    Math.max(next.gradeWarning, next.gradeCritical, next.pass, next.promotion) <= next.maximum,
    'Los umbrales deben estar dentro de la escala.',
  );
}
function gradeMarkForm() {
  const form = $('#gradeForm'),
    studentId = form.elements.student.value,
    name = form.elements.eval.value,
    s = subject();
  required(studentId && name, 'Elegí alumno y evaluación.');
  const st = subjectStudents().find((x) => x.id === studentId);
  const previous = (st.marks || []).find((m) => m.name === name);
  required(
    !subjectGrades().some((g) => g.studentId === studentId && g.eval === name),
    'Ya hay nota. Corregila desde la ficha.',
  );
  modal(
    'Resultado sin nota numérica',
    `<p>${esc(st.name)} · ${esc(name)}</p>${selectGroup('status', 'Resultado', [['', 'Quitar resultado'], ...markList(s)], previous?.status || 'Pendiente')}`,
    async (f) => {
      await mutate((d) => {
        const x = d.students.find((y) => y.id === studentId);
        x.marks = (x.marks || []).filter((m) => m.name !== name);
        if (f.get('status')) x.marks.push({ name, status: f.get('status'), date: today() });
      }, 'Resultado cualitativo');
      closeDialog();
      studentCard(studentId);
    },
  );
}
function rubricDialog() {
  const form = $('#gradeForm'),
    studentId = form.elements.student.value,
    name = form.elements.eval.value,
    s = subject();
  const criteria = evaluations().find((e) => e.name === name)?.rubric || [];
  required(
    studentId && criteria.length,
    'Definí criterios en Configurar evaluaciones y elegí un alumno.',
  );
  modal(
    'Calificar con rúbrica',
    `<p>${esc(name)} · Cada criterio tiene el mismo peso. Revisá la nota calculada antes de guardarla.</p>${criteria.map((c, i) => inputGroup('c' + i, c, '', 'number', 'required step="any" min="0" max="' + scaleMax(s) + '"')).join('')}`,
    (f) => {
      const rubric = criteria.map((label, i) => ({ label, value: Number(f.get('c' + i)) }));
      form.elements.value.value = rounded(rubric.reduce((sum, x) => sum + x.value, 0) / rubric.length);
      form.rubric = { studentId, name, rubric };
      closeDialog();
    },
  );
  $('#modalForm .primary').textContent = 'Calcular nota';
}
function storeScore(d, studentId, evaluation, value, form) {
  const s = d.students.find((x) => x.id === studentId);
  s.marks = (s.marks || []).filter((m) => m.name !== evaluation);
  const old = d.grades.find(
    (g) => g.subjectId === ctx.subjectId && g.studentId === studentId && g.eval === evaluation,
  );
  const mark = old || { id: uid('gr'), subjectId: ctx.subjectId, studentId, eval: evaluation };
  if (old) mark.history = [...(old.history || []), { date: today(), value: old.value }];
  if (form?.rubric?.studentId === studentId && form.rubric.name === evaluation)
    mark.rubric = form.rubric.rubric;
  else delete mark.rubric;
  mark.value = value;
  mark.saved = today();
  if (!old) d.grades.push(mark);
}
function studentOutcomes(st, p) {
  return `<p>Requisitos · ${p.gap} listas incompletas · ${p.count} evaluaciones computadas · ${p.passedTP} trabajos prácticos aprobados</p>
 <p>Obligatorias pendientes · ${esc(p.missing.join(', ') || 'Ninguna')}<br>Obligatorias desaprobadas · ${esc(p.failed.join(', ') || 'Ninguna')}<br>Recuperatorios pendientes · ${esc(p.pending.join(', ') || 'Ninguno')}</p>${p.grades.map((g) => (g.rubric?.length || g.history?.length ? `<details><summary>${esc(g.eval)} · criterios e historial</summary>${(g.rubric || []).map((x) => '<p>' + esc(x.label) + ' · ' + esc(x.value) + '</p>').join('')}${(g.history || []).map((x) => '<p>' + formatDate(x.date) + ' · nota anterior ' + esc(x.value) + '</p>').join('')}</details>` : '')).join('')}`;
}
