// Este archivo se ejecuta únicamente dentro de emulators:exec, desde la raíz.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';
import { labServer } from './server.mjs';
assert.equal(
  process.env.FIRESTORE_EMULATOR_HOST,
  '127.0.0.1:8181',
  'Solo se permite el emulador de prueba',
);
const sdk = async (file) =>
  readFile(new URL('node_modules/firebase/' + file, import.meta.url), 'utf8');
const firebase = await sdk('firebase-app.js');
const firestore = (await sdk('firebase-firestore.js')).replace(
  /https:\/\/www\.gstatic\.com\/firebasejs\/[0-9.]+\/firebase-app\.js/g,
  './firebase-app.js',
);
assert.doesNotMatch(firestore, /from["']https:/);
for (const engine of [chromium, firefox, webkit]) {
  test(
    engine.name() + ' · dos perfiles de AulaDoc con el SDK web y el emulador de Firestore',
    { timeout: 60000 },
    async () => {
      const server = await labServer(undefined, 0, true);
      const browser = await engine.launch();
      const account = 'curso-' + engine.name();
      const errors = [];
      try {
        async function setup(mobile, kit) {
          const context = await browser.newContext({
            serviceWorkers: 'block',
            viewport: mobile ? { width: 360, height: 780 } : { width: 1300, height: 800 },
          });
          const p = await context.newPage();
          p.on('pageerror', (e) => errors.push(e.message));
          await p.route('**/*', async (route) => {
            const url = route.request().url();
            if (url.startsWith('http://127.0.0.1:8181/')) return route.continue();
            if (!url.startsWith(server.url)) return route.abort();
            const path = url.slice(server.url.length);
            const types = { 'firebase-app.js': firebase, 'firebase-firestore.js': firestore };
            if (Object.hasOwn(types, path))
              return route.fulfill({ contentType: 'text/javascript', body: types[path] });
            if (path === 'sync/transaction.mjs')
              return route.fulfill({ contentType: 'text/javascript', body: await readFile(path) });
            return route.continue();
          });
          await p.goto(server.url);
          await p.waitForSelector('body[data-ready="true"]');
          const pairing = await p.evaluate(
            async ({ account, kit }) => {
              const { initializeApp } = await import('./firebase-app.js');
              const sdk = await import('./firebase-firestore.js');
              sdk.setLogLevel('silent');
              const app = initializeApp({ projectId: 'demo-auladoc' });
              const fs = sdk.initializeFirestore(app, { experimentalForceLongPolling: true });
              sdk.connectFirestoreEmulator(fs, '127.0.0.1', 8181, {
                mockUserToken: { sub: account, user_id: account },
              });
              const auth = { currentUser: { uid: account } };
              const { createAdapter } = await import('./sync/transaction.mjs');
              window.real = createAdapter({ sdk, db: fs, auth });
              if (!kit) {
                const d = db();
                d.institutions.push({ id: 'i', name: 'Ensayo' });
                d.subjects.push({
                  id: 's',
                  institutionId: 'i',
                  name: 'Materia de prueba',
                  start: '2026-03-01',
                  end: '2026-12-01',
                  minAttendance: 75,
                  weekdays: [1],
                  type: 'Asignatura',
                  regime: 'Anual',
                });
                d.students.push({ id: 'a', subjectId: 's', name: 'Prueba' });
                d.attendance.push({
                  id: 'l',
                  subjectId: 's',
                  date: '2026-05-18',
                  attendance: { a: 'T' },
                });
                await localStore.save(d, 'Semilla');
              }
              const { linkLab } = await import('./sync/replica.mjs');
              window.rep = await linkLab({
                auth,
                store: localStore,
                pairing: kit,
                approveInitial: true,
                passphrase: 'ejemplo del emulador web',
              });
              return rep.pairing();
            },
            { account, kit },
          );
          return { pairing, p };
        }
        const { pairing, p: mobile } = await setup(true);
        const { p: desktop } = await setup(false, pairing);
        const run = (p) => p.evaluate(() => rep.run(real));
        assert.equal((await run(mobile)).sent, 4);
        assert.equal((await run(desktop)).cursor, 4);
        assert.equal(await desktop.evaluate(() => db().attendance[0].attendance.a), 'T');
        await desktop.context().setOffline(true);
        await desktop.evaluate(async () => {
          const d = db();
          d.grades.push({ id: 'g', value: 0, eval: 'Ensayo', studentId: 'a', subjectId: 's' });
          await localStore.save(d, 'Nota');
        });
        await desktop.context().setOffline(false);
        assert.equal((await run(desktop)).sent, 1);
        assert.equal((await run(mobile)).cursor, 5);
        assert.deepEqual(await mobile.evaluate(() => db().grades.map((g) => g.value)), [0]);
        await mobile.evaluate(async () => {
          const d = db();
          d.grades[0].value = 8;
          await localStore.save(d, 'Corrección');
        });
        await run(mobile);
        await run(desktop);
        assert.deepEqual(await desktop.evaluate(() => db().grades.map((g) => g.value)), [8]);
        assert.equal((await run(mobile)).sent, 0);
        assert.deepEqual(errors, []);
      } finally {
        await browser.close();
        server.close();
      }
    },
  );
}
