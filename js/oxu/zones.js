// Faqat ko'rinadigan xonalar chiziladi: har qavat bo'laklarga ajratiladi: yo'lak H, amaliy xona A, kafedra yoki server xonasi B, 2-qavat kafedrasi M.
// Kamera turgan bo'lakdan boshlab, ochiq eshik ko'rinib turgan bo'lsagina qo'shni bo'lak ham chiziladi.
import * as THREE from 'three';
import { bakeStatic } from './bake.js';
import { FH, LEVELS, levelOf } from './building.js';

// bo'laklar devor o'qidan 5 sm oshib turadi: devorning o'zi ikkala tomonga ham, devorga osilgan narsa faqat o'z tomoniga tegishli bo'ladi
const ZH = [-12.5, 9.6, -8.1, -4.55], ZA = [-12.5, 0.05, -4.65, 4.9];
const ZONES = L => L === 0 ? { H: ZH, A: ZA, M: [-0.05, 3.05, -4.65, 4.9], B: [2.95, 9.6, -4.65, 4.9] } : { H: ZH, A: ZA, B: [-0.05, 9.6, -4.65, 4.9] };
export const zoneAt = (x, z, L = 0) => x > 9.28 ? 'S' : z < -4.6 ? 'H' : x < 0 ? 'A' : L === 0 && x < 3 ? 'M' : 'B';

