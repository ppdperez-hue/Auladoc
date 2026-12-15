import { test, expect, enter, fixture, act, data, disconnect } from './base.js';
import { readFileSync } from 'node:fs';
test('vista de texto e imagen sin servidor desde Archivos y Biblioteca, sin importar ni alterar datos', async ({
  page: p,
  offlineOrigin,
  browserName,
}) => {
  await enter(p, fixture(), offlineOrigin.url);
  await expect.poll(() => p.evaluate(() => checkOfflineFiles()), { timeout: 14000 }).toBe(true);
  await disconnect(p, offlineOrigin, browserName);
  if (browserName === 'firefox') {
    await act(p, 'openInstitution:i');
    await act(p, 'openSubject:s');
  }
  const before = await data(p);
  await act(p, 'documents');
  await act(p, 'previewLocal');
  const load = (name, bytes, mimeType = 'text/plain') =>
    p.locator('#previewInput').setInputFiles({ name, mimeType, buffer: Buffer.from(bytes) });
  const sample = 'Año;Descripción\n1;Trabajo práctico <b>literal</b>';
  for (const ext of ['md', 'txt', 'csv']) {
    await load('Documento.' + ext, sample);
    await expect(p.locator('#previewContent pre')).toHaveText(sample);
    await expect(p.locator('#previewContent b')).toHaveCount(0);
  }
  await p.getByRole('button', { name: 'Cerrar', exact: true }).click();
  await expect(p.locator('#previewContent')).toHaveCount(0);
  await act(p, 'library');
  await act(p, 'previewLocal');
  await load('Material.png', readFileSync('icons/app-192.png'), 'image/png');
  const image = p.getByRole('img', { name: 'Material.png' });
  await expect(image).toBeVisible();
  expect(await image.evaluate((el) => el.naturalWidth)).toBe(192);
  const jpeg = await p.evaluate(() =>
    document.createElement('canvas').toDataURL('image/jpeg').split(',')[1],
  );
  await load('Foto.jpg', Buffer.from(jpeg, 'base64'), 'image/jpeg');
  await expect(p.getByRole('img', { name: 'Foto.jpg' })).toBeVisible();
  await load('Documento.jpg', sample);
  await expect(p.locator('#previewStatus')).toContainText('no tiene el formato');
  await expect(image).toHaveCount(0);
  await load('Grande.txt', Buffer.alloc(512 * 1024 + 1));
  await expect(p.locator('#previewStatus')).toContainText('tamaño permitido');
  await load('Vacio.csv', '');
  await expect(p.locator('#previewStatus')).toContainText('vacío');
  await load('Página.html', sample);
  await expect(p.locator('#previewStatus')).toContainText('no compatible');
  await p.keyboard.press('Escape');
  await expect(p.locator('#previewContent')).toHaveCount(0);
  expect(await data(p)).toEqual(before);
});
