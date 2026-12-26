// 抓台灣中油公開牌價，寫進 oil.json。不需要安裝套件，也不需要金鑰。
//   來源：政府資料開放平臺「中油主產品牌價」，以及同一個服務的歷史牌價（2021 年起）
//   格式：p = [[生效日, 92, 95, 98, 超級柴油], …]，新的在前
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const OUT = path.join(process.env.CAR_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), 'oil.json');
const API = process.env.CAR_CPC || 'https://vipmbr.cpc.com.tw/CPCSTN/ListPriceWebService.asmx/';
const SINCE = '2021-01-01', sleep = ms => new Promise(r => setTimeout(r, ms));
const today = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);

async function get(p) {
  let last;
  for (let i = 0; i < 4; i++) {
    if (i) await sleep(4000 * i);
    try {
      const r = await fetch(API + p, {headers: {'user-agent': 'Mozilla/5.0 (compatible; car-care-updater/1.0)'}, signal: AbortSignal.timeout(40000)});
      if (!r.ok) throw Error('HTTP ' + r.status);
      return await r.text();
    } catch (e) { last = e; }
  }
  throw last;
}
const tag = (s, n) => (new RegExp(`<${n}[^>]*>([^<]*)</${n}>`).exec(s) || [])[1]?.trim() || '';
const ok = n => n > 8 && n < 90;                       // 明顯不合理的數字不收

/* 目前牌價 */
function now(xml) {
  const o = {};
  for (const [, s] of xml.matchAll(/<(?:Table|tbTable)\b[^>]*>([\s\S]*?)<\/(?:Table|tbTable)>/g)) {
    const n = tag(s, '產品名稱'), k = {'92無鉛汽油': 1, '95無鉛汽油': 2, '98無鉛汽油': 3, '超級柴油': 4}[n], p = +tag(s, '參考牌價_金額') || +tag(s, '參考牌價');
    if (!k || !ok(p) || !/自用/.test(tag(s, '銷售對象') || '自用')) continue;
    const d = /^(\d{3})(\d\d)(\d\d)$/.exec(tag(s, '牌價生效日期'));
    if (d && !o[k]) { o[k] = p; o.d = `${+d[1] + 1911}-${d[2]}-${d[3]}`; }
  }
  if (!o.d || ![1, 2, 3, 4].every(k => o[k])) throw Error('目前牌價的格式變了');
  return [o.d, o[1], o[2], o[3], o[4]];
}
/* 歷史牌價：四種油品各一份，照生效日併起來 */
async function past() {
  const m = new Map();
  for (let k = 1; k < 5; k++) {
    const x = await get('getCPCMainProdListPrice_Historical?prodid=' + k);
    for (const [, s] of x.matchAll(/<tbTable\b[^>]*>([\s\S]*?)<\/tbTable>/g)) {
      const d = tag(s, '牌價生效時間').slice(0, 10), p = +tag(s, '參考牌價');
      if (d >= SINCE && ok(p)) { if (!m.has(d)) m.set(d, []); m.get(d)[k] = p; }
    }
    await sleep(800);
  }
  return m;
}

let old = {p: []};
try { old = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch {}
const m = new Map(old.p.map(r => [r[0], r])), cur = now(await get('getCPCMainProdListPrice_XML'));
if (old.p.length < 50 || process.env.CAR_FORCE) {
  try {
    const h = [...(await past()).entries()].sort((a, b) => a[0].localeCompare(b[0]));
    let last = [];
    for (const [d, r] of h) { last = [1, 2, 3, 4].map(k => r[k] ?? last[k - 1]); if (last.every(ok)) m.set(d, [d, ...last]); }
    console.log('歷史牌價', h.length, '筆');
  } catch (e) { console.log('歷史牌價這次沒抓到：', e.message); }
}
m.set(cur[0], cur);
const p = [...m.values()].filter(r => r[0] <= today()).sort((a, b) => b[0].localeCompare(a[0]));
const same = JSON.stringify(old.p) === JSON.stringify(p);
if (!same) fs.writeFileSync(OUT, JSON.stringify({u: today(), src: '台灣中油公開牌價（政府資料開放授權）', p}));
console.log(same ? '沒有變動' : '已更新', JSON.stringify(p.slice(0, 3)), '共', p.length, '筆');
