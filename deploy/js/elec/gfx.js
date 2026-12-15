// Grafika yordamchilari: protsedura teksturalar, PBR materiallar, yumaloq qirrali bloklar, muhit yoritgichi.
import * as THREE from 'three';
export { THREE };

let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
export function tex(c, { rep, srgb = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.repeat.set(rep[0], rep[1]); return t;
}
function speckle(c, w, h, amt, light = 0.5) {
  const d = c.getImageData(0, 0, w, h), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const n = (rnd() - light) * amt; a[i] += n; a[i + 1] += n; a[i + 2] += n; }
  c.putImageData(d, 0, 0);
}

// Gisht devor: 1.0 m x 0.56 m (4 ustun, 4 qator, 25x14 sm). Rangli va balandlik (bump) kartalari.
export function brickMaps() {
  const cols = 6, rows = 6, W = 1536, H = 864, bw = W / cols, bh = H / rows;
  const patches = []; for (let i = 0; i < 7; i++) patches.push([rnd() * W, rnd() * H, 90 + rnd() * 170, 60 + rnd() * 110]);
  const color = cv(W, H, (c) => {
    c.fillStyle = '#7d776c'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${rnd() > 0.5 ? '210,204,190' : '60,56,50'},${rnd() * 0.35})`; c.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1 + rnd() * 3); }
    for (let r = 0; r < rows; r++) for (let k = -1; k <= cols; k++) {
      const x = k * bw + (r % 2 ? bw / 2 : 0), y = r * bh, t = rnd();
      const R = 160 + t * 30, G = 92 + t * 22, B = 76 + t * 18;
      c.fillStyle = `rgb(${R | 0},${G | 0},${B | 0})`; c.fillRect(x + 5, y + 5, bw - 10, bh - 10);
      const g = c.createLinearGradient(0, y, 0, y + bh); g.addColorStop(0, 'rgba(255,200,150,.10)'); g.addColorStop(1, 'rgba(60,20,10,.2)'); c.fillStyle = g; c.fillRect(x + 5, y + 5, bw - 10, bh - 10);
      for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(${rnd() > 0.5 ? '255,210,170' : '70,25,15'},${rnd() * 0.12})`; c.fillRect(x + 7 + rnd() * (bw - 16), y + 7 + rnd() * (bh - 16), 1 + rnd() * 6, 1 + rnd() * 2); }
    }
    // suvoq/qorishma dog'lari va chang
    for (const [px, py, pw, ph] of patches) { c.save(); c.globalAlpha = 0.85; c.fillStyle = '#a39d92'; c.beginPath(); for (let a = 0; a < 14; a++) { const ang = a / 14 * 6.283, rr = 0.75 + rnd() * 0.4; const X = px + Math.cos(ang) * pw * rr, Y = py + Math.sin(ang) * ph * rr; a ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); c.fill(); c.globalAlpha = 0.5; for (let i = 0; i < 500; i++) { c.fillStyle = rnd() > 0.5 ? '#d6d0c4' : '#6f695f'; c.fillRect(px + (rnd() - 0.5) * pw * 1.6, py + (rnd() - 0.5) * ph * 1.6, 2 + rnd() * 5, 2 + rnd() * 3); } c.restore(); }
    for (let i = 0; i < 24; i++) { const x = rnd() * W, g = c.createLinearGradient(0, 0, 0, H); c.fillStyle = `rgba(30,22,16,${0.05 + rnd() * 0.07})`; c.fillRect(x, rnd() * H * 0.4, 3 + rnd() * 14, 80 + rnd() * 380); }
    speckle(c, W, H, 24);
  });
  const bump = cv(W, H, (c) => {
    c.fillStyle = '#222'; c.fillRect(0, 0, W, H);
    for (let r = 0; r < rows; r++) for (let k = -1; k <= cols; k++) {
      const x = k * bw + (r % 2 ? bw / 2 : 0), y = r * bh; c.fillStyle = '#c8c8c8'; c.fillRect(x + 5, y + 5, bw - 10, bh - 10);
      for (let i = 0; i < 220; i++) { const l = rnd() > 0.5 ? 255 : 0; c.fillStyle = `rgba(${l},${l},${l},.2)`; c.fillRect(x + 7 + rnd() * (bw - 16), y + 7 + rnd() * (bh - 16), 1 + rnd() * 4, 1 + rnd() * 3); }
    }
    for (const [px, py, pw, ph] of patches) { c.fillStyle = 'rgba(170,170,170,.9)'; c.beginPath(); c.ellipse(px, py, pw, ph, 0, 0, 7); c.fill(); }
    speckle(c, W, H, 40);
  });
  return { map: tex(color, { rep: [1, 1] }), bump: tex(bump, { srgb: false }), tileW: cols * 0.25, tileH: rows * 0.14 };
}
export function concreteMaps(rep = [1, 1], tone = 150, lines = false) {
  const S = 512, color = cv(S, S, (c) => {
    c.fillStyle = `rgb(${tone},${tone - 4},${tone - 10})`; c.fillRect(0, 0, S, S);
    for (let i = 0; i < 260; i++) { const lv = rnd() > 0.5 ? 255 : 0; c.fillStyle = `rgba(${lv},${lv},${lv},${rnd() * 0.06})`; c.beginPath(); c.arc(rnd() * S, rnd() * S, 6 + rnd() * 50, 0, 7); c.fill(); }
    if (lines) { c.strokeStyle = 'rgba(40,40,40,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, S / 2); c.lineTo(S, S / 2); c.stroke(); }
    speckle(c, S, S, 38);
  });
  const bump = cv(S, S, (c) => { c.fillStyle = '#808080'; c.fillRect(0, 0, S, S); speckle(c, S, S, 90); });
  return { map: tex(color, { rep }), bump: tex(bump, { rep, srgb: false }) };
}
export function stripeTex(col1, col2, n = 16, w = 64) { // gofra quvur / sim qatlami uchun
  const t = tex(cv(w, 8 * n, (c, W, H) => { for (let i = 0; i < n * 2; i++) { c.fillStyle = i % 2 ? col1 : col2; c.fillRect(0, i * H / (n * 2), W, H / (n * 2)); } }), { aniso: 4 });
  return t;
}
export function labelTex(w, h, fn) { const t = tex(cv(w, h, fn), { aniso: 8 }); return t; }

export const M = {
  plastic: new THREE.MeshStandardMaterial({ color: 0xe6e2d6, roughness: 0.42, metalness: 0 }),
  plasticDark: new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.5 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf3f2ee, roughness: 0.38 }),
  black: new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.55 }),
  orange: new THREE.MeshStandardMaterial({ color: 0xcf611d, roughness: 0.6 }),
  grey: new THREE.MeshStandardMaterial({ color: 0x8b9096, roughness: 0.55 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xc4c8cc, roughness: 0.3, metalness: 0.95 }),
  zinc: new THREE.MeshStandardMaterial({ color: 0xaeb4ba, roughness: 0.42, metalness: 0.9 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc8a24a, roughness: 0.35, metalness: 0.9 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xc27a48, roughness: 0.3, metalness: 0.9 }),
  red: new THREE.MeshStandardMaterial({ color: 0xc8191f, roughness: 0.5 }),
  green: new THREE.MeshStandardMaterial({ color: 0x1fa447, roughness: 0.5 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.5 }),
  blue: new THREE.MeshStandardMaterial({ color: 0x1f5fd0, roughness: 0.5 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x25282c, roughness: 0.9 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x9c6b3e, roughness: 0.7 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0.0, transparent: true, opacity: 0.32 })
};
export const wireMat = (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.45, metalness: 0 });
export const CORE = { L: 0x7a4624, N: 0x2a62d8, PE: 0xc9d400, SH: 0xeceae4, BK: 0x17181b };

