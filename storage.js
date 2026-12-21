'use strict';
// Una transacción por operación. La interfaz sólo ve la revisión confirmada.
const retention = (d) =>
  Number.isInteger(d.preferences?.days) && d.preferences.days >= 1 && d.preferences.days <= 90
    ? d.preferences.days
    : 14;
const DB_KEY = 'auladoc_v061';
const COLLECTIONS = {
  institutions: 'Instituciones',
  subjects: 'Materias',
  students: 'Alumnos',
  attendance: 'Asistencias',
  grades: 'Calificaciones',
  topics: 'Libro de temas',
  holidays: 'Excepciones',
  events: 'Eventos',
  tasks: 'Tareas',
  workSlots: 'Horarios',
  units: 'Planificación',
  messages: 'Comunicaciones',
};
const emptyDB = () => ({
  version: 61,
  ...Object.fromEntries(Object.keys(COLLECTIONS).map((k) => [k, []])),
});
const cloneData = (x) => JSON.parse(JSON.stringify(x));
const required = (ok, message) => {
  if (!ok) throw Error(message);
};
const textValue = (x) => typeof x === 'string' && x.trim().length > 0;
function validDate(x) {
  if (typeof x !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(x)) return false;
  const day = new Date(x + 'T00:00:00Z');
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === x;
}
function validRecess(e) {
  if (!e.recessEnd) return true;
  return (
    e.type === 'Receso' &&
    validDate(e.recessEnd) &&
    e.date <= e.recessEnd &&
    (e.date === e.recessEnd || !e.time) &&
    e.recessEnd < '9999-12-31' &&
    Date.parse(e.recessEnd) - Date.parse(e.date) <= 365 * 86400000
  );
}
function validId(x) {
  return typeof x === 'string' && /^[\w.-]{1,160}$/.test(x) && !Object.hasOwn(Object.prototype, x);
}
function validateData(d) {
  required(
    d &&
      typeof d === 'object' &&
      !Array.isArray(d) &&
      Array.isArray(d.institutions) &&
      Array.isArray(d.subjects),
    'Faltan instituciones o materias en la copia',
  );
  required(
    d.version == null || [5, 61, 63, 70].includes(Number(d.version)),
    'Versión de datos incompatible',
  );
  required(
    !d.alertReviews ||
      (Array.isArray(d.alertReviews) &&
        d.alertReviews.every(
          (r) =>
            r &&
            typeof r.at === 'string' &&
            Array.isArray(r.rows) &&
            r.rows.every((x) => x && textValue(x.message)),
        )),
    'Historial de alertas inválido',
  );
  const keys = {};
  for (const [key, label] of Object.entries(COLLECTIONS)) {
    const rows = d[key];
    required(Array.isArray(rows), 'Revisá el módulo ' + label);
    const ids = (keys[key] = new Map());
    for (const x of rows) {
      required(
        x && validId(x.id) && !ids.has(x.id),
        'Identificador ausente, inválido o repetido en ' + label,
      );
      ids.set(x.id, x);
      if (
        ['students', 'grades', 'attendance', 'holidays', 'topics', 'units', 'messages'].includes(
          key,
        )
      )
        required(keys.subjects.has(x.subjectId), label + ' sin materia asociada');
      if (['attendance', 'topics', 'holidays', 'events'].includes(key))
        required(validDate(x.date), 'Fecha inválida en ' + label);
      if (['institutions', 'subjects', 'students'].includes(key))
        required(textValue(x.name), 'Falta un nombre en ' + label);
      if (key === 'institutions') validateCampuses(x);
      if (key === 'subjects') {
        if (x.campusId)
          required(
            keys.institutions.get(x.institutionId)?.campuses?.some((c) => c.id === x.campusId),
            'La sede no corresponde a la institución de la materia.',
          );
        const rules = x.alertRules || {};
        required(
          rules.maximum == null ||
            (Number.isFinite(rules.maximum) && rules.maximum > 0 && rules.maximum <= 1000),
          'Escala inválida',
        );
        required(
          rules.qualitative == null ||
            (Array.isArray(rules.qualitative) && rules.qualitative.every(textValue)),
          'Escala cualitativa inválida',
        );
        required(
          rules.attendanceBasis == null || ['course', 'enrollment'].includes(rules.attendanceBasis),
          'Base de asistencia inválida',
        );
        required(
          ['late', 'justified'].every((k) => rules[k] == null || [0, 0.5, 1].includes(rules[k])),
          'Crédito inválido',
        );
        required(
          !x.periodMinutes || (Number.isFinite(x.periodMinutes) && x.periodMinutes > 0),
          'Duración de clase inválida',
        );
        required(keys.institutions.has(x.institutionId), 'Materia sin institución');
        required(
          [x.start, x.end].every(validDate) &&
            x.end >= x.start &&
            Number(x.end.slice(0, 4)) - Number(x.start.slice(0, 4)) <= 20,
          'Período de materia inválido',
        );
        required(
          Array.isArray(x.weekdays) &&
            x.weekdays.every((n) => Number.isInteger(n) && n >= 0 && n <= 6),
          'Días de cursada inválidos',
        );
        required(
          typeof x.minAttendance === 'number' && x.minAttendance >= 0 && x.minAttendance <= 100,
          'Porcentaje de asistencia inválido',
        );
        const docs = x.documents ?? [],
          ev = x.evaluations ?? [];
        required(
          Array.isArray(docs) &&
            docs.every((a) => validId(a.id) && textValue(a.title)) &&
            new Set(docs.map((a) => a.id)).size === docs.length,
          'Enlace inválido o duplicado',
        );
        required(
          Array.isArray(ev) &&
            ev.every(
              (a) =>
                textValue(a.name) &&
                (!a.rubric || (Array.isArray(a.rubric) && a.rubric.every(textValue))) &&
                (!a.parent || ev.some((e) => e.name === a.parent && !e.parent)) &&
                (a.weight == null || (Number.isFinite(a.weight) && a.weight >= 0)),
            ) &&
            new Set(ev.map((a) => a.name)).size === ev.length,
          'Evaluación inválida o repetida',
        );
        if (x.alertRules?.panelLimits != null) validatePanel(x.alertRules.panelLimits);
        for (const [k, v] of Object.entries(x.alertRules || {})) {
          if (
            [
              'gradeWarning',
              'gradeCritical',
              'attendanceWarningMargin',
              'consecutiveAbsences',
              'pass',
              'promotion',
              'minGrades',
              'late',
              'justified',
            ].includes(k)
          )
            required(Number.isFinite(v) && v >= 0, 'Regla académica inválida');
        }
      }
      if (key === 'students') {
        validateSittings(x);
        required(
          !x.marks ||
            (Array.isArray(x.marks) &&
              x.marks.every((m) => m && textValue(m.name) && textValue(m.status))),
          'Estado de evaluación inválido',
        );
        required(
          (!x.enrolled || validDate(x.enrolled)) &&
            ['movements', 'notes', 'conditionLog'].every(
              (k) =>
                x[k] == null || (Array.isArray(x[k]) && x[k].every((y) => y && validDate(y.date))),
            ),
          'Historial de alumno inválido',
        );
      }
      if (key === 'students')
        required(!x.apellido || typeof x.apellido === 'string', 'Apellido inválido');
      if (key === 'grades')
        required(
          keys.students.get(x.studentId)?.subjectId === x.subjectId &&
            textValue(x.eval) &&
            Number.isFinite(x.value) &&
            x.value >= 0 &&
            x.value <= scaleMax(keys.subjects.get(x.subjectId)),
          'Nota inválida o alumno ajeno a la materia',
        );
      if (key === 'grades')
        required(
          (!x.rubric ||
            (Array.isArray(x.rubric) &&
              x.rubric.every((z) => z && textValue(z.label) && Number.isFinite(z.value)))) &&
            (!x.history ||
              (Array.isArray(x.history) &&
                x.history.every((z) => z && validDate(z.date) && Number.isFinite(z.value)))),
          'Detalle de nota inválido',
        );
      if (key === 'attendance')
        required(
          x.attendance &&
            typeof x.attendance === 'object' &&
            !Array.isArray(x.attendance) &&
            Object.entries(x.attendance).every(
              ([id, v]) =>
                keys.students.get(id)?.subjectId === x.subjectId &&
                ['P', 'A', 'J', 'T'].includes(v),
            ),
          'Asistencia o alumno inválido',
        );
      if (key === 'topics')
        required(
          Number.isInteger(x.number) &&
            x.number > 0 &&
            textValue(x.content) &&
            (x.hours == null || (Number.isFinite(x.hours) && x.hours >= 0)),
          'Clase inválida',
        );
      if (key === 'units')
        required(
          textValue(x.title) &&
            Number.isFinite(x.hours) &&
            x.hours >= 0 &&
            (!x.due || validDate(x.due)) &&
            (!x.plannedStart || (validDate(x.plannedStart) && x.due && x.plannedStart <= x.due)),
          'Unidad inválida. Revisá las horas y el intervalo previsto.',
        );
      if (key === 'messages')
        required(
          (!x.date || validDate(x.date)) &&
            textValue(x.title) &&
            textValue(x.body) &&
            (!x.studentId || keys.students.get(x.studentId)?.subjectId === x.subjectId),
          'Destinatario inválido',
        );
      if (key === 'events')
        required(
          textValue(x.title) &&
            validRecess(x) &&
            ['all', 'institutions', 'subjects'].includes(x.scope) &&
            Array.isArray(x.targets) &&
            x.targets.every(validId) &&
            (!x.time || /^\d\d:\d\d$/.test(x.time)) &&
            (!x.reminders || (Array.isArray(x.reminders) && x.reminders.every(Number.isInteger))),
          'Evento inválido',
        );
      if (key === 'tasks')
        required(textValue(x.title) && (!x.due || validDate(x.due)), 'Tarea inválida');
      if (key === 'workSlots') validateMoves(x, d);
      if (key === 'workSlots')
        required(
          [x.start, x.end].every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)) &&
            x.start < x.end &&
            Number.isInteger(x.day) &&
            x.day >= 1 &&
            x.day <= 7 &&
            (!x.validFrom || validDate(x.validFrom)) &&
            (!x.validTo || validDate(x.validTo)),
          'Horario inválido',
        );
    }
  }
  for (const e of d.events) {
    if (e.recessEnd && e.cancel)
      required(
        !recessConflicts(e, d).length,
        'Receso superpuesto con asistencia o clases registradas',
      );
  }
  for (const [k, field] of [
    ['attendance', (x) => x.date],
    ['grades', (x) => [x.studentId, x.eval]],
    ['topics', (x) => x.number],
    ['topics', (x) => x.date],
  ]) {
    required(
      new Set(d[k].map((x) => JSON.stringify([x.subjectId, field(x)]))).size === d[k].length,
      'Hay registros repetidos en ' + COLLECTIONS[k],
    );
  }
  return d;
}
function parseDB(raw) {
  const value = JSON.parse(raw);
  required(
    value && Array.isArray(value.institutions) && Array.isArray(value.subjects),
    'La copia no contiene datos de AulaDoc',
  );
  if (!('units' in value))
    value.units = value.subjects.flatMap((s) =>
      (s.plan || []).map((u) => ({
        ...u,
        subjectId: s.id,
        content: u.contents || '',
        status: u.status === 'En desarrollo' ? 'En curso' : u.status,
      })),
    );
  const d = validateData({ ...emptyDB(), ...value });
  d.version = 61;
  return d;
}
function changes(before, after) {
  const edits = [];
  for (const k of Object.keys(COLLECTIONS)) {
    const a = new Map(before[k].map((x) => [x.id, x])),
      b = new Map(after[k].map((x) => [x.id, x]));
    for (const id of new Set([...a.keys(), ...b.keys()])) {
      const old = a.get(id),
        next = b.get(id);
      if (JSON.stringify(old) !== JSON.stringify(next)) edits.push({ k, id, old, next });
    }
  }
  return edits;
}
// El cierre protege los dos extremos de un cambio, incluso si se conserva una copia previa.
function protectArchives(before, edits, reopen = false) {
  const closed = before.subjects.filter((s) => s.archived);
  if (!closed.length) return;
  const ids = new Map(closed.map((s) => [s.id, s]));
  const blocked = (s) => {
    throw Error(
      'Cursada archivada · ' +
        s.name +
        '. Reabrila en Ciclos lectivos antes de modificar su historial.',
    );
  };
  // La agenda global puede cambiar el libro automático sin tocar una fila de la materia.
  function suspension(event, s) {
    if (
      !event?.cancel ||
      !applies(event, s) ||
      event.date > s.end ||
      (event.recessEnd || event.date) < s.start
    )
      return '';
    const days = eventDates(event).filter((day) => scheduled(s, day));
    return days.length ? JSON.stringify([event.title, days]) : '';
  }
  for (const { k, id, old, next } of edits) {
    if (k === 'events') {
      for (const s of closed) if (suspension(old, s) !== suspension(next, s)) blocked(s);
    } else if (k === 'subjects') {
      if (!ids.has(id)) continue;
      if (reopen && next?.archived === false) {
        const { archived, archiveLog, ...previous } = old;
        const { archived: flag, archiveLog: log, ...rest } = next;
        if (
          JSON.stringify(previous) === JSON.stringify(rest) &&
          Array.isArray(log) &&
          log.at(-1)?.closed === false &&
          JSON.stringify(log.slice(0, -1)) === JSON.stringify(archiveLog || [])
        )
          continue;
      }
      blocked(ids.get(id));
    } else {
      const locked = ids.get(old?.subjectId) || ids.get(next?.subjectId);
      if (locked) blocked(locked);
    }
  }
}
// También reconoce grupos de la RC2 anterior, sin reescribir la base.
function protectedGroup(group) {
  return group.edits?.some(
    ({ k, old, next }) =>
      old &&
      !next &&
      (['students', 'grades', 'attendance'].includes(k) || (k === 'messages' && old.studentId)),
  );
}
// La restauración selectiva sólo toca las filas del grupo y nunca reemplaza una edición posterior.
function mergeDeleted(group, d) {
  for (const { k, id, old, next } of group.edits) {
    const pos = d[k].findIndex((x) => x.id === id),
      current = d[k][pos];
    if (JSON.stringify(current) === JSON.stringify(old)) continue;
    if (
      k === 'attendance' &&
      next &&
      current &&
      current.date === old.date &&
      current.subjectId === old.subjectId
    ) {
      for (const [student, status] of Object.entries(old.attendance)) {
        if (Object.hasOwn(next.attendance, student)) continue;
        required(!Object.hasOwn(current.attendance, student), 'La asistencia ya fue modificada');
        current.attendance[student] = status;
      }
      continue;
    }
    required(
      JSON.stringify(current) === JSON.stringify(next),
      'Hay cambios posteriores en ' + COLLECTIONS[k] + '. Revisá el respaldo sin sobrescribirlos.',
    );
    if (old && pos < 0) d[k].push(old);
    else if (old) d[k][pos] = old;
    else if (pos >= 0) d[k].splice(pos, 1);
  }
  return validateData(d);
}
const localStore = (() => {
  // Sólo se instala en el laboratorio explícito de desarrollo, nunca en la PWA normal.
  let syncHook;
  const inbound = Symbol('plan validado');
  const stores = ['state', 'backups', 'history', 'trash', 'outbox', 'records'];
  let conn,
    current,
    busy = false,
    stale = false,
    channel,
    failedRaw = null;
  function projection(kind, x, rev) {
    return {
      id: [kind, x.id],
      kind,
      rev,
      subjectId: x.subjectId || '',
      studentId: x.studentId || '',
      date: x.date || '',
      record: x,
    };
  }
  function query(kind, subjectId, from = '', to = '9999-12-31') {
    return transaction(['records'], 'readonly', (get, step, done) => {
      get('records')
        .index('byDate')
        .getAll(IDBKeyRange.bound([kind, subjectId, from], [kind, subjectId, to])).onsuccess = step(
        (rows) => done(rows.filter(Boolean).map((r) => r.record)),
      );
    });
  }
  const pending = () => busy;
  const info = () => ({ revision: current?.rev ?? 0, ready: !!current, stale, busy });
  function connect() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('AulaDocLocal', 2);
      req.onupgradeneeded = () => {
        const c = req.result;
        for (const n of stores)
          if (!c.objectStoreNames.contains(n)) c.createObjectStore(n, { keyPath: 'id' });
        const rows = req.transaction.objectStore('records');
        rows.createIndex('bySubject', ['kind', 'subjectId']);
        rows.createIndex('byPerson', ['kind', 'studentId']);
        rows.createIndex('byDate', ['kind', 'subjectId', 'date']);
        // En v1 ya existía el documento principal. Se conserva intacto si aborta la actualización.
        const q = req.transaction.objectStore('state').get('main');
        q.onsuccess = () => {
          if (!q.result) return;
          let parsed;
          try {
            parsed = parseDB(q.result.raw);
          } catch {
            return;
          }
          for (const k of Object.keys(COLLECTIONS))
            for (const x of parsed[k]) rows.put(projection(k, x, q.result.rev));
        };
      };
      req.onblocked = () => reject(Error('Cerrá las otras pestañas de AulaDoc.'));
      req.onerror = () => reject(req.error);
      req.onsuccess = () => {
        conn = req.result;
        conn.onversionchange = () => {
          conn.close();
          warnStale();
        };
        resolve();
      };
    });
  }
  function warnStale() {
    stale = true;
    const el = document.getElementById('dataNotice');
    el.hidden = false;
    el.textContent = 'Hay otra revisión. Para evitar sobrescribir datos, recargá antes de editar.';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ghost';
    b.textContent = 'Recargar';
    b.onclick = () => location.reload();
    el.append(b);
  }
  function transaction(names, mode, act) {
    return new Promise((resolve, reject) => {
      const tx = conn.transaction(names, mode);
      let result, problem;
      const abort = (e) => {
        problem = e;
        tx.abort();
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(problem || tx.error || Error('Transacción interrumpida'));
      const get = (name) => tx.objectStore(name);
      const step = (fn) => (e) => {
        try {
          fn(e.target.result);
        } catch (err) {
          abort(err);
        }
      };
      try {
        act(get, step, (v) => (result = v));
      } catch (e) {
        abort(e);
      }
    });
  }
  const read = (name, id) =>
    transaction([name], 'readonly', (get, step, done) => {
      const s = get(name);
      (id === undefined ? s.getAll() : s.get(id)).onsuccess = step((value) =>
        done(id === undefined ? value.filter((row) => row != null) : value),
      );
    });
  function prune(store, prefix, max, step) {
    const request = store.getAllKeys(IDBKeyRange.bound(prefix, prefix + '\uffff'));
    request.onsuccess = step((keys) => {
      for (const key of keys.slice(0, -max)) store.delete(key);
    });
  }
  function trimTrash(store, step) {
    // Solo inspeccionar los grupos que podrían exceder el límite ordinario.
    store.count().onsuccess = step((total) => {
      if (total <= 100) return;
      let ordinary = 0;
      store.openCursor(null, 'prev').onsuccess = step((cursor) => {
        if (!cursor) return;
        if (!protectedGroup(cursor.value) && ++ordinary > 100) cursor.delete();
        cursor.continue();
      });
    });
  }
  function write(raw, reason, options = {}) {
    const at = new Date().toISOString(),
      base = current?.rev || 0;
    const rev = base + 1,
      id = String(rev).padStart(14, '0');
    const row = { id: 'main', rev, raw, at, device: current?.device || uid('device'), schema: 2 };
    const data = JSON.parse(raw),
      days = retention(data);
    const before = current && !options.repair ? JSON.parse(current.raw) : null;
    const edits = before ? changes(before, data) : [];
    if (before && !options.replaceAll && !options.upgrade)
      protectArchives(before, edits, options.reopen);
    const removed = edits.filter((x) => !x.next);
    const docRemoved = edits.some(
      (x) =>
        x.k === 'subjects' &&
        x.next &&
        x.old &&
        (x.old.documents || []).some((y) => !x.next.documents?.some((z) => y.id === z.id)),
    );
    const details = Object.keys(COLLECTIONS).flatMap((k) => {
      const list = edits.filter((e) => e.k === k);
      if (!list.length) return [];
      return [
        COLLECTIONS[k] +
          ' (+' +
          list.filter((e) => !e.old).length +
          ' / ~' +
          list.filter((e) => e.old && e.next).length +
          ' / −' +
          list.filter((e) => !e.next).length +
          ')',
      ];
    });
    return transaction(stores, 'readwrite', (get, step, done) => {
      const state = get('state'),
        backups = get('backups');
      state.get('main').onsuccess = step((previous) => {
        if ((previous?.rev ?? 0) !== base || previous?.raw !== current?.raw) {
          warnStale();
          throw Error('Otra pestaña guardó cambios. Recargá para continuar.');
        }
        state.put(row);
        const records = get('records');
        if (!current || options.repair || current.schema !== 2) {
          records.clear();
          for (const k of Object.keys(COLLECTIONS))
            for (const x of data[k]) records.put(projection(k, x, rev));
        } else
          for (const e of edits) {
            if (e.next) records.put(projection(e.k, e.next, rev));
            else records.delete([e.k, e.id]);
          }
        if (previous) {
          backups.put({ id: 'previous', at, raw: previous.raw });
          if (options.snapshot) {
            backups.put({ id: 'before-' + id, at, raw: previous.raw });
            prune(backups, 'before-', 10, step);
          }
        } else {
          backups.put({ id: 'initial', at, raw });
          if (options.legacyPrevious)
            backups.put({ id: 'previous', at, raw: options.legacyPrevious });
        }
        backups.put({ id: 'day-' + today(), at, raw });
        prune(backups, 'day-', days, step);
        if ((removed.length || docRemoved) && !options.snapshot && !options.recover) {
          get('trash').put({ id, at, reason, details, edits });
          trimTrash(get('trash'), step);
        }
        if (options.recover) get('trash').delete(options.recover);
        const audit = get('history');
        audit.put({
          id,
          at,
          reason,
          details,
          rev,
          items: edits.slice(0, 50).map((e) => ({
            kind: e.k,
            id: e.id,
            verb: !e.old ? 'Alta' : !e.next ? 'Baja' : 'Modificación',
            fields: Object.keys({ ...e.old, ...e.next }).filter(
              (k) => JSON.stringify(e.old?.[k]) !== JSON.stringify(e.next?.[k]),
            ),
          })),
          total: edits.length,
        });
        prune(audit, '', 1000, step);
        // El cifrado termina antes de abrir la transacción. Aquí sólo quedan operaciones IDB.
        const box = get('outbox');
        box.get('sync:meta').onsuccess = step((meta) => {
          if (options.plan) options.plan(box, meta);
          else required(!meta, 'Desbloqueá el perfil de sincronización antes de guardar.');
        });

        state.get('main').onsuccess = step((saved) => {
          required(saved.raw === raw && saved.rev === rev, 'No se verificó la escritura');
          done(saved);
        });
      });
    });
  }
  async function init() {
    await connect();
    const row = await read('state', 'main');
    let initial;
    if (row) {
      current = row;
      failedRaw = row.raw;
      required([1, 2].includes(row.schema), 'Se necesita una versión más nueva');
      initial = parseDB(row.raw);
      const normalized = JSON.stringify(initial);
      if (row.schema === 1 || normalized !== row.raw)
        current = await write(normalized, 'Actualización de esquema', {
          snapshot: true,
          upgrade: true,
        });
    } else {
      const raw = localStorage.getItem(DB_KEY) ?? localStorage.getItem('auladoc_v05');
      failedRaw = raw;
      required(
        !localStorage.getItem('auladoc_idb_ready'),
        'No se encontró la base migrada. Recuperá un respaldo para evitar volver a una copia antigua.',
      );
      initial = raw === null ? emptyDB() : parseDB(raw);
      current = await write(JSON.stringify(initial), raw === null ? 'Inicio' : 'Migración local', {
        legacyPrevious: localStorage.getItem(DB_KEY + '_previous'),
      });
      const verified = await read('state', 'main');
      required(verified.raw === current.raw, 'No se pudo comprobar la migración');
    }
    failedRaw = null;
    try {
      localStorage.setItem('auladoc_idb_ready', '1');
    } catch {}
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel('AulaDocLocal:rev');
      channel.onmessage = (e) => {
        if (e.data > current.rev && !busy) warnStale();
      };
    }
    return initial;
  }
  function copy() {
    return JSON.parse(current.raw);
  }
  async function save(d, reason, options = {}) {
    required(
      !busy && !stale,
      'Esperá a que termine el guardado o recargá si hay cambios en otra pestaña.',
    );
    required(
      !current || [1, 2].includes(current.schema),
      'El esquema es de otra versión. Conservá la base y abrí una edición compatible.',
    );
    const raw = JSON.stringify(validateData(d));
    if (raw === current?.raw && !options.recover && !options.repair && !options[inbound]) return;
    busy = true;
    document.body.setAttribute('aria-busy', 'true');
    try {
      let plan = options[inbound];
      if (syncHook && !plan) {
        required(
          !options.replaceAll && !options.repair,
          'Restaurá en un perfil local independiente.',
        );
        plan = await syncHook.prepare(changes(copy(), JSON.parse(raw)));
      }
      current = await write(raw, reason, {
        plan,
        repair: options.repair,
        recover: options.recover,
        reopen: options.reopen,
        snapshot: options.snapshot,
        replaceAll: options.replaceAll === true && options.snapshot === true,
      });
      channel?.postMessage(current.rev);
    } catch (err) {
      const msg =
        err?.name === 'QuotaExceededError'
          ? 'Espacio insuficiente. Exportá una copia y liberá espacio.'
          : err.message;
      const el = document.getElementById('dataNotice');
      if (!stale) {
        el.hidden = false;
        el.textContent = 'No se guardó. ' + msg;
      }
      throw Error('No se guardó. ' + msg);
    } finally {
      busy = false;
      document.body.removeAttribute('aria-busy');
    }
  }
  async function snapshot(label) {
    required(current && !busy && !stale, 'Esperá a que se guarden los cambios.');
    await transaction(['backups'], 'readwrite', (get, step) => {
      const b = get('backups');
      b.put({ id: 'manual-' + Date.now(), raw: current.raw, at: new Date().toISOString(), label });
      prune(b, 'manual-', 10, step);
    });
  }
  function bindLab(hook) {
    required(
      location.hostname === '127.0.0.1' &&
        document.querySelector('meta[name="auladoc-lab"]') &&
        current &&
        !busy &&
        !stale &&
        !syncHook,
      'Laboratorio local no disponible.',
    );
    syncHook = hook;
    const check = () => required(hook === syncHook && !stale, 'Perfil cerrado o desactualizado.');
    return {
      initial: () => changes(emptyDB(), copy()),
      getMeta: () => read('outbox', 'sync:meta'),
      rows: () => read('outbox'),
      change(plan, revision) {
        check();
        return transaction(['state', 'outbox'], 'readwrite', (get, step) => {
          const box = get('outbox');
          get('state').get('main').onsuccess = step((saved) => {
            required(
              saved.rev === revision && saved.rev === current.rev,
              'Recargá la revisión local.',
            );
            box.get('sync:meta').onsuccess = step((meta) => {
              check();
              plan(box, meta);
            });
          });
        });
      },
      receive(data, plan, revision) {
        check();
        required(revision === current.rev, 'Revisión local desactualizada.');
        return save(data, 'Sincronización de prueba', { [inbound]: plan, snapshot: true });
      },
      detach() {
        if (syncHook === hook) syncHook = undefined;
      },
    };
  }
  return {
    init,
    query,
    copy,
    save,
    read,
    snapshot,
    info,
    pending,
    bindLab,
    original: () => failedRaw,
  };
})();
function db() {
  return localStore.copy();
}
async function commit(d, reason = 'Edición', options) {
  await localStore.save(d, reason, options);
}
async function mutate(fn, reason) {
  const d = db();
  fn(d);
  await commit(d, reason);
  return d;
}
window.addEventListener('beforeunload', (e) => {
  if (localStore.pending()) {
    e.preventDefault();
    e.returnValue = '';
  }
});
