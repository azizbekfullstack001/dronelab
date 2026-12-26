// 3-shaxs kamerasi uchun to'siqlar: devor, eshik tabaqasi va usti, shift, pol, zinapoya pog'onalari va baland mebel.
// Kamera radiusi bor shar kabi bosh nuqtasidan orqaga siljiydi va birinchi to'siqda to'xtaydi — devor ichiga kirmaydi, narigi tomon ko'rinmaydi.
import * as THREE from 'three';
import { FH, CEIL, LEVELS, SW, LAND, MID, LANE } from './building.js';

export const CAM_R = 0.13;
export function buildOccluders(scene, bld, world, doors) {
  const fix = [], bb = new THREE.Box3(), add = (x0, x1, y0, y1, z0, z1, kind = 'wall') => fix.push({ x0, x1, y0, y1, z0, z1, kind });
  scene.updateMatrixWorld(true);
  for (const w of new Set([...bld.walls, ...bld.lintels, ...world.wallList])) { bb.setFromObject(w); if (!bb.isEmpty()) add(bb.min.x, bb.max.x, bb.min.y, bb.max.y, bb.min.z, bb.max.z); }
  for (const L of LEVELS) { const y = L * FH; add(-12.3, SW.x0, y + CEIL, y + FH, -7.9, 4.7, 'slab'); if (L === -1) add(-12.3, SW.x1 + 0.2, y - 0.4, y, -7.9, 4.7, 'slab'); add(SW.x0, SW.x1, y - 0.2, y, SW.z0, LAND, 'slab'); if (L < 1) add(SW.x0, SW.x1, y + 1.6, y + 1.8, MID, SW.z1, 'slab'); }
  add(SW.x0, SW.x1, FH + CEIL, FH + CEIL + 0.4, SW.z0, SW.z1, 'slab');
  for (const L of [-1, 0]) for (let k = 1; k < 10; k++) { const y = L * FH, a = LAND + (k - 1) * 0.3, b = MID - (k - 1) * 0.3; add(LANE, SW.x1, y + k * 0.18 - 0.5, y + k * 0.18, a, a + 0.3, 'step'); add(SW.x0, LANE, L < 0 ? y : y + 1.8 + k * 0.18 - 0.5, y + 1.8 + k * 0.18, b - 0.3, b, 'step'); }
  // mebel: balandligi modellarning o'zidan olinadi (stol ustidan ko'rish mumkin, shkaf ichidan emas)
  let furn = [];
  function measure() {
    const cs = world.colliders.filter(c => !c.door && c.x1 - c.x0 < 2.6 && c.z1 - c.z0 < 2.6 && (c.y1 ?? 2.6) < 19 && !fix.some(f => f.kind === 'wall' && c.x0 > f.x0 - 0.02 && c.x1 < f.x1 + 0.02 && c.z0 > f.z0 - 0.02 && c.z1 < f.z1 + 0.02)).map(c => ({ c, L: Math.round(((c.y0 ?? -1) + 1) / FH), top: 0 }));
    scene.updateMatrixWorld(true); const roots = [...LEVELS.map(L => bld.levels[L]), ...scene.children.filter(o => o !== bld.stairG && !LEVELS.some(L => bld.levels[L] === o))], g = new THREE.Box3();
    const visit = o => { if (o.isSkinnedMesh || o.isSprite) return; if (o.isMesh && o.geometry.attributes.position && !(o.material && o.material.visible === false)) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const m = o.isInstancedMesh ? null : g.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (m) for (const f of cs) { const c = f.c, y = f.L * FH; if (m.min.x > c.x0 - 0.25 && m.max.x < c.x1 + 0.25 && m.min.z > c.z0 - 0.25 && m.max.z < c.z1 + 0.25 && m.max.y > y + 0.05 && m.max.y < y + 2.6) f.top = Math.max(f.top, m.max.y - y); } } for (const q of o.children) visit(q); };
    for (const r of roots) visit(r);
    furn = cs.filter(f => f.top > 0.95).map(f => ({ x0: f.c.x0, x1: f.c.x1, z0: f.c.z0, z1: f.c.z1, y0: f.L * FH, y1: f.L * FH + f.top, kind: 'furn' }));
  }
  const leaves = () => doors.list.flatMap(D => D.leaves.flatMap(l => l.col.map(c => ({ x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, y0: D.L * FH, y1: D.L * FH + 2.14, kind: 'door' }))));
  // a nuqtadan d (birlik) yo'nalishda max masofagacha: r radiusli shar birinchi to'siqqacha qancha yura oladi
  function sweep(a, d, max, r = CAM_R) {
    let best = max; const lv = leaves();
    for (const set of [fix, furn, lv]) for (const b of set) {
      let t0 = 0, t1 = best, ok = true;
      for (const [p, v, lo, hi] of [[a.x, d.x, b.x0 - r, b.x1 + r], [a.y, d.y, b.y0 - r, b.y1 + r], [a.z, d.z, b.z0 - r, b.z1 + r]]) {
        if (Math.abs(v) < 1e-7) { if (p <= lo || p >= hi) { ok = false; break; } continue; }
        let u = (lo - p) / v, w = (hi - p) / v; if (u > w) [u, w] = [w, u]; if (u > t0) t0 = u; if (w < t1) t1 = w; if (t0 >= t1) { ok = false; break; }
      }
      if (!ok) continue;
      if (t0 <= 0) { const cx = (b.x0 + b.x1) / 2 - a.x, cy = (b.y0 + b.y1) / 2 - a.y, cz = (b.z0 + b.z1) / 2 - a.z; const inside = a.x > b.x0 && a.x < b.x1 && a.y > b.y0 && a.y < b.y1 && a.z > b.z0 && a.z < b.z1; if (!inside && cx * d.x + cy * d.y + cz * d.z <= 0) continue; }      // bosh to'siqqa juda yaqin, lekin kamera undan uzoqlashyapti
      best = Math.max(0, t0);
    }
    return best;
  }
  const inside = (p, r = 0) => [fix, furn, leaves()].flat().find(b => p.x > b.x0 - r && p.x < b.x1 + r && p.y > b.y0 - r && p.y < b.y1 + r && p.z > b.z0 - r && p.z < b.z1 + r) || null;
  return { sweep, inside, measure, get furn() { return furn; }, fix };
}
