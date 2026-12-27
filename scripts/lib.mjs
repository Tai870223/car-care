// 解析用的純函式：維基資訊欄、能源署壓縮檔、大陸召回公告、車名比對
import fs from 'node:fs';
import zlib from 'node:zlib';

/* ── 簡繁 ── */
const ZH = JSON.parse(fs.readFileSync(new URL('./s2t.json', import.meta.url), 'utf8')), pair = s => { const a = [...s], m = new Map(); for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]); return m; }, S2T = pair(ZH.s2t), T2S = pair(ZH.t2s);
export const s2t = s => [...String(s)].map(c => S2T.get(c) || c).join('').replace(/制造/g, '製造').replace(/發動機/g, '引擎').replace(/遠程升級/g, '遠端升級').replace(/軟件/g, '軟體').replace(/程序/g, '程式').replace(/信號/g, '訊號').replace(/制動/g, '煞車').replace(/變速器/g, '變速箱').replace(/網絡/g, '網路').replace(/駕乘/g, '駕駛與乘坐');
export const t2s = s => [...String(s)].map(c => T2S.get(c) || c).join('');

/* ── 維基百科 Infobox automobile ── */
function boxes(w) {
  const R = [];
  for (const m of w.matchAll(/\{\{\s*infobox (?:automobile|electric vehicle)\b/gi)) {
    const i = m.index; let d = 0, j = i; for (; j < w.length; j++) { if (w.startsWith('{{', j)) { d++; j++; } else if (w.startsWith('}}', j)) { d--; j++; if (!d) break; } }
    const s = w.slice(i + 2, j - 1).replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>/gi, '').replace(/<ref[\s\S]*?<\/ref>/gi, ''), F = {}; let k = '', b = 0, c = 0, cur = '';
    const put = () => { const m = /^\s*([a-z_ ]+?)\s*=\s*([\s\S]*)$/i.exec(cur); if (m) F[m[1].toLowerCase()] = m[2].trim(); cur = ''; };
    for (let x = 0; x < s.length; x++) { const t = s.substr(x, 2); if (t === '{{') { b++; cur += t; x++; } else if (t === '}}') { b--; cur += t; x++; } else if (t === '[[') { c++; cur += t; x++; } else if (t === ']]') { c--; cur += t; x++; } else if (s[x] === '|' && !b && !c) put(); else cur += s[x]; }
    put(); R.push(F);
  }
  return R;
}
const plain = s => String(s || '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'''?/g, '').replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ');
const num = x => +String(x).replace(/,/g, '');
/* 一格裡常有好幾個數字（不同車身、年式），全部收集起來 */
const mms = (s, lo, hi) => { const p = plain(s), R = [];
  for (const m of p.matchAll(/(?:cvt|cvrt|convert)\s*\|\s*([\d,.]+)(?:\s*(?:\|\s*(?:[-–]|to|and|or)\s*\||-|–)\s*([\d,.]+))?[^}]*?\|\s*(mm|in|cm)\b/gi)) { const k = m[3].toLowerCase() === 'in' ? 25.4 : m[3].toLowerCase() === 'cm' ? 10 : 1; for (const x of [m[1], m[2]]) if (x) R.push(Math.round(num(x) * k)); }
  for (const m of p.matchAll(/(\d[,.]?\d{3})\s*mm\b/g)) R.push(num(m[1].replace('.', ''))); return R.filter(v => v >= lo && v <= hi); };
