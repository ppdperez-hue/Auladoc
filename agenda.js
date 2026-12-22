'use strict';
function applies(e, s) {
  return (
    s &&
    (e.scope === 'all' ||
      (e.scope === 'institutions' && e.targets.includes(s.institutionId)) ||
      (e.scope === 'subjects' && e.targets.includes(s.id)))
  );
}
function scheduled(s, date) {
  return (
    s &&
    date >= s.start &&
    date <= s.end &&
    s.weekdays.includes(new Date(date + 'T12:00:00').getDay())
  );
}
function eventCovers(e, date) {
  return e.date <= date && date <= (e.recessEnd || e.date);
}
function eventDates(e) {
  if (!e.recessEnd) return [e.date];
  const count = 1 + (Date.parse(e.recessEnd) - Date.parse(e.date)) / 86400000;
  return Array.from({ length: count }, (_, i) => shiftDay(e.date, i));
}
function recessConflicts(e, d) {
  const idSet = new Set();
  for (const rows of [d.topics, d.attendance])
    for (const t of rows) if (eventCovers(e, t.date)) idSet.add(t.subjectId);
  return d.subjects.filter((s) => idSet.has(s.id) && applies(e, s));
}
function excludedDates(s, d) {
  return [
    ...new Set([
      ...d.holidays.filter((h) => h.subjectId === s.id).map((h) => h.date),
      ...d.events.filter((e) => e.cancel && applies(e, s)).flatMap(eventDates),
    ]),
  ];
}
function autoTopics(s, d = db()) {
  if (!s) return [];
  return excludedDates(s, d)
    .filter(
      (date) => scheduled(s, date) && !d.topics.some((t) => t.subjectId === s.id && t.date === date),
    )
    .map((date) => ({
      id: 'auto_' + date,
      subjectId: s.id,
      date,
      number: null,
      automatic: true,
      content: [
        ...d.holidays.filter((h) => h.subjectId === s.id && h.date === date).map((h) => h.reason),
        ...d.events
          .filter((e) => e.cancel && eventCovers(e, date) && applies(e, s))
          .map((e) => e.title),
      ].join(' / '),
      activities: 'Registro automático del calendario',
    }));
}
function calendarGeneral() {
  const d = db();
  setView(
    `${btn('← Inicio', 'home')}<h2>Calendario general</h2>${btn('+ Nuevo evento', 'eventNew', 'primary')}${btn('Día, semana o mes', 'agendaRange')}${btn('Exportar agenda', 'exportWork:events')}${agendaHtml()}<div class="card">${[
      ...d.events,
    ]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(
        (e) =>
          `<div class="item"><div class="grow"><b>${formatDate(e.date)}${e.recessEnd ? ' al ' + formatDate(e.recessEnd) : ''} ${esc(e.time || '')} · ${esc(e.title)}</b><div class="meta">${esc(e.type)} · ${e.scope === 'all' ? 'Todas las instituciones' : esc(e.targets.map((id) => [...d.institutions, ...d.subjects].find((x) => x.id === id)?.name || 'Eliminada').join(', '))} · ${e.cancel ? 'Sin cursado' : 'Agenda'}</div></div>${btn('Editar', 'eventEdit:' + e.id)}${btn('Calendario .ics', 'eventICS:' + e.id)}${btn('Eliminar', 'eventDelete:' + e.id, 'danger')}</div>`,
      )
      .join(
        '',
      )}${d.holidays.map((h) => `<div class="item"><div class="grow">${formatDate(h.date)} · ${esc(h.reason)} · ${esc(d.subjects.find((s) => s.id === h.subjectId)?.name || '')} (excepción anterior)</div>${btn('Editar', 'exceptionEdit:' + h.id) + btn('Eliminar', 'eventLegacyDelete:' + h.id)}</div>`).join('')}</div>`,
  );
}
function eventForm(e) {
  const d = db();
  modal(
    e ? 'Editar evento' : 'Nuevo evento',
    `<div class="field"><label>Tipo</label><select name="type">${['Feriado nacional', 'Feriado provincial', 'Suspensión', 'Asueto', 'Mesa de examen', 'Consulta', 'Receso', 'Actividad institucional', 'Parcial', 'Reunión', 'Otro'].map((t) => `<option ${e?.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="field"><label>Título / motivo</label><input name="title" required value="${esc(e?.title || '')}"></div><div class="row wrap"><div class="field"><label>Fecha</label><input name="date" type="date" required value="${e?.date || today()}"></div><div class="field" id="recessRange"><label>Hasta inclusive (opcional)</label><input type="date" name="recessEnd" value="${e?.recessEnd || ''}"><small>Para varios días, dejá la hora vacía.</small></div><div class="field"><label>Hora</label><input name="time" type="time" value="${e?.time || ''}"></div></div><div class="field"><label>Alcance</label><select name="scope"><option value="all">Todas</option><option value="institutions" ${e?.scope === 'institutions' ? 'selected' : ''}>Instituciones</option><option value="subjects" ${e?.scope === 'subjects' ? 'selected' : ''}>Materias</option></select></div><div id="eventTargets"></div><label><input type="checkbox" name="cancel" ${e?.cancel ? 'checked' : ''}> Suspende cursado</label><div class="field"><label>Lugar / rol / observaciones</label><textarea name="notes">${esc(e?.notes || '')}</textarea></div><div class="field"><label>Recordatorios (días antes)</label>${[7, 3, 1, 0].map((n) => `<label><input type="checkbox" name="reminder" value="${n}" ${(e?.reminders || [7, 3, 1, 0]).includes(n) ? 'checked' : ''}> ${n === 0 ? 'Una hora antes' : n + ' días antes'}</label>`).join('')}</div>`,
    async (f) => {
      const x = {
        id: e?.id || uid('event'),
        type: f.get('type'),
        title: String(f.get('title')).trim(),
        date: f.get('date'),
        time: f.get('time'),
        scope: f.get('scope'),
        targets: f.getAll('target'),
        cancel: f.has('cancel'),
        notes: f.get('notes'),
        reminders: f.getAll('reminder').map(Number),
      };
      if (!x.title || (x.scope !== 'all' && !x.targets.length))
        return toast('Completá título y alcance');
      if (x.type === 'Receso' && f.get('recessEnd') && f.get('recessEnd') !== x.date) {
        x.recessEnd = f.get('recessEnd');
        if (x.time) return toast('Para un receso de varios días, dejá la hora vacía.');
        if (!validRecess(x))
          return toast('Revisá el final del receso. Se admiten hasta 366 días desde el inicio.');
      }
      const conflicts = x.cancel ? recessConflicts(x, d) : [];
      if (conflicts.length)
        return toast(
          'Hay registros existentes en ' +
            conflicts.map((s) => s.name).join(', ') +
            '. Corregilos antes de suspender.',
        );
      await mutate((z) => {
        z.events = z.events.filter((y) => y.id !== x.id);
        z.events.push(x);
      });
      $('#modalRoot').innerHTML = '';
      calendarGeneral();
    },
  );
  const form = $('#modalForm'),
    scope = form.elements.scope,
    type = form.elements.type;
  const targets = () => {
    $('#eventTargets').innerHTML = (
      scope.value === 'all' ? [] : scope.value === 'institutions' ? d.institutions : d.subjects
    )
      .map(
        (z) =>
          `<label style="display:block"><input type="checkbox" name="target" value="${z.id}" ${e?.targets.includes(z.id) ? 'checked' : ''}> ${esc(z.name)} ${z.institutionId ? '— ' + esc(d.institutions.find((i) => i.id === z.institutionId)?.name || '') : ''}</label>`,
      )
      .join('');
  };
  scope.onchange = targets;
  function showRange() {
    const visible = type.value === 'Receso';
    const box = $('#recessRange');
    box.hidden = !visible;
    for (const el of box.querySelectorAll('input')) el.disabled = !visible;
  }
  showRange();
  type.onchange = () => {
    showRange();
    form.elements.cancel.checked = [
      'Feriado nacional',
      'Feriado provincial',
      'Suspensión',
      'Asueto',
      'Receso',
    ].includes(type.value);
    if (type.value === 'Feriado nacional') {
      scope.value = 'all';
      targets();
    }
  };
  targets();
  if (!e) type.onchange();
}
function eventICS(e) {
  const clean = (v) =>
      String(v || '')
        .replace(/[\r\n]/g, ' ')
        .replace(/[,;]/g, ' '),
    date = e.date.replace(/-/g, ''),
    start = e.time
      ? 'DTSTART:' + date + 'T' + e.time.replace(':', '') + '00'
      : 'DTSTART;VALUE=DATE:' + date;
  download(
    'AulaDoc-evento.ics',
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//AulaDoc//Agenda//ES',
      'BEGIN:VEVENT',
      'UID:' + e.id + '@auladoc',
      'DTSTAMP:' +
        new Date()
          .toISOString()
          .replace(/[-:]/g, '')
          .replace(/\.\d+Z/, 'Z'),
      start,
      ...(e.recessEnd && !e.time
        ? ['DTEND;VALUE=DATE:' + shiftDay(e.recessEnd, 1).replace(/-/g, '')]
        : []),
      'SUMMARY:' + clean(e.title),
      'DESCRIPTION:' + clean(e.notes),
      ...(e.reminders || []).flatMap((n) => [
        'BEGIN:VALARM',
        'TRIGGER:' + (n ? '-P' + n + 'D' : '-PT1H'),
        'ACTION:DISPLAY',
        'DESCRIPTION:' + clean(e.title),
        'END:VALARM',
      ]),
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n'),
  );
}
const weekNames = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
function minutesOf(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}
let scheduleYear = Number(preferences.get('adScheduleYear')) || new Date().getFullYear(),
  scheduleSemester = Number(preferences.get('adScheduleTerm')) || (new Date().getMonth() < 6 ? 1 : 2);
function slotPeriod(x, d, year = scheduleYear) {
  const sub = d.subjects.find((y) => y.id === x.subjectId);
  const start = [sub?.start, x.validFrom].filter(Boolean).sort().at(-1) || '',
    end = [sub?.end, x.validTo].filter(Boolean).sort()[0] || '';
  const y = Number(start.slice(0, 4) || x.year || end.slice(0, 4) || 0);
  const term = sub
    ? sub.regime === 'Anual'
      ? 0
      : sub.semester?.startsWith('2')
        ? 2
        : 1
    : Number(x.term || 0);
  return { year: y, term, start, end, unknown: !y };
}
function periodVisible(p, y, t) {
  // Un bloque anual acotado puede ocupar solo parte del primer o del último año.
  if (!p.term && t) {
    const from = y + (t === 1 ? '-01-01' : '-07-01');
    const to = y + (t === 1 ? '-06-30' : '-12-31');
    if ((p.start && p.start > to) || (p.end && p.end < from)) return false;
  }
  return (
    (!p.year ||
      p.year === y ||
      (p.start && p.end && p.start.slice(0, 4) <= String(y) && p.end.slice(0, 4) >= String(y))) &&
    (!p.term || p.term === t)
  );
}
function slotForm(x) {
  const d = db(),
    p = x ? slotPeriod(x, d) : { year: scheduleYear, term: scheduleSemester };
  modal(
    x ? 'Editar horario' : 'Nuevo horario',
    '<div class="notice">La materia determina el período. Una vigencia opcional dentro de la cursada puede acortarlo. Para un cargo que cruza de año, elegí Anual, el ciclo de inicio y las dos fechas.</div><div class="field"><label>Ciclo lectivo</label><input name="year" type="number" min="1900" max="2200" required value="' +
      (p.year || scheduleYear) +
      '"></div><div class="field"><label>Período</label><select name="term">' +
      [0, 1, 2]
        .map(
          (y) =>
            '<option value="' +
            y +
            '" ' +
            (p.term === y ? 'selected' : '') +
            '>' +
            ['Anual', 'Primer cuatrimestre', 'Segundo cuatrimestre'][y] +
            '</option>',
        )
        .join('') +
      '</select></div><div class="field"><label>Vigencia desde (opcional)</label><input type="date" name="validFrom" value="' +
      esc(x?.validFrom || '') +
      '"></div><div class="field"><label>Vigencia hasta (opcional)</label><input type="date" name="validTo" value="' +
      esc(x?.validTo || '') +
      '"></div><div class="field"><label>Actividad o cargo</label><input name="label" value="' +
      esc(x?.label || '') +
      '"></div><div class="field"><label>Materia (opcional)</label><select name="subjectId"><option value="">Sin materia</option>' +
      d.subjects
        .map(
          (y) =>
            '<option value="' +
            esc(y.id) +
            '" ' +
            (x?.subjectId === y.id ? 'selected' : '') +
            '>' +
            esc(y.name + ' — ' + (d.institutions.find((z) => z.id === y.institutionId)?.name || '')) +
            '</option>',
        )
        .join('') +
      '</select></div><div class="field"><label>Institución</label><select name="institutionId"><option value="">Sin institución</option>' +
      d.institutions
        .map(
          (y) =>
            '<option value="' +
            esc(y.id) +
            '" ' +
            (x?.institutionId === y.id ? 'selected' : '') +
            '>' +
            esc(y.name) +
            '</option>',
        )
        .join('') +
      '</select></div><div class="field"><label>Día</label><select name="day">' +
      weekNames
        .slice(1)
        .map(
          (y, i) =>
            '<option value="' +
            (i + 1) +
            '" ' +
            (x?.day === i + 1 ? 'selected' : '') +
            '>' +
            y +
            '</option>',
        )
        .join('') +
      '</select></div><div class="field"><label>Inicio</label><input type="time" name="start" required value="' +
      esc(x?.start || '') +
      '"></div><div class="field"><label>Fin</label><input type="time" name="end" required value="' +
      esc(x?.end || '') +
      '"></div>',
    async (f) => {
      const a = Object.fromEntries(f);
      a.day = Number(a.day);
      a.year = Number(a.year);
      a.term = Number(a.term);
      if (a.validFrom && a.validTo && a.validFrom > a.validTo) return toast('Vigencia inválida');
      a.label = a.label.trim();
      if ((!a.label && !a.subjectId) || !a.start || !a.end || a.start >= a.end)
        return toast('Completá actividad y horario válido');
      const sub = d.subjects.find((y) => y.id === a.subjectId);
      if (sub) {
        a.institutionId = sub.institutionId;
        a.year = Number(sub.start.slice(0, 4));
        a.term = sub.regime === 'Anual' ? 0 : sub.semester?.startsWith('2') ? 2 : 1;
        if (
          (a.validFrom && (a.validFrom < sub.start || a.validFrom > sub.end)) ||
          (a.validTo && (a.validTo > sub.end || a.validTo < sub.start))
        )
          return toast('La vigencia excede las fechas de la materia.');
      } else if (!a.term && a.validFrom && a.validTo) {
        if (Number(a.validFrom.slice(0, 4)) !== a.year || Number(a.validTo.slice(0, 4)) > 2200)
          return toast('El ciclo debe coincidir con el año de inicio de la vigencia.');
      } else if (
        [a.validFrom, a.validTo]
          .filter(Boolean)
          .some(
            (date) =>
              Number(date.slice(0, 4)) !== a.year ||
              (a.term && a.term !== (Number(date.slice(5, 7)) < 7 ? 1 : 2)),
          )
      )
        return toast('La vigencia debe corresponder al ciclo y período.');
      if (
        x?.moves?.length &&
        ['subjectId', 'institutionId', 'start', 'end', 'day'].some(
          (k) => (x[k] || '') !== (a[k] || ''),
        )
      )
        return toast(
          'Este bloque tiene reprogramaciones registradas. Conservá su actividad, día y horas originales.',
        );
      a.generated = false;
      if (
        d.workSlots.some(
          (y) => y.id !== x?.id && slotYears(a, d).some((year) => slotOverlap(a, y, d, year)),
        ) &&
        !confirm('El horario se superpone con otra actividad. ¿Guardar igualmente?')
      )
        return;
      await mutate((z) => {
        if (x)
          Object.assign(
            z.workSlots.find((y) => y.id === x.id),
            a,
          );
        else z.workSlots.push({ id: uid('slot'), ...a });
      });
      $('#modalRoot').innerHTML = '';
      const chosen = slotPeriod(a, d);
      scheduleYear = chosen.year || scheduleYear;
      scheduleSemester = chosen.term || scheduleSemester;
      effectiveWeek = '';
      preferences.set('adScheduleYear', String(scheduleYear));
      preferences.set('adScheduleTerm', String(scheduleSemester));
      weeklyView();
    },
  );
}
function taskForm(t,initial) {
  const value=t||initial;
  modal(
    t ? 'Editar tarea' : 'Nueva tarea',
    taskFields(value) +
      '<div class="field"><label>Tarea</label><input name="title" required value="' +
      esc(value?.title || '') +
      '"></div><div class="field"><label>Vencimiento</label><input type="date" name="due" value="' +
      esc(value?.due || '') +
      '"></div><div class="field"><label>Prioridad</label><select name="priority">' +
      ['Normal', 'Alta', 'Baja']
        .map((y) => '<option ' + (t?.priority === y ? 'selected' : '') + '>' + y + '</option>')
        .join('') +
      '</select></div>',
    async (f) => {
      const a = Object.fromEntries(f);
      a.title = a.title.trim();
      if (!a.title) return toast('Ingresá una tarea');
      normalizeTask(a);
      await mutate((d) => {
        if (t)
          Object.assign(
            d.tasks.find((y) => y.id === t.id),
            a,
          );
        else d.tasks.push({ id: uid('task'), done: false, ...a });
      });
      $('#modalRoot').innerHTML = '';
      tasksView();
    },
  );
}
