// Sxema laboratoriyasi: qo'shimcha komponentlar (Tinkercad va Wokwi kutubxonalaridagi kabi): passiv, yarim o'tkazgich, quvvat manbalari,
// kalitlar, o'zgaruvchan qarshilikli sensorlar, sensor modullari, asboblar. Qiymatlarni qo'lda yozish mumkin (type: 'num').
import { R, C, T, P, Ln, mid, mA, fV, smoke, powered, modPcb, pinLbl, lg, trim, modLed, sensorModule } from './parts_extra.js';
import { fmtSI } from './units.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = (label, def, unit, o = {}) => ({ label, type: 'num', def, unit, ...o });
const sh = (s) => `<g filter="url(#sh)">${s}</g>`;
const axialBody = (c1, c2, lab) => Ln(0, 0, 40, 0) + sh(R(8, -5.5, 24, 11, c1, 4, 'stroke="rgba(0,0,0,.35)" stroke-width=".7"')) + R(8, -5.5, 24, 11, 'url(#g-gloss)', 4) + (c2 || '') + (lab ? T(20, -9, 5.5, lab, '#555', mid) : '');
const axial = (n) => [{ n: 'A', x: 0, y: 0, label: n[0] }, { n: 'B', x: 40, y: 0, label: n[1] }];

// ---------- o'zgaruvchan qarshilikli sensorlar uchun yordamchi ----------
function varRes(o) {
  return {
    name: o.name, cat: o.cat || 'Sensorlar', box: o.box, info: o.info, pins: o.pins || axial(['A', 'B']), props: o.props, body: o.body, dyn: o.dyn,
    stamp(S, p) { S.R('A', 'B', clamp(o.r(p.props), 0.1, 1e9), 'r'); },
    live: (A, p) => `R = ${fmtSI(o.r(p.props), 'Ω')} · I = ${mA(A.i('r'))}`
  };
}

