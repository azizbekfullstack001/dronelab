// Qo'zg'almaydigan guruhni "pishirish": bir xil materialdagi barcha bo'laklar bitta geometriyaga birlashtiriladi.
// Ko'rinish o'zgarmaydi, chizish soni esa material soniga tushadi (masalan, kabel stendi: 118 → ~12).
import * as THREE from 'three';
const KEEP = ['position', 'normal', 'uv'];
export function bakeStatic(group) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(), byMat = new Map(), gone = [];
  group.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || o.material.transparent || o.material.vertexColors || !o.material.visible || !o.visible) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    if (o.matrixWorld.determinant() < 0) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; } }
    if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    for (const k of Object.keys(g.attributes)) if (!KEEP.includes(k)) g.deleteAttribute(k);
    const key = o.material.uuid + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : ''); if (!byMat.has(key)) byMat.set(key, [o.material, o.castShadow, o.receiveShadow, []]); byMat.get(key)[3].push(g); gone.push(o);
  });
  for (const o of gone) o.parent.remove(o);
  for (const [m, cast, recv, gs] of byMat.values()) {
    const n = gs.reduce((a, g) => a + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
    for (const k of KEEP) { const s = gs[0].attributes[k].itemSize, arr = new Float32Array(n * s); let off = 0; for (const g of gs) { arr.set(g.attributes[k].array, off); off += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(arr, s)); }
    out.computeBoundingSphere(); const mesh = new THREE.Mesh(out, m); mesh.castShadow = cast; mesh.receiveShadow = recv; group.add(mesh);
  }
  return group;
}
