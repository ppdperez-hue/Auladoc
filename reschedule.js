'use strict';
function slotYears(block, d) {
  const period = slotPeriod(block, d);
  const first = period.year;
  if (!first) return [];
  const last = Number(period.end.slice(0, 4)) || first;
  if (!period.start || !period.end || last <= first || last > 2200 || first < 1900) return [first];
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}
function dayIndex(date) {
  return new Date(date + 'T12:00:00Z').getUTCDay() || 7;
}
function withinSlot(block, d, date) {
  const period = slotPeriod(block, d);
  const term = block.subjectId ? period.term : Number(date.slice(5, 7)) < 7 ? 1 : 2;
  return (
    (!period.start || period.start <= date) &&
    (!period.end || period.end >= date) &&
    periodVisible(period, Number(date.slice(0, 4)), term)
  );
}
function validateMoves(x, d) {
  if (x.moves == null) return;
  required(Array.isArray(x.moves), 'Historial de reprogramaciones inválido.');
  const dates = new Set(),
    ids = new Set();
  for (const m of x.moves) {
    required(
      m &&
        validId(m.id) &&
        !ids.has(m.id) &&
        validDate(m.from) &&
        validDate(m.to) &&
        validDate(m.recorded) &&
        (!m.cancelled || validDate(m.cancelled)) &&
        textValue(m.reason) &&
        [m.start, m.end].every((v) => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v)) &&
        m.start < m.end,
      'Reprogramación inválida',
    );
    ids.add(m.id);
    if (m.cancelled) continue;
    required(
      !dates.has(m.from) &&
        dayIndex(m.from) === x.day &&
        withinSlot(x, d, m.from) &&
        withinSlot(x, d, m.to),
      'Revisá las fechas y los traslados activos antes de cambiar el horario.',
    );
    dates.add(m.from);
  }
}
function slotsOn(d, date) {
  const result = [];
  for (const x of d.workSlots) {
    if (slotApplies(x, d, date)) result.push(x);
    for (const m of x.moves || []) {
      if (m.cancelled || m.to !== date) continue;
      const s = d.subjects.find((s) => s.id === x.subjectId);
      if (s && (s.archived || excludedDates(s, d).includes(date))) continue;
      result.push({ ...x, day: dayIndex(date), start: m.start, end: m.end, move: m });
    }
  }
  return result;
}
function hasSession(d, slot, date) {
  return (
    !!slot.subjectId &&
    [d.topics, d.attendance].some((rows) =>
      rows.some((r) => r.subjectId === slot.subjectId && r.date === date),
    )
  );
}
function moveSlotForm(id) {
  const d = db(),
    x = d.workSlots.find((x) => x.id === id);
  required(x, 'No se encontró el horario.');
  const s = d.subjects.find((s) => s.id === x.subjectId);
  required(!s?.archived, 'Reabrí la cursada para modificar el horario.');
  const history = x.moves || [];
  const initial = effectiveWeek ? shiftDay(mondayOf(effectiveWeek), x.day - 1) : '';
  modal(
    'Reprogramar un bloque',
    '<p>' +
      esc(s?.name || x.label) +
      ' · ' +
      weekNames[x.day] +
      ' ' +
      x.start +
      '–' +
      x.end +
      '</p>' +
      '<p class="notice">Se cambia un solo encuentro en el horario efectivo y la agenda. Se admite un origen suspendido. Las listas, el libro y los días habituales se mantienen.</p>' +
      inputGroup('moveFrom', 'Día original', initial, 'date', 'required') +
      inputGroup('moveTo', 'Nueva fecha', '', 'date', 'required') +
      '<div class="grid">' +
      inputGroup('moveStart', 'Inicio', x.start, 'time', 'required') +
      inputGroup('moveEnd', 'Fin', x.end, 'time', 'required') +
      '</div>' +
      inputGroup('moveReason', 'Motivo', '', 'text', 'required') +
      (history.length
        ? '<h3>Historial de este bloque</h3>' +
          history
            .map(
              (m) =>
                '<div class="item"><div class="grow">' +
                formatDate(m.from) +
                ' → ' +
                formatDate(m.to) +
                ' · ' +
                m.start +
                '–' +
                m.end +
                '<p class="meta">' +
                esc(m.reason) +
                ' · Carga ' +
                formatDate(m.recorded) +
                '</p></div>' +
                (m.cancelled
                  ? 'Anulada el ' + formatDate(m.cancelled)
                  : '<button type="button" class="btn ghost" data-revert-move="' +
                    m.id +
                    '">Anular cambio</button>') +
                '</div>',
            )
            .join('')
        : ''),
    async (f) => {
      const from = f.get('moveFrom'),
        to = f.get('moveTo'),
        start = f.get('moveStart'),
        end = f.get('moveEnd'),
        reason = f.get('moveReason').trim();
      required(
        validDate(from) &&
          validDate(to) &&
          withinSlot(x, d, from) &&
          withinSlot(x, d, to) &&
          dayIndex(from) === x.day,
        'Revisá día de la semana, ciclo y vigencia del bloque.',
      );
      required(
        reason && start < end && (from !== to || start !== x.start || end !== x.end),
        'Indicá el motivo y un cambio de fecha u horario válido.',
      );
      required(
        !history.some((m) => !m.cancelled && m.from === from),
        'Ese día ya fue reprogramado. Anulá primero el cambio anterior.',
      );
      required(!s || !excludedDates(s, d).includes(to), 'El destino está suspendido.');
      required(
        !hasSession(d, x, from) && !hasSession(d, x, to),
        'Ya hay una lista o clase en una de esas fechas.',
      );
      required(
        !slotsOn(d, to).some(
          (y) => !(to === from && x.id === y.id && !y.move) && y.start < end && start < y.end,
        ),
        'Hay otra actividad en ese horario. Elegí otro bloque.',
      );
      await update(
        [...history, { id: uid('move'), from, to, start, end, reason, recorded: today() }],
        to,
        'Reprogramar bloque',
      );
    },
  );
  $('#modalForm .primary').textContent = 'Guardar cambio';
  async function update(moves, date, reason) {
    await mutate((next) => {
      const current = next.workSlots.find((row) => row.id === id);
      required(
        current && JSON.stringify(d) === JSON.stringify(next),
        'Los datos cambiaron. Volvé a abrir el horario.',
      );
      current.moves = moves;
    }, reason);
    closeDialog();
    effectiveWeek = date;
    weeklyView();
    toast('Horario efectivo actualizado.');
  }
  for (const button of $$('#modalForm [data-revert-move]'))
    button.onclick = async () => {
      const m = history.find((m) => m.id === button.dataset.revertMove);
      if (hasSession(d, x, m.to) || hasSession(d, x, m.from))
        return toast('Hay registros académicos asociados a estas fechas.');
      if (
        !confirm('¿Anular el cambio y volver al horario habitual? Las suspensiones siguen vigentes.')
      )
        return;
      try {
        await update(
          history.map((y) => (y.id === m.id ? { ...y, cancelled: today() } : y)),
          m.from,
          'Anular reprogramación',
        );
      } catch (e) {
        toast(e.message);
      }
    };
}
