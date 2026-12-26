// OXU binosi — qavatlar, xonalar orqasidagi yo'lak va ikki marshli zinapoya.
// Har qavatda bitta amaliy xona va bitta kafedra (2-qavatda yana server xonasi); har xonaning bitta eshigi bor va u yo'lakka ochiladi.
//   1-qavat (y = −3.6): 114 — Dasturlash xonasi, 115 — Raqamli texnologiyalar kafedrasi
//   2-qavat (y = 0):    214 — Kompyuter tarmoqlari laboratoriyasi, 216 — Kompyuter tarmoqlari kafedrasi, 215 — Server xonasi (world.js)
//   3-qavat (y = +3.6): 314 — Informatika xonasi, 315 — Axborot texnologiyalari kafedrasi
// Har qavatda xonalar orqasida yo'lak (z −7.7…−4.7), uning sharqiy uchida zinapoya xonasi (x 9.2…13.2).
// Zinapoya: har qavatdan yuqoriga sharqiy marsh (E), pastga g'arbiy marsh (W), o'rtada maydoncha (y + 1.8).
import * as THREE from 'three';
import { hqCanvas, HQ, ANISO, windowView } from './quality.js';
import { drawLines } from './textfit.js';
import { loadGLBScene } from '../vrlab/glb.js';

export const FH = 3.6, CEIL = 3.2, LEVELS = [-1, 0, 1];
export const levelOf = y => Math.max(-1, Math.min(1, Math.round(y / FH)));
export const LEVEL_NAME = { '-1': '1-qavat', 0: '2-qavat', 1: '3-qavat' };
export const HALL = { x0: -12, x1: 9.2, z0: -7.7, z1: -4.7 };
export const SW = { x0: 9.2, x1: 13.2, z0: -7.7, z1: -1.7 };
export const LAND = -6.1, MID = -3.4, LANE = 11.25;           // qavat maydonchasi z ≤ LAND, o'rta maydoncha z ≥ MID, marshlar orasidagi devor x ≈ 11.25
const RISE = 0.18, RUN = 0.3, NST = 10;                         // 10 ta zinapoya × 18 sm = 1.8 m, 9 ta pog'ona × 30 sm
// xona eshiklari: k — bo'lak nomi (zones.js), faqat shu qavatda bor eshik uchun L
const DOOR_A = { id: 'b0', x: -7.6, w: 1.0, k: 'A' }, DOOR_M = { id: 'b1', x: 1.5, w: 1.0, k: 'M' }, DOOR_B = { id: 'b2', x: 4.1, w: 1.0, k: 'B' };
export const backDoors = L => L === 0 ? [DOOR_A, DOOR_M, DOOR_B] : [DOOR_A, DOOR_B];
// xonalar: chegaralari, raqami, nomi va turi (lavha, radar, 3D xarita va yo'l ko'rsatkich shu ro'yxatdan oladi)
const RA = { x0: -12, x1: 0, z0: -4.5, z1: 4.5 }, RK = { x0: 0, x1: 9, z0: -4.5, z1: 4.5 }, RM = { x0: 0, x1: 3, z0: -4.5, z1: 4.5 }, RS = { x0: 3, x1: 9, z0: -4.5, z1: 4.5 };
export const ROOM_LIST = [
  { L: -1, r: RA, no: '114', name: 'Dasturlash xonasi', kind: 'class', at: [-2.2, 1.3], door: DOOR_A }, { L: -1, r: RK, no: '115', name: 'Raqamli texnologiyalar kafedrasi', kind: 'office', at: [4.3, -3.4], door: DOOR_B },
  { L: 0, r: RA, no: '214', name: 'Kompyuter tarmoqlari laboratoriyasi', kind: 'class', at: [-2.2, 1.8], door: DOOR_A }, { L: 0, r: RM, no: '216', name: 'Kompyuter tarmoqlari kafedrasi', kind: 'office', at: [0.9, -3.4], door: DOOR_M }, { L: 0, r: RS, no: '215', name: 'Server xonasi', kind: 'server', at: [5, 0.6], door: DOOR_B },
  { L: 1, r: RA, no: '314', name: 'Informatika xonasi', kind: 'class', at: [-2.2, 1.3], door: DOOR_A }, { L: 1, r: RK, no: '315', name: 'Axborot texnologiyalari kafedrasi', kind: 'office', at: [4.3, -3.4], door: DOOR_B }
];
export const RISER = { x: 8.93, z: -7.48 };                     // qavatlararo kabel lotogi (tik)
const T = 0.2, BASE = L => L * FH;
const yr = L => ({ y0: BASE(L) - 1.0, y1: BASE(L) + 2.6 });       // qavat to'sig'i qaysi balandlikda ishlaydi
const ALL = { y0: -20, y1: 20 };

