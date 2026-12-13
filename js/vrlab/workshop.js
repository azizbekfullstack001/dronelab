// Ta'mirlash ish joyi ("Soldering workstation"): buyurtma bo'yicha elektron qurilmani ochish (otvertka),
// platadagi detallarni multimetr shchuplari bilan o'lchash, nosoz detalni kavsharlagich bilan almashtirish,
// qurilmani yig'ib sinash. Stol yonida LMB — yuqoridan ko'rinishga o'tiladi, sichqoncha kursori bilan ishlanadi.
import * as THREE from 'three';
import { el, toast } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { loadWorkshopModels } from './wsmodels.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const MM = 0.001;
const BIG = 2.5;            // qurilma va platalar videodagidek katta ko'rinishi uchun kattalashtiriladi
const DMM = MM * BIG;
const OUT_Y = 1.7 * DMM;     // korpusdan chiqarilgan plata gilamcha ustida (tagligi 1.6 mm)
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const SILVER = std(0xd7dbe0, { metalness: 0.95, roughness: 0.22 });
const GOLD = std(0xd9ae4a, { metalness: 1, roughness: 0.25 });
const BLACK = std(0x141517, { roughness: 0.45 });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

function box(g, w, h, d, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
function cyl(g, r, h, m, x = 0, y = 0, z = 0, seg = 20, r2 = r) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const decalCache = {};
function decal(text, w, h, color = '#f2f2f2', font = 'bold 64px Consolas') {
  const key = text + w + h + color + font;
  const tex = decalCache[key] || (decalCache[key] = canvasTex(256, Math.max(32, Math.round(256 * h / w)), (g, W, H) => { g.fillStyle = color; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 2); }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; return m;
}
const fmtNum = (v, d = 2) => v.toFixed(d).replace('.', ',');
function fmtOhm(r) {
  if (r >= 1e6) return fmtNum(r / 1e6) + ' MΩ';
  if (r >= 1e3) return fmtNum(r / 1e3) + ' kΩ';
  return fmtNum(r, r < 10 ? 2 : 1) + ' Ω';
}
const RCODE = { 33: '330', 100: '101', 220: '221', 470: '471', 1000: '102', 4700: '472', 10000: '103', 12000: '123', 47000: '473' };
const fmtCap = f => f >= 1e-6 ? fmtNum(f * 1e6, f >= 1e-5 ? 0 : 1).replace(',0', '') + 'µF' : f >= 1e-9 ? Math.round(f * 1e9) + 'nF' : Math.round(f * 1e12) + 'pF';

// ====================================================================
//  DETALLAR (mm o'lchamda, plata ustida y=0 dan)
// ====================================================================
function twoTerm(g, len, wid, hgt, body, endsM = SILVER) {
  box(g, len - 1.0, hgt, wid, body, 0, hgt / 2, 0);
  box(g, 0.5, hgt + 0.05, wid + 0.05, endsM, -(len / 2 - 0.25), (hgt + 0.05) / 2, 0);
  box(g, 0.5, hgt + 0.05, wid + 0.05, endsM, len / 2 - 0.25, (hgt + 0.05) / 2, 0);
}
const PART = {
  R(p) { const g = new THREE.Group(); twoTerm(g, 3.2, 1.6, 0.55, std(0x1b1b1d, { roughness: 0.5 })); const d = decal(RCODE[p.value] || '', 2.0, 1.1); d.position.y = 0.57; g.add(d); return g; },
  C() { const g = new THREE.Group(); twoTerm(g, 3.2, 1.6, 1.0, std(0xb98d57, { roughness: 0.55 })); return g; },
  L() { const g = new THREE.Group(); twoTerm(g, 3.2, 1.6, 1.0, std(0x3a3d42, { roughness: 0.6 })); return g; },
  F() { const g = new THREE.Group(); twoTerm(g, 3.2, 1.6, 0.9, std(0x2f7d3a, { roughness: 0.6 })); const d = decal('500', 1.8, 1.0, '#e8f5e9'); d.position.y = 0.92; g.add(d); return g; },
  D() { const g = new THREE.Group(); box(g, 2.7, 1.1, 1.6, std(0x18191b)); box(g, 0.45, 1.12, 1.62, std(0xb8bcc2), -0.95, 0.56, 0); box(g, 0.7, 0.25, 1.0, SILVER, 1.55, 0.12, 0); box(g, 0.7, 0.25, 1.0, SILVER, -1.55, 0.12, 0); g.children[0].position.y = 0.55; return g; },
  LED(p) {
    const g = new THREE.Group(); twoTerm(g, 1.8, 0.9, 0.5, std(0xf5f5f0));
    const col = { qizil: 0xff2a2a, yashil: 0x22e05a, "ko'k": 0x2f7bff, sariq: 0xffd21f }[p.color] || 0xff2a2a;
    const lens = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.8), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.05, transparent: true, opacity: 0.85 }));
    lens.position.y = 0.62; g.add(lens);
    const glow = new THREE.PointLight(col, 0, 0.03); glow.position.y = 2; g.add(glow);
    g.userData.lens = lens.material; g.userData.glow = glow;
    return g;
  },
  IC(p) {
    const g = new THREE.Group(), w = p.w || 5, d = p.d || 5, h = p.h || 0.9;
    box(g, w, h, d, std(0x111214, { roughness: 0.5 }), 0, h / 2, 0);
    const n = p.pins || 8, pitch = (p.style === 'dip' ? 2.54 : Math.min(0.9, (w - 0.6) / n));
    if (p.style === 'qfn') { for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * pitch; for (const s of [-1, 1]) { box(g, 0.25, 0.12, 0.35, SILVER, t, 0.06, s * (d / 2 + 0.05)); box(g, 0.35, 0.12, 0.25, SILVER, s * (w / 2 + 0.05), 0.06, t); } } }
    else { for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * pitch; for (const s of [-1, 1]) box(g, p.style === 'dip' ? 0.6 : 0.35, p.style === 'dip' ? 0.8 : 0.3, 1.2, SILVER, t, 0.2, s * (d / 2 + 0.5)); } }
    const dot = cyl(g, 0.35, 0.02, std(0x2a2b2e), -w / 2 + 0.9, h + 0.01, -d / 2 + 0.9, 12);
    if (p.label) { const lb = decal(p.label, w * 0.8, Math.min(d * 0.35, 2.2), '#9ca3af', 'bold 54px Consolas'); lb.position.y = h + 0.02; g.add(lb); }
    return g;
  },
  X(p) { const g = new THREE.Group(), w = p.w || 11, d = p.d || 4.7, h = p.h || 3.6; const b = box(g, w, h, d, SILVER, 0, h / 2, 0); if (p.label) { const lb = decal(p.label, w * 0.7, d * 0.45, '#4b5563', 'bold 54px Consolas'); lb.position.y = h + 0.02; g.add(lb); } return g; },
  HDR(p) {
    const g = new THREE.Group(), n = p.n || 8, rows = p.rows || 1;
    for (let r = 0; r < rows; r++) {
      const z = (r - (rows - 1) / 2) * 2.54;
      box(g, n * 2.54, 2.5, 2.5, std(0x111111), 0, 1.25, z);
      for (let i = 0; i < n; i++) box(g, 0.64, 8.5, 0.64, GOLD, (i - (n - 1) / 2) * 2.54, 3.0, z);
    }
    return g;
  },
  USBA() { const g = new THREE.Group(); box(g, 12, 4.5, 12.2, SILVER, -6, 2.25, 0); box(g, 10, 1.6, 10, std(0xeeeeee), -6, 2.6, 0); return g; },
  USBB() { const g = new THREE.Group(); box(g, 16, 11, 12, SILVER, 0, 5.5, 0); box(g, 2, 7, 8, std(0x222222), -8.05, 5.5, 0); return g; },
  JACK() { const g = new THREE.Group(); box(g, 14, 11, 9, std(0x1a1a1a), 0, 5.5, 0); const r = cyl(g, 3.2, 1.0, std(0x050505), -7.0, 5.5, 0); r.rotation.z = Math.PI / 2; return g; },
  BTN() { const g = new THREE.Group(); box(g, 6, 3.4, 6, SILVER, 0, 1.7, 0); cyl(g, 1.8, 1.2, std(0xb91c1c), 0, 3.9, 0, 16); return g; },
  REG() { const g = new THREE.Group(); box(g, 6.5, 1.6, 3.5, std(0x141414), 0, 0.8, 0.8); box(g, 3.0, 0.3, 1.8, SILVER, 0, 0.15, -2.0); for (const x of [-2.3, 0, 2.3]) box(g, 0.7, 0.3, 1.6, SILVER, x, 0.15, 3.2); return g; },
  EC(p) { const g = new THREE.Group(); const r = p.r || 3, h = p.h || 5.4; cyl(g, r, h, std(0x1f2937, { roughness: 0.35 }), 0, h / 2, 0, 24); const t = cyl(g, r * 0.98, 0.1, SILVER, 0, h + 0.05, 0, 24); box(g, r * 0.5, 0.05, 0.4, std(0x8b8f96), 0, h + 0.11, 0); return g; }
};
const MEASURABLE = new Set(['R', 'C', 'L', 'F', 'D', 'LED']);
const KIND_NAME = { R: 'Rezistor', C: 'Kondensator', L: 'Induktivlik', F: 'Saqlagich (polyfuse)', D: 'Diod', LED: 'Svetodiod (LED)', IC: 'Mikrosxema', X: 'Kvars rezonator', HDR: 'Pin-razyom', USBA: 'USB-A razyom', USBB: 'USB-B razyom', JACK: 'Quvvat razyomi', BTN: 'Tugma', REG: 'Kuchlanish stabilizatori', EC: 'Elektrolit kondensator' };
function compTitle(c) {
  const k = KIND_NAME[c.kind] || c.kind;
  if (c.kind === 'R') return `${k} ${c.pkg || '0603'} · ${c.id} (${RCODE[c.value] || fmtOhm(c.value)})`;
  if (c.kind === 'C') return `${k} ${c.pkg || '0603'} · ${c.id} (${fmtCap(c.value)})`;
  if (c.kind === 'D') return `${k} ${c.part || 'M7'} · ${c.id}`;
  if (c.kind === 'LED') return `${k} · ${c.id} (${c.color})`;
  if (c.kind === 'L') return `${k} · ${c.id} (${c.value} µH)`;
  if (c.kind === 'F') return `${k} · ${c.id} (500 mA)`;
  return `${k}${c.label ? ' ' + c.label : ''} · ${c.id}`;
}
function expectedText(c, mode) {
  if (c.kind === 'R') { const lo = c.value * (1 - c.tol), hi = c.value * (1 + c.tol); return mode === 'ohm' ? `${fmtOhm(lo)} – ${fmtOhm(hi)}` : `${fmtOhm(lo)} – ${fmtOhm(hi)} · Ω rejimida o'lchang`; }
  if (c.kind === 'C') return mode === 'ohm' ? "Ω: OL bo'lishi kerak (qisqa tutashuv yo'q)" : "→|·: OL bo'lishi kerak (sigiryapti yo'q)";
  if (c.kind === 'L' || c.kind === 'F') return mode === 'ohm' ? 'Ω: 1 Ω dan kam' : '→|·: 0,00 V va «bip» (zanjir butun)';
  if (c.kind === 'D') return mode === 'diode' ? `→|·: 0,40 – 0,80 V` : "Diod rejimiga (→|·) o'ting";
  if (c.kind === 'LED') return mode === 'diode' ? '→|·: 1,6 – 3,2 V (LED xira yonadi)' : "Diod rejimiga (→|·) o'ting";
  return 'Multimetr bilan tekshirilmaydi';
}
// O'lchash modeli: haqiqiy multimetr ko'rsatadigan qiymat
function measure(c, mode) {
  if (!c.installed || !c.soldered) return { txt: 'OL', v: Infinity };
  const f = c.fault;
  if (mode === 'ohm') {
    if (c.kind === 'R') { if (f === 'open') return { txt: 'OL', v: Infinity }; const r = c.value * (f === 'drift' ? c.driftK : 1 + c.noise); return { txt: fmtOhm(r), v: r }; }
    if (c.kind === 'C') return f === 'short' ? { txt: '0,3 Ω', v: 0.3, beep: true } : { txt: 'OL', v: Infinity };
    if (c.kind === 'L' || c.kind === 'F') return f === 'open' ? { txt: 'OL', v: Infinity } : { txt: c.kind === 'L' ? '0,2 Ω' : '0,1 Ω', v: 0.2 };
    if (c.kind === 'D' || c.kind === 'LED') return f === 'short' ? { txt: '0,4 Ω', v: 0.4 } : { txt: 'OL', v: Infinity };
  } else {
    if (c.kind === 'R') { if (f === 'open') return { txt: 'OL', v: Infinity }; const r = c.value * (f === 'drift' ? c.driftK : 1 + c.noise), vd = r / 1000; return vd > 2.9 ? { txt: 'OL', v: Infinity } : { txt: fmtNum(vd, 3) + ' V', v: vd, beep: vd < 0.05 }; }
    if (c.kind === 'C') return f === 'short' ? { txt: '0,000 V', v: 0, beep: true } : { txt: 'OL', v: Infinity };
    if (c.kind === 'L' || c.kind === 'F') return f === 'open' ? { txt: 'OL', v: Infinity } : { txt: '0,000 V', v: 0, beep: true };
    if (c.kind === 'D') { if (f === 'open') return { txt: 'OL', v: Infinity }; if (f === 'short') return { txt: '0,002 V', v: 0, beep: true }; const vf = { M7: 0.58, SS14: 0.32, '1N4148': 0.62 }[c.part] || 0.58; return { txt: fmtNum(vf, 3) + ' V', v: vf }; }
    if (c.kind === 'LED') { if (f === 'open') return { txt: 'OL', v: Infinity }; const vf = { qizil: 1.82, yashil: 2.05, sariq: 1.95, "ko'k": 2.75 }[c.color] || 1.9; return { txt: fmtNum(vf, 3) + ' V', v: vf, glow: true }; }
  }
  return { txt: '----', v: NaN };
}

