import { test, expect } from './base.js';
import { startPilot } from '../pilot/server.mjs';

async function login(p, lab, actor) {
  await p.goto(lab.url);
  await p.locator('#code').fill(lab.invite(actor));
  await p.locator('#login button').click();
  await expect(p.locator('#role')).toContainText(actor === 'Estudiante A' ? 'Estudiante' : actor);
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
