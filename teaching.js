'use strict';
const unitStates = ['Pendiente', 'En curso', 'Completada'];
function progressOf(d, s) {
  const units = d.units.filter((x) => x.subjectId === s.id),
    classes = d.topics.filter((x) => x.subjectId === s.id);
  const total = (rows) => rounded(rows.reduce((n, x) => n + (x.hours || 0), 0));
  return {
    units,
    classes,
    planned: total(units),
    actual: total(classes),
    done: units.filter((x) => x.status === 'Completada').length,
  };
}
// Corte al cierre del día anterior para no advertir antes de la clase de hoy.
function unitPace(d, s, u, asOf = today(), excluded = excludedDates(s, d)) {
  const pastDue = !!u.due && u.due < asOf;
  let expected = pastDue ? u.hours : null;
  const cutoff = shiftDay(asOf, -1);
  if (!pastDue && u.plannedStart && u.due) {
    const start = u.plannedStart < s.start ? s.start : u.plannedStart;
    const end = u.due > s.end ? s.end : u.due;
    const count = countScheduledClasses(start, end, s.weekdays, excluded);
    if (count) {
      const completedDays = countScheduledClasses(
        start,
        cutoff < end ? cutoff : end,
        s.weekdays,
        excluded,
      );
      expected = rounded((u.hours * completedDays) / count);
    }
  }
  const recorded = rounded(
    d.topics.reduce(
      (n, x) =>
        x.subjectId === s.id && x.unitId === u.id && x.date <= asOf ? n + (x.hours || 0) : n,
      0,
    ),
  );
  const gap = expected === null ? null : Math.max(0, rounded(expected - recorded));
  const warnings = [];
  if (u.status !== 'Completada') {
    if (pastDue) warnings.push('Planificación demorada · ' + formatDate(u.due));
    if (gap > 0) warnings.push('Revisar avance · ' + gap + ' h por debajo de lo previsto');
  }
  return { expected, recorded, gap, warning: warnings.join(' · ') };
}
function planView() {
  const d = db(),
    s = subject(),
    p = progressOf(d, s),
    excluded = excludedDates(s, d),
    estimated = countScheduledClasses(s.start, s.end, s.weekdays, excluded);
  setView(`${btn('← Materia', 'backSubject')}<div class="section-head"><h2>Planificación</h2><div class="actions">${btn('Nueva unidad', 'unitNew', 'primary')}${btn('Reprogramar por suspensión', 'replan')}${btn('Excel', 'exportWork:units')}${btn('Libro de temas', 'topics')}${btn('Imprimir / PDF', 'print')}</div></div><p>${esc(s.name)} · ${p.done} de ${p.units.length} unidades completadas · ${p.classes.length} clases registradas de ${estimated} estimadas</p><div class="notice">${p.actual} h cátedra registradas ${s.periodMinutes ? '(' + rounded((p.actual * s.periodMinutes) / 60) + ' h reloj)' : ''} de ${p.planned} previstas. Las clases sin horas informadas no suman horas. Para estimar el avance, las horas de cada unidad se reparten entre días de cursada sin suspensiones hasta ayer. Se incluyen las horas ya registradas hoy.</div>
 ${
   p.units
     .map((u) => {
       const pace = unitPace(d, s, u, today(), excluded);
       const hours = p.classes
         .filter((x) => x.unitId === u.id)
         .reduce((n, x) => n + (x.hours || 0), 0);
       return `<div class="card item"><div class="grow"><h3>${esc(u.title)}</h3><p>${esc(u.content)}</p><p>${esc([u.activities, u.assessments].filter(Boolean).join(' · '))}</p><p>Desarrollado · ${esc(
         p.classes
           .filter((x) => x.unitId === u.id)
           .map((x) => x.content)
           .join(' / ') || 'Sin clases vinculadas',
       )}</p><b>${esc(u.status)}</b> · ${rounded(hours)} / ${u.hours} h cátedra · ${u.plannedStart ? formatDate(u.plannedStart) + ' al ' : ''}${formatDate(u.due) || 'Sin fecha'}${pace.expected === null ? '' : `<p>Avance a la fecha · ${pace.recorded} h registradas · ${pace.expected} h previstas</p>`}${pace.warning ? `<span class="alert-chip alert-warn">${esc(pace.warning)}</span>` : ''}</div><div class="actions">${btn('Editar', 'unitEdit:' + u.id)}${btn('Eliminar', 'unitDelete:' + u.id, 'danger')}</div></div>`;
     })
     .join('') || '<div class="card">Creá la primera unidad para vincularla con tus clases.</div>'
 }`);
}
function unitForm(x) {
  modal(
    x ? 'Editar unidad' : 'Nueva unidad',
    `<div class="field"><label>Unidad</label><input name="title" value="${esc(x?.title || '')}" required></div><div class="field"><label>Contenidos y objetivos</label><textarea name="content">${esc(x?.content || '')}</textarea></div>${inputGroup('activities', 'Actividades previstas', x?.activities)}${inputGroup('assessments', 'Evaluaciones previstas', x?.assessments)}<div class="field"><label>Horas cátedra previstas</label><input type="number" min="0" step="0.25" name="hours" value="${x?.hours ?? 1}" required></div><div class="field"><label>Inicio previsto (opcional)</label><input type="date" name="plannedStart" value="${x?.plannedStart || ''}"><small>Indicá ambas fechas para estimar el avance durante la unidad.</small></div><div class="field"><label>Fecha objetivo</label><input type="date" name="due" value="${x?.due || ''}"></div><div class="field"><label>Estado</label><select name="status">${unitStates.map((v) => `<option ${x?.status === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`,
    async (f) => {
      const a = Object.fromEntries(f);
      a.title = a.title.trim();
      a.hours = Number(a.hours);
      required(
        !a.plannedStart || (a.due && a.plannedStart <= a.due),
        'La fecha objetivo debe ser igual o posterior al inicio previsto.',
      );
      await mutate((d) => {
        if (x)
          Object.assign(
            d.units.find((y) => y.id === x.id),
            a,
          );
        else d.units.push({ id: uid('unit'), subjectId: ctx.subjectId, ...a });
      }, 'Planificación');
      closeDialog();
      planView();
    },
  );
}
function topicFields(t, units, date = today()) {
  return `<div class="row wrap"><div class="field"><label>Fecha</label><input name="date" type="date" value="${t?.date || date}" required></div><div class="field"><label>N.º clase</label><input name="number" type="number" min="1" required value="${t?.number ?? ''}"></div></div>
 <div class="field"><label>Unidad</label><select name="unitId"><option value="">Sin vincular</option>${units.map((u) => `<option value="${u.id}" ${u.id === t?.unitId ? 'selected' : ''}>${esc(u.title)}</option>`).join('')}</select></div><div class="field"><label>Horas cátedra dictadas</label><input type="number" name="hours" min="0" step="0.25" value="${t?.hours ?? ''}"></div>
 ${selectGroup('modality', 'Modalidad', modalities, t?.modality || subject().modality)}${inputGroup('resources', 'Recursos utilizados', t?.resources)}<div class="field"><label>Contenido</label><textarea name="content" required>${esc(t?.content || '')}</textarea></div><div class="field"><label>Actividades / observaciones</label><textarea name="activities">${esc(t?.activities || '')}</textarea></div>`;
}
async function saveTopic(f, t) {
  const d = db(),
    s = subject(),
    a = Object.fromEntries(f);
  a.content = a.content.trim();
  a.number = Number(a.number);
  a.hours = a.hours === '' ? null : Number(a.hours);
  required(a.content && a.number > 0, 'Completá el contenido y número');
  required(!excludedDates(s, d).includes(a.date), 'Fecha sin cursado según calendario');
  required(
    !d.topics.some(
      (y) => y.id !== t?.id && y.subjectId === s.id && (y.date === a.date || y.number === a.number),
    ),
    'Ya existe esa fecha o número de clase',
  );
  if (t)
    Object.assign(
      d.topics.find((y) => y.id === t.id),
      a,
    );
  else d.topics.push({ id: uid('top'), subjectId: s.id, ...a });
  await commit(d, 'Libro de temas');
  closeDialog();
  topicsView('history');
}
function topicsView(tab = 'new', date = today()) {
  const units = moduleRows('units');
  setView(
    `${btn('← Materia', 'backSubject')}<h2>Libro de temas</h2>${exchangeBar('topics')}<div class="tabs">${tabButton('Nueva clase', 'topicsNew', tab === 'new')}${tabButton('Historial', 'topicsHistory', tab === 'history')}${btn('Planificación', 'plan')}${btn('Imprimir', 'print')}${btn('Formato institucional', 'printBook:'+ctx.subjectId)}</div>${tab === 'new' ? '<div class="card"><form id="topicForm">' + topicFields(null, units, date) + '<button class="btn primary">Guardar</button></form></div>' : topicsHistoryHtml()}`,
  );
  if (tab === 'new')
    $('#topicForm').onsubmit = (e) => {
      e.preventDefault();
      saveTopic(new FormData(e.currentTarget)).catch((e) => toast(e.message));
    };
}
function messagesView() {
  const students = subjectStudents();
  setView(
    btn('← Materia', 'backSubject') +
      '<div class="section-head"><h2>Comunicaciones</h2>' +
      btn('Nuevo aviso', 'messageNew', 'primary') +
      '</div><p class="notice">Los avisos son locales. Los que marques como visibles aparecerán en los próximos informes de sus destinatarios. No se envía correo.</p>' +
      (moduleRows('messages')
        .map(
          (m) =>
            `<div class="card item"><div class="grow"><b>${esc(m.title)}</b><div class="meta">${formatDate(m.date)} · ${esc(m.channel || '')} · ${esc(m.delivery || 'Preparado')} · ${esc(m.studentId ? students.find((s) => s.id === m.studentId)?.name : 'Toda la materia')} · ${m.visible ? 'Incluir en informe' : 'Borrador'}</div><p>${esc(m.body)}</p></div><div class="actions">${btn('Copiar', 'messageCopy:' + m.id)}${btn('Editar', 'messageEdit:' + m.id)}${btn('Eliminar', 'messageDelete:' + m.id, 'danger')}</div></div>`,
        )
        .join('') || '<p>Sin avisos.</p>'),
  );
}
function messageForm(m, id) {
  modal(
    m ? 'Editar aviso' : 'Nuevo aviso',
    messageOptions(m) +
      `<div class="field"><label>Destinatario</label><select name="studentId"><option value="">Toda la materia</option>${subjectStudents()
        .map(
          (s) =>
            `<option value="${s.id}" ${(id || m?.studentId) === s.id ? 'selected' : ''}>${esc(s.name)} · ${esc(s.legajo || s.dni || '')}</option>`,
        )
        .join(
          '',
        )}</select></div><div class="field"><label>Asunto</label><input name="title" required value="${esc(m?.title || '')}"></div><div class="field"><label>Mensaje</label><textarea name="body" required>${esc(m?.body || '')}</textarea></div><label class="check"><input type="checkbox" name="visible" ${m?.visible ? 'checked' : ''}> Incluir en el informe del destinatario</label>`,
    async (f) => {
      const a = { ...Object.fromEntries(f), visible: f.has('visible') };
      a.date = f.get('date');
      if (
        !a.studentId &&
        a.visible &&
        !confirm('Se incluirá en los informes de toda la materia. ¿Continuar?')
      )
        return;
      await mutate((d) => {
        if (m)
          Object.assign(
            d.messages.find((x) => x.id === m.id),
            a,
          );
        else d.messages.push({ id: uid('msg'), subjectId: ctx.subjectId, ...a });
      }, 'Comunicaciones');
      closeDialog();
      messagesView();
    },
  );
  const template = $('#modalForm [name=template]');
  template.onchange = () => {
    const form = $('#modalForm'),
      name = template.value;
    if (!name) return;
    const course = subject().name;
    form.elements.title.value = name + ' · ' + course;
    form.elements.body.value = messageTemplates[name].replace('{materia}', course);
  };
}
function duplicateCycle(s) {
  modal(
    'Nueva cursada de ' + esc(s.name),
    `<p>Se duplicarán la configuración, las evaluaciones y los enlaces. Las unidades comenzarán pendientes. No se copian alumnos, notas, asistencias ni avisos.</p><label class="check"><input type="checkbox" name="reuse"> Incluir horarios vinculados</label><div class="field"><label>Nombre de la materia</label><input name="name" value="${esc(s.name)}" required></div><div class="field"><label>Inicio</label><input type="date" name="start" required></div><div class="field"><label>Fin</label><input type="date" name="end" required></div>`,
    async (f) => {
      const a = Object.fromEntries(f);
      delete a.reuse;
      a.name = a.name.trim();
      required(a.start <= a.end && a.name, 'Revisá nombre y fechas');
      const copy = {
        id: uid('sub'),
        institutionId: s.institutionId,
        type: s.type,
        regime: s.regime,
        semester: s.semester,
        weekdays: s.weekdays,
        minAttendance: s.minAttendance,
        alertRules: s.alertRules,
        evaluations: s.evaluations?.map(({planned,...evaluation})=>evaluation),
        documents: (s.documents || []).map((x) => ({ ...x, id: uid('doc') })),
        ...a,
      };
      await mutate((d) => {
        required(
          !d.subjects.some(
            (x) =>
              x.institutionId === copy.institutionId &&
              x.name === copy.name &&
              x.start === copy.start,
          ),
          'Ya existe esa cursada',
        );
        for (const k of [...subjectMeta.map((x) => x[0]), 'periodMinutes', 'modality'])
          copy[k] = s[k];
        copyCampus(d, s, copy);
        if (f.has('reuse')) {
          copy.classStart = s.classStart;
          copy.classEnd = s.classEnd;
          for (const x of d.workSlots.filter((x) => x.subjectId === s.id))
            d.workSlots.push({
              ...x,
              moves: undefined,
              id: uid('slot'),
              subjectId: copy.id,
              validFrom: '',
              validTo: '',
              year: Number(copy.start.slice(0, 4)),
            });
        }
        d.subjects.push(copy);
        for (const u of d.units.filter((x) => x.subjectId === s.id)) {
          const id = uid('unit');
          d.units.push({
            ...u,
            id,
            subjectId: copy.id,
            plannedStart: '',
            due: '',
            status: 'Pendiente',
          });
          for (const doc of copy.documents) if (doc.unitId === u.id) doc.unitId = id;
        }
      }, 'Apertura de ciclo');
      closeDialog();
      institutionView();
    },
  );
}
function libraryView() {
  const d = db(),
    items = d.subjects.flatMap((s) =>
      (s.documents || []).map((doc) => ({
        s,
        doc,
        org: d.institutions.find((x) => x.id === s.institutionId).name,
      })),
    );
  setView(
    btn('← Inicio', 'home') +
      '<h2>Biblioteca</h2>' +
      btn('Ver archivo local', 'previewLocal') +
      '<div class="field"><label>Buscar título, categoría, institución o materia</label><input type="search" id="findDoc"></div><div class="card">' +
      (items
        .map(
          ({ s, doc, org }) =>
            `<div class="item libraryRow"><div class="grow"><b>${esc(doc.title)}</b><div class="meta">${esc([org, s.name, s.start.slice(0, 4), doc.category, d.units.find((x) => x.id === doc.unitId)?.title].filter(Boolean).join(' · '))}</div></div>${safeDocumentUrl(doc.url) ? `<a href="${esc(safeDocumentUrl(doc.url))}" target="_blank" rel="noopener noreferrer" class="btn ghost">Abrir enlace</a>` : ''}${btn('Materia', 'goSubject:' + s.id)}</div>`,
        )
        .join('') || 'Cargá enlaces en Archivos de cada materia.') +
      '</div>',
  );
  $('#findDoc').oninput = (e) =>
    $$('.libraryRow').forEach(
      (r) => (r.hidden = !headerNorm(r.textContent).includes(headerNorm(e.target.value))),
    );
}
function agendaHtml(d = db()) {
  const now = today(),
    items = [];
  const add = (date, time, title, detail, action) =>
    items.push({ date, time: time || '', title, detail, action });
  for(const s of d.subjects) {
    if(s.archived||!s.evaluations?.some(e=>e.planned&&e.planned>=now))continue;
    const excluded=new Set(excludedDates(s,d));
    for(const e of s.evaluations){
      if(!e.planned||e.planned<now)continue;
      add(e.planned,'',e.name,(excluded.has(e.planned)?'Reprogramar por suspensión':'Evaluación prevista')+' · '+s.name,'launch:exams:'+s.id);
    }
  }
  for (const e of d.events.filter((e) => (e.recessEnd || e.date) >= now))
    add(
      e.date < now ? now : e.date,
      e.time,
      e.title,
      (e.cancel ? 'Sin cursado · ' : '') +
        e.type +
        (e.recessEnd ? ' hasta el ' + formatDate(e.recessEnd) : ''),
      'eventEdit:' + e.id,
    );
  for (const t of d.tasks.filter(
    (t) => !t.done && t.remind && t.remind !== t.due && t.remind >= now,
  ))
    add(t.remind, '', t.title, 'Recordatorio de tarea', 'taskEdit:' + t.id);
  for (const t of d.tasks.filter((t) => !t.done && t.due))
    add(
      t.due,
      '',
      t.title,
      t.due < now ? 'Tarea vencida' : 'Tarea · ' + t.priority,
      'taskEdit:' + t.id,
    );
  for (const h of d.holidays.filter((h) => h.date >= now))
    add(
      h.date,
      '',
      h.reason,
      'Excepción · ' + d.subjects.find((s) => s.id === h.subjectId)?.name,
      'goSubject:' + h.subjectId,
    );
  for (const u of d.units.filter((u) => u.status !== 'Completada' && u.due))
    add(
      u.due,
      '',
      u.title,
      'Planificación · ' + d.subjects.find((s) => s.id === u.subjectId)?.name,
      'goPlan:' + u.subjectId,
    );
  for (let i = 0; i < 7; i++) {
    const dt = new Date(now + 'T12:00:00Z');
    dt.setUTCDate(dt.getUTCDate() + i);
    const date = dt.toISOString().slice(0, 10);
    for (const x of slotsOn(d, date)) {
      const s = d.subjects.find((s) => s.id === x.subjectId);
      add(
        date,
        x.start,
        s?.name || x.label,
        'Horario hasta ' + x.end + (x.move ? ' · Reprogramado del ' + formatDate(x.move.from) : ''),
        'weekly',
      );
    }
  }
  items.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return `<section class="card agenda"><div class="section-head"><h2>Agenda</h2>${btn('+ Evento', 'eventNew')}</div>${items.length ? items.map((e, i) => `${i === 6 ? '<details><summary>Ver el resto de la agenda</summary>' : ''}<div class="item"><div class="grow"><b>${esc(e.title)}</b><div class="meta">${esc(e.detail)}</div></div><button type="button" class="btn ghost" data-action="${e.action}">${e.date === now ? 'Hoy' : formatDate(e.date)} ${esc(e.time)}</button></div>`).join('') + (items.length > 6 ? '</details>' : '') : 'Sin eventos, tareas con fecha ni horarios próximos.'}</section>`;
}
function removeSubjects(d, ids, institutionId) {
  const deleted = new Set(ids);
  for (const k of [
    'students',
    'grades',
    'topics',
    'attendance',
    'holidays',
    'units',
    'messages',
    'workSlots',
    'tasks',
  ])
    d[k] = d[k].filter(
      (x) => !deleted.has(x.subjectId) && !(institutionId && x.institutionId === institutionId),
    );
  d.subjects = d.subjects.filter((x) => !deleted.has(x.id));
  d.events = d.events.filter((e) => {
    if (e.scope === 'all') return true;
    const had = e.targets.length;
    e.targets = e.targets.filter((id) =>
      e.scope === 'subjects' ? !deleted.has(id) : id !== institutionId,
    );
    return !had || e.targets.length > 0;
  });
}
function cascadeDeleteInstitution(id) {
  return mutate((d) => {
    removeSubjects(
      d,
      d.subjects.filter((s) => s.institutionId === id).map((s) => s.id),
      id,
    );
    d.institutions = d.institutions.filter((x) => x.id !== id);
  }, 'Eliminar institución');
}
function cascadeDeleteSubject(id) {
  return mutate((d) => removeSubjects(d, [id]), 'Eliminar materia');
}
function cascadeDeleteStudent(id) {
  return mutate((d) => {
    for (const k of ['grades', 'messages']) d[k] = d[k].filter((x) => x.studentId !== id);
    d.students = d.students.filter((x) => x.id !== id);
    d.attendance.forEach((r) => delete r.attendance[id]);
  }, 'Eliminar alumno');
}
const documentKinds = [
  'DCP',
  'Programa',
  'Planificación',
  'Bibliografía',
  'Normativa',
  'Trabajo práctico',
  'Examen',
  'Recurso didáctico',
  'Materiales',
  'Otro',
];
function docUnit(x) {
  return selectGroup(
    'unitId',
    'Unidad',
    [['', 'Toda la materia'], ...moduleRows('units').map((u) => [u.id, u.title])],
    x?.unitId,
  );
}
const messageTemplates = {
  Evaluación: 'La próxima evaluación de {materia} será el día … Los temas son …',
  Recuperatorio:
    'El recuperatorio de {materia} se realizará el día … Revisá los contenidos pendientes.',
  'Situación académica':
    'Te propongo revisar tu trayectoria en {materia} en el próximo horario de consulta.',
};
function messageOptions(m) {
  return (
    '<div class="grid">' +
    selectGroup('template', 'Plantilla', [
      ['', 'Redacción libre'],
      ...Object.keys(messageTemplates),
    ]) +
    inputGroup('date', 'Fecha', m?.date || today(), 'date', 'required') +
    selectGroup(
      'channel',
      'Canal',
      ['Informe', 'WhatsApp', 'Correo electrónico', 'Presencial'],
      m?.channel,
    ) +
    selectGroup(
      'delivery',
      'Registro manual',
      ['Preparado', 'Enviado por el docente'],
      m?.delivery,
    ) +
    '</div>'
  );
}

// La unidad de la RC2 es la jornada por materia. Nunca inferir clase ni presencia.
function classCheck(d, s) {
  const days = new Map();
  for (const key of ['attendance', 'topics']) {
    for (const row of d[key]) {
      if (row.subjectId !== s.id || row.automatic) continue;
      if (!days.has(row.date)) days.set(row.date, { date: row.date });
      days.get(row.date)[key] = row;
    }
  }
  const suspended = new Set(excludedDates(s, d));
  const pending = [];
  const roster=d.students.filter(x=>x.subjectId===s.id);
  let complete = 0;
  for (const day of days.values()) {
    if (suspended.has(day.date)) pending.push({ ...day, reason: 'Registro en fecha suspendida' });
    else if (day.topics && day.attendance) {
      const gaps=roster.filter(st=>!Object.hasOwn(day.attendance.attendance,st.id)&&activeOn(st,day.date)).length;
      if(gaps)pending.push({...day,reason:'Lista incompleta · '+gaps+' sin marca',add:'attendance'});
      else complete++;
    }
    else if (day.topics) pending.push({ ...day, reason: 'Clase sin lista', add: 'attendance' });
    else pending.push({ ...day, reason: 'Lista sin clase en el libro', add: 'topics' });
  }
  return { complete, pending: pending.sort((x, y) => y.date.localeCompare(x.date)) };
}

function classCheckButton(origin) {
  const { pending } = classCheck(db(), subject());
  return btn('Revisar libro y listas · ' + pending.length, 'reconcile:' + origin);
}

function reconcileView(origin) {
  const s = subject();
  const { complete, pending } = classCheck(db(), s);
  const back = origin === 'topics' ? 'topicsHistory' : 'attendanceHistory';
  const item = ({ date, reason, add, topics }) => {
    let action = '';
    if (s.archived) action = 'Cursada archivada';
    else if (!add) action = btn('Revisar calendario', 'exceptions');
    else if (date > today()) action = 'Fecha futura';
    else
      action =
        '<button type="button" class="btn ghost" data-complete="' +
        date +
        '">' +
        (add === 'attendance' ? 'Preparar lista' : 'Completar libro') +
        '</button>';
    return (
      '<div class="item"><div class="grow"><b>' +
      formatDate(date) +
      ' · ' +
      reason +
      '</b>' +
      (topics ? '<p>' + esc(topics.content) + '</p>' : '') +
      '</div>' +
      action +
      '</div>'
    );
  };
  setView(
    btn('← Historial', back) +
      '<h2>Libro de temas y asistencia</h2><p>' +
      esc(s.name) +
      '</p>' +
      '<p>Fechas con ambos registros · ' +
      complete +
      ' · Por revisar · ' +
      pending.length +
      '</p>' +
      '<p class="notice">Se compara cada fecha de esta materia. Abrir una fecha prepara el formulario. Revisá las marcas y guardá cuando correspondan.</p>' +
      '<section class="card" id="classReview">' +
      (pending.map(item).join('') ||
        (complete
          ? 'No hay diferencias entre las fechas registradas.'
          : 'Todavía no hay clases ni listas registradas.')) +
      '</section>',
  );
  for (const button of $$('#classReview [data-complete]'))
    button.onclick = () => {
      const date = button.dataset.complete;
      const day = classCheck(db(), subject()).pending.find((x) => x.date === date);
      if (subject().archived || !day?.add || date > today()) return reconcileView(origin);
      if (day.add === 'topics') return topicsView('new', date);
      ctx.attendanceDraft = {};
      ctx.attendanceDate = date;
      attendanceView('take');
    };
}