// ====================================================================
//  PLATALAR (mm, markaz — plata o'rtasi, +x o'ngga, +z pastga/odamga)
// ====================================================================
const BOARDS = {
  rc522: { name: 'RFID-RC522', w: 60, d: 40, color: '#1aa6c9', silk: '#e8fbff', holes: [[-26, -16], [26, -16], [-26, 16], [26, 16]], antenna: [-28, -17, 30, 30],
    parts: [
      { id: 'U1', kind: 'IC', x: 14, z: -6, w: 5, d: 5, pins: 8, style: 'qfn', label: 'RC522' },
      { id: 'X1', kind: 'X', x: 13, z: 9, w: 9, d: 3.6, h: 2.5, label: '27.12' },
      { id: 'J1', kind: 'HDR', x: 27, z: 0, r: 90, n: 8 },
      { id: 'R1', kind: 'R', x: 21, z: -13, r: 90, value: 10000 }, { id: 'R2', kind: 'R', x: 21, z: -6, r: 90, value: 10000 },
      { id: 'R3', kind: 'R', x: 21, z: 3, r: 90, value: 1000 }, { id: 'R4', kind: 'R', x: 7, z: -14, value: 4700 },
      { id: 'C1', kind: 'C', x: 6, z: -8, r: 90, value: 100e-9 }, { id: 'C2', kind: 'C', x: 6, z: -2, r: 90, value: 10e-9 },
      { id: 'C3', kind: 'C', x: 6, z: 4, r: 90, value: 100e-9 }, { id: 'C4', kind: 'C', x: 21, z: 11, r: 90, value: 100e-9 },
      { id: 'L1', kind: 'L', x: 0.5, z: -6, r: 90, value: 2.2 }, { id: 'L2', kind: 'L', x: 0.5, z: 4, r: 90, value: 2.2 },
      { id: 'LED1', kind: 'LED', x: 14, z: -15, color: 'qizil' }, { id: 'R5', kind: 'R', x: 14, z: 15, value: 1000 }
    ],
    faults: [['R1', 'open'], ['R2', 'drift'], ['C3', 'short'], ['L1', 'open'], ['L2', 'open']], led: 'LED1' },
  esp01: { name: 'ESP-01', w: 24.8, d: 14.3, color: '#16181c', silk: '#f5f5f5', meander: [-12.4, -7.1, 7.5, 14.2],
    parts: [
      { id: 'U1', kind: 'IC', x: -0.5, z: 1.2, w: 5, d: 5, pins: 8, style: 'qfn', label: '8266' },
      { id: 'U2', kind: 'IC', x: 5.8, z: -3.4, w: 4.9, d: 3.9, pins: 4, style: 'soic', label: '25Q80' },
      { id: 'X1', kind: 'X', x: -1.4, z: -4.8, w: 3.2, d: 2.5, h: 0.8 },
      { id: 'J1', kind: 'HDR', x: 10.4, z: 0, r: 90, n: 4, rows: 2 },
      { id: 'R1', kind: 'R', x: 5.6, z: 3.6, value: 12000, pkg: '0402' }, { id: 'R2', kind: 'R', x: 5.6, z: 6.0, value: 12000, pkg: '0402' },
      { id: 'C1', kind: 'C', x: -4.6, z: 4.9, value: 100e-9 }, { id: 'C2', kind: 'C', x: 2.6, z: 5.9, value: 10e-6 },
      { id: 'LED1', kind: 'LED', x: -4.5, z: -5.6, color: "ko'k" }, { id: 'R3', kind: 'R', x: -0.8, z: -6.4, value: 1000, pkg: '0402' }
    ],
    faults: [['R1', 'drift'], ['R1', 'open'], ['C1', 'short']], led: 'LED1', blink: true },
  uno: { name: 'UNO', w: 68.6, d: 53.4, color: '#118192', silk: '#e9fbff', holes: [[-19.7, -23.3], [31.3, -18.2], [31.3, 9.7], [-18.4, 24.4]],
    parts: [
      { id: 'J1', kind: 'USBB', x: -29.5, z: -12.5 }, { id: 'J2', kind: 'JACK', x: -28.5, z: 17 },
      { id: 'U1', kind: 'IC', x: 13, z: 12, w: 35, d: 7.5, pins: 14, style: 'dip', h: 3.5, label: 'ATMEGA328P' },
      { id: 'U2', kind: 'IC', x: -13, z: -10, w: 5, d: 5, pins: 8, style: 'qfn', label: '16U2' },
      { id: 'U3', kind: 'REG', x: -14, z: 14 }, { id: 'X1', kind: 'X', x: 6, z: -2, w: 11, d: 4.7, h: 3.6, label: '16.000' },
      { id: 'D1', kind: 'D', x: -19, z: 24, part: 'M7' }, { id: 'F1', kind: 'F', x: -20, z: -2.5, r: 90 },
      { id: 'C5', kind: 'C', x: -6, z: 4, r: 90, value: 100e-9 }, { id: 'C6', kind: 'EC', x: -21, z: 9, r: 3, h: 5.4 }, { id: 'C7', kind: 'EC', x: -7, z: 21, r: 3, h: 5.4 },
      { id: 'ON', kind: 'LED', x: 26, z: -2, color: 'yashil' }, { id: 'R7', kind: 'R', x: 26, z: 3, value: 1000 },
      { id: 'L', kind: 'LED', x: -2, z: -14, color: 'sariq' }, { id: 'R8', kind: 'R', x: 2.5, z: -14, value: 1000 },
      { id: 'S1', kind: 'BTN', x: -27, z: -23 }, { id: 'H1', kind: 'HDR', x: -1.5, z: -24.2, n: 10 }, { id: 'H2', kind: 'HDR', x: 24, z: -24.2, n: 8 },
      { id: 'H3', kind: 'HDR', x: -3, z: 24.2, n: 8 }, { id: 'H4', kind: 'HDR', x: 21, z: 24.2, n: 6 }
    ],
    faults: [['R7', 'open'], ['ON', 'open'], ['C5', 'short'], ['F1', 'open']], led: 'ON', led2: 'L' },
  usb: { name: 'USB 2.0 32GB', w: 45, d: 15, color: '#1e6b3a', silk: '#ecfdf5',
    parts: [
      { id: 'J1', kind: 'USBA', x: -22.5, z: 0 }, { id: 'U1', kind: 'IC', x: -3, z: 0, w: 6, d: 6, pins: 10, style: 'qfn', label: 'SM3267' },
      { id: 'U2', kind: 'IC', x: 13, z: 0, w: 12, d: 9, pins: 10, style: 'soic', label: 'NAND' },
      { id: 'X1', kind: 'X', x: -11, z: -4.5, w: 3.2, d: 2.5, h: 0.8 },
      { id: 'C1', kind: 'C', x: -11, z: 2.5, value: 10e-6 }, { id: 'C2', kind: 'C', x: 4, z: 5, value: 100e-9 },
      { id: 'R1', kind: 'R', x: 4, z: -5, value: 470 }, { id: 'R2', kind: 'R', x: -11, z: 5.5, value: 10000 },
      { id: 'LED1', kind: 'LED', x: 20.5, z: 5, color: 'qizil' }
    ],
    faults: [['C1', 'short'], ['R2', 'open'], ['R1', 'open']], led: 'LED1', blink: true },
  promini: { name: 'Pro Mini', w: 33, d: 18, color: '#1556c4', silk: '#eef4ff', pins: true,
    parts: [
      { id: 'U1', kind: 'IC', x: 2, z: 0, w: 7, d: 7, pins: 8, style: 'qfn', label: '328P', ry: 45 },
      { id: 'X1', kind: 'X', x: -6.5, z: 0, w: 3.2, d: 1.3, h: 0.9 }, { id: 'U2', kind: 'IC', x: 10, z: -4, w: 3, d: 1.6, pins: 3, style: 'soic', label: '' },
      { id: 'S1', kind: 'BTN', x: -11, z: 4 },
      { id: 'LED1', kind: 'LED', x: 11, z: 4.5, color: 'qizil' }, { id: 'R1', kind: 'R', x: 7, z: 5, value: 1000 },
      { id: 'LED2', kind: 'LED', x: 11, z: 0.6, color: 'yashil' }, { id: 'R2', kind: 'R', x: 7, z: 1.8, value: 1000 },
      { id: 'C1', kind: 'C', x: -4, z: -5.5, value: 100e-9 }, { id: 'C2', kind: 'C', x: -1.5, z: 5.5, value: 100e-9 }
    ],
    faults: [['R2', 'open'], ['LED2', 'open']], led: 'LED2', blink: true }
};

function boardTexture(def) {
  const s = Math.min(1024 / def.w, 1024 / def.d, 22), W = Math.round(def.w * s), H = Math.round(def.d * s);
  const P = (x, z) => [(x + def.w / 2) * s, (z + def.d / 2) * s];
  return canvasTex(W, H, (g) => {
    g.fillStyle = def.color; g.fillRect(0, 0, W, H);
    // izlar (trassalar)
    g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = Math.max(1.2, s * 0.25); g.lineCap = 'round';
    const pts = def.parts.map(p => P(p.x, p.z));
    for (let i = 0; i < pts.length; i++) for (let k = 1; k <= 2; k++) { const a = pts[i], b = pts[(i + k * 3) % pts.length]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    // RFID antenna g'altagi
    if (def.antenna) {
      const [x0, z0, w, d] = def.antenna; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = s * 0.7;
      for (let i = 0; i < 4; i++) { const [a, b] = P(x0 + i * 2.2, z0 + i * 2.2); g.beginPath(); g.roundRect(a, b, (w - i * 4.4) * s, (d - i * 4.4) * s, s * 3); g.stroke(); }
      g.lineWidth = s * 0.45; const [cx, cy] = P(x0 + w * 0.42, z0 + d * 0.5);
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(cx, cy, s * (3 + i * 2.6), -0.9, 0.9); g.stroke(); }
    }
    if (def.meander) {
      const [x0, z0, w, d] = def.meander; g.strokeStyle = 'rgba(214,180,90,0.95)'; g.lineWidth = s * 0.6; g.beginPath();
      for (let i = 0; i < 6; i++) { const x = x0 + 0.8 + i * (w - 1.6) / 5; const [a, b] = P(x, z0 + 1); const [, c] = P(x, z0 + d - 1); if (i % 2) { g.lineTo(a, c); g.lineTo(a, b); } else { g.lineTo(a, b); g.lineTo(a, c); } }
      g.stroke();
    }
    // teshiklar, pinlar
    g.fillStyle = '#d9ae4a';
    for (const [x, z] of def.holes || []) { const [a, b] = P(x, z); g.beginPath(); g.arc(a, b, s * 1.9, 0, 7); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(a, b, s * 1.4, 0, 7); g.fill(); g.fillStyle = '#d9ae4a'; }
    if (def.pins) for (let i = 0; i < 12; i++) for (const z of [-def.d / 2 + 1.4, def.d / 2 - 1.4]) { const [a, b] = P(-def.w / 2 + 2.5 + i * 2.54, z); g.fillStyle = '#d9ae4a'; g.beginPath(); g.arc(a, b, s * 0.85, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(a, b, s * 0.45, 0, 7); g.fill(); }
    // nomlar (silk)
    g.fillStyle = def.silk; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const p of def.parts) { if (!MEASURABLE.has(p.kind) && p.kind !== 'IC') continue; const [a, b] = P(p.x, p.z + (p.r === 90 ? 0 : -1.9)); g.font = `bold ${Math.round(s * 1.15)}px Consolas`; g.fillText(p.id, a + (p.r === 90 ? s * 2.4 : 0), b - (p.r === 90 ? 0 : s * 0.2)); }
    g.font = `bold ${Math.round(Math.min(s * 4, H * 0.12))}px Segoe UI`;
    const [nx, ny] = def.antenna ? P(def.antenna[0] + 14, def.d / 2 - 3) : P(0, def.d / 2 - 2.4);
    g.fillText(def.name, nx, ny);
  });
}

