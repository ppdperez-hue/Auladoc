import { secureStore } from './store.mjs';
import { linkPrivate } from './replica.mjs';
import { mountSyncPanel } from './panel.mjs';
import { packageInfo } from './emergency.mjs';

const interval = 90000;
function message(err) {
  if (!navigator.onLine) return 'Sin conexión. Tus cambios siguen en la cola.';
  if (['resource-exhausted', 'local-limit'].includes(err.code))
    return 'Cuota agotada o límite preventivo. Revisá Uso en Firebase. La cola se conserva.';
  if (err.code === 'permission-denied')
    return 'Acceso denegado. Revisá las reglas y el UID en config/owner. No se enviaron nuevos cambios en esta operación.';
  if (err.code === 'auth/unauthorized-domain')
    return 'Agregá el dominio de AulaDoc en Authentication de Firebase.';
  if (err.code === 'auth/popup-blocked') return 'Permití la ventana de Google y volvé a ingresar.';
  if (String(err.code).startsWith('auth/'))
    return 'No se pudo verificar la cuenta de Google. Revisá el proyecto y volvé a ingresar.';
  if (err.name === 'OperationError')
    return 'La frase no coincide o el contenido está dañado. No se aplicó la descarga.';
  if (err.code === 'local-busy')
    return 'Terminá la edición. La sincronización continuará automáticamente.';
  if (err.code || err.name !== 'Error' || err.message.length > 210)
    return 'No se completó la operación. Revisá la conexión, la cuenta y la copia de respaldo.';
  return err.message;
}
function node(parent, tag, text, css) {
  const x = document.createElement(tag);
  if (css) x.className = css;
  if (text) x.textContent = text;
  parent.append(x);
  return x;
}
function input(parent, name, text, type = 'text') {
  const label = node(parent, 'label', text, 'field'),
    control = node(label, 'input');
  control.name = name;
  control.type = type;
  control.autocomplete = 'off';
  control.maxLength = 512;
  control.spellcheck = false;
  return control;
}
function busy() {
  return Object.assign(Error('Edición en curso'), { code: 'local-busy' });
}
export function start(access) {
  let client,
    store,
    replica,
    panel,
    area,
    accountBox,
    config,
    timeout,
    disposed = false,
    working = false,
    confirmed = false,
    server = false,
    error = '',
    progress = '',
    actionBusy = false,
    sessionBusy = false;
  const events = new AbortController();
  const live = () => !disposed && access.available();
  const permitted = () =>
    live() && !document.querySelector('#appView form,.bottom-actions,#modalForm,dialog[open]');
  function check() {
    if (!permitted()) throw busy();
  }
  function attached() {
    return !!area?.isConnected && !disposed;
  }
  function valid() {
    const linked = access.read();
    return !!linked && !!client?.user()?.emailVerified && linked.owner === client.user().uid;
  }
  function schedule(ms) {
    clearTimeout(timeout);
    if (disposed || !replica || !navigator.onLine) return;
    timeout = setTimeout(() => sync(true).catch(() => {}), Math.max(100, ms));
  }
  async function draw() {
    if (disposed) return;
    const s = replica ? await replica.status() : {};
    if (disposed) return;
    const signedIn = valid();
    if (attached())
      panel?.render({
        ...s,
        signedIn,
        online: navigator.onLine,
        server,
        error,
        progress,
        confirmed: signedIn && confirmed && !s.pending && !s.conflicts && !!s.lastOK,
        syncing: working,
        storage: s.usage
          ? 'Transferencia estimada del mes ' + (s.usage.bytes / 1048576).toFixed(1) + ' MiB.'
          : '',
      });
    const menu = document.querySelector('#syncMenu');
    if (menu) {
      const state = !s.device
        ? ''
        : !navigator.onLine
          ? 'Sin conexión'
          : s.conflicts
            ? 'Conflicto'
            : s.warning === 95
              ? 'Cuota'
              : s.pending
                ? s.pending + ' pendientes'
                : s.paused
                  ? 'En pausa'
                  : !signedIn
                    ? 'Sin sesión'
                    : working
                      ? 'En curso'
                      : error
                        ? 'Revisar'
                        : confirmed
                          ? 'Al día'
                          : '';
      menu.textContent = 'Sincronización' + (state ? ' · ' + state : '');
    }
  }
  async function sessionChanged() {
    if (disposed || sessionBusy || !client) return;
    const u = client.user(),
      prior = access.read();
    if (!prior || (u && prior.owner !== u.uid)) return;
    const next = client.session();
    if (JSON.stringify(next) === JSON.stringify(prior.session)) return;
    if (!live()) {
      if (!disposed) setTimeout(() => sessionChanged().catch(() => {}), 800);
      return;
    }
    sessionBusy = true;
    try {
      await access.commit((link) => ({ ...link, session: next }), access.revision());
    } finally {
      sessionBusy = false;
    }
  }
  async function prepareAuth(options) {
    const { connect, publicConfig } = await import('./connection.mjs');
    if (disposed) return;
    config = publicConfig(options);
    const saved = access.read();
    if (saved && JSON.stringify(config) !== JSON.stringify(saved.config))
      throw Error('El proyecto no coincide con el perfil.');
    client?.close();
    let ref;
    ref = client = await connect(config, saved?.session, () => {
      if (disposed || client !== ref) return;
      if (!valid()) confirmed = false;
      draw().catch(() => {});
      if (valid()) schedule(1100);
    });
    await ref.ready();
    if (disposed || client !== ref) return;
    if (saved && ref.user() && !valid()) {
      await ref.logout();
      error = 'Usá la cuenta original de este perfil.';
    }
    await sessionChanged();
  }
  async function mount(link, options = {}) {
    const auth = { currentUser: { uid: link.owner } };
    const bridge = secureStore(access, link);
    const r = await linkPrivate({ store: bridge, auth, beforeReceive: check, ...options });
    if (disposed) {
      r.lock();
      return;
    }
    store = bridge;
    replica = r;
  }
  async function reconnect() {
    if (disposed || !navigator.onLine || !replica) return;
    if (!live()) {
      if (access.available() === false && !disposed) schedule(2500);
      return;
    }
    const saved = access.read();
    if (!client && saved?.session) {
      await prepareAuth(saved.config);
      if (attached() && accountBox?.isConnected) {
        const old = accountBox;
        identityUI(area, access.read());
        old.replaceWith(accountBox);
      }
    }
    if (valid()) schedule(650);
    await draw();
  }
  async function resume() {
    const link = access.read();
    if (!link || replica) return;
    await mount({ owner: link.owner }, { material: link.material.slice() });
    setTimeout(
      () =>
        reconnect().catch((e) => {
          error = message(e);
          draw().catch(() => {});
        }),
      150,
    );
  }
  async function sync(automatic = false) {
    if (disposed || !replica || working || !navigator.onLine) return;
    clearTimeout(timeout);
    if (document.hidden && automatic) {
      schedule(interval);
      return;
    }
    if (!permitted() || actionBusy) {
      if (automatic) {
        schedule(3500);
        return;
      }
      throw busy();
    }
    if (!client && access.read()?.session) {
      await reconnect();
      return;
    }
    if (!valid()) {
      await draw();
      return;
    }
    const status = await replica.status();
    if (status.paused || (automatic && !status.auto)) return;
    if (automatic && status.retryAt > Date.now()) {
      if (status.retryAt < Number.MAX_SAFE_INTEGER)
        schedule(Math.min(status.retryAt - Date.now() + 100, 900000));
      return;
    }
    if (working || disposed) return;
    working = true;
    confirmed = false;
    error = '';
    progress = '';
    let delay = interval;
    try {
      await draw();
      const current = client;
      const result = await replica.run(client.adapter(), {
        automatic,
        onProgress: (p) => {
          progress = p.sent
            ? 'Enviados ' + p.sent + ' · Restan ' + p.left
            : 'Recibidos ' + p.received;
          draw().catch(() => {});
        },
      });
      if (disposed || current !== client || !valid()) return;
      server = true;
      confirmed = !!(result.complete && !result.pending && !result.conflicts);
      if (!confirmed && result.available) delay = 900;
      await sessionChanged();
    } catch (e) {
      server = false;
      error = message(e);
      if (!disposed) {
        const after = await replica.status();
        delay =
          e.code === 'local-busy'
            ? 3500
            : after.retryAt > Date.now()
              ? Math.min(after.retryAt - Date.now() + 100, 900000)
              : 6000;
      }
    } finally {
      working = false;
      if (!disposed) {
        await draw();
        schedule(delay);
      }
    }
  }
  async function logout() {
    if (working) throw busy();
    clearTimeout(timeout);
    confirmed = server = false;
    error = '';
    if (access.read())
      await access.commit((link) => ({ ...link, session: null }), access.revision());
    const ref = client;
    client = null;
    if (ref) {
      try {
        await ref.logout();
      } finally {
        ref.close();
      }
    }
    if (attached()) await show(area);
  }
  async function unlink() {
    check();
    const s = await replica.status();
    if (s.pending || working) throw Error('Resolvé los pendientes antes de desvincular.');
    if (
      !confirm(
        '¿Desvincular este equipo? Los registros locales y remotos se conservan por separado. Para recibir de nuevo usá un perfil vacío.',
      )
    )
      return;
    await access.commit(() => null, access.revision());
    replica.lock();
    replica = store = null;
    await logout();
  }
  async function bind(phrase, repeat, practice, file, password) {
    check();
    if (!practice || phrase.length < 12 || phrase !== repeat)
      throw Error('Confirmá el ensayo y repetí la misma frase de al menos 12 caracteres.');
    const adapter = client.adapter(),
      owner = adapter.owner;
    let pack;
    if (file) {
      if (!file.size || file.size > 100 * 1024 * 1024)
        throw Error('El paquete es demasiado grande o está vacío.');
      pack = JSON.parse(await unsealBackup(JSON.parse(await file.text()), password));
      const info = packageInfo(pack, owner);
      if (
        !confirm(
          'Se recuperarán ' +
            info.pending +
            ' operaciones y ' +
            info.conflicts +
            ' conflictos, en pausa. ¿Continuar?',
        )
      )
        return;
    }
    const pairing = await adapter.pairing();
    if (pack && (!pairing || JSON.stringify(pack.meta.kit.salt) !== JSON.stringify(pairing.salt)))
      throw Error('El paquete no corresponde al servidor actual.');
    check();
    if (!adapter.live()) throw Error('Volvé a ingresar con Google.');
    if (
      !pack &&
      !pairing &&
      !confirm(
        'Se creará una réplica cifrada de este perfil de prueba. Guardá la frase por separado. ¿Iniciar?',
      )
    )
      return;
    if (
      pairing &&
      !pack &&
      !confirm('Se descargarán los datos de este propietario en el perfil vacío. ¿Continuar?')
    )
      return;
    await mount(
      { config, owner, session: client.session() },
      {
        passphrase: phrase,
        pairing: pack ? undefined : pairing,
        recovery: pack,
        approveInitial: true,
      },
    );
    confirmed = false;
    error = '';
    if (attached()) await show(area);
    schedule(500);
  }
  function button(parent, label, action, style = 'btn primary') {
    const b = node(parent, 'button', label, style);
    b.type = 'button';
    b.onclick = async () => {
      if (actionBusy || working) return;
      actionBusy = b.disabled = true;
      error = '';
      try {
        await action();
      } catch (e) {
        error = message(e);
      } finally {
        actionBusy = b.disabled = false;
        await draw().catch(() => {});
      }
    };
    return b;
  }
  function identityUI(root, linked) {
    accountBox = node(root, 'section', null, 'card');
    const box = accountBox;
    node(box, 'h2', linked ? 'Cuenta vinculada' : 'Vincular este equipo');
    node(
      box,
      'p',
      'Ensayo privado · Solo datos ficticios. Usá Firebase Spark sin facturación. Las copias de seguridad siguen siendo necesarias.',
    );
    if (!linked && !client) {
      node(
        box,
        'p',
        'Ingresá los datos públicos de la aplicación web de Firebase. Nunca pegues claves administrativas. En el segundo equipo empezá con un perfil privado vacío.',
      );
      const projectId = input(box, 'projectId', 'ID del proyecto (projectId)');
      const apiKey = input(box, 'apiKey', 'Clave web pública (apiKey)');
      const appId = input(box, 'appId', 'ID de la app web (appId)');
      button(box, 'Preparar Google', async () => {
        await prepareAuth({
          projectId: projectId.value.trim(),
          apiKey: apiKey.value.trim(),
          appId: appId.value.trim(),
        });
        if (attached()) await show(area);
      });
      return;
    }
    if (linked)
      node(
        box,
        'p',
        'Proyecto ' + linked.config.projectId + ' · Propietario ' + linked.owner,
      ).style.overflowWrap = 'anywhere';
    if (!client?.user()) {
      if (!client) {
        button(box, 'Preparar Google', async () => {
          await prepareAuth(linked.config);
          if (attached()) await show(area);
        });
        return;
      }
      button(box, 'Ingresar con Google', async () => {
        await client.login();
        if (!client.user()?.emailVerified || (linked && !valid())) {
          await client.logout();
          throw Error('Ingresá con la cuenta de Google verificada del propietario.');
        }
        await sessionChanged();
        if (attached()) await show(area);
        schedule(650);
      });
      if (!linked) button(box, 'Cambiar proyecto', logout, 'btn ghost');
      return;
    }
    node(
      box,
      'p',
      'Google · ' + (client.user().email || 'Cuenta verificada') + ' · UID ' + client.user().uid,
    ).style.overflowWrap = 'anywhere';
    if (!linked) {
      node(
        box,
        'p',
        'El UID debe coincidir con el documento config/owner de Firestore. Elegí una frase de sincronización independiente y repetila en cada equipo. Si la perdés, Google no puede recuperarla.',
      );
      const phrase = input(box, 'phrase', 'Frase de sincronización', 'password');
      const again = input(box, 'again', 'Repetir frase', 'password');
      const confirmTest = input(
        box,
        'practice',
        'Confirmo que solo uso datos ficticios y Spark sin facturación',
        'checkbox',
      );
      const recover = node(box, 'details');
      node(recover, 'summary', 'Recuperar con pendientes en un perfil nuevo');
      const file = input(recover, 'pack', 'Paquete de continuidad', 'file');
      file.accept = '.json';
      const password = input(recover, 'packPassword', 'Contraseña del paquete', 'password');
      button(box, 'Vincular perfil', async () => {
        const call = bind(
          phrase.value,
          again.value,
          confirmTest.checked,
          file.files[0],
          password.value,
        );
        phrase.value = again.value = password.value = '';
        await call;
      });
      button(box, 'Cerrar sesión de Google', logout, 'btn ghost');
    }
  }
  async function show(root) {
    area = root;
    panel?.dispose();
    root.replaceChildren();
    identityUI(root, access.read());
    const resolve = async (choices) => {
      check();
      await replica.resolveBatch(client.adapter(), choices);
      confirmed = false;
      error = '';
      await draw();
      schedule(500);
    };
    panel = mountSyncPanel(root, {
      explain: message,
      retry: () => sync(false),
      logout,
      unlink,
      backup: () => passwordDialog(),
      conflicts: () => replica.conflicts(),
      resolve: (item, choice) => resolve([{ item, choice }]),
      decideAll: resolve,
      pause: async () => {
        const s = await replica.status();
        await replica.config({ paused: !s.paused, auto: true });
        confirmed = false;
        error = '';
        await draw();
        schedule(400);
      },
      continuity: async () => {
        const pack = await replica.archive();
        if (!attached()) return;
        const box = node(root, 'div', null, 'card');
        const a = input(
          box,
          'packKey',
          'Contraseña nueva del paquete · 12 caracteres como mínimo',
          'password',
        );
        const b = input(box, 'packAgain', 'Repetir contraseña', 'password');
        button(box, 'Guardar paquete cifrado', async () => {
          if (a.value !== b.value) throw Error('Las contraseñas no coinciden.');
          const payload = await sealBackup(JSON.stringify(pack), a.value);
          if (payload.length > 100 * 1024 * 1024) throw Error('Supera el límite de 100 MiB.');
          if (!attached()) return;
          download('AulaDoc-continuidad-' + today() + '.json', payload, { encrypted: true });
          a.value = b.value = '';
          box.remove();
        });
        button(box, 'Cancelar', () => box.remove(), 'btn ghost');
        a.focus();
      },
    });
    await draw();
  }
  const watch = (target, event, fn) =>
    target.addEventListener(event, fn, { signal: events.signal });
  watch(window, 'online', () =>
    reconnect().catch((e) => {
      error = message(e);
      draw().catch(() => {});
    }),
  );
  watch(window, 'offline', () => {
    server = confirmed = false;
    clearTimeout(timeout);
    draw().catch(() => {});
  });
  watch(document, 'visibilitychange', () => {
    if (!document.hidden) reconnect().catch(() => {});
  });
  watch(window, 'focus', () => schedule(1000));
  return {
    show,
    resume,
    prepare: (before, after, edits) => store.local(before, after, edits),
    changed() {
      confirmed = false;
      setTimeout(() => draw().catch(() => {}), 0);
      schedule(1800);
    },
    close() {
      disposed = true;
      events.abort();
      clearTimeout(timeout);
      panel?.dispose();
      client?.close();
      replica?.lock();
      if (accountBox) accountBox.replaceChildren();
      document.querySelector('#syncMenu').textContent = 'Sincronización';
    },
  };
}
