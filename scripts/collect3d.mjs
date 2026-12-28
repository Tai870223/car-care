// 一次性工具：把還沒有 3D 的車款，用代號、車名、常見拼法各搜一遍，結果存起來再逐一挑
import fs from 'node:fs';import {rows} from './gallery.mjs';
const OUT=process.env.OUT||'tmp3d';globalThis.window={};for(const f of['catalog.js','catalog-cn.js','data.js'])(0,eval)(fs.readFileSync(f,'utf8'));
const D=globalThis.window.DATA,V=JSON.parse(fs.readFileSync('verify.json','utf8')),ALL=rows(D,V),I=JSON.parse(fs.readFileSync('look/index.json','utf8'));
const need=ALL.filter(a=>!(I[a.k]?.length>1)),SP={'Mercedes-Benz':['mercedes','mersedes'],Volkswagen:['vw','volkswagen'],BMW:['bmw'],Audi:['audi'],Porsche:['porsche']};
const Q=new Map(),add=(q,p)=>{q=q.replace(/\s+/g,' ').trim();const k=q.toLowerCase();if(q&&(!Q.has(k)||Q.get(k)[1]<p))Q.set(k,[q,p])};
for(const a of need){for(const c of a.cd)for(const s of SP[a.B]||[a.B])add(s+' '+c,3);for(const n of a.N.slice(0,3)){add(n,2);if(a.cd[0])add(n+' '+a.cd[0],1);else add(n+' '+Math.min(a.x.y1+1,a.x.y2),1)}}
const T=[...Q.values()].sort((p,q)=>q[1]-p[1]).map(z=>z[0]);console.log('車款',need.length,'搜尋',T.length);
fs.mkdirSync(OUT,{recursive:true});const out=OUT+'/found.json',P=fs.existsSync(out)?JSON.parse(fs.readFileSync(out,'utf8')):{done:[],m:{}},done=new Set(P.done),t0=Date.now(),sleep=t=>new Promise(r=>setTimeout(r,t));let n=0,w=0,stop=0;
const save=()=>{P.done=[...done];fs.writeFileSync(out,JSON.stringify(P))};
for(const q of T){if(done.has(q))continue;if(stop||Date.now()-t0>+(process.env.LIMIT||6e5))break;let u='https://api.sketchfab.com/v3/search?'+new URLSearchParams({type:'models',count:'24',q}),pg=0,ok=0;
 while(u&&pg<2){let r;try{r=await fetch(u,{headers:{'user-agent':'car-care-updater/1.0'},signal:AbortSignal.timeout(30000)})}catch(e){if(++w>8){stop=1;console.log('連線問題',e.message);break}await sleep(5000);continue}
  if(r.status===429){const s=Math.min(600,+(r.headers.get('retry-after')||120));console.log('對方說太快了，休息',s,'秒；已搜',done.size);await sleep(s*1000);if(++w>8){stop=1;break}continue}if(!r.ok){console.log(q,r.status);ok=1;break}
  const J=await r.json();ok=1;for(const m of J.results||[])if(!P.m[m.uid])P.m[m.uid]=[m.name,m.faceCount,m.viewCount,m.likeCount,m.isAgeRestricted?1:0,(m.tags||[]).map(z=>z.name).join(' ').slice(0,160),m.user?.displayName||'',m.user?.username||'',m.license?.label||'',(m.thumbnails?.images||[]).find(z=>z.width===720)?.url||m.thumbnails?.images?.[0]?.url||'',m.archives?.glb?.size||0,(m.description||'').slice(0,160),(m.publishedAt||'').slice(0,10)];
  u=J.next&&(J.results||[]).length===24?J.next:null;pg++;await sleep(1500)}
 if(ok&&!stop)done.add(q);if(++n%60===0){save();console.log(new Date().toISOString().slice(11,19),done.size+'/'+T.length,Object.keys(P.m).length)}}
save();console.log('這一段結束',done.size+'/'+T.length,Object.keys(P.m).length);if(done.size>=T.length)fs.writeFileSync(OUT+'/complete','1');
