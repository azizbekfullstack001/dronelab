// Haqiqiy RJ45 (8P8C) ulagich modeli: shaffof plastik korpus, 8 ta oltin kontakt, ichida T568B rangli simlar,
// pastda qulf (latch), orqada kabel rangidagi himoya qalpoqchasi (boot). Guruhning −Z tomoni — uchi (portga kiradi),
// +Z tomoni — kabel chiqadigan joy (taxminan z = 0.045).
import * as THREE from 'three';

const clear = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.42, roughness: 0.06, metalness: 0, depthWrite: false });
const gold = new THREE.MeshStandardMaterial({ color: 0xd4a72c, metalness: 0.9, roughness: 0.25 });
const T568B = [0xf7d6b8, 0xf97316, 0xd9f2d0, 0x2563eb, 0xd6e4ff, 0x16a34a, 0xe8d6c8, 0x7c4a1e];   // oq-to'q sariq, to'q sariq, oq-yashil, ko'k, oq-ko'k, yashil, oq-jigarrang, jigarrang
const bootCache = new Map();
const bootM = col => { if (!bootCache.has(col)) bootCache.set(col, new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, transparent: true, opacity: 0.96 })); return bootCache.get(col); };
const G = {};
function geo() {
  if (G.body) return G;
  G.body = new THREE.BoxGeometry(0.0117, 0.0083, 0.021);
  G.pin = new THREE.BoxGeometry(0.0007, 0.0009, 0.0045);
  G.wire = new THREE.CylinderGeometry(0.00045, 0.00045, 0.016, 6); G.wire.rotateX(Math.PI / 2);
  G.latch = new THREE.BoxGeometry(0.0062, 0.0011, 0.013);
  G.boot = new THREE.CylinderGeometry(0.0045, 0.0068, 0.02, 14); G.boot.rotateX(Math.PI / 2);
  G.bootNeck = new THREE.BoxGeometry(0.012, 0.0088, 0.006);
  G.rib = new THREE.TorusGeometry(0.0057, 0.0006, 6, 16);
  return G;
}
// bo'laklarni bitta geometriyaga yig'adi: [geometriya, matritsa, rang]
function join(list) {
  const pos = [], nor = [], col = [], c = new THREE.Color(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const [src, m, hex] of list) {
    const q = src.index ? src.toNonIndexed() : src, P = q.attributes.position, N = q.attributes.normal; nm.getNormalMatrix(m); c.set(hex ?? 0xffffff);
    for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
    if (q !== src) q.dispose();
  }
  const o = new THREE.BufferGeometry(); for (const [n, a] of [['position', pos], ['normal', nor], ['color', col]]) o.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); o.computeBoundingSphere(); return o;
}
const painted = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.57 }), plugCache = new Map();
// Bitta ulagich 23 bo'lakdan iborat edi va har kabelda ikkitadan bor: rangi bir xil ulagichlar uchta umumiy geometriyadan chiziladi
export function makeRJ45(color, console = false) {
  const key = color + (console ? 'c' : ''), at = (x, y, z, rx = 0, k = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), new THREE.Vector3(k, k, k));
  if (!plugCache.has(key)) {
    const g = geo(), pins = [], solid = [];
    for (let i = 0; i < 8; i++) { const x = -0.00445 + i * 0.00127; pins.push([g.pin, at(x, 0.0034, -0.0072)]); solid.push([g.wire, at(x, 0.0012, 0.002), T568B[console ? 7 - i : i]]); }
    solid.push([g.bootNeck, at(0, 0, 0.0135), color], [g.boot, at(0, 0, 0.026), color]); for (let k = 0; k < 3; k++) solid.push([g.rib, at(0, 0, 0.02 + k * 0.006, 0, 1 - k * 0.12), color]);
    plugCache.set(key, [[join([[g.body, at(0, 0, 0.0005)], [g.latch, at(0, -0.0052, 0.0015, -0.22)]]), clear], [join(pins), gold], [join(solid), painted]]);
  }
  const grp = new THREE.Group(); for (const [g, m] of plugCache.get(key)) { const o = new THREE.Mesh(g, m); if (m === clear) o.renderOrder = 2; grp.add(o); }
  grp.userData.tail = 0.037;   // kabel shu nuqtadan chiqadi
  return grp;
}
// Boshqa ulagichlar: telefon (RJ11), koaksial (F), serial (V.35/DB-60), USB va IoT simlari. Yo'nalishi RJ45 dagidek: −Z uchi, +Z kabel tomoni.
const steel = new THREE.MeshStandardMaterial({ color: 0xc9cfd6, metalness: 0.85, roughness: 0.3 }), brass = new THREE.MeshStandardMaterial({ color: 0xb9975b, metalness: 0.85, roughness: 0.32 });
export function makePlug(type, color) {
  if (type === 'phone') { const g = makeRJ45(color); g.children.forEach(o => { o.scale.x *= 0.72; o.position.x *= 0.72; }); return g; }
  if (!['coax', 'dce', 'dte', 'usb', 'iot', 'octal'].includes(type)) return makeRJ45(color, type === 'console');
  const g = new THREE.Group(), add = (geo, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); }, boot = bootM(color), H = Math.PI / 2;
  if (type === 'coax') { add(new THREE.CylinderGeometry(0.0062, 0.0062, 0.012, 6), steel, 0, 0, -0.002, H); add(new THREE.CylinderGeometry(0.0046, 0.0046, 0.016, 18), brass, 0, 0, 0.012, H); add(new THREE.CylinderGeometry(0.0006, 0.0006, 0.008, 8), brass, 0, 0, -0.011, H); add(new THREE.CylinderGeometry(0.0038, 0.0044, 0.016, 14), boot, 0, 0, 0.027, H); }
  else if (type === 'usb') { add(new THREE.BoxGeometry(0.0118, 0.0044, 0.018), steel, 0, 0, -0.002); add(new THREE.BoxGeometry(0.0156, 0.0078, 0.026), boot, 0, 0, 0.02); }
  else if (type === 'iot') { [0xdc2626, 0x111827, 0xf59e0b].forEach((c, i) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }); add(new THREE.BoxGeometry(0.0027, 0.0027, 0.014), m, (i - 1) * 0.003, 0, 0.004); add(new THREE.CylinderGeometry(0.0004, 0.0004, 0.008, 6), brass, (i - 1) * 0.003, 0, -0.006, H); }); add(new THREE.BoxGeometry(0.0096, 0.0034, 0.024), boot, 0, 0, 0.023); }
  else { add(new THREE.BoxGeometry(0.03, 0.0085, 0.01), steel, 0, 0, -0.004); add(new THREE.BoxGeometry(0.036, 0.0125, 0.026), boot, 0, 0, 0.014); for (const x of [-0.0195, 0.0195]) add(new THREE.CylinderGeometry(0.0019, 0.0019, 0.03, 10), steel, x, 0, 0.004, H); add(new THREE.CylinderGeometry(0.004, 0.0056, 0.012, 12), boot, 0, 0, 0.032, H); }
  g.userData.tail = 0.037; return g;
}
