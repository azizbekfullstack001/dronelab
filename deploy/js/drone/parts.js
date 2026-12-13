// Dron qismlarining 3D modellari (o'lchamlar metrda, real 5 dyuymli kvadrokopter o'lchamlariga yaqin)
import * as THREE from 'three';
import { textTexture } from '../common/scene3d.js';

const V3 = THREE.Vector3;

// ---- Balandliklar (rama pastidan, metrda) ----
export const H = {
  BP: 0.002,      // pastki plastina qalinligi (0..0.002)
  ARM0: 0.002,    // qo'llar pastki plastina ustida
  ARM_T: 0.005,   // qo'l qalinligi 5 mm
  MOTOR: 0.007,   // motor asosi qo'l ustida
  ESC: 0.0105,    // 4-in-1 ESC platasi markazi
  FC: 0.0195,     // parvoz kontrolleri platasi markazi
  VTX: 0.026,     // VTX platasi markazi
  TOP: 0.032,     // ustki plastina (pasti)
  TOP_T: 0.002,
  BAT: 0.034      // batareya ustki plastinada
};
H.ESC_TOP = H.ESC + 0.0008;
H.FC_TOP = H.FC + 0.0008;
export const PROP_OFF = 0.0235;      // propeller markazi motor asosidan balandligi
export const STACK = 0.01525;        // 30.5 × 30.5 mm stek teshiklari
export const STANDOFF = [0.0195, 0.052];

// ---- Uglerod tolasi teksturasi ----
function carbonTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const v = ((x + y) % 2) ? 30 : 42;
    const grd = g.createLinearGradient(x * 8, y * 8, x * 8 + ((x + y) % 2 ? 8 : 0), y * 8 + ((x + y) % 2 ? 0 : 8));
    grd.addColorStop(0, `rgb(${v},${v + 2},${v + 5})`); grd.addColorStop(0.5, `rgb(${v + 16},${v + 18},${v + 22})`); grd.addColorStop(1, `rgb(${v},${v + 2},${v + 5})`);
    g.fillStyle = grd; g.fillRect(x * 8, y * 8, 8, 8);
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(160, 160);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const CARBON_TEX = carbonTexture();

const M = {
  carbon: new THREE.MeshStandardMaterial({ map: CARBON_TEX, roughness: 0.38, metalness: 0.25 }),
  alu: new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.3, metalness: 0.8 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xd0d4da, roughness: 0.25, metalness: 0.9 }),
  darkSteel: new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.35, metalness: 0.85 }),
  statorCore: new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.5, metalness: 0.6 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xc8752f, roughness: 0.32, metalness: 0.95 }),
  bell: new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.28, metalness: 0.85, side: THREE.DoubleSide }),
  motorBase: new THREE.MeshStandardMaterial({ color: 0x1f2227, roughness: 0.35, metalness: 0.8 }),
  chip: new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.4 }),
  fet: new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: 0.5, metalness: 0.2 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd9ae4a, roughness: 0.25, metalness: 1 }),
  xt60: new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.45 }),
  wireR: new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.55 }),
  wireB: new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.55 }),
  wireY: new THREE.MeshStandardMaterial({ color: 0xf5c400, roughness: 0.55 }),
  wireW: new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.55 }),
  strap: new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.95 }),
  lens: new THREE.MeshStandardMaterial({ color: 0x0b1530, roughness: 0.04, metalness: 0.6 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.8 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.6 }),
  ceramic: new THREE.MeshStandardMaterial({ color: 0xe9e3d2, roughness: 0.5 }),
  solder: new THREE.MeshStandardMaterial({ color: 0xe6e9ee, roughness: 0.12, metalness: 1 })
};
export const MATS = M;
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
const cyl = (r1, r2, h, m, seg = 16) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m);

// Kichik matnli yorliq-plastinka (plata ustidagi yozuvlar)
export function decal(lines, w, h, { fg = '#e8e8e8', font = 'bold 40px Consolas', px = 256 } = {}) {
  const tex = textTexture(lines, { w: px, h: Math.round(px * h / w), bg: 'rgba(0,0,0,0)', fg, font });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

// ---- 2D shakl yordamchilari ----
function rrect(w, d, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function hole(s, x, y, r) { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); s.holes.push(p); }
function slotHole(s, x1, x2, y, hw) {
  const p = new THREE.Path(); p.moveTo(x1, y - hw); p.lineTo(x2, y - hw); p.absarc(x2, y, hw, -Math.PI / 2, Math.PI / 2, false);
  p.lineTo(x1, y + hw); p.absarc(x1, y, hw, Math.PI / 2, Math.PI * 1.5, false); s.holes.push(p);
}
// Shakl (XY) → gorizontal plastina: qalinlik +Y bo'yicha, shakl y → −z
function plate(shape, t, m = M.carbon) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: 12 });
  g.rotateX(-Math.PI / 2);
  return new THREE.Mesh(g, m);
}

// ---- Geometriya: motorlar joyi ----
export function motorAngles(arms) {
  // burchak: oldinga (−z) dan o'ngga (+x) qarab, soat yo'nalishida
  const start = arms === 4 ? 45 : arms === 6 ? 30 : 22.5;
  return Array.from({ length: arms }, (_, i) => (start + i * 360 / arms) * Math.PI / 180);
}
// To'g'ri aylanish yo'nalishlari: juft — CCW, toq — CW (diagonallar bir xil)
export function correctDirs(arms) { return Array.from({ length: arms }, (_, i) => i % 2 === 0 ? 'CCW' : 'CW'); }
export function motorPos(arms, L) { return motorAngles(arms).map(a => new V3(Math.sin(a) * L, 0, -Math.cos(a) * L)); }

