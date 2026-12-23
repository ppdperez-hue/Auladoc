import { test, expect, open, act, data, field, submit, disconnect } from './base.js';
import { localServer } from '../scripts/serve.mjs';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
async function ready(p) {
  await expect
    .poll(() => p.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 10000 })
    .toBe(true);
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
}
test('inicio, manifiesto, iconos y control del worker', async ({ page: p, browserName, baseURL }) => {
  const other = [];
  p.on('request', (r) => {
    if (new URL(r.url()).origin !== new URL(baseURL).origin) other.push(r.url());
  });
  await open(p, null);
  await ready(p);
  await expect(p.locator('link[rel=manifest]')).toHaveAttribute('href', 'manifest.webmanifest');
  expect(
    await p.evaluate(async () => {
      const m = await (await fetch('manifest.webmanifest')).json();
      return [m.scope, m.start_url, m.display, m.icons.length, !!window.XLSX];
    }),
  ).toEqual(['./', './', 'standalone', 3, true]);
  expect(other).toEqual([]);
  if (browserName === 'chromium') {
    const cdp = await p.context().newCDPSession(p);
    const check = await cdp.send('Page.getInstallabilityErrors');
    expect(check.installabilityErrors).toEqual([]);
  }
  await p.reload();
  await expect(p.locator('h1')).toHaveText('Mi aula');
});
test('recarga y escritura sin red, incluso con subruta y parámetros', async ({
  page: p,
  context,
  offlineOrigin,
  browserName,
}) => {
  await open(p, null, undefined, offlineOrigin.url);
  await ready(p);
  await p.reload();
  await ready(p);
  await disconnect(p, offlineOrigin, browserName);
  await p.reload();
  await expect(p.locator('h1')).toBeVisible();
  await act(p, 'newInstitution');
  await field(p, 'name').fill('Escuela sin red');
  await submit(p, '#institutionForm');
  await p.goto(offlineOrigin.url + '?inicio=1');
  await expect(p.locator('#appView').locator('b').filter({hasText:'Escuela sin red'})).toBeVisible();
  await act(p, 'fullExport:all');
  await submit(p);
  await expect(p.getByText('No hay materias para exportar')).toBeVisible();
  await expect(p.locator('#modalForm')).toBeVisible();
  await p.locator('#closeModal').click();
  await expect(p.locator('#modalForm')).toHaveCount(0);
  expect(await p.evaluate(() => window.XLSX.version)).toBe('0.20.3');
  await context.setOffline(false);
  await p.reload();
  await expect(p.locator('#connectStatus')).toBeHidden();
});
test('actualización espera, exige cerrar formulario, copia y conserva la base', async ({ page: p }) => {
  let version = 'a';
  const server = createServer((req, res) => {
    if (req.url === '/acceso.html') return res.writeHead(301, { Location: '/acceso' }).end();
    const name = ['/', '/acceso'].includes(req.url) ? 'index.html' : req.url.slice(1);
    if (!/^[a-z0-9./-]+$/.test(name) || name.includes('..')) return res.writeHead(404).end();
    try {
      let file = readFileSync(name);
      if (name === 'sw.js')
        file = file.toString().replace(/const VERSION = '[^']+';/, "const VERSION = '" + version + "';");
      if (name === 'index.html')
        file = file.toString().replace('<body>', '<body data-build="' + version + '">');
      res.writeHead(200, {
        'Content-Type': name.endsWith('js')
          ? 'text/javascript'
          : name.endsWith('css')
            ? 'text/css'
            : name.endsWith('html')
              ? 'text/html; charset=utf-8'
              : 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      res.end(file);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  try {
    await p.goto('http://127.0.0.1:' + server.address().port + '/');
    await ready(p);
    await expect(p.locator('h1')).toBeVisible();
    await act(p, 'newInstitution');
    await field(p, 'name').fill('Conservar');
    version = 'b';
    await p.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      await reg.update();
    });
    const b = p.locator('#connectStatus button');
    await expect(b).toBeVisible({ timeout: 9000 });
    // En Firefox la segunda pestaña puede quedar sin controlador tras la redirección.
    const second = await p.context().newPage();
    await second.goto(new URL('acceso.html', p.url()).href);
    await expect(second.locator('#connectStatus button')).toHaveText('Actualizar AulaDoc');
    await second.close();
    await b.click();
    await expect(field(p, 'name')).toHaveValue('Conservar');
    await submit(p, '#institutionForm');
    await expect(p.locator('body')).toHaveAttribute('data-build', 'a');
    await b.click();
    await expect(p.locator('body')).toHaveAttribute('data-build', 'b', { timeout: 9000 });
    await expect(p.locator('#appView').locator('b').filter({hasText:'Conservar'})).toBeVisible();
    expect((await data(p)).institutions).toHaveLength(1);
    expect(
      await p.evaluate(async () =>
        (await localStore.read('backups')).some((r) => r.label === 'Antes de actualizar'),
      ),
    ).toBe(true);
    await p.goto(new URL('rescate.html', p.url()).href);
    await p.getByRole('button', { name: 'Volver a la anterior' }).click();
    await expect(p.locator('body')).toHaveAttribute('data-build', 'a');
    await expect(p.locator('#appView').locator('b').filter({hasText:'Conservar'})).toBeVisible();
    await p.goto(new URL('rescate.html', p.url()).href);
    await p.getByRole('button', { name: 'Usar actual' }).click();
    await expect(p.locator('body')).toHaveAttribute('data-build', 'b');
  } finally {
    server.closeAllConnections();
    server.close();
  }
});

test('un archivo ausente impide confirmar el modo sin conexión', async ({ page: p, offlineOrigin }) => {
  await open(p, null, undefined, offlineOrigin.url);
  await ready(p);
  expect(await p.evaluate(() => checkOfflineFiles())).toBe(true);
  const removed = await p.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    const key = (await caches.keys()).find((k) => k.startsWith('auladoc-070:' + reg.scope + ':'));
    if (key) return (await caches.open(key)).delete(new URL('grid.js', reg.scope));
    // En WebKit se utiliza el paquete atómico. Corromper la misma entrada de la copia de prueba.
    const name='auladoc-070:'+reg.scope+':recursos';
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open(name);
      req.onsuccess=()=>{
        const db=req.result;
        const tx=db.transaction('bundles','readwrite');
        const box=tx.objectStore('bundles');
        const all=box.getAll();
        let removed=false;
        all.onsuccess=()=>{
          for(const b of all.result){
            removed=b.files.delete(new URL('grid.js',reg.scope).href)||removed;
            box.put(b);
          }
        };
        tx.oncomplete=()=>{db.close();resolve(removed);};
        tx.onabort=()=>reject(tx.error);
      };
      req.onerror=()=>reject(req.error);
    });
  });
  expect(removed).toBe(true);
  expect(await p.evaluate(() => checkOfflineFiles())).toBe(false);
});

