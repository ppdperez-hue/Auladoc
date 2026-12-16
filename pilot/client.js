import { localQueue } from './journal.js';
const q = (id) => document.getElementById(id);
let key = '',
  queue,
  retryOnReconnect = false,
  busy = false;
const create = (tag, text) => {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
};
async function call(url, obj = {}) {
  const response = await fetch('/' + url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify(obj),
  });
  if (response.status === 401) {
    clearSession();
    throw Error('El código o la sesión venció. Ingresá con otro código de la misma cuenta.');
  }
  if (!response.ok) throw Error('Operación rechazada.');
  return response.json();
}
function clearSession() {
  key = '';
  queue = undefined;
  q('pending').replaceChildren();
  q('list').replaceChildren();
  q('role').textContent = '';
  q('desk').hidden = true;
  q('login').hidden = false;
}
function button(text, fn) {
  const b = create('button', text);
  b.className = 'btn';
  b.onclick = () => perform(fn);
  return b;
}
async function perform(fn) {
  if (busy) return;
  busy = true;
  q('desk').inert = true;
  try {
    await fn();
  } catch (e) {
    q('status').textContent =
      e instanceof TypeError && queue?.list().length
        ? 'Sin confirmación del servidor. Pendientes guardados en este navegador. Pulsá Actualizar para reintentar.'
        : e.message;
  } finally {
    busy = false;
    q('desk').inert = false;
    displayPending();
    if (retryOnReconnect) {
      retryOnReconnect = false;
      if (key && navigator.onLine) void perform(refresh);
    }
  }
}
function displayPending() {
  const pending = q('pending');
  pending.replaceChildren();
  if (!queue) return;
  for (const op of queue.list()) {
    const c = op.conflict;
    const label = (x) => (x === null ? 'eliminada' : String(x));
    const row = create('p', 'Cambio pendiente en ' + op.id + ' · ' + label(op.value));
    pending.append(row);
    if (c)
      row.append(
        create('p', 'Conflicto con la versión ' + c.version + ' · nota actual ' + label(c.nota)),
        button('Conservar actual', async () => {
          await queue.resolve(op.id, false);
          await refresh();
        }),
        button('Aplicar mi cambio', async () => {
          if (confirm('¿Reemplazar la versión revisada?')) {
            await queue.resolve(op.id, true);
            await refresh();
          }
        }),
      );
  }
  if (queue.list().length)
    pending.append(
      create(
        'p',
        'Pendientes cifrados en este navegador. Podés retomarlos con otro código del mismo docente mientras siga abierto el servidor de práctica.',
      ),
    );
}
async function refresh() {
  if (!key) return;
  if (queue) await queue.flush((change) => call('write', change));
  const data = await call('read');
  q('role').textContent = data.role + ' · ' + data.school;
  q('status').textContent = queue?.list().length
    ? 'Hay cambios sin resolver.'
    : 'Al día en el simulador local';
  const list = q('list');
  list.replaceChildren();
  for (const row of data.rows) {
    const card = create('article', '');
    card.className = 'card';
    for (const [k, v] of Object.entries(row))
      if (!['id', 'eliminado'].includes(k))
        card.append(create('p', k + ' · ' + (v ?? 'Sin registro')));
    if (data.role === 'Docente') {
      const label = create('label', 'Calificación de ' + row.estudiante),
        input = document.createElement('input');
      label.className = 'field';
      input.type = 'number';
      input.min = 0;
      input.max = 10;
      input.step = 'any';
      input.required = true;
      input.value = row.nota ?? '';
      label.append(input);
      const send = async (v) => {
        await queue.add(row.id, row.version, v);
        await refresh();
      };
      card.append(
        label,
        button('Guardar', () => input.reportValidity() && send(input.valueAsNumber)),
        button('Retirar nota', () => row.nota !== null && confirm('¿Retirar nota?') && send(null)),
      );
    }
    list.append(card);
  }
}
q('login').onsubmit = (e) => {
  e.preventDefault();
  perform(async () => {
    const code = q('code').value.trim();
    q('code').value = '';
    const session = await call('login', { code });
    if (session.journal) queue = await localQueue(session.journal);
    key = session.key;
    q('login').hidden = true;
    q('desk').hidden = false;
    await refresh();
  });
};
q('exit').onclick = () =>
  perform(async () => {
    if (
      queue?.list().length &&
      !confirm(
        '¿Cerrar sesión? Los pendientes se conservarán para el mismo docente mientras siga activo este simulador.',
      )
    )
      return;
    try {
      await call('logout');
    } finally {
      clearSession();
      q('status').textContent = 'Sesión local cerrada.';
    }
  });
q('refresh').onclick = () => perform(refresh);
window.addEventListener('online', () => {
  if (busy) retryOnReconnect = true;
  else if (key) void perform(refresh);
});
window.addEventListener('beforeunload', (e) => {
  if (busy) {
    e.preventDefault();
    e.returnValue = '';
  }
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload();
});
