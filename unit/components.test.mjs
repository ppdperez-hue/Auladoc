import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inventory, verifyVendor, verifyPolicy } from '../scripts/components.mjs';
test('el inventario distingue la biblioteca local de las herramientas y comprueba integridad', () => {
  verifyPolicy();
  const app = inventory();
  assert.deepEqual(
    app.components
      .filter((c) => c.scope === 'required')
      .map((c) => [c.name, c.licenses[0].license.id])
      .sort(),
    [
      ['@fontsource-variable/inter', 'OFL-1.1'],
      ['@fontsource-variable/manrope', 'OFL-1.1'],
      ['SheetJS Community Edition', 'Apache-2.0'],
    ],
  );
  assert.equal(
    app.components.filter((c) => c.scope === 'excluded').length,
    Object.keys(JSON.parse(readFileSync('package-lock.json')).packages).length - 1,
  );
  const xls = readFileSync('vendor/xlsx.full.min.js'),
    license = readFileSync('vendor/LICENSE');
  assert.doesNotThrow(() => verifyVendor(xls, license));
  assert.throws(() => verifyVendor(xls.subarray(0, -1), license), /SheetJS/);
  assert.throws(() => verifyVendor(xls, license.subarray(0, -1)), /licencia/);
});