const flat = s => plain(s).replace(/\{\{\s*[a-z ]+\|/gi, ' ').replace(/[{}|*]/g, ' ').replace(/\s+/g, ' ').trim();
const BODY = [[/pickup/i, 'pickup'], [/coup[eé]\s*(suv|crossover)|suv\s*coup[eé]|coup[eé]-?style/i, 'suvc'], [/\bsuv\b|crossover|off-road/i, 'suv'], [/mpv|minivan|multi-purpose/i, 'mpv'], [/\bvan\b/i, 'van'], [/liftback|fastback/i, 'fast'], [/sedan|saloon/i, 'sedan'], [/station wagon|estate|shooting brake/i, 'wagon'], [/hatchback/i, 'hatch'], [/roadster|convertible|cabriolet/i, 'conv'], [/coup[eé]/i, 'coupe']];
export function infobox(w) {
  const lead = w.replace(/<ref[^>]*\/>/gi, '').replace(/<ref[\s\S]*?<\/ref>/gi, ''), zh = plain(/\{\{\s*(?:lang-?zh|zh)\b[^}]*?\|\s*(?:[sc]\s*=\s*)?([\u4e00-\u9fff][^|}]*)/i.exec(lead)?.[1] || /\{\{\s*lang\s*\|\s*zh[\w-]*\s*\|\s*([^|}]*[\u4e00-\u9fff][^|}]*)/i.exec(lead)?.[1] || '');
  return boxes(w).map(f => {
    const P = plain(f.production || f.model_years || ''), Ys = [...P.matchAll(/(19[5-9]\d|20[0-4]\d)/g)].map(m => +m[1]), cur = /present|–\s*$|-\s*$|current/i.test(P), E = plain((f.engine || '') + ' ' + (f.motor || '') + ' ' + (f.powertrain || '') + ' ' + (f.battery || '')), cls = plain(f.body_style || '') + ' ' + plain(f.class || ''), Hs = mms(f.height, 900, 3200), Ls = mms(f.length, 2200, 7200), Ws = mms(f.wheelbase, 1500, 4800), H = Hs[0] || 0, L = Ls[0] || 0;
    let b = BODY.find(([r]) => r.test(plain(f.body_style || '')))?.[1] || BODY.find(([r]) => r.test(cls))?.[1] || ''; if (b === 'suv' && L && H / L > .38 && H > 1790) b = 'box'; if (b === 'hatch' && L && L < 3650) b = 'micro'; if (b === 'hatch' && H > 1560) b = 'suv';
    const gas = /petrol|gasoline|diesel|\bcc\b|\d\s*L\b|I3|I4|V6|V8|flat/i.test(plain(f.engine || '')), ph = /plug-?in|phev/i.test(E + cls), ext = /range[- ]extend|erev|extended[- ]range/i.test(E + cls), hy = /hybrid/i.test(E), el = /electric|bev|kwh|synchronous|\bev\b/i.test(E) && !gas;
    return {name: flat(f.name), code: flat(f.model_code || ''), maker: plain(f.manufacturer || ''), y1: Ys[0] || 0, y2: cur ? 9999 : Ys.at(-1) || 0, L, H, WB: Ws[0] || 0, Ls, Hs, Ws, b, img: plain(f.image || '').replace(/^\s*(file|image):/i, '').split('|')[0].trim(), cn: /china/i.test(f.assembly || ''), tw: /taiwan/i.test(f.assembly || ''), kind: el ? 'ev' : ext ? 'erev' : ph ? 'phev' : hy ? 'hv' : /diesel/i.test(E) && !/petrol/i.test(E) ? 'di' : /turbo/i.test(E) ? 'tb' : 'na', cc: +(/(\d[\d,]{2,4})\s*cc/.exec(plain(f.engine || '')) || [])[1]?.replace(/,/g, '') || Math.round(+(/(\d\.\d)\s*L\b/.exec(plain(f.engine || '')) || [])[1] * 1000) || 0, zh: zh.trim()};
  });
}
/* 同一篇條目有好幾代時，用代號或生產年份挑對的那一代 */
export const near = (a, v) => a.length ? a.reduce((m, n) => Math.abs(n - v) < Math.abs(m - v) ? n : m) : 0;
export function pick(B, x, sub) {
  if (B.length > 1) B = B.filter(b => b.Ls?.length || b.Ws?.length || b.Hs?.length);   // 去掉整個車系的總覽欄
  const C = x.g.split(/[／～\s／\/]+/).map(s => s.toLowerCase()).filter(s => /[a-z]*\d/.test(s) && s.length > 1), ov = b => { const a = Math.max(b.y1 || 0, x.y1 - 1), z = Math.min(b.y2 || 9999, x.y2 + 1); return z - a; };
  let best = null, sc = 0;
  for (const b of B) { if (!b.y1 && B.length > 1) continue; const t = (b.name + ' ' + b.code + ' ' + (b.page || '')).toLowerCase(), hit = C.some(c => new RegExp('(?<![a-z0-9])' + c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z0-9])').test(t)), o = ov(b); if (o < 0 && !hit) continue; const off = Math.abs((b.y1 || x.y1) - x.y1), close = off <= 4 && !!(x.d && b.Ls?.length && b.Ws?.length && Math.abs(near(b.Ls, x.d.L) / x.d.L - 1) < .02 && Math.abs(near(b.Ws, x.d.WB) / x.d.WB - 1) < .02), all = !hit && !b.Ls?.length && !b.Ws?.length && (Math.min(b.y2 || 9999, new Date().getFullYear()) - b.y1 > 12 || off > 5); if (all) continue;   // 沒有尺寸又橫跨很多年的，是整個車系的總覽
    const v = (hit ? 100 : 0) + (B.length === 1 ? 5 : 0) + (close ? 12 : 0) + Math.max(0, 20 - off * 4) + Math.min(o, 8); if (v > sc && (hit || off <= 2 || close && o > 0 || B.length === 1 && !sub && o >= 0)) { sc = v; best = b; } }
  return best;
}

/* ── ZIP（能源署開放資料） ── */
export function unzip(buf) {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--; if (e < 0) throw new Error('不是 ZIP'); const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const R = [], dec = b => { try { return new TextDecoder('utf-8', {fatal: true}).decode(b); } catch { return new TextDecoder('big5').decode(b); } };
  for (let i = 0; i < n; i++) { const m = buf.readUInt16LE(p + 10), cs = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42), name = dec(buf.subarray(p + 46, p + 46 + nl)); const h = lo + 30 + buf.readUInt16LE(lo + 26) + buf.readUInt16LE(lo + 28); R.push({name, text: () => dec(m ? zlib.inflateRawSync(buf.subarray(h, h + cs)) : buf.subarray(h, h + cs))}); p += 46 + nl + xl + cl; }
  return R;
}
const csv = l => { const o = []; let c = '', q = false; for (const x of l) { if (x === '"') q = !q; else if (x === ',' && !q) { o.push(c); c = ''; } else c += x; } o.push(c); return o.map(s => s.trim()); };
/* 每列：廠牌、車型、年、電動、小貨車、排氣量、變速箱 */
export function energy(files) {
  const R = [];
  for (const f of files) { const n = f.name.split('/').at(-1); if (!/\.csv$/i.test(n) || /機車|無車型/.test(n)) continue; const y = /(\d{3})年(\d+)月/.exec(n); if (!y) continue; const ev = /電動/.test(n), tr = /小貨車/.test(n);
    for (const l of f.text().split(/\r?\n/)) { const c = csv(l); if (c.length < 6 || !c[0] || !c[1] || /廠\s*牌|核發資料|能效|車\s*型/.test(c[0] + c[1])) continue; const cc = +c.slice(2, 6).find(v => /^\d{3,4}(\.\d+)?$/.test(v)) || 0; R.push({b: c[0].replace(/[（(]註.[)）]/g, '').trim().toUpperCase(), n: c[1], y: +y[1] + 1911, ev, tr, cc: ev ? 0 : cc, t: ev ? '' : c[2]}); } }
  return R;
}
const EB = {'福特六和': ['Ford'], '起亞': ['Kia'], '納智捷': ['Luxgen'], '納智捷(鴻華先進)': ['Luxgen', 'Foxtron'], '鴻華先進(裕隆)': ['Foxtron', 'Luxgen'], '中華': ['中華 CMC', 'Mitsubishi'], '三陽': ['Hyundai'], '南陽': ['Hyundai'], '本田': ['Honda'], '國瑞': ['Toyota'], '日產': ['Nissan'], '臺灣東風小康': ['DFSK'], '中華名爵': ['MG'], '裕隆名爵': ['MG'], '台灣大通': ['MG'], 'MERCEDES-AMG': ['Mercedes-Benz'], 'BMW I': ['BMW'], 'MASERAT': ['Maserati'], 'CITROEN': ['Citroën', 'DS'], 'LAMBORGHINI': ['Lamborghini']};
export const energyBrand = (D, b) => D.CAT[b] && !D.INFO[b].cn ? [b] : EB[b] || Object.keys(D.CAT).filter(k => !D.INFO[k].cn && k.toUpperCase() === b);

/* 環境部車輛審驗清冊：「MERCEDES-BENZ V250 d 1950c.c. A9 5D 小客車」，日期是民國年。貨車、客車、機車、底盤不算 */
const NB = [[/國瑞/, 'Toyota'], [/裕隆日產|裕隆汽車/, 'Nissan'], [/福特六和/, 'Ford'], [/台灣本田|臺灣本田/, 'Honda'], [/三陽|南陽/, 'Hyundai'], [/納智捷/, 'Luxgen'], [/鴻華/, 'Foxtron'], [/中華汽車/, '中華 CMC']];
const fold = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[-\s]+/g, ' ').trim();
export function noise(D, list) {
  const B = Object.keys(D.CAT).filter(k => !D.INFO[k].cn).map(k => [fold(k), k]).concat([['MERCEDES AMG', 'Mercedes-Benz'], ['BENZ', 'Mercedes-Benz'], ['VW', 'Volkswagen'], ['LANDROVER', 'Land Rover'], ['RANGE ROVER', 'Land Rover'], ['CMC', '中華 CMC'], ['中華', '中華 CMC'], ['三菱', 'Mitsubishi'], ['納智捷', 'Luxgen'], ['國瑞', 'Toyota'], ['福特', 'Ford'], ['本田', 'Honda'], ['日產', 'Nissan'], ['現代', 'Hyundai'], ['起亞', 'Kia']]).sort((a, b) => b[0].length - a[0].length), R = [];
  for (const r of list) {
    const raw = String(r.vehiclemodel || '').replace(/\s+/g, ' ').trim(), y = /^(\d{2,3})\D/.exec(String(r.approveddate || ''));
    if (!raw || !y || /大貨車|曳引車|大客車|底盤|機車|消防|拖車|AMBULANCE|救護/i.test(raw)) continue;
    const s = raw.replace(/\s*\d{3,5}(\.\d+)?\s*c\.?\s*c\b.*$/i, '').trim(), f = fold(s), h = B.find(([k]) => f === k || f.startsWith(k + ' ')), b = h?.[1] || NB.find(([x]) => x.test(r.applicant || ''))?.[1];
    if (b && D.CAT[b]) R.push({b, n: h ? s.split(/[-\s]+/).slice(h[0].split(' ').length).join(' ') || s : s, y: +y[1] + 1911, ev: false, tr: /小貨車/.test(raw), cc: Math.round(+r.enginecapacity_value || 0), t: ''});
  }
  return R;
}

