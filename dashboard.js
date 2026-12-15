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
// Una sola fila por cursada. La ficha angosta usa los mismos valores y acciones.
function dashboardTable(stats) {
  if (!stats.length)
    return '<p class="card">No hay materias para mostrar. Revisá los filtros o creá una materia desde tu institución.</p>';
  const labels = [
    'Materia',
    'Alumnos',
    'Asistencia',
    'Promedio',
    'Condiciones',
    'Avance',
    'Bajas y abandonos',
    'Alertas',
  ];
  const headers = labels.map((label) => `<th role="columnheader" scope="col">${label}</th>`).join('');
  const rows = stats
    .map((stat) => {
      const { s, ins, year, m, p, count, conditions, percent, score, recovery, gaps, risk, left } =
        stat;
      const done = p.units.length ? Math.round((100 * p.done) / p.units.length) : null;
      const title = esc(s.name) + ' · ' + year;
      const location = esc([ins.name, s.career].filter(Boolean).join(' · '));
      const action = (label, command, kind) =>
        `<button type="button" class="btn ${kind}" data-action="${command}:${s.id}" aria-label="${label} · ${title} · ${location}">${label}</button>`;
      const alert = risk
        ? ['danger', 'Crítico']
        : m.alerts.length
          ? ['warn', 'Atención']
          : ['info', 'Sin alertas'];
      const signals = panelSignals(stat);
      const values = [
        count,
        `${pctLabel(percent)}<div class="meta">${m.records.length} de ${m.estimated} listas</div>`,
        `${averageLabel(score)}<div class="meta">${recovery} ${recovery === 1 ? 'recuperatorio' : 'recuperatorios'}</div>`,
        esc(conditions || 'Sin alumnos'),
        `${done == null ? 'Sin plan' : `<progress value="${done}" max="100" aria-label="Avance de unidades"></progress> ${done}%`}<div class="meta">${p.actual} / ${p.planned} h</div>`,
        count ? `${left} (${rounded((100 * left) / count)}%)` : left,
        `<span class="alert-chip alert-${alert[0]}">${alert[1]} · ${m.alerts.length}</span>
        <div class="meta">${gaps} ${gaps === 1 ? 'faltante' : 'faltantes'}</div>`,
      ];
      const cells = values
        .map(
          (value, i) => `<td role="cell">
        <span class="stat-label" aria-hidden="true">${labels[i + 1]}</span>
        <div class="stat-value">${value}${signalHTML(signals[i])}</div>
        ${i === values.length - 1 ? action('Detalle', 'focusAlerts', 'ghost') : ''}
      </td>`,
        )
        .join('');
      return `<tr role="row">
      <th scope="row" role="rowheader">
        <div><strong>${title}</strong><div class="meta">${location}</div></div>
        ${action('Abrir', 'goSubject', 'primary')}
      </th>${cells}
    </tr>`;
    })
    .join('');
  return `<div class="ad-grid-scroll"><table class="ad-grid subject-stats" role="table" aria-label="Resumen por materia">
    <thead role="rowgroup"><tr role="row">${headers}</tr></thead>
    <tbody role="rowgroup">${rows}</tbody></table></div>`;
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
  const matchingSubjects = new Set(subs.map((s) => s.id));
  const tasks = d.tasks.filter(
    (x) =>
      !x.done &&
      (!inst || x.institutionId === inst) &&
      (!course || x.subjectId === course) &&
      (!career || matchingSubjects.has(x.subjectId)) &&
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
  const yearsComparison = years
    .map((y) => {
      const list = all.filter((s) => s.start.startsWith(y) && (!career || s.career === career));
      const roster = d.students.filter((x) => list.some((s) => s.id === x.subjectId)),
        left = roster.filter((x) => ['Baja', 'Abandono'].includes(x.situation)).length;
      return `<p>${y} · ${list.length} materias · ${roster.length} inscripciones · ${left} bajas o abandonos · ${roster.length ? rounded((100 * left) / roster.length) + '%' : 'sin registros'}</p>`;
    })
    .join('');
  const summary = `<h2>Tablero académico</h2><div class="actions">${btn('Imprimir / PDF', 'print')}<button class="btn ghost" id="comparePeriods">Comparar períodos</button><button class="btn ghost" id="summaryXlsx">Excel del tablero</button></div>`;
  setView(`${btn('← Inicio', 'home')}${summary}<div class="row wrap"><div class="field"><label for="org">Institución</label><select id="org"><option value="">Todas</option>${d.institutions.map((x) => `<option value="${x.id}" ${x.id === inst ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div><div class="field"><label for="cycle">Ciclo lectivo</label><select id="cycle"><option value="">Todos</option>${years.map((y) => `<option ${y === year ? 'selected' : ''}>${y}</option>`).join('')}</select></div></div>
 <div class="row wrap">${selectGroup('careerFilter', 'Carrera', [['', 'Todas'], ...new Set(all.map((x) => x.career).filter(Boolean))], career)}${selectGroup('courseFilter', 'Materia', [['', 'Todas'], ...all.filter((x) => (!year || x.start.startsWith(year)) && (!career || career === x.career)).map((x) => [x.id, x.name + ' · ' + x.start.slice(0, 4)])], course)}</div>
 <div class="kpis">${cards.map(([v, l], i) => `<button type="button" class="kpi" data-summary="${i}"><b>${v}</b><small>${l}</small></button>`).join('')}</div>
 <section class="card" id="summaryDetail" tabindex="-1" hidden></section>
 <section id="stats"><h3>Resumen por materia</h3><p class="meta">Configurá los indicadores desde la materia en Reglas → Semáforos del tablero.</p>${dashboardTable(stats)}</section>
 <p class="meta">Una inscripción por materia. Los promedios por materia excluyen faltantes y dan el mismo peso a cada alumno. Los porcentajes de bajas se calculan sobre inscripciones, sin deducir causalidad.</p>
 <details class="card"><summary>Comparar ciclos de la institución y carrera</summary>${yearsComparison}</details>
 <details class="card" id="cohortPanel"><summary>Seguimiento por cohorte de ingreso</summary><div id="cohort"></div></details>
 <details class="card" id="followTasks"><summary>Acciones, responsables y plazos</summary>${tasks.map((t) => `<p>${esc([t.title, t.owner || 'Sin asignar', formatDate(t.due)].join(' · '))} ${btn('Revisar', 'taskEdit:' + t.id)}</p>`).join('') || 'Sin tareas pendientes'}</details>
 <details class="card"><summary>Agenda general y próximas clases</summary>${agendaHtml()}</details>`);
  cohortPanel(d, inst, career);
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
        $('#summaryDetail').hidden = true;
        if (n !== 7) return showBreakdown(stats, n, cards[n][1]);
        $('#followTasks').open = true;
        $('#followTasks summary').focus();
        $('#followTasks').scrollIntoView({ block: 'start' });
      }),
  );
  $('#comparePeriods').onclick = () =>
    comparePeriods(
      d,
      all.filter((s) => !career || s.career === career),
      course,
      (d.institutions.find((i) => i.id === inst)?.name || 'Todas las instituciones') +
        ' · ' +
        (career || 'Todas las carreras'),
      () => dashboard(inst, year, course, career),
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
          ...panelMeasures.map(([, title])=>'Semáforo · '+title),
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
          ...panelSignals(x).map(v=>v?.label||''),
        ]),
      ],
    });
}
function alertRows(d, ids) {
  const rows = [];
  for (const s of d.subjects.filter((s) => !ids || ids.includes(s.id))) {
    const title = d.institutions.find((i) => i.id === s.institutionId).name + ' · ' + s.name;
    for (const a of metrics(d, s).alerts) rows.push({ ...a, title, sid: s.id });
    const excluded = excludedDates(s, d);
    for (const u of d.units.filter(
      (u) => u.subjectId === s.id && u.status !== 'Completada' && u.due,
    )) {
      const { warning } = unitPace(d, s, u, today(), excluded);
      if (warning)
        rows.push({
          title,
          sid: s.id,
          student: u.title,
          level: 'warn',
          message: warning,
        });
    }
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

// Los indicadores y su desglose usan la misma instantánea filtrada.
function dashboardBreakdown(stats, which) {
  const rows = [];
  const seen = new Set();
  for (const { s, ins, m, p, year } of stats) {
    const course = [s.name, year, ins.name].join(' · ');
    function add(title, detail, action = 'goSubject:' + s.id, button = 'Materia') {
      rows.push({ title, detail, action, button });
    }
    if (which === 1) {
      if (!seen.has(ins.id)) add(ins.name, ins.place, 'openInstitution:' + ins.id, 'Institución');
      seen.add(ins.id);
    } else if (which === 2) add(course, s.career);
    else if (which === 3)
      for (const c of p.classes)
        add(formatDate(c.date) + ' · ' + c.content, course, 'bookFromDashboard:' + s.id, 'Libro');
    else {
      const risk = new Map();
      for (const a of m.alerts)
        if (a.id && a.level === 'danger') {
          if (!risk.has(a.id)) risk.set(a.id, []);
          risk.get(a.id).push(a.message);
        }
      for (const st of m.students) {
        const person = m.people.get(st.id);
        const include = (detail) =>
          add(st.name, course + ' · ' + detail, 'cardFromDashboard:' + s.id + ':' + st.id, 'Ficha');
        if (which === 0)
          include([st.commission, st.division, st.situation || 'Activo'].filter(Boolean).join(' · '));
        if (which === 4 && risk.has(st.id)) include(risk.get(st.id).join(' / '));
        if (which === 5) for (const title of person.pending) include(title);
        if (which === 6) {
          for (const title of person.missing) include('Obligatoria · ' + title);
          if (person.gap)
            for (const r of m.records)
              if (!r.attendance[st.id] && activeOn(st, r.date))
                include('Lista · ' + formatDate(r.date));
        }
      }
    }
  }
  return rows;
}
function showBreakdown(stats, which, label) {
  const root = $('#summaryDetail'),
    rows = dashboardBreakdown(stats, which);
  const pageSize = 50;
  function display(offset) {
    const page = rows.slice(offset, offset + pageSize);
    root.hidden = false;
    root.innerHTML = `<div class="section-head"><h3>Detalle · ${label} (${rows.length})</h3><button type="button" class="btn ghost" id="closeDetail">Cerrar detalle</button></div>
      ${page.map((r) => `<div class="item"><div class="grow"><b>${esc(r.title)}</b><div class="meta">${esc(r.detail || '')}</div></div>${btn(r.button, r.action)}</div>`).join('') || '<p>Sin registros para los filtros elegidos.</p>'}
      ${rows.length > pageSize ? `<div class="actions"><button type="button" class="btn ghost" id="prevDetail" ${offset ? '' : 'disabled'}>Anterior</button>${offset + 1} a ${offset + page.length} de ${rows.length}<button class="btn ghost" type="button" id="nextDetail" ${offset + page.length >= rows.length ? 'disabled' : ''}>Siguiente</button></div>` : ''}`;
    $('#closeDetail').onclick = () => {
      root.hidden = true;
      root.replaceChildren();
      $('[data-summary="' + which + '"]').focus();
    };
    if (rows.length > pageSize) {
      $('#prevDetail').onclick = () => display(offset - pageSize);
      $('#nextDetail').onclick = () => display(offset + pageSize);
    }
    root.focus();
    root.scrollIntoView({ block: 'start' });
  }
  display(0);
}
function periodOptions(d, subjects) {
  const org = new Map(d.institutions.map((i) => [i.id, i.name]));
  const options = [];
  const years = [...new Set(subjects.map((s) => s.start.slice(0, 4)))].sort();
  for (const y of years) {
    const group = subjects.filter((s) => s.start.startsWith(y));
    options.push({ id: 'year-' + y, label: 'Ciclo ' + y, group });
    for (const term of ['1', '2']) {
      const part = group.filter((s) => s.regime !== 'Anual' && s.semester?.startsWith(term));
      if (part.length)
        options.push({
          id: 'term-' + y + '-' + term,
          label: y + ' · ' + term + '.º cuatrimestre',
          group: part,
        });
    }
    for (const s of group)
      options.push({
        id: 'subject-' + s.id,
        label: [y, s.name, s.career, s.division, s.commission, org.get(s.institutionId)]
          .filter(Boolean)
          .join(' · '),
        group: [s],
      });
  }
  return options;
}
function periodFigures(d, subjects) {
  const values = {
    courses: subjects.length,
    count: 0,
    sessions: 0,
    classes: 0,
    left: 0,
    critical: 0,
    pending: 0,
    hours: 0,
    planned: 0,
    attendanceCount: 0,
    gradeCount: 0,
  };
  let attendance = 0,
    score = 0;
  const scales = new Set();
  for (const s of subjects) {
    const x = summarise(d, s);
    values.count += x.count;
    values.sessions += x.m.records.length;
    values.classes += x.p.classes.length;
    values.left += x.left;
    values.critical += x.risk;
    values.pending += x.recovery;
    values.planned += x.p.planned;
    values.hours += x.p.actual;
    for (const p of x.m.people.values()) {
      if (Number.isFinite(p.pct)) {
        attendance += p.pct;
        values.attendanceCount++;
      }
      if (Number.isFinite(p.average)) {
        score += p.average;
        values.gradeCount++;
        scales.add(scaleMax(s));
      }
    }
  }
  values.leftRate = values.count ? (100 * values.left) / values.count : null;
  values.attendance = values.attendanceCount ? attendance / values.attendanceCount : null;
  values.scale = scales.size === 1 ? [...scales][0] : null;
  values.score = values.gradeCount && values.scale ? score / values.gradeCount : null;
  return values;
}
function comparePeriods(d, subjects, course, scope, back) {
  const options = periodOptions(d, subjects);
  const groups = new Map(options.map((o) => [o.id, o]));
  const labels = options.map((o) => [o.id, o.label]);
  const years = options.filter((o) => o.id.startsWith('year-'));
  const current = groups.get('subject-' + course) || years.at(-1);
  const distinct = (o) =>
    o.group.length !== current.group.length || o.group.some((s, i) => s.id !== current.group[i].id);
  const other = [...years].reverse().find(distinct) || options.find(distinct);
  const backBtn = '<button type="button" class="btn ghost" id="backDashboard">← Tablero</button>';
  setView(
    backBtn +
      `<h2>Comparar períodos</h2><p>${esc(scope)}</p>
    <p class="meta">Los ciclos agrupan cursadas por año de inicio, incluidas las archivadas. Cada cuatrimestre agrupa las materias declaradas para ese período. Seleccioná dos cursos o conjuntos distintos.</p>
    <div class="row wrap">${selectGroup('periodA', 'Referencia (A)', labels, other?.id)}${selectGroup('periodB', 'Comparar con (B)', labels, current?.id)}</div>
    <div id="periodResults" aria-live="polite"></div>`,
  );
  $('#backDashboard').onclick = back;
  const a = $('[name=periodA]'),
    b = $('[name=periodB]'),
    root = $('#periodResults');
  function render() {
    const left = groups.get(a.value),
      right = groups.get(b.value);
    if (
      !left ||
      !right ||
      (left.group.length === right.group.length &&
        left.group.every((s, i) => s.id === right.group[i].id))
    ) {
      root.innerHTML =
        '<p class="notice">Elegí dos grupos de materias distintos. Para comparar hacen falta al menos dos cursadas.</p>';
      return;
    }
    const x = periodFigures(d, left.group),
      y = periodFigures(d, right.group);
    const metricsList = [
      ['courses', 'Materias'],
      ['count', 'Inscripciones'],
      ['classes', 'Clases en el libro'],
      ['sessions', 'Listas tomadas'],
      ['attendanceCount', 'Con asistencia registrada'],
      ['attendance', 'Asistencia media', '%'],
      ['gradeCount', 'Con promedio'],
      ['score', 'Promedio ponderado medio'],
      ['pending', 'Recuperatorios pendientes'],
      ['critical', 'Con alertas críticas'],
      ['left', 'Bajas y abandonos'],
      ['leftRate', 'Tasa de bajas y abandonos', '%'],
      ['planned', 'Horas cátedra previstas'],
      ['hours', 'Horas cátedra registradas'],
    ];
    const readable = (n) => rounded(n).toLocaleString('es-AR');
    const table = [
      ['Indicador', left.label, right.label, 'Diferencia B − A', 'Unidad de diferencia'],
    ];
    const draw = (n, unit, scale) => {
      if (n === null) return '—';
      const v = readable(n) + (unit || '') + (scale ? ' / ' + readable(scale) : '');
      return v + (unit ? `<progress value="${n}" max="100" aria-hidden="true"></progress>` : '');
    };
    const scaleText = (value) =>
      value.scale ? '0 a ' + value.scale : value.gradeCount ? 'varias escalas' : 'sin notas';
    const scaleComparison = scaleText(x) + ' (A) y ' + scaleText(y) + ' (B)';
    const rows = metricsList
      .map(([key, title, unit]) => {
        const v = x[key],
          w = y[key],
          isScore = key === 'score';
        const diff =
          v === null || w === null || (isScore && x.scale !== y.scale) ? null : rounded(w - v);
        const change =
          diff === null ? '—' : (diff > 0 ? '+' : '') + readable(diff) + (unit ? ' pp' : '');
        table.push([
          title + (unit ? ' (%)' : ''),
          v === null ? '' : rounded(v),
          w === null ? '' : rounded(w),
          diff ?? '',
          unit ? 'Puntos porcentuales' : isScore ? 'Puntos de nota' : 'Unidades',
        ]);
        return `<tr role="row"><th role="rowheader" scope="row">${title}</th><td role="cell">${draw(v, unit, isScore && x.scale)}</td><td role="cell">${draw(w, unit, isScore && y.scale)}</td><td role="cell">${change}</td></tr>`;
      })
      .join('');
    const note =
      'Cada inscripción con datos pesa una vez. Las diferencias porcentuales se indican en puntos porcentuales (pp). El guion indica datos insuficientes o escalas incompatibles. Las tasas describen inscripciones, sin identificar trayectorias individuales.';
    root.innerHTML = `<div class="actions"><button type="button" class="btn primary" id="periodExport">Excel comparativo</button>${btn('Imprimir / PDF', 'print')}</div>
      <p><b>A</b> · ${esc(left.label)}<br><b>B</b> · ${esc(right.label)}</p>
      <div class="ad-grid-scroll"><table class="ad-grid period-table" role="table" aria-label="Comparación de períodos">
        <thead role="rowgroup"><tr role="row">${['Indicador', 'A', 'B', 'B − A'].map((label) => `<th scope="col" role="columnheader">${label}</th>`).join('')}</tr></thead>
        <tbody role="rowgroup">${rows}</tbody></table></div>
      <p>Escalas de notas · ${esc(scaleComparison)}</p><p class="meta">${note}</p>`;
    $('#periodExport').onclick = () =>
      writeReport('AulaDoc-comparacion', {
        Comparación: table,
        Alcance: [
          ['Criterio', 'Detalle'],
          ['Filtros', scope],
          ['Escalas', scaleComparison],
          ['Lectura', note],
        ],
      });
  }
  a.onchange = b.onchange = render;
  render();
}