// ---- Kavsharlash padlari (dron koordinatalarida) ----
// Motor i (4 qo'lli) uchun 3 ta faza padi ESC chetida
export function motorPads(p) {
  const sx = Math.sign(p.x) || 1, sz = Math.sign(p.z) || 1;
  return [0, 1, 2].map(k => new V3(sx * 0.0195, H.ESC_TOP + 0.0002, sz * (0.006 + k * 0.0055)));
}
export const BAT_PADS = { '+': new V3(0.0065, H.ESC_TOP + 0.0002, 0.0205), '-': new V3(-0.0065, H.ESC_TOP + 0.0002, 0.0205) };
export const FC_PADS = { '5V': new V3(-0.0075, H.FC_TOP + 0.0002, 0.0155), 'G': new V3(-0.0025, H.FC_TOP + 0.0002, 0.0155), 'R2': new V3(0.0025, H.FC_TOP + 0.0002, 0.0155), 'T2': new V3(0.0075, H.FC_TOP + 0.0002, 0.0155) };

// Motor simining yo'li: t=0 — bo'sh uchi padning yonida, t=1 — padga yotqizilgan
export function motorWirePoints(p, k, pad, t = 1) {
  const u = new V3(-p.x, 0, -p.z).normalize();               // markazga
  const perp = new V3(-u.z, 0, u.x).multiplyScalar((k - 1) * 0.0021);
  const s = p.clone().addScaledVector(u, 0.0125).add(perp); s.y = H.MOTOR + 0.0022;
  const m1 = p.clone().multiplyScalar(0.55).add(perp); m1.y = H.MOTOR + 0.0012;
  const m2 = p.clone().multiplyScalar(0.36).add(perp); m2.y = H.MOTOR + 0.0016;
  const out = new V3(Math.sign(pad.x) * 0.006, 0.005, 0.001 * (k - 1));
  const end = pad.clone().addScaledVector(out, 1 - t); end.y += 0.0004;
  const pre = end.clone().add(new V3(Math.sign(pad.x) * 0.004, 0.0018, 0));
  return [s, m1, m2, pre, end];
}

// Egiluvchan sim (TubeGeometry ni qayta quradi)
export class Lead {
  constructor(m, r = 0.0008, seg = 24) {
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), m); this.r = r; this.seg = seg;
    this.mesh.castShadow = true;
  }
  set(points) {
    const c = new THREE.CatmullRomCurve3(points);
    this.mesh.geometry.dispose();
    this.mesh.geometry = new THREE.TubeGeometry(c, this.seg, this.r, 6);
    return this;
  }
}

