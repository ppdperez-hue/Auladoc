// Aislada del espacio personal. Se reintenta con el mismo UUID hasta recibir acuse.
export class Outbox {
  #items = new Map();
  #busy = false;
  #conflicts = new Map();
  constructor(items = []) {
    for (const { op, id, base, value, conflict } of items) {
      this.#items.set(id, { op, id, base, value });
      if (conflict) this.#conflicts.set(id, { version: conflict.version, nota: conflict.nota });
    }
  }
  list() {
    return Array.from(this.#items.values(), (x) => ({ ...x, conflict: this.#conflicts.get(x.id) }));
  }
  add(id, base, value) {
    if (this.#items.has(id)) throw Error('Ya hay un cambio pendiente para esta fila.');
    this.#items.set(id, { op: crypto.randomUUID(), id, base, value });
  }
  async flush(send) {
    if (this.#busy) return;
    this.#busy = true;
    try {
      for (const [id, op] of this.#items) {
        if (this.#conflicts.has(id)) continue;
        const result = await send({ ...op });
        if (result.ok) this.#items.delete(id);
        else if (result.conflict) {
          const { version, nota } = result.conflict;
          this.#conflicts.set(id, { version, nota });
        } else throw Error('Sin confirmación');
      }
    } finally {
      this.#busy = false;
    }
  }
  resolve(id, keepMine) {
    const c = this.#conflicts.get(id);
    if (!c || this.#busy) throw Error('Revisá el conflicto al terminar la sincronización');
    const value = this.#items.get(id).value;
    this.#items.delete(id);
    this.#conflicts.delete(id);
    if (keepMine) this.add(id, c.version, value);
  }
}
