// Los ID de origen conservan su significado. Las referencias no generan otra tarea.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (name) => readFileSync(new URL('../docs/' + name, import.meta.url), 'utf8');
const baseline = [
  15, 22, 13, 17, 14, 20, 20, 13, 14, 14, 14, 12, 13, 13, 4, 11, 13, 9, 7, 17, 14, 15, 22, 14, 10,
  15, 8, 12, 17, 8, 11, 11, 13, 11, 7, 8, 7, 6, 18, 19, 6, 16, 7, 8, 12, 11, 12, 11, 10, 12, 19, 21,
  18,
];
const pad = (x) => String(x).padStart(2, '0');
const percent = (x, n) => ((x / n) * 100).toFixed(1).replace('.', ',') + ' %';
export function verifyPlan(base, add) {
  const initial = new Map(
    [...base.matchAll(/^\| (\d+) \| [^|]+ \| ([VFPBJN]) \|/gm)].map((m) => [m[1], m[2]]),
  );
  assert.equal(initial.size, 600, 'Falta un ID original');
  const counts = Object.fromEntries([...'VIPFBRGO'].map((c) => [c, 0]));
  const sections = new Map(),
    registered = new Map(),
    labels = new Set();
  let current;
  for (const line of add.split('\n')) {
    const title = line.match(/^### (\d+)\. /);
    if (title) {
      current = Number(title[1]);
      assert.equal(current, sections.size + 1, 'Sección desordenada o repetida');
      sections.set(current, 0);
    }
    if (!/^\| A\d/.test(line)) continue;
    const row = line
      .split('|')
      .slice(1, -1)
      .map((x) => x.trim());
    const [id, what, state, ref, note] = row;
    assert(row.length === 5 && row.every(Boolean), 'Fila incompleta ' + id);
    assert(!registered.has(id), 'ID repetido ' + id);
    assert(Object.hasOwn(counts, state), 'Estado desconocido ' + id);
    const index = sections.get(current) + 1;
    assert.equal(id, 'A' + pad(current) + '.' + pad(index), 'ID desplazado en ' + id);
    sections.set(current, index);
    if (ref !== '—') {
      assert(
        initial.has(ref) || registered.has(ref),
        'Referencia sin destino anterior ' + id + ' → ' + ref,
      );
      assert(registered.get(ref) !== 'R', 'Apuntar a la tarea principal, no a otra referencia');
    }
    if (state === 'R') assert.notEqual(ref, '—', 'Referencia sin destino ' + id);
    if ('VIFB'.includes(state))
      assert(
        note.length > 9 && note !== 'Por realizar' && note !== 'Ver estado en destino',
        'Evidencia o motivo insuficiente ' + id,
      );
    if (state === 'O') assert.equal(current, 52, 'Prioridad fuera de su sección');
    if (!'RGO'.includes(state)) {
      const title = what
        .toLocaleLowerCase('es')
        .normalize('NFC')
        .replace(/[. ]+$/, '');
      assert(!labels.has(title), 'Revisar repetición de ' + what);
      labels.add(title);
    }
    registered.set(id, state);
    counts[state]++;
  }
  assert(sections.size >= baseline.length, 'Faltan secciones');
  baseline.forEach((n, i) =>
    assert(sections.get(i + 1) >= n, 'Faltan entradas en la sección ' + (i + 1)),
  );
  assert.equal(counts.O, 20, 'Revisar prioridades');
  for (const [tag, n] of Object.entries(counts)) {
    const label = add.split('\n').find((x) => x.startsWith('| ' + tag + ' |'));
    assert.equal(Number(label?.split('|')[3]), n, 'Corregir recuento de ' + tag);
  }
  const total = registered.size,
    tasks = total - counts.R - counts.G - counts.O;
  const verified = [...initial.values()].filter((x) => x === 'V').length;
  for (const token of [
    total + ' entradas',
    tasks + ' criterios adicionales',
    counts.R + ' referencias',
    counts.O + counts.G + ' reglas y prioridades',
    verified + '/600 verificados (' + percent(verified, 600) + ')',
    counts.V + '/' + tasks + ' (' + percent(counts.V, tasks) + ')',
    '| Ampliación | ' + [counts.V, counts.I, counts.P, counts.F, counts.B].join(' | ') + ' |',
    '(ampliacion.md)',
  ])
    assert(base.includes(token), 'Actualizar registro maestro · ' + token);
  assert(
    add.includes(counts.V + '/' + tasks + ' (' + percent(counts.V, tasks) + ')') &&
      add.includes(total + ' entradas'),
    'Revisar total de la ampliación',
  );
  return { total, tasks, counts };
}
const result = verifyPlan(read('registro-maestro.md'), read('ampliacion.md'));
console.log(
  'Ampliación verificada · ' +
    result.total +
    ' entradas, ' +
    result.tasks +
    ' criterios adicionales, ' +
    result.counts.R +
    ' referencias.',
);
