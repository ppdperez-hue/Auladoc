'use strict';
// El año se toma del inicio. El cierre cambia el estado de las materias incluidas.
function cycleDialog() {
  const d = db(),
    inst = institution(),
    subjects = d.subjects.filter((s) => s.institutionId === inst.id);
  const years = [...new Set(subjects.map((s) => s.start.slice(0, 4)))].sort().reverse();
  if (!years.length) return toast('Primero creá una materia con fechas de cursada.');
  modal(
    'Administrar ciclos',
    selectGroup('year', 'Ciclo de inicio', years) +
      selectGroup('method', 'Operación', [
        ['close', 'Cerrar cursadas abiertas'],
        ['open', 'Reabrir cursadas cerradas'],
      ]) +
      '<div id="cycleTargets"></div>' +
      inputGroup('reason', 'Motivo del cambio', '', 'text', 'required maxlength="180"'),
    async (f) => {
      const close = f.get('method') === 'close',
        selected = new Set(f.getAll('course'));
      const targets = subjects.filter(
        (x) => selected.has(x.id) && !!x.archived !== close && x.start.startsWith(f.get('year')),
      );
      const reason = f.get('reason').trim();
      required(targets.length && reason, 'Seleccioná materias y explicá el motivo.');
      if (
        !confirm(
          `¿${close ? 'Cerrar' : 'Reabrir'} ${targets.length} cursada(s) del ciclo ${f.get('year')}? Se creará un respaldo antes del cambio.`,
        )
      )
        return;
      for (const x of targets) {
        x.archived = close;
        x.archiveLog = [...(x.archiveLog || []), { date: today(), closed: close, reason }];
      }
      await localStore.snapshot('Antes del cambio de ciclo');
      await commit(d, close ? 'Cerrar ciclo' : 'Reabrir ciclo', { reopen: true });
      closeDialog();
      institutionView();
    },
  );
  const form = $('#modalForm');
  function list() {
    const close = form.elements.method.value === 'close',
      year = form.elements.year.value;
    $('#cycleTargets').innerHTML =
      subjects
        .filter((s) => s.start.startsWith(year) && !!s.archived !== close)
        .map(
          (s) =>
            `<label class="check"><input name="course" type="checkbox" value="${s.id}" checked> ${esc([s.name, s.course, s.division, s.commission, s.semester].filter(Boolean).join(' · '))}</label>`,
        )
        .join('') || '<p>No hay cursadas para esta operación.</p>';
  }
  form.elements.year.onchange = form.elements.method.onchange = list;
  list();
}
function replan() {
  const d = db(),
    s = subject(),
    blocked = new Set(excludedDates(s, d));
  const choices = [];
  for (const u of d.units.filter(
    (x) => x.subjectId === s.id && x.status !== 'Completada' && blocked.has(x.due),
  )) {
    let date = u.due;
    do {
      date = shiftDay(date, 1);
    } while (date <= s.end && (!scheduled(s, date) || blocked.has(date)));
    choices.push({ u, date: date <= s.end ? date : null });
  }
  if (!choices.length) return toast('No hay fechas objetivo afectadas por suspensiones.');
  modal(
    'Reprogramar unidades',
    '<p>Elegí qué unidades mover al siguiente día de cursada disponible. Si dos unidades coinciden, revisá después su distribución horaria.</p>' +
      choices
        .map(
          ({ u, date }) =>
            `<label class="check"><input name="unit" type="checkbox" value="${u.id}" ${date ? 'checked' : 'disabled'}> ${esc(u.title)} · ${formatDate(u.due)} → ${date ? formatDate(date) : 'Sin fecha disponible'}</label>`,
        )
        .join(''),
    async (f) => {
      const selected = new Set(f.getAll('unit'));
      required(selected.size, 'Elegí una unidad con fecha disponible.');
      for (const { u, date } of choices)
        if (date && selected.has(u.id)) {
          u.reprogrammed = [...(u.reprogrammed || []), { date: today(), from: u.due, to: date }];
          u.due = date;
        }
      await commit(d, 'Reprogramación por suspensión');
      closeDialog();
      planView();
    },
  );
}
