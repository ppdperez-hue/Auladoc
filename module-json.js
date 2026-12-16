'use strict';
const moduleFields = [
  'name',
  'dni',
  'legajo',
  'apellido',
  'nombre',
  'email',
  'phone',
  'observations',
  'condition',
];
function packModule(kind, d = db()) {
  const rows = d[kind].filter((r) => r.subjectId === ctx.subjectId);
  // Una planilla de notas o asistencia no necesita teléfonos, comunicaciones ni actuaciones.
  const ids = new Set();
  if (kind === 'grades') for (const row of rows) ids.add(row.studentId);
  if (kind === 'attendance')
    for (const row of rows) for (const id of Object.keys(row.attendance)) ids.add(id);
  const students = d.students
    .filter((x) => x.subjectId === ctx.subjectId && ids.has(x.id))
    .map(({ id, name, dni, legajo }) => ({ id, name, dni, legajo }));
  const doc = { app: 'AulaDoc-module', kind, rows, students };
  if (kind === 'topics')
    doc.units = d.units
      .filter((u) => u.subjectId === ctx.subjectId)
      .map(({ id, title }) => ({ id, title }));
  return doc;
}
function moduleIdentities(rows, students) {
  const source = new Map(),
    resolved = new Map(),
    taken = new Map();
  for (const st of rows || []) {
    required(
      st && validId(st.id) && !source.has(st.id),
      'Identificador inválido o repetido en el padrón de origen.',
    );
    source.set(st.id, st);
  }
  const indexes = { dni: new Map(), legajo: new Map(), name: new Map() };
  for (const st of students) {
    for (const key of Object.keys(indexes)) {
      const value = studentNorm(st[key]);
      if (value) indexes[key].set(value, indexes[key].has(value) ? null : st);
    }
  }
  return (id) => {
    if (resolved.has(id)) return resolved.get(id);
    const row = source.get(id);
    required(row, 'Identificador de alumno inválido en el archivo.');
    const dni = studentNorm(row.dni),
      code = studentNorm(row.legajo);
    const matches = [];
    for (const [key, val] of [
      ['dni', dni],
      ['legajo', code],
    ]) {
      if (!val || !indexes[key].has(val)) continue;
      const hit = indexes[key].get(val);
      required(hit, 'Hay identificadores repetidos en destino. Revisá el padrón.');
      matches.push(hit);
    }
    const candidate = matches[0] || indexes.name.get(studentNorm(row.name));
    required(
      candidate &&
        matches.every((x) => x.id === candidate.id) &&
        (!dni || !candidate.dni || dni === studentNorm(candidate.dni)) &&
        (!code || !candidate.legajo || code === studentNorm(candidate.legajo)) &&
        (!row.name || studentNorm(row.name) === studentNorm(candidate.name)),
      'Conflicto de identidad. Revisá nombre, DNI y legajo en ambos padrones.',
    );
    required(!taken.has(candidate.id), 'Dos alumnos de origen apuntan al mismo alumno de destino.');
    resolved.set(id, candidate);
    taken.set(candidate.id, id);
    return candidate;
  };
}
function combineModule(kind, p, d) {
  required(
    ['students', 'grades', 'attendance', 'topics'].includes(kind) &&
      p?.app === 'AulaDoc-module' &&
      p.kind === kind &&
      Array.isArray(p.rows),
    'Formato incorrecto.',
  );
  const sid = ctx.subjectId,
    s = subject(d);
  required(s && !s.archived, 'Cursada archivada o no disponible. Revisá la materia.');
  const roster = d.students.filter((x) => x.subjectId === sid);
  const match = moduleIdentities(['grades', 'attendance'].includes(kind) ? p.students : [], roster);
  const byDate = new Map(d.attendance.filter((x) => x.subjectId === sid).map((x) => [x.date, x]));
  const suspended = new Set(excludedDates(s, d));
  const gradeKey = (studentId, title) => JSON.stringify([studentId, title]);
  const notes = new Map(
    d.grades.filter((x) => x.subjectId === sid).map((x) => [gradeKey(x.studentId, x.eval), x]),
  );
  let add = 0,
    skip = 0;
  for (const [position, r] of p.rows.entries()) {
    const x = { id: uid(kind), subjectId: sid };
    try {
      if (kind === 'students') {
        required(textValue(r.name), 'Nombre inválido.');
        for (const k of moduleFields) x[k] = String(r[k] ?? '');
        const prior = roster.filter((y) => studentDuplicate(x, y));
        if (prior.length) {
          const y = prior[0];
          required(
            prior.length === 1 &&
              studentNorm(y.name) === studentNorm(x.name) &&
              (!x.dni || !y.dni || studentNorm(x.dni) === studentNorm(y.dni)) &&
              (!x.legajo || !y.legajo || studentNorm(x.legajo) === studentNorm(y.legajo)),
            'Conflicto de identidad en el padrón.',
          );
          skip++;
          continue;
        }
        roster.push(x);
      } else if (kind === 'grades') {
        const person = match(r.studentId);
        required(
          textValue(r.eval) && Number.isFinite(r.value) && r.value >= 0 && r.value <= scaleMax(s),
          'Nota inválida.',
        );
        const key = gradeKey(person.id, r.eval),
          prior = notes.get(key);
        if (prior) {
          required(prior.value === r.value, 'La nota difiere de la existente. Revisá la grilla.');
          skip++;
          continue;
        }
        Object.assign(x, { studentId: person.id, eval: r.eval, value: r.value });
        for (const key of ['history', 'rubric', 'saved']) if (r[key] != null) x[key] = r[key];
        if (person.marks) person.marks = person.marks.filter((m) => m.name !== r.eval);
        notes.set(key, x);
      } else {
        required(validDate(r.date) && !suspended.has(r.date), 'Fecha inválida o sin cursado.');
        x.date = r.date;
        if (kind === 'attendance') {
          required(
            r.date <= today() &&
              r.attendance &&
              typeof r.attendance === 'object' &&
              !Array.isArray(r.attendance) &&
              Object.keys(r.attendance).length,
            'Asistencia inválida o futura.',
          );
          const prior = byDate.get(r.date);
          x.attendance = prior?.attendance || {};
          for (const [student, value] of Object.entries(r.attendance)) {
            const { id } = match(student);
            required(['P', 'A', 'J', 'T'].includes(value), 'Estado de asistencia inválido.');
            if (Object.hasOwn(x.attendance, id)) {
              required(
                x.attendance[id] === value,
                'La asistencia difiere de la existente. Revisá la lista.',
              );
              skip++;
            } else {
              x.attendance[id] = value;
              add++;
            }
          }
          if (!prior) {
            d.attendance.push(x);
            byDate.set(x.date, x);
          }
          continue;
        }
        required(
          Number.isInteger(r.number) && r.number > 0 && textValue(r.content),
          'Clase inválida.',
        );
        Object.assign(x, {
          number: r.number,
          content: r.content,
          activities: String(r.activities ?? ''),
          hours: r.hours ?? null,
        });
        for (const key of ['resources', 'modality']) if (r[key] != null) x[key] = String(r[key]);
        if (r.unitId) {
          const title = p.units?.find((u) => u.id === r.unitId)?.title;
          const units = d.units.filter((u) => u.subjectId === sid);
          const same = units.find((u) => u.id === r.unitId && (!title || title === u.title));
          const found = same ? [same] : units.filter((u) => u.title === title);
          required(
            found.length === 1,
            'No hay una unidad de planificación inequívoca para la clase. Revisá las unidades antes de importar.',
          );
          x.unitId = found[0].id;
        }
        const prior = d.topics.find(
          (y) => y.subjectId === sid && (y.date === r.date || y.number === r.number),
        );
        if (prior) {
          required(
            [
              'number',
              'date',
              'content',
              'hours',
              'activities',
              'resources',
              'modality',
              'unitId',
            ].every((k) => (prior[k] ?? '') === (x[k] ?? '')),
            'La clase difiere de la existente. Revisá fecha, número y contenidos.',
          );
          skip++;
          continue;
        }
      }
      d[kind].push(x);
      add++;
    } catch (e) {
      throw Error('Registro ' + (position + 1) + ' · ' + e.message);
    }
  }
  validateData(d);
  return { add, skip };
}
function importModule(kind) {
  const sid = ctx.subjectId,
    revision = localStore.info().revision;
  modal(
    'Importar ' + COLLECTIONS[kind].toLocaleLowerCase('es'),
    '<p class="notice">Seleccioná un JSON de este módulo. Se agregan datos nuevos y se omiten duplicados. Una identidad dudosa o un valor distinto detiene toda la importación. Para trasladar historiales completos usá Respaldar materia.</p><div class="field"><label for="moduleFile">Archivo JSON</label><input type="file" id="moduleFile" accept=".json" required></div>',
    async () => {
      const f = $('#moduleFile').files[0];
      required(f && f.size <= 5000000, 'Archivo inválido o demasiado grande.');
      const raw = await f.text();
      required(
        sid === ctx.subjectId &&
          revision === localStore.info().revision &&
          !localStore.info().stale,
        'Los datos cambiaron. Volvé a abrir la importación.',
      );
      let payload;
      try {
        payload = JSON.parse(raw);
      } catch {
        throw Error('No se pudo leer el archivo JSON.');
      }
      const d = db(),
        { add, skip } = combineModule(kind, payload, d);
      if (
        !confirm(
          'Se agregarán ' + add + ' registros y se omitirán ' + skip + ' duplicados. ¿Confirmar?',
        )
      )
        return;
      if (add) await commit(d, 'Importación JSON');
      closeDialog();
      ctx.attendanceDraft = {};
      subjectView();
      toast(add + ' importados, ' + skip + ' omitidos');
    },
  );
}
