'use strict';
const modalities = ['Presencial', 'Virtual', 'Combinada'];
function inputGroup(name, title, value = '', type = 'text', attr = '') {
  return `<div class="field"><label>${esc(title)}</label><input type="${type}" name="${name}" value="${esc(value ?? '')}" ${attr}></div>`;
}
function selectGroup(name, label, options, initial = '') {
  const choices = options.map((x) => (Array.isArray(x) ? x : [x, x]));
  return `<div class="field"><label>${esc(label)}</label><select name="${name}">${choices.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(initial) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>`;
}
const palette = ['#075e5b', '#164e86', '#7e3d82', '#85430c', '#943650', '#3d4e5c'];
function stripe(i) {
  return palette.includes(i?.color) ? i.color : palette[0];
}
function institutionFields(i) {
  return (
    '<div class="grid">' +
    selectGroup(
      'level',
      'Nivel',
      ['Superior', 'Universitario', 'Secundario', 'Primario', 'Inicial', 'Otro'],
      i?.level,
    ) +
    selectGroup(
      'color',
      'Identificación',
      palette.map((c, j) => [c, ['Petróleo', 'Azul', 'Violeta', 'Ocre', 'Bordó', 'Pizarra'][j]]),
      i?.color,
    ) +
    inputGroup('sites', 'Otras sedes o aulas satélites, separadas por coma', i?.sites) +
    '</div>'
  );
}
const subjectMeta = [
  ['career', 'Carrera'],
  ['course', 'Curso o año'],
  ['division', 'División'],
  ['commission', 'Comisión'],
  ['site', 'Sede o aula satélite'],
];
function subjectFields(s) {
  const i = institution();
  return `<details><summary>Organización y horario habitual</summary><div class="grid">${subjectMeta.map(([key, title]) => inputGroup(key, title, s?.[key] || '', 'text', key === 'site' ? 'list="sites"' : '')).join('')}${campusChoice(i, s)}<datalist id="sites">${[
    i.place,
    ...String(i.sites || '').split(','),
  ]
    .filter(Boolean)
    .map((place) => '<option>' + esc(place.trim()) + '</option>')
    .join('')}</datalist>${selectGroup('modality', 'Modalidad', modalities, s?.modality)}
 ${inputGroup('periodMinutes', 'Duración de una hora cátedra en minutos', s?.periodMinutes ?? '', 'number', 'min="1" max="180"')}
 ${inputGroup('classStart', 'Inicio del bloque', s?.classStart, 'time')}${inputGroup('classEnd', 'Fin del bloque', s?.classEnd, 'time')}</div><p>Al ingresar ambas horas se crea un bloque por cada día marcado. Los bloques agregados a mano se conservan.</p></details>`;
}
function addSubjectMetadata(f, payload) {
  for (const [key] of subjectMeta) payload[key] = f.get(key).trim();
  for (const k of ['classStart', 'classEnd', 'modality']) payload[k] = f.get(k);
  payload.periodMinutes = Number(f.get('periodMinutes')) || null;
  required(
    (!payload.classStart && !payload.classEnd) ||
      (payload.classStart && payload.classEnd && payload.classStart < payload.classEnd),
    'Ingresá ambas horas en orden.',
  );
  return payload;
}
function generateSlots(d, s) {
  const prior = d.workSlots.filter((x) => x.subjectId === s.id && x.generated);
  d.workSlots = d.workSlots.filter((x) => !(x.subjectId === s.id && x.generated));
  // Las materias usan los días de Date (domingo 0), la semana de trabajo empieza el lunes.
  const days = s.weekdays.map((day) => day || 7);
  for (const old of prior)
    if (old.moves?.length)
      required(
        s.classStart &&
          days.includes(old.day) &&
          old.start === s.classStart &&
          old.end === s.classEnd,
        'El bloque tiene un historial de reprogramaciones. Conservá su horario o desvinculalo de la generación automática desde Mi horario.',
      );
  if (!s.classStart) return;
  for (const day of days) {
    if (
      d.workSlots.some(
        (x) =>
          x.subjectId === s.id && x.day === day && x.start === s.classStart && x.end === s.classEnd,
      )
    )
      continue;
    d.workSlots.push({
      id: prior.find((x) => x.day === day)?.id || uid('slot'),
      moves: prior.find((x) => x.day === day)?.moves,
      generated: true,
      subjectId: s.id,
      institutionId: s.institutionId,
      day,
      start: s.classStart,
      end: s.classEnd,
      label: s.name,
    });
  }
}
async function persistSubject(form, payload, existing) {
  addSubjectMetadata(form, payload);
  linkCampus(institution(), form, payload, existing);
  await mutate(
    (d) => {
      let s = existing
        ? d.subjects.find((x) => x.id === existing.id)
        : {
            id: uid('sub'),
            institutionId: ctx.institutionId,
            alertRules: d.institutions.find((i) => i.id === ctx.institutionId)?.ruleTemplate
              ?.alertRules,
          };
      Object.assign(s, payload);
      if (!existing) d.subjects.push(s);
      generateSlots(d, s);
    },
    existing ? 'Modificar cursada' : 'Crear cursada',
  );
}
async function toggleArchive(id) {
  const d = db(),
    s = d.subjects.find((x) => x.id === id);
  if (
    !confirm(
      s.archived
        ? '¿Reabrir esta cursada para realizar cambios?'
        : '¿Cerrar esta cursada? Sus registros quedarán en modo de consulta.',
    )
  )
    return;
  s.archived = !s.archived;
  s.archiveLog = [...(s.archiveLog || []), { date: today(), closed: s.archived }];
  await commit(d, s.archived ? 'Archivar cursada' : 'Reabrir cursada', { reopen: true });
  institutionView();
}
function activeOn(st, date) {
  if (st.enrolled && st.enrolled > date) return false;
  const log = st.movements || [];
  const movement = [...log].reverse().find((x) => x.date <= date);
  const status = movement?.situation || (!log.length && st.situation) || 'Activo';
  return !['Baja', 'Abandono', 'Inactivo', 'Traslado'].includes(status);
}
function enrollmentFields(x) {
  return `<div class="grid">${inputGroup('enrolled', 'Fecha de inscripción', x?.enrolled, 'date')}${inputGroup('situation', 'Situación', x?.situation || 'Activo', 'text', 'list="situations" required')}<datalist id="situations"><option>Activo</option><option>Baja</option><option>Abandono</option><option>Inactivo</option></datalist>${inputGroup('commission', 'Comisión', x?.commission ?? subject().commission)}${inputGroup('division', 'División', x?.division ?? subject().division)}</div>`;
}
function enrollmentLog(x, a) {
  const prior = x?.movements || [];
  if (
    x &&
    ['situation', 'commission', 'division', 'enrolled'].every((k) => (x[k] || '') === (a[k] || ''))
  )
    return prior;
  return [
    ...prior,
    {
      date: today(),
      situation: a.situation,
      commission: a.commission,
      division: a.division,
      enrolled: a.enrolled,
    },
  ];
}
function rosterTools() {
  return `<div class="row wrap">${selectGroup(
    'rosterOrder',
    'Ordenar por',
    [
      ['apellido', 'Apellido'],
      ['nombre', 'Nombre'],
      ['dni', 'DNI'],
      ['legajo', 'Legajo'],
    ],
    ctx.order || 'apellido',
  )}${selectGroup('rosterStatus', 'Situación', [['', 'Todas'], ...new Set(subjectStudents().map((x) => x.situation || 'Activo'))])}</div><div class="actions">${btn('Modificar seleccionados', 'multiStatus')}${btn('Condiciones', 'conditions')}</div>`;
}
function setupRoster() {
  const form = $('[name=rosterOrder]'),
    status = $('[name=rosterStatus]');
  form.onchange = () => {
    ctx.order = form.value;
    studentsView();
  };
  $('#studentSearch').oninput = status.onchange = () =>
    filterStudents($('#studentSearch').value, status.value);
}
function multiStatus() {
  const chosen = $$('.studentSearchRow:not([hidden]) input:checked').map((i) => i.value);
  required(chosen.length, 'Seleccioná al menos un alumno visible.');
  modal(
    'Cambiar situación',
    `<p>${chosen.length} alumnos seleccionados. Se conservan los antecedentes.</p>${selectGroup('status', 'Nueva situación', ['Activo', 'Baja', 'Abandono', 'Inactivo'])}`,
    async (f) => {
      await mutate((d) => {
        for (const x of d.students.filter((x) => chosen.includes(x.id))) {
          const a = { ...x, situation: f.get('status') };
          x.movements = enrollmentLog(x, a);
          x.situation = a.situation;
        }
      }, 'Cambio masivo de situación');
      ctx.attendanceDraft = {};
      closeDialog();
      studentsView();
    },
  );
}
function interventions(st) {
  const notes = st.notes || [],
    history = st.conditionLog || [];
  return `<section class="card"><h3>Trayectoria y seguimiento privado</h3><p>${esc(st.situation || 'Activo')} · Inscripción ${formatDate(st.enrolled) || 'sin fecha'} · Comisión ${esc(st.commission || '—')} · División ${esc(st.division || '—')}</p><div class="actions">${btn('Registrar intervención', 'note:' + st.id)}${btn('Ver trayectoria', 'trajectory:' + st.id)}${!subject().archived && activeOn(st, today()) ? btn('Cambiar de comisión', 'transfer:' + st.id) : ''}</div>
 ${notes.map((n) => `<p>${formatDate(n.date)} · ${esc(n.kind)} · ${esc(n.body)}</p>`).join('')}
 ${moduleRows('messages')
   .filter((x) => x.studentId === st.id || !x.studentId)
   .map((x) => `<p>${formatDate(x.date)} · ${esc(x.title)} · ${esc(x.delivery || 'Preparado')}</p>`)
   .join('')}
 <details><summary>Cambios de comisión y condición</summary>${
   [
     ...(st.movements || []).map((x) => [x.date, x.situation, x.commission, x.division, x.reason]),
     ...history.map((x) => [x.date, x.value, x.reason]),
   ]
     .sort((a, b) => b[0].localeCompare(a[0]))
     .map(
       ([date, ...rest]) =>
         '<p>' + formatDate(date) + ' · ' + esc(rest.filter(Boolean).join(' · ')) + '</p>',
     )
     .join('') || 'Sin cambios'
 }</details></section>`;
}
function noteForm(st) {
  modal(
    'Registrar intervención',
    inputGroup('date', 'Fecha', today(), 'date', 'required') +
      selectGroup('kind', 'Tipo', [
        'Observación pedagógica',
        'Intervención docente',
        'Examen',
        'Comunicación',
        'Acuerdo',
      ]) +
      '<div class="field"><label>Detalle privado</label><textarea name="body" required></textarea></div>',
    async (f) => {
      const n = Object.fromEntries(f);
      required(n.body.trim(), 'Ingresá el detalle.');
      await mutate((d) => {
        const x = d.students.find((x) => x.id === st.id);
        x.notes = [...(x.notes || []), n];
      }, 'Seguimiento individual');
      closeDialog();
      studentCard(st.id);
    },
  );
}
function conditionsView() {
  const m = metrics(db(), subject()),
    conditions = [...new Set(m.students.map((x) => x.condition || 'Sin informar'))];
  setView(
    btn('← Alumnos', 'students') +
      '<h2>Condiciones académicas</h2>' +
      btn('Imprimir / PDF', 'print') +
      selectGroup('conditionFilter', 'Condición informada', [['', 'Todas'], ...conditions]) +
      m.students
        .map(
          (st) =>
            `<div class="card item conditionRow" data-value="${esc(st.condition || 'Sin informar')}"><div class="grow"><b>${esc(st.name)} · ${esc(st.condition || 'Sin informar')}</b><div class="meta">Orientación · ${m.people.get(st.id).status}</div></div>${btn('Ficha', 'studentCard:' + st.id)}</div>`,
        )
        .join(''),
  );
  $('[name=conditionFilter]').onchange = (e) =>
    $$('.conditionRow').forEach(
      (x) => (x.hidden = !!e.target.value && e.target.value !== x.dataset.value),
    );
}
function attendanceReport() {
  const s = subject(),
    students = subjectStudents();
  setView(
    btn('← Asistencia', 'attendance') +
      '<h2>Informe de asistencia</h2><div class="row wrap">' +
      selectGroup('span', 'Período', [
        ['course', 'Cursada completa'],
        ['month', 'Mes'],
        ['first', 'Primer cuatrimestre'],
        ['second', 'Segundo cuatrimestre'],
        ['year', 'Año'],
        ['custom', 'Personalizado'],
      ]) +
      inputGroup('from', 'Desde', s.start, 'date') +
      inputGroup('until', 'Hasta', s.end, 'date') +
      selectGroup('person', 'Alumno', [
        ['', 'Todos'],
        ...students.map((x) => [x.id, x.name + ' · ' + (x.dni || x.legajo || '')]),
      ]) +
      '</div><p class="meta">Elegí el inicio y ajustá el fin a las fechas del calendario institucional.</p>' +
      btn('Imprimir / PDF', 'print') +
      '<div id="reportList"></div>',
  );
  const from = $('[name=from]'),
    to = $('[name=until]'),
    span = $('[name=span]'),
    who = $('[name=person]');
  function display() {
    const d = db();
    d.attendance = d.attendance.filter((x) => x.date >= from.value && x.date <= to.value);
    if (!validDate(from.value) || !validDate(to.value) || from.value > to.value) {
      $('#reportList').textContent = 'Revisá el período';
      return;
    }
    const m = metrics(d, s);
    $('#reportList').innerHTML =
      '<div class="card"><h3>' +
      esc(s.name) +
      ' · ' +
      formatDate(from.value) +
      ' a ' +
      formatDate(to.value) +
      '</h3>' +
      students
        .filter((x) => !who.value || x.id === who.value)
        .map((st) => {
          const x = m.people.get(st.id);
          return `<p>${esc(st.name)} · ${x.P} P · ${x.A} A · ${x.J} J · ${x.T} T · ${pctLabel(x.pct)}</p>`;
        })
        .join('') +
      '</div>';
  }
  span.onchange = () => {
    const start = from.value || s.start,
      y = start.slice(0, 4);
    if (span.value === 'course') {
      from.value = s.start;
      to.value = s.end;
    }
    if (span.value === 'year') {
      from.value = y + '-01-01';
      to.value = y + '-12-31';
    }
    if (span.value === 'month') {
      from.value = start.slice(0, 7) + '-01';
      to.value = new Date(Date.UTC(+y, +start.slice(5, 7), 0)).toISOString().slice(0, 10);
    }
    if (['first', 'second'].includes(span.value)) {
      const first = span.value === 'first';
      from.value = y + (first ? '-03-01' : '-08-01');
      to.value = y + (first ? '-06-30' : '-11-30');
      if (s.regime === 'Cuatrimestral' && s.semester?.startsWith(first ? '1' : '2')) {
        from.value = s.start;
        to.value = s.end;
      }
      toast('Fechas orientativas. Ajustalas al calendario de cursada.');
    }
    for (const picker of [from, to]) picker.dispatchEvent(new Event('input'));
    display();
  };
  from.onchange = to.onchange = () => {
    span.value = 'custom';
    display();
  };
  who.onchange = display;
  display();
}
function enhanceGrid() {
  const form = $('#academicGrid');
  form.onkeydown = (e) => {
    const cell = e.target.closest('td');
    if (!cell || !(e.key === 'Enter' || (e.altKey && e.key.startsWith('Arrow')))) return;
    e.preventDefault();
    const dy =
      e.key === 'ArrowUp' || (e.key === 'Enter' && e.shiftKey)
        ? -1
        : e.key === 'Enter' || e.key === 'ArrowDown'
          ? 1
          : 0;
    const dx = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    const rows = $$('tbody tr:not([hidden])', form);
    const next =
      rows[rows.indexOf(cell.parentElement) + dy]?.cells[cell.cellIndex + dx]?.querySelector(
        'input,select',
      );
    next?.focus();
    next?.select?.();
  };
  form.onpaste = (e) => {
    if (!e.target.closest('td')) return;
    const raw = e.clipboardData.getData('text/plain').replace(/\r/g, '').replace(/\n$/, '');
    if (!raw) return;
    e.preventDefault();
    const start = e.target.closest('td'),
      visible = $$('tbody tr:not([hidden])', form),
      pending = [];
    const rows = raw.split('\n').map((x) => x.split('\t'));
    for (const [i, row] of rows.entries())
      for (const [j, v] of row.entries()) {
        if (!v.trim()) continue;
        const cell =
          visible[visible.indexOf(start.parentElement) + i]?.cells[
            start.cellIndex + j
          ]?.querySelector('input,select');
        const val = v.trim().toUpperCase().replace(',', '.');
        if (
          !cell ||
          (cell.tagName === 'INPUT'
            ? !Number.isFinite(Number(val)) ||
              Number(val) < Number(cell.min) ||
              Number(val) > Number(cell.max)
            : !['P', 'A', 'T', 'J'].includes(val))
        )
          return toast('Pegado cancelado. Revisá valores y dimensiones.');
        pending.push([cell, val]);
      }
    for (const [cell, val] of pending) cell.value = val;
    toast(pending.length + ' celdas listas para revisar. Guardá los cambios.');
  };
}
