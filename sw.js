"use strict";
const VERSION = 'dee69827c136948e1566';
const CORE = ['./sync/controller.mjs','./sync/panel.mjs','./sync/connection.mjs','./sync/core.mjs','./sync/emergency.mjs','./sync/firestore-codec.mjs','./sync/google-auth.mjs','./sync/limits.mjs','./sync/replica.mjs','./sync/store.mjs','./sync/transaction.mjs','./sync/firebase-app.js','./sync/firebase-auth.js','./sync/firebase-firestore-lite.js','./rescate.html','./rescate.js','./index.html','./app.css','./appearance.css','./fonts/inter.woff2','./fonts/manrope.woff2','./workspace.js','./management.js','./integrity.js','./appearance.js','./app.js','./academic.js','./attendance-review.js','./roll-draft.js','./teaching.js','./recovery.js','./metrics.js','./agenda.js','./import-guard.js','./exchange.js','./selective.js','./school.js','./trajectory.js','./assessment.js','./reschedule.js','./workload.js','./indicators.js','./dashboard.js','./grid.js','./cycles.js','./preview.js','./campuses.js','./sittings.js','./module-json.js','./interface.js','./storage.js','./vault.js','./pwa.js','./manifest.webmanifest','./icons/app.svg','./icons/app-192.png','./icons/app-512.png','./vendor/xlsx.full.min.js'];
const scope = self.registration.scope;
const prefix = 'auladoc-070:' + scope + ':',
  name = prefix + VERSION;
const resources = new Set(CORE.map((key) => new URL(key, scope).href));
const choice = new URL('./__build', scope).href;
const entry = new URL('./index.html', scope).href;
const routes = new Map([
  [scope, entry],
  [new URL('./rescate', scope).href, new URL('./rescate.html', scope).href],
]);
// La entrada alternativa es la misma aplicación y comparte el origen de datos.
for (const path of ['./acceso', './acceso.html']) routes.set(new URL(path, scope).href, entry);

