'use strict';
// One draft covers all pages of a matrix. Only mounted cells participate in a paste.
function academicGrid(kind) {
  const sid = ctx.subjectId,
    st = subjectStudents(),
    isGrade = kind === 'grades',
    s = subject(),
    maxScore = scaleMax(s);
  const cols = isGrade
    ? evaluations().map((e) => e.name)
    : attendanceRecords()
        .map((r) => r.date)
        .sort();
  const d = db(),
    snapshot = JSON.stringify(d),
    existing = new Map(),
    draft = new Map();
  const key = (id, c) => JSON.stringify([id, c]);
  if (isGrade)
    d.grades
      .filter((g) => g.subjectId === sid)
      .forEach((g) => existing.set(key(g.studentId, g.eval), String(g.value)));
  else
    for (const r of d.attendance.filter((r) => r.subjectId === sid)) {
      for (const [id, v] of Object.entries(r.attendance)) existing.set(key(id, r.date), v);
    }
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
 <form id="academicGrid"><div id="paging" class="actions"></div><div class="ad-grid-scroll"></div>
 <p id="gridChanges" role="status"></p><button class="btn primary" type="submit">Guardar cambios</button></form>`,
  );
  const form = $('#academicGrid'),
    search = $('#gridSearch');
  function read() {
    if (!form.reportValidity()) return false;
    for (const [coord, v] of new FormData(form)) {
      const [i, j] = coord.split('_').map(Number),
        k = key(st[i].id, cols[j]);
      if (v === '' || v === existing.get(k)) draft.delete(k);
      else draft.set(k, v);
    }
    return true;
  }
  function draw() {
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
        : '<table class="ad-grid"><thead><tr><th>Alumno</th>' +
          columns.map((c) => '<th scope="col">' + esc(isGrade ? c : formatDate(c)) + '</th>').join('') +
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
                      v = draft.get(k) ?? existing.get(k) ?? '';
                    const attrs = ` aria-label="${esc(x.name + ' ' + c)}" name="${i}_${j + col}"`;
                    return (
                      '<td>' +
                      (isGrade
                        ? `<input type="number" min="0" max="${maxScore}" step="any" ${attrs} value="${esc(v)}">`
                        : '<select ' +
                          attrs +
                          '>' +
                          ['', 'P', 'A', 'J', 'T']
                            .map((a) => '<option ' + (a === v ? 'selected' : '') + '>' + a + '</option>')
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
    if (JSON.stringify(db()) !== snapshot) return toast('Los datos cambiaron. Volvé a abrir la grilla.');
    const next = cloneData(d),
      blocked = new Set(excludedDates(s, next));
    const dates = new Map(next.attendance.filter((x) => x.subjectId === sid).map((x) => [x.date, x]));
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
