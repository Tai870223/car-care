// 交叉核對：能源署官方核發清單、環境部車輛審驗清冊、維基百科與維基共享資源、大陸市場監管總局召回
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {infobox, pick, near, unzip, energy, energyBrand, noise, cnList, cnRecall, s2t, t2s} from './lib.mjs';
const E = process.env, ENERGY = E.CAR_ENERGY || 'https://www.moeaea.gov.tw/ECW/populace/opendata/wHandOpenData_File.ashx?set_id=7', WIKI = E.CAR_WIKI || 'https://en.wikipedia.org/w/api.php', SAMR = E.CAR_SAMR || 'https://www.samr.gov.cn/zlfzj/qxcpzh/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms)), key = (b, x) => [b, x.m, x.g].join('|'), low = s => String(s).toLowerCase();
const nz = s => t2s(low(s)).replace(/[\s·・\-—–.]/g, ''), Y = new Date().getFullYear();

/* ── 台灣：能源署 ── */
const alt = {'Corolla Altis': ['corolla', 'altis'], 'Santa Fe': ['santa'], '菱利 Veryca': ['菱利', 'veryca'], 'Crosstrek／XV': ['subaru xv', 'crosstrek'], 'Tucson L': ['tucson'], 'Crown Crossover': ['crown hybrid'], XC40: ['ex40'], 'C40／EC40': ['ec40'], 3008: ['e3008'], 5008: ['e5008'], 'ë-C4': ['ec4', 'e c4'], Bria: ['b'], 'Ceed Sportswagon': ['ceed'], 'Winmax A380': ['winmax'], 'G50 Plus': ['g50'], Cooper: ['jcw'], n7: ['n7'], MC20: ['gt2stradale'], 'GranTurismo／GranCabrio': ['grancabrio', 'granturismo']};
const words = (n, b) => low(n).replace(new RegExp('^(' + (b ? low(b).split(' ').concat(b === 'MG' ? 'maxus' : []).join('|') : '#') + ')\\s+'), '').replace(/[()（）,]/g, ' ').replace(/mazda(?=\d)/, 'mazda ').replace(/ioniq(?=\d)/, 'ioniq ').replace(/^id\.(?=[a-z])/, 'id. ').replace(/\s+/g, ' ').trim();
export function matcher(D, b) {
  const all = [...new Set(D.CAT[b].map(x => x.m))], T = all.flatMap(m => [...m.split('／'), ...(alt[m] || [])].flatMap(n => { const a = low(n).replace(/[()（）]/g, ' ').trim(), k = a.match(/^([\u4e00-\u9fff]+)\s+([a-z].*)$/) || a.match(/^([a-z0-9].*?)\s+([\u4e00-\u9fff]{2,}.*)$/); return k && !/系列/.test(a) ? [k[1], k[2]] : [a]; }).filter(Boolean).map(n => ({m, n: n.replace(/[-\s]+/g, ' ')}))).sort((a, c) => c.n.length - a.n.length);
  return raw => {
    const s = words(raw, b).replace(/[-\s]+/g, ' ');
    if (b === 'BMW') { const t = s.replace(/^bmw /, ''), m = /^(ix[1-7]?|i[3-8]|x[1-7]|z4|xm|m[2-8]\b)/.exec(t)?.[1]; if (m) { const f = all.filter(x => low(x).split(/[／\s]/).includes(m)); if (/^x[3-6]$/.test(m) && /^x[3-6] m( |$)/.test(t)) return all.filter(x => x.includes(m.toUpperCase() + ' M')); if (f.length) return f; } const d = /^m?([1-8])\d\d/.exec(t)?.[1]; return d ? all.filter(x => x.startsWith(d + ' 系列')) : []; }
    if (b === 'Mercedes-Benz') { const t = s.replace(/^(mercedes |amg |maybach |benz )+/, '').replace(/^([a-z]{1,3})$/, '$1 0'), m = /^(gla|glb|glc|gle|gls|glk|cla|cls|cle|slk|slc|sl|eq[abcesv]|vito|sprinter|citan|a|b|c|e|s|g|v|x)(?= ?\d)/.exec(t)?.[1] || /^(vito|sprinter|sl)\b/.exec(t)?.[1]; if (/^amg gt/.test(s)) return all.filter(x => /AMG GT/.test(x)); if (/maybach/.test(s)) return all.filter(x => /Maybach/.test(x)); return m ? all.filter(x => low(x).split(/[／\s]/).some(n => n.replace('-class', '') === m)) : []; }
    if (b === 'Audi') { const m = /^(rs ?q?\d|s\d|sq\d|a\d|q\d|tt|r8|e tron gt|rs e tron|e tron)/.exec(s)?.[1]?.replace(/^(rs|s)\s?(q?\d)/, '$1$2'); if (m) { const z = m.replace(/^s(\d)/, 's$1'), f = all.filter(x => low(x).replace(/rs q/g, 'rsq').split(/[／\s]/).includes(z) || low(x).split('／').includes(z)); if (f.length) return f; if (/^(s|rs)q?\d/.test(m)) return all.filter(x => low(x).split(/[／\s]/).includes((/q/.test(m) ? 'q' : 'a') + m.at(-1))); } }
    if (b === 'Tesla') return all.filter(x => new RegExp('^model ' + (/model ?([3ysx])/.exec(s)?.[1] || '#')).test(low(x)));
    const h = T.filter(t => { const i = (' ' + s + ' ').indexOf(' ' + t.n); if (i < 0) return false; const c = (' ' + s + ' ')[i + 1 + t.n.length]; return !(/[a-z]$/.test(t.n) && /[a-z]/.test(c || '')) && !(/\d$/.test(t.n) && /\d/.test(c || '')); }), L = h[0]?.n.length || 0;
    if (!L) { const f = s.split(' ')[0]; if (f.length > 1) { const z = T.filter(t => t.n.split(' ')[0] === f && !/^(range|land|grand|model|santa|new|gr|e)$/.test(f)); if (z.length) return [...new Set(z.map(t => t.m))]; } }
    return [...new Set(h.filter(t => t.n.length === L).map(t => t.m))];
  };
}
export function official(D, rows) {
  const M = {}, G = {}, X = {}, miss = new Map();
  for (const r of rows) for (const [i, b] of energyBrand(D, r.b).entries()) { const f = M[b] ||= matcher(D, b), ms = f(r.n), Z = D.CAT[b].filter(x => ms.includes(x.m)), on = Z.filter(x => x.y1 <= r.y && r.y <= x.y2),
      // 年份剛好落在哪一代就算那一代；都沒有才放寬一年，免得新一代的核發紀錄被當成舊款的證明
      gs = on.length ? on : Z.filter(x => x.y1 - 1 <= r.y && r.y <= x.y2 + 1);
    if (gs.length) { for (const x of gs) { const o = G[key(b, x)] ||= [r.y, r.y, 0]; o[0] = Math.min(o[0], r.y); o[1] = Math.max(o[1], r.y); o[2]++; } break; }
    // 目錄寫已停產，官方卻還在核發：差三年內是年份寫太短，差更多就是新的一代
    const old = D.CAT[b].filter(x => ms.includes(x.m) && x.y2 < r.y), top = Math.max(0, ...old.map(x => x.y2)); if (old.length && r.y - top <= 3) { for (const x of old) if (x.y2 === top) X[key(b, x)] = Math.max(X[key(b, x)] || 0, r.y); break; }
    if (/^[A-Z]{2,4}\d{3}[A-Z]?-|^BLACK BADGE|^P350/i.test(r.n)) break;   // 貨車底盤代號、特仕名稱
    if (i === energyBrand(D, r.b).length - 1 && (!ms.length || old.length)) { const k = b + '|' + words(r.n).split(' ').slice(0, 2).join(' '), o = miss.get(k) || {b, n: r.n, m: old.length ? ms[0] : '', y1: r.y, y2: r.y, c: 0, ev: r.ev, tr: r.tr, v: new Map()}; o.y1 = Math.min(o.y1, r.y); o.y2 = Math.max(o.y2, r.y); o.c++; o.v.set([r.cc, r.t].join(), r); miss.set(k, o); } }
  return {G, X, miss: [...miss.values()]};
}

