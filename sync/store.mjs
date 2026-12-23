// Puente hacia el único almacén privado de AulaDoc. La cola existe incluso sin sesión de red.
const settings = ['preferences', 'alertReviews'];
function pack(data) {
  const academic = { ...data };
  for (const k of settings) delete academic[k];
  return {
    ...academic,
    settings: settings
      .filter((id) => data[id] !== undefined)
      .map((id) => ({ id, value: data[id] })),
  };
}
function unpack(d) {
  const { settings: rows, ...data } = d;
  for (const name of settings) delete data[name];
  const used = new Set();
  for (const row of rows) {
    if (!settings.includes(row.id) || used.has(row.id)) throw Error('Configuración no compatible.');
    used.add(row.id);
    data[row.id] = row.value;
  }
  return data;
}
function delta(before, after, changes) {
  const edits = [...changes];
  for (const id of settings) {
    if (JSON.stringify(before[id]) === JSON.stringify(after[id])) continue;
    const item = (d) => (d[id] === undefined ? undefined : { id, value: d[id] });
    edits.push({ k: 'settings', id, old: item(before), next: item(after) });
  }
  return edits;
}
function execute(previous, plan) {
  const rows = new Map((previous?.rows || []).map((r) => [r.id, r]));
  plan(
    {
      put: (r) => rows.set(r.id, r),
      add: (r) => {
        if (rows.has(r.id)) throw Error('Operación repetida.');
        rows.set(r.id, r);
      },
      delete: (id) => rows.delete(id),
    },
    rows.get('sync:meta'),
  );
  return { ...previous, rows: [...rows.values()] };
}
export function secureStore(access, descriptor) {
  let current = null;
  const rows = () => access.read()?.rows || [];
  const copy = () => pack(access.copy());
  const commit = (plan, revision, data) =>
    access.commit(
      (link) => execute(link || descriptor, plan),
      revision,
      data ? access.validate(unpack(data)) : undefined,
    );
  return {
    copy,
    info: () => ({ revision: access.revision() }),
    validate: (data) => access.validate(unpack(data)),
    bindSync(hooks) {
      current = hooks;
      return {
        detach() {
          if (current === hooks) current = null;
        },
        getMeta: async () => structuredClone(rows().find((x) => x.id === 'sync:meta')),
        rows: async () => rows().map((r) => (r.id === 'sync:meta' ? structuredClone(r) : r)),
        initial() {
          const before = access.startData(),
            after = access.copy();
          return delta(before, after, access.diff(before, after));
        },
        setKey(raw) {
          descriptor.material = raw.slice();
        },
        change: (plan, revision) => commit(plan, revision),
        receive: (data, plan, revision) => commit(plan, revision, data),
      };
    },
    async local(before, after, edits) {
      if (!current) throw Error('Cola no disponible.');
      const plan = await current.prepare(delta(before, after, edits));
      return execute(access.read(), plan);
    },
  };
}
