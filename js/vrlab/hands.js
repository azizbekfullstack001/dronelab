// Birinchi shaxs qo'llari: WebXR «generic-hand» skinli modeli (models/hands/*.glb, 25 ta bo'g'im).
// Barmoqlar haqiqiy suyaklar orqali bukiladi (to'g'ri kinematika): bo'shashgan, mushtlab ushlash,
// chimdib ushlash, ko'rsatkich barmoq bilan bosish, kaft ochiq, yozish.
import * as THREE from 'three';
import { loadGLBScene } from './glb.js';

const FING = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
const SEGS = f => f === 'thumb' ? ['metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip'] : ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'];
// har bir barmoq uchun bukilish (0 — tekis, 1 — to'liq bukilgan)
export const POSES = {
  relax: [0.2, 0.25, 0.32, 0.4, 0.48],
  grip: [0.8, 0.95, 1, 1, 1],
  pinch: [0.75, 0.55, 0.62, 0.75, 0.85],
  point: [0.7, 0, 0.95, 1, 1],
  flat: [0, 0, 0, 0.02, 0.05],
  type: [0.3, 0.35, 0.42, 0.5, 0.55],
};
const ANG = [0, 1.2, 1.45, 0.95, 0];            // bo'g'imlar bo'yicha maksimal burchak (rad)
const ANG_T = [0.35, 0.75, 1.0, 0];             // bosh barmoq
const _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), _v = new THREE.Vector3(), _q = new THREE.Quaternion();

export class Hand {
  constructor(side) {
    this.side = side; this.root = new THREE.Group(); this.root.visible = false;
    this.curl = POSES.relax.slice(); this.pose = 'relax';
    this.goal = null;          // { pt: Vector3 (dunyo), key: 'tip'|'palm'|'grip'|'pinch', quat } yoki null (kamera yonida)
    this.ready = false;
  }
  async load(url, skin = 0xe2b08f, sleeve = 0x3b5b8a) {
    const { root, byName } = await loadGLBScene(url);
    const inner = new THREE.Group(); inner.add(root); root.updateMatrixWorld(true);
    // qo'l ildizining koordinatalari = bilak bo'g'imi koordinatalari (−Z barmoqlar tomon, +Y kaft orqasi)
    inner.matrix.copy(byName.wrist.matrixWorld).invert(); inner.matrixAutoUpdate = false; this.inner = inner;
    this.root.add(inner);
    root.traverse(o => { if (o.isSkinnedMesh) { o.material = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.55, metalness: 0 }); o.castShadow = true; o.frustumCulled = false; } });
    this.chains = FING.map(f => SEGS(f).map(s => { const b = byName[`${f}-${s}`]; return { b, rest: b.matrix.clone(), cur: b.matrix.clone() }; }));
    this.wrist = byName.wrist.matrix.clone();
    // yeng (bilak) — qo'l havoda «suzib» qolmasligi uchun
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.035, 0.34, 20, 1, true), new THREE.MeshStandardMaterial({ color: sleeve, roughness: 0.85, side: THREE.DoubleSide }));
    sl.castShadow = true; this.root.add(sl);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.029, 0.05, 20), new THREE.MeshStandardMaterial({ color: skin, roughness: 0.55 }));
    this.root.add(cuff); this.sleeve = sl; this.cuff = cuff; this.aimArm(new THREE.Vector3(0, 0, 1));
    this.ready = true; this.apply();
    return this;
  }
  setPose(name) { this.pose = name; }
  // bilak (yeng) qo'ldan yelka tomonga yo'naladi
  aimArm(dir) { const q = _q.setFromUnitVectors(_v.set(0, 1, 0), dir); this.sleeve.quaternion.copy(q); this.cuff.quaternion.copy(q); this.sleeve.position.copy(dir).multiplyScalar(0.19).y -= 0.004; this.cuff.position.copy(dir).multiplyScalar(0.03).y -= 0.004; }
  // barmoq bo'g'imlarini bukish: N_k = N_{k−1} · (Rest_{k−1}⁻¹ · Rest_k) · Rx(−θ_k)
  apply() {
    this.chains.forEach((ch, fi) => {
      const c = this.curl[fi], A = fi === 0 ? ANG_T : ANG;
      for (let k = 0; k < ch.length; k++) {
        const J = ch[k];
        if (k === 0) J.cur.copy(J.rest); else J.cur.copy(ch[k - 1].cur).multiply(_m.copy(ch[k - 1].rest).invert().multiply(J.rest));
        const a = c * A[k]; if (a) J.cur.multiply(_r.makeRotationX(-a));
        if (fi === 0 && k === 0) J.cur.multiply(_r.makeRotationY((this.side === 'R' ? -1 : 1) * c * 0.35));
        J.cur.decompose(J.b.position, J.b.quaternion, J.b.scale);
      }
    });
  }
  // bo'g'im nuqtasi qo'l ildizi koordinatalarida (joriy bukilishda)
  local(key) {
    const P = (fi, k) => _v.setFromMatrixPosition(this.chains[fi][k].cur).applyMatrix4(this.inner.matrix).clone();
    if (key === 'tip') return P(1, 4);
    if (key === 'thumb') return P(0, 3);
    const palm = P(2, 1).multiplyScalar(0.55).add(new THREE.Vector3(0, -0.022, 0));
    if (key === 'palm') return palm;
    if (key === 'grip') return palm.add(new THREE.Vector3(0, -0.028, -0.012));
    if (key === 'pinch') return P(1, 4).add(P(0, 3)).multiplyScalar(0.5);
    return new THREE.Vector3();
  }
  world(key) { return this.local(key).applyQuaternion(this.root.quaternion).add(this.root.position); }
  // mushtdagi ushlash nuqtasi va o'qlar (dunyo): finger — bilakdan barmoqlar tomon, axis — jimjiloqdan ko'rsatkich tomon, palm — kaft normali
  gripFrame() {
    const P = (fi, k) => _v.setFromMatrixPosition(this.chains[fi][k].cur).applyMatrix4(this.inner.matrix).clone().applyQuaternion(this.root.quaternion).add(this.root.position);
    const W = this.root.position.clone(), M = P(2, 1), I = P(1, 1), K = P(4, 1), T = P(0, 2);
    const finger = M.clone().sub(W).normalize(), axis = I.clone().sub(K); axis.addScaledVector(finger, -axis.dot(finger)).normalize();
    const palm = new THREE.Vector3().crossVectors(finger, axis).normalize(); if (T.clone().sub(I.clone().add(K).multiplyScalar(0.5)).dot(palm) < 0) palm.negate();
    return { pos: this.world('grip'), finger, axis, palm };
  }
  // dt — kadr vaqti; restPos/restQuat — kamera yonidagi dam olish holati
  update(dt, restPos, restQuat, shoulder) {
    if (!this.ready) return;
    const tp = POSES[this.pose], k = 1 - Math.exp(-dt * 12);
    for (let i = 0; i < 5; i++) this.curl[i] += (tp[i] - this.curl[i]) * k;
    this.apply();
    let pos = restPos, quat = restQuat;
    if (this.goal) { quat = this.goal.quat; pos = this.goal.pt.clone().sub(this.local(this.goal.key).applyQuaternion(quat)); }
    const kk = this.snap ? 1 : 1 - Math.exp(-dt * (this.goal ? 14 : 18)); this.snap = false;
    this.root.position.lerp(pos, kk); this.root.quaternion.slerp(quat, kk);
    if (shoulder) { this.root.updateMatrixWorld(); const d = this.root.worldToLocal(shoulder.clone()).normalize(); this.aimArm(d); }
  }
}
