// models/komputer_desktop.glb — ish stoli (stol, monitor, tizim bloki, klaviatura, kolonkalar).
// 685 ta mesh bir marta yuklanadi va material bo'yicha birlashtiriladi (≈86 chizish), har bir
// nusxada monitor ekrani alohida — unga jonli CanvasTexture (terminal tasviri) qo'yiladi.
import * as THREE from 'three';
import { thin } from '../common/thin.js';
import { loadGLBScene } from '../vrlab/glb.js';
import { ANISO, texLoad } from './quality.js';

export const PC_SCALE = 0.28;                 // model birligi → metr (stol 1.6 × 0.8 m)
export const DESK_TOP = 0.75;                  // stol yuzasi balandligi
const Y0 = DESK_TOP - 0.1 * PC_SCALE;          // model ildizi balandligi
// mahalliy (metr) koordinatalar: foydalanuvchi +x tomonda turadi, monitor −x tomonda
export const PC_LOCAL = {
  screen: new THREE.Vector3(-0.485 * PC_SCALE, Y0 + 1.17 * PC_SCALE, 1.17 * PC_SCALE),
  screenW: 2.47 * PC_SCALE, screenH: 1.36 * PC_SCALE,
  nic: new THREE.Vector3(-1.03 * PC_SCALE, Y0 + 1.12 * PC_SCALE, -1.2 * PC_SCALE),     // ona plataning orqa I/O paneli
  rs232: new THREE.Vector3(-1.03 * PC_SCALE, Y0 + 0.98 * PC_SCALE, -1.2 * PC_SCALE),
  keyboard: new THREE.Vector3(0.58 * PC_SCALE, DESK_TOP + 0.03, 1.58 * PC_SCALE),
  box: { x0: -1.68 * PC_SCALE, x1: 1.2 * PC_SCALE, z0: -2.25 * PC_SCALE, z1: 3.47 * PC_SCALE }
};

function mergeGeoms(list) {
  const names = ['position', 'normal', 'uv', 'color'].filter(n => list.every(g => g.attributes[n]));
  let vCount = 0, iCount = 0;
  for (const g of list) { vCount += g.attributes.position.count; iCount += g.index ? g.index.count : g.attributes.position.count; }
  const out = new THREE.BufferGeometry();
  for (const n of names) out.setAttribute(n, new THREE.BufferAttribute(new Float32Array(vCount * list[0].attributes[n].itemSize), list[0].attributes[n].itemSize));
  const idx = new Uint32Array(iCount); let vo = 0, io = 0;
  for (const g of list) {
    for (const n of names) { const a = g.attributes[n], dst = out.attributes[n].array, s = a.itemSize; for (let i = 0; i < a.count; i++) for (let c = 0; c < s; c++) dst[(vo + i) * s + c] = a.getComponent(i, c); }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[io++] = g.index.getX(i) + vo; else for (let i = 0; i < g.attributes.position.count; i++) idx[io++] = i + vo;
    vo += g.attributes.position.count;
  }
  out.setIndex(new THREE.BufferAttribute(idx, 1)); out.computeBoundingSphere();
  return out;
}

