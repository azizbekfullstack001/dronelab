// Sxema laboratoriyasi: qo'shimcha komponentlar (kondensator, tranzistor, joystik, sensor modullari, lampa, ventilyator va boshqalar)
export const R = (x, y, w, h, f, rx = 0, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex}/>`;
export const C = (cx, cy, r, f, ex = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${ex}/>`;
export const T = (x, y, s, txt, f = '#fff', ex = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" ${ex}>${txt}</text>`;
export const P = (d, f = 'none', s = 'none', w = 1, ex = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${ex}/>`;
export const Ln = (x1, y1, x2, y2, s = '#b9bec5', w = 1.8, ex = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`;
export const mid = 'text-anchor="middle"';
export const mA = i => (Math.abs(i) * 1000).toFixed(1) + ' mA';
export const fV = v => (isFinite(v) ? v.toFixed(2) : '—') + ' V';
export const smoke = (x, y) => `<g class="smoke">${C(x, y, 5, '#666', 'opacity=".55"')}${C(x + 5, y - 8, 7, '#777', 'opacity=".4"')}${C(x - 3, y - 17, 9, '#888', 'opacity=".25"')}</g>`;
export const powered = (A, vcc, gnd, min = 4) => (A.vp(vcc) - A.vp(gnd)) > min;

export const modPcb = (x, y, w, h, grad = 'url(#g-pcbblue)', st = '#173f88') => `<g filter="url(#sh)">${R(x, y, w, h, grad, 3, `stroke="${st}" stroke-width=".7"`)}</g>`;
export const pinLbl = (names, y = -10) => names.map((t, i) => T(i * 10, y, 4.3, t, '#e6efff', mid)).join('');
export const lg = pins => pins.map(x => Ln(x, 0, x, -7, '#8d949c', 2.2) + Ln(x, 0, x, -7, 'url(#g-lead)', 1.5)).join('');
export const trim = (x, y) => R(x - 6, y - 6, 12, 12, '#2f6fde', 1.5, 'stroke="#173f88" stroke-width=".6"') + C(x, y, 4, '#f2c94c', 'stroke="#a07b16" stroke-width=".5"') + Ln(x - 2.4, y, x + 2.4, y, '#7a5a0a', 0.9);
export const modLed = (x, y, on, col = '#22ff55') => on ? C(x, y, 2.6, col) + C(x, y, 6, col, 'opacity=".5" filter="url(#glow)"') : C(x, y, 2.4, '#3a3f45');

// analog sensor moduli (AO/DO, LM393 komparatori bilan)
export function sensorModule(o) {
  return {
    name: o.name, cat: 'Sensorlar', box: o.box, info: o.info, pins: o.pins.map(([n, label], i) => ({ n, x: i * 10, y: 0, label })),
    props: { lvl: { label: o.lvlLabel, type: 'range', min: 0, max: 100, step: 1, def: o.def ?? 0, live: true, fmt: v => v + ' %', hint: o.lvlHint || "0 — hech narsa yo'q, 100 — eng ko'p. AO chiqishi shunga qarab o'zgaradi." }, th: { label: 'DO chegarasi', type: 'range', min: 5, max: 95, step: 1, def: o.th ?? 50, fmt: v => v + ' %', hint: o.thHint || "modul ustidagi sozlash vinti: DO chiqishi qaysi darajada almashishini belgilaydi." } },
    body: o.body, dyn: (p, st) => modLed(o.led[0], o.led[1], st.det) + (o.dyn ? o.dyn(p, st) : ''),
    stamp(S, p, st) {
      S.R('VCC', 'GND', o.load || 800, 'pw');
      const k = st.pw ? 1 : 0, L = p.props.lvl / 100;
      S.V('AO', 'GND', k * o.ao(L), 1000, 'ao');
      S.V('DO', 'GND', k * (o.det(L, p.props.th / 100) === o.doHigh ? 5 : 0), 1000, 'do');
    },
    after(A, p, st) { st.pw = powered(A, 'VCC', 'GND', 3); st.det = st.pw && o.det(p.props.lvl / 100, p.props.th / 100); },
    live: A => `AO = ${fV(A.v('AO'))} (≈ ${Math.round(Math.max(0, A.v('AO')) / 5 * 1023)}) · DO = ${A.v('DO') > 2.5 ? 'HIGH' : 'LOW'}` + (o.load ? ` · iste'mol ${mA(A.i('pw'))}` : '')
  };
}

export const EXTRA_PARTS = {
  capacitor: {
    name: 'Kondensator (elektrolitik)', cat: 'Asosiy', box: [-6, -36, 16, 0], info: "Zaryad to'playdi. Rezistor orqali zaryadlanish vaqti <b>τ = R·C</b>: 10 kΩ va 100 µF da τ = 1 s (5τ da deyarli to'liq). <b>Qutbli!</b> Uzun oyoq (+) yuqori kuchlanish tomonga, oq chiziqli tomon (−) GND ga. Teskari ulansa — yorilib ketadi.",
    pins: [{ n: 'P', x: 0, y: 0, label: '+ (uzun oyoq)' }, { n: 'N', x: 10, y: 0, label: '− (oq chiziq tomoni)' }],
    props: { c: { label: "Sig'im", type: 'num', def: 100e-6, unit: 'F', min: 1e-12, max: 1, presets: [1e-6, 10e-6, 100e-6, 470e-6, 1000e-6] } },
    body: () => lg([0, 10]) + `<g filter="url(#sh)">${R(-5, -34, 20, 27, '#1f3f9a', 4)}</g>` + R(9, -34, 6, 27, '#d6deea', 2) + T(12, -24, 6, '−', '#1f3f9a', `${mid} font-weight="800"`) + T(12, -14, 6, '−', '#1f3f9a', `${mid} font-weight="800"`) + R(-5, -34, 20, 4, 'url(#g-steel)', 2) + R(-5, -34, 20, 27, 'url(#g-gloss)', 4),
    dyn: (p, st) => st.burnt ? R(-6, -36, 22, 30, '#2b2118', 4, 'opacity=".8"') + smoke(5, -40) : '',
    stamp(S, p, st) { if (st.burnt) return; S.V('P', 'N', st.v || 0, S.dt / p.props.c, 'c'); },
    sub(V, p, st) { st.v = V('P') - V('N'); },
    after(A, p, st) { if ((st.v || 0) < -1.5 && !st.burnt) { st.burnt = true; A.alert({ key: 'cap' + p.id, part: p.id, title: '💥 Kondensator teskari ulangan!', body: `Elektrolitik kondensatorga teskari ${(-st.v).toFixed(1)} V berildi. Ichidagi elektrolit qizib, korpus shishadi va yorilib ketadi.`, fix: "Uzun oyoq (+) ni musbat tomonga, oq chiziqli (−) oyoqni GND ga ulang." }); } },
    live: (A, p, st) => `U = ${fV(st.v || 0)} · Q = ${((st.v || 0) * p.props.c * 1e6).toFixed(0)} µC`
  },
  npn: {
    name: 'NPN tranzistor 2N2222', cat: 'Asosiy', box: [-5, -26, 25, 0], info: "Kichik <b>baza</b> toki katta <b>kollektor</b> tokini boshqaradi (kalit rejimi). Tekis tomoni sizga qaraganda: <b>E</b> (emitter → GND), <b>B</b> (baza → 1 kΩ orqali pin), <b>C</b> (kollektor → yuk). Baza rezistorisiz pin va tranzistor kuyadi.",
    pins: [{ n: 'E', x: 0, y: 0, label: 'Emitter (E)' }, { n: 'B', x: 10, y: 0, label: 'Baza (B)' }, { n: 'C', x: 20, y: 0, label: 'Kollektor (C)' }],
    body: () => lg([0, 10, 20]) + `<g filter="url(#sh)">${P('M-4,-8 L24,-8 L24,-18 A14,11 0 0 0 -4,-18 Z', 'url(#g-black)')}</g>` + T(10, -13, 4.8, '2N2222', '#9aa0a6', `${mid} font-weight="700"`),
    stamp(S) { S.D('B', 'E', 0.65, 25, 'be'); S.SW('C', 'E', 1.2, v => v('B') - v('E') > 0.6, 'ce'); },
    after(A, p, st) { const ib = A.i('be'); st.hot = ib > 0.05 ? (st.hot || 0) + A.dt : 0; if (st.hot > 0.3) A.alert({ key: 'npn' + p.id, part: p.id, title: `Baza toki juda katta: ${(ib * 1000).toFixed(0)} mA`, body: "Baza to'g'ridan-to'g'ri pinga ulangan — rezistor yo'q.", fix: "Baza bilan pin orasiga 1 kΩ rezistor qo'ying: Ib = (5 − 0.7) / 1000 ≈ 4 mA yetarli." }); },
    live: A => `Ib = ${mA(A.i('be'))} · Ic = ${mA(A.i('ce'))} · ${A.v('B') - A.v('E') > 0.6 ? 'OCHIQ' : 'yopiq'}`
  },
  joystick: {
    name: 'Joystik moduli', cat: 'Kirish', box: [-12, -76, 52, 0], interact: 'joy', dynIn3D: true, info: "Ikkita potensiometr (X va Y o'qlari) + tugma. VRx, VRy — analog pinlarga (0…1023, o'rtada ≈ 512). SW — bosilganda GND ga ulanadi (<code>INPUT_PULLUP</code> kerak). <b>Simulyatsiyada dastasini sichqoncha bilan ushlab qimirlating; qisqa bossangiz — tugma (SW).</b>",
    pins: [['GND', 'GND'], ['VCC', '+5V'], ['VRX', "VRx (X o'qi)"], ['VRY', "VRy (Y o'qi)"], ['SW', 'SW (tugma)']].map(([n, label], i) => ({ n, x: i * 10, y: 0, label })),
    props: { x: { label: "X o'qi", type: 'range', min: 0, max: 1, step: 0.01, def: 0.5, live: true, fmt: v => Math.round(v * 100) + ' %' }, y: { label: "Y o'qi", type: 'range', hint: "0 — pastga, 50 — markaz, 100 — tepaga.", min: 0, max: 1, step: 0.01, def: 0.5, live: true, fmt: v => Math.round(v * 100) + ' %' } },
    body: () => lg([0, 10, 20, 30, 40]) + modPcb(-12, -76, 64, 68, 'url(#g-black)', '#000') + pinLbl(['GND', '+5V', 'VRx', 'VRy', 'SW']) + C(20, -44, 24, '#2b2d30') + C(20, -44, 21, 'url(#g-steel)') + C(20, -44, 15, '#1d1f21'),
    dyn: (p, st) => { const dx = (p.props.x - 0.5) * 18, dy = (0.5 - p.props.y) * 18, s = st.pressed ? 0.88 : 1; return `<g transform="translate(${20 + dx} ${-44 + dy}) scale(${s})"><g filter="url(#sh)">${C(0, 0, 12, '#26282b')}</g>${C(0, 0, 10, '#3a3d40')}${C(-3, -3, 4, '#fff', 'opacity=".12"')}</g>`; },
    stamp(S, p, st) {
      const k = (a, b, v) => { S.R('VCC', a, Math.max(1, 1e4 * (1 - v)), b + 'h'); S.R(a, 'GND', Math.max(1, 1e4 * v), b + 'l'); };
      k('VRX', 'x', p.props.x); k('VRY', 'y', p.props.y);
      if (st.pressed) S.R('SW', 'GND', 0.05, 'sw');
    },
    live: A => `VRx = ${fV(A.v('VRX'))} · VRy = ${fV(A.v('VRY'))}`
  },
  soil: sensorModule({
    name: 'Tuproq namligi sensori', box: [-10, -120, 42, 0], lvlLabel: 'Namlik', lvlHint: "0 — quruq tuproq (AO ≈ 4.8 V), 100 — suvga botirilgan (AO ≈ 1 V).", thHint: "namlik shu darajadan past bo'lsa tuproq quruq hisoblanadi va DO = HIGH (sug'orish vaqti).", def: 30, th: 40, doHigh: true,
    info: "Ikki tishli zond tuproqqa tiqiladi: nam tuproq tokni yaxshi o'tkazadi. <b>AO</b>: qancha nam — shuncha kichik qiymat (quruq ≈ 1000, suvda ≈ 200). <b>DO</b>: tuproq quruq bo'lsa HIGH.",
    pins: [['VCC', 'VCC'], ['GND', 'GND'], ['DO', 'DO (quruq = HIGH)'], ['AO', 'AO (analog)']],
    ao: L => 4.8 - 3.8 * L, det: (L, th) => L < th, led: [26, -36],
    body: () => lg([0, 10, 20, 30]) + modPcb(-10, -48, 50, 40) + pinLbl(['VCC', 'GND', 'D0', 'A0']) + trim(2, -34) + C(26, -44, 2.4, '#ff4d4f') +
      R(-2, -118, 7, 66, 'url(#g-pinmetal)', 2) + R(25, -118, 7, 66, 'url(#g-pinmetal)', 2) + R(-2, -62, 34, 12, '#d9a648', 2) + P('M1,-112 V-66 M28,-112 V-66', 'none', 'rgba(255,255,255,.35)', 1.2),
    dyn: p => R(-8, -118, 46, 44, '#6b4423', 6, `opacity="${(0.15 + 0.5 * p.props.lvl / 100).toFixed(2)}"`)
  }),
  gas: sensorModule({
    name: 'Gaz sensori MQ-2', box: [-12, -66, 42, 0], lvlLabel: 'Gaz miqdori', lvlHint: "0 — toza havo, 100 — juda ko'p gaz. Qancha ko'p bo'lsa AO shuncha oshadi. Sensor 1–2 daqiqa qiziydi.", thHint: "gaz shu darajadan oshsa DO = LOW (signal). Past qo'ysangiz sezgirroq bo'ladi.", def: 0, th: 40, doHigh: false, load: 33,
    info: "Tutun, propan, metan va vodorodni sezadi. Ichida qizdirgich bor — <b>≈150 mA</b> tok tortadi va ishlashdan oldin 1–2 daqiqa qiziydi. <b>AO</b>: gaz ko'p — qiymat katta. <b>DO</b>: gaz chegaradan oshsa LOW.",
    pins: [['AO', 'AO (analog)'], ['DO', 'DO (gaz = LOW)'], ['GND', 'GND'], ['VCC', 'VCC']],
    ao: L => 0.4 + 4.2 * L, det: (L, th) => L >= th, led: [33, -24],
    body: () => lg([0, 10, 20, 30]) + modPcb(-12, -64, 54, 56) + pinLbl(['A0', 'D0', 'GND', 'VCC']) + `<g filter="url(#sh)">${C(15, -40, 19, '#c47a2c')}</g>` + C(15, -40, 16, 'url(#g-steel)') + C(15, -40, 13, '#8a9299') + C(15, -40, 13, 'url(#mesh)') + T(15, -58, 4.6, 'MQ-2', '#e6efff', mid) + trim(-4, -16) + C(33, -16, 2.4, '#ff4d4f')
  }),
  sound: sensorModule({
    name: 'Ovoz sensori KY-038', box: [-12, -72, 42, 0], lvlLabel: 'Ovoz balandligi', lvlHint: "0 — jimjitlik, 100 — juda baland ovoz.", thHint: "ovoz shu darajadan oshsa DO = HIGH (qarsak, shovqin).", def: 10, th: 60, doHigh: true,
    info: "Mikrofon + kuchaytirgich. <b>AO</b> — ovoz to'lqini (≈ 512 atrofida tebranadi), <b>DO</b> — ovoz chegaradan baland bo'lsa HIGH (qarsak kaliti uchun). Chegara ko'k trimmer bilan sozlanadi.",
    pins: [['AO', 'AO (analog)'], ['GND', 'GND'], ['VCC', '+5V'], ['DO', 'DO (baland = HIGH)']],
    ao: L => 2.5 + (Math.random() - 0.5) * 4.6 * L, det: (L, th) => L >= th, led: [32, -28],
    body: () => lg([0, 10, 20, 30]) + modPcb(-12, -56, 54, 48) + pinLbl(['A0', 'G', '+', 'D0']) + `<g filter="url(#sh)">${C(15, -60, 11, 'url(#g-steel)')}</g>` + C(15, -60, 8, '#2b2d30') + C(15, -60, 8, 'url(#mesh)') + trim(0, -34) + C(32, -40, 2.4, '#ff4d4f'),
    dyn: p => p.props.lvl > 5 ? P('M30,-66 q5,6 0,12 M34,-70 q8,10 0,20', 'none', '#1677ff', 1.4, `opacity="${p.props.lvl / 100}"`) : ''
  }),
  traffic: {
    name: 'Svetofor moduli', cat: 'Chiqish', box: [-9, -84, 39, 0], info: "3 ta LED (qizil, sariq, yashil) — rezistorlari plataning o'zida. Pinlar: R, Y, G — Arduino pinlariga, GND — GND ga. Alohida rezistor kerak emas.",
    pins: [['R', 'Qizil'], ['Y', 'Sariq'], ['G', 'Yashil'], ['GND', 'GND']].map(([n, label], i) => ({ n, x: i * 10, y: 0, label })),
    body: () => lg([0, 10, 20, 30]) + modPcb(-9, -84, 48, 76, 'url(#g-black)', '#000') + [['#5a1414', -68], ['#5a4a14', -46], ['#14421f', -24]].map(([c, y]) => C(15, y, 9, '#111') + C(15, y, 7.5, c)).join('') + pinLbl(['R', 'Y', 'G', 'GND'], -2),
    dyn: (p, st) => { const b = st.b || {}; return [['r', '#ff3b30', -68], ['y', '#ffcc00', -46], ['g', '#34c759', -24]].map(([k, c, y]) => b[k] > 0.05 ? C(15, y, 7.5, c, `opacity="${Math.min(1, 0.4 + b[k])}"`) + C(15, y, 14, c, `opacity="${Math.min(0.7, b[k] * 0.6)}" filter="url(#glow)"`) : '').join(''); },
    stamp(S) { S.D('R', 'GND', 1.8, 228, 'r'); S.D('Y', 'GND', 1.9, 228, 'y'); S.D('G', 'GND', 2.0, 228, 'g'); },
    after(A, p, st) { st.b = { r: Math.sqrt(Math.max(0, A.i('r')) / 0.012), y: Math.sqrt(Math.max(0, A.i('y')) / 0.012), g: Math.sqrt(Math.max(0, A.i('g')) / 0.012) }; }
  },
  lamp: {
    name: "Cho'g'lanma lampa 12V", cat: 'Chiqish', box: [-14, -62, 34, 0], info: "Ichidagi volfram ip tok o'tganda 2500 °C gacha qizib, yorug'lik chiqaradi. 12 V da ≈ 0.3 A (3.6 Vt) — Arduino pinidan emas, batareyadan tranzistor yoki rele orqali yoqiladi.",
    pins: [{ n: 'A', x: 0, y: 0 }, { n: 'B', x: 20, y: 0 }],
    body: () => lg([0, 20]) + `<g filter="url(#sh)">${R(-4, -20, 28, 14, 'url(#g-steel-h)', 2)}</g>` + [0, 1, 2].map(i => R(-4, -18 + i * 4, 28, 1.2, 'rgba(0,0,0,.2)')).join('') + C(10, -40, 20, '#eef6ff', 'opacity=".55" stroke="#b9c7d6" stroke-width=".8"') + P('M4,-24 L6,-42 Q10,-50 14,-42 L16,-24', 'none', '#8d949c', 1) + P('M6,-42 q2,-3 4,0 q2,3 4,0', 'none', '#5b4636', 1.2) + C(3, -48, 6, '#fff', 'opacity=".5"'),
    dyn: (p, st) => (st.b || 0) > 0.02 ? C(10, -40, 18, '#ffd666', `opacity="${Math.min(0.95, st.b).toFixed(2)}"`) + C(10, -40, 34, '#ffc53d', `opacity="${Math.min(0.6, st.b * 0.6).toFixed(2)}" filter="url(#glow)"`) + P('M6,-42 q2,-3 4,0 q2,3 4,0', 'none', '#fff7d6', 1.6) : '',
    stamp(S) { S.R('A', 'B', 40, 'l'); },
    after(A, p, st) { const w = A.i('l') ** 2 * 40; st.b = (st.b || 0) + (Math.min(1.2, w / 3.6) - (st.b || 0)) * Math.min(1, A.dt * 8); },
    live: A => `Tok: ${mA(A.i('l'))} · Quvvat: ${(A.i('l') ** 2 * 40).toFixed(2)} Vt`
  },
  fan: {
    name: 'Ventilyator 5V', cat: 'Chiqish', box: [-24, -78, 44, 0], info: "Kichik DC ventilyator: 5 V da ≈ 170 mA. Arduino pinidan to'g'ridan-to'g'ri emas — MOSFET yoki tranzistor orqali. PWM bilan tezligini boshqarish mumkin.",
    pins: [{ n: 'P', x: 0, y: 0, label: '+ (qizil)' }, { n: 'N', x: 20, y: 0, label: '− (qora)' }],
    body: () => P('M0,0 C0,-8 4,-10 4,-14', 'none', '#d22', 2.2) + P('M20,0 C20,-8 16,-10 16,-14', 'none', '#111', 2.2) + `<g filter="url(#sh-lg)">${R(-24, -78, 68, 64, '#1d1f21', 6)}</g>` + C(10, -46, 29, '#2b2d30') + [[-19, -73], [39, -73], [-19, -19], [39, -19]].map(([x, y]) => C(x, y, 2.6, '#555')).join(''),
    dyn: (p, st) => { const a = ((st.ang || 0) * 57.3).toFixed(1); let s = `<g transform="rotate(${a} 10 -46)">`; for (let i = 0; i < 7; i++) s += `<g transform="rotate(${(i * 51.4).toFixed(1)} 10 -46)">${P('M10,-46 C16,-56 20,-68 12,-73 C6,-66 6,-56 10,-46 Z', '#3a3d40', '#55595e', 0.5)}</g>`; return s + C(10, -46, 9, '#26282b') + C(10, -46, 6, '#3a3d40') + '</g>'; },
    stamp(S) { S.R('P', 'N', 30, 'f'); },
    after(A, p, st) { const v = A.v('P') - A.v('N'); st.w = (st.w || 0) + ((v > 1 ? v / 5 : 0) - (st.w || 0)) * Math.min(1, A.dt * 3); st.ang = ((st.ang || 0) + st.w * A.dt * 30) % (Math.PI * 2); A.motor(st.w * 0.6); },
    live: A => `Tok: ${mA(A.i('f'))} · U = ${fV(A.v('P') - A.v('N'))}`
  },
  tilt: {
    name: 'Qiyshayish sensori SW-520D', cat: 'Kirish', box: [-12, -40, 26, 0], interact: 'toggle', info: "Ichida metall sharcha bor: tik turganda ikki oyoqni ulaydi, qiyshayganda uziladi. INPUT_PULLUP bilan: tik — LOW, qiya — HIGH. <b>Simulyatsiyada bosib, qiyshaytiring.</b>",
    pins: [{ n: 'A', x: 0, y: 0 }, { n: 'B', x: 10, y: 0 }],
    props: { on: { label: 'Holati', type: 'select', def: 0, options: [[0, 'Tik (ulangan)'], [1, 'Qiya (uzilgan)']] } },
    body: () => lg([0, 10]),
    dyn: p => `<g transform="rotate(${p.props.on ? 35 : 0} 5 -8)"><g filter="url(#sh)">${R(-4, -34, 18, 26, 'url(#g-steel-h)', 4)}</g>${R(-4, -34, 18, 5, '#1f1f20', 2)}${C(p.props.on ? 9 : 5, p.props.on ? -14 : -12, 3, '#cfd4da', 'stroke="#555" stroke-width=".5"')}</g>`,
    stamp(S, p) { if (!p.props.on) S.R('A', 'B', 0.1, 's'); }
  },
  reed: {
    name: 'Magnit (gerkon) sensori', cat: 'Kirish', box: [-4, -24, 44, 10], interact: 'toggle', info: "Shisha naycha ichidagi ikki temir plastinka magnit yaqinlashganda tutashadi. Eshik yoki deraza ochilganini aniqlash uchun. <b>Simulyatsiyada bosib, magnitni yaqinlashtiring.</b>",
    pins: [{ n: 'A', x: 0, y: 0 }, { n: 'B', x: 40, y: 0 }],
    props: { on: { label: 'Magnit', type: 'select', def: 0, options: [[0, 'Uzoqda (uzilgan)'], [1, 'Yaqin (ulangan)']] } },
    body: () => Ln(0, 0, 8, 0, '#8d949c', 2) + Ln(32, 0, 40, 0, '#8d949c', 2) + `<g filter="url(#sh)">${R(7, -5, 26, 10, '#e9f3fb', 5, 'opacity=".75" stroke="#b9c7d6" stroke-width=".7"')}</g>` + R(9, -4, 22, 8, 'url(#g-gloss)', 4),
    dyn: p => P(p.props.on ? 'M8,0 L20,-.6 M32,0 L20,.6' : 'M8,0 L19,-2 M32,0 L21,2', 'none', '#8d949c', 1.8) + (p.props.on ? `<g filter="url(#sh)">${R(6, -22, 14, 10, '#e5484d', 2)}${R(20, -22, 14, 10, '#2f6fde', 2)}</g>${T(13, -15, 6, 'N', '#fff', mid)}${T(27, -15, 6, 'S', '#fff', mid)}` : ''),
    stamp(S, p) { if (p.props.on) S.R('A', 'B', 0.1, 's'); }
  },
  irobs: {
    name: "IR to'siq sensori FC-51", cat: 'Sensorlar', box: [-14, -88, 34, 0], interact: 'toggle', info: "IR LED nur chiqaradi, fotodiod qaytgan nurni sezadi. Oldida 2–30 sm da to'siq bo'lsa <b>OUT = LOW</b> va yashil LED yonadi. <b>Simulyatsiyada bosib, to'siq qo'ying.</b>",
    pins: [{ n: 'OUT', x: 0, y: 0, label: "OUT (to'siq = LOW)" }, { n: 'GND', x: 10, y: 0 }, { n: 'VCC', x: 20, y: 0 }],
    props: { on: { label: "To'siq", type: 'select', def: 0, options: [[0, "Yo'q"], [1, 'Bor']] } },
    body: () => lg([0, 10, 20]) + modPcb(-12, -54, 44, 46) + pinLbl(['OUT', 'GND', 'VCC']) + trim(10, -24) + `<g filter="url(#sh)">${R(-6, -68, 9, 16, '#dfe8f3', 4, 'opacity=".9"')}${R(17, -68, 9, 16, '#111', 4)}</g>` + C(-6, -44, 2.4, '#ff4d4f'),
    dyn: (p, st) => modLed(26, -44, st.det) + (p.props.on ? R(-14, -86, 48, 8, '#a47148', 2) : ''),
    stamp(S, p, st) { S.R('VCC', 'GND', 500, 'pw'); S.V('OUT', 'GND', st.pw && !p.props.on ? 5 : 0, 1000, 'o'); },
    after(A, p, st) { st.pw = powered(A, 'VCC', 'GND', 3); st.det = st.pw && !!p.props.on; }
  },
  coin: {
    name: 'Tabletka batareya CR2032', cat: 'Quvvat', box: [-16, -50, 36, 0], info: "3 V litiy element. Ichki qarshiligi katta (≈ 15 Ω): katta tok olinsa, kuchlanishi keskin tushadi. LED yoki sensorlar uchun yetarli.",
    pins: [{ n: 'P', x: 0, y: 0, label: '+' }, { n: 'N', x: 20, y: 0, label: '−', gnd: 2 }],
    body: () => P('M0,0 L0,-10', 'none', '#d22', 2) + P('M20,0 L20,-10', 'none', '#111', 2) + `<g filter="url(#sh)">${R(-16, -50, 52, 42, '#1d1f21', 5)}${C(10, -29, 18, 'url(#g-steel)')}</g>` + C(10, -29, 14, 'url(#g-knob)') + T(10, -30, 6, 'CR2032', '#4b5563', `${mid} font-weight="700"`) + T(10, -22, 6, '3V', '#4b5563', mid),
    stamp(S) { S.V('P', 'N', 3, 15, 'b'); },
    live: A => `Tok: ${mA(-A.i('b'))} · U = ${fV(A.v('P') - A.v('N'))}`
  }
};
