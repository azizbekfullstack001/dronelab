// Yengil model: yaqin turgan uchlar bitta uchga birlashadi. Kompyuterlar (js/oxu/pcmodel.js) va xonadagi do'stlar (human3d.js) uchun
import * as THREE from 'three';
// cell — katak o'lchami (model birligida); skeletli modelning suyak vaznlari ham saqlanadi
export function thin(g, cell) {
  const P = g.attributes.position, nm = g.attributes.normal, I = g.index, cells = new Map(), verts = new Map(), at = [], out = [], sum = []; const map = new Uint32Array(P.count);
  for (let i = 0; i < P.count; i++) {
    const c = Math.round(P.getX(i) / cell) + '_' + Math.round(P.getY(i) / cell) + '_' + Math.round(P.getZ(i) / cell); let q = cells.get(c); if (q === undefined) { cells.set(c, q = sum.length); sum.push([0, 0, 0, 0]); } const s = sum[q]; s[0] += P.getX(i); s[1] += P.getY(i); s[2] += P.getZ(i); s[3]++;
    const x = nm.getX(i), y = nm.getY(i), z = nm.getZ(i), a = Math.abs(x), b = Math.abs(y), d = Math.abs(z), side = a >= b && a >= d ? (x > 0 ? 0 : 1) : b >= d ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5, k = q * 6 + side; let v = verts.get(k); if (v === undefined) { verts.set(k, v = at.length); at.push([i, q]); } map[i] = v;
  }
  const n = I ? I.count : P.count, had = new Set(); for (let i = 0; i < n; i += 3) { const a = map[I ? I.getX(i) : i], b = map[I ? I.getX(i + 1) : i + 1], c = map[I ? I.getX(i + 2) : i + 2], A = at[a][1], B = at[b][1], C = at[c][1]; if (A === B || B === C || A === C) continue; const h = [a, b, c].sort((x, y) => x - y).join(); if (had.has(h)) continue; had.add(h); out.push(a, b, c); }
  const o = new THREE.BufferGeometry(); for (const name of Object.keys(g.attributes)) { const s = g.attributes[name], k = s.itemSize, arr = new Float32Array(at.length * k); at.forEach(([i, q], j) => { for (let c = 0; c < k; c++) arr[j * k + c] = name === 'position' ? sum[q][c] / sum[q][3] : s.getComponent(i, c); }); o.setAttribute(name, new THREE.BufferAttribute(arr, k)); }
  o.setIndex(new THREE.BufferAttribute(at.length > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1)); o.computeBoundingSphere(); return o;
}
