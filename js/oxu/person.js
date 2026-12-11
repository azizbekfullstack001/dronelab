// models/person.glb — skeletsiz fotoskan inson modeli. Bu modul unga avtomatik skelet (rig) qo'yadi:
// bo'g'imlar anatomik nisbatlar bo'yicha joylanadi, har bir nuqtaning suyaklarga vazni segmentgacha
// masofa bo'yicha (tana qismlari ajratilgan holda, bo'g'imlarda silliq) hisoblanadi.
// Natija Mixamo nomlaridagi suyaklar — AvatarStudent (js/vrlab/avatar.js) shu bilan yuradi, egiladi, qo'l uzatadi, o'tiradi.
import * as THREE from 'three';
import { loadGLBScene } from '../vrlab/glb.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// model koordinatalari: y — yuqori (oyoq tagi −0.907), yuz +z tomonga; personaj chap qo'li +x
const J = {
  Hips: V(0, -0.2, -0.02), Spine: V(0, -0.04, -0.01), Spine1: V(0, 0.12, 0), Spine2: V(0, 0.3, 0), Neck: V(0, 0.5, 0.03), Head: V(0, 0.58, 0.07), HeadTop_End: V(0, 0.773, 0.09)
};
for (const [s, k] of [['Left', 1], ['Right', -1]]) Object.assign(J, {
  [s + 'Shoulder']: V(0.07 * k, 0.43, 0), [s + 'Arm']: V(0.19 * k, 0.43, -0.01), [s + 'ForeArm']: V(0.235 * k, 0.13, -0.03), [s + 'Hand']: V(0.235 * k, -0.12, 0.0), [s + 'HandEnd']: V(0.22 * k, -0.24, 0.03),
  [s + 'UpLeg']: V(0.09 * k, -0.21, -0.02), [s + 'Leg']: V(0.095 * k, -0.5, -0.05), [s + 'Foot']: V(0.09 * k, -0.83, -0.12), [s + 'ToeBase']: V(0.09 * k, -0.885, -0.01), [s + 'Toe_End']: V(0.09 * k, -0.9, 0.05)
});
const PARENT = { Spine: 'Hips', Spine1: 'Spine', Spine2: 'Spine1', Neck: 'Spine2', Head: 'Neck', HeadTop_End: 'Head' };
for (const s of ['Left', 'Right']) Object.assign(PARENT, { [s + 'Shoulder']: 'Spine2', [s + 'Arm']: s + 'Shoulder', [s + 'ForeArm']: s + 'Arm', [s + 'Hand']: s + 'ForeArm', [s + 'UpLeg']: 'Hips', [s + 'Leg']: s + 'UpLeg', [s + 'Foot']: s + 'Leg', [s + 'ToeBase']: s + 'Foot', [s + 'Toe_End']: s + 'ToeBase' });
// vazn segmentlari: suyak → [boshi, oxiri]
const SEG = { Hips: ['Hips', 'Spine'], Spine: ['Spine', 'Spine1'], Spine1: ['Spine1', 'Spine2'], Spine2: ['Spine2', 'Neck'], Neck: ['Neck', 'Head'], Head: ['Head', 'HeadTop_End'] };
for (const s of ['Left', 'Right']) Object.assign(SEG, { [s + 'Arm']: [s + 'Arm', s + 'ForeArm'], [s + 'ForeArm']: [s + 'ForeArm', s + 'Hand'], [s + 'Hand']: [s + 'Hand', s + 'HandEnd'], [s + 'UpLeg']: [s + 'UpLeg', s + 'Leg'], [s + 'Leg']: [s + 'Leg', s + 'Foot'], [s + 'Foot']: [s + 'Foot', s + 'Toe_End'] });