/* ── 大陸市場監管總局召回 ── */
const FIRM = [[/比亚迪/, ['比亞迪', '騰勢', '方程豹', '仰望']], [/一汽-?大众|一汽大众/, ['一汽大眾', '捷達品牌', '奧迪國產']], [/上汽大众/, ['上汽大眾', '斯柯達國產', '奧迪國產']], [/大众.*安徽/, ['大眾安徽']], [/华晨宝马|宝马（中国）|宝马/, ['華晨寶馬']], [/奔驰/, ['北京奔馳']], [/广汽丰田/, ['廣汽豐田']], [/一汽丰田|天津一汽/, ['一汽豐田']], [/广汽本田/, ['廣汽本田']], [/东风本田/, ['東風本田']], [/东风汽车有限公司|东风日产|日产/, ['東風日產', '啟辰', '鄭州日產']], [/通用/, ['別克', '雪佛蘭', '凱迪拉克', '五菱', '寶駿']], [/福特|林肯/, ['長安福特', '林肯']], [/马自达/, ['馬自達國產']], [/现代/, ['北京現代']], [/起亚/, ['起亞']], [/沃尔沃/, ['沃爾沃亞太']], [/吉利|极氪|领克/, ['吉利', '吉利銀河', '幾何', '領克', '極氪', '睿藍', '吉利雷達']], [/奇瑞/, ['奇瑞', '星途', '捷途', 'iCAR', '捷豹路虎國產', '智界']], [/长安/, ['長安', '深藍', '阿維塔']], [/阿维塔/, ['阿維塔']], [/长城/, ['哈弗', '長城', '坦克', '魏牌', '歐拉']], [/广汽|埃安/, ['傳祺', '埃安', '昊鉑']], [/上海汽车|上汽/, ['榮威', '名爵', '飛凡', '智己', '上汽大通', '尚界']], [/一汽/, ['紅旗', '奔騰']], [/东风|岚图|猛士/, ['嵐圖', '猛士', '東風風神', '東風風行', '東風奕派／納米', '東風風光']], [/北京汽车|北汽/, ['北京', '極狐', '享界']], [/江淮/, ['江淮', '尊界']], [/赛力斯/, ['問界', '藍電']], [/理想/, ['理想']], [/蔚来/, ['蔚來', '樂道', '螢火蟲']], [/小鹏/, ['小鵬']], [/小米/, ['小米']], [/零跑/, ['零跑']], [/哪吒|合众/, ['哪吒']], [/特斯拉/, ['特斯拉']], [/斯泰兰蒂斯|克莱斯勒|菲亚特/, ['Jeep 國產', '菲亞特國產']], [/标致|雪铁龙|神龙/, ['東風標致', '東風雪鐵龍', 'DS 國產']], [/捷豹路虎/, ['捷豹路虎國產']]];
const nz = s => t2s(String(s)).toLowerCase().replace(/[\s·・\-—–]/g, '');
export function cnList(h) {
  const R = new Map(); for (const m of h.matchAll(/<a\b[^>]*href="([^"]*\/art\/20\d\d\/art_[0-9a-f]+\.html)[^"]*"[^>]*>([\s\S]*?)<\/a>/gi)) { const t = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, '').trim() || (/title="([^"]+)"/.exec(m[0]) || [])[1] || '', d = /(20\d\d)[-\/.](\d{1,2})[-\/.](\d{1,2})/.exec(h.slice(m.index, m.index + m[0].length + 200)); if (/召回/.test(t) && !R.has(m[1])) R.set(m[1], {u: m[1], t, d: d ? [d[1], d[2].padStart(2, '0'), d[3].padStart(2, '0')].join('-') : ''}); }
  return [...R.values()];
}
const CPART = [[/动力电池|电池包|高压电池/, 'hvbat'], [/拉手|车门|门锁|尾门/, 'door'], [/驾驶辅助|巡航|领航|摄像|雷达|显示|仪表/, 'sens'], [/气囊/, ''], [/制动|刹车/, 'caliper'], [/转向/, 'steer'], [/悬架|摆臂|限位垫|减振/, 'arm'], [/空调/, 'blow'], [/线束/, 'hvc'], [/燃油/, 'hpfp'], [/变速/, 'mech'], [/发动机|增程/, 'ring'], [/电机|逆变/, 'inv'], [/充电/, 'iccu'], [/安全带|座椅/, ''], [/车轮|轮毂/, 'bear'], [/灯/, 'light'], [/天窗|玻璃/, 'glass']];
export function cnRecall(D, title, body, date) {
  const firm = FIRM.filter(([r]) => r.test(title)).flatMap(([, b]) => b).filter(b => D.CAT[b]), s = body.replace(/\s+/g, ''), out = [];
  const why = /本次召回范围内(?:的)?(?:部分)?车辆[，,]?(.{8,220}?)(?:[，,]?存在安全隐患)/.exec(s)?.[1] || '', P = CPART.find(([r]) => r.test(why)), id0 = /召回编号[：:]?(S\d{4}M\d{4}[A-Z])/.exec(s)?.[1] || '';
  const seg = [...s.matchAll(/(20\d\d)年(\d{1,2})月\d{1,2}日(?:至|到|起至)?(?:(20\d\d)年(\d{1,2})月\d{1,2}日)?(?:期间)?(?:内)?(?:生产)?的([^；;。]{2,80}?)(?:汽车|车辆|车型|汽車)?[，,]?共计([\d,]+)(?:辆|台)/g)], by = new Map();
  for (const m of seg) { const nm = nz(m[5]); let done = false; for (const b of firm) { const M = [...new Set(D.CAT[b].map(x => x.m))].map(x => ({x, k: x.split('／').map(n => nz(n).replace(/长轴|三厢|国产/g, '')).filter(k => k.length > 1 || /[\u4e00-\u9fff]/.test(k))})).sort((a, c) => Math.max(...c.k.map(k => k.length), 0) - Math.max(...a.k.map(k => k.length), 0)); let t = nm; const hit = []; for (const {x, k} of M) for (const n of k) { const i = t.indexOf(n); if (i >= 0 && !(/[a-z0-9]$/.test(n) && /[a-z0-9]/.test(t[i + n.length] || '')) && !(/^[a-z0-9]/.test(n) && /[a-z0-9]/.test(t[i - 1] || ''))) { hit.push(x); t = t.slice(0, i) + '#'.repeat(n.length) + t.slice(i + n.length); break; } } if (!hit.length) continue; done = true; const o = by.get(b) || {m: new Set(), a: '9999/99', z: '', n: 0}; hit.forEach(x => o.m.add(x)); const a = m[1] + '/' + m[2].padStart(2, '0'), z = m[3] ? m[3] + '/' + m[4].padStart(2, '0') : a; if (a < o.a) o.a = a; if (z > o.z) o.z = z; o.n += +m[6].replace(/,/g, ''); by.set(b, o); } if (!done) continue; }
  for (const [b, o] of by) { let w = s2t(why).replace(/^[由因]於?/, ''); if (w.length > 110) w = w.slice(0, 108) + '…'; out.push({id: (id0 || 'CN' + date) + (by.size > 1 ? '-' + b : ''), cn: 1, date, brand: b, m: [...o.m], t: s2t(P ? why.match(P[0])[0] : '安全性') + '召回', p: P?.[1] || '', y1: +o.a.slice(0, 4), y2: +o.z.slice(0, 4), span: o.a + ' – ' + o.z, n: o.n, why: w ? w + '。' : ''}); }
  return out;
}
