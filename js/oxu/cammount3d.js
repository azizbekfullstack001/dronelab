// Kamerani devorga o'rnatish: narvon ustida turgan montajchi ko'zi bilan 3D sahna.
// Andaza bo'yicha teshish → dyubel → montaj qutisi va vintlar → kamerani burab qulflash. Har bir harakat bosib turib bajariladi,
// qo'yib yuborilsa asbob ortga qaytadi, bajarilgani saqlanadi. Yonida devor kesimi: burg'i, dyubel va vint ichkarida nima qilishi ko'rinadi.
import * as THREE from 'three';
import { ANISO } from './quality.js';
import { el } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { Hand } from '../vrlab/hands.js';
import { toolMesh, toolById } from './tools.js';
import { cameraMesh, camBase } from './wallart.js';
import { studioEnv } from './server3d.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const HOLES = [[-0.029, 0.029], [0.029, -0.029]], DEEP = 0.038, FACE = 0.0188;      // teshiklar o'rni, chuqurligi, qutining old yuzasi
export const CAM_STEPS = [
  { b: 'Teshik', n: 2, tool: ['drill'], say: ["Burg'ini 1-belgiga tirab, tugmani bosib turing", "Endi 2-belgini teshing"], tip: "Diametri 6 mm, chuqurligi 38 mm. Qog'oz andaza ikki teshik orasini aniq ushlaydi." },
  { b: 'Dyubel', n: 2, tool: null, say: ['1-teshikka plastik dyubelni kiriting', '2-teshikka ham dyubel kiriting'], tip: "Vint g'ishtda ushlanmaydi. Dyubel ichkarida kengayib, uni mahkam qisadi." },
  { b: 'Montaj qutisi', n: 2, tool: ['drill', 'screwdriver'], say: ['Qutini birinchi vint bilan torting', "Ikkinchi vintni ham oxirigacha burang"], tip: "Vint qiyalama joylashgan ikki teshikka tushadi, shuning uchun quti aylanib ketmaydi." },
  { b: 'Kamera', n: 1, tool: null, say: ["Kamerani qutiga kiritib, soat yo'nalishida burang"], tip: "Chertki eshitilsa, qulf yopildi va kamera mahkam turibdi." }
];
const CSS = `
.cm-ov { position: fixed; inset: 0; z-index: 310; background: #cfd4db; font: 500 15px/1.45 var(--a-ui, system-ui); color: #1f2430; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
.cm-ov > canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.cm-h { position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: center; gap: 18px; padding: 10px 14px 10px 20px; background: #1b2750; color: #fff; }
.cm-h h3 { margin: 0; font-size: 17px; font-weight: 700; line-height: 1.25; flex: 1; min-width: 0; } .cm-x { flex: none; width: 40px; height: 40px; border: 0; border-radius: 8px; background: none; color: #dbe3fb; cursor: pointer; font: 400 26px/1 system-ui; } .cm-x:hover { background: rgba(255,255,255,.16); color: #fff; }
.cm-st { display: flex; gap: 6px; list-style: none; margin: 0; padding: 0; counter-reset: c; } .cm-st li { counter-increment: c; display: flex; align-items: center; gap: 8px; padding: 5px 12px 5px 6px; border-radius: 20px; font-size: 14px; font-weight: 600; color: #b9c6ee; } .cm-st li::before { content: counter(c); width: 26px; height: 26px; border-radius: 13px; display: grid; place-items: center; background: rgba(255,255,255,.14); font-size: 13px; } .cm-st .cur { background: #fff; color: #14204a; } .cm-st .cur::before { background: #0958d9; color: #fff; } .cm-st .ok { color: #d9f7be; } .cm-st .ok::before { content: '✓'; background: #389e0d; color: #fff; }
.cm-c { position: absolute; left: 50%; bottom: 22px; transform: translateX(-50%); width: min(620px, calc(100% - 28px)); padding: 16px 18px; border-radius: 12px; background: var(--a-sf, #fff); box-shadow: 0 10px 40px rgba(16,24,48,.28); }
.cm-c p { margin: 0; font-size: 18px; font-weight: 700; line-height: 1.3; } .cm-c small { display: block; margin: 4px 0 14px; color: #4d5463; font-size: 14px; }
.cm-r { display: flex; gap: 10px; align-items: stretch; flex-wrap: wrap; } .cm-b { min-height: 52px; padding: 8px 18px; border-radius: 8px; border: 1px solid var(--a-l, #c3c8d2); background: var(--a-sf, #fff); color: #1f2430; font: 600 15px/1.25 var(--a-ui, system-ui); cursor: pointer; } .cm-b:focus-visible, .cm-t:focus-visible, .cm-x:focus-visible { outline: 3px solid #69b1ff; outline-offset: 2px; }
.cm-hold { position: relative; flex: 1 1 240px; overflow: hidden; border-color: #0958d9; background: #0958d9; color: #fff; font-size: 17px; font-weight: 700; touch-action: none; -webkit-touch-callout: none; } .cm-hold::before { content: ''; position: absolute; inset: 0; background: #389e0d; transform-origin: left; transform: scaleX(var(--k, 0)); } .cm-hold > * { position: relative; } .cm-hold kbd { margin-left: 8px; padding: 2px 8px; border-radius: 5px; background: rgba(255,255,255,.22); font: 700 13px var(--a-ui, system-ui); } body.touch .cm-hold kbd { display: none; } .cm-ov.down .cm-hold { background: #003eb3; }
.cm-tools { display: flex; gap: 8px; flex: 1 0 100%; } .cm-tools button { flex: 0 1 auto; } .cm-tools button { display: flex; align-items: center; gap: 8px; padding: 6px 12px 6px 8px; } .cm-tools img { width: 34px; height: 34px; object-fit: contain; } .cm-tools .on { border: 2px solid #0958d9; background: var(--a-pb, #e6f4ff); padding: 5px 11px 5px 7px; }
.cm-t { position: absolute; left: 0; top: 0; width: 64px; height: 64px; margin: -32px 0 0 -32px; border: 0; border-radius: 50%; padding: 0; cursor: pointer; background: conic-gradient(#389e0d calc(var(--k, 0) * 360deg), rgba(255,255,255,.75) 0); -webkit-mask: radial-gradient(circle, transparent 23px, #000 24px); mask: radial-gradient(circle, transparent 23px, #000 24px); touch-action: none; animation: cm-p 1.5s ease-in-out infinite; } .cm-ov.down .cm-t { animation: none; } .cm-ov.wait .cm-t, .cm-ov.wait .cm-cut { visibility: hidden; } @keyframes cm-p { 50% { scale: 1.16; } }
.cm-cut { position: absolute; right: 18px; top: 82px; width: 250px; padding: 10px 12px 12px; border-radius: 12px; background: var(--a-sf, #fff); box-shadow: 0 8px 28px rgba(16,24,48,.22); } .cm-cut b { display: flex; justify-content: space-between; gap: 6px; white-space: nowrap; margin-bottom: 8px; font-size: 14px; font-weight: 700; } .cm-cut b span + span { font-variant-numeric: tabular-nums; color: #0958d9; } .cm-cut svg { display: block; width: 100%; height: auto; border-radius: 6px; }
@media (max-width: 860px) { .cm-h { flex-wrap: wrap; gap: 6px 10px; padding: 8px 8px 8px 14px; } .cm-h h3 { font-size: 15.5px; } .cm-st { order: 3; width: 100%; gap: 4px; } .cm-st li { padding: 3px 4px; gap: 5px; font-size: 12.5px; flex: 0 1 auto; } .cm-st .cur { padding-right: 10px; } .cm-st li::before { width: 22px; height: 22px; } .cm-cut { top: 104px; right: 10px; width: 148px; padding: 7px 8px 8px; } .cm-cut b { font-size: 11.5px; margin-bottom: 5px; } .cm-c { bottom: 12px; padding: 13px 14px; } .cm-c p { font-size: 16.5px; } .cm-c small { margin-bottom: 11px; font-size: 13.5px; } }
@media (max-width: 860px) and (orientation: portrait) { .cm-st li { white-space: nowrap; } .cm-st li:not(.cur) { font-size: 0; gap: 0; padding: 3px; } .cm-hold { flex: 1 1 0; } .cm-hold kbd { display: none; } .cm-b { padding: 8px 12px; } .cm-tools button { flex: 1 1 0; } }
@media (max-width: 860px) and (max-height: 700px) { .cm-c small { display: none; } .cm-c p { margin-bottom: 10px; } }
@media (max-height: 520px) and (orientation: landscape) { .cm-h { flex-wrap: nowrap; padding: 4px 8px 4px 14px; } .cm-h h3 { font-size: 14px; } .cm-st { order: 0; width: auto; } .cm-c { left: auto; right: 10px; bottom: 10px; transform: none; width: min(320px, 42%); padding: 10px 12px; } .cm-c p { font-size: 15px; margin-bottom: 8px; } .cm-c small { display: none; } .cm-cut { top: 58px; right: 10px; width: 150px; padding: 6px 8px; } .cm-hold { flex-basis: 150px; } .cm-b { min-height: 46px; padding: 6px 12px; } .cm-tools button { padding: 4px 8px; } .cm-tools span { display: none; } }
@media (prefers-reduced-motion: reduce) { .cm-t { animation: none; } }`;

