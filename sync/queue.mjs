import {seal,open} from './core.mjs';
import {toFirestore} from './firestore-codec.mjs';
const req=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
export async function createQueue(owner, factory=globalThis.indexedDB) {
 if(typeof owner!=='string'||!owner) throw new Error('Owner required');
 const request=factory.open('AulaDocSyncExperimental',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('outbox',{keyPath:['owner','operation']});
 const db=await req(request);
 async function transact(mode,fn) {
  const tx=db.transaction('outbox',mode);
  const done=new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||new Error('Aborted'));tx.onerror=()=>reject(tx.error);});
  try {const value=await fn(tx.objectStore('outbox'));await done;return value;}
  catch(e){try{tx.abort();}catch{} await done.catch(()=>{});throw e;}
 }
 function check(item) {
  if(item.owner!==owner||!/^[-_a-zA-Z0-9]{1,128}$/.test(item.recordId)||item.envelope.owner!==owner||item.operation!==item.envelope.operation) throw new Error('Invalid queue item');
  toFirestore(item.envelope,{fromUint8Array:v=>v});
 }
 return {
  async add(recordId,envelope){const item={owner,operation:envelope.operation,recordId,envelope};check(item);await transact('readwrite',s=>req(s.add(item)));return item;},
  async list(){return transact('readonly',async s=>(await req(s.getAll())).filter(x=>x.owner===owner));},
  async acknowledge(item,result){check(item);if(!['accepted','duplicate'].includes(result?.status)||result.revision!==item.envelope.revision) throw new Error('No valid acknowledgement');await transact('readwrite',async s=>{const k=[owner,item.operation];const old=await req(s.get(k));if(old&&JSON.stringify(old)===JSON.stringify(item)) await req(s.delete(k));});},
  async resolve(item,current,choice,key){
   check(item);if(!current||current.owner!==owner||current.revision<item.envelope.revision) throw new Error('Invalid conflict');
   await open(key,owner,current);
   if(!['remote','local'].includes(choice)) throw new Error('Explicit choice required');
   const next=choice==='local'?await seal(key,owner,current.revision+1,crypto.randomUUID(),await open(key,owner,item.envelope)):null;
   return transact('readwrite',async s=>{const k=[owner,item.operation];const old=await req(s.get(k));if(!old||JSON.stringify(old)!==JSON.stringify(item)) throw new Error('Queue changed');if(next){const replacement={owner,operation:next.operation,recordId:item.recordId,envelope:next};check(replacement);await req(s.add(replacement));}await req(s.delete(k));return next;});
  },
  close(){db.close();}
 };
}
export async function flush(queue,adapter) {
 const results=[];const blocked=new Set();
 for(const item of await queue.list()){
  if(blocked.has(item.recordId)) continue;
  const result=await adapter.compareAndSet(item.envelope,item.recordId);
  if(result.status==='conflict') blocked.add(item.recordId);
  else await queue.acknowledge(item,result);
  results.push({item,result});
 }
 return results;
}
