// Devorga o'rnatiladigan jihozlarning 3D modellari: RJ45 rozetka, bo'sh quti, IP kameralar, PoE uzaytirgich, kabel-kanal va narvon.
// Hammasida mahalliy +z — devordan xonaga qaragan tomon, (0,0,0) — devor yuzasidagi markaz.
import * as THREE from 'three';
import { studio, studioEnv } from './server3d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), mats = new Map();
const M = (c, m = 0.05, r = 0.5) => { const k = c + '|' + m + '|' + r; if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r })); return mats.get(k); };
const add = (g, geo, mt, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, mt); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 28) => new THREE.CylinderGeometry(a, b, h, n);
// burchagi yumaloq plastina (z bo'ylab d qalinlikda, old yuzasi +z)
export function plate(w, h, r, d, bev = 0.0012) {
  const s = new THREE.Shape(), x = w / 2 - bev, y = h / 2 - bev; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6 }); return g;
}
const WHITE = [0xf4f5f7, 0.02, 0.42], GREY = [0xd9dde3, 0.05, 0.5];

// devorga tegib turgan chet: oq jihoz oq devorda ajralib tursin (tutash soya o'rnida)
function rim(g, w, h, r) { const q = add(g, plate(w, h, Math.min(r, w / 2 - 0.001), 0.0014, 0.0003), M(0x7f8791, 0, 0.9)); q.castShadow = false; q.name = 'rim'; }