// =================== RAMA ===================
// Rama alohida bo'laklardan iborat: pastki plastina, qo'llar, tirgaklar, kamera plastinalari, ustki plastina.
// Har bo'lakda userData.asm = { p, r } — yig'ilgan holatdagi joyi.
export function makeFrameKit({ arms = 4, L = 0.11, accent = 0x7c3aed } = {}) {
  const alu = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.3, metalness: 0.8 });
  const kit = { arms: [], standoffs: [], stackBolts: [] };
  const asm = (o, p, r = 0) => { o.userData.asm = { p, r }; return shadow(o); };

  // pastki plastina
  const bs = rrect(0.05, 0.115, 0.008);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, y]) => { hole(bs, x * STACK, y * STACK, 0.0016); hole(bs, x * STANDOFF[0], y * STANDOFF[1], 0.0016); });
  slotHole(bs, -0.006, 0.006, 0.034, 0.0035); slotHole(bs, -0.006, 0.006, -0.034, 0.0035);
  const bottom = new THREE.Group(); bottom.name = 'bottom';
  bottom.add(plate(bs, H.BP));
  kit.bottom = asm(bottom, new V3(0, 0, 0));

  // qo'llar
  const R = 0.0145, w = 0.009, ix = Math.sqrt(R * R - w * w), r0 = 0.02;
  motorAngles(arms).forEach(a => {
    const s = new THREE.Shape();
    s.moveTo(r0, -w * 0.8); s.lineTo(L - ix - 0.02, -w); s.lineTo(L - ix, -w);
    const ang = Math.PI - Math.asin(w / R);
    s.absarc(L, 0, R, -ang, ang, false);
    s.lineTo(L - ix - 0.02, w); s.lineTo(r0, w * 0.8); s.quadraticCurveTo(r0 - 0.004, 0, r0, -w * 0.8);
    for (let k = 0; k < 4; k++) { const q = Math.PI / 4 + k * Math.PI / 2; hole(s, L + Math.cos(q) * 0.0066, Math.sin(q) * 0.0066, 0.0013); }
    hole(s, L, 0, 0.0038);
    if (L - 0.024 > 0.048) slotHole(s, 0.046, L - 0.024, 0, 0.0028);
    hole(s, 0.026, 0, 0.0016); hole(s, 0.036, 0, 0.0016);
    const arm = new THREE.Group(); arm.name = 'arm';
    arm.add(plate(s, H.ARM_T));
    // qo'l vintlari (ichki uchida)
    [0.026, 0.036].forEach(x => { const b = boltHead(); b.position.set(x, H.ARM_T, 0); b.userData.bolt = true; b.visible = false; arm.add(b); });
    kit.arms.push(asm(arm, new V3(0, H.ARM0, 0), Math.PI / 2 - a));
  });

  // tirgaklar (standoff) — 25 mm
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => {
    const g = new THREE.Group(); g.name = 'standoff';
    const geo = new THREE.CylinderGeometry(0.0027, 0.0027, H.TOP - H.BP, 6); geo.translate(0, (H.TOP - H.BP) / 2, 0);
    g.add(new THREE.Mesh(geo, alu));
    kit.standoffs.push(asm(g, new V3(x * STANDOFF[0], H.BP, z * STANDOFF[1])));
  });

  // stek vintlari (30.5 mm)
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => {
    const g = new THREE.Group(); g.name = 'stackBolt';
    const geo = new THREE.CylinderGeometry(0.0014, 0.0014, 0.0245, 10); geo.translate(0, 0.0122, 0);
    g.add(new THREE.Mesh(geo, M.steel));
    kit.stackBolts.push(asm(g, new V3(x * STACK, H.BP, z * STACK)));
  });

  // kamera yon plastinalari
  const cs = rrect(0.03, 0.028, 0.006); hole(cs, 0.002, 0.002, 0.0016); hole(cs, -0.009, -0.008, 0.0014); hole(cs, 0.009, -0.008, 0.0014);
  const camPlates = new THREE.Group(); camPlates.name = 'camPlates';
  [-1, 1].forEach(sx => {
    const geo = new THREE.ExtrudeGeometry(cs, { depth: 0.002, bevelEnabled: false, curveSegments: 8 });
    geo.rotateY(Math.PI / 2); geo.translate(sx * 0.0115 - 0.001, 0.014, 0);
    camPlates.add(new THREE.Mesh(geo, M.carbon));
  });
  kit.camPlates = asm(camPlates, new V3(0, H.BP, -0.048));

  // ustki plastina
  const ts = rrect(0.042, 0.108, 0.007);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, y]) => hole(ts, x * STANDOFF[0], y * STANDOFF[1], 0.0016));
  [-0.026, 0.026].forEach(y => slotHole(ts, -0.011, 0.011, y, 0.002));
  slotHole(ts, -0.006, 0.006, 0, 0.004);
  const top = new THREE.Group(); top.name = 'top';
  top.add(plate(ts, H.TOP_T));
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => { const b = boltHead(); b.position.set(x * STANDOFF[0], H.TOP_T, z * STANDOFF[1]); b.userData.bolt = true; b.visible = false; top.add(b); });
  kit.top = asm(top, new V3(0, H.TOP, 0));
  return kit;
}

export function boltHead() {
  const g = new THREE.Group();
  const h = cyl(0.0028, 0.0028, 0.0018, M.darkSteel, 20); h.position.y = 0.0009; g.add(h);
  const sock = cyl(0.0012, 0.0012, 0.0004, M.chip, 6); sock.position.y = 0.0018; g.add(sock);
  return g;
}
export function makeScrew(len = 0.008) {
  const g = new THREE.Group(); g.name = 'screw';
  g.add(boltHead());
  const s = cyl(0.0014, 0.0014, len, M.darkSteel, 8); s.position.y = -len / 2; g.add(s);
  return shadow(g);
}

// Yig'ilgan rama (loyiha va parvoz rejimlari uchun)
export function makeFrame(arms = 4, L = 0.11, accent) {
  const kit = makeFrameKit({ arms, L, accent });
  const g = new THREE.Group(); g.name = 'frame';
  const put = o => { o.position.copy(o.userData.asm.p); o.rotation.y = o.userData.asm.r; o.traverse(c => { if (c.userData.bolt) c.visible = true; }); g.add(o); };
  [kit.bottom, ...kit.arms, ...kit.standoffs, ...kit.stackBolts, kit.camPlates, kit.top].forEach(put);
  return g;
}

// =================== MOTOR ===================
const COIL_GEO = new THREE.BoxGeometry(0.0032, 0.0074, 0.0034);
export function makeMotor({ color = 0xd32f2f, scale = 1 } = {}) {
  const g = new THREE.Group(); g.name = 'motor';
  const accent = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.75, side: THREE.DoubleSide });
  const base = cyl(0.0125, 0.0135, 0.003, M.motorBase, 32); base.position.y = 0.0015; g.add(base);
  for (let k = 0; k < 4; k++) { const q = Math.PI / 4 + k * Math.PI / 2; const ear = box(0.004, 0.0015, 0.004, M.motorBase, Math.cos(q) * 0.0085, 0.00075, Math.sin(q) * 0.0085); g.add(ear); }
  const stator = cyl(0.0098, 0.0098, 0.0092, M.statorCore, 24); stator.position.y = 0.0082; g.add(stator);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const c = new THREE.Mesh(COIL_GEO, M.copper); c.position.set(Math.cos(a) * 0.0097, 0.0082, Math.sin(a) * 0.0097); c.rotation.y = -a; g.add(c);
  }
  // aylanadigan qo'ng'iroq (bell)
  const bell = new THREE.Group(); bell.name = 'bell'; g.add(bell);
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.0137, 0.0137, 0.0082, 10, 1, true, i * Math.PI / 3, Math.PI / 3 * 0.58), M.bell);
    seg.position.y = 0.0105; bell.add(seg);
  }
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0139, 0.0139, 0.0026, 40, 1, true), accent); band.position.y = 0.0052; bell.add(band);
  const band2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0139, 0.0139, 0.0022, 40, 1, true), M.bell); band2.position.y = 0.0157; bell.add(band2);
  const cs = new THREE.Shape(); cs.absarc(0, 0, 0.0139, 0, Math.PI * 2, false);
  for (let k = 0; k < 5; k++) { const q = k / 5 * Math.PI * 2; hole(cs, Math.cos(q) * 0.0083, Math.sin(q) * 0.0083, 0.0029); }
  const capGeo = new THREE.ExtrudeGeometry(cs, { depth: 0.0016, bevelEnabled: true, bevelThickness: 0.0003, bevelSize: 0.0003, bevelSegments: 2, curveSegments: 24 });
  capGeo.rotateX(-Math.PI / 2);
  const cap = new THREE.Mesh(capGeo, accent); cap.position.y = 0.0168; bell.add(cap);
  const hub = cyl(0.0045, 0.0045, 0.0022, M.darkSteel, 20); hub.position.y = 0.0195; bell.add(hub);
  const shaft = cyl(0.0025, 0.0025, 0.009, M.steel, 12); shaft.position.y = 0.0245; bell.add(shaft);
  g.scale.setScalar(scale);
  return shadow(g);
}

