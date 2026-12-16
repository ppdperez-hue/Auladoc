'use strict';
// Vínculos de lectura locales. No fusionar inscripciones ni decidir solo por el nombre.
function studentKey(st) {
  const dni = studentNorm(st.dni).replace(/[.\s]/g, '');
  const code = studentNorm(st.legajo);
  if (dni) return /^\d+$/.test(dni) && !/^0+$/.test(dni) ? 'dni:' + dni : '';
  return code ? 'legajo:' + code : '';
}
function courseLabel(s) {
  return [
    s.start.slice(0, 4),
    s.name,
    s.career,
    s.course,
    s.division && 'Div. ' + s.division,
    s.commission && 'Com. ' + s.commission,
    s.site,
    s.archived && 'Archivada',
  ]
    .filter(Boolean)
    .join(' · ');
}
function trajectoryRows(d, st) {
  const subjects = new Map(d.subjects.map((s) => [s.id, s]));
  const origin = subjects.get(st.subjectId);
  const key = studentKey(st);
  const related = new Map();
  let conflict = false;
  if (key)
    for (const item of d.students) {
      const s = subjects.get(item.subjectId);
      if (s?.institutionId !== origin.institutionId || studentKey(item) !== key) continue;
      if (
        studentNorm(st.name) !== studentNorm(item.name) ||
        (st.legajo && item.legajo && studentNorm(st.legajo) !== studentNorm(item.legajo)) ||
        related.has(item.subjectId)
      )
        conflict = true;
      related.set(item.subjectId, item);
    }
  if (!key || conflict) {
    related.clear();
    related.set(st.subjectId, st);
  }
  const entries = [...related.values()]
    .map((item) => {
      const s = subjects.get(item.subjectId);
      const p = metrics({ ...d, students: [item] }, s).people.get(item.id);
      return { s, item, p };
    })
    .sort(
      (a, b) =>
        (b.item.enrolled || b.s.start).localeCompare(a.item.enrolled || a.s.start) ||
        a.s.name.localeCompare(b.s.name, 'es'),
    );
  return { entries, conflict, key };
}

function trajectoryView(id) {
  const d = db(),
    st = d.students.find((x) => x.id === id && x.subjectId === ctx.subjectId);
  required(st, 'No se encontró la inscripción.');
  const { entries, conflict, key } = trajectoryRows(d, st);
  const info = conflict
    ? 'Hay identificadores repetidos o datos contradictorios. Revisá los padrones. Solo se muestra esta inscripción.'
    : !key
      ? 'Para comparar cursadas se necesita un DNI o legajo verificable. Solo se muestra esta inscripción.'
      : 'Se comparan inscripciones de la misma institución por ' +
        (key.startsWith('dni:') ? 'DNI' : 'legajo sin DNI') +
        ' y nombre coincidentes. Cada cursada mantiene su escala y sus reglas.';
  function indicator(label, value, maximum, text) {
    return (
      '<div class="trajectory-value"><b>' +
      label +
      '</b><span>' +
      esc(text) +
      '</span>' +
      (value == null
        ? ''
        : '<progress aria-label="' +
          label +
          '" max="' +
          maximum +
          '" value="' +
          value +
          '"></progress>') +
      '</div>'
    );
  }
  const row = ({ s, item, p }) => {
    const attempts = p.grades.map(
      (g) =>
        '<li><b>' +
        esc(g.eval) +
        '</b> · ' +
        esc(g.value) +
        ' · ' +
        (g.saved ? 'Carga ' + formatDate(g.saved) : 'Sin fecha de carga') +
        (g.history?.length
          ? '<div class="meta">Correcciones anteriores · ' +
            g.history.map((h) => formatDate(h.date) + ' · ' + esc(h.value)).join(' / ') +
            '</div>'
          : '') +
        '</li>',
    );
    for (const m of item.marks || [])
      attempts.push(
        '<li><b>' +
          esc(m.name) +
          '</b> · ' +
          esc(m.status) +
          (m.date ? ' · ' + formatDate(m.date) : '') +
          '</li>',
      );
    return (
      '<section class="card trajectory-row"><h3>' +
      esc(courseLabel(s)) +
      '</h3><p>' +
      esc(item.situation || 'Activo') +
      ' · ' +
      formatDate(item.enrolled || s.start) +
      ' al ' +
      formatDate(s.end) +
      '</p>' +
      indicator('Asistencia', p.pct, 100, pctLabel(p.pct)) +
      indicator(
        'Promedio',
        p.average,
        scaleMax(s),
        averageLabel(p.average) + (p.average == null ? '' : ' / ' + scaleMax(s)),
      ) +
      '<p>Condición docente · ' +
      esc(item.condition || 'Sin confirmar') +
      '</p>' +
      '<details><summary>Evaluaciones y recuperatorios · ' +
      attempts.length +
      '</summary>' +
      (attempts.length
        ? '<ul>' + attempts.join('') + '</ul>'
        : '<p>Sin evaluaciones registradas.</p>') +
      '</details>' +
      sittingsView(item, s, true) +
      btn('Abrir ficha de esta cursada', 'cardFromDashboard:' + s.id + ':' + item.id) +
      '</section>'
    );
  };
  setView(
    btn('← Ficha docente', 'studentCard:' + id) +
      '<section id="trajectory" class="private"><h2>Trayectoria entre cursadas</h2><p><b>' +
      esc(st.name) +
      '</b> · ' +
      esc(institution().name) +
      '</p><p class="notice">' +
      info +
      ' Esta vista es de uso docente.</p>' +
      entries.map(row).join('') +
      '</section>',
  );
}

