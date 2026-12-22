'use strict';
// Un respaldo heredado con advertencias sigue siendo consultable. Nunca se borran datos para conciliarlo.
const quality = (() => {
  function review(d) {
    const out = [],
      schools = new Map(d.institutions.map((x) => [x.id, x])),
      courses = new Map(d.subjects.map((x) => [x.id, x]));
    const units = new Map(d.units.map((x) => [x.id, x.subjectId]));
    const exceptions = new Map();
    function blocked(s, day) {
      if (!exceptions.has(s.id)) exceptions.set(s.id, new Set(excludedDates(s, d)));
      return exceptions.get(s.id).has(day);
    }
    function mark(k, row, label, code, hard = false, link = '') {
      const s = courses.get(row.subjectId);
      out.push({
        key: JSON.stringify([k, row.id, row.subjectId, row.date, code, link]),
        sid: s?.id,
        iid: s?.institutionId || row.institutionId,
        hard,
        kind: COLLECTIONS[k],
        label,
        where: s ? courseLabel(s) : schools.get(row.institutionId)?.name || 'General',
        date: row.date || '',
      });
    }
    for (const k of ['attendance', 'topics'])
      for (const r of d[k]) {
        const s = courses.get(r.subjectId);
        if (!s) continue;
        if (blocked(s, r.date))
          mark(
            k,
            r,
            'Hay registros en una fecha suspendida. Revisá el calendario antes de editar.',
            'cancel',
            true,
          );
        if (r.date < s.start || r.date > s.end)
          mark(k, r, 'La fecha queda fuera de la cursada.', 'term');
        if (k === 'topics' && r.unitId && units.get(r.unitId) !== s.id)
          mark(k, r, 'La clase refiere a una unidad que no está en la materia.', 'unit');
      }
    for (const s of d.subjects) {
      for (const doc of s.documents || [])
        if (doc.unitId && units.get(doc.unitId) !== s.id)
          mark(
            'subjects',
            { ...doc, subjectId: s.id },
            'Revisá la unidad del documento ' + doc.title + '.',
            'document',
          );
      for (const t of s.evaluations || [])
        if (t.planned && blocked(s, t.planned))
          mark(
            'subjects',
            { id: s.id, subjectId: s.id, date: t.planned },
            'Evaluación prevista en fecha suspendida.',
            'exam',
            false,
            t.name,
          );
    }
    for (const k of ['tasks', 'workSlots'])
      for (const x of d[k]) {
        const s = courses.get(x.subjectId);
        if (
          (x.subjectId && !s) ||
          (x.institutionId && !schools.has(x.institutionId)) ||
          (s && x.institutionId && s.institutionId !== x.institutionId)
        )
          mark(
            k,
            x,
            'Revisá la institución y la materia vinculadas.',
            'scope',
            false,
            x.institutionId,
          );
      }
    for (const e of d.events) {
      const index = e.scope === 'institutions' ? schools : e.scope === 'subjects' ? courses : null;
      if (index && (!e.targets.length || e.targets.some((id) => !index.has(id))))
        mark('events', e, 'El evento tiene destinos que ya no existen.', 'targets');
    }
    return out;
  }
  function protect(before, after, edits) {
    if (!edits.some((e) => ['attendance', 'topics', 'holidays', 'events'].includes(e.k))) return;
    const now = review(after).filter((r) => r.hard);
    if (!now.length) return;
    const previous = new Set(
      review(before)
        .filter((r) => r.hard)
        .map((r) => r.key),
    );
    const problem = now.find((r) => !previous.has(r.key));
    required(
      !problem,
      problem && problem.where + ' · ' + formatDate(problem.date) + ' · ' + problem.label,
    );
  }
  function preview(d) {
    const items = review(d);
    if (!items.length) return '';
    return `<details class="warning"><summary>${items.length} advertencias de consistencia</summary><p>No se corrigen ni borran registros automáticamente. Al recuperar se conservan los antecedentes. Revisalos en Control de datos.</p>${items
      .slice(0, 15)
      .map((x) => `<p>${esc(x.where)} · ${formatDate(x.date)} ${esc(x.label)}</p>`)
      .join('')}</details>`;
  }
  function show(id) {
    const d = db(),
      i = d.institutions.find((x) => x.id === id);
    let list = review(d).filter((x) => !i || x.iid === id);
    for (const s of d.subjects.filter((s) => !i || s.institutionId === id)) {
      for (const issue of classCheck(d, s).pending.filter((x) => x.add))
        list.push({
          where: courseLabel(s),
          label: issue.reason,
          kind: 'Libro y asistencia',
          date: issue.date,
          sid: s.id,
          concile: true,
        });
    }
    resetContext();
    setView(`<div class="actions">${btn('Inicio', 'home')}${btn('Respaldos', 'archive')}${i ? btn('Seguimiento', 'follow:' + i.id) : ''}</div>
    <h1>Control de datos</h1><p>${esc(i?.name || 'Todas las instituciones')} · ${list.length} observaciones sobre vínculos, calendarios, clases y listas. El control no modifica información.</p>
    ${i ? btn('Incluir todos los vínculos', 'quality') : ''}<div id="issueRows"></div><button type="button" class="btn ghost" id="showIssues">Ver más</button>`);
    let end = 0;
    function more() {
      const slice = list.slice(end, end + 40);
      end += slice.length;
      $('#issueRows').insertAdjacentHTML(
        'beforeend',
        slice
          .map(
            (
              x,
            ) => `<article class="card"><h3>${esc(x.kind)} · ${esc(x.where)}</h3><p>${formatDate(x.date)} ${esc(x.label)}</p>
      ${x.sid ? btn('Abrir materia', 'launch:subject:' + x.sid) : ''}${x.concile || x.hard ? btn('Comparar registros', 'launch:reconcile:' + x.sid) : ''}${x.kind === COLLECTIONS.tasks ? btn('Tareas', 'tasks') : x.kind === COLLECTIONS.workSlots ? btn('Horarios', 'weekly') : btn('Calendario', 'calendar')}</article>`,
          )
          .join(''),
      );
      $('#showIssues').hidden = end >= list.length;
    }
    $('#showIssues').onclick = more;
    more();
  }
  return { preview, protect, show };
})();