// modeldagi stol yuzasining rasmi juda past zichlikda (1 metrga ~150 piksel) — o'rniga 2K yong'oq shponi, o'lchami metrda
const isTop = g => { g.computeBoundingBox(); const b = g.boundingBox; return b.max.z - b.min.z > 5.5 && b.max.x - b.min.x > 2.5 && b.max.y - b.min.y < 0.4; };
// har bir xonadagi kompyuterlar: yaqindagisi to'liq, uzoqdagisi yengil model bilan chiziladi
const batches = [], _v = new THREE.Vector3();
export function pcLod(eye, near = 2.4) { for (const b of batches) b(eye, near); }
let topTex = null;
function deskTop(g) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2), k = PC_SCALE / 1.25;
  for (let i = 0; i < p.count; i++) { const e = Math.abs(n.getZ(i)) > 0.7; uv[i * 2] = (Math.abs(n.getY(i)) > 0.7 || e ? p.getX(i) : p.getY(i)) * k; uv[i * 2 + 1] = (e ? p.getY(i) : p.getZ(i)) * k; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (!topTex) { topTex = texLoad('img/building/walnut_veneer_diff.webp'); topTex.colorSpace = THREE.SRGBColorSpace; topTex.wrapS = topTex.wrapT = THREE.RepeatWrapping; topTex.anisotropy = ANISO; }
  return new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.55, metalness: 0, envMapIntensity: 0.6 });
}
let proto = null;
export async function loadPCModel(onProgress, url = 'models/komputer_desktop.glb') {
  const { root } = await loadGLBScene(url, onProgress); root.updateMatrixWorld(true);
  const byMat = new Map(); let screen = null;
  root.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (o.name.startsWith('MY_SCREEN')) { screen = g; return; }
    // yuklovchi har bir bo'lakka yangi material yaratadi — nomi va xaritasi bo'yicha guruhlaymiz
    const m = o.material, key = [m.name, m.color.getHexString(), m.map && m.map.uuid, m.normalMap && m.normalMap.uuid, m.emissiveMap && m.emissiveMap.uuid, m.side, m.transparent].join('|');
    if (!byMat.has(key)) byMat.set(key, [m, []]); byMat.get(key)[1].push(g);
  });
  const parts = [];
  for (const [m, gs] of byMat.values()) {
    // uv bo'lmagan geometriyalarga bo'sh uv qo'shamiz (birlashtirish uchun)
    if (gs.some(g => g.attributes.uv)) for (const g of gs) if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    m.envMapIntensity = 0.6; const G = mergeGeoms(gs); parts.push([G, m.map && isTop(G) ? deskTop(G) : m]);
  }
  // rasmsiz (bir rangli) qismlar: rang uchlarga yoziladi va o'xshash materiallar bitta chizishga birlashadi
  const flat = new Map(), rest = [];
  for (const [g, m] of parts) {
    const plain = m.isMeshStandardMaterial && !m.map && !m.normalMap && !m.emissiveMap && !m.roughnessMap && !m.metalnessMap && !m.transparent && m.emissive.getHex() === 0;
    if (!plain) { rest.push([g, m]); continue; }
    const key = [m.side, Math.round(m.metalness * 2), Math.round(m.roughness * 3)].join('|'), n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) m.color.toArray(c, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); if (!flat.has(key)) flat.set(key, [m, []]); flat.get(key)[1].push(g);
  }
  for (const [m, gs] of flat.values()) { const v = m.clone(); v.color.set(0xffffff); v.vertexColors = true; v.envMapIntensity = 0.6; rest.push([mergeGeoms(gs), v]); }
  parts.length = 0; parts.push(...rest);
  proto = { parts, screen, low: parts.map(([g, m]) => [thin(g, 0.075), m]) };
  return proto;
}
// bitta ish stoli nusxasi; screenTex — monitor uchun CanvasTexture
export function makePC(screenTex) {
  const g = new THREE.Group(), inner = new THREE.Group();
  inner.scale.setScalar(PC_SCALE); inner.position.y = Y0; g.add(inner);
  for (const [geo, mat] of proto.parts) { const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; inner.add(m); }
  const scr = new THREE.Mesh(proto.screen, new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  inner.add(scr); g.userData.screenMesh = scr;
  // stol oyoqlari (modelda yo'q): to'q kulrang metall rama
  const B = PC_LOCAL.box, legM = new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.6, roughness: 0.45 });
  for (const [x, z] of [[B.x0 + 0.05, B.z0 + 0.05], [B.x1 - 0.05, B.z0 + 0.05], [B.x0 + 0.05, B.z1 - 0.05], [B.x1 - 0.05, B.z1 - 0.05]]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, Y0, 0.05), legM); l.position.set(x, Y0 / 2, z); l.castShadow = true; g.add(l);
  }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, B.z1 - B.z0 - 0.1), legM); bar.position.set(B.x0 + 0.06, 0.25, (B.z0 + B.z1) / 2); g.add(bar);
  return g;
}

