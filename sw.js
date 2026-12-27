'use strict';
const PREFIX='osaka-kyoto-2027::';
const CACHE=PREFIX+'v36-20261227-1';
const SHELL=['./','./index.html','./app.js','./styles.css','./layout.css','./assets/icon.svg','./assets/hero.svg','./assets/data/handbook.json','./assets/data/photo-credits.json','./assets/data/places.json','./assets/data/route-maps.json','./assets/maps/kix-arrival-jr.svg','./assets/maps/dotonbori.svg','./assets/maps/tunashiki-entrance.svg','./assets/maps/umeda.svg','./assets/maps/osaka-castle-access.svg','./assets/maps/kix-departure-4f.svg','./assets/maps/kix-refund-3f.svg','./manifest.webmanifest'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(url=>new Request(url,{cache:'reload'}))).then(()=>Promise.allSettled(['./complete.html','./assets/images/osaka-castle.jpg','./assets/images/fushimi-inari.jpg','./assets/images/dotonbori-night.jpg'].map(url=>cache.add(new Request(url,{cache:'reload'})))))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const oldKeys=(await caches.keys()).filter(key=>key.startsWith(PREFIX)&&key!==CACHE);
  await Promise.all(oldKeys.map(key=>caches.delete(key)));
  await self.clients.claim();
  // Refresh only this handbook's open windows once after an upgrade, not on first install.
  if(oldKeys.length){
    const scope=new URL('./',self.location.href);
    const windows=await self.clients.matchAll({type:'window'});
    await Promise.allSettled(windows.filter(client=>{const url=new URL(client.url);return url.origin===scope.origin&&url.pathname.startsWith(scope.pathname);}).map(client=>client.navigate(client.url)));
  }
})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL('./',self.location.href).pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{const response=await fetch(url.pathname.endsWith('.json')?new Request(request,{cache:'no-store'}):request);if(response.ok) await cache.put(request,response.clone()).catch(()=>{});else if(response.status>=500) return (await cache.match(request)) || response;return response;}
    catch(error){const cached=await cache.match(request);if(cached)return cached;if(request.mode==='navigate'&&(url.pathname.endsWith('/index.html')||url.pathname.endsWith('/')))return cache.match('./index.html');throw error;}
  })());
});
