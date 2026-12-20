// Sxema laboratoriyasi: komponentlarning haqiqiy 3D modellari (three.js, protsedural).
// Birlik: sxemadagi 1 px (10 px = 2.54 mm). O'qlar: x — o'ngga, y — yuqoriga (balandlik), z — sxemadagi y (pastga).
// Ikki xil qism bor:
//   'top'   — yotgan qismlar (platalar, modullar): sxemada ustidan ko'rinadi;
//   'front' — tik turgan qismlar (LED, kondensator, tranzistor...): sxemada oldidan ko'rinadi.
// Bitta model sxema rasmlari (sprite), 3D ko'rinish va VR laboratoriya uchun ishlatiladi.
import * as THREE from 'three';
import { PARTS, ART_DEFS, LED_COLORS } from './parts.js';
import { rotPt, buildNetlist } from './engine.js';
import { loadGLB, loadGLBScene } from '../vrlab/glb.js';

// ---------- Sketchfab modellari (models/*.glb) — protsedural model o'rniga, uning o'lchamiga moslab qo'yiladi ----------
// rot — modelni «yotqizish» uchun boshlang'ich burilish; ry — yo'nalishni to'g'rilash; staticOnly — dinamik ekranli qismlar
// (LCD) faqat vitrinada almashtiriladi, sxemada esa matn chiqadigan protsedural model qoladi.
const EXT = {
  uno: { file: 'arduino_uno', rot: [-Math.PI / 2, 0, 0], ry: 0 },
  servo: { file: 'servo_motor_sg_90', ry: 0, horn: true },
  sonar: { file: 'hc-sr04', ry: 0 },
  relay: { file: 'single_channel_relay_module', ry: 0 },
  pir: { file: 'pir_sensor_shield__wemos_d1_mini', ry: 0 },
  lcd: { file: '162__lcd_display', rot: [-Math.PI / 2, 0, 0], ry: 0, staticOnly: true },
};
const EXTC = {};
const extScene = f => EXTC[f] || (EXTC[f] = loadGLBScene(`models/${f}.glb`).then(r => r.root).catch(() => null));
function applyExt(g, p, opts) {
  const e = EXT[p.type]; if (!e || (e.staticOnly && !opts.static)) return;
  g.updateMatrixWorld(true);
  const kids = g.children.slice(), keep = new Set(g.userData.unoLeds || []);
  const pb = new THREE.Box3(); kids.forEach(k => { if (!k.isLight) pb.expandByObject(k); });
  if (pb.isEmpty()) return;
  const pc = pb.getCenter(new THREE.Vector3()), ps = pb.getSize(new THREE.Vector3());
  const holder = new THREE.Group(); holder.visible = false; g.add(holder);
  extScene(e.file).then(src => {
    if (!src) return;
    const m = src.clone(true); if (e.rot) m.rotation.set(...e.rot);
    const w = new THREE.Group(); w.add(m);
    const box = () => { w.updateMatrixWorld(true); return new THREE.Box3().setFromObject(w); };
    let gb = box(), gs = gb.getSize(new THREE.Vector3());
    let ry = e.ry || 0; if ((ps.x > ps.z) !== (gs.x > gs.z)) ry += Math.PI / 2;
    w.rotation.y = ry; gb = box(); gs = gb.getSize(new THREE.Vector3());
    const k = Math.max(ps.x, ps.z) / Math.max(gs.x, gs.z); w.scale.setScalar(k);
    gb = box(); const gc = gb.getCenter(new THREE.Vector3());
    w.position.set(pc.x - gc.x, pb.min.y - gb.min.y, pc.z - gc.z);
    w.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    holder.add(w); holder.updateMatrixWorld(true);
    // servo: eng yuqoridagi detal — qanotcha (horn); u sxemadagi burchak bo'yicha buriladi
    if (e.horn) {
      let top = null, ty = -Infinity; w.traverse(o => { if (o.isMesh) { const b = new THREE.Box3().setFromObject(o); if (b.min.y > ty) { ty = b.min.y; top = o; } } });
      const horn = g.userData.moving && g.userData.moving.horn;
      if (top && horn) {
        // modelda qanotcha yo'q — protsedural qanotcha model o'qining ustiga qo'yiladi va burchak bo'yicha aylanadi
        const b = new THREE.Box3().setFromObject(top), c = b.getCenter(new THREE.Vector3()), tp = g.worldToLocal(new THREE.Vector3(c.x, b.max.y, c.z));
        const hb = new THREE.Box3().setFromObject(horn); const hmin = g.worldToLocal(hb.min.clone()).y;
        horn.position.set(tp.x, horn.position.y + (tp.y - hmin) - 0.5, tp.z); keep.add(horn);
      }
    }
    kids.forEach(k => { if (!keep.has(k) && !k.isLight) k.visible = false; });
    holder.visible = true;
  });
}

// ---------- haqiqiy komponent modellari (KiCad 3D kutubxonasi, CC-BY-SA 4.0 → models/parts/*.glb) ----------
// Birlik — Sxema laboratoriyasi pikseli (1 px = 0.254 mm), 1-oyoq koordinata boshida. Yuklanmaguncha protsedural model ko'rinadi.
const KI = {};
const kicadMeshes = name => KI[name] || (KI[name] = loadGLB(`models/parts/${name}.glb`).catch(() => null));
function kicad(g, name, buildProc, { x = 0, y = 0, z = 0, ry = 0, mat } = {}) {
  const proc = new THREE.Group(); g.add(proc); if (buildProc) buildProc(proc);
  Object.assign(g.userData, proc.userData);
  const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.y = ry; h.visible = false; g.add(h);
  kicadMeshes(name).then(ms => {
    if (!ms || !ms.length) return;
    for (const m of ms) { const c = new THREE.Mesh(m.geometry, (mat && mat(m.material)) || m.material); c.castShadow = c.receiveShadow = true; h.add(c); }
    proc.visible = false; h.visible = true;
  });
  return h;
}
// LED korpusi: rangi va nur sochishi (glow) sxemadagi LED ga moslanadi
const ledMat = (g, col) => m => {
  if (!/^LED/i.test(m.name)) return null;
  const k = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.12, transmission: 0.2, thickness: 6, transparent: true, opacity: 0.88, emissive: col, emissiveIntensity: 0, clearcoat: 1 });
  if (g.userData.glow) g.userData.glow[0] = k; return k;
};