const std = (color, roughness = 0.6, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t; };
// suvoq: mayda notekislik (bir marta chiziladi)
function plaster() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 5200; i++) { const v = 108 + r() * 40 | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 4); return t;
}
const template = () => canvas(780, 780, (g, w) => {
  const u = w / 0.13, X = x => w / 2 + x * u, Y = y => w / 2 - y * u; g.fillStyle = '#fdfdfb'; g.fillRect(0, 0, w, w); g.strokeStyle = '#c9ced6'; g.lineWidth = 2; g.strokeRect(6, 6, w - 12, w - 12);
  g.strokeStyle = '#7b8494'; g.setLineDash([14, 9]); g.lineWidth = 3; g.beginPath(); g.roundRect(X(-0.045), Y(0.045), 0.09 * u, 0.09 * u, 40); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(w / 2, w / 2, 0.012 * u, 0, 7); g.stroke();
  HOLES.forEach(([x, y], i) => { const a = X(x), b = Y(y); g.strokeStyle = '#d4380d'; g.lineWidth = 4; g.beginPath(); g.moveTo(a - 52, b); g.lineTo(a + 52, b); g.moveTo(a, b - 52); g.lineTo(a, b + 52); g.stroke(); g.beginPath(); g.arc(a, b, 0.003 * u * 1.5, 0, 7); g.stroke(); g.fillStyle = '#1f2430'; g.font = '700 34px Arial'; g.textAlign = 'left'; g.fillText(`${i + 1}`, a + 24, b - 24); g.font = '600 24px Arial'; g.fillText('Ø 6 mm', a + 24, b + 42); });
  g.strokeStyle = '#1f2430'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, Y(0.052)); g.lineTo(w / 2, Y(0.062)); g.moveTo(w / 2 - 12, Y(0.0595)); g.lineTo(w / 2, Y(0.0625)); g.lineTo(w / 2 + 12, Y(0.0595)); g.stroke();
});
const spot = () => canvas(64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });

