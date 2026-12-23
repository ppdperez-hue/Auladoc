import { toFirestore, fromFirestore } from './firestore-codec.mjs';
import { identifier, validate, fingerprint } from './core.mjs';

// Las confirmaciones sobreviven a cambios posteriores. Una revisión de entidad no es un cursor.
export function createAdapter({ db, auth, sdk }) {
  const uid = auth.currentUser?.uid;
  if (!identifier(uid)) throw Error('No active account');
  const { doc, runTransaction, Bytes } = sdk;
  const check = () => {
    if (auth.currentUser?.uid !== uid) throw Error('Account changed');
  };
  const ref = (kind, id) => doc(db, 'personalSync', uid, kind, id);
  function decode(data, id) {
    const { seq, ...wire } = data;
    const envelope = fromFirestore(wire);
    if (
      envelope.version !== 2 ||
      envelope.owner !== uid ||
      envelope.recordId !== id ||
      !Number.isSafeInteger(seq) ||
      seq < 1
    )
      throw Error('Invalid remote record');
    return { envelope, seq };
  }
  return {
    owner: uid,
    // Perfil inmutable. Un dispositivo con otra clave no puede iniciar otra serie en la misma cuenta.
    async pairing() {
      check();
      const snap = await sdk.getDocFromServer(ref('control', 'profile'));
      check();
      if (!snap.exists()) return null;
      const v = snap.data();
      const test = fromFirestore({
        owner: uid,
        kind: 'profile',
        recordId: 'verification',
        version: 2,
        revision: 0,
        operation: v.operation,
        deleted: false,
        iv: v.iv,
        ciphertext: v.ciphertext,
      });
      if (v.owner !== uid || v.tag !== (await fingerprint(test)))
        throw Error('Perfil remoto inválido');
      return { owner: uid, salt: Array.from(v.salt.toUint8Array()), test };
    },
    async tip() {
      check();
      const snap = await sdk.getDocFromServer(ref('control', 'head'));
      check();
      const n = snap.exists() ? snap.data().seq : 0;
      if (!Number.isSafeInteger(n) || n < 0) throw Error('Reloj remoto inválido');
      return n;
    },
    async claimProfile(tag, create = false, kit) {
      check();
      if (typeof tag !== 'string' || !/^[a-f0-9]{64}$/.test(tag)) throw Error('Invalid profile');
      const profile = ref('control', 'profile');
      await runTransaction(
        db,
        async (tx) => {
          check();
          const existing = await tx.get(profile);
          if (existing.exists()) {
            if (existing.data().tag !== tag || existing.data().owner !== uid)
              throw Error('El código de vinculación es diferente');
            return;
          }
          if (create !== true || (await tx.get(ref('control', 'head'))).exists())
            throw Error('Falta el perfil remoto. Conservá tu copia.');
          check();
          if (!kit || kit.owner !== uid || (await fingerprint(kit.test)) !== tag)
            throw Error('Código de vinculación inválido');
          const { operation, iv, ciphertext } = toFirestore(kit.test, Bytes);
          tx.set(profile, {
            tag,
            owner: uid,
            salt: Bytes.fromUint8Array(Uint8Array.from(kit.salt)),
            operation,
            iv,
            ciphertext,
          });
        },
        { maxAttempts: 2 },
      );
      check();
      return tag;
    },
    async compareAndSet(input, recordId, expectedTip) {
      check();
      const e = validate(structuredClone(input));
      if (e.owner !== uid || e.recordId !== recordId || !identifier(recordId) || e.version !== 2)
        throw Error('Wrong record');
      const wire = toFirestore(e, Bytes);
      const record = ref('records', recordId),
        receipt = ref('receipts', e.operation),
        clock = ref('control', 'head');
      const proof = {
        owner: uid,
        kind: e.kind,
        recordId,
        revision: e.revision,
        operation: e.operation,
        digest: await fingerprint(e),
      };
      check();
      let observed;
      const submit = () =>
        runTransaction(
          db,
          async (tx) => {
            observed = undefined;
            check();
            const ack = await tx.get(receipt);
            if (ack.exists()) {
              const v = ack.data();
              if (
                Object.keys(proof).some((k) => v[k] !== proof[k]) ||
                !Number.isSafeInteger(v.seq) ||
                v.seq < 1
              )
                throw Error('Operation identifier reused');
              return { ...proof, status: 'duplicate', seq: v.seq };
            }
            const snap = await tx.get(record);
            const current = snap.exists() ? decode(snap.data(), recordId).envelope : null;
            if (current && current.kind !== e.kind) throw Error('Wrong entity type');
            if (e.revision !== (current ? current.revision + 1 : 0))
              return { status: 'conflict', current };
            const head = await tx.get(clock);
            observed = head.exists() ? head.data().seq : 0;
            if (expectedTip !== undefined && observed !== expectedTip)
              throw Object.assign(Error('El servidor avanzó. Volvé a conciliar.'), {
                code: 'aborted',
              });
            const seq = observed + 1;
            if (!Number.isSafeInteger(seq) || seq < 1) throw Error('Invalid sequence');
            check();
            tx.set(record, { ...wire, seq });
            tx.set(receipt, { ...proof, seq });
            tx.set(clock, { seq, recordId, operation: e.operation });
            return { ...proof, status: 'accepted', seq };
          },
          { maxAttempts: 3 },
        );
      let result;
      try {
        result = await submit();
      } catch (err) {
        // El emulador puede evaluar getAfter antes de devolver ABORTED por contención.
        // Releer una vez solo si avanzó el reloj de la misma cuenta. Nunca relajar reglas.
        check();
        if (err.code !== 'permission-denied' || observed === undefined) throw err;
        const newer = await sdk.getDocFromServer(clock);
        check();
        if (!newer.exists() || !(newer.data().seq > observed)) throw err;
        result = await submit();
      }
      check();
      return result;
    },
    async get(recordId) {
      check();
      if (!identifier(recordId)) throw Error('Invalid record');
      const snapshot = await sdk.getDocFromServer(ref('records', recordId));
      check();
      return snapshot.exists() ? decode(snapshot.data(), recordId).envelope : null;
    },
    async pull(cursor = 0, size = 20) {
      check();
      if (
        !Number.isSafeInteger(cursor) ||
        cursor < 0 ||
        !Number.isInteger(size) ||
        size < 1 ||
        size > 25
      )
        throw Error('Invalid page');
      const snap = await sdk.getDocsFromServer(
        sdk.query(
          sdk.collection(db, 'personalSync', uid, 'records'),
          sdk.where('seq', '>', cursor),
          sdk.orderBy('seq'),
          sdk.limit(size),
        ),
      );
      check();
      return snap.docs.map((item) => decode(item.data(), item.id));
    },
  };
}
