// 215-xona jihozi va bezagi: skanerlangan modellar (Poly Haven, CC0), pol belgilari, shkaf yoritgichi,
// shuningdek "keyingi qadam" yo'riqnomasi (ekrandagi panel + 3D ko'rsatkich).
import * as THREE from 'three';
import { loadGLBScene } from '../vrlab/glb.js';
import { el } from '../common/ui.js';
import { t, addRaw } from '../common/i18n.js';
import { DATA } from '../common/i18n-rooms.js';

addRaw(DATA);      // lavhalar kanvasda chizilishidan oldin lug'at tayyor bo'lsin

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cache = new Map();
// modelni bir marta yuklab, har safar nusxasini beradi
export function model(name) {
  if (!cache.has(name)) cache.set(name, loadGLBScene('models/tools/' + name + '.glb').then(r => { r.root.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.metalness = Math.min(0.6, o.material.metalness + 0.2); } }); return r.root; }));
  return cache.get(name).then(r => r.clone(true));
}
export function place(scene, name, { pos, ry = 0, s = 1, fallback }) {
  const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g); if (fallback) g.add(fallback);
  model(name).then(m => { if (fallback) g.remove(fallback); g.add(m); }).catch(() => { /* model yuklanmasa oddiy shakl qoladi */ });
  return g;
}
const canvasTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const draw = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); f(g, w, h); tx.needsUpdate = true; }; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; draw(); return { tx, draw }; };
const NAVY = '#16224a', AMBER = '#f5b71f', F = 'Archivo, "Segoe UI", sans-serif';
export const STATIONS = { tools: { n: 1, p: V(6.95, 0, 2.95), name: 'Asboblar' }, shop: { n: 2, p: V(5.0, 0, 2.85), name: "Do'kon" }, rack: { n: 3, p: V(6.95, 0, 2.05), name: 'Shkaf' }, cable: { n: 4, p: V(4.15, 0, -1.5), name: 'Kabel' } };

