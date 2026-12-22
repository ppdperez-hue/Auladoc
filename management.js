'use strict';
// Consolida exclusivamente la información que ya está en el espacio local del docente.
const management = (() => {
  const states = ['Pendiente', 'Presentado', 'Observado', 'Revisado', 'No corresponde'];
  const byType = (s, k) => (s.documents || []).filter((a) => a.category === k);
  const listFor = (i) => i.adFollow?.kinds ?? ['DCP', 'Programa', 'Planificación'];
  function verify(x, kind) {
    if (kind === 'institutions' && x.adFollow != null) {
      const a = x.adFollow;
      required(
        Array.isArray(a.kinds) &&
          a.kinds.every((k) => documentKinds.includes(k)) &&
          new Set(a.kinds).size === a.kinds.length &&
          ['header', 'footer'].every((k) => typeof a[k] === 'string' && a[k].length <= 180),
        'Configuración institucional inválida.',
      );
    }
    if (kind === 'subjects' && x.adChecklist != null)
      required(
        Array.isArray(x.adChecklist) &&
          x.adChecklist.every(
            (r) =>
              r &&
              documentKinds.includes(r.kind) &&
              states.includes(r.status) &&
              validDate(r.at) &&
              (!r.due || validDate(r.due)) &&
              typeof r.owner === 'string' &&
              r.owner.length <= 120 &&
              typeof r.notes === 'string' &&
              r.notes.length <= 600 &&
              typeof r.ref === 'string' &&
              r.ref.length <= 160,
          ),
        'Seguimiento de documentos inválido.',
      );
  }
  function docState(s, k) {
    const log = (s.adChecklist || []).filter((a) => a.kind === k);
    const r = log.at(-1),
      docs = byType(s, k),
      ref = docs.find((x) => x.id === r?.ref);
    const changed = !!(r?.ref && !ref);
    const status = changed
      ? 'Revisar referencia'
      : r?.status || (docs.length ? 'Con enlace pendiente de revisión' : 'Pendiente');
    const open = !['Revisado', 'No corresponde'].includes(status);
    return {
      kind: k,
      status,
      docs,
      log,
      ref,
      owner: r?.owner || '',
      due: r?.due || '',
      open,
      late: !!(open && r?.due && r.due < today()),
    };
  }
  function config(i) {
    const kinds = listFor(i);
    modal(
      'Documentación y formato de impresión',
      `<p>${esc(i.name)} · Elegí qué documentos seguir por cursada. Quitar una categoría del seguimiento conserva su historial.</p>
  <div class="setting-grid">${documentKinds.map((k, j) => `<label class="pref-check"><input type="checkbox" name="kinds" value="${j}" ${kinds.includes(k) ? 'checked' : ''}>${esc(k)}</label>`).join('')}</div>
  ${inputGroup('header', 'Encabezado adicional', i.adFollow?.header, 'text', 'maxlength="180"')}
  ${inputGroup('footer', 'Leyenda o cargo al pie', i.adFollow?.footer, 'text', 'maxlength="180"')}`,
      async (f) => {
        await mutate((d) => {
          d.institutions.find((x) => x.id === i.id).adFollow = {
            kinds: f.getAll('kinds').map((j) => documentKinds[Number(j)]),
            header: f.get('header').trim(),
            footer: f.get('footer').trim(),
          };
        }, 'Configurar seguimiento institucional');
        closeDialog();
        show(i.id);
      },
    );
  }
  function review(s, k) {
    required(!s.archived && documentKinds.includes(k), 'Revisá la materia y la categoría.');
    const v = docState(s, k),
      r = v.log.at(-1);
    modal(
      'Registrar revisión local',
      `<p>${esc(s.name)} · ${esc(k)}</p>
    ${selectGroup('status', 'Estado', states, v.status)}
    ${selectGroup('ref', 'Referencia en Archivos', [['', 'Sin vincular'], ...v.docs.map((doc) => [doc.id, doc.title])], v.ref?.id)}
    ${inputGroup('owner', 'Responsable o área', v.owner, 'text', 'maxlength="120"')}
    ${inputGroup('due', 'Plazo', v.due, 'date')}
    <label class="field">Observación de esta revisión<textarea name="notes" maxlength="600"></textarea></label>
    <p class="meta">No se envía ni acredita una recepción externa. Evitá datos personales en la observación.</p>
    ${
      r
        ? `<details><summary>Movimientos anteriores · ${v.log.length}</summary>${v.log
            .slice()
            .reverse()
            .map(
              (x) =>
                `<p>${formatDate(x.at)} · ${esc([x.status, x.owner, x.notes].filter(Boolean).join(' · '))}</p>`,
            )
            .join('')}</details>`
        : ''
    }`,
      async (f) => {
        const item = { ...Object.fromEntries(f), kind: k, at: today() };
        required(
          !['Observado', 'No corresponde'].includes(item.status) || item.notes.trim(),
          'Indicá el motivo de esta decisión.',
        );
        required(
          item.status !== 'Revisado' || item.ref || item.notes.trim(),
          'Vinculá el documento o explicá cómo lo revisaste.',
        );
        await mutate((d) => {
          const ref = d.subjects.find((x) => x.id === s.id);
          required(
            !item.ref || byType(ref, k).some((o) => o.id === item.ref),
            'La referencia cambió. Volvé a abrir el seguimiento.',
          );
          (ref.adChecklist ??= []).push(item);
        }, 'Revisar documentación de la materia');
        closeDialog();
        show(s.institutionId);
      },
    );
  }
  function pendingWork(s, k) {
    const v = docState(s, k);
    const title = 'Revisar ' + k + ' · ' + s.name;
    const prior = db().tasks.find((t) => t.subjectId === s.id && t.title === title && !t.done);
    if (prior) return taskForm(prior);
    taskForm(null, {
      title,
      institutionId: s.institutionId,
      subjectId: s.id,
      owner: v.owner,
      due: v.due,
    });
  }
  function choices(values, all) {
    return [['', all], ...[...new Set(values.filter(Boolean))].sort().reverse()];
  }
  function show(id = '') {
    const d = db(),
      stored = appearance.read('manage', {}),
      i = d.institutions.find((x) => x.id === (id || stored.id)) || d.institutions[0];
    resetContext();
    if (!i)
      return setView(
        btn('Inicio', 'home') +
          emptyState(
            '',
            'Sin instituciones',
            'Agregá una institución para organizar el seguimiento.',
            'Nueva institución',
            'newInstitution',
          ),
      );
    const all = d.subjects.filter((s) => s.institutionId === i.id),
      pref = appearance.read('follow.' + i.id, {});
    const years = choices(
      all.map((s) => s.start.slice(0, 4)),
      'Todos los ciclos',
    );
    const careers = choices(
      all.map((s) => s.career),
      'Todas las carreras',
    );
    const year = years.includes(pref.year) ? pref.year : '',
      career = all.find((s) => s.id === pref.careerRef)?.career || '';
    const subs = all.filter(
      (s) =>
        (!year || s.start.startsWith(year)) &&
        (!career || s.career === career) &&
        (!pref.active || !s.archived),
    );
    const ids = new Set(subs.map((s) => s.id));
    const tasks = d.tasks.filter((t) =>
      t.subjectId
        ? ids.has(t.subjectId)
        : !career && t.institutionId === i.id && (!year || t.due?.startsWith(year)),
    );
    const kinds = listFor(i);
    const reports = subs.map((s) => ({
      s,
      a: summarise(d, s),
      docs: kinds.map((k) => docState(s, k)),
      pending: classCheck(d, s).pending,
    }));
    const docs = reports.flatMap((x) => x.docs);
    const students = d.students.filter((st) => ids.has(st.subjectId)),
      byCondition = new Map();
    for (const st of students) {
      const name = st.condition || 'Sin definir';
      byCondition.set(name, (byCondition.get(name) || 0) + 1);
    }
    const withRisk = reports.reduce((n, r) => n + r.a.risk, 0),
      lost = students.filter((st) => st.situation === 'Abandono').length;
    const metrics = [
      [subs.length, 'materias'],
      [students.length, 'inscripciones'],
      [withRisk, 'con alerta crítica'],
      [lost, 'abandonos'],
      [docs.filter((r) => r.open).length, 'documentos por revisar'],
      [docs.filter((r) => r.late).length, 'plazos documentales vencidos'],
      [reports.reduce((n, r) => n + r.pending.length, 0), 'fechas por conciliar'],
      [tasks.filter((t) => !t.done).length, 'tareas abiertas'],
    ];
    const card = ({ s, a, docs, pending }) => `<article class="card">
    <div class="section-head"><h3>${esc(courseLabel(s))}</h3><span class="${a.risk ? 'tag-bad' : a.gaps || pending.length ? 'tag-warn' : 'tag-mute'}">${a.risk ? a.risk + ' en riesgo' : a.gaps || pending.length ? 'Revisar registros' : 'Sin alertas críticas'}</span></div>
    <p>${a.count} inscripciones · ${pctLabel(a.percent)} de asistencia · Promedio ${averageLabel(a.score)} · ${a.recovery} recuperatorios pendientes</p>
    <p>${esc(a.conditions || 'Sin condiciones registradas')} · ${a.left} bajas o abandonos</p>
    <div class="actions">${btn('Abrir materia', 'launch:subject:' + s.id)}${btn('Trayectorias', 'followRoster:' + s.id)}${btn('Conciliar ' + pending.length + ' fechas', 'launch:reconcile:' + s.id)}${btn('Archivos', 'launch:documents:' + s.id)}</div>
    <details><summary>Documentación · ${docs.filter((v) => v.open).length} por revisar</summary>
    ${
      docs
        .map(
          (
            v,
          ) => `<div class="item"><div class="grow"><b>${esc(v.kind)} · ${esc(v.status)}</b><div class="meta">${v.docs.length} referencias · ${esc(v.owner || 'Sin responsable')} ${v.due ? ' · ' + (v.late ? 'Venció el ' : 'Plazo ') + formatDate(v.due) : ''}</div>
    ${
      v.log.length
        ? `<details><summary>Historial · ${v.log.length}</summary>${v.log
            .slice()
            .reverse()
            .map(
              (r) =>
                `<p>${formatDate(r.at)} · ${esc([r.status, r.owner, r.notes].filter(Boolean).join(' · '))}</p>`,
            )
            .join('')}</details>`
        : ''
    }</div>
    ${s.archived ? 'Archivada' : btn('Revisar', 'docReview:' + s.id + ':' + documentKinds.indexOf(v.kind)) + (v.open ? btn('Gestionar tarea', 'docFollow:' + s.id + ':' + documentKinds.indexOf(v.kind)) : '')}</div>`,
        )
        .join('') || 'Elegí categorías en Configuración.'
    }</details></article>`;
    setView(`<div class="actions">${btn('Volver al inicio', 'home')}${btn('Tablero académico', 'dashboard:' + i.id)}${btn('Configuración', 'followConfig:' + i.id)}</div>
  <h1>Seguimiento institucional</h1><p class="meta">Vista local del docente. Cada inscripción se cuenta en su materia. Las acciones y revisiones quedan en este perfil.</p>
  <div class="card setting-grid" id="followFilters">
   ${selectGroup(
     'id',
     'Institución',
     d.institutions.map((x) => [x.id, x.name]),
     i.id,
   )}
   ${selectGroup('year', 'Ciclo', years, year)}${selectGroup('career', 'Carrera', careers, career)}
   <label class="pref-check"><input name="active" type="checkbox" ${pref.active ? 'checked' : ''}> Solo cursadas abiertas</label></div>
   <h2>${esc(i.name)} · ${esc(career || 'Todas las carreras')} · ${esc(year || 'Todos los ciclos')}</h2>
   <div class="kpis">${metrics.map(([n, t]) => `<div class="kpi"><b>${n}</b><small>${t}</small></div>`).join('')}</div>
   <p>${esc([...byCondition].map(([label, n]) => label + ' · ' + n).join(' / '))}</p>
   <div class="actions">${btn('Descargar informe Excel', 'followDownload')}${btn('Imprimir resumen', 'print')}${btn('Control de datos', 'quality:' + i.id)}</div>
   <details class="card"><summary>Acciones, plazos y responsables · ${tasks.length}</summary>
   ${tasks.map((t) => `<div class="item"><div class="grow"><b>${esc(t.title)}</b><div class="meta">${esc(t.owner || 'Sin responsable')} · ${t.due ? formatDate(t.due) : 'Sin plazo'} · ${!t.done && t.due && t.due < today() ? 'Vencida' : taskStatus(t)}</div></div>${btn('Editar', 'taskEdit:' + t.id)}</div>`).join('') || '<p>Sin tareas en la selección.</p>'}</details>
   ${reports.map(card).join('') || '<p>Sin materias para esta combinación de filtros.</p>'}`);
    appearance.write('manage', { id: i.id });
    $('#followFilters').onchange = (e) => {
      const name = e.target.name;
      if (name === 'id') return show(e.target.value);
      appearance.write('follow.' + i.id, {
        year: name === 'year' ? e.target.value : year,
        careerRef:
          all.find((s) => s.career === (name === 'career' ? e.target.value : career))?.id || '',
        active: name === 'active' ? e.target.checked : !!pref.active,
      });
      show(i.id);
      $('#followFilters [name="' + name + '"]').focus({ preventScroll: true });
    };
    $('[data-action=followDownload]').onclick = () => {
      if (
        !confirm(
          'El informe incluye responsables y tareas del filtro en Excel sin cifrado. ¿Descargar?',
        )
      )
        return;
      writeReport('Seguimiento-' + today(), {
        Resumen: [
          ['Institución', 'Ciclo', 'Carrera', 'Indicador', 'Cantidad'],
          ...metrics.map(([n, t]) => [i.name, year || 'Todos', career || 'Todas', t, n]),
        ],
        Materias: [
          [
            'Cursada',
            'Inscripciones',
            'Asistencia (%)',
            'Promedio',
            'Condiciones',
            'Bajas y abandono',
            'Riesgo',
            'Fechas por conciliar',
          ],
          ...reports.map((r) => [
            courseLabel(r.s),
            r.a.count,
            r.a.percent,
            r.a.score,
            r.a.conditions,
            r.a.left,
            r.a.risk,
            r.pending.length,
          ]),
        ],
        Documentos: [
          ['Cursada', 'Categoría', 'Estado', 'Responsable', 'Plazo', 'Referencias'],
          ...reports.flatMap((r) =>
            r.docs.map((v) => [
              courseLabel(r.s),
              v.kind,
              v.status,
              v.owner,
              formatDate(v.due),
              v.docs.length,
            ]),
          ),
        ],
        Acciones: [
          ['Tarea', 'Responsable', 'Vencimiento', 'Estado'],
          ...tasks.map((t) => [t.title, t.owner || '', formatDate(t.due), taskStatus(t)]),
        ],
      });
    };
  }
  function people(s) {
    const d = db();
    openSubjectById(s.id);
    const roster = subjectStudents(d);
    setView(`${btn('Volver al seguimiento', 'follow:' + s.institutionId)}<h1>Trayectorias</h1><p>${esc(courseLabel(s))}</p>
  <p>Se prioriza el DNI y, si falta, el legajo. Los conflictos de identidad impiden reunir inscripciones.</p>
  <label class="field">Filtrar por estudiante<input type="search" id="followQuery" autocomplete="off"></label><div id="followNames"></div>`);
    const render = () => {
      const q = studentNorm($('#followQuery').value);
      $('#followNames').innerHTML =
        roster
          .filter((x) => studentNorm(x.name).includes(q))
          .map(
            (st) =>
              `<div class="item card"><b class="grow">${esc(st.name)}</b>${btn('Ver trayectoria', 'followPerson:' + st.id)}</div>`,
          )
          .join('') || '<p>Sin resultados.</p>';
    };
    $('#followQuery').oninput = render;
    render();
  }
  function book(d, s) {
    openSubjectById(s.id);
    const i = d.institutions.find((x) => x.id === s.institutionId),
      units = new Map(d.units.filter((x) => x.subjectId === s.id).map((x) => [x.id, x.title]));
    const all = [...d.topics.filter((x) => x.subjectId === s.id), ...autoTopics(s, d)].sort(
      (x, y) => x.date.localeCompare(y.date),
    );
    setView(`<div class="actions no-print">${btn('Volver al libro', 'topicsHistory')}${btn('Imprimir o guardar en PDF', 'print', 'primary')}</div>
   <div class="setting-grid no-print">${inputGroup('fromDate', 'Desde', '', 'date')}${inputGroup('toDate', 'Hasta', '', 'date')}${selectGroup('layout', 'Presentación', ['Completa', 'Resumida'])}</div><section class="card book-report"></section>`);
    const field = (k) => $('[name="' + k + '"]').value;
    function render() {
      const from = field('fromDate'),
        to = field('toDate'),
        full = field('layout') === 'Completa';
      const rows = all.filter((x) => (!from || x.date >= from) && (!to || x.date <= to));
      $('.book-report').innerHTML =
        from && to && to < from
          ? '<p role="alert">Revisá el intervalo de fechas.</p>'
          : `<header><h2>${esc(i.name)}</h2><p>${esc(i.adFollow?.header || '')}</p><h1>Libro de temas</h1><p>${esc(courseLabel(s))}</p></header>
    <p>${rows.filter((x) => !x.automatic).length} clases · ${rows.filter((x) => x.automatic).length} suspensiones · ${rounded(rows.reduce((sum, x) => sum + (x.hours || 0), 0))} h registradas ${from ? ' · Desde ' + formatDate(from) : ''} ${to ? ' · Hasta ' + formatDate(to) : ''}</p>
    ${
      rows
        .map(
          (
            t,
          ) => `<article><h3>${formatDate(t.date)} · ${t.automatic ? 'Suspensión' : 'Clase ' + t.number} ${t.hours != null ? ' · ' + t.hours + ' h' : ''}</h3>
    <p>${esc([units.get(t.unitId), t.modality].filter(Boolean).join(' · '))}</p><p>${esc(t.content)}</p>${full ? `<p>${esc(t.activities || '')}</p><p>${esc(t.resources || '')}</p>` : ''}</article>`,
        )
        .join('') || '<p>Sin registros para estas fechas.</p>'
    }
    <footer><p>Firma y aclaración ___________________________________</p><p>${esc(i.adFollow?.footer || '')}</p></footer>`;
    }
    for (const f of $$('.setting-grid.no-print :is(input,select)'))
      f.addEventListener('change', render);
    render();
  }
  return { verify, show, book, config, people, review, pendingWork };
})();
