import test from 'node:test';
import assert from 'node:assert/strict';
import { deriveKey, seal, open, push } from './core.mjs';
test('encrypted roundtrip and authenticated metadata', async () => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey('synthetic test passphrase', salt);
  const wrong = await deriveKey('different test passphrase', salt);
  const data = { attendance: 'P', grade: 0 },
    ref = { kind: 'students', recordId: 'r1' };
  const e = await seal(key, 'synthetic-owner', 0, 'operation-1', data, ref);
  assert.deepEqual(await open(key, 'synthetic-owner', e, ref), data);
  await assert.rejects(open(wrong, 'synthetic-owner', e, ref));
  await assert.rejects(open(key, 'other-owner', e, ref));
  await assert.rejects(open(key, 'synthetic-owner', { ...e, revision: 1 }, ref));
  await assert.rejects(open(key, 'synthetic-owner', { ...e, operation: 'other' }, ref));
  const bad = structuredClone(e);
  bad.ciphertext[0] ^= 1;
  await assert.rejects(open(key, 'synthetic-owner', bad, ref));
  const second = await seal(key, 'synthetic-owner', 0, 'operation-1', data, ref);
  assert.notDeepEqual(second.iv, e.iv);
});
test('reject invalid key parameters', async () => {
  await assert.rejects(deriveKey('short', new Uint8Array(16)));
  await assert.rejects(deriveKey('synthetic passphrase', new Uint8Array(8)));
});
test('only recognized adapter outcomes are returned', async () => {
  const key = await deriveKey('synthetic passphrase', new Uint8Array(16));
  const ref = { recordId: 'class1', kind: 'attendance' };
  const e = await seal(key, 'owner', 0, 'op', { grade: 0 }, ref);
  assert.equal(
    (await push({ compareAndSet: async () => ({ status: 'conflict' }) }, e)).status,
    'conflict',
  );
  for (const status of ['unknown', 'accepted', 'duplicate'])
    await assert.rejects(push({ compareAndSet: async () => ({ status }) }, e));
  await assert.rejects(open(key, 'owner', e, { ...ref, recordId: 'class2' }));
  await assert.rejects(open(key, 'owner', { ...e, kind: 'grades' }, { ...ref, kind: 'grades' }));
  await assert.rejects(open(key, 'owner', { ...e, deleted: true }, ref));
  await assert.rejects(seal(key, 'owner', 0, 'op', 'á'.repeat(350000), ref));
  await assert.rejects(seal(key, 'owner', 0, 'op', null));
  await assert.rejects(open(key, 'owner', { ...e, iv: Array(12) }, ref));
  await assert.rejects(open(key, 'owner', { ...e, ciphertext: Array(700001) }, ref));
});
test('un respaldo experimental de protocolo 1 sigue legible pero no se encola como v2', async () => {
  const key = await deriveKey('clave ficticia para el prototipo', new Uint8Array(16));
  const enc = new TextEncoder(),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const additionalData = enc.encode(JSON.stringify([1, 'docente', 0, 'original']));
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData },
    key,
    enc.encode('{"value":0}'),
  );
  const old = {
    owner: 'docente',
    version: 1,
    revision: 0,
    operation: 'original',
    iv: [...iv],
    ciphertext: [...new Uint8Array(data)],
  };
  assert.deepEqual(await open(key, 'docente', old), { value: 0 });
  await assert.rejects(open(key, 'docente', old, { kind: 'grades', recordId: 'x' }));
  await assert.rejects(push({}, old), /legacy/);
});