function transferOptions(d, s) {
  return d.subjects.filter(
    (t) =>
      t.id !== s.id &&
      t.institutionId === s.institutionId &&
      !t.archived &&
      ['name', 'career', 'course', 'regime', 'semester'].every(
        (k) => studentNorm(t[k]) === studentNorm(s[k]),
      ) &&
      t.start.slice(0, 4) === s.start.slice(0, 4) &&
      s.start <= t.end &&
      t.start <= s.end &&
      ['commission', 'division'].some((k) => studentNorm(t[k]) !== studentNorm(s[k])),
  );
}
function transferForm(id) {
  const d = db(),
    s = subject(),
    st = d.students.find((x) => x.id === id && x.subjectId === s.id);
  required(st && !s.archived, 'Revisá la cursada de origen.');
  required(studentKey(st), 'Completá DNI o legajo antes de cambiar de comisión.');
  const options = transferOptions(d, s);
  if (!options.length)
    return toast('Falta otra comisión abierta de la misma materia, carrera, curso y período.');
  const lastDay = s.end < today() ? s.end : today();
  modal(
    'Cambiar de comisión',
    '<p>' +
      esc(st.name) +
      ' · ' +
      esc(courseLabel(s)) +
      '</p><p class="notice">Desde la fecha indicada, la lista se toma en destino. La inscripción anterior conserva sus notas, listas, condiciones y observaciones. En destino se copian solo identidad y contacto.</p>' +
      selectGroup('destination', 'Comisión de destino', [
        ['', 'Elegí una comisión'],
        ...options.map((t) => [t.id, courseLabel(t)]),
      ]) +
      inputGroup('effective', 'Fecha efectiva', lastDay, 'date', 'required') +
      inputGroup('reason', 'Motivo', '', 'text', 'required') +
      '<label class="check"><input type="checkbox" name="verified" required> Verifiqué estudiante, origen, fecha y destino</label>',
    async (f) => {
      const date = f.get('effective'),
        reason = f.get('reason').trim();
      const target = options.find((t) => t.id === f.get('destination'));
      required(target && reason && f.has('verified'), 'Revisá destino, motivo y confirmación.');
      required(
        validDate(date) &&
          date <= today() &&
          date >= s.start &&
          date <= s.end &&
          date >= target.start &&
          date <= target.end &&
          activeOn(st, date) &&
          !(st.movements || []).some((m) => m.date > date),
        'La fecha debe estar dentro de ambas cursadas y ser posterior o igual al último movimiento.',
      );
      required(
        !d.students.some(
          (x) =>
            x.subjectId === target.id &&
            (studentDuplicate(x, st) || studentKey(x) === studentKey(st)),
        ),
        'La persona o un identificador ya figura en destino. Revisá el padrón.',
      );
      required(
        !d.attendance.some((r) => r.subjectId === s.id && r.date >= date && r.attendance[st.id]),
        'Hay asistencias de origen desde la fecha elegida. Revisá la fecha de traslado.',
      );
      const contact = {};
      for (const k of ['name', 'nombre', 'apellido', 'dni', 'legajo', 'phone', 'email'])
        if (st[k] != null) contact[k] = st[k];
      const newId = uid('stu');
      const movement = {
        date,
        reason: reason + ' · ' + courseLabel(s) + ' → ' + courseLabel(target),
      };
      await mutate((next) => {
        const prior = next.students.find((x) => x.id === st.id);
        required(
          JSON.stringify(prior) === JSON.stringify(st) &&
            [s, target].every(
              (t) => JSON.stringify(next.subjects.find((x) => x.id === t.id)) === JSON.stringify(t),
            ) &&
            JSON.stringify(next.students) === JSON.stringify(d.students) &&
            JSON.stringify(next.attendance) === JSON.stringify(d.attendance),
          'El padrón o las listas cambiaron. Volvé a abrir la ficha.',
        );
        prior.situation = 'Traslado';
        prior.movements = [
          ...(prior.movements || []),
          {
            ...movement,
            situation: 'Traslado',
            commission: prior.commission || s.commission,
            division: prior.division || s.division,
          },
        ];
        next.students.push({
          ...contact,
          id: newId,
          subjectId: target.id,
          situation: 'Activo',
          enrolled: date,
          commission: target.commission || '',
          division: target.division || '',
          movements: [
            {
              ...movement,
              situation: 'Activo',
              commission: target.commission,
              division: target.division,
              enrolled: date,
            },
          ],
        });
      }, 'Cambio de comisión');
      closeDialog();
      openSubjectById(target.id);
      studentCard(newId);
      toast('Inscripción creada. Los antecedentes siguen en la cursada de origen.');
    },
  );
  $('#modalForm .primary').textContent = 'Confirmar traslado';
}
