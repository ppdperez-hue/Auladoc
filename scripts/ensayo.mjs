// Genera una copia de ensayo en un directorio vacío, sin tocar la distribución habitual.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
export function buildTrial(destination) {
  assert(destination, 'Indicá una carpeta de salida vacía.');
  const out = resolve(destination);
  mkdirSync(out, { recursive: true });
  assert(!readdirSync(out).length, 'La carpeta de salida debe estar vacía.');
  const read = (name) => readFileSync(resolve(root, name));
  let sw = read('sw.js')
    .toString()
    .replace('const CORE = [', "const CORE = ['./ensayo.js','./ensayo.css',")
    .replaceAll('auladoc-070:', 'auladoc-prueba-070:');
  const list = [...sw.match(/const CORE = \[(.*?)\];/s)[1].matchAll(/['"]\.\/([^'"]+)['"]/g)].map(
    (m) => m[1],
  );
  const pattern = /const VERSION = '[^']+';/;
  const hash = createHash('sha256').update(sw.replace(pattern, ''));
  for (const path of list) {
    assert(/^(?:icons\/|sync\/|vendor\/|fonts\/)?[\w.-]+$/.test(path));
    let bytes = read(path.startsWith('ensayo.') ? 'qa/' + path : path);
    if (path === 'manifest.webmanifest')
      bytes = JSON.stringify(
        {
          ...JSON.parse(bytes),
          name: 'AulaDoc Pruebas',
          short_name: 'AulaDoc QA',
          description: 'Ensayo de instalación, asistencia sin conexión y respaldo con datos ficticios.',
        },
        null,
        2,
      );
    if (path === 'index.html') {
      const html = bytes
        .toString()
        .replace('<title>AulaDoc ·', '<title>AulaDoc Pruebas ·')
        .replace(/Prof\. Perez P\. · [^<]+/, 'Pruebas RC2 · Solo datos ficticios')
        .replace('</head>', '<link rel="stylesheet" href="ensayo.css">\n</head>')
        .replace(
          '<main id="appView"',
          '<section id="ensayo" aria-label="Prueba guiada" aria-live="polite" hidden></section>\n<main id="appView"',
        )
        .replace('</body>', '<script src="ensayo.js"></script>\n</body>');
      assert(html.includes('id="ensayo"') && html.includes('Pruebas RC2'));
      bytes = html;
      // Mismo origen y datos. Permite abrir el ensayo aunque falle la portada en caché.
      writeFileSync(resolve(out, 'acceso.html'), html);
    }
    // Aislar también el almacenamiento en un puerto de pruebas reutilizado.
    if (path.endsWith('.js') && !path.startsWith('vendor/'))
      bytes = bytes
        .toString()
        .replaceAll('AulaDocPrivate', 'AulaDocEnsayoRC2Private')
        .replaceAll('ad.private.', 'ad.ensayo.private.')
        .replaceAll('AulaDocLocal', 'AulaDocEnsayoRC2')
        .replaceAll('AulaDocArchive', 'AulaDocEnsayoRC2Archive')
        .replaceAll('auladoc_', 'ensayo_rc2_');
    hash.update(path).update(bytes);
    mkdirSync(dirname(resolve(out, path)), { recursive: true });
    writeFileSync(resolve(out, path), bytes);
  }
  sw = sw.replace(pattern, "const VERSION = '" + hash.digest('hex').slice(0, 20) + "';");
  writeFileSync(resolve(out, 'sw.js'), sw);
  return [...list, 'acceso.html'];
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log('Recursos de prueba preparados', buildTrial(process.argv[2]).length);
}
