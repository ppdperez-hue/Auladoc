'use strict';
function summarise(d, s) {
  const m = metrics(d, s),
    p = progressOf(d, s),
    values = [...m.people.values()];
  const valid = (arr) => arr.filter(Number.isFinite);
  const mean = (arr) => (arr.length ? arr.reduce((n, x) => n + x, 0) / arr.length : null);
  const percent = mean(valid(values.map((x) => x.pct))),
    score = mean(valid(values.map((x) => x.average)));
  const cond = new Map();
  for (const x of m.students) {
    const key = x.condition || 'Sin informar';
    cond.set(key, (cond.get(key) || 0) + 1);
  }
  return {
    s,
    ins: d.institutions.find((i) => i.id === s.institutionId),
    year: s.start.slice(0, 4),
    m,
    p,
    percent,
    score,
    count: values.length,
    conditions: [...cond].map(([k, v]) => k + ' ' + v).join(' · '),
    recovery: values.reduce((n, x) => n + x.pending.length, 0),
    gaps: values.reduce((n, x) => n + x.gap + x.missing.length, 0),
    risk: new Set(m.alerts.filter((x) => x.id && x.level === 'danger').map((x) => x.id)).size,
    left: m.students.filter((x) => x.situation === 'Abandono' || x.situation === 'Baja').length,
  };
}
function dashboard(inst = '', year = '', course = '', career = '') {
  const d = db(),
    years = [...new Set(d.subjects.map((s) => s.start.slice(0, 4)))].sort().reverse();
  const all = d.subjects.filter((s) => !inst || s.institutionId === inst);
  const subs = all.filter(
    (s) =>
      (!year || s.start.startsWith(year)) &&
      (!course || s.id === course) &&
      (!career || s.career === career),
  );
  const stats = subs.map((s) => summarise(d, s));
  const sum = (fn) => stats.reduce((n, x) => n + fn(x), 0);
  const tasks = d.tasks.filter(
    (x) =>
      !x.done &&
      (!inst || x.institutionId === inst) &&
      (!course || x.subjectId === course) &&
      (!year || !x.due || x.due.startsWith(year)),
  );
  const cards = [
    [sum((x) => x.count), 'inscripciones'],
    [new Set(subs.map((s) => s.institutionId)).size, 'instituciones con materias'],
    [stats.length, 'materias'],
    [sum((x) => x.p.classes.length), 'clases en el libro'],
    [sum((x) => x.risk), 'alumnos con alerta crítica'],
    [sum((x) => x.recovery), 'recuperatorios pendientes'],
    [sum((x) => x.gaps), 'faltantes de lista u obligatorias'],
    [tasks.length, 'tareas pendientes'],
  ];
  const rows = stats
    .map(({ s, ins, year, m, p, count, conditions, percent, score, recovery, gaps, risk, left }) => {
      const done = p.units.length ? Math.round((100 * p.done) / p.units.length) : null;
      return `<tr><th scope="row">${esc(s.name)} · ${year}<div class="meta">${esc(ins.name)} · ${esc(s.career || '')}</div>${btn('Abrir', 'goSubject:' + s.id)}</th><td>${count}</td><td>${pctLabel(percent)}<div class="meta">${m.records.length} listas / ${m.estimated} previstas</div></td><td>${averageLabel(score)}<div class="meta">${recovery} recuperatorios</div></td><td>${esc(conditions || 'Sin alumnos')}</td>
  <td>${done == null ? 'Sin plan' : `<progress value="${done}" max="100" aria-label="Avance de unidades"></progress> ${done}%`}<div class="meta">${p.actual} / ${p.planned} h</div></td><td>${left} ${count ? '(' + rounded((100 * left) / count) + '%)' : ''}</td>
  <td><span class="alert-chip ${risk ? 'alert-danger' : m.alerts.length ? 'alert-warn' : 'alert-info'}">${risk ? 'Crítico' : m.alerts.length ? 'Atención' : 'Sin alertas'} · ${m.alerts.length}</span><div>${gaps} faltantes</div>${btn('Detalle', 'focusAlerts:' + s.id)}</td></tr>`;
    })
    .join('');
  const yearsComparison = years
    .map((y) => {
      const list = all.filter((s) => s.start.startsWith(y) && (!career || s.career === career));
      const roster = d.students.filter((x) => list.some((s) => s.id === x.subjectId)),
        left = roster.filter((x) => ['Baja', 'Abandono'].includes(x.situation)).length;
      return `<p>${y} · ${list.length} materias · ${roster.length} inscripciones · ${left} bajas o abandonos · ${roster.length ? rounded((100 * left) / roster.length) + '%' : 'sin registros'}</p>`;
    })
    .join('');
  const summary = `<h2>Tablero académico</h2><div class="actions">${btn('Imprimir / PDF', 'print')}<button class="btn ghost" id="summaryXlsx">Excel del tablero</button></div>`;
  setView(`${btn('← Inicio', 'home')}${summary}<div class="row wrap"><div class="field"><label for="org">Institución</label><select id="org"><option value="">Todas</option>${d.institutions.map((x) => `<option value="${x.id}" ${x.id === inst ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div><div class="field"><label for="cycle">Ciclo lectivo</label><select id="cycle"><option value="">Todos</option>${years.map((y) => `<option ${y === year ? 'selected' : ''}>${y}</option>`).join('')}</select></div></div>
 <div class="row wrap">${selectGroup('careerFilter', 'Carrera', [['', 'Todas'], ...new Set(all.map((x) => x.career).filter(Boolean))], career)}${selectGroup('courseFilter', 'Materia', [['', 'Todas'], ...all.filter((x) => (!year || x.start.startsWith(year)) && (!career || career === x.career)).map((x) => [x.id, x.name + ' · ' + x.start.slice(0, 4)])], course)}</div>
 <div class="kpis">${cards.map(([v, l], i) => `<button type="button" class="kpi" data-summary="${i}"><b>${v}</b><small>${l}</small></button>`).join('')}</div>
 <div class="ad-grid-scroll" id="stats"><table class="ad-grid"><thead><tr>${['Materia', 'Alumnos', 'Asistencia', 'Promedio', 'Condiciones', 'Avance', 'Bajas y abandonos', 'Alertas'].map((l) => '<th>' + l + '</th>').join('')}</tr></thead><tbody>${rows}</tbody></table></div>
 <p class="meta">Una inscripción por materia. Los promedios por materia excluyen faltantes y dan el mismo peso a cada alumno. Los porcentajes de bajas se calculan sobre inscripciones, sin deducir causalidad.</p>
 <details class="card"><summary>Comparar ciclos de la institución y carrera</summary>${yearsComparison}</details>
 <details class="card" id="followTasks"><summary>Acciones, responsables y plazos</summary>${tasks.map((t) => `<p>${esc([t.title, t.owner || 'Sin asignar', formatDate(t.due)].join(' · '))} ${btn('Revisar', 'taskEdit:' + t.id)}</p>`).join('') || 'Sin tareas pendientes'}</details>
 <details class="card"><summary>Agenda general y próximas clases</summary>${agendaHtml()}</details>`);
  const org = $('#org'),
    cycle = $('#cycle'),
    car = $('[name=careerFilter]'),
    sub = $('[name=courseFilter]');
  org.onchange = () => dashboard(org.value, cycle.value);
  cycle.onchange = car.onchange = () => dashboard(org.value, cycle.value, '', car.value);
  sub.onchange = () => dashboard(org.value, cycle.value, sub.value, car.value);
  $$('[data-summary]').forEach(
    (b) =>
      (b.onclick = () => {
        const n = Number(b.dataset.summary);
        if (n >= 4 && n < 7) return allAlerts(subs.map((x) => x.id));
        if (n === 7) $('#followTasks').open = true;
        $(n === 7 ? '#followTasks' : '#stats').scrollIntoView({ block: 'start' });
      }),
  );
  $('#summaryXlsx').onclick = () =>
    writeReport('AulaDoc-tablero', {
      Tablero: [
        [
          'Institución',
          'Carrera',
          'Ciclo',
          'Materia',
          'Inscripciones',
          'Asistencia %',
          'Promedio',
          'Recuperatorios',
          'Condiciones',
          'Riesgo',
          'Faltantes',
          'Bajas',
          'Horas previstas',
          'Horas dictadas',
          'Documentos',
        ],
        ...stats.map((x) => [
          x.ins.name,
          x.s.career,
          x.year,
          x.s.name,
          x.count,
          x.percent == null ? '' : rounded(x.percent),
          x.score == null ? '' : rounded(x.score),
          x.recovery,
          x.conditions,
          x.risk,
          x.gaps,
          x.left,
          x.p.planned,
          x.p.actual,
          x.s.documents?.length || 0,
        ]),
      ],
    });
}
function alertRows(d, ids) {
  const rows = [];
  for (const s of d.subjects.filter((s) => !ids || ids.includes(s.id))) {
    const title = d.institutions.find((i) => i.id === s.institutionId).name + ' · ' + s.name;
    for (const a of metrics(d, s).alerts) rows.push({ ...a, title, sid: s.id });
    for (const u of d.units.filter(
      (u) => u.subjectId === s.id && u.status !== 'Completada' && u.due && u.due < today(),
    ))
      rows.push({
        title,
        sid: s.id,
        student: u.title,
        level: 'warn',
        message: 'Planificación demorada · ' + formatDate(u.due),
      });
  }
  for (const t of d.tasks.filter(
    (t) => !t.done && t.due && t.due < today() && (!ids || ids.includes(t.subjectId)),
  ))
    rows.push({
      student: t.title,
      title: 'Mis tareas',
      level: 'warn',
      message: 'Tarea vencida · ' + formatDate(t.due),
      task: t.id,
    });
  return [...new Map(rows.map((r) => [JSON.stringify(r), r])).values()];
}
function allAlerts(ids) {
  const d = db(),
    rows = alertRows(d, ids);
  const list = (items) =>
    items
      .map(
        (a) =>
          `<div class="item"><div class="grow"><b>${esc(a.student)}</b><div class="meta">${esc(a.title)}</div><span class="alert-chip ${a.level === 'danger' ? 'alert-danger' : 'alert-warn'}">${a.level === 'danger' ? 'Crítico' : 'Atención'} · ${esc(a.message)}</span></div></div>`,
      )
      .join('') || 'Sin alertas';
  setView(
    btn('← Inicio', 'home') +
      '<h2>Centro general de alertas</h2>' +
      btn('Imprimir / PDF', 'print') +
      '<button type="button" class="btn ghost" id="rememberReview">Guardar revisión</button><div class="card">' +
      list(rows) +
      '</div><h3>Historial de revisiones guardadas</h3>' +
      (d.alertReviews || [])
        .map(
          (x) =>
            `<details class="card"><summary>${esc(new Date(x.at).toLocaleString('es-AR'))} · ${x.rows.length} alertas</summary>${list(x.rows)}</details>`,
        )
        .join(''),
  );
  $('#rememberReview').onclick = async () => {
    if (JSON.stringify(d.alertReviews?.[0]?.rows) === JSON.stringify(rows))
      return toast('Ya se guardó esta revisión.');
    try {
      await mutate(
        (x) =>
          (x.alertReviews = [{ at: new Date().toISOString(), rows }, ...(x.alertReviews || [])].slice(
            0,
            20,
          )),
        'Revisión de alertas',
      );
      allAlerts(ids);
    } catch (err) {
      toast(err.message);
    }
  };
}
