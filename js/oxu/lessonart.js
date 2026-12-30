// Mashg'ulotlar menyusidagi izometrik rasmlar: har bir mashg'ulotning o'z sxemasi (kompyuter, switch, shkaf, kamera, kabel).
// Hammasi vektor va kod bilan chiziladi: 4K ekranda ham tiniq. Kabel ustida paket yuradi.
const S = 46, K = 0.866, f1 = n => Math.round(n * 10) / 10;
const calm = () => still || typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
let still = false;
function scene() {
  const out = [], b = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
  const P = (x, y, z = 0) => { const X = (x - y) * K * S, Y = (x + y) * 0.5 * S - z * S; b.x0 = Math.min(b.x0, X); b.x1 = Math.max(b.x1, X); b.y0 = Math.min(b.y0, Y); b.y1 = Math.max(b.y1, Y); return f1(X) + ' ' + f1(Y); };
  const poly = (pts, fill, ex = '') => out.push(`<path d="M${pts.map(p => P(...p)).join('L')}Z" fill="${fill}"${ex}/>`);
  const top = (x, y, z, w, d, c, ex) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], c, ex);
  const left = (x, y, z, w, h, c, ex) => poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], c, ex);       // y tekisligi: chap-old tomon
  const right = (x, y, z, d, h, c, ex) => poly([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]], c, ex);      // x tekisligi: o'ng-old tomon
  const box = (x, y, z, w, d, h, [a, l, r] = STEEL) => { left(x, y + d, z, w, h, l); right(x + w, y, z, d, h, r); top(x, y, z + h, w, d, a); };
  const shadow = (x, y, w, d, z = 0.002) => top(x - 0.06, y + 0.04, z, w + 0.16, d + 0.1, '#050b1d', ' opacity=".35"');
  const cable = (pts, col, { w = 3.4, pk = '#fff', dur = 2.6, dash, back } = {}) => {
    const d = 'M' + pts.map(p => P(...p)).join('L'); out.push(`<path d="${d}" fill="none" stroke="#040918" stroke-opacity=".45" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3)"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`);
    if (pk && !calm()) out.push(`<circle r="4.6" fill="${pk}" stroke="${col}" stroke-width="2"><animateMotion dur="${dur}s" repeatCount="indefinite" path="${d}" calcMode="linear"${back ? ' keyPoints="0;1;0" keyTimes="0;.5;1"' : ''}/></circle>`);
  };
  const tag = (x, y, z, t, c = '#fff') => { const [X, Y] = P(x, y, z).split(' ').map(Number), w = t.length * 7.1 + 16; b.x0 = Math.min(b.x0, X - w / 2); b.x1 = Math.max(b.x1, X + w / 2); b.y0 = Math.min(b.y0, Y - 12); b.y1 = Math.max(b.y1, Y + 12); out.push(`<g class="notr"><rect x="${f1(X - w / 2)}" y="${f1(Y - 10)}" width="${f1(w)}" height="20" rx="6" fill="#0a1430" fill-opacity=".86"/><text x="${f1(X)}" y="${f1(Y + 4.4)}" text-anchor="middle" fill="${c}" font-size="12.5" font-weight="650" font-family="Archivo, Segoe UI, sans-serif">${t}</text></g>`); };
  const led = (x, y, z, c, i = 0) => { const [X, Y] = P(x, y, z).split(' '); out.push(`<circle cx="${X}" cy="${Y}" r="2" fill="${c}">${calm() ? '' : `<animate attributeName="opacity" values="1;.25;1" dur="${1.1 + (i % 5) * 0.33}s" repeatCount="indefinite"/>`}</circle>`); };
  // ---- jihozlar ----
  const pc = (x, y, n, on = '#5cc8ff', z = 0) => {
    shadow(x, y, 1.15, 0.8, z + 0.002); box(x, y, z, 1.15, 0.8, 0.06, DESK); box(x + 0.1, y + 0.1, z + 0.06, 0.2, 0.5, 0.52, DARK); led(x + 0.2, y + 0.6, z + 0.46, '#6df2a0', 1);
    box(x + 0.68, y + 0.3, z + 0.06, 0.12, 0.14, 0.14, DARK); box(x + 0.4, y + 0.32, z + 0.18, 0.7, 0.05, 0.46, DARK); left(x + 0.44, y + 0.372, z + 0.22, 0.62, 0.38, '#10204a'); left(x + 0.48, y + 0.374, z + 0.5, 0.3, 0.05, on); left(x + 0.48, y + 0.374, z + 0.4, 0.48, 0.03, on, ' opacity=".6"'); left(x + 0.48, y + 0.374, z + 0.32, 0.38, 0.03, on, ' opacity=".6"');
    top(x + 0.48, y + 0.54, z + 0.062, 0.52, 0.17, '#3a4a78'); if (n) tag(x + 0.6, y + 1.18, z, n);
  };
  const sw = (x, y, n, { z = 0, w = 1.7, d = 0.8, col = '#6df2a0', half } = {}) => {
    if (!z) shadow(x, y, w, d); box(x, y, z, w, d, 0.24, STEEL); const c = Math.floor(w / 0.17) - 1;
    for (let r = 0; r < 2; r++) for (let i = 0; i < c; i++) left(x + 0.12 + i * 0.165, y + d + 0.002, z + 0.04 + r * 0.095, 0.115, 0.066, half ? (i < c / 2 ? half[0] : half[1]) : '#14224d');
    for (let i = 0; i < 4; i++) led(x + w + 0.002, y + 0.18 + i * 0.13, z + 0.13, col, i); if (n) tag(x + w * 0.62, y + d + 0.5, z, n);
  };
  const rt = (x, y, n, { z = 0, w = 1.4 } = {}) => { if (!z) shadow(x, y, w, 0.75); box(x, y, z, w, 0.75, 0.24, TEAL); for (let i = 0; i < 3; i++) left(x + 0.14 + i * 0.2, y + 0.752, z + 0.07, 0.14, 0.1, '#0b2b3b'); left(x + 0.86, y + 0.752, z + 0.06, 0.4, 0.12, '#0f4256'); led(x + w, y + 0.2, z + 0.13, '#ffd166', 1); led(x + w, y + 0.36, z + 0.13, '#6df2a0', 2); if (n) tag(x + 0.9, y + 1.2, z, n); };
  const rack = (x, y, n, { z = 0, u = ['s', 's', 'v', 'v', 'v', '-', 'u'], h = 2.1 } = {}) => {
    shadow(x, y, 0.95, 0.95, z + 0.002); box(x, y, z, 0.95, 0.95, h, DARK); const uh = (h - 0.2) / u.length;
    u.forEach((k, i) => { const zz = z + h - 0.1 - (i + 1) * uh; left(x + 0.07, y + 0.952, zz + 0.02, 0.81, uh - 0.04, { s: '#aebce6', v: '#53659e', u: '#2f3c66', '-': '#141c36', r: '#7fd0d6' }[k]); if (k === 's') for (let q = 0; q < 6; q++) left(x + 0.13 + q * 0.11, y + 0.954, zz + uh * 0.35, 0.07, uh * 0.3, '#14224d'); if (k === 'v') for (let q = 0; q < 4; q++) left(x + 0.12 + q * 0.13, y + 0.954, zz + uh * 0.25, 0.1, uh * 0.5, '#1a2650'); if ('svr'.includes(k)) led(x + 0.82, y + 0.955, zz + uh / 2, k === 'v' ? '#5cc8ff' : '#6df2a0', i); });
    if (n) tag(x + 0.5, y + 1.42, z, n);
  };
  const lap = (x, y, n) => { shadow(x, y, 0.95, 0.65); box(x, y, 0, 0.95, 0.65, 0.05, DARK); top(x + 0.1, y + 0.26, 0.052, 0.75, 0.24, '#4a5b8f'); poly([[x + 0.02, y + 0.04, 0.05], [x + 0.93, y + 0.04, 0.05], [x + 0.93, y - 0.14, 0.62], [x + 0.02, y - 0.14, 0.62]], '#0b1330'); for (let i = 0; i < 4; i++) poly([[x + 0.09, y + 0.01 - i * 0.035, 0.5 - i * 0.1], [x + 0.32 + (i * 7 % 4) * 0.11, y + 0.01 - i * 0.035, 0.5 - i * 0.1], [x + 0.32 + (i * 7 % 4) * 0.11, y, 0.535 - i * 0.1], [x + 0.09, y, 0.535 - i * 0.1]], '#6df2a0'); if (n) tag(x + 0.6, y + 1.05, 0, n); };
  const slab = (x, y, w, d, t, { z = 0, c = '#22346d', e = '#182654' } = {}) => { box(x, y, z - 0.12, w, d, 0.12, [c, e, '#111c42']); for (let i = 1; i < w; i++) out.push(`<path d="M${P(x + i, y, z)}L${P(x + i, y + d, z)}" stroke="#fff" stroke-opacity=".07"/>`); for (let i = 1; i < d; i++) out.push(`<path d="M${P(x, y + i, z)}L${P(x + w, y + i, z)}" stroke="#fff" stroke-opacity=".07"/>`); if (t) tag(x + w - 0.45, y + 0.1, z, t, '#ffd98a'); };
  const cam = (x, y, z) => { box(x, y, z, 0.1, 0.3, 0.3, STEEL); box(x + 0.1, y + 0.1, z + 0.1, 0.18, 0.1, 0.08, DARK); box(x + 0.26, y + 0.02, z + 0.02, 0.62, 0.26, 0.24, ['#fff', '#cfd9f5', '#23305c']); const [X, Y] = P(x + 0.88, y + 0.15, z + 0.14).split(' '); out.push(`<circle cx="${X}" cy="${Y}" r="5" fill="#5cc8ff"/><circle cx="${X}" cy="${Y}" r="2.2" fill="#fff"/>`); };
  const card = (x, y, z, icon) => { const [X, Y] = P(x, y, z).split(' ').map(Number); P(x, y, z + 0.5); const g = icon === 'msg' ? '<path d="M-13-8h26v17h-26Z" fill="#fff"/><path d="m-13-8 13 10 13-10" fill="none" stroke="#1677ff" stroke-width="2.4"/>' : '<path d="M-10-13H4l7 7v19h-21Z" fill="#fff"/><path d="M4-13v7h7M-5 0H6M-5 5H6" fill="none" stroke="#d46b08" stroke-width="2.2"/>'; out.push(`<g transform="translate(${X} ${Y})"><g>${calm() ? '' : '<animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="2.8s" repeatCount="indefinite"/>'}<circle r="24" fill="#0a1430" fill-opacity=".8"/>${g}</g></g>`); };
  return { out, b, P, poly, top, left, right, box, cable, tag, led, pc, sw, rt, rack, lap, slab, cam, card, shadow };
}
const STEEL = ['#e4ebff', '#a9b9e8', '#7f93d1'], DARK = ['#566697', '#3a4877', '#28345e'], DESK = ['#f1d9b5', '#c9a878', '#a98757'], TEAL = ['#a8ecee', '#5cb9c0', '#3b8d99'];
const BLUE = '#3d8bff', OR = '#ff9b3d', SKY = '#4fd1ff', GR = '#47d98a', V1 = '#3d8bff', V2 = '#ffb020';
const ART = {
  L1: s => { s.slab(0, 0, 5, 2.6, '214'); s.cable([[1, 1.55], [1, 2.2], [3.9, 2.2], [3.9, 1.55]], OR, { back: 1 }); s.pc(0.4, 0.6, 'PC1'); s.pc(3.3, 0.6, 'PC2'); },
  L2: s => { s.slab(0, 0, 5.6, 4.2, '214'); s.pc(0.3, 0.3, ''); s.pc(4, 0.3, ''); s.cable([[1.45, 0.8], [2.2, 0.8], [2.2, 1.7]], BLUE); s.cable([[4, 0.9], [3.4, 0.9], [3.4, 1.7]], BLUE, { dur: 3 }); s.cable([[1, 2.9], [2.3, 2.9], [2.3, 2.4]], BLUE, { dur: 2.2 }); s.cable([[4.2, 2.9], [3.4, 2.9], [3.4, 2.4]], BLUE, { dur: 3.3 }); s.sw(1.95, 1.65, 'SW1'); s.pc(0.3, 2.6, ''); s.pc(4, 2.6, ''); },
  L3: s => { s.slab(0, 0, 5.8, 2.7, '214'); s.cable([[1.4, 1.5], [2.1, 1.5]], BLUE, { dur: 1.6 }); s.cable([[3.8, 1.5], [4.5, 1.5]], BLUE, { dur: 1.6 }); s.pc(0.3, 0.7, 'PC1'); s.sw(2.1, 0.9, ''); s.pc(4.3, 0.7, 'PC2'); s.card(2.2, 0.5, 1.4, 'msg'); s.card(3.6, 0.7, 1.4, 'file'); },
  LSW: s => { s.slab(0, 0, 5, 3); s.cable([[1.4, 1.9], [2, 1.9], [2, 1.4], [2.6, 1.4]], SKY, { back: 1 }); s.sw(2.4, 0.6, 'SW1', { w: 2.2, d: 1 }); s.lap(0.5, 1.3, 'PuTTY'); },
  L4: s => { s.slab(0, 0, 3.2, 3, '214'); s.slab(4, 0, 3, 3, '215'); s.cable([[2.2, 1.7], [2.2, 2.4], [4.9, 2.4], [4.9, 1.9]], OR, { back: 1, dur: 4 }); s.sw(0.8, 0.9, 'SW1'); s.rack(4.6, 0.6, 'SW2'); },
  L5: s => { s.slab(0, 0, 5.6, 4.2); s.top(0.1, 0.1, 0.004, 2.6, 4, V1, ' opacity=".28"'); s.top(2.9, 0.1, 0.004, 2.6, 4, V2, ' opacity=".28"'); s.pc(0.3, 0.3, ''); s.pc(4, 0.3, '', '#ffc555'); s.cable([[1.45, 0.8], [2.2, 0.8], [2.2, 1.7]], V1); s.cable([[4, 0.9], [3.4, 0.9], [3.4, 1.7]], V2, { dur: 3 }); s.cable([[1, 2.9], [2.3, 2.9], [2.3, 2.4]], V1, { dur: 2.2 }); s.cable([[4.2, 2.9], [3.4, 2.9], [3.4, 2.4]], V2, { dur: 3.3 }); s.sw(1.95, 1.65, '', { half: [V1, V2] }); s.pc(0.3, 2.6, 'VLAN 10'); s.pc(4, 2.6, 'VLAN 20', '#ffc555'); },
  L6: s => { s.slab(0, 0, 3, 3, '214'); s.slab(4.4, 0, 3, 3, '215'); s.cable([[2.4, 1.4], [5, 1.4]], '#dfe8ff', { w: 9, pk: '' }); s.cable([[2.4, 1.36], [5, 1.36]], V1, { w: 2.4, dur: 2 }); s.cable([[2.4, 1.5], [5, 1.5]], V2, { w: 2.4, dur: 2.7 }); s.sw(0.7, 0.9, 'SW1', { half: [V1, V2] }); s.sw(4.9, 0.9, 'SW2', { half: [V1, V2] }); s.tag(3.7, 1.4, 0.55, 'trunk'); },
  L8: s => { s.slab(0, 0, 4.6, 3); s.box(0.5, 0.5, 0, 3.4, 1.9, 0.12, DESK); s.box(1.1, 0.7, 0.12, 2.4, 1.4, 0.06, DARK); s.box(1.1, 0.7, 0.18, 2.4, 0.05, 0.3, DARK); s.box(1.1, 0.75, 0.18, 0.05, 1.35, 0.3, DARK); s.top(1.3, 0.85, 0.182, 1.6, 1.1, '#1f7a55'); s.box(1.75, 1.1, 0.18, 0.4, 0.4, 0.16, STEEL); for (let i = 0; i < 4; i++) s.box(1.4 + i * 0.09, 0.92, 0.18, 0.04, 0.9, 0.2, ['#7fe0b0', '#3fae7a', '#2a8059']); for (let i = 0; i < 3; i++) s.box(3.02, 0.82 + i * 0.4, 0.18, 0.16, 0.32, 0.3, TEAL); s.box(2.3, 1.05, 0.9, 0.44, 0.44, 0.07, ['#ffe08a', '#d9a93b', '#b78522']); s.tag(3.1, 1.2, 1.2, 'CPU', '#ffe08a'); },
  L7: s => { s.slab(0, 0, 5.2, 3, '215'); s.rack(0.6, 0.6, '', { u: ['r', 's', '-', 'v', '-', '-', 'u'], h: 2.4 }); s.cable([[1.55, 1.2, 0.3], [2.3, 1.2, 0.3], [2.3, 1.6, 0.02], [2.9, 1.6, 0.02]], BLUE); s.sw(2.9, 1.2, ''); s.rt(3, 1.25, '', { z: 0.32 }); s.tag(3.8, 1.2, 1.1, '42U'); },
  L9: s => { s.slab(0, 0, 5, 2.6, '1', { z: 0 }); s.sw(0.6, 0.8, ''); s.pc(2.9, 0.7, 'PC11'); s.cable([[2.3, 1.2], [2.9, 1.2]], BLUE, { dur: 1.4 }); s.cable([[0.35, 1.2, 0.1], [0.12, 1.2, 0.1], [0.12, 1.2, 2.3], [0.6, 1.2, 2.3]], OR, { dur: 3, back: 1 }); s.slab(0, 0, 5, 2.6, '2', { z: 2.1, c: '#2b3f82' }); s.cable([[0.12, 1.2, 2.12], [0.12, 1.2, 2.2], [1, 1.2, 2.2]], OR, { pk: '' }); s.rack(1, 0.6, '', { z: 2.1, h: 1.5 }); s.tag(3.2, 1.5, 2.2, '215'); },
  L11: s => { s.slab(0, 0, 3, 3, '214'); s.slab(4.1, 0, 3.4, 3, '215'); s.pc(0.3, 0.9, 'PC1'); s.cable([[1.4, 1.6], [2.4, 1.6]], BLUE, { dur: 1.4 }); s.box(2.86, 0.2, 0, 0.12, 2.7, 1.5, ['#3b509b', '#2c3e7e', '#33478d']); s.box(2.72, 1.42, 0.3, 0.12, 0.34, 0.34, ['#fff', '#dfe7fb', '#c3cef0']); s.cable([[2.98, 1.6, 0.46], [4.9, 1.6, 0.46]], OR, { dur: 2 }); s.rack(4.8, 0.9, 'PP215', { h: 1.9, u: ['r', 's', 'v', '-', 'u'] }); s.cable([[5.75, 1.3, 1.5], [6.7, 1.3, 1.5], [6.7, 1.3, 2.3]], GR, { dur: 1.8, back: 1 }); s.tag(6.7, 1.3, 2.45, 'Internet', '#7ff0b0'); },
  L10: s => { s.slab(0, 0, 6, 3); s.box(0, 0, 0, 0.12, 3, 2, ['#3b509b', '#2c3e7e', '#33478d']); s.cam(0.12, 1.1, 1.35); s.poly([[1, 1.25, 1.5], [3.2, 0.3, 0.02], [3.2, 2.6, 0.02]], '#5cc8ff', ' opacity=".16"'); s.cable([[0.14, 1.95, 1.4], [0.14, 1.95, 0.02], [2.5, 1.95, 0.02]], GR, { dur: 2.4 }); s.cable([[3.9, 1.6], [4.7, 1.6]], BLUE, { dur: 1.4 }); s.sw(2.3, 1.2, 'PoE', { col: '#ffd166' }); s.rack(4.7, 0.9, 'NVR', { h: 1.7, u: ['s', 'v', 'v', '-', 'u'] }); }
};
// tayyor <svg>: ramkasi chizilgan narsalar chegarasidan olinadi
const memo = new Map();
export function lessonArt(id, quiet) {
  still = !!quiet; const k = id + calm(); if (memo.has(k)) return memo.get(k);
  const s = scene(); (ART[id] || ART.L2)(s); const b = s.b, p = 12, t = `<svg class="la" viewBox="${f1(b.x0 - p)} ${f1(b.y0 - p)} ${f1(b.x1 - b.x0 + 2 * p)} ${f1(b.y1 - b.y0 + 2 * p)}" aria-hidden="true">${s.out.join('')}</svg>`; memo.set(k, t); return t;
}
// xona va kerakli jihozlar: [belgi, nom, surat]
const PH = { sw: 'c2960-front.webp', rt: 'r4321-rear.webp', srv: 'r640-front.webp', dl: 'dl380-front.webp', patch: 'patch24.webp', crimp: 'tool-crimper.png', screw: 'tool-screwdriver.webp', pl: 'tool-pliers.webp', drill: 'tool-drill.webp' };
const G = (ic, n, ph) => ({ ic, n, img: ph ? 'img/panels/' + PH[ph] : '' });
export const ABOUT = {
  L1: { room: ['214'], gear: [G('monitor', 'Ikki kompyuter'), G('cable', 'Kesishgan kabel')] },
  L2: { room: ['214'], gear: [G('monitor', "To'rt kompyuter"), G('switch', 'Kommutator', 'sw'), G('cable', "To'g'ri kabel")] },
  L3: { room: ['214'], gear: [G('monitor', 'Uch kompyuter'), G('switch', 'Kommutator', 'sw')] },
  LSW: { room: ['214'], gear: [G('switch', 'Kommutator', 'sw'), G('terminal', 'Konsol noutbuki')] },
  L4: { room: ['214', '215'], gear: [G('switch', 'Ikki kommutator', 'sw'), G('server', 'Server', 'srv'), G('cable', 'Kesishgan kabel')] },
  L5: { room: ['214'], gear: [G('switch', 'Kommutator', 'sw'), G('terminal', 'Konsol kabeli'), G('monitor', "To'rt kompyuter")] },
  L6: { room: ['214', '215'], gear: [G('switch', 'Ikki kommutator', 'sw'), G('terminal', 'Konsol kabeli')] },
  L8: { room: ['215'], gear: [G('cpu', 'Server qismlari'), G('server', 'Server korpusi', 'dl'), G('tools', 'Otvertka', 'screw')] },
  L7: { room: ['215'], gear: [G('router', 'Router', 'rt'), G('switch', 'Kommutator', 'sw'), G('server', 'Server', 'srv'), G('tools', 'Ombur', 'pl')] },
  L9: { room: ['215', '114'], gear: [G('switch', 'Kommutator', 'sw'), G('rack', 'Devor shkafi'), G('cable', "To'g'ri kabel")] },
  L11: { room: ['214', '215'], gear: [G('outlet', 'Devor rozetkasi'), G('rack', 'Patch-panel', 'patch'), G('router', 'Router', 'rt'), G('tools', 'Otvertka', 'screw')] },
  L10: { room: ['215', "Yo'lak"], gear: [G('camera', 'IP kamera'), G('ladder', 'Narvon'), G('switch', 'PoE kommutator', 'sw'), G('drill', 'Shurupovyort', 'drill')] }
};
// qadam belgisi uning mazmunidan
export function stepIcon(t) {
  const s = t.replace(/<[^>]+>/g, '').toLowerCase();
  return /do'kondan|sotib/.test(s) ? 'cart' : /narvon/.test(s) ? 'ladder' : /ping|tracert/.test(s) ? 'wave' : /xabar|fayl/.test(s) ? 'archive' : /arxiv|kuzatuv|yozuv/.test(s) ? 'video' : /protsessor|xotira|disk|ona plata|sovutgich|quvvat bloki|korpus/.test(s) ? 'cpu' : /shkaf|o'rnat|mahkam/.test(s) ? 'rack' : /ip manzil|ip:|ip ber|ip bering|\bip\b.*192/.test(s) ? 'network' : /enable|configure|interface|vlan|show |hostname|konsol|shutdown|copy |sozla/.test(s) ? 'terminal' : 'cable';
}