// Yumaloq qirrali blok (w x h x d), markazda, old tomoni +z.
const _rb = new Map();
export function rbox(w, h, d, r = 0.002, bev = 0.0012) {
  const key = [w, h, d, r, bev].join();
  if (_rb.has(key)) return _rb.get(key);
  const ww = w - 2 * bev, hh = h - 2 * bev, s = new THREE.Shape(); r = Math.max(0.0001, Math.min(r, ww / 2 - 1e-4, hh / 2 - 1e-4));
  const x = -ww / 2, y = -hh / 2;
  s.moveTo(x + r, y); s.lineTo(x + ww - r, y); s.quadraticCurveTo(x + ww, y, x + ww, y + r); s.lineTo(x + ww, y + hh - r);
  s.quadraticCurveTo(x + ww, y + hh, x + ww - r, y + hh); s.lineTo(x + r, y + hh); s.quadraticCurveTo(x, y + hh, x, y + hh - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.0002, d - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 3 });
  g.translate(0, 0, -(d - 2 * bev) / 2); _rb.set(key, g); return g;
}
export function mesh(geo, mat, x = 0, y = 0, z = 0, cast = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; return m; }
export function cyl(r, h, mat, x = 0, y = 0, z = 0, axis = 'z', seg = 20) {
  const m = mesh(new THREE.CylinderGeometry(r, r, h, seg), mat, x, y, z);
  if (axis === 'z') m.rotation.x = Math.PI / 2; else if (axis === 'x') m.rotation.z = Math.PI / 2; return m;
}

// Xona muhitini aks ettirish (PBR metall va plastik uchun)
export function buildEnv(renderer) {
  const sc = new THREE.Scene();
  const g = new THREE.SphereGeometry(10, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 p; void main(){ float h=p.y; vec3 floorC=vec3(.32,.30,.28), mid=vec3(.62,.58,.54), top=vec3(.78,.80,.84); vec3 c = h<0.? mix(mid,floorC,min(1.,-h*2.)) : mix(mid,top,min(1.,h*1.5)); float win = smoothstep(.55,.9,dot(p,normalize(vec3(.5,.45,-.6)))); c += vec3(2.4,2.2,1.9)*win; gl_FragColor=vec4(c,1.); }'
  });
  sc.add(new THREE.Mesh(g, m));
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(sc, 0.02); pm.dispose(); return rt.texture;
}
