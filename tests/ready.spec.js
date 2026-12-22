import {
  test,
  expect,
  open,
  act,
  field,
  submit,
  idle,
  data,
  download,
  upload,
  disconnect,
} from './base.js';
import { readFile } from 'node:fs/promises';

const demoPass = 'Frase para probar el perfil 123';
const gate = 'dialog.safe-gate[open]';
async function createProfile(p, source = 'empty') {
  if (source === 'copy') await act(p, 'privacy');
  await act(p, 'privateNew');
  const code = await p.locator('.recovery-code').innerText();
  await field(p, 'new').fill(demoPass);
  await field(p, 'repeat').fill(demoPass);
  await field(p, 'source').selectOption(source);
  await p.locator('#modalForm input[type=checkbox]').check();
  await p.locator('#modalForm button.primary').click();
  await expect(p.locator(gate)).toBeVisible({ timeout: 10000 });
  return code;
}
async function unlock(p, pass = demoPass) {
  await p.locator(gate + ' [name=pass]').fill(pass);
  await p.locator(gate + ' button.primary').click();
  await expect(p.locator(gate)).toHaveCount(0);
  await expect(p.locator('#lockProfile')).toBeVisible();
  await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
}
test('primer inicio privado, alta guiada, bloqueo, recuperación y espacio original independiente', async ({
  page: p,
}) => {
  test.setTimeout(60000);
  await open(p, null);
  const code = await createProfile(p);
  await unlock(p);
  await p.locator('.first-steps [data-action=newInstitution]').click();
  await field(p, 'name').fill('Instituto de ejemplo');
  await submit(p, '#institutionForm');
  await act(p, 'firstSubject');
  await field(p, 'name').fill('Materia de ejemplo');
  await field(p, 'start').fill('01032025');
  await field(p, 'end').fill('31122025');
  await p.locator('[name=weekday][value="1"]').check();
  await submit(p, '#subjectForm');
  await act(p, 'home');
  await act(p, 'firstRoster');
  await act(p, 'newStudent');
  await field(p, 'apellido').fill('Ejemplo');
  await field(p, 'nombre').fill('Alicia');
  await submit(p, '#studentForm');
  const records = await data(p);
  expect(records.students[0].name).toBe('Ejemplo, Alicia');
  await act(p, 'privateLock');
  await expect(p.locator(gate)).toBeVisible();
  expect(
    await p.evaluate(() => {
      try {
        db();
        return false;
      } catch {
        return true;
      }
    }),
  ).toBe(true);
  await unlock(p);
  expect(await data(p)).toEqual(records);
  await p.reload();
  await p.locator(gate + ' summary').click();
  const nextPass = 'Acceso nuevo solo de ejemplo';
  await field(p, 'token').fill(code);
  await field(p, 'new').fill(nextPass);
  await field(p, 'repeat').fill(nextPass);
  await p.locator(gate + ' details input[type=checkbox]').check();
  const newCode = await p.locator(gate + ' code').innerText();
  await p.locator(gate + ' details button').click();
  await expect(p.locator(gate + ' code')).not.toHaveText(newCode);
  await unlock(p, nextPass);
  expect(await data(p)).toEqual(records);
  expect(await p.evaluate(() => JSON.stringify(localStorage))).not.toContain('Alicia');
  await act(p, 'privacy');
  await p.locator('[data-action="privateOpen"]').click();
  await expect(p.locator('.first-steps [data-action=privateNew]')).toBeVisible();
  expect((await data(p)).students).toHaveLength(0);
});

