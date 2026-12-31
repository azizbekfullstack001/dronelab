// Sxema laboratoriyasi: mikrosxemalar (mantiqiy elementlar, 555, 74HC595, L293D, op-amp), drayverlar, displeylar va modullar.
import { R, C, T, P, Ln, mid, mA, fV, powered, modPcb, pinLbl, lg, trim, modLed } from './parts_extra.js';
import { fmtSI } from './units.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = (label, def, unit, o = {}) => ({ label, type: 'num', def, unit, ...o });
const sh = s => `<g filter="url(#sh)">${s}</g>`;

// ---------- DIP korpus ----------
function dipPins(names) {
  const h = names.length / 2;
  return names.map((n, i) => { const k = i + 1, bottom = k <= h, col = bottom ? k - 1 : names.length - k; return { n, x: col * 10, y: bottom ? 0 : -30, label: `${k}-pin: ${n}` }; });
}
function dipBody(names, title, color = 'url(#g-black)') {
  const h = names.length / 2, W = (h - 1) * 10;
  let s = '';
  for (let i = 0; i < h; i++) s += Ln(i * 10, 0, i * 10, -5, '#9aa1a8', 2.2) + Ln(i * 10, -30, i * 10, -25, '#9aa1a8', 2.2);
  s += sh(R(-6, -27, W + 12, 24, color, 2)) + R(-6, -27, W + 12, 24, 'url(#g-gloss)', 2) + `<path d="M-6,-18 a4,4 0 0 1 0,-6" fill="#0b0b0b"/>` + C(-2, -7, 1.4, '#777');
  s += T(W / 2, -13, 6, title, '#cfd4da', `${mid} font-weight="700"`);
  for (let i = 0; i < names.length; i++) { const q = dipPins(names)[i]; s += T(q.x, q.y === 0 ? -5.5 : -23, 3.6, names[i].replace(/\d$/, m => m), '#9aa0a6', mid); }
  return s;
}
const dipPart = (o) => ({ cat: 'Mikrosxemalar', box: [-8, -38, (o.names.length / 2 - 1) * 10 + 8, 8], pins: dipPins(o.names), body: () => dipBody(o.names, o.title), ...o });

// ---------- mantiqiy elementlar ----------
const N14 = ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'];
const GATE_DEFS = {
  g7400: { name: 'NAND — 74HC00', title: '74HC00', names: N14, gates: [['1A', '1B', '1Y'], ['2A', '2B', '2Y'], ['3A', '3B', '3Y'], ['4A', '4B', '4Y']], fn: (a, b) => !(a && b), info: "4 ta ikki kirishli <b>NAND</b> (VA-EMAS): chiqish faqat ikkala kirish 1 bo'lganda 0 bo'ladi. NAND dan istalgan mantiqiy sxema yig'ish mumkin." },
  g7408: { name: 'AND — 74HC08', title: '74HC08', names: N14, gates: [['1A', '1B', '1Y'], ['2A', '2B', '2Y'], ['3A', '3B', '3Y'], ['4A', '4B', '4Y']], fn: (a, b) => a && b, info: "4 ta <b>AND</b> (VA): chiqish faqat ikkala kirish 1 bo'lganda 1." },
  g7432: { name: 'OR — 74HC32', title: '74HC32', names: N14, gates: [['1A', '1B', '1Y'], ['2A', '2B', '2Y'], ['3A', '3B', '3Y'], ['4A', '4B', '4Y']], fn: (a, b) => a || b, info: "4 ta <b>OR</b> (YOKI): kirishlardan kamida bittasi 1 bo'lsa chiqish 1." },
  g7486: { name: 'XOR — 74HC86', title: '74HC86', names: N14, gates: [['1A', '1B', '1Y'], ['2A', '2B', '2Y'], ['3A', '3B', '3Y'], ['4A', '4B', '4Y']], fn: (a, b) => a !== b, info: "4 ta <b>XOR</b>: kirishlar har xil bo'lganda chiqish 1. Yarim summator va juftlikni tekshirishda ishlatiladi." },
  g7402: { name: 'NOR — 74HC02', title: '74HC02', names: ['1Y', '1A', '1B', '2Y', '2A', '2B', 'GND', '3A', '3B', '3Y', '4A', '4B', '4Y', 'VCC'], gates: [['1A', '1B', '1Y'], ['2A', '2B', '2Y'], ['3A', '3B', '3Y'], ['4A', '4B', '4Y']], fn: (a, b) => !(a || b), info: "4 ta <b>NOR</b> (YOKI-EMAS): chiqish faqat ikkala kirish 0 bo'lganda 1." },
  g7404: { name: 'NOT (inverter) — 74HC04', title: '74HC04', names: ['1A', '1Y', '2A', '2Y', '3A', '3Y', 'GND', '4Y', '4A', '5Y', '5A', '6Y', '6A', 'VCC'], gates: [['1A', null, '1Y'], ['2A', null, '2Y'], ['3A', null, '3Y'], ['4A', null, '4Y'], ['5A', null, '5Y'], ['6A', null, '6Y']], fn: a => !a, info: "6 ta <b>NOT</b> (inverter): kirishning teskarisini beradi. VCC ga 5V, GND ga GND ulang, ishlatilmagan kirishlarni GND ga ulang." }
};
function gatePart(d) {
  return dipPart({
    name: d.name, title: d.title, names: d.names, info: d.info + " Breadboard markaziy ariqchasiga qo'ying. Pin 14 — VCC (5V), pin 7 — GND.",
    stamp(S, p, st) {
      const vcc = S.vp('VCC') - S.vp('GND'), pw = vcc > 2.5, hi = k => (S.vp(k) - S.vp('GND')) > 0.5 * vcc;
      S.R('VCC', 'GND', pw ? 3000 : 1e6, 'pw');
      d.gates.forEach(([a, b, y], gi) => { S.R(a, 'GND', 1e7, 'a' + gi); if (b) S.R(b, 'GND', 1e7, 'b' + gi); if (pw) S.V(y, 'GND', d.fn(hi(a), b ? hi(b) : false) ? vcc - 0.05 : 0.05, 40, 'y' + gi); });
    },
    after(A, p, st) { st.pw = powered(A, 'VCC', 'GND', 2.5); if (!st.pw) st.why = 'Quvvatlanmagan: 14-pin → 5V, 7-pin → GND.'; else st.why = ''; },
    live: (A, p, st) => st.why ? `<span style="color:#fcd34d">${st.why}</span>` : d.gates.map(([a, b, y], i) => `${i + 1}: ${A.v(a) > 2.5 ? 1 : 0}${b ? ',' + (A.v(b) > 2.5 ? 1 : 0) : ''} → ${A.v(y) > 2.5 ? 1 : 0}`).join(' · ')
  });
}

