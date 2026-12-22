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
