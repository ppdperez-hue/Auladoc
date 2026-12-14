'use strict';
(async () => {
  const versions = document.getElementById('versions');
  try {
    const reg = await navigator.serviceWorker.getRegistration('./');
    if (!reg?.active) throw Error();
    function call(type) {
      return new Promise((ok, fail) => {
        const channel = new MessageChannel();
        const timer = setTimeout(fail, 4000);
        channel.port1.onmessage = (e) => {
          clearTimeout(timer);
          ok(e.data);
        };
        reg.active.postMessage(type, [channel.port2]);
      });
    }
    const state = await call('VERSIONS');
    versions.textContent = 'Archivos instalados en este dispositivo';
    for (const [ver, action, label] of [
      [state.current, 'CURRENT', 'Usar actual'],
      [state.previous, 'PREVIOUS', 'Volver a la anterior'],
    ]) {
      if (!ver) continue;
      const p = document.createElement('p'),
        b = document.createElement('button');
      b.className = 'btn ghost';
      b.textContent = label;
      b.disabled = ver === state.selected;
      b.onclick = async () => {
        if (!confirm('¿Cambiar los archivos para todas las pestañas de esta instalación?')) return;
        const res = await call(action);
        if (res.selected === ver) location.replace('./');
        else versions.textContent = 'Ya no está disponible esta versión.';
      };
      p.append(b, ' · ' + ver + (b.disabled ? ' · En uso' : ''));
      versions.append(p);
    }
  } catch {
    versions.textContent = 'No hay una versión recuperable. Volvé a abrir la aplicación con conexión.';
  }
})();
