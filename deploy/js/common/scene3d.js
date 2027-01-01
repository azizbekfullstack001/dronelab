import * as THREE from 'three';
import { placeArcha } from './archa.js';
import { OrbitControls } from '../../vendor/three/addons/OrbitControls.js';

export function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  return r;
}

export function fitRenderer(renderer, camera) {
  const c = renderer.domElement;
  const w = c.clientWidth, h = c.clientHeight;
  if (c.width !== Math.floor(w * renderer.getPixelRatio()) || c.height !== Math.floor(h * renderer.getPixelRatio())) {
    renderer.setSize(w, h, false);
  }
  if (camera.aspect !== w / h) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
}

// Ish stoli sahnasi: yashil kesish gilamchasi, setka, yorug'lik
export function workbenchScene({ size = 0.6, color = 0x2f7d5b, bg = 0xeef1ee } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.Fog(bg, size * 4, size * 10);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.4);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(size, size * 2, size * 0.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const s = size * 1.2;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.01, far: size * 6 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  // gilamcha
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
  const g = cv.getContext('2d');
  g.fillStyle = '#' + color.toString(16).padStart(6, '0'); g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1;
  for (let i = 0; i <= 1024; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2;
  for (let i = 0; i <= 1024; i += 160) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.Mesh(new THREE.BoxGeometry(size * 2, size * 0.02, size * 1.4), [
    new THREE.MeshStandardMaterial({ color: 0x24624a }), new THREE.MeshStandardMaterial({ color: 0x24624a }),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: 0x24624a }),
    new THREE.MeshStandardMaterial({ color: 0x24624a }), new THREE.MeshStandardMaterial({ color: 0x24624a })
  ]);
  mat.position.y = -size * 0.01; mat.receiveShadow = true;
  scene.add(mat);
  const floor = new THREE.GridHelper(size * 12, 60, 0xc9d1cc, 0xdde3df);
  floor.position.y = -size * 0.021;
  scene.add(floor);
  // bayramda: stol chetidagi kichkina archa
  const archa = placeArcha(scene, { h: size * 0.62, x: -size * 1.24, y: -size * 0.02, z: -size * 0.66, ry: 0.4 }); let was = 0; scene.onBeforeRender = () => { const n = performance.now(); archa(Math.min(0.1, (n - was) / 1000)); was = n; };
  return { scene, sun };
}

export function orbit(camera, dom, target = new THREE.Vector3()) {
  const c = new OrbitControls(camera, dom);
  c.target.copy(target); c.enableDamping = true; c.dampingFactor = 0.08;
  c.maxPolarAngle = Math.PI * 0.49;
  return c;
}

// Matnli yorliq (sprite)
export function label(text, { color = '#0b1220', bg = 'rgba(255,255,255,0.92)', size = 0.03 } = {}) {
  const cv = document.createElement('canvas');
  const g = cv.getContext('2d');
  g.font = '600 44px Segoe UI, sans-serif';
  const w = g.measureText(text).width + 40;
  cv.width = w; cv.height = 72;
  g.font = '600 44px Segoe UI, sans-serif';
  g.fillStyle = bg; roundRect(g, 0, 0, w, 72, 16); g.fill();
  g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, 20, 38);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(size * w / 72, size, 1);
  sp.renderOrder = 10;
  return sp;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// Matnli tekstura (yorliqlar, bortlar uchun)
export function textTexture(lines, { w = 256, h = 128, bg = '#222', fg = '#fff', font = 'bold 28px Segoe UI' } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  const arr = Array.isArray(lines) ? lines : [lines];
  arr.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (arr.length - 1) / 2) * 34));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Ghost (qayerga qo'yish kerakligini ko'rsatuvchi shaffof nusxa)
export function ghostify(obj, color = 0x38bdf8) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false });
  obj.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = false; } });
  obj.userData.ghostMat = m;
  return obj;
}

export function easeOutBack(t) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
export function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

// oddiy tween menejeri
export class Tweens {
  constructor() { this.list = []; }
  add(dur, fn, done) { return new Promise(res => this.list.push({ t: 0, dur, fn, done: () => { done && done(); res(); } })); }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const w = this.list[i]; w.t += dt;
      const k = Math.min(1, w.t / w.dur);
      w.fn(k);
      if (k >= 1) { this.list.splice(i, 1); w.done(); }
    }
  }
}