// devor kesimi: xona chapda, g'isht o'ngda; 1 mm = 4 birlik
function cutSvg(k, c) {
  const X = 62, Y = 60, mm = 4, d = (k > 0 ? 1 : c) * 38 * mm; let o = `<svg viewBox="0 0 260 120" role="img"><rect width="260" height="120" fill="#eef1f5"/><rect x="${X}" width="198" height="120" fill="#c26a4a"/>`;
  for (const y of [18, 60, 102]) o += `<path d="M${X + 48} ${y}H260" stroke="#d9cfc4" stroke-width="5"/>`; o += `<path d="M150 18v42M205 60v42M110 60v42M190 0v18M130 102v18" stroke="#d9cfc4" stroke-width="5"/><rect x="${X}" width="48" height="120" fill="#e4e1da"/><path d="M${X} 0v120" stroke="#aeb3bb" stroke-width="2"/>`;
  if (d > 0) o += `<rect x="${X}" y="${Y - 12}" width="${d}" height="24" fill="#3a2a24"/>`;
  if (k === 0) o += `<path d="M${X + d - 170} ${Y - 11}h162l8 11l-8 11h-162z" fill="#9aa3af"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${X + d - 22 - i * 13} ${Y - 11}l-9 22" stroke="#606a78" stroke-width="3"/>`).join('');
  if (k >= 1) { const x = X - (k > 1 ? 0 : (1 - c) * 52), w = k === 2 ? 1 + c * 0.12 : k > 2 ? 1.12 : 1, h = 10.5 * w; if (k > 1 || c > 0) o += `<path d="M${x} ${Y - h}h138l8 ${h}l-8 ${h}h-138z" fill="#8b929c"/>` + Array.from({ length: 8 }, (_, i) => `<path d="M${x + 22 + i * 14} ${Y - h}l-7 ${-2.5 * w}v${2.5 * w}M${x + 22 + i * 14} ${Y + h}l-7 ${2.5 * w}v${-2.5 * w}" fill="#6b727d" stroke="#6b727d"/>`).join('') + `<path d="M${x} ${Y}h142" stroke="#5a616b" stroke-width="3"/>`; }
  if (k >= 2) { const s = k > 2 ? 1 : c, x = X - 30 - (1 - s) * 60; o += `<rect x="${X - 28}" y="8" width="28" height="104" rx="4" fill="#fff" stroke="#b4bbc6" stroke-width="2"/><path d="M${x} ${Y - 5}h150l12 5l-12 5h-150z" fill="#d7dce3" stroke="#7a8492"/>` + Array.from({ length: 13 }, (_, i) => `<path d="M${x + 14 + i * 10} ${Y - 6}l5 12" stroke="#7a8492" stroke-width="2.4"/>`).join('') + `<path d="M${x - 7} ${Y - 13}h7v26h-7q-4-13 0-26z" fill="#c3cad3" stroke="#7a8492"/>`; }
  return o + '</svg>';
}

