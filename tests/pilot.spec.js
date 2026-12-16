import { test, expect } from './base.js';
import { startPilot } from '../pilot/server.mjs';

async function login(p, lab, actor) {
  await p.goto(lab.url);
  await p.locator('#code').fill(lab.invite(actor));
  await p.locator('#login button').click();
  await expect(p.locator('#role')).toContainText(
    actor === 'Estudiante A' ? 'Estudiante' : actor === 'Otro docente' ? 'Docente' : actor,
  );
}
test('práctica aislada, dos docentes, conflicto explícito y acceso individual', async ({
  page: p,
  browser,
}) => {
  const lab = await startPilot(),
    p2 = await browser.newPage();
  try {
    await login(p, lab, 'Docente');
    await login(p2, lab, 'Docente');
    const change = async (page, score) => {
      await page.locator('article input').first().fill(score);
      await page.getByText('Guardar').first().click();
    };
    await change(p, '8');
    await expect(p.locator('article').first()).toContainText('nota · 8');
    await change(p2, '9');
    await expect(p2.locator('#pending')).toContainText('Conflicto');
    await p2.getByText('Conservar actual').click();
    await expect(p2.locator('article').first()).toContainText('nota · 8');
    await p.locator('#exit').click();
    await expect(p.locator('#list')).toBeEmpty();
    await login(p, lab, 'Estudiante A');
    await expect(p.locator('article')).toHaveCount(1);
    await expect(p.locator('article')).toContainText('nota · 8');
    await expect(p.locator('body')).not.toContainText('Beta');
    await expect(p.locator('#list input')).toHaveCount(0);
    await login(p, lab, 'Directivo');
    await expect(p.locator('article')).toHaveCount(2);
    await expect(p.locator('#list')).toContainText('promedio · 4');
  } finally {
    await p2.close();
    lab.close();
  }
});
test('reintento de la cola local al volver la conexión', async ({ page: p, context }) => {
  const lab = await startPilot();
  try {
    await login(p, lab, 'Docente');
    await context.setOffline(true);
    await p.locator('article input').first().fill('4');
    await p.getByText('Guardar').first().click();
    await expect(p.locator('#pending')).toContainText('Cambio pendiente');
    await context.setOffline(false);
    await expect(p.locator('#pending')).toBeEmpty();
    await expect(p.locator('article').first()).toContainText('nota · 4');
  } finally {
    await context.setOffline(false);
    lab.close();
  }
});

const put = async (p, n) => {
  await p.locator('article input').first().fill(n);
  await p.getByText('Guardar').first().click();
};
const saved = (p) =>
  p.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('AulaDocPiloto');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const req = db.transaction('pendientes').objectStore('pendientes').getAll();
    const rows = await new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return rows.map((x) => [Object.keys(x).sort(), x.iv.length, x.payload.byteLength > 16]);
  });

