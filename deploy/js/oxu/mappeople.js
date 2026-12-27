// Xaritadagi odamlar: laboratoriyadagi talaba modelining yengil nusxasi. Yuradi, o'tiradi, qo'li bilan ishlaydi.
import * as THREE from 'three';
import { loadHuman, tintOf } from '../common/human3d.js';
import { AvatarStudent } from '../vrlab/avatar.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), TALL = 2.15;       // maketda ko'zga tashlanishi uchun biroz kattaroq
let base = null;
// uchburchaklarni kamaytirish: bir katakka tushgan nuqtalar bittaga yig'iladi (xaritada farqi ko'rinmaydi, 30 kishi ham yengil chiqadi)
function lighter(g, cell) {
  const p = g.attributes.position, map = new Map(), to = new Uint32Array(p.count), out = []; for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) / cell) + ',' + Math.round(p.getY(i) / cell) + ',' + Math.round(p.getZ(i) / cell); if (!map.has(k)) map.set(k, i); to[i] = map.get(k); }
  const x = g.index.array; for (let i = 0; i < x.length; i += 3) { const a = to[x[i]], b = to[x[i + 1]], c = to[x[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); } const n = g.clone(); n.setIndex(out); return n;
}
function model() {
  return base ||= loadHuman({ tint: 0xffffff }).then(({ root }) => { root.updateMatrixWorld(true); const box = new THREE.Box3(), size = V(0, 0, 0); root.traverse(o => { if (o.isSkinnedMesh) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox); } }); box.getSize(size); const cell = Math.max(size.x, size.y, size.z) / 95; root.traverse(o => { if (o.isSkinnedMesh && o.name !== 'belgi') o.geometry = lighter(o.geometry, o.name === 'koz' || o.name === 'teri' ? cell * 0.6 : cell); }); return root; }).catch(e => { base = null; throw e; });
}
// skeletli nusxa: geometriya umumiy, suyak va material o'ziniki
function copy(root, tint) {
  const r = root.clone(true), src = [], dst = [], byName = {}; root.traverse(o => src.push(o)); r.traverse(o => { dst.push(o); if (o.name) byName[o.name] = o; }); const at = new Map(src.map((o, i) => [o, dst[i]]));
  src.forEach((o, i) => { if (!o.isSkinnedMesh) return; const m = dst[i]; m.material = o.material.clone(); if (m.material.name === 'kiyim' || o.name === 'kiyim') m.material.color.setHex(tint); m.bind(new THREE.Skeleton(o.skeleton.bones.map(b => at.get(b)), o.skeleton.boneInverses), o.bindMatrix.clone()); m.frustumCulled = false; }); return { root: r, byName };
}

export function createPeople(scene) {
  const all = new Map(), ringG = new THREE.RingGeometry(0.5, 0.62, 40), diskG = new THREE.CircleGeometry(0.62, 40); let dead = false, turn = 0;
  function ensure(k, o) {
    let r = all.get(k); if (r) return r; const c = new THREE.Color(o.me ? 0x2f5bea : tintOf(k)); r = { a: null, pos: null, ry: 0, sp: 0, ring: new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: THREE.DoubleSide })), disk: new THREE.Mesh(diskG, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.35, depthWrite: false })) }; for (const m of [r.ring, r.disk]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 2; scene.add(m); } all.set(k, r);
    model().then(b => { if (dead || all.get(k) !== r) return; const a = new AvatarStudent(scene); a.height = TALL; a.loadFrom(copy(b, o.me ? 0xe4e6ea : tintOf(k))); a.sitDrop = 0.2; a.armSwing = 0.5; a.root.visible = false; r.a = a; }).catch(e => console.warn('xarita: odam modeli', e)); return r;
  }
  function drop(k) { const r = all.get(k); if (!r) return; all.delete(k); for (const m of [r.ring, r.disk]) { m.removeFromParent(); m.material.dispose(); } if (r.a) { r.a.root.traverse(o => { if (o.isMesh) { o.material.dispose(); o.skeleton && o.skeleton.dispose(); } }); r.a.root.removeFromParent(); } }
  // list: [{ key, at: Vector3 (maketda), ry, sp, sit, act, me, on (tanlangan), show }]
  function update(list, dt, pulse) {
    const seen = new Set(); let i = 0; turn++; const every = list.length > 20 ? 5 : list.length > 14 ? 3 : list.length > 7 ? 2 : 1;
    for (const o of list) {
      seen.add(o.key); const r = ensure(o.key, o); if (!r.pos || r.pos.distanceTo(o.at) > 3) { r.pos = o.at.clone(); r.ry = o.ry; } r.pos.lerp(o.at, Math.min(1, dt * 14)); const d = Math.atan2(Math.sin(o.ry - r.ry), Math.cos(o.ry - r.ry)); r.ry += d * Math.min(1, dt * 9);
      r.ring.visible = r.disk.visible = o.show; r.disk.position.copy(r.pos).y += 0.035; r.ring.position.copy(r.pos).y += 0.045; const k = o.on || o.me ? pulse : 0.15; r.ring.scale.setScalar(1 + k * 0.9); r.ring.material.opacity = 1 - k * 0.9; r.disk.material.color.set(o.on ? 0xffc94a : o.me ? 0x2f5bea : tintOf(o.key)); r.wait = (r.wait || 0) + dt;
      const a = r.a; if (!a) continue; a.root.visible = o.show; a.root.position.copy(r.pos); a.root.rotation.y = r.ry; if (!o.show || (i++ + turn) % every) continue; const t = Math.min(0.1, r.wait); r.wait = 0;
      r.sp += (Math.min(1.1, (o.sp || 0) / 1.9) - r.sp) * Math.min(1, t * 8); a.walk.speed = o.sit > 0.05 ? 0 : r.sp; a.walk.plant = true; a.sit += ((o.sit || 0) - a.sit) * Math.min(1, t * 6);
      const f = V(Math.sin(r.ry), 0, Math.cos(r.ry)), s = V(-Math.cos(r.ry), 0, Math.sin(r.ry)), h = (fw, sd, y) => r.pos.clone().addScaledVector(f, fw).addScaledVector(s, sd).add(V(0, y, 0)), w = Math.sin(performance.now() / 260 + i) * 0.04, K = { pc: [h(0.44, 0.16, 1 + w), h(0.44, -0.16, 1 - w), 0.2], carry: [h(0.44, 0.25, 1.24), h(0.44, -0.25, 1.24), 0.9], cable: [h(0.5, 0.18, 1.3 + w), null, 0.9], board: [h(0.52, 0.2 + w * 3, 1.75 + w * 2), null, 0.8], wall: [h(0.46, 0.2, 1.8 + w), h(0.46, -0.2, 1.75), 0.8], rack: [h(0.5, 0.2, 1.35 + w), h(0.5, -0.2, 1.3 - w), 0.5], work: [h(0.46, 0.18, 1.2 + w), h(0.46, -0.18, 1.2 - w), 0.6] }[r.sp > 0.12 && o.act !== 'carry' ? '' : o.act] || [null, null, 0];
      a.reach('R', K[0], K[2]); a.reach('L', K[1], K[2]); a.update(t);
    }
    for (const k of [...all.keys()]) if (!seen.has(k)) drop(k);
  }
  return { update, dispose() { dead = true; for (const k of [...all.keys()]) drop(k); ringG.dispose(); diskG.dispose(); if (base) base.then(b => b.traverse(o => { if (o.isMesh) o.geometry.dispose(); })).catch(() => {}); }, get size() { return all.size; }, get ready() { return [...all.values()].filter(r => r.a).length; }, get: k => all.get(k) };
}
