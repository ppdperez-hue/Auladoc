'use strict';
// Un borrador por espacio, separado de los registros, los cálculos y los archivos exportados.
const rollDraft = (() => {
  const current = () => localStore.draft?.();
  const match = (b, s, date) => b?.subjectId === s && b.date === date;
  const existing = (d, s, date) => d.attendance.find((r) => r.subjectId === s && r.date === date);
  const signature = (record) =>
    record
      ? JSON.stringify([
          record.id,
          Object.entries(record.attendance).sort(([a], [b]) => a.localeCompare(b)),
        ])
      : null;
  const legal = (marks) =>
    marks &&
    !Array.isArray(marks) &&
    typeof marks === 'object' &&
    Object.entries(marks).every(([id, x]) => validId(id) && ['P', 'A', 'J', 'T'].includes(x));
  const lookup = (d, b) => b && d.subjects.find((s) => s.id === b.subjectId);
  function usable(d, b) {
    const s = lookup(d, b);
    return (
      s &&
      !s.archived &&
      validDate(b.date) &&
      legal(b.marks) &&
      signature(existing(d, b.subjectId, b.date)) === b.base &&
      !excludedDates(s, d).includes(b.date)
    );
  }
  function carry(b, d, clear) {
    if (clear || !lookup(d, b) || !legal(b.marks)) return;
    const names = new Set(d.students.filter((x) => x.subjectId === b.subjectId).map((x) => x.id));
    const marks = Object.fromEntries(Object.entries(b.marks).filter(([id]) => names.has(id)));
    if (Object.keys(marks).length) return { ...b, marks };
  }
  function card(d) {
    const b = current(),
      s = lookup(d, b);
    if (!s || !validDate(b.date) || !legal(b.marks)) return '';
    return `<section class="card roll-shortcut"><b>Borrador de asistencia · sin confirmar</b><p>${esc(rollLocation(d, s))} · ${formatDate(b.date)}</p>
   ${usable(d, b) ? btn('Continuar la lista', 'draftResume', 'primary') : `<p>La cursada, la fecha o la lista guardada cambiaron. Revisá las marcas por separado.</p>`}
   ${btn('Consultar borrador', 'draftView')}${btn('Descartar', 'draftDelete')}</section>`;
  }
  function preview(d) {
    const b = current(),
      s = lookup(d, b);
    required(s && validDate(b.date) && legal(b.marks), 'No hay un borrador disponible.');
    const saved = existing(d, s.id, b.date);
    const lines = d.students
      .filter(
        (x) =>
          x.subjectId === s.id && (activeOn(x, b.date) || b.marks[x.id] || saved?.attendance[x.id]),
      )
      .sort((a, b) => rosterOrder.compare(a.name, b.name));
    resetContext();
    setView(`${btn('Inicio', 'home')}<h1>Borrador de asistencia</h1><h2>${esc(rollLocation(d, s))} · ${formatDate(b.date)}</h2>
  <p>El borrador solo queda en este navegador. No se incluye en informes, promedios ni copias académicas.</p>
  ${card(d)}${lines.map((x) => `<div class="card"><b>${esc(x.name)}</b><p>Borrador · ${rollLabels[b.marks[x.id] || 'X']}</p><p>Confirmado · ${rollLabels[saved?.attendance[x.id] || 'X']}</p></div>`).join('')}`);
  }
  async function save(d) {
    const s = subject(d),
      date = ctx.attendanceDate;
    required(
      s && !s.archived && validDate(date) && date <= today() && !excludedDates(s, d).includes(date),
      'No se puede preparar una lista en esa fecha.',
    );
    const row = existing(d, s.id, date);
    required((row?.id || null) === ctx.editingAttendanceId, 'La lista cambió. Reabrí la fecha.');
    const b = { subjectId: s.id, date, marks: { ...ctx.attendanceDraft }, base: signature(row) };
    const next = carry(b, d, false);
    required(next, 'No hay marcas para conservar.');
    const last = current();
    if (
      last &&
      (!match(last, s.id, date) || last.base !== b.base) &&
      !confirm('Ya existe un borrador de otra lista o revisión. ¿Reemplazarlo en este dispositivo?')
    )
      return;
    await localStore.keepDraft(next);
    home();
    toast('Borrador guardado. Falta confirmar la asistencia.');
  }
  function resume(d) {
    const b = current(),
      s = lookup(d, b);
    required(usable(d, b), 'La lista cambió. Consultá el borrador antes de continuar.');
    openSubjectById(s.id);
    ctx.attendanceDate = b.date;
    ctx.editingAttendanceId = existing(d, s.id, b.date)?.id || null;
    ctx.draftFor = s.id + '@' + b.date;
    ctx.attendanceDraft = { ...b.marks };
    attendanceView('take');
  }
  async function discard() {
    if (
      !current() ||
      !confirm('¿Descartar el borrador de este equipo? La asistencia confirmada se conserva.')
    )
      return;
    await localStore.keepDraft(null);
    home();
  }
  return {
    card,
    save,
    preview,
    resume,
    discard,
    carry,
    finishing: (s, date) => match(current(), s, date),
  };
})();
