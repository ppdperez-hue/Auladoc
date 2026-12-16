const limit=700000;
function validate(e) {
 if(!e || e.version!==1 || typeof e.owner!=='string' || !e.owner || !Number.isSafeInteger(e.revision) || e.revision<0 || typeof e.operation!=='string' || !e.operation || e.operation.length>128) throw new Error('Invalid metadata');
 for(const [v,min,max] of [[e.iv,12,12],[e.ciphertext,16,limit]]) {
  if(!Array.isArray(v)||v.length<min||v.length>max||!v.every(x=>Number.isInteger(x)&&x>=0&&x<=255)) throw new Error('Invalid bytes');
 }
 return {version:1,owner:e.owner,revision:e.revision,operation:e.operation,iv:e.iv,ciphertext:e.ciphertext};
}
export function toFirestore(envelope, Bytes) {
 const e=validate(envelope);
 return {...e,iv:Bytes.fromUint8Array(Uint8Array.from(e.iv)),ciphertext:Bytes.fromUint8Array(Uint8Array.from(e.ciphertext))};
}
export function fromFirestore(document) {
 if(!document || typeof document.iv?.toUint8Array!=='function'||typeof document.ciphertext?.toUint8Array!=='function') throw new Error('Expected Firestore Bytes');
 return validate({...document,iv:Array.from(document.iv.toUint8Array()),ciphertext:Array.from(document.ciphertext.toUint8Array())});
}
