import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing';
import * as sdk from 'firebase/firestore';
import { createAdapter } from '../transaction.mjs';
import { deriveKey, seal, open, push, fingerprint } from '../core.mjs';
import { toFirestore } from '../firestore-codec.mjs';
assert.equal(
  process.env.FIRESTORE_EMULATOR_HOST,
  '127.0.0.1:8181',
  'Solo se permite el emulador local.',
);
let env, key;
sdk.setLogLevel('silent');
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-auladoc',
    firestore: {
      host: '127.0.0.1',
      port: 8181,
      rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8'),
    },
  });
  key = await deriveKey('prueba-local-sin-datos', crypto.getRandomValues(new Uint8Array(16)));
});
after(async () => env?.cleanup());
const google = { email_verified: true, firebase: { sign_in_provider: 'google.com' } };
const dbFor = (uid, claims = google) =>
  (uid ? env.authenticatedContext(uid, claims) : env.unauthenticatedContext()).firestore();
const store = (uid) => createAdapter({ db: dbFor(uid), sdk, auth: { currentUser: { uid } } });
async function permit(uid, create = true) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await sdk.setDoc(sdk.doc(ctx.firestore(), 'config', 'owner'), { uid });
  });
  const test = await seal(
    key,
    uid,
    0,
    'confirmation',
    { protocol: 2 },
    { kind: 'profile', recordId: 'verification' },
  );
  const kit = { owner: uid, salt: Array(16).fill(0), test },
    tag = await fingerprint(test);
  if (create) await store(uid).claimProfile(tag, true, kit);
  return { tag, kit };
}
const wrap = (owner, operation, revision = 0, recordId = 'alfa', deleted = false) =>
  seal(key, owner, revision, operation, { value: 0 }, { kind: 'grades', recordId, deleted });
