'use strict';
// Solo archivos elegidos por el docente. El texto nunca se interpreta como HTML.
function previewDocument() {
  modal(
    'Ver archivo local',
    '<p>Elegí texto UTF-8 (TXT, MD o CSV de hasta 512 KB) o una imagen PNG o JPEG de hasta 4 MB. Podés leerlo sin conexión. No se agrega al respaldo ni se sube a internet.</p>' +
      '<div class="field"><label for="previewInput">Archivo del dispositivo</label><input id="previewInput" type="file" accept=".txt,.md,.csv,.png,.jpg,.jpeg"></div>' +
      '<p role="status" id="previewStatus"></p><div id="previewContent"></div>',
    closeDialog,
  );
  const form = $('#modalForm'),
    input = $('#previewInput'),
    result = $('#previewContent'),
    status = $('#previewStatus');
  input.setAttribute('aria-label', 'Archivo del dispositivo');
  $('#closeModal').hidden = true;
  $('.primary', form).textContent = 'Cerrar';
  let request = 0;
  input.onchange = async () => {
    const token = ++request;
    const file = input.files[0];
    result.replaceChildren();
    status.textContent = '';
    if (!file) return;
    status.textContent = 'Abriendo archivo…';
    try {
      const ext = file.name.split('.').pop().toLowerCase();
      const text = ['txt', 'md', 'csv'].includes(ext);
      required(
        text || ['png', 'jpg', 'jpeg'].includes(ext),
        'Formato no compatible. Elegí TXT, MD, CSV, PNG o JPEG.',
      );
      required(file.size > 0, 'El archivo está vacío.');
      required(
        file.size <= (text ? 512 * 1024 : 4 * 1024 * 1024),
        'El archivo supera el tamaño permitido para esta vista.',
      );
      const buffer = await file.arrayBuffer();
      if (!input.isConnected || token !== request) return;
      let el;
      if (text) {
        let value;
        try {
          value = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
        } catch {
          throw Error('Guardá el texto con codificación UTF-8.');
        }
        required(!value.includes('\u0000'), 'El archivo no contiene texto válido.');
        el = document.createElement('pre');
        el.textContent = value;
      } else {
        const bytes = new Uint8Array(buffer);
        const png = ext === 'png';
        const prefix = png ? [137, 80, 78, 71, 13, 10, 26, 10] : [255, 216, 255];
        required(
          prefix.every((b, i) => bytes[i] === b),
          'El archivo no tiene el formato de imagen indicado.',
        );
        const url = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(Error('Error de lectura.'));
          reader.readAsDataURL(new Blob([buffer], { type: png ? 'image/png' : 'image/jpeg' }));
        });
        el = new Image();
        el.alt = file.name;
        el.src = url;
        try {
          await el.decode();
        } catch {
          throw Error('La imagen está dañada o no es compatible.');
        }
      }
      if (token !== request || !input.isConnected) return;
      status.textContent = file.name;
      result.append(el);
    } catch (err) {
      if (token === request) status.textContent = err.message || 'No se pudo abrir el archivo.';
    }
  };
}