export const FRONT = new Set(['led', 'rgbled', 'capacitor', 'mosfet', 'npn', 'tmp36', 'lamp', 'tilt', 'switch', 'ldr', 'motor']);
const DEFS = ART_DEFS + '<filter id="glow"><feGaussianBlur stdDeviation="3"/></filter><pattern id="mesh" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".7" fill="#555"/></pattern>';

// ---------- materiallar ----------
const cache = {};
export const M = (key, make) => cache[key] || (cache[key] = make());
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
const MAT = {
  lead: () => M('lead', () => std(0xdfe3e8, { metalness: 0.9, roughness: 0.25 })),
  gold: () => M('gold', () => std(0xe0b94e, { metalness: 1, roughness: 0.28 })),
  steel: () => M('steel', () => std(0xc8cdd3, { metalness: 0.92, roughness: 0.22 })),
  dark: () => M('dark', () => std(0x1c1d1f, { roughness: 0.55 })),
  black: () => M('black', () => std(0x111213, { roughness: 0.4 })),
  header: () => M('header', () => std(0x161718, { roughness: 0.75 })),
  white: () => M('white', () => std(0xf4f4f2, { roughness: 0.45 })),
  pcbBlue: () => M('pcbBlue', () => std(0x1f5fbf, { roughness: 0.45 })),
  pcbGreen: () => M('pcbGreen', () => std(0x1e6f37, { roughness: 0.45 })),
  pcbTeal: () => M('pcbTeal', () => std(0x0e7fa6, { roughness: 0.45 })),
  board: () => M('board', () => std(0xf3f2ec, { roughness: 0.8 })),
  meterY: () => M('meterY', () => std(0xf6b80a, { roughness: 0.5 })),
  copper: () => M('copper', () => std(0xc8873a, { metalness: 0.8, roughness: 0.3 }))
};
const tagMesh = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