// Solo recursos estáticos de CORE. Esta base nunca contiene registros docentes.
async function filesDB(mode, operation) {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open(prefix + 'recursos', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('bundles', { keyPath: 'version' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('bundles', mode);
      const request = operation(tx.objectStore('bundles'));
      tx.oncomplete = () => resolve(request?.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

function usable(response, url) {
  if (!response?.ok) return false;
  if (response.redirected && routes.get(response.url) !== url) return false;
  const type = response.headers.get('content-type') || '';
  return url.endsWith('.html') ? type.includes('text/html') : !type.includes('text/html');
}
// Una navegación no admite una Response que ya siguió una redirección.
// El cuerpo que entrega fetch ya está descomprimido. Conservamos CSP y tipo.
function direct(response) {
  if (!response.redirected) return response;
  const headers = new Headers(response.headers);
  for (const key of ['content-encoding', 'content-length', 'transfer-encoding']) headers.delete(key);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
async function complete(cache) {
  const results = await Promise.all(
    [...resources].map(async (url) => usable(await cache.match(url), url)),
  );
  return results.every(Boolean);
}
// En WebKit el caché puede quedar vacío al cerrar la última ventana privada incluso
// después de que addAll haya pasado. Mantener su paquete completo en una sola transacción.
const atomicFiles = /AppleWebKit/.test(self.navigator.userAgent) &&
  (!/(Chrome|Chromium)\//.test(self.navigator.userAgent) || /iPhone|iPad/.test(self.navigator.userAgent));
async function normalCache() {
  if(atomicFiles)return null;
  try {
    const cache = await caches.open(name);
    if (usable(await cache.match(entry), entry)) return cache;
  } catch {}
  return null;
}
const fromBundle = (bundle, url) => {
  const file = bundle?.files.get(url);
  return file && new Response(file.bytes, { headers: file.headers });
};
const intact = (bundle) => [...resources].every((url) => bundle?.files.get(url)?.bytes.byteLength > 0);
async function install() {
  if(!atomicFiles)try {
    const cache = await caches.open(name);
    await cache.addAll([...resources].map((url) => new Request(url, { cache: 'reload', mode: 'same-origin' })));
    for (const url of new Set(routes.values())) {
      const saved = await cache.match(url);
      if (saved?.redirected && usable(saved, url)) await cache.put(url, direct(saved));
    }
    if (await complete(cache)) return;
  } catch {}
  // Algunos perfiles WebKit resuelven addAll sin que se pueda leer una sola entrada.
  // La escritura alternativa es atómica y no sustituye a la versión en uso.
  try {
    await caches.delete(name);
  } catch {}
  const files = new Map(
    await Promise.all(
      [...resources].map(async (url) => {
        const response = await fetch(url, { cache: 'reload', mode: 'same-origin' });
        if (!usable(response, url)) throw Error('No se pudo descargar un recurso de AulaDoc');
        const headers = {};
        for (const k of [
          'content-type',
          'content-security-policy',
          'x-content-type-options',
          'referrer-policy',
        ]) {
          if (response.headers.has(k)) headers[k] = response.headers.get(k);
        }
        return [url, { bytes: await response.arrayBuffer(), headers }];
      }),
    ),
  );
  const bundle = { version: VERSION, at: Date.now(), files };
  if (!intact(bundle)) throw Error('Faltan recursos');
  await filesDB('readwrite', (s) => s.put(bundle));
  if (!intact(await filesDB('readonly', (s) => s.get(VERSION)))) throw Error('Copia incompleta');
}
self.addEventListener('install', (event) => event.waitUntil(install()));
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      if (await normalCache()) {
        const prior = (await caches.keys()).filter((k) => k.startsWith(prefix) && k !== name);
        for (const key of prior.slice(0, -1)) await caches.delete(key);
      } else {
        const before = (await filesDB('readonly', (s) => s.getAll()))
          .filter((b) => b.version !== VERSION)
          .sort((a, b) => b.at - a.at);
        if (before.length > 1)
          await filesDB('readwrite', (s) => before.slice(1).forEach((b) => s.delete(b.version)));
      }
      await self.clients.claim();
    })(),
  ),
);

async function builds(action) {
  const cache = await normalCache();
  if (cache) {
    const previous = (await caches.keys())
      .filter((k) => k.startsWith(prefix) && k !== name)
      .at(-1)
      ?.slice(prefix.length);
    if (action === 'CURRENT' || (action === 'PREVIOUS' && previous))
      await cache.put(choice, new Response(action === 'CURRENT' ? VERSION : previous));
    const preferred = await (await cache.match(choice))?.text();
    const selected = preferred && preferred === previous ? preferred : VERSION;
    return {
      current: VERSION,
      previous,
      selected,
      cache: selected === VERSION ? cache : await caches.open(prefix + selected),
      rescue: cache,
    };
  }
  const all = await filesDB('readonly', (s) => s.getAll());
  const current = all.find((b) => b.version === VERSION);
  if (!current) return { current: VERSION, selected: VERSION };
  const prior = all
    .filter((b) => b.version !== VERSION && b.at <= current.at)
    .sort((a, b) => b.at - a.at)[0];
  if (action === 'CURRENT' || (action === 'PREVIOUS' && prior)) {
    current.preferPrevious = action === 'PREVIOUS';
    await filesDB('readwrite', (s) => s.put(current));
  }
  const selected = current.preferPrevious && prior ? prior : current;
  return {
    current: VERSION,
    previous: prior?.version,
    selected: selected.version,
    bundle: selected,
    latest: current,
  };
}

let selection;
self.addEventListener('message', (event) => {
  if (!event.source?.url?.startsWith(scope)) return;
  if (['VERSIONS', 'CURRENT', 'PREVIOUS'].includes(event.data)) {
    selection = builds(event.data);
    event.waitUntil(
      selection.then(({ current, previous, selected }) =>
        event.ports[0]?.postMessage({ current, previous, selected }),
      ),
    );
  }
  if (event.data === 'CHECK_OFFLINE') {
    event.waitUntil(
      (async () => {
        let ready = false;
        try {
          const state = await builds();
          ready = state.cache ? await complete(state.cache) : intact(state.bundle);
        } catch {}
        event.ports[0]?.postMessage({ ready });
      })(),
    );
  }
  if (event.data === 'ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const u = new URL(event.request.url);
  u.search = '';
  u.hash = '';
  const url = routes.get(u.href) || u.href;
  if (!resources.has(url)) return;
  event.respondWith(
    (async () => {
      let cache;
      try {
        const state = await (selection ??= builds());
        const rescue = /\/rescate\.(html|js)$/.test(url);
        cache = rescue ? state.rescue : state.cache;
        const hit = cache
          ? await cache.match(url)
          : fromBundle(rescue ? state.latest : state.bundle, url);
        // Las copias de reversión pueden proceder de la versión sin corregir.
        if (usable(hit, url)) return direct(hit);
      } catch {
        selection = undefined;
      }
      const response = await fetch(event.request);
      if (cache && usable(response, url)) await cache.put(url, direct(response.clone())).catch(() => {});
      return response;
    })(),
  );
});
