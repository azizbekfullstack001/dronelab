// VR laboratoriya: fizika xonasi — pol, devorlar, derazalar, shkaflar, stollar, doska, onlayn ekran, Nyuton beshigi, ossillograf.
import * as THREE from 'three';

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const box = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const cyl = (g, r, h, m, x, y, z, seg = 24, r2 = r) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { cv }; return t; }

export const ROOM = { W: 10, D: 8, H: 3.2 };
export const TABLE = { x: 0, z: 0.4, w: 1.6, d: 0.8, h: 0.76 };
export const BENCH = { x: -0.07, z: 0.56 };   // sxema markazi (stol ustida)
export const TRAY = { x: 0.2, z: 0.57 };      // qismlar tovoqchasi

export function buildRoom(scene) {
  const g = new THREE.Group(); scene.add(g);
  const { W, D, H } = ROOM;
  // pol: vinil plitkalar
  const floorTex = canvasTex(1024, 1024, (q) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const c = 205 + ((i + j) % 2) * 12 + Math.random() * 6; q.fillStyle = `rgb(${c},${c + 2},${c - 2})`; q.fillRect(i * 128, j * 128, 128, 128); q.strokeStyle = 'rgba(0,0,0,.08)'; q.strokeRect(i * 128, j * 128, 128, 128); } });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(W / 2, D / 2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(0xffffff, { map: floorTex, roughness: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const wallM = std(0xeef0ec, { roughness: 0.9 });
  box(g, W, H, 0.1, wallM, 0, H / 2, -D / 2); box(g, 0.1, H, D, wallM, -W / 2, H / 2, 0); box(g, 0.1, H, D, wallM, W / 2, H / 2, 0);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(0xf7f7f5)); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; g.add(ceil);
  box(g, W, 0.12, 0.04, std(0x8a9a92), 0, 0.06, -D / 2 + 0.07); // plintus
  // shiftdagi yorug'lik panellari
  const lampM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.2 });
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) box(g, 1.2, 0.03, 0.6, lampM, i * 3, H - 0.02, j * 2.4).castShadow = false;
  // derazalar (o'ng devor)
  const glassM = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, emissive: 0xbfdfff, emissiveIntensity: 0.9 });
  for (const z of [-2.4, 0, 2.4]) { box(g, 0.02, 1.5, 1.6, glassM, W / 2 - 0.06, 1.75, z).castShadow = false; box(g, 0.06, 1.6, 0.06, std(0xffffff), W / 2 - 0.08, 1.75, z); box(g, 0.06, 0.06, 1.7, std(0xffffff), W / 2 - 0.08, 1.75, z); for (let k = 0; k < 9; k++) box(g, 0.03, 0.025, 1.6, std(0xf2f2f2), W / 2 - 0.12, 1.08 + k * 0.17, z); }
  // shkaflar (chap devor) — shisha eshikli, javonlarda asboblar
  const wood = std(0xb08455, { roughness: 0.6 }), shelfM = std(0xd9c2a0), glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, roughness: 0.05, transparent: true, opacity: 0.25 });
  const binCols = [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0x8b5cf6, 0x06b6d4];
  for (let c = 0; c < 4; c++) {
    const z = -2.7 + c * 1.25, x = -W / 2 + 0.3;
    const cab = new THREE.Group(); cab.position.set(x, 0, z); g.add(cab);
    box(cab, 0.5, 2.1, 0.04, wood, 0, 1.05, -0.58); box(cab, 0.5, 2.1, 0.04, wood, 0, 1.05, 0.58); box(cab, 0.04, 2.1, 1.2, wood, -0.23, 1.05, 0); box(cab, 0.5, 0.04, 1.2, wood, 0, 2.1, 0);
    for (let s = 0; s < 5; s++) {
      const y = 0.05 + s * 0.45; box(cab, 0.46, 0.03, 1.14, shelfM, 0, y, 0);
      if (s > 0) for (let b = 0; b < 4; b++) { const m = std(binCols[(c + s + b) % 6], { roughness: 0.4 }); box(cab, 0.3, 0.14, 0.24, m, -0.02, y + 0.085, -0.42 + b * 0.28); box(cab, 0.002, 0.05, 0.12, std(0xffffff), 0.13, y + 0.1, -0.42 + b * 0.28); }
    }
    box(cab, 0.02, 2.0, 0.56, glass, 0.25, 1.05, -0.29).castShadow = false; box(cab, 0.02, 2.0, 0.56, glass, 0.25, 1.05, 0.29).castShadow = false;
    box(cab, 0.03, 0.18, 0.02, std(0xc0c6cc, { metalness: 0.9, roughness: 0.2 }), 0.27, 1.1, -0.03);
  }
  // doska (orqa devor, chap)
  const board = canvasTex(1024, 512, (q) => { q.fillStyle = '#fbfbf9'; q.fillRect(0, 0, 1024, 512); q.fillStyle = '#1f3f9a'; q.font = 'bold 54px Segoe UI'; q.fillText('Om qonuni:  I = U / R', 60, 110); q.fillStyle = '#b91c1c'; q.font = 'bold 44px Segoe UI'; q.fillText('P = U · I        τ = R · C', 60, 200); q.fillStyle = '#111'; q.font = '36px Segoe UI'; q.fillText('LED: R = (5 V − 2 V) / 0.015 A ≈ 200 Ω', 60, 290); q.strokeStyle = '#1f3f9a'; q.lineWidth = 5; q.beginPath(); q.moveTo(620, 420); for (let x = 0; x < 340; x++) q.lineTo(620 + x, 420 - 120 * (1 - Math.exp(-x / 70))); q.stroke(); q.fillStyle = '#555'; q.font = '28px Segoe UI'; q.fillText('kondensator zaryadlanishi', 600, 470); });
  const wb = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), std(0xffffff, { map: board, roughness: 0.35 })); wb.position.set(-2.9, 1.65, -D / 2 + 0.066); g.add(wb);
  box(g, 2.7, 1.4, 0.03, std(0xb8bec4, { metalness: 0.6 }), -2.9, 1.65, -D / 2 + 0.045);
  // onlayn ekran (orqa devor, markaz)
  const screen = canvasTex(1280, 720, () => {});
  box(g, 2.5, 1.45, 0.06, std(0x111214, { roughness: 0.3 }), 0.6, 1.75, -D / 2 + 0.08);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.35), new THREE.MeshBasicMaterial({ map: screen, toneMapped: false })); scr.position.set(0.6, 1.75, -D / 2 + 0.115); g.add(scr);
  // stollar
  const tableTop = std(0xe9e6df, { roughness: 0.45 }), steel = std(0x8d959c, { metalness: 0.7, roughness: 0.35 });
  const mkTable = (x, z, main = false) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t);
    box(t, TABLE.w, 0.04, TABLE.d, tableTop, 0, TABLE.h - 0.02, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(t, 0.05, TABLE.h - 0.04, 0.05, steel, sx * (TABLE.w / 2 - 0.06), (TABLE.h - 0.04) / 2, sz * (TABLE.d / 2 - 0.06));
    box(t, TABLE.w - 0.12, 0.05, 0.03, steel, 0, 0.2, -TABLE.d / 2 + 0.06);
    // taburetka
    const st = new THREE.Group(); st.position.set(0, 0, TABLE.d / 2 + 0.22); t.add(st);
    cyl(st, 0.19, 0.05, std(0x2b2f36, { roughness: 0.6 }), 0, 0.6, 0); cyl(st, 0.025, 0.58, steel, 0, 0.3, 0); cyl(st, 0.24, 0.03, steel, 0, 0.02, 0, 24, 0.24);
    if (!main) { box(t, 0.5, 0.008, 0.35, std(0x2f7a55), -0.2, TABLE.h + 0.004, 0); box(t, 0.18, 0.12, 0.12, std(0x2f3540), 0.3, TABLE.h + 0.06, -0.15); }
    return t;
  };
  const mainT = null;
  for (const [x, z] of [[-2.6, 0.6], [2.6, 0.6], [-2.6, 2.6], [2.6, 2.6]]) mkTable(x, z);
  const lapScr = canvasTex(8, 8, () => {});
  // ossillograf va quvvat bloki (qo'shni stolda) — fizika muhiti
  const osc = new THREE.Group(); osc.position.set(-2.8, TABLE.h, 0.45); g.add(osc);
  box(osc, 0.36, 0.2, 0.22, std(0x2b3036), 0, 0.1, 0);
  const oscTex = canvasTex(256, 160, () => {}); const oscScr = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.13), new THREE.MeshBasicMaterial({ map: oscTex, toneMapped: false })); oscScr.position.set(-0.06, 0.11, 0.111); osc.add(oscScr);
  for (let i = 0; i < 6; i++) cyl(osc, 0.012, 0.015, std(0xd1d5db), 0.1 + (i % 2) * 0.04, 0.06 + Math.floor(i / 2) * 0.05, 0.115, 16).rotation.x = Math.PI / 2;
  // Nyuton beshigi
  const cradle = new THREE.Group(); cradle.position.set(2.4, TABLE.h, 0.5); g.add(cradle);
  box(cradle, 0.3, 0.015, 0.16, std(0x1f2937), 0, 0.008, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(cradle, 0.004, 0.22, steel, sx * 0.13, 0.12, sz * 0.06, 8);
  for (const sz of [-1, 1]) { const bar = cyl(cradle, 0.004, 0.27, steel, 0, 0.23, sz * 0.06, 8); bar.rotation.z = Math.PI / 2; }
  const balls = [];
  for (let i = 0; i < 5; i++) { const piv = new THREE.Group(); piv.position.set(-0.08 + i * 0.04, 0.23, 0); cradle.add(piv); const s = new THREE.Mesh(new THREE.SphereGeometry(0.019, 24, 16), std(0xd7dbe0, { metalness: 1, roughness: 0.15 })); s.position.y = -0.17; s.castShadow = true; piv.add(s); for (const sz of [-1, 1]) { const th = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.18, 4), std(0xeeeeee)); th.position.set(0, -0.085, sz * 0.03); th.rotation.x = -sz * 0.33; piv.add(th); } balls.push(piv); }
  // yorug'lik
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc8cfc6, 1.0));
  const sun = new THREE.DirectionalLight(0xfff6e8, 2.0); sun.position.set(4, 7, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 20 }); sun.shadow.bias = -0.0004; scene.add(sun);
  const desk = new THREE.SpotLight(0xffffff, 22, 3.2, 0.7, 0.5, 1.5); desk.position.set(0.1, 2.5, 0.9); desk.target.position.set(-0.1, 0.88, 0.3); desk.castShadow = true; desk.shadow.mapSize.set(1024, 1024); desk.shadow.bias = -0.0002; scene.add(desk, desk.target);
  return { group: g, screen, lapScr, oscTex, balls, mainTable: mainT, wbMesh: wb, scrMesh: scr };
}