// ---------- 555 taymer ----------
const NE555 = dipPart({
  name: 'Taymer NE555', title: 'NE555', names: ['GND', 'TRIG', 'OUT', 'RESET', 'CTRL', 'THR', 'DIS', 'VCC'],
  info: "Mashhur taymer mikrosxema. <b>Astabil</b> rejimda (R1, R2, C bilan) o'z-o'zidan tebranadi: <b>f ≈ 1.44 / ((R1 + 2·R2)·C)</b>. TRIG &lt; 1/3·VCC bo'lsa chiqish 1 bo'ladi, THR &gt; 2/3·VCC bo'lsa 0. DIS — kondensatorni zaryadsizlantiruvchi tranzistor. RESET ni VCC ga ulang.",
  stamp(S, p, st) {
    const vcc = S.vp('VCC') - S.vp('GND'), pw = vcc > 4;
    S.R('VCC', 'GND', pw ? 600 : 1e6, 'pw'); S.R('VCC', 'CTRL', 5000, 'r1'); S.R('CTRL', 'GND', 10000, 'r2'); S.R('THR', 'GND', 1e7, 'th'); S.R('TRIG', 'GND', 1e7, 'tr'); S.R('RESET', 'GND', 1e6, 'rs');
    if (pw) { S.V('OUT', 'GND', st.q ? vcc - 1.2 : 0.1, 60, 'o'); S.SW('DIS', 'GND', 15, () => !st.q, 'dis'); }
  },
  sub(V, p, st) {
    const vcc = V('VCC') - V('GND'); if (vcc < 4) { st.q = 0; return; }
    const vc = V('CTRL') - V('GND'), thr = V('THR') - V('GND'), trg = V('TRIG') - V('GND'), rst = V('RESET') - V('GND');
    if (rst < 0.7) st.q = 0; else if (trg < vc / 2) st.q = 1; else if (thr > vc) st.q = 0;
  },
  after(A, p, st) { st.pw = powered(A, 'VCC', 'GND', 4); },
  live: (A, p, st) => st.pw ? `Chiqish: ${st.q ? 'HIGH' : 'LOW'} · THR = ${fV(A.v('THR'))} · TRIG = ${fV(A.v('TRIG'))}` : '<span style="color:#fcd34d">Quvvatlanmagan (8-pin → 5V, 1-pin → GND)</span>'
});

// ---------- 74HC595 siljitish registri ----------
const HC595 = dipPart({
  name: 'Siljitish registri 74HC595', title: '74HC595', names: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'GND', 'Q7S', 'MR', 'SHCP', 'STCP', 'OE', 'DS', 'Q0', 'VCC'],
  info: "3 ta Arduino pini bilan 8 ta chiqishni boshqaradi. <b>DS</b> — ma'lumot, <b>SHCP</b> — siljitish soati, <b>STCP</b> — «yozish» (latch) soati. Kod: <code>digitalWrite(latch, LOW); shiftOut(data, clock, MSBFIRST, 0b10100101); digitalWrite(latch, HIGH);</code> MR → 5V, OE → GND ga ulanadi.",
  stamp(S, p, st) {
    const vcc = S.vp('VCC') - S.vp('GND'), pw = vcc > 2.5, oe = (S.vp('OE') - S.vp('GND')) < 0.5 * vcc;
    S.R('VCC', 'GND', pw ? 4000 : 1e6, 'pw'); for (const k of ['DS', 'SHCP', 'STCP', 'MR', 'OE']) S.R(k, 'GND', 1e7, 'i' + k);
    for (let i = 0; i < 8; i++) { const n = 'Q' + i; if (pw && oe) S.V(n, 'GND', ((st.latch || 0) >> i) & 1 ? vcc - 0.1 : 0.1, 90, 'q' + i); }
    if (pw) S.V('Q7S', 'GND', ((st.sr || 0) >> 7) & 1 ? vcc - 0.1 : 0.1, 90, 'qs');
  },
  onWrite(ctx, p, st, pin, v) {
    if (!st.pw0) return; const nSh = ctx.net('SHCP'), nSt = ctx.net('STCP'), me = ctx.pinNet(pin);
    if (ctx.level(ctx.net('MR'), 1) === 0) st.sr = 0;
    if (me === nSh && v === 1 && ctx.level(ctx.net('MR'), 1)) st.sr = (((st.sr || 0) << 1) | ctx.level(ctx.net('DS'), 0)) & 255;
    if (me === nSt && v === 1) st.latch = st.sr || 0;
  },
  after(A, p, st) { st.pw0 = powered(A, 'VCC', 'GND', 2.5); },
  live: (A, p, st) => `Registr: ${(st.sr || 0).toString(2).padStart(8, '0')} · Chiqish: ${(st.latch || 0).toString(2).padStart(8, '0')}`
});

