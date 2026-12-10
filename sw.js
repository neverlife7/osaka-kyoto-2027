'use strict';
const PREFIX='osaka-kyoto-2027::';
const CACHE=PREFIX+'v32-20261210-3';
const SHELL=['./','./index.html','./app.js','./styles.css','./layout.css','./assets/icon.svg','./assets/hero.svg','./assets/data/handbook.json','./assets/data/photo-credits.json','./assets/data/places.json','./manifest.webmanifest'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL('./',self.location.href).pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response;}
    catch(error){const cached=await cache.match(request);if(cached)return cached;if(request.mode==='navigate')return cache.match('./index.html');throw error;}
  })());
});
