import { test, expect, fixture, open, act, data, field, submit, download, upload } from './base.js';
import { readFile } from 'node:fs/promises';
const site = {
  id: 'north',
  kind: 'Aula satélite',
  name: 'Aula Norte',
  address: 'Piso uno',
  inactive: false,
};

test('padrón institucional, compatibilidad con texto libre, vínculo y cambio de nombre sin reescribir el cierre', async ({
  page: p,
}) => {
  const d = fixture();
  d.institutions[0].sites = 'Centro, Sur';
  d.subjects[0].site = 'Aula anterior';
  d.subjects.push({ ...d.subjects[0], id: 'q', name: 'Otra comisión' });
  await open(p, d);
  await act(p, 'openInstitution:i');
  await act(p, 'campuses');
  await expect(p.locator('#appView')).toContainText('Aula anterior');
  await act(p, 'campusNew');
  await field(p, 'campusName').fill(site.name);
  await field(p, 'campusKind').selectOption(site.kind);
  await field(p, 'address').fill(site.address);
  await submit(p);
  const id = (await data(p)).institutions[0].campuses[0].id;
  await act(p, 'campusNew');
  await field(p, 'campusName').fill('  AULA  norte ');
  await submit(p);
  await expect(p.locator('#modalForm')).toContainText('ya existe');
  await p.locator('#closeModal').click();
  expect((await data(p)).institutions[0].campuses).toHaveLength(1);
  expect((await data(p)).subjects[0].site).toBe('Aula anterior');
  await act(p, 'backInstitution');
  for (const target of ['s', 'q']) {
    await act(p, 'editSubject:' + target);
    await p.locator('summary:has-text("Organización")').click();
    await field(p, 'campusId').selectOption(id);
    await submit(p, '#subjectForm');
  }
  await act(p, 'archiveSubject:q');
  await act(p, 'campuses');
  await act(p, 'campusEdit:' + id);
  await field(p, 'campusName').fill('Norte renovada');
  await submit(p);
  await expect(p.locator('#appView')).toContainText('Materias vinculadas · 2');
  const current = await data(p);
  expect(current.subjects.map((s) => s.campusId)).toEqual([id, id]);
  expect(current.subjects.map((s) => s.site)).toEqual(['Norte renovada', 'Aula Norte']);
  await act(p, 'campusToggle:' + id);
  await act(p, 'backInstitution');
  await act(p, 'newSubject');
  await expect(p.locator('[name=campusId]')).toHaveCount(0);
  await act(p, 'backInstitution');
  await act(p, 'campuses');
  await act(p, 'campusToggle:' + id);
  await p.reload();
  await expect(p.locator('body')).toHaveAttribute('data-ready', 'true');
  expect((await data(p)).institutions[0].campuses[0]).toMatchObject({
    id,
    name: 'Norte renovada',
    inactive: false,
  });
});

test('el JSON de una materia conserva la sede elegida, descarta las otras y recupera el vínculo en destino', async ({
  page: p,
  browser,
  baseURL,
}) => {
  const d = fixture();
  d.institutions[0].campuses = [
    site,
    { ...site, id: 'different', name: 'Otro predio', address: 'Otro domicilio' },
  ];
  d.subjects[0].campusId = site.id;
  d.subjects[0].site = site.name;
  await open(p, d);
  await act(p, 'openInstitution:i');
  await act(p, 'openSubject:s');
  const file = await download(p, () => act(p, 'scopeSubject:s'));
  const raw = await readFile(await file.path(), 'utf8');
  expect(raw).not.toMatch(/Otro predio|Otro domicilio/);
  const dest = fixture();
  dest.subjects = [];
  dest.students = [];
  const q = await browser.newPage({ baseURL });
  try {
    await open(q, dest);
    await upload(q, 'materia.json', raw);
    await field(q, 'add').check();
    await submit(q);
    const copied = await data(q);
    expect(copied.institutions[0].campuses).toEqual([site]);
    expect(copied.subjects).toEqual(d.subjects);
    const broken = JSON.parse(raw);
    broken.data.subjects[0].campusId = 'different';
    await upload(q, 'materia.json', JSON.stringify(broken));
    await expect(q.locator('.snackbar')).toContainText('sede no corresponde');
    expect(await data(q)).toEqual(copied);
  } finally {
    await q.close();
  }
});

test('al duplicar un ciclo se conserva la sede activa y se excluyen las inactivas', async ({
  page: p,
}) => {
  const d = fixture();
  d.institutions[0].campuses = [site];
  Object.assign(d.subjects[0], { campusId: site.id, site: site.name });
  await open(p, d);
  await act(p, 'openInstitution:i');
  for (const y of [2026, 2027]) {
    if (y === 2027) {
      await act(p, 'campuses');
      await act(p, 'campusToggle:north');
      await act(p, 'backInstitution');
    }
    await act(p, 'cycle:s');
    await field(p, 'start').fill(y + '-03-01');
    await field(p, 'end').fill(y + '-12-01');
    await submit(p);
  }
  const rows = (await data(p)).subjects;
  expect(rows[1]).toMatchObject({ campusId: 'north', site: site.name });
  expect(rows[2].campusId).toBeUndefined();
  expect(rows[2].site).toBe('');
});