// ---------- Motor drayverlari ----------
function bridgeStamp(S, ch, VS) {
  for (const [en, i1, i2, o1, o2] of ch) {
    S.R(i1, 'GND', 1e6, 'x' + i1); S.R(i2, 'GND', 1e6, 'x' + i2); if (en) S.R(en, 'GND', 1e6, 'x' + en);
    const E = v => en ? v(en) - v('GND') > 2.5 : true, hi = (v, k) => v(k) - v('GND') > 2.5;
    S.SW(o1, VS, 1.1, v => E(v) && hi(v, i1), 'h' + o1); S.SW(o1, 'GND', 0.9, v => E(v) && !hi(v, i1), 'l' + o1);
    S.SW(o2, VS, 1.1, v => E(v) && hi(v, i2), 'h' + o2); S.SW(o2, 'GND', 0.9, v => E(v) && !hi(v, i2), 'l' + o2);
  }
}
const L293D = dipPart({
  name: 'Motor drayveri L293D', title: 'L293D', names: ['EN1', 'IN1', 'OUT1', 'GND', 'GND2', 'OUT2', 'IN2', 'VCC2', 'EN2', 'IN3', 'OUT3', 'GND3', 'GND4', 'OUT4', 'IN4', 'VCC1'],
  info: "2 ta DC motorni ikki yo'nalishda boshqaradi (H-ko'prik). <b>VCC1</b> — mantiq (5V), <b>VCC2</b> — motor quvvati (4.5–36 V), <b>EN</b> — yoqish (PWM bilan tezlik), <b>IN1/IN2</b> — yo'nalish: HIGH/LOW — oldinga, LOW/HIGH — orqaga. GND pinlari ichida ulangan.",
  links: () => [['GND', 'GND2', 'GND3', 'GND4']],
  stamp(S) { S.R('VCC1', 'GND', 4000, 'pw'); S.R('VCC2', 'GND', 1e5, 'pw2'); bridgeStamp(S, [['EN1', 'IN1', 'IN2', 'OUT1', 'OUT2'], ['EN2', 'IN3', 'IN4', 'OUT3', 'OUT4']], 'VCC2'); },
  live: A => `OUT1–OUT2: ${fV(A.v('OUT1') - A.v('OUT2'))} · OUT3–OUT4: ${fV(A.v('OUT3') - A.v('OUT4'))}`
});

const L298N = {
  name: 'Motor drayveri L298N (modul)', cat: 'Mikrosxemalar', box: [-14, -82, 120, 8],
  info: "Avtomobil-robot kitlarida keng tarqalgan modul. Pastda: <b>ENA, IN1, IN2, IN3, IN4, ENB</b> — Arduino pinlari; <b>12V, GND, 5V</b> — quvvat. Yuqorida: A motor (OUT1, OUT2) va B motor (OUT3, OUT4). ENA/ENB jumper o'rnatilgan bo'lsa motor doim yoqilgan (tezlikni PWM bilan boshqarish uchun jumperni oling).",
  pins: [['ENA', 0], ['IN1', 10], ['IN2', 20], ['IN3', 30], ['IN4', 40], ['ENB', 50], ['V12', 70], ['GND', 80], ['V5', 90]].map(([n, x]) => ({ n, x, y: 0, label: n === 'V12' ? '12V (motor quvvati)' : n === 'V5' ? '5V' : n })).concat([['OUT1', 10], ['OUT2', 20], ['OUT3', 60], ['OUT4', 70]].map(([n, x]) => ({ n, x, y: -72, label: n }))),
  props: { ja: { label: 'ENA jumperi', type: 'select', def: 1, options: [[1, 'Bor (doim yoqilgan)'], [0, "Yo'q (ENA pindan)"]] }, jb: { label: 'ENB jumperi', type: 'select', def: 1, options: [[1, 'Bor (doim yoqilgan)'], [0, "Yo'q (ENB pindan)"]] } },
  body: () => [0, 10, 20, 30, 40, 50, 70, 80, 90].map(x => Ln(x, 0, x, -6, '#8d949c', 2)).join('') + sh(R(-14, -80, 120, 74, '#a1121a', 4)) + R(-8, -62, 56, 40, '#111', 2) + R(60, -62, 40, 40, '#111', 2) + R(-8, -62, 56, 8, '#c0c4c9', 1) + T(20, -41, 8, 'L298N', '#d9d9d9', `${mid} font-weight="800"`) + ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB'].map((t, i) => T(i * 10, -9, 4, t, '#fff', mid)).join('') + ['12V', 'GND', '5V'].map((t, i) => T(70 + i * 10, -9, 4, t, '#fff', mid)).join('') + ['O1', 'O2', 'O3', 'O4'].map((t, i) => T([10, 20, 60, 70][i], -68, 4, t, '#fff', mid)).join(''),
  stamp(S, p) {
    const vin = S.vp('V12') - S.vp('GND'); S.R('V12', 'GND', vin > 6 ? 800 : 1e6, 'pw'); S.V('V5', 'GND', vin > 7 ? 5 : 0, 5, 'r5');
    bridgeStamp(S, [[p.props.ja ? null : 'ENA', 'IN1', 'IN2', 'OUT1', 'OUT2'], [p.props.jb ? null : 'ENB', 'IN3', 'IN4', 'OUT3', 'OUT4']], 'V12');
    if (p.props.ja) S.R('ENA', 'GND', 1e7, 'ena'); if (p.props.jb) S.R('ENB', 'GND', 1e7, 'enb');
  },
  live: A => `A motor: ${fV(A.v('OUT1') - A.v('OUT2'))} · B motor: ${fV(A.v('OUT3') - A.v('OUT4'))}`
};

// ---------- Operatsion kuchaytirgich ----------
const OPAMP = dipPart({
  name: 'Operatsion kuchaytirgich (LM741/LM358)', title: 'LM358', names: ['OFS1', 'INM', 'INP', 'VM', 'OFS2', 'OUT', 'VP', 'NC'],
  info: "Kuchlanish kuchaytirgichi (kuchaytirish ≈ 100 000). <b>INP</b> (+) va <b>INM</b> (−) kirishlari, <b>OUT</b> chiqish. Manfiy teskari aloqa bilan kuchaytirgich: Ku = 1 + Rf/Rg. Teskari aloqasiz — komparator. VP ← 5–12 V, VM ← GND. Chiqish VP dan 1.5 V past gacha chiqadi.",
  stamp(S, p, st) {
    const vp = S.vp('VP'), vm = S.vp('VM'); S.R('VP', 'VM', vp - vm > 2 ? 3000 : 1e6, 'pw'); S.R('INP', 'VM', 1e9, 'ip'); S.R('INM', 'VM', 1e9, 'im');
    if (vp - vm > 2) S.OA('OUT', 'INP', 'INM', vp - 1.5, vm + 0.05, 1e5, 75, 'oa');
  },
  after(A, p, st) { st.pw = powered(A, 'VP', 'VM', 2); },
  live: (A, p, st) => st.pw ? `Farq: ${((A.v('INP') - A.v('INM')) * 1000).toFixed(2)} mV · Chiqish: ${fV(A.v('OUT'))}` : '<span style="color:#fcd34d">Quvvatlanmagan: VP → 5V, VM → GND</span>'
});