// birlashtirilgan bezaklar qimirlamaydi: joylashuvi bir marta hisoblanadi
const still = g => { g.updateMatrixWorld(true); g.traverse(o => { o.matrixAutoUpdate = false; }); const f = g.updateMatrixWorld; g.updateMatrixWorld = function (force) { if (force) f.call(this, true); }; };
export function buildZones(scene, bld, doors, renderer) {
  const G = {}, bb = new THREE.Box3(), fr = new THREE.Frustum(), pm = new THREE.Matrix4(); scene.updateMatrixWorld(true);
  for (const L of LEVELS) {
    const Z = ZONES(L); G[L] = {}; for (const k in Z) { G[L][k] = new THREE.Group(); G[L][k].name = `zone${L}${k}`; }
    for (const o of [...bld.levels[L].children]) { if (doors.list.some(d => d.g === o)) continue; bb.setFromObject(o); if (bb.isEmpty()) { if (!o.userData.at) continue; bb.setFromCenterAndSize(o.position, new THREE.Vector3(0.1, 0.1, 0.1)); } const ks = Object.keys(Z).filter(k => { const s = Z[k]; return bb.max.x > s[0] && bb.min.x < s[1] && bb.max.z > s[2] && bb.min.z < s[3]; }); if (!ks.length) continue; const key = ks.join('|');       // ikki xona orasidagi devor — umumiy: ikkalasidan biri ko'rinsa chiziladi
      if (!G[L][key]) { G[L][key] = new THREE.Group(); G[L][key].name = `zone${L}${key}`; } G[L][key].add(o); }
    for (const k in G[L]) bld.levels[L].add(G[L][k]);
  }
  const ports = doors.list.map(d => ({ d, L: d.L, ab: [d.k, 'H'], box: new THREE.Box3().setFromCenterAndSize(d.c, d.ax === 'z' ? new THREE.Vector3(d.w + 0.1, 2.3, 0.4) : new THREE.Vector3(0.4, 2.3, d.w + 0.1)) }));
  for (const L of LEVELS) ports.push({ L, ab: ['H', 'S'], box: new THREE.Box3(new THREE.Vector3(9.1, L * FH, -7.7), new THREE.Vector3(9.5, L * FH + 2.3, -6.15)) });
  // yo'lak oxiridagi devor zinapoya guruhida qurilgan, lekin yo'lakdan ham ko'rinadi
  const endW = new THREE.Group(); endW.name = 'stairWall'; bld.stairG.parent.add(endW); for (const o of [...bld.stairG.children]) if (o.userData.end) endW.add(o);
  let sig = '';
  const seen = (L, start, out) => { const q = [start]; out.add(start); while (q.length) { const c = q.pop(); for (const p of ports) { if (p.L !== L || !p.ab.includes(c)) continue; const n = p.ab[0] === c ? p.ab[1] : p.ab[0]; if (out.has(n) || (p.d && doors.shut(p.d)) || !(fr.intersectsBox(p.box) || p.box.distanceToPoint(cam) < 0.6)) continue; out.add(n); q.push(n); } } return out; };
  const cam = new THREE.Vector3();
  return {
    G,
    // odam va kamera turgan joyga qarab ko'rinadigan bo'laklar; o'zgarsa true qaytaradi
    update(camera, P) {
      camera.updateMatrixWorld(); cam.copy(camera.position); fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert()));
      const L0 = levelOf(P.y + 0.05), sets = {}; let s = ''; let stair = false;
      for (const L of LEVELS) {
        const v = new Set(); if (bld.levels[L].visible) { const cz = zoneAt(cam.x, cam.z, L), pz = zoneAt(P.x, P.z, L); if (cz === 'S' || pz === 'S') seen(L, 'S', v); if (L === L0) { if (cz !== 'S') seen(L, cz, v); if (pz !== 'S') seen(L, pz, v); } }
        sets[L] = v; if (v.has('S')) stair = true; for (const k in G[L]) { const on = k.split('|').some(q => v.has(q)); G[L][k].visible = on; if (on && k.length === 1) s += L + k; }
        for (const p of ports) if (p.d && p.L === L) p.d.g.visible = v.has(p.ab[0]) || v.has(p.ab[1]);
      }
      bld.stairG.visible = stair; endW.visible = stair || /H/.test(s); if (stair) s += 'S'; if (s === sig) return false; sig = s; return true;
    },
    get sig() { return sig; },
    // bir qavatning hamma bo'lagini vaqtincha ko'rsatadi; qaytargan funksiya avvalgi holatga qaytaradi
    showAll(L) { const was = Object.values(G[L]).map(g => [g, g.visible]); for (const [g] of was) g.visible = true; return () => { for (const [g, v] of was) g.visible = v; }; },
    // ko'rinmayotgan qavat va xonalar uchun har kadrda hisob-kitob qilinmaydi
    hot: true,
    prune() { const Z = this; let n = 0; const seldom = (g, i) => { const f = g.updateMatrixWorld; g.updateMatrixWorld = function (force) { if (force || (this.visible && (Z.hot || (n + i) % 4 === 0 || !this._on))) f.call(this, force); this._on = this.visible; }; }; const lazy = g => { const f = g.updateMatrixWorld; g.updateMatrixWorld = function (force) { if (this.visible || force) f.call(this, force); }; }; for (const L of LEVELS) { lazy(bld.levels[L]); Object.values(G[L]).forEach(seldom); } lazy(bld.stairG); const sc = scene.updateMatrixWorld; scene.updateMatrixWorld = function (f) { n++; sc.call(this, f); }; },
    on: (L, k) => G[L][k].visible && bld.levels[L].visible,
    // qo'zg'almas bezaklar (userData.st) har bo'lakda material bo'yicha birlashtiriladi
    bake() { for (const L of LEVELS) for (const k in G[L]) { const z = G[L][k], st = z.children.filter(o => o.userData.st); if (st.length < 2) continue; const g = new THREE.Group(); z.add(g); for (const o of st) g.add(o); bakeStatic(g); still(g); } { const st = bld.stairG.children.filter(o => o.userData.st), g = new THREE.Group(); bld.stairG.add(g); for (const o of st) g.add(o); bakeStatic(g); still(g); } for (const L of LEVELS) { const st = bld.levels[L].children.filter(o => o.userData.st), g = new THREE.Group(); bld.levels[L].add(g); for (const o of st) g.add(o); bakeStatic(g); still(g); } renderer.shadowMap.needsUpdate = true; }
  };
}
