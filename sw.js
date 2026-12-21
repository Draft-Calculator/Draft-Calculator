const C="qdc-v29",DC="qdc-data-1",F=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
const DATA=/\/(llz-[^/]*|cargo-imsbc)\.(json|js)$/;
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==DC).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;const u=new URL(e.request.url);const store=DATA.test(u.pathname)?DC:C;e.respondWith(fetch(e.request,e.request.mode==="navigate"||/\.(html|js)$/.test(u.pathname)?{cache:"no-cache"}:undefined).then(r=>{if(r.ok){const c=r.clone();caches.open(store).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("./index.html"))))});
