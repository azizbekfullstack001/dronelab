// VR laboratoriya: fizika xonasi — pol, devorlar, derazalar, shkaflar. doska, onlayn ekran. Ish joylari (sxema stoli, ta'mirlash burchagi) alohida quriladi.
import * as THREE from 'three';
import { snow, onWinter, calm } from '../common/season.js';
import { placeArcha } from '../common/archa.js';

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

  // ---- Osiyo Xalqaro Universiteti: logotip va nom (devorlarda) ----
  const logoTex = new THREE.TextureLoader().load('img/oxu-logo.webp'); logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 8;
  const logoMat = new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, alphaTest: 0.05, roughness: 0.5 });
  const flat = (w, h, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const nameTex = canvasTex(2048, 256, (q, w, h) => {
    q.clearRect(0, 0, w, h); q.fillStyle = '#1f3a5f'; q.textAlign = 'center'; q.textBaseline = 'middle';
    q.font = '800 124px "Segoe UI", Arial'; q.fillText('OSIYO XALQARO UNIVERSITETI', w / 2, h * 0.42);
    q.fillStyle = '#6b7f95'; q.font = '600 54px "Segoe UI", Arial'; q.fillText('Virtual fizika va elektronika laboratoriyasi', w / 2, h * 0.82);
  });
  const nameMat = new THREE.MeshBasicMaterial({ map: nameTex, transparent: true, toneMapped: false });
  // orqa devor: eshik tepasidagi uzun yozuv (doska va ekran ustida) va ikki chetda logotip
  flat(5.6, 0.7, nameMat, 0.4, 2.86, -D / 2 + 0.056); flat(0.62 * 0.77, 0.62, logoMat, -2.75, 2.86, -D / 2 + 0.056); flat(0.62 * 0.77, 0.62, logoMat, 3.55, 2.86, -D / 2 + 0.056);
  // chap devor: shkaflar ustida
  flat(5.6, 0.7, nameMat, -W / 2 + 0.056, 2.66, 0, Math.PI / 2); flat(0.62 * 0.77, 0.62, logoMat, -W / 2 + 0.056, 2.66, -3.4, Math.PI / 2); flat(0.62 * 0.77, 0.62, logoMat, -W / 2 + 0.056, 2.66, 3.4, Math.PI / 2);
  // o'ng devor: derazalar orasidagi bo'sh joylarda katta logotip
  for (const z of [-1.2, 1.2]) flat(0.78 * 0.77, 0.78, logoMat, W / 2 - 0.056, 1.75, z, -Math.PI / 2);
  // qish: derazalar ortida qor yog'adi, burchakda archa
  const sm = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 p; uniform float t;
      float fl(vec2 q, float k, float s) { q *= k; q.y += t * s * k; q.x += sin(t * 0.4 + floor(q.y) * 1.7) * 0.2; vec2 id = floor(q), f = fract(q) - 0.5; float r = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453); f -= (vec2(r, fract(r * 57.31)) - 0.5) * 0.7; return step(0.4, fract(r * 91.7)) * (1.0 - smoothstep(0.05, 0.12, length(f))); }
      void main() { vec3 d = normalize(p - cameraPosition); vec2 q = d.zy / max(abs(d.x), 0.06); float hill = 0.02 + 0.05 * sin(q.x * 2.1) + 0.025 * sin(q.x * 5.3 + 1.0); vec3 c = mix(vec3(0.86, 0.9, 0.95), vec3(0.62, 0.72, 0.84), smoothstep(0.0, 0.7, q.y)); c = mix(c, mix(vec3(0.95, 0.97, 1.0), vec3(0.8, 0.87, 0.95), smoothstep(0.0, 0.5, hill - q.y)), 1.0 - smoothstep(hill - 0.004, hill + 0.004, q.y));
        c += vec3(0.4) * min(1.0, fl(q, 5.0, 0.16) + 0.8 * fl(q + 3.1, 10.0, 0.11) + 0.6 * fl(q + 7.7, 19.0, 0.08)); gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
  const views = [-2.4, 0, 2.4].map(z => { const o = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.5), sm); o.position.set(W / 2 - 0.072, 1.75, z); o.rotation.y = -Math.PI / 2; g.add(o); return o; }), show = () => { for (const o of views) o.visible = snow(); }; show(); onWinter(show);
  const archa = placeArcha(scene, { h: 2.0, x: W / 2 - 0.8, z: D / 2 - 0.72, ry: 0.8 }); let was = 0; scene.onBeforeRender = () => { const n = performance.now(), dt = Math.min(0.1, (n - was) / 1000); was = n; archa(dt); if (!calm()) sm.uniforms.t.value += dt; };
  // yorug'lik
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc8cfc6, 1.0));
  const sun = new THREE.DirectionalLight(0xfff6e8, 2.0); sun.position.set(4, 7, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 20 }); sun.shadow.bias = -0.0004; scene.add(sun);
  const desk = new THREE.SpotLight(0xffffff, 22, 3.2, 0.7, 0.5, 1.5); desk.position.set(0.1, 2.5, 0.9); desk.target.position.set(-0.1, 0.88, 0.3); desk.castShadow = true; desk.shadow.mapSize.set(1024, 1024); desk.shadow.bias = -0.0002; scene.add(desk, desk.target);
  return { group: g, screen, wbMesh: wb, scrMesh: scr };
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
