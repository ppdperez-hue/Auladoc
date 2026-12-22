'use strict';
function sliceSchool(d, kind, id) {
  required(
    ['institutions', 'subjects'].includes(kind) && validId(id) && d[kind].some((x) => x.id === id),
    'Selección incorrecta',
  );
  const out = emptyDB(),
    institution = kind === 'institutions' ? id : d.subjects.find((x) => x.id === id).institutionId;
  out.institutions = d.institutions.filter((x) => x.id === institution);
  out.subjects = d.subjects.filter((x) =>
    kind === 'subjects' ? x.id === id : x.institutionId === id,
  );
  if (kind === 'subjects' && out.institutions[0]?.campuses) {
    const org = out.institutions[0];
    out.institutions = [
      { ...org, campuses: org.campuses.filter((c) => c.id === out.subjects[0].campusId) },
    ];
  }
  const selected = new Set(out.subjects.map((x) => x.id));
  for (const k of Object.keys(COLLECTIONS)) {
    if (['institutions', 'subjects', 'events'].includes(k)) continue;
    out[k] = d[k].filter(
      (x) =>
        selected.has(x.subjectId) ||
        (kind === 'institutions' && !x.subjectId && x.institutionId === id),
    );
  }
  for (const e of d.events) {
    if (e.scope === 'all' || (e.scope === 'institutions' && e.targets.includes(institution)))
      out.events.push({ ...e, scope: kind, targets: [id] });
    else if (e.scope === 'subjects' && e.targets.some((x) => selected.has(x)))
      out.events.push({ ...e, targets: e.targets.filter((x) => selected.has(x)) });
  }
  return validateData(out);
}
function saveScope(kind, id, protectedFile=false) {
  const doc = {
    app: 'AulaDoc-scope',
    version: 1,
    kind,
    id,
    at: new Date().toISOString(),
    data: sliceSchool(db(), kind, id),
  };
  if(protectedFile)return passwordDialog(null, doc);
  download(
    'AulaDoc-' + (kind === 'subjects' ? 'materia' : 'institucion') + '-' + today() + '.json',
    JSON.stringify(doc, null, 2),
  );
}
function combineScope(base, p) {
  const incoming = sliceSchool(parseDB(JSON.stringify(p.data)), p.kind, p.id);
  const draft = cloneData(base),
    additions = [];
  let added = 0,
    same = 0,
    conflict = 0;
  for (const k of Object.keys(COLLECTIONS)) {
    const existing = new Map(draft[k].map((x) => [x.id, x]));
    for (const x of incoming[k]) {
      const here = existing.get(x.id);
      if (here) {
        required(
          (x.institutionId || '') === (here.institutionId || '') &&
            (x.subjectId || '') === (here.subjectId || ''),
          'El registro cambió de institución o materia.',
        );
        if (k === 'institutions' && x.campuses?.length) {
          for (const campus of x.campuses) {
            const known = here.campuses?.find((c) => c.id === campus.id);
            if (known) continue;
            (here.campuses ??= []).push(campus);
            added++;
          }
        }
        if (k === 'students')
          required(
            !(x.dni && here.dni && x.dni !== here.dni),
            'Un identificador corresponde a otro DNI.',
          );
        if (JSON.stringify(here) === JSON.stringify(x)) same++;
        else conflict++;
        continue;
      }
      if (k === 'students')
        required(
          !draft.students.some((y) => y.subjectId === x.subjectId && studentDuplicate(x, y)),
          'Alumno coincidente con otro identificador. Revisá el padrón antes de recuperar.',
        );
      draft[k].push(x);
      additions.push({ k, id: x.id, next: x });
      added++;
    }
  }
  validateData(draft);
  protectArchives(base, additions);
  return { data: draft, added, same, conflict };
}
function restoreScope(p) {
  required(
    p.version === 1 && localStore.info().ready && !$('#bootFailure'),
    'Necesitás una base operativa para agregar una copia parcial.',
  );
  const rev = localStore.info().revision,
    preview = combineScope(db(), p);
  const name = preview.data[p.kind].find((x) => x.id === p.id).name;
  modal(
    'Recuperación selectiva',
    `<h3>${esc(name)}</h3>${quality.preview(preview.data)}<p>Se agregarán ${preview.added} registros. Ya existen ${preview.same} idénticos y ${preview.conflict} con diferencias.</p><p class="notice">Se conservan las versiones locales de los registros existentes. Las filas nuevas se agregan juntas. Para reemplazar todos los módulos, elegí una copia completa.</p><label class="check"><input type="checkbox" required name="add"> Confirmo la incorporación de los registros nuevos</label>`,
    async (f) => {
      required(
        f.has('add') && rev === localStore.info().revision,
        'Revisá los cambios antes de agregar.',
      );
      await commit(preview.data, 'Recuperación selectiva', { snapshot: true });
      closeDialog();
      resetContext();
      home();
      toast('Se incorporaron ' + preview.added + ' registros.');
    },
  );
  $('#modalForm .primary').textContent = 'Agregar registros';
}
function retentionDialog() {
  modal(
    'Copias diarias',
    `<p>Se actualiza una copia por día de actividad. La revisión anterior y la inicial se guardan por separado. Al reducir el límite se descartan los días más antiguos.</p><div class="field"><label>Días de actividad a conservar (1 a 90)</label><input name="days" type="number" required min="1" max="90" value="${retention(db())}"></div>`,
    async (f) => {
      const days = Number(f.get('days'));
      if (days < retention(db()) && !confirm('¿Aplicar el límite menor a las copias diarias?'))
        return;
      await mutate((d) => (d.preferences = { ...d.preferences, days }), 'Política de copias');
      closeDialog();
      await archiveView();
    },
  );
}
