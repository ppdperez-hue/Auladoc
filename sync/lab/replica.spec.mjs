import { test, expect } from '@playwright/test';
import { fixture, open } from '../../tests/base.js';
import { labServer, simulation } from './server.mjs';
function example() {
  const d = fixture();
  d.grades = [{ id: 'g1', subjectId: 's', studentId: 'a', eval: 'Parcial', value: 0 }];
  d.attendance = [{ id: 'a1', date: '2025-03-03', subjectId: 's', attendance: { a: 'T', b: 'J' } }];
  return d;
}
let server, errors;
test.beforeEach(async () => {
  server = await labServer(simulation());
  errors = [];
});
test.afterEach(() => {
  server.close();
  expect(errors).toEqual([]);
});
const start = async (p, data = example()) => {
  p.on('pageerror', (e) => errors.push(String(e)));
  await open(p, data, 'auladoc_v061', server.url, 12000);
  await p.evaluate(async () => {
    window.rejection = async (fn) => {
      try {
        await fn();
        return '';
      } catch (e) {
        return e.message || e.name;
      }
    };
    window.bind = async (
      pairing,
      passphrase = 'frase sintética del ensayo',
      uid = 'demo-docente',
    ) => {
      const { linkLab } = await import('./sync/replica.mjs');
      window.authStub = { currentUser: { uid } };
      window.transport = (await import('./sync/lab/client.mjs')).loopback();
      window.rep = await linkLab({
        store: localStore,
        auth: authStub,
        passphrase,
        pairing,
        approveInitial: true,
      });
      return rep.pairing();
    };
    window.mark = async (n) => {
      const d = localStore.copy();
      d.grades[0].value = n;
      await localStore.save(d, 'Prueba');
    };
  });
};
const link = (p, pair) => p.evaluate((kit) => bind(kit), pair);
const run = (p) => p.evaluate(() => rep.run(transport));
const status = (p) => p.evaluate(() => rep.status());
const value = (p) => p.evaluate(() => db().grades[0]?.value ?? null);
async function devices(a, b) {
  await start(a);
  await start(b, null);
  const kit = await link(a);
  await link(b, kit);
  expect((await run(a)).sent).toBe(6);
  expect((await run(b)).cursor).toBe(6);
  expect(await value(b)).toBe(0);
  expect(await b.evaluate(() => db().attendance[0].attendance)).toEqual({ a: 'T', b: 'J' });
}
test('migración, reapertura offline, salt, aislamiento, desbloqueo y acuse perdido', async ({
  page,
  context,
}) => {
  await start(page);
  const kit = await link(page);
  expect(JSON.stringify(kit)).not.toContain('sintética');
  expect((await status(page)).pending).toBe(6);
  await context.setOffline(true);
  await page.evaluate(() => mark(9));
  expect(await page.evaluate(() => rejection(() => rep.run(transport)))).toMatch(/Transporte/);
  await context.setOffline(false);
  await page.close();
  const p = await context.newPage();
  await start(p, null);
  expect(await value(p)).toBe(9);
  expect(await p.evaluate(() => rejection(() => mark(5)))).toMatch(/Desbloque/);
  expect(await p.evaluate(() => rejection(() => bind(null, 'contraseña incorrecta')))).toMatch(
    /.+/,
  );
  expect(await p.evaluate(() => rejection(() => bind(null, undefined, 'otraCuenta')))).toMatch(
    /independiente/,
  );
  expect(await link(p)).toEqual(kit);
  expect((await status(p)).pending).toBe(7);
  expect(
    await p.evaluate(() =>
      rejection(() =>
        rep.run({
          ...transport,
          async compareAndSet(...args) {
            await transport.compareAndSet(...args);
            throw Error('acuse perdido');
          },
        }),
      ),
    ),
  ).toMatch(/perdido/);
  expect((await status(p)).pending).toBe(7);
  expect((await run(p)).pending).toBe(0);
  expect((await run(p)).cursor).toBe(7);
  expect(await p.evaluate(async () => JSON.stringify(await localStore.read('outbox')))).not.toMatch(
    /privada|Parcial|sintética|Alfa/,
  );
  await p.evaluate(() => {
    authStub.currentUser = null;
  });
  expect(await p.evaluate(() => rejection(() => mark(4)))).toMatch(/cuenta/);
  expect(await value(p)).toBe(9);
});
test('reversión de datos, historial, proyección y cola si cualquiera de las escrituras falla', async ({
  page: p,
}) => {
  await start(p);
  await link(p);
  for (const [store, action] of [
    ['outbox', 'add'],
    ['state', 'put'],
    ['records', 'put'],
    ['history', 'put'],
  ]) {
    const result = await p.evaluate(
      async ([name, action]) => {
        const snapshot = async () =>
          JSON.stringify(
            await Promise.all(
              ['outbox', 'state', 'records', 'history', 'backups'].map((n) => localStore.read(n)),
            ),
          );
        const before = await snapshot();
        const orig = IDBObjectStore.prototype[action];
        let failure = false;
        IDBObjectStore.prototype[action] = function (...args) {
          if (this.name === name) throw new DOMException('simulado', 'QuotaExceededError');
          return orig.apply(this, args);
        };
        try {
          await mark(5);
        } catch {
          failure = true;
        } finally {
          IDBObjectStore.prototype[action] = orig;
        }
        return failure && before === (await snapshot());
      },
      [store, action],
    );
    expect(result, store).toBe(true);
    expect(await value(p)).toBe(0);
  }
  await p.evaluate(() => mark(6));
  expect((await status(p)).pending).toBe(7);
});
test('dos dispositivos, revisiones dependientes, conflicto persistente, reevaluación y eliminación', async ({
  page: a,
  browser,
}) => {
  const b = await (await browser.newContext()).newPage();
  await devices(a, b);
  await a.evaluate(() => mark(8));
  await b.evaluate(async () => {
    await mark(4);
    await mark(5);
  });
  await run(a);
  expect((await run(b)).conflicts).toBe(1);
  const again = await b.context().newPage();
  await b.close();
  await start(again, null);
  await link(again);
  const [first] = await again.evaluate(() => rep.conflicts());
  expect([first.local.value, first.remote.value, first.count]).toEqual([5, 8, 2]);
  await a.evaluate(() => mark(7));
  await run(a);
  expect(
    await again.evaluate((c) => rejection(() => rep.resolve(transport, c, 'remote')), first),
  ).toMatch(/comparar/);
  expect(await value(again)).toBe(5);
  await again.evaluate(async () => rep.resolve(transport, (await rep.conflicts())[0], 'local'));
  await run(again);
  await run(a);
  expect(await value(a)).toBe(5);
  await a.evaluate(async () => {
    const d = db();
    d.grades = [];
    await localStore.save(d, 'Baja');
  });
  await again.evaluate(() => mark(6));
  await run(a);
  await run(again);
  expect(await again.evaluate(async () => (await rep.conflicts())[0].remote)).toBeNull();
  await again.evaluate(async () => rep.resolve(transport, (await rep.conflicts())[0], 'remote'));
  expect((await run(again)).decisions).toBe(2);
  expect(await value(again)).toBeNull();
  await again.context().close();
});
test('rechaza cambios dañados, conserva cursor y sincroniza ediciones independientes', async ({
  page: a,
  browser,
}) => {
  const b = await (await browser.newContext()).newPage();
  await devices(a, b);
  await a.evaluate(async () => {
    const d = db();
    d.attendance[0].attendance.a = 'A';
    await localStore.save(d, 'Lista');
  });
  await b.evaluate(() => mark(10));
  await run(a);
  await run(b);
  expect(await b.evaluate(() => db().attendance[0].attendance.a)).toBe('A');
  const before = (await status(a)).cursor;
  expect(
    await a.evaluate(() =>
      rejection(() =>
        rep.run({
          ...transport,
          async pull(...args) {
            const page = await transport.pull(...args);
            page[0].envelope.iv[0] ^= 1;
            return page;
          },
        }),
      ),
    ),
  ).toMatch(/.+/);
  expect((await status(a)).cursor).toBe(before);
  expect(await value(a)).toBe(0);
  expect((await run(a)).cursor).toBe(8);
  expect(await value(a)).toBe(10);
  await b.context().close();
});
test('pausa, exclusión mutua, rechazo del acuse y protección de cuota', async ({ page: p }) => {
  await start(p);
  await link(p);
  await p.evaluate(() => rep.config({ paused: true }));
  expect(await p.evaluate(() => rejection(() => rep.run(transport)))).toMatch(/pausa/);
  await p.evaluate(() => rep.config({ paused: false, auto: true }));
  const busy = await p.evaluate(async () => {
    const a = rep
      .run({
        ...transport,
        async compareAndSet() {
          return { status: 'accepted' };
        },
      })
      .catch((e) => e.message);
    const b = rep.run(transport).catch((e) => e.message);
    return Promise.all([a, b]);
  });
  expect(busy).toEqual(['Unconfirmed operation', 'Sincronización en curso']);
  expect(
    await p.evaluate(() =>
      rejection(() =>
        rep.run({
          ...transport,
          async compareAndSet() {
            throw Object.assign(Error('cuota'), { code: 'resource-exhausted' });
          },
        }),
      ),
    ),
  ).toMatch(/cuota/);
  expect((await status(p)).warning).toBe(95);
  expect(await p.evaluate(() => rejection(() => rep.run(transport)))).toMatch(/preventivo/);
  await p.evaluate(() => mark(2));
  expect((await status(p)).pending).toBe(7);
});
test('cola anterior aislada, conserva registros tras cierre y exige acuses válidos', async ({
  page: p,
}) => {
  await start(p);
  const result = await p.evaluate(async () => {
    const { createQueue, flush } = await import('./sync/queue.mjs');
    const { deriveKey, seal, open } = await import('./sync/core.mjs');
    const adapter = (await import('./sync/lab/client.mjs')).loopback();
    const owner = adapter.owner,
      key = await deriveKey('solo para datos de prueba', new Uint8Array(16));
    const item = async (revision, value) =>
      seal(
        key,
        owner,
        revision,
        crypto.randomUUID(),
        { value },
        { kind: 'grades', recordId: 'nota' },
      );
    const a = await item(0, 0),
      b = await item(1, 7);
    let q = await createQueue(owner);
    const stale = await rejection(() => q.saveAcademic('nota', b));
    const row = await q.saveAcademic('nota', a);
    const bad = await rejection(() => q.acknowledge(row, { status: 'accepted', revision: 0 }));
    await q.saveAcademic('nota', b);
    q.close();
    const other = await createQueue('otro');
    const empty = await other.list();
    other.close();
    q = await createQueue(owner);
    const ops = await q.list();
    const dep = await rejection(async () => q.resolve(row, await item(1, 10), 'local', key));
    const got = await flush(q, adapter);
    const pending = await q.list();
    const copy = (await q.readAcademic('nota')).envelope;
    q.close();
    return {
      stale,
      bad,
      dep,
      empty,
      order: ops.map((o) => o.envelope.revision),
      pending,
      value: (await open(key, owner, copy, b)).value,
      count: got.length,
    };
  });
  expect(result).toMatchObject({ empty: [], order: [0, 1], pending: [], value: 7, count: 2 });
  expect(result.dep).toContain('dependent');
  expect(result.bad).toContain('Unconfirmed');
  expect(result.stale).toContain('Stale');
  expect(await p.evaluate(() => localStore.read('outbox'))).toEqual([]);
});
test('dos pestañas, límite de reintentos automáticos y cierre con datos sin confirmar', async ({
  page: a,
  context,
}) => {
  await start(a);
  await link(a);
  await a.evaluate(() => rep.config({ auto: true }));
  const b = await context.newPage();
  await start(b, null);
  await link(b);
  await a.evaluate(async () => {
    window.delay = null;
    window.flushing = rep
      .run({
        ...transport,
        async compareAndSet(...args) {
          await new Promise((ok) => {
            window.delay = ok;
          });
          return transport.compareAndSet(...args);
        },
      })
      .catch((e) => e.message);
  });
  await a.waitForFunction(() => typeof window.delay === 'function');
  if (await b.evaluate(() => !!navigator.locks))
    expect(await b.evaluate(() => rejection(() => rep.run(transport)))).toContain('pestaña');
  await b.evaluate(() => mark(3));
  await a.evaluate(() => window.delay());
  expect(typeof (await a.evaluate(() => window.flushing))).toBe('string');
  expect((await status(b)).pending).toBe(7);
  await a.close();
  const attempt = await b.evaluate(async () => {
    const bad = {
      ...transport,
      async compareAndSet() {
        throw Object.assign(Error('transitorio'), { code: 'unavailable' });
      },
    };
    const one = await rejection(() => rep.run(bad, { automatic: true }));
    const two = await rejection(() => rep.run(bad, { automatic: true }));
    return [one, two];
  });
  expect(attempt).toEqual(['transitorio', 'Reintento detenido']);
  expect((await run(b)).pending).toBe(0);
  expect(await value(b)).toBe(3);
});
test('paginación, borrado lógico, cursor y copia JSON compatibles', async ({
  page: a,
  browser,
}) => {
  const b = await browser.newPage(),
    f = example();
  for (let i = 0; i < 26; i++)
    f.students.push({ id: 'x' + i, name: 'Estudiante ' + i, subjectId: 's' });
  await start(a, f);
  await start(b, null);
  const kit = await link(a);
  await link(b, kit);
  expect((await run(a)).sent).toBe(32);
  const steps = await b.evaluate(async () => {
    const pages = [];
    await rep.run(transport, { onProgress: ({ received }) => pages.push(received) });
    return pages;
  });
  expect(steps).toEqual([25, 32]);
  expect(await b.evaluate(() => decodeBackup(backup()).students.length)).toBe(28);
  await a.evaluate(async () => {
    const d = db();
    d.students.pop();
    await localStore.save(d, 'Eliminar');
  });
  await run(a);
  expect((await run(b)).cursor).toBe(33);
  expect(await b.evaluate(() => db().students.length)).toBe(27);
  expect(
    await b.evaluate(() =>
      rep
        .run(transport, {
          onProgress: (p) => {
            if (p.received) throw Error('descarga repetida');
          },
        })
        .then((r) => r.complete),
    ),
  ).toBe(true);
  await b.close();
});
test('panel de laboratorio por teclado, comparación, pausa, bloqueo y acceso móvil', async ({
  page: a,
  browser,
}) => {
  const b = await browser.newPage();
  await start(a);
  await start(b, null);
  async function show(p, kit) {
    const summary = p.locator('#lab summary');
    await summary.focus();
    await p.keyboard.press('Enter');
    await p.getByLabel(/Frase de prueba/).fill('ensayo de panel ficticio');
    if (kit) await p.getByLabel(/Código para vincular/).fill(kit);
    await p.getByRole('button', { name: 'Desbloquear laboratorio' }).click();
    await expect(p.getByRole('button', { name: 'Sincronizar ahora' })).toBeEnabled();
  }
  const sync = async (p) => {
    await p.getByRole('button', { name: 'Sincronizar ahora' }).click();
    await expect(p.getByRole('button', { name: 'Sincronizar ahora' })).toBeEnabled();
  };
  await show(a);
  await a.getByRole('button', { name: 'Ver código de vinculación' }).click();
  const kit = await a.getByLabel(/Código privado/).inputValue();
  expect(kit).not.toContain('ficticio');
  await sync(a);
  await show(b, kit);
  await sync(b);
  expect(await value(b)).toBe(0);
  await a.evaluate(() => mark(6));
  await b.evaluate(() => mark(4));
  await sync(a);
  await sync(b);
  await b.getByRole('button', { name: 'Revisar conflictos' }).click();
  await expect(b.getByRole('heading', { name: 'Comparar versiones' })).toBeFocused();
  await expect(b.locator('#lab dd').filter({ hasText: /^6$/ })).toBeVisible();
  b.once('dialog', (d) => d.accept());
  await b.getByRole('button', { name: 'Conservar servidor' }).click();
  await expect.poll(() => value(b)).toBe(6);
  await a.getByRole('button', { name: 'Pausar' }).click();
  await expect(a.getByRole('button', { name: 'Sincronizar ahora' })).toBeDisabled();
  await a.getByRole('button', { name: 'Reanudar' }).click();
  await a.getByRole('button', { name: /Al reconectar/ }).click();
  await expect(a.getByRole('button', { name: /Al reconectar/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await a.getByRole('button', { name: 'Bloquear sincronización' }).click();
  await expect(a.getByLabel(/Frase de prueba/)).toHaveValue('');
  await expect(a.getByLabel(/Código privado/)).toHaveValue('');
  await b.close();
});
test('una segunda clave de la misma cuenta no mezcla registros antes de descargar', async ({
  page: a,
  browser,
}) => {
  await start(a);
  await link(a);
  await run(a);
  const b = await browser.newPage();
  await start(b);
  await link(b);
  expect(await b.evaluate(() => rejection(() => rep.run(transport)))).toContain('rechazada');
  expect((await status(b)).pending).toBe(6);
  expect((await run(a)).cursor).toBe(6);
  await b.close();
});
test('doce colecciones, sedes, evaluaciones y referencias al reenviar sólo un cambio', async ({
  page: a,
  browser,
}) => {
  const f = example();
  f.institutions[0].campuses = [
    { id: 'n', name: 'Norte', kind: 'Aula satélite', address: 'Ensayo', inactive: false },
  ];
  Object.assign(f.subjects[0], {
    campusId: 'n',
    evaluations: [{ name: 'Parcial' }],
    documents: [{ id: 'd', title: 'Programa', url: 'https://example.org/programa' }],
  });
  f.units = [
    { id: 'u', subjectId: 's', title: 'Óptica', hours: 8, status: 'En curso', due: '2025-03-31' },
  ];
  f.topics = [
    {
      id: 'c',
      date: '2025-03-03',
      subjectId: 's',
      number: 1,
      unitId: 'u',
      content: 'Luz',
      hours: 2.5,
    },
  ];
  f.workSlots = [
    { id: 'block', subjectId: 's', institutionId: 'i', start: '11:00', end: '12:20', day: 1 },
  ];
  f.holidays = [{ id: 'h', date: '2025-04-07', reason: 'Feriado', subjectId: 's' }];
  f.events = [
    {
      id: 'ev',
      date: '2025-04-25',
      type: 'Reunión',
      scope: 'all',
      targets: [],
      title: 'Consulta de práctica',
    },
  ];
  f.tasks = [{ id: 't', title: 'Acta', status: 'Completada', done: true }];
  f.messages = [{ id: 'm', subjectId: 's', studentId: 'a', title: 'Ensayo', body: 'Sin enviar' }];
  await start(a, f);
  const b = await browser.newPage();
  await start(b, null);
  const kit = await link(a);
  await link(b, kit);
  expect((await run(a)).sent).toBe(13);
  await run(b);
  expect(await b.evaluate(() => db())).toEqual(await a.evaluate(() => db()));
  await b.evaluate(async () => {
    const d = db();
    d.units[0].hours = 9;
    await localStore.save(d, 'Horas');
  });
  expect((await run(b)).sent).toBe(1);
  await run(a);
  expect(await a.evaluate(() => db().units[0].hours)).toBe(9);
  await b.close();
});
test('reconexión automática opcional y pantalla sin desbordes', async ({ page: p, context }) => {
  await start(p);
  await p.locator('#lab summary').click();
  await p.getByLabel(/Frase de prueba/).fill('frase local para el ensayo');
  await p.getByRole('button', { name: 'Desbloquear laboratorio' }).click();
  await p.getByRole('button', { name: 'Sincronizar ahora' }).click();
  await expect(p.locator('#lab [role=status]')).toContainText('correcta');
  await p.getByRole('button', { name: /Al reconectar/ }).click();
  await expect(p.getByRole('button', { name: /Al reconectar/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await context.setOffline(true);
  await expect(p.locator('#lab [role=status]')).toContainText('Sin conexión');
  await p.evaluate(() => mark(3));
  await context.setOffline(false);
  await expect
    .poll(
      () =>
        p.evaluate(async () => (await localStore.read('outbox')).filter((x) => x.envelope).length),
      { timeout: 10000 },
    )
    .toBe(0);
  await expect(p.locator('#lab [role=status]')).toContainText('correcta');
  expect(await value(p)).toBe(3);
});
test('accesibilidad automática del panel abierto y desbloqueado', async ({ page: p }) => {
  const { readFile } = await import('node:fs/promises');
  await start(p);
  await p.locator('#lab summary').click();
  await p.evaluate(await readFile('node_modules/axe-core/axe.min.js', 'utf8'));
  async function check() {
    const issues = await p.evaluate(async () => {
      const results = await axe.run(document.querySelector('#lab'), {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        resultTypes: ['violations'],
      });
      return results.violations.map((x) => [x.id, x.nodes.map((n) => n.target.join(' '))]);
    });
    expect(issues).toEqual([]);
  }
  await check();
  await p.getByLabel(/Frase de prueba/).fill('texto de ejemplo en el equipo');
  await p.getByRole('button', { name: 'Desbloquear laboratorio' }).click();
  await expect(p.getByRole('button', { name: 'Sincronizar ahora' })).toBeEnabled();
  await check();
});
test('altas simultáneas de la misma lista y evaluación con identificadores diferentes', async ({
  page: a,
  browser,
}) => {
  const b = await browser.newPage();
  await devices(a, b);
  const add = (p, id, value) =>
    p.evaluate(
      async ({ id, value }) => {
        const d = db();
        d.attendance.push({
          id: 'l' + id,
          subjectId: 's',
          date: '2025-03-06',
          attendance: { a: value === 0 ? 'T' : 'A' },
        });
        d.grades.push({ id: 'g' + id, subjectId: 's', studentId: 'a', eval: 'Segundo', value });
        await localStore.save(d, 'Altas concurrentes');
      },
      { id, value },
    );
  await add(a, 'pc', 0);
  await add(b, 'movil', 8);
  await run(a);
  expect((await run(b)).conflicts).toBe(2);
  expect(await b.evaluate(() => db().grades.at(-1).value)).toBe(8);
  await b.evaluate(async () => {
    for (const item of await rep.conflicts())
      await rep.resolve(transport, item, item.kind === 'grades' ? 'remote' : 'local');
  });
  await run(b);
  await run(a);
  for (const p of [a, b]) {
    const data = await p.evaluate(() => db());
    expect(data.attendance).toHaveLength(2);
    expect(data.attendance.at(-1)).toMatchObject({ id: 'lmovil', attendance: { a: 'A' } });
    expect(data.grades).toHaveLength(2);
    expect(data.grades.at(-1)).toMatchObject({ id: 'gpc', value: 0 });
  }
  await b.evaluate(async () => {
    const d = db();
    d.attendance.at(-1).date = '2025-03-10';
    await localStore.save(d, 'Rectificación de fecha');
  });
  expect((await run(b)).sent).toBe(2);
  await run(a);
  expect(await a.evaluate(() => db().attendance.map((x) => x.date))).toEqual([
    '2025-03-03',
    '2025-03-10',
  ]);
  await b.close();
});
