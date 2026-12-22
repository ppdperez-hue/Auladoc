'use strict';
const workspaceUI = (() => {
  const { read, write } = appearance;
  const labels = {
    next: 'Próximas clases',
    weekly: 'Horario',
    attendance: 'Asistencia',
    grades: 'Calificaciones',
    topics: 'Libro de temas',
    plan: 'Planificación',
    calendar: 'Calendario',
    agenda: 'Agenda',
    tasks: 'Tareas',
    allAlerts: 'Alertas',
    students: 'Estudiantes',
    subject: 'Materias',
    institutions: 'Instituciones',
    conditions: 'Condiciones',
    documents: 'Documentos',
    exams: 'Evaluaciones',
    dashboard: 'Estadísticas',
    performance: 'Rendimiento',
    frequent: 'Accesos frecuentes',
    archive: 'Respaldos',
  };
  const ids = Object.keys(labels);
  const defaults = [
    'next',
    'tasks',
    'attendance',
    'grades',
    'topics',
    'plan',
    'allAlerts',
    'archive',
  ];
  const shortcuts = ['attendance', 'grades', 'weekly', 'allAlerts'];
  const scoped = new Set([
    'attendance',
    'grades',
    'topics',
    'plan',
    'students',
    'subject',
    'conditions',
    'documents',
    'exams',
    'review',
    'book',
    'history',
    'student',
    'reconcile',
    'messages',
  ]);
  const arr = (v) => (Array.isArray(v) ? v : []);
  const list = (v, base = ids) => [...new Set(arr(v).filter((x) => base.includes(x)))];
  const nameOf = (d, s) => [rollLocation(d, s), s.start.slice(0, 4)].join(' · ');
  const opt = (k, title, value) =>
    `<option value="${esc(k)}" ${value === k ? 'selected' : ''}>${esc(title)}</option>`;
  function scope(d) {
    const preferred = read('institution', '');
    const id = d.institutions.find((i) => i.id === preferred)?.id || '';
    const key = 'desk.' + (id || '*');
    const conf = read(key, {});
    const subjects = d.subjects.filter((s) => !s.archived && (!id || id === s.institutionId));
    const subject =
      subjects.find((s) => s.id === conf.subject) ||
      subjects.find((s) => s.start <= today() && s.end >= today()) ||
      subjects[0];
    return {
      id,
      key,
      subjects,
      subject,
      layout: {
        order: [...new Set([...list(conf.order), ...ids])],
        visible: list(conf.visible ?? defaults),
        short: list(conf.short ?? shortcuts),
        fold: list(conf.fold),
        wide: list(conf.wide),
        subject: subject?.id || '',
      },
    };
  }
  function filters(d, c) {
    return `<div class="setting-grid"><label class="field">Institución<select id="deskInstitution">${opt('', 'Todas las instituciones', c.id)}${d.institutions.map((i) => opt(i.id, i.name, c.id)).join('')}</select></label>
  <label class="field">Materia para accesos rápidos<select id="deskSubject" ${c.subject ? '' : 'disabled'}>${c.subjects.length ? c.subjects.map((s) => opt(s.id, nameOf(d, s), c.subject?.id)).join('') : opt('', 'Sin materias activas', '')}</select></label></div>`;
  }
  function settings() {
    const d = db(),
      c = scope(d),
      l = c.layout;
    resetContext();
    setView(`<div class="actions">${btn('Ver inicio', 'home', 'primary')}${btn('Apariencia', 'appearance')}</div><h1>Organizar inicio</h1>
  <div class="card">${filters(d, c)}<p class="meta">Cada institución recuerda la materia, las tarjetas y los accesos elegidos. La agenda general y las secciones del menú siguen disponibles.</p>
  ${btn('Restaurar esta distribución', 'deskReset')}</div>
  <section class="card"><h2>Accesos y tarjetas</h2><p>Los accesos se muestran en ambos inicios. Activá el escritorio modular en Apariencia para mover, ampliar o plegar tarjetas.</p>
  <div id="deskList">${l.order.map((k) => `<div class="desk-option"><b>${labels[k]}</b>${['short', 'visible'].map((n, i) => `<label class="pref-check"><input type="checkbox" data-key="${k}" data-list="${n}" ${l[n].includes(k) ? 'checked' : ''}> ${i ? 'Tarjeta' : 'Acceso'}</label>`).join('')}</div>`).join('')}</div></section>${btn('Volver al inicio', 'home', 'primary')}`);
  }
  function usage() {
    if (!appearance.get().learn) return {};
    const v = read('habits', {});
    return Object.fromEntries(
      ids.map((k) => [k, Math.min(10000, Math.max(0, Math.floor(Number(v[k])) || 0))]),
    );
  }
  function ordered(l) {
    const counts = usage();
    return l.order
      .filter((k) => l.short.includes(k))
      .sort((a, b) => (counts[b] || 0) - (counts[a] || 0));
  }
  function go(k, s, title = labels[k], kind = 'ghost', extra = '') {
    if (scoped.has(k) && !s) return '';
    return btn(esc(title), ['launch', k, s?.id || '', extra].join(':'), kind);
  }
  function actions(c) {
    return ordered(c.layout)
      .map((k) => go(k, c.subject, labels[k], k === 'attendance' ? 'primary' : 'ghost'))
      .join('');
  }
  function planner(d, c) {
    const date = today(),
      time = new Date().toTimeString().slice(0, 5);
    const active = new Map(c.subjects.map((s) => [s.id, s]));
    const tasks = d.tasks
      .filter((t) => !t.done && (!c.id || t.institutionId === c.id || active.has(t.subjectId)))
      .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
    const events = d.events
      .filter(
        (e) =>
          e.date >= date &&
          (!c.id ||
            e.scope === 'all' ||
            (e.scope === 'institutions' && e.targets.includes(c.id)) ||
            c.subjects.some((s) => applies(e, s))),
      )
      .sort((a, b) => a.date.localeCompare(b.date));
    const slots = [];
    for (let n = 0; n < 8 && slots.length < 5; n++) {
      const day = shiftDay(date, n);
      for (const x of slotsOn(d, day)
        .filter((x) => active.has(x.subjectId))
        .sort((a, b) => a.start.localeCompare(b.start))) {
        if (n || x.end > time) slots.push({ day, x, s: active.get(x.subjectId) });
      }
    }
    return { date, time, tasks, events, slots };
  }
  function suggestions(d, c, p) {
    if (!appearance.get().suggest) return '';
    const { date, time, tasks, slots, events } = p,
      seen = new Set(arr(read('dismiss.' + c.key, {})?.[date])),
      tips = new Map();
    const put = (k, s, why, title = labels[k], extra = '') => {
      const ref = [k, s?.id || '', extra].join('.');
      if (!seen.has(ref) && !tips.has(ref))
        tips.set(
          ref,
          `<li><div><strong>${esc(s?.name || title)}</strong><div class="meta">${esc(why)}</div></div><div class="actions">${go(k, s, title, 'ghost', extra)}<button type="button" class="btn subtle" data-dismiss="${esc(ref)}" aria-label="Descartar por hoy · ${esc(title)}">Omitir</button></div></li>`,
        );
    };
    const lookup = (rows) =>
      new Set(rows.filter((r) => r.date === date && !r.automatic).map((r) => r.subjectId));
    const lists = lookup(d.attendance),
      book = lookup(d.topics);
    const gradesByEval = new Map(),
      roster = new Map();
    for (const x of d.students) {
      if (!roster.has(x.subjectId)) roster.set(x.subjectId, []);
      roster.get(x.subjectId).push(x);
    }
    if (c.subjects.some((s) => s.evaluations?.some((e) => e.planned && e.planned <= date))) {
      for (const g of d.grades) {
        const key = g.subjectId + ':' + g.eval;
        if (!gradesByEval.has(key)) gradesByEval.set(key, new Set());
        gradesByEval.get(key).add(g.studentId);
      }
    }
    for (const { day, x, s } of slots) {
      if (day !== date) continue;
      if (lists.has(s.id)) {
        if (!book.has(s.id))
          put('topics', s, 'Ya guardaste la asistencia de hoy. Falta el libro.', 'Registrar clase');
      } else if (time >= x.start)
        put(
          'attendance',
          s,
          'La clase de las ' + x.start + ' está en curso y falta la lista.',
          'Tomar lista',
        );
      else
        put(
          'plan',
          s,
          'La próxima clase comienza a las ' + x.start + '.',
          'Consultar planificación',
        );
    }
    for (const s of c.subjects) {
      if (tips.size >= 4) break;
      const students = roster.get(s.id) || [];
      let exclusions;
      const suspended = (day) => (exclusions ??= new Set(excludedDates(s, d))).has(day);
      if (lists.has(s.id) && !book.has(s.id) && !suspended(date))
        put('topics', s, 'Hay una lista de hoy sin clase registrada.', 'Registrar clase');
      for (const e of s.evaluations || []) {
        if (!e.planned || e.parent) continue;
        if (e.planned > date && e.planned <= shiftDay(date, 7) && !suspended(e.planned))
          put(
            'exams',
            s,
            e.name + ' prevista para el ' + formatDate(e.planned) + '.',
            'Revisar evaluaciones',
          );
        if (e.planned <= date && !suspended(e.planned)) {
          const graded = gradesByEval.get(s.id + ':' + e.name);
          const missing = students.filter(
            (st) =>
              activeOn(st, e.planned) &&
              !graded?.has(st.id) &&
              !st.marks?.some(
                (v) => v.name === e.name && ['Ausente', 'No evaluado'].includes(v.status),
              ),
          ).length;
          if (missing)
            put(
              'grades',
              s,
              e.name + ' · ' + missing + ' sin nota según la fecha prevista. Confirmá que se tomó.',
              'Revisar notas',
            );
        }
      }
      if (s.end >= date && s.end <= shiftDay(date, 14) && students.some((x) => !x.condition))
        put(
          'conditions',
          s,
          'Termina el ' + formatDate(s.end) + ' y quedan condiciones sin definir.',
        );
      if (time >= '17:00' || s.id === c.subject?.id) {
        const open = classCheck(d, s).pending.filter((x) => x.date <= date);
        if (open.length)
          put(
            'reconcile',
            s,
            open.length + ' fechas para conciliar entre libro y listas.',
            'Revisar registros',
          );
      }
    }
    const near = events.find(
      (e) =>
        !e.cancel && e.date <= shiftDay(date, 7) && ['Parcial', 'Mesa de examen'].includes(e.type),
    );
    if (near)
      put('calendar', null, near.type + ' el ' + formatDate(near.date) + '.', 'Ver calendario');
    if (tasks.length)
      put(
        'tasks',
        null,
        tasks.length +
          ' pendientes. ' +
          (tasks[0].due ? 'Primer vencimiento el ' + formatDate(tasks[0].due) + '.' : ''),
        'Revisar tareas',
      );
    if (d.institutions.length && read('copyReminder', '') < shiftDay(date, -6))
      put(
        'archive',
        null,
        'Sin descarga cifrada registrada en esta semana. Conservá una copia fuera de este equipo.',
        'Respaldos',
      );
    if (!tips.size) return '';
    return `<section class="card tip-box"><h2>Para hoy</h2><ul class="suggestions">${[...tips.values()].slice(0, 4).join('')}</ul></section>`;
  }
  function moduleData(d, c, p, visible) {
    const s = c.subject,
      subrows = (k) => (s ? d[k].filter((x) => x.subjectId === s.id) : []);
    const counts = usage(),
      recent = p.slots
        .slice(0, 3)
        .map(({ day, s, x }) => s.name + ' · ' + formatDate(day) + ' ' + x.start);
    const m =
      s && visible.some((k) => ['performance', 'allAlerts'].includes(k)) ? summarise(d, s) : null;
    const roster = subrows('students');
    const lines = {
      next: recent.length ? recent : ['Sin clases programadas en los próximos ocho días'],
      weekly: [
        p.slots.filter((x) => x.day === p.date).length +
          ' bloques de clase en curso o próximos hoy',
      ],
      attendance: [subrows('attendance').length + ' listas guardadas'],
      grades: [subrows('grades').length + ' calificaciones'],
      topics: [subrows('topics').length + ' clases registradas'],
      plan: [subrows('units').length + ' unidades'],
      calendar: [p.events.length + ' eventos desde hoy'],
      agenda: p.events.slice(0, 3).map((e) => formatDate(e.date) + ' · ' + e.type),
      tasks: [
        p.tasks.length +
          ' pendientes · ' +
          p.tasks.filter((t) => t.due && t.due < p.date).length +
          ' vencidas',
      ],
      allAlerts: [m ? m.m.alerts.length + ' avisos en ' + s.name : 'Avisos de todas las materias'],
      students: [roster.length + ' inscripciones'],
      subject: [c.subjects.length + ' materias activas'],
      institutions: [d.institutions.length + ' instituciones'],
      conditions: [roster.filter((r) => !r.condition).length + ' sin confirmar'],
      documents: [(s?.documents || []).length + ' documentos'],
      exams: [(s?.evaluations || defaultTests).length + ' evaluaciones configuradas'],
      dashboard: [c.subjects.length + ' materias en el filtro'],
      performance: [
        m ? pctLabel(m.percent) + ' de asistencia · ' + averageLabel(m.score) : 'Sin registros',
      ],
      frequent: ordered(c.layout)
        .filter((k) => counts[k] > 0)
        .slice(0, 3)
        .map((k) => labels[k]),
      archive: [
        read('copyReminder', '')
          ? 'Última descarga cifrada solicitada el ' + formatDate(read('copyReminder', ''))
          : 'Sin descarga cifrada registrada aquí',
      ],
    };
    return (k) =>
      `<p class="meta">${esc((lines[k]?.length ? lines[k] : [k === 'frequent' ? 'Accesos configurados' : 'Sin actividades']).join(' · '))}</p>${scoped.has(k) && s ? `<p>${esc(s.name)}</p>` : ''}${go(k, s, 'Abrir') || '<p>Elegí una materia activa.</p>'}`;
  }
  function desktop(d, c, p) {
    const l = c.layout,
      v = l.order.filter((k) => l.visible.includes(k));
    const body = moduleData(d, c, p, v);
    return `<section class="desk-grid" aria-label="Tarjetas del escritorio">${
      v
        .map(
          (
            k,
            i,
          ) => `<article data-widget="${k}" class="card widget ${l.wide.includes(k) ? 'wide' : ''}">
    <div class="desk-title"><h3 draggable="true" title="Arrastrar para mover">${labels[k]}</h3><button class="btn subtle" type="button" aria-expanded="${!l.fold.includes(k)}" data-arrange="fold">${l.fold.includes(k) ? 'Ampliar' : 'Plegar'}</button></div>
    ${l.fold.includes(k) ? '' : body(k)}
    <details><summary>Organizar</summary><div class="actions">${[
      ['up', 'Subir'],
      ['down', 'Bajar'],
      ['wide', l.wide.includes(k) ? 'Media fila' : 'Fila completa'],
      ['visible', 'Ocultar'],
    ]
      .map(
        ([n, t]) =>
          `<button type="button" class="btn ghost" data-arrange="${n}" ${(n === 'up' && !i) || (n === 'down' && i === v.length - 1) ? 'disabled' : ''}>${t}</button>`,
      )
      .join('')}</div></details></article>`,
        )
        .join('') || '<p>Elegí tarjetas desde Organizar inicio.</p>'
    }</section>`;
  }
  function render(d) {
    const c = scope(d),
      pref = appearance.get(),
      p = pref.mode === 'desk' || pref.suggest ? planner(d, c) : null;
    return `<section id="myStart"><div class="card workstation"><div class="section-head"><h2>${pref.mode === 'desk' ? 'Mi escritorio' : 'Accesos rápidos'}</h2><div class="actions">${btn('Organizar inicio', 'deskSettings')}${btn('Apariencia', 'appearance')}</div></div>
    ${d.institutions.length ? filters(d, c) : ''}<div class="actions">${actions(c)}</div></div>
    ${pref.mode === 'desk' ? desktop(d, c, p) : suggestions(d, c, p)}
    </section>`;
  }
  function saveOrder(source, target) {
    const { key, layout: l } = scope(db());
    if (!l.visible.includes(source) || !l.visible.includes(target) || source === target) return;
    const a = l.order.indexOf(source),
      b = l.order.indexOf(target);
    l.order.splice(a, 1);
    l.order.splice(b, 0, source);
    write(key, l);
    redraw(source, true);
  }
  function redraw(k, details = false) {
    const d = db(),
      region = $('#myStart');
    if (!region) return;
    region.outerHTML = render(d);
    const el = $$('[data-widget]').find((x) => x.dataset.widget === k);
    if (el) {
      $('details', el).open = details;
      $('button', el).focus();
    }
  }
  function toggle(values, k) {
    return values.includes(k) ? values.filter((x) => x !== k) : values.concat(k);
  }
  view.addEventListener('change', (e) => {
    const el = e.target;
    if (!el.matches('#deskInstitution,#deskSubject,#deskList input')) return;
    const { layout: l, key } = scope(db());
    if (el.id === 'deskInstitution') write('institution', el.value);
    else {
      const { list: n, key: k } = el.dataset;
      if (el.id === 'deskSubject') l.subject = el.value;
      else if (['short', 'visible'].includes(n) && ids.includes(k)) l[n] = toggle(l[n], k);
      write(key, l);
    }
    if (el.matches('#deskList input')) return;
    const id = el.id;
    if ($('#deskList')) settings();
    else redraw();
    document.getElementById(id)?.focus({ preventScroll: true });
  });
  view.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dismiss],[data-arrange]');
    if (!b) return;
    const { layout: l, key } = scope(db());
    if (b.dataset.dismiss) {
      const pending = arr(read('dismiss.' + key, {})[today()]);
      write('dismiss.' + key, { [today()]: pending.concat(b.dataset.dismiss) });
      redraw();
      return;
    }
    const k = b.closest('[data-widget]').dataset.widget,
      n = b.dataset.arrange;
    const v = l.order.filter((x) => l.visible.includes(x));
    if (n === 'up' || n === 'down') return saveOrder(k, v[v.indexOf(k) + (n === 'up' ? -1 : 1)]);
    l[n] = toggle(l[n], k);
    write(key, l);
    redraw(k, n === 'wide');
  });
  let dragging = '';
  function dragEnd() {
    dragging = '';
    $$('.drop-at').forEach((x) => x.classList.remove('drop-at'));
  }
  view.addEventListener('dragstart', (e) => {
    if (!e.target.matches('[data-widget] h3')) return;
    dragging = e.target.closest('[data-widget]').dataset.widget;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', dragging);
  });
  view.addEventListener('dragover', (e) => {
    const t = e.target.closest('[data-widget]');
    if (!t || !dragging) return;
    e.preventDefault();
    $$('.drop-at').forEach((x) => x.classList.remove('drop-at'));
    t.classList.add('drop-at');
  });
  view.addEventListener('drop', (e) => {
    const t = e.target.closest('[data-widget]');
    if (t && dragging) {
      e.preventDefault();
      saveOrder(dragging, t.dataset.widget);
    }
    dragEnd();
  });
  view.addEventListener('dragend', dragEnd);

  function lists(d) {
    resetContext();
    const byId = new Map(d.subjects.map((s) => [s.id, s]));
    const sorted = d.attendance.slice().sort((a, b) => b.date.localeCompare(a.date));
    setView(
      `<div class="actions">${btn('Inicio', 'home')}${btn('Buscar en AulaDoc', 'finder')}</div><h1>Listas de asistencia</h1>${rollDraft.card(d)}${rollShortcut(d)}<div class="card"><div class="setting-grid"><label class="field">Materia<select id="savedClass">${opt('', 'Todas las cursadas', '')}${d.subjects.map((s) => opt(s.id, nameOf(d, s), '')).join('')}</select></label><label class="field">Fecha<input id="savedDate" type="date"></label></div><div id="savedActions" class="actions"></div></div><p id="savedCount" role="status"></p><div id="savedLists"></div><button type="button" class="btn ghost" id="moreLists">Ver más fechas</button>`,
    );
    let limit = 25;
    function paint() {
      const id = $('#savedClass').value,
        date = $('#savedDate').value,
        s = byId.get(id);
      const rows = sorted.filter((x) => (!id || x.subjectId === id) && (!date || x.date === date));
      $('#savedCount').textContent = rows.length
        ? rows.length + ' listas guardadas'
        : 'No hay listas guardadas para esta selección.';
      $('#savedActions').innerHTML = s
        ? (s.archived ? '' : go('attendance', s, 'Tomar lista', 'primary')) +
          go('history', s, 'Ver historial') +
          go('review', s, 'Ver resumen')
        : '';
      $('#savedLists').innerHTML = rows
        .slice(0, limit)
        .map((x) => {
          const v = Object.values(x.attendance),
            s = byId.get(x.subjectId);
          const counts = ['P', 'A', 'J', 'T']
            .map((k) => rollLabels[k] + ' · ' + v.filter((y) => y === k).length)
            .join('   /   ');
          return `<article class="card"><h2>${formatDate(x.date)}</h2><p>${esc(nameOf(d, s))}</p><p>${esc(counts)}</p>${btn('Ver alumnos y estados', 'rollView:' + x.id, 'primary')}${go('review', s, 'Resumen')}</article>`;
        })
        .join('');
      $('#moreLists').hidden = rows.length <= limit;
    }
    $('#savedClass').onchange = $('#savedDate').onchange = () => {
      limit = 25;
      paint();
    };
    $('#moreLists').onclick = () => {
      limit += 25;
      paint();
    };
    paint();
  }
  function launch(k, sid, extra, d) {
    const s = d.subjects.find((x) => x.id === sid),
      c = scope(d);
    if (scoped.has(k)) {
      if (!s) return toast('Primero elegí una materia.');
      openSubjectById(s.id);
    } else resetContext();
    if (appearance.get().learn && ids.includes(k)) {
      const u = usage();
      u[k]++;
      write('habits', u);
    }
    switch (k) {
      case 'next':
      case 'weekly':
        return weeklyView();
      case 'calendar':
      case 'agenda':
        return calendarGeneral();
      case 'allAlerts':
        return allAlerts(c.id ? c.subjects.map((r) => r.id) : undefined);
      case 'tasks':
        return tasksView();
      case 'archive':
        return archiveView();
      case 'dashboard':
      case 'performance':
        return dashboard(c.id);
      case 'attendance':
        return attendanceView(s.archived ? 'history' : 'take');
      case 'history':
        return attendanceView('history');
      case 'review':
        return attendanceView('summary');
      case 'topics':
        return topicsView(s.archived ? 'history' : 'new');
      case 'book':
        return topicsView('history');
      case 'grades':
        return gradesView(s.archived ? 'summary' : 'load');
      case 'students':
        return studentsView();
      case 'student':
        if (d.students.some((x) => x.id === extra && x.subjectId === sid))
          return studentCard(extra);
        return studentsView();
      case 'exams':
        return evaluationConfig();
      case 'conditions':
        return conditionsView();
      case 'plan':
        return planView();
      case 'documents':
        return documentsView();
      case 'messages':
        return messagesView();
      case 'reconcile':
        return reconcileView('attendance');
      case 'subject':
        return subjectView();
      case 'institutions':
        home(d);
        $('#schools')?.scrollIntoView();
        return;
      case 'frequent':
        home(d);
        $('#myStart')?.scrollIntoView();
        return;
      case 'school':
        ctx.institutionId = sid;
        return institutionView();
      case 'roll':
        return reviewRoll(sid, d);
      case 'library':
        return libraryView();
      case 'lists':
        return lists(d);
      case 'settings':
        return appearance.show();
      case 'control':
        return management.show();
      case 'privacy':
        return profiles.show();

      default:
        return home(d);
    }
  }
  function canLeave() {
    return (
      !$('#appView form[data-modified],.bottom-actions,#gridChanges[data-dirty="true"]') ||
      confirm('Al cambiar de sección se pierde lo que no guardaste. ¿Salir de esta pantalla?')
    );
  }
  function finder() {
    if (
      document.querySelector('dialog[open],#modalForm') ||
      localStore.pending() ||
      !document.body.dataset.ready
    )
      return;
    const dlg = document.createElement('dialog');
    dlg.className = 'finder';
    dlg.setAttribute('aria-labelledby', 'findTitle');
    dlg.innerHTML = `<div class="section-head"><h2 id="findTitle">Buscar en AulaDoc</h2><button type="button" class="btn ghost">Cerrar</button></div><label>Función, materia, estudiante o registro<input type="search" autofocus maxlength="90" placeholder="Tomar asistencia de Minería" autocomplete="off"></label><p class="meta" role="status"></p><div class="results"></div>`;
    const input = $('input', dlg),
      area = $('.results', dlg);
    const normal = (text) =>
      String(text)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
    const results = [],
      d = db(),
      c = scope(d);
    function renderSearch() {
      if (!dlg.open) return;
      const q = normal(input.value)
        .trim()
        .split(/\s+/)
        .filter((t) => !['de', 'la', 'el', 'en', 'para', 'los', 'del'].includes(t) && t);
      results.length = 0;
      const push = (label, k, id = '', extra = '', words = '') => {
        if (results.length === 50) return;
        const key = normal(label + ' ' + words);
        if (q.every((t) => key.includes(t))) results.push({ label, k, id, extra });
      };
      for (const [k, title] of Object.entries({
        lists: 'Ver listas de asistencia',
        weekly: 'Horario semanal',
        allAlerts: 'Alertas académicas',
        calendar: 'Calendario y agenda',
        dashboard: 'Tablero académico',
        tasks: 'Mis tareas',
        library: 'Biblioteca de documentos',
        settings: 'Apariencia e inicio',
        privacy: 'Privacidad y perfiles',
        control: 'Seguimiento institucional',
        archive: 'Respaldos y recuperación',
      }))
        push(title, k);
      const classes = new Map(d.subjects.map((s) => [s.id, nameOf(d, s)]));
      if (q.length) {
        for (const i of d.institutions) push(i.name, 'school', i.id, '', 'institución');
        for (const s of d.subjects) {
          const title = classes.get(s.id);
          push(title, 'subject', s.id, '', 'materia');
          for (const [k, label] of Object.entries({
            attendance: s.archived ? 'Historial de asistencia' : 'Tomar asistencia',
            grades: s.archived ? 'Ver notas' : 'Cargar calificaciones y notas',
            plan: 'Planificación',
            book: 'Libro de temas',
            students: 'Alumnos',
            messages: 'Comunicaciones',
            conditions: 'Condiciones académicas',
          }))
            push(label + ' · ' + title, k, s.id);
          for (const x of s.documents || [])
            push(x.title + ' · ' + title, 'documents', s.id, '', 'documento ' + (x.category || ''));
          for (const x of s.evaluations || defaultTests)
            push(x.name + ' · ' + title, 'exams', s.id, '', 'evaluación');
        }
        for (const e of d.events)
          push(e.title + ' · ' + formatDate(e.date), 'calendar', '', '', e.type);
        for (const t of d.tasks) push(t.title + ' · Tareas', 'tasks');
        const names = new Map();
        for (const x of d.students) {
          names.set(x.id, x.name);
          push(
            x.name + ' · ' + classes.get(x.subjectId),
            'student',
            x.subjectId,
            x.id,
            [x.dni, x.legajo, 'alumno estudiante'].join(' '),
          );
        }
        for (const x of d.attendance)
          push(
            'Lista del ' + formatDate(x.date) + ' · ' + classes.get(x.subjectId),
            'roll',
            x.id,
            '',
            'asistencia',
          );
        for (const x of d.topics)
          push(
            formatDate(x.date) + ' · ' + x.content.slice(0, 95) + ' · ' + classes.get(x.subjectId),
            'book',
            x.subjectId,
            '',
            x.content,
          );
        for (const x of d.grades) {
          if (results.length === 50) break;
          push(
            x.eval + ' · ' + names.get(x.studentId) + ' · ' + classes.get(x.subjectId),
            'student',
            x.subjectId,
            x.studentId,
            'nota calificación',
          );
        }
      } else if (c.subject)
        push('Tomar asistencia · ' + classes.get(c.subject.id), 'attendance', c.subject.id);
      $('p', dlg).textContent =
        results.length === 50
          ? 'Primeros 50 resultados. Agregá una palabra para precisar.'
          : results.length
            ? results.length + ' resultados · Enter abre el primero'
            : 'Sin coincidencias. Probá otro nombre o una fecha DD/MM/AAAA.';
      area.innerHTML = results
        .map(
          (r, i) =>
            `<button type="button" class="btn ghost" data-place="${i}">${esc(r.label)}</button>`,
        )
        .join('');
    }
    function choose(i) {
      const r = results[i];
      if (!r || !canLeave()) return;
      dlg.close();
      Promise.resolve()
        .then(() => launch(r.k, r.id, r.extra, db()))
        .catch((err) => toast(err.message));
    }
    let timer;
    $('button', dlg).onclick = () => dlg.close();
    dlg.onclose = () => {
      clearTimeout(timer);
      results.length = 0;
      dlg.remove();
    };
    input.oninput = () => {
      clearTimeout(timer);
      area.replaceChildren();
      timer = setTimeout(renderSearch, 120);
    };
    input.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        clearTimeout(timer);
        renderSearch();
        choose(0);
      }
    };
    area.onclick = (e) => {
      const el = e.target.closest('[data-place]');
      if (el) choose(Number(el.dataset.place));
    };
    document.body.append(dlg);
    dlg.showModal();
    renderSearch();
    input.focus();
  }
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !e.altKey) {
      e.preventDefault();
      finder();
    }
  });
  async function route(action, args, d) {
    switch (action) {
      case 'finder':
        finder();
        break;
      case 'quickList':
        lists(d);
        break;
      case 'launch':
        await launch(args[0], args[1], args[2], d);
        break;
      case 'deskSettings':
        settings();
        break;
      case 'deskReset':
        write(scope(d).key, {});
        settings();
        break;
      case 'appearance':
        appearance.show();
        break;
      case 'resetAppearance':
        appearance.reset();
        break;
      case 'erasePractice':
        write('habits', {});
        toast('Contadores eliminados de este perfil.');
        break;
      case 'resetTips':
        for (const i of ['', ...d.institutions.map((x) => x.id)])
          write('dismiss.desk.' + (i || '*'), {});
        toast('Las sugerencias vuelven a estar disponibles.');
        break;
      default:
        return false;
    }
    return true;
  }
  function design() {
    const { subject, ...options } = scope(db()).layout;
    return options;
  }
  function prepareDesign(data) {
    const c = scope(db());
    const fresh = { subject: c.layout.subject };
    for (const k of ['order', 'visible', 'fold', 'wide', 'short']) {
      required(
        Array.isArray(data[k]) &&
          data[k].length <= ids.length &&
          list(data[k]).length === data[k].length,
        'Distribución no válida.',
      );
      fresh[k] = list(data[k]);
    }
    required(fresh.order.length === ids.length, 'Faltan tarjetas en la distribución.');
    return () => write(c.key, fresh);
  }
  return { render, route, canLeave, design, prepareDesign };
})();
