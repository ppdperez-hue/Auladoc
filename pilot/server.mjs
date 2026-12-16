import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { laboratory, fail } from './model.mjs';

const random = () => randomBytes(32).toString('hex');
export async function startPilot() {
  const db = laboratory(),
    queues = new Map(),
    sessions = new Map(),
    tokens = new Map();
  function invite(actor) {
    if (!db.accounts.includes(actor)) fail();
    const t = random();
    tokens.set(t, { actor, until: Date.now() + 15 * 60 * 1000 });
    return t;
  }
  const valid = (store, key) => {
    const session = store.get(key);
    if (!session || session.until <= Date.now()) {
      store.delete(key);
      fail(401);
    }
    return session.actor;
  };
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    function json(obj) {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(obj));
    }
    try {
      if (req.headers.host !== new URL(url).host) fail();
      if (
        req.method === 'GET' &&
        ['/', '/outbox.js', '/journal.js', '/client.js', '/app.css'].includes(req.url)
      ) {
        const path =
          req.url === '/' ? 'index.html' : req.url === '/app.css' ? '../app.css' : req.url.slice(1);
        const bytes = await readFile(new URL(path, import.meta.url));
        res.setHeader(
          'Content-Type',
          path.endsWith('js')
            ? 'text/javascript'
            : path.endsWith('css')
              ? 'text/css'
              : 'text/html; charset=utf-8',
        );
        return res.end(bytes);
      }
      if (
        req.method !== 'POST' ||
        req.headers.origin !== url ||
        req.headers['content-type'] !== 'application/json'
      )
        fail();
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 2048) fail(413);
      }
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        fail(400);
      }
      if (req.url === '/login') {
        const actor = valid(tokens, data?.code);
        tokens.delete(data.code);
        const key = random();
        sessions.set(key, { actor, until: Date.now() + 30 * 60 * 1000 });
        // Identidad opaca y clave distintas por docente y ejecución del laboratorio.
        if (db.view(actor).role === 'Docente' && !queues.has(actor))
          queues.set(actor, { scope: random(), seal: random() });
        return json({ key, journal: queues.get(actor) });
      }
      const key = req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
      const actor = valid(sessions, key);
      if (req.url === '/read') return json(db.view(actor));
      if (req.url === '/write') return json(db.apply(actor, data));
      if (req.url === '/logout') {
        sessions.delete(key);
        return json({ ok: true });
      }
      fail(404);
    } catch (e) {
      res.statusCode = e.status || 500;
      json({ error: 'Revisá la operación o volvé a iniciar sesión.' });
    }
  });
  await new Promise((resolve, reject) =>
    server.once('error', reject).listen(0, '127.0.0.1', resolve),
  );
  const url = 'http://127.0.0.1:' + server.address().port;
  return {
    url,
    accounts: db.accounts,
    invite,
    close: () => {
      server.close();
      server.closeAllConnections();
      queues.clear();
      sessions.clear();
      tokens.clear();
      db.close();
    },
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const demo = await startPilot();
  console.log('AulaDoc · simulación local con datos ficticios · ' + demo.url);
  console.log(
    'Códigos de un uso por 15 minutos. Hay tres códigos de docente para comparar y reabrir.',
  );
  for (const role of [...demo.accounts, 'Docente', 'Docente'])
    console.log(role, '·', demo.invite(role));
}
