'use strict';

// Cada umbral se activa solo al completar sus dos límites.
// Los porcentajes de nota se refieren a la escala de esa materia.
const panelMeasures = [
  ['students', 'Inscripciones', false, false],
  ['attendance', 'Asistencia media (%)', false, true],
  ['score', 'Promedio sobre la escala (%)', false, true],
  ['conditions', 'Condiciones sin confirmar (%)', true, true],
  ['progress', 'Unidades completas (%)', false, true],
  ['drop', 'Bajas y abandonos (%)', true, true],
  ['alerts', 'Cantidad de alertas', true, false],
];
function panelFields(limits = {}) {
  return (
    '<details id="signalRules"><summary>Semáforos del tablero</summary>' +
    '<p>Dejá ambos campos vacíos para desactivar un indicador. En los mínimos se marca al quedar por debajo y en los máximos, al superar el límite. La igualdad se admite. Se comparan valores sin redondear.</p>' +
    panelMeasures
      .map(([key, title, high, percent]) => {
        const attr = percent ? 'min="0" max="100" step="any"' : 'min="0" step="1"';
        const pair = limits[key] || [];
        return (
          '<fieldset><legend>' +
          title +
          ' · ' +
          (high ? 'máximos' : 'mínimos') +
          '</legend><div class="grid">' +
          inputGroup('warn_' + key, 'Atención', pair[0], 'number', attr) +
          inputGroup('risk_' + key, 'Crítico', pair[1], 'number', attr) +
          '</div></fieldset>'
        );
      })
      .join('') +
    '</details>'
  );
}
function validatePanel(limits) {
  required(
    limits && typeof limits === 'object' && !Array.isArray(limits),
    'Configuración del tablero inválida.',
  );
  for (const [key, pair] of Object.entries(limits)) {
    const measure = panelMeasures.find((m) => m[0] === key);
    required(
      measure &&
        Array.isArray(pair) &&
        pair.length === 2 &&
        pair.every(
          (v) => Number.isFinite(v) && v >= 0 && (measure[3] ? v <= 100 : Number.isSafeInteger(v)),
        ) &&
        (measure[2] ? pair[1] > pair[0] : pair[1] < pair[0]),
      'Revisá los dos límites de ' +
        (measure?.[1] || 'los semáforos') +
        '. El crítico debe ser más restrictivo.',
    );
  }
}
function readPanel(f) {
  const limits = {};
  for (const [key] of panelMeasures) {
    const values = [f.get('warn_' + key), f.get('risk_' + key)];
    if (values.some((v) => v !== '')) limits[key] = values.map((v) => (v === '' ? null : Number(v)));
  }
  try {
    validatePanel(limits);
  } catch (e) {
    const section = $('#signalRules');
    section.open = true;
    section.querySelector('summary').focus();
    throw e;
  }
  return limits;
}
function panelSignals(stat) {
  const { s, count, percent, score, m, p, left } = stat;
  const limits = s.alertRules?.panelLimits || {};
  const share = (n) => (count ? (100 * n) / count : null);
  const values = [
    count,
    percent,
    score === null ? null : (100 * score) / scaleMax(s),
    share(m.students.filter((st) => !st.condition).length),
    p.units.length ? (100 * p.done) / p.units.length : null,
    share(left),
    m.alerts.length,
  ];
  return panelMeasures.map(([key, title, high], i) => {
    const pair = limits[key],
      v = values[i];
    if (!pair) return null;
    if (v === null) return { title, level: 'info', label: 'Sin datos', value: null };
    const exceeds = (limit) => (high ? v > limit : v < limit);
    const [level, label] = exceeds(pair[1])
      ? ['danger', 'Crítico']
      : exceeds(pair[0])
        ? ['warn', 'Atención']
        : ['ok', 'En rango'];
    return { title, level, label, value: rounded(v), pair };
  });
}
function signalHTML(signal) {
  if (!signal) return '';
  const { title, label, level, value, pair } = signal;
  const meaning =
    title +
    ' · ' +
    label +
    (pair ? ' · ' + value + ' · Atención ' + pair[0] + ' · Crítico ' + pair[1] : '');
  return (
    '<span class="alert-chip alert-' +
    level +
    ' panel-signal" title="' +
    esc(meaning) +
    '" aria-label="' +
    esc(meaning) +
    '" role="img">' +
    label +
    '</span>'
  );
}

