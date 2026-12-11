// VR laboratoriya: models/student/model.glb dagi talaba modeli uchun avtomatik skelet (rig) va animatsiya.
// Model skeletsiz (bitta mesh) bo'lgani uchun suyaklar tana nuqtalariga joylanadi va har bir nuqtaning
// suyaklarga «vazni» masofa bo'yicha hisoblanadi (avto-riglash). So'ng: yurish, egilish, ikki bo'g'imli IK bilan qo'l uzatish.
import * as THREE from 'three';
import { loadGLB } from './glb.js';

const BACKPACK_Z = -0.12;
const SCALE = 0.86;            // model 1.9 birlik → 1.63 m
const FOOT = 0.95;             // model oyoq tagi y = −0.95
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// bo'g'imlar (model koordinatalari: y — yuqori, z — oldinga)
const J = {
  hips: V(-0.01, 0.02, 0), spine: V(-0.01, 0.2, 0), chest: V(-0.015, 0.42, -0.01), neck: V(-0.02, 0.58, 0.01), head: V(-0.025, 0.67, 0.02), headTop: V(-0.025, 0.95, 0.02),
  shoR: V(-0.15, 0.5, -0.01), elbR: V(-0.19, 0.23, 0.0), wriR: V(-0.12, 0.27, 0.27), endR: V(-0.08, 0.3, 0.42),
  shoL: V(0.12, 0.5, -0.01), elbL: V(0.15, 0.21, 0.0), wriL: V(0.15, 0.33, 0.27), endL: V(0.19, 0.4, 0.4),
  hipR: V(-0.08, -0.03, 0), kneR: V(-0.085, -0.46, 0.03), ankR: V(-0.09, -0.86, -0.01), toeR: V(-0.09, -0.93, 0.12),
  hipL: V(0.06, -0.03, 0), kneL: V(0.065, -0.46, 0.03), ankL: V(0.07, -0.86, -0.01), toeL: V(0.08, -0.93, 0.12)
};
// suyaklar: [nomi, boshlanish bo'g'imi, ota]
const BONES = [
  ['hips', 'hips', null], ['spine', 'spine', 'hips'], ['chest', 'chest', 'spine'], ['neck', 'neck', 'chest'], ['head', 'head', 'neck'],
  ['upR', 'shoR', 'chest'], ['foR', 'elbR', 'upR'], ['haR', 'wriR', 'foR'],
  ['upL', 'shoL', 'chest'], ['foL', 'elbL', 'upL'], ['haL', 'wriL', 'foL'],
  ['thR', 'hipR', 'hips'], ['shR', 'kneR', 'thR'], ['ftR', 'ankR', 'shR'],
  ['thL', 'hipL', 'hips'], ['shL', 'kneL', 'thL'], ['ftL', 'ankL', 'shL']
];
// segmentlar (vazn hisoblash uchun): suyak → [a, b]
const SEG = { hips: ['hips', 'spine'], spine: ['spine', 'chest'], chest: ['chest', 'neck'], neck: ['neck', 'head'], head: ['head', 'headTop'], upR: ['shoR', 'elbR'], foR: ['elbR', 'wriR'], haR: ['wriR', 'endR'], upL: ['shoL', 'elbL'], foL: ['elbL', 'wriL'], haL: ['wriL', 'endL'], thR: ['hipR', 'kneR'], shR: ['kneR', 'ankR'], ftR: ['ankR', 'toeR'], thL: ['hipL', 'kneL'], shL: ['kneL', 'ankL'], ftL: ['ankL', 'toeL'] };

function segDist(p, a, b) { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, t)); }

// nuqta qaysi tana qismiga tegishli — nomzod suyaklar
function candidates(p) {
  const cx = -0.01, R = p.x < cx;
  // ryukzak (orqada) — doim tanaga
  if (p.z < -0.12 && p.y > -0.15) return p.y > 0.3 ? ['chest', 'spine'] : ['spine', 'hips'];
  if (p.y < -0.02) { const s = R ? 'R' : 'L'; return p.y > -0.14 ? ['hips', 'th' + s] : ['th' + s, 'sh' + s, 'ft' + s]; }
  // qo'llar: qaysi qo'l segmentiga yaqin bo'lsa (tana o'zagidan tashqarida)
  let best = null, bd = 1;
  for (const s of ['R', 'L']) { const d = Math.min(segDist(p, J['sho' + s], J['elb' + s]), segDist(p, J['elb' + s], J['wri' + s]), segDist(p, J['wri' + s], J['end' + s])); if (d < bd) { bd = d; best = s; } }
  const ax = Math.abs(p.x - cx), core = p.z < 0.085 && p.y < 0.5 && (ax < 0.1 || (p.y > 0.2 && ax < 0.138));
  if (p.y > 0.1 && p.y < 0.56 && !core && bd < 0.07) return p.y > 0.44 ? ['chest', 'up' + best] : ['up' + best, 'fo' + best, 'ha' + best];
  if (p.y > 0.55) return p.y > 0.66 ? ['head', 'neck'] : ['neck', 'head', 'chest'];
  return ['hips', 'spine', 'chest'];
}