// ---------------- pol balandligi ----------------
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const inSW = (x, z) => x >= SW.x0 + 0.02 && x <= SW.x1 && z >= SW.z0 && z <= SW.z1;
const inFloor = (x, z) => x >= -12.15 && x <= SW.x0 + 0.02 && z >= -7.85 && z <= 4.65;
function flightA(L, z, smooth) { const b = BASE(L); if (smooth) return b + clamp((z - LAND) / (MID - LAND), 0, 1) * 1.8; return b + clamp(Math.floor((z - LAND) / RUN) + 1, 1, NST - 1) * RISE; }
function flightB(L, z, smooth) { const b = BASE(L) + 1.8; if (smooth) return b + clamp((MID - z) / (MID - LAND), 0, 1) * 1.8; return b + clamp(Math.floor((MID - z) / RUN) + 1, 1, NST - 1) * RISE; }
// (x, z) nuqtadagi barcha yuzalar; y — hozirgi balandlik: oyoq yetadigan eng baland yuza tanlanadi
export function groundAt(x, z, y, smooth = true) {
  const c = [];
  if (inSW(x, z)) {
    for (const L of LEVELS) {
      if (z <= LAND) c.push(BASE(L));
      else if (z >= MID) { if (L < 1) c.push(BASE(L) + 1.8); }
      else if (x >= LANE) { if (L < 1) c.push(flightA(L, z, smooth)); }
      else { if (L < 1) c.push(flightB(L, z, smooth)); if (L === -1) c.push(BASE(L)); }
    }
  } else if (inFloor(x, z)) for (const L of LEVELS) c.push(BASE(L) + (L === 0 && x < -9.6 && Math.abs(z) < 4.3 ? 0.12 : 0));
  else return y;
  let best = -1e9, low = 1e9; for (const v of c) { if (v <= y + 0.6 && v > best) best = v; if (v < low) low = v; }
  return best > -1e9 ? best : low;
}
// marshda (pog'onalar ustida)mi
export const onFlight = (x, z) => inSW(x, z) && z > LAND + 0.02 && z < MID - 0.02;
// oyoq qo'yiladigan nuqta: pog'ona o'rtasiga (chetiga emas)
export function snapTread(x, z) {
  if (!onFlight(x, z)) return null; const e = x >= LANE, t = e ? (z - LAND) / RUN : (MID - z) / RUN, k = clamp(Math.floor(t), 0, NST - 2) + 0.5;
  return [x, e ? LAND + k * RUN : MID - k * RUN];
}
// zinapoyada yurish nuqtalari (avtomatik yurish uchun): L qavatdan L+1 ga (yuqoriga)
const UPW = L => [[12.25, -6.45, BASE(L)], [12.25, -3.0, BASE(L) + 1.8], [10.2, -2.6, BASE(L) + 1.8], [10.2, -6.45, BASE(L + 1)], [9.75, -6.95, BASE(L + 1)]];
export function stairWay(La, Lb) {
  const pts = []; if (La === Lb) return pts;
  if (Lb > La) for (let L = La; L < Lb; L++) pts.push(...UPW(L));
  else for (let L = La; L > Lb; L--) { const u = UPW(L - 1); pts.push([10.2, -6.45, BASE(L)], [10.2, -3.0, BASE(L - 1) + 1.8], [12.25, -2.6, BASE(L - 1) + 1.8], [12.25, -6.45, BASE(L - 1)], [9.75, -6.95, BASE(L - 1)]); void u; }
  return pts.map(([x, z, y]) => new THREE.Vector3(x, y, z));
}
export const STAIR_DOOR = L => new THREE.Vector3(9.75, BASE(L), -6.95);
// yo'l topish to'ri uchun: qavatda yurish mumkin bo'lgan joy (zinapoya marshlari — alohida yo'l)
export const walkable = (L, x, z) => (x >= -11.85 && x <= 8.85 && z >= -4.35 && z <= 4.35) || (x >= -11.85 && x <= 9.6 && z >= -7.45 && z <= -4.85) || (x >= 9.3 && x <= 13.0 && z >= -7.5 && z <= LAND - 0.15) || (z > -4.85 && z < -4.35 && backDoors(L).some(d => Math.abs(x - d.x) < d.w / 2 - 0.25));

// ---------------- materiallar va yordamchilar ----------------
const texLoader = new THREE.TextureLoader();
function photo(name, rep, normal = true) {
  const d = texLoader.load(`img/building/${name}_diff.webp`); d.colorSpace = THREE.SRGBColorSpace; d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(...rep); d.anisotropy = ANISO;
  const m = new THREE.MeshStandardMaterial({ map: d, roughness: 0.55 });
  if (normal) { const n = texLoader.load(`img/building/${name}_nor.webp`); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(...rep); m.normalMap = n; m.normalScale.set(0.6, 0.6); }
  return m;
}
const canvasTex = (w, h, draw, rep) => { const { c, g } = hqCanvas(w, h); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const noise = (g, w, h, a, n = 6000) => { n *= HQ * HQ; for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5 / HQ, 1.5 / HQ); } };
const NAVY = '#2b365e';
const mcache = new Map();
// Poly Haven modeli (models/building/*.glb); soya tashlamaydi — tezlik uchun
function model(name) { if (!mcache.has(name)) mcache.set(name, loadGLBScene(`models/building/${name}.glb`).then(r => { r.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; if (o.material) o.material.envMapIntensity = 0.7; } }); return r.root; })); return mcache.get(name).then(r => r.clone(true)); }
// fit > 0: model eng katta tomoni shu o'lchamga keltiriladi va tagi y = 0 ga qo'yiladi (vitrina, stol ustidagi suvenirlar)
export const loading = [];       // hali yuklanayotgan modellar: hammasi kelgach qo'zg'almas bezaklar birlashtiriladi
export function prop(parent, name, x, y, z, ry = 0, s = 1, fit = 0) { const g = new THREE.Group(); g.userData.at = 1; g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g); loading.push(model(name).then(m => { if (fit) { const b = new THREE.Box3().setFromObject(m), sz = b.getSize(new THREE.Vector3()), k = fit / Math.max(sz.x, sz.y, sz.z); m.scale.multiplyScalar(k); m.position.y -= b.min.y * k; } g.add(m); }).catch(() => { })); return g; }

