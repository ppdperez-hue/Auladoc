'use strict';
// Perfiles opcionales. La base existente nunca se borra, se convierte ni se abre automáticamente dentro de un perfil.
const profiles = (() => {
  const selector = 'ad.private.active.v1',
    prefix = 'ad.private.',
    encoder = new TextEncoder();
  const random = (n) => crypto.getRandomValues(new Uint8Array(n));
  const code = () =>
    Array.from(random(24), (x) => x.toString(16).padStart(2, '0'))
      .join('')
      .match(/.{8}/g)
      .join('-');
  const selected = () => {
    try {
      return localStorage.getItem(selector) || '';
    } catch {
      return '';
    }
  };
  let account = selected(),
    key = null,
    envelope = null,
    state = null,
    busy = false,
    connection,
    channel,
    stale = false,
    alarm = 0,
    expires = 0,
    barrier,
    attempts = 0,
    nextTry = 0;
  const allowed = new Set(['backups', 'history', 'trash']);
  const session = () => required(account && key && state, 'Desbloqueá el perfil privado.');
  const field = (name, label, type = 'password') =>
    `<label class="field">${label}<input type="${type}" name="${name}" required autocomplete="${name === 'pass' ? 'current-password' : 'new-password'}" maxlength="512" minlength="12"></label>`;
  const support = () =>
    required(
      globalThis.isSecureContext && crypto.subtle && window.indexedDB && crypto.randomUUID,
      'Para usar perfiles privados, abrí AulaDoc por HTTPS o localhost en un navegador compatible.',
    );
  async function connect() {
    support();
    if (connection) return connection;
    connection = await new Promise((resolve, reject) => {
      const q = indexedDB.open('AulaDocPrivate', 1);
      q.onupgradeneeded = () => {
        q.result.createObjectStore('keys', { keyPath: 'id' });
        q.result.createObjectStore('archive', { keyPath: ['profile', 'kind', 'id'] });
      };
      q.onerror = () => reject(q.error);
      q.onblocked = () => reject(Error('Cerrá las demás ventanas de AulaDoc.'));
      q.onsuccess = () => {
        q.result.onversionchange = () => {
          q.result.close();
          connection = null;
          stale = true;
        };
        resolve(q.result);
      };
    });
    return connection;
  }
  async function take(table, range, all = false) {
    const c = await connect();
    return new Promise((yes, no) => {
      const s = c.transaction(table).objectStore(table);
      const r = all ? s.getAll(range) : s.get(range);
      r.onsuccess = () => yes(r.result);
      r.onerror = () => no(r.error);
    });
  }
  const range = (id, kind, part = '') =>
    IDBKeyRange.bound([id, kind, part], [id, kind, part + '\uffff']);
  async function encrypted(k, tag, data) {
    const iv = random(12);
    return {
      iv,
      data: await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv, additionalData: encoder.encode(JSON.stringify(tag)) },
        k,
        data,
      ),
    };
  }
  async function decrypted(k, tag, obj) {
    return crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: obj.iv, additionalData: encoder.encode(JSON.stringify(tag)) },
      k,
      obj.data,
    );
  }
  const seal = (k, tag, v) =>
    encrypted(k, ['AulaDoc-private', 1, ...tag], encoder.encode(JSON.stringify(v)));
  async function open(k, tag, obj) {
    const bytes = await decrypted(k, ['AulaDoc-private', 1, ...tag], obj);
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  }
  const importKey = (bytes) =>
    crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function wrap(id, kind, pass, raw) {
    const salt = random(16);
    return {
      salt,
      ...(await encrypted(await backupKey(pass, salt), ['AulaDoc-profile', 1, id, kind], raw)),
    };
  }
  async function unwrap(row, kind, pass) {
    required(
      row?.v === 1 && row.id && ['password', 'recovery'].includes(kind),
      'Perfil no disponible en esta versión.',
    );
    required(Date.now() >= nextTry, 'Esperá unos segundos antes de reintentar.');
    const x = row[kind];
    try {
      const bytes = await decrypted(
        await backupKey(pass, x.salt),
        ['AulaDoc-profile', 1, row.id, kind],
        x,
      );
      attempts = 0;
      nextTry = 0;
      return new Uint8Array(bytes);
    } catch {
      nextTry = Date.now() + Math.min(60000, 500 * 2 ** Math.min(7, attempts++));
      throw Error('La clave no coincide o el perfil no está disponible.');
    }
  }
  async function archived(k, profile, kind, item) {
    return { profile, kind, id: item.id, payload: await seal(k, [profile, kind, item.id], item) };
  }
  // Todo el cifrado se completa antes de iniciar la transacción nativa.
  async function persist(before, row, rows = [], remove = null, keep = 14) {
    const c = await connect();
    return new Promise((yes, no) => {
      const tx = c.transaction(['keys', 'archive'], 'readwrite');
      const keys = tx.objectStore('keys'),
        archive = tx.objectStore('archive');
      let problem;
      tx.onabort = () => no(problem || tx.error || Error('Guardado interrumpido.'));
      tx.oncomplete = () => yes();
      const q = keys.get(row.id);
      q.onsuccess = () => {
        try {
          const found = q.result;
          required(
            before ? found?.stamp === before.stamp : !found,
            'El perfil cambió en otra ventana. Recargá antes de guardar.',
          );
          keys.put(row);
          for (const item of rows) archive.put(item);
          if (remove) archive.delete([row.id, 'trash', remove]);
          for (const [kind, piece, n] of [
            ['backups', 'day-', keep],
            ['backups', 'manual-', 10],
            ['backups', 'before-', 10],
            ['history', '', 1000],
          ]) {
            const req = archive.getAllKeys(range(row.id, kind, piece));
            req.onsuccess = () => {
              for (const k of req.result.slice(0, -n)) archive.delete(k);
            };
          }
        } catch (e) {
          problem = e;
          // El motor puede haber abortado ya al fallar una escritura.
          try {
            tx.abort();
          } catch {
            /* onabort comunica el motivo del fallo */
          }
        }
      };
    });
  }
  async function create(data, pass, rescue, minutes) {
    support();
    required(
      pass.length >= 12 && pass.length <= 512,
      'La frase debe tener entre 12 y 512 caracteres.',
    );
    const id = crypto.randomUUID(),
      raw = random(32),
      k = await importKey(raw);
    const at = new Date().toISOString(),
      first = { rev: 1, raw: JSON.stringify(validateData(data)), minutes };
    try {
      const row = {
        v: 1,
        id,
        stamp: crypto.randomUUID(),
        password: await wrap(id, 'password', pass, raw),
        recovery: await wrap(id, 'recovery', rescue, raw),
      };
      row.payload = await seal(k, [id, 'current', row.stamp], first);
      await persist(null, row, [
        await archived(k, id, 'backups', { id: 'initial', raw: first.raw, at }),
      ]);
      return id;
    } finally {
      raw.fill(0);
    }
  }
  async function unlock(id, pass) {
    const row = await take('keys', id);
    const bytes = await unwrap(row, 'password', pass);
    try {
      const k = await importKey(bytes);
      const current = await open(k, [id, 'current', row.stamp], row.payload);
      validateData(JSON.parse(current.raw));
      if (state && row.stamp !== envelope?.stamp)
        throw Error('El perfil cambió. Cerrá esta ventana y volvé a abrirlo.');
      account = id;
      key = k;
      state = current;
      envelope = row;
    } finally {
      bytes.fill(0);
    }
  }
  async function changePassword(id, oldPass, newPass, byCode, newCode) {
    const row = await take('keys', id);
    required(
      newPass.length >= 12 && newPass.length <= 512,
      'Usá una frase de al menos 12 caracteres.',
    );
    const raw = await unwrap(row, byCode ? 'recovery' : 'password', oldPass);
    try {
      const k = await importKey(raw),
        doc = await open(k, [id, 'current', row.stamp], row.payload);
      const next = {
        ...row,
        stamp: crypto.randomUUID(),
        password: await wrap(id, 'password', newPass, raw),
      };
      if (byCode) next.recovery = await wrap(id, 'recovery', newCode, raw);
      next.payload = await seal(k, [id, 'current', next.stamp], doc);
      await persist(row, next, [], null, retention(JSON.parse(doc.raw)));
      if (state && account === id) envelope = next;
      announce(id);
    } finally {
      raw.fill(0);
    }
  }
  function announce(id) {
    if (!('BroadcastChannel' in window)) return;
    const ch = new BroadcastChannel('ad.private:' + id);
    ch.postMessage('refresh');
    ch.close();
  }
  const copy = () => {
    session();
    return JSON.parse(state.raw);
  };
  async function read(kind, id) {
    session();
    required(allowed.has(kind), 'Archivo desconocido');
    const k = key,
      profile = account;
    const rows =
      id === undefined
        ? await take('archive', range(profile, kind), true)
        : [await take('archive', [profile, kind, id])];
    const values = [];
    for (const r of rows.filter(Boolean)) {
      const item = await open(k, [profile, kind, r.id], r.payload);
      required(item.id === r.id, 'El índice de archivo es inconsistente.');
      values.push(item);
    }
    session();
    return id === undefined ? values : values[0];
  }
  // La base y la cola viajan dentro del mismo sobre autenticado. Ninguna operación de red en IDB.
  const internal = Symbol('commit de sincronización');
  let coordinator = null,
    gateId = 0;
  function disposeSync() {
    gateId++;
    coordinator?.close();
    coordinator = null;
    document.querySelector('#syncSpace')?.replaceChildren();
    document.querySelector('#syncBadge')?.remove();
  }
  async function loadSync() {
    session();
    if (coordinator) return coordinator;
    const generation = gateId;
    const { start } = await import('./sync/controller.mjs');
    const check = () => {
      session();
      required(generation === gateId && !stale, 'Volvé a abrir el perfil privado.');
    };
    check();
    if (coordinator) return coordinator;
    const access = {
      read() {
        check();
        return state.link;
      },
      revision() {
        check();
        return state.rev;
      },
      copy() {
        check();
        return copy();
      },
      startData: emptyDB,
      diff: changes,
      validate(data) {
        check();
        const before = copy();
        validateData(data);
        quality.protect(before, data, changes(before, data));
        return data;
      },
      available() {
        return !!key && !!state && generation === gateId && !busy && !stale;
      },
      async commit(makeLink, revision, data) {
        check();
        if (busy || state.rev !== revision)
          throw Object.assign(Error('Cambios concurrentes. Volvé a sincronizar.'), {
            code: 'local-busy',
          });
        const changed = data && JSON.stringify(data) !== state.raw;
        if (changed)
          required(
            !document.querySelector('#appView form,.bottom-actions,#modalForm,dialog[open]'),
            'Finalizá la edición antes de sincronizar.',
          );
        await update(changed ? data : copy(), 'Sincronización entre equipos', {
          [internal]: makeLink,
          metaOnly: !changed,
          snapshot: !!changed,
          replaceAll: !!changed,
        });
        if (changed && key) {
          if (document.querySelector('#appView .homeHero')) home();
          else if (!document.querySelector('#syncSpace')) {
            const info = $('#dataNotice');
            info.hidden = false;
            info.textContent =
              'Llegaron cambios de otro equipo. Volvé a Inicio para ver la versión actual.';
          }
        }
      },
    };
    coordinator = start(access);
    return coordinator;
  }
  async function syncView() {
    if (!account) return show();
    const c = await loadSync();
    setView(btn('Volver al inicio', 'home') + '<h1>Sincronización</h1><div id="syncSpace"></div>');
    await c.show($('#syncSpace'));
  }
  async function update(d, reason, options = {}, manual = false) {
    session();
    required(!stale && !busy, 'Recargá el perfil antes de guardar o esperá al guardado en curso.');
    const plan = options[internal];
    const before = copy(),
      raw = JSON.stringify(validateData(d));
    if (!manual && !plan && raw === state.raw && !options.recover && !options.minutes) {
      if (state.draft && (options.finishDraft || options.replaceAll)) await keepDraft(null);
      return;
    }
    const edits = changes(before, d),
      replacing = options.replaceAll === true && options.snapshot === true;
    if (!replacing) {
      protectArchives(before, edits, options.reopen);
      quality.protect(before, d, edits);
    }
    const at = new Date().toISOString(),
      rev = state.rev + (manual || (plan && options.metaOnly) ? 0 : 1),
      id = String(rev).padStart(14, '0');
    const boxes = [],
      put = (kind, item) => boxes.push(archived(key, account, kind, item));
    const next = {
      ...state,
      raw,
      rev,
      minutes: options.minutes || state.minutes,
      draft: rollDraft.carry(state.draft, d, (!plan && replacing) || options.finishDraft),
    };
    busy = true;
    document.body.setAttribute('aria-busy', 'true');
    try {
      if (plan) next.link = plan(state.link);
      else if (state.link && !manual) {
        required(coordinator, 'No se pudo iniciar la cola. Conservá el perfil y volvé a abrirlo.');
        next.link = await coordinator.prepare(before, d, edits);
      }
      if (plan && options.metaOnly) {
        // Confirmaciones y credenciales no alteran la revisión académica ni su historial.
        next.draft = state.draft;
      } else if (manual) put('backups', { id: 'manual-' + Date.now(), label: reason, at, raw });
      else {
        const roll = latestRoll(
          edits.filter((e) => e.k === 'attendance' && e.next).map((e) => e.next),
        );
        const ref = roll?.id || state.lastRollId;
        next.lastRollId =
          (!replacing || plan) && d.attendance.some((x) => x.id === ref) ? ref : null;
        const details = Object.entries(COLLECTIONS).flatMap(([n, label]) => {
          const group = edits.filter((e) => e.k === n);
          return group.length
            ? [
                label +
                  ' (+' +
                  group.filter((e) => !e.old).length +
                  ' / ~' +
                  group.filter((e) => e.next && e.old).length +
                  ' / −' +
                  group.filter((e) => !e.next).length +
                  ')',
              ]
            : [];
        });
        put('backups', { id: 'previous', raw: state.raw, at });
        put('backups', { id: 'day-' + today(), raw, at });
        if (options.snapshot) put('backups', { id: 'before-' + id, raw: state.raw, at });
        if (
          (!options.snapshot || plan) &&
          !options.recover &&
          edits.some(
            (e) =>
              !e.next ||
              (e.k === 'subjects' &&
                e.old?.documents?.some((f) => !e.next.documents?.some((g) => g.id === f.id))),
          )
        )
          put('trash', { id, at, reason, details, edits });
        put('history', {
          id,
          at,
          rev,
          reason,
          details,
          total: edits.length,
          items: edits.slice(0, 50).map((e) => ({
            kind: e.k,
            id: e.id,
            verb: !e.next ? 'Baja' : !e.old ? 'Alta' : 'Modificación',
            fields: Object.keys({ ...e.old, ...e.next }).filter(
              (a) => JSON.stringify(e.old?.[a]) !== JSON.stringify(e.next?.[a]),
            ),
          })),
        });
      }
      const stamp = crypto.randomUUID();
      const [payload, rows] = await Promise.all([
        seal(key, [account, 'current', stamp], next),
        Promise.all(boxes),
      ]);
      const row = { ...envelope, stamp, payload };
      await persist(envelope, row, rows, options.recover, retention(d));
      state = next;
      envelope = row;
      channel?.postMessage('refresh');
      if (!plan && !manual) coordinator?.changed();
    } catch (e) {
      throw Error(
        e.name === 'QuotaExceededError'
          ? 'No se guardó. Espacio insuficiente. Exportá una copia cifrada.'
          : 'No se guardó. ' + e.message,
      );
    } finally {
      busy = false;
      document.body.removeAttribute('aria-busy');
      if (!plan) schedule();
    }
  }
  async function keepDraft(draft) {
    session();
    required(!busy && !stale, 'El perfil requiere recarga o está guardando.');
    busy = true;
    try {
      const stamp = crypto.randomUUID(),
        next = { ...state, draft, rev: state.rev + 1 };
      const row = {
        ...envelope,
        stamp,
        payload: await seal(key, [account, 'current', stamp], next),
      };
      await persist(envelope, row, [], null, retention(copy()));
      state = next;
      envelope = row;
      channel?.postMessage('refresh');
    } finally {
      busy = false;
      schedule();
    }
  }
  const secured = {
    keepDraft,
    draft: () => state?.draft,
    init: async () => copy(),
    copy,
    read,
    save: update,
    query: async (kind, sid, from = '', to = '9999-12-31') =>
      copy()[kind].filter((x) => x.subjectId === sid && x.date >= from && x.date <= to),
    snapshot: (label) => update(copy(), label, {}, true),
    info: () => ({ revision: state?.rev || 0, ready: !!state && !stale && !!key, stale, busy }),
    pending: () => busy,
    lastRollId: () => state?.lastRollId,
    original: () => null,
  };
  function switchTo(id) {
    if (localStore.pending()) return toast('Esperá a que termine el guardado.');
    if ($('#modalForm') || $('#appView form') || $('.bottom-actions')) {
      if (!confirm('Cambiar de perfil cierra los formularios abiertos. ¿Continuar?')) return;
    }
    if (id) localStorage.setItem(selector, id);
    else localStorage.removeItem(selector);
    location.reload();
  }
  function schedule() {
    if (!key || busy) return;
    expires = Date.now() + (state.minutes || 10) * 60000;
    clearTimeout(alarm);
    alarm = setTimeout(lock, Math.max(0, expires - Date.now()));
  }
  function lock() {
    if (!key || busy || $('#modalForm')?.dataset.busy) {
      if (key) {
        clearTimeout(alarm);
        alarm = setTimeout(lock, 1000);
      }
      return;
    }
    clearTimeout(alarm);
    disposeSync();
    key = null;
    $('dialog.finder[open]')?.close();
    // Conservar los formularios sin escribirlos al disco. No vuelve a haber lecturas ni escrituras hasta autenticar.
    state = { rev: state.rev, minutes: state.minutes };
    gate(true);
  }
  function logout() {
    if (!key || busy || !workspaceUI.canLeave()) return;
    channel?.postMessage('lock');
    disposeSync();
    key = null;
    state = null;
    envelope = null;
    clearTimeout(alarm);
    location.reload();
  }
  function gate(resuming) {
    if (barrier?.open) return;
    const dlg = document.createElement('dialog');
    barrier = dlg;
    dlg.className = 'safe-gate';
    dlg.innerHTML = `<form><h1>Perfil privado</h1><p>Equipo local · ${esc(account.slice(0, 8))}</p>${field('pass', 'Frase de acceso')}<button class="btn primary">Desbloquear</button><p role="alert"></p></form>
   <details><summary>Recuperar el acceso</summary><form>${field('token', 'Código de recuperación')}${field('new', 'Nueva frase')}${field('repeat', 'Repetí la nueva frase')}<p>Guardá el nuevo código fuera del equipo. Al cambiar la frase, el código anterior deja de servir.</p><code></code><label><input type="checkbox" required> Guardé el código nuevo</label><button class="btn ghost">Cambiar acceso</button><p role="alert"></p></form></details>
   <button type="button" class="btn ghost" id="leavePrivate">Volver al espacio original</button>`;
    const rescue = code();
    $('code', dlg).textContent = rescue;
    dlg.oncancel = (e) => e.preventDefault();
    $('#leavePrivate', dlg).onclick = () => switchTo('');
    for (const f of $$('form', dlg))
      f.onsubmit = async (e) => {
        e.preventDefault();
        if (busy) return;
        const fd = new FormData(f),
          alert = $('[role=alert]', f);
        alert.textContent = '';
        busy = true;
        try {
          if (fd.has('token')) {
            required(fd.get('new') === fd.get('repeat'), 'Las frases no coinciden');
            await changePassword(account, fd.get('token').trim(), fd.get('new'), true, rescue);
            busy = false;
            location.reload();
            return;
          }
          await unlock(account, fd.get('pass'));
          dlg.close();
          dlg.remove();
          if (state.link) {
            try {
              await (await loadSync()).resume();
            } catch {
              $('#dataNotice').hidden = false;
              $('#dataNotice').textContent =
                'No se pudo abrir la cola. Guardá una copia cifrada y revisá Sincronización.';
            }
          }
          $('#syncMenu').hidden = !!$('#ensayo');
          if (resuming && $('#syncSpace')) await syncView();
          if (!resuming) {
            localStore = secured;
            if ('BroadcastChannel' in window) {
              channel = new BroadcastChannel('ad.private:' + account);
              channel.onmessage = (event) => {
                if (event.data === 'lock') {
                  lock();
                  return;
                }
                stale = true;
                $('#dataNotice').hidden = false;
                $('#dataNotice').textContent =
                  'Otra ventana cambió este perfil. Recargá antes de editar.';
              };
            }
            $('#lockProfile').hidden = false;
            await boot();
          }
          schedule();
        } catch (err) {
          alert.textContent = err.message;
        } finally {
          busy = false;
          f.reset();
          schedule();
        }
      };
    document.body.append(dlg);
    dlg.showModal();
  }
  async function show() {
    let list;
    try {
      list = await take('keys', undefined, true);
    } catch (err) {
      setView(
        btn('Volver al inicio', 'home') +
          '<h1>Privacidad y perfiles</h1><section class="card"><p>' +
          esc(err.message) +
          '</p>' +
          btn('Respaldos locales', 'archive') +
          '</section>',
      );
      return;
    }
    const profilesList = list
      .filter((v) => /^[a-f0-9-]{36}$/i.test(v.id))
      .map((v) =>
        btn(
          'Perfil ' + esc(v.id.slice(0, 8)) + (account === v.id ? ' · actual' : ''),
          'privateOpen:' + v.id,
        ),
      )
      .join('');
    setView(`${btn('Volver al inicio', 'home')}<h1>Privacidad y perfiles</h1>
  <section class="card"><h2>${account ? 'Perfil privado · ' + esc(account.slice(0, 8)) : 'Espacio original'}</h2>
  <p>${account ? 'El perfil cifra los datos académicos, las copias internas, la papelera y el historial. Los datos se pueden leer con la sesión abierta.' : 'Este espacio guarda datos locales sin cifrado integral. Una contraseña de respaldo protege solo el archivo descargado.'}</p>
  <div class="actions">${btn('Respaldo con contraseña', 'seal', 'primary')}${btn('Respaldos locales', 'archive')}${account ? ($('#ensayo') ? '' : btn('Sincronización', 'sync')) + btn('Bloquear ahora', 'privateLock') + btn('Cerrar sesión de este perfil', 'privateExit') + btn('Cambiar frase', 'privatePassword') + btn('Volver al espacio original', 'privateOpen') : ''}</div>
  ${account ? `<label class="field">Bloqueo por inactividad<select id="idleMinutes">${[2, 5, 10, 15, 30].map((n) => `<option value="${n}" ${state.minutes === n ? 'selected' : ''}>${n} minutos</option>`).join('')}</select></label>` : ''}</section>
  <section class="card"><h2>Perfiles de este navegador</h2><p>Usá datos ficticios durante el desarrollo. Cada perfil tiene una frase propia. El espacio original y los archivos descargados permanecen aparte.</p><div class="actions">${profilesList}${btn('Crear perfil privado', 'privateNew', 'primary')}</div></section>
  <section class="card"><h2>Qué protege el bloqueo</h2><p>Al bloquear, la aplicación descarta la clave de acceso. Los formularios abiertos pueden permanecer en memoria. Para salir por completo, guardá los cambios y cerrá la ventana. No compartas un navegador desbloqueado.</p><p>Si perdés la frase y el código, necesitás una copia externa que puedas abrir. El código no recupera una base eliminada.</p></section>`);
    const idle = $('#idleMinutes');
    if (idle)
      idle.onchange = () =>
        update(copy(), 'Bloqueo por inactividad', { minutes: Number(idle.value) }).catch((err) =>
          toast(err.message),
        );
  }
  function setup() {
    support();
    const rescue = code();
    modal(
      'Crear perfil privado',
      `<p>Este perfil se guarda en este navegador. Después de crearlo, usá tu frase para abrirlo. Los datos del espacio original seguirán disponibles por separado.</p>${field('new', 'Frase de acceso · mínimo 12 caracteres')}${field('repeat', 'Repetí la frase')}<label class="field">Contenido inicial<select name="source"><option value="empty">Comenzar vacío</option><option value="copy">Copiar los datos académicos actuales</option></select></label><p>La copia conserva los registros actuales. El historial, la papelera y las copias previas siguen en el espacio de origen.</p><p>Guardá este código de recuperación separado de la frase.</p><code class="recovery-code">${rescue}</code><label><input type="checkbox" required> Guardé el código completo fuera del equipo</label>`,
      async (f) => {
        required(f.get('new') === f.get('repeat'), 'Las frases no coinciden');
        const id = await create(
          f.get('source') === 'copy' ? db() : emptyDB(),
          f.get('new'),
          rescue,
          10,
        );
        closeDialog();
        switchTo(id);
      },
    );
  }
  function rotate() {
    modal(
      'Cambiar frase',
      field('pass', 'Frase actual') +
        field('new', 'Nueva frase') +
        field('repeat', 'Repetí la nueva frase') +
        '<p>Conservá tu código de recuperación. Este cambio protege la misma clave de datos con otra frase.</p>',
      async (f) => {
        required(f.get('new') === f.get('repeat'), 'Las frases no coinciden');
        await changePassword(account, f.get('pass'), f.get('new'), false);
        closeDialog();
        location.reload();
      },
    );
  }
  function start() {
    for (const name of ['keydown', 'pointerdown', 'input'])
      document.addEventListener(
        name,
        () => {
          if (key && Date.now() >= expires) lock();
          else schedule();
        },
        true,
      );
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && key && Date.now() >= expires) lock();
    });
    window.addEventListener('pageshow', (e) => {
      if (e.persisted && key) lock();
    });
    if (account) {
      try {
        support();
        gate(false);
      } catch {
        view.textContent = 'Perfil privado no disponible en este entorno.';
        view.appendChild(
          Object.assign(document.createElement('button'), {
            textContent: 'Volver al espacio original',
            onclick: () => switchTo(''),
          }),
        );
      }
    } else boot();
  }
  return {
    syncView,
    start,
    show,
    setup,
    switchTo,
    lock,
    rotate,
    logout,
    private: () => !!account,
    scope: (name) => (account ? prefix + account + '.' + name : name),
  };
})();
