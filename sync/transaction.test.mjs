import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdapter} from './transaction.mjs';
import {deriveKey,seal} from './core.mjs';
test('offline retry, lost acknowledgement, concurrent edits and account isolation',async()=>{
 let current=null, offline=true, lost=false, tail=Promise.resolve();
 const sdk={Bytes:{fromUint8Array:v=>({toUint8Array:()=>v.slice()})},doc:()=>0,runTransaction:(_,fn)=>{
 const p=tail.then(async()=>{if(offline)throw Error('offline');let next;const r=await fn({get:async()=>({exists:()=>!!current,data:()=>current}),set:(_,v)=>{next=v;}});if(next)current=next;if(lost){lost=false;throw Error('lost acknowledgement');}return r;});tail=p.catch(()=>{});return p;}};
 const auth={currentUser:{uid:'teacher'}}, adapter=createAdapter({db:{},auth,sdk});
 const key=await deriveKey('synthetic passphrase',new Uint8Array(16));
 const a=await seal(key,'teacher',0,'a',{grade:8}),b=await seal(key,'teacher',0,'b',{grade:9});
 await assert.rejects(adapter.compareAndSet(a,'record'));
 offline=false;lost=true;await assert.rejects(adapter.compareAndSet(a,'record'));
 assert.equal((await adapter.compareAndSet(a,'record')).status,'duplicate');
 assert.equal((await adapter.compareAndSet(b,'record')).status,'conflict');
 const c=await seal(key,'teacher',1,'c',{grade:7}),d=await seal(key,'teacher',1,'d',{grade:6});
 assert.deepEqual((await Promise.all([adapter.compareAndSet(c,'record'),adapter.compareAndSet(d,'record')])).map(x=>x.status).sort(),['accepted','conflict']);
 auth.currentUser={uid:'other'};await assert.rejects(adapter.compareAndSet(a,'record'));
});
