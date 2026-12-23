// Los valores se insertan siempre como texto. Ninguna sugerencia cambia un registro.
function el(tag, text, css = '') {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (css) n.className = css;
  return n;
}
export function mountSyncPanel(root, actions) {
  const panel = el('section', null, 'card');
  panel.setAttribute('aria-label', 'Sincronización');
  const title = el('h2', 'Sincronización entre dispositivos'),
    status = el('p'),
    counts = el('p'),
    stats = el('p'),
    usage = el('p');
  status.setAttribute('role', 'status');
  const error = el('p');
  error.setAttribute('role', 'alert');
  const controls = el('div', null, 'actions'),
    review = el('div');
  let busy = false,
    state = {},
    generation = 0;
  const buttons = {};
  const label = actions.lab ? 'Desbloquear laboratorio' : 'Ingresar con Google';
  function render(s) {
    state = s;
    status.textContent = !s.signedIn
      ? s.device
        ? 'Sin sesión · los cambios quedan en este equipo'
        : 'Sin vincular'
      : s.paused
        ? 'En pausa · los cambios quedan en este equipo'
        : s.warning === 95
          ? 'Cuota agotada o límite preventivo. Se conserva la cola.'
          : !s.online
            ? 'Sin conexión · cambios guardados en este equipo'
            : s.syncing
              ? 'Sincronizando… ' + (s.progress || '')
              : s.error
                ? 'Error de sincronización'
                : s.conflicts
                  ? 'Conflicto · compará las versiones'
                  : s.pending
                    ? 'Cambios pendientes'
                    : s.confirmed
                      ? 'Sincronizado'
                      : s.server
                        ? 'Última consulta al servidor correcta'
                        : 'Hay red · servidor sin comprobar';
    counts.textContent = s.device
      ? 'Pendientes de envío: ' + (s.pending ?? 0) + ' · Conflictos: ' + (s.conflicts ?? 0)
      : '';
    stats.textContent = s.device
      ? (s.online ? 'Con red' : 'Sin conexión') +
        ' · Servidor ' +
        (s.server ? 'verificado en la última consulta' : 'sin verificar') +
        ' · Equipo ' +
        (s.device || '').slice(0, 8) +
        ' · Última sincronización completa: ' +
        (s.lastOK ? new Date(s.lastOK).toLocaleString('es-AR') : 'todavía ninguna')
      : '';
    usage.textContent =
      s.device && s.usage
        ? 'Estimación local · ' +
          s.usage.reads +
          ' lecturas y ' +
          s.usage.writes +
          ' escrituras reservadas hoy. ' +
          (s.warning ? 'Umbral del ' + s.warning + ' %. ' : '') +
          (s.warning === 95 ? 'Envíos suspendidos. Guardá una copia. ' : '') +
          (s.storage || '')
        : '';
    error.textContent = s.error
      ? typeof s.error === 'string'
        ? s.error
        : 'No se pudo sincronizar. Revisá los pendientes.'
      : '';
    for (const [key, b] of Object.entries(buttons)) {
      b.hidden = key === 'continuity' || key === 'backup' ? !s.device : !s.signedIn;
      if (key === 'unlink') b.hidden = !s.device;
      b.disabled =
        busy ||
        !!s.syncing ||
        (key === 'retry' && (!s.online || s.paused || s.warning === 95)) ||
        (key === 'conflicts' && (!s.online || s.paused || !s.conflicts)) ||
        (key === 'unlink' && !!s.pending);
    }
    if (buttons.pause) buttons.pause.textContent = s.paused ? 'Reanudar' : 'Pausar';
    if (buttons.auto) {
      buttons.auto.textContent = 'Al reconectar: ' + (s.auto ? 'activada' : 'desactivada');
      buttons.auto.setAttribute('aria-pressed', String(!!s.auto));
    }
    if (!s.signedIn || !s.conflicts) review.replaceChildren();
  }
  async function perform(fn) {
    if (busy) return;
    busy = true;
    const index = ++generation;
    render({ ...state, error: '' });
    try {
      await fn();
    } catch (e) {
      if (generation === index) render({ ...state, error: actions.explain?.(e) ?? true });
    } finally {
      busy = false;
      render(state);
    }
  }
  function reviewItems(items) {
    review.replaceChildren();
    const h = el('h3', 'Comparar versiones');
    h.tabIndex = -1;
    review.append(h);
    const decisions = new Map();
    const grouped = items.length > 1 && actions.decideAll;
    if (grouped)
      review.append(
        el(
          'p',
          'Para datos relacionados elegí una versión en cada registro. Usá Aplicar selección al final para resolverlos juntos.',
        ),
      );
    for (const item of items) {
      const box = el('article', null, 'card');
      const kind =
        {
          grades: 'Calificación',
          attendance: 'Asistencia',
          students: 'Estudiante',
          subjects: 'Materia',
        }[item.kind] || item.kind;
      box.append(
        el('h4', kind + ' · ' + (item.local ?? item.remote)?.id),
        el('p', item.count + ' cambio(s) local(es) · ' + new Date(item.at).toLocaleString('es-AR')),
      );
      for (const [side, label] of [
        ['local', 'Este equipo'],
        ['remote', 'Servidor'],
      ]) {
        const d = item[side];
        box.append(el('strong', label));
        const values = el('dl');
        values.style.overflowWrap = 'anywhere';
        if (!d) values.append(el('dt', 'Estado'), el('dd', 'Eliminado'));
        else
          for (const [k, v] of Object.entries(d)) {
            if (k === 'id') continue;
            const changed = JSON.stringify(item.local?.[k]) !== JSON.stringify(item.remote?.[k]);
            const name = {
              value: 'Nota',
              attendance: 'Lista',
              eval: 'Evaluación',
              date: 'Fecha',
              studentId: 'Estudiante',
              subjectId: 'Materia',
            }[k];
            values.append(
              el('dt', (changed ? 'Diferencia · ' : '') + (typeof name === 'string' ? name : k)),
              el('dd', typeof v === 'object' ? JSON.stringify(v) : String(v)),
            );
          }
        box.append(values);
        const choose = el('button', 'Conservar ' + label.toLowerCase(), 'btn ghost');
        choose.type = 'button';
        choose.onclick = () =>
          perform(async () => {
            if (
              !confirm(
                '¿Conservar la versión de «' +
                  label +
                  '» para este registro? La decisión abarca ' +
                  item.count +
                  ' modificación(es) local(es).',
              )
            )
              return;
            await actions.resolve(item, side);
            review.replaceChildren();
            if (state.conflicts) reviewItems(await actions.conflicts());
            else buttons.retry.focus();
          });
        box.append(choose);
      }
      if (grouped) {
        const label = el('label', 'Incluir en la selección');
        const select = el('select');
        for (const [v, t] of [
          ['', 'Dejar pendiente'],
          ['local', 'Conservar este equipo'],
          ['remote', 'Conservar servidor'],
        ]) {
          const option = el('option', t);
          option.value = v;
          select.append(option);
        }
        select.onchange = () => {
          if (select.value) decisions.set(item.token, { item, choice: select.value });
          else decisions.delete(item.token);
        };
        label.append(select);
        box.append(label);
      }
      review.append(box);
    }
    if (grouped) {
      const button = el('button', 'Aplicar selección', 'btn primary');
      button.type = 'button';
      button.onclick = () =>
        perform(async () => {
          const selected = [...decisions.values()];
          if (!selected.length || selected.length > 50) {
            error.textContent = 'Seleccioná entre uno y 50 registros.';
            return;
          }
          const local = selected.filter((x) => x.choice === 'local').length;
          if (
            !confirm(
              'Conservar ' +
                local +
                ' versiones locales y ' +
                (selected.length - local) +
                ' del servidor. La decisión incluye las eliminaciones elegidas. ¿Aplicar el conjunto?',
            )
          )
            return;
          await actions.decideAll(selected);
          review.replaceChildren();
          if (state.conflicts) reviewItems(await actions.conflicts());
          else buttons.retry.focus();
        });
      review.append(button);
    }
    h.focus();
  }
  for (const [action, text] of Object.entries({
    login: label,
    continuity: 'Descargar con pendientes',
    recover: 'Recuperar con pendientes',
    retry: 'Sincronizar ahora',
    conflicts: 'Revisar conflictos',
    pause: 'Pausar',
    auto: 'Al reconectar',
    kit: 'Ver código de vinculación',
    backup: 'Respaldo cifrado',
    logout: 'Cerrar sesión de Google',
    unlink: 'Desvincular este equipo',
  })) {
    if (!actions[action]) continue;
    const b = (buttons[action] = el(
      'button',
      text,
      'btn ' + (action === 'retry' ? 'primary' : 'ghost'),
    ));
    b.type = 'button';
    b.onclick = () =>
      perform(async () => {
        const result = await actions[action]();
        if (action === 'conflicts' && Array.isArray(result)) reviewItems(result);
      });
    controls.append(b);
  }
  panel.append(title, status, counts, stats, usage, error, controls, review);
  root.append(panel);
  render({});
  return {
    render,
    dispose() {
      generation++;
      panel.remove();
    },
  };
}