// GLB platalar (tayyor model): detallar teksturada, o'lchash zonalari ularning ustida (mm, x o'ngga, z odamga)
const GLB_BOARDS = {
  rc522: { name: 'RFID-RC522', w: 39, d: 59, pcbY: -0.8, pcbH: 1.6, partScale: 0.6, len: 1.8, patch: 0x174c84, led: 'D1',
    parts: [
      { id: 'U1', kind: 'IC', x: -0.2, z: 20.2, w: 5.2, d: 5.2, pins: 8, style: 'qfn', label: 'MFRC522' },
      { id: 'X1', kind: 'X', x: -17, z: 22, w: 4.6, d: 10, h: 3.5, label: '27.12 MHz' },
      { id: 'C11', kind: 'C', x: -7.43, z: 4.83, r: 90, value: 100e-12 }, { id: 'C9', kind: 'C', x: -4.63, z: 4.83, r: 90, value: 33e-12 },
      { id: 'C7', kind: 'C', x: -1.97, z: 4.83, r: 90, value: 220e-12 }, { id: 'C6', kind: 'C', x: 1.37, z: 4.83, r: 90, value: 220e-12 },
      { id: 'C8', kind: 'C', x: 4.1, z: 4.83, r: 90, value: 33e-12 }, { id: 'C10', kind: 'C', x: 6.77, z: 4.83, r: 90, value: 100e-12 },
      { id: 'C3', kind: 'C', x: -8.1, z: 14.57, value: 100e-9 }, { id: 'R4', kind: 'R', x: -8.1, z: 17.17, value: 4700 },
      { id: 'R3', kind: 'R', x: -8.1, z: 19.9, value: 10000 }, { id: 'C2', kind: 'C', x: -7.77, z: 22.9, value: 10e-9 },
      { id: 'C5', kind: 'C', x: 7.5, z: 14.57, value: 100e-9 }, { id: 'C4', kind: 'C', x: 7.5, z: 17.17, value: 100e-9 },
      { id: 'R2', kind: 'R', x: 7.5, z: 19.9, value: 10000 }, { id: 'C1', kind: 'C', x: 7.5, z: 22.77, value: 100e-9 },
      { id: 'L2', kind: 'L', x: 13.63, z: 17.17, value: 2.2 }, { id: 'L1', kind: 'L', x: 13.63, z: 19.9, value: 2.2 },
      { id: 'R1', kind: 'R', x: 13.63, z: 22.77, value: 1000 }, { id: 'D1', kind: 'LED', x: 13.63, z: 25.83, color: 'qizil' },
      { id: 'C12', kind: 'C', x: -13.5, z: 19.83, r: 90, value: 22e-12 }, { id: 'C13', kind: 'C', x: -13.5, z: 25.03, r: 90, value: 22e-12 }
    ],
    faults: [['L1', 'open'], ['L2', 'open'], ['C4', 'short'], ['R2', 'drift'], ['C9', 'short'], ['R1', 'open']] },
  esp01: { name: 'ESP-01 + USB', w: 61, d: 19.2, pcbY: 10, pcbH: 21, partScale: 0.45, len: 1.3, patch: 0x101214, led: 'LED1', led2: 'LED2', blink: true,
    parts: [
      { id: 'U1', kind: 'IC', x: 17.3, z: 2.2, y: 20.5, w: 5.5, d: 5.5, pins: 8, style: 'qfn', label: 'ESP8266EX' },
      { id: 'U2', kind: 'IC', x: 18, z: -5.3, y: 20.5, w: 5, d: 4, pins: 4, style: 'soic', label: '25Q80' },
      { id: 'LED1', kind: 'LED', x: 9.83, z: -7.24, y: 20.5, color: 'qizil' }, { id: 'LED2', kind: 'LED', x: 9.83, z: -3.81, y: 20.5, color: "ko'k" },
      { id: 'R1', kind: 'R', x: 11.6, z: -3.0, y: 20.5, value: 1000, pkg: '0402' }, { id: 'R2', kind: 'R', x: 10.19, z: 3.47, y: 20.5, value: 12000, pkg: '0402' },
      { id: 'C1', kind: 'C', x: 11.69, z: 5.97, y: 20.5, value: 100e-9, pkg: '0402' }, { id: 'C2', kind: 'C', x: 18.69, z: 7.61, y: 20.5, value: 10e-6, pkg: '0805' }
    ],
    faults: [['R2', 'drift'], ['R2', 'open'], ['C1', 'short'], ['LED2', 'open']] }
};

function buildBoard(key, glb) {
  const def = glb ? GLB_BOARDS[key] : BOARDS[key], g = new THREE.Group(), ps = def.partScale || 1;
  let pcb;
  if (glb) {
    g.add(glb.clone());
    pcb = new THREE.Mesh(new THREE.BoxGeometry(def.w, def.pcbH, def.d), new THREE.MeshBasicMaterial({ visible: false }));
    pcb.position.y = def.pcbY; g.add(pcb);
  } else {
    const tex = boardTexture(def), side = std(new THREE.Color(def.color).multiplyScalar(0.7), { roughness: 0.6 });
    pcb = new THREE.Mesh(new THREE.BoxGeometry(def.w, 1.6, def.d), [side, side, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }), side, side, side]);
    pcb.position.y = -0.8; pcb.castShadow = pcb.receiveShadow = true; g.add(pcb);
  }
  const comps = def.parts.map(p => {
    const c = { ...p, kind: p.kind, y: p.y || 0, hidden: !!glb, ps, tol: p.kind === 'R' ? 0.05 : 0.1, installed: true, soldered: true, fault: null, noise: (Math.random() - 0.5) * 0.05, nominal: p.value, nominalPart: p.part, nominalColor: p.color, removedGood: false };
    const two = MEASURABLE.has(p.kind);
    c.mesh = PART[p.kind](p); c.mesh.position.set(p.x, c.y, p.z); c.mesh.rotation.y = -((p.r || p.ry || 0) * Math.PI / 180);
    if (glb) { c.mesh.scale.setScalar(two ? ps : 1); c.mesh.visible = false; }
    c.mesh.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(c.mesh);
    if (two) {
      const len = glb ? def.len : p.kind === 'LED' ? 1.8 : p.kind === 'D' ? 3.6 : 3.2, rot = -((p.r || 0) * Math.PI / 180);
      c.padOff = glb ? len / 2 : len / 2 - 0.2; c.rot = rot;
      const pw = glb ? len * 0.4 : 1.0, pd = glb ? len * 0.6 : 1.7;
      c.pads = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.06, pd), SILVER); const off = V(s * c.padOff, 0, 0).applyAxisAngle(V(0, 1, 0), rot); m.position.set(p.x + off.x, c.y + 0.03, p.z + off.z); m.rotation.y = rot; m.visible = !glb; g.add(m); return m; });
      c.blobs = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.55 * (glb ? ps : 1), 12, 8), SILVER); m.scale.set(1, 0.6, 1.4); const off = V(s * (c.padOff + 0.15 * ps), 0, 0).applyAxisAngle(V(0, 1, 0), rot); m.position.set(p.x + off.x, c.y + 0.25 * ps, p.z + off.z); m.visible = !glb; g.add(m); return m; });
      if (glb) { // detal olinganda teksturadagi rasmini yopadigan "toza plata" bo'lagi
        const pt = new THREE.Mesh(new THREE.BoxGeometry(len * 1.25, 0.05, len * 0.75), std(def.patch, { roughness: 0.55 }));
        pt.position.set(p.x, c.y + 0.02, p.z); pt.rotation.y = rot; pt.visible = false; g.add(pt); c.patch = pt;
      }
    }
    // sichqoncha nishoni uchun ko'rinmas quti (detal olinganda ham joyi qoladi)
    const bb = new THREE.Box3().setFromObject(c.mesh), sz = bb.getSize(V(0, 0, 0)), mn = glb && two ? 1.6 : 3.6;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(Math.max(sz.x, mn) + (glb ? 0.5 : 1.0), Math.max(sz.y, 1) + 0.6, Math.max(sz.z, mn * 0.66) + (glb ? 0.5 : 1.0)), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(p.x, c.y + sz.y / 2, p.z); hit.userData.comp = c; g.add(hit); c.hit = hit;
    // ajratib ko'rsatish ramkasi
    const out = new THREE.LineSegments(new THREE.EdgesGeometry(hit.geometry), new THREE.LineBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.95, depthTest: false }));
    out.position.copy(hit.position); out.visible = false; out.renderOrder = 30; g.add(out); c.outline = out;
    return c;
  });
  return { key, def, group: g, comps, pcb };
}

// Korpus: taglik + qopqoq + vintlar (mm)
function buildCase(bw, bd, color, screwsN) {
  const w = bw + 22, d = bd + 22, h = 20, g = new THREE.Group(), m = std(color, { roughness: 0.42 });
  box(g, w, 2, d, m, 0, 1, 0);
  box(g, w, h - 2, 2, m, 0, h / 2, -d / 2 + 1); box(g, w, h - 2, 2, m, 0, h / 2, d / 2 - 1);
  box(g, 2, h - 2, d, m, -w / 2 + 1, h / 2, 0); box(g, 2, h - 2, d, m, w / 2 - 1, h / 2, 0);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(g, 3, h - 2, m, x * (w / 2 - 5), h / 2, z * (d / 2 - 5), 16);
  const lid = new THREE.Group(); lid.position.y = h;
  box(lid, w, 2.4, d, m, 0, 1.2, 0);
  const vent = decal('▮▮▮▮▮▮', w * 0.25, 3.5, '#2b2d31'); vent.position.set(w * 0.28, 2.42, d * 0.35); lid.add(vent);
  const lab = decal('SERVICE', w * 0.32, 4, color === 0xf1f1ee ? '#9ca3af' : '#3a3d42', 'bold 60px Segoe UI'); lab.position.set(-w * 0.22, 2.42, -d * 0.32); lid.add(lab);
  g.add(lid);
  const holes = (screwsN === 2 ? [[-1, -1], [1, 1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]]).map(([x, z]) => V(x * (w / 2 - 5), h + 2.4, z * (d / 2 - 5)));
  const screws = holes.map((p, i) => {
    const s = new THREE.Group(); s.position.copy(p);
    cyl(s, 2.4, 1.6, std(0x9aa0a8, { metalness: 0.9, roughness: 0.3 }), 0, 0.8, 0, 20);
    box(s, 3.2, 0.5, 0.6, std(0x30343a), 0, 1.62, 0); box(s, 0.6, 0.5, 3.2, std(0x30343a), 0, 1.62, 0);
    cyl(s, 1.2, 8, std(0x9aa0a8, { metalness: 0.9, roughness: 0.3 }), 0, -4, 0, 10);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.35, 8, 24), new THREE.MeshBasicMaterial({ color: 0x4ade80, depthTest: false, transparent: true }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 1.7; ring.renderOrder = 30; ring.visible = false; s.add(ring);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 4, 12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1; s.add(hit);
    s.userData = { screwIdx: i, ring, hit, home: p.clone(), inside: true };
    hit.userData.screw = s;
    g.add(s); return s;
  });
  // ochiq teshiklar uchun ko'rinmas nishonlar (vintni qaytarish)
  const holeHits = holes.map((p, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 3, 12), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(p); m.userData.hole = i; g.add(m); return m; });
  const lidHit = new THREE.Mesh(new THREE.BoxGeometry(w, 3, d), new THREE.MeshBasicMaterial({ visible: false })); lidHit.position.y = 1.2; lidHit.userData.lid = true; lid.add(lidHit);
  return { group: g, lid, screws, holes, holeHits, w, d, h };
}

