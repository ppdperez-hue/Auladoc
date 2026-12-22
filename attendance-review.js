'use strict';
function rollLocation(d, s) {
  const school = d.institutions.find((i) => i.id === s.institutionId);
  return [school?.name, s.name, s.course, s.division, s.commission, s.archived && 'Archivada']
    .filter(Boolean)
    .join(' · ');
}
function rollShortcut(d, subjectId) {
  const rows = subjectId ? d.attendance.filter((r) => r.subjectId === subjectId) : d.attendance;
  const saved = rows.find((r) => r.id === localStore.lastRollId?.());
  const r = saved || latestRoll(rows);
  if (!r) return '';
  const subjectMap = new Map(d.subjects.map((s) => [s.id, s]));
  const s = subjectMap.get(r.subjectId);
  if (!s) return '';
  let resume = '';
  if (!subjectId) {
    try {
      const last = JSON.parse(preferences.get('auladoc_roll_view'));
      const prev =
        last?.revision === localStore.info().revision &&
        rows.find((x) => x.id === last.id && x.subjectId === last.subject);
      if (prev && prev.id !== r.id && subjectMap.has(prev.subjectId)) {
        const label =
          'Retomar consulta del ' +
          formatDate(prev.date) +
          ' · ' +
          rollLocation(d, subjectMap.get(prev.subjectId));
        resume = btn(esc(label), 'rollView:' + prev.id, 'ghost roll-resume');
      }
    } catch {
      /* Una preferencia dañada no impide abrir la aplicación. */
    }
  }
  return `<section class="card roll-shortcut" aria-label="Acceso a la asistencia">
    <div><b>${saved ? 'Última asistencia guardada' : 'Asistencia más reciente por fecha'}</b>
    <div class="roll-date">${formatDate(r.date)}</div>
    <div>${esc(rollLocation(d, s))}</div></div>
    <div class="roll-links">${btn('Ver última lista', 'rollView:' + r.id, 'primary')}
    ${btn('Historial de asistencia', 'rollHistory:' + s.id)}</div>${resume}</section>`;
}
const rollLabels = {
  P: 'Presente',
  A: 'Ausente',
  J: 'Justificada',
  T: 'Tardanza',
  X: 'Sin registro',
};
function reviewRoll(id, d = db()) {
  const r = d.attendance.find((x) => x.id === id);
  const s = r && d.subjects.find((x) => x.id === r.subjectId);
  if (!s || localStore.info().stale) return toast('La lista cambió. Volvé a abrir AulaDoc.');
  if (ctx.subjectId !== s.id) openSubjectById(s.id);
  const students = subjectStudents(d).filter(
    (x) => Object.hasOwn(r.attendance, x.id) || activeOn(x, r.date),
  );
  const counts = { P: 0, A: 0, J: 0, T: 0, X: 0 };
  const names = new Map();
  for (const x of students) names.set(x.name, (names.get(x.name) || 0) + 1);
  const saved=d.attendance.filter(x=>x.subjectId===s.id).sort((a,b)=>a.date.localeCompare(b.date));
  const i=saved.findIndex(x=>x.id===r.id);
  const previous=saved[i-1],next=saved[i+1];
  const entries = students.map((x) => {
    const mark = r.attendance[x.id] || 'X';
    counts[mark]++;
    const extra = names.get(x.name) > 1 && x.legajo ? ' · Legajo ' + x.legajo : '';
    return `<li data-mark="${mark}"><span>${esc(x.name + extra)}</span>
      <strong class="roll-mark">${rollLabels[mark]}</strong></li>`;
  });
  const options = Object.keys(counts)
    .filter((k) => counts[k])
    .map((k) => `<option value="${k}">${rollLabels[k]} (${counts[k]})</option>`)
    .join('');
  const summary = Object.keys(counts)
    .filter((k) => counts[k])
    .map((k) => `<span>${rollLabels[k]} · <b>${counts[k]}</b></span>`)
    .join('');
  setView(
    `<section id="rollReview" aria-labelledby="rollTitle">
    <div class="roll-links">${btn('Inicio', 'home')}${btn('Historial de asistencia', 'attendanceHistory')}</div>
    <h2 id="rollTitle" tabindex="-1">Asistencia del ${formatDate(r.date)}</h2>
    <p>${esc(rollLocation(d, s))}</p>
    <div class="roll-links">
     ${previous?btn('← '+formatDate(previous.date),'rollView:'+previous.id):''}
     ${btn('Todas las listas','quickList')}
     ${next?btn(formatDate(next.date)+' →','rollView:'+next.id):''}
    </div>
    <div class="card"><div class="roll-summary">${summary}</div>
    ${
      entries.length
        ? `<div class="roll-filters"><label>Buscar alumno<input type="search" id="rollName" placeholder="Nombre o apellido" autocomplete="off"></label>
    <label>Estado<select id="rollMark"><option value="">Todos (${entries.length})</option>${options}</select></label></div>
    <p id="rollCount" role="status"></p><ul id="rollStudents">${entries.join('')}</ul>`
        : '<p>Esta lista no tiene alumnos registrados.</p>'
    }</div>
    <div class="roll-links">${s.archived ? '<p>Cursada cerrada. Solo consulta.</p>' : btn('Editar esta lista', 'editAttendance:' + r.id)}
    ${btn('Resumen por alumno','attendanceSummary')}${btn('Ir a la materia', 'backSubject')}</div></section>`,
    d,
  );
  if (entries.length) {
    const normalize = (t) =>
      t
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
    const rows = $$('#rollStudents li'),
      search = $('#rollName'),
      mark = $('#rollMark');
    const keys = students.map((x) => normalize(x.name));
    const filter = () => {
      const word = normalize(search.value);
      let shown = 0;
      rows.forEach((row, i) => {
        row.hidden =
          !keys[i].includes(word) || (mark.value !== '' && mark.value !== row.dataset.mark);
        if (!row.hidden) shown++;
      });
      $('#rollCount').textContent = shown
        ? 'Mostrando ' + shown + ' de ' + rows.length
        : 'Sin coincidencias. Revisá los filtros.';
    };
    search.oninput = mark.onchange = filter;
    filter();
  }
  // Solo identificadores locales de navegación. El registro y sus marcas no se copian.
  try {
    localStorage.setItem(
      profiles.scope('auladoc_roll_view'),
      JSON.stringify({
        revision: localStore.info().revision,
        subject: s.id,
        id: r.id,
      }),
    );
  } catch {
    /* Con almacenamiento restringido la consulta sigue disponible. */
  }
  $('#rollTitle').focus({ preventScroll: true });
}
