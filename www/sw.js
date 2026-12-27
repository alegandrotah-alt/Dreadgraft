// Keeps the game playable without a connection. The page itself is fetched fresh when it can be; pictures and music come out of the cache.
// All games of one owner share an address on GitHub Pages, so only this game's own old caches may go.
const CACHE='dreadgraft-6';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','manifest.webmanifest'])).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE&&/^(dreadgraft|claymash)-/.test(n)).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(e.request.mode==='navigate'||u.pathname.endsWith('/index.html')){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const q=r.clone();caches.open(CACHE).then(c=>c.put('./',q))}return r}).catch(()=>caches.match('./')));return}
  e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{if(r.ok&&r.status===200){const q=r.clone();caches.open(CACHE).then(c=>c.put(e.request,q))}return r})))});
