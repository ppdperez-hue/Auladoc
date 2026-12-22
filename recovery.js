'use strict';
function asBackup(data) {
  return JSON.stringify(
    {
      app: 'AulaDoc',
      version: 63,
      release: '0.7.0-rc.2',
      exportedAt: new Date().toISOString(),
      data,
    },
    null,
    2,
  );
}
function backup() {
  return asBackup(db());
}
function decodeBackup(raw) {
  const p = JSON.parse(raw);
  required(
    p?.app === 'AulaDoc' && [5, 61, 63, 70].includes(Number(p.version)) && p.data,
    'Archivo de respaldo incorrecto o incompatible',
  );
  if (Number(p.version) !== 5)
    for (const k of ['students', 'attendance', 'grades', 'topics'])
      required(Array.isArray(p.data[k]), 'Copia incompleta. Falta ' + COLLECTIONS[k]);
  return parseDB(JSON.stringify(p.data));
}
const bytes64 = (bytes) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 8192)
    s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
};
const from64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function backupKey(pass, salt) {
  const base = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pass),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}
async function sealBackup(raw, pass) {
  required(pass.length >= 12, 'Usá una contraseña de al menos 12 caracteres');
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await backupKey(pass, salt),
    new TextEncoder().encode(raw),
  );
  return JSON.stringify({
    app: 'AulaDoc-encrypted',
    version: 1,
    salt: bytes64(salt),
    iv: bytes64(iv),
    data: bytes64(new Uint8Array(data)),
  });
}
async function unsealBackup(p, pass) {
  const { salt, iv } = verifyEnvelope(p);
  try {
    const data = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      await backupKey(pass, salt),
      from64(p.data),
    );
    return new TextDecoder().decode(data);
  } catch {
    throw Error('Contraseña incorrecta o archivo alterado');
  }
}
function passwordDialog(raw,partial=null) {
  const opening = !!raw;
  modal(
    opening ? 'Abrir respaldo cifrado' : partial ? 'Proteger respaldo parcial' : 'Proteger respaldo',
    `<p>Usá la contraseña del archivo, de al menos 12 caracteres. Es independiente de tu frase de acceso. Si la perdés, no se puede recuperar esta copia.</p><div class="field"><label>Contraseña</label><input name="pass" type="password" autocomplete="off" minlength="12" required></div>${opening ? '' : '<div class="field"><label>Repetir contraseña</label><input name="verify" type="password" autocomplete="off" required></div>'}`,
    async (f) => {
      const pass = f.get('pass');
      if(opening){
        const text=await unsealBackup(raw,pass);
        const doc=JSON.parse(text);
        if(doc?.app==='AulaDoc-scope')return restoreScope(doc);
        return proposeRestore(decodeBackup(text));
      }
      required(pass === f.get('verify'), 'Las contraseñas deben coincidir');
      const file = await sealBackup(partial?JSON.stringify(partial):backup(), pass);
      required(file.length<=100*1024*1024,'La copia cifrada supera el tamaño que se puede restaurar. Reducí el alcance.');
      if(partial){
        download('AulaDoc-'+(partial.kind==='institutions'?'institucion':'materia')+'-protegido-'+today()+'.json',file,{encrypted:true});
        closeDialog();return;
      }
      download('AulaDoc-protegido-' + today() + '.json', file, { encrypted: true });
      appearance.write('copyReminder',today());
      closeDialog();
    },
  );
  $('#modalForm .primary').textContent = opening ? 'Verificar' : 'Descargar';
}
function resetContext() {
  ctx = {
    institutionId: null,
    subjectId: null,
    attendanceDraft: {},
    attendanceDate: null,
    editingAttendanceId: null,
  };
}
function proposeRestore(data) {
  const repair = !!document.getElementById('bootFailure');
  const rev = localStore.info().revision;
  modal(
    'Revisar restauración',
    `${quality.preview(data)}<p>Se reemplazarán todos los módulos. AulaDoc conservará una copia previa cuando exista una base activa.</p><ul>${Object.entries(
      COLLECTIONS,
    )
      .map(([k, label]) => '<li>' + label + ' · ' + data[k].length + '</li>')
      .join(
        '',
      )}</ul><label><input required type="checkbox" name="approved"> Confirmo el reemplazo de los datos locales</label>`,
    async (f) => {
      required(
        f.has('approved') && rev === localStore.info().revision,
        'Los datos cambiaron. Revisá de nuevo.',
      );
      await commit(data, 'Restauración completa', { snapshot: true, replaceAll: true, repair });
      closeDialog();
      if (repair) {
        location.reload();
        return;
      }
      resetContext();
      home();
      toast('Copia restaurada');
    },
  );
  $('#modalForm .primary').textContent = 'Restaurar todo';
}
async function chooseBackup(e) {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    required(file.size <= 100 * 1024 * 1024, 'La copia supera 100 MB');
    const raw = await file.text(),
      p = JSON.parse(raw);
    if (p?.app === 'AulaDoc-scope') return restoreScope(p);
    if (p?.app === 'AulaDoc-encrypted') {
      verifyEnvelope(p);
      return passwordDialog(p);
    }
    proposeRestore(decodeBackup(raw));
  } catch (e) {
    toast('No se restauró. ' + e.message);
  }
}
async function undoLocal() {
  const row = await localStore.read('backups', 'previous');
  if (!row) return toast('No hay una revisión anterior');
  proposeRestore(parseDB(row.raw));
}
// Abre la base experimental únicamente si existe. No la borra ni escribe en ella.
async function legacyArchives() {
  if (profiles.private()) return [];
  if (
    indexedDB.databases &&
    !(await indexedDB.databases()).some((x) => x.name === 'AulaDocArchive')
  )
    return [];
  return new Promise((resolve) => {
    const req = indexedDB.open('AulaDocArchive');
    req.onupgradeneeded = () => req.transaction.abort();
    req.onerror = req.onblocked = () => resolve([]);
    req.onsuccess = () => {
      const c = req.result;
      if (!c.objectStoreNames.contains('snapshots')) {
        c.close();
        resolve([]);
        return;
      }
      const q = c.transaction('snapshots').objectStore('snapshots').getAll();
      q.onsuccess = () => resolve(q.result.map((r) => ({ ...r, id: 'antigua-' + r.id })));
      q.onerror = () => resolve([]);
      c.close();
    };
  });
}
function archiveName(row) {
  const id = row.id;
  if (id === 'previous') return 'Antes del último cambio';
  if (id === 'initial') return 'Inicio o migración';
  if (id.startsWith('before-')) return 'Antes de restaurar';
  if (id.startsWith('manual-')) return row.label || 'Manual';
  return id.startsWith('day-') ? 'Cierre diario' : id;
}
async function archiveView(tab = 'backups') {
  const menu = [
    ['backups', 'Respaldos'],
    ['trash', 'Papelera'],
    ['history', 'Historial'],
  ];
  const rows = await localStore.read(tab);
  if (tab === 'history' && Array.isArray(db().audit))
    rows.push(
      ...db()
        .audit.filter((x) => x && typeof x.at === 'string')
        .map((x, i) => ({
          id: 'rc1-' + i,
          at: x.at,
          reason: 'RC1 · ' + String(x.action || 'Cambio'),
        })),
    );
  if (tab === 'backups') rows.push(...(await legacyArchives().catch(() => [])));
  rows.sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id));
  let limit = 50,
    protectedOnly = false;
  const kept = tab === 'trash' ? rows.filter(protectedGroup) : [];
  function show() {
    const visible = protectedOnly ? kept : rows;
    const description = {
      backups:
        'Las copias locales se pierden al borrar los datos del navegador. Descargá también una copia externa.',
      trash:
        'Las eliminaciones de alumnos, notas, listas y comunicaciones individuales quedan protegidas del límite de 100 grupos ordinarios en este navegador. Recuperar incluye los registros asociados y comprueba conflictos. Descargá también copias antes de eliminar.',
      history:
        'Últimos 1.000 cambios. Los símbolos +, ~ y − indican altas, modificaciones y bajas.',
    };
    setView(
      btn('← Inicio', 'home') +
        '<h2>Datos y recuperación</h2><div class="tabs">' +
        menu.map(([k, title]) => tabButton(title, 'archive:' + k, k === tab)).join('') +
        '</div><p>' +
        description[tab] +
        '</p>' +
        (kept.length
          ? '<button id="protectedTrash" type="button" class="btn ghost" aria-pressed="' +
            protectedOnly +
            '">' +
            (protectedOnly ? 'Ver todos' : 'Solo protegidos · ' + kept.length) +
            '</button>'
          : '') +
        (tab === 'backups'
          ? '<div class="actions">' +
            btn('Crear copia local', 'snapshot', 'primary') +
            btn('Política de copias', 'retention') +
            btn('Descargar JSON', 'backup') +
            btn('Descargar con contraseña', 'seal') +
            btn('Restaurar archivo', 'restoreFile') +
            '</div>'
          : '') +
        '<div class="card">' +
        (visible
          .slice(0, limit)
          .map(
            (r, i) =>
              `<div class="item"><div class="grow"><b>${esc(tab === 'backups' ? archiveName(r) : r.reason)}</b><div class="meta">${esc(new Date(r.at).toLocaleString('es-AR'))} ${r.rev ? ' · revisión ' + r.rev : ''}</div>${esc((r.details || []).join(' · '))}${r.items?.length ? `<details><summary>Ver elementos (${r.total})</summary>${r.items.map((it) => esc([it.verb, COLLECTIONS[it.kind], it.id, it.fields.join(', ')].join(' · '))).join('<br>')}${r.total > 50 ? '<p>Se detallan los primeros 50 elementos.</p>' : ''}</details>` : ''}</div><div class="actions">${tab === 'backups' ? `<button type="button" class="btn ghost" data-copy="${i}">Descargar</button><button type="button" class="btn ghost" data-replace="${i}">Restaurar</button>` : tab === 'trash' ? `<button type="button" class="btn ghost" data-recover="${i}">Recuperar grupo</button>` : ''}</div></div>`,
          )
          .join('') || 'Sin registros') +
        '</div>' +
        (limit < visible.length ? '<button class="btn ghost" id="moreRows">Ver más</button>' : ''),
    );
    if ($('#protectedTrash'))
      $('#protectedTrash').onclick = () => {
        protectedOnly = !protectedOnly;
        limit = 50;
        show();
        $('#protectedTrash').focus();
      };
    if ($('#moreRows'))
      $('#moreRows').onclick = () => {
        limit += 50;
        show();
      };
    $$('[data-copy]').forEach(
      (b) =>
        (b.onclick = () => {
          const r = rows[b.dataset.copy];
          let raw;
          try {
            raw = asBackup(parseDB(r.raw));
          } catch {
            raw = r.raw;
          }
          download('AulaDoc-' + r.id + '.json', raw);
        }),
    );
    $$('[data-replace]').forEach(
      (b) =>
        (b.onclick = () => {
          try {
            proposeRestore(parseDB(rows[b.dataset.replace].raw));
          } catch (e) {
            toast(e.message);
          }
        }),
    );
    $$('[data-recover]').forEach(
      (b) =>
        (b.onclick = async () => {
          const group = visible[b.dataset.recover];
          try {
            const d = mergeDeleted(group, db());
            if (!confirm('¿Recuperar estos registros con sus vínculos?')) return;
            await commit(d, 'Recuperación desde papelera', { recover: group.id });
            resetContext();
            await archiveView('trash');
            toast('Grupo recuperado');
          } catch (e) {
            toast(e.message);
          }
        }),
    );
  }
  show();
}
async function boot() {
  $('#btnBackup').onclick = () => profiles.private() ? passwordDialog() : download(`AulaDoc_Backup_${today()}.json`, backup());
  $('#btnRestore').onclick = () => $('#restoreFile').click();
  $('#restoreFile').onchange = chooseBackup;
  try {
    const initial = await localStore.init();
    if (!$('#ensayo')) {
      const identity = profiles.private() ? 'Perfil privado' : 'Local sin cifrar';
      $('#profileStatus').textContent = identity + ' · 0.7.0 RC2';
    }
    home(initial);
    document.body.dataset.ready = 'true';
  } catch (e) {
    $('#btnBackup').disabled = true;
    $('.desktopNav').hidden = true;
    const raw = localStore.original();
    view.innerHTML = `<div class="card" id="bootFailure"><h1>No se pudo abrir la base local</h1><p>${esc(e.message)}</p><p>Los datos de origen se conservaron. Guardá una copia antes de intentar la recuperación.</p><div class="actions"><button class="btn ghost" id="rawData">Descargar original</button><button id="openArchives" class="btn ghost">Ver respaldos disponibles</button><button class="btn primary" id="retry">Volver a intentar</button></div><div id="repairOptions"></div></div>`;
    $('#rawData').disabled = !raw;
    $('#rawData').onclick = () => download('AulaDoc-original.json', raw);
    $('#retry').onclick = () => location.reload();
    $('#openArchives').onclick = async () => {
      const rows = [
        ...(await localStore.read('backups').catch(() => [])),
        ...(await legacyArchives().catch(() => [])),
      ];
      $('#repairOptions').textContent = rows.length
        ? 'Elegí una copia para revisarla.'
        : 'Sin copias accesibles. Usá Restaurar con un archivo JSON.';
      for (const r of rows) {
        const b = document.createElement('button');
        b.className = 'btn ghost';
        b.textContent = archiveName(r) + ' · ' + r.at;
        b.onclick = () => {
          try {
            proposeRestore(parseDB(r.raw));
          } catch (err) {
            toast(err.message);
          }
        };
        $('#repairOptions').append(b);
      }
    };
  }
}
