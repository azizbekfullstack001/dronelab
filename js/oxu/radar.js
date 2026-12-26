// Radar: burchakdagi kichik xarita (qaragan tomon har doim tepada). Bosilsa yoki M tugmasida 3D bino xaritasi ochiladi (map3d.js).
// Xonalar, eshiklar (ochiq/yopiq), tortilgan kabellar, server shkaflari, do'kon va do'stlar jonli holatdan olinadi.
import { levelOf, FH, LEVEL_NAME, HALL, SW, RISER, LAND, MID, LANE, ROOM_LIST } from './building.js';
import { t } from '../common/i18n.js';

const el = (n, a = {}, ...k) => { const e = document.createElement(n); for (const [x, v] of Object.entries(a)) { if (v == null || v === false) continue; if (x.startsWith('on')) e[x] = v; else e.setAttribute(x, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c); return e; };
const COL = { bg: '#0f1730', hall: '#34415f', class: '#2f5597', server: '#0f766e', office: '#7a4b86', stair: '#46506a', wall: '#d5def3', open: '#5fd08f', shut: '#d08a4a', ink: '#ffffff' };
const H = { x0: HALL.x0, x1: 9.2, z0: HALL.z0, z1: -4.5 }, S = { x0: SW.x0, x1: SW.x1, z0: SW.z0, z1: SW.z1 };
const room = (L, r, no, name, kind, at) => ({ L, r, no, name, kind, at });
export const ROOMS = [
  ...ROOM_LIST,
  ...[-1, 0, 1].flatMap(L => [room(L, H, '', "Yo'lak", 'hall', [-3, -6.1]), room(L, S, '', 'Zinapoya', 'stair', [9.75, -6.95])])
];
export const roomAt = (L, x, z) => ROOMS.find(q => q.L === L && x >= q.r.x0 && x <= q.r.x1 && z >= q.r.z0 && z <= q.r.z1);
// belgilar: rang va 16×16 chizma
const MARK = {
  rack: ['#14b8a6', 'Server shkafi va tarmoq qurilmalari', c => { for (const y of [3, 6.7, 10.4]) c.fillRect(3.5, y, 9, 2.6); }],
  cab: ['#0ea5e9', 'Devor shkafi', c => { c.strokeRect(3.5, 3.5, 9, 9); c.fillRect(5, 6, 6, 1.6); c.fillRect(5, 9, 6, 1.6); }],
  shop: ['#f59e0b', "Do'kon", c => { c.strokeRect(3.6, 6.4, 8.8, 6.2); c.beginPath(); c.arc(8, 6.4, 2.6, Math.PI, 0); c.stroke(); }],
  tools: ['#ef4444', 'Asboblar', c => { c.beginPath(); c.moveTo(4, 12); c.lineTo(9.6, 6.4); c.stroke(); c.beginPath(); c.arc(10.8, 5.2, 2.2, 0.4, 5); c.stroke(); }],
  cable: ['#8b5cf6', 'Kabel stendi', c => { c.beginPath(); c.arc(8, 8, 4.4, 0, 7); c.stroke(); c.beginPath(); c.arc(8, 8, 1.7, 0, 7); c.stroke(); }],
  cam: ['#db2777', 'Kamera', c => { c.fillRect(3, 5.4, 7.4, 5.2); c.beginPath(); c.moveTo(10.6, 8); c.lineTo(13.2, 5.8); c.lineTo(13.2, 10.2); c.fill(); }],
  lad: ['#64748b', 'Narvon', c => { c.beginPath(); c.moveTo(6, 3); c.lineTo(4, 13); c.moveTo(10, 3); c.lineTo(12, 13); for (const y of [5.6, 8.2, 10.8]) { c.moveTo(5, y); c.lineTo(11, y); } c.stroke(); }],
  riser: ['#eab308', 'Qavatlararo kabel lotogi', c => { c.beginPath(); for (const x of [5, 11]) { c.moveTo(x, 3); c.lineTo(x, 13); } for (const y of [5, 8, 11]) { c.moveTo(5, y); c.lineTo(11, y); } c.stroke(); }],
  wifi: ['#2563eb', 'Wi-Fi nuqtasi joyi', c => { for (const r of [3, 6]) { c.beginPath(); c.arc(8, 11.5, r, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); } c.beginPath(); c.arc(8, 11.5, 1.2, 0, 7); c.fill(); }]
};
const markOf = it => it.kind === 'wall' ? (it.sub === 'lad' ? 'lad' : it.sub === 'cam' && it.dev ? 'cam' : null) : it.kind === 'cablebox' ? 'cable' : it.kind === 'shop' ? 'shop' : it.kind === 'toolbox' || it.kind === 'bench' ? 'tools' : it.kind === 'rack' ? (/^ap\d/.test(it.id) ? 'wifi' : /^cab/.test(it.id) ? 'cab' : 'rack') : null;
function mark(c, k, x, y, r) { const m = MARK[k]; c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = m[0]; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#fff'; c.stroke(); c.scale(r / 9, r / 9); c.translate(-8, -8); c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 1.5; m[2](c); c.restore(); }

const CSS = `
#radar { position: fixed; right: 16px; bottom: 74px; z-index: 8; width: 196px; padding: 0; border: 0; background: none; cursor: pointer; display: block; } #radar canvas { display: block; width: 100%; height: auto; border-radius: 14px; box-shadow: 0 6px 22px rgba(0,0,0,.35); } #radar:focus-visible { outline: 3px solid #6d8bff; outline-offset: 3px; border-radius: 14px; }
body.touch #radar { left: 10px; right: auto; bottom: auto; top: 112px; width: 128px; }
body.touch:has(.bg-hud.on) #radar { top: 266px; }
@media (max-height: 520px) and (orientation: landscape) { body.touch #radar, body.touch:has(.bg-hud.on) #radar { top: 98px; width: 108px; } }
`;

// ctx: { player(), camera, items, doors, cables, peers(), goal(), open(qavat), modal() }
export function createRadar(ctx) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const cv = document.createElement('canvas'), W = 196, HH = 222, box = el('button', { id: 'radar', type: 'button', title: 'Bino xaritasi (M)', 'aria-label': 'Bino xaritasi', onclick: () => ctx.open() }, cv), g = cv.getContext('2d'); document.body.append(box);
  const dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = HH * dpr;
  const dir = ctx.camera.position.clone(), points = L => { const o = ctx.items.filter(i => (i.level || 0) === L && markOf(i)).map(i => ({ k: markOf(i), x: i.center.x, z: i.center.z, name: i.label, it: i })); o.push({ k: 'riser', x: RISER.x, z: RISER.z + 0.1, name: 'Qavatlararo kabel lotogi', at: [8.4, -6.9] }); return o; };
  // qavat rejasi; P(x, z) → ekran nuqtasi, s — 1 metr necha piksel
  function plan(c, L, P, s) {
    const poly = (q, col) => { c.beginPath(); [[q.x0, q.z0], [q.x1, q.z0], [q.x1, q.z1], [q.x0, q.z1]].forEach(([x, z], i) => { const p = P(x, z); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = col; c.fill(); };
    const line = (a, b, col, w) => { const p = P(...a), q = P(...b); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    for (const q of ROOMS) if (q.L === L) poly(q.r, COL[q.kind]);
    for (let z = LAND; z <= MID; z += 0.3) line([SW.x0 + 0.15, z], [SW.x1 - 0.1, z], 'rgba(255,255,255,.35)', 1); line([LANE, LAND], [LANE, MID], COL.wall, 1.5);
    const w = Math.max(1.6, s * 0.16); c.lineCap = 'square';
    for (const [a, b] of [[[-12, HALL.z0], [SW.x1, HALL.z0]], [[-12, HALL.z0], [-12, 4.5]], [[-12, 4.5], [9, 4.5]], [[9, 4.5], [9, -4.5]], [[-12, -4.5], [9.2, -4.5]], [[0, -4.5], [0, 4.5]], ...(L === 0 ? [[[3, -4.5], [3, 4.5]]] : []), [[SW.x1, SW.z0], [SW.x1, SW.z1]], [[SW.x0, SW.z1], [SW.x1, SW.z1]], [[SW.x0, -6.2], [SW.x0, SW.z1]]]) line(a, b, COL.wall, w);
    c.lineCap = 'butt';
    for (const D of ctx.doors.list) if (D.L === L) { const h = D.w / 2, z = D.ax === 'z', X = z ? D.x : Math.round(D.x), Z = z ? -4.5 : D.z; line(z ? [X - h, Z] : [X, Z - h], z ? [X + h, Z] : [X, Z + h], D.to ? COL.open : COL.shut, w + 1.6); }
    // tortilgan kabellar o'z yo'li bo'yicha
    for (const cb of ctx.cables.values()) { const q = cb.radar || (cb.curve && (cb.radar = cb.curve.getSpacedPoints(40))); if (!q) continue; c.beginPath(); let on = false; for (const p of q) { if (levelOf(p.y - 0.3) !== L) { on = false; continue; } const e = P(p.x, p.z); on ? c.lineTo(e[0], e[1]) : c.moveTo(e[0], e[1]); on = true; } c.strokeStyle = '#ffe08a'; c.lineWidth = Math.max(1, s * 0.07); c.stroke(); }
    for (const i of ctx.items) if (i.kind === 'pc' && (i.level || 0) === L) { const e = P(i.center.x, i.center.z), r = Math.max(2, s * 0.2); c.fillStyle = '#e8eefc'; c.fillRect(e[0] - r, e[1] - r * 0.75, r * 2, r * 1.5); }
  }
  const lines = (c, s, w) => { const o = []; let q = ''; for (const x of s.split(' ')) { const n = q ? q + ' ' + x : x; if (q && c.measureText(n).width > w) { o.push(q); q = x; } else q = n; } o.push(q); return o; };
  function label(c, x, y, no, name, size, w) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(10,16,36,.8)'; c.fillStyle = COL.ink; c.lineWidth = 3; let yy = y; if (no) { c.font = `700 ${size * 1.35}px system-ui`; c.strokeText(no, x, yy); c.fillText(no, x, yy); yy += size * 1.35; } if (name) { c.font = `600 ${size}px system-ui`; for (const q of lines(c, t(name), w)) { c.strokeText(q, x, yy); c.fillText(q, x, yy); yy += size * 1.2; } } }
  const arrow = (c, x, y, a, r, col) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -r * 1.25); c.lineTo(r * 0.85, r); c.lineTo(0, r * 0.5); c.lineTo(-r * 0.85, r); c.closePath(); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.fill(); c.stroke(); c.restore(); };

  // yo'l ko'rsatkich: G = { path: [Vector3], at: Vector3 }
  function way(c, G, L, P, w) { if (!G.path) return; c.beginPath(); let on = false; for (const p of G.path) { if (Math.abs(p.y - L * FH) > 1.9) { on = false; continue; } const e = P(p.x, p.z); on ? c.lineTo(e[0], e[1]) : c.moveTo(e[0], e[1]); on = true; } c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#fff'; c.lineWidth = w + 2; c.stroke(); c.strokeStyle = '#2f7bff'; c.lineWidth = w; c.stroke(); c.lineCap = 'butt'; }
  function goalOn(G, L) { if (levelOf(G.at.y + 0.05) === L) return G.at; if (!G.path || levelOf(ctx.player().position.y + 0.05) !== L) return null; return { x: 9.95, z: -6.9 }; }      // boshqa qavatda bo'lsa — zinapoya
  function pinAt(c, x, y, h) { const r = h * 0.42; c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * 0.35, -h * 0.35, -r, -h * 0.5, -r, -h + r * 0.35); c.arc(0, -h + r * 0.35, r, Math.PI, 0); c.bezierCurveTo(r, -h * 0.5, r * 0.35, -h * 0.35, 0, 0); c.closePath(); c.fillStyle = '#e5352b'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.arc(0, -h + r * 0.35, r * 0.4, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  function mini() {
    const p = ctx.player(), pos = p.position, L = levelOf(pos.y + 0.05); ctx.camera.getWorldDirection(dir); const a = Math.atan2(dir.x, -dir.z), ca = Math.cos(-a), sa = Math.sin(-a), s = 12, cx = W / 2, cy = 104, R = 90;
    const P = (x, z) => { const dx = x - pos.x, dz = z - pos.z; return [cx + (dx * ca - dz * sa) * s, cy + (dx * sa + dz * ca) * s]; };
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = COL.bg; g.fillRect(0, 0, W, HH);
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = '#1a2547'; g.fill(); g.clip(); plan(g, L, P, s);
    // qarash yo'nalishi
    const gr = g.createRadialGradient(cx, cy, 4, cx, cy, 62); gr.addColorStop(0, 'rgba(255,255,255,.38)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 62, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); g.fill();
    const here = roomAt(L, pos.x, pos.z);
    for (const q of points(L)) { const e = P(q.x, q.z); if (Math.hypot(e[0] - cx, e[1] - cy) < R + 8) mark(g, q.k, e[0], e[1], 8); }
    for (const q of ROOMS) { if (q.L !== L || q === here || !q.no && q.kind !== 'stair') continue; const m = 1.6, x = Math.max(q.r.x0 + m, Math.min(q.r.x1 - m, pos.x)), z = Math.max(q.r.z0 + m, Math.min(q.r.z1 - m, pos.z)), e = P(x, z); if (Math.hypot(e[0] - cx, e[1] - cy) < R - 16) label(g, e[0], e[1], q.no, q.no ? '' : q.name, 10.5, 70); }
    { // mashg'ulot manzili: yo'l chizig'i va belgi; radar chetidan tashqarida bo'lsa — chetida ko'rsatiladi
      const G = ctx.goal && ctx.goal(); if (G) { way(g, G, L, P, 2.4); const q = goalOn(G, L); if (q) { let e = P(q.x, q.z); const d = Math.hypot(e[0] - cx, e[1] - cy), m = R - 15; if (d > m) e = [cx + (e[0] - cx) * m / d, cy + (e[1] - cy) * m / d]; pinAt(g, e[0], e[1], 11); } } }
    for (const f of ctx.peers()) if (levelOf(f.y + 0.05) === L) { const e = P(f.x, f.z); g.beginPath(); g.arc(e[0], e[1], 5, 0, 7); g.fillStyle = '#f472b6'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); }
    g.restore(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.strokeStyle = '#7f91c4'; g.lineWidth = 2; g.stroke();
    const n = [cx + sa * (R - 1), cy - ca * (R - 1)]; g.beginPath(); g.arc(n[0], n[1], 8, 0, 7); g.fillStyle = '#fff'; g.fill(); g.fillStyle = '#1d2647'; g.font = '700 10px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t('Sh'), n[0], n[1] + 0.5);
    arrow(g, cx, cy, Math.atan2(Math.sin(p.rotation.y), -Math.cos(p.rotation.y)) - a, 8, '#2563eb');
    g.textAlign = 'center'; g.fillStyle = '#fff'; const nm = here ? `${here.no ? here.no + ' ' : ''}${t(here.name)}` : '', fl = t(LEVEL_NAME[L]); let z = 12; do g.font = `600 ${z}px system-ui`; while (g.measureText(nm).width > W - 14 && --z > 8); g.fillText(nm, cx, 213); g.font = '600 11px system-ui'; g.textAlign = 'left'; g.fillStyle = '#c9d4f0'; g.fillText(fl, 8, 12);
  }

  let acc = 1;
  return { open: L => ctx.open(L), mini, get el() { return box; }, update(dt) { acc += dt; if (acc < 0.05) return; acc = 0; if (!ctx.modal()) mini(); } };
}
