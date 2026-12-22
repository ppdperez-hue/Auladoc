'use strict';
// Los límites son coordenadas de la vista filtrada. No copiar cabeceras ni identificadores.
function gridSelection(form) {
  const mode = $('#gridSelect', form),
    copy = $('#gridCopy', form);
  const label = $('#gridRange', form),
    manual = $('#gridText', form);
  let start,
    end,
    marked = [];
  const rows = () => $$('tbody tr', form);
  const point = (cell) => [cell.parentElement.sectionRowIndex, cell.cellIndex];
  function clear() {
    for (const row of marked) for (const cell of row) cell.classList.remove('grid-picked');
    start = end = null;
    marked = [];
    label.textContent = '';
    copy.disabled = true;
    manual.value = '';
    manual.hidden = true;
    mode.setAttribute('aria-pressed', 'false');
    mode.textContent = 'Seleccionar bloque';
    form.classList.remove('grid-selecting');
  }
  function choose(cell, extend = false) {
    const table = rows();
    const anchor = extend && start ? start : cell;
    clear();
    start = anchor;
    end = cell;
    const [y, x] = point(start),
      [r, c] = point(end);
    marked = table
      .slice(Math.min(y, r), Math.max(y, r) + 1)
      .map((tr) => Array.from(tr.cells).slice(Math.min(x, c), Math.max(x, c) + 1));
    for (const row of marked) for (const td of row) td.classList.add('grid-picked');
    copy.disabled = false;
    mode.textContent = 'Cancelar selección';
    label.textContent = 'Selección de ' + marked.length + ' × ' + marked[0].length + ' celdas.';
  }
  function textBlock() {
    return marked
      .map((row) => row.map((td) => td.querySelector('input,select').value).join('\t'))
      .join('\n');
  }
  function selecting() {
    form.classList.add('grid-selecting');
    mode.setAttribute('aria-pressed', 'true');
    mode.textContent = 'Cancelar selección';
  }
  mode.onclick = () => {
    const cancel = form.classList.contains('grid-selecting') || marked.length;
    clear();
    if (!cancel) {
      selecting();
      label.textContent = 'Elegí la primera esquina y después la opuesta.';
    }
  };
  function corner(cell) {
    const first = !start;
    choose(cell, !first);
    if (first) {
      selecting();
      label.textContent = 'Elegí la esquina opuesta. Podés repetir la misma celda.';
    }
  }
  form.addEventListener('click', (e) => {
    const cell = e.target.closest('td');
    if (!cell) return;
    if (form.classList.contains('grid-selecting')) {
      e.preventDefault();
      corner(cell);
    } else if (marked.length) clear();
  });
  form.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') {
        clear();
        return;
      }
      const cell = e.target.closest('td');
      if (!cell) return;
      if (form.classList.contains('grid-selecting') && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        corner(cell);
        return;
      }
      if (e.shiftKey && !e.altKey && e.key.startsWith('Arrow')) {
        e.preventDefault();
        const [y, x] = point(cell);
        const next =
          rows()[y + Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')]?.cells[
            x + Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
          ];
        if (next?.tagName !== 'TD') return;
        if (!start || cell !== end) choose(cell);
        choose(next, true);
        next.querySelector('input,select').focus();
      }
    },
    true,
  );
  form.addEventListener('copy', (e) => {
    if (!marked.length || !e.target.closest('td') || !e.clipboardData) return;
    e.preventDefault();
    e.clipboardData.setData('text/plain', textBlock());
    label.textContent = 'Bloque copiado.';
  });
  copy.onclick = async () => {
    if (!marked.length) return;
    const block = textBlock(),
      range = marked;
    try {
      await navigator.clipboard.writeText(block);
      if (range === marked) label.textContent = 'Bloque copiado.';
    } catch {
      if (range !== marked) return;
      manual.hidden = false;
      manual.value = block;
      manual.focus();
      manual.select();
      label.textContent = 'Usá la opción Copiar del dispositivo sobre el texto seleccionado.';
    }
  };
  return clear;
}
// La cabecera y el nombre permanecen fijos. Al retroceder con el teclado, el
// navegador por sí solo puede dejar la celda activa debajo de uno de ellos.
function gridViewport(form) {
  const box = $('.ad-grid-scroll', form);
  const bar = $('#gridMove', form);
  const prev = $('#gridLeft', form);
  const next = $('#gridRight', form);
  const label = $('#gridPosition', form);
  function columns() {
    const heads = [...box.querySelectorAll('thead th')];
    const first = heads.shift()?.getBoundingClientRect().right;
    const right = box.getBoundingClientRect().left + box.clientWidth;
    return { heads, first, right };
  }
  function refresh() {
    bar.hidden = box.scrollWidth <= box.clientWidth + 1;
    if (bar.hidden) return;
    const { heads, first, right } = columns();
    const shown = heads.flatMap((h, i) => {
      const r = h.getBoundingClientRect();
      return r.right > first + 1 && r.left < right - 1 ? [i + 1] : [];
    });
    const start = shown[0];
    const end = shown.at(-1);
    label.textContent =
      (start === end ? 'Columna ' + start : 'Columnas ' + start + '–' + end) +
      ' de ' +
      heads.length;
    prev.disabled = box.scrollLeft < 1;
    next.disabled = box.scrollLeft + box.clientWidth >= box.scrollWidth - 1;
  }
  // Reservar espacio para columnas enteras, incluso si la barra vertical
  // consume parte del ancho. No se cambian ni desmontan los campos editados.
  function fit() {
    const table = box.querySelector('table');
    if (table && box.clientWidth) {
      const corner = table.tHead.rows[0].cells[0];
      const count = table.tHead.rows[0].cells.length - 1;
      const roster = box.clientWidth < 580 ? 110 : 166;
      const free = box.clientWidth - roster;
      const minimum = table.classList.contains('grid-dates') ? 112 : 162;
      const visible = Math.max(1, Math.min(count, Math.floor(free / minimum)));
      // Si aparece una barra vertical, mantener al menos un campo completo a la vista.
      const column = Math.max(112, free / visible);
      corner.style.width = roster + 'px';
      table.style.width = roster + column * count + 'px';
      box.style.scrollPaddingLeft = roster + 'px';
      box.style.scrollPaddingTop = Math.ceil(corner.getBoundingClientRect().height) + 'px';
      reveal(document.activeElement);
    }
    refresh();
  }
  function move(back) {
    const { heads, first, right } = columns();
    const target = back
      ? heads.reverse().find((h) => h.getBoundingClientRect().left < first - 1)
      : heads.find((h) => h.getBoundingClientRect().right > right + 1);
    if (!target) return;
    const r = target.getBoundingClientRect();
    // Avanzar también dentro de una columna excepcionalmente ancha.
    const step = Math.max(1, right - first);
    box.scrollLeft += back ? Math.max(-step, r.left - first) : Math.min(step, r.right - right);
    refresh();
  }
  prev.onclick = () => move(true);
  next.onclick = () => move(false);
  box.onscroll = refresh;
  function reveal(field) {
    if (!field || !box.contains(field) || !field.closest('td')) return;
    const { first, right } = columns();
    const r = field.getBoundingClientRect();
    const top = box.querySelector('thead th').getBoundingClientRect().bottom;
    const bottom = box.getBoundingClientRect().top + box.clientHeight;
    const horizontal = Math.min(5, Math.max(0, (right - first - r.width) / 2));
    if (r.left < first + horizontal) box.scrollLeft += Math.floor(r.left - first - horizontal);
    else if (r.right > right - horizontal)
      box.scrollLeft += Math.ceil(r.right - right + horizontal);
    if (r.top < top) box.scrollTop += Math.floor(r.top - top);
    else if (r.bottom > bottom) box.scrollTop += Math.ceil(r.bottom - bottom);
  }
  box.addEventListener('focusin', ({ target }) => {
    reveal(target);
    // Algunos navegadores completan el desplazamiento nativo después de focusin y select().
    requestAnimationFrame(() => {
      if (document.activeElement === target) reveal(target);
    });
  });
  let width;
  const observer = new ResizeObserver(() => {
    if (!box.isConnected) return observer.disconnect();
    if (width === box.clientWidth) return;
    width = box.clientWidth;
    // Cambiar las columnas también puede cambiar el alto de la cabecera.
    requestAnimationFrame(() => {
      if (box.isConnected) fit();
    });
  });
  observer.observe(box);
  return fit;
}
// Un borrador reúne todas las páginas. El pegado se limita a las celdas de la página.
function academicGrid(kind) {
  const sid = ctx.subjectId,
    version = localStore.info().revision,
    d = db(),
    st = subjectStudents(d),
    isGrade = kind === 'grades',
    s = subject(d),
    maxScore = scaleMax(s);
  const grades = isGrade ? d.grades.filter((x) => x.subjectId === sid) : [];
  // Cada lista conserva sus celdas originales. Se evita crear otra clave por alumno y fecha.
  const lists = new Map();
  if (!isGrade)
    for (const r of d.attendance) if (r.subjectId === sid) lists.set(r.date, r.attendance);
  const cols = isGrade ? evaluationList(s, grades).map((e) => e.name) : [...lists.keys()].sort();
  const scores = new Map(),
    draft = new Map();
  const key = (id, c) => JSON.stringify([id, c]);
  for (const g of grades) scores.set(key(g.studentId, g.eval), String(g.value));
  const original = (id, date, k) => (isGrade ? scores.get(k) : lists.get(date)?.[id]);
  const rowSize = 40,
    colSize = 20,
    roster = st.map((x, i) => ({ i, x, label: studentNorm([x.name, x.dni, x.legajo].join(' ')) }));
  let row = 0,
    col = 0;
  setView(
    btn('← Volver', isGrade ? 'grades' : 'attendance') +
      `<h2>Grilla de ${isGrade ? 'calificaciones' : 'asistencia'}</h2>
 <p>Pegá un bloque dentro de la página visible. Enter baja, Mayús + Enter sube y Alt + flechas cambia de celda. Las celdas vacías conservan el valor anterior.</p>
 <div class="field"><label>Buscar alumno por nombre, DNI o legajo</label><input type="search" id="gridSearch"></div>
 <form id="academicGrid"><div id="paging" class="actions"></div>
 <div class="actions"><button type="button" class="btn ghost" id="gridSelect" aria-pressed="false">Seleccionar bloque</button><button type="button" class="btn ghost" id="gridCopy" disabled>Copiar bloque</button></div>
 <p class="meta">Marcá dos esquinas o usá Mayús y las flechas. Esc cancela la selección.</p>
 <div id="gridRange" role="status"></div><textarea id="gridText" aria-label="Texto para copiar" hidden readonly></textarea>
 <div id="gridMove" hidden>
   <button type="button" id="gridLeft" class="btn ghost" aria-label="Ver columna anterior">←</button>
   <span class="meta" id="gridPosition"></span>
   <button type="button" id="gridRight" class="btn ghost" aria-label="Ver columna siguiente">→</button>
 </div>
 <div class="ad-grid-scroll" role="region" aria-label="Grilla editable de ${isGrade ? 'calificaciones' : 'asistencia'}" tabindex="0"></div>
 <p id="gridChanges" role="status"></p><button class="btn primary" type="submit">Guardar cambios</button></form>`,
    d,
  );
  const form = $('#academicGrid'),
    search = $('#gridSearch');
  const clearSelection = gridSelection(form);
  const refreshViewport = gridViewport(form);
  function read() {
    if (!form.reportValidity()) return false;
    for (const [coord, v] of new FormData(form)) {
      const [i, j] = coord.split('_').map(Number),
        k = key(st[i].id, cols[j]);
      if (v === '' || v === original(st[i].id, cols[j], k)) draft.delete(k);
      else draft.set(k, v);
    }
    return true;
  }
  function draw() {
    clearSelection();
    const q = studentNorm(search.value),
      filtered = roster.filter((r) => !q || r.label.includes(q));
    const part = filtered.slice(row, row + rowSize),
      columns = cols.slice(col, col + colSize);
    const nav = $('#paging');
    nav.replaceChildren();
    function axis(title, offset, size, len, fn) {
      if (len <= size) return;
      const b = (label, inc, disabled) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'btn';
        el.textContent = label;
        el.disabled = disabled;
        el.onclick = () => {
          if (read()) {
            fn(offset + inc);
            draw();
          }
        };
        return el;
      };
      nav.append(
        b('← ' + title, -size, offset === 0),
        document.createTextNode(`${offset + 1}–${Math.min(len, offset + size)} de ${len}`),
        b(title + ' →', size, offset + size >= len),
      );
    }
    axis('Filas', row, rowSize, filtered.length, (n) => (row = n));
    axis('Columnas', col, colSize, cols.length, (n) => (col = n));
    $('.ad-grid-scroll', form).innerHTML =
      !part.length || !columns.length
        ? '<p>Sin filas o columnas. Revisá el filtro o cargá la primera clase o evaluación.</p>'
        : '<table class="ad-grid ' +
          (isGrade ? 'grid-grades' : 'grid-dates') +
          '"><thead><tr><th scope="col">Alumno</th>' +
          columns
            .map((c) => '<th scope="col">' + esc(isGrade ? c : formatDate(c)) + '</th>')
            .join('') +
          '</tr></thead><tbody>' +
          part
            .map(
              ({ x, i }) =>
                '<tr><th scope="row">' +
                esc(x.name) +
                '</th>' +
                columns
                  .map((c, j) => {
                    const k = key(x.id, c),
                      v = draft.get(k) ?? original(x.id, c, k) ?? '';
                    const attrs = ` aria-label="${esc(x.name + ' ' + c)}" name="${i}_${j + col}"`;
                    return (
                      '<td>' +
                      (isGrade
                        ? `<input type="number" min="0" max="${maxScore}" step="any" ${attrs} value="${esc(v)}">`
                        : '<select ' +
                          attrs +
                          '>' +
                          ['', 'P', 'A', 'J', 'T']
                            .map(
                              (a) =>
                                '<option ' + (a === v ? 'selected' : '') + '>' + a + '</option>',
                            )
                            .join('') +
                          '</select>') +
                      '</td>'
                    );
                  })
                  .join('') +
                '</tr>',
            )
            .join('') +
          '</tbody></table>';
    refreshViewport();
    $('#gridChanges').dataset.dirty=String(draft.size>0);
    $('#gridChanges').textContent = draft.size
      ? draft.size + ' cambios pendientes al cambiar de página. Guardá antes de salir.'
      : 'Guardar aplica los cambios de todas las páginas.';
  }
  enhanceGrid();
  draw();
  search.oninput = () => {
    if (read()) {
      row = 0;
      draw();
    }
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (!read()) return;
    const info = localStore.info();
    if (info.stale || info.revision !== version || sid !== ctx.subjectId)
      return toast('Los datos cambiaron. Volvé a abrir la grilla.');
    const next = db(),
      blocked = new Set(excludedDates(s, next));
    const dates = new Map(
      next.attendance.filter((x) => x.subjectId === sid).map((x) => [x.date, x]),
    );
    for (const [k, v] of draft) {
      const [id, c] = JSON.parse(k);
      if (isGrade) {
        const n = Number(v);
        required(Number.isFinite(n) && n >= 0 && n <= maxScore, 'Nota inválida');
        storeScore(next, id, c, n);
      } else {
        const r = dates.get(c);
        required(
          r && ['P', 'A', 'J', 'T'].includes(v) && !blocked.has(c),
          'Asistencia inválida o suspendida',
        );
        r.attendance[id] = v;
      }
    }
    if (draft.size) {
      await commit(next, 'Edición de grilla');
      ctx.attendanceDraft = {};
      toast(draft.size + ' cambios guardados');
    }
    academicGrid(kind);
  };
}