// =================== PROPELLER ===================
function bladeGeometry(R, chord, mirror) {
  const sh = new THREE.Shape();
  sh.moveTo(0, -chord * 0.3);
  sh.bezierCurveTo(R * 0.3, -chord * 0.6, R * 0.8, -chord * 0.55, R, -chord * 0.1);
  sh.bezierCurveTo(R * 1.01, chord * 0.2, R * 0.7, chord * 0.45, R * 0.3, chord * 0.4);
  sh.lineTo(0, chord * 0.3);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.0012, bevelEnabled: false, curveSegments: 10 });
  geo.rotateX(-Math.PI / 2);
  // burilish (pitch): uchiga qarab kamayadi
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const ang = (mirror ? -1 : 1) * (0.42 - 0.22 * (x / R));
    const y = p.getY(i);
    p.setY(i, y + z * Math.sin(ang));
    p.setZ(i, z * Math.cos(ang));
  }
  geo.computeVertexNormals();
  return geo;
}

export function makeProp(diamInch = 5, dir = 'CW', blades = 3, color) {
  const R = diamInch * 0.0254 / 2;
  const g = new THREE.Group(); g.name = 'prop';
  const col = color ?? (dir === 'CW' ? 0x22d3ee : 0xa78bfa);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.3, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
  const geo = bladeGeometry(R, R * 0.28, dir === 'CW');
  for (let i = 0; i < blades; i++) {
    const b = new THREE.Mesh(geo, mat); b.rotation.y = i * Math.PI * 2 / blades; g.add(b);
  }
  const hub = cyl(0.0062, 0.0062, 0.006, mat, 20); g.add(hub);
  const nut = new THREE.Group(); nut.name = 'nut';
  const n1 = cyl(0.0042, 0.0042, 0.0035, M.steel, 6); n1.position.y = 0.0018; nut.add(n1);
  const n2 = cyl(0.0036, 0.0028, 0.0016, new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.5 }), 16); n2.position.y = 0.0043; nut.add(n2);
  nut.position.y = 0.003; g.add(nut);
  // aylanish "diski" (tez aylanganda ko'rinadi)
  const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  disc.rotation.x = -Math.PI / 2; disc.name = 'disc'; g.add(disc);
  g.userData = { dir, mat, disc, R, nut };
  shadow(g); disc.castShadow = false; disc.receiveShadow = false;
  return g;
}

// =================== ELEKTRONIKA ===================
export function makeESC({ color = 0x15171b, amps = 45 } = {}) {
  const g = new THREE.Group(); g.name = 'esc';
  const pcb = mat(color, { roughness: 0.55 });
  g.add(box(0.044, 0.0016, 0.046, pcb));
  // MOSFET guruhlari (har motor uchun 6 ta)
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++)
      g.add(box(0.0042, 0.0011, 0.0036, M.fet, sx * (0.0085 + c * 0.0048), 0.0013, sz * (0.0055 + r * 0.0046)));
    g.add(box(0.0035, 0.0008, 0.0035, M.chip, sx * 0.004, 0.0012, sz * 0.019));
  });
  // motor padlari
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
    for (let k = 0; k < 3; k++) g.add(box(0.0036, 0.0003, 0.0027, M.gold, sx * 0.0195, 0.00095, sz * (0.006 + k * 0.0055)));
  });
  // batareya padlari
  g.add(box(0.0056, 0.0003, 0.0038, M.gold, 0.0065, 0.00095, 0.0205));
  g.add(box(0.0056, 0.0003, 0.0038, M.gold, -0.0065, 0.00095, 0.0205));
  const lp = decal(['+'], 0.004, 0.004, { fg: '#ff5a5a', font: 'bold 120px Segoe UI' }); lp.position.set(0.0065, 0.00085, 0.0165); g.add(lp);
  const lm = decal(['−'], 0.004, 0.004, { fg: '#ffffff', font: 'bold 120px Segoe UI' }); lm.position.set(-0.0065, 0.00085, 0.0165); g.add(lm);
  const nm = decal([`${amps}A 4in1`], 0.016, 0.004, { fg: '#bfc7d5', font: 'bold 44px Consolas' }); nm.position.set(0, 0.00085, -0.004); g.add(nm);
  // stek teshiklaridagi rezina amortizatorlar
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.0021, 0.0009, 8, 16), M.rubber); t.rotation.x = Math.PI / 2; t.position.set(sx * STACK, 0.0009, sz * STACK); g.add(t);
    const b = t.clone(); b.position.y = -0.0009; g.add(b);
  });
  g.add(box(0.009, 0.0026, 0.0032, M.white, 0, 0.0021, -0.0185)); // FC ulagichi
  return shadow(g);
}

