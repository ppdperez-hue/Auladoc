'use strict';
// Las preferencias de este dispositivo quedan fuera de los respaldos académicos.
const appearance = (() => {
  const prefix = 'auladoc_interface_2_';
  const read = (name, fallback) => {
    try {
      return JSON.parse(preferences.get(prefix + name)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  const write = (name, value) => preferences.set(prefix + name, JSON.stringify(value));
  const choices = {
    mode: ['Inicio', { context: 'Contextual', desk: 'Escritorio modular' }],
    palette: [
      'Paleta',
      {
        petrol: 'Verde petróleo',
        navy: 'Azul ejecutivo',
        nordic: 'Minimalista nórdico',
        sage: 'Verde salvia',
        indigo: 'Índigo moderno',
        graphite: 'Grafito premium',
      },
    ],
    scheme: [
      'Iluminación',
      {
        palette: 'Propia de la paleta',
        light: 'Clara',
        dark: 'Oscura',
        auto: 'Automática según el equipo',
      },
    ],
    face: [
      'Tipografía',
      {
        mix: 'Inter con títulos Manrope',
        inter: 'Inter',
        manrope: 'Manrope',
        native: 'La del dispositivo',
      },
    ],
    size: [
      'Tamaño del texto',
      {
        100: 'Normal · 100 %',
        112: 'Grande · 112 %',
        125: 'Más grande · 125 %',
        150: 'Muy grande · 150 %',
      },
    ],
    density: ['Espaciado', { compact: 'Compacto', normal: 'Normal', wide: 'Amplio' }],
    motion: [
      'Movimiento',
      { quick: 'Rápido', balanced: 'Equilibrado', fluid: 'Fluido', off: 'Desactivado' },
    ],
  };
  const toggles = {
    collapse: 'Contraer menú lateral en PC',
    haptic: 'Vibración breve al cambiar preferencias',
    suggest: 'Mostrar sugerencias en el inicio contextual',
    learn: 'Usar frecuencia de accesos rápidos en este dispositivo',
  };
  const defaults = {
    mode: 'context',
    palette: 'petrol',
    scheme: 'palette',
    face: 'mix',
    size: '100',
    density: 'normal',
    motion: 'balanced',
    collapse: false,
    haptic: false,
    suggest: true,
    learn: false,
  };
  function clean(obj) {
    const out = { ...defaults };
    for (const [k, [, v]] of Object.entries(choices))
      if (Object.hasOwn(v, obj?.[k])) out[k] = String(obj[k]);
    for (const k in toggles) if (typeof obj?.[k] === 'boolean') out[k] = obj[k];
    return out;
  }
  let current = clean(read('prefs', {}));
  const os = matchMedia('(prefers-color-scheme: dark)');
  function apply() {
    const root = document.documentElement;
    const dark =
      current.scheme === 'auto'
        ? os.matches
        : current.scheme === 'palette'
          ? current.palette === 'graphite'
          : current.scheme === 'dark';
    for (const k of ['palette', 'face', 'density', 'motion', 'mode']) root.dataset[k] = current[k];
    root.dataset.scheme = dark ? 'dark' : 'light';
    root.dataset.collapsed = String(current.collapse);
    root.style.fontSize = current.size + '%';
    $('#sideToggle').setAttribute('aria-expanded', String(!current.collapse));
    $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  }
  function persist() {
    write('prefs', current);
    apply();
    if (
      current.haptic &&
      navigator.vibrate &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      navigator.vibrate(10);
  }
  if (os.addEventListener) os.addEventListener('change', apply);
  else os.addListener?.(apply);
  $('#sideToggle').onclick = () => {
    current.collapse = !current.collapse;
    persist();
    const f = $('#appearanceControls [name="collapse"]');
    if (f) f.checked = current.collapse;
  };
  apply();
  function toolsSection() {
    return `<details class="card"><summary>Llevar la apariencia a otro equipo</summary>
     <p>Incluye colores, tipografía, movimiento y el diseño de inicio elegido. Quedan fuera las instituciones, identificadores, marcas, búsquedas y frecuencia de uso.</p>
     <p>Al importar, la distribución se aplica a la institución seleccionada en Inicio. Tu opción de aprendizaje y la vibración se mantienen.</p>
     <div class="actions"><button type="button" id="exportDesign" class="btn ghost">Exportar diseño</button><button type="button" id="loadDesign" class="btn ghost">Importar diseño</button></div>
     <input id="importDesign" type="file" accept=".json,application/json" hidden></details>`;
  }
  function tools() {
    $('#exportDesign').onclick = () => {
      const { learn, haptic, ...settings } = current;
      download(
        'AulaDoc-apariencia.json',
        JSON.stringify({
          app: 'AulaDoc-appearance',
          version: 1,
          settings,
          layout: workspaceUI.design(),
        }),
        { design: true },
      );
    };
    $('#loadDesign').onclick = () => $('#importDesign').click();
    $('#importDesign').onchange = async (e) => {
      const file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        required(file.size > 0 && file.size <= 32768, 'Elegí un archivo de diseño de hasta 32 KB.');
        const source = JSON.parse(await file.text());
        required(
          source?.app === 'AulaDoc-appearance' &&
            source.version === 1 &&
            source.settings &&
            source.layout,
          'El archivo no es un diseño de AulaDoc.',
        );
        const chosen = clean({ ...source.settings, learn: current.learn, haptic: current.haptic });
        required(
          Object.entries(chosen).every(
            ([k, v]) => ['learn', 'haptic'].includes(k) || source.settings[k] === v,
          ),
          'El archivo contiene opciones incompatibles.',
        );
        const replace = workspaceUI.prepareDesign(source.layout);
        if (
          !e.target.isConnected ||
          !confirm(
            '¿Aplicar ' +
              choices.palette[1][chosen.palette] +
              ' y el inicio ' +
              choices.mode[1][chosen.mode] +
              ' en este dispositivo?',
          )
        )
          return;
        replace();
        current = chosen;
        persist();
        show();
      } catch {
        toast(
          'No se importó el diseño. Seleccioná un JSON de apariencia compatible, de hasta 32 KB.',
        );
      }
    };
  }

  function show() {
    resetContext();
    setView(`<div class="section-head">${btn('Volver al inicio', 'home')}<h1>Apariencia e inicio</h1></div>
   <p>Los cambios se aplican y se guardan al elegirlos en este perfil y navegador.</p>
   <section id="appearanceControls" class="card">
    <div class="setting-grid">${Object.entries(choices)
      .map(
        ([k, [label, values]]) =>
          `<label class="field">${label}<select name="${k}">${Object.entries(values)
            .map(
              ([id, text]) =>
                `<option value="${id}" ${id === current[k] ? 'selected' : ''}>${text}</option>`,
            )
            .join('')}</select></label>`,
      )
      .join('')}</div>
    <div class="setting-grid">${Object.entries(toggles)
      .map(
        ([k, text]) =>
          `<label class="pref-check"><input type="checkbox" name="${k}" ${current[k] ? 'checked' : ''}> ${text}</label>`,
      )
      .join('')}</div>
    <p class="meta">Se respeta la opción de reducir movimiento del dispositivo. La vibración depende del navegador. Los contadores opcionales guardan la función utilizada, sin búsquedas ni nombres.</p>
    <div class="actions">${btn('Organizar inicio', 'deskSettings', 'primary')}${btn('Borrar hábitos', 'erasePractice')}${btn('Recuperar sugerencias', 'resetTips')}${btn('Restablecer apariencia', 'resetAppearance')}</div>
    <p role="status" id="prefStatus"></p>
   </section>${toolsSection()}<section class="card"><p class="meta">Vista previa</p><h2>Clase de hoy</h2>
   <p>Asistencia y seguimiento</p><div class="actions"><span class="tag-ok">Presente</span><span class="tag-bad">Ausente</span><span class="tag-warn">Tardanza</span><span class="tag-info">Justificada</span><span class="tag-mute">Sin registros</span></div></section>`);
    tools();
    $('#appearanceControls').onchange = (e) => {
      const t = e.target;
      current = clean({ ...current, [t.name]: t.type === 'checkbox' ? t.checked : t.value });
      persist();
      $('#prefStatus').textContent =
        preferences.get(prefix + 'prefs') === JSON.stringify(current)
          ? 'Preferencias guardadas en este equipo.'
          : 'Preferencias aplicadas solo en esta sesión.';
    };
  }
  function reset() {
    current = { ...defaults };
    persist();
    show();
  }
  return { get: () => ({ ...current }), read, write, show, reset };
})();
