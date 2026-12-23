import test from 'node:test';
import assert from 'node:assert/strict';
import { toFirestore, fromFirestore } from './firestore-codec.mjs';
import { deriveKey, seal, open } from './core.mjs';
const Bytes = { fromUint8Array: (v) => ({ toUint8Array: () => v.slice() }) };
test('binary bridge preserves authenticated ciphertext', async () => {
  const key = await deriveKey('synthetic test passphrase', new Uint8Array(16));
  const ref = { kind: 'grades', recordId: 'grade1' };
  const e = await seal(key, 'test', 0, 'op', { grade: 0 }, ref);
  const doc = toFirestore(e, Bytes);
  assert.deepEqual(fromFirestore(doc), e);
  assert.deepEqual(await open(key, 'test', fromFirestore(doc), ref), { grade: 0 });
  assert.throws(() => fromFirestore(e));
  for (const bad of [
    { iv: [1] },
    { ciphertext: [256] },
    { ciphertext: Array(700001).fill(0) },
    { revision: -1 },
    { operation: 'x'.repeat(129) },
  ])
    assert.throws(() => toFirestore({ ...e, ...bad }, Bytes));
});