// ---------- kuchlanish stabilizatori ----------
const REG = {
  name: 'Kuchlanish stabilizatori (7805)', cat: 'Mikrosxemalar', box: [-8, -50, 28, 0], info: "Kirish kuchlanishini barqaror chiqishga aylantiradi (7805 — 5 V, 7812 — 12 V, AMS1117 — 3.3 V). Kirish kamida chiqishdan 2 V baland bo'lishi kerak. Chiqish kuchlanishini qo'lda yozing. Ortiqcha quvvat issiqlikka aylanadi.",
  pins: [{ n: 'IN', x: 0, y: 0, label: 'Kirish (IN)' }, { n: 'GND', x: 10, y: 0, label: 'GND' }, { n: 'OUT', x: 20, y: 0, label: 'Chiqish (OUT)' }], props: { vout: num('Chiqish kuchlanishi', 5, 'V', { min: 1.2, max: 24 }) },
  body: () => lg([0, 10, 20]) + sh(R(-8, -30, 36, 24, '#1f1f1f', 1) + R(-8, -50, 36, 20, 'url(#g-steel)', 1)) + C(10, -41, 4, '#6b7280') + T(10, -14, 6, 'LM7805', '#aaa', mid),
  stamp(S, p) { const vin = S.vp('IN') - S.vp('GND'), e = clamp(Math.min(p.props.vout, vin - 2), 0, 99); S.R('IN', 'GND', 3000, 'q'); S.V('OUT', 'GND', e, 0.6, 'o'); },
  after(A, p, st) { const io = Math.abs(A.i('o')), dv = Math.max(0, A.v('IN') - A.v('OUT')); st.w = io * dv; if (st.w > 3) A.alert({ key: 'reg' + p.id, part: p.id, title: `🔥 Stabilizator qizib ketdi: ${st.w.toFixed(1)} Vt`, body: `Kirish va chiqish farqi ${dv.toFixed(1)} V, tok ${(io * 1000).toFixed(0)} mA — ${st.w.toFixed(1)} Vt issiqlik. Radiatorsiz bu juda ko'p.`, fix: "Kirish kuchlanishini kamaytiring yoki yuk tokini kichraytiring." }); },
  live: (A, p, st) => `IN = ${fV(A.v('IN'))} · OUT = ${fV(A.v('OUT'))} · Issiqlik: ${(st.w || 0).toFixed(2)} Vt`
};
// ---------- optopara ----------
const OPTO = dipPart({
  name: 'Optopara 4N35', title: '4N35', names: ['A', 'K', 'NC1', 'E', 'C', 'B'],
  info: "LED va fototranzistor bitta korpusda: ular orasida elektr aloqa yo'q, faqat yorug'lik. Yuqori kuchlanishli zanjirni Arduinodan ajratish (galvanik izolyatsiya) uchun. LED ga rezistor orqali tok bering (≈10 mA), fototranzistor C–E orasida kalitga o'xshab ishlaydi.",
  stamp(S, p, st) { S.D('A', 'K', 1.25, 40, 'd'); S.SW('C', 'E', 150, () => st.on, 'ce'); S.R('B', 'E', 1e7, 'be'); },
  after(A, p, st) { st.on = A.i('d') > 0.002; },
  dyn: (p, st) => st.on ? C(10, -15, 4, '#ff6a4d', 'filter="url(#glow)"') : '', live: (A, p, st) => `LED toki: ${mA(A.i('d'))} · fototranzistor: ${st.on ? 'OCHIQ' : 'yopiq'}`
});

// ---------- Qadamli motor + ULN2003 ----------
const STEPPER = {
  name: 'Qadamli motor 28BYJ-48 + ULN2003', cat: 'Chiqish', box: [-30, -108, 120, 8],
  info: "Aniq burchakka buriladigan motor. ULN2003 plata IN1–IN4 pinlari motorning 4 ta cho'lg'amini ketma-ket yoqadi: <code>1000 → 0100 → 0010 → 0001</code> (har bir o'zgarish — 1 qadam). Kamaytirgich tufayli 2048 qadam = 1 to'liq aylanish. Qadamlar orasida 2–3 ms kuting. + ← 5V, − ← GND.",
  pins: [['IN1', 0], ['IN2', 10], ['IN3', 20], ['IN4', 30], ['GND', 40], ['VCC', 50]].map(([n, x]) => ({ n, x, y: 0, label: n === 'VCC' ? '+ (5V)' : n === 'GND' ? '− (GND)' : n })),
  body: () => [0, 10, 20, 30, 40, 50].map(x => Ln(x, 0, x, -6, '#8d949c', 2)).join('') + sh(R(-30, -34, 112, 28, '#1d5fb5', 3)) + R(-6, -30, 70, 18, '#111', 2) + T(29, -18, 6, 'ULN2003', '#ccc', mid) + ['IN1', 'IN2', 'IN3', 'IN4', '-', '+'].map((t, i) => T(i * 10, -9, 4, t, '#dbeafe', mid)).join('') + sh(C(30, -70, 32, '#b9c0c8')) + C(30, -70, 28, 'url(#g-steel)') + R(27, -108, 6, 10, '#d6c7a0', 1),
  dyn: (p, st) => { const a = (st.deg || 0); return `<g transform="rotate(${a.toFixed(1)} 30 -70)">${C(30, -70, 9, '#2b2d30')}${R(28.5, -90, 3, 20, '#e11', 1)}</g>` + T(30, -108, 7, (((st.steps || 0) % 2048 + 2048) % 2048).toFixed(0) + ' / 2048', '#1d4ed8', mid) ; },
  stamp(S, p, st) { S.R('VCC', 'GND', 1e5, 'pw'); ['IN1', 'IN2', 'IN3', 'IN4'].forEach((k, i) => { S.R(k, 'GND', 1e5, 'in' + i); S.SW('VCC', 'GND', 100, v => v(k) - v('GND') > 2.5 && v('VCC') - v('GND') > 3, 'c' + i); }); },
  sub(V, p, st) {
    if (V('VCC') - V('GND') < 3) return; const on = ['IN1', 'IN2', 'IN3', 'IN4'].map(k => V(k) - V('GND') > 2.5); st.coil = on; if (!on.some(Boolean)) return;
    let sx = 0, sy = 0; on.forEach((e, i) => { if (e) { sx += Math.cos(i * Math.PI / 2); sy += Math.sin(i * Math.PI / 2); } }); if (Math.hypot(sx, sy) < 1e-6) return;
    const th = Math.atan2(sy, sx); if (st.th === undefined) { st.th = th; st.steps = st.steps || 0; return; }
    let d = th - st.th; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; st.th = th; st.steps = (st.steps || 0) + d / (Math.PI / 2); st.deg = st.steps / 2048 * 360;
  },
  live: (A, p, st) => `Qadam: ${(st.steps || 0).toFixed(0)} · Burchak: ${(st.deg || 0).toFixed(1)}°`
};

