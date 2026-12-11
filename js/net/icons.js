// Tarmoq qurilmalari ikonkalari — kodda yaratiladi (vektor, yagona uslub, tashqi rasm yo'q).
// Topologiya sxemalarida qabul qilingan belgilar: router — silindr va 4 strelka, switch — quti va qarama-qarshi strelkalar va h.k.
const B = { hi: '#9fd3f7', top: '#6db8ec', mid: '#2f86c9', lo: '#165a94', edge: '#0d3f6b' };
let uid = 0;
const wrap = (body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 60"><defs>${defs}</defs>${body}</svg>`;
const lg = (id, a, b, vert = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3" fill="#000" opacity=".13"/>`;
// strelka: (x1,y1) dan (x2,y2) ga
function arrow(x1, y1, x2, y2, c = '#fff', w = 2.2) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 4.2, s = 0.55;
  const p = (r, t) => `${(x2 - h * Math.cos(a + t * s)).toFixed(1)},${(y2 - h * Math.sin(a + t * s)).toFixed(1)}`;
  return `<path d="M${x1},${y1}L${(x2 - 2 * Math.cos(a)).toFixed(1)},${(y2 - 2 * Math.sin(a)).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2},${y2}L${p(0, 1)}L${p(0, -1)}z" fill="${c}"/>`;
}
// silindr (router)
function cylinder(c = B, band = '', label = '') {
  const g = 'g' + (++uid), t = 't' + uid;
  const defs = lg(g, c.mid, c.lo, false).replace('x2="1"', 'x2="1"') + lg(t, c.hi, c.top);
  const cx = 40, cy = 22, rx = 30, ry = 10, h = 18;
  let s = shadow(40, 52, 30);
  s += `<path d="M${cx - rx},${cy}v${h}a${rx},${ry} 0 0 0 ${rx * 2},0v-${h}z" fill="url(#${g})" stroke="${c.edge}" stroke-width="1"/>`;
  if (band) s += `<path d="M${cx - rx},${cy + h - 5}a${rx},${ry} 0 0 0 ${rx * 2},0v3a${rx},${ry} 0 0 1 -${rx * 2},0z" fill="${band}" opacity=".9"/>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${t})" stroke="${c.edge}" stroke-width="1"/>`;
  // 4 strelka: ikkitasi markazga, ikkitasi tashqariga (router belgisi)
  s += arrow(14, 22, 30, 22) + arrow(66, 22, 50, 22) + arrow(40, 19, 40, 13) + arrow(40, 25, 40, 31);
  if (label) s += `<text x="40" y="${cy + h + 1}" font-family="Arial" font-weight="bold" font-size="8" fill="#fff" text-anchor="middle">${label}</text>`;
  return wrap(s, defs);
}
// izometrik quti (switch, hub va boshqalar)
function boxShape(x, y, w, h, d, c, extraTop = '', extraFront = '') {
  const f = 'f' + (++uid), t = 't' + uid, sd = 's' + uid;
  const defs = lg(f, c.mid, c.lo) + lg(t, c.hi, c.top, false) + lg(sd, c.lo, c.edge);
  const s = `<path d="M${x},${y + d}L${x + d},${y}H${x + w + d}L${x + w},${y + d}z" fill="url(#${t})" stroke="${c.edge}" stroke-width="1" stroke-linejoin="round"/>`
    + `<rect x="${x}" y="${y + d}" width="${w}" height="${h}" fill="url(#${f})" stroke="${c.edge}" stroke-width="1"/>`
    + `<path d="M${x + w},${y + d}L${x + w + d},${y}V${y + h}L${x + w},${y + d + h}z" fill="url(#${sd})" stroke="${c.edge}" stroke-width="1" stroke-linejoin="round"/>` + extraTop + extraFront;
  return { s, defs };
}
const ports = (x, y, n, gap = 5, c = '#0b2540') => Array.from({ length: n }, (_, i) => `<rect x="${x + i * gap}" y="${y}" width="3.4" height="2.6" rx=".4" fill="${c}"/>`).join('');
const leds = (x, y, n, gap = 5, c = '#4ade80') => Array.from({ length: n }, (_, i) => `<circle cx="${x + i * gap}" cy="${y}" r="1" fill="${c}"/>`).join('');

function switchIcon(c = B, kind = 'l2', label = '') {
  const top = kind === 'l3'
    ? arrow(22, 14, 34, 14) + arrow(58, 14, 46, 14) + arrow(40, 9, 40, 5) + arrow(40, 15, 40, 19) // multilayer: router strelkalari
    : arrow(18, 12, 34, 12) + arrow(58, 17, 42, 17) + arrow(62, 8, 46, 8, '#fff', 2) + arrow(24, 20, 40, 20, '#fff', 2);
  const front = ports(14, 34, 8, 4.6) + ports(14, 38.5, 8, 4.6) + leds(56, 35, 3, 3.6) + (label ? `<text x="57" y="44" font-family="Arial" font-size="5.5" font-weight="bold" fill="#dbeafe">${label}</text>` : '');
  const b = boxShape(10, 4, 56, 18, 10, c, top, front);
  return wrap(shadow(40, 52, 32) + b.s, b.defs);
}
function hubIcon(label = 'HUB', n = 6) {
  const c = { hi: '#c7d7e6', top: '#a7bfd6', mid: '#6f8fae', lo: '#46647f', edge: '#2b4257' };
  const top = arrow(22, 13, 58, 13, '#fff') + arrow(58, 13, 22, 13, '#fff');
  const front = ports(18, 35, n, 6.2, '#132233') + `<text x="${n > 2 ? 58 : 52}" y="${n > 2 ? 39 : 39}" font-family="Arial" font-size="6" font-weight="bold" fill="#eef4fa">${label}</text>`;
  const b = boxShape(12, 6, 56, 14, 10, c, top, front);
  return wrap(shadow(40, 48, 30) + b.s, b.defs);
}
function firewallIcon(label) {
  const c = { hi: '#fca5a5', top: '#f87171', mid: '#b91c1c', lo: '#7f1d1d', edge: '#4c0d0d' };
  let bricks = ''; for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) bricks += `<rect x="${14 + k * 10 + (r % 2) * 5}" y="${22 + r * 6}" width="9" height="5" fill="#ef4444" stroke="#7f1d1d" stroke-width=".7"/>`;
  const b = boxShape(12, 6, 56, 22, 8, c, '', `<clipPath id="cl${uid}"><rect x="12" y="14" width="56" height="22"/></clipPath><g clip-path="url(#cl${uid})">${bricks}</g><text x="40" y="45" font-family="Arial" font-size="6" font-weight="bold" fill="#7f1d1d" text-anchor="middle">${label}</text>`);
  return wrap(shadow(40, 50, 30) + b.s, b.defs);
}
function apIcon(label = '', home = false) {
  const t = 't' + (++uid);
  let s = shadow(40, 50, 26) + `<path d="M14,38a26,7 0 0 0 52,0v-6a26,7 0 0 0 -52,0z" fill="${home ? '#1e5f99' : '#cfd8e3'}" stroke="#334155"/><ellipse cx="40" cy="32" rx="26" ry="7" fill="url(#${t})" stroke="#334155"/>`;
  for (const r of [7, 13, 19]) s += `<path d="M${40 - r},${26 - r * 0.15}a${r},${r * 0.9} 0 0 1 ${r * 2},0" fill="none" stroke="#2f86c9" stroke-width="2.2" stroke-linecap="round"/>`;
  if (home) s += `<rect x="16" y="6" width="2.4" height="22" fill="#334155"/><rect x="61.6" y="6" width="2.4" height="22" fill="#334155"/>`;
  s += `<circle cx="40" cy="27" r="2.4" fill="#2f86c9"/>` + (label ? `<text x="40" y="44" font-family="Arial" font-size="5.5" font-weight="bold" fill="${home ? '#dbeafe' : '#334155'}" text-anchor="middle">${label}</text>` : '');
  return wrap(s, lg(t, home ? '#6db8ec' : '#f1f5f9', home ? '#2f86c9' : '#cbd5e1'));
}
function cloudIcon(label = '') {
  const t = 't' + (++uid);
  return wrap(shadow(40, 52, 28) + `<path d="M22,46a11,11 0 0 1 -1,-22a15,15 0 0 1 28,-6a12,12 0 0 1 14,11a9,9 0 0 1 -2,17z" fill="url(#${t})" stroke="#1d5f99" stroke-width="1.6"/>` + (label ? `<text x="40" y="38" font-family="Arial" font-size="7" font-weight="bold" fill="#fff" text-anchor="middle">${label}</text>` : ''), lg(t, '#9fd3f7', '#3a8fd0'));
}
function modemIcon(label) {
  const c = { hi: '#e2e8f0', top: '#cbd5e1', mid: '#94a3b8', lo: '#64748b', edge: '#334155' };
  const b = boxShape(18, 14, 44, 16, 8, c, '', leds(24, 34, 5, 5) + `<text x="40" y="44" font-family="Arial" font-size="6" font-weight="bold" fill="#0f172a" text-anchor="middle">${label}</text>`);
  return wrap(shadow(40, 50, 24) + b.s, b.defs);
}
function screen(x, y, w, h, id) { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="url(#${id})"/><path d="M${x + 2},${y + 2}h${w * 0.55}l-${w * 0.45},${h - 4}h-${w * 0.1}z" fill="#fff" opacity=".18"/>`; }
function pcIcon(variant = '') {
  const sc = 's' + (++uid), tw = 'w' + uid;
  let s = shadow(40, 54, 30);
  s += `<rect x="50" y="12" width="16" height="38" rx="2" fill="url(#${tw})" stroke="#334155"/><rect x="53" y="16" width="10" height="2" fill="#475569"/><rect x="53" y="20" width="10" height="2" fill="#475569"/><circle cx="58" cy="44" r="1.6" fill="#22c55e"/>`;
  s += `<rect x="10" y="8" width="38" height="28" rx="2.5" fill="#1f2937"/>` + screen(13, 11, 32, 22, sc) + `<rect x="25" y="36" width="8" height="7" fill="#64748b"/><rect x="17" y="43" width="24" height="4" rx="2" fill="#475569"/>`;
  if (variant === 'wireless') s += `<path d="M62,10a6,6 0 0 1 8,0M60,7a10,10 0 0 1 12,0" fill="none" stroke="#2f86c9" stroke-width="1.8" stroke-linecap="round"/>`;
  if (variant === 'sniffer') s += `<circle cx="29" cy="22" r="6" fill="none" stroke="#fff" stroke-width="2"/><path d="M33,26l5,5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`;
  return wrap(s, lg(sc, '#7cc4f5', '#2563eb') + lg(tw, '#e2e8f0', '#94a3b8', false));
}
function laptopIcon() {
  const sc = 's' + (++uid), bs = 'b' + uid;
  return wrap(shadow(40, 52, 30) + `<path d="M16,8h48a2,2 0 0 1 2,2v28h-52v-28a2,2 0 0 1 2,-2z" fill="#1f2937"/>` + screen(18, 11, 44, 25, sc)
    + `<path d="M8,40h64l-6,8h-52z" fill="url(#${bs})" stroke="#475569"/><rect x="33" y="42" width="14" height="2" rx="1" fill="#64748b"/>`, lg(sc, '#7cc4f5', '#2563eb') + lg(bs, '#e2e8f0', '#94a3b8'));
}
function serverIcon() {
  const f = 'f' + (++uid), sd = 's' + uid;
  let s = shadow(40, 55, 22) + `<path d="M24,10l8,-6h24l-8,6z" fill="#cbd5e1" stroke="#334155"/><path d="M48,10l8,-6v42l-8,6z" fill="url(#${sd})" stroke="#334155"/><rect x="24" y="10" width="24" height="42" fill="url(#${f})" stroke="#334155"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="27" y="${14 + i * 7}" width="18" height="5" rx="1" fill="#1e293b"/><circle cx="42" cy="${16.5 + i * 7}" r=".9" fill="#4ade80"/>`;
  s += `<circle cx="36" cy="46" r="2" fill="#38bdf8"/>`;
  return wrap(s, lg(f, '#e2e8f0', '#94a3b8', false) + lg(sd, '#94a3b8', '#64748b'));
}
function printerIcon() {
  const f = 'f' + (++uid);
  return wrap(shadow(40, 52, 28) + `<rect x="24" y="6" width="32" height="14" fill="#fff" stroke="#64748b"/><path d="M28,10h24M28,14h18" stroke="#94a3b8"/>`
    + `<path d="M12,20h56l4,6v18h-64v-18z" fill="url(#${f})" stroke="#334155"/><rect x="22" y="36" width="36" height="12" fill="#fff" stroke="#64748b"/><rect x="58" y="28" width="6" height="3" rx="1" fill="#22c55e"/>`, lg(f, '#e2e8f0', '#94a3b8'));
}
function phoneIcon(ip) {
  const f = 'f' + (++uid);
  let s = shadow(40, 52, 26) + `<path d="M16,22h48l6,24h-60z" fill="url(#${f})" stroke="#1f2937"/><path d="M14,20c0,-8 8,-12 12,-12h4v10h-6c-2,0 -2,4 0,4h-10z" fill="#111827"/>`;
  if (ip) s += `<rect x="36" y="25" width="22" height="9" rx="1" fill="#93c5fd" stroke="#1e3a8a"/>`;
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) s += `<rect x="${ip ? 24 + k * 5 : 30 + k * 7}" y="${(ip ? 37 : 30) + r * 3.6}" width="${ip ? 3.6 : 5}" height="2.6" rx=".6" fill="#e5e7eb"/>`;
  return wrap(s, lg(f, '#475569', '#1f2937'));
}
function tvIcon() { const sc = 's' + (++uid); return wrap(shadow(40, 54, 22) + `<rect x="6" y="6" width="68" height="40" rx="3" fill="#111827"/>` + screen(9, 9, 62, 34, sc) + `<path d="M30,46h20l4,6h-28z" fill="#475569"/>`, lg(sc, '#7cc4f5', '#2563eb')); }
function tabletIcon() { const sc = 's' + (++uid); return wrap(shadow(40, 55, 18) + `<rect x="22" y="4" width="36" height="48" rx="4" fill="#1f2937"/>` + screen(25, 8, 30, 38, sc) + `<circle cx="40" cy="49" r="1.4" fill="#64748b"/><path d="M50,14a5,5 0 0 1 6,0M48,11a9,9 0 0 1 10,0" fill="none" stroke="#fff" stroke-width="1.4"/>`, lg(sc, '#7cc4f5', '#2563eb')); }
function smartIcon() { return wrap(shadow(40, 52, 24) + `<path d="M16,28l24,-20l24,20v22h-48z" fill="#e2e8f0" stroke="#334155" stroke-width="1.4"/><rect x="30" y="30" width="20" height="14" rx="2" fill="#0f766e"/><circle cx="40" cy="37" r="3" fill="#5eead4"/><path d="M33,24a10,10 0 0 1 14,0" fill="none" stroke="#2f86c9" stroke-width="2" stroke-linecap="round"/>`); }
function boardIcon(kind) {
  let s = shadow(40, 52, 28) + `<rect x="10" y="10" width="60" height="38" rx="3" fill="${kind === 'sbc' ? '#15803d' : '#0f766e'}" stroke="#064e3b"/><rect x="${kind === 'sbc' ? 34 : 30}" y="20" width="16" height="16" fill="#111827"/>`;
  s += Array.from({ length: 10 }, (_, i) => `<rect x="${14 + i * 5}" y="12" width="2.4" height="3" fill="#fbbf24"/>`).join('');
  if (kind === 'sbc') s += `<rect x="54" y="22" width="12" height="9" fill="#cbd5e1"/><rect x="54" y="34" width="12" height="9" fill="#cbd5e1"/>`;
  if (kind === 'thing') s = shadow(40, 52, 24) + `<path d="M24,14h14a6,6 0 1 1 8,0h10v12a6,6 0 1 1 0,8v12h-32z" fill="#38bdf8" stroke="#0369a1" stroke-width="1.6"/>`;
  return wrap(s);
}
function boltIcon() { return wrap(`<path d="M46,4L20,32h16l-8,24 30,-32h-16z" fill="#f59e0b" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>`); }
function wlcIcon() { const b = boxShape(10, 10, 56, 16, 10, B, arrow(24, 16, 56, 16) , ports(14, 40, 8, 4.6)); let w = ''; for (const r of [5, 9]) w += `<path d="M${40 - r},${8 - r * .2}a${r},${r} 0 0 1 ${r * 2},0" fill="none" stroke="#2f86c9" stroke-width="2" stroke-linecap="round"/>`; return wrap(shadow(40, 52, 30) + b.s + w, b.defs); }