export class RiggedStudent {
  constructor(scene) { this.scene = scene; this.root = new THREE.Group(); scene.add(this.root); this.ready = false; this.t = 0; }

  async load(url, onProgress) {
    const [src] = await loadGLB(url, onProgress);
    const geo = src.geometry;
    geo.computeVertexNormals && !geo.attributes.normal && geo.computeVertexNormals();
    // --- skelet ---
    const bones = {}, list = [];
    for (const [name, joint, parent] of BONES) {
      const b = new THREE.Bone(); b.name = name;
      const pj = parent ? J[BONES.find(x => x[0] === parent)[1]] : V(0, 0, 0);
      b.position.copy(J[joint]).sub(pj);
      if (parent) bones[parent].add(b);
      bones[name] = b; list.push(b);
    }
    this.bones = bones;
    // --- vaznlar (har nuqta uchun 2 ta eng yaqin suyak) ---
    const pos = geo.attributes.position, n = pos.count;
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), idx = Object.fromEntries(list.map((b, i) => [b.name, i]));
    const p = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      p.fromBufferAttribute(pos, i);
      const cand = candidates(p);
      const ds = cand.map(c => [c, segDist(p, J[SEG[c][0]], J[SEG[c][1]])]).sort((a, b) => a[1] - b[1]).slice(0, 2);
      const w = ds.map(([, d]) => 1 / Math.pow(d + 0.02, 3)); const s = w[0] + (w[1] || 0);
      si[i * 4] = idx[ds[0][0]]; sw[i * 4] = w[0] / s;
      if (ds[1]) { si[i * 4 + 1] = idx[ds[1][0]]; sw[i * 4 + 1] = w[1] / s; }
    }
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const mat = src.material; mat.emissive.setRGB(0, 0, 0); mat.emissiveMap = null; mat.metalness = 0; mat.roughness = 0.85; mat.metalnessMap = null; mat.side = THREE.DoubleSide;
    const mesh = this.mesh = new THREE.SkinnedMesh(geo, mat);
    mesh.add(bones.hips);
    mesh.bind(new THREE.Skeleton(list));
    mesh.castShadow = true; mesh.frustumCulled = false;
    mesh.scale.setScalar(SCALE); mesh.position.y = FOOT * SCALE;
    this.root.add(mesh);
    // VR ko'zoynak va ryukzak olib tashlandi: ryukzak uchburchaklari indeksdan chiqariladi
    // (ryukzak kesish o'chirildi — endi boshqa model ishlatiladi)
    // IK ma'lumotlari
    this.arms = {};
    for (const s of ['R', 'L']) {
      const S = J['sho' + s], E = J['elb' + s], W = J['wri' + s];
      this.arms[s] = { s, L1: S.distanceTo(E), L2: E.distanceTo(W), dU: E.clone().sub(S).normalize(), dF: W.clone().sub(E).normalize(), target: null, cur: null, weight: 0, wCur: 0, grip: 0 };
    }
    this.legs = { R: { th: bones.thR, sh: bones.shR, ft: bones.ftR }, L: { th: bones.thL, sh: bones.shL, ft: bones.ftL } };
    this.walk = { phase: 0, speed: 0 };
    this.lean = 0; this.leanCur = 0; this.look = null;
    this.ready = true;
    return this;
  }
  dropBackpack(geo) {
    const pos = geo.attributes.position, I = geo.index; if (!I) return;
    const a = I.array, keep = [], p = new THREE.Vector3(), c = new THREE.Vector3();
    for (let k = 0; k < a.length; k += 3) {
      c.set(0, 0, 0); for (let j = 0; j < 3; j++) c.add(p.fromBufferAttribute(pos, a[k + j])); c.multiplyScalar(1 / 3);
      if (c.z < BACKPACK_Z && c.y > -0.12 && c.y < 0.62 && Math.abs(c.x) < 0.24) continue;
      keep.push(a[k], a[k + 1], a[k + 2]);
    }
    geo.setIndex(keep);
  }
  addHeadset() {
    const hs = new THREE.Group(); const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, ...o });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.1, 0.095), std(0xf2f3f5)); body.castShadow = true; hs.add(body);
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.08, 0.006), std(0x0d0e10, { roughness: 0.12, metalness: 0.3 })); face.position.z = 0.049; hs.add(face);
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.005, 12), std(0x2a2b2e)); c.rotation.x = Math.PI / 2; c.position.set(s * 0.05, 0.022, 0.052); hs.add(c); }
    this.hsLed = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x3b82f6, emissiveIntensity: 2 })); this.hsLed.position.set(0.068, -0.03, 0.052); hs.add(this.hsLed);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 8, 40), std(0x2b2d31)); strap.rotation.x = Math.PI / 2; strap.scale.set(0.95, 1.2, 1); strap.position.set(0, 0.01, -0.075); hs.add(strap);
    const top = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 8, 30, Math.PI), std(0x2b2d31)); top.rotation.y = Math.PI / 2; top.position.set(0, 0.0, -0.07); hs.add(top);
    // bosh suyagiga biriktirish (model birliklarida: ko'z balandligi ≈ 0.78, yuz oldi ≈ z 0.1)
    hs.position.set(-0.005, 0.765 - J.head.y, 0.075); hs.scale.setScalar(1 / SCALE * 0.98);
    this.bones.head.add(hs); this.headset = hs;
  }

  // ---- dunyo ↔ model koordinatalari ----
  toModel(w) { this.mesh.updateMatrixWorld(true); return this.mesh.worldToLocal(w.clone()); }
  boneModelPos(b) { const m = new THREE.Matrix4().copy(this.mesh.matrixWorld).invert().multiply(b.matrixWorld); return new THREE.Vector3().setFromMatrixPosition(m); }
  boneModelQuat(b) { const q = new THREE.Quaternion(); let o = b; const chain = []; while (o && o !== this.mesh) { chain.unshift(o); o = o.parent; } for (const c of chain) q.multiply(c.quaternion); return q; }
  worldPos() { return this.root.position; }
  handWorld(s) { this.mesh.updateMatrixWorld(true); const b = this.bones['ha' + s]; const tip = J['end' + s].clone().sub(J['wri' + s]).multiplyScalar(0.65); return tip.applyMatrix4(b.matrixWorld); }

  // qo'l nishoni (dunyo koordinatasida) — null bo'lsa qo'l tabiiy holatiga qaytadi
  reach(s, world, grip = 0) { const a = this.arms[s]; a.target = world ? world.clone() : null; a.weight = world ? 1 : 0; a.grip = grip; }
  lookAt(world) { this.look = world ? world.clone() : null; }

  solveArm(a, dt) {
    const B = this.bones, up = B['up' + a.s], fo = B['fo' + a.s], ha = B['ha' + a.s];
    a.wCur += (a.weight - a.wCur) * Math.min(1, dt * 5);
    up.quaternion.identity(); fo.quaternion.identity(); ha.quaternion.identity();
    if (a.wCur < 0.01 || !a.target) {
      // yurganda qo'llar tebranadi
      const sw = Math.sin(this.walk.phase + (a.s === 'R' ? 0 : Math.PI)) * 0.35 * this.walk.speed;
      up.rotation.x = sw; return;
    }
    if (!a.cur) a.cur = a.target.clone(); a.cur.lerp(a.target, 1 - Math.exp(-dt * 8));
    this.mesh.updateMatrixWorld(true);
    // yelka model fazosida (tana egilishi hisobga olinadi)
    const S = this.boneModelPos(up), T = this.toModel(a.cur);
    // bilak nishoni: barmoqlar nishonga tegishi uchun kaft uzunligicha orqaga
    const L1 = a.L1, L2 = a.L2, d = T.clone().sub(S); let D = d.length();
    if (D > L1 + L2 - 0.004) { d.setLength(L1 + L2 - 0.004); D = L1 + L2 - 0.004; }
    if (D < Math.abs(L1 - L2) + 0.02) { d.setLength(Math.abs(L1 - L2) + 0.02); D = d.length(); }
    const dir = d.clone().normalize();
    const pole = V(a.s === 'R' ? -0.6 : 0.6, -0.7, -0.35).normalize();
    const nrm = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
    const cosA = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const E = S.clone().addScaledVector(dir, L1 * cosA).addScaledVector(nrm, L1 * sinA), W = S.clone().add(d);
    const qParent = this.boneModelQuat(up.parent);
    // yelka burilishi cheklanadi (qo'ltiq ostidagi teri cho'zilmasligi uchun), qolganini bilak bajaradi
    let qU = new THREE.Quaternion().setFromUnitVectors(a.dU, E.clone().sub(S).normalize());
    const ang = 2 * Math.acos(Math.min(1, Math.abs(qU.w))), MAXU = a.s === 'R' ? 0.95 : 0.4;
    if (ang > MAXU) qU = new THREE.Quaternion().slerp(qU, MAXU / ang);
    const E2 = S.clone().add(a.dU.clone().multiplyScalar(L1).applyQuaternion(qU));
    const qF = new THREE.Quaternion().setFromUnitVectors(a.dF, W.clone().sub(E2).normalize());
    // tabiiy holat bilan aralashtirish (silliq kirish/chiqish)
    const lu = qParent.clone().invert().multiply(qU), lf = qU.clone().invert().multiply(qF);
    up.quaternion.slerp(lu, a.wCur); fo.quaternion.slerp(lf, a.wCur);
    // kaft: pastga egilgan, ushlaganda ko'proq bukiladi
    ha.rotation.x = (0.35 + a.grip * 0.35) * a.wCur;
  }

  update(dt) {
    if (!this.ready) return;
    this.t += dt;
    const B = this.bones, w = this.walk;
    // yurish sikli: son, tizza, oyoq panjasi; tana chayqalishi
    if (w.speed > 0.01) w.phase += dt * 7.2 * Math.max(0.4, w.speed);
    // egilish asosan son bo'g'imida bo'ladi: tos oldinga, oyoqlar esa tik qoladi
    this.leanCur += (this.lean - this.leanCur) * Math.min(1, dt * 3);
    const Ln = this.leanCur;
    for (const [s, off] of [['R', 0], ['L', Math.PI]]) {
      const L = this.legs[s], ph = w.phase + off, k = w.speed;
      L.th.rotation.set(-Math.sin(ph) * 0.42 * k - Ln * 0.55 - Ln * 0.12, 0, 0);
      L.sh.rotation.set(Math.max(0, Math.sin(ph + 1.3)) * 0.75 * k + 0.02 + Ln * 0.22, 0, 0);
      L.ft.rotation.set(-Math.max(0, -Math.sin(ph + 0.6)) * 0.25 * k - Ln * 0.1, 0, 0);
    }
    const bob = Math.abs(Math.sin(w.phase)) * 0.025 * w.speed;
    this.mesh.position.y = FOOT * SCALE + bob - 0.012 * w.speed - Ln * 0.02;
    B.hips.rotation.set(Ln * 0.55, 0, Math.sin(w.phase) * 0.04 * w.speed);
    B.spine.rotation.set(Ln * 0.25 + Math.sin(this.t * 1.5) * 0.008, Math.sin(w.phase) * 0.06 * w.speed, 0);
    B.chest.rotation.set(Ln * 0.2, 0, 0);
    // bosh — qarash nuqtasiga
    B.neck.quaternion.identity(); B.head.quaternion.identity();
    if (this.look) {
      this.mesh.updateMatrixWorld(true);
      const H = this.boneModelPos(B.head).add(V(0, 0.1, 0)), T = this.toModel(this.look), dir = T.sub(H).normalize();
      const qp = this.boneModelQuat(B.neck);
      const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), dir);
      const lq = qp.clone().invert().multiply(q);
      const e = new THREE.Euler().setFromQuaternion(lq, 'YXZ'); e.x = Math.max(-0.5, Math.min(0.7, e.x)); e.y = Math.max(-0.9, Math.min(0.9, e.y)); e.z = 0;
      this.headE = this.headE || new THREE.Euler(); this.headE.x += (e.x - this.headE.x) * Math.min(1, dt * 5); this.headE.y += (e.y - this.headE.y) * Math.min(1, dt * 5);
      B.head.rotation.set(this.headE.x * 0.7, this.headE.y * 0.6, 0, 'YXZ'); B.neck.rotation.set(this.headE.x * 0.3, this.headE.y * 0.4, 0, 'YXZ');
    }
    for (const a of Object.values(this.arms)) this.solveArm(a, dt);
    if (this.hsLed) this.hsLed.material.emissiveIntensity = 1.5 + Math.sin(this.t * 3) * 0.8;
  }
  eyeWorld() { this.mesh.updateMatrixWorld(true); return V(0, 0.79 - J.head.y, 0.12).applyMatrix4(this.bones.head.matrixWorld); }
}
