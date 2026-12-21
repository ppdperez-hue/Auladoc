import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const read = (p) => readFileSync(p, 'utf8');
const src = read('sw.js'),
  list = [...src.match(/const CORE = \[(.*?)\];/s)[1].matchAll(/['"]\.\/([^'"]+)['"]/g)].map(
    (m) => m[1],
  );
const hash = createHash('sha256').update(src.replace(/const VERSION = '[^']+';/, ''));
for (const file of [...list, 'sw.js']) {
  if (file !== 'sw.js') hash.update(file).update(readFileSync(file));
  if (file.endsWith('.js')) execFileSync(process.execPath, ['--check', file]);
}
for (const [, path] of read('index.html').matchAll(/(?:src|href)="([^"#]+)"/g))
  assert(list.includes(path), 'Recurso fuera de caché ' + path);
for (const icon of JSON.parse(read('manifest.webmanifest')).icons) {
  assert(list.includes(icon.src));
  if (icon.type === 'image/png') {
    const buf = readFileSync(icon.src);
    assert.equal(buf.readUInt32BE(16) + 'x' + buf.readUInt32BE(20), icon.sizes);
  }
}
const version = hash.digest('hex').slice(0, 20);
const expected = src.replace(/const VERSION = '[^']+';/, "const VERSION = '" + version + "';");
if (process.argv.includes('--write')) writeFileSync('sw.js', expected);
else assert(src === expected, 'Regenerá la versión de caché con node scripts/check.mjs --write');
console.log('Sintaxis, manifiesto y ' + list.length + ' recursos locales verificados · ' + version);

// El registro conserva los números del plan que usa el docente para la aceptación.
const register = read('docs/registro-maestro.md');
const rows = Array.from(register.matchAll(/^\| (\d+) \| [^|]+ \| ([VFPBJN]) \| [^|]+ \|$/gm));
assert.deepEqual(
  rows.map((x) => Number(x[1])),
  Array.from({ length: 600 }, (_, i) => i + 1),
  'Registro maestro incompleto o fuera de orden',
);
for (const key of 'VFPBJN') {
  const line = register.split('\n').find((s) => s.startsWith('| ' + key + ' |'));
  assert(line, 'Falta la categoría ' + key);
  assert.equal(
    Number(line.split('|')[3]),
    rows.filter((x) => x[2] === key).length,
    'Revisar el total de ' + key,
  );
}
console.log('Registro verificado · 600 identificadores únicos y totales por estado');

execFileSync(process.execPath, ['scripts/components.mjs'], { stdio: 'inherit' });
execFileSync(process.execPath, ['scripts/check-plan.mjs'], { stdio: 'inherit' });
execFileSync(process.execPath, ['scripts/check-sync-docs.mjs'], { stdio: 'inherit' });