// ---------- DHT harorat/namlik ----------
const DHT = {
  name: 'Harorat va namlik DHT11/DHT22', cat: 'Sensorlar', box: [-8, -70, 38, 0],
  info: "Havo harorati va namligini raqamli o'lchaydi. Pinlar: VCC (5V), DATA (Arduino pini), NC (ishlatilmaydi), GND. Kod: <code>DHT dht(2, DHT22); dht.begin(); float t = dht.readTemperature(); float h = dht.readHumidity();</code> Harorat va namlikni surgich bilan yoki raqam yozib belgilang.",
  pins: [['VCC', 'VCC'], ['DATA', 'DATA'], ['NC', 'NC (ishlatilmaydi)'], ['GND', 'GND']].map(([n, label], i) => ({ n, x: i * 10, y: 0, label })),
  props: { kind: { label: 'Turi', type: 'select', def: 22, options: [[11, 'DHT11 (±2 °C)'], [22, 'DHT22 (±0.5 °C)']] }, temp: num('Harorat', 24.5, '°C', { min: -40, max: 80 }), hum: num('Namlik', 45, '%', { min: 0, max: 100 }) },
  body: p => [0, 10, 20, 30].map(x => Ln(x, 0, x, -8, '#8d949c', 2)).join('') + sh(R(-8, -68, 46, 60, p.props.kind === 11 ? '#2d7fd1' : '#e8e8e8', 3)) + R(-8, -68, 46, 60, 'url(#g-gloss)', 3) + [0, 1, 2, 3, 4, 5].map(i => R(-3, -60 + i * 4.5, 36, 2, 'rgba(0,0,0,.25)', 1)).join('') + T(15, -22, 6, p.props.kind === 11 ? 'DHT11' : 'DHT22', p.props.kind === 11 ? '#e6f1ff' : '#555', `${mid} font-weight="700"`),
  dyn: p => T(15, -74, 6.5, `${p.props.temp}°C · ${p.props.hum}%`, '#1d4ed8', `${mid} font-weight="700"`),
  stamp(S, p, st) { S.R('VCC', 'GND', 4000, 'pw'); S.R('DATA', 'VCC', 100000, 'pu'); },
  after(A, p, st) { st.pw = powered(A, 'VCC', 'GND', 3); },
  live: (A, p, st) => st.pw ? `T = ${p.props.temp} °C · H = ${p.props.hum} %` : '<span style="color:#fcd34d">Quvvatlanmagan: VCC → 5V, GND → GND</span>'
};