export function makeFC({ color = 0x0b2447, name = 'F722' } = {}) {
  const g = new THREE.Group(); g.name = 'fc';
  g.add(box(0.036, 0.0016, 0.036, mat(color, { roughness: 0.55 })));
  const mcu = box(0.009, 0.0012, 0.009, M.chip, 0, 0.0014, -0.002); mcu.rotation.y = Math.PI / 4; g.add(mcu);
  g.add(box(0.003, 0.001, 0.003, M.chip, 0.008, 0.0013, 0.005));                  // giroskop
  g.add(box(0.0042, 0.0009, 0.0028, M.chip, -0.008, 0.0012, 0.006));              // OSD
  g.add(box(0.004, 0.0026, 0.0088, M.steel, -0.0165, 0.0021, -0.002));           // USB-C
  g.add(box(0.0016, 0.0006, 0.0012, new THREE.MeshBasicMaterial({ color: 0x3b82f6 }), 0.012, 0.0011, -0.012));
  const led = box(0.0016, 0.0006, 0.0012, new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0.014, 0.0011, -0.012); led.name = 'led'; g.add(led);
  g.add(box(0.0026, 0.001, 0.0026, M.white, -0.011, 0.0013, -0.012));            // BOOT tugmasi
  Object.entries(FC_PADS).forEach(([k, p]) => g.add(box(0.0028, 0.0003, 0.0026, M.gold, p.x, 0.00095, p.z)));
  const lab = decal(['5V  G  R2  T2'], 0.022, 0.0032, { fg: '#e5e7eb', font: 'bold 44px Consolas', px: 384 }); lab.position.set(0, 0.00085, 0.0124); g.add(lab);
  const nm = decal([name], 0.012, 0.004, { fg: '#93c5fd', font: 'bold 60px Consolas' }); nm.position.set(0.006, 0.00085, -0.012); g.add(nm);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.0021, 0.0009, 8, 16), M.rubber); t.rotation.x = Math.PI / 2; t.position.set(sx * STACK, 0.0009, sz * STACK); g.add(t);
  });
  g.add(box(0.009, 0.0024, 0.0032, M.white, 0, -0.002, -0.0155));
  return shadow(g);
}

export function makeCap({ uf = 470, v = 35 } = {}) {
  const g = new THREE.Group(); g.name = 'cap';
  const r = 0.0034 + uf / 1000 * 0.0017, len = 0.009 + uf / 1000 * 0.006;
  const sleeve = v >= 35 ? 0x1d4ed8 : v >= 25 ? 0x18181b : 0x7c2d12;
  const body = cyl(r, r, len, mat(sleeve, { roughness: 0.35 }), 24); body.rotation.x = Math.PI / 2; g.add(body);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.0001, r + 0.0001, len * 0.98, 12, 1, true, -0.5, 1.0), mat(0xe5e7eb));
  stripe.rotation.x = Math.PI / 2; g.add(stripe);
  const top = cyl(r * 0.92, r * 0.92, 0.0003, M.steel, 24); top.rotation.x = Math.PI / 2; top.position.z = len / 2 + 0.00015; g.add(top);
  g.userData = { r, len, legs: { '+': new V3(0.0013, 0, -len / 2), '-': new V3(-0.0013, 0, -len / 2) } };
  return shadow(g);
}

export function makeRX({ kind = 'elrs' } = {}) {
  const g = new THREE.Group(); g.name = 'rx';
  const col = kind === 'frsky' ? 0xf3f4f6 : kind === 'tbs' ? 0x111827 : 0x0f172a;
  const w = kind === 'tbs' ? 0.014 : 0.011, d = kind === 'tbs' ? 0.02 : 0.017, h = kind === 'tbs' ? 0.004 : 0.0022;
  g.add(box(w, h, d, mat(col, { roughness: 0.35, transparent: kind === 'elrs', opacity: 0.92 })));
  if (kind === 'elrs') { g.add(box(0.006, 0.0008, 0.006, M.chip, 0, h / 2, -0.002)); g.add(box(0.003, 0.0006, 0.004, M.ceramic, 0, h / 2, 0.006)); }
  if (kind === 'tbs') { const st = decal(['TBS'], 0.01, 0.005, { fg: '#ffffff', font: 'bold 90px Segoe UI' }); st.position.y = h / 2 + 0.0001; g.add(st); }
  if (kind === 'frsky') { const st = decal(['FrSky'], 0.01, 0.004, { fg: '#1d4ed8', font: 'bold 70px Segoe UI' }); st.position.y = h / 2 + 0.0001; g.add(st); }
  // T-antenna
  const ant = new THREE.Group();
  [-1, 1].forEach(s => {
    const c = new THREE.QuadraticBezierCurve3(new V3(0, 0, d / 2), new V3(s * 0.004, 0.002, d / 2 + 0.012), new V3(s * 0.016, 0.006, d / 2 + 0.03));
    ant.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.0006, 5), M.wireB));
    const tip = cyl(0.0011, 0.0011, 0.012, M.white, 8); tip.position.set(s * 0.022, 0.0075, d / 2 + 0.036); tip.rotation.z = Math.PI / 2 - s * 0.2; tip.rotation.y = s * 0.6; ant.add(tip);
  });
  g.add(ant);
  g.userData = { w, d, h };
  return shadow(g);
}

