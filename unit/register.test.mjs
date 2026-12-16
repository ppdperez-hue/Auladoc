import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { verifyPlan } from '../scripts/check-plan.mjs';
const original = readFileSync('docs/registro-maestro.md', 'utf8');
const expansion = readFileSync('docs/ampliacion.md', 'utf8');
test('el plan rechaza entradas repetidas, referencias inexistentes, evidencia ausente y totales inconsistentes', () => {
  const current = verifyPlan(original, expansion);
  assert(current.total >= 684);
  assert.equal(
    current.tasks,
    current.total - current.counts.R - current.counts.G - current.counts.O,
  );
  for (const changed of [
    expansion.replace('| A01.02 |', '| A01.01 |'),
    expansion.replace(
      '| A01.02 | Revisar dev-v070 y sus últimos cambios. | R | 571 |',
      '| A01.02 | Revisar dev-v070 y sus últimos cambios. | R | 65000 |',
    ),
    expansion.replace(/^(\| A01.04 .+? \| V \| [^|]+ \|) [^|\n]+/m, '$1 '),
    expansion.replace(/^(\| V \| [^|]+ \|) \d+/m, '$1 9999'),
  ]) {
    assert.notEqual(changed, expansion);
    assert.throws(() => verifyPlan(original, changed));
  }
  assert.throws(() =>
    verifyPlan(original.replace(/\| Ampliación \| \d+ /, '| Ampliación | 900 '), expansion),
  );
});
