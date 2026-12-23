import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, firefox, webkit, expect } from '@playwright/test';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDocs, collection } from 'firebase/firestore';
import { buildPersonal } from '../../scripts/docente.mjs';
import { localServer } from '../../scripts/serve.mjs';
import { open, act, data, field, submit, idle } from '../../tests/base.js';
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8181');
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, '127.0.0.1:9099');
const projectId = 'demo-auladoc';
const pass = 'Solo local claves de ejemplo';
const phrase = 'Otro secreto ficticio del ensayo';
const gate = 'dialog.safe-gate[open]';
const btn = (p, name) => p.getByRole('button', { name, exact: true });
async function unlock(p) {
  await p.locator(gate + ' [name=pass]').fill(pass);
  await p.locator(gate + ' button.primary').click();
  await expect(p.locator('body')).toHaveAttribute('data-ready', 'true', { timeout: 12000 });
  await idle(p);
}
async function prepare(p, url, source) {
  p.on('dialog', (d) => d.accept());
  await open(p, source === 'copy' ? undefined : null, undefined, url, 15000);
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  if (source === 'copy') await act(p, 'privacy');
  await act(p, 'privateNew');
  await field(p, 'new').fill(pass);
  await field(p, 'repeat').fill(pass);
  await field(p, 'source').selectOption(source);
  await p.locator('#modalForm input[type=checkbox]').check();
  await p.locator('#modalForm button.primary').click();
  await unlock(p);
  await act(p, 'sync');
  await field(p, 'projectId').fill(projectId);
  await field(p, 'apiKey').fill('AIza' + 'X'.repeat(35));
  await field(p, 'appId').fill('1:123456789:web:0123456789abcdef');
  await btn(p, 'Preparar Google').click();
  await btn(p, 'Ingresar con Google').click();
  await field(p, 'phrase').waitFor({ timeout: 10000 });
  return (await p.locator('#syncSpace').innerText()).match(/UID ([\w-]+)/)?.[1];
}
async function bind(p, key = phrase) {
  await field(p, 'phrase').fill(key);
  await field(p, 'again').fill(key);
  await field(p, 'practice').check();
  await btn(p, 'Vincular perfil').click();
}
async function synced(p) {
  await expect(p.locator('#syncSpace [role=status]')).toHaveText('Sincronizado', {
    timeout: 20000,
  });
}
async function refresh(p) {
  await act(p, 'sync');
  await btn(p, 'Sincronizar ahora').click();
  await synced(p);
}
async function enter(p) {
  for (const action of ['home', 'openInstitution:i', 'openSubject:s']) await act(p, action);
}
async function roll(p, date) {
  await enter(p);
  await act(p, 'attendance');
  await act(p, 'chooseAttendanceDate');
  await field(p, 'date').fill(date);
  await submit(p);
  await act(p, 'setAttendance:a:T');
  await act(p, 'setAttendance:b:J');
  await act(p, 'saveAttendance');
  await act(p, 'home');
}
for (const engine of [chromium, firefox, webkit]) {
  if (process.env.ONLY_ENGINE && process.env.ONLY_ENGINE !== engine.name()) continue;
  test(
    engine.name() + ' · perfiles privados, autenticación, Firestore y pérdida de red',
    { timeout: 140000 },
    async () => {
      const path = await mkdtemp(join(tmpdir(), 'docente-'));
      const files = buildPersonal(path);
      const id = crypto.randomUUID();
      const u = {
        sub: id,
        email: 'docente' + id + '@example.invalid',
        email_verified: true,
        name: 'Docente ficticio',
      };
      // Solo en la distribución temporal y el origen de prueba. Se mantienen el SDK y las reglas.
      async function patch(f, from, to) {
        const body = await readFile(join(path, f), 'utf8');
        assert(body.match(from), 'No se encontró ' + f);
        await writeFile(join(path, f), body.replace(from, to));
      }
      await patch(
        'index.html',
        /connect-src 'self'/,
        "connect-src 'self' http://127.0.0.1:9099 http://127.0.0.1:8181",
      );
      await patch(
        'sync/connection.mjs',
        /const popup\s*=.*?;/s,
        "identity.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});" +
          "lite.connectFirestoreEmulator(db,'127.0.0.1',8181);" +
          'const popup=a=>identity.signInWithCredential(a,identity.GoogleAuthProvider.credential(' +
          'globalThis.anotherUser ? ' +
          JSON.stringify(
            JSON.stringify({ ...u, sub: id + '2', email: 'second' + id + '@example.invalid' }),
          ) +
          ' : ' +
          JSON.stringify(JSON.stringify(u)) +
          '));',
      );
      const server = localServer(path, new Set(files));
      await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
      const url = 'http://127.0.0.1:' + server.address().port + '/';
      const env = await initializeTestEnvironment({
        projectId,
        firestore: {
          host: '127.0.0.1',
          port: 8181,
          rules: await readFile('sync/firestore.rules', 'utf8'),
        },
      });
      const browser = await engine.launch();
      const pages = [],
        errors = [];
      async function device(small) {
        const c = await browser.newContext({
          viewport: small ? { width: 360, height: 800 } : { width: 1280, height: 800 },
          locale: 'es-AR',
        });
        const p = await c.newPage();
        pages.push(p);
        p.setDefaultTimeout(9000);
        p.on('pageerror', (e) => {
          errors.push(e.name);
          console.log('pageerror', e.message.slice(0, 120));
        });
        p.on('request', (r) => {
          if (!r.url().startsWith('http://127.0.0.1:')) errors.push('red no local');
        });
        return p;
      }
      try {
        const a = await device(true);
        const uid = await prepare(a, url, 'copy');
        assert(uid);
        await bind(a);
        await expect(a.locator('#syncSpace [role=alert]')).toContainText('Acceso denegado');
        await env.withSecurityRulesDisabled((ctx) =>
          setDoc(doc(ctx.firestore(), 'config', 'owner'), { uid }),
        );
        await bind(a);
        await synced(a);
        // Abortar la transacción real después de preparar la cola y antes del commit.
        await btn(a, 'Pausar').click();
        await expect(btn(a, 'Reanudar')).toBeVisible();
        assert.equal(
          await a.evaluate(async () => {
            const old = IDBObjectStore.prototype.put;
            IDBObjectStore.prototype.put = function (...args) {
              const r = old.apply(this, args);
              if (this.name === 'keys') this.transaction.abort();
              return r;
            };
            try {
              await mutate(
                (d) => d.tasks.push({ id: 'no', title: 'Nunca persistir' }),
                'Fallo inyectado',
              );
              return false;
            } catch {
              return db().tasks.length === 0;
            } finally {
              IDBObjectStore.prototype.put = old;
            }
          }),
          true,
        );
        await a.reload();
        await unlock(a);
        await act(a, 'sync');
        assert.equal((await data(a)).tasks.length, 0);
        await expect(a.locator('#syncSpace')).toContainText('Pendientes de envío: 0');
        await expect(btn(a, 'Reanudar')).toBeVisible({ timeout: 10000 });
        await btn(a, 'Reanudar').click();
        await synced(a);
        await roll(a, '03032025');
        await act(a, 'sync');
        await synced(a);
        await a.close();
        const b = await device(false);
        assert.equal(await prepare(b, url, 'empty'), uid);
        await bind(b, 'Frase incorrecta del ensayo');
        await expect(b.locator('#syncSpace [role=alert]')).toContainText('frase');
        assert.equal((await data(b)).students.length, 0);
        await bind(b);
        await synced(b);
        assert.deepEqual((await data(b)).attendance[0].attendance, { a: 'T', b: 'J' });
        await enter(b);
        await act(b, 'grades');
        await field(b, 'value').fill('0');
        await field(b, 'exit').click();
        await act(b, 'home');
        await act(b, 'sync');
        await synced(b);
        const phone = await a.context().newPage();
        pages.push(phone);
        phone.setDefaultTimeout(9500);
        phone.on('dialog', (d) => d.accept());
        phone.on('pageerror', (e) => errors.push(e.name));
        await phone.goto(url);
        await unlock(phone);
        // El envío y la recepción deben funcionar antes de entrar al panel o pulsar un control.
        await expect.poll(async ()=>(await data(phone)).grades[0]?.value,{timeout:22000}).toBe(0);
        await idle(phone);
        await act(phone, 'sync');
        await synced(phone);
        assert.equal((await data(phone)).grades[0].value, 0);
        await expect
          .poll(() => phone.evaluate(() => checkOfflineFiles()), { timeout: 12000 })
          .toBe(true);
        if (engine === webkit)
          await phone.context().route(/^http:\/\/127\.0\.0\.1:(8181|9099)\//, (r) => r.abort());
        await phone.context().setOffline(true);
        await roll(phone, '04032025');
        if (engine === webkit) {
          // WebKit falla al navegar con setOffline. Cortar el origen y bloquear ambos emuladores.
          server.close();
          server.closeAllConnections();
          await expect
            .poll(() =>
              phone.evaluate(() =>
                fetch('./no-disponible').then(
                  () => false,
                  () => true,
                ),
              ),
            )
            .toBe(true);
          await phone.context().setOffline(false);
        }
        await phone.reload();
        await unlock(phone);
        assert.equal((await data(phone)).attendance.length, 2);
        await act(phone, 'sync');
        await expect(phone.locator('#syncSpace')).toContainText('Pendientes de envío: 1');
        if (engine === webkit) {
          await phone.context().unrouteAll();
          await new Promise((ok) => server.listen(Number(new URL(url).port), '127.0.0.1', ok));
        }
        await phone.context().setOffline(false);
        await phone.evaluate(() => window.dispatchEvent(new Event('online')));
        await synced(phone);
        await refresh(b);
        assert.equal((await data(b)).attendance.length, 2);
        await btn(b, 'Pausar').click();
        await expect(btn(b, 'Reanudar')).toBeVisible();
        const grade = (p, n) =>
          p.evaluate(
            (n) =>
              mutate((d) => {
                d.grades[0].value = n;
              }, 'Cambio de ensayo'),
            n,
          );
        await grade(b, 7);
        await grade(phone, 9);
        await synced(phone);
        await btn(b, 'Reanudar').click();
        await expect(b.locator('#syncSpace [role=status]')).toContainText('Conflicto', {
          timeout: 15000,
        });
        await btn(b, 'Revisar conflictos').click();
        await expect(b.locator('#syncSpace')).toContainText('Diferencia · Nota');
        await btn(b, 'Conservar este equipo').click();
        await synced(b);
        await refresh(phone);
        assert.deepEqual(
          (await data(phone)).grades.map((g) => g.value),
          [7],
        );
        await env.withSecurityRulesDisabled(async (ctx) => {
          const rows = await getDocs(collection(ctx.firestore(), 'personalSync', uid, 'records'));
          assert.equal(rows.size, 7);
          for (const r of rows.docs) {
            const v = r.data();
            assert(v.ciphertext.toUint8Array().length > 16);
            assert(!JSON.stringify(v).includes('Alfa, Ana'));
          }
        });
        await b.evaluate(() =>
          mutate((d) => {
            d.topics.push({
              id: 'clase',
              subjectId: 's',
              date: '2025-03-03',
              number: 1,
              content: 'Tema de ensayo',
              hours: 1,
            });
            d.units.push({ id: 'u', subjectId: 's', title: 'Unidad de ensayo', hours: 3 });
            d.tasks.push({ id: 't', title: 'Preparar clase' });
            d.holidays.push({ id: 'h', subjectId: 's', date: '2025-05-01', reason: 'Receso' });
            d.messages.push({
              id: 'm',
              subjectId: 's',
              title: 'Ensayo',
              body: 'Texto',
              date: '2025-03-03',
            });
            d.workSlots.push({ id: 'w', day: 3, start: '08:00', end: '09:00' });
            d.events.push({
              id: 'e',
              title: 'Reunión',
              date: '2025-03-05',
              scope: 'all',
              targets: [],
            });
            d.preferences = { days: 19 };
            d.alertReviews = [{ at: '2025-03-05', rows: [{ message: 'Revisar ejemplo' }] }];
          }, 'Resto de módulos'),
        );
        await synced(b);
        await refresh(phone);
        assert.deepEqual(await data(phone), await data(b));
        await btn(b, 'Cerrar sesión de Google').click();
        await expect(b.locator('#syncSpace')).toContainText('Sin sesión');
        await grade(b, 8);
        await b.reload();
        await unlock(b);
        await act(b, 'sync');
        await expect(b.locator('#syncSpace')).toContainText('Pendientes de envío: 1');
        assert.equal((await data(b)).grades[0].value, 8);
        await btn(b, 'Preparar Google').click();
        await b.evaluate(() => {
          window.anotherUser = true;
        });
        await btn(b, 'Ingresar con Google').click();
        await expect(b.locator('#syncSpace [role=alert]')).toContainText('propietario');
        await expect(b.locator('#syncSpace')).toContainText('Pendientes de envío: 1');
        assert.equal((await data(b)).grades[0].value, 8);
        // El paquete no depende del acceso a Google para exportarse.
        await btn(b, 'Descargar con pendientes').click();
        const password = 'Clave de copia de práctica';
        await field(b, 'packKey').fill(password);
        await field(b, 'packAgain').fill(password);
        const saved = b.waitForEvent('download');
        await btn(b, 'Guardar paquete cifrado').click();
        const file = await (await saved).path();
        const payload = await readFile(file, 'utf8');
        assert(!payload.includes('Alfa') && !payload.includes(uid) && !payload.includes(phrase));
        const tablet = await device(false);
        assert.equal(await prepare(tablet, url, 'empty'), uid);
        await tablet.locator('#syncSpace summary').click();
        await field(tablet, 'pack').setInputFiles(file);
        await field(tablet, 'packPassword').fill(password);
        await bind(tablet);
        await expect(btn(tablet, 'Reanudar')).toBeVisible({ timeout: 14000 });
        assert.deepEqual(await data(tablet), await data(b));
        await btn(tablet, 'Reanudar').click();
        await synced(tablet);
        await refresh(phone);
        assert.equal((await data(phone)).grades[0].value, 8);
        await btn(tablet, 'Desvincular este equipo').click();
        await expect(tablet.locator('#syncSpace [role=status]')).toHaveText('Sin vincular');
        await tablet.reload();
        await unlock(tablet);
        await act(tablet, 'sync');
        assert.deepEqual(await data(tablet), await data(b));
        await expect(tablet.locator('#syncSpace [role=status]')).toHaveText('Sin vincular');
        assert.deepEqual(errors, []);
      } catch (e) {
        for (const p of pages.filter((x) => !x.isClosed())) {
          const info = await p
            .evaluate(() => [
              location.pathname,
              document.querySelector('h1')?.textContent,
                document.querySelector('#menuToggle')?.getAttribute('aria-expanded'),
                document.querySelector('#syncMenu')?.textContent,
                document.querySelector('#syncMenu')?.hidden,
              document.querySelector('#syncSpace [role=status]')?.textContent,
              document.querySelector('#syncSpace [role=alert]')?.textContent,
              document.querySelector('#dataNotice')?.innerText,
              document.querySelector('#toast')?.textContent,
            ])
            .catch(() => null);
          console.log(info);
        }
        throw e;
      } finally {
        await browser.close();
        await env.cleanup();
        server.close();
        await rm(path, { recursive: true, force: true });
      }
    },
  );
}
