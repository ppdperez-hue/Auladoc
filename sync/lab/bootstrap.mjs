import { packageInfo } from '../emergency.mjs';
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
  document.querySelector('#continuity')?.close();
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
function continuity(restore = false) {
  protect();
  const origin = replica;
  if (!!origin === restore) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'card';
  dialog.style.cssText = 'max-width:min(94vw,34rem);max-height:90dvh;overflow:auto;margin:auto';
  const form = document.createElement('form');
  const add = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    form.append(el);
    return el;
  };
  const input = (label, type = 'password') => {
    const el = document.createElement('input');
    el.type = type;
    el.required = true;
    el.autocomplete = 'off';
    if (type === 'password') {
      el.minLength = 12;
      el.maxLength = 1024;
    }
    add('label', label).append(el);
    return el;
  };
  add('h2', restore ? 'Recuperar laboratorio' : 'Paquete de continuidad');
  add(
    'p',
    restore
      ? 'Usá un perfil local nuevo y vacío. Se recuperan la base, los cambios pendientes y los conflictos, en pausa. La frase original sigue siendo necesaria para sincronizar.'
      : 'Incluye la base de práctica, los cambios en espera, los conflictos y el código de enlace. No incluye la frase de sincronización, la papelera ni los respaldos locales.',
  );
  const file = restore ? input('Paquete cifrado', 'file') : null;
  if (file) file.accept = '.json';
  const pass = input('Contraseña del paquete · 12 caracteres o más');
  const verify = input(
    restore ? 'Frase original de sincronización' : 'Repetí la contraseña del paquete',
  );
  let only;
  if (restore) {
    only = input('Recuperar solo datos académicos si perdí la frase de sincronización', 'checkbox');
    only.required = false;
    only.onchange = () => {
      verify.value = '';
      verify.disabled = only.checked;
      verify.required = !only.checked;
    };
  }
  const feedback = add('p', '');
  feedback.setAttribute('role', 'alert');
  const accept = add('button', restore ? 'Revisar contenido' : 'Descargar paquete');
  accept.className = 'btn primary';
  accept.type = 'submit';
  const abort = add('button', 'Cancelar');
  abort.className = 'btn ghost';
  abort.type = 'button';
  abort.onclick = () => dialog.close();
  dialog.oncancel = (e) => {
    if (accept.disabled) e.preventDefault();
  };
  dialog.onclose = () => {
    form.reset();
    dialog.remove();
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (accept.disabled) return;
    abort.disabled = accept.disabled = true;
    const phrase = verify.value,
      password = pass.value;
    verify.value = pass.value = '';
    try {
      protect();
      if (replica !== origin) throw Error('sesión');
      if (!restore) {
        required(password === phrase, 'Las contraseñas no coinciden.');
        const snapshot = await origin.archive();
        const payload = await sealBackup(JSON.stringify(snapshot), password);
        required(payload.length <= 100 * 1024 * 1024, 'El paquete supera 100 MB.');
        required(replica === origin && dialog.open, 'La sesión cambió.');
        download('AulaDoc-continuidad-' + today() + '.json', payload, { encrypted: true });
        dialog.close();
        return;
      }
      const blob = file.files[0];
      required(blob && blob.size <= 100 * 1024 * 1024, 'Archivo inválido o demasiado grande.');
      const pack = JSON.parse(await unsealBackup(JSON.parse(await blob.text()), password));
      const summary = packageInfo(pack, auth.currentUser.uid);
      const d = validateData(pack.data);
      required(
        localStore.info().revision === 1 && JSON.stringify(db()) === JSON.stringify(emptyDB()),
        'Necesitás un perfil completamente vacío.',
      );
      const simple = only.checked;
      required(dialog.open && !replica, 'La sesión cambió.');
      if (
        !confirm(
          d.subjects.length +
            ' materias · ' +
            d.students.length +
            ' inscripciones · ' +
            summary.pending +
            ' operaciones pendientes · ' +
            summary.conflicts +
            ' conflictos. ' +
            (simple
              ? 'Solo se abrirá una vista previa para recuperar la base académica sin la cola.'
              : 'Se recuperará el paquete en pausa y sin conexión automática.') +
            ' ¿Continuar?',
        )
      )
        return;
      protect();
      if (simple) {
        dialog.close();
        proposeRestore(d);
        return;
      }
      replica = await linkLab({
        store: localStore,
        passphrase: phrase,
        auth,
        approveInitial: true,
        recovery: pack,
        beforeReceive: protect,
      });
      secret.value = code.value = '';
      secret.parentNode.hidden = code.parentNode.hidden = true;
      dialog.close();
      idle();
      home();
      await refresh();
    } catch (err) {
      feedback.textContent =
        err.message === 'Las contraseñas no coinciden.'
          ? err.message
          : 'No se pudo completar la operación. Revisá el paquete, ambas claves, el espacio disponible y que el destino sea un perfil nuevo sin vincular.';
    } finally {
      abort.disabled = accept.disabled = false;
    }
  };
  dialog.append(form);
  dialog.id = 'continuity';
  document.body.append(dialog);
  dialog.showModal();
}

const panel = mountSyncPanel(area, {
  continuity: () => continuity(),
  recover: () => continuity(true),
  async decideAll(selections) {
    protect();
    await replica.resolveBatch(adapter, selections);
    home();
    await refresh();
  },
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
