import test from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdtemp, rm } from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';
import { labServer } from './server.mjs';
for (const engine of [chromium, firefox, webkit]) {
  test(
    engine.name() + ' · reiniciar proceso con el acuse en tránsito',
    { timeout: 45000 },
    async () => {
      const profile = await mkdtemp(join(tmpdir(), 'auladoc-lab-'));
      const server = await labServer();
      let context;
      try {
        async function start() {
          context = await engine.launchPersistentContext(profile, {
            headless: true,
            serviceWorkers: 'block',
          });
          const p = await context.newPage();
          await p.goto(server.url);
          await p.waitForSelector('body[data-ready=true]');
          await p.evaluate(async () => {
            const { linkLab } = await import('./sync/replica.mjs');
            const { loopback } = await import('./sync/lab/client.mjs');
            window.ad = loopback();
            window.rep = await linkLab({
              store: localStore,
              auth: { currentUser: { uid: ad.owner } },
              passphrase: 'frase de un ensayo local',
              approveInitial: true,
            });
          });
          return p;
        }
        const a = await start();
        const original = await a.evaluate(async () => {
          const d = db();
          d.institutions.push({ id: 'i', name: 'Ensayo' });
          await localStore.save(d, 'Alta');
          window.transit = rep
            .run({
              ...ad,
              async compareAndSet(...args) {
                await ad.compareAndSet(...args);
                window.sent = true;
                return new Promise(() => {});
              },
            })
            .catch(() => {});
          return JSON.stringify((await localStore.read('outbox')).find((o) => o.envelope));
        });
        await a.waitForFunction(() => window.sent);
        await context.close();
        const b = await start();
        assert.ok(original);
        assert.equal(
          await b.evaluate(async () =>
            JSON.stringify((await localStore.read('outbox')).find((o) => o.envelope)),
          ),
          original,
        );
        const s = await b.evaluate(() => rep.run(ad));
        assert.equal(s.pending, 0);
        assert.equal(s.cursor, 1);
        assert.equal(await b.evaluate(() => db().institutions.length), 1);
      } finally {
        await context?.close();
        server.close();
        await rm(profile, { recursive: true, force: true });
      }
    },
  );
}
