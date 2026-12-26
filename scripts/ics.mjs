// 產生通用的行事曆檔（ics/）。iPhone 主畫面 App 只能開網路上的行事曆檔，
// 所以把每個日期各做一份，檔案裡沒有任何個人資料，App 只是挑對應日期的那一份來開。
import {mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync, existsSync} from 'node:fs';
const D = 'ics', T = process.env.ICS_DAY || new Date(Date.now() + 288e5).toISOString().slice(0, 10), Y = +T.slice(0, 4);
const p2 = n => String(n).padStart(2, '0'), len = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate(), iso = d => d.toISOString().slice(0, 10), z = s => s.replace(/-/g, '');
const at = (y, m, d) => `${y}-${p2(m)}-${p2(Math.min(d, len(y, m)))}`, plus = (s, n) => iso(new Date(Date.parse(s) + n * 864e5));
const mo = (s, n) => { const [y, m, d] = s.split('-').map(Number), k = m - 1 + n; return at(y + Math.floor(k / 12), k % 12 + 1, d); };
const fold = l => { let o = '', n = 0; for (const c of l) { const k = Buffer.byteLength(c); if (n + k > 73) { o += '\r\n '; n = 1; } o += c; n += k; } return o; };
const esc = s => s.replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1');
const ev = (uid, d, n, t, yearly) => ['BEGIN:VEVENT', `UID:${uid}@car-care`, 'DTSTAMP:20260101T000000Z', `DTSTART;VALUE=DATE:${z(d)}`, `DTEND;VALUE=DATE:${z(plus(d, 1))}`, 'SUMMARY:' + esc(n), 'DESCRIPTION:' + esc(t), ...(yearly ? ['RRULE:FREQ=YEARLY'] : []), 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(n), 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT'];
const cal = a => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//car-care//TW', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...a.flat(), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
const next = (m, d) => { const a = at(Y, m, d); return a > T ? a : at(Y + 1, m, d); }, md = s => +s.slice(5, 7) + '/' + +s.slice(8);
const F = new Map(), INS = '帶行照，強制險要還有 30 天以上。';
for (let m = 1; m <= 12; m++) for (let d = 1; d <= len(2028, m); d++) {
  const k = p2(m) + p2(d), a = next(m, d), w = s => `指定檢驗日 ${md(s)}，前後一個月內都能驗。${INS}`;
  F.set(`v12-${k}`, cal([ev('v12-' + k, a, '驗車', w(a), 1)]));
  // 每半年一次：拆成兩個每年重複的日期，月底的日子才不會被跳過
  const b = mo(a, 6), c = mo(a, -6), q = c > T ? c : b;
  F.set(`v6-${k}`, cal([ev('v6-' + k, a, '驗車', w(a), 1), ev('v6b-' + k, q, '驗車', w(q), 1)]));
  // 強制險：到期前 14 天提醒
  let e = a, r = plus(e, -14); if (r <= T) { e = at(+e.slice(0, 4) + 1, m, d); r = plus(e, -14); }
  F.set(`i-${k}`, cal([ev('i-' + k, r, '強制險續保', `${md(e)} 到期，記得先續保。`, 1)]));
}
F.set('tax', cal([ev('tax', next(4, 10), '繳牌照稅', '4/30 前要繳。', 1)]));
F.set('road', cal([ev('road', next(7, 10), '繳公路養管費', '7/31 前要繳。就是以前的汽車燃料使用費。', 1)]));
for (let i = 0; i < 48; i++) {
  const s = mo(T.slice(0, 8) + '01', i), k = s.slice(0, 7).replace('-', ''), d = i ? s : plus(T, 1).slice(0, 7) === s.slice(0, 7) ? plus(T, 1) : T;
  F.set(`m-${k}`, cal([ev('m-' + k, d, '愛車保養', '打開愛車庫看有哪些項目到了。')]));
  F.set(`oil-${k}`, cal([ev('oil-' + k, d, '換機油', '差不多該換機油了，打開愛車庫看里程。')]));
}
mkdirSync(D, {recursive: true}); let n = 0;
for (const f of readdirSync(D)) if (!F.has(f.replace(/\.ics$/, ''))) rmSync(`${D}/${f}`);
for (const [k, v] of F) { const f = `${D}/${k}.ics`; if (existsSync(f) && readFileSync(f, 'utf8') === v) continue; writeFileSync(f, v); n++; }
console.log(`行事曆檔 ${F.size} 個，更新 ${n} 個`);
