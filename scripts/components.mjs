import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const target = resolve(root, 'docs/componentes.cdx.json');
const bytes = (path) => readFileSync(resolve(root, path));
const read = (path) => bytes(path).toString('utf8');
const json = (path) => JSON.parse(read(path));
const digest = (b) => createHash('sha256').update(b).digest('hex');
export function verifyVendor(source, license) {
  // Referencia estable del paquete aceptado. Nunca regenerar estas huellas automáticamente.
  assert.equal(
    digest(source),
    'cc015130aa8521e7f088f88898eba949ccdcbfb38df0bd129b44b7273c3a6f41',
    'Revisar SheetJS antes de aceptar el cambio',
  );
  assert.equal(
    digest(license),
    '4d2a38ac35cda06a555c84074a819d413339cd3691b822cae50f8f322fe01f64',
    'La licencia local cambió',
  );
  assert(source.includes('version="0.20.3"'), 'Versión de SheetJS inesperada');
}
export function inventory() {
  const pkg = json('package.json'),
    lock = json('package-lock.json').packages;
  assert.deepEqual(lock[''].devDependencies, pkg.devDependencies);
  assert.deepEqual(readdirSync(resolve(root, 'vendor')).sort(), ['LICENSE', 'xlsx.full.min.js']);
  const xlsx = bytes('vendor/xlsx.full.min.js');
  verifyVendor(xlsx, bytes('vendor/LICENSE'));
  const components = [
    {
      type: 'library',
      name: 'SheetJS Community Edition',
      version: '0.20.3',
      scope: 'required',
      hashes: [{ alg: 'SHA-256', content: digest(xlsx) }],
      licenses: [{ license: { id: 'Apache-2.0' } }],
      properties: [{ name: 'auladoc:archivo', value: 'vendor/xlsx.full.min.js' }],
    },
  ];
  for (const [name, pin] of Object.entries({
    'firebase-app': '33caf53b3c2e85139852e7ee36a7eb205c492f50475dfec4e8bcc5affc52ee66',
    'firebase-auth': 'e84439d8beb61a20a8edb2aeabd1f9c765f4ffdba960915adfb8252e5844301e',
    'firebase-firestore-lite': 'c0e183041532b8649c3bb76db944fe1abfba4fdf37a04b56c532c62fe62d3803',
  })) {
    const path = 'sync/' + name + '.js';
    assert.equal(digest(bytes(path)), pin, 'Verificar SDK local ' + name);
    assert(!read(path).includes('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'));
    components.push({
      type: 'library',
      name,
      version: '13.5.1',
      scope: 'optional',
      hashes: [{ alg: 'SHA-256', content: pin }],
      licenses: [{ license: { id: 'Apache-2.0' } }],
      properties: [{ name: 'auladoc:archivo', value: path }],
    });
  }
  // Solo los dos subconjuntos latinos variables incorporados a la aplicación.
  for (const name of ['inter', 'manrope']) {
    const path = 'fonts/' + name + '.woff2',
      license = 'fonts/LICENSE-' + name + '.txt';
    components.push({
      type: 'file',
      name: '@fontsource-variable/' + name,
      version: '5.3.2',
      scope: 'required',
      hashes: [{ alg: 'SHA-256', content: digest(bytes(path)) }],
      licenses: [{ license: { id: 'OFL-1.1' } }],
      properties: [
        { name: 'auladoc:archivo', value: path },
        { name: 'auladoc:licencia', value: license },
        { name: 'auladoc:licencia-sha256', value: digest(bytes(license)) },
      ],
    });
  }
  for (const [path, p] of Object.entries(lock)) {
    if (!path) continue;
    const name = path.replace(/^node_modules\//, '');
    const url = new URL(p.resolved);
    assert(
      p.dev && url.origin === 'https://registry.npmjs.org' && !url.username && !url.password,
      'Revisar el origen y uso de ' + name,
    );
    assert(
      p.version && p.license && /^sha512-[a-zA-Z0-9+/]{86}==$/.test(p.integrity),
      'Falta versión, licencia o integridad de ' + name,
    );
    components.push({
      type: 'library',
      name,
      version: p.version,
      scope: 'excluded',
      licenses: [{ license: { id: p.license } }],
      hashes: [
        { alg: 'SHA-512', content: Buffer.from(p.integrity.slice(7), 'base64').toString('hex') },
      ],
      properties: [{ name: 'auladoc:uso', value: p.optional ? 'pruebas opcionales' : 'pruebas' }],
    });
  }
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.6',
    version: 1,
    metadata: { component: { type: 'application', name: 'AulaDoc', version: pkg.version } },
    components,
  };
}
export function verifyPolicy() {
  for (const file of ['index.html', 'rescate.html']) {
    const html = read(file);
    const policy =
      html
        .match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1]
        ?.split(';')
        .map((x) => x.trim()) || [];
    const scripts =
      file === 'index.html' ? "script-src 'self' https://apis.google.com" : "script-src 'self'";
    if (file === 'index.html') {
      assert(
        policy.includes(
          "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com",
        ),
      );
      assert(policy.includes('frame-src https://*.firebaseapp.com'));
    }
    for (const directive of [scripts, "object-src 'none'", "base-uri 'none'"])
      assert(policy.includes(directive), file + ' · ' + directive);
    assert(!/<script\b[^>]*src=["'](?:\/\/|[a-z]+:)/i.test(html), 'El script debe ser local');
  }
  const workflow = read('.github/workflows/test.yml');
  assert(
    workflow.includes('permissions:\n  contents: read') &&
      workflow.includes('persist-credentials: false') &&
      workflow.includes('npm ci --ignore-scripts') &&
      !/pull_request_target|write-all|:\s*write\b|secrets\./.test(workflow),
    'Revisar permisos y credenciales del workflow',
  );
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  verifyPolicy();
  const bill = inventory();
  if (process.argv.includes('--write')) writeFileSync(target, JSON.stringify(bill, null, 2) + '\n');
  assert.deepEqual(
    JSON.parse(readFileSync(target, 'utf8')),
    bill,
    'Inventario desactualizado. Revisá versiones y licencias.',
  );
  console.log(
    'Componentes verificados · ' +
      bill.components.length +
      ' entradas, política local y permisos del workflow',
  );
}
