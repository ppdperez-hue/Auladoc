import { localServer } from '../scripts/serve.mjs';
import { test as base, expect } from '@playwright/test';
export { expect };
export const test = base.extend({
  offlineOrigin: async ({}, use) => {
    const server = localServer();
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
    const url = 'http://127.0.0.1:' + server.address().port + '/Auladoc/';
    const stop = () => {
      server.close();
      server.closeAllConnections();
    };
    try {
      await use({ url, stop });
    } finally {
      if (server.listening) stop();
    }
  },
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('dialog', (dialog) => dialog.accept());
    await use(page);
    expect(errors, 'Errores de JavaScript en la página').toEqual([]);
  },
});
export function fixture() {
  return {
    version: 61,
    institutions: [{ id: 'i', name: 'Escuela de prueba', place: 'Centro' }],
    subjects: [
      {
        id: 's',
        institutionId: 'i',
        name: 'Física I',
        type: 'Asignatura',
        regime: 'Anual',
        weekdays: [1, 2, 3, 4, 5],
        start: '2025-03-01',
        end: '2025-12-01',
        minAttendance: 75,
      },
    ],
    students: [
      {
        id: 'a',
        name: 'Alfa, Ana',
        dni: '00123',
        legajo: 'L1',
        subjectId: 's',
        observations: 'Observación privada',
      },
      { id: 'b', name: 'Beta, Beto', dni: '00456', subjectId: 's' },
    ],
    grades: [],
    attendance: [],
    events: [],
    holidays: [],
    topics: [],
    tasks: [],
    workSlots: [],
  };
}
export async function open(
  page,
  d = fixture(),
  key = 'auladoc_v061',
  url = './',
  readyTimeout = 5000,
) {
  if (d)
    await page.addInitScript(
      ([k, v]) => {
        if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v));
      },
      [key, d],
    );
  await page.goto(url);
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true', {
    timeout: readyTimeout,
  });
}
export async function act(p, id) {
  const controls = p.locator('[data-action="' + id + '"]:visible');
  if (
    !(await controls.count()) &&
    (await p.locator('#menuToggle').isVisible()) &&
    (await p.locator('.desktopNav [data-action="' + id + '"]').count())
  )
    await p.locator('#menuToggle').click();
  await controls.first().click();
  await idle(p);
}
export async function idle(p) {
  await expect
    .poll(() =>
      p.evaluate(() => !localStore.pending() && !document.querySelector('form[data-busy]')),
    )
    .toBe(true);
}
export async function enter(p, d, url) {
  await open(p, d, undefined, url);
  await act(p, 'openInstitution:i');
  await act(p, 'openSubject:s');
}
export const data = (p) => p.evaluate(() => db());
export const field = (p, name) => p.locator('[name="' + name + '"]:visible').last();
export async function submit(p, selector = '#modalForm') {
  await p.locator(selector + ' button.primary').click();
  await idle(p);
}
export async function download(p, fn) {
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 6500 }), fn()]);
  return dl;
}
export async function upload(p, name, buffer, type = 'application/json') {
  await p
    .locator('#restoreFile')
    .setInputFiles({ name, mimeType: type, buffer: Buffer.from(buffer) });
}

// WebKit bloquea la navegación antes de consultar el worker si se activa setOffline.
// En los tres motores detenemos el servidor real y comprobamos que la red no responde.
export async function disconnect(page, origin, browserName) {
  origin.stop();
  await expect
    .poll(() =>
      page.evaluate(() =>
        fetch('no-cache-' + Date.now()).then(
          () => false,
          () => true,
        ),
      ),
    )
    .toBe(true);
  await page.context().setOffline(true);
  if (browserName === 'firefox') await page.reload();
  await expect(page.locator('#connectStatus')).toContainText('Sin conexión · datos locales');
  if (browserName === 'webkit') await page.context().setOffline(false);
}