const GREY = { hi: '#dbe3ec', top: '#b9c6d4', mid: '#71859b', lo: '#4a5d72', edge: '#2b3a4a' };
const DARK = { hi: '#7fb3e0', top: '#4b90cc', mid: '#1f5f99', lo: '#0f3a63', edge: '#08243f' };
const MAKERS = {
  router: () => cylinder(), 'router-isr4k': () => cylinder(DARK, '#0b2540', '4000'), 'router-isr': () => cylinder(B, '#0f3a63'),
  'router-old': () => cylinder(GREY, '#2b3a4a'), 'router-pt': () => cylinder(B, '', 'PT'), 'router-empty': () => cylinder(GREY, '', 'PT'),
  'router-cg': () => cylinder({ ...B, mid: '#0e7490', lo: '#155e75', top: '#67e8f9', hi: '#a5f3fc', edge: '#083344' }),
  switch: () => switchIcon(), 'switch-old': () => switchIcon(GREY), 'switch-l3': () => switchIcon(DARK, 'l3'), 'switch-pt': () => switchIcon(B, 'l2', 'PT'),
  'switch-ie': () => switchIcon({ ...GREY, mid: '#475569', lo: '#1e293b' }, 'l2', 'IE'), bridge: () => switchIcon(GREY, 'l2', 'BR'),
  hub: () => hubIcon('HUB', 6), repeater: () => hubIcon('RPT', 2), splitter: () => hubIcon('COAX', 3),
  ap: () => apIcon(), 'ap-ac': () => apIcon('AC'), 'ap-n': () => apIcon('N'), 'ap-a': () => apIcon('A'), lap: () => apIcon('LAP'), meraki: () => apIcon('MR'),
  'home-router': () => apIcon('HOME', true), wrt: () => apIcon('WRT', true), gateway: () => apIcon('GW', true), wlc: () => wlcIcon(),
  asa: () => firewallIcon('ASA'), cloud: () => cloudIcon(), 'cloud-pt': () => cloudIcon('PT'), dsl: () => modemIcon('DSL'), cable: () => modemIcon('CABLE'),
  pc: () => pcIcon(), laptop: () => laptopIcon(), server: () => serverIcon(), printer: () => printerIcon(), ipphone: () => phoneIcon(true), phone: () => phoneIcon(false),
  voip: () => modemIcon('VoIP'), tv: () => tvIcon(), tablet: () => tabletIcon(), smart: () => smartIcon(), wireless: () => pcIcon('wireless'), sniffer: () => pcIcon('sniffer'),
  mcu: () => boardIcon('mcu'), sbc: () => boardIcon('sbc'), thing: () => boardIcon('thing'), bolt: () => boltIcon(), meraki_srv: () => serverIcon()
};
import { iotIconURL } from './iconsiot.js';
const cache = new Map();
export function iconURL(kind) {
  if (kind && kind.startsWith('iot-')) return iotIconURL(kind.slice(4).replace(/-on$/, ''), kind.endsWith('-on'));
  if (!cache.has(kind)) cache.set(kind, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent((MAKERS[kind] || MAKERS.pc)()));
  return cache.get(kind);
}
export const ICON_KINDS = Object.keys(MAKERS);