// onlayn ekran va noutbuk ekranlarini chizish
export function drawScreen(tex, d) {
  const cv = tex.userData.cv, q = cv.getContext('2d'), W = cv.width, H = cv.height;
  const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f1f2e'); g.addColorStop(1, '#0a141e'); q.fillStyle = g; q.fillRect(0, 0, W, H);
  q.fillStyle = '#f2b705'; q.fillRect(0, 0, W, 86);
  q.fillStyle = '#1d2421'; q.font = 'bold 40px Bahnschrift, Segoe UI'; q.fillText('VIRTUAL FIZIKA LABORATORIYASI', 36, 57);
  q.fillStyle = '#e5484d'; q.beginPath(); q.arc(W - 260, 43, 11, 0, 7); q.fill(); q.fillStyle = '#1d2421'; q.font = 'bold 30px Segoe UI'; q.fillText(`ONLAYN · ${d.online} talaba`, W - 240, 54);
  q.fillStyle = '#e3ebe6'; q.font = 'bold 34px Segoe UI'; q.fillText(d.title, 36, 140);
  q.fillStyle = '#8fb3a5'; q.font = '24px Segoe UI'; q.fillText(d.subtitle, 36, 178);
  // qadamlar
  const steps = d.steps.slice(Math.max(0, d.cur - 6), Math.max(0, d.cur - 6) + 11);
  let y = 230;
  steps.forEach(s => { q.fillStyle = s.done ? '#52c41a' : s.now ? '#f2b705' : '#5d6f68'; q.beginPath(); q.arc(52, y - 9, 11, 0, 7); q.fill(); q.fillStyle = s.now ? '#fff' : s.done ? '#b7d9c6' : '#7f928a'; q.font = (s.now ? 'bold ' : '') + '26px Segoe UI'; q.fillText((s.done ? '✓ ' : '') + s.text, 76, y); y += 42; });
  // jonli ma'lumot
  q.fillStyle = '#18303f'; q.fillRect(W * 0.55, 120, W * 0.45 - 36, H - 156);
  q.fillStyle = '#f2b705'; q.font = 'bold 26px Segoe UI'; q.fillText(d.simOn ? '▶ SIMULYATSIYA ISHLAYAPTI' : '⏸ Simulyatsiya kutilmoqda', W * 0.55 + 20, 160);
  q.fillStyle = '#b7eb8f'; q.font = '22px Consolas, monospace';
  (d.serial || []).slice(-12).forEach((l, i) => q.fillText(l.slice(0, 40), W * 0.55 + 20, 205 + i * 32));
  q.fillStyle = '#5d6f68'; q.font = '20px Segoe UI'; q.fillText('Talaba VR ko\'zoynakda — barcha harakatlar real vaqtda', 36, H - 28);
  tex.needsUpdate = true;
}
export function drawLaptop(tex, code, status) {
  const cv = tex.userData.cv, q = cv.getContext('2d'), W = cv.width, H = cv.height;
  q.fillStyle = '#1e2422'; q.fillRect(0, 0, W, H); q.fillStyle = '#0f7fa6'; q.fillRect(0, 0, W, 48);
  q.fillStyle = '#fff'; q.font = 'bold 26px Segoe UI'; q.fillText('Arduino IDE — sketch.ino', 18, 33);
  q.font = '22px Consolas, monospace';
  (code || '').split('\n').slice(0, 21).forEach((l, i) => { q.fillStyle = /^\s*\/\//.test(l) ? '#6a9955' : /#define|#include/.test(l) ? '#c586c0' : '#e3ebe6'; q.fillText(l.slice(0, 64), 18, 82 + i * 26); });
  q.fillStyle = '#19201d'; q.fillRect(0, H - 46, W, 46); q.fillStyle = '#b7eb8f'; q.font = 'bold 22px Segoe UI'; q.fillText(status, 18, H - 16);
  tex.needsUpdate = true;
}
export function drawOsc(tex, t) {
  const cv = tex.userData.cv, q = cv.getContext('2d'); q.fillStyle = '#05140c'; q.fillRect(0, 0, 256, 160);
  q.strokeStyle = 'rgba(80,200,120,.25)'; for (let i = 0; i <= 256; i += 32) { q.beginPath(); q.moveTo(i, 0); q.lineTo(i, 160); q.stroke(); } for (let i = 0; i <= 160; i += 32) { q.beginPath(); q.moveTo(0, i); q.lineTo(256, i); q.stroke(); }
  q.strokeStyle = '#4dff8a'; q.lineWidth = 2.5; q.beginPath(); for (let x = 0; x < 256; x++) q.lineTo(x, 80 - 50 * Math.sin(x / 18 + t * 4)); q.stroke();
  tex.needsUpdate = true;
}