test('SDK, reglas y transacción real de emulador. Recibo histórico y descarga incremental', async () => {
  const owner = 'prueba1',
    a = store(owner),
    b = store(owner);
  await permit(owner);
  const one = await wrap(owner, 'first');
  const r = await push(a, one);
  assert.equal(r.seq, 1);
  const [first] = await b.pull();
  assert.deepEqual(await open(key, owner, first.envelope, one), { value: 0 });
  const next = await wrap(owner, 'second', 1);
  await push(b, next);
  assert.deepEqual(await push(a, one), { ...r, status: 'duplicate' });
  assert.equal((await a.pull(1))[0].envelope.operation, 'second');
  assert.deepEqual(await a.pull(2), []);
  await assert.rejects(push(a, await wrap(owner, 'first', 2)), /reused/);
  const tomb = await wrap(owner, 'erase', 2, 'alfa', true);
  await push(a, tomb);
  assert.equal((await b.get('alfa')).deleted, true);
});
test('dos dispositivos sobre la misma revisión y dos entidades distintas', async () => {
  const uid = 'prueba2',
    a = store(uid),
    b = store(uid);
  await permit(uid);
  const c = await wrap(uid, 'c'),
    d = await wrap(uid, 'd');
  const res = await Promise.all([push(a, c), push(b, d)]);
  assert.deepEqual(res.map((x) => x.status).sort(), ['accepted', 'conflict']);
  const values = await Promise.all([
    push(a, await wrap(uid, 'x', 0, 'x')),
    push(b, await wrap(uid, 'y', 0, 'y')),
  ]);
  assert.deepEqual(values.map((z) => z.seq).sort(), [2, 3]);
  assert.equal((await b.pull(0, 2)).length, 2);
  assert.equal((await b.pull(2, 2)).length, 1);
});
test('política de lectura, propietario, credenciales ausentes, aislamiento y eliminación', async () => {
  const uid = 'prueba3',
    e = await wrap(uid, 'seed');
  await permit(uid);
  await push(store(uid), e);
  for (const account of [null, 'otra', uid]) {
    const db = dbFor(account),
      root = ['personalSync', uid],
      r = sdk.doc(db, ...root, 'records', 'alfa');
    const proof = sdk.doc(db, ...root, 'receipts', 'seed');
    if (account !== uid) {
      await assertFails(sdk.getDocFromServer(r));
      await assertFails(sdk.getDocFromServer(proof));
      await assertFails(
        sdk.getDocsFromServer(sdk.query(sdk.collection(db, ...root, 'records'), sdk.limit(3))),
      );
    } else await assertSucceeds(sdk.getDocFromServer(r));
    await assertFails(sdk.getDocsFromServer(sdk.collection(db, ...root, 'records')));
    await assertFails(sdk.setDoc(r, { ...toFirestore(e, sdk.Bytes), seq: 1 }));
    await assertFails(sdk.deleteDoc(r));
    await assertFails(sdk.deleteDoc(proof));
    await assertFails(sdk.updateDoc(proof, { seq: 2 }));
  }
});
test('control atómico de estructura, propietario, revisión y tamaño con lotes sintéticos', async () => {
  const uid = 'prueba4',
    db = dbFor(uid),
    op = 'primera',
    rid = 'ejemplo';
  await permit(uid);
  const input = await wrap(uid, op, 0, rid);
  const wire = { ...toFirestore(input, sdk.Bytes), seq: 1 };
  const ref = (k, id) => sdk.doc(db, 'personalSync', uid, k, id);
  const ack = {
    owner: uid,
    operation: op,
    revision: 0,
    recordId: rid,
    kind: 'grades',
    seq: 1,
    digest: await fingerprint(input),
  };
  function batch(changes, proof = {}, clock = {}) {
    const b = sdk.writeBatch(db);
    b.set(ref('records', rid), { ...wire, ...changes });
    b.set(ref('receipts', op), { ...ack, ...proof });
    b.set(ref('control', 'head'), { seq: 1, recordId: rid, operation: op, ...clock });
    return b.commit();
  }
  for (const bad of [
    { owner: 'otra' },
    { revision: 1 },
    { extra: true },
    { version: 1 },
    { seq: 2 },
    { recordId: 'otro' },
    { deleted: 'sí' },
    { iv: sdk.Bytes.fromUint8Array(new Uint8Array(11)) },
    { ciphertext: sdk.Bytes.fromUint8Array(new Uint8Array(700001)) },
  ]) {
    await assertFails(batch(bad));
  }
  await assertFails(batch({}, { revision: 17 }));
  await assertFails(batch({}, {}, { seq: 7 }));
  await assertSucceeds(batch({}));
  await assertFails(batch({ revision: 1, seq: 2 }, { revision: 1, seq: 2 }, { seq: 2 }));
  const got = await sdk.getDocFromServer(ref('records', rid));
  assert.equal(got.data().revision, 0);
});
test('el perfil queda asociado a un único código de vinculación e identidad', async () => {
  const uid = 'perfil',
    { tag, kit } = await permit(uid, false),
    a = store(uid);
  await assert.rejects(a.claimProfile(tag));
  assert.equal(await a.claimProfile(tag, true, kit), tag);
  assert.equal(await store(uid).claimProfile(tag), tag);
  await assert.rejects(a.claimProfile('a'.repeat(64), true));
  assert.deepEqual(await a.pairing(), kit);
  const ref = (user) => sdk.doc(dbFor(user), 'personalSync', uid, 'control', 'profile');
  await assertFails(sdk.getDocFromServer(ref('otro')));
  await assertFails(sdk.setDoc(ref(uid), { tag: 'a'.repeat(64), owner: uid }));
  await assertFails(sdk.deleteDoc(ref(uid)));
});

test('solo el UID definido en la consola y Google verificado. El cliente no puede cambiar la autorización', async () => {
  const uid = 'perfil';
  for (const [id, claims] of [
    [uid, { ...google, email_verified: false }],
    [uid, { email_verified: true, firebase: { sign_in_provider: 'password' } }],
    ['otro', google],
  ]) {
    const db = dbFor(id, claims);
    for (const u of new Set([uid, id])) {
      await assertFails(sdk.getDocFromServer(sdk.doc(db, 'personalSync', u, 'control', 'profile')));
      await assertFails(sdk.setDoc(sdk.doc(db, 'personalSync', u, 'control', 'head'), { seq: 1 }));
    }
  }
  for (const id of [uid, 'otro', null]) {
    const ref = sdk.doc(dbFor(id), 'config', 'owner');
    await assertFails(sdk.getDocFromServer(ref));
    await assertFails(sdk.setDoc(ref, { uid: 'otro' }));
  }
});
