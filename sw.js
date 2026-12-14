"use strict";
const VERSION = 'e65c555025c903bc4ada';
const CORE = ['./index.html','./app.css','./app.js','./academic.js','./teaching.js','./recovery.js','./interface.js','./storage.js','./pwa.js','./manifest.webmanifest','./icons/app.svg','./icons/app-192.png','./icons/app-512.png','./vendor/xlsx.full.min.js'];
const scope=self.registration.scope;
const prefix='auladoc-070:'+scope+':',name=prefix+VERSION;
const resources=new Set(CORE.map(key=>new URL(key,scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(name);
 // addAll aplica el conjunto en una única operación.
 await cache.addAll(CORE.map(path=>new Request(new URL(path,scope),{cache:'reload'})))
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('message',event=>{
 if(event.data==='ACTIVATE_UPDATE'&&event.source?.url?.startsWith(scope))event.waitUntil(self.skipWaiting())
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const u=new URL(event.request.url);
 u.search='';u.hash='';
 if(u.href===scope)u.pathname+='index.html';
 if(!resources.has(u.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(name);
  const hit=await cache.match(u.href);
  if(hit)return hit;
  const response=await fetch(event.request);
  if(response.ok)await cache.put(u.href,response.clone());
  return response
 })())
});
