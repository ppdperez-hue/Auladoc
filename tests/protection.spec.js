import { test, expect, open, enter, act, data, upload, submit, field, download } from './base.js';
import { readFile } from 'node:fs/promises';

test('se puede cancelar la copia en claro y elegir el respaldo protegido sin una descarga adicional', async ({
  page: p,
}) => {
  await open(p);
  p.removeAllListeners('dialog');
  const requests = [],
    files = [];
  p.on('dialog', async (d) => {
    requests.push(d.message());
    await d.dismiss();
  });
  p.on('download', (dl) => files.push(dl.suggestedFilename()));
  await p.locator('#btnBackup').click();
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0]).toContain('sin cifrar');
  await act(p, 'archive');
  await act(p, 'seal');
  await field(p, 'pass').fill('ensayo-local-2026');
  await field(p, 'verify').fill('ensayo-local-2026');
  const dl = await download(p, () => submit(p));
  const item = JSON.parse(await readFile(await dl.path(), 'utf8'));
  expect(item.app).toBe('AulaDoc-encrypted');
  expect(files).toEqual([dl.suggestedFilename()]);
  expect(requests).toHaveLength(1);
});

test('una copia incompleta o alterada nunca modifica la revisión local', async ({ page: p }) => {
  await open(p);
  const before = await data(p);
  const { rev, a, b } = await p.evaluate(async () => {
    const pass = 'prueba-inventada';
    return {
      rev: localStore.info().revision,
      a: JSON.parse(await sealBackup(backup(), pass)),
      b: JSON.parse(await sealBackup(backup(), pass)),
    };
  });
  expect(a.iv).not.toEqual(b.iv);
  expect(a.salt).not.toEqual(b.salt);
  for (const extra of [{ iv: '' }, { salt: null }, { data: 5 }, { version: 2 }]) {
    await upload(p, 'incompleta.json', JSON.stringify({ ...a, ...extra }));
    await expect(p.locator('.snackbar')).toContainText('Copia cifrada incompatible');
    await expect(p.locator('#modalForm')).toHaveCount(0);
  }
  await upload(p, 'otra.json', JSON.stringify({ ...a, data: b.data }));
  await field(p, 'pass').fill('prueba-inventada');
  await submit(p);
  await expect(p.locator('.snackbar')).toContainText('archivo alterado');
  await expect(p.locator('[name=approved]')).toHaveCount(0);
  expect(await data(p)).toEqual(before);
  expect(await p.evaluate(() => localStore.info().revision)).toBe(rev);
});

test('el asistente rechaza formatos incorrectos antes de leer y admite XLSX comprimido', async ({
  page: p,
}) => {
  await enter(p);
  await act(p, 'students');
  await act(p, 'tableImport:students');
  const before = await data(p);
  const file = async (name, buffer) => {
    await p
      .locator('#tableFile')
      .setInputFiles({ name, mimeType: 'application/octet-stream', buffer });
    await submit(p);
  };
  await file('vacío.csv', Buffer.alloc(0));
  await expect(p.locator('.snackbar')).toContainText('Archivo vacío');
  await file('tabla.xlsx', Buffer.from('archivo de texto'));
  await expect(p.locator('.snackbar')).toContainText('El XLSX está incompleto');
  const bytes = Buffer.from(
    await p.evaluate(() => {
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(
        book,
        XLSX.utils.aoa_to_sheet([
          ['Nombre', 'DNI'],
          ['Prueba ficticia', '000111'],
        ]),
        'Control',
      );
      return XLSX.write(book, { compression: true, bookType: 'xlsx', type: 'base64' });
    }),
    'base64',
  );
  await file('hoja.csv', bytes);
  await expect(p.locator('.snackbar')).toContainText('CSV debe contener texto');
  await file('hoja.XLSX', bytes);
  await expect(p.locator('#dialogTitle')).toContainText('2 de 4');
  expect(await data(p)).toEqual(before);
});