// { title, kind: 'dome'|'bullet'|'ptz', m: {k, c}, lab, onDone, onClose }
export function openCamMount({ title, kind, m, lab, onDone, onClose }) {
  document.querySelector('.cm-ov')?.close?.(); if (!document.querySelector('#cm-css')) document.head.append(el('style', { id: 'cm-css' }, CSS)); if (document.pointerLockElement) document.exitPointerLock();
  m.k ||= 0; m.c ||= []; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = el('canvas', { 'aria-hidden': 'true' }), steps = el('ol', { class: 'cm-st' }), card = el('div', { class: 'cm-c' }), ring = el('button', { type: 'button', class: 'cm-t', 'aria-label': 'Bosib turing' }), cutN = el('span', { class: 'notr' }), cutB = el('div'), cut = el('div', { class: 'cm-cut' }, el('b', {}, el('span', {}, 'Devor kesimi'), cutN), cutB);
  const head = el('div', { class: 'cm-h' }, el('h3', {}, title), steps, el('button', { type: 'button', class: 'cm-x', 'aria-label': 'Yopish', onclick: () => close() }, '×')), ov = el('div', { class: 'cm-ov', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, cv, ring, cut, card, head); document.body.append(ov);

  // ---- sahna: devor z = 0 tekisligida, montajchi +z tomonda ----
  const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1.6, 0.02, 8); sc.background = new THREE.Color(0xd9dde3); sc.environment = studioEnv(ren); sc.environmentIntensity = 0.62;
  const sun = new THREE.DirectionalLight(0xfff6ea, 2.1); sun.position.set(-0.7, 1.1, 1.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -0.5, right: 0.5, top: 0.5, bottom: -0.5, near: 0.1, far: 4 }); sun.shadow.bias = -0.0004; sun.shadow.radius = 5; sc.add(sun, new THREE.HemisphereLight(0xffffff, 0xb9bec8, 0.5));
  const add = (g, geo, mat, x = 0, y = 0, z = 0, cast = true) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.castShadow = cast; q.receiveShadow = true; g.add(q); return q; }, cyl = (r1, r2, h, n = 24) => new THREE.CylinderGeometry(r1, r2, h, n).rotateX(Math.PI / 2);       // o'qi z bo'ylab
  const wall = add(sc, new THREE.PlaneGeometry(3.4, 2), std(0xe9e8e4, 0.92, 0, { bumpMap: plaster(), bumpScale: 0.9 }), 0, -0.6, 0, false); wall.name = 'wall';
  add(sc, new THREE.PlaneGeometry(3.4, 2).rotateX(Math.PI / 2), std(0xf6f6f4, 0.95), 0, 0.36, 1, false); add(sc, new THREE.BoxGeometry(3.4, 0.03, 0.022), std(0xffffff, 0.6), 0, 0.345, 0.011);
  const dark = new THREE.MeshBasicMaterial({ color: 0x17110f }), chip = std(0xb9b4ab, 1), soft = spot(), dustM = new THREE.MeshBasicMaterial({ map: soft, color: 0xb8795c, transparent: true, opacity: 0, depthWrite: false });
  const holes = HOLES.map(([x, y]) => { const g = new THREE.Group(); g.position.set(x, y, 0.0012); sc.add(g); add(g, new THREE.CircleGeometry(0.0043, 26), chip, 0, 0, 0, false); add(g, new THREE.CircleGeometry(0.0032, 26), dark, 0, 0, 0.0002, false); const s = add(sc, new THREE.PlaneGeometry(0.02, 0.09), dustM.clone(), x, y - 0.045, 0.0014, false); s.castShadow = false; return { g, s }; });
  const paper = new THREE.Group(); sc.add(paper); add(paper, new THREE.PlaneGeometry(0.13, 0.13), new THREE.MeshStandardMaterial({ map: template(), roughness: 0.95 }), 0, 0, 0.0008, false); for (const [x, a] of [[-0.06, 0.7], [0.06, -0.7]]) { const t = add(paper, new THREE.PlaneGeometry(0.034, 0.013), std(0x3f7fc9, 0.5, 0, { transparent: true, opacity: 0.8 }), x, 0.06, 0.0011, false); t.rotation.z = a; }
  // dyubel: qovurg'ali kulrang plastik, boshi devor bilan bir tekisda
  const dowelM = std(0x8b929c, 0.55), dowel = () => { const g = new THREE.Group(); add(g, cyl(0.0029, 0.0024, 0.035), dowelM, 0, 0, -0.0175); add(g, cyl(0.0041, 0.0041, 0.0012), dowelM, 0, 0, 0.0014); add(g, new THREE.CircleGeometry(0.0016, 18), dark, 0, 0, 0.0021, false); for (let i = 0; i < 6; i++) add(g, cyl(0.0033, 0.0029, 0.0028, 14), dowelM, 0, 0, -0.006 - i * 0.0045); sc.add(g); return g; }, dowels = HOLES.map(dowel);
  // vint: konus boshli, xoch o'yiqli
  const steel = std(0xc9ced6, 0.28, 0.9), slot = std(0x4a515c, 0.6, 0.5), screw = () => { const g = new THREE.Group(); add(g, cyl(0.0042, 0.0034, 0.0022), steel, 0, 0, 0.0008); add(g, cyl(0.0017, 0.0012, 0.034, 14), steel, 0, 0, -0.017); for (let i = 0; i < 11; i++) { const t = add(g, new THREE.TorusGeometry(0.0019, 0.00036, 6, 16), steel, 0, 0, -0.006 - i * 0.0025); t.rotation.x = 0.16; } add(g, new THREE.BoxGeometry(0.0046, 0.0009, 0.0006), slot, 0, 0, 0.002); add(g, new THREE.BoxGeometry(0.0009, 0.0046, 0.0006), slot, 0, 0, 0.002); sc.add(g); return g; }, screws = HOLES.map(screw);
  const base = camBase(false); base.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); sc.add(base); add(base, new THREE.CircleGeometry(0.0125, 32), dark, 0, 0, 0.0189, false); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5, t = add(base, new THREE.BoxGeometry(0.011, 0.0045, 0.0006), slot, Math.cos(a) * 0.021, Math.sin(a) * 0.021, 0.0189, false); t.rotation.z = a + Math.PI / 2; }
  const unit = cameraMesh(kind); unit.group.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); unit.aim(0, -0.12); sc.add(unit.group);
  for (const g of [base, unit.group]) g.traverse(o => { if (o.name === 'rim') o.visible = false; });       // uzoqdan ajratib turadigan kontur bu yerda kerak emas
  // chang zarralari
  const N = 90, dp = new Float32Array(N * 3).fill(9), dv = Array.from({ length: N }, () => V()), dl = new Float32Array(N), dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); const pts = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.0036, map: soft, color: 0xc9886a, transparent: true, depthWrite: false, opacity: 0.9 })); pts.frustumCulled = false; sc.add(pts); let di = 0;
  const puff = (x, y, n) => { for (let i = 0; i < n; i++) { const j = di++ % N; dp.set([x + (Math.random() - 0.5) * 0.004, y, 0.003], j * 3); dv[j].set((Math.random() - 0.5) * 0.12, Math.random() * 0.06, 0.05 + Math.random() * 0.14); dl[j] = 1.1; } };

  // ---- asboblar: uchi (bita) −z tomonga, devorga qaragan ----
  const bitM = std(0x8f98a5, 0.3, 0.9), flute = canvas(8, 32, g => { g.fillStyle = '#aab2bd'; g.fillRect(0, 0, 8, 32); g.fillStyle = '#4d5663'; g.beginPath(); g.moveTo(0, 0); g.lineTo(8, 16); g.lineTo(8, 26); g.lineTo(0, 10); g.fill(); }); flute.wrapS = flute.wrapT = THREE.RepeatWrapping; flute.repeat.set(2, 6);
  const mk = id => { const g = new THREE.Group(), body = toolMesh(id), bit = new THREE.Group(); g.add(body, bit); g.visible = false; sc.add(g); return { id, g, body, bit, tip: null, len: 0 }; }, T = { drill: mk('drill'), screwdriver: mk('screwdriver') };
  // model yuklangach uchining o'rni o'lchanadi: shurupovyortda patron uchi (+Y), otvertkada tig' uchi (−Z)
  function measure(t) {
    if (t.tip || !t.body.children.length) return !!t.tip; const p = V(), best = V(), d = t.id === 'drill' ? V(0, 1, 0) : V(0, 0, -1); let mx = -9; t.body.updateMatrixWorld(true); const inv = t.g.matrixWorld.clone().invert(), all = [];
    t.body.traverse(o => { if (!o.isMesh) return; o.castShadow = true; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); const s = p.dot(d); all.push([s, p.clone()]); if (s > mx) mx = s; } });
    let n = 0; for (const [s, q] of all) if (s > mx - 0.004) { best.add(q); n++; } best.divideScalar(n); best.addScaledVector(d, mx - best.dot(d)); t.tip = best;
    t.bit.position.copy(best); if (t.id === 'drill') t.bit.rotation.x = Math.PI / 2; return true;       // bit guruhining −z o'qi — oldinga
  }
  const drillBit = new THREE.Group(), hexBit = new THREE.Group(); add(drillBit, cyl(0.0029, 0.0029, 0.074, 20), std(0xffffff, 0.35, 0.75, { map: flute }), 0, 0, -0.037); add(drillBit, new THREE.ConeGeometry(0.0029, 0.005, 20).rotateX(-Math.PI / 2), bitM, 0, 0, -0.0765); add(hexBit, new THREE.CylinderGeometry(0.0032, 0.0032, 0.022, 6).rotateX(Math.PI / 2), bitM, 0, 0, -0.011); add(hexBit, cyl(0.0014, 0.0026, 0.01, 12), bitM, 0, 0, -0.026); T.drill.bit.add(drillBit, hexBit);
  // shurupovyort: korpusi +Y → devorga (−z), dastagi pastga; otvertka: tig'i −Z → devorga
  const M = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), QD = M(V(-1, 0, 0), V(0, 0, -1), V(0, -1, 0)), QS = new THREE.Quaternion();
  const hand = { R: new Hand('R'), L: new Hand('L') }; for (const s of ['R', 'L']) { sc.add(hand[s].root); hand[s].load(`models/hands/${s === 'R' ? 'right' : 'left'}.glb`, 0x23262c, 0x24324f).catch(() => { }); }
  // qo'lni asbobga moslash: mushtning barmoq/o'q yo'nalishlari dunyodagi shu ikki yo'nalishga buriladi
  const fit = (h, finger, axis) => { const k = h.root.quaternion.clone(), p = h.root.position.clone(); h.root.quaternion.identity(); h.root.position.set(0, 0, 0); const f = h.gripFrame(); h.root.quaternion.copy(k); h.root.position.copy(p); const b = (a, c) => M(a, c, V().crossVectors(a, c)); return b(finger.clone().normalize(), axis.clone().normalize()).multiply(b(f.finger, f.axis).invert()); };

  // ---- holat ----
  const S = { down: false, a: 0, at: V(0.03, -0.03, 0), view: 0, t: 0, spin: 0, intro: m.k ? 1 : 0, box: m.k > 2 ? 1 : 0, peel: m.k ? 1 : 0, tool: null, snd: 0, end: 0, fin: false, tap: 0 }, eye = V(-0.3, 0.12, 0.62), look = V(0, 0, 0.03);
  const step = () => CAM_STEPS[m.k], cur = () => { const n = step() ? step().n : 0; for (let i = 0; i < n; i++) if ((m.c[i] || 0) < 1) return i; return -1; };
  const belt = () => (lab.st.belt || []), toolNow = () => { const f = step() && step().tool; if (!f) return null; if (S.tool && f.includes(S.tool) && belt().includes(S.tool)) return S.tool; return f.find(t => t === lab.tool && belt().includes(t)) || f.find(t => belt().includes(t)) || null; };
  const RATE = () => m.k === 0 ? 1.7 : m.k === 1 ? 1.0 : m.k === 2 ? (toolNow() === 'screwdriver' ? 2.6 : 1.2) : 1.9;
  let alive = true, tick = 0, last = performance.now();

  function draw() {
    if (!step()) return; const s = step(), i = cur(), t = toolNow(), miss = s.tool && !t;
    steps.replaceChildren(...CAM_STEPS.map((q, j) => el('li', { class: j < m.k ? 'ok' : j === m.k ? 'cur' : '', ...(j === m.k ? { 'aria-current': 'step' } : {}) }, el('span', {}, q.b))));
    const hold = el('button', { type: 'button', class: 'cm-b cm-hold' }, el('span', {}, 'Bosib turing'), el('kbd', { class: 'notr' }, 'E')); bind(hold);
    card.replaceChildren(el('p', { 'aria-live': 'polite' }, miss ? 'Bu ish uchun shurupovyort kerak' : s.say[Math.max(0, i)]), el('small', {}, s.tip), el('div', { class: 'cm-r' },
      !miss && s.tool && s.tool.length > 1 && belt().filter(x => s.tool.includes(x)).length > 1 ? el('div', { class: 'cm-tools' }, ...s.tool.filter(x => belt().includes(x)).map(x => el('button', { type: 'button', class: 'cm-b' + (x === t ? ' on' : ''), 'aria-pressed': String(x === t), onclick: () => { S.tool = x; sfx.click(); draw(); } }, el('img', { src: toolById(x).img, alt: '' }), el('span', {}, toolById(x).name)))) : null,
      miss ? el('button', { type: 'button', class: 'cm-b cm-hold cm-get', onclick: () => { lab.giveTool(s.tool[0]); sfx.click(); draw(); } }, el('span', {}, 'Asboblar qutisidan olish')) : hold, el('button', { type: 'button', class: 'cm-b', onclick: () => close() }, 'Keyinroq')));
    ov.classList.toggle('wait', !!miss); paint(true);
  }
  let cutK = '';
  function paint(force) {
    const i = Math.max(0, cur()), c = Math.min(1, m.c[i] || 0), key = m.k + ':' + i + ':' + Math.round(c * 50); ov.style.setProperty('--k', c); if (!force && key === cutK) return; cutK = key; cut.style.display = m.k > 2 ? 'none' : ''; if (m.k > 2) return;
    cutB.innerHTML = cutSvg(m.k, c); cutN.textContent = `${Math.round((m.k === 0 || m.k === 2 ? c : c) * 38)} / 38 mm`;
  }
  const bind = b => { const on = e => { e.preventDefault(); if (e.pointerId !== undefined) try { b.setPointerCapture(e.pointerId); } catch { /* sinovdagi sun'iy bosish */ } down(true); }, off = () => down(false); b.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off); b.addEventListener('contextmenu', e => e.preventDefault()); };
  function down(v) { if (S.fin || S.end) v = false; if (v && step() && step().tool && !toolNow()) v = false; S.down = v; ov.classList.toggle('down', v); }
  function part(i) {           // bitta teshik, dyubel yoki vint tugadi
    m.c[i] = 1; S.rest = performance.now() + 260; if (m.k === 1) sfx.place(); else sfx.snap(); if (cur() < 0) { m.k++; m.c = []; S.down = false; ov.classList.remove('down'); if (m.k >= CAM_STEPS.length) { S.end = performance.now(); ov.classList.add('wait'); sfx.success(); steps.lastChild.className = 'ok'; card.replaceChildren(el('p', {}, "Kamera devorda mahkam turibdi"), el('small', { style: 'margin-bottom:0' }, 'Endi unga PoE kabelini ulaymiz.')); return; } sfx.success(); }
    draw();
  }
  const K = e => { if (e.type === 'keydown' && e.code === 'Escape') { e.stopPropagation(); e.preventDefault(); return close(); } if (['KeyE', 'Space', 'Enter'].includes(e.code) && !(e.target.closest && e.target.closest('.cm-ov button:not(.cm-hold):not(.cm-t)') && e.code !== 'KeyE')) { if (e.target.closest && e.target.closest('.cm-get')) { if (e.type === 'keydown') e.stopPropagation(); return; } e.preventDefault(); if (e.type === 'keyup') down(false); else if (!e.repeat) down(true); } e.stopPropagation(); };
  const blur = () => down(false); addEventListener('keydown', K, true); addEventListener('keyup', K, true); addEventListener('blur', blur); bind(ring);

  // ---- kadr ----
  const lp = (a, b, k) => a + (b - a) * k, sm = k => k * k * (3 - 2 * k), tmp = V();
  function frame(dt) {
    S.t += dt; const k = m.k, i = cur(), H = HOLES[Math.max(0, i)] || HOLES[0], now = performance.now(), e = n => 1 - Math.exp(-dt * n), tl = T[toolNow()], busy = now < (S.rest || 0);
    S.peel = Math.min(1, S.peel + (k > 0 ? dt * 1.6 : 0)); S.box = Math.min(1, S.box + (k >= 2 ? dt * 1.8 : 0)); S.intro = Math.min(1, S.intro + dt * 1.4);
    // asbob uchi yoki qo'ldagi buyum: avval nishon qarshisiga keladi, keyin bosilganda oldinga yuradi
    const goal = k < 3 ? H : [0, 0]; S.at.x = lp(S.at.x, goal[0], e(S.a < 0.15 ? 9 : 0)); S.at.y = lp(S.at.y, goal[1], e(S.a < 0.15 ? 9 : 0)); const near = Math.hypot(S.at.x - goal[0], S.at.y - goal[1]) < 0.0022, ready = near && !busy && S.intro >= 1 && (k !== 2 || S.box >= 1);
    S.a = S.down && ready && i >= 0 ? Math.min(1, S.a + dt * 5) : Math.max(0, S.a - dt * 4.5); const c = i >= 0 ? m.c[i] || 0 : 1, work = S.down && S.a >= 1 && i >= 0;
    if (work) {
      const v = Math.min(1, c + dt / RATE()); m.c[i] = v; S.spin += dt * (k === 0 ? 46 : tl && tl.id === 'screwdriver' ? 9 : 26);
      if (now > S.snd) { S.snd = now + (k === 1 ? 210 : k === 2 && tl.id === 'screwdriver' ? 340 : k === 3 ? 420 : 190); if (k === 0) sfx.servo(0.26); else if (k === 2) tl.id === 'screwdriver' ? sfx.click() : sfx.servo(0.22); else sfx.click(); if (k === 1) S.tap = 1; } if (k === 0) puff(H[0], H[1], 2); if (v >= 1) part(i);
    } else if (S.down && S.a > 0.2 && k === 0) S.spin += dt * 46;
    S.tap = Math.max(0, S.tap - dt * 9); const C = j => k > 0 ? 1 : Math.min(1, m.c[j] || 0), hover = 0.055 * (1 - sm(S.a)), jig = work && !calm && k === 0 ? (Math.random() - 0.5) * 0.0007 : 0;
    // teshik, qog'oz, dyubel, quti, vint
    paper.visible = S.peel < 1; paper.position.set(0, -0.26 * S.peel * S.peel, 0.05 * S.peel); paper.rotation.x = -0.9 * S.peel; paper.children.forEach(q => { q.material.transparent = true; q.material.opacity = (q === paper.children[0] ? 1 : 0.8) * (1 - S.peel); });
    holes.forEach((h, j) => { const v = C(j); h.g.visible = v > 0.02 && k < 2; h.g.scale.setScalar(Math.min(1, 0.4 + v * 3)); h.s.material.opacity = Math.min(0.55, v * 0.6) * (k > 1 ? Math.max(0, 1 - S.box) : 1); });
    dowels.forEach((d, j) => { const done = k > 1 || (k === 1 && (m.c[j] || 0) >= 1), on = k === 1 && j === i; d.visible = k >= 1 && k < 3 && (done || on) && S.box < 1; if (done) d.position.set(...HOLES[j], 0); else if (on) d.position.set(S.at.x, S.at.y, 0.04 * (1 - sm(S.a)) + 0.034 * (1 - c) + 0.0022 * S.tap); });
    base.visible = k >= 2; const b = 1 - sm(S.box); base.position.set(0.02 * b, -0.05 * b, 0.16 * b);
    let tipZ = 0; if (k === 0) tipZ = hover - DEEP * c * sm(S.a); else if (k === 2) tipZ = FACE + 0.0022 + 0.032 * (1 - c) + hover * 0.8;
    screws.forEach((q, j) => { const done = k > 2 || (k === 2 && (m.c[j] || 0) >= 1), on = k === 2 && j === i && S.box > 0.6; q.visible = done || on; if (done) { q.position.set(...HOLES[j], FACE); } else if (on) { q.position.set(S.at.x, S.at.y, c > 0 ? FACE + 0.032 * (1 - c) : tipZ - 0.0022); q.rotation.z = -S.spin; } });
    // kamera: devorga yaqinlashadi (c < 0,5), so'ng burab qulflanadi
    unit.group.visible = k >= 3; if (k >= 3) { const v = k > 3 ? 1 : c, z = sm(Math.min(1, v / 0.5)), w = sm(Math.max(0, (v - 0.5) / 0.5)); unit.group.position.set(S.at.x * (1 - z), -0.012 * (1 - z), 0.0185 + 0.085 * (1 - z) + 0.02 * (1 - sm(S.a)) * (v < 0.02 ? 1 : 0)); unit.group.rotation.z = 0.8 * (1 - w); }
    // asbob
    for (const q of Object.values(T)) q.g.visible = false; if (tl && k < 3 && measure(tl) && i >= 0) { drillBit.visible = k === 0; hexBit.visible = k === 2; const off = tl.id === 'drill' ? (k === 0 ? 0.079 : 0.031) : 0; tl.g.visible = true; tl.g.quaternion.copy(tl.id === 'drill' ? QD : QS); if (tl.id === 'screwdriver') tl.g.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -S.spin)); tmp.copy(tl.tip).applyQuaternion(tl.g.quaternion); tl.g.position.set(S.at.x + jig, S.at.y + jig, tipZ + off).sub(tmp); tl.bit.rotation.z = tl.id === 'drill' ? 0 : 0; drillBit.rotation.z = hexBit.rotation.z = -S.spin; }
    // qo'llar
    const R = hand.R, L = hand.L, shR = V(0.5, -0.5, 0.75), shL = V(-0.25, -0.7, 0.6); if (R.ready) {
      R.root.visible = !S.fin; if (S.end || (step() && step().tool && !tl)) { R.goal = null; R.setPose('relax'); }
      else if (k === 1) { R.setPose('pinch'); R.goal = { pt: tmp.set(S.at.x + 0.003, S.at.y, (i >= 0 ? dowels[i].position.z : 0) + 0.006).clone(), key: 'pinch', quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0.75, -0.7, 'YXZ')) }; }
      else if (k === 3) { R.setPose('relax'); const g = unit.group.position, a = unit.group.rotation.z; R.goal = { pt: V(g.x, g.y + (kind === 'bullet' ? 0 : -0.012), g.z + (kind === 'bullet' ? 0.115 : 0.13)), key: 'grip', quat: fit(R, V(-0.72, 0.62, 0).applyAxisAngle(V(0, 0, 1), a - 0.2), V(0, 0, -1)) }; }
      else if (tl && tl.g.visible) { R.setPose('grip'); R.goal = { pt: tl.g.position.clone(), key: 'grip', quat: tl.id === 'drill' ? fit(R, V(-0.25, 0, -1), V(0, 1, 0)) : fit(R, V(-0.8, 0.6, 0).applyAxisAngle(V(0, 0, 1), calm ? 0 : -Math.sin(S.spin * 0.7) * 0.5), V(0, 0, -1)) }; if (tl.id === 'drill') { const f = V(-0.25, 0, -1).normalize(), up = V(0, 1, 0); R.goal.quat = fit(R, f, up); } }
      R.update(dt, V(0.3, -0.34, 0.42), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4, 0.4, -0.4, 'YXZ')), shR); }
    if (L.ready) { const on = k === 2 && !S.end; L.root.visible = L.root.position.y > -0.5 || on; L.setPose('pinch'); L.goal = on ? { pt: V(base.position.x - 0.006, base.position.y - 0.047, base.position.z + 0.01), key: 'pinch', quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(1.15, -0.3, 0.25, 'YXZ')) } : null; L.update(dt, V(-0.2, -0.75, 0.4), new THREE.Quaternion().setFromEuler(new THREE.Euler(1.1, -0.2, 0.2, 'YXZ')), shL); }
    // chang
    for (let j = 0; j < N; j++) if (dl[j] > 0) { dl[j] -= dt; dv[j].y -= dt * 0.9; dv[j].multiplyScalar(1 - dt * 1.5); dp[j * 3] += dv[j].x * dt; dp[j * 3 + 1] += dv[j].y * dt; dp[j * 3 + 2] = Math.max(0.002, dp[j * 3 + 2] + dv[j].z * dt); if (dl[j] <= 0) dp[j * 3] = 9; } dg.attributes.position.needsUpdate = true;
    // kadr: o'lcham, kamera nuqtasi (tor ekranda uzoqroq), nishon halqasi
    const w = ov.clientWidth, h = ov.clientHeight, pr = ren.getPixelRatio(); if (cv.width !== Math.floor(w * pr) || cv.height !== Math.floor(h * pr)) { ren.setSize(w, h, false); cam.aspect = w / h; }
    const tall = cam.aspect < 0.9, low = h < 520 && !tall, far = tall ? 1.3 : low ? 0.82 : 1, P = k >= 3 ? (S.end ? V(-0.44, 0.1, 0.62) : V(-0.4, 0.13, 0.6)) : k === 1 ? V(-0.24, 0.1, 0.44) : V(-0.33, 0.13, 0.46), L0 = k >= 3 ? V(0.02, 0, 0.07) : k === 1 ? V(0.01, 0, 0.02) : V(0.03, -0.005, 0.045);
    const q = calm ? 1 : e(3.2); eye.lerp(P.multiplyScalar(far), q); look.lerp(L0, q); cam.position.copy(eye); cam.lookAt(look); const cy = card.offsetHeight + 34, top = head.offsetHeight; low ? cam.setViewOffset(w, h, w * 0.18, -top / 2, w, h) : cam.setViewOffset(w, h, tall ? 0 : 0, (cy - top) / 2, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    if (i >= 0) { const g = k === 3 ? unit.group.position.clone().add(V(0, 0, 0.02)) : V(H[0], H[1], k === 2 ? FACE : 0); g.project(cam); ring.style.left = ((g.x + 1) / 2 * w).toFixed(1) + 'px'; ring.style.top = ((1 - g.y) / 2 * h).toFixed(1) + 'px'; } ring.style.display = i >= 0 && k < 3 ? '' : 'none';
    paint(); ren.render(sc, cam);
    if (S.end && now - S.end > 1500 && !S.fin) { S.fin = true; close(true); onDone && onDone(); }
  }
  const loop = () => { if (!alive) return; const id = ++tick, go = () => { if (id !== tick || !alive) return; tick++; const n = performance.now(), dt = Math.min(0.1, (n - last) / 1000); last = n; try { frame(dt); } catch (e) { console.error(e); alive = false; close(); return; } loop(); }; requestAnimationFrame(go); setTimeout(go, 70); };
  function close(done) {
    if (!ov.isConnected) return; if (S.end && !S.fin) { S.fin = true; done = true; onDone && onDone(); } alive = false; removeEventListener('keydown', K, true); removeEventListener('keyup', K, true); removeEventListener('blur', blur);
    for (const t of Object.values(T)) t.body.clear();      // asbob modellari umumiy keshda: ular o'chirilmaydi
    sc.traverse(o => { if (o.geometry) o.geometry.dispose(); }); ren.dispose(); ren.forceContextLoss?.(); ov.remove(); if (!done) onClose && onClose();
  }
  ov.close = () => close(); draw(); ring.focus({ preventScroll: true }); loop(); return { S, m, close, ov, sc, cam, T, hand };
}
