// Ta'mirlash ish joyi uchun tayyor GLB modellar (Sketchfab): Fluke multimetr va shchuplar, kavsharlash stansiyasi
// va payalnik, otvertka, RFID-RC522 va ESP-01 (USB dasturlagich bilan). Har bir model ish joyi koordinatalariga
// moslab "pishiriladi" (bake): asbobning uchi — koordinata boshida, dastasi +Y bo'yicha.
import * as THREE from 'three';
import { loadGLBScene } from './glb.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// tugunlarning dunyo matritsasini geometriyaga singdirish (ierarxiyasiz tekis guruh)
function bake(byName, names, filterTri) {
  const g = new THREE.Group();
  for (const n of names) {
    const o = byName[n]; if (!o) continue;
    o.updateMatrixWorld(true);
    o.traverse(m => {
      if (!m.isMesh) return;
      let geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
      if (filterTri) geo = filterGeometry(geo, filterTri);
      const mm = new THREE.Mesh(geo, m.material); mm.name = m.name; mm.castShadow = mm.receiveShadow = true; g.add(mm);
    });
  }
  return g;
}
// faqat shartga mos uchburchaklarni qoldirish
function filterGeometry(geo, keep) {
  const src = geo.index ? geo.toNonIndexed() : geo, P = src.attributes.position, n = P.count / 3;
  const take = [], a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0);
  for (let t = 0; t < n; t++) { a.fromBufferAttribute(P, t * 3); b.fromBufferAttribute(P, t * 3 + 1); c.fromBufferAttribute(P, t * 3 + 2); if (keep(a.clone().add(b).add(c).multiplyScalar(1 / 3))) take.push(t); }
  const out = new THREE.BufferGeometry();
  for (const [k, attr] of Object.entries(src.attributes)) {
    const s = attr.itemSize, arr = new attr.array.constructor(take.length * 3 * s);
    take.forEach((t, i) => arr.set(attr.array.subarray(t * 3 * s, t * 3 * s + 3 * s), i * 3 * s));
    out.setAttribute(k, new THREE.BufferAttribute(arr, s, attr.normalized));
  }
  return out;
}
const names = byName => [...new Set(Object.keys(byName).filter(n => byName[n].isMesh))];
// asbob: uchi koordinata boshida, uch→dasta yo'nalishi +Y
function toolFrom(group, tip, dir, scale) {
  const inner = new THREE.Group(); inner.position.copy(tip).multiplyScalar(-1); inner.add(group);
  const align = new THREE.Group(); align.quaternion.setFromUnitVectors(dir.clone().normalize(), V(0, 1, 0)); align.add(inner);
  const tool = new THREE.Group(); tool.add(align); tool.scale.setScalar(scale);
  return tool;
}

export async function fluke() {
  const { byName } = await loadGLBScene('models/fluck__probs_multimetr.glb');
  const leads = new Set(['Object_39', 'Object_40', 'Object_42', 'Object_43', 'Object_45', 'Object_47', 'Object_49', 'Object_51']);
  const S = 0.042;                                       // korpus ≈ 10 × 18 sm
  const body = bake(byName, names(byName).filter(n => !leads.has(n)));
  const lcdMesh = body.children.find(m => m.name === 'Object_6');
  const meter = new THREE.Group(); meter.add(body); meter.scale.setScalar(S); meter.position.y = 0.176 * S;
  const PS = 0.048;                                      // shchup ≈ 17 sm
  const red = toolFrom(bake(byName, ['Object_39', 'Object_40']), V(-4.134, 0, -3.279), V(0, 0, 1), PS);
  const black = toolFrom(bake(byName, ['Object_42', 'Object_43']), V(-4.915, 0, -3.761), V(0, 0, 1), PS);
  return { meter, lcdMesh, S, jackCom: V(0.26, 0.3, 1.72).multiplyScalar(S).add(V(0, 0.176 * S, 0)), jackV: V(0.77, 0.3, 1.72).multiplyScalar(S).add(V(0, 0.176 * S, 0)), red, black };
}

async function station() {
  const { byName } = await loadGLBScene('models/soldering_iron_station.glb');
  const S = 0.0095;
  const body = bake(byName, ['Object_2', 'Object_3', 'Object_4']);
  const st = new THREE.Group(); st.add(body); st.scale.setScalar(S); st.position.y = 0.3 * S;
  // payalnik: Object_5 dan faqat o'q atrofidagi uchburchaklar (kabelsiz)
  const mu = V(2.6, 15.05, 9.54), d = V(-0.003, 0.486, 0.874).normalize();
  const iron = bake(byName, ['Object_5'], p => { const q = p.clone().sub(mu), t = q.dot(d); return t > -11.8 && t < 8.5 && q.addScaledVector(d, -t).length() < 1.5; });
  const tip = mu.clone().addScaledVector(d, -11.6), back = mu.clone().addScaledVector(d, 8.34);
  const tool = toolFrom(iron, tip, d, S);
  return { station: st, iron: tool, tipLocal: tip.clone().multiplyScalar(S).add(V(0, 0.3 * S, 0)), restQuat: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), backLen: back.distanceTo(tip) * S };
}

async function screwdriver() {
  const { byName } = await loadGLBScene('models/screwdriver.glb');
  const g = bake(byName, names(byName)); const S = 0.23;
  return toolFrom(g, V(0.0005, -0.481, 0.0025), V(0, 1, 0), S);
}

// Platalar: plata koordinatalari mm, markaz — plata o'rtasi, ustki yuzasi y=0, +z — odamga qarab
async function rc522() {
  const { byName } = await loadGLBScene('models/rfid-rc522_arduino_uno_compatible.glb');
  const g = bake(byName, names(byName));
  const m = new THREE.Matrix4().makeTranslation(-19.5, -1.4, 29.5).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(10, 10, 10));
  g.children.forEach(c => c.geometry.applyMatrix4(m));
  return g;
}
async function esp01() {
  const { byName } = await loadGLBScene('models/aula_35_-_modulo_wireless_-_gravacao_-_kit_2023.glb');
  const g = bake(byName, names(byName));
  const m = new THREE.Matrix4().makeTranslation(4.8, 11.3, -0.4).multiply(new THREE.Matrix4().makeScale(1000, 1000, 1000));
  g.children.forEach(c => c.geometry.applyMatrix4(m));
  return g;
}

export async function loadWorkshopModels() {
  const res = await Promise.allSettled([fluke(), station(), screwdriver(), rc522(), esp01()]);
  const [f, s, sd, rc, esp] = res.map(r => r.status === 'fulfilled' ? r.value : (console.warn('Model yuklanmadi:', r.reason), null));
  return { fluke: f, station: s, screwdriver: sd, boards: { rc522: rc, esp01: esp } };
}
