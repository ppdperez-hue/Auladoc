'use strict';
const tableHeaders = {
  students: ['Nombre', 'Legajo'],
  grades: ['Alumno', 'Evaluación', 'Nota'],
  attendance: ['Fecha', 'Alumno', 'Estado'],
  topics: [
    'Fecha',
    'Clase',
    'Contenido',
    'Actividades',
    'Unidad',
    'Horas cátedra',
    'Modalidad',
    'Recursos',
  ],
};
const reportKinds = ['general', 'students', 'attendance', 'grades', 'topics', 'summary'];
const reportNames = {
  general: 'Información general',
  students: 'Alumnos',
  attendance: 'Asistencia',
  grades: 'Calificaciones',
  topics: 'Libro de temas',
  summary: 'Resumen académico',
};
function reportSheets(d, subs, kinds) {
  const out = {};
  const base = ['Institución', 'Materia', 'ID materia'],
    person = [
      'Apellido',
      'Nombre',
      'Apellido y nombre',
      'DNI',
      'Legajo',
      'Correo',
      'Teléfono',
      'Observaciones',
      'ID alumno',
    ];
  const pv = (x) => [
    x.apellido || '',
    x.nombre || '',
    x.name || '',
    x.dni || '',
    x.legajo || '',
    x.email || '',
    x.phone || '',
    x.observations || '',
    x.id,
  ];
  const add = (n, h, rows) => {
    if (!out[n]) out[n] = [h];
    out[n].push(...rows);
  };
  const dates = [
      ...new Set(
        d.attendance.filter((x) => subs.some((s) => s.id === x.subjectId)).map((x) => x.date),
      ),
    ].sort(),
    ev = [
      ...new Set(d.grades.filter((x) => subs.some((s) => s.id === x.subjectId)).map((x) => x.eval)),
    ];
  for (const sub of subs) {
    const inst = d.institutions.find((i) => i.id === sub.institutionId),
      b = [inst?.name || '', sub.name, sub.id],
      st = d.students.filter((x) => x.subjectId === sub.id),
      ar = d.attendance.filter((x) => x.subjectId === sub.id),
      gr = d.grades.filter((x) => x.subjectId === sub.id),
      byId = new Map(st.map((x) => [x.id, x])),
      attendanceByDay = new Map(ar.map((x) => [x.date, x])),
      gradeByCell = new Map(gr.map((x) => [JSON.stringify([x.studentId, x.eval]), x.value])),
      nm = (id) => byId.get(id),
      summary = metrics(d, sub),
      stats = (x) => {
        const z = summary.people.get(x.id);
        return [
          z.P,
          z.A,
          z.J,
          z.pct == null ? '' : rounded(z.pct),
          z.simple == null ? '' : rounded(z.simple),
          z.T,
        ];
      };
    if (kinds.includes('general'))
      add(
        'Información general',
        [
          ...base,
          'Sede',
          'Tipo',
          'Régimen',
          'Cuatrimestre',
          'Inicio',
          'Fin',
          'Días',
          'Asistencia mínima %',
        ],
        [
          [
            ...b,
            inst?.place || '',
            sub.type,
            sub.regime,
            sub.semester,
            sub.start,
            sub.end,
            (sub.weekdays || []).join(', '),
            sub.minAttendance,
          ],
        ],
      );
    if (kinds.includes('students'))
      add(
        'Alumnos',
        [...base, ...person],
        st.map((x) => [...b, ...pv(x)]),
      );
    if (kinds.includes('attendance')) {
      add(
        'Asistencia',
        [
          ...base,
          ...person.slice(0, 5),
          ...dates,
          'Presentes',
          'Ausentes',
          'Justificados',
          'Asistencia %',
          'Tardanzas',
        ],
        st.map((x) => [
          ...b,
          ...pv(x).slice(0, 5),
          ...dates.map((dt) => attendanceByDay.get(dt)?.attendance?.[x.id] || ''),
          ...stats(x).slice(0, 4),
          stats(x)[5],
        ]),
      );
      add(
        'Asistencia registros',
        [...base, 'Fecha', 'Alumno', 'Estado'],
        ar.flatMap((a) =>
          Object.entries(a.attendance || {}).map(([id, v]) => [
            ...b,
            a.date,
            nm(id)?.dni || nm(id)?.legajo || nm(id)?.name || id,
            v,
          ]),
        ),
      );
    }
    if (kinds.includes('grades')) {
      add(
        'Calificaciones',
        [...base, ...person.slice(0, 5), ...ev, 'Promedio simple'],
        st.map((x) => [
          ...b,
          ...pv(x).slice(0, 5),
          ...ev.map((e) => gradeByCell.get(JSON.stringify([x.id, e])) ?? ''),
          stats(x)[4],
        ]),
      );
      add(
        'Notas registros',
        [...base, 'Alumno', 'Evaluación', 'Nota'],
        gr.map((g) => [
          ...b,
          nm(g.studentId)?.dni || nm(g.studentId)?.legajo || nm(g.studentId)?.name || g.studentId,
          g.eval,
          g.value,
        ]),
      );
    }
    if (kinds.includes('topics'))
      add(
        'Libro de temas',
        [
          ...base,
          'Fecha',
          'Clase',
          'Contenido',
          'Actividades',
          'Unidad',
          'Horas cátedra',
          'Modalidad',
          'Recursos',
        ],
        d.topics
          .filter((x) => x.subjectId === sub.id)
          .concat(autoTopics(sub, d))
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((x) => [
            ...b,
            x.date,
            x.number ?? '',
            x.content,
            x.activities,
            d.units.find((u) => u.id === x.unitId)?.title || '',
            x.hours ?? '',
            x.modality || '',
            x.resources || '',
          ]),
      );
    if (kinds.includes('summary'))
      add(
        'Resumen académico',
        [
          ...base,
          ...person.slice(0, 5),
          'Presentes',
          'Ausentes',
          'Justificados',
          'Asistencia %',
          'Promedio simple',
          'Tardanzas',
          'Situación asistencia',
          'Promedio ponderado',
          'Orientación',
          'Condición informada',
          'Clases previstas',
          'Faltas estimadas restantes',
          'Registros previos excluidos',
        ],
        st.map((x) => {
          const z = stats(x);
          return [
            ...b,
            ...pv(x).slice(0, 5),
            ...z,
            z[3] === ''
              ? 'Sin registros'
              : summary.people.get(x.id).pct < sub.minAttendance
                ? 'Debajo del mínimo'
                : 'Alcanza mínimo registrado',
            summary.people.get(x.id).average == null
              ? ''
              : rounded(summary.people.get(x.id).average),
            summary.people.get(x.id).status,
            x.condition || '',
            summary.people.get(x.id).planned,
            summary.people.get(x.id).remaining,
            summary.people.get(x.id).prior,
          ];
        }),
      );
  }
  return out;
}
function writeReport(name, sheets) {
  if (!window.XLSX) {
    toast('Biblioteca Excel no disponible');
    return false;
  }
  const w = XLSX.utils.book_new();
  for (const [n, rows] of Object.entries(sheets)) {
    const sh = XLSX.utils.aoa_to_sheet(rows);
    sh['!cols'] = rows[0].map((h, i) => ({
      wch: Math.min(
        48,
        Math.max(
          12,
          String(h).length + 2,
          ...rows.slice(1, 101).map((r) => String(r[i] ?? '').length + 2),
        ),
      ),
    }));
    if (sh['!ref']) sh['!autofilter'] = { ref: sh['!ref'] };
    XLSX.utils.book_append_sheet(w, sh, n);
  }
  if (!w.SheetNames.length) {
    toast('No hay materias para exportar');
    return false;
  }
  XLSX.writeFile(w, name + '.xlsx');
  return true;
}
function fullExport(scope) {
  const d = db(),
    subs = d.subjects.filter(
      (s) =>
        scope === 'all' ||
        (scope === 'institution' ? s.institutionId === ctx.institutionId : s.id === ctx.subjectId),
    );
  modal(
    'Exportar Excel completo',
    '<p>' +
      subs.length +
      ' materias. Elegí las hojas. El archivo contiene datos personales: guardalo de forma segura.</p>' +
      reportKinds
        .map(
          (k) =>
            '<label class="field"><span><input type="checkbox" name="kind" value="' +
            k +
            '" checked> ' +
            reportNames[k] +
            '</span></label>',
        )
        .join(''),
    (f) => {
      const kinds = f.getAll('kind');
      if (!kinds.length) return toast('Seleccioná al menos una hoja');
      if (writeReport('AulaDoc-' + scope, reportSheets(d, subs, kinds))) closeDialog();
    },
  );
}
function tableData(k) {
  const d = db(),
    sub = subject();
  if (k === 'students')
    return [
      [
        'Apellido y nombre',
        'Legajo',
        'Apellido',
        'Nombre',
        'DNI',
        'Correo',
        'Teléfono',
        'Observaciones',
      ],
      ...subjectStudents().map((x) => [
        x.name,
        x.legajo,
        x.apellido || '',
        x.nombre || '',
        x.dni || '',
        x.email || '',
        x.phone || '',
        x.observations || '',
      ]),
    ];
  const st = subjectStudents(),
    nm = (id) =>
      st.find((x) => x.id === id)?.dni ||
      st.find((x) => x.id === id)?.legajo ||
      st.find((x) => x.id === id)?.name ||
      id;
  return [
    tableHeaders[k],
    ...(k === 'grades'
      ? moduleRows(k).map((x) => [nm(x.studentId), x.eval, x.value])
      : k === 'attendance'
        ? moduleRows(k).flatMap((x) =>
            Object.entries(x.attendance || {}).map(([id, v]) => [x.date, nm(id), v]),
          )
        : moduleRows(k).map((x) => [
            x.date,
            x.number,
            x.content,
            x.activities,
            d.units.find((u) => u.id === x.unitId)?.title || '',
            x.hours ?? '',
            x.modality || '',
            x.resources || '',
          ])),
  ];
}
function csvSave(name, rows) {
  const cell = (v) =>
    '"' +
    String(v ?? '')
      .replace(/^[\s]*[=+@-]/, (m) => "'" + m)
      .replace(/"/g, '""') +
    '"';
  download(name, '\ufeff' + rows.map((r) => r.map(cell).join(';')).join('\r\n'));
}
function templateExport(k) {
  modal(
    'Descargar plantilla',
    '<div class="field"><label>Contenido</label><select name="mode"><option value="empty">Vacía</option><option value="roster">Con alumnos registrados</option></select></div><p>Las plantillas de asistencia y notas usan filas individuales para facilitar la importación.</p>',
    (f) => {
      let rows =
        k === 'students'
          ? [
              [
                'Apellido y nombre',
                'Legajo',
                'Apellido',
                'Nombre',
                'DNI',
                'Correo',
                'Teléfono',
                'Observaciones',
              ],
            ]
          : [tableHeaders[k]];
      if (f.get('mode') === 'roster') {
        if (k === 'students') rows = tableData(k);
        if (k === 'attendance' || k === 'grades')
          rows.push(
            ...subjectStudents().map((x) => {
              const id = x.dni || x.legajo || x.name;
              return k === 'attendance' ? [today(), id, ''] : [id, '', ''];
            }),
          );
      }
      if (window.XLSX) writeReport('Plantilla-' + k, { [k]: rows });
      else csvSave('Plantilla-' + k + '.csv', rows);
      $('#modalRoot').innerHTML = '';
    },
  );
}
function tableExport(k) {
  modal(
    'Exportar informe',
    '<div class="field"><label>Formato</label><select name="format"><option value="xlsx">Excel (.xlsx)</option><option value="csv">CSV</option><option value="pdf">PDF / imprimir</option></select></div>',
    (f) => {
      const rows = tableData(k),
        fmt = f.get('format');
      if (fmt === 'csv') csvSave(k + '.csv', rows);
      else if (fmt === 'xlsx') {
        if (!window.XLSX) return toast('Biblioteca Excel no disponible. Probá CSV.');
        if (!writeReport(k, reportSheets(db(), [subject()], [k]))) return;
      } else {
        const w = window.open('', '_blank');
        if (!w) return toast('Permití ventanas emergentes');
        w.document.write(
          '<html><head><title>Informe AulaDoc</title><style>body{font:14px Arial}table{border-collapse:collapse;width:100%}td,th{border:1px solid #aaa;padding:6px}th{background:#eee}</style></head><body><h1>' +
            esc(institution()?.name || '') +
            '</h1><h2>' +
            esc(subject()?.name || '') +
            ' — ' +
            esc(k) +
            '</h2><p>Prof. Perez P.</p><table>' +
            rows
              .map(
                (r, i) =>
                  '<tr>' +
                  r
                    .map(
                      (v) =>
                        '<' +
                        (i ? 'td' : 'th') +
                        '>' +
                        esc(String(v ?? '')) +
                        '</' +
                        (i ? 'td' : 'th') +
                        '>',
                    )
                    .join('') +
                  '</tr>',
              )
              .join('') +
            '</table></body></html>',
        );
        w.document.close();
        w.print();
      }
      $('#modalRoot').innerHTML = '';
    },
  );
}
function headerNorm(v) {
  return String(v ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
function importMapping(k, h, fields) {
  const aliases = {
    'Apellido y nombre': [
      'apellido y nombre',
      'apellidos y nombres',
      'nombre y apellido',
      'nombres y apellidos',
      'nombre completo',
      'alumno',
      'estudiante',
    ],
    Apellido: ['apellido', 'apellidos'],
    Nombre: ['nombre', 'nombres'],
    DNI: ['dni', 'documento', 'numero de documento', 'nro documento', 'documento de identidad'],
    Legajo: ['legajo', 'numero de legajo', 'nro legajo'],
    Correo: ['correo', 'email', 'e mail', 'correo electronico'],
    Teléfono: ['telefono', 'celular', 'movil'],
    Observaciones: ['observaciones', 'observacion', 'notas'],
    Alumno: ['alumno', 'estudiante', 'dni', 'legajo', 'apellido y nombre'],
    Evaluación: ['evaluacion', 'actividad'],
    Nota: ['nota', 'calificacion'],
    Fecha: ['fecha'],
    Estado: ['estado', 'asistencia'],
    Clase: ['clase', 'numero de clase'],
    Contenido: ['contenido', 'tema'],
    Actividades: ['actividades', 'actividad'],
  };
  const n = h.map(headerNorm),
    used = new Set();
  return fields.map((f) => {
    let options = aliases[f] || [headerNorm(f)];
    if (
      k === 'students' &&
      f === 'Apellido y nombre' &&
      !n.some((x) => ['apellido', 'apellidos'].includes(x))
    )
      options = [...options, 'nombre'];
    let i = options.map((x) => n.indexOf(x)).find((x) => x >= 0 && !used.has(x));
    if (i === undefined) return -1;
    used.add(i);
    return i;
  });
}
function importColumn(i) {
  let n = i + 1,
    t = '';
  while (n) {
    n--;
    t = String.fromCharCode(65 + (n % 26)) + t;
    n = Math.floor(n / 26);
  }
  return t;
}
function importFields(k) {
  return k === 'students'
    ? [
        'Apellido y nombre',
        'Legajo',
        'Apellido',
        'Nombre',
        'DNI',
        'Correo',
        'Teléfono',
        'Observaciones',
      ]
    : tableHeaders[k];
}
function guessHeader(k, rows) {
  let best = 0,
    score = 0;
  rows.slice(0, 20).forEach((h, i) => {
    const v = importMapping(k, h, importFields(k)).filter((x) => x >= 0).length;
    if (v > score) {
      best = i;
      score = v;
    }
  });
  return best + 1;
}
function matrixGradeRows(h, rows, id, cols, headerRow = 1) {
  return rows.flatMap((r) =>
    cols.flatMap((j) => {
      const v = String(r[j] ?? '').trim();
      return !v || /^[-–—]+$/.test(v)
        ? []
        : [
            Object.assign([String(r[id] ?? '').trim(), String(h[j] ?? '').trim(), v], {
              sourceCells: [
                importColumn(id) + r.sourceRow,
                importColumn(j) + headerRow,
                importColumn(j) + r.sourceRow,
              ],
            }),
          ];
    }),
  );
}
function matrixGradeColumns(h) {
  const excluded = [
    'apellido',
    'apellidos',
    'nombre',
    'nombres',
    'apellido y nombre',
    'nombre y apellido',
    'dni',
    'documento',
    'legajo',
    'alumno',
    'estudiante',
    'institucion',
    'materia',
    'id materia',
    'id alumno',
    'promedio',
    'promedio simple',
    'correo',
    'telefono',
    'observaciones',
  ];
  return h
    .map((v, i) => (headerNorm(v) && !excluded.includes(headerNorm(v)) ? i : -1))
    .filter((i) => i >= 0);
}
function matrixAttendanceDate(v, year) {
  const m = String(v ?? '')
    .trim()
    .match(/^(?:[\p{L}.]+\s+)?(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}))?$/u);
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(String(v))
    ? String(v)
    : m
      ? String(m[3] || year) + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0')
      : '';
  const d = new Date(iso + 'T00:00:00Z');
  return iso && Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : '';
}
function matrixAttendanceRows(h, rows, id, cols, year, codes, headerRow = 1) {
  return rows.flatMap((r, i) =>
    cols.flatMap((j) => {
      const v = String(r[j] ?? '')
        .trim()
        .toUpperCase();
      if (!v || /^[-–—]+$/.test(v)) return [];
      const state = Object.prototype.hasOwnProperty.call(codes, v) ? codes[v] : v;
      const row = r.sourceRow ?? i + 2;
      return state === 'skip'
        ? []
        : [
            Object.assign([matrixAttendanceDate(h[j], year), String(r[id] ?? '').trim(), state], {
              sourceCells: [
                importColumn(j) + headerRow,
                importColumn(id) + row,
                importColumn(j) + row,
              ],
            }),
          ];
    }),
  );
}
function tableImport(k) {
  const sid = ctx.subjectId;
  let w,
    sheet,
    offset = 0,
    rows = [],
    ix = [];
  const fields = importFields(k),
    back = (fn) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'btn ghost';
      el.textContent = '← Volver';
      el.onclick = fn;
      $('#modalForm .actions').prepend(el);
    },
    next = (label) => {
      $('#modalForm button.primary').textContent = label;
    };
  function read(n) {
    const sh = w.Sheets[n];
    const range = XLSX.utils.decode_range(sh['!fullref'] || sh['!ref'] || 'A1');
    required(
      range.e.r < 10001 && range.e.c < 512 && (range.e.r + 1) * (range.e.c + 1) <= 750000,
      'Planilla demasiado extensa',
    );
    const grid = XLSX.utils.sheet_to_json(sh, {
      header: 1,
      defval: '',
      raw: false,
      blankrows: true,
      // Conservar columnas y filas vacías incluso antes del primer dato de la hoja.
      range: { s: { r: 0, c: 0 }, e: range.e },
    });
    for (const key of Object.keys(sh)) {
      const c = sh[key];
      if (c.t !== 'n' || !c.z || !XLSX.SSF.is_date(c.z)) continue;
      const dt = XLSX.SSF.parse_date_code(c.v, { date1904: !!w.Workbook?.WBProps?.date1904 });
      const pos = XLSX.utils.decode_cell(key);
      if (dt && grid[pos.r])
        grid[pos.r][pos.c] =
          dt.y + '-' + String(dt.m).padStart(2, '0') + '-' + String(dt.d).padStart(2, '0');
    }
    return grid;
  }
  function choose() {
    modal(
      'Importar · 2 de 4: elegir hoja',
      '<p>Elegí la pestaña del Excel que contiene los datos. La fila de encabezados es la que contiene títulos como Apellido, DNI o Nota.</p><div class="field"><label>Hoja del Excel</label><select name="sheet">' +
        w.SheetNames.map(
          (n) => '<option ' + (n === sheet ? 'selected' : '') + '>' + esc(n) + '</option>',
        ).join('') +
        '</select></div><div class="field"><label>Fila de los títulos</label><input name="header" type="number" min="1" max="1000" value="' +
        (offset + 1) +
        '" required></div><div id="importSample" style="overflow:auto"></div>',
      (f) => {
        sheet = f.get('sheet');
        rows = read(sheet);
        offset = Number(f.get('header')) - 1;
        if (rows.length <= offset + 1 || rows.length > 10001)
          return toast('Archivo vacío o demasiado extenso');
        ix = importMapping(k, rows[offset], fields);
        map();
      },
    );
    const sel = $('#modalForm select'),
      num = $('#modalForm input[name=header]');
    const sample = () => {
      $('#importSample').innerHTML =
        '<table>' +
        read(sel.value)
          .slice(0, 5)
          .map(
            (r, i) =>
              '<tr><th>' +
              (i + 1) +
              '</th>' +
              r
                .slice(0, 8)
                .map((v) => '<td style="padding:5px">' + esc(v) + '</td>')
                .join('') +
              '</tr>',
          )
          .join('') +
        '</table>';
    };
    sel.onchange = () => {
      num.value = guessHeader(k, read(sel.value));
      sample();
    };
    sample();
    next('Continuar');
    back(() => tableImport(k));
  }
  function matrixMap() {
    const h = rows[offset],
      candidates = matrixGradeColumns(h),
      idGuess = importMapping('grades', h, ['Alumno'])[0];
    modal(
      'Importar notas · 3 de 4: planilla por evaluaciones',
      '<p>Elegí cómo identificar al alumno (preferentemente DNI) y marcá las columnas que contienen notas. El título de cada columna será el nombre de la evaluación. Los guiones y celdas vacías se omiten.</p><div class="field"><label>Identificar alumno por</label><select name="id">' +
        h
          .map(
            (v, j) =>
              '<option value="' +
              j +
              '" ' +
              (j === idGuess ? 'selected' : '') +
              '>' +
              esc(v || importColumn(j)) +
              '</option>',
          )
          .join('') +
        '</select></div>' +
        h
          .map(
            (v, j) =>
              '<label class="field"><span><input type="checkbox" name="eval" value="' +
              j +
              '" ' +
              (candidates.includes(j) ? 'checked' : '') +
              '> ' +
              importColumn(j) +
              ' — ' +
              esc(v || '(sin título)') +
              '</span></label>',
          )
          .join(''),
      (f) => {
        const id = Number(f.get('id')),
          cols = f.getAll('eval').map(Number);
        if (
          !cols.length ||
          cols.includes(id) ||
          cols.some((j) => !String(h[j] ?? '').trim()) ||
          new Set(cols.map((j) => headerNorm(h[j]))).size !== cols.length
        )
          return toast('Revisá las columnas de evaluación');
        const sidCol = h.findIndex((v) => headerNorm(v) === 'id materia');
        const mapped = matrixGradeRows(
          h,
          rows
            .slice(offset + 1)
            .map((r, i) => Object.assign(r.slice(), { sourceRow: offset + i + 2 }))
            .filter((r) => sidCol < 0 || String(r[sidCol]) === sid),
          id,
          cols,
          offset + 1,
        );
        if (!mapped.length) return toast('No hay notas para importar');
        tablePreview(k, sid, mapped);
        next('Confirmar importación');
        back(matrixMap);
      },
    );
    next('Revisar notas');
    back(choose);
  }
  function attendanceMatrix() {
    const h = rows[offset],
      year = Number(subject()?.start?.slice(0, 4)) || new Date().getFullYear(),
      idGuess = importMapping('attendance', h, ['Alumno'])[0];
    modal(
      'Importar asistencia · 3 de 4: fechas por columna',
      '<p>Elegí el DNI, el año de las fechas sin año y las columnas de asistencia. P, A, J y T se conservan. Podés elegir una equivalencia distinta para T si corresponde.</p><div class="field"><label>Identificar alumno por</label><select name="id">' +
        h
          .map(
            (v, j) =>
              '<option value="' +
              j +
              '" ' +
              (j === idGuess ? 'selected' : '') +
              '>' +
              esc(v || importColumn(j)) +
              '</option>',
          )
          .join('') +
        '</select></div><div class="field"><label>Año de las fechas</label><input name="year" type="number" min="1900" max="2200" value="' +
        year +
        '" required></div><div class="field"><label>Código T (por ejemplo, tardanza)</label><select name="t"><option value="">Conservar T como tardanza</option><option value="P">Contar como presente</option><option value="A">Contar como ausente</option><option value="J">Contar como justificado</option><option value="skip">Omitir estos registros</option></select></div>' +
        h
          .map(
            (v, j) =>
              '<label class="field"><span><input type="checkbox" name="dates" value="' +
              j +
              '" ' +
              (matrixAttendanceDate(v, year) ? 'checked' : '') +
              '> ' +
              importColumn(j) +
              ' — ' +
              esc(v || '(sin título)') +
              '</span></label>',
          )
          .join(''),
      (f) => {
        const id = Number(f.get('id')),
          y = Number(f.get('year')),
          cols = f.getAll('dates').map(Number),
          dates = cols.map((j) => matrixAttendanceDate(h[j], y));
        if (
          !cols.length ||
          cols.includes(id) ||
          dates.some((x) => !x) ||
          new Set(dates).size !== dates.length
        )
          return toast('Revisá las fechas seleccionadas: deben ser válidas y únicas');
        const sidCol = h.findIndex((v) => headerNorm(v) === 'id materia'),
          codes = f.get('t') ? { T: f.get('t') } : {};
        const mapped = matrixAttendanceRows(
          h,
          rows
            .slice(offset + 1)
            .map((r, i) => Object.assign(r.slice(), { sourceRow: offset + i + 2 }))
            .filter((r) => sidCol < 0 || String(r[sidCol]) === sid),
          id,
          cols,
          y,
          codes,
          offset + 1,
        );
        if (!mapped.length) return toast('No hay asistencias para importar');
        tablePreview(k, sid, mapped);
        next('Confirmar importación');
        back(attendanceMatrix);
      },
    );
    next('Revisar asistencia');
    back(choose);
  }
  function map() {
    const h = rows[offset];
    if (k === 'attendance' && !(ix[0] >= 0 && ix[2] >= 0)) return attendanceMatrix();
    if (k === 'grades' && !(ix[1] >= 0 && ix[2] >= 0)) return matrixMap();
    modal(
      'Importar · 3 de 4: relacionar datos',
      '<p>Cada título indica el dato que necesita AulaDoc. Debajo elegí la columna de tu Excel que lo contiene. Revisá las sugerencias automáticas. Si un dato no existe, elegí No importar.</p>' +
        (k === 'students'
          ? '<p><b>Obligatorio:</b> nombre completo, o apellido y nombre separados. Los demás datos son opcionales. No se separan nombres completos automáticamente.</p>'
          : '<p>Revisá los campos necesarios antes de continuar.</p>') +
        fields
          .map(
            (n, i) =>
              '<div class="field"><label>' +
              esc(n) +
              '</label><select name="c' +
              i +
              '"><option value="-1">No importar este dato</option>' +
              h
                .map(
                  (v, j) =>
                    '<option value="' +
                    j +
                    '" ' +
                    (ix[i] === j ? 'selected' : '') +
                    '>Columna ' +
                    importColumn(j) +
                    ' — ' +
                    esc(v || '(sin título)') +
                    '</option>',
                )
                .join('') +
              '</select><small id="importExample' +
              i +
              '"></small></div>',
          )
          .join(''),
      (f) => {
        ix = fields.map((_, i) => Number(f.get('c' + i)));
        const selected = ix.filter((i) => i >= 0);
        if (new Set(selected).size !== selected.length)
          return toast('Una columna no debe asignarse a dos datos');
        if (k === 'students' && ix[0] < 0 && (ix[2] < 0 || ix[3] < 0))
          return toast('Elegí nombre completo o apellido y nombre');
        const sidCol = h.findIndex((v) => headerNorm(v) === 'id materia');
        const mapped = rows
          .slice(offset + 1)
          .map((r, i) => Object.assign(r.slice(), { sourceRow: offset + i + 2 }))
          .filter(
            (r) => r.some((v) => String(v).trim()) && (sidCol < 0 || String(r[sidCol]) === sid),
          )
          .map((r) =>
            Object.assign(
              ix.map((i) => (i < 0 ? '' : String(r[i] ?? '').trim())),
              {
                sourceRow: r.sourceRow,
                sourceCells: ix.map((i) => (i < 0 ? '' : importColumn(i) + r.sourceRow)),
              },
            ),
          );
        if (!mapped.length) return toast('No hay filas para esta materia');
        if (k === 'students')
          mapped.forEach((r) => {
            if (!r[0] && (r[2] || r[3])) r[0] = studentName({ apellido: r[2], nombre: r[3] });
          });
        tablePreview(k, sid, mapped);
        next('Confirmar importación');
        back(map);
      },
    );
    fields.forEach((_, i) => {
      const el = $('#modalForm select[name=c' + i + ']'),
        show = () => {
          const j = Number(el.value),
            v = rows.slice(offset + 1).find((r) => String(r[j] ?? '').trim())?.[j];
          $('#importExample' + i).textContent =
            j < 0 ? 'No se importará este campo' : 'Ejemplo del Excel: ' + (v ?? 'sin datos');
        };
      el.onchange = show;
      show();
    });
    next('Revisar datos');
    back(choose);
    if (k === 'attendance') {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'btn ghost';
      el.textContent = 'Mi Excel tiene una columna por fecha';
      el.onclick = attendanceMatrix;
      $('#modalForm .actions').prepend(el);
    }
    if (k === 'grades') {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'btn ghost';
      el.textContent = 'Mi Excel tiene una columna por evaluación';
      el.onclick = matrixMap;
      $('#modalForm .actions').prepend(el);
    }
  }
  modal(
    'Importar · 1 de 4: seleccionar archivo',
    '<p>Elegí un archivo Excel (.xlsx) o CSV. No se modificará ningún dato hasta confirmar el último paso.</p><input id="tableFile" type="file" accept=".xlsx,.csv" required>',
    async () => {
      try {
        const f = $('#tableFile').files[0];
        if (!window.XLSX) throw Error('Biblioteca Excel no disponible');
        const input = await readSpreadsheet(f);
        w = XLSX.read(input, {
          type: typeof input === 'string' ? 'string' : 'array',
          cellDates: false,
          cellNF: true,
          dateNF: 'yyyy-mm-dd',
          raw: true,
          codepage: 65001,
          cellFormula: false,
          sheetRows: 10002,
        });
        sheet = w.SheetNames[0];
        offset = guessHeader(k, read(sheet)) - 1;
        choose();
      } catch (e) {
        toast(e.message);
      }
    },
  );
  next('Leer archivo');
}
function tablePreview(k, sid, rows, update = false) {
  const d = db(),
    snapshot = JSON.stringify(d),
    st = d.students.filter((x) => x.subjectId === sid),
    maxScore = scaleMax(subject()),
    errors = [],
    norm = (v) => String(v).trim().toLocaleLowerCase('es'),
    find = (v) => {
      const m = st.filter(
        (x) =>
          norm(x.name) === norm(v) ||
          (x.legajo && norm(x.legajo) === norm(v)) ||
          (x.dni && norm(x.dni) === norm(v)),
      );
      return m.length === 1 ? m[0].id : null;
    },
    date = (v) => {
      const x = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : dmyToISO(v);
      return validDate(x) ? x : null;
    };
  let added = 0,
    skipped = 0,
    updated = 0;
  const affected = new Set(),
    firstErrors = [];
  rows.forEach((r, i) => {
    const reject = (message, ...fields) => {
      const cells = fields.map((j) => r.sourceCells?.[j]).filter(Boolean);
      const source = cells.length
        ? 'Celda Excel ' + cells.join(', ')
        : r.sourceRow
          ? 'Fila Excel ' + r.sourceRow
          : '';
      throw Object.assign(Error(message), { source });
    };
    try {
      let x = { id: uid(k), subjectId: sid },
        dup = false;
      if (k === 'students') {
        if (!r[0]) reject('Nombre vacío', 0, 2, 3);
        Object.assign(x, {
          name: r[0],
          legajo: r[1],
          apellido: r[2] || '',
          nombre: r[3] || '',
          dni: r[4] || '',
          email: r[5] || '',
          phone: r[6] || '',
          observations: r[7] || '',
        });
        const matches = d.students.filter((y) => y.subjectId === sid && studentDuplicate(x, y));
        dup = !!matches.length;
        if (dup) {
          const y = matches[0];
          if (
            matches.length > 1 ||
            (x.dni && y.dni && x.dni !== y.dni) ||
            (x.legajo && y.legajo && x.legajo !== y.legajo)
          )
            reject('Conflicto entre DNI y legajo', 4, 1);
          if (update && ((x.dni && x.dni === y.dni) || (x.legajo && x.legajo === y.legajo))) {
            if (affected.has(y.id)) reject('Dos filas intentan modificar al mismo alumno', 4, 1);
            affected.add(y.id);
            for (const field of importStudentKeys) if (x[field]) y[field] = x[field];
            updated++;
            return;
          }
        }
      } else if (k === 'grades') {
        const id = find(r[0]),
          v = Number(r[2].replace(',', '.'));
        if (!id) reject('Alumno no encontrado o ambiguo', 0);
        if (!r[1]) reject('Falta la evaluación', 1);
        if (!r[2] || !Number.isFinite(v) || v < 0 || v > maxScore) reject('Nota inválida', 2);
        Object.assign(x, { studentId: id, eval: r[1], value: v });
        const prior = d.grades.find(
          (y) => y.subjectId === sid && y.studentId === id && y.eval === x.eval,
        );
        if (prior && prior.value !== v)
          reject('La nota difiere de la existente. Revisá y corregí en la grilla.', 2);
        dup = !!prior;
        if (!dup) {
          const pupil = st.find((x) => x.id === id);
          if (pupil.marks) pupil.marks = pupil.marks.filter((y) => y.name !== x.eval);
        }
      } else if (k === 'topics') {
        const dt = date(r[0]),
          n = Number(r[1]);
        if (!dt) reject('Fecha inválida', 0);
        if (!Number.isInteger(n) || n < 1) reject('Número de clase inválido', 1);
        if (!r[2]) reject('Falta el contenido', 2);
        const hours = r[5] ? Number(r[5].replace(',', '.')) : null;
        if (hours !== null && (!Number.isFinite(hours) || hours < 0)) reject('Horas inválidas', 5);
        if (
          excludedDates(
            d.subjects.find((s) => s.id === sid),
            d,
          ).includes(dt)
        )
          reject('Clase suspendida', 0);
        Object.assign(x, {
          date: dt,
          number: n,
          content: r[2],
          activities: r[3],
          unitId: d.units.find((u) => u.subjectId === sid && u.title === r[4])?.id || '',
          hours,
          modality: r[6] || '',
          resources: r[7] || '',
        });
        dup = d.topics.some((y) => y.subjectId === sid && (y.date === dt || y.number === n));
      } else {
        const dt = date(r[0]),
          id = find(r[1]),
          v = r[2].toUpperCase();
        if (!dt || dt > today()) reject('Fecha inválida o futura · ' + r[0], 0);
        if (!id) reject('Alumno no encontrado o ambiguo · ' + r[1], 1);
        if (!['P', 'A', 'J', 'T'].includes(v))
          reject('Estado no admitido · ' + v + ' (elegí su equivalencia al volver)', 2);
        if (
          excludedDates(
            d.subjects.find((s) => s.id === sid),
            d,
          ).includes(dt)
        )
          reject('Clase suspendida', 0);
        const old = d.attendance.find((y) => y.subjectId === sid && y.date === dt);
        if (old) {
          if (old.attendance[id] !== undefined && old.attendance[id] !== v)
            reject('El estado difiere del registrado. Revisá la grilla.', 2);
          if (old.attendance[id] !== undefined) skipped++;
          else {
            old.attendance[id] = v;
            added++;
          }
          return;
        }
        Object.assign(x, { date: dt, attendance: { [id]: v } });
      }
      if (dup) skipped++;
      else {
        d[k].push(x);
        added++;
      }
    } catch (e) {
      firstErrors.push(i);
      errors.push(
        'Fila de revisión ' +
          (i + 1) +
          ' · ' +
          (e.source || 'Registro ' + (i + 1)) +
          ': ' +
          e.message +
          (k === 'attendance' ? ' · Fecha ' + r[0] + ' · Alumno ' + r[1] : ''),
      );
    }
  });
  modal(
    'Importar · 4 de 4: revisar y confirmar',
    '<p>' +
      added +
      ' nuevos · ' +
      skipped +
      ' duplicados omitidos · ' +
      errors.length +
      ' errores · ' +
      updated +
      ' actualizados</p><div style="max-height:180px;overflow:auto">' +
      errors.slice(0, 30).map(esc).join('<br>') +
      '</div><div style="overflow:auto"><table>' +
      rows
        .slice(0, 10)
        .map(
          (r) =>
            '<tr>' + r.map((v) => '<td style="padding:5px">' + esc(v) + '</td>').join('') + '</tr>',
        )
        .join('') +
      '</table></div><div id="rowEditor"></div>' +
      (update
        ? '<p>Solo se completan o actualizan campos no vacíos del mismo DNI o legajo. Se preservan notas y asistencias.</p>'
        : '<p>No se reemplazarán registros existentes.</p>') +
      (errors.length
        ? '<p class="notice">Importación bloqueada: ningún registro se guardará hasta corregir todos los errores.</p>'
        : '') +
      '',
    async () => {
      if (ctx.subjectId !== sid) return toast('Cambió la materia');
      if (errors.length)
        return toast(
          'No se guardó ningún registro. Volvé y corregí los ' +
            errors.length +
            ' errores antes de confirmar',
        );
      if (JSON.stringify(db()) !== snapshot)
        return toast('Los datos cambiaron. Volvé a iniciar la importación');
      if (
        updated &&
        !confirm('¿Actualizar ' + updated + ' alumnos identificados sin borrar campos vacíos?')
      )
        return;
      await commit(d, 'Importación de planilla');
      ctx.attendanceDraft = {};
      $('#modalRoot').innerHTML = '';
      subjectView();
      toast(added + ' registros incorporados, ' + updated + ' actualizados');
    },
  );
  reviewEditor(k, sid, rows, update, firstErrors[0] || 0);
}
const importStudentKeys = [
  'name',
  'legajo',
  'apellido',
  'nombre',
  'dni',
  'email',
  'phone',
  'observations',
];
function reviewEditor(k, sid, rows, update, start) {
  const box = $('#rowEditor');
  if (!rows.length) return;
  box.innerHTML =
    '<details><summary>Corregir una fila antes de importar</summary>' +
    inputGroup(
      'reviewIndex',
      'N.º de fila de revisión',
      start + 1,
      'number',
      'min="1" max="' + rows.length + '"',
    ) +
    '<div id="cells"></div><button type="button" class="btn ghost" id="applyRow">Aplicar y volver a validar</button></details>' +
    (k === 'students'
      ? '<button type="button" class="btn ghost" id="useUpdate">' +
        (update ? 'Solo agregar' : 'Actualizar por DNI o legajo') +
        '</button>'
      : '');
  const index = $('[name=reviewIndex]', box);
  const render = () => {
    const row = rows[Number(index.value) - 1];
    $('#cells').innerHTML = row
      ? '<p>' +
        esc(row.sourceCells?.filter(Boolean).join(' · ') || 'Fila pegada') +
        '</p>' +
        importFields(k)
          .map((v, j) =>
            inputGroup(
              'review' + j,
              v + (row.sourceCells?.[j] ? ' · ' + row.sourceCells[j] : ''),
              row[j],
            ),
          )
          .join('') +
        (k === 'students'
          ? '<button class="btn ghost" type="button" id="splitName">Separar por la primera coma</button>'
          : '')
      : '';
    if ($('#splitName'))
      $('#splitName').onclick = () => {
        const name = $('[name=review0]').value,
          i = name.indexOf(',');
        if (i < 1) return toast('Usá el formato Apellidos, Nombres.');
        $('[name=review2]').value = name.slice(0, i).trim();
        $('[name=review3]').value = name.slice(i + 1).trim();
      };
    prepareForms($('#cells'));
  };
  index.onchange = render;
  render();
  $('#applyRow').onclick = () => {
    const row = rows[Number(index.value) - 1];
    if (!row) return;
    importFields(k).forEach((v, i) => (row[i] = $('[name=review' + i + ']').value.trim()));
    tablePreview(k, sid, rows, update);
  };
  if ($('#useUpdate')) $('#useUpdate').onclick = () => tablePreview(k, sid, rows, !update);
  const primary = $('#modalForm .primary');
  primary.textContent = 'Confirmar importación';
  box.oninput = () => (primary.disabled = true);
}