// ---------- geometrik yordamchilar ----------
function B(g, w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); return m; }
function Cy(g, r, h, mat, x, y, z, axis = 'y', seg = 28, r2 = r) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), mat); m.position.set(x, y, z); if (axis === 'x') m.rotation.z = Math.PI / 2; if (axis === 'z') m.rotation.x = Math.PI / 2; g.add(m); return m; }
function Sp(g, r, mat, x, y, z, half = false, seg = 28) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, half ? seg / 2 : seg * 0.75, 0, Math.PI * 2, 0, half ? Math.PI / 2 : Math.PI), mat); m.position.set(x, y, z); g.add(m); return m; }
function Tube(g, pts, r, mat, seg = 24) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'); const m = new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 8), mat); g.add(m); return m; }
const leg = (g, x, z, h, y0 = 0) => Cy(g, 0.85, h, MAT.lead(), x, y0 + h / 2, z, 'y', 8);
const pinsDown = (g, xs, h = 10) => xs.forEach(x => Cy(g, 0.8, h, MAT.gold(), x, -h / 2 + 1, 0, 'y', 6));
function label(text, w, h, bg = '#111', fg = '#cfd3d8', font = 'bold 22px Segoe UI') {
  const cv = document.createElement('canvas'); cv.width = w * 8; cv.height = h * 8; const q = cv.getContext('2d');
  q.fillStyle = bg; q.fillRect(0, 0, cv.width, cv.height); q.fillStyle = fg; q.font = font.replace(/(\d+)px/, (m, n) => (+n * cv.height / 64) + 'px'); q.textAlign = 'center'; q.textBaseline = 'middle';
  String(text).split('\n').forEach((l, i, a) => q.fillText(l, cv.width / 2, cv.height / 2 + (i - (a.length - 1) / 2) * cv.height / a.length * 0.9));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// SVG rasmini (body + dyn) teksturaga aylantirish — platalar ustidagi bosma yozuvlar uchun
export function svgTexture(def, p, st, scale = 4) {
  const [x0, y0, x1, y1] = def.box, pad = 4, w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2;
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 4;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const info = { tex, cv, w, h, x0: x0 - pad, y0: y0 - pad, scale, ready: null };
  info.draw = (stt) => new Promise(res => {
    const art = def.artBody ? def.artBody(p) : def.body(p);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * scale)}" height="${Math.round(h * scale)}" viewBox="${x0 - pad} ${y0 - pad} ${w} ${h}" font-family="Segoe UI, Arial, sans-serif"><defs>${DEFS}</defs>${art}${stt && def.dyn && !def.dynIn3D ? def.dyn(p, stt) : ''}</svg>`;
    const img = new Image();
    img.onload = () => { cv.width = img.width; cv.height = img.height; const q = cv.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(img, 0, 0); tex.needsUpdate = true; res(); };
    img.onerror = () => res();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
  info.ready = info.draw(st);
  return info;
}

// ---------- yotgan qismlar: plata + bosma rasm + 3D detallar ----------
const SLAB = {
  uno: [[0, 0, 270, 210], 6, 'pcbTeal'], breadboard: [[-20, -58, 310, 168], 32, 'board'], sonar: [[-31, -63, 61, -7], 3, 'pcbBlue'],
  lcd: [[-26, -101, 176, -6], 3, 'pcbGreen'], relay: [[-15, -85, 35, -5], 3, 'pcbBlue'], pir: [[-17, -47, 37, -8], 3, 'pcbGreen'],
  flame: [[-11, -57, 41, -8], 3, 'pcbBlue'], gas: [[-12, -64, 42, -8], 3, 'pcbBlue'], sound: [[-12, -56, 42, -8], 3, 'pcbBlue'], soil: [[-10, -48, 40, -8], 3, 'pcbBlue'],
  irobs: [[-12, -54, 32, -8], 3, 'pcbBlue'], joystick: [[-12, -76, 52, -8], 3, 'dark'], traffic: [[-9, -84, 39, -8], 3, 'dark'],
  seg7: [[-7, 4, 47, 56], 14, 'dark'], coin: [[-16, -50, 36, -8], 5, 'dark'], meter: [[-23, -129, 63, -19], 16, 'meterY']
};

// har bir qism uchun model quruvchilar. Har biri Group qaytaradi; harakatlanuvchi qismlar userData da.
const BUILD = {
  uno(g, p) {
    const hdr = (x0, n, z) => { const proc = q => { B(q, n * 10, 17, 12, MAT.header(), x0 + (n - 1) * 5, 6 + 8.5, z); for (let i = 0; i < n; i++) B(q, 4.2, 0.6, 4.2, MAT.black(), x0 + i * 10, 6 + 17.05, z); }; kicad(g, 'socket' + n, proc, { x: x0, y: 6, z, ry: Math.PI / 2 }); };
    hdr(70, 10, 10); hdr(180, 8, 10); hdr(90, 7, 200); hdr(170, 6, 200); hdr(80, 1, 200);
    // USB-B
    const usb = new THREE.Group(); g.add(usb); B(usb, 66, 22, 50, MAT.steel(), 3, 6 + 11, 55); B(usb, 2, 14, 30, MAT.dark(), -30.5, 6 + 11, 55);
    // DC uyasi
    B(g, 60, 22, 38, MAT.black(), 18, 6 + 11, 175); Cy(g, 7, 2, MAT.dark(), -12.5, 6 + 11, 175, 'x');
    // ATmega328P
    B(g, 140, 8, 34, MAT.black(), 182, 6 + 6 + 4, 142);
    for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { B(g, 2.6, 6, 1.6, MAT.lead(), 117 + i * 9.6, 6 + 5, 142 + s * 18); B(g, 2.6, 1.6, 4, MAT.lead(), 117 + i * 9.6, 6 + 8.5, 142 + s * 16.6); }
    Cy(g, 2.8, 0.5, MAT.dark(), 118, 6 + 12.3, 142);
    // kristall, kondensatorlar, stabilizator, reset
    const xt = Cy(g, 6, 6, MAT.steel(), 78, 6 + 3, 108); xt.scale.set(2.7, 1, 1);
    for (const x of [58, 83]) { Cy(g, 10.5, 20, M('capsleeve', () => std(0x2a2d31, { roughness: 0.35 })), x, 6 + 10, 143); Cy(g, 10.2, 0.8, MAT.steel(), x, 6 + 20.4, 143); }
    B(g, 22, 9, 16, MAT.black(), 21, 6 + 4.5, 128); B(g, 26, 1.6, 7, MAT.steel(), 21, 6 + 1, 117.5);
    B(g, 20, 6, 18, MAT.steel(), 24, 6 + 3, 16); Cy(g, 5.5, 4, M('resetcap', () => std(0x2b2c2e)), 24, 6 + 8, 16);
    B(g, 18, 3, 18, MAT.black(), 72, 6 + 1.5, 70).rotation.y = Math.PI / 4;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { B(g, 8, 2.4, 8, MAT.header(), 251 + c * 9, 6 + 1.2, 90 + r * 9); Cy(g, 0.9, 12, MAT.gold(), 251 + c * 9, 6 + 6, 90 + r * 9, 'y', 6); }
    // LED lar (L, TX, RX, ON) — 3D ko'rinishda nur sochadi
    g.userData.unoLeds = [[108, 52, 0xffb000], [108, 64, 0xffb000], [108, 76, 0xffb000], [232, 66, 0x34ff6a]].map(([x, z, c]) => { const m = B(g, 7, 2, 4.6, std(0xf1e9c8, { emissive: c, emissiveIntensity: 0 }), x, 6 + 1, z); return m; });
  },
  breadboard(g) { /* teshiklar teksturada; yon tomonlar — slab */ },
  sonar(g) {
    pinsDown(g, [0, 10, 20, 30]);
    for (const x of [-8, 38]) { Cy(g, 16, 24, MAT.steel(), x, 3 + 12, -37); Cy(g, 13.5, 0.6, M('meshblk', () => std(0x26272a, { roughness: 0.95 })), x, 3 + 24.2, -37); Cy(g, 4, 0.6, MAT.dark(), x, 3 + 24.5, -37); }
    const xt = Cy(g, 3, 4, MAT.steel(), 15, 3 + 2, -57); xt.scale.set(1.7, 1, 1);
    B(g, 42, 9, 3, MAT.header(), 15, 3 + 4.5, -4);
  },
  lcd(g) {
    const fr = MAT.steel(), H = 3;
    B(g, 178, 7, 4, fr, 75, H + 3.5, -90); B(g, 178, 7, 4, fr, 75, H + 3.5, -26); B(g, 4, 7, 60, fr, -12, H + 3.5, -58); B(g, 4, 7, 60, fr, 162, H + 3.5, -58);
    B(g, 52, 10, 12, MAT.header(), 2, H + 5, -12); pinsDown(g, [0, 10, 20, 30]);
  },
  relay(g) {
    const top = new THREE.MeshStandardMaterial({ map: label('SONGLE\nSRD-05VDC-SL-C', 38, 36, '#2563eb', '#e0ecff', 'bold 9px Segoe UI'), roughness: 0.35 });
    const blue = std(0x2563eb, { roughness: 0.35 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(38, 28, 36), [blue, blue, top, blue, blue, blue]); m.position.set(10, 3 + 14, -48); g.add(m);
    B(g, 38, 12, 14, M('term', () => std(0x1f9d55, { roughness: 0.5 })), 10, 3 + 6, -79);
    for (const x of [0, 10, 20]) { Cy(g, 3.4, 1, MAT.steel(), x, 3 + 12.5, -79); B(g, 5, 0.6, 1, MAT.dark(), x, 3 + 13.1, -79); }
    pinsDown(g, [0, 10, 20]); B(g, 6, 2, 3, MAT.black(), -6, 3 + 1, -22);
  },
  pir(g) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(18, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), std(0xf7f7f5, { roughness: 0.5, flatShading: true })); d.position.set(10, 3, -29); g.add(d);
    pinsDown(g, [0, 10, 20]);
  },
  flame(g) {
    leg(g, 12, -60, 1, 3); const led = Cy(g, 6, 12, MAT.black(), 15, 3 + 6, -70, 'z'); Sp(g, 6, MAT.black(), 15, 3 + 6, -76);
    B(g, 13, 7, 13, M('trimblue', () => std(0x2f6fde)), 0, 3 + 3.5, -44); Cy(g, 4, 1.2, MAT.gold(), 0, 3 + 7.4, -44);
    pinsDown(g, [0, 10, 20, 30]);
  },
  gas(g) { Cy(g, 19, 6, M('gasbase', () => std(0xc47a2c)), 15, 3 + 3, -40); Cy(g, 15, 18, MAT.steel(), 15, 3 + 15, -40); Cy(g, 12.5, 0.5, M('meshblk', () => std(0x26272a, { roughness: 0.95 })), 15, 3 + 24.3, -40); pinsDown(g, [0, 10, 20, 30]); },
  sound(g) { Cy(g, 11, 8, MAT.steel(), 15, 3 + 4, -60); Cy(g, 8.5, 0.5, M('meshblk', () => std(0x26272a)), 15, 3 + 8.3, -60); B(g, 12, 7, 12, M('trimblue', () => std(0x2f6fde)), 0, 3 + 3.5, -34); Cy(g, 4, 1.2, MAT.gold(), 0, 3 + 7.4, -34); pinsDown(g, [0, 10, 20, 30]); },
  soil(g) { B(g, 7, 2, 66, MAT.gold(), 1.5, 3 + 1, -85); B(g, 7, 2, 66, MAT.gold(), 28.5, 3 + 1, -85); B(g, 12, 7, 12, M('trimblue', () => std(0x2f6fde)), 2, 3 + 3.5, -34); pinsDown(g, [0, 10, 20, 30]); },
  irobs(g) { Cy(g, 4.5, 10, M('irclear', () => new THREE.MeshPhysicalMaterial({ color: 0xdfe8f3, transmission: 0.6, roughness: 0.1, transparent: true, opacity: 0.8 })), -1.5, 3 + 6, -62, 'z'); Cy(g, 4.5, 10, MAT.black(), 21.5, 3 + 6, -62, 'z'); B(g, 12, 7, 12, M('trimblue', () => std(0x2f6fde)), 10, 3 + 3.5, -24); pinsDown(g, [0, 10, 20]); },
  joystick(g) {
    B(g, 34, 10, 34, MAT.dark(), 20, 3 + 5, -44); const dome = Sp(g, 17, MAT.steel(), 20, 3 + 10, -44, true); dome.scale.y = 0.55;
    const stick = new THREE.Group(); stick.position.set(20, 3 + 14, -44); Cy(stick, 3.2, 16, MAT.dark(), 0, 8, 0); const cap = Cy(stick, 12, 9, M('joycap', () => std(0x2b2d30, { roughness: 0.7 })), 0, 19, 0); Cy(stick, 10, 1, M('joycap2', () => std(0x3a3d40)), 0, 24, 0);
    g.add(stick); g.userData.moving = { stick, base: [20, -44] }; pinsDown(g, [0, 10, 20, 30, 40]);
  },
  traffic(g) {
    const cols = [0xff3b30, 0xffcc00, 0x34c759];
    g.userData.glow = [-68, -46, -24].map((z, i) => { Cy(g, 9, 3, MAT.black(), 15, 3 + 1.5, z); const mat = new THREE.MeshPhysicalMaterial({ color: cols[i], roughness: 0.15, transmission: 0.3, transparent: true, opacity: 0.85, emissive: cols[i], emissiveIntensity: 0 }); Sp(g, 7.5, mat, 15, 3 + 3, z, true); return mat; });
    pinsDown(g, [0, 10, 20, 30]);
  },
  seg7(g) { [0, 10, 20, 30, 40].forEach(x => { Cy(g, 0.8, 8, MAT.lead(), x, -3, 0, 'y', 6); Cy(g, 0.8, 8, MAT.lead(), x, -3, 60, 'y', 6); }); },
  coin(g) { Cy(g, 16, 3.4, MAT.steel(), 10, 5 + 1.7, -29); Cy(g, 13, 0.4, M('coinlbl', () => std(0xd5d9de, { metalness: 0.7 })), 10, 5 + 3.5, -29); },
  // --- quyidagilar to'liq protsedural (teksturasiz) ---
  resistor(g, p) {
    const BAND = [0x1b1b1b, 0x7b3f00, 0xe01b1b, 0xff7b00, 0xffd400, 0x11a33a, 0x1d4fd8, 0x8a2be2, 0x8a8a8a, 0xf5f5f5];
    const r = p.props.r, e = Math.floor(Math.log10(r)) - 1, d = Math.round(r / 10 ** e);
    Tube(g, [[0, 0, 0], [0, 5, 0], [3, 6, 0], [37, 6, 0], [40, 5, 0], [40, 0, 0]], 0.85, MAT.lead(), 32);
    const body = M('resbody', () => std(0xe2c896, { roughness: 0.45 }));
    Cy(g, 3.6, 14, body, 20, 6, 0, 'x'); for (const x of [11.5, 28.5]) { const s = Sp(g, 4.4, body, x, 6, 0); s.scale.x = 1.15; }
    [[11.6, Math.floor(d / 10)], [16, d % 10], [20.2, Math.max(0, Math.min(9, e))], [28.6, -1]].forEach(([x, k]) => Cy(g, x === 11.6 || x === 28.6 ? 4.55 : 3.75, 2.2, k < 0 ? MAT.gold() : M('band' + k, () => std(BAND[k], { roughness: 0.4 })), x, 6, 0, 'x'));
  },
  diode(g) { kicad(g, 'diode', q => BUILD.diodeProc(q), { x: 40, ry: Math.PI }); },
  diodeProc(g) { Tube(g, [[0, 0, 0], [0, 5, 0], [3, 6, 0], [37, 6, 0], [40, 5, 0], [40, 0, 0]], 0.85, MAT.lead(), 32); Cy(g, 4.3, 20, MAT.black(), 20, 6, 0, 'x'); Cy(g, 4.4, 3, MAT.steel(), 26.5, 6, 0, 'x'); },
  reed(g) { Tube(g, [[0, 0, 0], [0, 4, 0], [3, 5, 0], [37, 5, 0], [40, 4, 0], [40, 0, 0]], 0.75, MAT.lead(), 32); Cy(g, 4.6, 26, M('glass', () => new THREE.MeshPhysicalMaterial({ color: 0xeaf4fb, transmission: 0.85, roughness: 0.05, transparent: true, opacity: 0.45 })), 20, 5, 0, 'x'); const mag = B(g, 28, 9, 10, M('magnet', () => std(0xe5484d)), 20, 9, -18); g.userData.magnet = mag; },
  button(g) {
    [0, 20].forEach(x => [0, 30].forEach(z => leg(g, x, z, 3)));
    B(g, 30, 3, 24, MAT.steel(), 10, 3 + 1.5, 15); B(g, 26, 5, 20, MAT.black(), 10, 3 + 5.5, 15);
    const cap = Cy(g, 7.6, 6, M('btncap', () => std(0xd8262b, { roughness: 0.35 })), 10, 3 + 11, 15); g.userData.moving = { cap };
  },
  pot(g) {
    [0, 10, 20].forEach(x => leg(g, x, 0, 4));
    B(g, 34, 8, 27, MAT.pcbBlue(), 10, 4 + 4, -17.5); Cy(g, 11, 2, MAT.steel(), 10, 4 + 9, -17);
    const knob = new THREE.Group(); knob.position.set(10, 4 + 10, -17); Cy(knob, 9.5, 5, MAT.white(), 0, 2.5, 0); B(knob, 2.2, 1.2, 9, MAT.dark(), 0, 5.4, -4.5);
    g.add(knob); g.userData.moving = { knob };
  },
  buzzer(g) { [0, 20].forEach(x => leg(g, x, 0, 6)); Cy(g, 15, 10, MAT.black(), 10, 5, -21); Cy(g, 3, 0.6, M('hole', () => std(0x050505)), 10, 10.1, -21); },
  servo(g) {
    Tube(g, [[0, 3, -4], [0, 5, -24], [4, 8, -40]], 1.3, M('wbrown', () => std(0x6b3a10))); Tube(g, [[10, 3, -4], [10, 5, -24], [10, 8, -40]], 1.3, M('wred', () => std(0xd22))); Tube(g, [[20, 3, -4], [20, 5, -24], [16, 8, -40]], 1.3, M('worange', () => std(0xf28a1c)));
    B(g, 28, 6, 9, MAT.black(), 10, 3, -4.5);
    const blue = M('servoblue', () => std(0x2563eb, { roughness: 0.4 }));
    B(g, 60, 26, 72, blue, 10, 13, -76); B(g, 80, 3, 9, blue, 10, 20, -95.5); B(g, 80, 3, 9, blue, 10, 20, -56.5);
    Cy(g, 9, 6, blue, 10, 29, -88); Cy(g, 4, 3, MAT.white(), 10, 33, -88);
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(48, 14), new THREE.MeshStandardMaterial({ map: label('TowerPro SG90', 48, 14, '#f5f5f5', '#1d4ed8', 'bold 30px Segoe UI') })); lbl.rotation.x = -Math.PI / 2; lbl.position.set(10, 26.1, -53); g.add(lbl);
    const horn = new THREE.Group(); horn.position.set(10, 34, -88);
    const arm = new THREE.Shape(); arm.moveTo(-4, 0); arm.lineTo(-3, -32); arm.absarc(0, -32, 3, Math.PI, 0, true); arm.lineTo(4, 0); arm.absarc(0, 0, 4, 0, Math.PI, false);
    const ag = new THREE.ExtrudeGeometry(arm, { depth: 2.5, bevelEnabled: false }); ag.rotateX(-Math.PI / 2);
    horn.add(new THREE.Mesh(ag, MAT.white())); Cy(horn, 5.5, 3, MAT.white(), 0, 1.5, 0); for (let i = 0; i < 5; i++) Cy(horn, 0.8, 0.4, MAT.dark(), 0, 2.6, -8 - i * 5);
    g.add(horn); g.userData.moving = { horn };
  },
  bat9(g) {
    Tube(g, [[4, 8, -30], [3, 4, -12], [0, 0, 0]], 1.2, M('wred', () => std(0xd22))); Tube(g, [[16, 8, -30], [17, 4, -12], [20, 0, 0]], 1.2, M('wblack', () => std(0x151515)));
    const body = M('bat9', () => std(0x1f2937, { roughness: 0.4 }));
    const lblM = new THREE.MeshStandardMaterial({ map: label('9V\nALKALINE', 52, 46, '#1f2937', '#f3f4f6', 'bold 20px Segoe UI'), roughness: 0.4 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(52, 18, 46), [body, body, lblM, body, body, body]); m.position.set(10, 9, -51); g.add(m);
    B(g, 52, 18.2, 22, MAT.copper(), 10, 9, -85); Cy(g, 4.5, 6, MAT.steel(), 0, 9, -98, 'z', 6); Cy(g, 5, 6, MAT.steel(), 20, 9, -98, 'z', 20);
  },
  bataa(g) {
    B(g, 84, 8, 62, MAT.black(), 10, 4, -55);
    for (let i = 0; i < 4; i++) { Cy(g, 6.2, 70, i % 2 ? M('aa1', () => std(0x1f2937)) : M('aa2', () => std(0xc2410c)), 8, 8, -76 + i * 14.5, 'x'); Cy(g, 2.2, 3, MAT.steel(), 44.5, 8, -76 + i * 14.5, 'x'); }
    Tube(g, [[0, 6, -24], [0, 3, -12], [0, 0, 0]], 1.2, M('wred', () => std(0xd22))); Tube(g, [[20, 6, -24], [20, 3, -12], [20, 0, 0]], 1.2, M('wblack', () => std(0x151515)));
  },
  meter(g, p) {
    Cy(g, 18, 5, MAT.dark(), 20, 18, -62); const kn = B(g, 4, 3, 22, M('knobw', () => std(0xf2f2f2)), 20, 21, -62); kn.rotation.y = p.props.mode === 'A' ? -0.6 : 0.6;
    Cy(g, 5.5, 4, MAT.black(), 0, 18, -24); Cy(g, 5.5, 4, M('jackred', () => std(0xb91c1c)), 40, 18, -24);
    Tube(g, [[0, 18, -24], [0, 10, -10], [0, 0, 0]], 1.3, M('wblack', () => std(0x151515))); Tube(g, [[40, 18, -24], [40, 10, -10], [40, 0, 0]], 1.3, M('wred', () => std(0xd22)));
  },
  fan(g) {
    const sh = new THREE.Shape(); sh.moveTo(-34, -32); sh.lineTo(34, -32); sh.lineTo(34, 32); sh.lineTo(-34, 32); sh.lineTo(-34, -32);
    const hole = new THREE.Path(); hole.absarc(0, 0, 28, 0, Math.PI * 2, true); sh.holes.push(hole);
    const fg = new THREE.ExtrudeGeometry(sh, { depth: 16, bevelEnabled: false }); fg.rotateX(-Math.PI / 2);
    const fr = new THREE.Mesh(fg, M('fanframe', () => std(0x1d1f21, { roughness: 0.6 }))); fr.position.set(10, 0, -46); g.add(fr);
    const rotor = new THREE.Group(); rotor.position.set(10, 8, -46); Cy(rotor, 9, 8, M('fanhub', () => std(0x26282b)), 0, 0, 0);
    for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(10, 1.2, 18), M('blade', () => std(0x3a3d40))); b.position.set(0, 0, -17); b.rotation.z = 0.45; const a = new THREE.Group(); a.rotation.y = i / 7 * Math.PI * 2; a.add(b); rotor.add(a); }
    g.add(rotor); g.userData.moving = { rotor };
    Tube(g, [[4, 8, -14], [2, 3, -6], [0, 0, 0]], 1.1, M('wred', () => std(0xd22))); Tube(g, [[16, 8, -14], [18, 3, -6], [20, 0, 0]], 1.1, M('wblack', () => std(0x151515)));
  },
  // --- tik turgan qismlar ---
  led(g, p) { const col = new THREE.Color(LED_COLORS[p.props.color].hex); kicad(g, 'led', q => buildLed(q, p.props.color, [0, 10], 5, LED_COLORS[p.props.color].hex), { x: 10, ry: Math.PI, mat: ledMat(g, col) }); },
  rgbled(g) { kicad(g, 'rgbled', q => buildLed(q, 'rgb', [0, 10, 20, 30], 15, '#f2f2f2', 9.5), { mat: ledMat(g, new THREE.Color('#f2f2f2')) }); },
  capacitor(g) { kicad(g, 'capacitor', q => BUILD.capacitorProc(q)); },
  capacitorProc(g) {
    leg(g, 0, 0, 7); leg(g, 10, 0, 7);
    Cy(g, 9, 24, M('capblue', () => std(0x1f3f9a, { roughness: 0.3 })), 5, 7 + 12, 0);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(9.05, 9.05, 24, 24, 1, true, -0.55, 1.1), M('capstripe', () => std(0xd6deea, { roughness: 0.3 }))); st.position.set(5, 19, 0); g.add(st);
    Cy(g, 8.6, 0.6, MAT.steel(), 5, 31.3, 0);
  },
  mosfet(g) { kicad(g, 'to220', q => BUILD.mosfetProc(q)); },
  mosfetProc(g) {
    [0, 10, 20].forEach(x => leg(g, x, 0, 10));
    const lbl = new THREE.MeshStandardMaterial({ map: label('IRLZ44N', 30, 24, '#151617', '#9aa0a6', 'bold 9px Segoe UI'), roughness: 0.5 });
    const k = MAT.black(); const m = new THREE.Mesh(new THREE.BoxGeometry(30, 24, 5), [k, k, k, k, lbl, k]); m.position.set(10, 22, 0); g.add(m);
    const tab = B(g, 30, 16, 1.4, MAT.steel(), 10, 42, -1.8); Cy(g, 3.6, 2, MAT.dark(), 10, 42, -1.8, 'z');
  },
  npn(g) { kicad(g, 'to92', q => to92(q, '2N2222')); },
  tmp36(g) { kicad(g, 'to92', q => to92(q, 'TMP36')); },
  lamp(g) {
    leg(g, 0, 0, 6); leg(g, 20, 0, 6);
    Cy(g, 10, 14, MAT.steel(), 10, 13, 0); for (let i = 0; i < 3; i++) Cy(g, 10.4, 1.2, M('thread', () => std(0x9aa1a8, { metalness: 0.9 })), 10, 9 + i * 4, 0);
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xfffbf0, roughness: 0.05, transmission: 0.7, transparent: true, opacity: 0.55, emissive: 0xffc53d, emissiveIntensity: 0 });
    Sp(g, 19, mat, 10, 38, 0); Tube(g, [[6, 20, 0], [6, 36, 0], [10, 40, 0], [14, 36, 0], [14, 20, 0]], 0.5, MAT.lead(), 16);
    const fil = Tube(g, [[6, 36, 0], [8, 38, 1], [10, 36, -1], [12, 38, 1], [14, 36, 0]], 0.6, std(0x5b4636, { emissive: 0xffaa00, emissiveIntensity: 0 }), 16);
    g.userData.glow = [mat, fil.material]; g.userData.lamp = true;
  },
  tilt(g) { leg(g, 0, 0, 8); leg(g, 10, 0, 8); const t = new THREE.Group(); t.position.set(5, 8, 0); Cy(t, 6, 22, MAT.steel(), 0, 11, 0); Cy(t, 6.2, 3, MAT.dark(), 0, 22, 0); g.add(t); g.userData.moving = { tilt: t }; },
  switch(g) { [0, 10, 20].forEach(x => leg(g, x, 0, 6)); B(g, 34, 14, 10, MAT.steel(), 10, 13, 0); const s = new THREE.Group(); s.position.set(0, 20, 0); B(s, 8, 10, 6, MAT.black(), 0, 5, 0); g.add(s); g.userData.moving = { slider: s }; },
  ldr(g) {
    leg(g, 0, 0, 8); leg(g, 20, 0, 8);
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const q = cv.getContext('2d'); q.fillStyle = '#e9c88a'; q.fillRect(0, 0, 128, 128); q.strokeStyle = '#9b3b1a'; q.lineWidth = 9; q.beginPath(); q.moveTo(18, 30); for (let i = 0; i < 4; i++) { q.lineTo(110, 30 + i * 22); q.lineTo(110, 41 + i * 22); q.lineTo(18, 41 + i * 22); q.lineTo(18, 52 + i * 22); } q.stroke();
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const side = M('ldrside', () => std(0xd7a24f)); const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.25 });
    const m = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.5, 4, 32), [side, face, face]); m.rotation.x = Math.PI / 2; m.position.set(10, 18, 0); g.add(m);
  },
  motor(g) {
    leg(g, 0, 0, 12); leg(g, 30, 0, 12);
    Cy(g, 19, 44, MAT.steel(), 15, 12 + 22, 0); Cy(g, 19.2, 10, M('motorcap', () => std(0x2b2d30)), 15, 17, 0); Cy(g, 7, 4, MAT.steel(), 15, 58, 0); Cy(g, 1.8, 14, MAT.steel(), 15, 66, 0);
    const rotor = new THREE.Group(); rotor.position.set(15, 74, 0);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(7, 1.2, 18), M('prop', () => std(0xfacc15))); b.position.z = -10; b.rotation.z = 0.4; const a = new THREE.Group(); a.rotation.y = i / 3 * Math.PI * 2; a.add(b); rotor.add(a); }
    Cy(rotor, 3.5, 4, MAT.dark(), 0, 0, 0); g.add(rotor); g.userData.moving = { rotor };
  }
};
function buildLed(g, color, legs, cx, hex, R = 6.2) {
  const col = new THREE.Color(hex);
  legs.forEach((x, i) => Tube(g, [[x, 0, 0], [x, 8, 0], [x + (cx - x) * 0.35, 12, 0], [x + (cx - x) * 0.35, 19, 0]], 0.8, MAT.lead(), 10));
  const mat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.12, transmission: 0.25, thickness: 6, transparent: true, opacity: 0.9, emissive: col, emissiveIntensity: 0, clearcoat: 1 });
  Cy(g, R + 1, 2, mat, cx, 19, 0); Cy(g, R, 9, mat, cx, 24.5, 0); Sp(g, R, mat, cx, 29, 0, true);
  B(g, 2.6, 6, 1, M('anvil', () => std(0x6b6f73, { metalness: 0.8 })), cx - 1.5, 23, 0);
  g.userData.glow = [mat]; g.userData.ledColor = col; g.userData.ledTop = [cx, 26];
}
function to92(g, txt) {
  [0, 10, 20].forEach(x => leg(g, x, 0, 10));
  const k = MAT.black();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 14, 28, 1, false, Math.PI / 2, Math.PI), k); body.position.set(10, 17, 0); g.add(body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(15, 14), new THREE.MeshStandardMaterial({ map: label(txt, 15, 14, '#141516', '#9aa0a6', 'bold 14px Segoe UI') })); face.position.set(10, 17, 0.01); g.add(face);
}

