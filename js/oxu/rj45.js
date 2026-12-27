// Haqiqiy RJ45 (8P8C) ulagich modeli: shaffof plastik korpus, 8 ta oltin kontakt, ichida T568B rangli simlar,
// pastda qulf (latch), orqada kabel rangidagi himoya qalpoqchasi (boot). Guruhning −Z tomoni — uchi (portga kiradi),
// +Z tomoni — kabel chiqadigan joy (taxminan z = 0.045).
import * as THREE from 'three';

const clear = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.42, roughness: 0.06, metalness: 0, depthWrite: false });
const gold = new THREE.MeshStandardMaterial({ color: 0xd4a72c, metalness: 0.9, roughness: 0.25 });
const T568B = [0xf7d6b8, 0xf97316, 0xd9f2d0, 0x2563eb, 0xd6e4ff, 0x16a34a, 0xe8d6c8, 0x7c4a1e];   // oq-to'q sariq, to'q sariq, oq-yashil, ko'k, oq-ko'k, yashil, oq-jigarrang, jigarrang
const wireM = T568B.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));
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
export function makeRJ45(color, console = false) {
  const g = geo(), grp = new THREE.Group();
  const body = new THREE.Mesh(g.body, clear); body.position.z = 0.0005; body.renderOrder = 2; grp.add(body);
  for (let i = 0; i < 8; i++) {
    const x = -0.00445 + i * 0.00127;
    const p = new THREE.Mesh(g.pin, gold); p.position.set(x, 0.0034, -0.0072); grp.add(p);
    const w = new THREE.Mesh(g.wire, wireM[console ? 7 - i : i]); w.position.set(x, 0.0012, 0.002); grp.add(w);
  }
  const latch = new THREE.Mesh(g.latch, clear); latch.position.set(0, -0.0052, 0.0015); latch.rotation.x = -0.22; grp.add(latch);
  const neck = new THREE.Mesh(g.bootNeck, bootM(color)); neck.position.z = 0.0135; grp.add(neck);
  const boot = new THREE.Mesh(g.boot, bootM(color)); boot.position.z = 0.026; grp.add(boot);
  for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(g.rib, bootM(color)); r.position.z = 0.02 + k * 0.006; r.scale.setScalar(1 - k * 0.12); grp.add(r); }
  grp.traverse(o => { if (o.isMesh) o.castShadow = true; });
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
