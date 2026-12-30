/* 程式先用手機裡存好的，馬上開；有新版時在背景整套下載好才換。資料檔先給舊的，同時抓新的 */
const V="5d03011d91",C="care-"+V,DC="care-data",F={"index.html": "5d03011d91", "data.js": "8b50bcad", "parts.js": "1ab632d7", "catalog.js": "db188cf5", "catalog-cn.js": "28904875", "cars.js": "0849a6cb", "saira-300.woff2": "cb3603cb", "saira-500.woff2": "d1f04939", "saira-600.woff2": "f60b4819", "garage-400.woff2": "7ca605bb", "garage-700.woff2": "02436db2", "garage-700b.woff2": "d55d1303", "manifest.webmanifest": "69439a79", "app-192.png": "a7b7bae1"},B=new URL("./",location).href,K=f=>B+f+"?h="+F[f];
/* 每個檔案記著自己的指紋，內容沒變的直接沿用手機裡的，更新只下載有變的 */
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(C);for(const f in F){let r=await caches.match(K(f));if(!r){r=await fetch(f+"?v="+V,{cache:"reload"});if(!r.ok)throw new Error(f);if(f==="index.html"){const t=await r.text();if(!t.includes(V))throw new Error("網站還在換版本");r=new Response(t,{headers:{"content-type":"text/html; charset=utf-8"}})}}await c.put(K(f),r)}await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==DC&&x!=="care-cut2").map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const net=async(q,k)=>{const r=await fetch(q);if(r.ok)await(await caches.open(DC)).put(k,r.clone());return r};
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET")return;
 if(u.hostname==="raw.githubusercontent.com")return e.respondWith(net(q,u.href).catch(()=>caches.match(u.href)).then(r=>r||Response.error()));
 if(u.origin!==location.origin||u.pathname.endsWith(".ics")||u.pathname.endsWith("/privacy.html"))return;const p=u.origin+u.pathname;
 /* 去背車圖：看過的留在手機裡，最多 400 張 */
 if(u.pathname.includes("/cut/")&&p.endsWith(".webp"))return e.respondWith(caches.open("care-cut2").then(async c=>{const m=await c.match(u.href);if(m)return m;const r=await fetch(q);if(r.ok){e.waitUntil(c.put(u.href,r.clone()).then(async()=>{const k=await c.keys();for(const x of k.slice(0,Math.max(0,k.length-400)))await c.delete(x)}).catch(()=>{}))}return r}));
 if(p.endsWith(".json")){const f=net(new Request(p,{cache:"no-cache"}),p);e.waitUntil(f.catch(()=>{}));return e.respondWith(caches.open(DC).then(c=>c.match(p)).then(r=>r||f))}
 const f=q.mode==="navigate"?"index.html":p.slice(B.length);F[f]?e.respondWith(caches.open(C).then(c=>c.match(K(f))).then(r=>r||fetch(q))):0});