export const MORE_PARTS = {
  inductor: {
    name: "G'altak (induktivlik)", cat: 'Asosiy', box: [-2, -12, 42, 12], info: "Tokning o'zgarishiga qarshilik qiladi: <b>U = L·dI/dt</b>. Magnit maydonda energiya to'playdi. Rezistor bilan RL zanjirda τ = L/R. Qiymatni qo'lda yozing (masalan 10m, 100u).",
    pins: axial(['A', 'B']), props: { l: num('Induktivlik', 10e-3, 'H', { min: 1e-9, max: 100 }) },
    body: () => Ln(0, 0, 8, 0) + Ln(32, 0, 40, 0) + [0, 1, 2, 3].map(i => P(`M${10 + i * 6.5},0 a3.2,7 0 0 1 6.5,0`, 'none', '#b87333', 2.6)).join('') + R(8, -9, 26, 3, 'rgba(255,255,255,.35)', 1.5),
    stamp(S, p, st) { const L = p.props.l, r = L / S.dt; S.V('A', 'B', -(st.i || 0) * r, r, 'l'); },
    sub(V, p, st, dt) { const Lr = p.props.l / dt; st.i = (st.i || 0) + (V('A') - V('B')) / Lr; },
    live: (A, p, st) => `L = ${fmtSI(p.props.l, 'H')} · I = ${mA(st.i || 0)}`
  },
  zener: {
    name: 'Stabilitron (Zener)', cat: 'Asosiy', box: [-2, -6, 42, 6], info: "Oldinga yo'nalishda oddiy diod (0.7 V). Teskari yo'nalishda Zener kuchlanishiga yetganda ochiladi va kuchlanishni shu qiymatda ushlab turadi — stabilizator. Zener kuchlanishini yozing. Doim rezistor bilan ulang!",
    pins: [{ n: 'A', x: 0, y: 0, label: 'Anod' }, { n: 'K', x: 40, y: 0, label: 'Katod (halqa)' }], props: { vz: num('Zener kuchlanishi', 5.1, 'V', { min: 1.5, max: 200 }) },
    body: () => Ln(0, 0, 40, 0) + sh(R(10, -4.5, 20, 9, '#7b5e3b', 3)) + R(10, -4.5, 20, 9, 'url(#g-gloss)', 3) + R(25, -4.5, 3, 9, '#111'),
    stamp(S, p) { S.D('A', 'K', 0.7, 0.5, 'f'); S.D('K', 'A', p.props.vz, 1.5, 'z'); },
    live: (A, p) => `Oldinga: ${mA(A.i('f'))} · Teskari: ${mA(A.i('z'))} · U = ${fV(A.v('K') - A.v('A'))}`
  },
  schottky: {
    name: 'Shottki diodi 1N5819', cat: 'Asosiy', box: [-2, -6, 42, 6], info: "Tez diod: ochiq holatda faqat ≈ 0.3 V tushadi (oddiy dioddagi 0.7 V o'rniga). Impulsli manbalarda va himoyada ishlatiladi.",
    pins: [{ n: 'A', x: 0, y: 0, label: 'Anod' }, { n: 'K', x: 40, y: 0, label: 'Katod (halqa)' }],
    body: () => Ln(0, 0, 40, 0) + sh(R(10, -4.5, 20, 9, '#1f2a44', 2)) + R(10, -4.5, 20, 9, 'url(#g-gloss)', 2) + R(25, -4.5, 3, 9, '#d8dde3'),
    stamp(S) { S.D('A', 'K', 0.3, 0.04, 'd'); }, live: A => `Tok: ${mA(A.i('d'))}`
  },
  pnp: {
    name: 'PNP tranzistor 2N2907', cat: 'Asosiy', box: [-5, -26, 25, 0], info: "NPN ning teskarisi: emitter plyusga (5V), yuk kollektor bilan GND orasida. Baza <b>LOW</b> (GND) bo'lganda tranzistor ochiladi. Baza rezistori kerak.",
    pins: [{ n: 'E', x: 0, y: 0, label: 'Emitter (E → +)' }, { n: 'B', x: 10, y: 0, label: 'Baza (B)' }, { n: 'C', x: 20, y: 0, label: 'Kollektor (C)' }],
    body: () => lg([0, 10, 20]) + sh(P('M-4,-8 L24,-8 L24,-18 A14,11 0 0 0 -4,-18 Z', 'url(#g-black)')) + T(10, -13, 4.6, '2N2907', '#9aa0a6', `${mid} font-weight="700"`),
    stamp(S) { S.D('E', 'B', 0.65, 25, 'eb'); S.SW('E', 'C', 1.2, v => v('E') - v('B') > 0.6, 'ec'); },
    live: A => `Ib = ${mA(A.i('eb'))} · Ic = ${mA(A.i('ec'))}`
  },
  pmos: {
    name: 'P-MOSFET IRF9540', cat: 'Asosiy', box: [-6, -50, 26, 0], info: "Yuqori tomondagi kalit: <b>Source</b> plyusga, yuk Drain bilan GND orasida. Gate Source dan 2.5 V past bo'lganda (Gate = GND) ochiladi, Gate = 5V bo'lsa yopiladi.",
    pins: [{ n: 'G', x: 0, y: 0, label: 'Gate' }, { n: 'D', x: 10, y: 0, label: 'Drain (yuk)' }, { n: 'S', x: 20, y: 0, label: 'Source (+)' }],
    body: () => lg([0, 10, 20]) + sh(R(-5, -34, 30, 24, '#1f1f1f', 1) + R(-5, -49, 30, 15, 'url(#g-steel)', 1)) + C(10, -42, 3.6, '#7b8087') + T(10, -19, 5.2, 'IRF9540', '#aaa', mid),
    stamp(S) { S.SW('S', 'D', 0.2, v => v('S') - v('G') > 2.5, 'sd'); S.D('D', 'S', 0.7, 0.05, 'bd'); S.R('G', 'S', 1e8, 'gs'); },
    live: A => `Vsg = ${fV(A.v('S') - A.v('G'))} · Id = ${mA(A.i('sd'))}`
  },
  ntc: varRes({
    name: 'Termistor NTC 10 kΩ', cat: 'Sensorlar', box: [-2, -22, 42, 8], info: "Harorat ortganda qarshiligi kamayadi: <b>R = R25·exp(B·(1/T − 1/298.15))</b>. 25 °C da 10 kΩ. 10 kΩ rezistor bilan kuchlanish bo'luvchi qilib analog pinga ulanadi.",
    props: { t: { label: 'Harorat', type: 'range', min: -20, hint: "NTC termistor harorati: qizigan sari qarshilik kamayadi.", max: 120, step: 1, def: 25, live: true, fmt: v => v + ' °C' }, r25: num('R (25 °C)', 10000, 'Ω', { min: 10, max: 1e7 }), beta: num('B koeffitsiyent', 3950, 'K', { min: 1000, max: 8000 }) },
    r: q => q.r25 * Math.exp(q.beta * (1 / (q.t + 273.15) - 1 / 298.15)),
    body: () => Ln(0, 0, 40, 0) + sh(C(20, -12, 11, '#c8431f')) + C(20, -12, 11, 'url(#g-gloss)') + T(20, -9.5, 5.5, 'NTC', '#fff', mid)
  }),
  fsr: varRes({
    name: 'Bosim sensori (FSR)', cat: 'Sensorlar', box: [-2, -50, 42, 8], info: "Bosilganda qarshiligi keskin kamayadi (bosilmasa > 1 MΩ, qattiq bosilsa ≈ 300 Ω). Og'irlik, bosim yoki bosish kuchini o'lchaydi. 10 kΩ bilan bo'luvchi qiling.",
    props: { f: { label: 'Bosim kuchi', type: 'range', hint: "0 — tegilmagan (qarshilik juda katta), 100 — qattiq bosilgan (qarshilik kichik).", min: 0, max: 100, step: 1, def: 0, live: true, fmt: v => v + ' %' }, rmin: num('Eng kichik R', 300, 'Ω', { min: 10, max: 1e5 }) },
    r: q => q.f < 1 ? 1e7 : Math.max(q.rmin, 60000 / Math.pow(q.f / 10 + 0.05, 1.1)),
    body: () => Ln(0, 0, 8, -16) + Ln(40, 0, 32, -16) + sh(R(2, -52, 36, 38, '#e9e4d5', 4)) + C(20, -33, 14, '#2a2a2a') + C(20, -33, 10, '#444') + T(20, -58, 5, 'FSR', '#666', mid)
  }),
  flex: varRes({
    name: 'Egilish sensori (Flex)', cat: 'Sensorlar', box: [-2, -8, 112, 8], info: "Egilganda qarshiligi ortadi: tekis ≈ 25 kΩ, 90° egilganda ≈ 100 kΩ. Barmoq egilishini, burchakni o'lchaydi.",
    props: { a: { label: 'Egilish burchagi', type: 'range', hint: "0° — tekis, 90° — qattiq egilgan.", min: 0, max: 90, step: 1, def: 0, live: true, fmt: v => v + '°' }, r0: num('Tekis holat R', 25000, 'Ω', { min: 100, max: 1e6 }) },
    r: q => q.r0 * (1 + q.a / 30),
    pins: [{ n: 'A', x: 0, y: 0, label: 'A' }, { n: 'B', x: 10, y: 0, label: 'B' }],
    body: () => Ln(0, 0, 0, -4) + Ln(10, 0, 10, -4) + sh(R(-3, -9, 114, 7, '#1d1d1f', 3)) + R(2, -8, 98, 5, '#7a1f1f', 2) + T(50, -11, 5, 'FLEX', '#888', mid)
  }),
  spst: {
    name: 'Kalit (ON/OFF)', cat: 'Kirish', box: [-2, -20, 42, 8], interact: 'toggle', info: "Oddiy ulagich: ON — zanjir ulangan, OFF — uzilgan. Simulyatsiya paytida bosib almashtiring.",
    pins: axial(['A', 'B']), props: { on: { label: 'Holati', type: 'select', def: 0, options: [[0, 'OFF (uzilgan)'], [1, 'ON (ulangan)']] } },
    body: () => Ln(0, 0, 40, 0) + sh(R(6, -4, 28, 8, '#4b5563', 2)) + C(8, 0, 2.5, '#cfd4da') + C(32, 0, 2.5, '#cfd4da'),
    dyn: p => P(p.props.on ? 'M8,0 L32,0' : 'M8,0 L30,-14', 'none', '#f59e0b', 2.6),
    stamp(S, p) { if (p.props.on) S.R('A', 'B', 0.05, 's'); }
  },
  dip4: {
    name: 'DIP kalit (4 ta)', cat: 'Kirish', box: [-6, -36, 36, 6], interact: 'dip', info: "4 ta mustaqil kalit bitta korpusda. Pastdagi pin yuqoridagi qarama-qarshi pin bilan ulanadi (ON bo'lsa). Breadboard markaziga qo'ying. Kalit ustini bosib almashtiring.",
    pins: ['1', '2', '3', '4', '5', '6', '7', '8'].map((n, i) => ({ n: 'P' + n, x: i < 4 ? i * 10 : (7 - i) * 10, y: i < 4 ? 0 : -30, label: 'Pin ' + n })),
    props: Object.fromEntries([1, 2, 3, 4].map(i => ['s' + i, { label: i + '-kalit', type: 'select', def: 0, options: [[0, 'OFF'], [1, 'ON']] }])),
    body: () => [0, 1, 2, 3].map(i => Ln(i * 10, 0, i * 10, -4) + Ln(i * 10, -30, i * 10, -26)).join('') + sh(R(-6, -28, 42, 24, '#c0262d', 2)) + [0, 1, 2, 3].map(i => R(i * 10 - 3.5, -24, 7, 16, '#eee', 1.5) + T(i * 10, -4.5, 4.4, i + 1, '#fff', mid)).join('') + T(15, -30.5, 4.4, 'ON', '#fff', mid),
    dyn: p => [0, 1, 2, 3].map(i => R(i * 10 - 3, p.props['s' + (i + 1)] ? -23 : -14, 6, 6.5, '#222', 1)).join(''),
    stamp(S, p) { for (let i = 1; i <= 4; i++) if (p.props['s' + i]) S.R('P' + i, 'P' + (9 - i), 0.05, 's' + i); }
  },
  encoder: {
    name: 'Aylanuvchi enkoder KY-040', cat: 'Kirish', box: [-12, -50, 52, 0], interact: 'encoder', info: "Burilganda CLK va DT pinlarida 90° siljigan signal beradi: qaysi biri oldin o'zgarishiga qarab burilish yo'nalishi aniqlanadi. SW — bosish tugmasi (LOW). <b>Sichqoncha g'ildiragi yoki o'ng paneldagi ◀ ▶ tugmalari bilan buring.</b>",
    pins: [['CLK', 'CLK (A)'], ['DT', 'DT (B)'], ['SW', 'SW (tugma)'], ['VCC', '+ (5V)'], ['GND', 'GND']].map(([n, label], i) => ({ n, x: i * 10, y: 0, label })),
    props: { pos: { label: 'Holat (qadam)', type: 'range', hint: "enkoder necha qadam burilgan: musbat — soat mili bo'yicha, manfiy — teskari.", min: -999, max: 999, step: 1, def: 0, live: true, fmt: v => String(v) } },
    body: () => lg([0, 10, 20, 30, 40]) + modPcb(-12, -46, 64, 38, 'url(#g-pcbblue)') + pinLbl(['CLK', 'DT', 'SW', '+', 'GND']) + sh(R(8, -54, 24, 22, '#c9ced4', 3)) + C(20, -62, 8, '#8d949c'),
    dyn: p => `<g transform="rotate(${(p.props.pos * 18) % 360} 20 -62)">${C(20, -62, 11, '#2b2d30')}${R(18.5, -72, 3, 9, '#f5f5f5', 1)}</g>`,
    stamp(S, p, st) {
      const g = (p.props.pos % 4 + 4) % 4, bits = [[1, 1], [0, 1], [0, 0], [1, 0]][g];
      S.R('VCC', 'GND', 6000, 'pw'); S.R('CLK', 'VCC', 10000, 'p1'); S.R('DT', 'VCC', 10000, 'p2'); S.R('SW', 'VCC', 10000, 'p3');
      if (!bits[0]) S.R('CLK', 'GND', 50, 'c'); if (!bits[1]) S.R('DT', 'GND', 50, 'd'); if (st.pressed) S.R('SW', 'GND', 0.05, 'sw');
    },
    wheel(p, dy) { return { pos: clamp(p.props.pos + (dy > 0 ? -1 : 1), -999, 999) }; },
    live: (A, p) => `Qadam: ${p.props.pos} · CLK = ${A.v('CLK') > 2.5 ? 1 : 0}, DT = ${A.v('DT') > 2.5 ? 1 : 0}`
  },
  speaker: {
    name: 'Dinamik 8 Ω', cat: 'Chiqish', box: [-6, -44, 26, 0], info: "8 Ω li kichik karnay. Arduino pinidan to'g'ridan-to'g'ri ulanmaydi (tok juda katta): 100–220 Ω rezistor yoki kuchaytirgich kerak. <code>tone(pin, chastota)</code> bilan ovoz chiqadi.",
    pins: [{ n: 'P', x: 0, y: 0, label: '+' }, { n: 'N', x: 20, y: 0, label: '−' }], props: { r: num('Qarshilik', 8, 'Ω', { min: 1, max: 1000 }) },
    body: () => lg([0, 20]) + sh(C(10, -24, 17, '#1f1f20')) + C(10, -24, 12, '#2d2f33') + C(10, -24, 5, '#555') + C(10, -24, 17, 'url(#g-gloss)'),
    dyn: (p, st) => st.f ? P('M30,-34 q6,10 0,20 M35,-38 q9,14 0,28', 'none', '#f59e0b', 1.6) : '',
    stamp(S, p) { S.R('P', 'N', p.props.r, 'r'); },
    after(A, p, st) { const v = A.v('P') - A.v('N'), B = A.board, tone = B && B.toneState && B.clock < B.toneState.until ? B.toneState.f : 0; st.f = tone && Math.abs(v) > 0.2 ? tone : 0; if (st.f) A.sound(st.f); }
  },

  // ---------- quvvat manbalari ----------
  cell: {
    name: 'Element (AA/AAA)', cat: 'Quvvat', box: [-8, -60, 28, 0], info: "Bitta galvanik element. Kuchlanishni va ichki qarshilikni qo'lda yozing (1.5 V — ishqoriy, 1.2 V — akkumulyator, 3.7 V — Li-ion).",
    pins: [{ n: 'P', x: 0, y: 0, label: '+' }, { n: 'N', x: 20, y: 0, label: '−', gnd: 2 }], props: { v: num('Kuchlanish', 1.5, 'V', { min: 0.1, max: 60 }), rint: num('Ichki qarshilik', 0.3, 'Ω', { min: 0.01, max: 100 }) },
    body: () => P('M0,0 L0,-12', 'none', '#dc2626', 2) + P('M20,0 L20,-12', 'none', '#111', 2) + sh(R(-8, -62, 36, 52, '#1f2937', 6)) + R(-8, -62, 36, 16, '#d97706', 6) + R(0, -70, 12, 8, '#cbd5e1', 2) + T(10, -35, 9, '+', '#e5e7eb', `${mid} font-weight="800"`),
    dyn: p => T(10, -22, 8, fmtSI(p.props.v, 'V'), '#e5e7eb', `${mid} font-weight="700"`),
    stamp(S, p) { S.V('P', 'N', p.props.v, p.props.rint, 'b'); }, live: A => `Tok: ${mA(-A.i('b'))} · U = ${fV(A.v('P') - A.v('N'))}`
  },
  psu: {
    name: 'Laboratoriya manbai (sozlanuvchi)', cat: 'Quvvat', box: [-26, -96, 66, 0], info: "Sozlanuvchi kuchlanish manbai: kuchlanish va tok chegarasini surgich bilan yoki raqam yozib belgilang. Tok chegaradan oshsa, kuchlanish avtomatik pasayadi (CC rejimi) — qisqa tutashuvdan himoya.",
    pins: [{ n: 'P', x: 0, y: 0, label: '+ (qizil)' }, { n: 'N', x: 40, y: 0, label: '− (qora)', gnd: 2 }], props: { v: num('Chiqish kuchlanishi', 5, 'V', { min: 0, max: 60 }), ilim: num('Tok chegarasi', 1, 'A', { min: 0.001, max: 20 }) },
    body: () => P('M0,0 L0,-16', 'none', '#dc2626', 2.4) + P('M40,0 L40,-16', 'none', '#111', 2.4) + sh(R(-26, -96, 92, 78, '#3b4552', 5)) + R(-18, -88, 76, 28, '#0f1c14', 3) + C(0, -42, 6, '#dc2626') + C(40, -42, 6, '#111') + C(20, -42, 8, '#9aa1a9') + T(20, -26, 5, 'DC POWER', '#cbd5e1', mid),
    dyn: (p, st) => T(52, -70, 14, (st.out ?? p.props.v).toFixed(2) + ' V', '#4ade80', 'text-anchor="end" font-family="Consolas,monospace" font-weight="700"') + (st.cc ? T(52, -63, 5, 'CC', '#f87171', 'text-anchor="end"') : ''),
    stamp(S, p, st) { S.V('P', 'N', st.e ?? p.props.v, 0.05, 'b'); },
    after(A, p, st) {
      const i = Math.abs(A.i('b')), lim = p.props.ilim, tgt = p.props.v; st.e = st.e ?? tgt;
      if (i > lim) { st.e = Math.max(0, st.e - 0.15 * Math.min(1, (i - lim) / lim + 0.2)); st.cc = true; } else { st.e = Math.min(tgt, st.e + 0.1); st.cc = st.e < tgt - 0.05; }
      st.out = A.v('P') - A.v('N');
    },
    live: (A, p, st) => `U = ${fV(A.v('P') - A.v('N'))} · I = ${mA(A.i('b'))}${st.cc ? ' · <b>CC (tok chegarasi)</b>' : ''}`
  },
  solar: {
    name: 'Quyosh paneli', cat: 'Quvvat', box: [-8, -84, 68, 0], info: "Yorug'likdan elektr hosil qiladi: kuchlanish yorug'likka bog'liq. Maksimal kuchlanishni (yorug'da) qo'lda yozing.",
    pins: [{ n: 'P', x: 0, y: 0, label: '+' }, { n: 'N', x: 20, y: 0, label: '−', gnd: 2 }], props: { vmax: num('Maksimal kuchlanish', 6, 'V', { min: 0.5, max: 40 }), lux: { label: "Yorug'lik", type: 'range', min: 0, hint: "0 — qorong'i, 100 — to'liq quyosh: panel kuchlanishi shunga mutanosib.", max: 100, step: 1, def: 80, live: true, fmt: v => v + ' %' } },
    body: () => P('M0,0 L0,-8', 'none', '#dc2626', 2) + P('M20,0 L20,-8', 'none', '#111', 2) + sh(R(-8, -84, 68, 74, '#1a2a5e', 3)) + [0, 1, 2].map(r => [0, 1, 2].map(c => R(-4 + c * 21, -80 + r * 24, 19, 21, '#2a4a9a', 1)).join('')).join('') + R(-8, -84, 68, 74, 'url(#g-gloss)', 3),
    stamp(S, p) { S.V('P', 'N', p.props.vmax * (0.15 + 0.85 * p.props.lux / 100) * (p.props.lux > 0 ? 1 : 0), 20, 'b'); }, live: A => `U = ${fV(A.v('P') - A.v('N'))} · I = ${mA(-A.i('b'))}`
  },
  fgen: {
    name: 'Funksiya generatori', cat: 'Asboblar', box: [-24, -76, 54, 0], info: "O'zgaruvchan signal beradi: sinus, to'g'ri burchak, uchburchak, arra. Chastota, amplituda va siljishni surgich bilan yoki raqam yozib belgilang. Ossilograf bilan birga ishlating.",
    pins: [{ n: 'OUT', x: 0, y: 0, label: 'Chiqish' }, { n: 'GND', x: 20, y: 0, label: 'GND', gnd: 2 }],
    props: { w: { label: 'Shakl', type: 'select', def: 'sin', options: [['sin', 'Sinus'], ['sq', "To'g'ri burchak"], ['tri', 'Uchburchak'], ['saw', 'Arra']] }, f: num('Chastota', 2, 'Hz', { min: 0.01, max: 100 }), amp: num('Amplituda', 2.5, 'V', { min: 0, max: 30 }), off: num('Siljish (offset)', 2.5, 'V', { min: -30, max: 30 }) },
    body: () => Ln(0, 0, 0, -8) + Ln(20, 0, 20, -8) + sh(R(-24, -76, 70, 68, '#2c3e50', 4)) + R(-18, -70, 58, 26, '#0b1a12', 2) + P('M-14,-57 q6,-14 12,0 t12,0 t12,0 t12,0', 'none', '#4ade80', 1.6) + C(-6, -30, 5, '#cbd5e1') + C(14, -30, 5, '#cbd5e1') + C(34, -30, 5, '#cbd5e1'),
    stamp(S, p) {
      const q = p.props, ph = (S.t * q.f) % 1, u = q.w === 'sin' ? Math.sin(ph * 6.2832) : q.w === 'sq' ? (ph < 0.5 ? 1 : -1) : q.w === 'tri' ? 4 * Math.abs(ph - 0.5) - 1 : 2 * ph - 1;
      S.V('OUT', 'GND', q.off + q.amp * u, 50, 'o');
    },
    live: A => `U = ${fV(A.v('OUT') - A.v('GND'))}`
  },
  scope: {
    name: 'Ossilograf (2 kanal)', cat: 'Asboblar', box: [-34, -112, 74, 0], info: "Kuchlanishning vaqt bo'yicha grafigini chizadi. CH1 (sariq) va CH2 (ko'k) ni o'lchanadigan nuqtalarga, GND ni sxema GND siga ulang. Vaqt va kuchlanish masshtabini surgich bilan yoki raqam yozib belgilang.",
    pins: [{ n: 'CH1', x: 0, y: 0, label: 'CH1 (sariq)' }, { n: 'CH2', x: 20, y: 0, label: 'CH2 (ko\'k)' }, { n: 'GND', x: 40, y: 0, label: 'GND' }],
    props: { tdiv: num('Vaqt/katak', 0.1, 's', { min: 0.001, max: 10 }), vdiv: num('Kuchlanish/katak', 1, 'V', { min: 0.01, max: 50 }) },
    body: () => lg([0, 20, 40]) + sh(R(-34, -112, 74, 104, '#2a2f36', 5)) + R(-28, -106, 62, 56, '#04120a', 3) + R(-28, -106, 62, 56, 'url(#g-gloss)', 3),
    dyn(p, st) {
      let s = ''; for (let i = 1; i < 6; i++) s += Ln(-28 + i * 62 / 6, -106, -28 + i * 62 / 6, -50, 'rgba(120,255,160,.18)', 0.5) + Ln(-28, -106 + i * 56 / 6, 34, -106 + i * 56 / 6, 'rgba(120,255,160,.18)', 0.5);
      s += Ln(-28, -78, 34, -78, 'rgba(120,255,160,.4)', 0.6);
      for (const [k, col] of [['h1', '#facc15'], ['h2', '#38bdf8']]) { const h = st[k]; if (!h || h.length < 2) continue; const sc = 9.33 / p.props.vdiv; s += P('M' + h.map((v, i) => (-28 + i * 62 / (h.length - 1)).toFixed(1) + ',' + clamp(-78 - v * sc, -106, -50).toFixed(1)).join(' L'), 'none', col, 1.2); }
      return s + T(-26, -43, 5, `${fmtSI(p.props.tdiv, 's')}/div · ${fmtSI(p.props.vdiv, 'V')}/div`, '#9fb3c8', '');
    },
    stamp(S) { S.R('CH1', 'GND', 1e6, 'a'); S.R('CH2', 'GND', 1e6, 'b'); },
    sub(V, p, st, dt) {
      st.h1 = st.h1 || []; st.h2 = st.h2 || []; st.acc = (st.acc || 0) + dt; const per = p.props.tdiv * 6 / 120;
      if (st.acc >= per) { st.acc = 0; st.h1.push(V('CH1') - V('GND')); st.h2.push(V('CH2') - V('GND')); if (st.h1.length > 120) { st.h1.shift(); st.h2.shift(); } }
    },
    live: A => `CH1 = ${fV(A.v('CH1') - A.v('GND'))} · CH2 = ${fV(A.v('CH2') - A.v('GND'))}`
  },

  // ---------- sensor modullari (AO/DO) ----------
  water: sensorModule({
    name: 'Suv sathi sensori', box: [-10, -118, 42, 0], lvlLabel: 'Suv sathi', lvlHint: "0 — quruq, 100 — zond to'liq suvda.", thHint: "suv shu darajadan oshsa DO = LOW (to'lib ketish signali).", def: 0, th: 50, doHigh: false, load: 20,
    info: "Plata ustidagi izlar suvga botganda tokni o'tkazadi. <b>AO</b>: suv qancha baland bo'lsa, kuchlanish shuncha katta. Idishdagi suv sathini aniqlash uchun.",
    pins: [['AO', 'AO (analog)'], ['VCC', 'VCC'], ['GND', 'GND']], ao: L => 0.2 + 3.6 * L, det: (L, th) => L >= th, led: [26, -36],
    body: () => lg([0, 10, 20]) + modPcb(-10, -118, 42, 110, 'url(#g-pcbblue)') + pinLbl(['S', '+', '-']) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => R(-4, -100 + i * 9, 30, 3, '#d9a648', 1)).join('') + C(26, -36, 2.4, '#ff4d4f'),
    dyn: p => R(-8, -118 + 108 * (1 - p.props.lvl / 100), 38, 108 * p.props.lvl / 100, '#3b82f6', 2, 'opacity=".35"')
  }),
  rain: sensorModule({
    name: "Yomg'ir sensori", box: [-12, -98, 44, 0], lvlLabel: "Yomg'ir miqdori", lvlHint: "0 — quruq plata, 100 — kuchli yomg'ir.", thHint: "namlik shu darajadan oshsa DO = LOW (yomg'ir boshlandi).", def: 0, th: 40, doHigh: false,
    info: "Plastinka ustiga tomchi tushsa, tokni o'tkazadi. <b>AO</b>: namlik ortgan sari kuchlanish kamayadi. <b>DO</b>: yomg'ir bo'lsa LOW.",
    pins: [['AO', 'AO'], ['DO', 'DO'], ['GND', 'GND'], ['VCC', 'VCC']], ao: L => 4.8 - 4 * L, det: (L, th) => L >= th, led: [32, -26],
    body: () => lg([0, 10, 20, 30]) + modPcb(-12, -52, 46, 44) + pinLbl(['A0', 'D0', 'G', '+']) + trim(4, -30) + C(32, -26, 2.4, '#ff4d4f') + sh(R(-12, -98, 44, 44, '#2c2f33', 3)) + [0, 1, 2, 3, 4, 5].map(i => P(`M-8,${-94 + i * 7} H${24 - (i % 2) * 4}`, 'none', '#d9a648', 2)).join(''),
    dyn: p => p.props.lvl > 10 ? [0, 1, 2].map(i => C(0 + i * 11, -80 + (i % 2) * 14, 2.4, '#38bdf8', `opacity="${p.props.lvl / 100}"`)).join('') : ''
  }),
  vibration: sensorModule({
    name: 'Tebranish sensori SW-420', box: [-12, -50, 42, 0], lvlLabel: 'Tebranish', lvlHint: "0 — tinch, 100 — kuchli silkinish.", thHint: "tebranish shu darajadan oshsa DO = HIGH.", def: 0, th: 30, doHigh: true,
    info: "Urilish yoki tebranishni sezadi: <b>DO</b> — tebranish chegaradan oshsa HIGH. Zarba, signalizatsiya, qulash aniqlagichlari uchun.",
    pins: [['VCC', 'VCC'], ['GND', 'GND'], ['DO', 'DO (tebranish = HIGH)']], ao: L => 0, det: (L, th) => L >= th, led: [28, -28],
    body: () => lg([0, 10, 20]) + modPcb(-12, -48, 44, 40) + pinLbl(['+', 'G', 'D0']) + trim(2, -28) + sh(R(14, -40, 14, 6, '#222', 2)) + C(28, -28, 2.4, '#ff4d4f')
  }),
  touch: sensorModule({
    name: 'Sensorli tugma TTP223', box: [-12, -50, 42, 0], lvlLabel: 'Bosim', lvlHint: "0 — tegilmagan, 100 — barmoq mahkam bosilgan.", thHint: "bosim shu darajadan oshsa DO = HIGH (tugma bosildi).", def: 0, th: 50, doHigh: true,
    info: "Sig'imli sensor: barmoq tekkizilganda <b>OUT = HIGH</b>. Mexanik tugma o'rniga ishlatiladi.",
    pins: [['VCC', 'VCC'], ['GND', 'GND'], ['DO', 'OUT (bosilsa HIGH)']], ao: L => 0, det: (L, th) => L >= th, led: [28, -14],
    body: () => lg([0, 10, 20]) + modPcb(-12, -48, 44, 40) + pinLbl(['+', 'G', 'O']) + C(10, -26, 12, '#e5e7eb', 'stroke="#9ca3af"') + C(10, -26, 5, '#9ca3af') + C(28, -14, 2.4, '#ff4d4f')
  }),
  line: sensorModule({
    name: "Chiziq sensori TCRT5000", box: [-12, -64, 46, 0], lvlLabel: 'Qaytgan nur', lvlHint: "0 — qora chiziq (nur yutiladi), 100 — oq sirt (nur qaytadi).", thHint: "qaytgan nur shu darajadan oshsa (oq sirt) DO = LOW.", def: 20, th: 50, doHigh: false,
    info: "IR nur yuzadan qaytishini o'lchaydi: oq yuza — ko'p qaytadi, qora chiziq — kam. <b>DO</b> = LOW oq yuzada. Robot-mashinada chiziq kuzatish uchun.",
    pins: [['AO', 'AO'], ['DO', 'DO'], ['GND', 'GND'], ['VCC', 'VCC']], ao: L => 4.6 - 4 * L, det: (L, th) => L >= th, led: [34, -26],
    body: () => lg([0, 10, 20, 30]) + modPcb(-12, -52, 48, 44) + pinLbl(['A0', 'D0', 'G', '+']) + trim(4, -30) + sh(R(2, -64, 12, 14, '#111', 2) + R(18, -64, 12, 14, '#dfe8f3', 2)) + C(34, -26, 2.4, '#ff4d4f')
  }),
  lightmod: sensorModule({
    name: "Yorug'lik moduli (LDR)", box: [-12, -66, 44, 0], lvlLabel: "Yorug'lik", lvlHint: "0 — qorong'i, 100 — juda yorug'.", thHint: "yorug'lik shu darajadan oshsa DO = LOW.", def: 50, th: 50, doHigh: false,
    info: "Fotorezistorli tayyor modul: <b>AO</b> — yorug'lik ko'p bo'lsa kuchlanish past. <b>DO</b>: qorong'ida HIGH.",
    pins: [['AO', 'AO'], ['GND', 'GND'], ['VCC', 'VCC'], ['DO', 'DO']], ao: L => 4.5 - 4.2 * L, det: (L, th) => L < th, doHigh: true, led: [32, -28],
    body: () => lg([0, 10, 20, 30]) + modPcb(-12, -54, 48, 46) + pinLbl(['A0', 'G', '+', 'D0']) + trim(4, -32) + C(16, -46, 7, '#e7b46a', 'stroke="#a8763a"') + C(32, -28, 2.4, '#ff4d4f')
  }),
  hall: {
    name: 'Xoll sensori (A3144)', cat: 'Sensorlar', box: [-5, -26, 25, 0], interact: 'toggle', info: "Magnit maydonini sezadi: magnit yaqinlashganda <b>OUT = LOW</b>. Tezlik o'lchagich, tugma o'rniga ishlatiladi. Chiqishga 10 kΩ pull-up kerak (yoki INPUT_PULLUP).",
    pins: [{ n: 'VCC', x: 0, y: 0, label: 'VCC' }, { n: 'GND', x: 10, y: 0, label: 'GND' }, { n: 'OUT', x: 20, y: 0, label: 'OUT (magnit = LOW)' }], props: { on: { label: 'Magnit', type: 'select', def: 0, options: [[0, 'Uzoqda'], [1, 'Yaqin']] } },
    body: () => lg([0, 10, 20]) + sh(P('M-4,-8 L24,-8 L24,-18 A14,11 0 0 0 -4,-18 Z', 'url(#g-black)')) + T(10, -13, 4.6, 'A3144', '#9aa0a6', mid),
    dyn: p => p.props.on ? sh(R(-4, -46, 12, 9, '#e5484d', 2) + R(8, -46, 12, 9, '#2f6fde', 2)) : '',
    stamp(S, p, st) { S.R('VCC', 'GND', 4000, 'pw'); if (st.pw && p.props.on) S.R('OUT', 'GND', 100, 'o'); }, after(A, p, st) { st.pw = powered(A, 'VCC', 'GND', 3); }
  },
  lm35: {
    name: 'Harorat sensori LM35', cat: 'Sensorlar', box: [-5, -24, 25, 0], info: "Chiqish kuchlanishi: <b>10 mV / °C</b> (0 °C da 0 V, 25 °C da 0.25 V). <code>t = analogRead(A0) * 500.0 / 1023;</code>",
    pins: [{ n: 'VS', x: 0, y: 0, label: '+Vs' }, { n: 'VO', x: 10, y: 0, label: 'Vout' }, { n: 'GND', x: 20, y: 0 }], props: { temp: { label: 'Harorat', type: 'range', min: 0, hint: "LM35: har 1 °C = 10 mV (25 °C → 0.25 V).", max: 150, step: 1, def: 25, live: true, fmt: v => v + ' °C' } },
    body: () => lg([0, 10, 20]) + sh(P('M-4,-10 L24,-10 L24,-20 A14,11 0 0 0 -4,-20 Z', 'url(#g-black)')) + T(10, -15, 5.5, 'LM35', '#aaa', mid),
    stamp(S, p, st) { S.R('VS', 'GND', 20000, 'pw'); S.V('VO', 'GND', st.pw ? p.props.temp * 0.01 : 0, 100, 'o'); }, after(A, p, st) { st.pw = powered(A, 'VS', 'GND', 3.5); }, live: A => `Vout = ${fV(A.v('VO'))}`
  },
  adxl: {
    name: 'Tezlanish sensori ADXL335', cat: 'Sensorlar', box: [-12, -56, 62, 0], info: "3 o'qli analog akselerometr: X, Y, Z chiqishlari. Tekis turganda ≈ 1.65 V (X, Y), Z ≈ 2 V. Qiyalikni slayder bilan o'zgartiring: X kuchlanishi o'zgaradi.",
    pins: [['VCC', 'VCC'], ['X', 'X'], ['Y', 'Y'], ['Z', 'Z'], ['GND', 'GND']].map(([n, label], i) => ({ n, x: i * 10, y: 0, label })),
    props: { tiltx: { label: "X o'qi qiyaligi", type: 'range', hint: "0° — gorizontal; ±90° — vertikal. Chiqish kuchlanishi qiyalikka qarab o'zgaradi.", min: -90, max: 90, step: 1, def: 0, live: true, fmt: v => v + '°' }, tilty: { label: "Y o'qi qiyaligi", type: 'range', hint: "0° — gorizontal; ±90° — vertikal. Chiqish kuchlanishi qiyalikka qarab o'zgaradi.", min: -90, max: 90, step: 1, def: 0, live: true, fmt: v => v + '°' } },
    body: () => lg([0, 10, 20, 30, 40]) + modPcb(-12, -54, 64, 46) + pinLbl(['+', 'X', 'Y', 'Z', 'G']) + sh(R(14, -40, 20, 20, '#1d1d1f', 2)) + T(24, -27, 5, 'ADXL', '#888', mid),
    stamp(S, p, st) { const k = st.pw ? 1 : 0, ax = Math.sin(p.props.tiltx * Math.PI / 180), ay = Math.sin(p.props.tilty * Math.PI / 180), az = Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay)); S.R('VCC', 'GND', 2000, 'pw'); S.V('X', 'GND', k * (1.65 + 0.33 * ax), 1000, 'ax'); S.V('Y', 'GND', k * (1.65 + 0.33 * ay), 1000, 'ay'); S.V('Z', 'GND', k * (1.65 + 0.33 * az), 1000, 'az'); },
    after(A, p, st) { st.pw = powered(A, 'VCC', 'GND', 3); }, live: A => `X = ${fV(A.v('X'))} · Y = ${fV(A.v('Y'))} · Z = ${fV(A.v('Z'))}`
  },
  pulse: {
    name: 'Puls sensori (yurak urishi)', cat: 'Sensorlar', box: [-4, -40, 24, 0], info: "Barmoqdagi qon oqimini yorug'lik bilan o'lchaydi: yurak urganda signal to'lqini paydo bo'ladi. Urish chastotasini (BPM) surgich bilan yoki raqam yozib belgilang. Chiqish analog pinga ulanadi.",
    pins: [{ n: 'S', x: 0, y: 0, label: 'Signal' }, { n: 'VCC', x: 10, y: 0, label: '+' }, { n: 'GND', x: 20, y: 0, label: '−' }], props: { bpm: num('Urish chastotasi', 72, 'BPM', { min: 30, max: 220 }) },
    body: () => lg([0, 10, 20]) + sh(C(10, -22, 15, '#2b7a4b')) + C(10, -22, 8, '#f87171', 'opacity=".9"') + P('M2,-22 l4,0 l2,-6 l4,12 l2,-6 l4,0', 'none', '#fff', 1.2),
    stamp(S, p, st) { S.R('VCC', 'GND', 1500, 'pw'); const ph = (S.t * p.props.bpm / 60) % 1, w = Math.exp(-Math.pow((ph - 0.12) / 0.05, 2)) * 1 + Math.exp(-Math.pow((ph - 0.32) / 0.07, 2)) * 0.35; S.V('S', 'GND', st.pw ? 1.6 + 1.4 * w : 0, 500, 's'); },
    after(A, p, st) { st.pw = powered(A, 'VCC', 'GND', 3); }, live: A => `Signal: ${fV(A.v('S'))}`
  }
};
