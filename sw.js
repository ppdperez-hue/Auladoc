"use strict";
const VERSION = '81cbd09d544c9b40b766';
const CORE = ['./rescate.html','./rescate.js','./index.html','./app.css','./app.js','./academic.js','./teaching.js','./recovery.js','./metrics.js','./agenda.js','./exchange.js','./selective.js','./school.js','./assessment.js','./workload.js','./dashboard.js','./grid.js','./cycles.js','./interface.js','./storage.js','./pwa.js','./manifest.webmanifest','./icons/app.svg','./icons/app-192.png','./icons/app-512.png','./vendor/xlsx.full.min.js'];
const scope=self.registration.scope;
const prefix='auladoc-070:'+scope+':',name=prefix+VERSION;
const resources=new Set(CORE.map(key=>new URL(key,scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(name);
 // addAll aplica el conjunto en una única operación.
 await cache.addAll(CORE.map(path=>new Request(new URL(path,scope),{cache:'reload'})))
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const prior=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==name);
 for(const key of prior.slice(0,-1))await caches.delete(key);
 await self.clients.claim()
})()));
const choice=new URL('./__build',scope).href;
async function builds(action){
 const cache=await caches.open(name);
 const previous=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==name).at(-1)?.slice(prefix.length);
 if(action==='CURRENT'||action==='PREVIOUS'&&previous)await cache.put(choice,new Response(action==='CURRENT'?VERSION:previous));
 const preferred=await (await cache.match(choice))?.text();
 return {current:VERSION,previous,selected:preferred&&preferred===previous?preferred:VERSION}
}
let selection;
self.addEventListener('message',event=>{
 if(!event.source?.url?.startsWith(scope))return;
 if(['VERSIONS','CURRENT','PREVIOUS'].includes(event.data)){
  selection=builds(event.data);
  event.waitUntil(selection.then(result=>event.ports[0]?.postMessage(result)))
 }
 if(event.data==='ACTIVATE_UPDATE'&&event.source?.url?.startsWith(scope))event.waitUntil(self.skipWaiting())
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const u=new URL(event.request.url);
 u.search='';u.hash='';
 if(u.href===scope)u.pathname+='index.html';
 if(!resources.has(u.href))return;
 event.respondWith((async()=>{
  const {selected}=await (selection??=builds());
  const cache=await caches.open(/\/rescate\.(html|js)$/.test(u.pathname)?name:prefix+selected);
  const hit=await cache.match(u.href);
  if(hit)return hit;
  const response=await fetch(event.request);
  if(response.ok)await cache.put(u.href,response.clone());
  return response
 })())
});
