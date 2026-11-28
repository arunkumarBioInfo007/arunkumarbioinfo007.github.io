const CACHE='checklists-v2';
const CORE=['./','./index.html','./docs.html','./certs.html','./docs.webmanifest','./certs.webmanifest','./docs-192.png','./docs-512.png','./docs-maskable.png','./docs-apple.png','./certs-192.png','./certs-512.png','./certs-maskable.png','./certs-apple.png','./summary.html','./summary.webmanifest','./summary-192.png','./summary-512.png','./summary-maskable.png','./summary-apple.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('checklists-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    if(req.mode==='navigate'){
      e.respondWith(fetch(req).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(url.origin+url.pathname,copy));return r}).catch(()=>caches.match(url.origin+url.pathname).then(hit=>hit||caches.match('./index.html'))));
      return;
    }
    e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(req,copy));return r})));
    return;
  }
  if(url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.match(req).then(hit=>{const net=fetch(req).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(req,copy));return r}).catch(()=>hit);return hit||net}));
  }
});
