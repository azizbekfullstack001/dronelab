// 215-xona ish joyi: do'kon stoli va asboblar shkafi. Kod bilan chizilgan, bitta oila: grafit karkas, och jabha, eman ustki plita.
// Mahalliy +z — odam turadigan old tomon, y = 0 — pol.
import * as THREE from 'three';
import { plate } from './wallart.js';
import { bakeStatic } from './bake.js';
import { toolMesh } from './tools.js';
import { hqCanvas, ANISO } from './quality.js';

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
const S = (color, metalness, roughness, x = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...x });
const tex = (w, h, f, rx, ry) => { const { c, g } = hqCanvas(w, h); f(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = ANISO; return t; };
let mt = null;
function mats() {
  if (mt) return mt; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // eman plita: bo'ylama tolalar (UV metrda, 1 m = bitta bo'lak)
  const oak = tex(1024, 512, (g, w, h) => { g.fillStyle = '#c49a68'; g.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(${k % 2 ? '120,78,38' : '236,204,158'},${0.05 + rnd() * 0.07})`; g.fillRect(0, k * h / 4, w, h / 4); g.fillStyle = 'rgba(70,42,18,.35)'; g.fillRect(0, k * h / 4, w, 1.2); }
    for (let i = 0; i < 520; i++) { const y = rnd() * h, a = rnd() * 6, L = 140 + rnd() * 700, x = rnd() * w - 100; g.strokeStyle = `rgba(${rnd() < 0.7 ? '104,66,30' : '242,214,172'},${0.05 + rnd() * 0.16})`; g.lineWidth = 0.5 + rnd() * 1.4; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + L * 0.3, y + a - 3, x + L * 0.6, y - a + 3, x + L, y + a / 2); g.stroke(); } }, 0.5, 2); oak.offset.x = 0.5;
  const peg = tex(256, 256, (g, w, h) => { g.fillStyle = '#39424f'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = '#11151b'; g.beginPath(); g.arc(x * 64 + 32, y * 64 + 32, 9, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; g.beginPath(); g.arc(x * 64 + 32, y * 64 + 33, 10, 0.3, 2.8); g.stroke(); } }, 8, 8);
  return mt = { oak: S(0xffffff, 0, 0.52, { map: oak }), peg: S(0xffffff, 0.25, 0.55, { map: peg }), frame: S(0x262d37, 0.35, 0.48), front: S(0xdfe3e9, 0.08, 0.5), gap: S(0x12161c, 0.1, 0.8), alu: S(0xb9c0ca, 0.75, 0.32), black: S(0x15191f, 0.15, 0.55), rub: S(0x1f242c, 0, 0.9), key: S(0x3a424e, 0.05, 0.6), mat: S(0x1f3566, 0, 0.92), amber: S(0xf0a326, 0.05, 0.45), wheel: S(0x4a525e, 0.1, 0.7), paper: S(0xf3f1ea, 0, 0.9), led: new THREE.MeshBasicMaterial({ color: 0xfff4dc }) };
}
const kit = () => { const g = new THREE.Group(); return [g, (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; g.add(q); return q; }]; };
const slab = (w, d, t, r = 0.02) => plate(w, d, r, t, 0.002);                                        // yotqizilgan yumaloq burchakli plita: rx = -90°
const flat = -Math.PI / 2;
// tortma jabhasi: yorug' panel, ostidagi soya oralig'i va butun eniga alyumin tutqich
function drawer(add, M, x, y, z, w, h) { add(plate(w - 0.008, h - 0.008, 0.006, 0.016), M.front, x, y, z); add(box(w - 0.03, 0.011, 0.02), M.alu, x, y + h / 2 - 0.018, z + 0.022); add(box(w - 0.03, 0.004, 0.012), M.gap, x, y + h / 2 - 0.0265, z + 0.018); }

// do'kon stoli: 2,0 × 0,88 m, ustki yuzasi y = 0.79. Monitor alohida (ekrani jonli)
export function shopDesk() {
  const M = mats(), [g, add] = kit(); add(slab(2.0, 0.88, 0.032, 0.03), M.oak, 0, 0.758, 0, flat);
  for (const x of [-0.86, 0.86]) { add(box(0.075, 0.68, 0.055), M.frame, x, 0.4, -0.04); add(box(0.05, 0.05, 0.7), M.frame, x, 0.735, 0); add(slab(0.075, 0.76, 0.028, 0.02), M.frame, x, 0.012, 0, flat); for (const z of [-0.33, 0.33]) add(cyl(0.02, 0.024, 0.012), M.rub, x, 0.006, z); }
  add(box(1.7, 0.06, 0.035), M.frame, 0, 0.72, -0.18); add(box(1.62, 0.34, 0.014), M.frame, 0, 0.53, -0.3); add(box(1.2, 0.05, 0.1), M.gap, 0, 0.69, -0.24);
  // tortmali tumba
  add(box(0.42, 0.6, 0.6), M.frame, 0.56, 0.4, 0.05); [[0.13, 0.63], [0.13, 0.495], [0.3, 0.275]].forEach(([h, y]) => drawer(add, M, 0.56, y, 0.352, 0.42, h)); for (const x of [0.4, 0.72]) for (const z of [-0.18, 0.28]) { add(cyl(0.032, 0.032, 0.024), M.rub, x, 0.045, z, 0, 0, Math.PI / 2); add(box(0.03, 0.04, 0.05), M.wheel, x, 0.085, z); }
  // gilamcha, klaviatura va sichqoncha
  add(slab(0.86, 0.34, 0.003, 0.02), M.mat, -0.36, 0.79, 0.2, flat); add(slab(0.4, 0.13, 0.013, 0.012), M.black, -0.42, 0.793, 0.22, flat);
  for (let r = 0; r < 5; r++) for (let k = 0; k < 16; k++) { if (r === 4 && k > 3 && k < 10) continue; add(box(0.0205, 0.005, 0.0195), k === 0 && r === 0 ? M.amber : M.key, -0.42 - 0.183 + k * 0.0244, 0.8085, 0.22 - 0.0475 + r * 0.0238); } add(box(0.142, 0.005, 0.0195), M.key, -0.42 - 0.183 + 6.5 * 0.0244, 0.8085, 0.22 + 0.0477);
  const ms = add(new THREE.SphereGeometry(0.033, 24, 14, 0, 7, 0, Math.PI / 2), M.black, -0.1, 0.793, 0.225); ms.scale.set(0.95, 0.95, 1.6); add(box(0.006, 0.008, 0.016), M.amber, -0.1, 0.8215, 0.2);
  // yetkazma hujjati va ruchka
  add(box(0.23, 0.006, 0.31), M.frame, 0.14, 0.793, 0.13, 0, 0.12); add(box(0.21, 0.002, 0.28), M.paper, 0.14, 0.797, 0.135, 0, 0.12); add(box(0.07, 0.01, 0.02), M.alu, 0.123, 0.799, -0.01, 0, 0.12); add(cyl(0.004, 0.004, 0.14, 12), M.amber, 0.2, 0.802, 0.15, Math.PI / 2, 0, 0.35);
  return bakeStatic(g);
}
// monitor kronshteynda: (0,0,0) — stol yuzasi, ekran markazi y = 0.332
export function shopMonitor(screen) {
  const M = mats(), [g, add] = kit(); add(plate(0.63, 0.372, 0.01, 0.014), M.black, 0, 0.33, -0.004); add(plate(0.36, 0.2, 0.02, 0.022), M.frame, 0, 0.33, -0.026); add(box(0.09, 0.09, 0.02), M.alu, 0, 0.33, -0.036);
  add(box(0.05, 0.045, 0.12), M.alu, 0, 0.33, -0.1); add(cyl(0.02, 0.02, 0.38), M.alu, 0, 0.19, -0.17); add(cyl(0.03, 0.03, 0.05), M.frame, 0, 0.33, -0.17); add(slab(0.1, 0.1, 0.014, 0.012), M.frame, 0, 0, -0.17, flat); bakeStatic(g);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.612, 0.345), screen); s.position.set(0, 0.332, 0.0112); g.add(s); return g;
}
// asboblar shkafi: g'ildirakli, 1,2 × 0,6 m, ustki yuzasi y = 0.9; orqasida teshikli panelda asboblar osilgan
export function toolCabinet() {
  const M = mats(), [g, add] = kit(); add(box(1.18, 0.7, 0.58), M.frame, 0, 0.5, 0); add(slab(1.24, 0.64, 0.036, 0.02), M.oak, 0, 0.864, 0, flat); add(box(1.18, 0.014, 0.58), M.gap, 0, 0.857, 0);
  for (const x of [-0.5, 0.5]) for (const z of [-0.2, 0.2]) { add(cyl(0.05, 0.05, 0.032), M.wheel, x, 0.05, z, 0, 0, Math.PI / 2); add(cyl(0.022, 0.022, 0.036), M.alu, x, 0.05, z, 0, 0, Math.PI / 2); add(box(0.056, 0.05, 0.05), M.black, x, 0.125, z); }
  let y = 0.845; for (const h of [0.1, 0.1, 0.13, 0.15, 0.195]) { drawer(add, M, -0.19, y - h / 2, 0.29, 0.77, h); add(box(0.05, 0.016, 0.002), M.amber, -0.52, y - h / 2 - 0.012, 0.3065); y -= h; }
  y = 0.845; for (const h of [0.2, 0.475]) { drawer(add, M, 0.385, y - h / 2, 0.29, 0.36, h); y -= h; }
  add(cyl(0.012, 0.012, 0.5), M.alu, 0.66, 0.78, 0, Math.PI / 2); for (const z of [-0.22, 0.22]) add(cyl(0.01, 0.01, 0.08), M.alu, 0.625, 0.78, z, 0, 0, Math.PI / 2);
  // ustida: zarbga chidamli asboblar sandig'i
  const cx = -0.27, cz = -0.03; add(plate(0.52, 0.17, 0.02, 0.3, 0.004), M.black, cx, 0.988, cz - 0.15); add(plate(0.535, 0.085, 0.02, 0.312, 0.004), M.frame, cx, 1.116, cz - 0.156); add(box(0.5, 0.004, 0.302), M.gap, cx, 1.0745, cz);
  for (const x of [-0.16, 0.16]) { add(plate(0.062, 0.075, 0.008, 0.012), M.amber, cx + x, 1.082, cz + 0.155); add(box(0.04, 0.01, 0.006), M.black, cx + x, 1.062, cz + 0.169); } for (const x of [-0.215, -0.07, 0.07, 0.215]) add(box(0.018, 0.14, 0.012), M.frame, cx + x, 0.985, cz + 0.152);
  add(box(0.24, 0.02, 0.03), M.black, cx, 1.2, cz); for (const x of [-0.115, 0.115]) add(box(0.02, 0.05, 0.03), M.black, cx + x, 1.178, cz); add(box(0.15, 0.024, 0.034), M.rub, cx, 1.2, cz);
  // vint va ulagichlar uchun mayda idishlar
  add(box(0.4, 0.22, 0.17), M.frame, 0.32, 1.01, -0.1); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const x = 0.32 - 0.1455 + k * 0.097, yy = 0.939 + r * 0.071; add(plate(0.09, 0.064, 0.005, 0.008), (r + k) % 5 === 0 ? M.amber : M.front, x, yy, -0.015); add(box(0.034, 0.006, 0.01), M.alu, x, yy + 0.008, -0.004); }
  // teshikli panel va chiroq
  const pz = -0.505; add(box(1.2, 0.62, 0.012), M.peg, 0, 1.62, pz); for (const yy of [1.303, 1.937]) add(box(1.22, 0.018, 0.026), M.frame, 0, yy, pz + 0.004); for (const x of [-0.606, 0.606]) add(box(0.016, 0.65, 0.026), M.frame, x, 1.62, pz + 0.004); add(box(1.1, 0.026, 0.07), M.frame, 0, 1.955, pz + 0.045); add(box(1.04, 0.006, 0.03), M.led, 0, 1.94, pz + 0.055);
  const tools = {}, hooks = []; ['screwdriver', 'pliers', 'clamp', 'crimper', 'drill'].forEach((id, i) => { const x = -0.46 + i * 0.22; hooks.push(x); const t = new THREE.Group(); t.position.set(x, 1.66, pz + 0.05); const m = toolMesh(id); m.rotation.x = id === 'drill' ? 0 : -Math.PI / 2; if (id === 'drill') m.rotation.y = Math.PI / 2; t.add(m); g.add(t); tools[id] = t; });
  for (const x of hooks) for (const d of [-0.022, 0.022]) add(cyl(0.003, 0.003, 0.055, 10), M.alu, x + d, 1.7, pz + 0.03, Math.PI / 2);
  const hold = Object.values(tools); hold.forEach(t => g.remove(t)); bakeStatic(g); hold.forEach(t => g.add(t)); return { group: g, tools };
}
