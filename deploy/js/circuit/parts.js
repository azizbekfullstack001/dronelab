// Sxema laboratoriyasi: elektron komponentlar kutubxonasi.
// Har bir qism: pinlar (10 px qadam = 2.54 mm), SVG ko'rinishi, elektr modeli (stamp) va simulyatsiyadan keyingi xatti-harakati (after).
import * as ART from './art.js';
import { EXTRA_PARTS } from './parts_extra.js';
import { MORE_PARTS } from './parts_more.js';
import { IC_PARTS } from './parts_ic.js';
import { fmtSI } from './units.js';
const R = (x, y, w, h, f, rx = 0, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex}/>`;
const C = (cx, cy, r, f, ex = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${ex}/>`;
const T = (x, y, s, txt, f = '#fff', ex = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" ${ex}>${txt}</text>`;
const Ln = (x1, y1, x2, y2, s = '#b9bec5', w = 1.8, ex = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`;
const P = (d, f = 'none', s = 'none', w = 1, ex = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${ex}/>`;
const mid = 'text-anchor="middle"';
const smoke = (x, y) => `<g class="smoke">${C(x, y, 5, '#666', 'opacity=".55"')}${C(x + 5, y - 8, 7, '#777', 'opacity=".4"')}${C(x - 3, y - 17, 9, '#888', 'opacity=".25"')}</g>`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mA = i => (Math.abs(i) * 1000).toFixed(1) + ' mA';
const fV = v => (isFinite(v) ? v.toFixed(2) : '—') + ' V';

export const LED_COLORS = {
  red: { name: 'Qizil', hex: '#ff2b2b', body: '#d81e1e', von: 1.75, rs: 8 },
  green: { name: 'Yashil', hex: '#2bff5a', body: '#16a34a', von: 1.95, rs: 10 },
  yellow: { name: 'Sariq', hex: '#ffe23b', body: '#eab308', von: 1.85, rs: 10 },
  blue: { name: "Ko'k", hex: '#3b8bff', body: '#2563eb', von: 2.8, rs: 15 },
  white: { name: 'Oq', hex: '#ffffff', body: '#e5e7eb', von: 2.9, rs: 15 }
};
const BAND = ['#111', '#7b3f00', '#d00', '#ff7b00', '#ffd400', '#0a0', '#00f', '#8a2be2', '#888', '#fff'];
export function fmtOhm(r) { return r >= 1e6 ? +(r / 1e6).toFixed(2) + ' MΩ' : r >= 1000 ? +(r / 1000).toFixed(2) + ' kΩ' : r + ' Ω'; }
function bands(r) {
  const e = Math.floor(Math.log10(r)) - 1, d = Math.round(r / 10 ** e);
  return [Math.floor(d / 10), d % 10, e].map(k => BAND[clamp(k, 0, 9)]);
}

// ---------- Arduino UNO ----------
const UNO_TOP1 = ['SCL', 'SDA', 'AREF', 'GND2', 'D13', 'D12', 'D11', 'D10', 'D9', 'D8'];
const UNO_TOP2 = ['D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'D1', 'D0'];
const UNO_PWR = ['IOREF', 'RESET', '3V3', '5V', 'GND', 'GND1', 'VIN'];
const UNO_AN = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
const UNO_PINS = [
  ...UNO_TOP1.map((n, i) => ({ n, x: 70 + i * 10, y: 10 })), ...UNO_TOP2.map((n, i) => ({ n, x: 180 + i * 10, y: 10 })),
  ...UNO_PWR.map((n, i) => ({ n, x: 90 + i * 10, y: 200 })), ...UNO_AN.map((n, i) => ({ n, x: 170 + i * 10, y: 200 }))
].map(p => ({ ...p, socket: true, gnd: /^GND/.test(p.n) ? 1 : 0, label: pinLabel(p.n) }));
function pinLabel(n) {
  if (/^D\d/.test(n)) { const k = +n.slice(1); return `D${k}` + ([3, 5, 6, 9, 10, 11].includes(k) ? ' (PWM ~)' : '') + (k < 2 ? ' (Serial ' + (k ? 'TX' : 'RX') + ')' : '') + (k === 13 ? ' (L LED)' : ''); }
  if (/^GND/.test(n)) return 'GND (minus, 0 V)';
  return { '5V': '5V (quvvat chiqishi)', '3V3': '3.3V', VIN: 'VIN (tashqi quvvat kirishi)', A4: 'A4 / SDA (I2C)', A5: 'A5 / SCL (I2C)', SDA: 'SDA (= A4)', SCL: 'SCL (= A5)', RESET: 'RESET', IOREF: 'IOREF', AREF: 'AREF' }[n] || n;
}
export const unoPinName = n => n < 14 ? 'D' + n : 'A' + (n - 14);
let unoBody = null;
function drawUno() {
  if (unoBody) return unoBody;
  let s = R(0, 0, 270, 210, '#0d8a90', 10, 'stroke="#076a6f" stroke-width="2"');
  s += [[14, 160], [256, 30], [256, 182], [96, 16]].map(([x, y]) => C(x, y, 5, '#f4f1e8', 'stroke="#c7c2b3"')).join('');
  s += R(-16, 28, 50, 44, '#c7ccd2', 3, 'stroke="#8e959d"') + R(-12, 36, 30, 28, '#9aa1a9', 2);
  s += R(-10, 150, 44, 40, '#1d1d1f', 4) + C(6, 170, 8, '#333');
  s += R(64, 3, 102, 14, '#161616', 2) + R(174, 3, 82, 14, '#161616', 2) + R(84, 193, 72, 14, '#161616', 2) + R(164, 193, 62, 14, '#161616', 2);
  for (const p of UNO_PINS) s += R(p.x - 2.5, p.y - 2.5, 5, 5, '#000');
  const short = n => n.replace(/^D/, '').replace(/^GND\d?/, 'GND').replace('IOREF', 'IORF');
  for (const p of UNO_PINS) {
    const top = p.y < 100;
    s += T(p.x, top ? 24 : 189, 5.2, short(p.n), '#e9f7f7', `${mid} transform="rotate(-90 ${p.x} ${top ? 24 : 189})" dominant-baseline="middle" text-anchor="${top ? 'end' : 'start'}"`);
  }
  s += T(150, 47, 7, 'DIGITAL (PWM ~)', '#e9f7f7', mid) + T(196, 166, 7, 'ANALOG IN', '#e9f7f7', mid) + T(120, 166, 7, 'POWER', '#e9f7f7', mid);
  s += R(14, 8, 20, 20, '#d9d9d9', 3) + C(24, 18, 6, '#c62828');
  s += R(110, 112, 124, 30, '#1a1a1a', 2) + T(172, 131, 8, 'ATMEGA328P', '#9a9a9a', mid);
  for (let i = 0; i < 14; i++) s += R(114 + i * 8.6, 108, 4, 4, '#bbb') + R(114 + i * 8.6, 142, 4, 4, '#bbb');
  s += T(56, 138, 26, 'UNO', '#fff', `${mid} font-weight="800" font-style="italic"`) + T(56, 152, 8, 'ARDUINO', '#e9f7f7', `${mid} letter-spacing="2"`);
  s += R(60, 70, 34, 26, '#c0c4ca', 2) + T(77, 87, 7, '16MHz', '#555', mid);
  s += [['L', 56], ['TX', 68], ['RX', 80]].map(([t, y]) => R(108, y - 3, 8, 5, '#f0d080', 1) + T(124, y + 2, 6, t, '#e9f7f7', mid)).join('');
  s += R(236, 96, 8, 5, '#9fdc9f', 1) + T(240, 92, 6, 'ON', '#e9f7f7', mid);
  return (unoBody = s);
}

// ---------- Breadboard ----------
const BB_ROWS = { a: 0, b: 10, c: 20, d: 30, e: 40, f: 70, g: 80, h: 90, i: 100, j: 110 };
const BB_RAILS = { tm: -40, tp: -30, bp: 140, bm: 150 };
const BB_COLS = 30;
const BB_PINS = (() => {
  const out = [];
  for (let c = 1; c <= BB_COLS; c++) {
    const x = (c - 1) * 10;
    for (const [r, y] of Object.entries(BB_RAILS)) out.push({ n: r + c, x, y, socket: true, label: (r.endsWith('p') ? '+ shina' : '− shina') + ` (${c})` });
    for (const [r, y] of Object.entries(BB_ROWS)) out.push({ n: r + c, x, y, socket: true, label: `${r}${c} — ${c}-ustun (${'abcde'.includes(r) ? 'a–e' : 'f–j'})` });
  }
  return out;
})();
const BB_LINKS = (() => {
  const L = [];
  for (let c = 1; c <= BB_COLS; c++) { L.push(['a', 'b', 'c', 'd', 'e'].map(r => r + c)); L.push(['f', 'g', 'h', 'i', 'j'].map(r => r + c)); }
  for (const r of Object.keys(BB_RAILS)) L.push(Array.from({ length: BB_COLS }, (_, i) => r + (i + 1)));
  return L;
})();
export const bbHole = n => BB_PINS.find(p => p.n === n);
let bbBody = null;
function drawBB() {
  if (bbBody) return bbBody;
  const W = (BB_COLS - 1) * 10;
  let s = R(-20, -58, W + 40, 226, '#f2f0ea', 6, 'stroke="#d3cfc4"') + R(-20, 50, W + 40, 10, '#e3dfd5');
  s += Ln(-12, -48, W + 12, -48, '#2563eb', 1.4) + Ln(-12, -22, W + 12, -22, '#dc2626', 1.4) + Ln(-12, 132, W + 12, 132, '#dc2626', 1.4) + Ln(-12, 158, W + 12, 158, '#2563eb', 1.4);
  s += T(-15, -37, 8, '−', '#2563eb', mid) + T(-15, -27, 8, '+', '#dc2626', mid) + T(-15, 143, 8, '+', '#dc2626', mid) + T(-15, 153, 8, '−', '#2563eb', mid);
  for (const p of BB_PINS) s += R(p.x - 2.5, p.y - 2.5, 5, 5, '#46443f', 1);
  for (const [r, y] of Object.entries(BB_ROWS)) s += T(-12, y + 2.5, 6, r, '#8d877a', mid) + T(W + 12, y + 2.5, 6, r, '#8d877a', mid);
  for (let c = 1; c <= BB_COLS; c += (c === 1 ? 4 : 5)) s += T((c - 1) * 10, -10, 6, c, '#8d877a', mid) + T((c - 1) * 10, 126, 6, c, '#8d877a', mid);
  return (bbBody = s);
}

// ---------- Umumiy yordamchilar ----------
const legs = pins => pins.map(([x, y2]) => Ln(x, 0, x, y2)).join('');
const ledDome = (cx, w, color, op = 0.9) => P(`M${cx - w},-18 L${cx - w},-29 A${w},${w} 0 0 1 ${cx + w},-29 L${cx + w},-18 Z`, color, 'rgba(0,0,0,.35)', 0.8, `opacity="${op}"`) + R(cx - w - 2, -19, 2 * w + 4, 3.5, color, 1, 'opacity=".95"') + P(`M${cx - w + 2},-20 L${cx - w + 2},-29 A${w - 2},${w - 2} 0 0 1 ${cx - 1},-34`, 'none', 'rgba(255,255,255,.55)', 1.2);
const glow = (cx, cy, r, color, k) => k > 0.01 ? C(cx, cy, r, color, `opacity="${clamp(0.25 + k * 0.6, 0, 0.85)}" filter="url(#glow)"`) : '';
function powered(A, vcc, gnd, min = 4) { return (A.vp(vcc) - A.vp(gnd)) > min; }

// LED kuyishi haqida tushuntirish
function ledBurnAlert(A, p, i, von) {
  const need = Math.ceil((5 - von) / 0.015 / 10) * 10;
  A.alert({
    key: 'burn' + p.id, part: p.id, title: `💥 LED kuyib ketdi: tok ${(i * 1000).toFixed(0)} mA`,
    body: `LED orqali ${(i * 1000).toFixed(0)} mA tok o'tdi, uning chegarasi esa ≈ 20 mA. Rezistor tokni cheklamagan (yoki juda kichik).<br>Om qonuni: <b>R = (U − U<sub class="notr">LED</sub>) / I = (5 − ${von.toFixed(1)}) / 0.015 ≈ ${need} Ω</b>.`,
    fix: `LED bilan ketma-ket 220 Ω (yoki ${need} Ω atrofida) rezistor qo'ying. Simulyatsiyani qayta ishga tushirsangiz, LED tiklanadi.`
  });
}

// ---------- QISMLAR ----------
export const PARTS = {
  uno: {
    name: 'Arduino UNO', cat: 'Platalar', box: [-16, 0, 270, 210], info: "ATmega328P mikrokontrolleri: 14 ta raqamli pin (6 tasi PWM ~), 6 ta analog kirish (A0–A5), 5V va 3.3V chiqishlari. Kod «Kod» oynasida yoziladi va simulyatsiyada bajariladi.",
    pins: UNO_PINS, links: () => [['GND', 'GND1', 'GND2'], ['SDA', 'A4'], ['SCL', 'A5']],
    body: drawUno,
    dyn: (p, st) => (st.l13 ? R(107, 52, 10, 7, '#ffb000', 1, 'filter="url(#glow)"') : '') + (st.run ? R(235, 95, 10, 7, '#3cff6a', 1, 'filter="url(#glow)"') : '') + (st.tx > 0 ? R(107, 64, 10, 7, '#ffb000', 1, 'filter="url(#glow)"') : ''),
    stamp(S, p, st) {
      if (!S.board) return;
      S.V('5V', 'GND', 5, 0.05, 'v5'); S.V('3V3', 'GND', 3.3, 0.5, 'v3');
      const B = S.board;
      for (let n = 0; n < 20; n++) {
        const name = unoPinName(n);
        const tone = B.toneState && B.toneState.pin === n && B.clock < B.toneState.until;
        if (B.mode[n] === 1 || tone || B.pwm[n] != null) {
          let lvl = tone ? 0.5 : B.level(n);
          if (lvl > 0 && lvl < 1) lvl = S.phase < lvl ? 1 : 0;
          S.V(name, 'GND', 5 * lvl, 25, 'p' + n);
        } else if (B.mode[n] === 2) S.V(name, 'GND', 5, 35000, 'u' + n);
      }
    },
    after(A, p, st) {
      const B = A.board; if (!B) return;
      st.run = true; st.l13 = (B.mode[13] === 1 || B.pwm[13] != null) && B.level(13) > 0.3; st.tx = Math.max(0, (st.tx || 0) - A.dt);
      st.hot = st.hot || {};
      for (let n = 0; n < 20; n++) {
        const i = Math.abs(A.i('p' + n));
        st.hot[n] = i > 0.04 ? (st.hot[n] || 0) + A.dt : 0;
        if (st.hot[n] > 0.25) A.alert({ key: 'pin' + n, part: p.id, title: `⚡ ${unoPinName(n)} pinidan ${(i * 1000).toFixed(0)} mA tok olinmoqda`, body: `Arduino pini ko'pi bilan <b>40 mA</b> (tavsiya 20 mA) bera oladi. Hozir u ${(i * 1000).toFixed(0)} mA bermoqda — haqiqiy platada pin (yoki butun mikrokontroller) kuyadi.`, fix: "LED bo'lsa — 220 Ω rezistor qo'ying. Motor, nasos, rele kabi katta tokli yuklarni tranzistor/MOSFET yoki drayver (L298N) orqali ulang. Pin GND ga yoki 5V ga to'g'ridan-to'g'ri ulanmaganini tekshiring." });
      }
      const i5 = -A.i('v5');
      if (i5 > 3) { A.alert({ key: 'short5', part: p.id, stop: true, title: '🔥 Qisqa tutashuv: 5V to\'g\'ridan-to\'g\'ri GND ga ulangan!', body: `5V pinidan ${i5.toFixed(1)} A tok oqmoqda. Bu «qisqa tutashuv» — tok hech qanday qarshiliksiz manbaning plyusidan minusiga o'tadi. USB porti yoki plata kuyadi.`, fix: "5V va GND orasidagi simni (yoki breadboarddagi noto'g'ri qatorni) toping va olib tashlang. Qizil (+) va ko'k (−) shinalarni adashtirmang." }); }
      else if (i5 > 0.5) A.alert({ key: 'usb', part: p.id, title: `USB toki chegaradan oshdi: ${(i5 * 1000).toFixed(0)} mA`, body: "USB port ko'pi bilan 500 mA beradi. Plata ichidagi saqlagich (polyfuse) qizib, quvvatni uzadi.", fix: "Motorlar, servolar va nasoslarni alohida batareyadan quvvatlang, GND larni umumiy qiling." });
    },
    live: (A, p) => `5V tok: ${mA(-A.i('v5'))}`
  },

  breadboard: {
    name: 'Breadboard (maket plata)', cat: 'Platalar', box: [-20, -58, (BB_COLS - 1) * 10 + 20, 168],
    info: "Kavsharsiz yig'ish platasi. Har bir ustundagi a–e teshiklar ichida o'zaro ulangan, f–j ham. Yon tomondagi + va − shinalar butun uzunligi bo'ylab ulangan. Teshik ustiga sichqonchani olib borsangiz, u bilan ulangan teshiklar yashil bo'lib ko'rinadi.",
    pins: BB_PINS, links: () => BB_LINKS, body: drawBB, stamp() {}
  },

  resistor: {
    name: 'Rezistor', cat: 'Asosiy', box: [-2, -8, 42, 8], info: "Tokni cheklaydi. Om qonuni: <b>I = U / R</b>. Rangli halqalar qiymatni bildiradi (masalan, qizil-qizil-jigarrang = 220 Ω). Quvvati 0.25 Vt: P = I²·R bundan oshsa, qizib kuyadi.",
    pins: [{ n: 'A', x: 0, y: 0 }, { n: 'B', x: 40, y: 0 }],
    props: { r: { label: 'Qarshilik', type: 'num', def: 220, unit: 'Ω', min: 0.1, max: 1e9, presets: [10, 47, 100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000, 1000000] } },
    body(p) {
      const [b1, b2, b3] = bands(p.props.r);
      return Ln(0, 0, 40, 0) + R(8, -5, 24, 10, '#e4c99a', 4, 'stroke="#b89a6a" stroke-width=".8"') + R(12, -5, 2.6, 10, b1) + R(16.5, -5, 2.6, 10, b2) + R(21, -5, 2.6, 10, b3) + R(27, -5, 2, 10, '#c9a227');
    },
    dyn: (p, st) => st.burnt ? R(8, -5, 24, 10, '#2b2118', 4, 'opacity=".85"') + smoke(20, -10) : '',
    stamp(S, p, st) { if (!st.burnt) S.R('A', 'B', p.props.r, 'r'); },
    after(A, p, st) {
      const i = A.i('r'), P = i * i * p.props.r;
      st.hot = P > 0.5 ? (st.hot || 0) + A.dt : 0;
      if (st.hot > 0.6 && !st.burnt) { st.burnt = true; A.alert({ key: 'rb' + p.id, part: p.id, title: `🔥 Rezistor qizib kuydi: ${P.toFixed(2)} Vt`, body: `0.25 Vt li rezistor orqali ${(P).toFixed(2)} Vt quvvat ajraldi (P = I²·R = ${(i * 1000).toFixed(0)} mA² · ${fmtOhm(p.props.r)}).`, fix: 'Kattaroq qarshilik tanlang yoki sxemani tekshiring.' }); }
    },
    live: (A, p) => `Tok: ${mA(A.i('r'))} · U = ${fV(Math.abs(A.v('A') - A.v('B')))} · P = ${(A.i('r') ** 2 * p.props.r * 1000).toFixed(1)} mVt`
  },

  led: {
    name: 'LED (yorug\'lik diodi)', cat: 'Chiqish', box: [-6, -36, 16, 0], info: "Tok faqat bir yo'nalishda o'tadi: <b>anod (+, uzun oyoq)</b> → <b>katod (−, qisqa oyoq, gardishning tekis tomoni)</b>. Ishchi tok ≈ 10–20 mA. Doim rezistor bilan ulanadi, aks holda kuyadi!",
    pins: [{ n: 'A', x: 0, y: 0, label: 'Anod (+)' }, { n: 'K', x: 10, y: 0, label: 'Katod (−)' }],
    props: { color: { label: 'Rangi', type: 'select', def: 'red', options: Object.entries(LED_COLORS).map(([k, v]) => [k, v.name]) } },
    body(p) { const c = LED_COLORS[p.props.color]; return P('M0,0 L0,-7 L2,-10 L2,-17', 'none', '#b9bec5', 1.8) + Ln(10, 0, 10, -17) + ledDome(5, 7, c.body, 0.85); },
    dyn(p, st) { const c = LED_COLORS[p.props.color]; return st.burnt ? ledDome(5, 7, '#3a3a3a', 1) + Ln(2, -30, 8, -22, '#111', 1) + smoke(5, -38) : glow(5, -26, 8 + st.b * 10, c.hex, st.b) + (st.b > 0.02 ? C(5, -26, 4, '#fff', `opacity="${clamp(st.b, 0, 1) * 0.9}"`) : ''); },
    stamp(S, p, st) { if (st.burnt) return; const c = LED_COLORS[p.props.color]; S.D('A', 'K', c.von, c.rs, 'd'); },
    after(A, p, st) {
      const i = A.i('d'); st.b = (st.b || 0) + (clamp(Math.sqrt(Math.max(0, i) / 0.02), 0, 1.4) - (st.b || 0)) * Math.min(1, A.dt * 25);
      st.hot = i > 0.04 ? (st.hot || 0) + A.dt : 0;
      if (st.hot > 0.12 && !st.burnt) { st.burnt = true; st.b = 0; ledBurnAlert(A, p, i, LED_COLORS[p.props.color].von); }
    },
    live: (A, p) => `Tok: ${mA(A.i('d'))} · U = ${fV(A.v('A') - A.v('K'))}`
  },

  rgbled: {
    name: 'RGB LED (umumiy katod)', cat: 'Chiqish', box: [0, -40, 30, 0], info: "Bitta korpusda 3 ta LED: qizil, yashil, ko'k. Umumiy katod (eng uzun oyoq) GND ga ulanadi. Har bir rangga alohida rezistor kerak. PWM bilan ranglarni aralashtirib, istalgan rang olinadi.",
    pins: [{ n: 'R', x: 0, y: 0, label: 'Qizil (R)' }, { n: 'K', x: 10, y: 0, label: 'Umumiy katod (−)' }, { n: 'G', x: 20, y: 0, label: 'Yashil (G)' }, { n: 'B', x: 30, y: 0, label: "Ko'k (B)" }],
    body: () => P('M0,0 L0,-6 L8,-12 L8,-17', 'none', '#b9bec5', 1.6) + P('M10,0 L12,-17', 'none', '#b9bec5', 1.6) + P('M20,0 L18,-17', 'none', '#b9bec5', 1.6) + P('M30,0 L30,-6 L22,-12 L22,-17', 'none', '#b9bec5', 1.6) + ledDome(15, 9, '#f1f1f1', 0.8),
    dyn(p, st) { const [r, g, b] = st.rgb || [0, 0, 0], k = Math.max(r, g, b); const col = `rgb(${Math.round(255 * Math.min(1, r))},${Math.round(255 * Math.min(1, g))},${Math.round(255 * Math.min(1, b))})`; return st.burnt ? ledDome(15, 9, '#3a3a3a', 1) + smoke(15, -40) : glow(15, -28, 10 + k * 10, col, k) + (k > 0.02 ? C(15, -28, 5, col, 'opacity=".9"') : ''); },
    stamp(S, p, st) { if (st.burnt) return; S.D('R', 'K', 1.8, 8, 'r'); S.D('G', 'K', 2.6, 12, 'g'); S.D('B', 'K', 2.8, 15, 'b'); },
    after(A, p, st) {
      const ii = ['r', 'g', 'b'].map(k => A.i(k));
      st.rgb = ii.map((i, k) => ((st.rgb || [0, 0, 0])[k]) + (clamp(Math.sqrt(Math.max(0, i) / 0.02), 0, 1.3) - (st.rgb || [0, 0, 0])[k]) * Math.min(1, A.dt * 25));
      const mx = Math.max(...ii); st.hot = mx > 0.04 ? (st.hot || 0) + A.dt : 0;
      if (st.hot > 0.12 && !st.burnt) { st.burnt = true; ledBurnAlert(A, p, mx, 2); }
    },
    live: A => `R: ${mA(A.i('r'))} · G: ${mA(A.i('g'))} · B: ${mA(A.i('b'))}`
  },

  button: {
    name: 'Tugma (knopka)', cat: 'Kirish', box: [-4, 0, 24, 30], interact: 'press', info: "Bosilganda chap va o'ng oyoqlar ulanadi. Yuqori va pastki oyoqlar (bir tomondagi) doim ulangan. Arduino tugmani o'qishi uchun pull-down (10 kΩ GND ga) yoki <code>INPUT_PULLUP</code> kerak — aks holda pin «osilib» qoladi. <b>Simulyatsiya paytida tugmani bosib turing.</b>",
    pins: [{ n: 'A1', x: 0, y: 0 }, { n: 'B1', x: 20, y: 0 }, { n: 'A2', x: 0, y: 30 }, { n: 'B2', x: 20, y: 30 }],
    links: () => [['A1', 'A2'], ['B1', 'B2']],
    body: () => Ln(0, 0, 0, 30, '#b9bec5', 1.4) + Ln(20, 0, 20, 30, '#b9bec5', 1.4) + R(-5, 3, 30, 24, '#2b2b2b', 2) + C(-1, 7, 1.6, '#555') + C(21, 7, 1.6, '#555') + C(-1, 23, 1.6, '#555') + C(21, 23, 1.6, '#555'),
    dyn: (p, st) => C(10, 15, st.pressed ? 6 : 7.5, st.pressed ? '#8a8a8a' : '#c9c9c9', 'stroke="#111" stroke-width="1"'),
    stamp(S, p, st) { if (st.pressed) S.R('A1', 'B1', 0.05, 's'); }
  },

  switch: {
    name: 'Siljuvchi kalit', cat: 'Kirish', box: [-6, -24, 26, 0], interact: 'toggle', info: "O'rtadagi (umumiy) oyoq chap yoki o'ng oyoqqa ulanadi. Simulyatsiyada bosib almashtiring.",
    pins: [{ n: 'P1', x: 0, y: 0, label: '1' }, { n: 'C', x: 10, y: 0, label: 'Umumiy' }, { n: 'P2', x: 20, y: 0, label: '2' }],
    props: { on: { label: 'Holati', type: 'select', def: 0, options: [[0, 'Chapda (1)'], [1, "O'ngda (2)"]] } },
    body: () => legs([[0, -5], [10, -5], [20, -5]]) + R(-6, -18, 32, 13, '#4b5563', 2),
    dyn: p => R(p.props.on ? 12 : 0, -25, 8, 11, '#111', 1.5),
    stamp(S, p) { S.R('C', p.props.on ? 'P2' : 'P1', 0.05, 's'); }
  },

  pot: {
    name: 'Potensiometr 10 kΩ', cat: 'Kirish', box: [-6, -32, 26, 0], interact: 'pot', info: "O'zgaruvchan rezistor. Chetki oyoqlar 5V va GND ga, o'rtadagi (surgich) Arduino analog piniga ulanadi — kuchlanish bo'luvchi. <code>analogRead()</code> 0…1023 qaytaradi. Simulyatsiyada sichqoncha g'ildiragi yoki o'ng paneldagi slayder bilan buraladi.",
    pins: [{ n: 'P1', x: 0, y: 0, label: '1-uch' }, { n: 'W', x: 10, y: 0, label: 'Surgich (o\'rta)' }, { n: 'P2', x: 20, y: 0, label: '2-uch' }],
    props: { r: { label: 'Qarshilik', type: 'num', def: 10000, unit: 'Ω', min: 10, max: 1e7, presets: [1000, 5000, 10000, 50000, 100000] }, pos: { label: 'Burilish', type: 'range', hint: "0 % — chap chekka, 100 % — o'ng chekka; o'rtada chiqish kuchlanishi yarmiga teng.", min: 0, max: 1, step: 0.01, def: 0.5, live: true, fmt: v => Math.round(v * 100) + ' %' } },
    body: () => legs([[0, -5], [10, -5], [20, -5]]) + R(-6, -30, 32, 26, '#1e4fa8', 3) + C(10, -17, 10.5, '#e5e7eb', 'stroke="#9ca3af"'),
    dyn(p) { const a = (-135 + 270 * p.props.pos) * Math.PI / 180; return Ln(10, -17, 10 + Math.sin(a) * 8, -17 - Math.cos(a) * 8, '#111', 2.2); },
    stamp(S, p) { const r = p.props.r, k = p.props.pos; S.R('P1', 'W', Math.max(1, r * k), 'a'); S.R('W', 'P2', Math.max(1, r * (1 - k)), 'b'); },
    live: A => `Surgich: ${fV(A.v('W'))}`
  },

  ldr: {
    name: 'Fotorezistor (LDR)', cat: 'Sensorlar', box: [-1, -27, 21, 0], info: "Yorug'lik qancha ko'p bo'lsa, qarshiligi shuncha kichik (qorong'ida ≈ 100 kΩ, yorug'da ≈ 1 kΩ). 10 kΩ rezistor bilan kuchlanish bo'luvchi qilib, analog pinga ulanadi.",
    pins: [{ n: 'A', x: 0, y: 0 }, { n: 'B', x: 20, y: 0 }],
    props: { lux: { label: 'Yorug\'lik', type: 'range', hint: "1 — qorong'i xona (qarshilik juda katta), 300 — xona yorug'ligi, 1000 — quyosh nuri (qarshilik kichik).", min: 1, max: 1000, step: 1, def: 300, live: true, fmt: v => v + ' lyuks' } },
    body: () => legs([[0, -10], [20, -10]]) + C(10, -17, 10, '#e7b46a', 'stroke="#a8763a"') + P('M3,-21 h4 v4 h-4 v4 h14 M17,-13 v-4 h-4 v-4 h4', 'none', '#9b2c2c', 1.4),
    rOf: lux => 10000 * Math.pow(10 / lux, 0.75),
    stamp(S, p) { S.R('A', 'B', PARTS.ldr.rOf(p.props.lux), 'r'); },
    live: (A, p) => `Qarshilik: ${fmtOhm(Math.round(PARTS.ldr.rOf(p.props.lux)))}`
  },

  buzzer: {
    name: 'Pyezo buzzer', cat: 'Chiqish', box: [-6, -36, 26, 0], info: "<b>Passiv</b> buzzer o'zi ovoz chiqarmaydi: unga <code>tone(pin, chastota)</code> bilan o'zgaruvchan signal berish kerak. <b>Aktiv</b> buzzer ichida generator bor — <code>digitalWrite(pin, HIGH)</code> yetarli.",
    pins: [{ n: 'P', x: 0, y: 0, label: '+' }, { n: 'N', x: 20, y: 0, label: '−' }],
    props: { kind: { label: 'Turi', type: 'select', def: 'passiv', options: [['passiv', 'Passiv (tone)'], ['aktiv', 'Aktiv (HIGH)']] } },
    body: () => legs([[0, -8], [20, -8]]) + C(10, -20, 15, '#1f1f1f') + C(10, -20, 10, '#2c2c2c') + C(10, -20, 2.5, '#555') + T(1, -27, 7, '+', '#aaa'),
    dyn: (p, st) => st.f ? P('M28,-30 q5,10 0,20 M32,-34 q8,14 0,28', 'none', '#f59e0b', 1.6) + T(10, -40, 7, Math.round(st.f) + ' Hz', '#f59e0b', mid) : '',
    stamp(S, p) { S.R('P', 'N', p.props.kind === 'aktiv' ? 200 : 1000, 'r'); },
    after(A, p, st) {
      const v = A.v('P') - A.v('N'); const B = A.board;
      const tone = B && B.toneState && B.clock < B.toneState.until ? B.toneState.f : 0;
      st.f = p.props.kind === 'aktiv' ? (v > 3 ? 2400 : 0) : (tone && v > 0.8 ? tone : 0);
      if (st.f) A.sound(st.f);
    }
  },

  motor: {
    name: 'DC motor', cat: 'Chiqish', box: [-6, -100, 36, 0], info: "Tok o'tganda aylanadi, yo'nalish qutblarga bog'liq. Ishga tushishda 0.3–1 A tok tortadi — Arduino pini buni bera olmaydi! MOSFET/tranzistor yoki L298N orqali ulang va parallel teskari diod (1N4007) qo'ying.",
    pins: [{ n: 'A', x: 0, y: 0, label: '+' }, { n: 'B', x: 30, y: 0, label: '−' }],
    props: { vr: { label: 'Nominal kuchlanish', type: 'num', def: 5, unit: 'V', min: 0.5, max: 48 }, rw: { label: "G'altak qarshiligi", type: 'num', def: 6, unit: 'Ω', min: 0.2, max: 500 } },
    body: () => Ln(0, 0, 5, -12) + Ln(30, 0, 25, -12) + R(-4, -62, 38, 52, '#b8bec6', 6, 'stroke="#7d848c"') + R(-4, -20, 38, 10, '#8f969e', 3) + R(13, -72, 4, 12, '#e5e7eb'),
    dyn(p, st) { const a = st.ang || 0; return C(15, -84, 15, '#facc15', 'stroke="#a16207" opacity=".9"') + Ln(15, -84, 15 + Math.cos(a) * 14, -84 + Math.sin(a) * 14, '#7c2d12', 3) + C(15, -84, 3, '#444'); },
    stamp(S, p) { S.R('A', 'B', p.props.rw, 'm'); },
    after(A, p, st) { const v = A.v('A') - A.v('B'); st.w = (st.w || 0) + ((Math.abs(v) > 0.6 ? v / p.props.vr : 0) - (st.w || 0)) * Math.min(1, A.dt * 4); st.ang = ((st.ang || 0) + st.w * A.dt * 40) % (Math.PI * 2); A.motor(st.w); },
    live: A => `Tok: ${mA(A.i('m'))} · U = ${fV(A.v('A') - A.v('B'))}`
  },

  diode: {
    name: 'Diod 1N4007', cat: 'Asosiy', box: [-2, -6, 42, 6], info: "Tokni faqat anoddan katodga (kumush halqa tomoni) o'tkazadi, ochiq holatda ≈ 0.7 V tushadi. Motor/rele g'altagiga teskari ulanadi — o'chirilganda paydo bo'ladigan kuchlanish sakrashidan tranzistorni himoya qiladi.",
    pins: [{ n: 'A', x: 0, y: 0, label: 'Anod' }, { n: 'K', x: 40, y: 0, label: 'Katod (halqa)' }],
    body: () => Ln(0, 0, 40, 0) + R(10, -4.5, 20, 9, '#1f1f1f', 2) + R(25, -4.5, 3, 9, '#cfd3d8'),
    stamp(S) { S.D('A', 'K', 0.65, 0.05, 'd'); },
    live: A => `Tok: ${mA(A.i('d'))}`
  },

  mosfet: {
    name: 'N-MOSFET IRLZ44N', cat: 'Asosiy', box: [-6, -50, 26, 0], info: "Elektron kalit: <b>Gate</b> (G) ga 5 V berilsa, <b>Drain</b> (D) va <b>Source</b> (S) orasi ulanadi (≈ 0.03 Ω). Arduino pini kichik signal beradi, MOSFET esa amperlab tokni ulaydi. Source → GND, yuk → Drain bilan + orasiga. Gate dan GND ga 10 kΩ qo'yish tavsiya etiladi.",
    pins: [{ n: 'G', x: 0, y: 0, label: 'Gate (boshqaruv)' }, { n: 'D', x: 10, y: 0, label: 'Drain (yuk)' }, { n: 'S', x: 20, y: 0, label: 'Source (GND)' }],
    body: () => legs([[0, -10], [10, -10], [20, -10]]) + R(-5, -34, 30, 24, '#1f1f1f', 1) + R(-5, -49, 30, 15, '#c0c4c9', 1) + C(10, -42, 3.6, '#7b8087') + T(10, -19, 5.5, 'IRLZ44N', '#aaa', mid) + T(0, -12, 5, 'G', '#ccc', mid) + T(10, -12, 5, 'D', '#ccc', mid) + T(20, -12, 5, 'S', '#ccc', mid),
    stamp(S) { S.SW('D', 'S', 0.03, v => v('G') - v('S') > 2.0, 'ds'); S.D('S', 'D', 0.7, 0.05, 'bd'); S.R('G', 'S', 1e8, 'gs'); },
    live: A => `Vgs = ${fV(A.v('G') - A.v('S'))} · Id = ${mA(A.i('ds'))}`
  },

  servo: {
    name: 'Servo SG90', cat: 'Chiqish', box: [-28, -112, 48, 0], info: "Burchakni 0°–180° oralig'ida ushlab turadi. Simlar: <b>jigarrang</b> — GND, <b>qizil</b> — 5V, <b>to'q sariq</b> — signal (istalgan raqamli pin). Kod: <code>Servo s; s.attach(pin); s.write(90);</code>",
    pins: [{ n: 'G', x: 0, y: 0, label: 'GND (jigarrang)' }, { n: 'V', x: 10, y: 0, label: '5V (qizil)' }, { n: 'S', x: 20, y: 0, label: "Signal (to'q sariq)" }],
    body: () => R(-4, -8, 28, 8, '#1f1f1f', 1) + P('M0,-8 C0,-24 4,-28 4,-40', 'none', '#7b3f00', 2.4) + P('M10,-8 L10,-40', 'none', '#dc2626', 2.4) + P('M20,-8 C20,-24 16,-28 16,-40', 'none', '#f97316', 2.4) + R(-28, -98, 76, 8, '#1d4ed8', 2) + R(-20, -110, 60, 70, '#2563eb', 4, 'stroke="#1e3a8a"') + C(10, -88, 9, '#e5e7eb') + T(10, -50, 7, 'SG90', '#dbeafe', mid),
    dyn(p, st) { const a = ((st.ang ?? 90) - 90); return `<g transform="rotate(${a} 10 -88)">${R(6, -120, 8, 34, '#fafafa', 4, 'stroke="#9ca3af"')}${C(10, -88, 4, '#9ca3af')}</g>` + T(10, -62, 8, Math.round(st.ang ?? 90) + '°', '#fff', mid); },
    stamp(S) { S.R('V', 'G', 100, 'pw'); S.R('S', 'G', 1e5, 'sg'); },
    after(A, p, st) {
      st.ang = st.ang ?? 90;
      if (!powered(A, 'V', 'G')) { st.why = "Servo quvvatlanmagan: qizil sim 5V ga, jigarrang sim GND ga ulanishi kerak."; return; }
      const sv = A.board && A.board.servos.find(s => s.pin != null && A.unoNet(s.pin) === A.net('S') && A.net('S') >= 0);
      if (!sv) { st.why = "Signal sim Servo.attach() qilingan pinga ulanmagan."; return; }
      st.why = '';
      const d = sv.angle - st.ang, step = 360 * A.dt;
      if (Math.abs(d) > 0.5) { st.ang += clamp(d, -step, step); A.servoSound(); }
    },
    live: (A, p, st) => `Burchak: ${Math.round(st.ang ?? 90)}°` + (st.why ? `<br><span style="color:#fcd34d">${st.why}</span>` : '')
  },

  sonar: {
    name: 'Ultratovush HC-SR04', cat: 'Sensorlar', box: [-30, -74, 60, 0], info: "Masofani o'lchaydi (2–400 sm). TRIG ga 10 mks impuls beriladi, ECHO pinidagi impuls uzunligi ovozning borib-qaytish vaqti: <b>masofa (sm) = vaqt (mks) / 58</b>. Kod: <code>pulseIn(echoPin, HIGH)</code>.",
    pins: [{ n: 'VCC', x: 0, y: 0 }, { n: 'TRIG', x: 10, y: 0 }, { n: 'ECHO', x: 20, y: 0 }, { n: 'GND', x: 30, y: 0 }],
    props: { dist: { label: 'Masofa', type: 'range', hint: "to'siq sensordan shuncha uzoqda. Yaqin bo'lsa ECHO impulsi qisqa, uzoq bo'lsa uzun.", min: 2, max: 400, step: 1, def: 50, live: true, fmt: v => v + ' sm' } },
    body: () => legs([[0, -8], [10, -8], [20, -8], [30, -8]]) + R(-30, -62, 90, 54, '#1d5fb5', 3) + [-7, 37].map(x => C(x, -36, 17, '#cfd4da', 'stroke="#8b929a"') + C(x, -36, 12, '#2c2c2c') + C(x, -36, 12, 'url(#mesh)')).join('') + R(10, -58, 10, 6, '#e5e7eb', 2) + T(15, -66, 7, 'HC-SR04', '#1d4ed8', mid) + ['VCC', 'Trig', 'Echo', 'Gnd'].map((t, i) => T(i * 10, -11, 4.6, t, '#dbeafe', mid)).join(''),
    dyn: p => T(15, -80, 8, `↕ ${p.props.dist} sm`, '#1d4ed8', mid),
    stamp(S) { S.R('VCC', 'GND', 330, 'pw'); S.R('TRIG', 'GND', 1e5, 'tg'); S.V('ECHO', 'GND', 0, 200, 'ec'); },
    after(A, p, st) { st.pw = powered(A, 'VCC', 'GND'); }
  },

  lcd: {
    name: 'LCD 16×2 (I2C)', cat: 'Chiqish', box: [-25, -102, 175, 0], info: "2 qator × 16 belgi. I2C adapteri tufayli faqat 4 ta sim: GND, VCC (5V), <b>SDA → A4</b>, <b>SCL → A5</b>. Kod: <code>LiquidCrystal_I2C lcd(0x27, 16, 2); lcd.init(); lcd.backlight(); lcd.print(\"Salom\");</code>",
    pins: [{ n: 'GND', x: 0, y: 0 }, { n: 'VCC', x: 10, y: 0 }, { n: 'SDA', x: 20, y: 0 }, { n: 'SCL', x: 30, y: 0 }],
    props: { addr: { label: 'I2C manzil', type: 'select', def: 39, options: [[39, '0x27'], [63, '0x3F']] } },
    body: () => legs([[0, -6], [10, -6], [20, -6], [30, -6]]) + R(-25, -100, 200, 94, '#2e7d32', 4) + R(-12, -90, 174, 64, '#151515', 3) + R(-25, -16, 52, 10, '#111', 1) + ['GND', 'VCC', 'SDA', 'SCL'].map((t, i) => T(i * 10, -9, 4.4, t, '#ddd', mid)).join('') + C(-18, -94, 3, '#c8e6c9') + C(168, -94, 3, '#c8e6c9'),
    dyn(p, st) {
      const on = st.bl, lines = st.lines || ['', ''];
      let s = R(-6, -84, 162, 52, on ? '#3a78e8' : '#14284f', 2);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 16; c++) s += R(-3 + c * 10, -80 + r * 24, 8.6, 20, on ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.03)', 1);
      for (let r = 0; r < 2; r++) { const l = (lines[r] || '').slice(0, 16).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/ /g, ' '); s += `<text x="-2" y="${-64 + r * 24}" font-size="14.3" font-family="Consolas,monospace" fill="${on ? '#eef4ff' : '#6b84b5'}" textLength="${l.length * 10}" lengthAdjust="spacing">${l}</text>`; }
      return s;
    },
    stamp(S) { S.R('VCC', 'GND', 200, 'pw'); S.R('SDA', 'VCC', 4700, 'sda'); S.R('SCL', 'VCC', 4700, 'scl'); },
    after(A, p, st) {
      const B = A.board, pw = powered(A, 'VCC', 'GND');
      const bus = A.net('SDA') >= 0 && A.net('SDA') === A.unoNet(18) && A.net('SCL') === A.unoNet(19);
      const lcd = B && B.lcd;
      st.why = !pw ? 'Quvvat yo\'q: VCC → 5V, GND → GND.' : !bus ? (A.net('SDA') === A.unoNet(19) ? 'SDA va SCL almashib qolgan: SDA → A4, SCL → A5.' : 'I2C ulanmagan: SDA → A4, SCL → A5.') : !lcd ? 'Kodda LiquidCrystal_I2C lcd(...) e\'lon qilinmagan.' : lcd.addr !== p.props.addr ? `Kodda manzil 0x${lcd.addr.toString(16).toUpperCase()}, ekran esa 0x${p.props.addr.toString(16).toUpperCase()}. Manzil mos emas — ekran javob bermaydi.` : !lcd.inited ? 'lcd.init() chaqirilmagan.' : '';
      st.bl = pw && (!lcd || !bus || lcd.bl);
      st.lines = pw && bus && lcd && !st.why ? lcd.buf : ['', ''];
    },
    live: (A, p, st) => st.why ? `<span style="color:#fcd34d">${st.why}</span>` : 'I2C aloqa: ✔'
  },

  tmp36: {
    name: 'Harorat sensori TMP36', cat: 'Sensorlar', box: [-5, -24, 25, 0], info: "Chiqish kuchlanishi haroratga to'g'ri proporsional: <b>U = 0.5 V + 10 mV × T(°C)</b>. 25 °C da 0.75 V. Kod: <code>float t = (analogRead(A0) * 5.0 / 1024 - 0.5) * 100;</code> Tekis tomoni sizga qaragan holda: +Vs, Vout, GND.",
    pins: [{ n: 'VS', x: 0, y: 0, label: '+Vs (5V)' }, { n: 'VO', x: 10, y: 0, label: 'Vout (analog)' }, { n: 'GND', x: 20, y: 0 }],
    props: { temp: { label: 'Harorat', type: 'range', min: -40, hint: "atrof-muhit harorati; sensor chiqishi shunga qarab o'zgaradi.", max: 125, step: 1, def: 25, live: true, fmt: v => v + ' °C' } },
    body: () => legs([[0, -10], [10, -10], [20, -10]]) + P('M-4,-10 L24,-10 L24,-20 A14,11 0 0 0 -4,-20 Z', '#1f1f1f') + T(10, -15, 5.5, 'TMP36', '#aaa', mid),
    stamp(S, p, st) { S.R('VS', 'GND', 20000, 'pw'); S.V('VO', 'GND', st.pw ? 0.5 + p.props.temp * 0.01 : 0, 100, 'o'); },
    after(A, p, st) { st.pw = powered(A, 'VS', 'GND', 2.7); },
    live: A => `Vout = ${fV(A.v('VO'))}`
  },

  pir: {
    name: 'Harakat sensori PIR', cat: 'Sensorlar', box: [-16, -50, 36, 0], interact: 'pir', info: "Odam (issiq jism) harakatini sezadi: OUT pinida ≈ 3 soniya HIGH signal paydo bo'ladi. <b>Simulyatsiyada sensorni bossangiz, «harakat» bo'ladi.</b>",
    pins: [{ n: 'VCC', x: 0, y: 0 }, { n: 'OUT', x: 10, y: 0 }, { n: 'GND', x: 20, y: 0 }],
    body: () => legs([[0, -8], [10, -8], [20, -8]]) + R(-16, -46, 52, 38, '#2e7d32', 3) + C(10, -30, 17, '#f5f5f5', 'stroke="#d4d4d4"') + P('M-3,-38 L23,-22 M-3,-22 L23,-38 M10,-47 L10,-13', 'none', '#e5e5e5', 0.8) + ['VCC', 'OUT', 'GND'].map((t, i) => T(i * 10, -10, 4.4, t, '#ddd', mid)).join(''),
    dyn: (p, st) => st.on ? C(10, -30, 5, '#ef4444', 'filter="url(#glow)"') + T(10, -54, 7, 'HARAKAT!', '#ef4444', mid) : '',
    stamp(S, p, st) { S.R('VCC', 'GND', 1e5, 'pw'); S.V('OUT', 'GND', st.on && st.pw ? 3.3 : 0, 100, 'o'); },
    after(A, p, st) { st.pw = powered(A, 'VCC', 'GND'); st.on = (st.until || 0) > A.t; }
  },

  flame: {
    name: 'Olov sensori (IR)', cat: 'Sensorlar', box: [-10, -80, 40, 0], info: "Olovdan chiqadigan infraqizil nurni (760–1100 nm) sezadi. <b>AO</b> — analog: olov qancha kuchli/yaqin bo'lsa, qiymat shuncha <b>kichik</b> (≈1000 → 50). <b>DO</b> — raqamli: olov chegaradan kuchli bo'lsa LOW. Chegara ko'k trimmer bilan sozlanadi.",
    pins: [{ n: 'AO', x: 0, y: 0, label: 'AO (analog)' }, { n: 'GND', x: 10, y: 0 }, { n: 'VCC', x: 20, y: 0 }, { n: 'DO', x: 30, y: 0, label: 'DO (raqamli, olov = LOW)' }],
    props: { flame: { label: 'Olov kuchi', type: 'range', hint: "0 — olov yo'q, 100 — juda kuchli olov. Chegaradan oshsa DO o'zgaradi.", min: 0, max: 100, step: 1, def: 0, live: true, fmt: v => v + ' %' }, th: { label: 'DO chegarasi', type: 'range', min: 5, max: 95, step: 1, def: 40, fmt: v => v + ' %' } },
    body: () => legs([[0, -8], [10, -8], [20, -8], [30, -8]]) + R(-10, -56, 50, 48, '#1d5fb5', 3) + Ln(12, -56, 12, -66, '#b9bec5', 1.4) + Ln(18, -56, 18, -66, '#b9bec5', 1.4) + R(8, -80, 14, 15, '#111', 7) + R(-6, -50, 13, 13, '#2563eb', 1) + C(0.5, -43.5, 4, '#e5e7eb') + ['A0', 'G', '+', 'D0'].map((t, i) => T(i * 10, -11, 5, t, '#dbeafe', mid)).join('') + C(32, -48, 2.4, '#ef4444', 'opacity=".9"'),
    dyn: (p, st) => (st.det ? C(32, -38, 3, '#22ff55', 'filter="url(#glow)"') : C(32, -38, 2.4, '#334')) + (p.props.flame > 0 ? T(15, -86, 9, '🔥'.repeat(1 + Math.floor(p.props.flame / 34)), '#f97316', mid) : ''),
    stamp(S, p, st) {
      S.R('VCC', 'GND', 1000, 'pw');
      const k = st.pw ? 1 : 0, f = p.props.flame / 100;
      S.V('AO', 'GND', k * (4.9 - 4.65 * f), 1000, 'ao');
      S.V('DO', 'GND', k * (f * 100 >= p.props.th ? 0 : 5), 1000, 'do');
    },
    after(A, p, st) { st.pw = powered(A, 'VCC', 'GND', 3); st.det = st.pw && p.props.flame >= p.props.th; },
    live: A => `AO = ${fV(A.v('AO'))} (≈ ${Math.round(Math.max(0, A.v('AO')) / 5 * 1023)})`
  },

  relay: {
    name: 'Rele moduli 5V', cat: 'Chiqish', box: [-14, -92, 34, 0], info: "Kichik signal (IN) bilan katta tokli zanjirni mexanik kontakt orqali ulaydi. Pastda: VCC, GND, IN (Arduino). Yuqorida: <b>COM</b> (umumiy), <b>NO</b> (odatda uzilgan), <b>NC</b> (odatda ulangan). IN = HIGH → COM–NO ulanadi, «chiq» ovozi eshitiladi.",
    pins: [{ n: 'VCC', x: 0, y: 0 }, { n: 'GND', x: 10, y: 0 }, { n: 'IN', x: 20, y: 0 }, { n: 'NO', x: 0, y: -90, label: 'NO (odatda uzilgan)' }, { n: 'COM', x: 10, y: -90, label: 'COM (umumiy)' }, { n: 'NC', x: 20, y: -90, label: 'NC (odatda ulangan)' }],
    body: () => legs([[0, -6], [10, -6], [20, -6]]) + Ln(0, -90, 0, -84) + Ln(10, -90, 10, -84) + Ln(20, -90, 20, -84) + R(-14, -84, 48, 78, '#1d5fb5', 3) + R(-7, -84, 34, 12, '#0e7490', 1) + R(-8, -64, 36, 34, '#2563eb', 2, 'stroke="#1e40af"') + T(10, -49, 5, 'SRD-05VDC', '#dbeafe', mid) + T(10, -41, 5, '10A 250V', '#dbeafe', mid) + ['VCC', 'GND', 'IN'].map((t, i) => T(i * 10, -9, 4.4, t, '#dbeafe', mid)).join('') + ['NO', 'COM', 'NC'].map((t, i) => T(i * 10, -75, 4.4, t, '#cffafe', mid)).join(''),
    dyn: (p, st) => C(-6, -22, 3, st.on ? '#ef4444' : '#3b1d1d', st.on ? 'filter="url(#glow)"' : ''),
    stamp(S, p, st) {
      const en = v => (v('VCC') - v('GND')) > 4 && (v('IN') - v('GND')) > 2.5;
      S.R('VCC', 'GND', st.on ? 70 : 20000, 'coil'); S.R('IN', 'GND', 10000, 'in');
      S.SW('COM', 'NO', 0.02, en, 'no'); S.SW('COM', 'NC', 0.02, v => !en(v), 'nc');
    },
    after(A, p, st) { const on = powered(A, 'VCC', 'GND') && (A.vp('IN') - A.vp('GND')) > 2.5; if (on !== !!st.on) A.click(); st.on = on; },
    live: (A, p, st) => `Holat: ${st.on ? 'YOQILGAN (COM–NO)' : 'o\'chiq (COM–NC)'} · kontakt toki: ${mA(A.i('no'))}`
  },

  seg7: {
    name: '7 segmentli indikator', cat: 'Chiqish', box: [-6, 0, 46, 60], info: "8 ta LED (a–g segmentlar va nuqta). <b>Umumiy katod</b>: o'rtadagi COM oyoqlar GND ga, har bir segment 220 Ω orqali pinga. Raqam ko'rsatish uchun kerakli segmentlarni HIGH qiling. Breadboard markaziy ariqchasini kesib o'tadigan qilib qo'ying.",
    pins: [['G', 0, 0], ['F', 10, 0], ['C1', 20, 0], ['A', 30, 0], ['B', 40, 0], ['E', 0, 60], ['D', 10, 60], ['C2', 20, 60], ['C', 30, 60], ['DP', 40, 60]].map(([n, x, y]) => ({ n, x, y, label: n.startsWith('C') && n.length === 2 ? 'COM (umumiy)' : n === 'DP' ? 'Nuqta (dp)' : n.toLowerCase() + ' segment' })),
    links: () => [['C1', 'C2']],
    props: { kind: { label: 'Turi', type: 'select', def: 'katod', options: [['katod', 'Umumiy katod'], ['anod', 'Umumiy anod']] } },
    SEG: { A: [10, 13, 30, 13], B: [32, 15, 32, 28], C: [32, 32, 32, 45], D: [10, 47, 30, 47], E: [8, 32, 8, 45], F: [8, 15, 8, 28], G: [10, 30, 30, 30] },
    body() { let s = R(-6, 5, 52, 50, '#1c1c1c', 2); for (const [x1, y1, x2, y2] of Object.values(PARTS.seg7.SEG)) s += Ln(x1, y1, x2, y2, '#3a2424', 4.2); return s + C(38, 47, 2.4, '#3a2424'); },
    dyn(p, st) { let s = ''; const b = st.seg || {}; for (const [k, [x1, y1, x2, y2]] of Object.entries(PARTS.seg7.SEG)) if (b[k] > 0.05) s += Ln(x1, y1, x2, y2, '#ff3b30', 4.2, `opacity="${clamp(0.35 + b[k], 0, 1)}"`); if (b.DP > 0.05) s += C(38, 47, 2.4, '#ff3b30'); return s; },
    stamp(S, p, st) { for (const k of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'DP']) { if (st.burnt) continue; if (p.props.kind === 'katod') S.D(k, 'C1', 1.8, 12, k); else S.D('C1', k, 1.8, 12, k); } },
    after(A, p, st) { st.seg = st.seg || {}; let mx = 0; for (const k of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'DP']) { const i = A.i(k); mx = Math.max(mx, i); st.seg[k] = clamp(Math.sqrt(Math.max(0, i) / 0.015), 0, 1.2); } st.hot = mx > 0.04 ? (st.hot || 0) + A.dt : 0; if (st.hot > 0.12 && !st.burnt) { st.burnt = true; st.seg = {}; ledBurnAlert(A, p, mx, 1.8); } }
  },

  bat9: {
    name: 'Batareya 9V', cat: 'Quvvat', box: [-16, -96, 36, 0], info: "Tashqi quvvat manbai. Motor yoki nasos kabi katta tokli yuklar uchun. Uning minusini Arduino GND bilan ulashni unutmang (umumiy GND)!",
    pins: [{ n: 'P', x: 0, y: 0, label: '+ (qizil)', gnd: 0 }, { n: 'N', x: 20, y: 0, label: '− (qora)', gnd: 2 }],
    props: { v: { label: 'Kuchlanish', type: 'num', def: 9, unit: 'V', min: 0.1, max: 60 } },
    body: () => P('M4,-30 C4,-14 0,-10 0,0', 'none', '#dc2626', 2.2) + P('M16,-30 C16,-14 20,-10 20,0', 'none', '#111', 2.2) + R(-16, -96, 52, 68, '#1f2937', 4) + R(-16, -96, 52, 22, '#d4a017', 4) + T(10, -80, 13, '9V', '#1f2937', `${mid} font-weight="800"`) + R(-4, -104, 8, 8, '#cbd5e1', 2) + R(16, -104, 8, 8, '#94a3b8', 4) + T(10, -50, 7, 'ALKALINE', '#9ca3af', mid),
    stamp(S, p) { S.V('P', 'N', p.props.v, 1.5, 'b'); },
    live: A => `Tok: ${mA(-A.i('b'))}`
  },

  bataa: {
    name: 'Batareya 4×AA (6V)', cat: 'Quvvat', box: [-32, -86, 52, 0], info: "4 ta AA element ketma-ket: 4 × 1.5 V = 6 V. Servo va motorlar uchun qulay manba.",
    pins: [{ n: 'P', x: 0, y: 0, label: '+ (qizil)' }, { n: 'N', x: 20, y: 0, label: '− (qora)', gnd: 2 }],
    props: { v: { label: 'Kuchlanish', type: 'num', def: 6, unit: 'V', min: 0.1, max: 60 } },
    body: () => P('M0,-24 L0,0', 'none', '#dc2626', 2.2) + P('M20,-24 L20,0', 'none', '#111', 2.2) + R(-32, -86, 84, 62, '#1c1c1c', 4) + [0, 1, 2, 3].map(i => R(-28, -82 + i * 14.5, 76, 12, '#c2410c', 5) + R(44, -79 + i * 14.5, 4, 6, '#d1d5db', 1)).join('') + T(10, -14, 6, '4×AA 6V', '#d1d5db', mid),
    stamp(S, p) { S.V('P', 'N', p.props.v, 0.4, 'b'); },
    live: A => `Tok: ${mA(-A.i('b'))}`
  },

  meter: {
    name: 'Multimetr', cat: 'Asboblar', box: [-26, -132, 66, 0], info: "<b>V rejimi</b> — ikki nuqta orasidagi kuchlanish: zondlarni parallel ulang. <b>A rejimi</b> — tok: multimetrni zanjirni uzib, ketma-ket ulang (aks holda qisqa tutashuv bo'ladi!). Qora zond — COM.",
    pins: [{ n: 'COM', x: 0, y: 0, label: 'COM (qora zond)' }, { n: 'V', x: 40, y: 0, label: 'V/A (qizil zond)' }],
    props: { mode: { label: 'Rejim', type: 'select', def: 'V', options: [['V', 'Kuchlanish (V)'], ['A', 'Tok (mA)']] } },
    body: p => P('M0,-22 C0,-10 0,-6 0,0', 'none', '#111', 2.4) + P('M40,-22 C40,-10 40,-6 40,0', 'none', '#dc2626', 2.4) + R(-26, -132, 92, 116, '#f2b705', 9, 'stroke="#b58704"') + R(-18, -124, 76, 32, '#c7d3b5', 3, 'stroke="#555"') + C(20, -62, 17, '#2d2d2d') + T(20, -82, 6, 'V   A', '#333', mid) + C(0, -24, 5, '#111') + C(40, -24, 5, '#b91c1c') + T(0, -32, 5, 'COM', '#333', mid) + T(40, -32, 5, p.props.mode === 'A' ? 'mA' : 'V', '#333', mid),
    dyn(p, st) { const a = p.props.mode === 'A' ? 35 : -35; return `<g transform="rotate(${a} 20 -62)">${R(18, -78, 4, 14, '#f2f2f2', 2)}</g>` + T(54, -101, 15, st.txt || '0.00', '#1a1a1a', 'text-anchor="end" font-family="Consolas,monospace" font-weight="700"'); },
    stamp(S, p) { if (p.props.mode === 'A') S.R('V', 'COM', 0.01, 'am'); else S.R('V', 'COM', 1e7, 'vm'); },
    after(A, p, st) {
      if (p.props.mode === 'A') { const i = A.i('am') * 1000; st.txt = (Math.abs(i) >= 1000 ? (i / 1000).toFixed(2) + 'A' : i.toFixed(1)); }
      else { const v = A.v('V') - A.v('COM'); st.txt = isFinite(v) ? v.toFixed(2) : '0.00'; }
    }
  }
};

