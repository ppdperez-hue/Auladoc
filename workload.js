'use strict';
function shiftDay(date, n) {
  const a = new Date(date + 'T12:00:00Z');
  a.setUTCDate(a.getUTCDate() + n);
  return a.toISOString().slice(0, 10);
}
const mondayOf = (day) => shiftDay(day, 1 - (new Date(day + 'T12:00:00Z').getUTCDay() || 7));
function slotApplies(x, d, date) {
  if (x.moves?.some((m) => !m.cancelled && m.from === date)) return false;
  const p = slotPeriod(x, d),
    s = d.subjects.find((y) => y.id === x.subjectId);
  if (s?.archived || (p.start && date < p.start) || (p.end && date > p.end)) return false;
  const day = new Date(date + 'T12:00:00Z');
  if ((day.getUTCDay() || 7) !== x.day) return false;
  if (!periodVisible(p, day.getUTCFullYear(), s ? p.term : day.getUTCMonth() < 6 ? 1 : 2))
    return false;
  return !s || !excludedDates(s, d).includes(date);
}
function slotOverlap(a, b, d, year = scheduleYear) {
  if (a.day !== b.day || a.start >= b.end || b.start >= a.end) return false;
  const p = slotPeriod(a, d),
    q = slotPeriod(b, d);
  if (p.term && q.term && p.term !== q.term) return false;
  const start = [year + '-01-01', p.start, q.start].filter(Boolean).sort().at(-1);
  const end = [year + '-12-31', p.end, q.end].filter(Boolean).sort()[0];
  const delta = (a.day - (new Date(start + 'T12:00:00Z').getUTCDay() || 7) + 7) % 7;
  for (let day = shiftDay(start, delta); day <= end; day = shiftDay(day, 7))
    if (slotApplies(a, d, day) && slotApplies(b, d, day)) return true;
  return false;
}
function clockLabel(mins) {
  return Math.floor(mins / 60) + ' h ' + (mins % 60) + ' min';
}
function workload(slots, d) {
  const rows = new Map();
  for (const x of slots) {
    const org = d.institutions.find((i) => i.id === x.institutionId),
      s = d.subjects.find((y) => y.id === x.subjectId),
      mins = minutesOf(x.end) - minutesOf(x.start);
    for (const [key, label, length] of [
      ['day' + x.day, weekNames[x.day], null],
      ['org' + (org?.id || ''), 'Institución · ' + (org?.name || 'Sin asignar'), null],
      [
        'work' + (s?.id || JSON.stringify([x.institutionId, x.label])),
        s?.name || x.label,
        s?.periodMinutes,
      ],
    ]) {
      const row = rows.get(key) || { label, mins: 0, length };
      row.mins += mins;
      rows.set(key, row);
    }
  }
  return [...rows.values()]
    .map(
      (r) =>
        `<p>${esc(r.label)} · ${clockLabel(r.mins)}${r.length ? ' · ' + rounded(r.mins / r.length) + ' h cátedra' : ''}</p>`,
    )
    .join('');
}
let effectiveWeek = '';
function weeklyView() {
  const d = db(),
    all = d.workSlots || [],
    start = effectiveWeek && mondayOf(effectiveWeek);
  const slots = start
    ? Array.from({ length: 7 }, (_, i) => slotsOn(d, shiftDay(start, i))).flat()
    : all.filter((x) => periodVisible(slotPeriod(x, d), scheduleYear, scheduleSemester));
  const mins = slots.reduce((n, x) => n + minutesOf(x.end) - minutesOf(x.start), 0);
  const years = [
    ...new Set([
      scheduleYear,
      new Date().getFullYear(),
      ...all.flatMap((x) => slotYears(x, d)),
      ...d.subjects.map((x) => Number(x.start.slice(0, 4))),
    ]),
  ].sort((a, b) => b - a);
  setView(
    btn('← Inicio', 'home') +
      `<div class="section-head"><h2>Mi horario semanal</h2><div class="actions">${btn('+ Horario', 'slotNew', 'primary')}${btn('Excel', 'exportWork:slots')}${btn('Imprimir', 'print')}</div></div>
 <div class="card scheduleFilters"><div class="field"><label for="scheduleYear">Ciclo lectivo</label><select id="scheduleYear">${years.map((y) => `<option ${y === scheduleYear ? 'selected' : ''}>${y}</option>`).join('')}</select></div>
 <div class="field"><label for="scheduleTerm">Cuatrimestre</label><select id="scheduleTerm"><option value="1" ${scheduleSemester === 1 ? 'selected' : ''}>Primer cuatrimestre</option><option value="2" ${scheduleSemester === 2 ? 'selected' : ''}>Segundo cuatrimestre</option></select></div>
 ${inputGroup('effective', 'Semana efectiva (elegí una fecha)', effectiveWeek, 'date')}${start ? btn('Volver a habitual', 'habitual') : ''}</div>
 <div class="card"><strong>${clockLabel(mins)}</strong> · ${start ? 'Semana del ' + formatDate(start) + ' al ' + formatDate(shiftDay(start, 6)) + ' · se descuentan clases suspendidas' : 'Horario habitual · incluye anuales y no descuenta feriados'}
 <details><summary>Carga por día, institución y actividad</summary>${workload(slots, d)}</details></div>
 ${slots.some((x) => slotPeriod(x, d).unknown) ? '<p class="notice">Hay horarios antiguos sin ciclo definido. Se ven en los dos períodos hasta que informes la vigencia.</p>' : ''}
 <div class="weekGrid">${weekNames
   .slice(1)
   .map(
     (day, i) =>
       `<div class="card"><b>${day} ${start ? formatDate(shiftDay(start, i)) : ''}</b>${
         slots
           .filter((x) => x.day === i + 1)
           .sort((a, b) => a.start.localeCompare(b.start))
           .map((x) => {
             const s = d.subjects.find((y) => y.id === x.subjectId),
               org = d.institutions.find((y) => y.id === x.institutionId),
               p = slotPeriod(x, d);
             const conflict = slots.some(
               (y) =>
                 y !== x &&
                 (start
                   ? x.day === y.day && x.start < y.end && y.start < x.end
                   : slotOverlap(x, y, d)),
             );
             return `<div class="slot" style="border-left-color:${stripe(org)}"><b>${x.start}–${x.end}</b><div>${esc(s?.name || x.label)}</div><div class="meta">${esc(org?.name || '')} · ${p.term ? p.term + 'º cuatrimestre' : 'Anual'}</div>${conflict ? '<div class="notice">Posible superposición</div>' : ''}${x.move ? '<p>Reprogramado del ' + formatDate(x.move.from) + ' · ' + esc(x.move.reason) + '</p>' : ''}<div class="row wrap">${s ? btn('Materia', 'goSubject:' + s.id) : ''}${!s?.archived ? btn(x.move ? 'Revisar cambio' : 'Reprogramar', 'moveSlot:' + x.id) : ''}${x.move ? '' : btn('Editar', 'slotEdit:' + x.id) + btn('Eliminar', 'slotDelete:' + x.id, 'danger')}</div></div>`;
           })
           .join('') || '<p class="meta">Sin actividades</p>'
       }</div>`,
   )
   .join('')}</div>`,
  );
  $('#scheduleYear').onchange = $('#scheduleTerm').onchange = () => {
    scheduleYear = Number($('#scheduleYear').value);
    scheduleSemester = Number($('#scheduleTerm').value);
    effectiveWeek = '';
    preferences.set('adScheduleYear', String(scheduleYear));
    preferences.set('adScheduleTerm', String(scheduleSemester));
    weeklyView();
  };
  $('[name=effective]').onchange = (e) => {
    effectiveWeek = e.target.value;
    weeklyView();
  };
}
function taskFields(t) {
  const d = db();
  return (
    '<div class="grid">' +
    selectGroup(
      'institutionId',
      'Institución',
      [['', 'Personal'], ...d.institutions.map((i) => [i.id, i.name])],
      t?.institutionId,
    ) +
    selectGroup(
      'subjectId',
      'Materia',
      [['', 'Sin materia'], ...d.subjects.map((x) => [x.id, x.name + ' · ' + x.start.slice(0, 4)])],
      t?.subjectId,
    ) +
    selectGroup(
      'status',
      'Estado',
      ['Pendiente', 'En proceso', 'Completada'],
      t?.done ? 'Completada' : t?.status,
    ) +
    inputGroup('remind', 'Recordar en la agenda desde', t?.remind, 'date') +
    inputGroup('owner', 'Responsable', t?.owner) +
    '</div>'
  );
}
function normalizeTask(a) {
  const s = db().subjects.find((x) => x.id === a.subjectId);
  if (s) {
    required(
      !a.institutionId || a.institutionId === s.institutionId,
      'La materia pertenece a otra institución.',
    );
    a.institutionId = s.institutionId;
  }
  required(
    !a.remind || !a.due || a.remind <= a.due,
    'El recordatorio debe ser anterior o igual al vencimiento.',
  );
  a.done = a.status === 'Completada';
}
function taskStatus(t) {
  return t.done ? 'Completada' : t.status === 'En proceso' ? 'En proceso' : 'Pendiente';
}
function tasksView() {
  const d = db();
  setView(
    btn('← Inicio', 'home') +
      '<div class="section-head"><h2>Mis tareas</h2><div class="actions">' +
      btn('+ Tarea', 'taskNew') +
      btn('Excel', 'exportWork:tasks') +
      '</div></div>' +
      selectGroup('taskFilter', 'Mostrar', [
        'Todas',
        'Pendiente',
        'En proceso',
        'Completada',
        'Vencidas',
      ]) +
      d.tasks
        .slice()
        .sort(
          (a, b) =>
            Number(a.done) - Number(b.done) || (a.due || '9999').localeCompare(b.due || '9999'),
        )
        .map((t) => {
          const overdue = !!(!t.done && t.due && t.due < today());
          return `<div class="card item taskRow" data-status="${taskStatus(t)}" data-overdue="${overdue}"><div class="grow"><b>${esc(t.title)}</b><div class="meta">${esc([t.priority, formatDate(t.due) || 'Sin fecha', taskStatus(t), d.institutions.find((x) => x.id === t.institutionId)?.name, d.subjects.find((x) => x.id === t.subjectId)?.name, t.owner].filter(Boolean).join(' · '))}</div>${overdue ? '<span class="alert-chip alert-danger">Vencida</span>' : ''}</div>${btn(t.done ? 'Reabrir' : 'Completar', 'taskToggle:' + t.id)}${btn('Editar', 'taskEdit:' + t.id)}${btn('Eliminar', 'taskDelete:' + t.id, 'danger')}</div>`;
        })
        .join('') +
      (!d.tasks.length ? '<p>Sin tareas cargadas.</p>' : ''),
  );
  $('[name=taskFilter]').onchange = (e) => {
    const v = e.target.value;
    $$('.taskRow').forEach(
      (x) =>
        (x.hidden =
          v === 'Vencidas' ? x.dataset.overdue !== 'true' : v !== 'Todas' && v !== x.dataset.status),
    );
  };
}
function agendaRange() {
  const d = db();
  setView(
    btn('← Calendario', 'calendar') +
      '<h2>Agenda por fecha</h2><div class="row wrap">' +
      selectGroup('range', 'Vista', ['Día', 'Semana', 'Mes']) +
      inputGroup('day', 'Fecha de referencia', today(), 'date') +
      btn('Imprimir', 'print') +
      '</div><div id="rangeList"></div>',
  );
  function refresh() {
    const day = $('[name=day]').value,
      range = $('[name=range]').value;
    if (!validDate(day)) return;
    const start =
        range === 'Día' ? day : range === 'Semana' ? mondayOf(day) : day.slice(0, 7) + '-01',
      count =
        range === 'Día'
          ? 1
          : range === 'Semana'
            ? 7
            : new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7), 0)).getUTCDate();
    $('#rangeList').innerHTML = Array.from({ length: count }, (_, i) => {
      const date = shiftDay(start, i);
      const list = [
        ...d.events
          .filter((x) => eventCovers(x, date))
          .map((x) => [x.time, x.title, x.cancel ? 'Sin cursado' : x.type, 'eventEdit:' + x.id]),
        ...d.holidays
          .filter((x) => x.date === date)
          .map((x) => ['', x.reason, 'Excepción', 'exceptionEdit:' + x.id]),
        ...d.tasks
          .filter((x) => !x.done && (x.due === date || x.remind === date))
          .map((x) => [
            '',
            x.title,
            x.due === date ? 'Vencimiento' : 'Recordatorio',
            'taskEdit:' + x.id,
          ]),
        ...d.units
          .filter((x) => x.due === date)
          .map((x) => ['', x.title, 'Planificación', 'goPlan:' + x.subjectId]),
        ...slotsOn(d, date).map((x) => [
          x.start,
          d.subjects.find((s) => s.id === x.subjectId)?.name || x.label,
          x.end + (x.move ? ' · Reprogramado del ' + formatDate(x.move.from) : ''),
          'weekly',
        ]),
      ];
      list.sort((a, b) => String(a[0] || '').localeCompare(b[0] || ''));
      return `<section class="card"><h3>${formatDate(date)}</h3>${list.map(([time, title, type, action]) => `<div class="item"><div class="grow">${esc([time, title, type].filter(Boolean).join(' · '))}</div>${btn('Abrir', action)}</div>`).join('') || '<div class="meta">Sin actividades</div>'}</section>`;
    }).join('');
  }
  $('[name=range]').onchange = $('[name=day]').onchange = refresh;
  refresh();
}
function exportWork(k) {
  const d = db(),
    org = (x) => d.institutions.find((i) => i.id === x.institutionId)?.name || '',
    course = (x) => d.subjects.find((i) => i.id === x.subjectId)?.name || '';
  const sheets = {};
  if (k === 'tasks')
    sheets.Tareas = [
      [
        'Tarea',
        'Institución',
        'Materia',
        'Responsable',
        'Vence',
        'Prioridad',
        'Estado',
        'Recordatorio',
      ],
      ...d.tasks.map((t) => [
        t.title,
        org(t),
        course(t),
        t.owner,
        t.due,
        t.priority,
        taskStatus(t),
        t.remind,
      ]),
    ];
  if (k === 'slots')
    sheets.Horarios = [
      [
        'Institución',
        'Actividad',
        'Día',
        'Inicio',
        'Fin',
        'Minutos',
        'Ciclo',
        'Cuatrimestre',
        'Desde',
        'Hasta',
      ],
      ...d.workSlots.map((x) => {
        const t = slotPeriod(x, d);
        return [
          org(x),
          course(x) || x.label,
          weekNames[x.day],
          x.start,
          x.end,
          minutesOf(x.end) - minutesOf(x.start),
          t.year,
          t.term,
          t.start,
          t.end,
        ];
      }),
    ];
  if (k === 'slots' && d.workSlots.some((x) => x.moves?.length))
    sheets.Reprogramaciones = [
      [
        'Institución',
        'Actividad',
        'Fecha original',
        'Nueva fecha',
        'Desde',
        'Hasta',
        'Motivo',
        'Registrado',
        'Anulado',
      ],
      ...d.workSlots.flatMap((x) =>
        (x.moves || []).map((m) => [
          org(x),
          course(x) || x.label,
          m.from,
          m.to,
          m.start,
          m.end,
          m.reason,
          m.recorded,
          m.cancelled || '',
        ]),
      ),
    ];
  if (k === 'events')
    sheets.Agenda = [
      ['Evento', 'Fecha', 'Hora', 'Tipo', 'Suspensión', 'Observaciones', 'Hasta inclusive'],
      ...d.events.map((x) => [
        x.title,
        x.date,
        x.time,
        x.type,
        x.cancel ? 'Sí' : 'No',
        x.notes,
        x.recessEnd || '',
      ]),
      ...d.holidays.map((h) => [h.reason, h.date, '', 'Excepción', 'Sí', course(h), '']),
    ];
  if (k === 'units') {
    const s = subject(),
      excluded = excludedDates(s, d);
    sheets.Planificación = [
      [
        'Unidad',
        'Objetivos',
        'Actividades',
        'Evaluaciones',
        'Horas previstas',
        'Horas dictadas',
        'Fecha objetivo',
        'Estado',
        'Inicio previsto',
        'Horas previstas hasta ayer',
        'Horas registradas hasta hoy',
        'Diferencia pendiente (h)',
        'Aviso',
      ],
      ...moduleRows('units').map((x) => {
        const pace = unitPace(d, s, x, today(), excluded);
        return [
          x.title,
          x.content,
          x.activities,
          x.assessments,
          x.hours,
          d.topics.filter((t) => t.unitId === x.id).reduce((n, t) => n + (t.hours || 0), 0),
          x.due,
          x.status,
          x.plannedStart || '',
          pace.expected ?? '',
          pace.recorded,
          pace.gap ?? '',
          pace.warning,
        ];
      }),
    ];
  }
  writeReport('AulaDoc-' + k, sheets);
}
