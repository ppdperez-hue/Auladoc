'use strict';
function rulesView() {
  const r = defaultRules(subject());
  const fields = [
    ['attendanceWarningMargin', 'Margen preventivo de asistencia (%)', 0, 30],
    ['consecutiveAbsences', 'Ausencias consecutivas', 1, 50],
    ['gradeWarning', 'Nota de atención', 0, 10],
    ['gradeCritical', 'Nota crítica', 0, 10],
    ['pass', 'Nota mínima de aprobación', 0, 10],
    ['promotion', 'Promedio para posible promoción', 0, 10],
    ['minGrades', 'Cantidad mínima de evaluaciones con peso', 1, 100],
  ];
  const credit = (k, label) =>
    `<div class="field"><label>${label}</label><select name="${k}">${[1, 0.5, 0].map((v) => `<option value="${v}" ${r[k] === v ? 'selected' : ''}>${v * 100}% de presencia</option>`).join('')}</select></div>`;
  setView(`${btn('← Materia', 'backSubject')}<h2>Reglas académicas y alertas</h2><div class="card"><form id="rulesForm"><p class="notice">Las condiciones son orientativas. La condición oficial se registra por separado en cada ficha. Revisá estos valores con la institución.</p>
 <h3>Asistencia mínima · ${subject().minAttendance}%</h3><div class="grid">${credit('late', 'Tardanza (T)')}${credit('justified', 'Justificada (J)')}
 ${selectGroup(
   'attendanceBasis',
   'Cálculo de asistencia y faltas',
   [
     ['course', 'Cursada completa'],
     ['enrollment', 'Desde la inscripción individual'],
   ],
   r.attendanceBasis,
 )}
 ${fields.map(([k, label, min, max]) => `<div class="field"><label>${label}</label><input name="${k}" type="number" min="${min}" max="${max === 10 ? 1000 : max}" step="${max === 10 ? '0.01' : 1}" value="${r[k]}" required></div>`).join('')}
 <div class="field"><label>Recuperatorio</label><select name="recovery"><option value="best">Mejor nota del grupo</option><option value="replace" ${r.recovery === 'replace' ? 'selected' : ''}>Reemplazar por el último de la lista con nota</option></select></div></div>
 ${scaleFields(r)}${panelFields(r.panelLimits)}<h3>Avisos adicionales</h3>${[
   ['incomplete', 'Registros incompletos'],
   ['remaining', 'Última falta o límite agotado'],
   ['pending', 'Recuperatorios pendientes'],
   ['average', 'Promedio insuficiente'],
 ]
   .map(
     ([k, label]) =>
       `<label class="check"><input type="checkbox" name="${k}" ${r[k] ? 'checked' : ''}> ${label}</label>`,
   )
   .join(
     '',
   )}<label class="check"><input type="checkbox" name="shared"> Usar estas reglas y el mínimo de asistencia como plantilla para nuevas materias de ${esc(institution().name)}. Las demás cursadas existentes se conservan.</label><button class="btn primary">Guardar reglas</button></form></div>`);
  $('#signalRules').addEventListener('invalid', e => { e.currentTarget.open = true; }, true);
  $('#rulesForm').onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget),
      next = { ...r, recovery: f.get('recovery'), attendanceBasis: f.get('attendanceBasis') };
    for (const k of [...fields.map((a) => a[0]), 'late', 'justified']) next[k] = Number(f.get(k));
    for (const k of ['incomplete', 'remaining', 'pending', 'average']) next[k] = f.has(k);
    parseScale(f, r, next);
    next.panelLimits = readPanel(f);
    if (next.gradeCritical > next.gradeWarning || next.pass > next.promotion)
      return toast('Revisá el orden de los umbrales.');
    await mutate((d) => {
      const sub = d.subjects.find((x) => x.id === ctx.subjectId);
      sub.alertRules = next;
      if (f.has('shared'))
        d.institutions.find((x) => x.id === sub.institutionId).ruleTemplate = {
          minAttendance: sub.minAttendance,
          alertRules: next,
        };
    }, 'Reglas académicas');
    subjectView();
    toast('Reglas guardadas');
  };
}
function prepareAttendanceDraft() {
  const date = ctx.attendanceDate || today();
  if (ctx.draftFor !== ctx.subjectId + '@' + date || !Object.keys(ctx.attendanceDraft).length) {
    const row = attendanceRecords().find((r) => r.date === date);
    ctx.attendanceDate = date;
    ctx.editingAttendanceId = row?.id || null;
    ctx.attendanceDraft = row
      ? { ...row.attendance }
      : Object.fromEntries(
          subjectStudents()
            .filter((x) => activeOn(x, date))
            .map((s) => [s.id, 'P']),
        );
    ctx.draftFor = ctx.subjectId + '@' + date;
  }
}
async function saveAttendance() {
  const d = db(),
    date = ctx.attendanceDate || today(),
    s = subject(),
    students = subjectStudents().filter((x) => activeOn(x, date) || ctx.attendanceDraft[x.id]);
  required(validDate(date) && date <= today(), 'Fecha inválida o futura');
  required(students.length, 'No hay alumnos');
  required(!excludedDates(s, d).includes(date), 'Fecha sin cursado según calendario');
  required(
    students.every((x) => ['P', 'A', 'J', 'T'].includes(ctx.attendanceDraft[x.id])),
    'Completá un estado por alumno.',
  );
  const row = d.attendance.find((r) => r.subjectId === s.id && r.date === date);
  required((row?.id || null) === ctx.editingAttendanceId, 'La asistencia cambió. Reabrí la fecha.');
  if (
    !scheduled(s, date) &&
    !confirm('Fecha fuera de los días de cursada. ¿Registrar una clase excepcional?')
  )
    return;
  const attendance = Object.fromEntries(students.map((x) => [x.id, ctx.attendanceDraft[x.id]]));
  if (row) row.attendance = attendance;
  else d.attendance.push({ id: uid('att'), subjectId: s.id, date, attendance });
  await commit(d, row ? 'Corrección de asistencia' : 'Registro de asistencia', {finishDraft:rollDraft.finishing(s.id,date)});
  ctx.attendanceDraft = {};
  ctx.attendanceDate = null;
  ctx.editingAttendanceId = null;
  attendanceView('history');
  toast('Asistencia guardada');
}
function absenceEstimate(p) {
  const days = p.planned + (p.planned === 1 ? ' clase prevista' : ' clases previstas');
  const left =
    p.remaining + (p.remaining === 1 ? ' falta estimada restante' : ' faltas estimadas restantes');
  const omitted =
    p.prior === 1
      ? '1 registro previo a la inscripción'
      : p.prior + ' registros previos a la inscripción';
  return days + ' · ' + left + (p.prior ? ' · ' + omitted + ' fuera del cálculo' : '');
}
function attendanceSummaryHtml() {
  const s = subject(),
    m = metrics(db(), s),
    r = defaultRules(s);
  return `<p class="notice">T equivale a ${r.late * 100}% de presencia y J a ${r.justified * 100}%. Las faltas disponibles se estiman ${r.attendanceBasis === 'enrollment' ? 'desde la fecha de inscripción de cada alumno o desde el inicio si no se informó' : 'sobre el calendario completo de la materia'}.</p><div class="card">${
    subjectStudents()
      .map((x) => {
        const p = m.people.get(x.id);
        return `<div class="item"><div class="grow"><b>${esc(x.name)} · ${pctLabel(p.pct)}</b><div class="meta">${p.P} P · ${p.A} A · ${p.J} J · ${p.T} T · ${p.gap} sin cargar · ${absenceEstimate(p)}</div>${p.n ? `<progress max="100" value="${p.pct}" aria-label="Porcentaje de asistencia"></progress>` : ''}${p.n && p.pct < s.minAttendance ? '<div class="alert-chip alert-danger">Debajo del mínimo</div>' : ''}</div>${btn('Ficha', 'studentCard:' + x.id)}</div>`;
      })
      .join('') || 'Sin alumnos'
  }</div>`;
}
function gradesSummaryHtml() {
  const m = metrics(db(), subject());
  return `<p class="notice">Promedio según los pesos y recuperatorios configurados. La situación sugerida se calcula con las clases cargadas.</p><div class="card">${
    subjectStudents()
      .map((x) => {
        const p = m.people.get(x.id);
        return `<div class="item"><div class="grow"><b>${esc(x.name)} · ${averageLabel(p.average)}</b><div>${p.status}</div><div class="meta">${p.grades.map((g) => esc(g.eval) + ' · ' + g.value).join(' / ') || 'Sin notas'}</div></div>${btn('Ficha', 'studentCard:' + x.id)}</div>`;
      })
      .join('') || 'Sin alumnos'
  }</div>`;
}
function individualReport(id, d = db()) {
  const st = d.students.find((x) => x.id === id && x.subjectId === ctx.subjectId),
    s = subject(),
    m = metrics(d, s),
    p = m.people.get(id);
  required(st, 'No se encontró al alumno');
  const notices = d.messages.filter(
    (x) => x.subjectId === s.id && (!x.studentId || x.studentId === id) && x.visible,
  );
  return `<article id="studentReport"><h2>${esc(st.name)}</h2><p>${esc(institution().name)} · ${esc(s.name)} · ${formatDate(today())}</p><div class="kpis"><div class="kpi"><b>${pctLabel(p.pct)}</b><small>asistencia · ${p.n} registros</small></div><div class="kpi"><b>${averageLabel(p.average)}</b><small>promedio ponderado</small></div></div>
 <p>Presentes ${p.P} · Ausentes ${p.A} · Justificadas ${p.J} · Tardanzas ${p.T}</p><p>${absenceEstimate(p)}</p><p>Condición informada por el docente · ${esc(st.condition || 'Sin informar')}</p>
 <h3>Calificaciones</h3>${(st.marks || []).map((x) => `<p>${esc(x.name)} · ${esc(x.status)}</p>`).join('')}${p.grades.map((g) => `<div class="item">${esc(g.eval)} <b>${g.value}</b></div>`).join('') || 'Sin notas'}
 <h3>Asistencia por fecha</h3>${m.records.map((r) => formatDate(r.date) + ' · ' + ({ P: 'Presente', A: 'Ausente', J: 'Justificada', T: 'Tardanza' }[r.attendance[id]] || 'Sin registro')).join('<br>') || 'Sin registros'}
 ${notices.length ? '<h3>Avisos</h3>' + notices.map((n) => `<p><b>${esc(n.title)}</b><br>${esc(n.body)}</p>`).join('') : ''}</article>`;
}
function studentCard(id) {
  const d = db(),
    st = d.students.find((x) => x.id === id),
    m = metrics(d, subject()),
    p = m.people.get(id);
  setView(
    btn('← Alumnos', 'students') +
      `<div class="card"><div class="section-head"><h2>Ficha individual</h2><div class="actions">${btn('Editar datos', 'editStudent:' + id)}${btn('Informe para estudiante', 'report:' + id, 'primary')}${btn('Imprimir', 'print')}</div></div><p>${esc([st.dni && 'DNI ' + st.dni, st.legajo && 'Legajo ' + st.legajo, st.email, st.phone].filter(Boolean).join(' · '))}</p><p>${esc(st.observations || '')}</p><div class="notice">Orientación · ${p.status} · Promedio simple ${averageLabel(p.simple)} · ${absenceEstimate(p)}</div><ul>${m.alerts
        .filter((a) => a.id === id)
        .map((a) => '<li>' + esc(a.message) + '</li>')
        .join(
          '',
        )}</ul>${btn('Registrar condición', 'condition:' + id)}${btn('Redactar aviso', 'messageNew:' + id)}</div>
 <section class="card">${studentOutcomes(st, p)}</section>${sittingsView(st, d.subjects.find(s => s.id === st.subjectId))}${interventions(st)}<div class="card">${individualReport(id, d)}</div><div class="card"><h3>Corregir calificaciones</h3>${p.grades.map((g) => `<div class="item"><div class="grow">${esc(g.eval)} · ${g.value}</div>${btn('Editar', 'gradeEdit:' + g.id)}${btn('Eliminar', 'gradeDelete:' + g.id, 'danger')}</div>`).join('') || 'Sin notas'}</div>`,
  );
}
function studentOutput(id) {
  const report = individualReport(id);
  setView(
    btn('← Ficha docente', 'studentCard:' + id) +
      btn('Imprimir / PDF', 'print') +
      btn('Descargar informe individual', 'studentFile:' + id, 'primary') +
      '<p class="notice private">Vista previa de la copia individual. Revisá el destinatario antes de compartirla.</p><div class="card">' +
      report +
      '</div>',
  );
}
function exportStudent(id) {
  const content = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline'"><title>AulaDoc · Informe individual</title><style>body{font:16px/1.55 Arial,sans-serif;max-width:42rem;margin:2rem auto;padding:1rem;color:#102e37;overflow-wrap:anywhere}small{display:block}.kpi,.item{border-bottom:1px solid #c3d8d8;padding:.6rem}h2,h3{color:#00635e}</style><body>${individualReport(id)}</body></html>`;
  download('AulaDoc-individual-' + today() + '.html', content);
}
function conditionForm(id) {
  const st = subjectStudents().find((x) => x.id === id);
  modal(
    'Condición informada por el docente',
    `<p>Verificá la normativa de la institución. La sugerencia de AulaDoc no cambia esta decisión.</p><div class="field"><label>Condición</label><input name="condition" maxlength="100" value="${esc(st.condition || '')}" placeholder="Por ejemplo, regular" list="outcomes"></div><datalist id="outcomes"><option>Regular</option><option>Promocionado</option><option>Libre</option><option>No regular</option></datalist>${inputGroup('reason', 'Motivo de una corrección', '', 'text', st.condition ? 'required' : '')}`,
    async (f) => {
      await mutate((d) => {
        const x = d.students.find((y) => y.id === id),
          value = f.get('condition').trim(),
          reason = f.get('reason').trim();
        required(!x.condition || reason, 'Justificá la corrección.');
        x.conditionLog = [
          ...(x.conditionLog || []),
          { value, reason, date: today(), prior: x.condition || '' },
        ];
        x.condition = value;
      }, 'Condición académica');
      closeDialog();
      studentCard(id);
    },
  );
}
function gradeEdit(g) {
  modal(
    'Editar calificación',
    `<div class="field"><label>${esc(g.eval)}</label><input type="number" min="0" max="${scaleMax(subject())}" step="any" name="note" required value="${g.value}"></div>`,
    async (f) => {
      await mutate(
        (d) => storeScore(d, g.studentId, g.eval, Number(f.get('note'))),
        'Corrección de nota',
      );
      closeDialog();
      studentCard(g.studentId);
    },
  );
}
function bulkStudents() {
  modal(
    'Pegar alumnos',
    `<p>Una fila por alumno, sin títulos. Pegá las columnas de la planilla en este orden.</p><div class="field"><label>Nombre completo · Legajo · DNI · Correo</label><textarea name="rows" rows="8" required></textarea></div>`,
    (f) => {
      const rows = f
        .get('rows')
        .split(/\r?\n/)
        .filter((x) => x.trim())
        .map((x) => {
          const [name, legajo = '', dni = '', email = ''] = x.split('\t').map((v) => v.trim());
          return [name, legajo, '', '', dni, email, '', ''];
        });
      required(rows.length && rows.length <= 10000, 'Pegá entre 1 y 10.000 filas');
      tablePreview('students', ctx.subjectId, rows);
    },
  );
  $('#modalForm .primary').textContent = 'Revisar';
}