// ---------- OLED SSD1306 ----------
const FONT = (ch) => ch;
const OLED = {
  name: 'OLED displey 128×64 (SSD1306, I2C)', cat: 'Chiqish', box: [-14, -112, 74, 0],
  info: "Kichik monoxrom grafik ekran. 4 ta sim: GND, VCC, <b>SCL → A5</b>, <b>SDA → A4</b>. Kod: <code>Adafruit_SSD1306 display(128, 64, &Wire, -1); display.begin(SSD1306_SWITCHCAPVCC, 0x3C); display.clearDisplay(); display.setTextSize(2); display.setTextColor(SSD1306_WHITE); display.setCursor(0,0); display.println(\"Salom\"); display.display();</code>",
  pins: [['GND', 'GND'], ['VCC', 'VCC'], ['SCL', 'SCL (= A5)'], ['SDA', 'SDA (= A4)']].map(([n, label], i) => ({ n, x: i * 10, y: 0, label })),
  props: { color: { label: 'Rangi', type: 'select', def: 'white', options: [['white', 'Oq'], ['blue', "Ko'k"], ['yellow', 'Sariq-ko\'k']] } },
  body: () => [0, 10, 20, 30].map(x => Ln(x, 0, x, -6, '#8d949c', 2)).join('') + sh(R(-14, -112, 74, 106, '#1b2430', 4)) + R(-10, -104, 66, 38, '#000', 2) + ['GND', 'VCC', 'SCL', 'SDA'].map((t, i) => T(i * 10, -9, 4.4, t, '#e6efff', mid)).join(''),
  dyn(p, st) {
    const col = { white: '#f4f4f4', blue: '#7cc2ff', yellow: '#ffe34d' }[p.props.color], ops = st.pw ? (st.ops || []) : [], k = 0.5, ox = -10 + 1, oy = -104 + 3.5; // 128x64 -> 64x32
    let s = R(-10, -104, 66, 38, st.pw ? '#02060a' : '#000', 2);
    for (const o of ops) {
      const c = o.c ? col : '#02060a';
      if (o.t === 'p') s += R(ox + o.x * k, oy + o.y * k, k, k, c);
      else if (o.t === 'l') s += Ln(ox + o.x0 * k + k / 2, oy + o.y0 * k + k / 2, ox + o.x1 * k + k / 2, oy + o.y1 * k + k / 2, c, Math.max(0.6, k * 1.1));
      else if (o.t === 'r') s += o.f ? R(ox + o.x * k, oy + o.y * k, o.w * k, o.h * k, c) : `<rect x="${ox + o.x * k}" y="${oy + o.y * k}" width="${o.w * k}" height="${o.h * k}" fill="none" stroke="${c}" stroke-width="${k}"/>`;
      else if (o.t === 'o') s += `<circle cx="${ox + o.x * k}" cy="${oy + o.y * k}" r="${o.r * k}" fill="${o.f ? c : 'none'}" stroke="${c}" stroke-width="${k}"/>`;
      else if (o.t === 'c') s += `<text x="${ox + o.x * k}" y="${oy + (o.y + 7 * o.s) * k}" font-size="${7.4 * o.s * k * 1.0}" font-family="Consolas,monospace" font-weight="700" fill="${c}" textLength="${5.6 * o.s * k}" lengthAdjust="spacingAndGlyphs">${String(o.ch).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
    }
    return s + (st.why ? T(22, -85, 5, st.why.slice(0, 22), '#fcd34d', mid) : '');
  },
  stamp(S) { S.R('VCC', 'GND', 3000, 'pw'); S.R('SDA', 'VCC', 4700, 'sda'); S.R('SCL', 'VCC', 4700, 'scl'); },
  after(A, p, st) {
    const B = A.board, pw = powered(A, 'VCC', 'GND', 2.8), bus = A.net('SDA') >= 0 && A.net('SDA') === A.unoNet(18) && A.net('SCL') === A.unoNet(19); st.pw = pw;
    st.why = !pw ? 'Quvvat yo\'q' : !bus ? 'I2C: SDA→A4, SCL→A5' : !(B && B.oled && B.oled.inited) ? 'display.begin() yo\'q' : ''; st.ops = pw && bus && B && B.oled && B.oled.inited ? B.oled.shown : [];
  },
  live: (A, p, st) => st.why ? `<span style="color:#fcd34d">${st.why}</span>` : 'I2C aloqa: ✔'
};

// ---------- NeoPixel ----------
function neoPart(ring) {
  return {
    name: ring ? 'NeoPixel halqa (WS2812B)' : 'NeoPixel chiziq (WS2812B)', cat: 'Chiqish', box: ring ? [-14, -64, 74, 0] : [-8, -26, 160, 0],
    info: "Har bir LED rangi va yorqinligi alohida boshqariladigan «aqlli» yorug'lik. 3 ta sim: <b>5V</b>, <b>DIN</b> (Arduino pini), <b>GND</b>. Kod: <code>Adafruit_NeoPixel strip(8, 6, NEO_GRB + NEO_KHZ800); strip.begin(); strip.setPixelColor(0, strip.Color(255, 0, 0)); strip.show();</code> Har bir LED ≈ 60 mA (to'liq oq). Soni surgich bilan yoki raqam yozib belgilanadi.",
    pins: [{ n: 'VCC', x: 0, y: 0, label: '5V' }, { n: 'DIN', x: 10, y: 0, label: 'DIN (ma\'lumot)' }, { n: 'GND', x: 20, y: 0, label: 'GND' }],
    props: { n: num('LED soni', ring ? 12 : 8, '', { min: 1, max: ring ? 24 : 16, int: true }) },
    body: p => { const n = Math.round(p.props.n); let s = [0, 10, 20].map(x => Ln(x, 0, x, -6, '#8d949c', 2)).join(''); if (ring) return s + sh(C(23, -36, 32, '#111')) + C(23, -36, 18, '#02060a') + Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 - 1.57; return R(23 + Math.cos(a) * 25 - 4, -36 + Math.sin(a) * 25 - 4, 8, 8, '#f3f3ee', 1.5); }).join(''); return s + sh(R(-8, -22, n * 14 + 6, 16, '#111', 2)) + Array.from({ length: n }, (_, i) => R(-4 + i * 14, -19, 10, 10, '#f3f3ee', 1.5)).join(''); },
    dyn(p, st) { const n = Math.round(p.props.n), px = st.px || []; if (!st.pw) return ''; return Array.from({ length: n }, (_, i) => { const c = px[i] || [0, 0, 0], col = `rgb(${c[0]},${c[1]},${c[2]})`, lit = c[0] + c[1] + c[2] > 12; const [cx, cy] = ring ? [23 + Math.cos(i / n * 6.283 - 1.57) * 25, -36 + Math.sin(i / n * 6.283 - 1.57) * 25] : [1 + i * 14, -14]; return R(cx - 3.5, cy - 3.5, 7, 7, lit ? col : '#d8d8d2', 1.5) + (lit ? C(cx, cy, 8, col, 'opacity=".55" filter="url(#glow)"') : ''); }).join(''); },
    stamp(S, p, st) { const n = Math.round(p.props.n), px = st.px || [], lum = px.slice(0, n).reduce((a, c) => a + (c[0] + c[1] + c[2]) / 765, 0); S.R('VCC', 'GND', 5 / (0.001 * n + 0.058 * lum), 'pw'); S.R('DIN', 'GND', 1e6, 'din'); },
    after(A, p, st) { st.pw = powered(A, 'VCC', 'GND', 3.2); const i = Math.abs(A.i('pw')) * 1000; if (i > 500 && !st.warn) { st.warn = true; A.alert({ key: 'neo' + p.id, part: p.id, title: `NeoPixel ${i.toFixed(0)} mA tortmoqda`, body: "Ko'p NeoPixel to'liq yorqinlikda USB (500 mA) dan ko'p tok oladi.", fix: "Yorqinlikni kamaytiring (setBrightness) yoki tashqi 5V manba ishlating." }); } },
    onNeo(ctx, p, st, pin, colors) { if (ctx.pinNet(pin) !== ctx.net('DIN') || ctx.net('DIN') < 0) return; st.px = colors; },
    live: (A, p, st) => `Tok: ${mA(A.i('pw'))}`
  };
}

// ---------- LED shkalasi, matritsa, 4 xonali 7-segment ----------
const LEDBAR = {
  name: 'LED shkala (10 ta)', cat: 'Chiqish', box: [-10, -36, 110, 6],
  info: "10 ta mustaqil LED bitta korpusda (volume indikatori). Pastki qatordagi A1–A10 — anodlar (+), yuqoridagi K1–K10 — katodlar (−) qarama-qarshi. Har bir LED ga rezistor kerak. Breadboard markaziga qo'ying.",
  pins: Array.from({ length: 20 }, (_, i) => i < 10 ? { n: 'A' + (i + 1), x: i * 10, y: 0, label: `${i + 1}-LED anodi` } : { n: 'K' + (20 - i), x: (19 - i) * 10, y: -30, label: `${20 - i}-LED katodi` }),
  body: () => Array.from({ length: 10 }, (_, i) => Ln(i * 10, 0, i * 10, -5, '#9aa1a8', 2) + Ln(i * 10, -30, i * 10, -25, '#9aa1a8', 2)).join('') + sh(R(-8, -27, 106, 24, '#1c1c1c', 2)) + Array.from({ length: 10 }, (_, i) => R(i * 10 - 3.5, -22, 8, 14, i < 6 ? '#3a6b3a' : i < 8 ? '#6b5a1a' : '#6b2a2a', 1)).join(''),
  dyn: (p, st) => Array.from({ length: 10 }, (_, i) => (st.b && st.b[i] > 0.05) ? R(i * 10 - 3.5, -22, 8, 14, i < 6 ? '#4ade80' : i < 8 ? '#facc15' : '#ef4444', 1, `opacity="${clamp(0.4 + st.b[i], 0, 1)}"`) + R(i * 10 - 6, -24, 13, 18, i < 6 ? '#4ade80' : i < 8 ? '#facc15' : '#ef4444', 2, `opacity="${clamp(st.b[i] * 0.4, 0, 0.5)}" filter="url(#glow)"`) : '').join(''),
  stamp(S, p, st) { if (st.burnt) return; for (let i = 1; i <= 10; i++) S.D('A' + i, 'K' + i, 1.9, 12, 'd' + i); },
  after(A, p, st) { st.b = st.b || []; let mx = 0; for (let i = 1; i <= 10; i++) { const c = A.i('d' + i); mx = Math.max(mx, c); st.b[i - 1] = clamp(Math.sqrt(Math.max(0, c) / 0.015), 0, 1.2); } st.hot = mx > 0.04 ? (st.hot || 0) + A.dt : 0; if (st.hot > 0.15 && !st.burnt) { st.burnt = true; st.b = []; A.alert({ key: 'bar' + p.id, part: p.id, title: `LED shkala kuydi: ${(mx * 1000).toFixed(0)} mA`, body: 'Har bir LED ga alohida rezistor (220 Ω) kerak.', fix: '220 Ω qo\'shing.' }); } }
};
const MATRIX = {
  name: 'LED matritsa 8×8', cat: 'Chiqish', box: [-10, -62, 90, 32],
  info: "64 ta LED, 16 ta pin: <b>R1–R8</b> — qatorlar (anod, +), <b>C1–C8</b> — ustunlar (katod, −). LED yonishi uchun qator HIGH, ustun LOW bo'lishi kerak. Ko'p LED yoqish uchun qatorlarni tez almashtirib «skanerlash» kerak (multipleksirlash). Har bir ustun/qatorga rezistor qo'ying.",
  pins: Array.from({ length: 16 }, (_, i) => i < 8 ? { n: 'R' + (i + 1), x: i * 10, y: 0, label: `Qator ${i + 1} (anod)` } : { n: 'C' + (16 - i), x: (15 - i) * 10, y: -30, label: `Ustun ${16 - i} (katod)` }),
  body: () => Array.from({ length: 8 }, (_, i) => Ln(i * 10, 0, i * 10, -6, '#9aa1a8', 2) + Ln(i * 10, -30, i * 10, -24, '#9aa1a8', 2)).join('') + sh(R(-10, -62, 90, 92, '#111', 3)) + R(-4, -56, 78, 80, '#050505', 2) + Array.from({ length: 64 }, (_, k) => C(2 + (k % 8) * 9.6, -50 + Math.floor(k / 8) * 9.6 + 1, 2.4, '#2a1010')).join(''),
  dyn: (p, st) => st.m ? Array.from({ length: 64 }, (_, k) => { const b = st.m[k] || 0; return b > 0.04 ? C(2 + (k % 8) * 9.6, -50 + Math.floor(k / 8) * 9.6 + 1, 3.6, '#ff3b30', `opacity="${clamp(0.3 + b, 0, 1)}" filter="url(#glow)"`) + C(2 + (k % 8) * 9.6, -50 + Math.floor(k / 8) * 9.6 + 1, 2.2, '#ff9a8f', `opacity="${clamp(b, 0, 1)}"`) : ''; }).join('') : '',
  stamp(S) { for (let r = 1; r <= 8; r++) for (let c = 1; c <= 8; c++) S.D('R' + r, 'C' + c, 1.8, 40, `d${r}_${c}`); },
  after(A, p, st) { st.m = st.m || new Array(64).fill(0); let mx = 0; for (let r = 1; r <= 8; r++) for (let c = 1; c <= 8; c++) { const i = A.i(`d${r}_${c}`), k = (r - 1) * 8 + (c - 1); st.m[k] += (clamp(Math.sqrt(Math.max(0, i) / 0.01), 0, 1.2) - st.m[k]) * Math.min(1, A.dt * 20); mx = Math.max(mx, i); } if (mx > 0.05) A.alert({ key: 'mx' + p.id, part: p.id, title: `LED matritsa: ${(mx * 1000).toFixed(0)} mA`, body: "Bitta LED ga 50 mA dan ko'p tok o'tmoqda. Qator va ustunlarga rezistor qo'ying.", fix: '220 Ω rezistor ishlating.' }); }
};
const SEG_G = { A: [3, 3, 17, 3], B: [19, 5, 19, 17], C: [19, 21, 19, 33], D: [3, 35, 17, 35], E: [1, 21, 1, 33], F: [1, 5, 1, 17], G: [3, 19, 17, 19] };
const SEG4 = {
  name: '7 segmentli indikator (4 xonali)', cat: 'Chiqish', box: [-8, -34, 62, 6],
  info: "4 ta raqam, umumiy katodli, segmentlar parallel ulangan. <b>A–G, DP</b> — segmentlar (anod, +), <b>D1–D4</b> — raqamni tanlash (katod: LOW qilinsa o'sha raqam yonadi). Raqamlarni tez almashtirib (multipleksirlash) yoqish kerak. Segmentlarga 220 Ω rezistor qo'ying.",
  pins: [['E', 0, 0], ['D', 10, 0], ['DP', 20, 0], ['C', 30, 0], ['G', 40, 0], ['D4', 50, 0], ['D1', 0, -30], ['A', 10, -30], ['F', 20, -30], ['D2', 30, -30], ['D3', 40, -30], ['B', 50, -30]].map(([n, x, y]) => ({ n, x, y, label: /^D\d$/.test(n) ? n + ' (raqam tanlash)' : n === 'DP' ? 'Nuqta' : n + ' segment' })),
  body: () => [0, 10, 20, 30, 40, 50].map(x => Ln(x, 0, x, -4, '#9aa1a8', 2) + Ln(x, -30, x, -26, '#9aa1a8', 2)).join('') + sh(R(-8, -34, 70, 38, '#161616', 2)) + [0, 1, 2, 3].map(d => Object.values(SEG_G).map(([a, b, c, e]) => Ln(a + d * 15.5 - 2, b - 32, c + d * 15.5 - 2, e - 32, '#2e1c1c', 2.4)).join('')).join(''),
  dyn: (p, st) => st.s ? [0, 1, 2, 3].map(d => Object.entries(SEG_G).map(([k, [a, b, c, e]]) => (st.s[d] && st.s[d][k] > 0.05) ? Ln(a + d * 15.5 - 2, b - 32, c + d * 15.5 - 2, e - 32, '#ff3b30', 2.4, `opacity="${clamp(0.35 + st.s[d][k], 0, 1)}"`) : '').join('')).join('') : '',
  stamp(S) { for (let d = 1; d <= 4; d++) for (const k of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'DP']) S.D(k, 'D' + d, 1.8, 40, k + d); },
  after(A, p, st) { st.s = st.s || [{}, {}, {}, {}]; for (let d = 1; d <= 4; d++) for (const k of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'DP']) { const i = A.i(k + d); st.s[d - 1][k] = (st.s[d - 1][k] || 0) + (clamp(Math.sqrt(Math.max(0, i) / 0.012), 0, 1.2) - (st.s[d - 1][k] || 0)) * Math.min(1, A.dt * 20); } }
};

// ---------- 4×4 klaviatura ----------
const KEYS = ['1', '2', '3', 'A', '4', '5', '6', 'B', '7', '8', '9', 'C', '*', '0', '#', 'D'];
const KEYPAD = {
  name: 'Klaviatura 4×4', cat: 'Kirish', box: [-10, -100, 90, 0], interact: 'keypad',
  info: "16 tugma, 8 pin: <b>R1–R4</b> qatorlar, <b>C1–C4</b> ustunlar. Tugma bosilganda uning qatori va ustuni ulanadi. Arduino qatorlarni navbat bilan LOW qiladi va ustunlarni <code>INPUT_PULLUP</code> bilan o'qiydi. <b>Simulyatsiyada tugmani bosib turing.</b>",
  pins: [...[1, 2, 3, 4].map(i => 'R' + i), ...[1, 2, 3, 4].map(i => 'C' + i)].map((n, i) => ({ n, x: i * 10, y: 0, label: n })),
  body: () => Array.from({ length: 8 }, (_, i) => Ln(i * 10, 0, i * 10, -6, '#8d949c', 2)).join('') + sh(R(-10, -98, 90, 90, '#2b2f36', 4)) + KEYS.map((k, i) => R(-3 + (i % 4) * 20, -92 + Math.floor(i / 4) * 20, 17, 17, '#d9dde2', 3) + T(5.5 + (i % 4) * 20, -80 + Math.floor(i / 4) * 20, 9, k, '#222', `${mid} font-weight="700"`)).join('') + ['R1', 'R2', 'R3', 'R4', 'C1', 'C2', 'C3', 'C4'].map((t, i) => T(i * 10, -9, 4, t, '#cbd5e1', mid)).join(''),
  dyn: (p, st) => st.key >= 0 && st.key != null ? R(-3 + (st.key % 4) * 20, -92 + Math.floor(st.key / 4) * 20, 17, 17, '#f59e0b', 3, 'opacity=".75"') : '',
  hit: (lx, ly) => { const c = Math.floor((lx + 3) / 20), r = Math.floor((ly + 92) / 20); return c >= 0 && c < 4 && r >= 0 && r < 4 ? r * 4 + c : -1; },
  stamp(S, p, st) { if (st.key >= 0 && st.key != null) S.R('R' + (Math.floor(st.key / 4) + 1), 'C' + (st.key % 4 + 1), 0.1, 'k'); },
  live: (A, p, st) => st.key >= 0 && st.key != null ? `Bosilgan tugma: «${KEYS[st.key]}»` : 'Tugma bosilmagan'
};

export const IC_PARTS = {
  ...Object.fromEntries(Object.entries(GATE_DEFS).map(([k, d]) => [k, gatePart(d)])),
  ne555: NE555, hc595: HC595, l293d: L293D, l298n: L298N, opamp: OPAMP, reg: REG, opto: OPTO,
  stepper: STEPPER, dht: DHT, oled: OLED, neostrip: neoPart(false), neoring: neoPart(true),
  ledbar: LEDBAR, matrix8: MATRIX, seg4: SEG4, keypad: KEYPAD
};
export { KEYS };