// ---------- qism modelini qurish ----------
// opts.live — 3D ko'rinish uchun (tekstura dinamik yangilanadi); opts.noMoving — sprite uchun harakatlanuvchi qismlarsiz
export function buildPart(p, opts = {}) {
  const def = PARTS[p.type], g = new THREE.Group(); g.userData = {};
  const sl = SLAB[p.type] || (def.svgOnly ? [[def.box[0], def.box[1], def.box[2], Math.min(def.box[3], 6)], 4, 'dark'] : null);
  if (sl) {
    const [[a, b, c, d], th, mk] = sl;
    B(g, c - a, th, d - b, MAT[mk](), (a + c) / 2, th / 2, (b + d) / 2);
    const tx = svgTexture(def, p, opts.st || null, p.type === 'uno' || p.type === 'breadboard' ? 4 : 6);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(tx.w, tx.h), new THREE.MeshStandardMaterial({ map: tx.tex, transparent: true, alphaTest: 0.04, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
    plane.rotation.x = -Math.PI / 2; plane.position.set(tx.x0 + tx.w / 2, th + 0.12, tx.y0 + tx.h / 2); g.add(plane);
    g.userData.tex = tx;
  }
  if (BUILD[p.type]) BUILD[p.type](g, p);
  applyExt(g, p, opts);
  const mv = g.userData.moving;
  if (opts.noMoving && mv) for (const o of Object.values(mv)) if (o && o.isObject3D) o.visible = false;
  tagMesh(g);
  g.userData.ready = g.userData.tex ? g.userData.tex.ready : Promise.resolve();
  return g;
}

// ---------- butun sxema ----------
export class CircuitModel {
  constructor() { this.group = new THREE.Group(); this.items = []; }
  build(circuit) {
    this.group.clear(); this.items = []; this.circuit = circuit;
    this.nl = buildNetlist(circuit, PARTS);
    const base = {}, top = {};
    const order = [...circuit.parts].sort((a, b) => (a.type === 'breadboard' ? -2 : a.type === 'uno' ? -1 : 0) - (b.type === 'breadboard' ? -2 : b.type === 'uno' ? -1 : 0));
    for (const p of order) {
      let bh = 0;
      for (const q of PARTS[p.type].pinList(p)) { const sk = this.nl.plugged.get(p.id + ':' + q.n); if (sk) bh = Math.max(bh, top[sk.split(':')[0]] ?? 0); }
      base[p.id] = bh; top[p.id] = bh + (p.type === 'uno' ? 23 : p.type === 'breadboard' ? 32 : 4);
    }
    this.base = base; this.top = top;
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    const readies = [];
    for (const p of circuit.parts) {
      const def = PARTS[p.type];
      const g = buildPart(p, { live: true });
      const holder = new THREE.Group(); holder.position.set(p.x, base[p.id], p.y); holder.rotation.y = -(p.rot || 0) * Math.PI / 180; holder.add(g);
      this.group.add(holder); readies.push(g.userData.ready);
      const it = { p, def, g, holder, sig: '' };
      if (g.userData.glow) { const L = new THREE.PointLight(g.userData.ledColor || 0xffc56b, 0, g.userData.lamp ? 420 : 170, 1.5); const [lx, ly] = g.userData.ledTop || [10, 38]; L.position.set(lx, ly, 0); g.add(L); it.light = L; }
      this.items.push(it);
      const [a, b, c, d] = def.box;
      for (const [x, y] of [[a, b], [c, b], [a, d], [c, d]]) { const [rx, ry] = rotPt(x, y, p.rot || 0); x0 = Math.min(x0, p.x + rx); x1 = Math.max(x1, p.x + rx); z0 = Math.min(z0, p.y + ry); z1 = Math.max(z1, p.y + ry); }
    }
    for (const w of circuit.wires) this.wire(w);
    if (!circuit.parts.length) { x0 = z0 = -200; x1 = z1 = 200; }
    this.bounds = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.max(160, Math.hypot(x1 - x0, z1 - z0) / 2) };
    return Promise.all(readies);
  }
  pinWorld(e) {
    const p = this.circuit.parts.find(q => q.id === e.p); if (!p) return null;
    const q = PARTS[p.type].pinList(p).find(x => x.n === e.n); if (!q) return null;
    const [rx, ry] = rotPt(q.x, q.y, p.rot || 0);
    const h = p.type === 'breadboard' || p.type === 'uno' ? this.top[p.id] : (this.base[p.id] || 0) + 2;
    return new THREE.Vector3(p.x + rx, h, p.y + ry);
  }
  wire(w) {
    const a = this.pinWorld(w.a), b = this.pinWorld(w.b); if (!a || !b) return;
    const lift = 16 + Math.min(40, a.distanceTo(b) * 0.06), hi = Math.max(a.y, b.y) + lift;
    const pts = [a, new THREE.Vector3(a.x, a.y + lift * 0.6, a.z), ...(w.pts || []).map(([x, z]) => new THREE.Vector3(x, hi, z)), new THREE.Vector3(b.x, b.y + lift * 0.6, b.z), b];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.4);
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(24, pts.length * 14), 1.5, 8, false), M('wire' + w.color, () => std(w.color, { roughness: 0.45 })));
    m.castShadow = true; m.userData.wire = w; this.group.add(m);
    m.userData.curve = curve;
    for (const e of [a, b]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 5, 10), MAT.lead()); c.position.copy(e).add(new THREE.Vector3(0, 2, 0)); c.userData.wireEnd = w; this.group.add(c); }
  }
  // simulyatsiya holatini modelga o'tkazish
  update(stMap, dt, refreshTex) {
    for (const it of this.items) {
      const st = (stMap && stMap[it.p.id]) || {}, u = it.g.userData, mv = u.moving || {};
      if (u.glow) {
        let b = st.b || 0;
        if (it.p.type === 'rgbled') { const c = st.rgb || [0, 0, 0]; b = Math.max(...c); u.glow[0].emissive.setRGB(...c.map(v => Math.min(1, v))); }
        if (it.p.type === 'traffic') { const tb = st.b || {}; u.glow.forEach((m, i) => m.emissiveIntensity = Math.min(1.4, [tb.r, tb.y, tb.g][i] || 0) * 2.2); b = 0; }
        else u.glow.forEach(m => m.emissiveIntensity = Math.min(1.3, b) * (u.lamp ? 3 : 2.4));
        if (it.light) it.light.intensity = Math.min(1.3, b) * (u.lamp ? 4000 : 1200);
      }
      if (u.unoLeds) { u.unoLeds[0].material.emissiveIntensity = st.l13 ? 2 : 0; u.unoLeds[1].material.emissiveIntensity = st.tx > 0 ? 2 : 0; u.unoLeds[3].material.emissiveIntensity = st.run ? 2 : 0; }
      if (mv.horn) mv.horn.rotation.y = -((st.ang ?? 90) - 90) * Math.PI / 180;
      if (mv.rotor) mv.rotor.rotation.y = -(st.ang || 0);
      if (mv.cap) mv.cap.scale.y = st.pressed ? 0.35 : 1;
      if (mv.knob) mv.knob.rotation.y = -(-135 + 270 * it.p.props.pos) * Math.PI / 180;
      if (mv.stick) { mv.stick.position.x = mv_base(mv, 0) + (it.p.props.x - 0.5) * 16; mv.stick.position.z = mv_base(mv, 1) + (0.5 - it.p.props.y) * 16; mv.stick.rotation.z = -(it.p.props.x - 0.5) * 0.7; mv.stick.rotation.x = -(0.5 - it.p.props.y) * 0.7; }
      if (mv.tilt) mv.tilt.rotation.z = it.p.props.on ? -0.6 : 0;
      if (mv.slider) mv.slider.position.x = it.p.props.on ? 20 : 0;
      if (u.magnet) u.magnet.visible = !!it.p.props.on;
      if (refreshTex && u.tex && it.def.dyn) { const sig = it.def.dyn(it.p, st); if (sig !== it.sig) { it.sig = sig; u.tex.draw(st); } }
    }
  }
}
const mv_base = (mv, i) => mv.base ? mv.base[i] : 0;