export function dressServerRoom(scene, world, rackX, rackZ) {
  // pol: ish zonasi chegarasi va bekat raqamlari
  const zone = canvasTex(512, 768, (g, w, h) => {
    const b = 22; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.rect(b, b, w - 2 * b, h - 2 * b); g.clip('evenodd'); g.fillStyle = AMBER; g.fillRect(0, 0, w, h); g.strokeStyle = '#20242b'; g.lineWidth = 17; for (let i = -h; i < w + h; i += 48) { g.beginPath(); g.moveTo(i, -10); g.lineTo(i + h, h); g.stroke(); } g.restore();
  });
  const flat = (w, d, tx, x, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, 0.008, z); m.renderOrder = 1; scene.add(m); return m; };
  flat(1.0, 1.5, zone.tx, rackX - 0.62, rackZ);
  for (const s of Object.values(STATIONS)) {
    const c = canvasTex(512, 192, (g, w, h) => { g.fillStyle = NAVY; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill(); g.fillStyle = AMBER; g.beginPath(); g.arc(96, 96, 62, 0, 7); g.fill(); g.fillStyle = NAVY; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 88px ${F}`; g.fillText(String(s.n), 96, 102); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `800 58px ${F}`; g.fillText(t(s.name), 182, 100, w - 200); });
    flat(0.62, 0.2325, c.tx, s.p.x, s.p.z + (s === STATIONS.cable ? 0 : 0.18), s === STATIONS.rack ? -Math.PI / 2 : s === STATIONS.cable ? Math.PI / 2 : Math.PI);
  }
  // shkaf ustidagi lavha
  const top = canvasTex(1400, 260, (g, w, h) => { g.fillStyle = NAVY; g.fillRect(0, 0, w, h); g.fillStyle = AMBER; g.fillRect(0, h - 14, w, 14); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = `900 92px ${F}`; g.fillText(t('Server xonasini noldan quring'), 60, 96, w - 120); g.fillStyle = '#b9c7f2'; g.font = `600 46px ${F}`; g.fillText(t("Tanlang · o'rnating · ulang · sozlang"), 60, 186, w - 120); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.483), new THREE.MeshBasicMaterial({ map: top.tx })); sg.position.set(8.87, 2.52, rackZ + 0.15); sg.rotation.y = -Math.PI / 2; scene.add(sg);
  // kuzatuv kamerasi
  place(scene, 'security_camera_01', { pos: V(8.6, 2.35, -4.15), ry: -Math.PI * 0.8 });
}

// shkaf ichidagi LED yo'laklar
export function rackLights(frame, H) { const m = new THREE.MeshBasicMaterial({ color: 0xdfe9ff }); for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.008, H - 0.16, 0.006), m); b.position.set(s * 0.285, H / 2, 0.006); frame.add(b); } const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.006, 0.02), m); t2.position.set(0, H - 0.035, -0.03); frame.add(t2); }

// do'kon monitoridagi ekran: katalogning haqiqiy panellari
export function shopScreen(srcs) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 576; const g = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  g.fillStyle = '#eef1f6'; g.fillRect(0, 0, 1024, 576); g.fillStyle = NAVY; g.fillRect(0, 0, 1024, 92); g.fillStyle = '#fff'; g.font = `900 44px ${F}`; g.fillText(t("Do'kon"), 36, 61); g.fillStyle = AMBER; g.font = `700 26px ${F}`; g.textAlign = 'right'; g.fillText(t('Server xonasi jihozlari'), 988, 58); g.textAlign = 'left'; tx.needsUpdate = true;
  srcs.forEach((s, i) => { const im = new Image(); im.onload = () => { const y = 124 + i * 112, w = 944, h = Math.min(84, w * im.height / im.width); g.drawImage(im, 40, y, h * im.width / im.height, h); g.fillStyle = '#c9d2de'; g.fillRect(40, y + 98, 944, 2); tx.needsUpdate = true; }; im.src = s; });
  return new THREE.MeshBasicMaterial({ map: tx, toneMapped: false });
}

// ---------------- yo'riqnoma ----------------
const CSS = `
.bg-hud { position: fixed; z-index: 24; left: 50%; top: 66px; transform: translateX(-50%); width: min(560px, calc(100vw - 32px)); display: none; font-family: Archivo, system-ui, sans-serif; color: #fff; background: rgba(18,28,62,.93); border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(10,16,40,.35); }
.bg-hud.on { display: block; } .bg-pips { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 3px; padding: 10px 14px 0; }
.bg-pips i { font-style: normal; font-size: 11px; font-weight: 600; color: #93a3d6; border-top: 4px solid #3a4a86; padding-top: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .bg-pips i.ok { border-color: #4cc38a; color: #a9e5c8; } .bg-pips i.cur { border-color: #f5b71f; color: #fff; }
.bg-now { display: flex; gap: 12px; align-items: center; padding: 8px 14px 12px; } .bg-now b { flex: 1; font-size: 15px; line-height: 1.35; font-weight: 700; } .bg-now span { font-weight: 500; color: #c3cdf0; display: block; font-size: 13px; }
.bg-now button { flex: none; border: 0; background: rgba(255,255,255,.12); color: #fff; width: 30px; height: 30px; border-radius: 8px; font-size: 16px; cursor: pointer; }
.bg-hud.min .bg-pips, .bg-hud.min .bg-now span { display: none; } .bg-hud.min { width: auto; max-width: calc(100vw - 32px); } .bg-hud.min .bg-now { padding: 6px 6px 6px 12px; } .bg-hud.min .bg-now b { font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 860px), (pointer: coarse) { .bg-hud { top: 172px; } .bg-pips i { font-size: 0; padding: 0; } .bg-now b { font-size: 13.5px; } .bg-now span { font-size: 12px; } }
@media (max-height: 520px) and (orientation: landscape) { .bg-hud { top: 54px; width: min(400px, calc(100vw - 430px)); left: 46%; } .bg-now { padding: 5px 10px 8px; } }
`;
export class Guide {
  constructor(scene, labels) {
    const s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
    this.pips = labels.map(x => el('i', {}, x)); this.txt = el('b', {}); this.min = false; this.key = '';
    this.root = el('div', { class: 'bg-hud', role: 'status' }, el('div', { class: 'bg-pips' }, ...this.pips), el('div', { class: 'bg-now' }, this.txt, el('button', { type: 'button', 'aria-label': "Yo'riqnomani yig'ish", onclick: e => { this.min = !this.min; this.root.classList.toggle('min', this.min); e.currentTarget.textContent = this.min ? '+' : '–'; } }, '–')));
    document.body.append(this.root);
    const g = this.mark = new THREE.Group(); g.visible = false; scene.add(g);
    const m = new THREE.MeshBasicMaterial({ color: 0xf5b71f }), cone = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 4), m); cone.rotation.x = Math.PI; this.cone = cone; g.add(cone);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.31, 40), new THREE.MeshBasicMaterial({ color: 0xf5b71f, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; this.ring = ring; g.add(ring);
  }
  // st: { i, title, sub, at: Vector3 (tepa nuqta), foot: Vector3 }
  set(st, visible) {
    this.root.classList.toggle('on', !!(st && visible)); this.mark.visible = !!(st && st.at); if (!st) return;
    const k = st.i + '|' + st.title + '|' + (st.sub || ''); if (k !== this.key) { this.key = k; this.pips.forEach((p, i) => { p.className = i < st.i ? 'ok' : i === st.i ? 'cur' : ''; }); this.txt.replaceChildren(st.title, st.sub ? el('span', {}, st.sub) : ''); }
    if (st.at) { const s = performance.now() / 1000; this.cone.position.set(st.at.x, st.at.y + 0.06 * Math.sin(s * 3.2), st.at.z); this.cone.rotation.y = s * 1.6; this.ring.position.set(st.foot.x, 0.012, st.foot.z); const q = (s * 0.8) % 1; this.ring.scale.setScalar(0.75 + q * 0.5); this.ring.material.opacity = 0.85 * (1 - q); }
  }
}