// birlashtirilgan qutilar (bitta chizish): [[w,h,d,x,y,z], ...]
function boxes(list) {
  const gs = list.map(([w, h, d, x, y, z]) => { const b = new THREE.BoxGeometry(w, h, d).toNonIndexed(); b.translate(x, y, z); return b; });
  const n = gs.reduce((a, g) => a + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) { const s = gs[0].attributes[k].itemSize, arr = new Float32Array(n * s); let o = 0; for (const g of gs) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(arr, s)); }
  out.computeBoundingSphere(); return out;
}
function worldUV(geo, k = 1) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ay > 0.5) uv.setXY(i, p.getX(i) * k, p.getZ(i) * k); else if (ax > 0.5) uv.setXY(i, p.getZ(i) * k, p.getY(i) * k); else uv.setXY(i, p.getX(i) * k, p.getY(i) * k); }
  uv.needsUpdate = true; return geo;
}

export function buildBuilding(scene, world) {
  const colliders = world.colliders, walls = [], lintels = [], levels = { '-1': new THREE.Group(), 0: new THREE.Group(), 1: new THREE.Group() }, stairG = new THREE.Group();
  for (const k in levels) { levels[k].name = 'level' + k; scene.add(levels[k]); } scene.add(stairG);
  const coll = (x0, z0, x1, z1, r) => colliders.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), ...r });

  // ---- materiallar ----
  const wallTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#eef0f3'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.05); }, [4, 1]);
  const wallM = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.92 });
  const swWallM = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e7e9ec'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.06); }, [3, 3]), roughness: 0.9 });
  const dadoM = new THREE.MeshStandardMaterial({ color: NAVY, roughness: 0.7 }), stripM = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const ceilM = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f7f7f5'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.06, 4000); g.strokeStyle = '#c9c9c4'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); }, [36, 20]), roughness: 1 });
  const hallFloor = photo('granite_tile', [14, 2.2]), classFloor = photo('long_white_tiles', [7, 5]), officeFloor = photo('laminate_floor_02', [4, 5]), stepM = photo('granite_tile_02', [1, 1]);
  stepM.roughness = 0.45;
  const nosingM = new THREE.MeshStandardMaterial({ color: 0x3a3f46, roughness: 0.8 }), railM = new THREE.MeshStandardMaterial({ color: 0xc5cbd3, metalness: 0.85, roughness: 0.25 }), metalM = new THREE.MeshStandardMaterial({ color: 0xb8bec7, metalness: 0.7, roughness: 0.35 });
  const frM = new THREE.MeshStandardMaterial({ color: 0x5b3b22, roughness: 0.5 });
  const doorM = world.doorM || new THREE.MeshStandardMaterial({ color: 0x9a6640, roughness: 0.6 });
  const skyM = new THREE.MeshBasicMaterial({ color: 0xcfd8e2 }), frameM = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.4 }), lampM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const sign = (lines, w, h, opt = {}) => new THREE.MeshStandardMaterial({ map: canvasTex(Math.round(w * 800), Math.round(h * 800), (g, W, Hh) => {
    g.fillStyle = opt.bg || NAVY; g.fillRect(0, 0, W, Hh); if (opt.border !== false) { g.strokeStyle = opt.fg || '#fff'; const q = Math.min(20, Hh * 0.1); g.lineWidth = q / 2; g.strokeRect(q, q, W - q * 2, Hh - q * 2); }
    g.fillStyle = opt.fg || '#fff'; drawLines(g, W, Hh, lines.map(([t, sz, wt, fam]) => [t, sz * 2, wt, fam]), { pad: opt.border !== false ? 0.09 : 0.05, py: opt.border !== false ? Math.min(20, Hh * 0.1) * 1.75 : 0 });      // matn to'liq sig'adi
  }), roughness: 0.55 });

  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const plane = (w, h, mat, parent, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); parent.add(m); return m; };
  const box = (w, h, d, mat, parent, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), mat, parent, x, y, z);

  // devor: z = const (x0…x1) yoki x = const (z0…z1); eshik o'rinlari bilan; to'siq qavat balandligida
  function wallZ(g, L, z, x0, x1, doors = [], opt = {}) {
    const y = BASE(L), h = opt.h || CEIL, ds = [...doors].sort((a, b) => a.x - b.x); let a = x0;
    const seg = (s, e) => { if (e - s < 0.01) return; walls.push(box(e - s, h, T, opt.mat || wallM, g, (s + e) / 2, y + h / 2, z)); coll(s, z - T / 2, e, z + T / 2, opt.r || yr(L)); };
    for (const d of ds) { seg(a, d.x - d.w / 2); lintels.push(box(d.w, h - 2.2, T, opt.mat || wallM, g, d.x, y + 2.2 + (h - 2.2) / 2, z)); doorFrame(g, 'z', d.x, z, d.w, y, opt.leaf ?? 1); a = d.x + d.w / 2; }
    seg(a, x1);
  }
  function wallX(g, L, x, z0, z1, doors = [], opt = {}) {
    const y = BASE(L), h = opt.h || CEIL, ds = [...doors].sort((a, b) => a.z - b.z); let a = z0;
    const seg = (s, e) => { if (e - s < 0.01) return; walls.push(box(T, h, e - s, opt.mat || wallM, g, x, y + h / 2, (s + e) / 2)); coll(x - T / 2, s, x + T / 2, e, opt.r || yr(L)); };
    for (const d of ds) { seg(a, d.z - d.w / 2); lintels.push(box(T, h - 2.2, d.w, opt.mat || wallM, g, x, y + 2.2 + (h - 2.2) / 2, d.z)); doorFrame(g, 'x', x, d.z, d.w, y, opt.leaf ?? 1); a = d.z + d.w / 2; }
    seg(a, z1);
  }
  // eshik romi va ochiq tabaqa (tabaqa yo'lak tomonga, devorga tegib turadi)
  function doorFrame(g, ax, x, z, w, y, leaf) {
    // rom devor chetidan 2 sm ichkariga chiqib turadi: ikki sirt bir tekislikda yotmaydi (aks holda ular miltillaydi)
    const px = w / 2 + 0.03, parts = [[w + 0.2, 0.12, 0.26, 0, 2.22, 0], [0.1, 2.16, 0.26, -px, 1.08, 0], [0.1, 2.16, 0.26, px, 1.08, 0]], m = mesh(boxes(ax === 'z' ? parts : parts.map(([a, b, c, u, v, n]) => [c, b, a, n, v, u])), frM, g, x, y, z);
    m.castShadow = false; void leaf;            // tabaqalar — doors.js (ochiladi, yopiladi va yo'lni to'sadi)
  }
  const dado = (g, L, x0, z0, x1, z1, nx, nz) => { const len = Math.hypot(x1 - x0, z1 - z0); if (len < 0.05) return; const ry = Math.atan2(nx, nz), cx = (x0 + x1) / 2 + nx * 0.105, cz = (z0 + z1) / 2 + nz * 0.105; plane(len, 0.9, dadoM, g, cx, BASE(L) + 0.45, cz, ry); plane(len, 0.04, stripM, g, cx + nx * 0.002, BASE(L) + 0.92, cz + nz * 0.002, ry); };
  const dadoZ = (g, L, z, x0, x1, nz, doors = []) => { let a = x0; for (const d of [...doors].sort((p, q) => p.x - q.x)) { if (d.x + d.w / 2 < x0 || d.x - d.w / 2 > x1) continue; dado(g, L, a, z, d.x - d.w / 2 - 0.1, z, 0, nz); a = d.x + d.w / 2 + 0.1; } dado(g, L, a, z, x1, z, 0, nz); };
  const windowAt = (g, x, y, z, ry, w = 1.8) => { windowView(plane(w, 1.5, skyM, g, x, y, z, ry), Math.round(x * 3 + z + y * 2), w, 1.5); const c = Math.cos(ry), s = Math.sin(ry), off = 0.03; const fx = x + s * off, fz = z + c * off;
    const fr = new THREE.Group(); fr.position.set(fx, y, fz); fr.rotation.y = ry; g.add(fr); for (const [bw, bh, px, py] of [[w + 0.1, 0.07, 0, -0.75], [w + 0.1, 0.07, 0, 0.75], [0.06, 1.55, 0, 0], [0.07, 1.55, -w / 2 - 0.03, 0], [0.07, 1.55, w / 2 + 0.03, 0]]) box(bw, bh, 0.06, frameM, fr, px, py, 0); box(w + 0.2, 0.04, 0.22, frameM, fr, 0, -0.79, 0.08); };
  const lamps = (g, y, list) => { const geo = new THREE.PlaneGeometry(1.1, 0.6); for (const [x, z, rz] of list) { const p = new THREE.Mesh(geo, lampM); p.position.set(x, y - 0.01, z); p.rotation.set(Math.PI / 2, 0, rz || 0); g.add(p); } };
  const plaque = (g, L, lines, x, z, ry, w = 0.62, h = 0.36) => plane(w, h, sign(lines, w, h), g, x, BASE(L) + 1.75, z, ry);

  // ================= YO'LAK (har qavatda) =================
  function hallway(L) {
    const g = levels[L], y = BASE(L);
    const fl = plane(HALL.x1 - HALL.x0 + 0.3, HALL.z1 - HALL.z0 + 0.25, hallFloor, g, (HALL.x0 + HALL.x1) / 2, y + 0.001, (HALL.z0 + HALL.z1 + 0.2) / 2, 0, -Math.PI / 2); fl.receiveShadow = L === 0;
    plane(HALL.x1 - HALL.x0 + 0.3, HALL.z1 - HALL.z0 + 0.3, ceilM, g, (HALL.x0 + HALL.x1) / 2, y + CEIL, (HALL.z0 + HALL.z1) / 2, 0, Math.PI / 2);
    // orqa (tashqi) devor — derazalar bilan; g'arbiy uch devori; sharqiy uchida zinapoyaga eshik
    wallZ(g, L, HALL.z0 - T / 2, HALL.x0 - 0.2, SW.x0, []);
    wallX(g, L, HALL.x0 - T / 2, HALL.z0, HALL.z1 + 0.2, []);
    dadoZ(g, L, HALL.z0, HALL.x0, SW.x0 - 0.1, 1); dado(g, L, HALL.x0, HALL.z0, HALL.x0, HALL.z1, 1, 0);
    for (let x = -10.4; x < 8; x += 3.3) windowAt(g, x, y + 1.85, HALL.z0 + 0.02, 0);
    lamps(g, y + CEIL, Array.from({ length: 7 }, (_, i) => [-10.5 + i * 3.1, -6.2, Math.PI / 2]));
    // xonalar orqa devori (z = −4.6) — eshiklar bilan
    wallZ(g, L, -4.5 - T / 2, -12.2, SW.x0, backDoors(L));
    dadoZ(g, L, -4.7, HALL.x0, SW.x0 - 0.1, -1, backDoors(L));
    // jihozlar: o'rindiq, o'simlik, axlat qutisi, soat, o't o'chirgich, signalizatsiya, kamera
    prop(g, 'potted_plant_04', -11.55, y, -7.3, 0.4, 1.6); prop(g, 'potted_plant_04', 7.9, y, -7.35, 1.2, 1.6);
    prop(g, 'wall_clock', -1.0, y + 2.45, HALL.z0 + 0.03, 0, 1.0);
    prop(g, 'korean_fire_extinguisher_01', 8.55, y + 0.0, -4.95, Math.PI, 1.0);
    prop(g, 'fire_alarm', 8.55, y + 1.45, -4.71, Math.PI, 1.0);
    coll(-11.9, -7.7, -11.2, -7.0, yr(L)); coll(7.6, -7.7, 8.2, -7.05, yr(L)); coll(8.3, -5.2, 8.8, -4.72, yr(L));
    // yo'lakning g'arbiy uchi: universitet nomi va logo
    plane(3.4, 0.5, sign([['OSIYO XALQARO UNIVERSITETI', 74, 800, 'Georgia, serif'], ['ASIA INTERNATIONAL UNIVERSITY', 40, 600]], 3.4, 0.5, { border: false }), g, HALL.x0 + 0.02, y + 2.55, -6.2, Math.PI / 2);
    if (world.logo) { const lg = world.logo(1.3, HALL.x0 + 0.02, y + 1.55, -6.2, Math.PI / 2); if (lg) { g.attach(lg); } }
    // zinapoya eshigi ustida: qavat va yo'nalish
    plane(1.1, 0.34, sign([[`${LEVEL_NAME[L].toUpperCase()}  ·  ZINAPOYA`, 46, 800]], 1.1, 0.34, { bg: '#0d6b3a' }), g, SW.x0 - 0.1, y + 2.5, -6.92, -Math.PI / 2);
    // xona lavhalari (yo'lak tomonidan)
    for (const q of ROOM_LIST) if (q.L === L) plaque(g, L, [[q.no, 64], [q.name, 30, 600]], q.door.x - 0.98, -4.712, Math.PI);
    // kabel lotogi (tik) — qavatlararo kabellar shu orqali o'tadi
    const lad = new THREE.Group(); lad.position.set(RISER.x, y, RISER.z); g.add(lad);
    lad.add(mesh(boxes([[0.03, CEIL, 0.03, -0.14, CEIL / 2, 0], [0.03, CEIL, 0.03, 0.14, CEIL / 2, 0], ...Array.from({ length: 11 }, (_, i) => [0.28, 0.02, 0.025, 0, 0.15 + i * 0.29, 0])]), metalM, lad));
    plane(0.34, 0.16, sign([['KABEL LOTOGI', 46, 800], ['qavatlararo', 34, 600]], 0.34, 0.16, { bg: '#f6c343', fg: '#1f2937' }), g, RISER.x - 0.2, y + 1.55, RISER.z, Math.PI / 2);
    coll(RISER.x - 0.18, RISER.z - 0.2, RISER.x + 0.2, RISER.z + 0.2, yr(L));
  }
  for (const L of LEVELS) hallway(L);

  // ================= YANGI QAVATLAR: xonalar (1 va 3-qavat) =================
    const tables = [];
  // majlis stoli (uzunligi z bo'ylab): 6 ta stul — har qavat kafedrasida
  function meetingTable(g, L, x, z, len = 2.4, w = 1.0) {
    const y = BASE(L), top = new THREE.MeshStandardMaterial({ color: 0x9b7650, roughness: 0.45 });
    mesh(boxes([[w, 0.04, len, 0, 0.74, 0]]), top, g, x, y, z); mesh(boxes([[0.5, 0.03, 0.5, 0, 0.015, -len * 0.28], [0.5, 0.03, 0.5, 0, 0.015, len * 0.28], [0.08, 0.7, 0.08, 0, 0.37, -len * 0.28], [0.08, 0.7, 0.08, 0, 0.37, len * 0.28], [0.06, 0.06, len * 0.56, 0, 0.69, 0]]), metalM, g, x, y, z);
    coll(x - w / 2, z - len / 2, x + w / 2, z + len / 2, yr(L)); tables.push({ L, x, z, w, len });
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const c = world.anchors.chair(x + s * (w / 2 + 0.22), z + k * len * 0.32, -s * Math.PI / 2); c.position.y = y; g.attach(c); coll(c.position.x - 0.22, c.position.z - 0.22, c.position.x + 0.22, c.position.z + 0.22, yr(L)); }
  }
  function rooms(L) {
    const g = levels[L], y = BASE(L);
    // pol va shift
    plane(12, 9, classFloor, g, -6, y + 0.001, 0, 0, -Math.PI / 2); plane(9, 9, officeFloor, g, 4.5, y + 0.001, 0, 0, -Math.PI / 2);
    plane(21.4, 9.4, ceilM, g, -1.5, y + CEIL, 0, 0, Math.PI / 2);
    // tashqi devorlar
    wallZ(g, L, 4.5 + T / 2, -12.2, 9.2); wallX(g, L, -12 - T / 2, -4.5, 4.5); wallX(g, L, 9 + T / 2, -4.5, 4.5);
    wallX(g, L, 0, -4.5, 4.5);
    for (const x of [-10, -6.5, -3, 1.6, 4.5, 7.4]) windowAt(g, x, y + 1.85, 4.5 - 0.09, Math.PI);
    dado(g, L, -12, 4.5, 0, 4.5, 0, -1); dado(g, L, -12, -4.5, -12, 4.5, 1, 0); dado(g, L, 0, -4.5, 0, 4.5, -1, 0);
    dadoZ(g, L, -4.5, -12, 0, 1, backDoors(L)); dado(g, L, 0, -4.5, 0, 4.5, 1, 0); dado(g, L, 0, 4.5, 9, 4.5, 0, -1); dado(g, L, 9, -4.5, 9, 4.5, -1, 0); dadoZ(g, L, -4.5, 0, 9, 1, backDoors(L));
    lamps(g, y + CEIL, [[-10, -2], [-10, 2], [-6.5, -2], [-6.5, 2], [-3, -2], [-3, 2], [2.4, -2], [2.4, 2], [6.6, -2], [6.6, 2]]);
    // sinf: doska va o'qituvchi stoli; yo'lakda o'rindiq
    const board = canvasTex(1600, 700, (c, w, h) => { c.fillStyle = '#fbfbfb'; c.fillRect(0, 0, w, h); noise(c, w, h, 0.03, 6000); c.fillStyle = '#1d4ed8'; c.font = '600 46px Segoe Print, Comic Sans MS, cursive'; c.fillText(L < 0 ? 'Mavzu: Qavatlararo LAN' : 'Mavzu: Bino tarmog\'i — VLAN va uplink', 60, 84); c.fillStyle = '#111827'; c.font = '32px Segoe Print, Comic Sans MS, cursive'; (L < 0 ? ['1) Switchni devor shkafiga o\'rnating', '2) Kompyuterlarni switchga ulang', '3) Uplink: zinapoya → server xonasi SW2', '4) IP: 192.168.10.0 /24', '5) ping 192.168.10.10 (Server0)'] : ['1) Switch → devor shkafi (12U)', '2) PC ↔ switch: to\'g\'ri kabel', '3) Switch ↔ SW2: kesishgan yoki auto', '4) VLAN 10 — talabalar', '5) ping Server0']).forEach((t, i) => c.fillText(t, 60, 160 + i * 56)); });
    plane(3.6, 1.5, new THREE.MeshStandardMaterial({ map: board, roughness: 0.25 }), g, -12 + 0.12, y + 1.65, -1.2, Math.PI / 2); box(0.05, 1.6, 3.7, metalM, g, -12 + 0.09, y + 1.65, -1.2);
    // (314: proyektor ekrani o'rnida aqlli doska — decor.js)
    prop(g, 'potted_plant_04', -11.5, y, 4.0, 0.2, 1.5); prop(g, 'potted_plant_04', 8.5, y, 4.0, 0.9, 1.5); coll(-11.85, 3.7, -11.15, 4.35, yr(L)); coll(8.15, 3.7, 8.85, 4.35, yr(L));
    prop(g, 'wall_clock', -6.0, y + 2.5, -4.5 + 0.13, 0, 1.0); prop(g, 'wall_clock', 6.0, y + 2.5, -4.5 + 0.13, 0, 1.0);
    // kafedra (115/315): majlis stoli va stullar
    meetingTable(g, L, 2.6, 1.3);
    // o'qituvchi stoli
    const tdesk = mesh(boxes([[1.4, 0.04, 0.7, 0, 0.76, 0], [0.04, 0.74, 0.66, -0.66, 0.37, 0], [0.04, 0.74, 0.66, 0.66, 0.37, 0], [1.3, 0.5, 0.02, 0, 0.5, -0.3]]), new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.6 }), g, -10.6, y, -3.2); tdesk.rotation.y = Math.PI / 2;
    coll(-10.95, -3.9, -10.25, -2.5, yr(L));
  }
  rooms(-1); rooms(1);
  // 2-qavat: xonalar tomonidagi pastki panel (orqa devor endi eshikli)
  dadoZ(levels[0], 0, -4.5, -12, 0, 1, backDoors(0)); dadoZ(levels[0], 0, -4.5, 0, 3, 1, backDoors(0));

  // ================= ZINAPOYA XONASI =================
  {
    const g = stairG, yb = BASE(-1), yt = BASE(1) + CEIL + 0.4, HH = yt - yb, xc = (SW.x0 + SW.x1) / 2, zc = (SW.z0 + SW.z1) / 2;
    const wr = { y0: -20, y1: 20 };
    // tashqi devorlar (to'liq balandlik)
    walls.push(box(SW.x1 - SW.x0 + 0.4, HH, T, swWallM, g, xc, yb + HH / 2, SW.z1 + T / 2)); coll(SW.x0, SW.z1, SW.x1 + 0.2, SW.z1 + T, wr);
    walls.push(box(T, HH, SW.z1 - SW.z0 + 0.4, swWallM, g, SW.x1 + T / 2, yb + HH / 2, zc)); coll(SW.x1, SW.z0, SW.x1 + T, SW.z1, wr);
    walls.push(box(SW.x1 - SW.x0 + 0.4, HH, T, swWallM, g, xc, yb + HH / 2, SW.z0 - T / 2)); coll(SW.x0, SW.z0 - T, SW.x1 + 0.2, SW.z0, wr);
    // g'arbiy devor (server xonasi tomoni): har qavatda eshik o'rni z −7.65…−6.2
    { const w = box(T, HH, -1.7 - (-6.2), swWallM, g, SW.x0 + 0.08, yb + HH / 2, (-1.7 + -6.2) / 2); w.userData.end = 1; lintels.push(w); } coll(SW.x0 - 0.02, -6.2, SW.x0 + 0.18, -1.7, wr);
    for (const L of LEVELS) { const w = box(T, FH - 2.25, 1.5, swWallM, g, SW.x0 + 0.08, BASE(L) + 2.25 + (FH - 2.25) / 2, -6.93); w.userData.end = 1; lintels.push(w); }       // eshik ustidagi devor
    // marshlar orasidagi devor (pastdan tepagacha)
    lintels.push(box(0.1, BASE(1) - yb + 0.9, MID - LAND, swWallM, g, LANE, yb + (BASE(1) - yb + 0.9) / 2, (LAND + MID) / 2)); coll(LANE - 0.06, LAND, LANE + 0.06, MID, wr);
    // pog'onalar: har bir marsh — 9 ta pog'ona + pastki qiya plita
    const steps = [], nos = [];
    for (const L of [-1, 0]) {
      const b = BASE(L);
      for (let k = 1; k < NST; k++) {
        const za = LAND + (k - 1) * RUN, hA = k * RISE;                              // E marsh (yuqoriga +z)
        steps.push([SW.x1 - LANE - 0.06, RISE, RUN, (LANE + SW.x1) / 2 + 0.03, b + hA - RISE / 2, za + RUN / 2]); nos.push([SW.x1 - LANE - 0.06, 0.012, 0.05, (LANE + SW.x1) / 2 + 0.03, b + hA + 0.006, za + 0.025]);
        const zb = MID - (k - 1) * RUN, hB = 1.8 + k * RISE;                         // W marsh (yuqoriga −z)
        steps.push([LANE - SW.x0 - 0.2, RISE, RUN, (SW.x0 + 0.14 + LANE) / 2, b + hB - RISE / 2, zb - RUN / 2]); nos.push([LANE - SW.x0 - 0.2, 0.012, 0.05, (SW.x0 + 0.14 + LANE) / 2, b + hB + 0.006, zb - 0.025]);
      }
      // o'rta maydoncha (y = b + 1.8) va keyingi qavat maydonchasi plitasi
      steps.push([SW.x1 - SW.x0 - 0.15, 0.2, SW.z1 - MID, xc + 0.05, b + 1.7, (MID + SW.z1) / 2]);
      // pastki qiya plita (marsh ostidan ko'rinadi)
      for (const [x0, x1, z0, z1, h0, h1] of [[LANE + 0.06, SW.x1, LAND, MID, b - 0.1, b + 1.7], [SW.x0 + 0.14, LANE - 0.06, LAND, MID, b + 3.5, b + 1.7]]) {
        const len = Math.hypot(z1 - z0, h1 - h0), sl = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.15, len), swWallM); sl.position.set((x0 + x1) / 2, (h0 + h1) / 2 - 0.12, (z0 + z1) / 2); sl.rotation.x = -Math.atan2(h1 - h0, z1 - z0); g.add(sl);
      }
    }
    for (const L of LEVELS) steps.push([SW.x1 - SW.x0 - 0.15, 0.2, LAND - SW.z0, xc + 0.05, BASE(L) - 0.1, (SW.z0 + LAND) / 2]);
    steps.push([SW.x1 - SW.x0 - 0.15, 0.2, SW.z1 - SW.z0, xc + 0.05, BASE(1) + CEIL + 0.1, zc]);       // tom
    const sm = new THREE.Mesh(worldUV(boxes(steps), 1.2), stepM); sm.receiveShadow = true; g.add(sm); g.add(new THREE.Mesh(boxes(nos), nosingM));
    // tutqichlar: devor bo'ylab va o'rta devor ustida (zanglamas po'lat quvur)
    const rail = (pts) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(8, pts.length * 6), 0.022, 8, false), railM)); };
    for (const L of [-1, 0]) {
      const b = BASE(L);
      rail([[SW.x1 - 0.06, b + 0.9, LAND - 0.3], [SW.x1 - 0.06, b + 0.9 + 0.18, LAND + 0.15], [SW.x1 - 0.06, b + 1.8 + 0.9, MID], [SW.x1 - 0.06, b + 1.8 + 0.9, MID + 0.3]]);
      rail([[SW.x0 + 0.24, b + 2.7, MID + 0.3], [SW.x0 + 0.24, b + 2.7, MID], [SW.x0 + 0.24, b + 3.6 + 0.9 - 0.18, LAND - 0.15], [SW.x0 + 0.24, b + 4.5, LAND - 0.3]]);
      for (const s of [-1, 1]) rail([[LANE + s * 0.07, b + (s > 0 ? 0.9 : 3.6 + 0.9), s > 0 ? LAND : LAND], [LANE + s * 0.07, b + 1.8 + 0.9, MID]]);
    }
    // eng yuqori qavatda E marsh ustida panjara, eng pastki qavatda W marsh ostini to'sish
    const gl = new THREE.Mesh(new THREE.BoxGeometry(SW.x1 - LANE, 1.0, 0.02), new THREE.MeshStandardMaterial({ color: 0x9fb6cc, transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.3 })); gl.position.set((LANE + SW.x1) / 2, BASE(1) + 0.5, LAND); g.add(gl);
    box(SW.x1 - LANE, 0.04, 0.05, railM, g, (LANE + SW.x1) / 2, BASE(1) + 1.0, LAND);
    coll(LANE + 0.06, LAND - 0.05, SW.x1, SW.z1, { y0: BASE(1) - 0.6, y1: 20 }); coll(SW.x0 + 0.1, MID, LANE + 0.06, SW.z1, { y0: BASE(1) - 0.6, y1: 20 });
    // marsh osti pastdan qiya plitagacha to'liq yopiq (ilgari 1.6 m da tugab, ustida uchburchak bo'shliq qolardi)
    { const w = LANE - SW.x0 - 0.15, sh = new THREE.Shape(); sh.moveTo(-LAND, 0); sh.lineTo(-LAND, 3.45); sh.lineTo(-MID, 1.62); sh.lineTo(-MID, 0); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); geo.rotateY(Math.PI / 2); g.add(new THREE.Mesh(worldUV(geo, 0.3), swWallM)); g.children[g.children.length - 1].position.set((SW.x0 + 0.14 + LANE) / 2 - w / 2, BASE(-1), 0); }
    coll(SW.x0 + 0.1, LAND, LANE + 0.06, SW.z1, { y0: -20, y1: BASE(-1) + 1.0 }); coll(LANE, MID, SW.x1, SW.z1, { y0: -20, y1: BASE(-1) + 1.0 });
    // qavat raqamlari, yo'nalish belgilari, derazalar, chiroqlar
    for (const L of LEVELS) {
      const y = BASE(L), up = L < 1 ? `↑ ${LEVEL_NAME[L + 1]}` : '', dn = L > -1 ? `↓ ${LEVEL_NAME[L - 1]}` : '';
      plane(1.3, 0.9, sign([[String(L + 2), 300, 800, 'Georgia, serif'], ['QAVAT', 70, 700]], 1.3, 0.9, { bg: NAVY }), g, SW.x1 - 0.02, y + 1.7, -7.0, -Math.PI / 2);
      if (up) plane(0.9, 0.24, sign([[up, 60, 800]], 0.9, 0.24, { bg: '#0d6b3a' }), g, (LANE + SW.x1) / 2, y + 2.55, SW.z0 + 0.02, 0);
      if (dn) plane(0.9, 0.24, sign([[dn, 60, 800]], 0.9, 0.24, { bg: '#0d6b3a' }), g, (SW.x0 + LANE) / 2, y + 2.55, SW.z0 + 0.02, 0);
      if (L < 1) windowAt(g, SW.x1 - 0.02, y + 1.8 + 1.5, -2.6, -Math.PI / 2, 1.2);
      lamps(g, y + CEIL, [[xc, (SW.z0 + LAND) / 2, 0]]);
    }
    // zinapoya pastida va yuqorisida o't o'chirgich
    prop(g, 'korean_fire_extinguisher_01', 12.95, BASE(0), -6.4, -Math.PI / 2, 1.0); coll(12.75, -6.6, SW.x1, -6.2, yr(0));
  }

  // ---- har bir qavatda yo'lak oxiridan zinapoyaga ochilgan eshik ramkasi ----
  for (const L of LEVELS) doorFrame(levels[L], 'x', SW.x0 + 0.08, -6.93, 1.44, BASE(L), 0);

  return { onFlight, snapTread, tables, levels, stairG, walls, lintels, groundAt, levelOf, stairWay, walkable, STAIR_DOOR, FH, LEVELS, LEVEL_NAME, RISER, prop, sign };
}