// Ko'p ish stoli bir martada (yangi qavatlardagi xonalar): har bir qism InstancedMesh — xonadagi barcha kompyuterlar
// bir necha o'nlab chizish bilan chiziladi. Har bir nusxaning o'z guruhi (monitor ekrani bilan) qoladi: o'tirish, kabel ulash
// va ekran tasviri oddiy makePC bilan bir xil ishlaydi. spots: [{ x, y, z, ry, tex }]
export function makePCBatch(parent, spots, { shadow = false } = {}) {
  // har xona alohida to'plam: ko'rinmayotgan xonaning kompyuterlari chizilmaydi
  const side = s => s.x < 1.5; if (spots.some(side) && !spots.every(side)) { const a = makePCBatch(parent, spots.filter(side), { shadow }), b = makePCBatch(parent, spots.filter(s => !side(s)), { shadow }); return spots.map(s => side(s) ? a.shift() : b.shift()); }
  const n = spots.length, inner = new THREE.Matrix4().compose(new THREE.Vector3(0, Y0, 0), new THREE.Quaternion(), new THREE.Vector3(PC_SCALE, PC_SCALE, PC_SCALE));
  const place = s => new THREE.Matrix4().compose(new THREE.Vector3(s.x, s.y, s.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.ry), new THREE.Vector3(1, 1, 1));
  const mats = spots.map(s => place(s).multiply(inner)), pos = spots.map(s => new THREE.Vector3(s.x, s.y + 0.9, s.z)), full = [], light = [];
  for (const [list, set] of [[proto.parts, full], [proto.low, light]]) for (const [geo, mat] of list) { if (!geo.index.count) continue; const im = new THREE.InstancedMesh(geo, mat, n); mats.forEach((m, i) => im.setMatrixAt(i, m)); im.receiveShadow = shadow; im.computeBoundingSphere(); parent.add(im); set.push(im); }
  let sig = ''; const show = (set, ids) => { for (const im of set) { im.visible = ids.length > 0; im.count = ids.length; ids.forEach((q, i) => im.setMatrixAt(i, mats[q])); im.instanceMatrix.needsUpdate = true; } };
  batches.push((eye, near) => { const a = [], b = []; pos.forEach((p, i) => (_v.copy(p).sub(eye).lengthSq() < (sig.split(',').includes(String(i)) ? (near + 0.35) ** 2 : near * near) ? a : b).push(i)); const k = a.join(); if (k === sig && show.on) return; sig = k; show.on = true; show(full, a); show(light, b); });
  const B = PC_LOCAL.box, legM = new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.6, roughness: 0.45 }), legs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, Y0, 0.05), legM, n * 4), bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 0.05, B.z1 - B.z0 - 0.1), legM, n);
  spots.forEach((s, i) => { const M = place(s); [[B.x0 + 0.05, B.z0 + 0.05], [B.x1 - 0.05, B.z0 + 0.05], [B.x0 + 0.05, B.z1 - 0.05], [B.x1 - 0.05, B.z1 - 0.05]].forEach(([x, z], k) => legs.setMatrixAt(i * 4 + k, M.clone().multiply(new THREE.Matrix4().makeTranslation(x, Y0 / 2, z)))); bars.setMatrixAt(i, M.clone().multiply(new THREE.Matrix4().makeTranslation(B.x0 + 0.06, 0.25, (B.z0 + B.z1) / 2))); });
  legs.computeBoundingSphere(); bars.computeBoundingSphere(); legs.castShadow = shadow; parent.add(legs, bars);
  return spots.map(s => {
    const g = new THREE.Group(); g.position.set(s.x, s.y, s.z); g.rotation.y = s.ry; parent.add(g);
    const inn = new THREE.Group(); inn.scale.setScalar(PC_SCALE); inn.position.y = Y0; g.add(inn);
    const scr = new THREE.Mesh(proto.screen, new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false })); inn.add(scr); g.userData.screenMesh = scr; g.updateMatrixWorld(true);
    return g;
  });
}