// ---------------- rozetka ----------------
export const OUT_PORT = [[-0.0165, 0.001], [0.0165, 0.001]];         // ikki portning o'rni (m)
function jack(g, x, y, z) {
  add(g, box(0.0215, 0.0235, 0.004), M(0xe6e9ee, 0.02, 0.5), x, y, z + 0.002); add(g, box(0.0135, 0.0105, 0.0006), M(0x0b0e13, 0.1, 0.6), x, y - 0.001, z + 0.0042); add(g, box(0.0062, 0.0035, 0.0006), M(0x0b0e13, 0.1, 0.6), x, y - 0.0075, z + 0.0042);
  for (let i = 0; i < 8; i++) add(g, box(0.0008, 0.003, 0.0004), M(0xd9a93a, 0.85, 0.3), x - 0.0046 + i * 0.0013, y + 0.0024, z + 0.0047);
}
function tag(text, w, h, px = 44) {
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#1d2838'; g.font = `700 ${px}px Archivo, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
}
export function outletMesh(labels) {
  const g = new THREE.Group(), w = M(...WHITE); add(g, plate(0.086, 0.086, 0.009, 0.0095), w); add(g, plate(0.066, 0.058, 0.003, 0.0022, 0.0006), M(0xeceef2, 0.02, 0.45), 0, 0, 0.0095);
  for (const [x, y] of OUT_PORT) jack(g, x, y, 0.0117); add(g, cyl(0.0024, 0.0024, 0.0012, 14), M(0xb7bec8, 0.7, 0.35), 0, 0.001, 0.0123, Math.PI / 2); add(g, box(0.0036, 0.0005, 0.0004), M(0x5b6572, 0.4, 0.5), 0, 0.001, 0.0132);
  if (labels) labels.forEach((t, i) => { const q = tag(t, 0.024, 0.007, 52); q.position.set(OUT_PORT[i][0], 0.0205, 0.0122); g.add(q); }); return g;
}
// bo'sh montaj qutisi: devordagi dumaloq o'yiq, ichida tayyor kabel uchi
export function emptyBox() {
  const g = new THREE.Group(); add(g, new THREE.CircleGeometry(0.034, 36), M(0x2b2f36, 0.05, 0.9), 0, 0, 0.0008); add(g, new THREE.TorusGeometry(0.034, 0.0022, 10, 40), M(0xd8792b, 0.02, 0.6), 0, 0, 0.0014);
  for (const x of [-0.03, 0.03]) add(g, cyl(0.002, 0.002, 0.002, 10), M(0xb7bec8, 0.7, 0.35), x, 0, 0.0016, Math.PI / 2); const c = new THREE.CatmullRomCurve3([V(0.006, 0.012, 0), V(0.004, 0.004, 0.02), V(-0.008, -0.012, 0.024), V(0.004, -0.02, 0.012)]); add(g, new THREE.TubeGeometry(c, 20, 0.003, 8), M(0xaeb6c2, 0.02, 0.6)); return g;
}
// ---------------- kameralar ----------------
const glass = () => { if (!mats.has('gl')) mats.set('gl', new THREE.MeshPhysicalMaterial({ color: 0x1a2028, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.55, clearcoat: 1 })); return mats.get('gl'); };
function lens(g, r, z) { add(g, cyl(r, r, 0.006, 26), M(0x0c1015, 0.3, 0.35), 0, 0, z, Math.PI / 2); add(g, new THREE.SphereGeometry(r * 0.62, 20, 12, 0, 7, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x101a33, roughness: 0.04, metalness: 0.2, clearcoat: 1 }), 0, 0, z + 0.001, Math.PI / 2); }
// kronshteyn: devor plastinasi, qo'l va ostidagi gorizontal tarelka
function bracket(g, out) { const w = M(...WHITE); rim(g, 0.09, 0.13, 0.01); add(g, plate(0.08, 0.12, 0.008, 0.012), w); add(g, box(0.034, 0.03, out), w, 0, 0.03, out / 2); add(g, cyl(0.05, 0.052, 0.016), w, 0, 0.024, out); }
// natija: { group, head, dir(yaw, pitch) } — head burilganda linza ham buriladi; yaw — devor normalidan, pitch — pastga manfiy (radian)
export function cameraMesh(kind) {
  const g = new THREE.Group(), w = M(...WHITE), head = new THREE.Group(), tilt = new THREE.Group(); head.add(tilt); g.add(head); const led = new THREE.MeshBasicMaterial({ color: 0x3b434e }); let at;
  if (kind === 'bullet') {
    rim(g, 0.112, 0.112, 0.056);
    add(g, cyl(0.048, 0.05, 0.022), w, 0, 0, 0.011, Math.PI / 2); add(g, cyl(0.015, 0.018, 0.05), w, 0, 0, 0.042, Math.PI / 2); add(g, new THREE.SphereGeometry(0.02, 20, 14), M(...GREY), 0, 0, 0.068); head.position.set(0, 0, 0.068);
    const b = new THREE.Group(); b.position.z = 0.03; tilt.add(b); add(b, cyl(0.034, 0.034, 0.15), M(0xaeb5bf, 0.1, 0.45), 0, 0, 0.06, Math.PI / 2); add(b, cyl(0.035, 0.035, 0.012), M(0x12161c, 0.2, 0.4), 0, 0, 0.136, Math.PI / 2); lens(b, 0.017, 0.141);
    const s = new THREE.Shape(); s.absarc(0, 0, 0.041, 0.25, Math.PI - 0.25); s.absarc(0, 0, 0.0385, Math.PI - 0.25, 0.25, true); const sh = new THREE.ExtrudeGeometry(s, { depth: 0.165, bevelEnabled: false, curveSegments: 16 }); add(b, sh, w, 0, 0, -0.005);
    for (const a of [0.7, 2.44, 3.84, 5.58]) add(b, cyl(0.0032, 0.0032, 0.003, 10), M(0x3a1418, 0.1, 0.4), Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0.143, Math.PI / 2); add(b, new THREE.SphereGeometry(0.0022, 8, 6), led, 0, -0.027, 0.143); at = 0.185;
  } else {
    bracket(g, 0.13); head.position.set(0, kind === 'ptz' ? -0.052 : -0.018, 0.13);
    if (kind === 'ptz') { add(g, cyl(0.05, 0.044, 0.045), w, 0, -0.006, 0.13); add(head, box(0.012, 0.06, 0.05), w, -0.05, 0, 0); add(head, box(0.012, 0.06, 0.05), w, 0.05, 0, 0); add(head, cyl(0.055, 0.055, 0.014), w, 0, 0.028, 0); add(tilt, new THREE.SphereGeometry(0.045, 28, 20), w); add(tilt, new THREE.SphereGeometry(0.0455, 24, 16, 0, 7, 0, 0.75), M(0x12161c, 0.2, 0.35), 0, 0, 0, Math.PI / 2); lens(tilt, 0.016, 0.043); add(tilt, new THREE.SphereGeometry(0.0022, 8, 6), led, 0.022, -0.012, 0.039); at = 0.05; }
    else { add(g, cyl(0.055, 0.057, 0.034), w, 0, 0.001, 0.13); add(g, new THREE.SphereGeometry(0.047, 32, 18, 0, 7, Math.PI / 2, Math.PI / 2), glass(), 0, -0.016, 0.13); add(tilt, new THREE.SphereGeometry(0.03, 24, 16), M(0x1a1f27, 0.2, 0.5)); lens(tilt, 0.013, 0.028); add(tilt, new THREE.SphereGeometry(0.002, 8, 6), led, 0.014, -0.012, 0.0245); at = 0.052; }
  }
  return { group: g, head, tilt, at, led, aim(yaw, pitch) { head.rotation.y = yaw; tilt.rotation.x = -pitch; },
    eye(p = new THREE.Vector3(), d = new THREE.Vector3()) { tilt.updateWorldMatrix(true, false); p.set(0, 0, at).applyMatrix4(tilt.matrixWorld); d.set(0, 0, 1).transformDirection(tilt.matrixWorld); return { p, d }; } };
}
// kamera joyi: bo'sh oq montaj qutisi (kabel shu yerga keladi)
export function camBase(screws = true) { const g = new THREE.Group(); rim(g, 0.1, 0.1, 0.012); add(g, plate(0.09, 0.09, 0.01, 0.016), M(...WHITE)); add(g, plate(0.074, 0.074, 0.007, 0.0025, 0.0006), M(0xe3e7ec, 0.02, 0.5), 0, 0, 0.016); if (screws) for (const [x, y] of [[-0.029, 0.029], [0.029, -0.029]]) add(g, cyl(0.0028, 0.0028, 0.0015, 12), M(0x9aa3af, 0.7, 0.35), x, y, 0.0188, Math.PI / 2); return g; }
// ---------------- kuchaytirgichlar ----------------
export const EXT_PORT = { 'PoE Extender': { 'PoE IN': -0.031, 'PoE OUT 1': 0.004, 'PoE OUT 2': 0.031 }, SG105E: Object.fromEntries([1, 2, 3, 4, 5].map((n, i) => ['GigabitEthernet0/' + n, -0.052 + i * 0.026])) };
export function boosterMesh(sku) {
  const g = new THREE.Group(), poe = sku === 'PoE Extender', w = poe ? 0.1 : 0.158, h = poe ? 0.074 : 0.098, d = 0.028, led = new THREE.MeshBasicMaterial({ color: 0x3b434e });
  add(g, plate(w, h, 0.007, d), poe ? M(0xe9ecf0, 0.05, 0.45) : M(0x2c3643, 0.5, 0.45)); const q = tag(poe ? 'PoE 100 m' : 'TL-SG105E', w * 0.6, 0.014, 25); q.position.set(-w * 0.12, h * 0.18, d + 0.0006); g.add(q);
  for (const x of Object.values(EXT_PORT[sku])) add(g, box(0.0155, 0.004, 0.0125), M(0x0b0e13, 0.1, 0.6), x, -h / 2 + 0.001, d / 2 + 0.001); add(g, new THREE.SphereGeometry(0.0026, 10, 8), led, w * 0.38, h * 0.18, d + 0.0005); return { group: g, led, h };
}
// ---------------- narvon: alyumin, ikki tomonga ochiladi; mahalliy +z — chiqiladigan tomon ----------------
export const LADDER = { h: 1.62, open: 0.5, w: 0.46, steps: 6 };
export function ladderMesh(open = true) {
  const g = new THREE.Group(), al = M(0xc3c9d1, 0.75, 0.34), bk = M(0x23272d, 0.1, 0.7), red = M(0xc7362c, 0.05, 0.5), { h, w, steps } = LADDER, s = open ? LADDER.open : 0.05, L = Math.hypot(h, s), a = Math.atan2(s, h);
  const front = new THREE.Group(), rear = new THREE.Group(); front.position.y = rear.position.y = h; front.rotation.x = -a; rear.rotation.x = a; g.add(front, rear);
  for (const x of [-1, 1]) { add(front, box(0.022, L, 0.062), al, x * w / 2, -L / 2, 0); add(rear, box(0.02, L, 0.03), al, x * (w / 2 - 0.028), -L / 2, 0); add(front, box(0.03, 0.035, 0.075), bk, x * w / 2, -L + 0.012, 0); add(rear, box(0.028, 0.03, 0.04), bk, x * (w / 2 - 0.028), -L + 0.012, 0); }
  for (let i = 1; i <= steps - 1; i++) { const y = -L + i * L / steps, st = add(front, box(w - 0.02, 0.02, 0.085), al, 0, y, 0.004, a); for (const z of [-0.026, 0, 0.026]) { const q = new THREE.Mesh(box(w - 0.05, 0.002, 0.006), bk); q.position.set(0, 0.0108, z); st.add(q); } }
  for (const k of [0.3, 0.62]) add(rear, box(w - 0.07, 0.022, 0.012), al, 0, -L * k, 0); add(g, box(w + 0.01, 0.026, 0.19), red, 0, h + 0.004, 0); add(g, box(w - 0.06, 0.004, 0.13), bk, 0, h + 0.019, 0);
  if (open) for (const x of [-1, 1]) add(g, box(0.006, 0.016, s * 1.16), bk, x * (w / 2 - 0.014), h * 0.42, 0); return g;
}
// oyoq turadigan pog'ona: [balandlik, z] (z — narvon markazidan chiqiladigan tomonga)
export const rung = i => { const k = i / LADDER.steps; return [LADDER.h * k + 0.02, LADDER.open * (1 - k)]; };