export function makeCamera({ sys = 'analog', mm = 19 } = {}) {
  const g = new THREE.Group(); g.name = 'camera';
  const s = mm / 1000, hd = sys === 'hd';
  const bodyM = mat(hd ? 0x3f444c : 0x111318, { roughness: 0.4, metalness: hd ? 0.6 : 0.1 });
  g.add(box(s, s, s * (hd ? 1.15 : 1), bodyM));
  const ring = cyl(s * 0.38, s * 0.42, s * 0.18, mat(hd ? 0x6b7280 : 0xdc2626, { roughness: 0.3, metalness: 0.7 }), 24);
  ring.rotation.x = Math.PI / 2; ring.position.z = -s * 0.56; g.add(ring);
  const barrel = cyl(s * 0.3, s * 0.32, s * 0.42, M.chip, 24); barrel.rotation.x = Math.PI / 2; barrel.position.z = -s * 0.8; g.add(barrel);
  const glass = cyl(s * 0.22, s * 0.22, 0.0006, M.lens, 24); glass.rotation.x = Math.PI / 2; glass.position.z = -s * 1.02; g.add(glass);
  [-1, 1].forEach(sx => { const b = cyl(0.0016, 0.0016, 0.0012, M.darkSteel, 12); b.rotation.z = Math.PI / 2; b.position.set(sx * (s / 2 + 0.0006), 0.002, 0); g.add(b); });
  g.add(box(s * 0.5, s * 0.25, 0.002, M.white, 0, -s * 0.2, s * 0.5 + 0.001));
  return shadow(g);
}

export function makeVTX({ sys = 'analog', mw = 400 } = {}) {
  const g = new THREE.Group(); g.name = 'vtx';
  if (sys === 'hd') {
    g.add(box(0.03, 0.007, 0.03, mat(0x23262b, { roughness: 0.35, metalness: 0.7 })));
    const fan = cyl(0.0105, 0.0105, 0.0008, M.chip, 28); fan.position.y = 0.0037; g.add(fan);
    for (let i = 0; i < 7; i++) { const b = box(0.009, 0.0005, 0.002, mat(0x4b5563), 0, 0.0042, 0); b.rotation.y = i / 7 * Math.PI * 2; b.position.set(Math.cos(i / 7 * 6.28) * 0.004, 0.0042, Math.sin(i / 7 * 6.28) * 0.004); g.add(b); }
    const nm = decal(['HD'], 0.008, 0.004, { fg: '#e5e7eb', font: 'bold 90px Segoe UI' }); nm.position.set(0.009, 0.0036, -0.011); g.add(nm);
  } else {
    g.add(box(0.026, 0.0016, 0.026, mat(0x1e3a8a, { roughness: 0.55 })));
    const can = box(0.014, 0.0025, 0.012, M.steel, -0.002, 0.002, -0.002); g.add(can);
    if (mw >= 1000) for (let i = 0; i < 6; i++) g.add(box(0.0016, 0.004, 0.012, mat(0x9ca3af, { metalness: 0.8, roughness: 0.3 }), -0.008 + i * 0.0026, 0.0052, -0.002));
    g.add(box(0.003, 0.002, 0.003, M.gold, 0.009, 0.0018, 0.0095));      // MMCX
    const nm = decal([`${mw}mW`], 0.012, 0.004, { fg: '#e5e7eb', font: 'bold 54px Consolas' }); nm.position.set(0.004, 0.00085, 0.009); g.add(nm);
  }
  return shadow(g);
}

export function makeAntenna() {
  const g = new THREE.Group(); g.name = 'antenna';
  const t = cyl(0.0015, 0.0015, 0.045, M.wireB, 8); t.position.y = 0.0225; g.add(t);
  const tip = cyl(0.0045, 0.0045, 0.011, mat(0xc62828), 16); tip.position.y = 0.048; g.add(tip);
  const cap2 = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xc62828)); cap2.position.y = 0.0535; g.add(cap2);
  g.rotation.x = 0.6;
  return shadow(g);
}

export function makeXT60({ female = false } = {}) {
  const g = new THREE.Group(); g.name = 'xt60';
  g.add(box(0.0158, 0.0078, 0.012, M.xt60));
  const ch = box(0.006, 0.0079, 0.004, M.xt60, 0.0065, 0, -0.0055); ch.rotation.y = 0.5; g.add(ch);
  [-0.0035, 0.0035].forEach(x => { const p = cyl(0.0018, 0.0018, 0.003, female ? M.chip : M.gold, 12); p.rotation.x = Math.PI / 2; p.position.set(x, 0, -0.0068); g.add(p); });
  const t = decal(['+   −'], 0.012, 0.003, { fg: '#7a5b00', font: 'bold 70px Segoe UI' }); t.position.set(0, 0.004, 0.002); g.add(t);
  return shadow(g);
}