// ====================================================================
//  ASBOBLAR (metrda; uchi — koordinata boshi)
// ====================================================================
function makeScrewdriver() {
  const g = new THREE.Group(), t = new THREE.Group(); g.add(t);
  cyl(t, 0.0012, 0.004, std(0x30343a, { metalness: 0.9 }), 0, 0.002, 0, 8, 0.0004);
  cyl(t, 0.0022, 0.075, std(0xc8ccd2, { metalness: 0.95, roughness: 0.2 }), 0, 0.0415, 0, 14);
  cyl(t, 0.009, 0.09, std(0xf2b705, { roughness: 0.4 }), 0, 0.125, 0, 18, 0.0075);
  for (let i = 0; i < 4; i++) box(t, 0.004, 0.06, 0.003, std(0x111111), Math.cos(i * 1.57) * 0.0085, 0.13, Math.sin(i * 1.57) * 0.0085).rotation.y = -i * 1.57;
  cyl(t, 0.0075, 0.012, std(0x111111), 0, 0.176, 0, 18);
  g.userData.spin = t;
  return g;
}
function makeIron() {
  const g = new THREE.Group();
  cyl(g, 0.0021, 0.016, std(0xb8bec6, { metalness: 0.95, roughness: 0.22 }), 0, 0.008, 0, 14, 0.0005);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.0013, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.35 })); glow.position.y = 0.0007; g.add(glow);
  cyl(g, 0.0034, 0.03, std(0x9aa0a8, { metalness: 0.9, roughness: 0.3 }), 0, 0.031, 0, 16);
  cyl(g, 0.0068, 0.06, std(0x1d4ed8, { roughness: 0.6 }), 0, 0.08, 0, 20, 0.006);
  cyl(g, 0.0045, 0.016, std(0x111827), 0, 0.118, 0, 16, 0.006);
  g.userData.glow = glow.material;
  return g;
}
function makeProbe(color) {
  const g = new THREE.Group();
  cyl(g, 0.0004, 0.014, std(0xd0d4da, { metalness: 0.95, roughness: 0.2 }), 0, 0.007, 0, 8, 0.00015);
  cyl(g, 0.0045, 0.012, std(color), 0, 0.02, 0, 14, 0.0028);
  cyl(g, 0.0042, 0.085, std(color, { roughness: 0.45 }), 0, 0.068, 0, 16);
  cyl(g, 0.0032, 0.02, std(color), 0, 0.12, 0, 14);
  return g;
}

// Multimetr (koordinata boshi — korpus tagining markazi)
function makeMultimeter() {
  const g = new THREE.Group();
  box(g, 0.09, 0.034, 0.18, std(0xf59e0b, { roughness: 0.55 }), 0, 0.017, 0);
  box(g, 0.078, 0.004, 0.166, std(0x2a2d31), 0, 0.035, 0);
  const lcdTex = canvasTex(320, 128, () => {}); lcdTex.userData = { cv: lcdTex.image };
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.026), new THREE.MeshBasicMaterial({ map: lcdTex, toneMapped: false }));
  lcd.rotation.x = -Math.PI / 2; lcd.position.set(0, 0.0372, -0.055); g.add(lcd);
  const dial = new THREE.Group(); dial.position.set(0, 0.037, 0.012); g.add(dial);
  cyl(dial, 0.022, 0.006, std(0x1f2226), 0, 0.003, 0, 32);
  box(dial, 0.006, 0.007, 0.036, std(0x30343a), 0, 0.0065, 0);
  box(dial, 0.003, 0.0072, 0.01, std(0xf8fafc), 0, 0.0068, -0.013);
  const marks = canvasTex(256, 256, (q) => { q.fillStyle = '#e5e7eb'; q.font = 'bold 30px Segoe UI'; q.textAlign = 'center'; q.textBaseline = 'middle'; [['OFF', -2.6], ['V⎓', -1.6], ['Ω', -0.6], ['→|·', 0.4], ['A', 1.4]].forEach(([t, a]) => q.fillText(t, 128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100)); });
  const mk = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.066), new THREE.MeshBasicMaterial({ map: marks, transparent: true, depthWrite: false })); mk.rotation.x = -Math.PI / 2; mk.position.set(0, 0.0372, 0.012); g.add(mk);
  const jacks = [V(-0.022, 0.037, 0.07), V(0, 0.037, 0.07), V(0.022, 0.037, 0.07)];
  jacks.forEach((p, i) => { cyl(g, 0.005, 0.003, std(i === 2 ? 0xb91c1c : 0x111111), p.x, p.y, p.z, 16); });
  const hit = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.18), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.02; hit.userData.meter = true; g.add(hit);
  g.userData = { lcdTex, dial, jackCom: jacks[0], jackV: jacks[2], hit };
  return g;
}
function drawLcd(tex, txt, mode, beep) {
  const cv = tex.image, q = cv.getContext('2d');
  q.fillStyle = '#9fb59a'; q.fillRect(0, 0, cv.width, cv.height);
  q.fillStyle = '#1b2418'; q.font = 'bold 72px Consolas'; q.textAlign = 'right'; q.textBaseline = 'middle';
  q.fillText(mode === 'off' ? '' : txt, cv.width - 16, 72);
  q.font = 'bold 26px Segoe UI'; q.textAlign = 'left';
  q.fillText(mode === 'ohm' ? 'Ω' : mode === 'diode' ? '→|·' : '', 12, 24);
  if (beep) q.fillText('♪', 60, 24);
  tex.needsUpdate = true; if (tex.userData.twin) tex.userData.twin.needsUpdate = true;
}

// Egiluvchan sim (multimetr shchupi kabeli)
class Cable {
  constructor(color) { this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), std(color, { roughness: 0.55 })); this.mesh.castShadow = true; }
  set(a, b, sag = 0.05) {
    const mid = a.clone().lerp(b, 0.5); mid.y = Math.min(a.y, b.y) - sag * 0.2 + 0.01;
    const c = new THREE.CatmullRomCurve3([a, a.clone().lerp(mid, 0.4).add(V(0, 0.02, 0)), mid, b.clone().lerp(mid, 0.4).add(V(0, 0.03, 0)), b]);
    this.mesh.geometry.dispose(); this.mesh.geometry = new THREE.TubeGeometry(c, 28, 0.0018, 6);
  }
}

// ====================================================================
//  BUYURTMALAR
// ====================================================================
const JOBS = [
  { board: 'rc522', case: { color: 0x15171a, screws: 4 }, who: '«Ofis-Servis» MChJ', title: "RFID kirish qurilmasi kartani o'qimayapti", desc: "Eshik oldidagi o'quvchiga karta tutilganda hech narsa bo'lmayapti. Korpusni ochib, ichidagi RFID-RC522 modulini tekshiring.", reward: 150, ok: 'Karta o\'qildi: UID 4A 2F 91 0C ✔' },
  { board: 'esp01', case: { color: 0xf1f1ee, screws: 2 }, glb: { case: null, who: 'Talaba Jasur', title: 'ESP-01 Wi-Fi modul (USB dasturlagich) ishlamayapti', desc: "Modul USB dasturlagichga ulangan, lekin Wi-Fi tarmog'iga ulanmaydi va ko'k LED miltillamaydi. ESP-01 platasidagi detallarni o'lchang." }, who: 'Mijoz: Dilshod', title: "Aqlli rozetka Wi-Fi tarmog'iga ulanmayapti", desc: "Rozetka yoqiladi, lekin telefondagi ilovada ko'rinmaydi. Ichidagi ESP-01 Wi-Fi modulini tekshiring.", reward: 120, ok: "ESP-01: «Uy_WiFi» tarmog'iga ulandi ✔" },
  { board: 'uno', who: "Talaba Madina (Sxema laboratoriyasi)", title: "Arduino UNO: ON chirog'i yonmayapti", desc: "«USB dan ham, adapterdan ham ulasam, ON yonmaydi.» Platani tekshirib, nosoz detalni toping.", reward: 100, ok: "ON yondi, L chirog'i Blink dasturida miltillayapti ✔" },
  { board: 'usb', who: 'Mijoz: Aziz', title: "USB fleshka kompyuterda ko'rinmayapti", desc: "Ulanganda chirog'i ham yonmaydi. Korpusi olib qo'yilgan — platani o'lchang.", reward: 90, ok: 'Kompyuter: «USB DISK (E:)» topildi ✔' },
  { board: 'promini', who: 'Robototexnika to\'garagi', title: "Arduino Pro Mini: 13-pin LED yonmayapti", desc: "Blink dasturi yuklangan, lekin yashil LED yonmaydi. Zanjirni tekshiring.", reward: 80, ok: 'LED 13 miltillayapti ✔' }
];
const SPARES = {
  R: [33, 100, 220, 470, 1000, 4700, 10000, 12000, 47000].map(v => ({ value: v, label: `${fmtOhm(v)} (${RCODE[v]})` })),
  C: [22e-12, 33e-12, 100e-12, 220e-12, 10e-9, 100e-9, 1e-6, 10e-6].map(v => ({ value: v, label: fmtCap(v) })),
  L: [2.2, 10].map(v => ({ value: v, label: v + ' µH' })),
  F: [{ value: undefined, label: 'Polyfuse 500 mA' }],
  D: ['M7', 'SS14', '1N4148'].map(v => ({ part: v, label: v === 'M7' ? 'M7 (1N4007, 1 A)' : v === 'SS14' ? 'SS14 (Shottki)' : '1N4148 (signal)' })),
  LED: ['qizil', 'yashil', "ko'k", 'sariq'].map(v => ({ color: v, label: `LED 0603 — ${v}` }))
};

// ====================================================================
//  ISH JOYI
// ====================================================================
export class Workshop {
  constructor({ scene, camera, canvas, stage, at = V(3.45, 0, -3.55) }) {
    Object.assign(this, { scene, camera, canvas, stage });
    this.active = false; this.money = 0; this.jobIdx = 0; this.minutes = 9 * 60; this.day = 0;
    this.tweens = []; this.tool = 'hand'; this.mode = 'ohm';
    this.mouse = new THREE.Vector2(0, 0); this.ray = new THREE.Raycaster();
    this.buildStation(at);
    this.cam = { T: V(0, 0, 0), h: 0.5, tilt: 0.42 };
    this.loadJob(0);
    loadWorkshopModels().then(m => this.applyModels(m)).catch(e => console.warn(e));
  }