// ---------------- do'kon uchun ----------------
export function wallMesh(p) {
  if (p.fit === 'out') return outletMesh(); if (p.cam) { const c = cameraMesh(p.cam); c.aim(0.35, -0.3); return c.group; } if (p.fit === 'ext') return boosterMesh(p.sku).group;
  const g = new THREE.Group(), w = M(...WHITE); for (let i = 0; i < 4; i++) { add(g, box(0.5, 0.025, 0.013), w, i * 0.012, i * 0.0265 - 0.04, 0.008); add(g, box(0.5, 0.019, 0.003), M(0xe3e7ec, 0.02, 0.45), i * 0.012, i * 0.0265 - 0.04, 0.0155); } return g;
}
const VIEW = { out: [0.35, 0.12], cam: [0.75, 0.05], ext: [0.4, 0.25], metr: [0.55, 0.35] };
let ren = null, killT = 0;
export function wallShot(p) {
  try { ren ||= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return ''; }
  clearTimeout(killT); killT = setTimeout(() => { if (ren) { ren.dispose(); ren.forceContextLoss(); ren = null; } }, 4000);
  ren.setSize(480, 260, false); ren.toneMapping = THREE.ACESFilmicToneMapping; ren.outputColorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 480 / 260, 0.01, 10), o = wallMesh(p), [az, el] = VIEW[p.fit]; studio(s); s.environment = studioEnv(ren); s.environmentIntensity = 0.7; s.add(o);
  const bb = new THREE.Box3().setFromObject(o), c = bb.getCenter(V(0, 0, 0)), r = bb.getSize(V(0, 0, 0)).length() / 2, d = r / Math.tan(12 * Math.PI / 180) * (p.fit === 'metr' ? 0.62 : 1.02); cam.position.set(c.x + Math.sin(az) * Math.cos(el) * d, c.y + Math.sin(el) * d, c.z + Math.cos(az) * Math.cos(el) * d); cam.lookAt(c); ren.render(s, cam); const u = ren.domElement.toDataURL('image/webp', 0.9); s.environment.dispose(); return u;
}
