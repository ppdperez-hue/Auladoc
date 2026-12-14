'use strict';
function defaultRules(s) {
  return {
    attendanceWarningMargin: 5,
    consecutiveAbsences: 2,
    gradeWarning: 6,
    gradeCritical: 4,
    late: 1,
    justified: 0,
    attendanceBasis: 'course',
    pass: 6,
    promotion: 8,
    minGrades: 1,
    recovery: 'best',
    incomplete: true,
    remaining: true,
    pending: true,
    average: true,
    ...s?.alertRules,
  };
}
const rounded = (n) => Math.round(n * 100) / 100;
const pctLabel = (n) => (n == null ? 'Sin registros' : rounded(n) + '%');
const averageLabel = (n) => (n == null ? 'Sin notas' : rounded(n).toLocaleString('es-AR'));
const defaultTests = [
  { name: 'Parcial 1' },
  { name: 'Recuperatorio 1', parent: 'Parcial 1' },
  { name: 'Parcial 2' },
  { name: 'Recuperatorio 2', parent: 'Parcial 2' },
  { name: 'Trabajo Práctico' },
  { name: 'Integrador' },
  { name: 'Recuperatorio del Integrador', parent: 'Integrador' },
  { name: 'Final' },
];
function evaluationList(s, grades) {
  const base = s.evaluations || defaultTests;
  return [
    ...base,
    ...[...new Set(grades.map((g) => g.eval))]
      .filter((n) => !base.some((e) => e.name === n))
      .map((name) => ({ name })),
  ].map((e) => ({ ...e }));
}
function evaluations() {
  return evaluationList(subject(), subjectGrades());
}
function gradeStats(grades, tests, rules) {
  const values = new Map(grades.map((g) => [g.eval, g.value])),
    pending = [],
    missing = [],
    failed = [],
    effective = [];
  let total = 0,
    weight = 0,
    count = 0,
    passedTP = 0;
  for (const test of tests.filter((e) => !e.parent)) {
    const original = values.get(test.name);
    const recoveries = tests.filter((e) => e.parent === test.name),
      scores = recoveries.map((e) => values.get(e.name)).filter(Number.isFinite);
    if (original === undefined && !scores.length) {
      if (test.required) missing.push(test.name);
      continue;
    }
    const v =
      rules.recovery === 'replace' && scores.length
        ? scores.at(-1)
        : Math.max(original ?? -1, ...scores);
    effective.push({ name: test.name, value: v, hasRecovery: !!scores.length });
    if (v < rules.pass && recoveries.length && !scores.length) pending.push(test.name);
    if (test.required && v < rules.pass) failed.push(test.name);
    if ((test.practical || /^(TP\b|Trabajo Práctico)/i.test(test.name)) && v >= rules.pass) passedTP++;
    const w = test.weight ?? 1;
    if (w > 0) {
      total += v * w;
      weight += w;
      count++;
    }
  }
  const avg = weight ? total / weight : null;
  return {
    pending,
    effective,
    missing,
    failed,
    count,
    passedTP,
    average:
      avg !== null && ['0', '1', '2'].includes(rules.precision)
        ? Number(avg.toFixed(+rules.precision))
        : avg,
    simple: grades.length ? grades.reduce((n, g) => n + g.value, 0) / grades.length : null,
  };
}
function absenceBudget(planned, n, credit, minimum) {
  const margin = Math.max(0, Math.floor((planned * (100 - minimum)) / 100 - (n - credit) + 1e-8));
  const slots = Math.max(0, planned - n);
  return { margin, slots, remaining: Math.min(slots, margin) };
}
function metrics(d, s) {
  const students = d.students.filter((x) => x.subjectId === s.id),
    rules = defaultRules(s);
  const records = d.attendance
    .filter((x) => x.subjectId === s.id)
    .sort((a, b) => a.date.localeCompare(b.date));
  const grades = d.grades.filter((x) => x.subjectId === s.id);
  const tests = evaluationList(s, grades),
    byStudent = new Map();
  for (const g of grades) {
    if (!byStudent.has(g.studentId)) byStudent.set(g.studentId, []);
    byStudent.get(g.studentId).push(g);
  }
  const exclusions = excludedDates(s, d);
  const estimated = countScheduledClasses(s.start, s.end, s.weekdays, exclusions);
  const byStart = new Map([[s.start, estimated]]);
  const allowed = Math.floor((estimated * (100 - s.minAttendance)) / 100);
  const alerts = [],
    people = new Map();
  for (const st of students) {
    const counts = { P: 0, A: 0, J: 0, T: 0 },
      list = byStudent.get(st.id) || [];
    const start =
      rules.attendanceBasis === 'enrollment' && st.enrolled > s.start ? st.enrolled : s.start;
    if (!byStart.has(start))
      byStart.set(start, countScheduledClasses(start, s.end, s.weekdays, exclusions));
    const planned = byStart.get(start);
    let prior = 0;
    let streak = 0,
      maxStreak = 0,
      expected = 0;
    for (const row of records) {
      const v = row.attendance[st.id];
      if (start > s.start && row.date < start) {
        if (v) prior++;
        continue;
      }
      if (!v && !activeOn(st, row.date)) continue;
      expected++;
      if (v) counts[v]++;
      streak = v === 'A' ? streak + 1 : 0;
      maxStreak = Math.max(maxStreak, streak);
    }
    const { P, A, J, T } = counts,
      n = P + A + J + T,
      credit = P + T * rules.late + J * rules.justified;
    const pct = n ? (100 * credit) / n : null,
      { remaining, margin, slots } = absenceBudget(planned, n, credit, s.minAttendance);
    const g = gradeStats(list, tests, rules),
      gap = expected - n;
    const note = (message, level = 'warn') =>
      alerts.push({ level, student: st.name, id: st.id, message });
    if (n && pct < s.minAttendance)
      note(
        'Asistencia ' + pctLabel(pct) + ' por debajo del mínimo de ' + s.minAttendance + '%.',
        'danger',
      );
    else if (n && pct < s.minAttendance + rules.attendanceWarningMargin)
      note('Asistencia ' + pctLabel(pct) + ' cerca del mínimo.');
    if (rules.remaining && n && slots > 0 && margin <= 1)
      note(remaining ? 'Última falta estimada disponible.' : 'Sin faltas estimadas disponibles.');
    if (rules.incomplete && gap) note('Asistencia sin completar en ' + gap + ' clase(s).');
    if (maxStreak >= rules.consecutiveAbsences)
      note('Registra ' + maxStreak + ' ausencias consecutivas.');
    const settled = new Set();
    for (const item of g.effective) {
      if (item.hasRecovery) {
        settled.add(item.name);
        if (item.value >= rules.pass)
          for (const t of tests) if (t.parent === item.name) settled.add(t.name);
      }
      if (item.value < rules.gradeWarning)
        note(
          item.name +
            (item.hasRecovery ? ' (con recuperatorio)' : '') +
            ' · ' +
            item.value +
            ' por debajo del umbral.',
          item.value < rules.gradeCritical ? 'danger' : 'warn',
        );
    }
    for (const mark of st.marks || [])
      if (!settled.has(mark.name) && ['Desaprobado', 'Ausente', 'Pendiente'].includes(mark.status))
        note(mark.name + ' · ' + mark.status);
    if (rules.pending && g.pending.length) note('Recuperatorio pendiente de ' + g.pending.join(', '));
    if (rules.incomplete && (g.missing.length || g.count < rules.minGrades))
      note('Faltan calificaciones' + (g.missing.length ? ' · ' + g.missing.join(', ') : ''));
    if (rules.average && g.average !== null && g.average < rules.pass)
      note('Promedio bajo · ' + averageLabel(g.average));
    let status = 'Datos incompletos';
    if (n && !gap && g.count >= rules.minGrades && !g.missing.length && g.average !== null) {
      if (pct < s.minAttendance) status = 'Asistencia insuficiente';
      else if (g.pending.length) status = 'Recuperatorio pendiente';
      else if (g.failed.length || g.passedTP < (rules.minTP || 0) || g.average < rules.pass)
        status = 'Revisar calificaciones';
      else status = g.average >= rules.promotion ? 'Posible promoción' : 'Posible regularidad';
    }
    people.set(st.id, { ...counts, n, pct, remaining, planned, prior, gap, ...g, grades: list, status });
  }
  if (rules.incomplete)
    for (const x of d.topics.filter(
      (t) => t.subjectId === s.id && !records.some((r) => r.date === t.date),
    ))
      alerts.push({
        student: s.name,
        level: 'warn',
        message: 'Clase sin lista · ' + formatDate(x.date),
      });
  return { students, records, people, estimated, allowed, alerts, tests };
}
function calculateSubjectAlerts() {
  const d = db(),
    s = d.subjects.find((s) => s.id === ctx.subjectId);
  return s ? metrics(d, s).alerts : [];
}
