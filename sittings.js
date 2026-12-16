'use strict';
// Actuaciones en mesa cargadas por el docente. No se usan como calificaciones de cursada.
const sittingResults = ['Calificado', 'Aprobado', 'Desaprobado', 'Ausente', 'Pendiente'];
function validSitting(entry) {
  return (
    entry &&
    textValue(entry.title) &&
    validDate(entry.date) &&
    validDate(entry.recorded) &&
    typeof entry.reference === 'string' &&
    Number.isFinite(entry.maximum) &&
    entry.maximum > 0 &&
    entry.maximum <= 1000 &&
    sittingResults.includes(entry.outcome) &&
    (entry.outcome === 'Calificado'
      ? Number.isFinite(entry.score) && entry.score >= 0 && entry.score <= entry.maximum
      : entry.score === null)
  );
}
function validateSittings(st) {
  if (st.sittings == null) return;
  required(Array.isArray(st.sittings), 'Historial de mesas inválido.');
  const ids = new Set(),
    calls = new Set();
  for (const e of st.sittings) {
    required(
      validSitting(e) &&
        validId(e.id) &&
        !ids.has(e.id) &&
        Array.isArray(e.history) &&
        e.history.every((h) => validSitting(h) && validDate(h.changed) && textValue(h.reason)) &&
        (e.cancelled == null || (validDate(e.cancelled.date) && textValue(e.cancelled.reason))),
      'Revisá fecha, escala y resultado del examen.',
    );
    ids.add(e.id);
    if (e.cancelled) continue;
    const key = JSON.stringify([e.date, studentNorm(e.title)]);
    required(
      !calls.has(key),
      'Ya existe esa mesa para la misma fecha. Corregí el registro o distinguí el llamado.',
    );
    calls.add(key);
  }
}
function sittingText(e) {
  return (
    formatDate(e.date) +
    ' · ' +
    esc(e.title) +
    ' · ' +
    (e.outcome === 'Calificado'
      ? 'Nota ' + esc(e.score) + ' / ' + esc(e.maximum)
      : esc(e.outcome)) +
    (e.reference ? ' · Acta ' + esc(e.reference) : '')
  );
}
function sittingsView(st, s, compact = false) {
  const all = [...(st.sittings || [])].sort((a, b) => b.date.localeCompare(a.date));
  if (compact) {
    if (!all.length) return '';
    return (
      '<details><summary>Mesas de examen · ' +
      all.length +
      '</summary><ul>' +
      all
        .map((e) => '<li>' + sittingText(e) + (e.cancelled ? ' · Anulada' : '') + '</li>')
        .join('') +
      '</ul></details>'
    );
  }
  return (
    '<section class="card private" id="sittings"><h3>Mesas de examen</h3>' +
    '<p class="meta">Registro docente separado del promedio de cursada. Las fechas corresponden a cada llamado.</p>' +
    (s.archived
      ? '<p>Para modificar este historial, reabrí la materia.</p>'
      : btn('Registrar examen', 'sittingAdd:' + st.id)) +
    (all
      .map(
        (e) =>
          '<div class="item"><div class="grow"><b>' +
          sittingText(e) +
          '</b>' +
          '<p class="meta">Carga original · ' +
          formatDate(e.recorded) +
          '</p>' +
          (e.cancelled
            ? '<p>Anulada el ' +
              formatDate(e.cancelled.date) +
              ' · ' +
              esc(e.cancelled.reason) +
              '</p>'
            : '') +
          (e.history.length
            ? '<details><summary>Correcciones · ' +
              e.history.length +
              '</summary><ul>' +
              e.history
                .map(
                  (h) =>
                    '<li>' +
                    sittingText(h) +
                    '<br>Cambio del ' +
                    formatDate(h.changed) +
                    ' · ' +
                    esc(h.reason) +
                    '</li>',
                )
                .join('') +
              '</ul></details>'
            : '') +
          '</div>' +
          (!s.archived && !e.cancelled
            ? '<div class="actions">' +
              btn('Corregir', 'sittingEdit:' + st.id + ':' + e.id) +
              btn('Anular', 'sittingCancel:' + st.id + ':' + e.id, 'danger') +
              '</div>'
            : '') +
          '</div>',
      )
      .join('') || '<p>Sin mesas registradas en esta cursada.</p>') +
    '</section>'
  );
}
function sittingForm(studentId, entryId, cancel = false) {
  const s = subject(),
    d = db(),
    st = d.students.find((x) => x.id === studentId && x.subjectId === s.id);
  const old = st?.sittings?.find((x) => x.id === entryId);
  required(
    st && !s.archived && (!entryId || (old && !old.cancelled)),
    'Revisá la cursada y el examen seleccionado.',
  );
  const max = old?.maximum ?? scaleMax(s);
  const reason = inputGroup(
    'sittingReason',
    'Motivo de la modificación',
    '',
    'text',
    'required maxlength="240"',
  );
  const content = cancel
    ? '<p>' +
      sittingText(old) +
      '</p><p>La actuación quedará en la ficha como anulada.</p>' +
      reason
    : '<div class="grid">' +
      inputGroup('examDate', 'Fecha del examen', old?.date, 'date', 'required') +
      inputGroup('sittingTitle', 'Mesa o llamado', old?.title, 'text', 'required maxlength="150"') +
      selectGroup('outcome', 'Resultado', sittingResults, old?.outcome) +
      '<div id="numericExam">' +
      inputGroup(
        'examScore',
        'Nota de 0 a ' + max,
        old?.score ?? '',
        'text',
        'inputmode="decimal" maxlength="12"',
      ) +
      '</div>' +
      inputGroup(
        'reference',
        'Acta o folio (opcional)',
        old?.reference,
        'text',
        'maxlength="120"',
      ) +
      '</div>' +
      (old ? reason : '') +
      '<p class="notice">Se guarda solo en el historial docente. El promedio de la materia queda igual.</p>';
  modal(
    cancel ? 'Anular actuación' : old ? 'Corregir examen' : 'Registrar examen',
    '<p><b>' + esc(st.name) + '</b> · ' + esc(s.name) + '</p>' + content,
    async (f) => {
      const why = String(f.get('sittingReason') || '').trim();
      if (old) required(why, 'Indicá el motivo para conservar la trazabilidad.');
      await mutate(
        (next) => {
          const student = next.students.find((x) => x.id === studentId && x.subjectId === s.id);
          required(
            student && JSON.stringify(student.sittings) === JSON.stringify(st.sittings),
            'El historial cambió. Volvé a abrir la ficha.',
          );
          const rows = (student.sittings ??= []);
          if (cancel) {
            rows.find((r) => r.id === entryId).cancelled = { date: today(), reason: why };
            return;
          }
          const date = f.get('examDate'),
            outcome = f.get('outcome'),
            title = f.get('sittingTitle').trim();
          required(
            validDate(date) && date <= today(),
            'Indicá la fecha real del examen. Las fechas futuras se agendan en Calendario.',
          );
          required(title, 'Escribí la mesa o el llamado.');
          let score = null;
          if (outcome === 'Calificado') {
            const raw = String(f.get('examScore') ?? '')
              .trim()
              .replace(',', '.');
            required(
              /^\d+(?:\.\d+)?$/.test(raw) && Number(raw) <= max,
              'Escribí una nota entre 0 y ' + max + '.',
            );
            score = Number(raw);
          }
          const fields = {
            date,
            title,
            outcome,
            score,
            maximum: max,
            reference: f.get('reference').trim(),
            recorded: old?.recorded || today(),
          };
          if (!old) rows.push({ ...fields, id: uid('exam'), history: [] });
          else {
            const { id, history, ...previous } = old;
            required(
              Object.entries(fields).some(([k, v]) => v !== previous[k]),
              'No hubo cambios en el examen.',
            );
            Object.assign(
              rows.find((r) => r.id === id),
              fields,
              { history: [...history, { ...previous, reason: why, changed: today() }] },
            );
          }
        },
        cancel ? 'Anular examen' : old ? 'Corregir examen' : 'Registrar examen',
      );
      closeDialog();
      studentCard(studentId);
      $('#sittings').scrollIntoView({ block: 'center' });
      toast(cancel ? 'Actuación anulada' : 'Examen guardado');
    },
  );
  if (cancel) {
    $('#modalForm .primary').textContent = 'Anular actuación';
    return;
  }
  const form = $('#modalForm');
  const update = () => {
    const numeric = form.elements.outcome.value === 'Calificado';
    $('#numericExam').hidden = !numeric;
    form.elements.examScore.disabled = !numeric;
    form.elements.examScore.required = numeric;
  };
  form.elements.outcome.addEventListener('change', update);
  update();
}
