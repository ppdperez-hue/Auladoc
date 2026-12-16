'use strict';
// Los nombres libres de versiones anteriores se conservan hasta que el docente vincule la materia.
const campusKinds = ['Sede', 'Aula satélite'];
function validateCampuses(i) {
  if (i.campuses == null) return;
  const ids = new Set(),
    names = new Set();
  required(Array.isArray(i.campuses), 'Padrón de sedes inválido.');
  for (const c of i.campuses) {
    required(
      c &&
        validId(c.id) &&
        !ids.has(c.id) &&
        textValue(c.name) &&
        campusKinds.includes(c.kind) &&
        typeof c.inactive === 'boolean' &&
        typeof c.address === 'string',
      'Revisá los datos de las sedes y aulas.',
    );
    const name = studentNorm(c.name);
    required(
      !names.has(name),
      'Ese nombre ya existe en la institución. Indicá otro nombre para distinguir las sedes.',
    );
    ids.add(c.id);
    names.add(name);
  }
}
function campusesView() {
  const i = institution(),
    d = db(),
    rows = i.campuses || [];
  const body = [...rows]
    .sort((a, b) => Number(a.inactive) - Number(b.inactive) || a.name.localeCompare(b.name, 'es'))
    .map((c) => {
      const courses = d.subjects.filter((s) => s.institutionId === i.id && s.campusId === c.id);
      return (
        '<section class="card"><div class="item"><div class="grow"><h3>' +
        esc(c.name) +
        '</h3><p>' +
        esc(c.kind) +
        ' · ' +
        (c.inactive ? 'Inactiva' : 'Activa') +
        '</p>' +
        (c.address ? '<p class="meta">' + esc(c.address) + '</p>' : '') +
        '</div><div class="actions">' +
        btn('Editar', 'campusEdit:' + c.id) +
        btn(c.inactive ? 'Reactivar' : 'Desactivar', 'campusToggle:' + c.id) +
        '</div></div>' +
        (courses.length
          ? '<details><summary>Materias vinculadas · ' +
            courses.length +
            '</summary><ul>' +
            courses.map((s) => '<li>' + esc(courseLabel(s)) + '</li>').join('') +
            '</ul></details>'
          : '<p class="meta">Todavía sin materias vinculadas.</p>') +
        '</section>'
      );
    })
    .join('');
  const legacy = [
    i.place,
    ...String(i.sites || '').split(','),
    ...d.subjects.filter((s) => s.institutionId === i.id && !s.campusId).map((s) => s.site),
  ];
  const free = [...new Set(legacy.filter(textValue).map((s) => s.trim()))].filter(
    (name) => !rows.some((c) => studentNorm(c.name) === studentNorm(name)),
  );
  setView(
    btn('← Institución', 'backInstitution') +
      '<h2>Sedes y aulas satélites</h2><p>' +
      esc(i.name) +
      '</p>' +
      btn('Agregar sede o aula', 'campusNew', 'primary') +
      '<p class="notice">Para vincular una materia, abrí su edición y elegí la sede en Organización y horario habitual. Al desactivar una sede se conservan las cursadas existentes.</p>' +
      (body || '<p>Agregá la primera sede para poder elegirla desde una materia.</p>') +
      (free.length
        ? '<details class="card"><summary>Referencias anteriores sin registrar</summary><ul>' +
          free.map((name) => '<li>' + esc(name) + '</li>').join('') +
          '</ul><p>Estos nombres siguen disponibles como texto libre.</p></details>'
        : ''),
  );
}
function campusForm(id) {
  const i = institution(),
    old = i.campuses?.find((c) => c.id === id);
  required(!id || old, 'Sede inexistente.');
  modal(
    old ? 'Editar sede o aula' : 'Agregar sede o aula',
    selectGroup('campusKind', 'Tipo', campusKinds, old?.kind) +
      inputGroup('campusName', 'Nombre distintivo', old?.name, 'text', 'required maxlength="120"') +
      inputGroup(
        'address',
        'Dirección o referencia interna',
        old?.address,
        'text',
        'maxlength="200"',
      ) +
      (old
        ? '<p>El nombre se actualiza en materias abiertas vinculadas. Las archivadas conservan el nombre del cierre.</p>'
        : ''),
    async (f) => {
      const name = f.get('campusName').trim();
      required(name, 'Escribí el nombre de la sede.');
      await mutate(
        (d) => {
          const org = d.institutions.find((a) => a.id === i.id);
          const list = (org.campuses ??= []);
          const fields = { kind: f.get('campusKind'), name, address: f.get('address').trim() };
          if (old) {
            const current = list.find((c) => c.id === id);
            required(
              current && JSON.stringify(current) === JSON.stringify(old),
              'La sede cambió. Abrí de nuevo el padrón.',
            );
            Object.assign(current, fields);
            for (const s of d.subjects)
              if (s.institutionId === org.id && s.campusId === id && !s.archived) s.site = name;
          } else list.push({ id: uid('campus'), inactive: false, ...fields });
        },
        old ? 'Editar sede o aula' : 'Alta de sede o aula',
      );
      closeDialog();
      campusesView();
    },
  );
}
async function toggleCampus(id) {
  const org = institution(),
    c = org.campuses.find((v) => v.id === id);
  if (
    !c ||
    !confirm(
      '¿' +
        (c.inactive ? 'Reactivar' : 'Desactivar') +
        ' ' +
        c.name +
        '? Se conservarán las materias ya vinculadas.',
    )
  )
    return;
  await mutate(
    (d) => {
      d.institutions.find((a) => a.id === org.id).campuses.find((v) => v.id === id).inactive =
        !c.inactive;
    },
    c.inactive ? 'Reactivar sede o aula' : 'Desactivar sede o aula',
  );
  campusesView();
}
function campusChoice(i, s) {
  const list = (i.campuses || []).filter((c) => !c.inactive || c.id === s?.campusId);
  return list.length
    ? selectGroup(
        'campusId',
        'Sede registrada',
        [
          ['', 'Usar texto libre'],
          ...list.map((c) => [c.id, c.kind + ' · ' + c.name + (c.inactive ? ' (inactiva)' : '')]),
        ],
        s?.campusId,
      )
    : '';
}
function wireCampus(form) {
  const choice = form.elements.campusId,
    label = form.elements.site;
  if (!choice) return;
  const list = institution().campuses;
  let free = label.value;
  label.addEventListener('input', () => {
    if (!choice.value) free = label.value;
  });
  function update() {
    const linked = list.find((c) => c.id === choice.value);
    label.closest('.field').hidden = !!linked;
    label.value = linked ? linked.name : free;
  }
  choice.addEventListener('change', update);
  update();
}
function linkCampus(org, form, payload, existing) {
  const id = form.get('campusId');
  if (!id) {
    if (existing?.campusId) payload.campusId = '';
    return;
  }
  const item = org.campuses?.find((c) => c.id === id);
  required(
    item && (!item.inactive || existing?.campusId === id),
    'Elegí una sede activa de esta institución.',
  );
  payload.campusId = id;
  payload.site = item.name;
}
function copyCampus(d, source, target) {
  if (!source.campusId) return;
  const item = d.institutions
    .find((i) => i.id === source.institutionId)
    .campuses?.find((c) => c.id === source.campusId);
  target.site = item?.inactive ? '' : item?.name || '';
  if (item && !item.inactive) target.campusId = item.id;
}
