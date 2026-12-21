import { test as base, expect, open, act, data, fixture, download, submit, field } from './base.js';
import { localServer } from '../scripts/serve.mjs';
import { buildTrial } from '../scripts/ensayo.mjs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
const test = base.extend({
  trial: async ({}, use) => {
    const root = mkdtempSync(join(tmpdir(), 'auladoc-qa-'));
    const assets = buildTrial(root);
    const server = localServer(root, new Set([...assets, 'sw.js']));
    await new Promise((done) => server.listen(0, '127.0.0.1', done));
    const url = 'http://127.0.0.1:' + server.address().port + '/';
    const stop = () => {
      if (server.listening) {
        server.close();
        server.closeAllConnections();
      }
    };
    try {
      await use({ url, stop });
    } finally {
      stop();
      rmSync(root, { recursive: true, force: true });
    }
  },
});
const qa = (page, action) => page.locator('[data-qa="' + action + '"]');
test('guía en sitio aislado, sin escribir sobre datos previos', async ({ page, trial }) => {
  const initial = fixture();
  await open(page, initial, 'ensayo_rc2_v061', trial.url);
  await expect(page.locator('#ensayo')).toContainText('Hay otros datos');
  await expect(qa(page, 'seed')).toHaveCount(0);
  expect((await data(page)).students).toEqual(initial.students);
});
test('guía RC2 con guardado real, recarga sin servidor y comparación de copia', async ({
  page: p,
  trial,
  context,
  browserName,
}) => {
  const panel = p.locator('#ensayo');
  await p.addInitScript(() => {
    // Un cambio de estado no debe reemplazar el control entre pointerdown y click.
    const observer = new MutationObserver(() => {
      const start = document.querySelector('[data-qa="seed"]');
      if (start) {
        window.firstStartButton = start;
        observer.disconnect();
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await open(p, fixture(), 'auladoc_v061', trial.url);
  await expect(panel).toContainText('Listo para usar sin conexión', { timeout: 15000 });
  expect(await qa(p, 'seed').evaluate((button) => button === window.firstStartButton)).toBe(true);
  expect(await p.evaluate(() => JSON.parse(localStorage.getItem('auladoc_v061')).subjects[0].id)).toBe(
    's',
  );
  expect(
    await p.evaluate(() =>
      fetch('manifest.webmanifest')
        .then((r) => r.json())
        .then((m) => m.short_name),
    ),
  ).toBe('AulaDoc QA');
  if (browserName === 'chromium') {
    const cdp = await context.newCDPSession(p);
    expect((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors).toEqual([]);
  }
  await qa(p, 'seed').click();
  await expect(panel).toContainText('Instalá AulaDoc Pruebas');
  await qa(p, 'browser').click();
  await expect(panel).toContainText('Desconectá el dispositivo');
  expect((await data(p)).attendance.length).toBe(3);
  await expect(qa(p, 'list')).toHaveCount(0);
  await p.reload();
  await expect(panel).toContainText('Desconectá el dispositivo');
  trial.stop();
  await context.setOffline(true);
  if (browserName === 'firefox') await p.reload();
  await qa(p, 'list').click();
  await act(p, 'setAttendance:qa:T');
  await act(p, 'saveAttendance');
  await expect(panel).toContainText('Lista guardada sin conexión');
  const written = await data(p);
  expect(written.attendance[3].attendance).toEqual({ qa: 'T', qb: 'P' });
  if (browserName === 'webkit') await context.setOffline(false);
  await p.reload();
  await expect(p.locator('.homeHero')).toBeVisible();
  expect(await data(p)).toEqual(written);
  await qa(p, 'review').click();
  await expect(p.locator('#rollTitle')).toContainText('31/03/2025');
  await expect(p.locator('#rollStudents [data-mark=T]')).toContainText('Ana');
  await expect(p.locator('#rollStudents [data-mark=P]')).toContainText('Bruno');
  await expect(p.locator('[data-action=saveAttendance]')).toHaveCount(0);
  expect(await data(p)).toEqual(written);
  await qa(p, 'home').click();
  if (browserName === 'webkit') {
    // El servidor sigue apagado. La guía no atribuye al navegador una señal de desconexión que no dio.
    await expect(panel).toContainText('Lista guardada sin conexión');
    await expect(qa(p, 'backup')).toHaveCount(0);
    return;
  }
  await expect(panel).toContainText('Los datos siguen ahí');
  await context.setOffline(false);
  const file = await download(p, () => qa(p, 'backup').click());
  const buffer = readFileSync(await file.path());
  const pick = (b) =>
    p
      .locator('#qa-file')
      .setInputFiles({ name: 'prueba.json', mimeType: 'application/json', buffer: b });
  await pick(Buffer.from('{"app":"AulaDoc"}'));
  await expect(panel).toContainText('La copia no coincide');
  const altered = JSON.parse(buffer);
  altered.data.students[0].name = 'Modificación de prueba';
  await pick(Buffer.from(JSON.stringify(altered)));
  await expect(panel).toContainText('La copia no coincide');
  expect(await data(p)).toEqual(written);
  await pick(buffer);
  await expect(panel).toContainText('La copia coincide');
  const result = await panel.locator('textarea').inputValue();
  expect(result).toContain('JSON idéntico sí');
  expect(result).toContain('Vista independiente detectada pendiente');
  expect(result).not.toMatch(/00123|00456|Alfa|Beta|Ana|Bruno|Escuela|Física/);
  expect(await data(p)).toEqual(written);
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('restaura en otro perfil únicamente la copia ficticia completa y después de confirmar', async ({
  page: p,
  trial,
  browser,
}) => {
  await open(p, null, undefined, trial.url);
  await qa(p, 'seed').click();
  await expect(p.locator('#ensayo')).toContainText('Instalá');
  await act(p, 'openInstitution:qi');
  await act(p, 'openSubject:qs');
  await p.evaluate(() => {
    ctx.attendanceDate = '2025-03-31';
    attendanceView('take');
  });
  await act(p, 'setAttendance:qa:T');
  await act(p, 'saveAttendance');
  const written = await data(p);
  const file = await download(p, () => p.locator('#btnBackup').click());
  const buffer = readFileSync(await file.path());
  const second = await browser.newContext();
  try {
    const q = await second.newPage();
    await open(q, null, undefined, trial.url);
    const original = await data(q);
    const select = (b) =>
      q
        .locator('#qa-incoming')
        .setInputFiles({ name: 'ejemplo.json', mimeType: 'application/json', buffer: b });
    const invalid = JSON.parse(buffer);
    invalid.data.students[1].observations = 'Otro dato ajeno a la prueba';
    await select(Buffer.from(JSON.stringify(invalid)));
    await expect(q.locator('#ensayo')).toContainText('Solo se admite la copia original');
    await select(buffer);
    await expect(q.locator('#modalForm')).toContainText('Asistencias · 4');
    await q.locator('#closeModal').click();
    expect(await data(q)).toEqual(original);
    await select(buffer);
    await field(q, 'approved').check();
    await submit(q);
    await expect(q.locator('#ensayo')).toContainText('Copia restaurada en una base vacía');
    await q.reload();
    await expect(q.locator('#ensayo')).toContainText('Copia restaurada en una base vacía');
    expect(await data(q)).toEqual(written);
    expect(await data(p)).toEqual(written);
    await expect(q.locator('#qa-incoming')).toHaveCount(0);
  } finally {
    await second.close();
  }
});

test('cierre total, arranque del navegador sin servidor y lectura completa del perfil', async ({
  playwright,
  browserName,
  trial,
}, info) => {
  test.setTimeout(90000);
  const root = mkdtempSync(join(tmpdir(), 'auladoc-perfil-'));
  let context;
  const launch = (offline) =>
    playwright[browserName].launchPersistentContext(root, {
      headless: true,
      offline,
      locale: 'es-AR',
      timezoneId: 'America/Argentina/Mendoza',
      ...(info.project.name === 'movil'
        ? { isMobile: true, hasTouch: true, viewport: { width: 360, height: 800 } }
        : {}),
    });
  try {
    context = await launch(false);
    const p = await context.newPage();
    await open(p, null, undefined, trial.url);
    await expect(p.locator('#ensayo')).toContainText('Listo para usar sin conexión', { timeout: 24000 });
    await qa(p, 'seed').click();
    await qa(p, 'browser').click();
    await expect(p.locator('#ensayo')).toContainText('Desconectá el dispositivo');
    trial.stop();
    await context.setOffline(true);
    if (browserName === 'firefox') await p.reload();
    await qa(p, 'list').click();
    await act(p, 'setAttendance:qa:T');
    await act(p, 'saveAttendance');
    await expect(p.locator('#ensayo')).toContainText('Lista guardada sin conexión');
    const before = await data(p);
    await context.close();
    // WebKit interrumpe las navegaciones antes del worker con offline=true.
    context = await launch(browserName !== 'webkit');
    const reopened = await context.newPage();
    await open(reopened, null, undefined, trial.url);
    expect(await data(reopened)).toEqual(before);
    expect(await reopened.evaluate(() => checkOfflineFiles())).toBe(true);
    expect(
      await reopened.evaluate(() =>
        fetch('./sin-servidor').then(
          () => false,
          () => true,
        ),
      ),
    ).toBe(true);
    if (browserName !== 'webkit')
      await expect(reopened.locator('#ensayo')).toContainText('Los datos siguen ahí');
  } finally {
    await context?.close();
    rmSync(root, { recursive: true, force: true });
  }
});

test('la entrada alternativa conserva los datos de ensayo entre rutas y sin servidor', async ({
  page: p,
  trial,
}) => {
  await open(p, null, undefined, trial.url + 'acceso.html');
  const panel = p.locator('#ensayo');
  await expect(panel).toContainText('Listo para usar sin conexión', { timeout: 15000 });
  await qa(p, 'seed').click();
  await expect(panel).toContainText('Instalá AulaDoc Pruebas');
  const before = await data(p);
  expect(before.students).toHaveLength(2);
  trial.stop();
  for (const path of ['', 'acceso', 'acceso.html?volver=1', 'index.html']) {
    await p.goto(trial.url + path);
    await expect(panel).toContainText('Instalá AulaDoc Pruebas');
    expect(await data(p)).toEqual(before);
    expect(await p.evaluate(() => checkOfflineFiles())).toBe(true);
  }
});
