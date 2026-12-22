// Sólo loopback. Simulación descartable con un propietario ficticio. Sin configuración de nube.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { localServer } from '../../scripts/serve.mjs';
import { createAdapter } from '../transaction.mjs';
import { memory } from '../memory.test-helper.mjs';

const modules = new Set([
  'core',
  'limits',
  'emergency',
  'replica',
  'panel',
  'queue',
  'firestore-codec',
  'lab/bootstrap',
  'lab/client',
]);
export const owner = 'demo-docente';
export const simulation = () =>
  createAdapter({ ...memory(), auth: { currentUser: { uid: owner } } });
export async function labServer(adapter = simulation(), port = 0, emulator = false) {
  const app = localServer();
  if (emulator && process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8181')
    throw Error('Falta emulador local');
  const page = (await readFile('index.html', 'utf8'))
    .replace(
      "connect-src 'self';",
      emulator ? "connect-src 'self' http://127.0.0.1:8181;" : "connect-src 'self';",
    )
    .replace('<title>', '<meta name="auladoc-lab" content="datos-ficticios"><title>Laboratorio · ')
    .replace(
      '<script src="pwa.js"></script>',
      '<script type="module" src="sync/lab/bootstrap.mjs"></script>',
    );
  const server = createServer(async (req, res) => {
    const host = '127.0.0.1:' + server.address().port;
    const path = req.url.split('?')[0];
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    function fail(code) {
      res.writeHead(code);
      res.end();
    }
    if (req.headers.host !== host) return fail(403);
    try {
      if (path === '/Auladoc/lab-api') {
        if (
          req.method !== 'POST' ||
          req.headers.origin !== 'http://' + host ||
          req.headers['content-type'] !== 'application/json'
        )
          return fail(403);
        let body = '';
        req.setEncoding('utf8');
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 3000000) return fail(413);
        }
        const { method, args } = JSON.parse(body);
        if (
          !['claimProfile', 'compareAndSet', 'get', 'pull'].includes(method) ||
          !Array.isArray(args) ||
          args.length > 2
        )
          return fail(400);
        const result = await adapter[method](...args);
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(result));
        return;
      }
      if (req.method !== 'GET') return fail(405);
      if (['/Auladoc/', '/Auladoc/index.html'].includes(path)) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(page);
        return;
      }
      const module = path.match(/^\/Auladoc\/sync\/([a-z/-]+)\.mjs$/)?.[1];
      if (module && modules.has(module)) {
        const data = await readFile('sync/' + module + '.mjs');
        res.setHeader('Content-Type', 'text/javascript');
        res.end(data);
        return;
      }
      if (path.endsWith('sw.js') || path.endsWith('.html') || path.endsWith('webmanifest'))
        return fail(404);
      app.emit('request', req, res);
    } catch {
      fail(409);
    }
  });
  await new Promise((ok, fail) => server.once('error', fail).listen(port, '127.0.0.1', ok));
  return {
    url: 'http://127.0.0.1:' + server.address().port + '/Auladoc/',
    close() {
      server.close();
      server.closeAllConnections();
    },
  };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const adapter = simulation();
  for (const port of [43171, 43172])
    console.log('Perfil ficticio de laboratorio · ' + (await labServer(adapter, port)).url);
  console.log('El servidor simulado se pierde al cerrar el proceso. No ingreses datos reales.');
}