/* 上次的核對結果裡，核發年份完全不在這一代、卻落在同車系另一代的，拿掉 */
export function prune(D, G) {
  let n = 0; for (const [k, g] of Object.entries(G)) { const [b, m, x] = k.split('|'), A = (D.CAT[b] || []).filter(z => z.m === m), z = A.find(z => z.g === x); if (z && (g[0] > z.y2 || g[1] < z.y1) && A.some(q => q !== z && q.y1 <= g[1] && q.y2 >= g[0])) { delete G[k]; n++; continue; }
    if (z) { const o = y => A.some(q => q !== z && q.y1 <= y && q.y2 >= y); if (g[1] > z.y2 && g[0] <= z.y2 && o(g[1])) { g[1] = z.y2; g[2] = 0; } if (g[0] < z.y1 && g[1] >= z.y1 && o(g[0])) { g[0] = z.y1; g[2] = 0; } } } return n;
}

/* ── 維基百科 ── */
const RB = {'中華 CMC': 'CMC', Skoda: 'Škoda', 'Citroën': 'Citroën', Ram: 'Ram', MINI: 'Mini', smart: 'Smart'};
export function titles(b, x) {
  const B = RB[b] || b, c = x.g.split('／')[0].trim(), code = /^[A-Z]{0,3}\d{1,3}[A-Z]?$|^[A-Z]{2,3}$|^\d[A-Z]\d?$/.test(c), R = [];
  for (let m of x.m.split('／').slice(0, 2)) {
    m = m.replace(/[\u4e00-\u9fff].*$/, '').trim() || m; if (b === 'BMW') { const s = /^(\d) 系列(.*)$/.exec(x.m); m = s ? s[1] + ' Series' + (/Active Tourer/.test(s[2]) ? ' Active Tourer' : /Gran Tourer/.test(s[2]) ? ' Gran Tourer' : /GT/.test(s[2]) ? ' Gran Turismo' : '') : m; }
    if (/[\u4e00-\u9fff]/.test(m)) continue; if (b === 'Toyota' && /Altis/.test(m)) m = 'Corolla';
    if (/^(Coupe|Cabriolet|Estate|Wagon|Roadster|Avant|Allroad|Active)$/i.test(m)) continue;
    const F = low(m).startsWith(low(B)) ? (B === 'DS' ? 'DS ' + m.slice(2).trim() : m) : `${B} ${m}`;
    if (code) R.push(`${F} (${c})`); if (/^Mk\d/.test(c)) R.push(`${F} ${c}`); if (b === 'Porsche' && /^9\d\d$/.test(c)) R.push(`Porsche ${c}`); R.push(F);
  }
  return [...new Set(R)];
}
/* 大陸車款的英文條目：先查對照表，沒有的用品牌英文名加車系 */
const NAMES = JSON.parse(fs.readFileSync(new URL('./names.json', import.meta.url), 'utf8'));
const MQ = {'一汽豐田': 'Toyota', '廣汽豐田': 'Toyota', '廣汽本田': 'Honda', '東風本田': 'Honda', '東風日產': 'Nissan', '鄭州日產': 'Nissan', '馬自達國產': 'Mazda', '三菱國產': 'Mitsubishi', '鈴木國產': 'Suzuki', '北京現代': 'Hyundai', '起亞': 'Kia', '長安福特': 'Ford', '林肯': 'Lincoln', '別克': 'Buick', '雪佛蘭': 'Chevrolet', '凱迪拉克': 'Cadillac', '東風標致': 'Peugeot', '東風雪鐵龍': 'Citroën', '沃爾沃亞太': 'Volvo', '特斯拉': 'Tesla', '英菲尼迪國產': 'Infiniti', '名爵': 'MG', '北京': 'Beijing', '蔚來': 'Nio', '東風奕派／納米': 'Dongfeng', '福田': 'Foton', '高合': 'HiPhi'};
export function cnTitles(D, b, x) {
  const t = NAMES[b]?.[x.m]; if (t) return t; const B = MQ[b] || /^[A-Za-z&][A-Za-z0-9&\-. ]*/.exec(D.INFO[b].a)?.[0].trim() || (/^[A-Za-z0-9]+$/.test(b) ? b : ''); if (!B) return [];
  return x.m.split('／').slice(0, 2).map(m => m.replace(/（.*）/, '').replace(/\s*長軸$/, '').trim()).filter(m => /^[A-Za-z0-9][\w .+\-:]*$/.test(m)).map(m => (B + ' ' + m).replace(/^MG MG/, 'MG'));
}
const q = o => new URLSearchParams({format: 'json', formatversion: '2', ...o});
async function api(get, base, o) { const J = JSON.parse(await get(base + '?' + q(o), {headers: {accept: 'application/json'}}, 4)); if (J.error) throw new Error(J.error.info || J.error.code); await sleep(+(E.CAR_WAIT2 || 250)); return J; }
async function pages(get, T, lead) {
  const R = new Map(), n = lead ? 50 : 8;
  for (let i = 0; i < T.length; i += n) { let cont = {}; const g = T.slice(i, i + n), alias = new Map(g.map(t => [t, t]));
    do { const J = await api(get, WIKI, {action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', ...(lead ? {rvsection: '0'} : {}), titles: g.join('|'), ...cont}), qy = J.query || {};
      for (const z of [...(qy.normalized || []), ...(qy.redirects || [])]) for (const [k, v] of alias) if (v === z.from) alias.set(k, z.to);
      for (const p of qy.pages || []) { const c = p.revisions?.[0]?.slots?.main?.content; if (c) for (const [k, v] of alias) if (v === p.title) R.set(k, {t: p.title, w: c}); }
      cont = J.continue || null; } while (cont); }
  return R;
}
/* 中文名比對：車名前面可能有品牌、集團或系列名，後面可能有動力名 */
const PRE = {'大眾安徽': ['大眾'], '東風日產': ['日產'], '鄭州日產': ['東風', '日產'], '北京現代': ['現代'], '長安福特': ['福特'], '一汽大眾': ['大眾'], '上汽大眾': ['大眾'], '廣汽豐田': ['豐田'], '一汽豐田': ['豐田'], '昊鉑': ['廣汽昊鉑'], '奔騰': ['一汽', '一汽奔騰'], '東風風行': ['風行'], '東風奕派／納米': ['東風'], '北京': ['北汽'], '傳祺': ['廣汽傳祺', '廣汽'], '埃安': ['廣汽埃安'], '五菱': ['五菱汽車'], '紅旗': ['一汽紅旗', '紅旗金葵花'], '嵐圖': ['東風嵐圖'], '奇瑞': ['奇瑞QQ'], '吉利銀河': ['吉利']};
const NN = {'艾尼氪V': 'Ioniq V', '羿歐': 'EO 羿歐', '貝塔T1': 'T1', '奧迪E5': '奧迪E5 Sportback'};
export function zhIndex(idx) {
  const by = new Map(), set = (k, r, f) => { if (!by.has(k)) by.set(k, []); by.get(k).push([r, f]); };
  for (const r of idx) if (r.zh) { const k = nz(r.zh), t = k.replace(/(dm-?i|dmi|ev|phev|增程|長軸)$/i, ''); set(k, r, ''); if (t !== k) set(t, r, k.slice(t.length)); }
  for (const [a, m] of Object.entries(NN)) for (const [k, L] of [...by]) if (k.endsWith(nz(a))) L.forEach(z => set(k.slice(0, -nz(a).length) + nz(m), ...z));
  return (D, b, x) => { const al = [b.replace(/國產|品牌/g, '').trim(), ...b.split('／'), ...D.INFO[b].a.split(' '), ...(PRE[b] || [])].filter(p => p.length > 1), ev = x.v.every(v => D.ENG[v.e]?.base === 'ev'); let r;
    // 名稱帶 DM-i 的條目不能拿來對純電版，反過來也一樣
    const fit = ([z, f]) => (!z.y1 || Math.abs(z.y1 - x.y1) <= 3) && !(/dm|phev|增程/.test(f) && ev) && !(f === 'ev' && !ev);
    for (const m of x.m.split('／')) { const n = nz(m.replace(/（.*）/, '')); for (const p of [...al, '']) if (p || n.length > 2 && /[\u4e00-\u9fff]/.test(n)) r ||= (by.get(nz(p) + n) || []).find(fit)?.[0]; } return r; };
}
const KV = {ev: [['純電', 'gev', 'evg']], erev: [['增程', 'ere', 'evg']], phev: [['插電混動', 'cph', 'dht']], hv: [['油電', 'ghv', 'ecvt']], di: [['柴油', 'gdi', 'at']], tb: [['汽油渦輪', 'gtb', 'at']], na: [['汽油', 'gna', 'at']]};
export async function check(D, J, get, log) {
  const C = {checked: '', g: {}, w: {}, ...(J || {})}, N = [], ALL = Object.entries(D.CAT).flatMap(([b, a]) => a.map(x => ({b, x, k: key(b, x)})));
  /* 1. 能源署：官方核發過的車型。先讀索引檔，再下載壓縮檔 */
  let ok = 0;
  try { const UA = 'Mozilla/5.0 (compatible; car-care-updater/1.0)', buf = async u => { let e; for (let i = 0; i < 3; i++) try { if (i) await sleep(4000 * i); const r = await fetch(u, {headers: {'user-agent': UA}, signal: AbortSignal.timeout(120000)}); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), {status: r.status}); return Buffer.from(await r.arrayBuffer()); } catch (x) { e = x; if (x.status === 401 || x.status === 403) break; }
      // 憑證鏈 Node 不接受時改用系統的 curl，憑證檢查照常
      if (!e.status) try { return execFileSync('curl', ['-sSfL', '-m', '120', '-A', UA, '--', u], {maxBuffer: 6e7, stdio: ['ignore', 'pipe', 'ignore']}); } catch {} throw e; };
    let b = await buf(ENERGY); if (b.readUInt32LE(0) !== 0x04034b50) { const u = /https?:\/\/[^,\s"]+set_id=\d+/.exec(b.toString('utf8'))?.[0]; if (!u) throw new Error('索引檔沒有連結'); b = await buf(E.CAR_ENERGY2 || u); }
    const rows = energy(unzip(b)); if (rows.length < 500) throw new Error(`只讀到 ${rows.length} 列`); const o = official(D, rows); C.g = o.G; C.x = o.X; C.gy = [Math.min(...rows.map(r => r.y)), Math.max(...rows.map(r => r.y))]; C.gd = new Date(Date.now() + 288e5).toISOString().slice(0, 10); ok++;
    const U = o.miss.filter(m => m.y2 >= Y - 1 && !m.tr); for (const m of U) { const nm = m.n.replace(/\s+/g, ' ').trim(), v = [...m.v.values()].slice(0, 4), seen = new Set();
      N.push({brand: m.b, m: m.m || nm.split(' ').slice(0, 2).join(' ').replace(/\b([A-Z])([A-Z]+)\b/g, (_, a, z) => a + z.toLowerCase()), g: m.y1 + ' 起', y1: m.y1, y2: Math.max(Y, m.y2), v: v.map(r => { const hy = /HYBRID|HEV|E-POWER/i.test(r.n), ph = /PHEV|PLUG/i.test(r.n), n = r.ev ? '純電' : (Math.round(r.cc / 100) / 10).toFixed(1) + (ph ? ' 插電油電' : hy ? ' 油電' : ''); return {n, e: r.ev ? 'gev' : ph ? 'cph' : hy ? 'ghv' : 'gna', tr: r.ev ? 'evg' : /CVT/i.test(r.t) ? (hy ? 'ecvt' : 'cvt') : /^M|手/.test(r.t) ? 'mt' : 'at'}; }).filter(z => !seen.has(z.n + z.tr) && seen.add(z.n + z.tr)), src: '能源署車型核發清單'}); }
    log(`能源署：${rows.length} 筆核發紀錄（${C.gy.join('–')}），對到 ${Object.keys(C.g).length} 個世代，官方有、目錄沒有的近兩年車款 ${U.length} 個。`); } catch (e) { const n = prune(D, C.g || {}); log(`能源署資料讀取失敗：${e.message}。沿用上次的核對結果${n ? `，並移除 ${n} 筆其實屬於下一代的` : ''}。`); }
  /* 1b. 環境部審驗清冊：每輛車上市前都要過這一關，年份比能源署早。要有自己的免費金鑰（MOENV_KEY），沒有就跳過 */
  if (E.MOENV_KEY) try { const L = [], why = []; for (const id of ['nos_p_11', 'nos_p_16', 'nos_p_17', 'nos_p_18']) for (let o = 0; o < 60000; o += 1000) {
      let t = ''; try { const r = await fetch(`${E.CAR_MOENV || 'https://data.moenv.gov.tw/api/v2/'}${id}?api_key=${encodeURIComponent(E.MOENV_KEY.trim())}&limit=1000&offset=${o}&format=JSON`, {headers: {'user-agent': 'Mozilla/5.0 (compatible; car-care-updater/1.0)'}, signal: AbortSignal.timeout(90000)}); t = await r.text(); if (!r.ok) throw new Error('HTTP ' + r.status); } catch (e) { why.push(id + ' ' + (e.name === 'TimeoutError' ? '逾時' : /^HTTP/.test(e.message) ? e.message : '連不上')); break; }
      let j; try { j = JSON.parse(t); } catch { why.push(id + ' ' + t.slice(0, 60)); break; } const A = Array.isArray(j) ? j : j.records || []; L.push(...A); if (A.length < 1000) break; await sleep(+(E.CAR_WAIT || 1200)); }
    const rows = noise(D, L), G = official(D, rows).G, n = Object.keys(G).length; if (why.length || rows.length < 500 || n < 100) throw new Error(why.join('、') || `只讀到 ${rows.length} 列、對到 ${n} 個世代`);
    C.e = G; C.ey = [Math.min(...rows.map(r => r.y)), Math.max(...rows.map(r => r.y))]; C.ed = new Date(Date.now() + 288e5).toISOString().slice(0, 10); ok++; log(`環境部：${L.length} 筆審驗紀錄（${C.ey.join('–')}），對到 ${n} 個世代。`); } catch (e) { log(`環境部清冊讀取失敗：${e.message}。沿用上次的結果。`); }
  /* 2. 維基百科：尺寸 */
  try { const W = {}, T = new Map(); for (const a of ALL) if (!D.INFO[a.b].cn) for (const t of titles(a.b, a.x)) { if (!T.has(t)) T.set(t, []); T.get(t).push(a); }
    const P = await pages(get, [...T.keys()], false), box = p => p.b ||= infobox(p.w).map(r => ({...r, page: p.t}));
    const put = (a, r) => { W[a.k] = {t: r.page || r.t, L: near(r.Ls, a.x.d?.L || r.L), H: near(r.Hs, a.x.d?.H || r.H), WB: near(r.Ws, a.x.d?.WB || r.WB), i: r.img, y: r.y1, b: r.b}; };
    /* 很多世代另外開子條目，主條目用 {{Main|…}} 指過去，第二輪再讀 */
    const sub = p => p.m ||= [...new Set([...p.w.matchAll(/\{\{\s*(?:main|see also|further)\s*\|([^}]*)\}\}/gi)].flatMap(m => m[1].split('|')).concat([...p.w.matchAll(/\[\[([^\]|#]+)/g)].map(m => m[1])).map(t => t.replace(/#.*/, '').trim()).filter(t => t !== p.t && (t.startsWith(p.t + ' (') || t.startsWith(p.t + ' Mk')) && !/concept|racing|rally|disambig/i.test(t)))].slice(0, 60);
    const TWX = ALL.filter(a => !D.INFO[a.b].cn), left = [], S = new Set();
    for (const a of TWX) { const p = titles(a.b, a.x).map(t => P.get(t)).filter(Boolean), r = p.map(q2 => pick(box(q2), a.x)).find(r2 => r2 && (r2.img || r2.L)); if (r) put(a, r); else if (p.length) { left.push([a, p]); p.forEach(q2 => sub(q2).forEach(t => S.add(t))); } }
    const P2 = await pages(get, [...S].filter(t => !P.has(t)), false);
    for (const [a, p] of left) { const B = p.flatMap(p0 => sub(p0).map(t => P2.get(t) || P.get(t)).filter(z => z && z.t.startsWith(p0.t.replace(/ \(.*/, '')))).flatMap(box), r = B.length && pick(B, a.x, 1); if (r && (r.img || r.L)) put(a, r); }
    const tw = Object.keys(W).length;
    /* 大陸：用「某年上市的汽車」分類建立中文名索引 */
    const idx = [], from = +(E.CAR_WFROM || 2006); for (let y = Y + 1; y >= from; y--) { let c = {}; const L = []; do { const J2 = await api(get, WIKI, {action: 'query', list: 'categorymembers', cmtitle: `Category:Cars introduced in ${y}`, cmlimit: '500', cmnamespace: '0', cmprop: 'title', ...c}); L.push(...(J2.query?.categorymembers || []).map(z => z.title)); c = J2.continue || null; } while (c); for (const [, p] of await pages(get, L, true)) for (const r of infobox(p.w).slice(0, 1)) idx.push({...r, t: p.t, y}); }
    const used = new Set(Object.values(W).map(w => w.t)), find = zhIndex(idx);
    for (const a of ALL) if (D.INFO[a.b].cn) { const r = find(D, a.b, a.x); if (r) { put(a, r); used.add(r.t); } }
    /* 中文名對不到的，改用對照表的英文條目 */
    const CX = ALL.filter(a => D.INFO[a.b].cn && !W[a.k]).map(a => [a, cnTitles(D, a.b, a.x)]).filter(([, t]) => t.length), P3 = await pages(get, [...new Set(CX.flatMap(([, t]) => t))].filter(t => !P.has(t) && !P2.has(t)), false), at = t => P.get(t) || P2.get(t) || P3.get(t), left2 = [], S2 = new Set();
    for (const [a, t] of CX) { const p = t.map(at).filter(Boolean), r = p.map(z => pick(box(z), a.x)).find(z => z && (z.img || z.L)); if (r) { put(a, r); used.add(r.page); } else if (p.length) { left2.push([a, p]); p.forEach(z => sub(z).forEach(n => S2.add(n))); } }
    const P4 = await pages(get, [...S2].filter(t => !at(t)), false);
    for (const [a, p] of left2) { const B = p.flatMap(p0 => sub(p0).map(t => at(t) || P4.get(t)).filter(z => z && z.t.startsWith(p0.t.replace(/ \(.*/, '')))).flatMap(box), r = B.length && pick(B, a.x, 1); if (r && (r.img || r.L)) { put(a, r); used.add(r.page); } }
    for (const [k, w] of Object.entries(W)) { for (const n of ['i', 'y', 'b']) delete w[n]; for (const n of ['L', 'H', 'WB']) if (!w[n]) delete w[n]; if (!w.L && !w.t) delete W[k]; }
    C.w = W; C.wd = new Date().toISOString().slice(0, 10); ok++;
    /* 維基有、目錄沒有的新車：大陸生產的歸大陸，台灣生產的歸台灣 */
    const nb = Object.keys(D.CAT).filter(b => D.INFO[b].cn).flatMap(b => [b, ...D.INFO[b].a.split(' ')].filter(a => a.length > 1).map(a => ({b, n: nz(a)}))).sort((a, c) => c.n.length - a.n.length);
    for (const r of idx) { if (used.has(r.t) || !r.cn || !r.zh || r.y < Y - 1 || !r.L || !r.WB) continue; const z = nz(r.zh), h = nb.find(n => z.startsWith(n.n)); if (!h) continue; const m = s2t(t2s(r.zh)).replace(/\s+/g, ' ').slice(0, 24); let nm = m; for (const a of [h.b, ...D.INFO[h.b].a.split(' ')]) { const p = s2t(a); if (nm.startsWith(p) && nm.length > p.length) nm = nm.slice(p.length).trim(); } if (D.CAT[h.b].some(x => x.m.split('／').some(q2 => nz(q2) === nz(nm)))) continue;
      N.push({brand: h.b, m: nm, g: (r.y1 || r.y) + ' 起', y1: r.y1 || r.y, y2: Y, v: KV[r.kind].map(([n, e, tr]) => ({n, e, tr})), d: {L: r.L, H: r.H, WB: r.WB, b: r.b || 'suv'}, src: '維基百科 ' + r.t}); }
    log(`維基百科：台灣車款對到 ${tw} 個世代、大陸 ${ALL.filter(a => D.INFO[a.b].cn && W[a.k]).length} 個，用來核對尺寸。`); } catch (e) { log('維基百科核對失敗：' + e.message); }
  if (!ok) throw new Error('交叉核對的來源都讀不到'); C.checked = new Date(Date.now() + 288e5).toISOString().slice(0, 10);
  C.new = N.filter((n, i) => N.findIndex(x => x.brand === n.brand && x.m === n.m) === i); log(`新車款：自動補上 ${N.length} 個${N.length ? '：' + N.slice(0, 12).map(n => n.brand + ' ' + n.m).join('、') : ''}。`); return C;
}

/* ── 大陸召回 ── */
export async function samr(D, J, get, text, log) {
  const L = cnList(await get(SAMR)); if (L.length < 3) throw new Error(`清單只讀到 ${L.length} 筆`); const have = new Map((J.recalls || []).filter(r => r.cn).map(r => [r.id, r])), seen = new Set(J.state.samr || []); let n = 0;
  for (const r of L) { if (seen.has(r.u)) continue; try { const h = text(await get(new URL(r.u, SAMR).href, {}, 2)); for (const x of cnRecall(D, r.t, h, r.d || new Date().toISOString().slice(0, 10))) { have.set(x.id, x); n++; } seen.add(r.u); } catch (e) { log('大陸召回內文讀取失敗：' + e.message); } await sleep(+(E.CAR_WAIT || 1000)); }
  J.state.samr = [...seen].slice(-400); J.recalls = [...(J.recalls || []).filter(r => !r.cn), ...have.values()].sort((a, b) => b.date.localeCompare(a.date)); log(`大陸召回：清單 ${L.length} 筆，新增 ${n} 件對到目錄。`); return n;
}
