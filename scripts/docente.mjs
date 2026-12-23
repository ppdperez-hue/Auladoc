// Construir en una carpeta vacía. La distribución excluye ensayo, bases y registros.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
export function buildPersonal(destination) {
  assert(destination, 'Elegí una carpeta vacía para la distribución docente.');
  const out = resolve(destination);
  mkdirSync(out, { recursive: true });
  assert(!readdirSync(out).length, 'La carpeta debe estar vacía.');
  const sw = readFileSync(resolve(root, 'sw.js'), 'utf8');
  const version = /const VERSION = '([a-f0-9]{20})';/;
  const hash = createHash('sha256').update(sw.replace(version, ''));
  const files = [...sw.match(/const CORE = \[(.*?)\];/s)[1].matchAll(/['"]\.\/([^'"]+)['"]/g)].map(
    (m) => m[1],
  );
  for (const path of files) {
    assert(
      /^(?:icons\/|sync\/|vendor\/|fonts\/)?[\w-]+\.(?:[\w.-]+)$/.test(path) &&
        !path.startsWith('ensayo.'),
    );
    hash.update(path).update(readFileSync(resolve(root, path)));
  }
  assert.equal(
    hash.digest('hex').slice(0, 20),
    sw.match(version)?.[1],
    'Revisá la versión de la caché.',
  );
  files.push(
    'sw.js',
    'vendor/LICENSE',
    'sync/LICENSE-firebase.txt',
    'fonts/LICENSE-inter.txt',
    'fonts/LICENSE-manrope.txt',
    'acceso.html',
  );
  for (const path of files) {
    mkdirSync(dirname(resolve(out, path)), { recursive: true });
    copyFileSync(resolve(root, path === 'acceso.html' ? 'index.html' : path), resolve(out, path));
  }
  return files;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  console.log('Archivos de uso docente', buildPersonal(process.argv[2]).length);
