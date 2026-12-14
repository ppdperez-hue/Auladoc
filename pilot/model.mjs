// Entorno sintético efímero. Ninguna importación desde la aplicación docente.
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export function fail(status = 403) {
  throw Object.assign(Error('Operación rechazada'), { status });
}
export function laboratory() {
  const sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync(new URL('schema.sql', import.meta.url), 'utf8'));
  const records = `SELECT e.id, c.name AS materia, e.label AS estudiante, e.situation AS estado, r.value AS nota, COALESCE(r.version,0) AS version, COALESCE(r.deleted,0) AS eliminado FROM enrollment e JOIN courses c ON c.id=e.course LEFT JOIN results r ON r.id=e.id WHERE c.school=?`;
  function view(actor) {
    const user = sql
      .prepare(
        'SELECT m.role, m.school, s.name FROM members m JOIN schools s ON s.id=m.school WHERE m.id=?',
      )
      .get(actor);
    if (!user) fail();
    const { role, school } = user;
    let rows;
    if (role === 'Docente') rows = sql.prepare(records + ' AND c.teacher=?').all(school, actor);
    if (role === 'Estudiante')
      rows = sql
        .prepare('SELECT materia,nota,estado FROM (' + records + ' AND e.pupil=?)')
        .all(school, actor);
    if (role === 'Administrador')
      rows = sql
        .prepare('SELECT role AS rol, COUNT(*) AS cuentas FROM members WHERE school=? GROUP BY role')
        .all(school);
    if (role === 'Bedelía')
      rows = sql.prepare('SELECT materia,estudiante,estado FROM (' + records + ')').all(school);
    if (['Directivo', 'Secretaría'].includes(role))
      rows = sql
        .prepare(
          `SELECT c.career AS carrera,c.name AS materia,COUNT(e.id) AS inscripciones, COUNT(r.value) AS calificadas,COUNT(e.id)-COUNT(r.value) AS faltantes,round(AVG(r.value),2) AS promedio,SUM(e.situation='Baja') AS bajas FROM courses c LEFT JOIN enrollment e ON e.course=c.id LEFT JOIN results r ON r.id=e.id WHERE c.school=? GROUP BY c.id`,
        )
        .all(school);
    if (!rows) fail();
    return { role, school: user.name, rows };
  }
  function apply(actor, change) {
    const { op, id, base, value } = change || {};
    if (
      typeof op !== 'string' ||
      !/^[a-f0-9-]{36}$/.test(op) ||
      typeof id !== 'string' ||
      !Number.isSafeInteger(base) ||
      base < 0 ||
      !(value === null || (Number.isFinite(value) && value >= 0 && value <= 10))
    )
      fail(400);
    const hash = createHash('sha256')
      .update(JSON.stringify([id, base, value]))
      .digest('hex');
    sql.exec('BEGIN IMMEDIATE');
    try {
      const v = view(actor);
      const record = v.role === 'Docente' && v.rows.find((x) => x.id === id);
      if (!record) fail();
      const prior = sql
        .prepare('SELECT version,digest FROM operations WHERE actor=? AND op=?')
        .get(actor, op);
      if (prior && hash !== prior.digest) fail(422);
      let answer;
      if (prior) answer = { ok: true, version: prior.version, repeated: true };
      else if (record.version !== base) answer = { ok: false, conflict: record };
      else {
        const version = base + 1;
        sql
          .prepare(
            'INSERT INTO results VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value, version=excluded.version, deleted=excluded.deleted',
          )
          .run(id, value, version, Number(value === null));
        sql
          .prepare('INSERT INTO operations VALUES (?,?,?,?,?,?)')
          .run(actor, op, id, hash, version, new Date().toISOString());
        answer = { ok: true, version };
      }
      sql.exec('COMMIT');
      return answer;
    } catch (e) {
      sql.exec('ROLLBACK');
      throw e;
    }
  }
  return {
    accounts: sql
      .prepare('SELECT id FROM members')
      .all()
      .map((x) => x.id),
    view,
    apply,
    close: () => sql.close(),
    count: () => sql.prepare('SELECT count(*) AS n FROM operations').get().n,
  };
}
