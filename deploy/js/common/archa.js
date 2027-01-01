// Yangi yil archasi (three.js): ninali shoxlar, qor, shisha sharlar, LED chiroqlar, yulduz va sovg'alar. Hammasi kodda yasaladi, fayl yuklanmaydi.
// Asosiy sahifadagi rasmi (img/archa.webp) ham shundan olingan: tools/archa-rasm.js.
import * as THREE from 'three';
import { LEDS, lit, fest, onWinter, calm } from './season.js';

const TAU = Math.PI * 2, GA = 2.399963;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// bitta shoxcha: o'rtada novda, ikki yonida yon novdalar va qalin ninalar; ikkinchi nusxada ustida qor
function twig(snowy, seed) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), R = rng(seed); g.lineCap = 'round';
  const needles = (x0, y0, x1, y1, len) => { const n = Math.hypot(x1 - x0, y1 - y0) / 2.6, a = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i < n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; for (const s of [-1, 1]) { const b = a + s * (.55 + R() * .5), l = len * (.65 + R() * .5) * (1 - k * .35), v = R(); g.strokeStyle = `rgb(${18 + v * 38 | 0},${58 + v * 62 | 0},${34 + v * 34 | 0})`; g.lineWidth = 2.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke(); } } };
  const side = []; for (let i = 0; i < 9; i++) { const x = 40 + i * 48; for (const s of [-1, 1]) { const l = (1 - i / 10) * 108 + 18; side.push([x, 128, x + l * .72, 128 + s * l * .92]); } }
  g.strokeStyle = '#4b3423'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 128); g.lineTo(470, 128); g.stroke(); g.lineWidth = 3;
  for (const q of side) { g.strokeStyle = '#4b3423'; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.stroke(); needles(...q, 24); } needles(0, 128, 500, 128, 28);
  if (snowy) for (const q of [...side, [30, 128, 470, 128]]) { const n = 9; for (let i = 0; i < n; i++) { const k = (i + R()) / n, x = q[0] + (q[2] - q[0]) * k, y = q[1] + (q[3] - q[1]) * k, r = 5 + R() * 8; g.fillStyle = `rgba(${232 + R() * 20 | 0},${240 + R() * 14 | 0},252,${.75 + R() * .25})`; g.beginPath(); g.ellipse(x, y, r * 1.5, r * .8, Math.atan2(q[3] - q[1], q[2] - q[0]), 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
let kit = null;
const kits = () => kit ||= { a: twig(false, 7), b: twig(true, 11), glow: glowTex() };
const widthAt = (k, R) => R * (1 - k) ** .92 * (.86 + .14 * Math.cos(k * 9 * TAU)) + R * .035;      // k: 0 — pastki shox, 1 — uchi; qavat-qavat

// h — balandligi (m); lite — kuchsiz kompyuter uchun kamroq shox; gifts — tagidagi sovg'alar
export function buildArcha({ h = 2.1, lite = false, gifts = true, snow = true, seed = 5 } = {}) {
  const g = new THREE.Group(), K = kits(), Rn = rng(seed), R = h * .31, y0 = h * .13, H = h * .82, d = new THREE.Object3D(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(h * .006, h * .024, h * .94, 8), std(0x4a3526)); trunk.position.y = h * .47; g.add(trunk);
  const core = new THREE.Mesh(new THREE.ConeGeometry(R * .62, H * .92, 14), std(0x16351f, { roughness: 1 })); core.position.y = y0 + H * .47; g.add(core);
  // shoxlar: har biri ikki tekislik (yuqoridan ham, yondan ham to'q ko'rinadi)
  const N = lite ? 560 : 1200, TOP = lite ? 26 : 48, quad = new THREE.PlaneGeometry(1, .5); quad.rotateX(-Math.PI / 2); quad.translate(.5, 0, 0);
  const mats = [K.a, K.b].map(map => new THREE.MeshStandardMaterial({ map, alphaTest: .42, side: THREE.DoubleSide, roughness: .95 })), lots = [[], []];
  for (let i = 0; i < N; i++) {
    const top = i >= N - TOP, k = top ? .84 + .17 * (i - N + TOP) / TOP : 1 - Math.sqrt(1 - (i + .5) / (N - TOP) * .985), a = i * GA + Rn() * .5, r = widthAt(k, R), y = y0 + k * H + (Rn() - .5) * h * .03, L = Math.max(h * .045, r * (.55 + Rn() * .35)), droop = top ? -.35 - (k - .84) * 5.5 : .34 - k * .62 + (Rn() - .5) * .3;
    X.set(Math.cos(a) * Math.cos(droop), -Math.sin(droop), Math.sin(a) * Math.cos(droop)); Y.set(0, 1, 0); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); const roll = (Rn() - .5) * 1.5; Y.applyAxisAngle(X, roll); Z.applyAxisAngle(X, roll);
    const s = r - L * (.86 + Rn() * .1), px = Math.cos(a) * s, pz = Math.sin(a) * s; M.makeBasis(X.clone().multiplyScalar(L), Y.clone().multiplyScalar(L), Z.clone().multiplyScalar(L)); M.setPosition(px, y, pz); lots[snow && Math.abs(roll) < .55 && Rn() < .62 ? 1 : 0].push(M.clone());
  }
  lots.forEach((l, j) => { if (!l.length) return; const m = new THREE.InstancedMesh(quad, mats[j], l.length); l.forEach((q, i) => { m.setMatrixAt(i, q); const v = .8 + Rn() * .35; m.setColorAt(i, new THREE.Color(v, v, v)); }); m.computeBoundingSphere(); g.add(m); });
  // shisha sharlar
  const nb = lite ? 22 : 34, balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 120, specular: 0xffffff }), nb), pal = [0xb3121d, 0xd7a021, 0xb3121d, 0x1c4fa8, 0xe9edf2];
  for (let i = 0; i < nb; i++) { const k = .03 + .84 * (1 - Math.sqrt(1 - (i + .5) / nb)), a = i * GA * 1.7 + 1, r = widthAt(k, R) * 1.0; d.position.set(Math.cos(a) * r, y0 + k * H - h * .018, Math.sin(a) * r); d.scale.setScalar(h * (.017 + .009 * (1 - k))); d.updateMatrix(); balls.setMatrixAt(i, d.matrix); balls.setColorAt(i, new THREE.Color(pal[i % pal.length])); } g.add(balls);
  // LED lar: archani o'rab chiqqan bitta sim bo'ylab
  const n = lite ? 70 : 120, bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(h * .0046, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), n), P = new Float32Array(n * 3), C = new Float32Array(n * 3), cols = LEDS.map(c => new THREE.Color(c)); d.scale.setScalar(1);
  for (let i = 0; i < n; i++) { const k = .02 + .93 * (1 - Math.sqrt(1 - (i + .5) / n)), a = k * 8.5 * TAU, r = widthAt(k, R) * 1.03; d.position.set(Math.cos(a) * r, y0 + k * H + Math.sin(i * 1.9) * h * .008, Math.sin(a) * r); d.updateMatrix(); bulbs.setMatrixAt(i, d.matrix); P.set([d.position.x, d.position.y, d.position.z], i * 3); } g.add(bulbs);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(P, 3)); pg.setAttribute('color', new THREE.BufferAttribute(C, 3));
  const halo = new THREE.Points(pg, new THREE.PointsMaterial({ map: K.glow, size: h * .085, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); g.add(halo);
  // yulduz
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = (i % 2 ? .42 : 1) * h * .048; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const sg = new THREE.ExtrudeGeometry(sh, { depth: h * .006, bevelEnabled: true, bevelThickness: h * .008, bevelSize: h * .004, bevelSegments: 1 }); sg.translate(0, 0, -h * .003); const star = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0xffc83a, emissive: 0xff9d00, emissiveIntensity: .75, metalness: .5, roughness: .3 })); star.position.y = h * 1.0; g.add(star);
  const sgl = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.glow, color: 0xffc860, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55, toneMapped: false })); sgl.position.copy(star.position); sgl.scale.setScalar(h * .3); g.add(sgl);
  // qorli taglik va sovg'alar
  const mound = new THREE.Mesh(new THREE.SphereGeometry(R * 1.02, 28, 10, 0, TAU, 0, Math.PI / 2), std(0xf1f6fc, { roughness: 1 })); mound.scale.y = .13; g.add(mound);
  if (gifts) for (const [a, r, w, hh, c, b] of [[.9, .82, .12, .085, 0xa31621, 0xf0d28a], [2.0, .9, .09, .12, 0x16456e, 0xe8edf3], [-.2, .86, .1, .07, 0xe7dfcf, 0xa31621], [3.4, .84, .11, .09, 0x1d5c3d, 0xf0d28a]]) {
    const q = new THREE.Group(), W = w * h, T = hh * h, rb = std(b, { roughness: .4 }), bx = (x, y, z, m, py) => { const e = new THREE.Mesh(new THREE.BoxGeometry(x, y, z), m); e.position.y = py; e.castShadow = true; q.add(e); }; bx(W, T, W, std(c, { roughness: .55 }), T / 2); bx(W * 1.02, T * 1.01, W * .16, rb, T / 2); bx(W * .16, T * 1.01, W * 1.02, rb, T / 2);
    for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(W * .13, W * .035, 6, 14), rb); l.position.set(s * W * .12, T + W * .08, 0); l.rotation.z = s * .7; l.scale.y = .7; q.add(l); } q.position.set(Math.cos(a) * r * R, h * .012, Math.sin(a) * r * R); q.rotation.y = a * 1.7; g.add(q);
  }
  let step = -1; const c = new THREE.Color(), set = t => { for (let i = 0; i < n; i++) { const v = lit(i, t); c.copy(cols[i % cols.length]); bulbs.setColorAt(i, d.userData.c = new THREE.Color().copy(c).multiplyScalar(.35 + .65 * v)); C[i * 3] = c.r * v; C[i * 3 + 1] = c.g * v; C[i * 3 + 2] = c.b * v; } bulbs.instanceColor.needsUpdate = true; pg.attributes.color.needsUpdate = true; };
  set(0);
  Object.assign(g.userData, { P, n, halo, bulbs, starGlow: sgl, tick(t) { const s = Math.floor(t * 10); if (s !== step) { step = s; set(t); } } });
  return g;
}

