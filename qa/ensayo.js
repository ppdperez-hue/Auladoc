'use strict';
// Solo se incluye en la copia de ensayo. Los resultados quedan en el navegador.
(() => {
  const panel = document.querySelector('#ensayo');
  const day = '2025-03-31';
  const startedOffline = !navigator.onLine;
  const nav = performance.getEntriesByType('navigation')[0];
  const pageId = uid('page');
  const key = 'qa.rc2.checks';
  const installed = () => matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
  const revision = () => localStore.info().revision;
  let state = {},
    layout = '',
    incoming = null,
    pending = null,
    error = '',
    ready = false,
    timedOut = false,
    fileMessage = '';
  const noRecords = (d) => JSON.stringify(d) === JSON.stringify(emptyDB());
  function sample(empty) {
    const s = {
      id: 'qs',
      name: 'Física I',
      institutionId: 'qi',
      type: 'Asignatura',
      regime: 'Anual',
      start: '2025-03-03',
      end: day,
      weekdays: [1],
      minAttendance: 75,
      classStart: '18:00',
      classEnd: '19:20',
      periodMinutes: 40,
    };
    const d = {
      ...empty,
      qaRun: uid('run'),
      institutions: [{ id: 'qi', name: 'Escuela de Prueba' }],
      subjects: [s],
      students: [
        { id: 'qa', name: 'Alfa, Ana', dni: '00123', subjectId: 'qs' },
        { id: 'qb', name: 'Beta, Bruno', dni: '00456', subjectId: 'qs' },
      ],
      holidays: [{ id: 'qh', subjectId: 'qs', date: '2025-03-17', reason: 'Suspensión de prueba' }],
      attendance: ['03', '10', '24'].map((date, i) => ({
        id: 'qr' + i,
        subjectId: 'qs',
        date: '2025-03-' + date,
        attendance: { qa: ['P', 'A', 'J'][i], qb: 'P' },
      })),
      grades: [
        { id: 'q0', subjectId: 'qs', studentId: 'qa', eval: 'Parcial 1', value: 0 },
        { id: 'q8', subjectId: 'qs', studentId: 'qa', eval: 'Recuperatorio 1', value: 8 },
      ],
    };
    generateSlots(d, s);
    return d;
  }
  function remember(fields) {
    state = { ...state, ...fields };
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      error = 'No se pudo conservar el avance de la guía. Revisá el permiso de almacenamiento.';
    }
  }
  function isExample(d) {
    return (
      typeof d.qaRun === 'string' &&
      d.subjects.some((s) => s.id === 'qs' && s.institutionId === 'qi') &&
      ['qa', 'qb'].every((id) => d.students.some((s) => s.id === id && s.subjectId === 'qs'))
    );
  }
  function matches(d) {
    if (!isExample(d)) return false;
    const m = metrics(
      d,
      d.subjects.find((s) => s.id === 'qs'),
    );
    const student = m.people.get('qa');
    return (
      m.estimated === 4 &&
      student.n === 4 &&
      student.pct === 50 &&
      student.average === 8 &&
      m.people.get('qb').average === null &&
      ['03', '10', '24', '31'].every((date, i) =>
        d.attendance.some(
          (r) =>
            r.subjectId === 'qs' &&
            r.date === '2025-03-' + date &&
            r.attendance.qa === 'PAJT'[i] &&
            r.attendance.qb === 'P',
        ),
      ) &&
      [
        ['Parcial 1', 0],
        ['Recuperatorio 1', 8],
      ].every(([name, value]) =>
        d.grades.some((g) => g.studentId === 'qa' && g.eval === name && g.value === value),
      )
    );
  }
  // Limitar el segundo equipo a un ejemplo íntegro, sin otros campos o registros.
  function isTrialBackup(d) {
    if (!matches(d)) return false;
    const expected = sample(emptyDB());
    const slot = d.workSlots[0]?.id;
    const last = d.attendance[3]?.id;
    if (!/^run_[a-f0-9-]{36}$/.test(d.qaRun) || !slot?.startsWith('slot_') || !last?.startsWith('att_'))
      return false;
    expected.qaRun = d.qaRun;
    expected.workSlots[0].id = slot;
    expected.attendance.push({ id: last, subjectId: 'qs', date: day, attendance: { qa: 'T', qb: 'P' } });
    return JSON.stringify(d) === JSON.stringify(expected);
  }
  const button = (action, label, kind = 'primary') =>
    `<button type="button" data-qa="${action}" class="btn ${kind}">${label}</button>`;
  const buttons = (...items) => `<div class="qa-buttons">${items.join('')}</div>`;
  const diagnostic = () =>
    `<details><summary>Ver resultado de la prueba</summary><textarea readonly class="qa-output" aria-label="Resultado"></textarea>${buttons(button('copy', 'Copiar resultado', 'ghost'))}</details>`;
  function report() {
    const status = (ok) => (ok ? 'sí' : 'pendiente');
    return [
      'AulaDoc RC2',
      state.imported === revision()
        ? 'Restauración en perfil vacío confirmada'
        : 'Paso ' + panel.dataset.step + ' de 5',
      'Vista independiente detectada ' + status(state.standalone),
      'Caché lista ' + status(ready),
      'En línea ' + (navigator.onLine ? 'sí' : 'no'),
      'Guardado sin red ' + status(state.saved === revision()),
      'Nueva carga sin red ' + status(state.reopened === revision()),
      'JSON idéntico ' + status(state.checked === revision()),
      error || fileMessage,
    ]
      .filter(Boolean)
      .join(' · ');
  }
  function draw() {
    if (document.body.dataset.ready !== 'true') return;
    const d = db(),
      empty = noRecords(d),
      seeded = isExample(d);
    const homeView = !!document.querySelector('.homeHero');
    const taking =
      !!document.querySelector('[data-action="saveAttendance"]') &&
      ctx.subjectId === 'qs' &&
      ctx.attendanceDate === day;
    if (seeded && state.run !== d.qaRun) {
      let stored;
      try {
        stored = JSON.parse(localStorage.getItem(key));
      } catch {}
      state = stored?.run === d.qaRun ? stored : { run: d.qaRun };
    }
    if (seeded && installed() && !state.standalone) remember({ standalone: true });
    const rev = revision();
    const valid = seeded && matches(d);
    if (incoming && valid && incoming.rev < rev && incoming.raw === JSON.stringify(d)) {
      remember({ imported: rev });
      incoming = null;
    }
    const imported = valid && state.imported === rev;
    if (pending && !taking) {
      if (rev > pending.rev && valid && !navigator.onLine && pending.offline) {
        remember({ saved: rev, originPage: pageId, reopened: null, checked: null });
      }
      pending = null;
    }
    const saved = valid && state.saved === rev;
    if (
      saved &&
      ready &&
      state.originPage !== pageId &&
      startedOffline &&
      nav?.type !== 'back_forward' &&
      state.reopened !== rev
    )
      remember({ reopened: rev });
    const reopened = saved && state.reopened === rev;
    const done = reopened && state.checked === rev;
    const step =
      empty || !seeded ? 1 : !state.standalone && !state.browser ? 2 : !saved ? 3 : !reopened ? 4 : 5;
    const compact =
      !homeView &&
      (!seeded || taking || !saved || !document.querySelector('[data-action="attendanceTake"]'));
    let html = '';
    panel.hidden = false;
    panel.dataset.step = String(step);
    panel.toggleAttribute('data-compact', compact);
    panel.toggleAttribute('data-welcome', homeView && empty);
    const connection = navigator.onLine ? 'Con conexión' : 'Sin conexión';
    if (compact) {
      html = taking
        ? `<p><strong>${connection} · 31/03/2025</strong></p><p>Marcá <b>T</b> para Ana y <b>P</b> para Bruno. Tocá <b>Guardar asistencia</b>.</p>`
        : `<div class="qa-head">Prueba RC2 · ${connection} ${button('home', 'Volver a la guía', 'ghost')}</div>`;
    } else {
      html = `<div class="qa-head"><span>Prueba guiada · Paso ${step} de 5</span><span>${connection}</span></div><progress max="5" value="${step}" aria-label="Paso actual"></progress>`;
      const offlineStatus = ready
        ? 'Listo para usar sin conexión.'
        : timedOut
          ? 'No se confirmó el modo sin conexión. Revisá la conexión y abrí este enlace en Chrome, Edge o Safari.'
          : 'Preparando los archivos para usar sin conexión…';
      if (empty) {
        html += `<h2>Pasá lista sin internet</h2><p>Probá la instalación, guardá una tardanza y comprobá que siga ahí al volver a abrir AulaDoc.</p>
        <p class="qa-info"><b>Física I · Escuela de Prueba</b><br>Dos alumnos ficticios, tres listas y dos notas de ejemplo. No necesitás cargar datos personales ni abrir tu copia habitual.</p>
        ${buttons(button('seed', 'Empezar prueba'))}<p>${offlineStatus}</p>
        <details><summary>Ya tengo la copia de otro equipo</summary>
        <p>Elegí el JSON generado en el paso 5 del otro equipo. Se abrirá una vista previa para confirmar la restauración en esta base vacía.</p>
        <label class="qa-file" for="qa-incoming">Copia de la Escuela de Prueba</label>
        <input type="file" accept=".json,application/json" id="qa-incoming"></details>`;
      } else if (!seeded) {
        html +=
          '<h2>Hay otros datos en este navegador</h2><p>La guía se detuvo para conservarlos. Abrí el enlace de prueba en otro perfil sin datos.</p>';
      } else if (imported) {
        html = `<div class="qa-head">Segundo equipo · ${connection}</div>
        <h2>Copia restaurada en una base vacía</h2><p>Los datos coinciden con el archivo de prueba. Ana tiene 50 % de asistencia y promedio 8. Bruno sigue sin calificaciones.</p>
        <p>Volvé a abrir la aplicación para revisar la persistencia de la copia.</p>`;
      } else if (step === 2) {
        html += `<h2>Instalá AulaDoc Pruebas</h2><p>En Chrome, usá el menú de tres puntos y elegí <b>Agregar a la pantalla principal</b> o <b>Instalar aplicación</b>. En iPhone usá Compartir en Safari.</p>
        <p>Abrí el icono <b>AulaDoc QA</b> con conexión. Si aparece el primer paso, volvé a iniciar el ejemplo en esa ventana.</p><p class="qa-info">${offlineStatus}</p>
        ${buttons(button('install', 'Instalar aplicación'), button('browser', 'Seguir en el navegador', 'ghost'))}`;
      } else if (!ready && (!reopened || !done)) {
        html += `<h2>Comprobando el modo sin conexión</h2><p>${offlineStatus}</p>${timedOut ? buttons(button('reload', 'Volver a comprobar')) : ''}`;
      } else if (step === 3) {
        const prior = d.attendance.find((r) => r.subjectId === 'qs' && r.date === day);
        html += `<h2>${navigator.onLine ? 'Desconectá el dispositivo' : 'Completá la cuarta lista'}</h2>
        <p>${navigator.onLine ? 'En el celular, activá el modo avión y apagá el wifi. En la PC, desconectá el wifi y el cable de red. Dejá abierta esta pantalla.' : 'El 17 de marzo hubo suspensión. El 31 marcá T para Ana y P para Bruno. Guardá la asistencia.'}</p>
        <p class="qa-info">${state.standalone ? 'Se detectó la vista independiente.' : 'Estás probando en navegador. La instalación queda pendiente.'} ${offlineStatus}</p>
        ${prior ? '<p class="qa-note">Hay una lista previa. Para comprobar otra escritura, guardá un cambio en la lista y luego corregila con T para Ana y P para Bruno. Si modificaste otros datos, revisá el ejemplo inicial.</p>' : ''}
        ${navigator.onLine ? '' : buttons(button('list', 'Abrir lista del 31/03'))}`;
      } else if (step === 4) {
        html += `<h2>Lista guardada sin conexión</h2><p>Conservá el modo avión y el wifi apagado. Cerrá la aplicación por completo y abrila desde el icono. Si seguís en navegador, recargá la página sin conexión.</p>
        <p class="qa-info">Cuatro listas guardadas. Ana tiene 50 % de asistencia y promedio 8.</p>`;
      } else if (!done) {
        html += `<h2>Los datos siguen ahí</h2><p>La nueva carga sin conexión conservó las cuatro listas, la nota 0 y el recuperatorio de 8. Ya podés volver a conectarte.</p>
        <p>Descargá la copia de prueba y elegí ese mismo archivo. AulaDoc compara los datos sin restaurar ni reemplazar la base.</p>
        ${buttons(button('backup', 'Descargar copia JSON'))}
        <label class="qa-file" for="qa-file">Comprobar el archivo descargado</label><input type="file" accept=".json,application/json" id="qa-file">`;
      } else {
        html += `<h2>La copia coincide con los datos guardados</h2><p>Se verificaron el guardado, la nueva carga sin conexión y el contenido del JSON. La restauración en otro dispositivo se prueba por separado.</p>
        <p>Volvé a conectarte y pegá el resultado en el chat. Indicá si cerraste la aplicación y volviste a entrar desde el icono.</p>`;
      }
      if (fileMessage && step === 5 && !done) html += `<p class="qa-note">${fileMessage}</p>`;
      html += diagnostic();
    }
    if (error) html += `<p class="qa-note" role="alert">${error}</p>`;
    if (layout !== html) {
      layout = html;
      panel.innerHTML = html;
    }
    const output = panel.querySelector('textarea');
    if (output) {
      output.value = report();
      if (done || imported) output.closest('details').open = true;
    }
  }
  panel.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-qa]');
    if (!b) return;
    error = '';
    switch (b.dataset.qa) {
      case 'seed':
        b.disabled = true;
        try {
          const d = db();
          if (!noRecords(d)) return draw();
          await commit(sample(d), 'Iniciar prueba con datos ficticios');
          home();
        } catch {
          error =
            'No se pudo crear el ejemplo. Revisá el almacenamiento del navegador e intentá otra vez.';
        } finally {
          b.disabled = false;
        }
        break;
      case 'install':
        return document.querySelector('#install').click();
      case 'browser':
        remember({ browser: true });
        break;
      case 'reload':
        return location.reload();
      case 'home':
        home();
        break;
      case 'list':
        if (!ready || navigator.onLine || !isExample(db())) return draw();
        openSubjectById('qs');
        ctx.attendanceDate = day;
        attendanceView('take');
        break;
      case 'backup':
        return document.querySelector('#btnBackup').click();
      case 'copy':
        try {
          await navigator.clipboard.writeText(report());
          b.textContent = 'Resultado copiado';
        } catch {
          panel.querySelector('textarea').select();
          b.textContent = 'Seleccioná y copiá el texto';
        }
        return;
    }
    draw();
  });
  panel.addEventListener('change', async (e) => {
    if (e.target.id === 'qa-incoming') {
      const file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      const rev = revision();
      try {
        if (file.size > 100000) throw Error();
        const decoded = decodeBackup(await file.text());
        if (rev !== revision() || !noRecords(db()) || !isTrialBackup(decoded)) throw Error();
        error = '';
        incoming = { rev, raw: JSON.stringify(decoded) };
        draw();
        proposeRestore(decoded);
      } catch {
        error =
          'Solo se admite la copia original del paso 5 en una base vacía. No se modificaron datos.';
        draw();
      }
      return;
    }
    if (e.target.id !== 'qa-file') return;
    const file = e.target.files[0];
    if (!file) return;
    const rev = revision();
    try {
      if (file.size > 5 * 1024 * 1024) throw Error();
      const restored = decodeBackup(await file.text());
      if (rev !== revision() || !matches(restored) || JSON.stringify(restored) !== JSON.stringify(db()))
        throw Error();
      fileMessage = '';
      remember({ checked: rev });
    } catch {
      fileMessage =
        'La copia no coincide. Elegí el último JSON de esta prueba. Los datos se conservaron.';
    }
    e.target.value = '';
    draw();
  });
  document.addEventListener(
    'click',
    (e) => {
      if (
        e.target.closest('[data-action="saveAttendance"]') &&
        ctx.subjectId === 'qs' &&
        ctx.attendanceDate === day &&
        isExample(db())
      )
        pending = { rev: revision(), offline: !navigator.onLine };
    },
    true,
  );
  new MutationObserver(draw).observe(document.body, {
    attributes: true,
    attributeFilter: ['data-ready'],
  });
  new MutationObserver(draw).observe(document.querySelector('#appView'), { childList: true });
  addEventListener('online', draw);
  addEventListener('offline', draw);
  const checkWorker = async () => {
    try {
      const sw = navigator.serviceWorker?.controller;
      if (!sw || new URL(sw.scriptURL).href !== new URL('sw.js', document.baseURI).href) return;
      const reg = await navigator.serviceWorker.ready;
      const prefix = 'auladoc-prueba-070:' + reg.scope + ':';
      const names = (await caches.keys()).filter((n) => n.startsWith(prefix));
      for (const n of names) {
        const cache = await caches.open(n);
        const hits = await Promise.all(
          ['index.html', 'ensayo.js', 'ensayo.css', 'vendor/xlsx.full.min.js'].map((path) =>
            cache.match(new URL(path, reg.scope)),
          ),
        );
        if (hits.every((r) => r?.ok)) {
          ready = true;
          draw();
          return;
        }
      }
    } catch {
      timedOut = true;
      draw();
    }
  };
  navigator.serviceWorker?.addEventListener('controllerchange', checkWorker);
  setTimeout(() => {
    if (!ready) {
      timedOut = true;
      draw();
    }
  }, 12000);
  checkWorker();
  draw();
})();
