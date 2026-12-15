'use strict';
const preferences = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {
      toast('No se pudo recordar el filtro');
    }
  },
};
function uid(p) {
  return (
    p +
    '_' +
    (globalThis.crypto?.randomUUID?.() || Date.now() + '_' + Math.random().toString(36).slice(2))
  );
}
const $ = (sel, root = document) => root.querySelector(sel),
  $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s = '') =>
  String(s).replace(
    /[&<>"']/g,
    (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[m],
  );
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}
function maskDate(value) {
  const d = String(value || '')
    .replace(/\D/g, '')
    .slice(0, 8);
  return (
    d.slice(0, 2) + (d.length > 2 ? '/' + d.slice(2, 4) : '') + (d.length > 4 ? '/' + d.slice(4) : '')
  );
}
function dateFields(name, value) {
  return `<div class="date-input-row"><input class="date-mask" name="${name}" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="DD/MM/AAAA" value="${value || ''}" required aria-label="Fecha en día mes año"><input type="date" class="date-picker" aria-label="Elegir fecha en calendario" value="${dmyToISO(value) || ''}"></div><div class="meta">Escribí los 8 números sin barras, o usá el calendario.</div>`;
}
function setupDateFields(root) {
  root.querySelectorAll('.date-input-row').forEach((row) => {
    const text = row.querySelector('.date-mask'),
      picker = row.querySelector('.date-picker');
    text.addEventListener('input', () => {
      const old = text.value;
      const masked = maskDate(old);
      text.value = masked;
      const iso = dmyToISO(masked);
      picker.value = iso || '';
      root.dispatchEvent(new Event('dateupdated'));
    });
    picker.addEventListener('change', () => {
      text.value = picker.value ? formatDate(picker.value) : '';
      root.dispatchEvent(new Event('dateupdated'));
    });
  });
}
function dmyToISO(v) {
  const m = String(v || '')
    .trim()
    .match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const d = +m[1],
    mo = +m[2],
    y = +m[3],
    dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() != y || dt.getMonth() != mo - 1 || dt.getDate() != d) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
function countScheduledClasses(start, end, weekdays, excluded = []) {
  if (!start || !end || !weekdays?.length) return 0;
  const ex = new Set(excluded);
  let a = new Date(start + 'T12:00:00'),
    b = new Date(end + 'T12:00:00'),
    n = 0;
  for (let d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) {
    const iso = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0'),
    ].join('-');
    if (weekdays.includes(d.getDay()) && !ex.has(iso)) n++;
  }
  return n;
}
function toast(msg) {
  snackbar(msg);
}
function snackbar(msg, actionLabel = '', action = null) {
  const form = $('#modalForm');
  const area = form || $('#uiExtras');
  document.querySelector('.snackbar')?.remove();
  const bar = document.createElement('div');
  bar.className = 'snackbar';
  bar.setAttribute('role', 'status');
  const label = document.createElement('span');
  label.textContent = msg;
  bar.appendChild(label);
  if (actionLabel && action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = actionLabel;
    b.onclick = () => {
      bar.remove();
      action();
    };
    bar.appendChild(b);
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Cerrar';
  close.setAttribute('aria-label', 'Cerrar aviso');
  close.onclick = () => bar.remove();
  bar.appendChild(close);
  clearTimeout(window.__tt);
  if (form) {
    // En un diálogo el aviso ocupa su propia fila y no tapa Cancelar ni Guardar.
    form.insertBefore(bar, $('#closeModal', form).parentElement);
    bar.scrollIntoView({ block: 'nearest' });
  } else {
    area.appendChild(bar);
    window.__tt = setTimeout(() => bar.remove(), 5500);
  }
}
function emptyState(icon, title, description, actionLabel = '', action = '') {
  return `<div class="empty-state"><div class="empty-icon" aria-hidden="true">${icon}</div><h3>${esc(title)}</h3><p>${esc(description)}</p>${action ? btn(esc(actionLabel), action, 'primary') : ''}</div>`;
}
let fabOpen = false;
function renderFab() {
  const root = $('#uiExtras');
  root.querySelector('.fab')?.remove();
  root.querySelector('.fab-menu')?.remove();
  let actions = [];
  if (ctx.subjectId && subject())
    actions = [
      ['Nuevo alumno', 'newStudent'],
      ['Cargar nota', 'grades'],
      ['Tomar asistencia', 'attendance'],
      ['Registrar clase', 'topics'],
    ];
  else if (ctx.institutionId && institution()) actions = [['Nueva materia', 'newSubject']];
  else actions = [['Nueva institución', 'newInstitution']];
  const fab = document.createElement('button');
  fab.className = 'fab';
  fab.type = 'button';
  fab.textContent = fabOpen ? '× Cerrar' : '+ Nuevo';
  fab.setAttribute('aria-label', 'Acciones rápidas');
  fab.setAttribute('aria-expanded', String(fabOpen));
  fab.onclick = () => {
    fabOpen = !fabOpen;
    renderFab();
  };
  root.appendChild(fab);
  if (fabOpen) {
    const menu = document.createElement('div');
    menu.className = 'fab-menu';
    menu.setAttribute('aria-label', 'Creación rápida');
    actions.forEach(([label, action]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ghost';
      b.textContent = label;
      b.onclick = () => {
        fabOpen = false;
        renderFab();
        dispatchQuickAction(action);
      };
      menu.appendChild(b);
    });
    root.appendChild(menu);
  }
}
function dispatchQuickAction(action) {
  if (action === 'newInstitution') institutionForm();
  else if (action === 'newSubject') subjectForm();
  else if (action === 'newStudent') studentForm();
  else if (action === 'grades') gradesView('load');
  else if (action === 'attendance') attendanceView('take');
  else if (action === 'topics') topicsView('new');
}
function download(name, text) {
  const blob = new Blob([text], {
      type: name.endsWith('.csv')
        ? 'text/csv;charset=utf-8'
        : name.endsWith('.ics')
          ? 'text/calendar;charset=utf-8'
          : name.endsWith('.html')
            ? 'text/html;charset=utf-8'
            : 'application/json',
    }),
    url = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const view = $('#appView');
let ctx = {
  institutionId: null,
  subjectId: null,
  attendanceDraft: {},
  attendanceDate: null,
  editingAttendanceId: null,
};
function institution() {
  return db().institutions.find((x) => x.id === ctx.institutionId);
}
function subject() {
  return db().subjects.find((x) => x.id === ctx.subjectId);
}
function subjectStudents() {
  return db()
    .students.filter((x) => x.subjectId === ctx.subjectId)
    .sort(
      (a, b) =>
        String(a[ctx.order || 'apellido'] || a.name).localeCompare(
          String(b[ctx.order || 'apellido'] || b.name),
          'es',
          { sensitivity: 'base', numeric: true },
        ) * (preferences.get('adStudentOrder') === 'desc' ? -1 : 1),
    );
}
function attendanceRecords() {
  return db().attendance.filter((x) => x.subjectId === ctx.subjectId);
}
function subjectGrades() {
  return db().grades.filter((x) => x.subjectId === ctx.subjectId);
}
function subjectTopics() {
  return db()
    .topics.filter((x) => x.subjectId === ctx.subjectId)
    .concat(autoTopics(subject()));
}
function setView(h) {
  fabOpen = false;
  view.innerHTML = h;
  prepareForms(view);
  renderFab();
  window.scrollTo(0, 0);
}
function btn(label, action, kind = 'ghost') {
  return `<button type="button" class="btn ${kind}" data-action="${action}">${label}</button>`;
}
function tabButton(label, action, active) {
  return `<button type="button" aria-pressed="${active}" class="tab ${active ? 'active' : ''}" data-action="${action}">${label}</button>`;
}
function moduleCard(icon, title, meta, action) {
  return `<button type="button" class="card clickable" data-action="${action}"><div class="module-icon">${icon}</div><div class="module-title">${title}</div><div class="meta">${meta}</div></button>`;
}
function home() {
  resetContext();
  const d = db();
  setView(
    `<div class="hero homeHero"><div><p class="eyebrow">${esc(new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }))}</p><h1>Mi aula</h1><p>${d.institutions.length} ${d.institutions.length === 1 ? 'institución' : 'instituciones'} · ${d.subjects.length} ${d.subjects.length === 1 ? 'materia' : 'materias'} · ${d.tasks.filter((x) => !x.done).length} tareas pendientes</p></div>${btn('Ver tablero', 'dashboard')}</div><div class="agenda-gap">${btn('Calendario general', 'calendar')}${btn('Centro de alertas', 'allAlerts')}${btn('Mi horario semanal', 'weekly')}${btn('Exportar Excel general', 'fullExport:all')}${btn('Mis tareas', 'tasks')}${btn('Recuperar último cambio', 'undoLocal')}</div>${agendaHtml()}<div class="section-head"><h2>Instituciones</h2>${btn('+ Nueva institución', 'newInstitution')}</div>${d.institutions.length ? d.institutions.map((i) => `<div class="card item" style="border-left:6px solid ${stripe(i)}"><div class="grow"><b>${esc(i.name)}</b><div class="meta">${esc([i.level, i.place || 'Sin sede cargada'].filter(Boolean).join(' · '))}</div></div><div class="actions">${btn('Entrar', `openInstitution:${i.id}`)}${btn('Editar', `editInstitution:${i.id}`)}${btn('Eliminar', `deleteInstitution:${i.id}`, 'danger')}</div></div>`).join('') : `<div class="card">${emptyState('🏫', 'Sin instituciones', 'Creá tu primera institución para comenzar.', 'Crear institución', 'newInstitution')}</div>`}`,
  );
}
function institutionView() {
  ctx.subjectId = null;
  ctx.attendanceDraft = {};
  const i = institution();
  if (!i) return home();
  const subs = db().subjects.filter((s) => s.institutionId === i.id);
  setView(
    `${btn('← Instituciones', 'home')}<div class="hero"><h2>${esc(i.name)}</h2><p>${esc(i.place || '')}</p></div><div class="section-head"><h2>Materias</h2>${btn('Ciclos lectivos', 'cycles')}${btn('Respaldar institución', 'scopeInstitution:' + i.id)}${btn('Tablero institucional', 'dashboard:' + i.id)}${btn('+ Nueva materia', 'newSubject')}${btn('Exportar institución', 'fullExport:institution')}</div>${subs.length ? subs.map((s) => `<div class="card item"><div class="grow"><b>${esc(s.name)}</b><div class="meta">${s.archived ? 'Archivada · ' : ''}${s.start.slice(0, 4)} · ${esc([s.career, s.course, s.division, s.commission, s.site, s.modality, s.type].filter(Boolean).join(' · '))} · ${esc(s.regime)}${s.semester ? ' · ' + esc(s.semester) : ''} · mínimo ${s.minAttendance}%</div></div><div class="actions">${btn('Abrir', `openSubject:${s.id}`)}${btn('Editar', `editSubject:${s.id}`)}${btn(s.archived ? 'Reabrir' : 'Archivar', 'archiveSubject:' + s.id)}${btn('Nueva cursada', 'cycle:' + s.id)}${btn('Eliminar', `deleteSubject:${s.id}`, 'danger')}</div></div>`).join('') : `<div class="card">${emptyState('📚', 'Sin materias', 'Agregá una materia para registrar alumnos y clases.', 'Nueva materia', 'newSubject')}</div>`}`,
  );
}
function subjectView() {
  const s = subject();
  if (!s) return institutionView();
  const d = db(),
    excluded = excludedDates(s, d),
    estimated = countScheduledClasses(s.start, s.end, s.weekdays, excluded),
    allowed = Math.floor((estimated * (100 - s.minAttendance)) / 100),
    alerts = calculateSubjectAlerts();
  setView(
    `${btn('← Materias', 'backInstitution')}<div class="hero"><h2>${esc(s.name)}</h2><p>${s.archived ? 'Archivada · Consulta · ' : ''}${esc(s.type)} · ${esc(s.regime)}${s.semester ? ' · ' + esc(s.semester) : ''}</p></div><div class="kpis"><div class="kpi"><b>${s.minAttendance}%</b><small>asistencia mínima</small></div><div class="kpi"><b>${estimated}</b><small>clases estimadas</small></div><div class="kpi"><b>${allowed}</b><small>faltas permitidas estimadas para la cursada completa</small></div><div class="kpi"><b>${alerts.length}</b><small>alertas activas</small></div></div>${btn('Condiciones', 'conditions')}${btn('Respaldar materia', 'scopeSubject:' + s.id)}${btn('Exportar materia completa', 'fullExport:subject', 'primary')}<div class="grid">${moduleCard('✓', 'Asistencia', 'Lista, atrasadas, historial y alertas', 'attendance')}${moduleCard('◎', 'Calificaciones', 'Carga continua, resumen y alertas', 'grades')}${moduleCard('≡', 'Libro de temas', 'Nueva clase e historial', 'topics')}${moduleCard('♙', 'Alumnos', 'Padrón y ficha individual', 'students')}${moduleCard('▤', 'Calendario', 'Feriados y suspensiones', 'exceptions')}${moduleCard('⚙', 'Reglas', 'Alertas académicas configurables', 'rules')}${moduleCard('📁', 'Archivos', 'DCP, programa, planificación y otros', 'documents')}${moduleCard('◫', 'Planificación', 'Unidades y horas de clase', 'plan')}${moduleCard('✉', 'Comunicaciones', 'Borradores e informes', 'messages')}</div>${
      alerts.length
        ? `<div class="section-head"><h3>Alertas de la materia</h3></div><div class="card">${alerts
            .slice(0, 8)
            .map(
              (a) =>
                `<div class="item"><div class="grow"><span class="alert-chip ${a.level === 'danger' ? 'alert-danger' : 'alert-warn'}">${a.level === 'danger' ? 'Crítico' : 'Atención'}</span><div style="margin-top:6px"><b>${esc(a.student)}</b></div><div class="meta">${esc(a.message)}</div></div></div>`,
            )
            .join('')}${alerts.length > 8 ? btn('Ver todas las alertas', 'allAlerts') : ''}</div>`
        : ''
    }`,
  );
}
function institutionForm(existing = null) {
  setView(
    `${btn('← Volver', 'home')}<div class="card"><h2>${existing ? 'Editar' : 'Nueva'} institución</h2><form id="institutionForm"><div class="field"><label>Nombre</label><input name="name" value="${esc(existing?.name || '')}" required></div><div class="field"><label>Sede / anexo</label><input name="place" value="${esc(existing?.place || '')}"></div>${institutionFields(existing)}<button class="btn primary">${existing ? 'Guardar cambios' : 'Crear institución'}</button></form></div>`,
  );
  $('#institutionForm').onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget),
      name = String(f.get('name')).trim(),
      place = String(f.get('place')).trim();
    if (!name) return;
    const details = { level: f.get('level'), sites: f.get('sites'), color: f.get('color') };
    if (existing)
      await mutate((d) =>
        Object.assign(
          d.institutions.find((x) => x.id === existing.id),
          { name, place, ...details },
        ),
      );
    else await mutate((d) => d.institutions.push({ id: uid('inst'), name, place, ...details }));
    toast(existing ? 'Institución actualizada' : 'Institución creada');
    home();
  };
}
function subjectForm(existing = null) {
  const weekdays = existing?.weekdays || [];
  setView(
    `${btn('← Volver', 'backInstitution')}<div class="card"><h2>${existing ? 'Editar' : 'Nueva'} materia</h2><form id="subjectForm"><div class="field"><label>Nombre</label><input name="name" value="${esc(existing?.name || '')}" required></div><div class="row wrap"><div class="field"><label>Tipo</label><select name="type">${['Asignatura', 'Taller', 'Seminario', 'Práctica', 'Laboratorio', 'Módulo', 'Otro'].map((x) => `<option ${existing?.type === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div><div class="field"><label>Régimen</label><select name="regime" id="regimeSelect"><option ${existing?.regime === 'Anual' ? 'selected' : ''}>Anual</option><option ${existing?.regime === 'Cuatrimestral' ? 'selected' : ''}>Cuatrimestral</option></select></div></div><div class="field" id="semesterWrap"><label>Cuatrimestre</label><select name="semester"><option ${existing?.semester === '1.º cuatrimestre' ? 'selected' : ''}>1.º cuatrimestre</option><option ${existing?.semester === '2.º cuatrimestre' ? 'selected' : ''}>2.º cuatrimestre</option></select></div><div class="row wrap"><div class="field"><label>Inicio (DD/MM/AAAA)</label>${dateFields('start', existing?.start ? formatDate(existing.start) : '')}</div><div class="field"><label>Fin (DD/MM/AAAA)</label>${dateFields('end', existing?.end ? formatDate(existing.end) : '')}</div></div><div class="field"><label>Días de cursada</label><div class="row wrap">${[
      [1, 'Lun'],
      [2, 'Mar'],
      [3, 'Mié'],
      [4, 'Jue'],
      [5, 'Vie'],
      [6, 'Sáb'],
    ]
      .map(
        ([v, l]) =>
          `<label><input type="checkbox" name="weekday" value="${v}" ${weekdays.includes(v) ? 'checked' : ''}> ${l}</label>`,
      )
      .join(
        '',
      )}</div></div><div class="field"><label>% mínimo de asistencia</label><input type="number" name="minAttendance" min="0" max="100" value="${existing?.minAttendance ?? institution().ruleTemplate?.minAttendance ?? 75}" required></div>${subjectFields(existing)}<div class="notice" id="estimateBox">Completá fechas y días para calcular clases.</div><button class="btn primary">${existing ? 'Guardar cambios' : 'Crear materia'}</button></form></div>`,
  );
  const form = $('#subjectForm');
  setupDateFields(form);
  const reg = $('#regimeSelect'),
    sem = $('#semesterWrap'),
    syncSem = () => (sem.style.display = reg.value === 'Cuatrimestral' ? 'flex' : 'none');
  syncSem();
  reg.onchange = syncSem;
  const estimate = () => {
    const f = new FormData(form),
      ds = f.getAll('weekday').map(Number),
      st = dmyToISO(f.get('start')),
      en = dmyToISO(f.get('end'));
    $('#estimateBox').textContent =
      `Clases estimadas: ${countScheduledClasses(st, en, ds, existing ? excludedDates(existing, db()) : [])}`;
  };
  form.oninput = estimate;
  form.onchange = estimate;
  form.addEventListener('dateupdated', estimate);
  estimate();
  form.onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(form),
      name = String(f.get('name')).trim(),
      st = dmyToISO(f.get('start')),
      en = dmyToISO(f.get('end')),
      ds = f.getAll('weekday').map(Number),
      min = Number(f.get('minAttendance'));
    if (!name || !st || !en || !ds.length) return toast('Completá nombre, fechas válidas y días');
    if (en < st) return toast('La fecha final no puede ser anterior al inicio');
    if (min < 0 || min > 100) return toast('El porcentaje debe estar entre 0 y 100');
    const payload = {
      name,
      type: f.get('type'),
      regime: f.get('regime'),
      semester: f.get('regime') === 'Cuatrimestral' ? f.get('semester') : '',
      start: st,
      end: en,
      weekdays: ds,
      minAttendance: min,
    };
    await persistSubject(f, payload, existing);
    toast(existing ? 'Materia actualizada' : 'Materia creada');
    institutionView();
  };
}
function studentsView() {
  const list = subjectStudents();
  setView(
    `${btn('← Materia', 'backSubject')}<div class="section-head"><h2>Alumnos</h2>${btn('Orden A–Z / Z–A', 'sortStudents')}${btn('Pegar alumnos', 'bulk')}${exchangeBar('students')}${btn('+ Agregar', 'newStudent')}</div>${rosterTools()}<div class="field"><label for="studentSearch">Buscar alumno</label><input id="studentSearch" placeholder="Apellido, nombre, DNI o legajo"></div><div class="card">${list.length ? list.map((s) => `<div class="item studentSearchRow" data-status="${esc(s.situation || 'Activo')}" data-search="${esc([s.name, s.dni, s.legajo].join(' '))}"><input aria-label="Seleccionar ${esc(s.name)}" type="checkbox" value="${s.id}"><div class="grow"><b>${esc(s.name)}</b><div class="meta">${esc([s.dni && 'DNI ' + s.dni, s.legajo || 'Sin legajo', s.situation || 'Activo'].filter(Boolean).join(' · '))}</div></div><div class="actions">${btn('Ficha', `studentCard:${s.id}`)}${btn('Editar', `editStudent:${s.id}`)}${btn('Eliminar', `deleteStudent:${s.id}`, 'danger')}</div></div>`).join('') : `${emptyState('👥', 'Sin alumnos', 'Cargá tu primer alumno para comenzar a tomar asistencia.', 'Agregar alumno', 'newStudent')}`}</div>`,
  );
  setupRoster();
}
function filterStudents(v, status = '') {
  const q = headerNorm(v);
  $$('.studentSearchRow').forEach(
    (x) =>
      (x.hidden =
        (!!status && x.dataset.status !== status) || !headerNorm(x.dataset.search).includes(q)),
  );
}
function studentNorm(v) {
  return String(v ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('es');
}
function studentDuplicate(a, b) {
  const ad = studentNorm(a.dni),
    bd = studentNorm(b.dni),
    al = studentNorm(a.legajo),
    bl = studentNorm(b.legajo);
  if (ad && bd && ad === bd) return true;
  if (al && bl && al === bl) return true;
  if ((ad && bd) || (al && bl)) return false;
  return studentNorm(a.name) === studentNorm(b.name);
}
function studentName(a) {
  return [a.apellido, a.nombre].filter(Boolean).join(', ') || a.name || '';
}
function studentForm(existing = null) {
  const fields = [
    ['apellido', 'Apellido'],
    ['nombre', 'Nombre'],
    ['dni', 'DNI'],
    ['legajo', 'Legajo'],
    ['email', 'Correo electrónico'],
    ['phone', 'Teléfono'],
    ['observations', 'Observaciones'],
  ];
  setView(
    btn('← Alumnos', 'students') +
      '<div class="card"><h2>' +
      (existing ? 'Editar' : 'Nuevo') +
      ' alumno</h2><form id="studentForm">' +
      (existing && !existing.apellido && !existing.nombre
        ? '<div class="notice">Nombre anterior: ' +
          esc(existing.name) +
          '. Podés separarlo sin perder sus registros.</div>'
        : '') +
      fields
        .map(
          ([k, l]) =>
            '<div class="field"><label>' +
            l +
            '</label><input name="' +
            k +
            '" value="' +
            esc(existing?.[k] || '') +
            '"></div>',
        )
        .join('') +
      enrollmentFields(existing) +
      '<button class="btn primary">Guardar alumno</button></form></div>',
  );
  $('#studentForm').onsubmit = async (e) => {
    e.preventDefault();
    const a = Object.fromEntries(new FormData(e.currentTarget));
    for (const k in a) a[k] = a[k].trim();
    a.name = studentName({ ...a, name: existing?.name });
    if (!a.name) return toast('Ingresá nombre o apellido');
    if (subjectStudents().some((x) => x.id !== existing?.id && studentDuplicate(a, x)))
      return toast('Posible alumno duplicado');
    a.movements = enrollmentLog(existing, a);
    ctx.attendanceDraft = {};
    if (existing)
      await mutate((d) =>
        Object.assign(
          d.students.find((x) => x.id === existing.id),
          a,
        ),
      );
    else await mutate((d) => d.students.push({ id: uid('stu'), subjectId: ctx.subjectId, ...a }));
    studentsView();
  };
}
function attendanceView(tab = 'take') {
  if (tab === 'take') prepareAttendanceDraft();
  setView(
    `${btn('← Materia', 'backSubject')}<h2>Asistencia</h2>${exchangeBar('attendance')}${btn('Grilla editable', 'attendanceGrid')}${btn('Informe por fechas', 'attendanceReport')}<div class="tabs">${tabButton('Tomar lista', 'attendanceTake', tab === 'take')}${tabButton('Historial', 'attendanceHistory', tab === 'history')}${tabButton('Resumen y alertas', 'attendanceSummary', tab === 'summary')}</div>${tab === 'take' ? attendanceTakeHtml() : tab === 'history' ? attendanceHistoryHtml() : attendanceSummaryHtml()}`,
  );
}
function attendanceTakeHtml() {
  const date = ctx.attendanceDate || today(),
    isPast = date < today(),
    st = subjectStudents().filter((x) => activeOn(x, date) || ctx.attendanceDraft[x.id]);
  return `<div class="actions">${[
    ['P', 'Todos presentes'],
    ['A', 'Todos ausentes'],
    ['J', 'Justificar a todos'],
    ['T', 'Todos tarde'],
  ]
    .map(([v, l]) => btn(l, 'allPresent:' + v))
    .join(
      '',
    )}</div><p class="meta">P presente · A ausente · J justificada · T tardanza</p><div class="card"><div class="row wrap" style="justify-content:space-between"><div><div class="meta">Fecha de asistencia</div><div class="date-display">${formatDate(date)} ${isPast ? '<span class="alert-chip alert-info">Atrasada</span>' : ''}</div></div><div class="actions">${btn(isPast ? 'Cambiar fecha' : 'Cargar asistencia atrasada', 'chooseAttendanceDate')}${ctx.editingAttendanceId ? btn('Cancelar edición', 'cancelAttendanceEdit', 'danger') : ''}</div></div>${st.length ? st.map((s) => `<div class="item"><div class="grow"><b>${esc(s.name)}</b></div><div class="actions">${['P', 'A', 'J', 'T'].map((v) => `<button type="button" aria-pressed="${ctx.attendanceDraft[s.id] === v}" aria-label="${esc(s.name)} · ${{ P: 'Presente', A: 'Ausente', J: 'Justificada', T: 'Tardanza' }[v]}" class="state ${ctx.attendanceDraft[s.id] === v ? 'active ' + v.toLowerCase() : ''}" data-action="setAttendance:${s.id}:${v}">${v}</button>`).join('')}</div></div>`).join('') : `<div class="empty">Primero cargá alumnos.</div>`}</div><div class="bottom-actions"><div>${ctx.editingAttendanceId ? 'Estás corrigiendo una asistencia ya registrada.' : 'Si esa fecha ya existe, se actualizará y no se duplicará.'}</div>${btn(ctx.editingAttendanceId ? 'Guardar corrección' : 'Guardar asistencia', 'saveAttendance', 'primary')}</div>`;
}
function attendanceHistoryHtml() {
  const rec = [...attendanceRecords()].sort((a, b) => b.date.localeCompare(a.date));
  return classCheckButton('attendance') + `<div class="card">${
    rec.length
      ? rec
          .map((r) => {
            const vals = Object.values(r.attendance || {});
            return `<div class="item"><div class="grow"><b>${formatDate(r.date)}</b><div class="meta">${vals.filter((x) => x === 'P').length} P · ${vals.filter((x) => x === 'A').length} A · ${vals.filter((x) => x === 'J').length} J · ${vals.filter((x) => x === 'T').length} T</div></div><div class="actions">${btn('Editar', `editAttendance:${r.id}`)}${btn('Eliminar', `deleteAttendance:${r.id}`, 'danger')}</div></div>`;
          })
          .join('')
      : `${emptyState('✓', 'Sin asistencias', 'Todavía no registraste asistencia en esta materia.', 'Tomar lista', 'attendanceTake')}`
  }</div>`;
}
function evaluationConfig() {
  setView(
    `${btn('← Calificaciones', 'grades')}<h2>Evaluaciones de la materia</h2><div class="card">${evaluations()
      .map(
        (e, i) =>
          `<div class="item"><div class="grow"><b>${esc(e.name)}</b><div class="meta">${e.parent ? 'Recupera ' + esc(e.parent) : 'Peso ' + (e.weight ?? 1) + (e.required ? ' · Obligatoria' : '')}</div></div>${btn('Editar', 'evalEdit:' + i)}${btn('Quitar', 'evalRemove:' + i)}</div>`,
      )
      .join('')}</div>${btn('+ Nueva evaluación', 'evalNew', 'primary')}`,
  );
}
function evalForm(i) {
  const list = evaluations(),
    old = list[i];
  modal(
    old ? 'Editar evaluación' : 'Nueva evaluación',
    `<div class="field"><label>Tipo</label><select name="type">${['Parcial', 'Trabajo Práctico', 'Integrador', 'Final', 'Coloquio', 'Proyecto', 'Otra'].map((x) => `<option>${x}</option>`).join('')}</select></div><div class="field"><label>Número (opcional)</label><input name="number" type="number" min="1" max="999"></div><div class="field"><label>Nombre personalizado (opcional, reemplaza tipo y número)</label><input name="custom" value="${esc(old?.name || '')}"></div><div class="field"><label>Rúbrica, un criterio por línea</label><textarea name="rubric">${esc((old?.rubric || []).join('\n'))}</textarea></div>${old?.parent ? '' : `<label class="check"><input type="checkbox" name="practical" ${old?.practical ? 'checked' : ''}> Trabajo práctico</label><div class="field"><label>Peso relativo (0 excluye del promedio)</label><input type="number" step="any" name="weight" value="${old?.weight ?? 1}" required min="0" max="10000"></div><label class="check"><input type="checkbox" name="required" ${old?.required ? 'checked' : ''}> Obligatoria</label><label class="check"><input type="checkbox" name="recovery"> Crear recuperatorio vinculado</label>`}`,
    async (f) => {
      const name =
          String(f.get('custom')).trim() || [f.get('type'), f.get('number')].filter(Boolean).join(' '),
        rec = 'Recuperatorio de ' + name;
      if (
        list.some((x, j) => j !== i && x.name === name) ||
        (f.get('recovery') && list.some((x) => x.name === rec))
      )
        return toast('Evaluación duplicada');
      if (old) {
        list[i] = { ...old, name };
        list.forEach((x) => {
          if (x.parent === old.name) x.parent = name;
        });
      } else list.push({ name });
      list[old ? i : list.length - 1].rubric = f
        .get('rubric')
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean);
      if (!old?.parent)
        Object.assign(list[old ? i : list.length - 1], {
          practical: f.has('practical'),
          weight: Number(f.get('weight')),
          required: f.has('required'),
        });
      if (f.get('recovery')) list.push({ name: rec, parent: name });
      await mutate((d) => {
        d.subjects.find((x) => x.id === ctx.subjectId).evaluations = list;
        if (old)
          for (const st of d.students.filter((x) => x.subjectId === ctx.subjectId))
            for (const mark of st.marks || []) if (mark.name === old.name) mark.name = name;
        if (old)
          d.grades
            .filter((g) => g.subjectId === ctx.subjectId && g.eval === old.name)
            .forEach((g) => (g.eval = name));
      });
      $('#modalRoot').innerHTML = '';
      evaluationConfig();
    },
  );
}
function exchangeBar(kind) {
  return (
    '<div class="actions exchange-tools">' +
    btn('Importar Excel / CSV', 'tableImport:' + kind) +
    btn('Exportar informes', 'tableExport:' + kind) +
    btn('Plantilla', 'template:' + kind) +
    btn('Exportar JSON', 'exportModule:' + kind) +
    btn('Importar JSON', 'importModule:' + kind) +
    '</div>'
  );
}
function moduleRows(kind) {
  return db()[kind].filter((x) => x.subjectId === ctx.subjectId);
}
function csvModule(kind) {
  const st = subjectStudents(),
    nm = (id) => st.find((x) => x.id === id)?.name || id;
  let rows = [];
  if (kind === 'students')
    rows = [['Nombre', 'Legajo'], ...moduleRows(kind).map((x) => [x.name, x.legajo])];
  if (kind === 'grades')
    rows = [
      ['Alumno', 'Evaluación', 'Nota'],
      ...moduleRows(kind).map((x) => [nm(x.studentId), x.eval, x.value]),
    ];
  if (kind === 'attendance')
    rows = [
      ['Fecha', 'Alumno', 'Estado'],
      ...moduleRows(kind).flatMap((x) =>
        Object.entries(x.attendance).map(([id, v]) => [x.date, nm(id), v]),
      ),
    ];
  if (kind === 'topics')
    rows = [
      ['Fecha', 'Clase', 'Contenido', 'Actividades'],
      ...moduleRows(kind).map((x) => [x.date, x.number, x.content, x.activities]),
    ];
  const cell = (v) =>
    '"' +
    String(v ?? '')
      .replace(/^[=+@\-]/, "'$&")
      .replace(/"/g, '""') +
    '"';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(';')).join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    }),
  );
  a.download = kind + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function importModule(kind) {
  modal(
    'Importar ' + kind,
    `<div class="notice">Seleccioná un JSON exportado por AulaDoc. Solo se agregan registros nuevos; los existentes se conservan. Para notas y asistencia, los alumnos deben existir con el mismo nombre o legajo.</div><input type="file" id="moduleFile" accept=".json" required>`,
    async () => {
      try {
        const f = $('#moduleFile').files[0];
        if (!f || f.size > 5000000) throw Error('Archivo inválido o demasiado grande');
        const p = JSON.parse(await f.text());
        if (p.app !== 'AulaDoc-module' || p.kind !== kind || !Array.isArray(p.rows))
          throw Error('Formato incorrecto');
        const d = db(),
          students = subjectStudents(),
          source = Array.isArray(p.students) ? p.students : [],
          match = (id) => {
            const a = source.find((x) => x.id === id);
            if (!a) return;
            const found = students.filter((x) =>
              a.dni && x.dni ? x.dni === a.dni : a.legajo ? x.legajo === a.legajo : x.name === a.name,
            );
            return found.length === 1 ? found[0].id : null;
          };
        let add = 0,
          skip = 0;
        for (const r of p.rows) {
          let x = { id: uid(kind), subjectId: ctx.subjectId };
          let duplicate = false;
          if (['attendance', 'topics'].includes(kind) && excludedDates(subject(), d).includes(r.date))
            throw Error('Fecha sin cursado');
          if (kind === 'attendance' && r.date > today()) throw Error('Asistencia futura');
          if (kind === 'students') {
            if (typeof r.name !== 'string' || !r.name.trim()) throw Error('Nombre inválido');
            Object.assign(x, { name: r.name, legajo: String(r.legajo || '') });
            for (const field of [
              'dni',
              'nombre',
              'apellido',
              'email',
              'phone',
              'observations',
              'condition',
            ])
              x[field] = String(r[field] ?? '');
            duplicate = d.students.some((y) => y.subjectId === ctx.subjectId && studentDuplicate(x, y));
          }
          if (kind === 'grades') {
            const id = match(r.studentId);
            if (
              !id ||
              typeof r.eval !== 'string' ||
              typeof r.value !== 'number' ||
              r.value < 0 ||
              r.value > scaleMax(subject())
            )
              throw Error('Nota o alumno inválido');
            Object.assign(x, { studentId: id, eval: r.eval, value: r.value });
            duplicate = d.grades.some(
              (y) => y.subjectId === ctx.subjectId && y.studentId === id && y.eval === x.eval,
            );
          }
          if (kind === 'attendance') {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date) || !r.attendance) throw Error('Asistencia inválida');
            x.date = r.date;
            x.attendance = {};
            for (const [id, v] of Object.entries(r.attendance)) {
              const m = match(id);
              if (!m || !['P', 'A', 'J', 'T'].includes(v)) throw Error('Alumno o estado inválido');
              x.attendance[m] = v;
            }
            const prior = d.attendance.find((y) => y.subjectId === ctx.subjectId && y.date === x.date);
            if (prior) {
              for (const [key, value] of Object.entries(x.attendance)) {
                if (Object.hasOwn(prior.attendance, key)) skip++;
                else {
                  prior.attendance[key] = value;
                  add++;
                }
              }
              continue;
            }
          }
          if (kind === 'topics') {
            if (
              !/^\d{4}-\d{2}-\d{2}$/.test(r.date) ||
              !Number.isInteger(r.number) ||
              r.number < 1 ||
              typeof r.content !== 'string'
            )
              throw Error('Clase inválida');
            Object.assign(x, {
              date: r.date,
              number: r.number,
              content: r.content,
              activities: String(r.activities || ''),
              hours: r.hours ?? null,
            });
            duplicate = d.topics.some(
              (y) => y.subjectId === ctx.subjectId && (y.date === x.date || y.number === x.number),
            );
          }
          if (duplicate) skip++;
          else {
            d[kind].push(x);
            add++;
          }
        }
        if (!confirm(`Vista previa: ${add} nuevos, ${skip} duplicados omitidos. ¿Confirmar?`)) return;
        await commit(d, 'Importación JSON');
        $('#modalRoot').innerHTML = '';
        ctx.attendanceDraft = {};
        subjectView();
        toast(`${add} importados, ${skip} omitidos`);
      } catch (e) {
        toast(e.message || 'Importación inválida');
      }
    },
  );
}
function gradesView(tab = 'load') {
  const st = subjectStudents();
  setView(
    `${btn('← Materia', 'backSubject')}<h2>Calificaciones</h2>${btn('Configurar evaluaciones', 'evaluationConfig')}${exchangeBar('grades')}${btn('Grilla editable', 'gradesGrid')}<div class="tabs">${tabButton('Cargar', 'gradesLoad', tab === 'load')}${tabButton('Resumen y alertas', 'gradesSummary', tab === 'summary')}</div>${
      tab === 'load'
        ? `<div class="card"><form id="gradeForm"><div class="field"><label>Alumno</label><select name="student">${st.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></div><div class="field"><label>Evaluación</label><select name="eval">${evaluations()
            .map((x) => `<option>${esc(x.name)}</option>`)
            .join(
              '',
            )}</select></div><div class="field"><label>Nota</label><input name="value" type="number" min="0" max="${scaleMax(subject())}" step="any" required></div><div class="actions">${btn('Resultado sin nota', 'mark')}${btn('Usar rúbrica', 'rubric')}<button class="btn primary" type="submit">Guardar y seguir cargando</button><button class="btn ghost" type="submit" name="exit">Guardar y volver</button>${btn('Finalizar carga', 'finishGrades')}</div></form><div class="notice" style="margin-top:12px">Guardar mantiene esta pantalla abierta. Si repetís la misma evaluación del mismo alumno, la nota se actualiza.</div></div>`
        : gradesSummaryHtml()
    }`,
  );
  if (tab === 'load' && $('#gradeForm'))
    $('#gradeForm').onsubmit = async (e) => {
      e.preventDefault();
      const form = e.currentTarget,
        exit = e.submitter?.name === 'exit',
        f = new FormData(form),
        studentId = f.get('student'),
        evaluation = f.get('eval'),
        value = Number(f.get('value'));
      if (!studentId || !evaluation || Number.isNaN(value) || value < 0 || value > scaleMax(subject()))
        return toast('Revisá la evaluación y la escala');
      await mutate((d) => storeScore(d, studentId, evaluation, value, form), 'Guardar calificación');
      delete form.rubric;
      if (exit) return subjectView();
      form.elements.value.value = '';
      if (form.elements.student.selectedIndex + 1 < st.length) form.elements.student.selectedIndex++;
      form.elements.value.focus();
      toast('Nota guardada. Podés seguir cargando.');
    };
}
function topicsHistoryHtml() {
  const units = moduleRows('units');
  const list = [...subjectTopics()].sort(
    (a, b) => (preferences.get('adTopicOrder') === 'asc' ? 1 : -1) * a.date.localeCompare(b.date),
  );
  return classCheckButton('topics') + `${btn('Cambiar orden de fechas', 'sortTopics')}<div class="card">${list.length ? list.map((t) => `<div class="item"><div class="grow"><b>${formatDate(t.date)} · ${t.automatic ? 'Sin cursado' : 'Clase ' + t.number}</b><div>${esc(t.content)}</div><div class="meta">${esc(units.find((u) => u.id === t.unitId)?.title || '')} ${t.hours != null ? t.hours + ' h cátedra · ' : ''}${esc(t.activities || '')}</div></div><div class="actions">${t.automatic ? 'Desde calendario' : btn('Editar', `editTopic:${t.id}`) + btn('Eliminar', `deleteTopic:${t.id}`, 'danger')}</div></div>`).join('') : `<div class="empty">Sin clases cargadas.</div>`}</div>`;
}
function calendarView() {
  const items = db()
    .holidays.filter((h) => h.subjectId === ctx.subjectId)
    .sort((a, b) => a.date.localeCompare(b.date));
  setView(
    `${btn('← Materia', 'backSubject')}<div class="section-head"><h2>Calendario y excepciones</h2>${btn('Calendario general', 'calendar')}${btn('+ Agregar fecha', 'newHoliday')}</div><div class="notice">Estas fechas se descuentan de la estimación de clases.</div><div class="card">${items.length ? items.map((h) => `<div class="item"><div class="grow"><b>${formatDate(h.date)}</b><div class="meta">${esc(h.reason)}</div></div><div class="actions">${btn('Editar', `editHoliday:${h.id}`)}${btn('Eliminar', `deleteHoliday:${h.id}`, 'danger')}</div></div>`).join('') : `${emptyState('📅', 'Sin excepciones', 'Podés agregar feriados o suspensiones de clases.', 'Agregar fecha', 'newHoliday')}`}</div>`,
  );
}
function safeDocumentUrl(url) {
  try {
    const u = new URL(url);
    return ['https:', 'http:'].includes(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
}
function documentsView() {
  const s = subject(),
    docs = s.documents || [];
  setView(
    `${btn('← Materia', 'backSubject')}<div class="section-head"><h2>Archivos de la materia</h2>${btn('+ Agregar enlace', 'newDocument')}${btn('Ver archivo local', 'previewLocal')}</div><div class="notice">Preparado para DCP, programa, planificación, bibliografía, materiales y otros. Podés usar enlaces compartidos de Drive. Para abrirlos necesitás conexión y permisos.</div><div class="card">${docs.length ? docs.map((doc) => `<div class="item"><div class="grow"><b>${esc(doc.title)}</b><div class="meta">${esc(doc.category)} ${esc(moduleRows('units').find((u) => u.id === doc.unitId)?.title || '')}${doc.url ? ' · enlace cargado' : ''}</div></div><div class="actions">${safeDocumentUrl(doc.url) ? `<button class="btn ghost" data-doc-url="${esc(safeDocumentUrl(doc.url))}">Abrir</button>` : ''}${btn('Editar', `editDocument:${doc.id}`)}${btn('Eliminar', `deleteDocument:${doc.id}`, 'danger')}</div></div>`).join('') : `${emptyState('📁', 'Sin archivos', 'Vinculá el programa, el DCP o la planificación.', 'Agregar enlace', 'newDocument')}`}</div>`,
  );
  $$('[data-doc-url]').forEach(
    (b) => (b.onclick = () => window.open(b.dataset.docUrl, '_blank', 'noopener')),
  );
}
document
  .querySelector('.app')
  .addEventListener('click', (e) => handleClick(e).catch((err) => toast(err.message)));
async function handleClick(e) {
  const el = e.target.closest('[data-action]');
  if (!el || !el.closest('#appView,.desktopNav')) return;
  const [action, ...args] = el.dataset.action.split(':'),
    d = db();
  if (await routeExtra(action, args, d)) return;
  if (action === 'attendanceGrid') return academicGrid('attendance');
  if (action === 'gradesGrid') return academicGrid('grades');
  if (action === 'home') home();
  if (action === 'fullExport') fullExport(args[0]);
  if (action === 'weekly') weeklyView();
  if (action === 'slotNew') slotForm();
  if (action === 'slotEdit') slotForm(d.workSlots.find((x) => x.id === args[0]));
  if (action === 'slotDelete' && confirm('¿Eliminar este horario?')) {
    await mutate((x) => (x.workSlots = x.workSlots.filter((y) => y.id !== args[0])));
    weeklyView();
  }
  if (action === 'tasks') tasksView();
  if (action === 'taskNew') taskForm();
  if (action === 'taskEdit') taskForm(d.tasks.find((x) => x.id === args[0]));
  if (action === 'taskToggle') {
    await mutate((x) => {
      const t = x.tasks.find((y) => y.id === args[0]);
      if (t) {
        t.done = !t.done;
        t.status = t.done ? 'Completada' : 'Pendiente';
      }
    });
    tasksView();
  }
  if (action === 'taskDelete' && confirm('¿Eliminar tarea?')) {
    await mutate((x) => (x.tasks = x.tasks.filter((y) => y.id !== args[0])));
    tasksView();
  }
  if (action === 'undoLocal') return undoLocal();
  if (action === 'newInstitution') institutionForm();
  if (action === 'openInstitution') {
    ctx.institutionId = args[0];
    institutionView();
  }
  if (action === 'editInstitution') institutionForm(d.institutions.find((x) => x.id === args[0]));
  if (
    action === 'deleteInstitution' &&
    confirm('Esto eliminará la institución y todos sus datos asociados. ¿Continuar?')
  ) {
    await cascadeDeleteInstitution(args[0]);
    home();
  }
  if (action === 'backInstitution') institutionView();
  if (action === 'newSubject') subjectForm();
  if (action === 'openSubject') {
    ctx.subjectId = args[0];
    ctx.attendanceDraft = {};
    ctx.attendanceDate = null;
    ctx.editingAttendanceId = null;
    subjectView();
  }
  if (action === 'editSubject') subjectForm(d.subjects.find((x) => x.id === args[0]));
  if (
    action === 'deleteSubject' &&
    confirm('Esto eliminará la materia y sus datos asociados. ¿Continuar?')
  ) {
    await cascadeDeleteSubject(args[0]);
    institutionView();
  }
  if (action === 'backSubject') subjectView();
  if (action === 'students') studentsView();
  if (action === 'newStudent') studentForm();
  if (action === 'editStudent') studentForm(d.students.find((x) => x.id === args[0]));
  if (
    action === 'deleteStudent' &&
    confirm('Se eliminará el alumno y sus notas; también se quitará de asistencias previas. ¿Continuar?')
  ) {
    await cascadeDeleteStudent(args[0]);
    studentsView();
  }
  if (action === 'studentCard') studentCard(args[0]);
  if (action === 'attendance') attendanceView('take');
  if (action === 'attendanceTake') attendanceView('take');
  if (action === 'attendanceHistory') attendanceView('history');
  if (action === 'attendanceSummary') attendanceView('summary');
  if (action === 'setAttendance') {
    ctx.attendanceDraft[args[0]] = args[1];
    for (const b of $$('.state', el.parentElement)) {
      const active = b === el;
      b.setAttribute('aria-pressed', String(active));
      b.className = 'state' + (active ? ' active ' + args[1].toLowerCase() : '');
    }
  }
  if (action === 'chooseAttendanceDate')
    modal(
      'Cargar asistencia de otra fecha',
      `<div class="field"><label>Fecha (DD/MM/AAAA)</label><input name="date" inputmode="numeric" placeholder="DD/MM/AAAA" value="${formatDate(ctx.attendanceDate || today())}" required></div>`,
      (f) => {
        const iso = dmyToISO(f.get('date'));
        if (!iso) return toast('Fecha inválida. Usá DD/MM/AAAA');
        if (iso > today()) return toast('No se puede cargar una asistencia futura');
        ctx.attendanceDraft = {};
        ctx.attendanceDate = iso;
        $('#modalRoot').innerHTML = '';
        attendanceView('take');
      },
    );
  if (action === 'cancelAttendanceEdit') {
    ctx.attendanceDraft = {};
    ctx.attendanceDate = today();
    ctx.editingAttendanceId = null;
    attendanceView('take');
  }
  if (action === 'saveAttendance') return saveAttendance();
  if (action === 'editAttendance') {
    const r = d.attendance.find((x) => x.id === args[0]);
    ctx.attendanceDraft = { ...r.attendance };
    ctx.attendanceDate = r.date;
    ctx.editingAttendanceId = r.id;
    attendanceView('take');
  }
  if (action === 'deleteAttendance' && confirm('¿Eliminar esta asistencia?')) {
    await mutate((x) => (x.attendance = x.attendance.filter((r) => r.id !== args[0])));
    ctx.attendanceDraft = {};
    attendanceView('history');
  }
  if (action === 'grades') gradesView('load');
  if (action === 'gradesLoad') gradesView('load');
  if (action === 'gradesSummary') gradesView('summary');
  if (action === 'finishGrades') subjectView();
  if (action === 'evaluationConfig') evaluationConfig();
  if (action === 'evalNew') evalForm(-1);
  if (action === 'evalEdit') evalForm(Number(args[0]));
  if (action === 'evalRemove') {
    const list = evaluations(),
      e = list[Number(args[0])];
    if (
      subjectStudents().some((x) => x.marks?.some((m) => m.name === e.name)) ||
      subjectGrades().some((g) => g.eval === e.name) ||
      list.some((x) => x.parent === e.name)
    )
      return toast('No se puede quitar: tiene notas o recuperatorios');
    if (confirm('¿Quitar evaluación?')) {
      list.splice(Number(args[0]), 1);
      await mutate((d) => (d.subjects.find((x) => x.id === ctx.subjectId).evaluations = list));
      evaluationConfig();
    }
  }
  if (action === 'exportModule')
    download(
      'AulaDoc-' + args[0] + '.json',
      JSON.stringify(
        { app: 'AulaDoc-module', kind: args[0], rows: moduleRows(args[0]), students: subjectStudents() },
        null,
        2,
      ),
    );
  if (action === 'importModule') importModule(args[0]);
  if (action === 'csvModule') csvModule(args[0]);
  if (action === 'allAlerts') allAlerts();
  if (action === 'tableImport') tableImport(args[0]);
  if (action === 'tableExport') tableExport(args[0]);
  if (action === 'template') templateExport(args[0]);
  if (action === 'topics') topicsView('new');
  if (action === 'topicsNew') topicsView('new');
  if (action === 'topicsHistory') topicsView('history');
  if (action === 'deleteTopic' && confirm('¿Eliminar este registro?')) {
    await mutate((x) => (x.topics = x.topics.filter((t) => t.id !== args[0])));
    topicsView('history');
  }
  if (action === 'editTopic') {
    const t = d.topics.find((x) => x.id === args[0]);
    modal('Editar clase', topicFields(t, moduleRows('units')), (f) => saveTopic(f, t));
  }
  if (action === 'calendar') calendarGeneral();
  if (action === 'sortStudents') {
    preferences.set('adStudentOrder', preferences.get('adStudentOrder') === 'desc' ? 'asc' : 'desc');
    studentsView();
  }
  if (action === 'sortTopics') {
    preferences.set('adTopicOrder', preferences.get('adTopicOrder') === 'asc' ? 'desc' : 'asc');
    topicsView('history');
  }
  if (action === 'eventNew') eventForm();
  if (action === 'eventEdit') eventForm(d.events.find((x) => x.id === args[0]));
  if (action === 'eventDelete' && confirm('¿Eliminar evento?')) {
    await mutate((x) => (x.events = x.events.filter((z) => z.id !== args[0])));
    calendarGeneral();
  }
  if (action === 'eventICS') eventICS(d.events.find((x) => x.id === args[0]));
  if (action === 'eventLegacyDelete' && confirm('¿Eliminar excepción anterior?')) {
    await mutate((x) => (x.holidays = x.holidays.filter((z) => z.id !== args[0])));
    calendarGeneral();
  }
  if (action === 'newHoliday')
    modal(
      'Agregar fecha excluida',
      `<div class="field"><label>Fecha (DD/MM/AAAA)</label><input name="date" inputmode="numeric" placeholder="DD/MM/AAAA" required></div><div class="field"><label>Motivo</label><input name="reason" placeholder="Feriado, suspensión..." required></div>`,
      async (f) => {
        const iso = dmyToISO(f.get('date'));
        if (!iso) return toast('Fecha inválida');
        if (
          [...d.attendance, ...d.topics, ...d.holidays].some(
            (x) => x.subjectId === ctx.subjectId && x.date === iso && x.id !== args[0],
          )
        )
          return toast('Hay una clase, asistencia o excepción registrada en esa fecha.');
        await mutate((x) =>
          x.holidays.push({
            id: uid('hol'),
            subjectId: ctx.subjectId,
            date: iso,
            reason: String(f.get('reason')).trim(),
          }),
        );
        $('#modalRoot').innerHTML = '';
        calendarView();
      },
    );
  if (action === 'editHoliday') {
    const h = d.holidays.find((x) => x.id === args[0]);
    modal(
      'Editar fecha excluida',
      `<div class="field"><label>Fecha (DD/MM/AAAA)</label><input name="date" value="${formatDate(h.date)}" required></div><div class="field"><label>Motivo</label><input name="reason" value="${esc(h.reason)}" required></div>`,
      async (f) => {
        const iso = dmyToISO(f.get('date'));
        if (!iso) return toast('Fecha inválida');
        if (
          [...d.attendance, ...d.topics, ...d.holidays].some(
            (x) => x.subjectId === ctx.subjectId && x.date === iso && x.id !== args[0],
          )
        )
          return toast('Hay una clase, asistencia o excepción registrada en esa fecha.');
        await mutate((x) =>
          Object.assign(
            x.holidays.find((z) => z.id === h.id),
            { date: iso, reason: String(f.get('reason')).trim() },
          ),
        );
        $('#modalRoot').innerHTML = '';
        calendarView();
      },
    );
  }
  if (action === 'deleteHoliday') {
    await mutate((x) => (x.holidays = x.holidays.filter((h) => h.id !== args[0])));
    calendarView();
  }
  if (action === 'rules') rulesView();
  if (action === 'documents') documentsView();
  if (action === 'newDocument')
    modal(
      'Agregar archivo o enlace',
      `<div class="field"><label>Categoría</label><select name="category">${documentKinds.map((c) => '<option>' + esc(c) + '</option>').join('')}</select></div><div class="field"><label>Título</label><input name="title" required></div><div class="field"><label>Enlace (opcional)</label><input name="url" placeholder="https://..."></div>${docUnit()}`,
      async (f) => {
        if (String(f.get('url')).trim() && !safeDocumentUrl(f.get('url')))
          return toast('Usá un enlace http o https');
        await mutate((x) => {
          const s = x.subjects.find((z) => z.id === ctx.subjectId);
          s.documents = s.documents || [];
          s.documents.push({
            id: uid('doc'),
            unitId: f.get('unitId'),
            category: f.get('category'),
            title: String(f.get('title')).trim(),
            url: String(f.get('url')).trim(),
          });
        });
        $('#modalRoot').innerHTML = '';
        documentsView();
      },
    );
  if (action === 'editDocument') {
    const s = d.subjects.find((z) => z.id === ctx.subjectId),
      doc = (s.documents || []).find((x) => x.id === args[0]);
    modal(
      'Editar archivo o enlace',
      `<div class="field"><label>Categoría</label><select name="category">${documentKinds.map((c) => `<option ${doc.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="field"><label>Título</label><input name="title" value="${esc(doc.title)}" required></div><div class="field"><label>Enlace</label><input name="url" value="${esc(doc.url || '')}"></div>${docUnit(doc)}`,
      async (f) => {
        if (String(f.get('url')).trim() && !safeDocumentUrl(f.get('url')))
          return toast('Usá un enlace http o https');
        await mutate((x) =>
          Object.assign(
            (x.subjects.find((z) => z.id === ctx.subjectId).documents || []).find(
              (q) => q.id === doc.id,
            ),
            {
              unitId: f.get('unitId'),
              category: f.get('category'),
              title: String(f.get('title')).trim(),
              url: String(f.get('url')).trim(),
            },
          ),
        );
        $('#modalRoot').innerHTML = '';
        documentsView();
      },
    );
  }
  if (action === 'deleteDocument' && confirm('¿Eliminar este acceso de archivos?')) {
    await mutate((x) => {
      const s = x.subjects.find((z) => z.id === ctx.subjectId);
      s.documents = (s.documents || []).filter((q) => q.id !== args[0]);
    });
    documentsView();
  }
}
