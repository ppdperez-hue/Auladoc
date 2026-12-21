import { mountSyncPanel } from '../panel.mjs';
import { linkLab } from '../replica.mjs';
import { loopback } from './client.mjs';

const adapter = loopback(),
  auth = { currentUser: { uid: adapter.owner } };
const area = document.createElement('details');
area.className = 'card';
area.id = 'lab';
const summary = document.createElement('summary');
summary.textContent = 'Sincronización · laboratorio local';
area.append(summary);
const text = document.createElement('p');
text.textContent =
  'Usá solo datos ficticios. Al desbloquear se preparan los registros locales. El primer envío se inicia con «Sincronizar ahora». El servidor es temporal y se vacía al detener el laboratorio. La base local sigue legible cuando bloqueás la sincronización.';
area.append(text);
const shortcut = document.createElement('button');
shortcut.type = 'button';
shortcut.className = 'btn ghost';
shortcut.textContent = 'Configurar sincronización';
shortcut.onclick = () => {
  area.open = true;
  summary.focus();
  area.scrollIntoView({ block: 'start' });
};
document.querySelector('#menu').append(shortcut);
document.querySelector('#appView').before(area);
function field(label, type) {
  const l = document.createElement('label');
  l.className = 'field';
  l.append(label);
  const input = document.createElement(type === 'textarea' ? 'textarea' : 'input');
  if (type !== 'textarea') input.type = type;
  input.style.maxWidth = '100%';
  l.append(input);
  area.append(l);
  return input;
}
const secret = field('Frase de prueba · 12 caracteres como mínimo', 'password');
secret.autocomplete = 'off';
secret.maxLength = 1024;
const code = field('Código para vincular un segundo perfil vacío (opcional)', 'textarea');
code.maxLength = 4096;
const share = field('Código privado de vinculación · guardalo separado de la frase', 'textarea');
share.readOnly = true;
share.parentNode.hidden = true;
let replica,
  server = false,
  timer,
  session,
  editing = false;
const idle = () => {
  clearTimeout(session);
  if (replica) session = setTimeout(logout, 10 * 60 * 1000);
};
const protect = () => {
  if (
    document.querySelector('#appView form,#modalForm,.bottom-actions') ||
    editing ||
    localStore.pending()
  )
    throw Error('edicion');
};
function explain(e) {
  if (e.message === 'edicion')
    return 'Terminá de editar y volvé al inicio antes de recibir cambios.';
  if (!replica)
    return 'Revisá la frase, el código y el perfil. Para vincular un segundo equipo usá una base vacía.';
  if (e.code === 'local-limit' || e.code === 'resource-exhausted')
    return 'Límite de uso. Conservá una copia local.';
  if (e.message.includes('comparar'))
    return 'Cambió la otra versión. Abrí de nuevo la comparación.';
  if (e.code === 'unavailable')
    return 'Servidor de prueba no disponible. Se conservaron los pendientes.';
  return 'Operación interrumpida. Revisá la sesión, los cambios pendientes y las demás pestañas.';
}
async function refresh(extra = {}) {
  const current = replica;
  const s = current ? await current.status() : {};
  if (current !== replica) return;
  const storage = await navigator.storage?.estimate?.().catch(() => null);
  if (current !== replica) return;
  panel.render({
    ...s,
    online: navigator.onLine,
    signedIn: !!current,
    server,
    storage: storage?.quota
      ? 'Espacio usado en este origen: ' + Math.ceil((storage.usage * 100) / storage.quota) + ' %.'
      : '',
    ...extra,
  });
}
function logout() {
  clearTimeout(timer);
  clearTimeout(session);
  replica?.lock();
  replica = null;
  server = false;
  code.value = secret.value = share.value = '';
  share.parentNode.hidden = true;
  secret.parentNode.hidden = false;
  code.parentNode.hidden = false;
  panel.render({});
  return refresh();
}
function schedule(ms) {
  clearTimeout(timer);
  timer = setTimeout(() => sync(true).catch(() => {}), ms);
}
async function sync(automatic = false) {
  if (!replica) return;
  const state = await replica.status();
  if (
    automatic &&
    (!state.auto || state.paused || state.failures >= 4 || state.conflicts || !navigator.onLine)
  )
    return;
  if (automatic && state.retryAt > Date.now()) {
    schedule(state.retryAt - Date.now() + 30);
    return;
  }
  protect();
  const before = localStore.info().revision;
  await refresh({ syncing: true });
  try {
    const result = await replica.run(adapter, {
      automatic,
      onProgress: (p) =>
        panel.render({
          ...state,
          online: navigator.onLine,
          signedIn: true,
          syncing: true,
          progress: p.sent ? 'Enviados: ' + p.sent : 'Recibidos: ' + p.received,
        }),
    });
    server = true;
    if (localStore.info().revision !== before) home();
    await refresh();
    return result;
  } catch (e) {
    server = false;
    if (replica) {
      const current = await replica.status();
      if (current.auto && current.failures > 0 && current.failures < 4)
        schedule(Math.max(100, current.retryAt - Date.now() + 30));
      await refresh({ error: explain(e) });
    }
    throw e;
  }
}
const panel = mountSyncPanel(area, {
  lab: true,
  explain,
  async login() {
    const phrase = secret.value,
      source = code.value.trim();
    secret.value = code.value = '';
    replica = await linkLab({
      store: localStore,
      passphrase: phrase,
      auth,
      pairing: source ? JSON.parse(source) : undefined,
      approveInitial: true,
      beforeReceive: protect,
    });
    secret.parentNode.hidden = code.parentNode.hidden = true;
    idle();
    await refresh();
  },
  retry: () => sync(),
  logout,
  async conflicts() {
    return replica.conflicts();
  },
  async resolve(item, side) {
    protect();
    await replica.resolve(adapter, item, side);
    home();
    await refresh();
  },
  async pause() {
    await replica.config({ paused: !(await replica.status()).paused });
    await refresh();
  },
  async auto() {
    await replica.config({ auto: !(await replica.status()).auto });
    await refresh();
  },
  kit() {
    share.parentNode.hidden = false;
    share.value = JSON.stringify(replica.pairing());
    share.focus();
    share.select();
  },
  backup() {
    passwordDialog();
  },
});
area.addEventListener('toggle', () => {
  if (area.open) refresh().catch(() => {});
  else {
    share.value = '';
    share.parentNode.hidden = true;
    secret.value = code.value = '';
  }
});
window.addEventListener('offline', () => {
  server = false;
  refresh().catch(() => {});
});
window.addEventListener('online', () => {
  refresh().catch(() => {});
  schedule(600);
});
window.addEventListener('pagehide', logout);
for (const event of ['keydown', 'pointerdown']) window.addEventListener(event, idle);
for (const event of ['input', 'change'])
  document.querySelector('#appView').addEventListener(event, () => {
    editing = true;
  });
new MutationObserver(() => {
  if (document.querySelector('.homeHero')) editing = false;
}).observe(document.querySelector('#appView'), { childList: true });
