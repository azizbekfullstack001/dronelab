// Sxema laboratoriyasi: komponentlarning realistik SVG ko'rinishi (gradientlar, soyalar, metall, ipak bosma yozuvlar).
// Geometriya (pinlar joyi) parts.js dagi bilan bir xil — bu fayl faqat «terisi».
const R = (x, y, w, h, f, rx = 0, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex}/>`;
const C = (cx, cy, r, f, ex = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${ex}/>`;
const E = (cx, cy, rx, ry, f, ex = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${ex}/>`;
const T = (x, y, s, txt, f = '#fff', ex = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" ${ex}>${txt}</text>`;
const P = (d, f = 'none', s = 'none', w = 1, ex = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${ex}/>`;
const Ln = (x1, y1, x2, y2, s, w = 1, ex = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`;
const mid = 'text-anchor="middle"';
const B = 'font-weight="700"';
const lead = (x1, y1, x2, y2, w = 1.7) => Ln(x1, y1, x2, y2, '#8d949c', w + 0.6) + Ln(x1, y1, x2, y2, 'url(#g-lead)', w);
const pin = (x, y, h = 6) => R(x - 1, y - h, 2, h, 'url(#g-pinmetal)', 0.4);
const smd = (x, y, w, h, col = '#2b2b2b', rot = 0) => `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">${R(x, y, w, h, col, 0.6)}${R(x, y, w * 0.22, h, '#d9dde2', 0.4)}${R(x + w * 0.78, y, w * 0.22, h, '#d9dde2', 0.4)}</g>`;

export const LED_HEX = { red: ['#ff5a4f', '#c2160c'], green: ['#59e07d', '#138a37'], yellow: ['#ffe066', '#d19a00'], blue: ['#69a8ff', '#1747c9'], white: ['#ffffff', '#c9d2dc'] };

// ---------- Umumiy gradientlar (editor SVG va har bir eskiz uchun) ----------
export const ART_DEFS = `
<linearGradient id="g-lead" x1="0" x2="1"><stop offset="0" stop-color="#9aa1a8"/><stop offset=".45" stop-color="#f1f3f5"/><stop offset="1" stop-color="#8b9299"/></linearGradient>
<linearGradient id="g-pinmetal" x1="0" x2="1"><stop offset="0" stop-color="#b08d2c"/><stop offset=".5" stop-color="#f6dd86"/><stop offset="1" stop-color="#a5822a"/></linearGradient>
<linearGradient id="g-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#b9c0c7"/><stop offset="1" stop-color="#8e969e"/></linearGradient>
<linearGradient id="g-steel-h" x1="0" x2="1"><stop offset="0" stop-color="#8e969e"/><stop offset=".35" stop-color="#f4f6f8"/><stop offset=".7" stop-color="#c3c9cf"/><stop offset="1" stop-color="#7f878f"/></linearGradient>
<linearGradient id="g-pcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1590b8"/><stop offset=".55" stop-color="#0f7fa6"/><stop offset="1" stop-color="#0b6a8c"/></linearGradient>
<linearGradient id="g-pcbblue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a6fd6"/><stop offset="1" stop-color="#1a4fa8"/></linearGradient>
<linearGradient id="g-pcbgreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c8a46"/><stop offset="1" stop-color="#1c6b33"/></linearGradient>
<linearGradient id="g-black" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3d40"/><stop offset=".12" stop-color="#232527"/><stop offset="1" stop-color="#121314"/></linearGradient>
<linearGradient id="g-header" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34373a"/><stop offset="1" stop-color="#161718"/></linearGradient>
<linearGradient id="g-res" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1e2c0"/><stop offset=".4" stop-color="#e2c896"/><stop offset="1" stop-color="#b8975e"/></linearGradient>
<linearGradient id="g-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient>
<linearGradient id="g-board" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbf8"/><stop offset="1" stop-color="#ecebe5"/></linearGradient>
<linearGradient id="g-servo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient>
<linearGradient id="g-yellow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset="1" stop-color="#f0a800"/></linearGradient>
<linearGradient id="g-copper" x1="0" x2="1"><stop offset="0" stop-color="#9a5a1c"/><stop offset=".45" stop-color="#f0b46a"/><stop offset="1" stop-color="#8c4f16"/></linearGradient>
<linearGradient id="g-aa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5563"/><stop offset=".5" stop-color="#1f2937"/><stop offset="1" stop-color="#111827"/></linearGradient>
<linearGradient id="g-lcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a86f0"/><stop offset="1" stop-color="#2d63d6"/></linearGradient>
<radialGradient id="g-cap" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#c8ced4"/><stop offset="1" stop-color="#8a9299"/></radialGradient>
<radialGradient id="g-dome" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eeeeee"/><stop offset="1" stop-color="#c9c9c9"/></radialGradient>
<radialGradient id="g-knob" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c7cdd3"/></radialGradient>
<radialGradient id="g-hole" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#0b0b0b"/><stop offset="1" stop-color="#3b3a36"/></radialGradient>
${Object.entries(LED_HEX).map(([k, [a, b]]) => `<radialGradient id="g-led-${k}" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".22" stop-color="${a}" stop-opacity=".9"/><stop offset="1" stop-color="${b}" stop-opacity=".95"/></radialGradient>`).join('')}
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.6" flood-color="#1d2421" flood-opacity=".28"/></filter>
<filter id="sh-lg" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#1d2421" flood-opacity=".22"/></filter>`;

// ---------- Arduino UNO (R3) ----------
const UNO_TOP1 = ['SCL', 'SDA', 'AREF', 'GND', '13', '12', '~11', '~10', '~9', '8'];
const UNO_TOP2 = ['7', '~6', '~5', '4', '~3', '2', 'TX→1', 'RX←0'];
const UNO_PWR = ['IOREF', 'RESET', '3.3V', '5V', 'GND', 'GND', 'Vin'];
const UNO_AN = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
let unoCache = null;
export function uno() {
  if (unoCache) return unoCache;
  let s = `<g filter="url(#sh-lg)">${P('M10,0 H262 Q270,0 270,8 V196 L262,204 V210 H10 Q0,210 0,200 V10 Q0,0 10,0 Z', 'url(#g-pcb)', '#0a6587', 1.2)}</g>`;
  // ichki izlar (trassalar)
  s += P('M40,120 H95 V150 H150 M160,60 V100 H240 M30,95 H60 L80,115 M200,170 V185 H250 M130,30 V50 H210 M245,120 V160', 'none', 'rgba(255,255,255,.07)', 2.2);
  s += P('M60,30 H110 M180,60 H215 M50,60 V95', 'none', 'rgba(0,0,0,.10)', 1.6);
  // montaj teshiklari
  for (const [x, y] of [[262, 72], [262, 176], [52, 196], [14, 8]]) s += C(x, y, 5.6, '#f5f1e6', 'stroke="#c9b98f" stroke-width="1.2"') + C(x, y, 3.2, '#e7ecef');
  // USB-B
  s += `<g filter="url(#sh)">${R(-30, 30, 66, 50, 'url(#g-steel)', 2, 'stroke="#7b838b" stroke-width=".8"')}${R(-27, 33, 60, 44, 'none', 1, 'stroke="rgba(255,255,255,.6)" stroke-width=".8"')}${R(-30, 42, 8, 26, '#6b737b', 1)}${R(-29, 46, 5, 18, '#2a2d30', 1)}</g>`;
  for (let i = 0; i < 5; i++) s += Ln(-18 + i * 10, 36, -18 + i * 10, 74, 'rgba(0,0,0,.08)', 0.8);
  // DC uyasi
  s += `<g filter="url(#sh)">${R(-12, 156, 60, 38, 'url(#g-black)', 3)}${R(-12, 160, 10, 30, '#0d0d0e', 2)}${C(4, 175, 7, '#0a0a0a')}${C(4, 175, 2.2, '#8d949c')}</g>`;
  // kuchlanish stabilizatori va kondensatorlar
  s += R(10, 120, 22, 16, 'url(#g-black)', 1) + R(8, 114, 26, 7, 'url(#g-steel-h)', 1) + [0, 1, 2].map(i => R(13 + i * 7, 136, 2, 4, '#c9ced4')).join('');
  for (const x of [58, 83]) s += `<g filter="url(#sh)">${C(x, 143, 11.5, '#2b2d30')}${C(x, 143, 10.5, 'url(#g-cap)')}</g>` + P(`M${x - 4},${139} L${x + 4},${147} M${x + 4},${139} L${x - 4},${147}`, 'none', 'rgba(0,0,0,.25)', 0.8) + T(x, 152, 4, '47 25V', '#4b5563', mid);
  // reset tugmasi
  s += R(12, 6, 24, 20, 'url(#g-steel)', 2, 'stroke="#7b838b" stroke-width=".6"') + C(24, 16, 6.5, '#1f1f20') + C(23, 15, 5, '#3a3b3d') + T(24, 33, 5, 'RESET', '#e9f7fb', `${mid} ${B}`);
  // kristall rezonator
  s += `<g filter="url(#sh)">${E(78, 108, 17, 6.5, 'url(#g-steel)', 'stroke="#7b838b" stroke-width=".6"')}</g>` + E(78, 106.5, 12, 3, 'rgba(255,255,255,.5)');
  // ATmega16U2 (USB chip)
  s += `<g transform="rotate(45 72 70)">${R(63, 61, 18, 18, 'url(#g-black)', 1.5)}</g>` + C(68, 66, 1, '#555');
  // ICSP va JP2
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { s += R(247 + c * 9, 86 + r * 9, 8, 8, 'url(#g-header)', 1) + R(250 + c * 9, 89 + r * 9, 2.4, 2.4, '#f6dd86', 0.3); }
  s += T(256, 82, 5, 'ICSP', '#e9f7fb', `${mid} ${B}`);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) s += C(56 + c * 8, 60 + r * 8, 2.6, '#e8dfc8', 'stroke="#b8a77c" stroke-width=".6"');
  // ATmega328P DIP-28
  s += `<g filter="url(#sh)">${R(112, 125, 140, 34, 'url(#g-black)', 2)}</g>` + C(118, 142, 3.2, '#1a1a1a', 'stroke="#3a3a3a" stroke-width=".5"') + T(186, 140, 6, 'ATMEL', '#6b6f73', `${mid} ${B}`) + T(186, 148, 5.4, 'ATMEGA328P-PU', '#6b6f73', mid);
  for (let i = 0; i < 14; i++) s += R(115 + i * 9.6, 120, 4, 5, 'url(#g-steel-h)', 0.5) + R(115 + i * 9.6, 159, 4, 5, 'url(#g-steel-h)', 0.5);
  // SMD elementlar
  [[45, 96, 8, 4], [45, 104, 8, 4], [94, 46, 8, 4, '#c8a35b'], [130, 104, 8, 4], [142, 104, 8, 4, '#c8a35b'], [234, 120, 4, 9, '#c8a35b'], [216, 104, 8, 4], [120, 52, 8, 4], [36, 112, 8, 4, '#8b5a2b']].forEach(([x, y, w, h, c]) => s += smd(x, y, w, h, c));
  s += R(144, 88, 12, 8, 'url(#g-black)', 1) + [0, 1, 2].map(i => R(145 + i * 4, 96, 2, 2, '#c9ced4')).join('');
  // LEDlar (L, TX, RX, ON) — o'chiq holat
  for (const [x, y] of [[108, 52], [108, 64], [108, 76], [232, 66]]) s += R(x - 4, y - 2.5, 8, 5, '#f1e9c8', 1, 'stroke="#c4b78a" stroke-width=".4"');
  s += T(98, 54, 6, 'L', '#e9f7fb', `${mid} ${B}`) + T(97, 66, 5.6, 'TX', '#e9f7fb', `${mid} ${B}`) + T(97, 78, 5.6, 'RX', '#e9f7fb', `${mid} ${B}`) + T(244, 68, 6, 'ON', '#e9f7fb', B);
  // logotip
  s += `<g transform="translate(150 70)"><path d="M-22,0 a10,10 0 1,1 20,0 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0 a10,10 0 1,1 -20,0 z" fill="none" stroke="#fff" stroke-width="4.4"/>${Ln(-16, 0, -8, 0, '#fff', 2)}${Ln(5, 0, 13, 0, '#fff', 2)}${Ln(9, -4, 9, 4, '#fff', 2)}</g>`;
  s += T(150, 93, 11, 'ARDUINO', '#fff', `${mid} ${B} letter-spacing="1"`);
  s += R(178, 59, 46, 21, 'none', 10.5, 'stroke="#fff" stroke-width="2.4"') + T(201, 75, 15, 'UNO', '#fff', `${mid} ${B} letter-spacing="1"`);
  s += T(195, 112, 7, '+  ○  ✓  −', '#e9f7fb', mid);
  // pin razyomlari (ayol header)
  const header = (x0, n, y) => { let h = `<g filter="url(#sh)">${R(x0 - 5, y - 6, n * 10, 12, 'url(#g-header)', 1.2)}</g>`; for (let i = 0; i < n; i++) h += R(x0 + i * 10 - 2.2, y - 2.2, 4.4, 4.4, '#050505', 0.4) + R(x0 + i * 10 - 3, y - 3, 6, 6, 'none', 0.6, 'stroke="rgba(255,255,255,.08)" stroke-width=".6"'); return h; };
  s += header(70, 10, 10) + header(180, 8, 10) + header(90, 7, 200) + header(170, 6, 200) + header(80, 1, 200);
  // ipak bosma: pin nomlari (90° burilgan, real platadagidek)
  const lbl = (x, y, t, anchor) => T(x + 2, y, 6, t, '#f2fbfd', `${B} transform="rotate(-90 ${x + 2} ${y})" text-anchor="${anchor}"`);
  UNO_TOP1.forEach((t, i) => s += lbl(70 + i * 10, 20, t, 'end'));
  UNO_TOP2.forEach((t, i) => s += lbl(180 + i * 10, 20, t, 'end'));
  UNO_PWR.forEach((t, i) => s += lbl(90 + i * 10, 190, t, 'start'));
  UNO_AN.forEach((t, i) => s += lbl(170 + i * 10, 190, t, 'start'));
  s += R(64, 4 - 0.5, 1, 1, 'none') + P('M64,40 H166 M174,40 H256', 'none', '#e9f7fb', 0.8) + T(148, 48, 7, 'DIGITAL (PWM~)', '#f2fbfd', `${mid} ${B} letter-spacing=".5"`);
  s += R(98, 161, 26, 9, '#f2fbfd', 1) + T(111, 168, 6.4, 'POWER', '#0f7fa6', `${mid} ${B}`) + T(196, 173, 7, 'ANALOG IN', '#f2fbfd', `${mid} ${B}`);
  s += T(266, 150, 5.6, 'ARDUINO.CC', '#e9f7fb', `${B} transform="rotate(-90 266 150)" ${mid}`);
  return (unoCache = s);
}
export const unoDyn = (p, st) => (st.l13 ? R(104, 49.5, 8, 5, '#ffb000', 1) + C(108, 52, 7, '#ffb000', 'opacity=".55" filter="url(#glow)"') : '') + (st.run ? R(228, 63.5, 8, 5, '#34ff6a', 1) + C(232, 66, 7, '#34ff6a', 'opacity=".55" filter="url(#glow)"') : '') + (st.tx > 0 ? R(104, 61.5, 8, 5, '#ffb000', 1) + C(108, 64, 6, '#ffb000', 'opacity=".5" filter="url(#glow)"') : '');

// ---------- Breadboard ----------
export function breadboard(PINS, ROWS, RAILS, COLS) {
  const W = (COLS - 1) * 10;
  let s = `<g filter="url(#sh-lg)">${R(-20, -58, W + 40, 226, 'url(#g-board)', 5, 'stroke="#d6d4cb" stroke-width="1"')}</g>`;
  s += R(-20, -58, W + 40, 34, 'rgba(0,0,0,.025)', 5) + R(-20, 134, W + 40, 34, 'rgba(0,0,0,.025)', 5);
  s += R(-20, 50, W + 40, 10, '#e5e3da') + R(-20, 50, W + 40, 2.5, 'rgba(0,0,0,.08)') + R(-20, 57.5, W + 40, 2.5, 'rgba(255,255,255,.7)');
  s += Ln(-10, -48, W + 10, -48, '#2f6fde', 1.6) + Ln(-10, -22, W + 10, -22, '#e03a3a', 1.6) + Ln(-10, 132, W + 10, 132, '#e03a3a', 1.6) + Ln(-10, 158, W + 10, 158, '#2f6fde', 1.6);
  s += T(-14, -37, 9, '−', '#2f6fde', `${mid} ${B}`) + T(-14, -27, 9, '+', '#e03a3a', `${mid} ${B}`) + T(-14, 143, 9, '+', '#e03a3a', `${mid} ${B}`) + T(-14, 153, 9, '−', '#2f6fde', `${mid} ${B}`);
  s += T(W + 14, -37, 9, '−', '#2f6fde', `${mid} ${B}`) + T(W + 14, -27, 9, '+', '#e03a3a', `${mid} ${B}`) + T(W + 14, 143, 9, '+', '#e03a3a', `${mid} ${B}`) + T(W + 14, 153, 9, '−', '#2f6fde', `${mid} ${B}`);
  for (const p of PINS) s += R(p.x - 2.6, p.y - 2.6, 5.2, 5.2, '#3d3b36', 0.8) + R(p.x - 1.8, p.y - 1.8, 3.6, 3.6, '#121212', 0.4);
  for (const [r, y] of Object.entries(ROWS)) s += T(-12, y + 2.5, 6.4, r, '#9c9689', `${mid} ${B}`) + T(W + 12, y + 2.5, 6.4, r, '#9c9689', `${mid} ${B}`);
  for (let c = 1; c <= COLS; c += (c === 1 ? 4 : 5)) s += T((c - 1) * 10, -9, 6.4, c, '#9c9689', `${mid} ${B}`) + T((c - 1) * 10, 127, 6.4, c, '#9c9689', `${mid} ${B}`);
  return s;
}

// ---------- Passiv elementlar ----------
const BAND = ['#1b1b1b', '#7b3f00', '#e01b1b', '#ff7b00', '#ffd400', '#11a33a', '#1d4fd8', '#8a2be2', '#8a8a8a', '#f5f5f5'];
export function resistor(r) {
  const e = Math.floor(Math.log10(r)) - 1, d = Math.round(r / 10 ** e);
  const b = [Math.floor(d / 10), d % 10, Math.max(0, Math.min(9, e))].map(k => BAND[k]);
  const body = 'M8,-3.2 C8,-6.2 13,-6.2 13.5,-4.2 H26.5 C27,-6.2 32,-6.2 32,-3.2 V3.2 C32,6.2 27,6.2 26.5,4.2 H13.5 C13,6.2 8,6.2 8,3.2 Z';
  return lead(0, 0, 8, 0) + lead(32, 0, 40, 0) + `<g filter="url(#sh)">${P(body, 'url(#g-res)', '#a88754', 0.5)}</g>` +
    `<clipPath id="rc"><path d="${body}"/></clipPath><g clip-path="url(#rc)">${R(10.5, -7, 2.4, 14, b[0])}${R(15, -7, 2.2, 14, b[1])}${R(19, -7, 2.2, 14, b[2])}${R(28, -7, 1.8, 14, '#c9a227')}${R(8, -7, 24, 14, 'url(#g-gloss)')}</g>`;
}
export function led(color) {
  const [a, bcol] = LED_HEX[color] || LED_HEX.red;
  return P('M0,0 L0,-7 L2.2,-10 L2.2,-18', 'none', '#8d949c', 2.2) + P('M0,0 L0,-7 L2.2,-10 L2.2,-18', 'none', 'url(#g-lead)', 1.5) + lead(10, 0, 8, -18, 1.5) +
    `<g filter="url(#sh)">${R(-3.5, -20, 17, 4, bcol, 1.2, 'opacity=".95"')}${P('M-1,-19 L-1,-30 A6,6 0 0 1 11,-30 L11,-19 Z', `url(#g-led-${color})`, bcol, 0.6)}</g>` +
    P('M1.5,-20 L1.5,-26 L4.5,-27 L4.5,-20 Z', bcol, 'none', 0, 'opacity=".55"') + R(6.5, -26, 1.6, 6, bcol, 0.3, 'opacity=".55"') + R(11.5, -20, 2, 4, 'rgba(0,0,0,.18)') +
    P('M1,-22 L1,-30 A4,4 0 0 1 4,-34', 'none', '#fff', 1.1, 'opacity=".8"');
}
export const rgbled = () => P('M0,0 L0,-6 L8,-12 L8,-18', 'none', 'url(#g-lead)', 1.6) + P('M10,0 L12,-18', 'none', 'url(#g-lead)', 1.6) + P('M20,0 L18,-18', 'none', 'url(#g-lead)', 1.6) + P('M30,0 L30,-6 L22,-12 L22,-18', 'none', 'url(#g-lead)', 1.6) +
  `<g filter="url(#sh)">${R(3.5, -20, 23, 4, '#d9d9d9', 1.2)}${P('M5,-19 L5,-32 A10,10 0 0 1 25,-32 L25,-19 Z', 'url(#g-dome)', '#bdbdbd', 0.6, 'opacity=".92"')}</g>` + P('M8,-21 L8,-32 A7,7 0 0 1 13,-38', 'none', '#fff', 1.2, 'opacity=".9"');
export function button(cap = '#d22') {
  return lead(0, 0, 0, 30, 1.3) + lead(20, 0, 20, 30, 1.3) +
    `<g filter="url(#sh)">${R(-5, 3, 30, 24, 'url(#g-steel)', 2, 'stroke="#7b838b" stroke-width=".6"')}${R(-3, 5, 26, 20, 'url(#g-black)', 1.5)}</g>` + [[-1.5, 7], [21.5, 7], [-1.5, 23], [21.5, 23]].map(([x, y]) => C(x, y, 1.6, '#cfd4da', 'stroke="#7b838b" stroke-width=".4"')).join('');
}
export const buttonDyn = (st, cap = '#d22') => `<g transform="translate(10 15) scale(${st.pressed ? 0.88 : 1})">${C(0, 0.8, 8, 'rgba(0,0,0,.45)')}${C(0, 0, 7.6, cap)}${C(-1.6, -1.8, 4.2, '#fff', 'opacity=".28"')}</g>`;
export const slideSwitch = () => lead(0, 0, 0, -5) + lead(10, 0, 10, -5) + lead(20, 0, 20, -5) + `<g filter="url(#sh)">${R(-7, -19, 34, 14, 'url(#g-steel)', 2, 'stroke="#7b838b" stroke-width=".6"')}${R(-3, -16, 26, 8, '#2b2d30', 1)}</g>`;
export const slideDyn = on => `<g filter="url(#sh)">${R(on ? 12 : -1, -26, 9, 14, 'url(#g-black)', 1.5)}${R(on ? 13 : 0, -25, 7, 2, 'rgba(255,255,255,.25)', 1)}</g>`;
export const pot = () => lead(0, 0, 0, -5) + lead(10, 0, 10, -5) + lead(20, 0, 20, -5) +
  `<g filter="url(#sh)">${R(-7, -31, 34, 27, 'url(#g-pcbblue)', 3, 'stroke="#173f88" stroke-width=".7"')}</g>` + R(-5, -29, 30, 3, 'rgba(255,255,255,.18)', 1) + C(10, -17, 11, '#173f88') + C(10, -17, 10, 'url(#g-knob)', 'stroke="#9aa3ad" stroke-width=".6"') + T(-3, -7, 4.6, '103', '#dbe7ff', B);
export const potDyn = pos => `<g transform="rotate(${-135 + 270 * pos} 10 -17)">${R(8.6, -26, 2.8, 18, '#6b7280', 1)}${R(9.2, -26, 1.6, 6, '#111', 0.6)}</g>`;
export const ldr = () => lead(0, 0, 3, -10) + lead(20, 0, 17, -10) + `<g filter="url(#sh)">${C(10, -18, 10.5, '#d7a24f', 'stroke="#9a6a28" stroke-width=".7"')}</g>` + C(10, -18, 9, '#e9c88a') +
  P('M3,-22 H16 V-19.5 H4 V-17 H16 V-14.5 H4', 'none', '#9b3b1a', 1.5) + C(7, -22, 5, '#fff', 'opacity=".3"');
export const buzzer = () => lead(0, 0, 0, -8) + lead(20, 0, 20, -8) + `<g filter="url(#sh)">${C(10, -21, 16, '#141516')}</g>` + C(10, -21, 15, 'url(#g-black)') + C(10, -21, 11.5, '#1b1c1e', 'stroke="#2c2e31" stroke-width="1"') + C(10, -21, 3, '#050505') + C(6, -26, 6, '#fff', 'opacity=".06"') + T(1, -30, 8, '+', '#bfc4c9', B);
export const motor = () => lead(0, 0, 4, -14) + lead(30, 0, 26, -14) + `<g filter="url(#sh)">${R(-4, -64, 38, 54, 'url(#g-steel-h)', 7, 'stroke="#7b838b" stroke-width=".7"')}${R(-4, -22, 38, 12, '#2b2d30', 4)}</g>` +
  R(1, -24, 6, 10, '#c0392b', 1) + R(23, -24, 6, 10, '#c0392b', 1) + C(15, -40, 5, '#9aa1a8') + R(13, -76, 4, 13, 'url(#g-steel-h)', 1) + T(15, -50, 5, '3–6 V', '#4b5563', mid);
export const motorDyn = st => { const a = st.ang || 0; let s = `<g transform="rotate(${a * 57.3} 15 -86)">`; for (let i = 0; i < 3; i++) s += `<g transform="rotate(${i * 120} 15 -86)">${P('M15,-86 C9,-96 10,-104 15,-104 C20,-104 21,-96 15,-86 Z', '#facc15', '#a16207', 0.6)}</g>`; return s + C(15, -86, 3.5, '#4b5563') + '</g>'; };
export const diode = () => lead(0, 0, 40, 0) + `<g filter="url(#sh)">${R(10, -4.5, 20, 9, 'url(#g-black)', 2.5)}</g>` + R(25, -4.5, 3, 9, '#d7dbe0') + R(10, -4.5, 20, 9, 'url(#g-gloss)', 2.5) + T(17, 1.5, 3.4, '4007', '#8a8f94', mid);
export const mosfet = () => lead(0, 0, 0, -10) + lead(10, 0, 10, -10) + lead(20, 0, 20, -10) + `<g filter="url(#sh)">${R(-6, -50, 32, 17, 'url(#g-steel)', 1.5, 'stroke="#7b838b" stroke-width=".6"')}${R(-6, -35, 32, 25, 'url(#g-black)', 1)}</g>` +
  C(10, -42, 3.8, '#6b737b') + C(10, -42, 2.6, '#f4f6f8') + T(10, -24, 5.4, 'IRLZ44N', '#9aa0a6', `${mid} ${B}`) + T(10, -17, 4, 'G   D   S', '#7d838a', mid);
export const tmp36 = () => lead(0, 0, 0, -10) + lead(10, 0, 10, -10) + lead(20, 0, 20, -10) + `<g filter="url(#sh)">${P('M-4,-10 L24,-10 L24,-20 A14,11 0 0 0 -4,-20 Z', 'url(#g-black)')}</g>` + T(10, -14, 5, 'TMP36', '#9aa0a6', `${mid} ${B}`);

// ---------- Modullar ----------
export const servo = () => `<g filter="url(#sh)">${R(-4, -9, 28, 9, 'url(#g-black)', 1)}</g>` + P('M0,-9 C0,-24 4,-28 4,-40', 'none', '#6b3a10', 2.6) + P('M10,-9 L10,-40', 'none', '#d22', 2.6) + P('M20,-9 C20,-24 16,-28 16,-40', 'none', '#f28a1c', 2.6) +
  `<g filter="url(#sh-lg)">${R(-30, -100, 80, 9, 'url(#g-servo)', 2)}${R(-20, -112, 60, 72, 'url(#g-servo)', 4, 'stroke="#1e3a8a" stroke-width=".8"')}</g>` + C(-25, -95.5, 2.2, '#0f2a6b') + C(45, -95.5, 2.2, '#0f2a6b') +
  R(-14, -60, 48, 14, 'rgba(255,255,255,.9)', 2) + T(10, -51, 7, 'TowerPro SG90', '#1d4ed8', `${mid} ${B}`) + C(10, -88, 9, '#e5e7eb') + C(0, -88, 6, 'rgba(255,255,255,.12)');
export const servoDyn = ang => `<g transform="rotate(${ang - 90} 10 -88)" filter="url(#sh)">${P('M6,-88 L7,-122 Q10,-126 13,-122 L14,-88 Z', '#fafafa', '#a3aab2', 0.7)}${[0, 1, 2, 3, 4].map(i => C(10, -95 - i * 5.5, 0.9, '#9ca3af')).join('')}${C(10, -88, 5.2, '#f1f1f1', 'stroke="#a3aab2" stroke-width=".6"')}${C(10, -88, 1.6, '#9ca3af')}</g>`;
export const sonar = () => lead(0, 0, 0, -8) + lead(10, 0, 10, -8) + lead(20, 0, 20, -8) + lead(30, 0, 30, -8) +
  `<g filter="url(#sh-lg)">${R(-31, -63, 92, 56, 'url(#g-pcbblue)', 3, 'stroke="#173f88" stroke-width=".7"')}</g>` +
  [-8, 38].map(x => `<g filter="url(#sh)">${C(x, -37, 18, 'url(#g-steel)', 'stroke="#7b838b" stroke-width=".8"')}</g>${C(x, -37, 13.5, '#2a2b2d')}${C(x, -37, 13.5, 'url(#mesh)')}${C(x - 4, -41, 6, '#fff', 'opacity=".08"')}`).join('') +
  R(10, -60, 10, 6, 'url(#g-steel)', 2) + T(15, -12, 4.6, 'VCC Trig Echo Gnd', '#dbe7ff', mid) + T(15, -66, 6.5, 'HC-SR04', '#3b6fd8', `${mid} ${B}`) + T(-8, -15, 4, 'T', '#dbe7ff', mid) + T(38, -15, 4, 'R', '#dbe7ff', mid);
export const lcd = () => lead(0, 0, 0, -6) + lead(10, 0, 10, -6) + lead(20, 0, 20, -6) + lead(30, 0, 30, -6) +
  `<g filter="url(#sh-lg)">${R(-26, -101, 202, 95, 'url(#g-pcbgreen)', 4, 'stroke="#145227" stroke-width=".7"')}</g>` + [[-20, -95], [170, -95], [-20, -12], [170, -12]].map(([x, y]) => C(x, y, 3.4, '#f5f1e6', 'stroke="#c9b98f" stroke-width=".8"')).join('') +
  `<g filter="url(#sh)">${R(-14, -92, 178, 68, 'url(#g-steel)', 2, 'stroke="#7b838b" stroke-width=".7"')}</g>` + R(-10, -88, 170, 60, '#151617', 2) + R(-26, -18, 56, 12, '#111', 1) + T(2, -10, 4.4, 'GND  VCC  SDA  SCL', '#d7dbe0', mid);
export const pir = () => lead(0, 0, 0, -8) + lead(10, 0, 10, -8) + lead(20, 0, 20, -8) + `<g filter="url(#sh)">${R(-17, -47, 54, 39, 'url(#g-pcbgreen)', 3)}</g>` +
  `<g filter="url(#sh)">${C(10, -29, 18, 'url(#g-dome)', 'stroke="#d4d4d4" stroke-width=".6"')}</g>` + P('M-3,-38 L23,-20 M-3,-20 L23,-38 M10,-47 L10,-11 M-8,-29 L28,-29', 'none', 'rgba(0,0,0,.08)', 0.8) + T(10, -10, 4.4, 'VCC OUT GND', '#dcfce7', mid);
export const flame = () => lead(0, 0, 0, -8) + lead(10, 0, 10, -8) + lead(20, 0, 20, -8) + lead(30, 0, 30, -8) +
  `<g filter="url(#sh)">${R(-11, -57, 52, 49, 'url(#g-pcbblue)', 3, 'stroke="#173f88" stroke-width=".7"')}</g>` + lead(12, -56, 12, -66, 1.3) + lead(18, -56, 18, -66, 1.3) +
  `<g filter="url(#sh)">${P('M8,-66 L8,-76 A7,7 0 0 1 22,-76 L22,-66 Z', '#0e0e0f')}</g>` + P('M10,-68 L10,-76 A4,4 0 0 1 14,-80', 'none', '#fff', 0.8, 'opacity=".35"') +
  R(-7, -51, 14, 14, '#2f6fde', 1.5, 'stroke="#173f88" stroke-width=".6"') + C(0, -44, 4.6, '#f2c94c', 'stroke="#a07b16" stroke-width=".6"') + Ln(-2.5, -44, 2.5, -44, '#7a5a0a', 1) +
  R(20, -36, 14, 7, '#1b1b1b', 1) + T(15, -12, 4.6, 'A0  G  +  D0', '#dbe7ff', mid) + C(33, -49, 2.4, '#ff4d4f', 'opacity=".9"');
export const relay = () => lead(0, 0, 0, -6) + lead(10, 0, 10, -6) + lead(20, 0, 20, -6) + lead(0, -90, 0, -84) + lead(10, -90, 10, -84) + lead(20, -90, 20, -84) +
  `<g filter="url(#sh-lg)">${R(-15, -85, 50, 80, 'url(#g-pcbblue)', 3, 'stroke="#173f88" stroke-width=".7"')}</g>` +
  `<g filter="url(#sh)">${R(-9, -86, 38, 14, '#1f9d55', 1.5)}</g>` + [0, 10, 20].map(x => C(x, -79, 3.6, 'url(#g-steel)') + Ln(x - 2.4, -79, x + 2.4, -79, '#555', 0.9)).join('') +
  `<g filter="url(#sh)">${R(-9, -66, 38, 36, '#2563eb', 2, 'stroke="#1e40af" stroke-width=".7"')}</g>` + R(-9, -66, 38, 36, 'url(#g-gloss)', 2) + T(10, -52, 4.6, 'SONGLE', '#e0ecff', `${mid} ${B}`) + T(10, -45, 3.8, 'SRD-05VDC-SL-C', '#e0ecff', mid) + T(10, -38, 3.8, '10A 250VAC', '#e0ecff', mid) +
  T(10, -10, 4.4, 'VCC GND IN', '#dbe7ff', mid) + T(10, -88, 4.2, 'NO COM NC', '#dcfce7', mid);
export const seg7 = SEG => { let s = `<g filter="url(#sh)">${R(-7, 4, 54, 52, 'url(#g-black)', 2)}</g>` + R(-4, 7, 48, 46, '#262626', 1.5); for (const [x1, y1, x2, y2] of Object.values(SEG)) s += Ln(x1, y1, x2, y2, '#3b2b2b', 4.4); return s + C(38, 47, 2.4, '#3b2b2b') + lead(0, 0, 0, 4, 1.3) + lead(10, 0, 10, 4, 1.3) + lead(20, 0, 20, 4, 1.3) + lead(30, 0, 30, 4, 1.3) + lead(40, 0, 40, 4, 1.3) + lead(0, 56, 0, 60, 1.3) + lead(10, 56, 10, 60, 1.3) + lead(20, 56, 20, 60, 1.3) + lead(30, 56, 30, 60, 1.3) + lead(40, 56, 40, 60, 1.3); };
export const bat9 = () => P('M4,-30 C4,-14 0,-10 0,0', 'none', '#d22', 2.4) + P('M16,-30 C16,-14 20,-10 20,0', 'none', '#111', 2.4) +
  `<g filter="url(#sh-lg)">${R(-16, -96, 52, 68, 'url(#g-aa)', 4)}</g>` + R(-16, -96, 52, 22, 'url(#g-copper)', 4) + R(-16, -78, 52, 4, 'url(#g-copper)') + T(10, -56, 15, '9V', '#f3f4f6', `${mid} ${B}`) + T(10, -42, 5, 'ALKALINE', '#9ca3af', `${mid} letter-spacing="1"`) +
  `<g filter="url(#sh)">${R(-4, -105, 9, 9, 'url(#g-steel)', 2)}${C(20, -100.5, 5, 'url(#g-steel)')}</g>` + C(20, -100.5, 2.6, '#6b737b');
export const bataa = () => P('M0,-24 L0,0', 'none', '#d22', 2.4) + P('M20,-24 L20,0', 'none', '#111', 2.4) + `<g filter="url(#sh-lg)">${R(-32, -86, 84, 62, '#1c1c1c', 4)}</g>` +
  [0, 1, 2, 3].map(i => `<g>${R(-28, -82 + i * 14.5, 72, 12, i % 2 ? 'url(#g-aa)' : '#c2410c', 5)}${R(-28, -82 + i * 14.5, 72, 4, 'rgba(255,255,255,.2)', 3)}${R(44, -79 + i * 14.5, 4, 6, 'url(#g-steel-h)', 1)}</g>`).join('') + T(10, -14, 6, '4 × AA · 6 V', '#d1d5db', mid);
export const meter = mode => P('M0,-22 C0,-10 0,-6 0,0', 'none', '#111', 2.6) + P('M40,-22 C40,-10 40,-6 40,0', 'none', '#d22', 2.6) +
  `<g filter="url(#sh-lg)">${R(-27, -133, 94, 118, '#f6b80a', 11)}${R(-23, -129, 86, 110, 'url(#g-yellow)', 9)}</g>` + R(-17, -124, 74, 33, '#2b2d30', 4) + R(-15, -122, 70, 29, '#b9c7a8', 2) +
  `<g filter="url(#sh)">${C(20, -62, 18, '#2b2d30')}</g>` + C(20, -62, 14, '#3a3d40') + T(4, -82, 6, 'V', '#2b2d30', `${mid} ${B}`) + T(36, -82, 6, 'mA', '#2b2d30', `${mid} ${B}`) +
  C(0, -24, 5.5, '#111') + C(40, -24, 5.5, '#b91c1c') + C(0, -24, 2.2, '#555') + C(40, -24, 2.2, '#7f1d1d') + T(0, -33, 5, 'COM', '#2b2d30', `${mid} ${B}`) + T(40, -33, 5, mode === 'A' ? 'mA' : 'VΩ', '#2b2d30', `${mid} ${B}`);
