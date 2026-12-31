/* Dollar Trail service worker.
   Only page loads are handled, always network first. The game page is never cached, so day data can't go stale
   and midnight unlocks always come from the live site. When the network fails, the branded offline page is shown. */
const V='dt-offline-v1';
const SHELL=['/offline.html','/favicon.svg','/favicon-32.png','/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||r.mode!=='navigate')return;
  e.respondWith(fetch(r).catch(()=>caches.match('/offline.html',{ignoreSearch:true}).then(x=>x||Response.error())));
});