export function makeSmokeStopper() {
  const g = new THREE.Group(); g.name = 'smoke';
  g.add(box(0.032, 0.0016, 0.022, mat(0xb91c1c, { roughness: 0.5 })));
  const bulbM = new THREE.MeshStandardMaterial({ color: 0xfff4c2, emissive: 0xffb020, emissiveIntensity: 0, transparent: true, opacity: 0.75, roughness: 0.1 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 16, 12), bulbM); bulb.position.set(-0.006, 0.0062, 0); g.add(bulb);
  const base = cyl(0.0035, 0.0035, 0.004, M.steel, 12); base.position.set(-0.006, 0.0022, 0); g.add(base);
  const x1 = makeXT60(); x1.scale.setScalar(0.9); x1.position.set(0.009, 0.0048, 0); g.add(x1);
  const nm = decal(['SMOKE STOPPER'], 0.02, 0.004, { fg: '#fff', font: 'bold 34px Segoe UI' }); nm.position.set(0.004, 0.00085, 0.0085); g.add(nm);
  g.userData.bulb = bulbM;
  return shadow(g);
}

export function makeBattery(cells = 4, mAh = 1500) {
  const g = new THREE.Group(); g.name = 'battery';
  const len = 0.05 + mAh / 1500 * 0.025, w = 0.034, h = 0.0072 * cells;
  const v = (cells * 3.7).toFixed(1);
  const tex = textTexture([`${cells}S ${mAh}mAh`, `LiPo ${v}V · 120C`], { w: 512, h: 200, bg: '#1d4ed8', fg: '#fff', font: 'bold 44px Segoe UI' });
  const side = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.4 });
  const top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), [side, side, top, side, side, side]);
  b.position.y = h / 2; g.add(b);
  // asosiy simlar + XT60
  const lead = new THREE.Group(); lead.name = 'lead';
  [[M.wireR, 0.0035], [M.wireB, -0.0035]].forEach(([m, x]) => {
    const c = new THREE.CatmullRomCurve3([new V3(x, h * 0.6, len / 2), new V3(x, h * 0.75, len / 2 + 0.01), new V3(x, h * 0.6, len / 2 + 0.02)]);
    lead.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.0016, 6), m));
  });
  const plug = makeXT60({ female: true }); plug.rotation.y = Math.PI; plug.position.set(0, h * 0.6, len / 2 + 0.026); plug.name = 'plug'; lead.add(plug);
  g.add(lead);
  // balans simi
  const bal = new THREE.Group();
  const cols = [0x111111, 0xd32f2f, 0xd32f2f, 0xd32f2f, 0xd32f2f, 0xd32f2f, 0xd32f2f].slice(0, cells + 1);
  cols.forEach((c, i) => {
    const x = -0.008 + i * 0.0012;
    const cv = new THREE.CatmullRomCurve3([new V3(x, h * 0.4, len / 2), new V3(x, h * 0.2, len / 2 + 0.006), new V3(x - 0.004, 0.001, len / 2 + 0.012)]);
    bal.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 8, 0.0004, 4), mat(c)));
  });
  bal.add(box(0.0012 * (cells + 1) + 0.002, 0.003, 0.005, M.white, -0.0124 + 0.0006 * (cells + 1), 0.0015, len / 2 + 0.015));
  g.add(bal);
  g.userData = { height: h, len, w };
  return shadow(g);
}

export function makeStrap(w = 0.034, h = 0.03, flat = false) {
  const g = new THREE.Group(); g.name = 'strap';
  if (flat) { g.add(box(0.016, 0.0012, 0.2, M.strap)); g.add(box(0.019, 0.0024, 0.006, M.darkSteel, 0, 0.0006, -0.098)); return shadow(g); }
  const t = 0.0012, sw = 0.016;
  g.add(box(w + 0.003, t, sw, M.strap, 0, h + t / 2, 0));
  g.add(box(t, h + 0.004, sw, M.strap, w / 2 + 0.0015, h / 2, 0));
  g.add(box(t, h + 0.004, sw, M.strap, -w / 2 - 0.0015, h / 2, 0));
  g.add(box(0.008, 0.0025, sw + 0.003, M.darkSteel, w / 4, h + 0.0016, 0));
  return shadow(g);
}

// =================== ASBOBLAR ===================
export function makeIron() {
  // uchi (0,0,0) da, dastasi +Y bo'yicha
  const g = new THREE.Group(); g.name = 'iron';
  const tip = cyl(0.0006, 0.0022, 0.016, mat(0xb8bec6, { metalness: 0.95, roughness: 0.22 }), 16); tip.position.y = 0.008; g.add(tip);
  const glowM = new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.0 });
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.0016, 10, 8), glowM); glow.position.y = 0.0008; g.add(glow);
  const barrel = cyl(0.0034, 0.0034, 0.03, mat(0x9aa0a8, { metalness: 0.9, roughness: 0.3 }), 20); barrel.position.y = 0.031; g.add(barrel);
  const guard = cyl(0.0062, 0.0045, 0.006, mat(0x111827), 20); guard.position.y = 0.049; g.add(guard);
  const grip = cyl(0.0068, 0.006, 0.06, mat(0x1d4ed8, { roughness: 0.6 }), 24); grip.position.y = 0.082; g.add(grip);
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.0067, 0.0007, 6, 24), mat(0x1e3a8a)); r.rotation.x = Math.PI / 2; r.position.y = 0.06 + i * 0.008; g.add(r); }
  const end = cyl(0.004, 0.0058, 0.014, mat(0x111827), 16); end.position.y = 0.119; g.add(end);
  const cable = new THREE.CatmullRomCurve3([new V3(0, 0.126, 0), new V3(0.01, 0.15, 0.01), new V3(0.05, 0.16, 0.06), new V3(0.12, 0.12, 0.12)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 24, 0.0022, 6), mat(0x1f2937)));
  g.userData.glow = glowM;
  return shadow(g);
}

