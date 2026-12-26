// Yig'iladigan server: hamma qismlarning 3D modeli kod bilan chiziladi (o'lchamlar haqiqiy, metrda).
// Koordinata: x — eni, y — balandlik, z — chuqurlik; +z — old tomon (disklar), −z — orqa tomon (portlar). Markaz — korpus tagi o'rtasi.
import * as THREE from 'three';
import { ANISO } from './quality.js';
import { PANELS } from '../net/panels.js';
import { part, FANS, PSUS, summary, titleOf } from './serverparts.js';

export const CW = 0.437, CD = 0.66, UH = 0.04445;
const V = (x, y, z) => new THREE.Vector3(x, y, z), F = 'Archivo, Segoe UI, Arial';
// ---- material, geometriya va yozuvlar: bir marta yasaladi, hamma nusxa ulashadi ----
const mats = new Map(), geos = new Map(), texs = new Map(), memo = (m, k, f) => { if (!m.has(k)) m.set(k, f()); return m.get(k); };
const M = (c, metal = 0.1, rough = 0.6) => memo(mats, `${c}|${metal}|${rough}`, () => new THREE.MeshStandardMaterial({ color: c, metalness: metal, roughness: rough }));
const tex = (key, w, h, draw) => memo(texs, key, () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t; });
const TM = (key, w, h, draw, metal = 0.1, rough = 0.6) => memo(mats, 't:' + key, () => new THREE.MeshStandardMaterial({ map: tex(key, w, h, draw), metalness: metal, roughness: rough }));
// ko'p qutichadan bitta geometriya: [en, bo'y, chuqurlik, x, y, z]
const boxes = (key, list) => memo(geos, key, () => {
  const pos = [], nor = [], uv = [], idx = []; for (const [w, h, d, x, y, z] of list) { const b = new THREE.BoxGeometry(w, h, d), n = pos.length / 3, p = b.attributes.position; for (let i = 0; i < p.count; i++) pos.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); nor.push(...b.attributes.normal.array); uv.push(...b.attributes.uv.array); for (const i of b.index.array) idx.push(i + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
});
const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q; };
const box = (w, h, d, m, x, y, z) => mesh(memo(geos, `b${w}|${h}|${d}`, () => new THREE.BoxGeometry(w, h, d)), m, x, y, z);
const cyl = (r, h, m, x, y, z, n = 24) => mesh(memo(geos, `c${r}|${h}|${n}`, () => new THREE.CylinderGeometry(r, r, h, n)), m, x, y, z);
const plate = (w, h, m, x, y, z, rx = 0, ry = 0) => { const q = mesh(memo(geos, `p${w}|${h}`, () => new THREE.PlaneGeometry(w, h)), m, x, y, z); q.rotation.set(rx, ry, 0); q.castShadow = false; return q; };
const grp = (...k) => { const g = new THREE.Group(); g.add(...k.filter(Boolean)); return g; };
const line = (g, s, x, y, px, w = 700, c = '#fff', al = 'left', max) => { g.font = `${w} ${px}px ${F}`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y, max); };

const STEEL = () => M(0xaab2bb, 0.75, 0.38), DARK = () => M(0x23282f, 0.45, 0.5), BLK = () => M(0x111418, 0.15, 0.6), GOLD = () => M(0xcfa53a, 0.85, 0.3), ALU = () => M(0xc9ced4, 0.8, 0.32), COP = () => M(0xb9693a, 0.85, 0.32);