Object.assign(PARTS, EXTRA_PARTS);
// ---- Arduino Nano (UNO bilan bir xil pin nomlari) ----
const NANO_TOP = ['D1', 'D0', 'RST', 'GND', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12'], NANO_BOT = ['VIN', 'GND1', 'RST1', '5V', 'A7', 'A6', 'A5', 'A4', 'A3', 'A2', 'A1', 'A0', 'AREF', '3V3', 'D13'];
const NANO_PINS = [...NANO_TOP.map((n, i) => ({ n, x: i * 10, y: 0 })), ...NANO_BOT.map((n, i) => ({ n, x: i * 10, y: -60 }))].map(q => ({ ...q, gnd: /^GND/.test(q.n) ? 1 : 0, label: pinLabel(q.n.replace(/1$/, m => /GND|RST/.test(q.n) ? '' : m)) }));
PARTS.nano = {
  ...PARTS.uno, name: 'Arduino Nano', cat: 'Platalar', box: [-24, -70, 188, 14], svgOnly: true, pins: NANO_PINS, links: () => [['GND', 'GND1'], ['RST', 'RST1']],
  info: "UNO ning kichik varianti (ATmega328P), breadboardga to'g'ridan-to'g'ri qo'yiladi. Pin nomlari va kod UNO bilan bir xil: D0–D13, A0–A5, 5V, 3V3. A6, A7 faqat analog kirish.",
  body: () => Ln(-14, -30, -14, -30, '#fff') + `<g filter="url(#sh)">${R(-14, -66, 168, 72, '#0b4f8a', 4)}</g>` + R(-34, -48, 26, 36, '#c7ccd2', 3, 'stroke="#8e959d"') + R(58, -44, 44, 26, '#1a1a1a', 2) + T(80, -28, 6, 'ATmega328', '#9a9a9a', mid) + T(118, -34, 14, 'NANO', '#fff', `${mid} font-weight="800" font-style="italic"`) + [...NANO_TOP.map((n, i) => ({ n, x: i * 10, y: 0 })), ...NANO_BOT.map((n, i) => ({ n, x: i * 10, y: -60 }))].map(q => R(q.x - 3, q.y - 3, 6, 6, '#e0b94e', 1) + T(q.x, q.y + (q.y ? 9 : -4), 4, q.n.replace(/^D/, '').replace(/^GND1$/, 'GND').replace(/^RST1$/, 'RST'), '#e9f2ff', mid)).join(''),
  dyn: (p, st) => (st.l13 ? R(100, -30, 6, 4, '#ffb000', 1, 'filter="url(#glow)"') : R(100, -30, 6, 4, '#5a4a14', 1)) + (st.run ? R(112, -30, 6, 4, '#3cff6a', 1, 'filter="url(#glow)"') : R(112, -30, 6, 4, '#1a3a1a', 1))
};
// ---- LCD 20x4 ----
function lcdVariant(cols, rows, name) {
  const W = cols * 10 + 28, H = rows === 4 ? 128 : 94, base = PARTS.lcd;
  return {
    ...base, name, svgOnly: true, box: [-25, -H - 8, W - 25 + 6, 0], info: base.info.replace('2 qator × 16 belgi', `${rows} qator × ${cols} belgi`).replace('lcd(0x27, 16, 2)', `lcd(0x27, ${cols}, ${rows})`),
    body: () => legs([[0, -6], [10, -6], [20, -6], [30, -6]]) + R(-25, -H - 4, W, H - 2, '#2e7d32', 4) + R(-12, -H + 6, W - 26, H - 40, '#151515', 3) + ['GND', 'VCC', 'SDA', 'SCL'].map((t, i) => T(i * 10, -9, 4.4, t, '#ddd', mid)).join(''),
    dyn(p, st) {
      const on = st.bl, lines = st.lines || []; let s = R(-6, -H + 12, W - 40, (rows * 24) + 4, on ? '#3a78e8' : '#14284f', 2);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += R(-3 + c * 10, -H + 16 + r * 24, 8.6, 20, on ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.03)', 1);
      for (let r = 0; r < rows; r++) { const l = (lines[r] || '').slice(0, cols).replace(/&/g, '&amp;').replace(/</g, '&lt;'); s += `<text x="-2" y="${-H + 32 + r * 24}" font-size="14.3" font-family="Consolas,monospace" fill="${on ? '#eef4ff' : '#6b84b5'}" textLength="${l.length * 10}" lengthAdjust="spacing">${l}</text>`; }
      return s;
    }
  };
}
export const CATS = ['Platalar', 'Asosiy', 'Kirish', 'Chiqish', 'Sensorlar', 'Mikrosxemalar', 'Quvvat', 'Asboblar'];
for (const d of Object.values(PARTS)) {
  if (!d.pinList) d.pinList = () => d.pins;
  d.propDefaults = () => Object.fromEntries(Object.entries(d.props || {}).map(([k, v]) => [k, v.def]));
}

// ---------- Realistik ko'rinish (art.js) ----------
const ov = (k, o) => Object.assign(PARTS[k], o);
ov('uno', { box: [-30, 0, 270, 210], body: ART.uno, dyn: ART.unoDyn });
ov('breadboard', { body: () => ART.breadboard(BB_PINS, BB_ROWS, BB_RAILS, BB_COLS) });
ov('resistor', { box: [-2, -8, 42, 8], body: p => ART.resistor(p.props.r) });
ov('led', { body: p => ART.led(p.props.color) });
ov('rgbled', { body: ART.rgbled });
ov('button', { box: [-6, 0, 26, 30], body: () => ART.button(), dyn: (p, st) => ART.buttonDyn(st, p.props.cap || '#d22') });
ov('switch', { box: [-8, -27, 28, 0], body: ART.slideSwitch, dyn: p => ART.slideDyn(p.props.on) });
ov('pot', { box: [-8, -33, 28, 0], body: ART.pot, dyn: p => ART.potDyn(p.props.pos) });
ov('ldr', { body: ART.ldr });
ov('buzzer', { box: [-7, -38, 30, 0], body: ART.buzzer });
ov('motor', { box: [-8, -106, 38, 0], body: ART.motor, dyn: (p, st) => ART.motorDyn(st) });
ov('diode', { body: ART.diode });
ov('mosfet', { box: [-7, -51, 27, 0], body: ART.mosfet });
ov('tmp36', { body: ART.tmp36 });
ov('servo', { box: [-31, -126, 51, 0], body: ART.servo, dyn: (p, st) => ART.servoDyn(st.ang ?? 90) + T(10, -66, 8, Math.round(st.ang ?? 90) + '°', '#1d4ed8', `${mid} font-weight="700"`) });
ov('sonar', { box: [-32, -84, 62, 0], body: ART.sonar, dyn: p => T(15, -71, 8, `↕ ${p.props.dist} sm`, '#1d4ed8', `${mid} font-weight="700"`) });
ov('lcd', { box: [-27, -102, 177, 0], body: ART.lcd });
ov('pir', { box: [-18, -58, 38, 0], body: ART.pir });
ov('flame', { box: [-12, -90, 42, 0], body: ART.flame });
ov('relay', { box: [-16, -92, 36, 0], body: ART.relay });
ov('seg7', { box: [-8, 0, 48, 60], body: () => ART.seg7(PARTS.seg7.SEG) });
ov('bat9', { box: [-17, -106, 37, 0], body: ART.bat9 });
ov('bataa', { body: ART.bataa });
ov('meter', { box: [-28, -134, 68, 0], body: p => ART.meter(p.props.mode), dyn(p, st) { const a = p.props.mode === 'A' ? 35 : -35; return `<g transform="rotate(${a} 20 -62)">${R(18, -78, 4, 14, '#f2f2f2', 2)}</g>` + T(53, -101, 16, st.txt || '0.00', '#1a1a1a', 'text-anchor="end" font-family="Consolas,monospace" font-weight="700"'); } });
PARTS.lcd2004 = lcdVariant(20, 4, 'LCD 20×4 (I2C)');
Object.assign(PARTS, MORE_PARTS, IC_PARTS);
for (const k of [...Object.keys(MORE_PARTS), ...Object.keys(IC_PARTS), 'nano', 'lcd2004']) PARTS[k].svgOnly = true;
for (const d of Object.values(PARTS)) { if (!d.pinList) d.pinList = () => d.pins; d.propDefaults = () => Object.fromEntries(Object.entries(d.props || {}).map(([k, v]) => [k, v.def])); }
export { ART_DEFS } from './art.js';