// Primera inscripción visible en los datos de la institución y la carrera.
// No se infiere una baja a partir de la ausencia de una nueva inscripción.
function cohortSummary(d, institutionId, career, start, end) {
  const years = new Map(
    d.subjects
      .filter(
        (s) => s.institutionId === institutionId && s.career === career && s.start.slice(0, 4) <= end,
      )
      .map((s) => [s.id, s.start.slice(0, 4)]),
  );
  const people = new Map(),
    codes = new Map(),
    ambiguous = new Set();
  let missing = 0;
  for (const st of d.students) {
    const year = years.get(st.subjectId);
    if (!year) continue;
    const key = studentKey(st);
    if (!key) {
      if (year === start) missing++;
      continue;
    }
    const code = studentNorm(st.legajo);
    if (code) {
      if (codes.has(code) && codes.get(code) !== key) {
        ambiguous.add(key);
        ambiguous.add(codes.get(code));
      } else codes.set(code, key);
    }
    if (!people.has(key))
      people.set(key, {
        name: studentNorm(st.name),
        code,
        first: year,
        subjects: new Set(),
        target: [],
        base: false,
      });
    const person = people.get(key);
    if (
      person.name !== studentNorm(st.name) ||
      person.subjects.has(st.subjectId) ||
      (code && person.code && code !== person.code)
    )
      ambiguous.add(key);
    if (code) person.code = code;
    person.subjects.add(st.subjectId);
    if (year < person.first) person.first = year;
    if (year === start) person.base = true;
    if (year === end) person.target.push(st.situation || 'Activo');
  }
  let size = 0,
    again = 0,
    withdrawn = 0,
    conflicts = 0;
  for (const [key, p] of people) {
    if (!p.base) continue;
    if (ambiguous.has(key)) {
      conflicts++;
      continue;
    }
    if (p.first !== start) continue;
    size++;
    if (p.target.length) {
      again++;
      const states = p.target.filter((x) => x !== 'Traslado');
      if (states.length && states.every((x) => ['Baja', 'Abandono'].includes(x))) withdrawn++;
    }
  }
  return { size, again, absent: size - again, withdrawn, missing, conflicts };
}
function cohortPanel(d, inst, career) {
  const root = $('#cohort');
  const years = [
    ...new Set(
      d.subjects
        .filter((s) => s.institutionId === inst && s.career === career)
        .map((s) => s.start.slice(0, 4)),
    ),
  ].sort();
  if (!inst || !career || years.length < 2) {
    root.textContent = 'Elegí una institución y una carrera con al menos dos ciclos registrados.';
    return;
  }
  root.innerHTML =
    '<p>Primera inscripción observada en esta carrera. Se incluyen materias archivadas. Los filtros de materia y ciclo del resumen no limitan este análisis.</p>' +
    '<div class="grid">' +
    selectGroup('cohortFrom', 'Cohorte de ingreso', years.slice(0, -1)) +
    selectGroup('cohortTo', 'Ciclo de seguimiento', years.slice(1), years.at(-1)) +
    '</div>' +
    '<div id="cohortResult" role="status"></div><button type="button" class="btn ghost" id="cohortExport">Excel de la cohorte</button>';
  prepareForms(root);
  const from = $('[name=cohortFrom]', root),
    to = $('[name=cohortTo]', root);
  function draw() {
    for (const opt of to.options) opt.disabled = opt.value <= from.value;
    if (to.value <= from.value) to.value = years.at(-1);
    const result = cohortSummary(d, inst, career, from.value, to.value);
    const { size, again, absent, withdrawn, missing, conflicts } = result;
    const fields = [
      ['Estudiantes de ingreso identificados', size],
      ['Con reinscripción registrada', again],
      ['Sin reinscripción observada', absent],
      ['Con baja o abandono en todas las reinscripciones', withdrawn],
      ['Filas de ingreso sin identificador utilizable', missing],
      ['Identificadores en conflicto excluidos', conflicts],
    ];
    const pct = size ? rounded((100 * absent) / size) : null;
    $('#cohortResult').innerHTML =
      fields.map(([label, n]) => '<p>' + label + ' · <b>' + n + '</b></p>').join('') +
      (size
        ? '<p>Sin reinscripción observada · ' +
          pctLabel(pct) +
          '</p><progress aria-label="Sin reinscripción observada" max="' +
          size +
          '" value="' +
          absent +
          '"></progress>'
        : '<p>Sin estudiantes de ingreso comparables.</p>') +
      '<p class="notice">No tener una inscripción registrada puede deberse a un egreso, un pase o un padrón incompleto. Verificá las trayectorias antes de informar abandono.</p>';
    $('#cohortExport').onclick = () =>
      writeReport('AulaDoc-cohorte', {
        Cohorte: [
          ['Institución', 'Carrera', 'Ingreso', 'Seguimiento', 'Indicador', 'Valor'],
          ...[...fields, ['Sin reinscripción observada (%)', pct ?? '']].map(([k, v]) => [
            d.institutions.find((i) => i.id === inst).name,
            career,
            from.value,
            to.value,
            k,
            v,
          ]),
        ],
      });
  }
  from.onchange = to.onchange = draw;
  draw();
}
