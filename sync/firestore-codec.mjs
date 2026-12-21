import { validate, maxCipher } from './core.mjs';
export function toFirestore(envelope, Bytes) {
  const e = validate(envelope);
  if (e.version !== 2) throw Error('Re-encrypt legacy data first');
  return {
    ...e,
    iv: Bytes.fromUint8Array(Uint8Array.from(e.iv)),
    ciphertext: Bytes.fromUint8Array(Uint8Array.from(e.ciphertext)),
  };
}
export function fromFirestore(document) {
  if (
    !document ||
    typeof document.iv?.toUint8Array !== 'function' ||
    typeof document.ciphertext?.toUint8Array !== 'function'
  )
    throw Error('Expected Firestore Bytes');
  const iv = document.iv.toUint8Array(),
    data = document.ciphertext.toUint8Array();
  if (iv.length !== 12 || data.length > maxCipher || data.length < 16) throw Error('Invalid size');
  return validate({ ...document, iv: Array.from(iv), ciphertext: Array.from(data) });
}
