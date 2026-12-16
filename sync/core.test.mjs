import test from 'node:test';
import assert from 'node:assert/strict';
import {deriveKey,seal,open,push} from './core.mjs';
test('encrypted roundtrip and authenticated metadata',async()=>{
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const key=await deriveKey('synthetic test passphrase',salt);
 const wrong=await deriveKey('different test passphrase',salt);
 const data={attendance:'P',grade:0};
 const e=await seal(key,'synthetic-owner',0,'operation-1',data);
 assert.deepEqual(await open(key,'synthetic-owner',e),data);
 await assert.rejects(open(wrong,'synthetic-owner',e));
 await assert.rejects(open(key,'other-owner',e));
 await assert.rejects(open(key,'synthetic-owner',{...e,revision:1}));
 await assert.rejects(open(key,'synthetic-owner',{...e,operation:'other'}));
 const bad=structuredClone(e);bad.ciphertext[0]^=1;
 await assert.rejects(open(key,'synthetic-owner',bad));
 const second=await seal(key,'synthetic-owner',0,'operation-1',data);
 assert.notDeepEqual(second.iv,e.iv);
});
test('reject invalid key parameters',async()=>{
 await assert.rejects(deriveKey('short',new Uint8Array(16)));
 await assert.rejects(deriveKey('synthetic passphrase',new Uint8Array(8)));
});
test('only recognized adapter outcomes are returned',async()=>{
 for(const status of ['accepted','duplicate','conflict']) assert.equal((await push({compareAndSet:async()=>({status})},{})).status,status);
 await assert.rejects(push({compareAndSet:async()=>({status:'unknown'})},{}));
});
