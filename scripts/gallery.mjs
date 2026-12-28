// 看車資料：各角度實車照片（維基共享資源）與可轉動的 3D 模型（Sketchfab）。
// 規則：品牌、車系、代號、車身、年份都要對得上才收；對不上就空著，不拿別款代替。已經收錄的不會被覆蓋。
import fs from 'node:fs';
import path from 'node:path';
import {titles, cnTitles} from './sources.mjs';
const E = process.env, COMMONS = E.CAR_COMMONS || 'https://commons.wikimedia.org/w/api.php', SKF = E.CAR_SKF || 'https://api.sketchfab.com/v3/', SKT = E.CAR_SKT || 'https://media.sketchfab.com/models/', UPL = E.CAR_UPL || 'https://upload.wikimedia.org/wikipedia/commons/thumb/';
/* 車廠自己在 Flickr 用創用 CC 授權放照片的帳號 */
const OPV = E.CAR_OPV || 'https://api.openverse.org/v1/images/', OFFB = {Toyota: ['Toyota Motor Europe', /^Toyota (Motor Europe|UK)$/], Ford: ['Ford Asia Pacific', /^Ford (Asia Pacific|Motor Company|Europe)$/]}, NOF = /\b(interior|inside|cabin|details?|wheels?|engine|badge|seats?|dashboard|logo|race|racing|rally|wrc|wec|le mans|motorsport|concept|press conference|awards?|factory|plant|team|driver|chassis|cutaway)\b/;
const sleep = ms => new Promise(r => setTimeout(r, ms)), low = s => String(s).toLowerCase(), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const flat = t => ' ' + low(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[_\-–—/,;:()[\]"'’]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
export const has = (n, w) => new RegExp('(?<![a-z0-9])' + esc(flat(w).trim()) + '(?![a-z0-9])').test(n);
export const lh = b => { let h = 2166136261; for (const c of unescape(encodeURIComponent(b))) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(36); };
const codes = (x, b) => x.g.split(/[／/～~\s]+/).filter(z => (/^(?=.*\d)(?=.*[A-Z])[A-Z0-9]{2,5}$/.test(z) || b === 'Porsche' && /^9\d\d$/.test(z)) && !/^(Mk|MK)\d/.test(z));
/* 第幾代的各種寫法：Mk7、VII、seventh generation。羅馬數字只在車系也對上時才算 */
const RO = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'], OR = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth'], SK = {'1U': 1, '1Z': 2, '5E': 3, NX: 4, '3U': 1, '3T': 2, '3V': 3, '6Y': 1, '5J': 2, NJ: 3, PJ: 4};
const nth = (x, b) => { const g = x.g.split('／')[0].trim(), n = +(/^Mk(\d{1,2})$/.exec(g)?.[1] || 0) || ('一二三四五六七八九十'.indexOf(/^第?([一二三四五六七八九十])代$/.exec(g)?.[1] || '?') + 1) || +(/^第十([一二三四])代$/.exec(g) ? 10 + '一二三四'.indexOf(g[2]) + 1 : 0) || (b === 'Skoda' && SK[g]) || 0; return n && OR[n] ? [`${OR[n]} generation`, `${n}${['th', 'st', 'nd', 'rd'][n] || 'th'} generation`, 'Mk' + n, 'Mk ' + n, 'Mk ' + RO[n], ...(n > 1 ? [RO[n]] : [])] : []; };

/* ── 車身、年份、車名 ── */
const BODY = [['wagon', /\b(touring|avant|combi|variant|estate|wagon|sportswagon|tourer|sw|t modell|shooting brake|allroad|cross country|fielder)\b/], ['conv', /\b(cabrio|cabriolet|convertible|roadster|spyder|spider)\b/], ['fast', /\b(sportback|gran coupe|gran turismo|liftback|fastback)\b/], ['coupe', /\bcoupe\b/], ['sedan', /\b(sedan|saloon|limousine)\b/], ['hatch', /\b(hatchback|hatch)\b/], ['pickup', /\b(pickup|pick up)\b/]];
/* 沒有數字的代號（Mazda BM、Honda FE）：看原文大寫，而且車系也要對上 */
const two = x => x.g.split(/[／/～~\s]+/).filter(z => /^[A-Z]{2,3}$/.test(z)), UP = (t, z) => new RegExp('(?<![A-Za-z0-9])' + z + '\\d{0,2}[A-Z]?(?![A-Za-z])').test(t), far = (a, t) => a.s2.some(z => UP(t, z)) && !a.u2.some(z => UP(t, z));
const NT = (n, B) => /^(BMW|Alpina)$/.test(B) ? n : n.replace(/ touring (?=.)/g, ' ');   // 別牌的 Touring 是等級名稱，不是旅行車
const ownB = x => BODY.find(([, r]) => r.test(flat(x.m)));
export function bodyOK(x, n) {
  const w = BODY.find(([, r]) => r.test(n))?.[0], own = ownB(x)?.[0] || (/敞篷/.test(x.m) ? 'conv' : ''), b = x.d?.b || ''; if (!w || w === 'coupe' && /\bcl[as]/.test(n) && !own) return true; if (own) return own === w; if (w === b) return true;
  return {sedan: ['fast'], hatch: ['micro', 'fast', 'suv'], fast: ['hatch', 'coupe'], coupe: ['sport', 'suvc'], conv: [], wagon: ['mpv', 'suv']}[w]?.includes(b) || false;
}
export const yearOK = (x, n, lo = x.y1 - 1) => { const m = [...n.matchAll(/(?<!\d)(19[89]\d|20[0-3]\d)(?!\d)/g)].map(z => +z[1]); if (!m.length) return 0; if (m.length > 1 && m[1] > m[0]) return m[0] >= Math.min(lo, x.y1 - 2) && m[0] <= x.y1 + 2 || m[1] <= x.y2 + 1 && m[0] >= lo ? 2 : -1; return m[0] >= lo && m[0] <= x.y2 ? 1 : -1; };
export function tokens(full, B) {
  const m = flat(full).trim().replace(new RegExp('^' + esc(flat(B).trim()) + ' '), '').replace(/\b(auto|motors|co|wall)\b|&/g, ' ').replace(/\s+/g, ' ').trim(), s = /^([1-8]) series(.*)$/.exec(m), c = /^([a-z]{1,3}) class(.*)$/.exec(m);
  if (B === 'BMW' && s) return [new RegExp(`(?<![a-z0-9])(${s[1]} ?series|${s[1]}er|m?${s[1]}\\d\\d ?[a-z]{0,2})(?![a-z0-9])`)];
  if (/^Mercedes/.test(B) && c) return [new RegExp(`(?<![a-z0-9])(${c[1]} ?class|${c[1]} ?klasse|${c[1]} ?\\d{2,3} ?[a-z]{0,2})(?![a-z0-9])`)];
  return m.replace(/\b(mk ?\d|coupe|estate|avant|touring|combi|variant|sportback|cabriolet)\b/g, ' ').split(' ').filter(Boolean).map(w => new RegExp('(?<![a-z0-9])' + esc(w).replace(/(?<=[a-z])(?=\d)|(?<=\d)(?=[a-z])/g, ' ?') + '(?![a-z0-9])'));
}
/* 名稱裡出現同品牌別一代的代號，或是更長的別款車名（Yaris 對 Yaris Cross），就不是這一款 */
const alien = (a, n) => a.sib.some(z => has(n, z)) && !a.cd.some(z => has(n, z)) || a.sup.some(z => has(n, z));
const RB = {'中華 CMC': 'CMC', MINI: 'Mini', smart: 'Smart', Skoda: 'Škoda'}, FIRST = {Land: 'Land Rover', Mercedes: 'Mercedes-Benz', Alfa: 'Alfa Romeo'};
export function rows(D, V) {
  return Object.entries(D.CAT).flatMap(([b, L]) => { const all = new Set(L.flatMap(x => codes(x, b))), cn = D.INFO[b].cn, A = L.map(x => { const T0 = cn ? cnTitles(D, b, x) : titles(b, x), wt = V?.w?.[[b, x.m, x.g].join('|')]?.t, T = T0.length || !wt ? T0 : [wt], f = T[0]?.split(' ')[0], own = codes(x, b), B = cn ? FIRST[f] || f || '' : RB[b] || b, N0 = [...new Set(T.map(t => t.replace(/ \(.*?\)/, '')))], N = [...new Set([...N0, ...N0.flatMap(n => AKA.filter(([r]) => r.test(n)).map(([r, v]) => n.replace(r, v)))])];
      const pv = Math.max(0, ...L.filter(z => z.m === x.m && z.y1 < x.y1).map(z => z.y2)), lo = Math.min(x.y1 - 1, Math.max(pv, x.y1 - 3));   // 台灣上市常比國外晚一點
      return {b, x, k: [b, x.m, x.g].join('|'), B, N, lo, c: N.map(n => flat(n).trim().replace(new RegExp('^' + esc(flat(B).trim()) + ' '), '')), only: L.filter(z => z.m === x.m).length === 1, cd: own, nt: nth(x, b), u2: two(x), s2: L.filter(z => z.m === x.m && z !== x).flatMap(two).filter(z => !two(x).includes(z)), sib: [...all].filter(z => !own.includes(z))}; }), names = [...new Set(A.flatMap(a => a.c))];
    for (const a of A) a.sup = names.filter(n => !a.c.includes(n) && a.c.some(c => c.length > 1 && has(' ' + n + ' ', c)) && !a.c.some(c => has(' ' + c + ' ', n))); return A; }).filter(a => a.N.length && a.B);
}

/* 同一款車在別的市場的名字 */
export const AKA = [[/^Honda Fit$/, 'Honda Jazz'], [/^Mazda Mazda(\d)/, 'Mazda$1'], [/^Mazda Mazda(\d)/, 'Mazda $1'], [/^Kia Carnival$/, 'Kia Sedona'], [/^Hyundai Grand Starex$/, 'Hyundai H-1'], [/^Ford Kuga$/, 'Ford Escape'], [/^Hyundai Tucson L$/, 'Hyundai Tucson'], [/^Toyota Wish$/, 'Toyota WISH'], [/^Subaru Levorg$/, 'Subaru WRX Sportswagon'], [/^Toyota Harrier$/, 'Toyota Venza'], [/^Toyota Previa$/, 'Toyota Estima'], [/^Mitsubishi Triton$/, 'Mitsubishi L200'], [/^Kia Euro Carens$/, 'Kia Carens'], [/^Chrysler 300C$/, 'Chrysler 300'], [/^Hyundai Coupe$/, 'Hyundai Tiburon'], [/^Fiat 500e$/, 'Fiat New 500'], [/^Mercedes-Benz GLK$/, 'Mercedes-Benz GLK-Class'], [/^smart Fortwo$/i, 'Smart Fortwo']];
/* ── 照片 ── */
const NOP = /\b(police|polizei|polici\w*|taxi|taxis|ambulan\w*|feuerwehr|crash\w*|accident|wreck\w*|cutaway|engine|moteur|motorraum|innen|verso|spacio|robotaxi|polizia|carabinieri|tourx|drawn|drawing|prototype|test vehicle|badge|logo|emblem|wheels?|felgen?|headl\w*|taill\w*|key|race|racing|rally|gt3|dtm|cup|concept|model car|toys?|sketch|chassis|scan|brochure|tuning|tuned|stance|modified|custom|wrap|wrapped|charging|charger|boot|trunk|kofferraum|gear\w*|shifter|details?|plates?|stickers?|screen|display|infotainment|airbag|seats?|mirror|roof|mansory|abandoned|damaged|rust\w*|driving school|fahrschule|stretch\w*|convoy|motorcade|president\w*|military|bundeswehr|army|console|speedometer|odometer|cluster|open door|crossing|construction|billboard|dealer\w*|radio|news|bus|minibus|street|station|fire (engine|dep\w*|truck)|motor(?! show))\b/;
/* 判斷雜項前先拿掉廠牌與車名，否則 Tourneo Custom、Dodge Charger 會被誤刪 */
const plainOf = (a, n) => { let z = n; for (const w of flat(a.B + ' ' + a.N.join(' ')).trim().split(' ')) if (/^[a-z]{3,}$/.test(w)) z = z.replace(new RegExp(' ' + esc(w) + '(?= )', 'g'), ' '); return z; };
const VW = [['r', /\b(rear|heck|heckansicht|hinten|back|trasera|arriere|dietro|posteriore|tyl)\b/], ['i', /\b(interior|innenraum|innenansicht|cockpit|dashboard|cabin|armaturenbrett|steering|interieur)\b/], ['s', /\b(side|seite|seitenansicht|profile|lateral)\b/], ['f', /\b(front|frontansicht|vorne|fr|delantera|frontal)\b/]];
const base = f => flat(f.replace(/\.\w+$/, '')), view = f => { const n = base(f); return VW.find(([, r]) => r.test(n))?.[0] || ''; };
const stem = f => base(f).replace(/\b(rear|heck\w*|hinten|back|trasera|arriere|dietro|interior|innen\w*|cockpit|dashboard|cabin|steering|interieur|side|seite\w*|profile|lateral|front\w*|vorne|fr|delantera|left|right|quarter|view|\d|0\d|1\d|ii|iii|iv|cropped)\b/g, ' ').replace(/\s+/g, ' ').trim();
export function cats(a, C) {
  const H = [], x = a.x, T = a.N.map(n => tokens(n, a.B)).filter(t => t.length), own = ownB(x);
  for (const c of new Set(C)) { const n = NT(flat(c), a.B); if (/\b(by|taken|uploaded|photographs|images|pictures|files|cc|gfdl|self|license|automobiles|cars|vehicles|show|salon|museum|iaa|streets|parking|black|white|red|blue|grey|gray|silver|green|registered|facing|views?|numberplate|plates|interiors?|engines?|police|taxis?|racing|rally|modified|logos?|concepts?|in|at|on)\b/.test(n) || alien(a, n) || far(a, c)) continue;
    const m = T.some(t => t.every(q => q.test(n))), k = a.cd.some(z => has(n, z)) || m && (a.nt.some(z => has(n, z)) || a.u2.some(z => UP(c, z))); if (!k && !m || k && !m && !/^(BMW|Mercedes-Benz|Mini|Audi|Porsche)$/.test(a.B)) continue; if (!has(n, a.B) && !(a.B === 'Mercedes-Benz' && /mercedes/.test(n)) && !m) continue;
    // 旅行、雙門等：分類名稱要寫明車身，或是有專屬代號
    if (!bodyOK(x, n) || own && !own[1].test(n) && !(/^(BMW|Mercedes-Benz|Mini)$/.test(a.B) && a.cd.some(z => has(n, z)))) continue; const y = yearOK(x, n, a.lo); if (y < 0 && !k || !k && !y && !a.only) continue; const v = (k ? 30 : 0) + (m ? 20 : 0) + (y > 0 ? 10 : 0) - n.length / 20; H.push([v, c]); }
  return H.sort((p, q) => q[0] - p[0]).slice(0, 3).map(z => z[1]);
}
/* 逐張看過、確定不對的照片與 3D：不要再抓回來 */
const SKIPM = JSON.parse(fs.readFileSync(new URL('./skip3.json', import.meta.url), 'utf8'));
const rj = f => JSON.parse(fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8')), PICK3 = rj('pick3.json'), OFF0 = rj('official.json');
const SKIPF = new Set(JSON.parse(fs.readFileSync(new URL('./skip.json', import.meta.url), 'utf8')));
/* 同一台車的整組照片最好：檔名只差 front／rear／side 的算一組 */
export function sel(a, F, info, main) {
  const x = a.x, G = new Map(), all = [], T = a.N.map(n => tokens(n, a.B)).filter(t => t.length);
  for (const f of F) { if (!/\.(jpe?g|png)$/i.test(f) || f.length > 140 || SKIPF.has(a.k + ' ' + f)) continue; const n = NT(base(f), a.B); if (NOP.test(plainOf(a, n))) continue; const y0 = /^ (19[89]\d|20[0-3]\d) /.exec(n)?.[1]; if (y0 && (+y0 < a.lo || +y0 > x.y2 + 1) && !a.cd.some(z => has(n, z)) && !a.u2.some(z => UP(f, z)) || !bodyOK(x, n) || alien(a, n) || far(a, f)) continue; if (info) { const z = info.get(f); if (!z || z.w < 1000 || z.w / z.h < 1.15 || z.w / z.h > 2.6) continue; }
    const o = {f, v: view(f), s: stem(f), nm: a.cd.some(z => has(n, z)) && a.cd.some(z => /[a-z]/i.test(z)) || T.some(t => t.every(q => q.test(n)))}; all.push(o); if (!G.has(o.s)) G.set(o.s, []); G.get(o.s).push(o); }
  const val = g => { const V = new Set(g.map(o => o.v || 'f')); return V.size * 10 + (V.has('r') ? 6 : 0) + (V.has('f') ? 4 : 0) + (g[0].nm ? 3 : 0) + Math.min(3, g.length); }, ln = (p, q) => q.nm - p.nm || p.f.length - q.f.length;
  const S = [...G.values()].filter(g => g[0].nm && g.some(o => o.v)).sort((p, q) => val(q) - val(p)), top = S[0] || [], good = new Set(top.map(o => o.v || 'f')).size >= 2, R = [], take = (o, v) => { if (o && !R.some(z => z.f === o.f)) R.push({f: o.f, v}); }, first = v => top.find(o => o.v === v) || (v === 'f' ? top.find(o => !o.v) : null);
  take(good && first('f') || all.find(o => o.f === main && o.nm && 'f'.startsWith(o.v)) || all.filter(o => o.v === 'f' && o.nm).sort(ln)[0] || all.filter(o => !o.v && o.nm).sort(ln)[0], 'f'); for (const v of ['s', 'r', 'i']) take(good && first(v) || all.filter(o => o.v === v && o.nm).sort(ln)[0], v);
  return {R: R.some(o => o.v === 'f') ? R : [], alt: [...new Set([...S.slice(0, 3).flat(), ...['f', 's', 'r', 'i'].flatMap(v => all.filter(o => o.v === v).slice(0, 3)), ...all.filter(o => !o.v && o.nm).slice(0, 3)].map(o => o.f))].slice(0, 16)};
}

/* ── 3D ── */
const NO3 = /\b(inaccurate|police|polizei|policia|taxi|drift|race|racing|racer|rally|gt3|gt4|gte|gtlm|dtm|wtcr|tcr|cup|tuning|tuned|custom|customs|modified|widebody|wide body|liberty|lb works|mansory|novitec|bunny|pandem|stance|stanced|slammed|low poly|lowpoly|voxel|wheel|wheels|rim|rims|engine|interior|seat|bumper|kit|bodykit|headlight|headlights|spoiler|grille|scan|scanned|photogrammetry|wreck|wrecked|crash|crashed|damaged|abandoned|rusty|rust|burned|toy|lego|hot wheels|cartoon|livery|need for speed|nfs|furious|ambulance|army|military|fire|concept|part|parts|wip|unfinished|zombie|cop|sheriff|limo|lifted|monster|chassis|logo|badge|key|gearbox|brake|exhaust|diorama|garage|showroom|print|printable|stl|csr|asphalt|gta|fivem|roblox|unsub|dashboard|cockpit|steering|mirror|door|hood|trunk|carbon|safety car|f1|le mans|nascar|time attack|hks|varis|mugen|abt|brabus|hamann|prior|vorsteiner|startech|lumma|topcar|keyvany|urban|overfinch|kahn|hennessey|shelby|saleen|roush|swap|swapped|cyberpunk|smashed)\b/;
const NOU = /^(merc_tv|szymonpasterczyk|niev|nieve5677)$/i;   // 這位作者的模型多半缺輪胎或拆成零件
const AL = {'Mercedes-Benz': ['mercedes', 'benz'], Volkswagen: ['volkswagen', 'vw'], Chevrolet: ['chevrolet', 'chevy'], 'Land Rover': ['land rover', 'range rover', 'landrover'], 'Rolls-Royce': ['rolls royce'], 'Alfa Romeo': ['alfa romeo', 'alfa'], Haval: ['haval', 'gwm'], Great: ['great wall', 'gwm'], Li: ['li auto', 'lixiang', 'li'], XPeng: ['xpeng', 'xiaopeng'], Beijing: ['beijing', 'baic'], Tank: ['tank', 'gwm']};
const HOTV = /\b(m\d|m sport|amg|rs ?\d|s\d|gt|gti|gtr|type r|sti|nismo|srt|trd|gr|vrs|jcw)\b/;
/* r：{name,f 面數,v 瀏覽,k 讚,x 年齡限制,g 標籤,l 授權} → 分數，0 是不符 */
export function rate3d(a, r) {
  const x = a.x, n = NT(flat(r.name), a.B), t = n + flat(r.g || ''); if (NO3.test(n) || r.x || NOU.test(r.u || '') || NOU.test(r.un || '') || alien(a, n) || far(a, r.name)) return 0; const al = AL[a.B] || [flat(a.B).trim()], br = al.some(z => has(n, z)); if (!br && !al.some(z => has(t, z))) return 0;
  const N = a.N.map(f => tokens(f, a.B)).filter(q => q.length); if (!N.some(z => z.every(q => q.test(n))) || !bodyOK(x, n)) return 0; const own = ownB(x); if (own && !own[1].test(n)) return 0;
  const cd = a.cd.some(c => has(n, c)) || a.nt.some(c => has(n, c)) || a.u2.some(c => UP(r.name, c)), y = yearOK(x, n, a.lo); if (y < 0 && !cd || !cd && !y && !a.only) return 0; const f = r.f || 0; if (f < 15000 || f > 2000000) return 0;
  return Math.round((cd ? 40 : 0) + (y > 0 ? 25 : 0) + (y > 1 ? 5 : 0) + (br ? 10 : 0) + (f < 40000 ? -12 : f > 1200000 ? -10 : f > 90000 ? 8 : 0) + Math.min(14, 3 * Math.log10(1 + (r.v || 0))) + Math.min(10, 4 * Math.log10(1 + (r.k || 0))) - Math.max(0, n.length - 30) / 8 - (HOTV.test(n) && !HOTV.test(flat(x.m)) ? 18 : 0) - (/^(cc|free)/i.test(r.l || '') ? 0 : 8));
}

/* ── 讀寫 ── */
export const load = R => { const dir = path.join(R, 'look'), B = {}; let I = {}; try { I = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')); } catch {} let X = {}; try { X = JSON.parse(fs.readFileSync(path.join(R, 'cut', 'state.json'), 'utf8')).x || {}; } catch {} return {dir, I, B, X, of(b) { if (!B[b]) { try { B[b] = JSON.parse(fs.readFileSync(path.join(dir, lh(b) + '.json'), 'utf8')); } catch { B[b] = {}; } } return B[b]; }}; };
export function store(L) {
  fs.mkdirSync(L.dir, {recursive: true}); for (const [b, o] of Object.entries(L.B)) { for (const [k, z] of Object.entries(o)) { const key = b + '|' + k; if (!z.p?.length && !z.m) { delete L.I[key]; if (!z.q) delete o[k]; continue; } const w = z.o?.find(q => q[0] !== 'i' && !/ND/i.test(q[3]) && !L.X?.[lh(q[1])])?.[1] || z.p?.[0]?.[1] || ''; L.I[key] = z.m ? [w, z.m[5] ? 2 : 1] : [w]; } const f = path.join(L.dir, lh(b) + '.json'); if (Object.keys(o).length) fs.writeFileSync(f, JSON.stringify(o) + '\n'); else fs.rmSync(f, {force: true}); }
  fs.writeFileSync(path.join(L.dir, 'index.json'), '{\n' + Object.entries(L.I).sort(([a], [b]) => a < b ? -1 : 1).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}\n');
}
const thin = u => { const p = u.split('?')[0].replace(/^https?:\/\/[^/]+\/wikipedia\/commons\/(thumb\/)?/, '').split('/'); return p.slice(0, 3).join('/'); };
/* 給 Gemini 看圖：是不是整台、原廠狀態、車款相符 */
async function look(ai, L, log, off) {
  const pic = async u => { try { const r = await fetch(u, {headers: {'user-agent': 'car-care-updater/1.0'}, signal: AbortSignal.timeout(30000)}); return r.ok ? {inline_data: {mime_type: r.headers.get('content-type')?.split(';')[0] || 'image/jpeg', data: Buffer.from(await r.arrayBuffer()).toString('base64')}} : null; } catch { return null; } };
  const out = new Map(), two = L.some(z => z.ref), N = two ? 5 : 8; let bad = 0; for (let i = 0; i < L.length; i += N) { const g = L.slice(i, i + N), ok = (await Promise.all(g.map(async z => ({z, m: await pic(z.u), f: z.ref ? await pic(z.ref) : null})))).filter(q => q.m && (!q.z.ref || q.f)); if (!ok.length) continue;
    const RULE = '有改裝、拆成零件、缺輪胎、玻璃或貼圖破碎、整台沒有材質、車門或引擎蓋打開、玩具或低面數模型、警車與計程車、性能版（M、AMG、RS 等）冒充一般版，都是 false。不確定就 false。只回覆 JSON：{"r":[{"i":編號,"ok":true或false}]}';
    const ASK = off ? '每組有兩張圖：A 是這款車的實車照，B 是車廠官方帳號放出來的照片。逐組比對頭燈、水箱護罩、保險桿、車窗線條與車身比例。ok＝B 看得到整台車、是主角，而且和 A 是同一款車、同一個世代。只有局部、內裝、多台不同的車、活動或人物為主、不同世代，都是 false。' : two ? '每組有兩張圖：A 是這款車的實車照，B 是網友做的 3D 模型。逐組比對頭燈、水箱護罩、保險桿、車窗線條與車身比例。ok＝B 和 A 是同一款車、同一個世代（同世代的小改款可以），而且 B 是一台完整的原廠車。名稱相近但不同世代、不同市場長得不一樣的，都是 false。' : '每張圖前面有編號與宣稱的車款。逐張判斷：ok＝畫面是一台完整的量產車、原廠外觀，而且就是宣稱的車款與世代；內裝照只要是同款內裝就算 ok。';
    let o; try { o = await ai([{text: ASK + RULE}, ...ok.flatMap((q, j) => q.f ? [{text: `[${j}] ${q.z.n}，A：`}, q.f, {text: 'B：'}, q.m] : [{text: `[${j}] ${q.z.n}`}, q.m])]); bad = 0; } catch (e) { if (/429|額度/.test(e.message) || ++bad > 2) { out.stop = 1; log((/429/.test(e.message) ? 'AI 看圖的免費額度用完' : 'AI 看圖沒有回應（' + e.message.slice(0, 90) + '）') + '，剩下的下次再看。'); break; } await sleep(+(E.CAR_WAIT || 1000) * 20); continue; }
    for (const r of Array.isArray(o.r) ? o.r : []) if (ok[r.i]) out.set(ok[r.i].z.id, r.ok === true); await sleep(+(E.CAR_WAIT || 1000) * 7); }
  return out;
}
export async function gallery(D, V0, ROOT, S, get, ai, log) {
  const L = load(ROOT), ALL = rows(D, V0), live = new Set(ALL.map(a => a.k)), at = a => L.of(a.b)[a.x.m + '|' + a.x.g], W = +(E.CAR_WAIT2 || 250), api = async o => { for (let i = 0; ; i++) { const J = JSON.parse(await get(COMMONS + '?' + new URLSearchParams({format: 'json', formatversion: '2', ...o}), {headers: {accept: 'application/json'}}, 3)); if (!J.error) { await sleep(W); return J; } if (i > 3 || !/busy|rate|lag|readonly/i.test(J.error.code)) throw new Error(J.error.info || J.error.code); await sleep(+(E.CAR_WAIT || 1000) * 20 * (i + 1)); } };
  for (const k of Object.keys(L.I)) if (!live.has(k)) { const [b, m, g] = k.split('|'); if (!D.CAT[b]) continue; delete L.of(b)[m + '|' + g]; delete L.I[k]; }
  /* 英文車名：App 裡自己找 3D 時要用 */
  for (const a of ALL) (L.of(a.b)[a.x.m + '|' + a.x.g] ||= {}).q = a.N.slice(0, 2);
  let np = 0, n3 = 0, gone = 0;
  /* 人工確認過不對的，已經收進來的也拿掉；同品牌用過的照片，不再給別款用 */
  const file = u => decodeURIComponent(u.split('/').pop()).replace(/_/g, ' '), ban = (k, u) => SKIPM['*']?.includes(u.slice(0, 8)) || SKIPM[k]?.includes(u.slice(0, 8)), used = new Map();
  for (const a of ALL) { const o = at(a); if (!o) continue; if (o.m && ban(a.k, o.m[0])) delete o.m; if (o.p) { o.p = o.p.filter(z => !SKIPF.has(a.k + ' ' + file(z[1]))); if (!o.p.some(z => z[0] === 'f')) delete o.p; else for (const z of o.p) used.set(a.b + ' ' + z[1].replace('!', ''), a.k); } }
  /* 人工看過、指定要用的 3D 與車廠官方照片 */
  for (const a of ALL) { if (PICK3[a.k] && !S.x3?.includes(PICK3[a.k][0].slice(0, 8))) L.of(a.b)[a.x.m + '|' + a.x.g].m = PICK3[a.k]; if (OFF0[a.k]) L.of(a.b)[a.x.m + '|' + a.x.g].o = OFF0[a.k]; }
  /* 1. 還沒有照片的車款，輪流補 */
  try { const need = ALL.filter(a => !at(a)?.p?.length), from = (S.lp || 0) % Math.max(1, need.length), T = [...need.slice(from), ...need.slice(0, from)].slice(0, +(E.CAR_LP || 160)), pick = []; S.lp = from + T.length;
    for (const [ti, a] of T.entries()) try { let c = []; for (const q of [a.cd[0] && `"${a.B}" "${a.cd[0]}"`, a.u2[0] && `"${a.N[0]}" "${a.u2[0]}"`, ...a.N.slice(0, 3).map(n => `"${n}"`)].filter(Boolean)) { const J = await api({action: 'query', list: 'search', srnamespace: '14', srlimit: '30', srsearch: q}); if ((c = cats(a, (J.query?.search || []).map(z => z.title.replace(/^[^:]+:/, '')))).length) break; } if (!c.length) continue;
      const F = []; for (const z of c) { const J = await api({action: 'query', list: 'categorymembers', cmtitle: 'Category:' + z, cmtype: 'file', cmlimit: '500'}); F.push(...(J.query?.categorymembers || []).map(z2 => z2.title.replace(/^[^:]+:/, ''))); } const alt = sel(a, F).alt; if (!alt.length) continue;
      const K = await api({action: 'query', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '960', iiextmetadatafilter: 'Artist|LicenseShortName', titles: alt.map(f => 'File:' + f).join('|')}), I = new Map((K.query?.pages || []).filter(p => p.imageinfo?.[0]?.thumburl).map(p => { const u = p.imageinfo[0]; return [p.title.replace(/^[^:]+:/, ''), {w: u.width, h: u.height, u: thin(u.thumburl), a: String(u.extmetadata?.Artist?.value || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 50), l: u.extmetadata?.LicenseShortName?.value || ''}]; }));
      const R = sel(a, F, I).R.filter(o => !used.has(a.b + ' ' + I.get(o.f).u)); if (R.some(o => o.v === 'f')) { for (const o of R) used.set(a.b + ' ' + I.get(o.f).u, a.k); pick.push([a, R.map(o => { const z = I.get(o.f); return [o.v, z.u, z.a, z.l]; })]); } } catch (e) { S.lp = from + ti; log('照片補充中斷，下次接著做：' + e.message); break; }
    let V = null; if (ai && pick.length) V = await look(ai, pick.flatMap(([a, p]) => p.map((z, i) => ({id: a.k + '#' + i, n: `${a.N[0]} ${a.cd[0] || a.x.y1 + '–' + a.x.y2}${z[0] === 'i' ? ' 內裝' : ''}`, u: UPL + z[1] + '/330px-' + z[1].split('/').pop()}))), log); if (V?.stop) S.lp = from;
    for (const [a, p] of pick) { const q = V ? p.filter((_, i) => V.get(a.k + '#' + i)) : p; if (!q.some(z => z[0] === 'f')) continue; Object.assign(L.of(a.b)[a.x.m + '|' + a.x.g] ||= {}, {p: q, ...(V ? {k: 1} : {})}); np++; } } catch (e) { log('照片補充中斷，下次接著做：' + e.message); }
  /* 2. 3D：新模型一定要看過縮圖才收，所以沒有金鑰時不加 */
  if (ai) try { const nof = path.join(L.dir, 'no.json'); let NO = {}; try { NO = JSON.parse(fs.readFileSync(nof, 'utf8')); } catch {} const no = (k, u) => ban(k, u) || NO[k]?.includes(u.slice(0, 8)), need = ALL.filter(a => !at(a)?.m && at(a)?.p?.length), Q = [...new Set(need.map(a => a.N[0]))], from = (S.l3 || 0) % Math.max(1, Q.length), T = [...Q.slice(from), ...Q.slice(0, from)].slice(0, +(E.CAR_L3 || (Object.values(L.I).filter(z => z[1]).length < 300 ? 450 : 120))), P = new Map(); let k = 0;
    for (const q of T) { let J; try { J = JSON.parse(await get(SKF + 'search?' + new URLSearchParams({type: 'models', count: '24', categories: 'cars-vehicles', q}), {}, 1)); } catch (e) { if (e.status === 429) { log('3D 搜尋達到對方的次數上限，下次接著找。'); break; } throw e; } k++;
      for (const m of J.results || []) P.set(m.uid, {uid: m.uid, name: m.name, f: m.faceCount, v: m.viewCount, k: m.likeCount, x: m.isAgeRestricted, g: (m.tags || []).map(z => z.name).join(' '), u: m.user?.displayName || m.user?.username || '', un: m.user?.username || '', l: m.license?.label || '', th: (m.thumbnails?.images || []).find(z => z.width === 720)?.url || m.thumbnails?.images?.[0]?.url, z: m.archives?.glb?.size || 0}); await sleep(+(E.CAR_WAIT3 || 1700)); }
    S.l3 = from + k; const C = need.map(a => { const b = [...P.values()].map(r => [no(a.k, r.uid) ? 0 : rate3d(a, r), r]).filter(z => z[0] >= 45).sort((p, q) => q[0] - p[0])[0]; return b && [a, b[1]]; }).filter(Boolean);
    if (C.length) { const V = await look(ai, C.map(([a, r]) => ({id: a.k, n: `${a.N[0]} ${a.cd[0] || a.x.y1 + '–' + a.x.y2}`, u: r.th, ref: UPL + at(a).p[0][1].replace('!', '') + '/330px-' + at(a).p[0][1].split('/').pop()})), log); if (V.stop) S.l3 = from; for (const [a, r] of C) if (V.get(a.k) === false) (NO[a.k] ||= []).push(r.uid.slice(0, 8)); else if (V.get(a.k)) { (L.of(a.b)[a.x.m + '|' + a.x.g] ||= {}).m = [r.uid, r.name.slice(0, 60), r.u.slice(0, 40), r.l, Math.round(r.z / 1e6)]; n3++; } fs.mkdirSync(L.dir, {recursive: true}); fs.writeFileSync(nof, JSON.stringify(NO) + '\n'); } } catch (e) { log('3D 搜尋沒有完成，下次接著做：' + e.message); }
  /* 3. 已收錄的 3D 有沒有下架，輪流檢查 */
  try { const H = Object.keys(L.I).filter(k => L.I[k][1]), from = (S.lc || 0) % Math.max(1, H.length), T = [...H.slice(from), ...H.slice(0, from)].slice(0, +(E.CAR_LC || 80)); let k = 0, dn = 0; for (const key of T) { const [b, m, g] = key.split('|'), z = L.of(b)[m + '|' + g]; try { if (z?.m) { await get(SKF + 'models/' + z.m[0], {}, 1); dn = 0; } } catch (e) { if (e.status === 429) break; if (e.status === 404 || e.status === 410) dn = 0; else if (++dn > 4) { log('3D 網站沒有回應，下次再檢查。'); break; } if (e.status === 404 || e.status === 410) { (S.x3 = (S.x3 || []).filter(q => q !== z.m[0].slice(0, 8))).push(z.m[0].slice(0, 8)); delete z.m; gone++; } } k++; await sleep(+(E.CAR_WAIT3 || 1700)); } S.lc = from + k; } catch (e) { log('3D 檢查沒有完成：' + e.message); }
  /* 4. 舊的照片也輪流給 AI 看，不對的拿掉；看過的記起來 */
  let ng = 0, sn = 0; if (ai) try { const T = ALL.filter(a => at(a)?.p?.length && !at(a).k).slice(0, +(E.CAR_LK || 60)); if (T.length) { const V = await look(ai, T.flatMap(a => at(a).p.map((z, i) => ({id: a.k + '#' + i, n: `${a.N[0]} ${a.cd[0] || a.u2[0] || a.x.y1 + '–' + a.x.y2}${z[0] === 'i' ? ' 內裝' : ''}`, u: UPL + z[1].replace('!', '') + '/330px-' + z[1].split('/').pop()}))), log);
    for (const a of T) { const o = at(a), r = o.p.map((_, i) => V.get(a.k + '#' + i)); if (r.every(z => z === undefined)) continue; sn += r.length; const keep = o.p.filter((_, i) => r[i] !== false); ng += o.p.length - keep.length; if (keep.some(z => z[0] === 'f')) { o.p = keep; o.k = 1; } else delete o.p; } } } catch (e) { log('照片複查沒有完成：' + e.message); }
  /* 5. 車廠官方帳號用創用 CC 授權放在 Flickr 的照片，透過 Openverse 找。免費查詢一天只有 10 次，所以一個車名只查一次、同名的各世代一起用，找過的兩個月後再找。
     車名要放 title：放 q 的話 creator 會被忽略，回來的都是一般人拍的 */
  let no2 = 0; if (ai) try { const OX = S.ox ||= {}, OC = S.oc ||= {}, day = Math.floor(Date.now() / 864e5), nm = a => flat(a.N[0].replace(a.B, '')).trim(), G = new Map(); for (const k in OX) if (k.split('|').length > 2) delete OX[k];
    for (const a of ALL) if (OFFB[a.B] && a.b === a.B && at(a)?.p?.length && !at(a).o && nm(a)) { const k = a.B + '|' + nm(a); if (!(day - OX[k] < 60)) G.set(k, [...G.get(k) || [], a]); }
    const ok17 = A => A.some(a => a.x.y1 < 2017) ? 0 : 1;   // 這些帳號的照片多半是 2010 到 2017 年
    for (const [k, A] of [...G].sort(([, p], [, q]) => ok17(p) - ok17(q) || Math.max(...q.map(a => a.x.y2)) - Math.max(...p.map(a => a.x.y2))).slice(0, +(E.CAR_LO || 9))) { const [c, okc] = OFFB[A[0].B]; let J; try { J = JSON.parse(await get(OPV + '?' + new URLSearchParams({title: k.split('|')[1], creator: c, source: 'flickr', page_size: '20'}), {}, 1)); } catch (e) { if (e.status === 429) { log('官方照片今天的免費查詢次數用完，下次接著找。'); break; } throw e; }
      OX[k] = day; for (const a of A) { const F = new Map(); for (const z of J.results || []) { const n = flat(z.title); if (!okc.test(z.creator) || !/^by/.test(z.license || '') || !/^https:\/\/live\.staticflickr\.com\/.+_b\.jpg$/.test(z.url || '') || z.width < 1000 || z.width < z.height || !tokens(a.N[0], a.B).every(t => t.test(n)) || yearOK(a.x, n, a.lo) < (A.length > 1 ? 1 : 0) || NOF.test(n) || a.sup.some(s => has(n, s))) continue; F.set(z.url, ['f', z.url, z.creator, `CC ${z.license.toUpperCase()} ${z.license_version || ''}`.trim()]); } if (F.size) OC[a.k] = [...F.values()].slice(0, 6); } await sleep(+(E.CAR_WAIT3 || 1700) * 2); }
    /* 找到的先記著，AI 額度用完就下次再比對，不必重查 */
    for (const k in OC) if (!OFFB[k.split('|')[0]]) delete OC[k];   // 大陸版的同名車外觀常常不一樣，不自動配
    const pick = ALL.filter(a => OC[a.k] && at(a)?.p?.length && !at(a).o).map(a => [a, OC[a.k]]).slice(0, 25);
    if (pick.length) { const V = await look(ai, pick.flatMap(([a, p]) => p.map((z, i) => ({id: a.k + '#' + i, n: `${a.N[0]} ${a.cd[0] || a.x.y1 + '–' + a.x.y2}`, u: z[1].replace('_b.jpg', '_n.jpg').replace('https://live.staticflickr.com', E.CAR_FLK || 'https://live.staticflickr.com'), ref: UPL + at(a).p[0][1].replace('!', '') + '/330px-' + at(a).p[0][1].split('/').pop()}))), log, 1); for (const [a, p] of pick) { if (p.some((_, i) => !V.has(a.k + '#' + i))) continue; delete OC[a.k]; const q = p.filter((_, i) => V.get(a.k + '#' + i)).slice(0, 4); if (q.length) { at(a).o = q; no2++; } } } if (no2) log(`車廠官方照片：這次新增 ${no2} 款。`); } catch (e) { log('官方照片沒有找完，下次接著找：' + e.message); }
  if (sn) log(`照片複查：看了 ${sn} 張，拿掉 ${ng} 張不符的。`);
  store(L); const n = Object.values(L.I); log(`看車資料：照片 ${n.filter(z => z[0]).length} 個世代（這次新增 ${np}），3D ${n.filter(z => z[1]).length} 個（新增 ${n3}、移除下架 ${gone}）。`); return {np, n3, gone};
}
