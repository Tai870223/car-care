/* 程式先用手機裡存好的，馬上開；有新版時在背景整套下載好才換。資料檔先給舊的，同時抓新的 */
const V="e8e527a80b",C="care-"+V,DC="care-data",F=["index.html", "data.js", "catalog.js", "catalog-cn.js", "cars.js", "saira-300.woff2", "saira-500.woff2", "saira-600.woff2", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(C);for(const f of F){const r=await fetch(f+"?v="+V,{cache:"reload"});if(!r.ok)throw new Error(f);if(f==="index.html"){const t=await r.clone().text();if(!t.includes(V))throw new Error("網站還在換版本");await c.put("./",new Response(t,{headers:{"content-type":"text/html; charset=utf-8"}}))}await c.put(f,r)}await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==DC&&x!=="care-cut2").map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const net=async(q,k)=>{const r=await fetch(q);if(r.ok)await(await caches.open(DC)).put(k,r.clone());return r};
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET")return;
 if(u.hostname==="raw.githubusercontent.com")return e.respondWith(net(q,u.href).catch(()=>caches.match(u.href)).then(r=>r||Response.error()));
 if(u.origin!==location.origin||u.pathname.endsWith(".ics"))return;const p=u.origin+u.pathname;
 /* 去背車圖：看過的留在手機裡，最多 400 張 */
 if(u.pathname.includes("/cut/")&&p.endsWith(".webp"))return e.respondWith(caches.open("care-cut2").then(async c=>{const m=await c.match(u.href);if(m)return m;const r=await fetch(q);if(r.ok){e.waitUntil(c.put(u.href,r.clone()).then(async()=>{const k=await c.keys();for(const x of k.slice(0,Math.max(0,k.length-400)))await c.delete(x)}).catch(()=>{}))}return r}));
 if(p.endsWith(".json")){const f=net(new Request(p,{cache:"no-cache"}),p);e.waitUntil(f.catch(()=>{}));return e.respondWith(caches.open(DC).then(c=>c.match(p)).then(r=>r||f))}
 e.respondWith(caches.open(C).then(c=>c.match(q.mode==="navigate"?"./":p)).then(r=>r||fetch(q)))});