  // ---------------- 3D: stol ----------------
  buildStation(at) {
    const S = new THREE.Group(); S.position.copy(at); this.scene.add(S); this.root = S;
    const blue = std(0x1f4fa8, { roughness: 0.55 }), orange = std(0xf07b16, { roughness: 0.5 }), dark = std(0x1a1c1f);
    const TOP = 0.92;
    const granite = canvasTex(512, 256, (q, W, H) => { q.fillStyle = '#1f2124'; q.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { const c = 30 + Math.random() * 40; q.fillStyle = `rgb(${c},${c},${c + 3})`; q.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5); } });
    box(S, 1.7, 0.04, 0.72, std(0xffffff, { map: granite, roughness: 0.35 }), 0, TOP - 0.02, 0);
    // chap: tortmali shkaf
    box(S, 0.5, TOP - 0.05, 0.66, blue, -0.6, (TOP - 0.05) / 2, 0.0);
    for (let i = 0; i < 4; i++) { box(S, 0.46, 0.19, 0.02, orange, -0.6, 0.12 + i * 0.205, 0.335); box(S, 0.14, 0.012, 0.012, std(0x9aa0a8, { metalness: 0.9 }), -0.6, 0.18 + i * 0.205, 0.35); }
    // o'ng: eshikli shkaf
    box(S, 0.5, TOP - 0.05, 0.66, blue, 0.6, (TOP - 0.05) / 2, 0.0); box(S, 0.46, TOP - 0.12, 0.02, orange, 0.6, (TOP - 0.05) / 2, 0.335);
    box(S, 0.02, 0.12, 0.02, std(0x9aa0a8, { metalness: 0.9 }), 0.4, 0.6, 0.35);
    box(S, 0.7, TOP - 0.05, 0.02, blue, 0, (TOP - 0.05) / 2, -0.33);
    // orqa: perforatsiyali panel
    const peg = canvasTex(1024, 512, (q, W, H) => { q.fillStyle = '#2253b4'; q.fillRect(0, 0, W, H); q.fillStyle = '#0d1f45'; for (let y = 14; y < H; y += 24) for (let x = 14; x < W; x += 24) { q.beginPath(); q.arc(x, y, 4.2, 0, 7); q.fill(); } q.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 0; i < 40; i++) { q.fillRect(Math.random() * W, Math.random() * H, 40 + Math.random() * 120, 2); } });
    const pegM = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85), std(0xffffff, { map: peg, roughness: 0.6 })); pegM.position.set(0, TOP + 0.425, -0.355); S.add(pegM);
    box(S, 1.74, 0.03, 0.03, dark, 0, TOP + 0.86, -0.34); box(S, 1.74, 0.03, 0.03, dark, 0, TOP + 0.005, -0.34);
    // LED chiroq tasmasi
    box(S, 1.1, 0.03, 0.05, std(0x111214), 0, TOP + 0.78, -0.3);
    const ledM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4dd, emissiveIntensity: 2 });
    box(S, 1.06, 0.004, 0.03, ledM, 0, TOP + 0.764, -0.29).castShadow = false;
    const lamp = new THREE.PointLight(0xfff1dc, 1.6, 2.2, 1.6); lamp.position.set(0, TOP + 0.65, -0.05); S.add(lamp);
    // osilgan asboblar (siluetlar)
    const toolM = std(0x2b2e33, { metalness: 0.5 }), redH = std(0xc0392b);
    for (const [x, c] of [[-0.62, redH], [-0.5, std(0xf2b705)], [0.48, redH], [0.62, std(0x111111)]]) { box(S, 0.012, 0.12, 0.012, toolM, x, TOP + 0.5, -0.33); box(S, 0.02, 0.09, 0.018, c, x, TOP + 0.4, -0.33); }
    box(S, 0.16, 0.012, 0.012, toolM, -0.25, TOP + 0.62, -0.33);
    // taburet
    const stool = new THREE.Group(); stool.position.set(0.0, 0, 0.62); S.add(stool);
    box(stool, 0.36, 0.04, 0.36, std(0x3b82f6, { roughness: 0.5 }), 0, 0.52, 0);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(stool, 0.035, 0.5, 0.035, std(0x2563eb), x * 0.15, 0.25, z * 0.15);
    box(stool, 0.3, 0.02, 0.3, orange, 0, 0.18, 0);
    // ESD gilamcha
    const mat = canvasTex(1024, 576, (q, W, H) => { q.fillStyle = '#2a6898'; q.fillRect(0, 0, W, H); q.strokeStyle = 'rgba(255,255,255,0.08)'; q.lineWidth = 1; for (let x = 0; x < W; x += 22) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, H); q.stroke(); } for (let y = 0; y < H; y += 22) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); } q.fillStyle = 'rgba(255,255,255,0.12)'; q.font = 'bold 34px Segoe UI'; q.fillText('ESD SAFE', W - 210, H - 26); q.strokeStyle = 'rgba(255,255,255,0.15)'; q.lineWidth = 3; q.beginPath(); q.arc(W / 2, H / 2, 150, 0, 7); q.stroke(); });
    const MAT = { x: -0.04, z: 0.04, w: 0.92, d: 0.52 };
    const matM = new THREE.Mesh(new THREE.BoxGeometry(MAT.w, 0.003, MAT.d), [std(0x2a6c97), std(0x2a6c97), std(0xffffff, { map: mat, roughness: 0.85 }), std(0x2a6c97), std(0x2a6c97), std(0x2a6c97)]);
    matM.position.set(MAT.x, TOP + 0.0015, MAT.z); matM.receiveShadow = true; S.add(matM); this.matMesh = matM;
    // stol ustidagi narsalar — gilamcha markazidan (metr)
    const D = new THREE.Group(); D.position.set(MAT.x, TOP + 0.003, MAT.z); S.add(D); this.desk = D;
    this.deskPlane = new THREE.Plane(V(0, 1, 0), 0);
    // kavsharlash stansiyasi
    const st = new THREE.Group(); st.position.set(0.33, 0, -0.17); D.add(st); this.stProc = [st];
    box(st, 0.12, 0.012, 0.085, std(0x1c1d20), 0, 0.006, 0);
    box(st, 0.05, 0.008, 0.04, std(0xf2c200, { roughness: 1 }), -0.025, 0.016, 0.012);
    const coil = std(0xc8ccd2, { metalness: 0.95, roughness: 0.25 });
    for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.0085, 0.0011, 6, 18), coil); r.position.set(0.03 + i * 0.0045, 0.02 + i * 0.0035, -0.01); r.rotation.y = Math.PI / 2; r.rotation.x = 0.0; r.rotation.z = -0.65; st.add(r); }
    const base2 = new THREE.Group(); base2.position.set(0.02, 0, -0.32); D.add(base2); this.stProc.push(base2); // stansiya korpusi gilamcha ortida
    box(base2, 0.11, 0.07, 0.09, std(0x24272c, { roughness: 0.45 }), 0.3, 0.035, 0);
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.02), new THREE.MeshBasicMaterial({ map: canvasTex(256, 100, (q) => { q.fillStyle = '#05100a'; q.fillRect(0, 0, 256, 100); q.fillStyle = '#ff5a2a'; q.font = 'bold 70px Consolas'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('350°C', 128, 54); }), toneMapped: false }));
    disp.position.set(0.3, 0.071, 0.01); disp.rotation.x = -Math.PI / 2; base2.add(disp);
    this.ironRest = { p: V(0.355, 0.022, -0.175), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.95)) };
    // lotoklar
    const tray = (x, z, w, d, col) => { const t = new THREE.Group(); t.position.set(x, 0, z); D.add(t); const m = std(col, { roughness: 0.45 }); box(t, w, 0.003, d, m, 0, 0.0015, 0); box(t, w, 0.018, 0.003, m, 0, 0.009, -d / 2); box(t, w, 0.018, 0.003, m, 0, 0.009, d / 2); box(t, 0.003, 0.018, d, m, -w / 2, 0.009, 0); box(t, 0.003, 0.018, d, m, w / 2, 0.009, 0); return t; };
    this.redTray = tray(-0.39, 0.17, 0.085, 0.065, 0xc8282e);
    this.blueTray = tray(-0.38, -0.18, 0.1, 0.07, 0x1da1d6);
    // multimetr va shchuplar
    const mm = makeMultimeter(); mm.position.set(0.31, 0, 0.09); mm.rotation.y = 0.12; D.add(mm); this.meter = mm;
    this.probes = { red: makeProbe(0xd11f2a), black: makeProbe(0x18191b) };
    this.probes.red.scale.setScalar(1.4); this.probes.black.scale.setScalar(1.4);
    this.cables = { red: new Cable(0xc81e28), black: new Cable(0x18191b) };
    for (const k of ['red', 'black']) { D.add(this.probes[k]); D.add(this.cables[k].mesh); }
    this.probeRest = { red: { p: V(0.235, 0.004, 0.12), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0.1)) }, black: { p: V(0.215, 0.004, 0.135), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, -0.05)) } };
    // otvertka, kavsharlagich
    this.driver = makeScrewdriver(); this.driver.scale.setScalar(1.5); D.add(this.driver);
    this.driverRest = { p: V(-0.33, 0.009, 0.2), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2 + 0.05)) };
    this.iron = makeIron(); this.iron.scale.setScalar(1.5); D.add(this.iron);
    const ironCable = new Cable(0x1f2937); D.add(ironCable.mesh); this.ironCable = ironCable;
    // aim uchun quti va yashil ramka (birinchi shaxsdan qaraganda)
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.2, 0.72), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, TOP + 0.08, 0); hit.userData.workshop = true; S.add(hit); this.hit = hit;
    const ol = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(MAT.w + 0.02, 0.05, MAT.d + 0.02)), new THREE.LineBasicMaterial({ color: 0x4ade80, depthTest: false, transparent: true }));
    ol.position.set(MAT.x, TOP + 0.025, MAT.z); ol.visible = false; ol.renderOrder = 40; S.add(ol); this.outline = ol;
    this.labelSprite = null;
    this.placeToolsAtRest();
  }
  // Sketchfab modellari yuklangach: procedural asboblar o'rniga tayyor modellar
  applyModels(m) {
    this.models = m;
    const F = m.fluke;
    if (F) {
      const mm = this.meter; mm.children.forEach(o => { if (o !== mm.userData.hit) o.visible = false; });
      mm.add(F.meter); mm.userData.jackCom = F.jackCom; mm.userData.jackV = F.jackV;
      if (F.lcdMesh) { const t2 = new THREE.CanvasTexture(mm.userData.lcdTex.image); t2.flipY = false; t2.colorSpace = THREE.SRGBColorSpace; mm.userData.lcdTex.userData.twin = t2; F.lcdMesh.material = new THREE.MeshBasicMaterial({ map: t2, toneMapped: false }); }
      for (const [k, tool] of [['red', F.red], ['black', F.black]]) { const pr = this.probes[k]; pr.clear(); pr.scale.setScalar(1); pr.add(tool); pr.userData.back = 0.165; }
    }
    const St = m.station;
    if (St) {
      this.stProc.forEach(o => o.visible = false);
      // 90° burilgan: displey ish joyiga qaraydi, elektr kabeli va vilka stol orqasiga ketadi
      const at = V(0.38, 0, -0.24), Rq = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2);
      St.station.quaternion.premultiply(Rq); St.station.position.applyQuaternion(Rq).add(at); this.desk.add(St.station);
      this.ironRest = { p: at.clone().add(St.tipLocal.clone().applyQuaternion(Rq)), q: Rq.clone().multiply(St.restQuat) };
      const glow = this.iron.userData.glow; this.iron.clear(); this.iron.scale.setScalar(1); this.iron.add(St.iron);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.0016, 10, 8), glow); this.iron.add(gl);
      this.iron.userData.back = St.backLen; this.ironCableFrom = at.clone().add(V(0.0, 0.04, -0.05));
    }
    if (m.screwdriver) { const sp = this.driver.userData.spin; sp.clear(); this.driver.scale.setScalar(1); sp.add(m.screwdriver); }
    if (this.job && !this.active) this.loadJob(this.job.n - 1);
    this.placeToolsAtRest();
  }
  placeToolsAtRest() {
    const r = (o, rest) => { o.position.copy(rest.p); o.quaternion.copy(rest.q); };
    if (this.tool !== 'driver' || !this.active) r(this.driver, this.driverRest);
    if (this.tool !== 'iron' || !this.active) r(this.iron, this.ironRest);
    if (this.tool !== 'meter' || !this.active) { r(this.probes.red, this.probeRest.red); r(this.probes.black, this.probeRest.black); }
    this.updateCables();
  }
  updateCables() {
    const D = this.desk, mm = this.meter;
    const jack = (p) => mm.localToWorld(p.clone());
    const back = (pr) => pr.localToWorld(V(0, pr.userData.back || 0.13, 0));
    D.updateMatrixWorld(true);
    for (const [k, j] of [['red', mm.userData.jackV], ['black', mm.userData.jackCom]]) {
      const a = D.worldToLocal(jack(j)), b = D.worldToLocal(back(this.probes[k]));
      this.cables[k].set(a, b);
    }
    const ia = D.worldToLocal(this.iron.localToWorld(V(0, this.iron.userData.back || 0.126, 0))), ib = this.ironCableFrom || V(0.3, 0.04, -0.3);
    this.ironCable.set(ia, ib);
  }
  setHover(on) { this.outline.visible = on; }

  // ---------------- buyurtma ----------------
  loadJob(i) {
    this.jobIdx = i % JOBS.length;
    const J = this.job = { ...JOBS[this.jobIdx], n: i + 1, penalty: 0, removed: [], tested: false, done: false };
    if (this.device) { this.desk.remove(this.device.root); this.device.loose.forEach(o => this.desk.remove(o)); }
    this.blink = null;
    const glb = this.models && this.models.boards[J.board];
    if (glb && J.glb) Object.assign(J, J.glb);
    const b = buildBoard(J.board, glb);
    // tasodifiy nosozlik
    const [fid, ftype] = b.def.faults[Math.floor(Math.random() * b.def.faults.length)];
    const fc = b.comps.find(c => c.id === fid); fc.fault = ftype; if (ftype === 'drift') fc.driftK = Math.random() < 0.5 ? 0.27 + Math.random() * 0.1 : 2.6 + Math.random();
    J.faultId = fid;
    const root = new THREE.Group(); this.desk.add(root);
    const bHolder = new THREE.Group(); bHolder.scale.setScalar(DMM); bHolder.position.y = OUT_Y; bHolder.add(b.group); root.add(bHolder);
    let cs = null;
    if (J.case) {
      cs = buildCase(b.def.w, b.def.d, J.case.color, J.case.screws);
      cs.root = new THREE.Group(); cs.root.scale.setScalar(DMM); cs.root.add(cs.group); root.add(cs.root);
      cs.lidOn = true; cs.boardIn = true;
      bHolder.position.set(0, 7.6 * DMM, 0);
    }
    this.device = { root, board: b, bHolder, cs, loose: [] };
    this.screwTrayN = 0;
    if (this.active) this.focusOn(root);
    this.refreshUI();
  }
  // holat yordamchilari
  get cs() { return this.device.cs; }
  get board() { return this.device.board; }
  boardOut() { return !this.cs || !this.cs.boardIn; }
  screwsIn() { return this.cs ? this.cs.screws.filter(s => s.userData.inside).length : 0; }
  allSoldered() { return this.board.comps.every(c => c.installed && c.soldered); }
  jobSteps() {
    const J = this.job, cs = this.cs, f = this.board.comps.find(c => c.id === J.faultId);
    const fixed = !f.fault && f.installed && f.soldered;
    const S = [];
    if (cs) S.push([`Korpusni ochish — otvertka bilan ${cs.screws.length} ta vint`, J.opened], ['Platani korpusdan chiqarish', J.tookOut]);
    S.push(["Detallarni multimetr bilan o'lchab, nosozini topish", J.found || fixed]);
    S.push(['Nosoz detalni kavsharlab olish', J.removed.includes(J.faultId) || fixed]);
    S.push(["Yangi detalni o'rnatib kavsharlash", fixed]);
    if (cs) S.push(["Platani joyiga qo'yib, vintlarni burash", fixed && cs.boardIn && cs.lidOn && this.screwsIn() === cs.screws.length]);
    S.push(['Quvvat berib sinash', J.done]);
    return S;
  }

  // ---------------- kirish / chiqish ----------------
  enter(onExit) {
    if (this.active) return;
    this.active = true; this.onExit = onExit; this.setHover(false);
    this.saved = { fov: this.camera.fov, near: this.camera.near, pos: this.camera.position.clone(), quat: this.camera.quaternion.clone() };
    this.camera.near = 0.005; this.camera.fov = 40; this.camera.updateProjectionMatrix();
    this.desk.updateMatrixWorld(true);
    const T = this.desk.localToWorld(V(0, 0, 0.0)); this.cam.T.copy(T); this.cam.lookT = T.clone(); this.focusOn(this.device.root);
    // kameraga silliq o'tish
    this.camFrom = { pos: this.camera.position.clone(), quat: this.camera.quaternion.clone(), k: 0 };
    this.buildUI();
    this._mv = e => this.onMove(e); this._dn = e => this.onDown(e); this._up = e => this.onUp(e); this._wh = e => this.onWheel(e); this._cm = e => e.preventDefault();
    this.canvas.addEventListener('pointermove', this._mv); this.canvas.addEventListener('pointerdown', this._dn); window.addEventListener('pointerup', this._up); this.canvas.addEventListener('wheel', this._wh, { passive: false }); this.canvas.addEventListener('contextmenu', this._cm);
    this.canvas.style.cursor = 'default';
    this.setTool(this.tool);
    sfx.click();
  }
  // qurilma ekranning katta qismini egallaydigan balandlik (videodagidek); g'ildirak bilan butun stol ko'rinadi
  homeH() { const asp = Math.max(0.6, this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight)); return clamp(0.26 / (Math.tan(this.camera.fov * Math.PI / 360) * asp), 0.26, 0.7); }
  // kamerani narsaga yaqinlashtirish: u ekran kengligi/balandligining ~60% ini egallaydi (videodagidek yirik ko'rinish)
  focusOn(obj) {
    obj.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(obj), c = bb.getCenter(V(0, 0, 0)), sz = bb.getSize(V(0, 0, 0));
    const t = Math.tan(this.camera.fov * Math.PI / 360), asp = Math.max(0.6, this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight));
    this.cam.T.set(c.x, this.desk.getWorldPosition(V(0, 0, 0)).y, c.z);
    this.cam.h = clamp(Math.max(sz.x / (1.5 * t * asp), sz.z / (1.5 * t)), 0.1, 0.7);
  }
  exit() {
    if (!this.active) return;
    this.active = false; this.hold = null; this.progress(0);
    this.canvas.removeEventListener('pointermove', this._mv); this.canvas.removeEventListener('pointerdown', this._dn); window.removeEventListener('pointerup', this._up); this.canvas.removeEventListener('wheel', this._wh); this.canvas.removeEventListener('contextmenu', this._cm);
    this.ui && this.ui.remove(); this.ui = null;
    this.camera.fov = this.saved.fov; this.camera.near = this.saved.near; this.camera.updateProjectionMatrix();
    this.canvas.style.cursor = '';
    this.clearHover(); this.placeToolsAtRest();
    this.onExit && this.onExit();
  }
  key(e) {
    if (e.code === 'Escape') { this.exit(); return; }
    const t = { Digit1: 'hand', Digit2: 'meter', Digit3: 'driver', Digit4: 'iron' }[e.code]; if (t) this.setTool(t);
    if (e.code === 'KeyM' && this.tool === 'meter') this.setMode(this.mode === 'ohm' ? 'diode' : 'ohm');
    if (e.code === 'Space') this.focusOn(this.boardOut() ? this.device.bHolder : this.device.root);
    if (e.code === 'KeyT') { this.desk.updateMatrixWorld(true); this.cam.T.copy(this.desk.localToWorld(V(0, 0, 0))); this.cam.h = this.homeH(); }
  }

  // ---------------- UI ----------------
  buildUI() {
    const K = t => `<kbd>${t}</kbd>`;
    this.ui = el('div', { class: 'ws-ui' });
    this.uiJob = el('div', { class: 'ws-job' });
    this.uiTop = el('div', { class: 'ws-top' }, this.uiClock = el('span', { class: 'ws-clock' }), this.uiMoney = el('span', { class: 'ws-money' }), el('button', { class: 'btn ghost sm', onclick: () => this.exit() }, '⟵ Chiqish (Esc)'));
    this.uiTip = el('div', { class: 'ws-tip' });
    this.uiProg = el('div', { class: 'ws-prog' }, el('i'), el('span'));
    const tools = [['hand', '✋', "Qo'l"], ['meter', '📟', 'Multimetr'], ['driver', '🪛', 'Otvertka'], ['iron', '🔥', 'Kavsharlagich']];
    this.uiTools = el('div', { class: 'ws-tools' }, ...tools.map(([k, ic, t], i) => el('button', { class: 'ws-slot', 'data-t': k, onclick: () => this.setTool(k), title: t }, el('b', {}, String(i + 1)), el('span', { class: 'ic' }, ic), el('small', {}, t))),
      this.uiModes = el('div', { class: 'ws-modes' }, el('button', { 'data-m': 'ohm', onclick: () => this.setMode('ohm') }, 'Ω'), el('button', { 'data-m': 'diode', onclick: () => this.setMode('diode') }, '→|·')));
    this.uiHelp = el('div', { class: 'ws-help', html: `${K('1')}–${K('4')} asbob · ${K('M')} multimetr rejimi · 🖱 g'ildirak — yaqinlashtirish · o'ng tugma — surish · ${K('Space')} qurilmaga yaqinlashish · ${K('T')} butun stol` });
    this.uiPicker = el('div', { class: 'ws-picker', style: 'display:none' });
    this.ui.append(this.uiJob, this.uiTop, this.uiTip, this.uiProg, this.uiTools, this.uiHelp, this.uiPicker);
    this.stage.append(this.ui);
    this.refreshUI();
  }
  refreshUI() {
    if (!this.ui) return;
    const J = this.job;
    this.uiJob.innerHTML = '';
    this.uiJob.append(
      el('div', { class: 'ws-jhead' }, el('span', {}, `📋 Buyurtma #${J.n}`), el('span', { class: 'muted' }, J.who)),
      el('h3', {}, J.title), el('p', {}, J.desc),
      el('ul', { class: 'task-list' }, ...this.jobSteps().map(([t, d], i, arr) => el('li', { class: d ? 'done' : arr.findIndex(x => !x[1]) === i ? 'now' : '' }, t))),
      el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' },
        J.done ? el('button', { class: 'btn sm', onclick: () => this.nextJob() }, `💰 Topshirish (+${Math.max(10, J.reward - J.penalty)})`) : el('button', { class: 'btn sm', onclick: () => this.test() }, '⚡ Quvvat berib sinash'),
        el('button', { class: 'btn ghost sm', onclick: () => { this.loadJob(this.job.n - 1); toast('Buyurtma qaytadan boshlandi', 'info', 1500); } }, '↺'))
    );
    if (J.penalty) this.uiJob.append(el('p', { class: 'small', style: 'color:var(--c-warn)' }, `Jarima: −${J.penalty} (soz detallar behuda olindi yoki noto'g'ri sinov)`));
    this.uiMoney.textContent = `💰 ${this.money}`;
  }
  setTool(t) {
    this.tool = t; this.hold = null; this.progress(0); this.clearHover();
    if (this.ui) { this.uiTools.querySelectorAll('.ws-slot').forEach(b => b.classList.toggle('on', b.dataset.t === t)); this.uiModes.style.display = t === 'meter' ? '' : 'none'; this.setMode(this.mode); }
    this.placeToolsAtRest();
    if (t === 'meter') this.setMode(this.mode);
    drawLcd(this.meter.userData.lcdTex, 'OL', t === 'meter' ? this.mode : 'off');
  }
  setMode(m) {
    this.mode = m;
    if (this.ui) this.uiModes.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    this.meter.userData.dial.rotation.y = -(m === 'ohm' ? -0.6 : m === 'diode' ? 0.4 : -2.6);
    drawLcd(this.meter.userData.lcdTex, 'OL', this.tool === 'meter' ? m : 'off');
  }
  progress(k, txt = '') {
    if (!this.ui) return;
    this.uiProg.style.display = k > 0 ? '' : 'none';
    this.uiProg.querySelector('i').style.width = (k * 100).toFixed(1) + '%';
    this.uiProg.querySelector('span').textContent = txt;
  }
  tip(html, world) {
    if (!html) { this.uiTip.style.display = 'none'; return; }
    this.uiTip.innerHTML = html; this.uiTip.style.display = '';
    const p = world.clone().project(this.camera), r = this.canvas.getBoundingClientRect(), sr = this.stage.getBoundingClientRect();
    this.uiTip.style.left = ((p.x + 1) / 2 * r.width + r.left - sr.left) + 'px';
    this.uiTip.style.top = ((1 - p.y) / 2 * r.height + r.top - sr.top) + 'px';
  }

  // ---------------- sichqoncha ----------------
  setMouse(e) { const r = this.canvas.getBoundingClientRect(); this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }
  onMove(e) {
    this.setMouse(e);
    if (this.pan) { const dx = e.clientX - this.pan.x, dy = e.clientY - this.pan.y; this.pan.x = e.clientX; this.pan.y = e.clientY; const k = this.cam.h * 0.0016; this.cam.T.x -= dx * k; this.cam.T.z -= dy * k; }
  }
  onDown(e) {
    this.setMouse(e); sfx.init();
    if (e.button === 2) { this.pan = { x: e.clientX, y: e.clientY }; return; }
    if (e.button !== 0 || this.busy) return;
    this.down = true; this.act();
  }
  onUp(e) { if (e.button === 2) { this.pan = null; return; } this.down = false; if (this.hold && !this.hold.done) { this.hold = null; this.progress(0); } }
  onWheel(e) {
    e.preventDefault();
    const pt = this.cursorPoint(); const f = e.deltaY > 0 ? 1.12 : 1 / 1.12;
    const nh = clamp(this.cam.h * f, 0.07, 1.0);
    if (pt && f < 1) this.cam.T.lerp(pt, 0.18);
    this.cam.h = nh;
  }
  pick() {
    this.ray.setFromCamera(this.mouse, this.camera);
    const b = this.board, targets = [...b.comps.map(c => c.hit), b.pcb, this.meter.userData.hit];
    if (this.cs) { targets.push(...this.cs.screws.map(s => s.userData.hit), ...this.cs.holeHits, this.cs.group); }
    const hits = this.ray.intersectObjects(targets, true);
    for (const h of hits) {
      let o = h.object;
      while (o) {
        const u = o.userData;
        if (u.screw && this.cs.lidOn && u.screw.userData.inside) return { screw: u.screw, point: h.point };
        if (u.hole != null) { const s = this.cs.screws[u.hole]; if (!s.userData.inside && this.cs.lidOn) return { hole: u.hole, point: h.point }; }
        if (u.comp) { if (!this.cs || !this.cs.lidOn) return { comp: u.comp, point: h.point }; }
        if (u.meter) return { meter: true, point: h.point };
        if (o === b.pcb && (!this.cs || !this.cs.lidOn)) return { pcb: true, point: h.point };
        if (this.cs && o === this.cs.group) return { caseBody: true, point: h.point };
        o = o.parent;
      }
    }
    return null;
  }
  cursorPoint() {
    this.ray.setFromCamera(this.mouse, this.camera);
    const p = V(0, 0, 0); this.desk.updateMatrixWorld(true);
    const pl = new THREE.Plane(V(0, 1, 0), -this.desk.getWorldPosition(V(0, 0, 0)).y);
    return this.ray.ray.intersectPlane(pl, p) ? p : null;
  }
  clearHover() { if (this.hover && this.hover.comp) this.hover.comp.outline.visible = false; if (this.cs) this.cs.screws.forEach(s => s.userData.ring.visible = false); this.hover = null; if (this.ui) this.tip(null); }

  // ---------------- harakatlar ----------------
  act() {
    const h = this.hover, cs = this.cs, J = this.job;
    if (h && h.meter) { this.setTool('meter'); this.setMode(this.mode === 'ohm' ? 'diode' : 'ohm'); sfx.click(); return; }
    if (this.tool === 'driver') {
      if (h && h.screw) return this.unscrew(h.screw);
      if (h && h.hole != null) return this.screwBack(h.hole);
      if (cs && !cs.lidOn) toast(cs.boardIn ? "Qopqoq ochiq. Avval platani ta'mirlang, so'ng qopqoq yopiladi." : "Platani korpusga qaytaring (✋ qo'l bilan) — keyin qopqoq yopiladi.", 'info', 2600);
      return;
    }
    if (this.tool === 'hand') {
      if (cs && cs.lidOn && (h && (h.caseBody || h.screw))) { toast(this.screwsIn() ? `Avval otvertka (3) bilan ${this.screwsIn()} ta vintni burab oling.` : 'Qopqoq yopiq.', 'warn', 2400); return; }
      if (cs && !cs.lidOn && cs.boardIn && h && (h.pcb || h.comp || h.caseBody)) { this.startHold('takeOut', 1.1, 'Plata korpusdan chiqarilmoqda…'); return; }
      if (cs && !cs.boardIn && h && (h.caseBody || h.pcb)) { this.startHold('putIn', 1.0, "Plata korpusga joylanmoqda…"); return; }
      if (h && h.comp) { toast(`${compTitle(h.comp)} · tekshirish uchun 📟 multimetr (2), almashtirish uchun 🔥 kavsharlagich (4)`, 'info', 2600); }
      return;
    }
    if (this.tool === 'iron') {
      if (!h || !h.comp) return;
      const c = h.comp;
      if (!this.boardOut()) { toast("Korpus ichida kavsharlab bo'lmaydi — platani avval chiqaring (✋ qo'l).", 'warn', 2600); return; }
      if (!MEASURABLE.has(c.kind)) { toast(`${KIND_NAME[c.kind] || c.kind} — bu ta'mirlashda almashtirilmaydi. Mayda SMD detallarni tekshiring.`, 'info', 2600); return; }
      if (c.installed && c.soldered) return this.startHold('desolder', 1.4, `${c.id} kavshari eritilmoqda…`, c);
      if (c.installed && !c.soldered) return this.startHold('solder', 1.2, `${c.id} kavsharlanmoqda…`, c);
      return this.openPicker(c);
    }
    if (this.tool === 'meter') {
      if (h && h.comp && this.measureNow) {
        const c = h.comp, m = measure(c, this.mode);
        if (c.id === J.faultId && c.fault) { if (!J.found) { J.found = true; } }
        this.refreshUI();
      }
    }
  }
  startHold(kind, dur, txt, comp) { this.hold = { kind, dur, t: 0, txt, comp }; }
  finishHold() {
    const h = this.hold; this.hold = null; this.progress(0);
    const J = this.job, cs = this.cs, D = this.device;
    if (h.kind === 'takeOut') {
      cs.boardIn = false; J.tookOut = true; sfx.place();
      const p0 = D.bHolder.position.clone(), c0 = cs.root.position.clone();
      this.tween(0.7, k => { const e = ease(k); D.bHolder.position.set(p0.x * (1 - e), p0.y + (OUT_Y - p0.y) * e + Math.sin(Math.PI * k) * 0.04, p0.z * (1 - e)); cs.root.position.lerpVectors(c0, V(-0.24, 0, -0.02), e); }).then(() => this.focusOn(D.bHolder));
    }
    if (h.kind === 'putIn') {
      cs.boardIn = true; sfx.place(); this.focusOn(cs.root);
      const p0 = D.bHolder.position.clone(), c0 = cs.root.position.clone();
      this.tween(0.7, k => { const e = ease(k); cs.root.position.lerpVectors(c0, V(0, 0, 0), e); D.bHolder.position.set(0, OUT_Y + (7.6 * DMM - OUT_Y) * e + Math.sin(Math.PI * k) * 0.04, 0); }).then(() => {
        // qopqoq qaytib yopiladi
        const L = cs.lid; cs.group.attach(L); this.device.loose = this.device.loose.filter(x => x !== L);
        const from = L.position.clone(), to = V(0, cs.h, 0), q0 = L.quaternion.clone();
        sfx.whoosh(); return this.tween(0.6, k => { const e = ease(k); L.position.lerpVectors(from, to, e); L.position.y += Math.sin(Math.PI * k) * 30; L.quaternion.slerpQuaternions(q0, new THREE.Quaternion(), e); });
      }).then(() => { cs.lidOn = true; J.reopened = true; sfx.snap(); toast('Qopqoq joyida. Endi otvertka (3) bilan vintlarni qaytaring.', 'info', 2600); this.refreshUI(); });
    }
    if (h.kind === 'desolder') {
      const c = h.comp; c.soldered = false; c.installed = false; c.removedOnce = true; c.blobs.forEach(b => b.visible = false);
      if (c.id !== J.faultId || !c.fault) { if (!c.fault && c.nominal === c.value) { J.penalty += 10; toast(`⚠ ${c.id} soz edi — o'lchab ko'rmasdan olib tashlamang! (−10)`, 'warn', 3200); } }
      if (c.id === J.faultId) { J.removed.push(c.id); toast(`✔ ${c.id} olib tashlandi. Endi 🔥 bilan bo'sh joyni bosib, yangi detal tanlang.`, 'ok', 3200); }
      // detal ko'k lotokka uchadi
      if (c.hidden) { c.patch.visible = true; c.pads.forEach(p => p.visible = true); c.mesh.visible = true; }
      const m = c.mesh, from = m.position.clone(), tray = this.blueTray.position;
      sfx.place(); m.userData.removedFault = c.fault;
      const wFrom = this.device.bHolder.localToWorld(from.clone().multiplyScalar(1)), wTo = this.desk.localToWorld(V(tray.x + (Math.random() - 0.5) * 0.05, 0.006, tray.z + (Math.random() - 0.5) * 0.03));
      const lFrom = this.board.group.worldToLocal(wFrom.clone()), lTo = this.board.group.worldToLocal(wTo.clone());
      this.tween(0.8, k => { const e = ease(k); m.position.lerpVectors(lFrom, lTo, e); m.position.y += Math.sin(Math.PI * k) * 40; }).then(() => { m.visible = false; });
      this.refreshUI();
    }
    if (h.kind === 'solder') {
      const c = h.comp; c.soldered = true; c.blobs.forEach(b => b.visible = true);
      c.mesh.position.set(c.x, c.y, c.z); c.mesh.rotation.y = c.rot; sfx.snap();
      toast(`✔ ${c.id} kavsharlandi`, 'ok', 1600);
      this.refreshUI();
    }
  }
  openPicker(c) {
    const list = SPARES[c.kind] || [];
    this.uiPicker.innerHTML = '';
    this.uiPicker.append(el('h4', {}, `${c.id} o'rniga detal tanlang`), el('p', { class: 'small muted' }, `Plata yozuvi: ${c.id} · ${KIND_NAME[c.kind]}. Qiymatni sxema / qo'shni detallarga qarab tanlang.`),
      el('div', { class: 'ws-plist' }, ...list.map(s => el('button', { class: 'mitem', onclick: () => { this.uiPicker.style.display = 'none'; this.install(c, s); } }, s.label))),
      el('button', { class: 'btn ghost sm', onclick: () => { this.uiPicker.style.display = 'none'; } }, 'Bekor qilish'));
    this.uiPicker.style.display = '';
  }
  install(c, s) {
    // yangi detal: ko'rinishi tanlanganga mos
    const g = this.board.group; g.remove(c.mesh);
    const p = { ...c, value: s.value ?? c.value, part: s.part ?? c.part, color: s.color ?? c.color };
    if (c.kind === 'R') p.value = s.value; if (c.kind === 'C') p.value = s.value; if (c.kind === 'L') p.value = s.value;
    c.value = p.value; c.part = p.part; c.color = p.color; c.fault = null; c.noise = (Math.random() - 0.5) * 0.04;
    c.mesh = PART[c.kind](p); c.mesh.traverse(o => { if (o.isMesh) o.castShadow = true; }); if (c.hidden) c.mesh.scale.setScalar(c.ps);
    c.mesh.position.set(c.x + 0.6 * c.ps, c.y + 1.2 * c.ps, c.z + 0.4 * c.ps); c.mesh.rotation.y = c.rot + 0.12; g.add(c.mesh);
    c.installed = true; c.soldered = false;
    sfx.place(); toast(`${s.label} qo'yildi. Endi 🔥 bilan ushlab turib kavsharlang.`, 'info', 2600);
    this.refreshUI();
  }
  async unscrew(s) {
    this.busy = true; const cs = this.cs, D = this.driver;
    const top = cs.root.localToWorld(s.position.clone().add(V(0, 1.6, 0)));
    const topL = this.desk.worldToLocal(top.clone());
    const q0 = D.quaternion.clone(), qv = new THREE.Quaternion();
    await this.tween(0.25, k => { D.position.lerp(topL, k); D.quaternion.slerp(qv, k); });
    sfx.screw();
    await this.tween(0.8, k => { D.position.copy(topL).add(V(0, k * 0.004, 0)); D.userData.spin.rotation.y = -k * 14; s.position.y = s.userData.home.y + k * 4; s.rotation.y = -k * 14; });
    s.userData.inside = false; s.userData.ring.visible = false;
    // vint qizil lotokka
    const trayW = this.desk.localToWorld(this.redTray.position.clone().add(V(-0.025 + (this.screwTrayN % 4) * 0.016, 0.004, -0.012 + Math.floor(this.screwTrayN / 4) * 0.02))); this.screwTrayN++;
    const from = s.position.clone(), to = cs.group.worldToLocal(trayW.clone());
    sfx.whoosh();
    await this.tween(0.55, k => { const e = ease(k); s.position.lerpVectors(from, to, e); s.position.y += Math.sin(Math.PI * k) * 40; s.rotation.z = e * Math.PI / 2; });
    sfx.place(); this.desk.attach(s); this.device.loose.push(s);
    if (this.screwsIn() === 0) {
      // qopqoq yechiladi va chetga qo'yiladi
      const L = cs.lid, f = L.position.clone(), tW = this.desk.localToWorld(V(0.13, 0.0, -0.16)), t = cs.group.worldToLocal(tW.clone()); t.y = 0;
      await this.tween(0.7, k => { const e = ease(k); L.position.lerpVectors(f, t, e); L.position.y += Math.sin(Math.PI * k) * 40; L.rotation.z = e * 0.0; });
      cs.lidOn = false; this.desk.attach(L); this.device.loose.push(L); this.job.opened = true; sfx.place();
      toast("Qopqoq olindi. Ichida modul turibdi — ✋ qo'l (1) bilan platani chiqaring.", 'ok', 3200);
    }
    this.busy = false; this.refreshUI();
  }
  async screwBack(i) {
    const cs = this.cs, s = cs.screws[i];
    this.busy = true; sfx.whoosh(); cs.group.attach(s); this.device.loose = this.device.loose.filter(x => x !== s);
    const from = s.position.clone(), to = s.userData.home.clone().add(V(0, 4, 0)), r0 = s.rotation.z;
    await this.tween(0.5, k => { const e = ease(k); s.position.lerpVectors(from, to, e); s.position.y += Math.sin(Math.PI * k) * 30; s.rotation.set(0, 0, r0 * (1 - e)); });
    const D = this.driver, topL = this.desk.worldToLocal(cs.root.localToWorld(to.clone().add(V(0, 1.6, 0))));
    await this.tween(0.2, k => { D.position.lerp(topL, k); D.quaternion.slerp(new THREE.Quaternion(), k); });
    sfx.screw();
    await this.tween(0.7, k => { s.position.y = s.userData.home.y + 4 * (1 - k); s.rotation.y = k * 14; D.position.copy(topL).add(V(0, -k * 0.004, 0)); D.userData.spin.rotation.y = k * 14; });
    s.userData.inside = true; this.screwTrayN = Math.max(0, this.screwTrayN - 1); sfx.snap();
    this.busy = false; this.refreshUI();
  }
  test() {
    const J = this.job, cs = this.cs, b = this.board;
    const missing = b.comps.filter(c => !c.installed || !c.soldered);
    sfx.arm();
    if (missing.length) { J.penalty += 5; toast(`⛔ Quvvat berildi, lekin ${missing.map(c => c.id).join(', ')} ${missing.some(c => c.installed) ? 'kavsharlanmagan' : "o'rnatilmagan"}. Qurilma ishlamadi. (−5)`, 'err', 4000); this.refreshUI(); return; }
    const bad = b.comps.filter(c => c.fault || (MEASURABLE.has(c.kind) && (c.value !== c.nominal || c.part !== c.nominalPart || c.color !== c.nominalColor)));
    if (bad.length) {
      J.penalty += 10;
      const wrong = bad.filter(c => !c.fault);
      toast(wrong.length ? `⛔ Qurilma ishlamadi: ${wrong.map(c => c.id).join(', ')} noto'g'ri qiymatli detal. Platadagi yozuv va qo'shni detallarga qarang. (−10)` : "⛔ Qurilma hali ham ishlamayapti — nosoz detal topilmadi. Multimetr bilan o'lchashni davom ettiring. (−10)", 'err', 5000);
      this.refreshUI(); return;
    }
    if (cs && !(cs.boardIn && cs.lidOn && this.screwsIn() === cs.screws.length)) {
      this.demo(b);
      toast('✔ Plata ishladi! Endi platani korpusga qaytarib, vintlarni burab qo\'ying — keyin topshirasiz.', 'ok', 4200);
      J.tested = true; this.refreshUI(); return;
    }
    J.tested = true; J.done = true; this.demo(b);
    sfx.success(); toast(`🎉 ${J.ok}`, 'ok', 4500);
    this.refreshUI();
  }
  demo(b) {
    const led = b.comps.find(c => c.id === b.def.led), led2 = b.def.led2 && b.comps.find(c => c.id === b.def.led2);
    this.blink = { led, led2, t: 0, blink: !!b.def.blink };
    [0, 0.14].forEach((d, i) => setTimeout(() => sfx.tone(i ? 1568 : 1046, 0.12, 'square', 0.1), d * 1000));
  }
  nextJob() {
    const J = this.job; const pay = Math.max(10, J.reward - J.penalty);
    this.money += pay; sfx.success(); toast(`💰 Buyurtma topshirildi: +${pay}. Keyingi mijoz keldi.`, 'ok', 3000);
    this.blink = null; this.loadJob(J.n);
  }
  tween(d, f) { return new Promise(r => this.tweens.push({ t: 0, d, f, done: r })); }

  // ---------------- kadr ----------------
  update(dt) {
    for (let i = this.tweens.length - 1; i >= 0; i--) { const w = this.tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.d); w.f(k); if (k >= 1) { this.tweens.splice(i, 1); w.done(); } }
    // LED sinov effekti
    if (this.blink) { const B = this.blink; B.t += dt; const on = !B.blink || Math.floor(B.t * 2) % 2 === 0; const setL = (c, v) => { if (c && c.mesh.userData.lens) { if (c.hidden && c.installed && !c.removedOnce) c.mesh.visible = !!v; c.mesh.userData.lens.emissiveIntensity = v ? 3 : 0.05; c.mesh.userData.glow.intensity = v ? 0.02 : 0; } }; setL(B.led, B.blink ? on : true); if (B.led2) setL(B.led2, Math.floor(B.t * 2) % 2 === 0); }
    if (!this.active) return;
    // soat
    this.minutes += dt * 0.5; if (this.minutes >= 18 * 60) { this.minutes = 9 * 60; this.day++; }
    const days = ['Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
    const mm = Math.floor(this.minutes); if (this.uiClock) this.uiClock.textContent = `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')} · ${days[this.day % 6]}`;
    // kamera
    const C = this.cam, cam = this.camera;
    const want = C.T.clone().add(V(0, C.h, C.h * C.tilt));
    C.lookT.lerp(C.T, 1 - Math.exp(-dt * 10));
    if (this.camFrom && this.camFrom.k < 1) {
      this.camFrom.k = Math.min(1, this.camFrom.k + dt / 0.8); const e = ease(this.camFrom.k);
      cam.position.lerpVectors(this.camFrom.pos, want, e);
      const m = new THREE.Matrix4().lookAt(want, C.lookT, V(0, 1, 0)), q = new THREE.Quaternion().setFromRotationMatrix(m);
      cam.quaternion.slerpQuaternions(this.camFrom.quat, q, e);
    } else { cam.position.lerp(want, 1 - Math.exp(-dt * 10)); cam.lookAt(C.lookT); }
    cam.updateMatrixWorld();
    // nishon
    if (!this.busy && this.uiPicker.style.display === 'none') this.updateHover();
    // ushlab turish (progress)
    if (this.hold && this.down) {
      const h = this.hold; h.t += dt; this.progress(h.t / h.dur, h.txt);
      if (h.kind === 'desolder' || h.kind === 'solder') { if (Math.random() < dt * 20) this.puff(); if ((this.sndT = (this.sndT || 0) - dt) <= 0) { this.sndT = 0.12; sfx.noise(0.14, 5200 + Math.random() * 2500, 1.2, 0.06, 0, 'highpass'); } }
      if (h.kind === 'desolder') { const c = h.comp; c.mesh.position.y = c.y + Math.min(0.6, h.t / h.dur * 0.6) * c.ps; }
      if (h.t >= h.dur) { h.done = true; this.finishHold(); }
    }
    this.updateTools(dt);
    this.updateSmoke(dt);
  }
  updateHover() {
    const h = this.pick(), prev = this.hover;
    if (prev && prev.comp && (!h || h.comp !== prev.comp)) prev.comp.outline.visible = false;
    if (this.cs) this.cs.screws.forEach(s => s.userData.ring.visible = this.tool === 'driver' && s.userData.inside && this.cs.lidOn);
    this.hover = h; this.measureNow = null;
    let tip = null, at = null;
    if (h && h.comp) {
      const c = h.comp; c.outline.visible = true;
      c.outline.material.color.set(this.tool === 'iron' ? 0xff8a00 : this.tool === 'meter' ? 0x4ade80 : 0xffffff);
      at = this.board.group.localToWorld(V(c.x, c.y + 4, c.z));
      if (this.tool === 'meter') {
        if (MEASURABLE.has(c.kind)) { const m = measure(c, this.mode); this.measureNow = m; if (c.fault && c.id === this.job.faultId && !this.job.found && this.abnormal(c, m)) { this.job.found = true; this.refreshUI(); } tip = `<b>${compTitle(c)}</b><div>${expectedText(c, this.mode)}</div><div class="ws-read ${m.v === Infinity ? 'ol' : ''}">📟 ${m.txt}</div>`; }
        else tip = `<b>${compTitle(c)}</b><div class="muted">Multimetr bilan tekshirilmaydi</div>`;
      } else if (this.tool === 'iron') tip = !MEASURABLE.has(c.kind) ? `<b>${compTitle(c)}</b>` : c.installed ? `<b>${compTitle(c)}</b><div>${c.soldered ? 'LMB ushlab turing — kavsharni eritib olish' : 'LMB ushlab turing — kavsharlash'}</div>` : `<b>${c.id}: bo'sh joy</b><div>LMB — yangi detal tanlash</div>`;
      else tip = `<b>${compTitle(c)}</b>`;
    } else if (h && h.screw && this.tool === 'driver') { tip = '<b>Vint M2</b><div>LMB — burab olish</div>'; at = h.point; }
    else if (h && h.hole != null && this.tool === 'driver') { tip = '<b>Vint teshigi</b><div>LMB — vintni qaytarib burash</div>'; at = h.point; }
    else if (h && h.meter) { tip = `<b>Multimetr</b><div>LMB — rejimni almashtirish (${this.mode === 'ohm' ? 'Ω → diod' : 'diod → Ω'})</div>`; at = h.point; }
    else if (h && (h.caseBody || h.pcb) && this.tool === 'hand') { const cs = this.cs; tip = cs && cs.lidOn ? `<b>${this.job.title.split(' ')[0]} korpusi</b><div>${this.screwsIn()} ta vint bor — otvertka (3) kerak</div>` : cs && cs.boardIn ? "<b>Modul korpus ichida</b><div>LMB ushlab turing — chiqarish</div>" : cs ? '<b>Bo\'sh korpus</b><div>LMB ushlab turing — platani qaytarish</div>' : `<b>${this.board.def.name}</b>`; at = h.point; }
    this.tip(tip, at || V());
    // multimetr ekrani
    if (this.tool === 'meter') { const m = this.measureNow; drawLcd(this.meter.userData.lcdTex, m ? m.txt : 'OL', this.mode, m && m.beep); if (m && m.beep && (this.beepT = (this.beepT || 0) - 0.016) <= 0) { this.beepT = 0.25; sfx.tone(2700, 0.2, 'sine', 0.05); } if (m && m.glow && h.comp.mesh.userData.lens) { h.comp.mesh.userData.lens.emissiveIntensity = 1.2; if (h.comp.hidden) h.comp.mesh.visible = true; this.glowC = h.comp; } else if (this.glowC && !(this.blink)) { this.glowC.mesh.userData.lens.emissiveIntensity = 0.05; if (this.glowC.hidden && !this.glowC.removedOnce) this.glowC.mesh.visible = false; this.glowC = null; } }
    this.canvas.style.cursor = h && (h.comp || h.screw || h.hole != null || h.meter || ((h.caseBody || h.pcb) && this.tool === 'hand')) ? 'pointer' : 'default';
  }
  // O'lchov kutilgan oraliqdan tashqarimi (nosozlik aniqlandimi)?
  abnormal(c, m) {
    if (this.mode === 'ohm') { if (c.kind === 'R') return !(m.v >= c.value * (1 - c.tol) && m.v <= c.value * (1 + c.tol)); if (c.kind === 'C') return m.v !== Infinity; if (c.kind === 'L' || c.kind === 'F') return m.v === Infinity; if (c.kind === 'D' || c.kind === 'LED') return m.v !== Infinity; }
    else { if (c.kind === 'D') return !(m.v >= 0.4 && m.v <= 0.8); if (c.kind === 'LED') return !(m.v >= 1.6 && m.v <= 3.2); if (c.kind === 'C') return m.v !== Infinity; if (c.kind === 'L' || c.kind === 'F') return m.v === Infinity; if (c.kind === 'R') return m.v === Infinity && c.value < 2900; }
    return false;
  }
  updateTools(dt) {
    const D = this.desk, cp = this.cursorPoint();
    const loc = cp ? D.worldToLocal(cp.clone()) : null;
    const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.35, 0, -0.45));
    const follow = (o, target, q, k = 18) => { o.position.lerp(target, 1 - Math.exp(-dt * k)); o.quaternion.slerp(q, 1 - Math.exp(-dt * k)); };
    if (this.tool === 'driver' && !this.busy && loc) {
      const h = this.hover; const t = h && h.screw ? D.worldToLocal(this.cs.root.localToWorld(h.screw.position.clone().add(V(0, 6, 0)))) : loc.clone().add(V(0, 0.03, 0));
      follow(this.driver, t, tilt);
    }
    if (this.tool === 'iron' && loc) {
      const h = this.hover; let t = loc.clone().add(V(0, 0.02, 0));
      if (h && h.comp) { const c = h.comp; t = D.worldToLocal(this.board.group.localToWorld(V(c.x + (c.padOff || 0) * Math.cos(c.rot || 0), c.y + (this.hold ? 0.6 : 3) * c.ps, c.z - (c.padOff || 0) * Math.sin(c.rot || 0)))); }
      follow(this.iron, t, tilt, 22);
      this.iron.userData.glow.opacity = this.hold ? 0.95 : 0.5 + Math.sin(performance.now() / 200) * 0.15;
    }
    if (this.tool === 'meter' && loc) {
      const h = this.hover;
      const qR = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3, 0, -0.5)), qB = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3, 0, 0.5));
      if (h && h.comp && MEASURABLE.has(h.comp.kind)) {
        const c = h.comp, G = this.board.group, off = V(c.padOff, 0.4, 0).applyAxisAngle(V(0, 1, 0), c.rot || 0);
        follow(this.probes.red, D.worldToLocal(G.localToWorld(V(c.x + off.x, c.y + 0.4, c.z + off.z))), qR, 22);
        follow(this.probes.black, D.worldToLocal(G.localToWorld(V(c.x - off.x, c.y + 0.4, c.z - off.z))), qB, 22);
      } else {
        follow(this.probes.red, loc.clone().add(V(0.006, 0.012, 0)), qR);
        follow(this.probes.black, loc.clone().add(V(-0.03, 0.02, 0.02)), qB);
      }
    }
    this.updateCables();
  }
  puff() {
    if (!this.smoke) { this.smoke = Array.from({ length: 30 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.004, 0.004), new THREE.MeshBasicMaterial({ color: 0xeeeeee, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; this.scene.add(m); return { m, life: 0, v: V(0, 0, 0) }; }); }
    const s = this.smoke.find(x => x.life <= 0); if (!s) return;
    s.life = 1; s.m.visible = true; this.iron.getWorldPosition(s.m.position); s.v.set((Math.random() - 0.5) * 0.004, 0.014 + Math.random() * 0.01, (Math.random() - 0.5) * 0.004);
  }
  updateSmoke(dt) { if (!this.smoke) return; for (const s of this.smoke) { if (s.life <= 0) continue; s.life -= dt * 0.9; s.m.position.addScaledVector(s.v, dt); s.m.scale.setScalar(1 + (1 - s.life) * 3); s.m.material.opacity = Math.max(0, s.life) * 0.4; s.m.quaternion.copy(this.camera.quaternion); if (s.life <= 0) s.m.visible = false; } }
}