test('lista privada sin conexión, guardar borrador, reabrir, confirmar y buscar estados desde Listas', async ({
  page: p,
  offlineOrigin,
  browserName,
}) => {
  test.setTimeout(60000);
  await open(p, undefined, undefined, offlineOrigin.url);
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await createProfile(p, 'copy');
  await unlock(p);
  await disconnect(p, offlineOrigin, browserName);
  if (browserName === 'firefox') await unlock(p);
  await act(p, 'openInstitution:i');
  await act(p, 'openSubject:s');
  await act(p, 'attendance');
  await act(p, 'chooseAttendanceDate');
  await field(p, 'date').fill('03032025');
  await submit(p);
  await act(p, 'setAttendance:a:T');
  await act(p, 'setAttendance:b:J');
  await act(p, 'draftSave');
  expect((await data(p)).attendance).toEqual([]);
  await p.reload();
  await unlock(p);
  await act(p, 'draftResume');
  await expect(p.locator('[data-action="setAttendance:a:T"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await act(p, 'saveAttendance');
  await expect.poll(async () => (await data(p)).attendance).toHaveLength(1);
  await p.reload();
  await unlock(p);
  await expect(p.locator('[data-action=draftResume]')).toHaveCount(0);
  await act(p, 'quickList');
  await p.locator('#savedClass').selectOption('s');
  await p.locator('#savedDate').fill('2025-03-03');
  await p.locator('#savedLists [data-action^="rollView:"]').click();
  await expect(p.locator('#rollStudents [data-mark=T]')).toContainText('Alfa, Ana');
  await expect(p.locator('#rollStudents [data-mark=J]')).toContainText('Beta, Beto');
  expect((await data(p)).attendance[0].attendance).toEqual({ a: 'T', b: 'J' });
});

test('doce combinaciones de inicio, orden de tarjetas, persistencia y búsqueda por teclado', async ({
  page: p,
}) => {
  await open(p);
  const original = await data(p);
  for (const mode of ['context', 'desk']) {
    await act(p, 'appearance');
    await field(p, 'mode').selectOption(mode);
    for (const palette of ['petrol', 'navy', 'nordic', 'sage', 'indigo', 'graphite']) {
      await field(p, 'palette').selectOption(palette);
      await expect(p.locator('html')).toHaveAttribute('data-palette', palette);
      await expect(p.locator('html')).toHaveAttribute('data-mode', mode);
      await expect(p.locator('html')).toHaveAttribute(
        'data-scheme',
        palette === 'graphite' ? 'dark' : 'light',
      );
    }
    await act(p, 'home');
    await expect(p.locator('.desk-grid')).toHaveCount(mode === 'desk' ? 1 : 0);
  }
  const widget = p.locator('[data-widget]').first();
  const first = await widget.getAttribute('data-widget');
  await widget.locator('summary').last().click();
  await widget.locator('[data-arrange="down"]').click();
  await p.reload();
  await expect(p.locator('[data-widget]').nth(1)).toHaveAttribute('data-widget', first);
  await expect(p.locator('html')).toHaveAttribute('data-scheme', 'dark');
  await p.keyboard.press('Control+k');
  await p.locator('dialog.finder input').fill('Alfa');
  await p.keyboard.press('Enter');
  await expect(p.locator('#appView')).toContainText('Alfa, Ana');
  expect(await data(p)).toEqual(original);
});

test('configurar seguimiento, revisar documentos y recuperar una copia parcial protegida', async ({
  page: p,
}) => {
  await open(p);
  await act(p, 'openInstitution:i');
  await act(p, 'follow:i');
  await act(p, 'followConfig:i');
  await field(p, 'header').fill('Ciclo de ejemplo');
  await submit(p);
  await p.locator('summary').filter({ hasText: 'Documentación' }).first().click();
  await p.locator('[data-action^="docReview:s:"]').first().click();
  await field(p, 'notes').fill('Seguimiento de ejemplo');
  await submit(p);
  expect(JSON.stringify((await data(p)).subjects)).toContain('Seguimiento de ejemplo');
  await act(p, 'home');
  await act(p, 'openInstitution:i');
  await act(p, 'sealSchool:i');
  await field(p, 'pass').fill(demoPass);
  await field(p, 'verify').fill(demoPass);
  const file = await download(p, () => submit(p));
  const content = await readFile(await file.path(), 'utf8');
  expect(content).not.toContain('Alfa');
  await act(p, 'home');
  await act(p, 'deleteInstitution:i');
  await idle(p);
  expect((await data(p)).institutions).toHaveLength(0);
  await upload(p, 'copia.json', content);
  await field(p, 'pass').fill(demoPass);
  await submit(p);
  await field(p, 'add').check();
  await submit(p);
  const d = await data(p);
  expect(d.institutions[0].adFollow.header).toBe('Ciclo de ejemplo');
  expect(d.students).toHaveLength(2);
  expect(JSON.stringify(d.subjects)).toContain('Seguimiento de ejemplo');
});

test('respaldo completo de un perfil y restauración en otro navegador vacío desde la distribución docente', async ({
  page: p,
  browser,
}) => {
  test.setTimeout(65000);
  const { buildPersonal } = await import('../scripts/docente.mjs');
  const { localServer } = await import('../scripts/serve.mjs');
  const { mkdtemp, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const path = await mkdtemp(join(tmpdir(), 'auladoc-docente-'));
  const assets = buildPersonal(path);
  const server = localServer(path, new Set(assets));
  const ctx = await browser.newContext();
  try {
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
    const url = 'http://127.0.0.1:' + server.address().port + '/';
    await open(p, undefined, undefined, url);
    await createProfile(p, 'copy');
    await unlock(p);
    const expected = await data(p);
    await p.locator('#btnBackup').click();
    const pass = 'Respaldo de ejemplo 456';
    await field(p, 'pass').fill(pass);
    await field(p, 'verify').fill(pass);
    const file = await download(p, () => submit(p));
    const bytes = await readFile(await file.path(), 'utf8');
    expect(bytes).not.toContain('Alfa');
    const q = await ctx.newPage();
    const errors = [];
    q.on('pageerror', (e) => errors.push(e.message));
    q.on('dialog', (d) => d.accept());
    await open(q, null, undefined, url + 'acceso.html');
    await expect(q.locator('#ensayo')).toHaveCount(0);
    await createProfile(q);
    await unlock(q);
    expect((await data(q)).students).toHaveLength(0);
    await upload(q, 'recuperar.json', bytes);
    await field(q, 'pass').fill(pass);
    await submit(q);
    await field(q, 'approved').check();
    await submit(q);
    await expect.poll(async () => await data(q)).toEqual(expected);
    await expect.poll(() => q.evaluate(() => checkOfflineFiles()), { timeout: 12000 }).toBe(true);
    server.close();
    server.closeAllConnections();
    await q.goto(url);
    await unlock(q);
    expect(await data(q)).toEqual(expected);
    await expect(q.locator('#profileStatus')).toContainText('Perfil privado');
    expect(errors).toEqual([]);
  } finally {
    await ctx.close();
    if (server.listening) {
      server.close();
      server.closeAllConnections();
    }
    await rm(path, { force: true, recursive: true });
  }
});

test('bloqueo al vencer el plazo, clave incorrecta, sesión terminada y salida segura', async ({
  page: p,
}) => {
  test.setTimeout(55000);
  await open(p);
  await createProfile(p, 'copy');
  await unlock(p);
  await act(p, 'privacy');
  await p.locator('#idleMinutes').selectOption('2');
  await idle(p);
  await act(p, 'home');
  const records = await data(p);
  await p.clock.install();
  await p.keyboard.press('End');
  await p.clock.fastForward(121000);
  await expect(p.locator(gate)).toBeVisible();
  await p.keyboard.press('Escape');
  await expect(p.locator(gate)).toBeVisible();
  await field(p, 'pass').fill('Acceso incorrecto de ejemplo');
  await p.locator(gate + ' button.primary').click();
  await expect(p.locator(gate + ' [role=alert]').first()).toContainText('no coincide');
  await p.clock.fastForward(1500);
  await unlock(p);
  expect(await data(p)).toEqual(records);
  await act(p, 'privacy');
  await p.locator('[data-action=privateExit]').click();
  await expect(p.locator(gate)).toBeVisible();
  await expect(p.locator('#appView')).not.toContainText('Escuela de prueba');
  await unlock(p);
  expect(await data(p)).toEqual(records);
});

test('personalizar y mover el escritorio sin red, transferir el diseño sin alumnos y restablecer', async ({
  page: p,
  offlineOrigin,
  browserName,
}) => {
  test.setTimeout(50000);
  await open(p, undefined, undefined, offlineOrigin.url);
  await expect.poll(() => p.evaluate(() => checkOfflineFiles()), { timeout: 15000 }).toBe(true);
  await disconnect(p, offlineOrigin, browserName);
  const original = await data(p);
  const root = p.locator('html');
  await act(p, 'appearance');
  await expect(root).toHaveAttribute('data-palette', 'petrol');
  await expect(root).toHaveAttribute('data-mode', 'context');
  await expect(root).toHaveAttribute('data-motion', 'balanced');
  await field(p, 'mode').selectOption('desk');
  for (const [k, options] of Object.entries({
    face: ['inter', 'native', 'manrope', 'mix'],
    density: ['compact', 'normal', 'wide'],
    motion: ['off', 'fluid', 'balanced', 'quick'],
    scheme: ['dark', 'light'],
    size: ['112', '125', '150', '100'],
  })) {
    for (const opt of options) {
      await field(p, k).selectOption(opt);
      if (k === 'size') expect(await root.evaluate((e) => e.style.fontSize)).toBe(opt + '%');
      else await expect(root).toHaveAttribute('data-' + k, opt);
    }
  }
  await p.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await field(p, 'scheme').selectOption('auto');
  await expect(root).toHaveAttribute('data-scheme', 'dark');
  await p.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await expect(root).toHaveAttribute('data-scheme', 'light');
  await act(p, 'home');
  const widget = p.locator('[data-widget]').first();
  const originalWidget = await widget.getAttribute('data-widget');
  const fold = widget.locator('[data-arrange=fold]');
  await fold.click();
  await expect(fold).toHaveAttribute('aria-expanded', 'false');
  await fold.click();
  await expect(fold).toHaveAttribute('aria-expanded', 'true');
  const wide = await widget.evaluate((e) => e.classList.contains('wide'));
  await widget.locator('summary').last().click();
  await widget.locator('[data-arrange=wide]').click();
  expect(await widget.evaluate((e) => e.classList.contains('wide'))).toBe(!wide);
  await widget.locator('[data-arrange=visible]').click();
  await expect(widget).not.toHaveAttribute('data-widget', originalWidget);
  await act(p, 'appearance');
  await p.locator('details summary').filter({ hasText: 'Llevar la apariencia' }).click();
  const dl = await download(p, () => p.locator('#exportDesign').click());
  const file = await readFile(await dl.path());
  expect(file.toString()).not.toMatch(/Escuela de prueba|Física I|Alfa|Ana|L1|Observación privada/);
  await act(p, 'resetAppearance');
  await expect(root).toHaveAttribute('data-mode', 'context');
  await p
    .locator('#importDesign')
    .setInputFiles({ name: 'apariencia.json', mimeType: 'application/json', buffer: file });
  await expect(root).toHaveAttribute('data-mode', 'desk');
  await act(p, 'deskSettings');
  await act(p, 'deskReset');
  await act(p, 'home');
  await expect(widget).toHaveAttribute('data-widget', originalWidget);
  await p.reload();
  await expect(root).toHaveAttribute('data-density', 'wide');
  await expect(root).toHaveAttribute('data-mode', 'desk');
  await act(p, 'finder');
  await p.locator('dialog.finder input').fill('Alfa');
  await expect(p.locator('dialog.finder .results')).toContainText('Ana');
  await p.keyboard.press('Escape');
  expect(await data(p)).toEqual(original);
});

test('el encabezado mantiene contraste desde el primer instante en las seis paletas', async ({
  page: p,
}) => {
  await open(p);
  for (const palette of ['petrol', 'navy', 'nordic', 'sage', 'indigo', 'graphite']) {
    await act(p, 'appearance');
    await field(p, 'palette').selectOption(palette);
    await act(p, 'home');
    const result = await p.locator('.hero').evaluate((hero) => {
      const style = getComputedStyle(hero);
      const light = (rgb) => {
        const [r, g, b] = rgb
          .match(/[\d.]+/g)
          .slice(0, 3)
          .map((x) => Number(x) / 255)
          .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const bg = light(style.backgroundColor);
      const ratio = Math.min(
        ...[...hero.querySelectorAll('p,h1')].map((el) => {
          const fg = light(getComputedStyle(el).color);
          return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
        }),
      );
      const frames = hero.getAnimations().flatMap((a) => a.effect.getKeyframes());
      return {
        ratio,
        opaque:
          frames.every((f) => f.opacity === undefined || Number(f.opacity) === 1) &&
          Number(style.opacity) === 1,
      };
    });
    expect(result.ratio, palette).toBeGreaterThanOrEqual(4.5);
    expect(result.opaque, palette).toBe(true);
  }
});