test('menú de actualización, recuperación, ayuda offline y solicitud de instalación simulada', async ({
  page: p,
}) => {
  await open(p);
  await ready(p);
  const menu = p.locator('#menu');
  const go = async (selector) => {
    if (!(await menu.locator(selector).isVisible())) await p.locator('#menuToggle').click();
    await menu.locator(selector).click();
  };
  await expect(menu.locator('button:not([data-action]),a')).toHaveCount(3);
  await go('#checkVersion');
  await expect(p.locator('.snackbar')).toContainText('No se encontraron cambios');
  // Se prueba el manejo de una decisión del usuario, sin instalar en la máquina de CI.
  await p.evaluate(() => {
    window.promptRequests = 0;
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = async () => {
      window.promptRequests++;
    };
    e.userChoice = Promise.resolve({ outcome: 'dismissed' });
    window.dispatchEvent(e);
  });
  await expect(p.locator('#install')).toHaveText('Instalar AulaDoc');
  await go('#install');
  expect(await p.evaluate(() => window.promptRequests)).toEqual(1);
  await go('#install');
  await expect(p.locator('#workerState')).toContainText('Disponible sin conexión', { timeout: 9000 });
  await p.locator('#closeModal').click();
  await go('a[href="rescate.html"]');
  await expect(p.locator('h1')).toHaveText('Recuperar la aplicación');
});

test('las direcciones sin extensión permiten reabrir, rescatar y volver sin servidor', async ({
  page: p,
}) => {
  const app = localServer();
  const server = createServer((req, res) => {
    if (['/Auladoc/index.html', '/Auladoc/redirigir-inicio'].includes(req.url))
      return res.writeHead(308, { Location: '/Auladoc/' }).end();
    if (req.url === '/Auladoc/rescate.html')
      return res.writeHead(301, { Location: '/Auladoc/rescate' }).end();
    if (req.url === '/Auladoc/rescate') req.url += '.html';
    app.emit('request', req, res);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const root = 'http://127.0.0.1:' + server.address().port + '/Auladoc/';
  try {
    await open(p, null, undefined, root);
    await ready(p);
    expect(await p.evaluate(() => checkOfflineFiles())).toBe(true);
    await p.reload();
    await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
    // Reproducir una entrada antigua guardada con redirección, como al revertir versión.
    const legacy = await p.evaluate(async () => {
      const key = (await caches.keys()).find((x) => x.startsWith('auladoc-070:'));
      if (!key) return false; // WebKit también admite el paquete alternativo de IndexedDB.
      const cache = await caches.open(key);
      const url = new URL('index.html', location.href);
      const resp = await fetch('redirigir-inicio');
      if (resp.redirected) await cache.put(url, resp);
      return resp.redirected;
    });
    if (await p.evaluate(async () => (await caches.keys()).some((k) => k.startsWith('auladoc-070:'))))
      expect(legacy).toBe(true);
  } finally {
    server.close();
    server.closeAllConnections();
  }
  await p.goto(root + '?volver=1');
  await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
  for (const path of ['rescate', 'rescate.html']) {
    await p.goto(root + path);
    await expect(p.locator('h1')).toHaveText('Recuperar la aplicación');
    await p.getByRole('link', { name: 'Abrir AulaDoc' }).click();
    await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
  }
});