export function makeIronStation() {
  const g = new THREE.Group(); g.name = 'station';
  const body = box(0.1, 0.06, 0.09, mat(0x1f2937, { roughness: 0.45 }), 0, 0.03, 0); g.add(body);
  const face = box(0.1, 0.06, 0.002, mat(0x111827), 0, 0.03, 0.046); face.rotation.x = -0.12; g.add(face);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.022), new THREE.MeshBasicMaterial({ map: textTexture(['350°C'], { w: 256, h: 112, bg: '#06110a', fg: '#ff5a2a', font: 'bold 76px Consolas' }) }));
  disp.position.set(-0.012, 0.038, 0.0475); disp.rotation.x = -0.12; g.add(disp);
  const knob = cyl(0.008, 0.008, 0.008, mat(0xdc2626), 24); knob.rotation.x = Math.PI / 2 - 0.12; knob.position.set(0.03, 0.03, 0.05); g.add(knob);
  // stend + gubka
  const stand = new THREE.Group(); stand.position.set(0.1, 0, 0.02);
  stand.add(box(0.06, 0.008, 0.07, mat(0x111827), 0, 0.004, 0));
  stand.add(box(0.04, 0.006, 0.03, mat(0xf2c200, { roughness: 1 }), 0, 0.011, 0.012));
  for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.0085, 0.0009, 6, 18), M.steel); r.position.set(0, 0.03 + i * 0.0035, -0.012 - i * 0.0035); r.rotation.x = Math.PI / 2 - 0.78; stand.add(r); }
  g.add(stand);
  g.userData.rest = new V3(0.1, 0.03, 0.0);   // iron uchini qo'yadigan joy (lokal)
  return shadow(g);
}

export function makeSolderSpool() {
  const g = new THREE.Group(); g.name = 'spool';
  const core = cyl(0.016, 0.016, 0.02, mat(0xc0c6cc, { metalness: 0.95, roughness: 0.3 }), 28); core.position.y = 0.012; g.add(core);
  [0.001, 0.023].forEach(y => { const f = cyl(0.022, 0.022, 0.002, mat(0xdc2626), 28); f.position.y = y; g.add(f); });
  const end = new THREE.CatmullRomCurve3([new V3(0.016, 0.012, 0), new V3(0.03, 0.006, 0.01), new V3(0.05, 0.002, 0.03)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(end, 12, 0.0006, 5), M.solder));
  return shadow(g);
}

// =================== TO'LIQ DRON (loyiha va parvoz rejimlari) ===================
export function makeDrone({ arms = 4, L = 0.11, propInch = 5, cells = 4, mAh = 1500, dirs, motorScale = 1, payload = 0 } = {}) {
  const g = new THREE.Group();
  dirs = dirs || correctDirs(arms);
  const frame = makeFrame(arms, L); g.add(frame);
  const esc = makeESC(); esc.position.y = H.ESC; g.add(esc);
  const fc = makeFC(); fc.position.y = H.FC; g.add(fc);
  const vtx = makeVTX(); vtx.position.y = H.VTX; g.add(vtx);
  const pos = motorPos(arms, L);
  const motors = [], props = [];
  const wireM = [M.wireB, M.wireR, M.wireY];
  pos.forEach((p, i) => {
    const m = makeMotor({ scale: motorScale }); m.position.copy(p).setY(H.MOTOR); g.add(m); motors.push(m);
    const pr = makeProp(propInch, dirs[i]); pr.position.copy(p).setY(H.MOTOR + PROP_OFF * motorScale); g.add(pr); props.push(pr);
    if (arms === 4) motorPads(p).forEach((pad, k) => g.add(new Lead(wireM[k]).set(motorWirePoints(p, k, pad, 1)).mesh));
  });
  const bat = makeBattery(cells, mAh); bat.position.y = H.BAT; g.add(bat);
  const strap = makeStrap(0.034, bat.userData.height); strap.position.y = H.BAT; g.add(strap);
  const cam = makeCamera(); cam.position.set(0, 0.018, -0.048); cam.rotation.x = 0.4; g.add(cam);
  const ant = makeAntenna(); ant.position.set(0.008, H.TOP + H.TOP_T, 0.05); g.add(ant);
  if (payload > 0) {
    const bx = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.05), new THREE.MeshStandardMaterial({ color: 0x9a7b4f }));
    bx.position.y = -0.02; bx.castShadow = true; g.add(bx);
  }
  g.userData = { motors, props, arms, L, dirs };
  return g;
}

// Propellerlarni aylantirish (rpm 0..1)
export function spinProps(props, levels, dt) {
  props.forEach((p, i) => {
    const l = levels[i] ?? 0;
    const s = p.userData.dir === 'CW' ? -1 : 1;
    p.rotation.y += s * l * 220 * dt;
    const vis = Math.min(1, l * 3);
    p.userData.mat.opacity = 0.95 - vis * 0.75;
    p.userData.disc.material.opacity = vis * 0.18;
  });
}
