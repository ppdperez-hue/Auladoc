import {toFirestore,fromFirestore} from './firestore-codec.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function createAdapter({db,auth,sdk}) {
 const {doc,runTransaction,Bytes}=sdk;
 return {async compareAndSet(envelope,recordId) {
  const uid=auth.currentUser?.uid;
  if(!uid||uid!==envelope.owner||!/^[-_a-zA-Z0-9]{1,128}$/.test(recordId)) throw new Error('Unauthorized or invalid record');
  const wire=toFirestore(envelope,Bytes);
  const ref=doc(db,'personalSync',uid,'records',recordId);
  return runTransaction(db,async tx=>{
   if(auth.currentUser?.uid!==uid) throw new Error('Account changed');
   const snap=await tx.get(ref);
   const current=snap.exists()?fromFirestore(snap.data()):null;
   if(current?.operation===envelope.operation) {
    if(!same(current,envelope)) throw new Error('Operation identifier reused');
    return {status:'duplicate',revision:current.revision};
   }
   if(envelope.revision!==(current?current.revision+1:0)) return {status:'conflict',current};
   tx.set(ref,wire);
   return {status:'accepted',revision:envelope.revision};
  });
 }};
}
