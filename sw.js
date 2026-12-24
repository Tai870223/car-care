/* 先連網拿最新版，沒網路才用快取 */
const C="care-4",F=["./","index.html","data.js","catalog.js","barlow-500.woff2","barlow-600.woff2","updates.json","manifest.webmanifest","icon-192.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url),own=u.origin===location.origin;if(e.request.method!=="GET"||!own&&u.hostname!=="raw.githubusercontent.com")return;e.respondWith((own?fetch(e.request.url,{cache:"no-cache"}):fetch(e.request)).then(r=>{if(r.ok){const y=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,y)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(own?caches.match("index.html"):Response.error()))))});
