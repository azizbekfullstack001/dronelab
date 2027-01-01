// 3D binoda qish: deraza ortida qor, sinflarda archa, derazalar tepasida LED girlyanda.
// Xona ochilib bo'lgandan keyin yuklanadi, shuning uchun ochilish tezligiga ta'sir qilmaydi.
import * as THREE from 'three';
import { snow, fest, onWinter, calm, LEDS, lit } from '../common/season.js';
import { buildArcha } from '../common/archa.js';
import { WINDOWS, windowSnow } from './window.js';

export const SPOTS = [[0, -11.35, 3.72], [-1, -11.35, 3.72], [1, -11.35, 3.72]];        // qavat, x, z — sinf oldidagi bo'sh burchak
export async function mountQish({ scene, camera, renderer, bld, colliders, FH, lite, blocked }) {
  const trees = [], root = new THREE.Group(); root.visible = false; scene.add(root); let coll = [];
  for (const [L, x, z] of SPOTS) { if (blocked && blocked(x, L * FH, z)) continue; const base = L === 0 ? .12 : 0, a = buildArcha({ h: 1.9, lite: true, seed: 5 + L }); a.position.set(x, L * FH + base, z); a.rotation.y = 2.2; root.add(a); trees.push({ a, L, x, z }); coll.push({ x0: x - .5, x1: x + .5, z0: z - .5, z1: z + .5, y0: L * FH - 1, y1: L * FH + 2.6 }); }
  // derazalar girlyandasi: hamma chiroq bitta InstancedMesh, hamma sim bitta chiziq
  const K = 13, N = WINDOWS.length * K, bulb = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.0085, .012, 3, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), N), wire = [], v = new THREE.Vector3(), m = new THREE.Matrix4(), cols = LEDS.map(c => new THREE.Color(c)), P = new Float32Array(N * 3), C = new Float32Array(N * 3);
  WINDOWS.forEach((w, j) => { const at = u => { const q = u * 3 % 1; return v.set((u - .5) * (w.w + .1), w.h / 2 - .245 - .34 * q * (1 - q), .13).applyMatrix4(w.m); }; let p = null; for (let i = 0; i <= 36; i++) { const q = at(i / 36).clone(); if (p) wire.push(p.x, p.y, p.z, q.x, q.y, q.z); p = q; } for (let i = 0; i < K; i++) { const q = at((i + .5) / K); m.makeTranslation(q.x, q.y - .016, q.z); bulb.setMatrixAt(j * K + i, m); P.set([q.x, q.y - .02, q.z], (j * K + i) * 3); } });
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3)); const line = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x1f4a33 }));
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(P, 3)); pg.setAttribute('color', new THREE.BufferAttribute(C, 3)); const halo = new THREE.Points(pg, new THREE.PointsMaterial({ map: trees[0] ? trees[0].a.userData.halo.material.map : null, size: .13, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  bulb.frustumCulled = halo.frustumCulled = line.frustumCulled = false; root.add(bulb, line, halo); const c = new THREE.Color();
  const blink = t => { for (let i = 0; i < N; i++) { const k = lit(i, t); c.copy(cols[i % 5]); C[i * 3] = c.r * k * .8; C[i * 3 + 1] = c.g * k * .8; C[i * 3 + 2] = c.b * k * .8; bulb.setColorAt(i, c.multiplyScalar(.35 + .65 * k)); } bulb.instanceColor.needsUpdate = pg.attributes.color.needsUpdate = true; }; blink(0);
  root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });
  const sync = () => { root.visible = fest(); windowSnow(snow() ? 1 : 0, 0); for (const q of coll) { const i = colliders.indexOf(q); if (fest() && i < 0) colliders.push(q); else if (!fest() && i >= 0) colliders.splice(i, 1); } };
  root.visible = true; try { await renderer.compileAsync(root, camera, scene); } catch { } sync(); onWinter(sync);
  let t = 0, last = -1;
  return { trees, update(dt, level) { if (!snow() && !fest()) return; t += dt; if (snow()) windowSnow(1, calm() ? 3 : t); if (!root.visible) return; for (const q of trees) { q.a.visible = q.L === level; if (q.a.visible && !calm()) q.a.userData.tick(t); } const s = Math.floor(t * (lite ? 4 : 8)); if (s !== last && !calm()) { last = s; blink(t); } } };
}
