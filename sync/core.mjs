// Protocolo 2. Una clave no exportable por perfil. No se persiste la contraseña.
const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: true });
export const maxCipher = 700000;
export const identifier = (s) =>
  typeof s === 'string' && /^(?!__.*__$)[a-zA-Z0-9_-]{1,128}$/.test(s);
const kindOk = (k) => typeof k === 'string' && /^[a-zA-Z][a-zA-Z0-9]{0,31}$/.test(k);
export async function deriveMaterial(passphrase, salt) {
  if (
    typeof passphrase !== 'string' ||
    passphrase.length < 12 ||
    passphrase.length > 1024 ||
    !(salt instanceof Uint8Array) ||
    salt.length !== 16
  )
    throw Error('Invalid key parameters');
  const material = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, [
    'deriveBits',
  ]);
  return Array.from(
    new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
        material,
        256,
      ),
    ),
  );
}
export function sessionKey(material) {
  return crypto.subtle.importKey('raw', bytes(material, 32, 32), 'AES-GCM', false, [
    'encrypt',
    'decrypt',
  ]);
}
export async function deriveKey(phrase, salt) {
  const material = await deriveMaterial(phrase, salt);
  try {
    return await sessionKey(material);
  } finally {
    material.fill(0);
  }
}
export function bytes(a, min, max) {
  if (!Array.isArray(a) || a.length < min || a.length > max) throw Error('Invalid bytes');
  for (let i = 0; i < a.length; i++)
    if (!Number.isInteger(a[i]) || a[i] < 0 || a[i] > 255) throw Error('Invalid bytes');
  return Uint8Array.from(a);
}
export function header(e) {
  if (
    !e ||
    ![1, 2].includes(e.version) ||
    !identifier(e.owner) ||
    !identifier(e.operation) ||
    !Number.isSafeInteger(e.revision) ||
    e.revision < 0
  )
    throw Error('Invalid metadata');
  const fields = [e.version, e.owner, e.revision, e.operation];
  if (e.version === 2) {
    if (!identifier(e.recordId) || !kindOk(e.kind) || typeof e.deleted !== 'boolean')
      throw Error('Invalid binding');
    fields.push(e.kind, e.recordId, e.deleted);
  }
  return enc.encode(JSON.stringify(fields));
}
export function validate(e) {
  header(e);
  const fields = ['version', 'owner', 'operation', 'revision', 'iv', 'ciphertext'];
  if (e.version === 2) fields.push('kind', 'recordId', 'deleted');
  if (Object.keys(e).length !== fields.length || !fields.every((k) => Object.hasOwn(e, k)))
    throw Error('Invalid fields');
  bytes(e.iv, 12, 12);
  bytes(e.ciphertext, 16, maxCipher);
  return Object.fromEntries(fields.map((k) => [k, e[k]]));
}
export async function seal(key, owner, revision, operation, data, binding) {
  if (!binding) throw Error('Entity required');
  const e = {
    version: 2,
    owner,
    revision,
    operation,
    kind: binding.kind,
    recordId: binding.recordId,
    deleted: binding.deleted ?? false,
  };
  const additionalData = header(e);
  const json = JSON.stringify(data);
  if (!json || json.length > maxCipher - 16) throw Error('Record too large or empty');
  const raw = enc.encode(json);
  if (raw.length > maxCipher - 16) throw Error('Record too large');
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData }, key, raw);
  return { ...e, iv: Array.from(iv), ciphertext: Array.from(new Uint8Array(ciphertext)) };
}
export async function open(key, owner, envelope, expected) {
  const e = validate(envelope);
  if (
    e.owner !== owner ||
    (e.version === 2 &&
      (!expected || e.recordId !== expected.recordId || e.kind !== expected.kind)) ||
    (e.version === 1 && expected)
  )
    throw Error('Wrong account or entity');
  const raw = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: Uint8Array.from(e.iv), additionalData: header(e) },
    key,
    Uint8Array.from(e.ciphertext),
  );
  return JSON.parse(dec.decode(raw));
}
async function digest(buf) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('');
}
export function recordKey(owner, kind, id) {
  if (
    !identifier(owner) ||
    !kindOk(kind) ||
    typeof id !== 'string' ||
    !id.length ||
    id.length > 8192
  )
    throw Error('Invalid record');
  return digest(enc.encode(JSON.stringify([owner, kind, id])));
}
export function fingerprint(envelope) {
  const e = validate(envelope),
    h = header(e);
  const buf = new Uint8Array(h.length + 12 + e.ciphertext.length);
  buf.set(h);
  buf.set(e.iv, h.length);
  buf.set(e.ciphertext, h.length + 12);
  return digest(buf);
}
export async function confirm(envelope, result) {
  if (
    !['accepted', 'duplicate'].includes(result?.status) ||
    !['owner', 'operation', 'kind', 'recordId', 'revision'].every(
      (k) => result[k] === envelope[k],
    ) ||
    !Number.isSafeInteger(result.seq) ||
    result.seq < 1 ||
    result.digest !== (await fingerprint(envelope))
  )
    throw Error('Unconfirmed operation');
}
export async function push(adapter, envelope, expectedTip) {
  const sent = validate(envelope);
  if (sent.version !== 2) throw Error('Re-encrypt legacy data first');
  const result = await adapter.compareAndSet(sent, sent.recordId, expectedTip);
  if (result?.status !== 'conflict') await confirm(sent, result);
  return result;
}
