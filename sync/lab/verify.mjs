// Verificación reproducible sin ejecutar scripts del registro.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
assert.equal(JSON.parse(read('./node_modules/firebase/package.json')).version, '13.5.1');
for (const part of ['app', 'auth', 'firestore-lite']) {
  const name = 'firebase-' + part + '.js';
  const source =
    read('./node_modules/firebase/' + name)
      .replaceAll('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js', './firebase-app.js')
      .split('//# sourceMappingURL=')[0]
      .trimEnd() + '\n';
  assert.equal(read('../' + name), source, 'Cambió ' + name);
}
console.log('Firebase Web 13.5.1 · tres módulos locales coincidentes');
