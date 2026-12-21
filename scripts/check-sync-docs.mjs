// Comprobaciones locales del anexo. No requiere instalar el SDK ni iniciar el emulador.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const get = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const matrix = get('docs/registro-sincronizacion.md');
const lines = matrix.split('\n').filter((line) => line.startsWith('| S'));
const counts = new Map();
for (const line of lines) {
  const match = line.match(/^\| S(\d{2})\.(\d{2}) \| [^|]+ \| ([VENCDFB]) \| [^|]+ \|$/);
  assert.ok(match, line);
  const [, s, i] = match;
  assert.equal(Number(i), (counts.get(s) || 0) + 1, 'Secuencia en S' + s);
  counts.set(s, Number(i));
}
assert.deepEqual(
  [...counts.keys()],
  Array.from({ length: 29 }, (_, i) => String(i + 1).padStart(2, '0')),
);
assert.equal(lines.length, 384);
for (const key of 'VENCDFB') {
  const total = matrix.split('\n').find((line) => line.startsWith('| ' + key + ' · '));
  assert.ok(total, key);
  assert.equal(
    Number(total.split('|')[2]),
    lines.filter((row) => row.split('|')[3].trim() === key).length,
    key,
  );
}
assert.equal(counts.get('21'), 18);
for (const name of ['manual-sync.md', 'informe-sync.md', 'registro-sincronizacion.md']) {
  for (const [, href] of get('docs/' + name).matchAll(/\]\(([^)]+)\)/g)) {
    if (/^https?:/.test(href)) continue;
    assert.ok(existsSync(new URL('../docs/' + href.split('#')[0], import.meta.url)), href);
  }
}
const sbom = JSON.parse(get('docs/sync-lab.cdx.json'));
const lock = JSON.parse(get('sync/lab/package-lock.json'));
const refs = new Map();
for (const [key, pkg] of Object.entries(lock.packages)) {
  if (!key) continue;
  const name = key.split('node_modules/').at(-1);
  assert.ok(pkg.integrity.startsWith('sha512-'));
  assert.equal(new URL(pkg.resolved).hostname, 'registry.npmjs.org');
  const id = name + '@' + pkg.version;
  const digest = Buffer.from(pkg.integrity.slice(7), 'base64').toString('hex');
  if (refs.has(id)) assert.equal(refs.get(id), digest);
  refs.set(id, digest);
}
assert.equal(sbom.components.length, refs.size);
const ids = new Set([sbom.metadata.component['bom-ref']]);
for (const component of sbom.components) {
  const id = component['bom-ref'];
  assert.ok(!ids.has(id) && component.licenses.length > 0);
  assert.equal(component.hashes.find((h) => h.alg === 'SHA-512')?.content, refs.get(id));
  assert.ok(refs.has(id));
  ids.add(id);
}
for (const row of sbom.dependencies) {
  for (const id of [row.ref, ...row.dependsOn]) assert.ok(ids.has(id), id);
}
console.log(
  'Registro S · ' +
    lines.length +
    ' filas en ' +
    counts.size +
    ' secciones. Inventario · ' +
    refs.size +
    ' componentes con integridad comprobada.',
);
