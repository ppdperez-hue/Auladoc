// Experimental personal sync protocol. No network or production integration.
const enc = new TextEncoder();
const dec = new TextDecoder();
export async function deriveKey(passphrase, salt) {
  if (typeof passphrase !== 'string' || passphrase.length < 12 || !(salt instanceof Uint8Array) || salt.length !== 16) throw new Error('Invalid key parameters');
  const material = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
function metadata(owner, revision, operation) {
  if (typeof owner !== 'string' || !owner || !Number.isSafeInteger(revision) || revision < 0 || typeof operation !== 'string' || !operation) throw new Error('Invalid metadata');
  return enc.encode(JSON.stringify([1,owner,revision,operation]));
}
export async function seal(key, owner, revision, operation, data) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:metadata(owner,revision,operation)},key,enc.encode(JSON.stringify(data)));
  return {version:1,owner,revision,operation,iv:Array.from(iv),ciphertext:Array.from(new Uint8Array(ciphertext))};
}
export async function open(key, owner, envelope) {
  if (envelope.version !== 1 || envelope.owner !== owner || !Array.isArray(envelope.iv) || envelope.iv.length !== 12 || !Array.isArray(envelope.ciphertext) || envelope.ciphertext.length > 1000000 || ![...envelope.iv,...envelope.ciphertext].every(x=>Number.isInteger(x)&&x>=0&&x<=255)) throw new Error('Invalid envelope');
  const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv:Uint8Array.from(envelope.iv),additionalData:metadata(owner,envelope.revision,envelope.operation)},key,Uint8Array.from(envelope.ciphertext));
  return JSON.parse(dec.decode(plain));
}
// Adapter must implement atomic compare-and-set and authenticate owner server-side.
export async function push(adapter, envelope) {
  const result = await adapter.compareAndSet(envelope);
  if (!['accepted','duplicate','conflict'].includes(result?.status)) throw new Error('Unconfirmed operation');
  return result;
}