// ---- old panel: disk savatlari (3D da ham, shkafdagi rasmda ham bir xil chiziladi) ----
const COLS = 4, ROWS = 2;
function caddy(g, x, y, w, h, d, on) {
  const r = Math.min(w, h) * 0.06, gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, d ? '#3a4048' : '#2a2f36'); gr.addColorStop(1, d ? '#1d2126' : '#191d22'); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.strokeStyle = '#0a0c0f'; g.lineWidth = Math.max(1.5, h * 0.025); g.stroke();
  g.fillStyle = '#0c0e11'; const mx = x + w * 0.2, mw = w * 0.56, st = h * 0.2; for (let yy = y + h * 0.16; yy < y + h * 0.82; yy += st) for (let xx = mx + ((yy / st | 0) % 2 ? st * 0.55 : 0); xx < mx + mw - st * 0.4; xx += st * 1.1) { g.beginPath(); g.arc(xx + st * 0.3, yy + st * 0.3, st * 0.32, 0, 7); g.fill(); }
  g.fillStyle = d ? '#c0392b' : '#4a2723'; g.beginPath(); g.roundRect(x + w * 0.84, y + h * 0.14, w * 0.11, h * 0.72, r); g.fill();
  if (d) { g.fillStyle = '#eef1f4'; g.beginPath(); g.roundRect(x + w * 0.035, y + h * 0.16, w * 0.14, h * 0.68, r * 0.7); g.fill(); const big = d.gb >= 1000 ? String(d.gb / 1000).replace('.', ',') + 'T' : String(d.gb); line(g, big, x + w * 0.105, y + h * 0.4, h * 0.3, 800, '#16224a', 'center', w * 0.125); line(g, d.bus, x + w * 0.105, y + h * 0.68, h * 0.2, 700, d.bus === 'SAS' ? '#b45309' : '#1d4ed8', 'center', w * 0.125);
    g.fillStyle = on ? '#35e07f' : '#27465a'; g.fillRect(x + w * 0.79, y + h * 0.22, w * 0.022, h * 0.2); g.fillStyle = on ? '#4aa8ff' : '#27465a'; g.fillRect(x + w * 0.79, y + h * 0.56, w * 0.022, h * 0.2); }
}
const bayPos = (u, i) => { const c = i % COLS, r = Math.floor(i / COLS), pH = (u * UH - 0.004) / ROWS; return [(-(COLS - 1) / 2 + c) * 0.1055, 0.002 + (ROWS - 1 - r + 0.5) * pH, pH]; };
// yig'ma serverning shkafdagi rasmi (old va orqa) — PANELS ga qo'shiladi, shunda shkaf, do'kon va konsol uni oddiy qurilmadek ko'radi
export function panelFor(b) {
  const S = summary(b), u = S.u || 1, ids = b.disk.map(x => x || ''), key = `own${u}-${ids.join('.')}-${S.psuN}-${S.net.length}-${S.ctrl ? 1 : 0}`; if (PANELS[key]) return key;
  const W = 2400, H = Math.round(W * u * UH / 0.4826), mk = f => { const c = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d')); return c.toDataURL('image/webp', 0.92); }, k = W / 0.4826, X = x => W / 2 + x * k;
  const base = g => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#33383f'); gr.addColorStop(0.5, '#262a30'); gr.addColorStop(1, '#17191d'); g.fillStyle = gr; g.fillRect(0, 0, W, H); for (const s of [0, 1]) { g.fillStyle = '#1b1e23'; g.fillRect(s ? W - 100 : 0, 0, 100, H); for (let i = 0; i < u; i++) for (const y of [0.25, 0.75]) { g.fillStyle = '#0a0c0e'; g.beginPath(); g.roundRect((s ? W - 62 : 22), (i + y) * H / u - 13, 40, 26, 13); g.fill(); } } };
  const front = mk(g => { base(g); b.disk.forEach((id, i) => { const [x, y, pH] = bayPos(u, i), w = 0.1 * k, h = (pH - 0.0015) * k; caddy(g, X(x) - w / 2, H - y * k - h / 2, w, h, part(id), true); }); g.fillStyle = '#35e07f'; g.beginPath(); g.arc(W - 88, H * 0.2, 8, 0, 7); g.fill(); g.strokeStyle = '#9aa4b0'; g.lineWidth = 5; g.beginPath(); g.arc(60, H / 2, 17, -1.1, 4.2); g.moveTo(60, H / 2 - 24); g.lineTo(60, H / 2 - 4); g.stroke(); });
  const nicX = 0.32, rear = mk(g => { base(g); const rj = (x, y, w, h) => { g.fillStyle = '#c4cad1'; g.fillRect(x - w / 2, y - h / 2, w, h); g.fillStyle = '#0b0d10'; g.fillRect(x - w * 0.38, y - h * 0.32, w * 0.76, h * 0.64); g.fillRect(x - w * 0.2, y + h * 0.3, w * 0.4, h * 0.14); }, io = H - 95;
    g.fillStyle = '#aab2ba'; g.fillRect(300, io - 75, 800, 150); g.fillStyle = '#1d4ed8'; g.beginPath(); g.roundRect(330, io - 30, 150, 66, 14); g.fill(); g.fillStyle = '#0b0d10'; g.fillRect(520, io - 40, 70, 34); g.fillRect(520, io + 8, 70, 34); rj(W * nicX, io, 100, 90); rj(W * nicX + 116, io, 100, 90); rj(W * nicX - 116, io, 100, 90);
    for (let i = 0; i < (u > 1 ? 3 : 1); i++) { const x = 1200 + i * 150; g.fillStyle = b.card[i] ? '#b7bec6' : '#3a4048'; if (u > 1) g.fillRect(x, 40, 90, H - 80); else g.fillRect(x, 50, 400, 100); if (b.card[i]) { const n = part(b.card[i]).net; for (let q = 0; q < (n ? n[0] : 0); q++) { g.fillStyle = '#0b0d10'; if (u > 1) g.fillRect(x + 20, 62 + q * 78, 52, 58); else g.fillRect(x + 20 + q * 92, 72, 66, 56); } } }
    for (let i = 0; i < PSUS; i++) { const w = u > 1 ? 400 : 300, h = u > 1 ? H / 2 - 14 : H - 16, x = u > 1 ? W - 540 : W - 740 + i * 312, y = u > 1 ? 8 + i * (H / 2) : 8; g.fillStyle = b.psu[i] ? '#9aa3ad' : '#121519'; g.fillRect(x, y, w, h); if (!b.psu[i]) continue; g.fillStyle = '#15181c'; g.beginPath(); g.arc(x + w * 0.3, y + h / 2, h * 0.4, 0, 7); g.fill(); g.strokeStyle = '#8b949e'; g.lineWidth = 4; for (const q of [0.14, 0.27]) { g.beginPath(); g.arc(x + w * 0.3, y + h / 2, h * q, 0, 7); g.stroke(); } g.fillStyle = '#0b0d10'; g.fillRect(x + w * 0.6, y + h * 0.25, w * 0.26, h * 0.45); g.fillStyle = '#35e07f'; g.beginPath(); g.arc(x + w * 0.92, y + h * 0.82, 9, 0, 7); g.fill(); } });
  PANELS[key] = { title: titleOf(b), w: 0.4826, ears: true, rack: 0, size: [W, H], deep: CD, own: 1, faces: [{ src: front, cap: 'Old panel' }, { src: rear, cap: 'Orqa panel', size: [W, H], ls: [0.005, u > 1 ? 0.025 : 0.05], nic: { x: nicX, y: (H - 95) / H, w: 0.042, h: 90 / H, led: [[nicX - 0.018, (H - 148) / H], [nicX + 0.018, (H - 148) / H]] } }] };
  return key;
}

// ---- alohida qismlar (do'kondagi rasm ham shulardan olinadi) ----
const chips = (n, w, d, y, z0, len) => Array.from({ length: n }, (_, i) => [w, y, d, 0, 0, z0 + (i + 0.5) * len / n]);
function ramStick(p, dir = 1) {
  const L = 0.133, H = 0.0313, tone = p.type === 'RDIMM' ? '#15803d' : '#1f2937', g = grp(box(0.0013, H, L, M(p.type === 'RDIMM' ? 0x14603a : 0x15221d, 0.1, 0.55), 0, H / 2, 0), box(0.0014, 0.0035, L - 0.006, GOLD(), 0, 0.0018, 0)), n = p.gb > 16 ? 9 : 8;
  g.add(mesh(boxes('ramc' + n, [-1, 1].flatMap(s => chips(n, 0.0011, 0.0095, 0.013, -L / 2 + 0.005, L - 0.01).map(([w, h, d, , , z]) => [w, h, d, s * 0.0011, 0.0135, z]))), BLK())); if (p.type === 'RDIMM') g.add(box(0.0036, 0.009, 0.012, BLK(), 0, 0.0245, 0));
  const lab = TM('ram' + p.id, 512, 96, (c, w, h) => { c.fillStyle = '#f4f6f8'; c.fillRect(0, 0, w, h); c.fillStyle = tone; c.fillRect(0, 0, 14, h); line(c, `${p.gb}GB`, 28, h * 0.5, 58, 800, '#111827'); line(c, `DDR4-${p.mts}`, 200, h * 0.32, 32, 700, '#111827'); line(c, `ECC ${p.type}`, 200, h * 0.7, 32, 700, tone); });
  for (const s of [-1, 1]) g.add(plate(0.06, 0.0112, lab, s * 0.0019, 0.0152, -0.02, 0, s * Math.PI / 2)); return g;
}
function cpuChip(p) {
  const big = p.sock === 'LGA3647', w = big ? 0.0565 : 0.0375, d = big ? 0.076 : 0.0375, g = grp(box(w, 0.0016, d, M(0x1f6b45, 0.1, 0.5), 0, 0.0008, 0), box(w * 0.84, 0.0026, d * 0.84, ALU(), 0, 0.0029, 0), box(0.004, 0.0002, 0.004, GOLD(), -w / 2 + 0.0035, 0.0018, d / 2 - 0.0035));
  g.add(plate(w * 0.8, d * 0.8, TM('cpu' + p.id, 384, Math.round(384 * d / w), (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#d5dade'); gr.addColorStop(0.5, '#b9c0c6'); gr.addColorStop(1, '#ced4d9'); c.fillStyle = gr; c.fillRect(0, 0, W, H); const n = p.name.replace('Intel ', '').split(' '), m = n.pop(); line(c, 'intel', W / 2, H * 0.24, 62, 700, '#4a5259', 'center'); line(c, n.join(' '), W / 2, H * 0.47, 44, 600, '#4a5259', 'center', W * 0.9); line(c, m, W / 2, H * 0.64, 62, 800, '#3a4147', 'center', W * 0.9); line(c, `${p.ghz.toFixed(2)}GHZ`, W / 2, H * 0.82, 34, 600, '#5b646c', 'center'); }, 0.55, 0.42), 0, 0.00425, 0, -Math.PI / 2)); return g;
}
const pasteBlob = () => { const m = M(0x9aa0a6, 0.15, 0.85), s = memo(geos, 'blob', () => new THREE.SphereGeometry(1, 16, 10)), g = new THREE.Group(); for (const [x, z, rx, rz, a] of [[0, 0, 0.0035, 0.024, 0.6], [0, 0, 0.0035, 0.024, -0.6], [0, 0, 0.006, 0.006, 0]]) { const q = mesh(s, m, x, 0.0046, z); q.scale.set(rx, 0.0013, rz); q.rotation.y = a; g.add(q); } return g; };
const coolDim = p => p.sock === 'LGA3647' ? [0.078, p.u > 1 ? 0.064 : 0.0255, 0.108] : [0.084, 0.0265, 0.084];
function heatsink(p) {
  const [w, h, d] = coolDim(p), n = Math.round(w / 0.0026), g = grp(box(w, 0.0045, d, p.u > 1 ? ALU() : COP(), 0, 0.0022, 0), mesh(boxes('fin' + p.id, Array.from({ length: n }, (_, i) => [0.0005, h - 0.0045, d, -w / 2 + (i + 0.5) * w / n, 0.0045 + (h - 0.0045) / 2, 0])), ALU()));
  if (p.u > 1) for (const z of [-0.028, 0, 0.028]) for (const x of [-0.018, 0.018]) g.add(cyl(0.003, h + 0.001, COP(), x, h / 2 + 0.0008, z, 14)); for (const x of [-1, 1]) for (const z of [-1, 1]) { const s = cyl(0.0032, 0.009, STEEL(), x * (w / 2 - 0.006), 0.008, z * (d / 2 - 0.006), 14); g.add(s); } return g;
}
function drive(p) {
  const big = p.ff > 3, w = big ? 0.1016 : 0.07, h = big ? 0.0261 : p.kind === 'SSD' ? 0.007 : 0.015, d = big ? 0.147 : 0.1, col = p.kind === 'SSD' ? 0x2b3138 : 0xb7bdc3, g = grp(box(w * 0.97, h, d, M(col, 0.7, 0.4), 0, h / 2, 0), box(w * 0.4, 0.004, 0.004, GOLD(), -w * 0.12, 0.003, -d / 2 - 0.001));
  g.add(plate(w * 0.84, d * 0.8, TM('dsk' + p.id, 420, Math.round(420 * d / w), (c, W, H) => { c.fillStyle = '#f5f6f7'; c.fillRect(0, 0, W, H); const [br, ...r] = p.name.split(' '); c.fillStyle = br === 'Seagate' ? '#4d8f2a' : br === 'Samsung' ? '#16308f' : '#1767b5'; c.fillRect(0, 0, W, H * 0.2); line(c, br, 22, H * 0.105, 50, 800); line(c, r.join(' ').replace(/ [\d,]+ [GT]B$/, ''), 22, H * 0.31, 36, 700, '#1f2937', 'left', W - 44); line(c, /([\d,]+ [GT]B)$/.exec(p.name)[1], 22, H * 0.47, 72, 800, '#111827'); line(c, `${p.bus} ${p.bus === 'SAS' ? '12Gb/s' : '6Gb/s'}`, 22, H * 0.62, 36, 700, '#374151'); c.fillStyle = '#111827'; for (let i = 0, x = 22; x < W * 0.7; i++) { const q = 2 + (i * 7) % 6; c.fillRect(x, H * 0.74, q, H * 0.14); x += q + 2 + (i * 5) % 5; } }), 0, h + 0.0002, 0, -Math.PI / 2)); return { g, w, h, d };
}
function pcie(p) {        // plata tik turadi: uzunligi z bo'ylab, planka orqada
  const L = 0.098, H = 0.0645, g = grp(box(0.0016, H, L, M(p.raid ? 0x1c5c3a : 0x173d6e, 0.1, 0.55), 0, H / 2 + 0.006, 0), box(0.0017, 0.007, 0.06, GOLD(), 0, 0.004, -0.004), box(0.0012 + 0.016, 0.079, 0.001, STEEL(), -0.004, 0.04, -L / 2 - 0.0005));
  if (p.raid) { g.add(box(0.012, 0.034, 0.036, BLK(), -0.007, 0.038, 0.0)); g.add(mesh(boxes('rfin', Array.from({ length: 9 }, (_, i) => [0.012, 0.0012, 0.036, -0.0075, 0.023 + i * 0.0037, 0])), ALU())); for (const y of [0.02, 0.045]) g.add(box(0.008, 0.02, 0.012, STEEL(), -0.004, y + 0.006, L / 2 - 0.007)); }
  else { g.add(box(0.005, 0.02, 0.02, BLK(), -0.003, 0.036, 0.008)); const n = p.net[0], sfp = p.net[2] === 'SFP+'; for (let i = 0; i < n; i++) { const y = 0.018 + i * (sfp ? 0.024 : 0.0148); g.add(box(0.013, sfp ? 0.012 : 0.0132, sfp ? 0.045 : 0.021, STEEL(), -0.007, y, -L / 2 + (sfp ? 0.022 : 0.01)), box(0.0095, sfp ? 0.0085 : 0.009, 0.002, BLK(), -0.007, y, -L / 2 - 0.0012)); } } return g;
}
function fan(p) {
  const s = p.u > 1 ? 0.08 : 0.04, d = p.u > 1 ? 0.038 : 0.056, r = s * 0.455, ring = memo(geos, 'fr' + p.u, () => { const q = new THREE.Shape(); q.moveTo(-s / 2, -s / 2); q.lineTo(s / 2, -s / 2); q.lineTo(s / 2, s / 2); q.lineTo(-s / 2, s / 2); const h = new THREE.Path(); h.absarc(0, 0, r, 0, Math.PI * 2, true); q.holes.push(h); const e = new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: false, curveSegments: 28 }); e.translate(0, s / 2, -d / 2); return e; });
  const rot = new THREE.Group(); rot.position.set(0, s / 2, 0); const hub = cyl(s * 0.18, d * 0.62, M(0x2b3036, 0.2, 0.5), 0, 0, 0); hub.rotation.x = Math.PI / 2; rot.add(hub); const bl = memo(geos, 'bl' + p.u, () => new THREE.BoxGeometry(s * 0.3, s * 0.2, 0.0016)); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, h = new THREE.Group(); h.rotation.z = a; const q = mesh(bl, M(0x3a4149, 0.2, 0.5), s * 0.29, 0, 0); q.rotation.x = 0.7; h.add(q); rot.add(h); }
  const g = grp(mesh(ring, M(0x17191d, 0.15, 0.6)), rot, box(s * 0.4, 0.004, d * 0.7, M(0xd97706, 0.1, 0.5), 0, s + 0.002, 0)); g.userData.rot = rot; return g;
}
function psu(p, w = 0.0735) {
  const h = 0.0395, d = 0.185, g = grp(box(w, h, d, STEEL(), 0, h / 2, 0), box(w * 0.7, 0.002, 0.012, GOLD(), 0, h * 0.35, d / 2 + 0.006), box(0.004, 0.026, 0.024, BLK(), -w * 0.42, h / 2, -d / 2 - 0.012));
  g.add(plate(w, h, TM('psr' + (w < 0.07 ? 1 : 0), 512, Math.round(512 * h / w), (c, W, H) => { c.fillStyle = '#8d969f'; c.fillRect(0, 0, W, H); c.fillStyle = '#14171b'; c.beginPath(); c.arc(W * 0.64, H / 2, H * 0.42, 0, 7); c.fill(); c.strokeStyle = '#9aa3ad'; c.lineWidth = 6; for (const r of [0.14, 0.28, 0.41]) { c.beginPath(); c.arc(W * 0.64, H / 2, H * r, 0, 7); c.stroke(); } c.fillStyle = '#0d0f12'; c.fillRect(W * 0.12, H * 0.25, W * 0.24, H * 0.46); c.fillStyle = '#35e07f'; c.beginPath(); c.arc(W * 0.24, H * 0.86, 10, 0, 7); c.fill(); }), 0, h / 2, -d / 2 - 0.0004, 0, Math.PI));
  g.add(plate(w * 0.8, 0.09, TM('psl' + p.id, 420, 560, (c, W, H) => { c.fillStyle = '#f2f4f6'; c.fillRect(0, 0, W, H); c.fillStyle = '#16224a'; c.fillRect(0, 0, W, 110); line(c, 'SNR', 24, 58, 60, 800); line(c, `${p.w} W`, 24, 200, 110, 800, '#111827'); line(c, p.name.split(' ')[1].replace(',', ''), 24, 300, 46, 700, '#374151'); line(c, '100-240V~ 50/60Hz', 24, 370, 36, 600, '#4b5563'); line(c, '80 PLUS Platinum', 24, 440, 40, 700, '#b45309'); }), 0, h + 0.0003, 0.02, -Math.PI / 2)); return g;
}
function board(p) {
  const { W, D } = p, g = new THREE.Group(), y = 0.0016, dual = p.n > 1; g.add(box(W, 0.0016, D, M(0x10271f, 0.1, 0.6), 0, 0.0008, 0));
  g.add(plate(W, D, TM('pcb' + p.id, 1536, Math.round(1536 * D / W), (c, w, h) => { c.fillStyle = '#123528'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,150,112,.42)'; c.lineWidth = 2.4; for (let i = 0; i < 150; i++) { let x = (i * 397) % w, yy = (i * 613) % h; c.beginPath(); c.moveTo(x, yy); for (let q = 0; q < 3; q++) { const s = 30 + (i * 31 + q * 77) % 130; if ((i + q) % 2) x += s; else yy += s; c.lineTo(x, yy); x += 16; yy += 16; c.lineTo(x, yy); } c.stroke(); } c.fillStyle = 'rgba(214,190,110,.75)'; for (let i = 0; i < 260; i++) { c.beginPath(); c.arc((i * 211) % w, (i * 479) % h, 3.2, 0, 7); c.fill(); } line(c, 'SUPERMICRO', w * 0.05, h * 0.63, 44, 800, '#dfe8e2'); line(c, p.name.split(' ')[1], w * 0.05, h * 0.675, 40, 700, '#dfe8e2'); }), 0, y + 0.0001, 0, -Math.PI / 2));
  for (let i = 0; i < p.n; i++) { const s = cpuPos(p, i), big = p.sock === 'LGA3647', w = big ? 0.062 : 0.045, d = big ? 0.083 : 0.045; g.add(mesh(boxes('sk' + p.sock, [[w, 0.0045, 0.0045, 0, 0, d / 2 - 0.0022], [w, 0.0045, 0.0045, 0, 0, -d / 2 + 0.0022], [0.0045, 0.0045, d, w / 2 - 0.0022, 0, 0], [0.0045, 0.0045, d, -w / 2 + 0.0022, 0, 0]]), STEEL(), s.x, y + 0.0022, s.z), box(w - 0.009, 0.0008, d - 0.009, M(0xb99a4a, 0.7, 0.45), s.x, y + 0.0005, s.z)); }
  for (let i = 0; i < p.dimm; i++) { const s = ramPos(p, i); g.add(box(0.0062, 0.0075, 0.142, M(p.chan[i % 8] % 2 ? 0x1d4ed8 : 0x15181c, 0.1, 0.55), s.x, y + 0.0037, s.z), mesh(boxes('lat', [-1, 1].map(q => [0.005, 0.013, 0.005, 0, 0, q * 0.0725])), M(0xd8dde2, 0.05, 0.5), s.x, y + 0.0065, s.z)); }
  for (let i = 0; i < 3; i++) { const s = cardPos(p, i); g.add(box(0.0075, 0.0105, 0.089, BLK(), s.x, y + 0.0052, s.z - 0.002)); }
  const zr = -D / 2, x0 = -W / 2, fr = D / 2; const cs = V(x0 + (dual ? 0.05 : 0.062), y, zr + (dual ? 0.1 : 0.078)); g.add(box(0.04, 0.004, 0.04, ALU(), cs.x, y + 0.002, cs.z), mesh(boxes('chf', Array.from({ length: 9 }, (_, i) => [0.0016, 0.013, 0.04, -0.018 + i * 0.0045, 0, 0])), ALU(), cs.x, y + 0.0105, cs.z));
  g.add(box(0.018, 0.0225, 0.018, M(0x1d4ed8, 0.1, 0.5), x0 + 0.02, y + 0.0062, zr + 0.009)); for (const [i, x] of [0.045, 0.063, 0.081].entries()) g.add(box(0.0162, 0.0135, 0.021, STEEL(), x0 + x, y + 0.0068, zr + 0.0095), box(0.0115, 0.0092, 0.002, BLK(), x0 + x, y + 0.0068, zr - 0.0016));
  const at = atxPos(p), ep = epsPos(p); g.add(box(0.0098, 0.011, 0.052, M(0xe8e6df, 0.05, 0.55), at.x, y + 0.0055, at.z), box(0.02, 0.011, 0.0098, BLK(), ep.x, y + 0.0055, ep.z)); const sp = sataPos(p); g.add(mesh(boxes('st' + p.sata, Array.from({ length: Math.ceil(p.sata / 2) }, (_, i) => [0.012, 0.0125, 0.0165, 0, 0, i * 0.019])), M(0x1e3a8a, 0.1, 0.5), sp.x, y + 0.0062, sp.z));
  g.add(cyl(0.01, 0.0035, ALU(), x0 + 0.11, y + 0.002, zr + (dual ? 0.12 : 0.045)), mesh(boxes('cap' + p.id, Array.from({ length: 16 }, (_, i) => [0.0055, 0.0065, 0.0055, x0 + 0.012 + (i % 8) * 0.0085, 0, fr - 0.006 - (i >> 3) * 0.0075 + 0])), M(0x3a4149, 0.4, 0.45), 0, y + 0.0032, dual ? -0.17 : 0)); return g;
}
// ---- joylar: plataning o'z koordinatasida ----
const cpuPos = (m, i) => V(m.n > 1 ? (i ? 0.076 : -0.076) : m.sock === 'LGA1200' ? -0.028 : -0.012, 0.0016, m.D / 2 - 0.08);
const ramPos = (m, i) => { const c = cpuPos(m, i >> 3), j = i % 8, dual = m.n > 1, st = dual ? 0.0088 : 0.0097, a = dual ? 0.0436 : m.sock === 'LGA1200' ? 0.053 : 0.0475; return V(m.sock === 'LGA1200' ? c.x + a + j * st : j < 4 ? c.x - a - (3 - j) * st : c.x + a + (j - 4) * st, 0.0016, c.z); };
const cardPos = (m, i) => V((m.W > 0.3 ? 0.02 : -0.002) + i * (m.W > 0.3 ? 0.044 : 0.04), 0.0016, -m.D / 2 + 0.0495);
const atxPos = m => V(m.W / 2 - 0.0072, 0, m.n > 1 ? -0.02 : -0.052 + (m.W < 0.3 ? 0.0 : 0)), epsPos = m => V(-m.W / 2 + 0.016, 0, m.D / 2 - 0.17 + (m.n > 1 ? 0.0 : 0.0)), sataPos = m => V(m.W / 2 - (m.n > 1 ? 0.03 : 0.012), 0, -m.D / 2 + (m.n > 1 ? 0.115 : 0.012));
const boardAt = (c, m) => V(-CW / 2 + 0.0105 + m.W / 2, 0.008, -CD / 2 + 0.006 + m.D / 2);
const psuAt = (c, i) => c.u > 1 ? V(CW / 2 - 0.0425, 0.003 + i * 0.0422, -CD / 2 + 0.0935) : V(CW / 2 - 0.0275 - i * 0.0525, 0.002, -CD / 2 + 0.0935);
const FZ = 0.115, fanAt = (c, i) => V((-(FANS - 1) / 2 + i) * 0.104, 0.002, FZ);

function chassisMesh(c, b, on) {
  const H = c.u * UH - 0.003, t = 0.0012, g = new THREE.Group(), st = STEEL(), dk = DARK(), side = TM('side' + c.u, 1024, 128, (x, w, h) => { x.fillStyle = '#b6bdc5'; x.fillRect(0, 0, w, h); x.fillStyle = '#7e8790'; x.fillRect(0, h * 0.46, w, 4); for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(80 + i * 170, h * 0.3, 7, 0, 7); x.fill(); } }, 0.7, 0.4);
  g.add(box(CW, t, CD, st, 0, t / 2, 0), box(t, H, CD, side, -CW / 2, H / 2, 0), box(t, H, CD, side, CW / 2, H / 2, 0)); const psx = CW / 2 - (c.u > 1 ? 0.082 : 0.109);
  // orqa devor: portlar va kartalar uchun ochiq joylar bilan
  g.add(mesh(boxes('rear' + c.u, [[psx + CW / 2, H * (c.u > 1 ? 0.12 : 0.2), t, (psx - CW / 2) / 2, H * (c.u > 1 ? 0.94 : 0.9), -CD / 2], [0.012, H, t, -CW / 2 + 0.006, H / 2, -CD / 2], [0.018, H, t, 0.012 - 0.03, H / 2, -CD / 2]]), st));
  g.add(box(t, H * 0.96, 0.2, dk, psx, H / 2, -CD / 2 + 0.1));
  const zf = CD / 2, dl = c.u > 1 ? 0.156 : 0.112; g.add(box(CW, 0.0015, dl, dk, 0, H - 0.0008, zf - dl / 2 + 0.0005)); for (let i = 0; i <= COLS; i++) g.add(box(0.0014, H - 0.002, dl, dk, (i - COLS / 2) * 0.1055, H / 2, zf - dl / 2)); g.add(box(CW - 0.01, 0.001, dl, dk, 0, 0.002 + bayPos(c.u, 0)[2], zf - dl / 2));
  g.add(box(CW - 0.02, H * 0.9, 0.0016, M(0x14532d, 0.1, 0.6), 0, H / 2, zf - dl - 0.003)); for (const s of [-1, 1]) g.add(box(0.0235, H, 0.002, dk, s * (CW / 2 + 0.0112), H / 2, zf), box(0.006, H * 0.7, 0.024, STEEL(), s * (CW / 2 + 0.014), H / 2, zf + 0.012));
  g.add(mesh(boxes('fw' + c.u, Array.from({ length: FANS + 1 }, (_, i) => [0.003, H * 0.85, 0.05, (i - FANS / 2) * 0.104, H * 0.425 + 0.001, FZ])), dk)); for (let i = 0; i < c.bays; i++) { const [x, y, h] = bayPos(c.u, i), d = part(b.disk[i]); if (!d) g.add(plate(0.1, h - 0.0015, TM(`cd${c.u}-`, 800, Math.round(8000 * (h - 0.0015)), (q, W, HH) => caddy(q, 0, 0, W, HH, null)), x, y, zf - 0.004)); } return g;
}
const tube = (pts, r, m) => { const q = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 7), m); q.castShadow = true; q.userData.own = 1; return q; };

// b — yig'ma holati; { group, at: 'ram:3' → Object3D, rots: ventilyator parraklari }
export function buildModel(b, { on = false } = {}) {
  const group = new THREE.Group(), at = new Map(), rots = [], c = part(b.ch), m = part(b.mb), put = (k, o, p) => { o.position.copy(p); o.userData.key = k; at.set(k, o); group.add(o); return o; }; if (!c) return { group, at, rots };
  put('ch:0', chassisMesh(c, b, on), V(0, 0, 0)); const bp = m && boardAt(c, m), on2 = v => v.clone().add(bp);
  if (m) { put('mb:0', board(m), bp); b.cpu.forEach((id, i) => { if (!id) return; const s = on2(cpuPos(m, i)); put('cpu:' + i, cpuChip(part(id)), s.clone().add(V(0, 0.0012, 0))); if (b.paste[i] && !b.cool[i]) put('paste:' + i, pasteBlob(), s.clone().add(V(0, 0.0012, 0))); if (b.cool[i]) put('cool:' + i, heatsink(part(b.cool[i])), s.clone().add(V(0, 0.0056, 0))); });
    b.ram.forEach((id, i) => id && put('ram:' + i, ramStick(part(id)), on2(ramPos(m, i)).add(V(0, 0.0045, 0)))); b.card.forEach((id, i) => { if (!id) return; const o = new THREE.Group(), q = pcie(part(id)), s = on2(cardPos(m, i)); o.add(q); if (c.u < 2) { q.rotation.z = -Math.PI / 2; s.add(V(-0.006, 0.0215, 0)); } else s.add(V(0, 0.004, 0)); put('card:' + i, o, s); }); }
  b.disk.forEach((id, i) => { if (!id) return; const p = part(id), [x, y, h] = bayPos(c.u, i), d = drive(p), o = new THREE.Group(); d.g.position.set(0, -d.h / 2, -d.d / 2 - 0.004); o.add(d.g, box(0.1, h - 0.0015, 0.004, DARK(), 0, 0, -0.002), plate(0.1, h - 0.0015, TM(`cd${c.u}-${id}${on ? 1 : 0}`, 800, Math.round(8000 * (h - 0.0015)), (q, W, H) => caddy(q, 0, 0, W, H, p, on)), 0, 0, 0.0004)); put('disk:' + i, o, V(x, y, CD / 2 + 0.001)); });
  b.fan.forEach((id, i) => { if (!id) return; const o = fan(part(id)); rots.push(o.userData.rot); put('fan:' + i, o, fanAt(c, i)); }); b.psu.forEach((id, i) => id && put('psu:' + i, psu(part(id), c.u > 1 ? 0.0735 : 0.051), psuAt(c, i)));
  if (m) { const H = c.u * UH, pin = V(psuAt(c, 0).x - (c.u > 1 ? 0.02 : 0.02), 0.02, -CD / 2 + 0.2), hi = Math.min(H - 0.004, 0.05), a = on2(atxPos(m)), e = on2(epsPos(m)), top = V(0, 0.014, 0);
    if (b.cab.atx) put('cab:atx', grp(...[-0.0105, -0.0035, 0.0035, 0.0105].map((o, i) => tube([pin.clone().add(V(0, 0.004, o * 0.4)), pin.clone().add(V(0.002, 0.018, 0.03 + o)), a.clone().add(V(0.018, hi * 0.6, 0.02 + o)), a.clone().add(top).add(V(0, 0, o * 1.8))], 0.0021, M([0x20242a, 0xb91c1c, 0xd97706, 0x20242a][i], 0.05, 0.6))), box(0.011, 0.012, 0.054, BLK(), a.x, a.y + 0.017, a.z)), V(0, 0, 0));
    if (b.cab.eps) put('cab:eps', grp(...[-0.003, 0.003].map((o, i) => tube([pin.clone().add(V(-0.004, 0.002, o)), V(pin.x - 0.01, hi * 0.8, FZ - 0.045 + o), V(0, hi * 0.8 + 0.002, FZ - 0.042 + o), V(e.x + 0.05, hi * 0.8, FZ - 0.042 + o), V(-CW / 2 + 0.012, hi * 0.7, FZ - 0.06 + o), V(-CW / 2 + 0.009, 0.025, e.z + 0.03 + o), e.clone().add(top).add(V(o, 0, 0))], 0.0021, M(i ? 0xeab308 : 0x20242a, 0.05, 0.6))), box(0.022, 0.012, 0.011, BLK(), e.x, e.y + 0.016, e.z)), V(0, 0, 0));
    if (b.cab.data) { const ci = b.card.findIndex(x => x && part(x).raid), to = ci >= 0 ? on2(cardPos(m, ci)).add(c.u > 1 ? V(-0.006, 0.05, 0.045) : V(0.03, 0.02, 0.045)) : on2(sataPos(m)).add(V(0.004, 0.012, 0.02)), z0 = CD / 2 - (c.u > 1 ? 0.156 : 0.112) - 0.005, x1 = CW / 2 - 0.018; put('cab:data', grp(...[0, 1].map(i => tube([V(0.12, H * 0.45, z0), V(x1 - 0.02, H * 0.5, z0 - 0.02), V(x1 - i * 0.006, H * 0.45, FZ + 0.01), V(x1 - 0.004 - i * 0.006, H * 0.55, FZ - 0.06), V(0.105, hi + 0.004 * i, -0.02), to.clone().add(V(0.012, 0.004, 0.03)), to.clone().add(V(0, 0, i * 0.004))], 0.0027, M(0x2563eb, 0.05, 0.5)))), V(0, 0, 0)); }
    if (b.cab.fan) put('cab:fan', grp(...b.fan.flatMap((id, i) => id ? [tube([fanAt(c, i).add(V(0.03, 0.012, -0.024)), fanAt(c, i).add(V(0.02, 0.016, -0.036)), V(Math.min(fanAt(c, i).x, bp.x + m.W / 2 - 0.012), 0.013, bp.z + m.D / 2 - 0.004)], 0.0014, M(i % 2 ? 0x111418 : 0x991b1b, 0.05, 0.6))] : [])), V(0, 0, 0)); }
  return { group, at, rots };
}
// bo'sh joylar belgisi: { i, pos (markaz), size }
export function slotBox(b, k, i) {
  const c = part(b.ch), m = part(b.mb), bp = c && m && boardAt(c, m), s = v => v.clone().add(bp);
  switch (k) {
    case 'ch': return { pos: V(0, 0.035, 0), size: V(CW, 0.07, CD) }; case 'mb': return { pos: V(-0.056, 0.02, -CD / 2 + 0.16), size: V(0.305, 0.02, 0.3) };
    case 'cpu': case 'paste': { const big = m.sock === 'LGA3647'; return { pos: s(cpuPos(m, i)).add(V(0, 0.006, 0)), size: V(big ? 0.066 : 0.05, 0.012, big ? 0.086 : 0.05) }; } case 'cool': { const h = c.u > 1 && m.sock === 'LGA3647' ? 0.066 : 0.03; return { pos: s(cpuPos(m, i)).add(V(0, h / 2, 0)), size: V(0.08, h, m.sock === 'LGA3647' ? 0.11 : 0.086) }; }
    case 'ram': return { pos: s(ramPos(m, i)).add(V(0, 0.02, 0)), size: V(0.0072, 0.036, 0.142) }; case 'card': return c.u > 1 ? { pos: s(cardPos(m, i)).add(V(0, 0.038, 0)), size: V(0.022, 0.072, 0.104) } : { pos: s(cardPos(m, i)).add(V(0.03, 0.024, 0)), size: V(0.078, 0.022, 0.104) };
    case 'disk': { const [x, y, h] = bayPos(c.u, i); return { pos: V(x, y, CD / 2 - 0.02), size: V(0.102, h, 0.05) }; } case 'fan': { const h = c.u > 1 ? 0.082 : 0.041; return { pos: fanAt(c, i).add(V(0, h / 2, 0)), size: V(h, h, 0.05) }; } case 'psu': return { pos: psuAt(c, i).add(V(0, 0.02, 0)), size: V(c.u > 1 ? 0.077 : 0.052, 0.041, 0.19) };
  }
  return null;
}
// qismning o'zi (do'kon rasmi uchun)
export function partMesh(p) {
  const e = { ch: p.id, mb: null, cpu: [], paste: [], cool: [], ram: [], disk: [], card: [], fan: [], psu: [], cab: {} };
  switch (p.k) { case 'ch': e.disk = Array(p.bays).fill(null); return buildModel(e).group; case 'mb': return board(p); case 'cpu': return cpuChip(p); case 'cool': return heatsink(p); case 'ram': return ramStick(p); case 'disk': return drive(p).g; case 'card': return pcie(p); case 'fan': return fan(p); case 'psu': return psu(p);
    case 'paste': { const g = grp(cyl(0.007, 0.07, M(0xe5e7eb, 0.05, 0.35), 0, 0, 0), cyl(0.0074, 0.045, TM('mx4', 256, 256, (c, w, h) => { c.fillStyle = '#16224a'; c.fillRect(0, 0, w, h); line(c, 'MX-4', w / 2, h * 0.42, 76, 800, '#fff', 'center'); line(c, 'ARCTIC', w / 2, h * 0.7, 38, 700, '#7dd3fc', 'center'); }), 0, -0.004, 0), cyl(0.0025, 0.014, BLK(), 0, 0.042, 0), cyl(0.0095, 0.003, M(0xe5e7eb, 0.05, 0.35), 0, -0.036, 0)); g.rotation.set(0.2, -1.4, 1.25); return grp(g); } } return new THREE.Group();
}
const VIEW = { ch: [0.62, 0.6], mb: [0.35, 1.05], cpu: [0.35, 0.95], cool: [0.75, 0.5], ram: [1.25, 0.22], disk: [0.5, 0.85], card: [-1.15, 0.25], fan: [0.55, 0.3], psu: [2.6, 0.45], paste: [0, 0] };
export const studio = s => { s.add(new THREE.HemisphereLight(0xffffff, 0x8f99a8, 1.5)); const k = new THREE.DirectionalLight(0xffffff, 2.6); k.position.set(-0.5, 1.1, 0.7); s.add(k); const r = new THREE.DirectionalLight(0xdbe7ff, 1.0); r.position.set(0.9, 0.5, -0.8); s.add(r); return k; };
// metall yaltirashi uchun oddiy studiya muhiti
export function studioEnv(ren) { const pm = new THREE.PMREMGenerator(ren), es = new THREE.Scene(); es.background = new THREE.Color(0x9aa3af); const add = (w, h, d, x, y, z, c) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c })); q.position.set(x, y, z); es.add(q); }; add(8, 0.1, 5, 0, 5, 0, 0xffffff); add(0.1, 4, 4, -6, 1, 2, 0xffffff); add(3, 3, 0.1, 3, 1, 6, 0xf0f4ff); add(14, 0.1, 14, 0, -4, 0, 0x3d444d); const t = pm.fromScene(es, 0.03).texture; pm.dispose(); return t; }
const shots = new Map();
// do'kon uchun qism rasmlari: bitta vaqtinchalik chizuvchi hammasini ketma-ket suratga oladi va yopiladi
export function partShots(list) {
  const need = list.filter(p => !shots.has(p.id)); if (need.length) {
    let R; try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return shots; } R.setSize(400, 260, false); R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace; const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 400 / 260, 0.01, 10); studio(s); s.environment = studioEnv(R); s.environmentIntensity = 0.75;
    for (const p of need) { const o = partMesh(p), [az, el] = VIEW[p.k]; s.add(o); const bb = new THREE.Box3().setFromObject(o), c = bb.getCenter(V(0, 0, 0)), dir = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); cam.position.copy(c).add(dir); cam.lookAt(c); cam.updateMatrixWorld(); const inv = cam.matrixWorldInverse, tan = Math.tan(12 * Math.PI / 180); let need2 = 0; for (let i = 0; i < 8; i++) { const v = V(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(inv); need2 = Math.max(need2, Math.abs(v.x) / (tan * 400 / 260) + (v.z + 1), Math.abs(v.y) / tan + (v.z + 1)); } cam.position.copy(c).addScaledVector(dir, need2 * 1.06); cam.lookAt(c); R.render(s, cam); shots.set(p.id, R.domElement.toDataURL('image/webp', 0.9)); s.remove(o); }
    s.environment.dispose(); R.dispose(); R.forceContextLoss(); }
  return shots;
}
export const shotOf = p => shots.get(p.id) || partShots([p]).get(p.id) || '';
