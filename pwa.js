'use strict';
// El registro activo por sí solo no garantiza que se puedan recuperar los archivos.
function checkOfflineFiles() {
  const worker = navigator.serviceWorker?.controller;
  if (!worker || worker.scriptURL !== new URL('sw.js', document.baseURI).href)
    return Promise.resolve(false);
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const finish = (value) => {
      clearTimeout(timer);
      channel.port1.close();
      resolve(value);
    };
    const timer = setTimeout(() => finish(false), 6500);
    channel.port1.onmessage = (event) => finish(event.data?.ready === true);
    try {
      worker.postMessage('CHECK_OFFLINE', [channel.port2]);
    } catch {
      finish(false);
    }
  });
}
(() => {
  const status = $('#connectStatus'),
    install = $('#install'),
    check = $('#checkVersion');
  let promptEvent,
    waiting,
    reg,
    requested = false,
    notice = '',
    controlled = !!navigator.serviceWorker?.controller;
  function render() {
    status.replaceChildren();
    if (!navigator.onLine) status.append('Sin conexión · datos locales');
    if (notice) status.append(' ' + notice);
    if (waiting) {
      const b = document.createElement('button');
      b.className = 'btn primary';
      b.textContent = 'Actualizar AulaDoc';
      b.onclick = async () => {
        if (localStore.pending() || !document.body.dataset.ready || $('dialog[open],#modalForm,#appView form,.bottom-actions'))
          return toast('Terminá el formulario y volvé al inicio para actualizar.');
        if (!confirm('Se creará una copia local y se recargará esta pestaña. ¿Actualizar?')) return;
        try {
          await localStore.snapshot('Antes de actualizar');
          requested = true;
          waiting.postMessage('ACTIVATE_UPDATE');
        } catch (err) {
          toast('Actualización detenida. ' + err.message);
        }
      };
      status.append(b);
    }
    status.hidden = !status.textContent.trim();
  }
  function instructions() {
    modal(
      'Instalar AulaDoc',
      '<p>En Chrome o Edge, usá Instalar aplicación desde el menú. En iPhone o iPad, abrí Safari, Compartir y Agregar a inicio.</p><p>Requiere HTTPS o localhost. Antes de desconectarte, verificá que la aplicación indique que está disponible sin conexión.</p><p id="workerState"></p>',
      closeDialog,
    );
    const message = $('#workerState');
    message.textContent = 'Comprobando archivos…';
    checkOfflineFiles().then((available) => {
      message.textContent = available
        ? 'Disponible sin conexión en este navegador.'
        : 'Todavía no se confirmó la instalación sin conexión. Mantené la red activa.';
    });
    $('#modalForm .primary').textContent = 'Entendido';
  }
  install.onclick = async () => {
    if (!promptEvent) return instructions();
    const p = promptEvent;
    promptEvent = null;
    await p.prompt();
    await p.userChoice;
    install.textContent = 'Instalación';
  };
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    promptEvent = e;
    install.textContent = 'Instalar AulaDoc';
  });
  window.addEventListener('appinstalled', () => {
    install.textContent = 'Instalada';
    promptEvent = null;
    toast('AulaDoc instalado');
  });
  window.addEventListener('online', () => {
    render();
    reg?.update().catch(() => {});
  });
  window.addEventListener('offline', render);
  render();
  if (!('serviceWorker' in navigator) || !window.isSecureContext || location.protocol === 'file:') {
    notice = 'Para el modo sin conexión abrí AulaDoc por HTTPS o localhost.';
    check.disabled = true;
    render();
    return;
  }
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (requested && !localStore.pending() && !$('dialog[open],#modalForm,#appView form,.bottom-actions')) {
      location.reload();
      return;
    }
    if (controlled) {
      notice = 'Versión nueva activa. Guardá tu trabajo y recargá.';
      waiting = null;
      render();
    }
    controlled = true;
  });
  function inspect() {
    // Firefox puede abrir una ruta redirigida sin controlador en esta pestaña,
    // aun cuando otra pestaña mantiene activa la versión anterior.
    waiting = reg.active ? reg.waiting : null;
    render();
  }
  function watch() {
    const worker = reg.installing;
    if (worker)
      worker.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !reg.waiting)
          notice = 'La descarga no se completó. Volvé a buscar una actualización con conexión.';
        inspect();
      });
    inspect();
  }
  check.onclick = async () => {
    try {
      if (!navigator.onLine || !reg) throw Error();
      await reg.update();
      inspect();
      toast(reg.waiting || reg.installing ? 'Actualización detectada' : 'No se encontraron cambios');
    } catch {
      toast('No se pudo consultar. Verificá la conexión.');
    }
  };
  navigator.serviceWorker
    .register('./sw.js', { scope: './', updateViaCache: 'none' })
    .then((r) => {
      reg = r;
      r.addEventListener('updatefound', watch);
      watch();
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && navigator.onLine) r.update().catch(() => {});
      });
    })
    .catch(() => {
      notice = 'No se pudo activar el modo sin conexión.';
      render();
    });
})();
