// Transporte determinista para ensayar confirmaciones perdidas sin servicio externo.
export function memory() {
  const store = new Map();
  let tail = Promise.resolve();
  const sdk = {
    Bytes: { fromUint8Array: (v) => ({ toUint8Array: () => v.slice() }) },
    doc: (_, ...path) => path.join('/'),
    runTransaction: (_, fn) => {
      const p = tail.then(async () => {
        if (lab.offline) throw Error('offline');
        const next = new Map();
        const r = await fn({
          get: async (ref) => snapshot(ref),
          set: (ref, v) => {
            next.set(ref, v);
          },
        });
        for (const [ref, v] of next) store.set(ref, v);
        if (lab.drop) {
          lab.drop = false;
          throw Error('lost acknowledgement');
        }
        return r;
      });
      tail = p.catch(() => {});
      return p;
    },
    getDocFromServer: async (ref) => snapshot(ref),
    collection: (_, ...path) => path.join('/'),
    where: (_, op, n) => n,
    orderBy: (k) => k,
    limit: (n) => n,
    query: (prefix, seq, order, size) => ({ prefix, seq, order, size }),
    getDocsFromServer: async (query) => ({
      docs: Array.from(store.entries())
        .filter(([ref, v]) => ref.startsWith(query.prefix + '/') && v.seq > query.seq)
        .sort((a, b) => a[1].seq - b[1].seq)
        .slice(0, query.size)
        .map(([ref]) => snapshot(ref)),
    }),
  };
  function snapshot(ref) {
    return { exists: () => store.has(ref), data: () => store.get(ref), id: ref.split('/').pop() };
  }
  const lab = { sdk, db: {}, store, offline: false, drop: false };
  return lab;
}