// 3D qor: parchalar kamera atrofidagi qutida aylanib tushadi, hisobi videokartada (protsessorga yuk yo'q)
export function snowfall({ n = 700, box = [40, 24, 40], size = .09, speed = 1.7, wind = .7 } = {}) {
  const p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = Math.random(); p[i * 3 + 1] = Math.random(); p[i * 3 + 2] = Math.random(); s[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1)); const B = new THREE.Vector3(...box);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, B: { value: B }, sz: { value: size }, v: { value: speed }, w: { value: wind }, ph: { value: 800 } },
    vertexShader: 'attribute float s; uniform float t, sz, v, w, ph; uniform vec3 B; varying float a; void main(){ vec3 q = position * B; q.y -= t * v * (0.6 + s * 0.8); q.x += t * w * (0.5 + s) + sin(t * (0.6 + s) + s * 40.0) * 0.35; q.z += cos(t * 0.7 + s * 60.0) * 0.3; q = mod(q - cameraPosition, B) - B * 0.5; float d = length(q); a = smoothstep(0.4, 1.6, d) * (1.0 - smoothstep(B.x * 0.36, B.x * 0.5, d)); if (q.y + cameraPosition.y < 0.0) a = 0.0; vec4 c = viewMatrix * vec4(q + cameraPosition, 1.0); gl_Position = projectionMatrix * c; gl_PointSize = clamp(ph * sz * (0.6 + s * 0.7) / -c.z, 1.0, 26.0); }',
    fragmentShader: 'varying float a; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(1.0, 1.0, 1.0, a * 0.9 * (1.0 - smoothstep(0.22, 0.5, r))); }' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; o.userData.tick = (t, height) => { m.uniforms.t.value = t; if (height) m.uniforms.ph.value = height; }; return o;
}

// Laboratoriya sahnasiga archa qo'yish: bayramda ko'rinadi, tugma bilan o'chiriladi. Qaytaradi: har kadrda chaqiriladigan tick(dt)
export const WEAK = (navigator.hardwareConcurrency || 8) <= 4 || matchMedia('(pointer: coarse)').matches;
export function placeArcha(scene, { h, x, y = 0, z, ry = 0, gifts = true }) {
  let a = null, t = 0; const put = () => { if (fest() && !a) { a = buildArcha({ h, lite: WEAK, gifts }); a.position.set(x, y, z); a.rotation.y = ry; scene.add(a); } if (a) a.visible = fest(); };
  put(); onWinter(put); return dt => { if (a && a.visible && !calm()) a.userData.tick(t += dt); };
}