test('la nota cero pendiente sobrevive al cierre, queda aislada por docente y se vacía al confirmar', async ({
  page: p,
  context,
}) => {
  const lab = await startPilot();
  try {
    await login(p, lab, 'Docente');
    await p.route('**/write', (r) => r.abort());
    await put(p, '0');
    await expect(p.locator('#pending')).toContainText('Pendientes cifrados');
    expect(await saved(p)).toEqual([[['iv', 'payload', 'stamp'], 12, true]]);
    expect(await p.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
    await p.close();
    const q = await context.newPage();
    await login(q, lab, 'Estudiante A');
    await expect(q.locator('article')).toContainText('nota · 7');
    await expect(q.locator('#pending')).toBeEmpty();
    await login(q, lab, 'Otro docente');
    await expect(q.locator('#pending')).toBeEmpty();
    await expect(q.locator('#list')).not.toContainText('Alfa');
    expect(await saved(q)).toHaveLength(1);
    await login(q, lab, 'Docente');
    await expect(q.locator('article').first()).toContainText('nota · 0');
    expect(await saved(q)).toEqual([]);
    await q.close();
  } finally {
    lab.close();
  }
});

test('un acuse perdido no duplica el retiro ni cambia la revisión al volver a entrar', async ({
  page: p,
}) => {
  const lab = await startPilot();
  try {
    await login(p, lab, 'Docente');
    const issued = [];
    p.on('request', (req) => {
      if (req.url() === lab.url + '/write') issued.push(req.postDataJSON().op);
    });
    await p.route(
      '**/write',
      async (r) => {
        const answer = await r.fetch();
        expect((await answer.json()).version).toBe(2);
        await r.abort();
      },
      { times: 1 },
    );
    await p.getByText('Retirar nota').first().click();
    await expect(p.locator('#pending')).toContainText('eliminada');
    await p.locator('#exit').click();
    await expect(p.locator('#pending')).toBeEmpty();
    await login(p, lab, 'Docente');
    await expect(p.locator('article').first()).toContainText('nota · Sin registro');
    await expect(p.locator('article').first()).toContainText('version · 2');
    expect(issued).toHaveLength(2);
    expect(issued[0]).toBe(issued[1]);
    expect(await saved(p)).toEqual([]);
  } finally {
    lab.close();
  }
});

test('un conflicto pendiente se restaura sin sobrescribir y se vuelve a comprobar al resolver', async ({
  page: p,
  browser,
}) => {
  const lab = await startPilot(),
    q = await browser.newPage();
  try {
    await login(p, lab, 'Docente');
    await login(q, lab, 'Docente');
    await put(q, '9');
    await expect(q.locator('article').first()).toContainText('nota · 9');
    await put(p, '4');
    await expect(p.locator('#pending')).toContainText('nota actual 9');
    await login(p, lab, 'Docente');
    await expect(p.locator('#pending')).toContainText('nota actual 9');
    await put(q, '6');
    await expect(q.locator('article').first()).toContainText('nota · 6');
    await p.getByText('Aplicar mi cambio').click();
    await expect(p.locator('#pending')).toContainText('nota actual 6');
    await p.getByText('Conservar actual').click();
    await expect(p.locator('#pending')).toBeEmpty();
    await expect(p.locator('article').first()).toContainText('nota · 6');
    expect(await saved(p)).toEqual([]);
  } finally {
    await q.close();
    lab.close();
  }
});

test('dos pestañas no pisan la cola compartida y una copia dañada no se envía ni se descarta', async ({
  page: p,
  context,
}) => {
  const lab = await startPilot(),
    q = await context.newPage();
  try {
    await login(p, lab, 'Docente');
    await login(q, lab, 'Docente');
    await p.route('**/write', (r) => r.abort());
    await put(p, '3');
    await expect(p.locator('#pending')).toContainText('Cambio pendiente');
    let sent = 0;
    q.on('request', (r) => {
      if (r.url() === lab.url + '/write') sent++;
    });
    await put(q, '8');
    await expect(q.locator('#status')).toContainText('Otra pestaña');
    expect(sent).toBe(0);
    await q.evaluate(
      () =>
        new Promise((ok, fail) => {
          const req = indexedDB.open('AulaDocPiloto');
          req.onsuccess = () => {
            const db = req.result,
              tx = db.transaction('pendientes', 'readwrite');
            tx.oncomplete = () => {
              db.close();
              ok();
            };
            tx.onabort = () => fail(tx.error);
            const cur = tx.objectStore('pendientes').openCursor();
            cur.onsuccess = () => {
              const row = cur.result.value;
              new Uint8Array(row.payload)[0] ^= 1;
              cur.result.update(row);
            };
          };
        }),
    );
    await q.locator('#refresh').click();
    await expect(q.locator('#status')).toContainText('No se pudo verificar');
    expect(await saved(q)).toHaveLength(1);
    expect(sent).toBe(0);
    await login(q, lab, 'Estudiante A');
    await expect(q.locator('article')).toContainText('nota · 7');
  } finally {
    await q.close();
    lab.close();
  }
});