const segDist = (p, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
// tana kengligi (yarim) balandlik bo'yicha — qo'l nuqtalarini tanadan ajratish uchun
const torsoHalf = y => y > 0.3 ? 0.17 - (y - 0.3) * 0.3 : y > 0 ? 0.165 : 0.16;
// skin — nuqta teri rangida (tekstura bo'yicha): bilak va kaftni sondan/shimdan ajratadi
function groups(p, skin) {
  if (p.y > 0.52) return p.y > 0.6 ? ['Head', 'Neck'] : ['Neck', 'Head', 'Spine2'];
  const side = p.x > 0 ? 'Left' : 'Right', ax = Math.abs(p.x);
  const dArm = Math.min(segDist(p, J[side + 'Arm'], J[side + 'ForeArm']), segDist(p, J[side + 'ForeArm'], J[side + 'Hand']), segDist(p, J[side + 'Hand'], J[side + 'HandEnd']));
  const armZone = p.y < 0.46 && p.y > -0.3 && (p.y < 0.17 ? skin && dArm < 0.09 && ax > 0.12 : ax > torsoHalf(p.y) - 0.012 && dArm < 0.075);
  if (armZone) return p.y > 0.36 ? [side + 'Arm', 'Spine2', side + 'ForeArm'] : [side + 'Arm', side + 'ForeArm', side + 'Hand'];
  if (p.y > 0.36 && ax > 0.12) return ['Spine2', side + 'Arm'];
  if (p.y < -0.16) return p.y > -0.3 ? ['Hips', side + 'UpLeg'] : [side + 'UpLeg', side + 'Leg', side + 'Foot'];
  return ['Hips', 'Spine', 'Spine1', 'Spine2'];
}

export async function loadPerson(url = 'models/person.glb') {
  const { root } = await loadGLBScene(url); root.updateMatrixWorld(true);
  // skelet
  const bones = {};
  const mk = n => { if (bones[n]) return bones[n]; const b = new THREE.Bone(); b.name = n; bones[n] = b; const par = PARENT[n]; if (par) { mk(par).add(b); b.position.copy(J[n]).sub(J[par]); } else b.position.copy(J[n]); return b; };
  for (const n of Object.keys(PARENT).concat('Hips')) mk(n);
  // barmoqlar (AvatarStudent qo'l holatini barmoq suyaklaridan hisoblaydi)
  for (const [s, k] of [['Left', 1], ['Right', -1]]) {
    const hand = bones[s + 'Hand'];
    ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'].forEach((f, fi) => {
      let par = hand; const off = V((fi === 0 ? 0.0 : -0.012 * (fi - 2.5)) * k, -0.07, fi === 0 ? 0.035 : 0.02 - fi * 0.006);
      for (let i = 1; i <= 4; i++) { const b = new THREE.Bone(); b.name = `${s}Hand${f}${i}`; b.position.copy(i === 1 ? off : V(0, -0.025, 0.004)); par.add(b); par = b; }
    });
  }
  const hips = bones.Hips, out = new THREE.Group(); out.add(hips); out.updateMatrixWorld(true);
  const list = []; hips.traverse(b => list.push(b));
  const idx = new Map(list.map((b, i) => [b.name, i]));
  const skeleton = new THREE.Skeleton(list);
  // har bir mesh → SkinnedMesh
  const p = new THREE.Vector3(), statics = new THREE.Group();
  root.traverse(o => {
    if (!o.isMesh) return;
    { const sm = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ map: o.material.map, color: 0xeeeeee })); sm.applyMatrix4(o.matrixWorld); sm.castShadow = true; statics.add(sm); }
    const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position, uv = g.attributes.uv, n = pos.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), part = new Uint8Array(n), ys = new Float32Array(n);
    let px = null, TW = 0, TH = 0;
    const img = o.material.map && o.material.map.image;
    if (img && uv) { TW = img.width; TH = img.height; const c = document.createElement('canvas'); c.width = TW; c.height = TH; const cx = c.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0); px = cx.getImageData(0, 0, TW, TH).data; }
    const isSkin = i => { if (!px) return false; const u = uv.getX(i), v = uv.getY(i), x = Math.min(TW - 1, Math.max(0, Math.floor((u - Math.floor(u)) * TW))), y = Math.min(TH - 1, Math.max(0, Math.floor((v - Math.floor(v)) * TH))), k = (y * TW + x) * 4, r = px[k], gg = px[k + 1], b = px[k + 2]; return r > 70 && r > gg + 8 && gg > b - 4 && r - b > 22 && r < 250; };
    for (let i = 0; i < n; i++) {
      p.fromBufferAttribute(pos, i);
      const cand = groups(p, p.y < 0.2 && p.y > -0.3 && isSkin(i)).map(b => [b, Math.max(0.004, segDist(p, J[SEG[b][0]], J[SEG[b][1]]))]);
      let w = cand.map(([b, d]) => [b, 1 / Math.pow(d, 4)]); w.sort((a, b) => b[1] - a[1]); w = w.slice(0, 3);
      const sum = w.reduce((s, x) => s + x[1], 0);
      w.forEach(([b, v], k) => { si[i * 4 + k] = idx.get(b); sw[i * 4 + k] = v / sum; });
      // qism belgisi: 1 — chap qo'l, 2 — o'ng qo'l, 0 — tana/oyoq/bosh
      part[i] = /Arm|Hand/.test(w[0][0]) ? (w[0][0].startsWith('Left') ? 1 : 2) : 0;
      ys[i] = p.y;
    }
    // qo'l bilan tana/son tegib turgan joydagi uchburchaklar (fotoskanda bir sirt) — qo'l harakatlanganda cho'zilmasin
    const src = g.index ? g.index.array : null, tri = src ? src.length : n, keep = [];
    for (let t = 0; t < tri; t += 3) {
      const a = src ? src[t] : t, b = src ? src[t + 1] : t + 1, c = src ? src[t + 2] : t + 2;
      if ((part[a] !== part[b] || part[b] !== part[c]) && Math.max(ys[a], ys[b], ys[c]) < 0.36) continue;
      keep.push(a, b, c);
    }
    g.setIndex(keep);
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    // fotoskan — yorug'lik teksturada «pishirilgan», shuning uchun yorug'liksiz material
    const mat = new THREE.MeshBasicMaterial({ map: o.material.map, color: 0xeeeeee, side: THREE.DoubleSide });
    const m = new THREE.SkinnedMesh(g, mat); m.frustumCulled = false; m.castShadow = true; out.add(m); m.bind(skeleton);
  });
  const byName = {}; out.traverse(o => { if (o.name) byName[o.name] = o; });
  return { root: out, byName, statics };   // statics — skeletsiz asl nusxa (qimirlamaydigan o'qituvchi uchun)
}
