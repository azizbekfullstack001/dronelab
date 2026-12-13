// models/komputer_desktop.glb — ish stoli (stol, monitor, tizim bloki, klaviatura, kolonkalar).
// 685 ta mesh bir marta yuklanadi va material bo'yicha birlashtiriladi (≈86 chizish), har bir
// nusxada monitor ekrani alohida — unga jonli CanvasTexture (terminal tasviri) qo'yiladi.
import * as THREE from 'three';
import { loadGLBScene } from '../vrlab/glb.js';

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
  const names = ['position', 'normal', 'uv'].filter(n => list.every(g => g.attributes[n]));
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

let proto = null;
export async function loadPCModel(url = 'models/komputer_desktop.glb') {
  const { root } = await loadGLBScene(url); root.updateMatrixWorld(true);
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
    m.envMapIntensity = 0.6; parts.push([mergeGeoms(gs), m]);
  }
  proto = { parts, screen };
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
