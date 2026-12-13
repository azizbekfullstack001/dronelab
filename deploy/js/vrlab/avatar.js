// Talaba: professional skeletli model (models/student/avatar.glb — Ready Player Me, three.js misollaridan).
// 67 suyak: umurtqa, bo'yin, qo'llar, har bir barmoq (3 bo'g'im), oyoqlar. Harakat dunyo fazosidagi burilishlar bilan:
//  • yurish — son/tizza/to'piq va qo'llar tebranishi, • egilish — umurtqa bo'ylab taqsimlangan,
//  • qo'l IK — yelka→tirsak→bilak (ikki bo'g'imli analitik), • barmoqlar — kaft tomonga bukiladi (ushlash),
//  • bosh — nishonga qaraydi (cheklov bilan).
// API eski RiggedStudent bilan bir xil: load, reach, lookAt, walk, lean, update, handWorld, eyeWorld, bones.head, root.
import * as THREE from 'three';
import { loadGLBScene } from './glb.js';

const HEIGHT = 1.68;
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const wp = (o, out = new THREE.Vector3()) => o.getWorldPosition(out);
// suyakni dunyo o'qi atrofida burish (ota-ona bo'g'imlari hisobga olinadi)
function rotWorld(b, axis, ang) {
  if (!ang) return;
  b.parent.getWorldQuaternion(_q2);
  const wq = _q2.clone().multiply(b.quaternion);
  wq.premultiply(_q.setFromAxisAngle(axis, ang));
  b.quaternion.copy(_q2.invert().multiply(wq)); b.updateMatrixWorld(true);
}
// suyakni (b → c yo'nalishi) dunyo yo'nalishi dir ga burish; k — qancha qismi
function aim(b, c, dir, k = 1) {
  const cur = wp(c).sub(wp(b)).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(cur, dir.clone().normalize());
  if (k < 1) q.slerp(new THREE.Quaternion(), 1 - k);
  b.parent.getWorldQuaternion(_q2);
  const wq = _q2.clone().multiply(b.quaternion).premultiply(q);
  b.quaternion.copy(_q2.invert().multiply(wq)); b.updateMatrixWorld(true);
}

export class AvatarStudent {
  constructor(scene) { this.scene = scene; this.root = new THREE.Group(); scene.add(this.root); this.ready = false; this.t = 0; this.headset = null; }
  async load(url, onProgress) { return this.loadFrom(await loadGLBScene(url), onProgress); }
  // tayyor sahna (masalan, avto-riglangan model): { root, byName }
  loadFrom({ root, byName: raw }, onProgress) {
    // Mixamo modellarida suyak nomlari 'mixamorig:Hips' ko'rinishida — prefiks olib tashlanadi
    const byName = {}; for (const [k, o] of Object.entries(raw)) byName[k.replace(/^mixamorig\d*[:_]?/i, '')] = o;
    if (onProgress) onProgress(1);
    for (const n of ['Wolf3D_Beard', 'Wolf3D_Headwear']) if (byName[n]) byName[n].visible = false;
    root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; if (o.material) { o.material.metalness = 0; } } });
    // balandlikni moslash
    root.updateMatrixWorld(true);
    const top = wp(byName.HeadTop_End).y, foot = Math.min(wp(byName.LeftToe_End).y, wp(byName.LeftFoot).y - 0.08);
    const s = HEIGHT / (top - foot); root.scale.setScalar(s); root.position.y = -foot * s; this.baseY = root.position.y;
    this.root.add(root); this.model = root;
    const B = n => byName[n];
    this.bones = { hips: B('Hips'), spine: B('Spine'), spine1: B('Spine1'), spine2: B('Spine2'), neck: B('Neck'), head: B('Head'), headTop: B('HeadTop_End') };
    for (const s of ['Left', 'Right']) {
      const k = s[0] === 'L' ? 'L' : 'R';
      Object.assign(this.bones, { ['sh' + k]: B(s + 'Shoulder'), ['up' + k]: B(s + 'Arm'), ['fo' + k]: B(s + 'ForeArm'), ['ha' + k]: B(s + 'Hand'), ['th' + k]: B(s + 'UpLeg'), ['kn' + k]: B(s + 'Leg'), ['ft' + k]: B(s + 'Foot'), ['toe' + k]: B(s + 'ToeBase') });
      this['fing' + k] = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'].map(f => [1, 2, 3, 4].map(i => B(`${s}Hand${f}${i}`)));
    }
    this.all = []; root.traverse(o => { if (o.isBone) this.all.push(o); });
    this.rest = this.all.map(b => b.quaternion.clone());
    this.arms = { R: { target: null, cur: null, w: 0, grip: 0, gripCur: 0 }, L: { target: null, cur: null, w: 0, grip: 0, gripCur: 0 } };
    this.walk = { phase: 0, speed: 0 }; this.sit = 0; this.lean = 0; this.leanCur = 0; this.look = null; this.lookCur = new THREE.Vector3(0, 0, 1);
    this.ready = true; this.update(0);
    return this;
  }
  reach(side, p, grip = 0) { const a = this.arms[side]; a.target = p ? p.clone() : null; a.grip = grip; }
  lookAt(p) { this.look = p ? p.clone() : null; }
  handWorld(s) { const f = this['fing' + s]; return wp(f[2][0]).add(wp(f[0][1])).multiplyScalar(0.5).add(wp(this.bones['ha' + s])).multiplyScalar(0.5).add(new THREE.Vector3(0, -0.02, 0)); }
  eyeWorld() { return wp(this.bones.head).add(new THREE.Vector3(0, 0.08, 0).add(this.fwd().multiplyScalar(0.09))); }
  fwd() { return new THREE.Vector3(0, 0, 1).applyQuaternion(this.root.quaternion); }
  right() { return new THREE.Vector3(-1, 0, 0).applyQuaternion(this.root.quaternion); }
  update(dt) {
    if (!this.ready) return;
    this.t += dt;
    this.all.forEach((b, i) => b.quaternion.copy(this.rest[i]));
    this.root.updateMatrixWorld(true);
    const B = this.bones, F = this.fwd(), Rt = this.right(), up = new THREE.Vector3(0, 1, 0);
    const W = this.walk, sp = W.speed;
    // qadam fazasi bosib o'tilgan masofaga bog'liq (oyoq polda sirpanmaydi): bir to'liq sikl (2 qadam) ≈ 1.3 m
    if (W.adv != null) { W.phase += W.adv * (2 * Math.PI / (W.gait2 ? Math.max(0.6, 3.2 * Math.sin(W.amp || 0.42)) : (W.stride || 1.3))); W.adv = null; } else W.phase += dt * sp * 6.2;
    const ph = W.phase, sw = Math.sin(ph) * sp, k1 = Math.max(0, Math.sin(ph)) * sp, k2 = Math.max(0, -Math.sin(ph)) * sp;
    this.leanCur += (this.lean - this.leanCur) * Math.min(1, dt * 4);
    const L = this.leanCur;
    // --- qo'llarni dam olish holatiga tushirish (T-pozadan) ---
    for (const s of this.keepArmRest ? [] : ['R', 'L']) {
      const side = s === 'R' ? Rt.clone() : Rt.clone().negate();
      aim(B['up' + s], B['fo' + s], new THREE.Vector3(0, -1, 0).add(side.clone().multiplyScalar(0.12)).add(F.clone().multiplyScalar(0.04)));
      aim(B['fo' + s], B['ha' + s], new THREE.Vector3(0, -1, 0).add(F.clone().multiplyScalar(0.18)).add(side.clone().multiplyScalar(0.03)));
    }
    // --- oyoqlar: yurish ---
    let drop = Math.abs(Math.sin(ph)) * 0.028 * Math.min(1, sp);
    if (W.gait2) {
      // haqiqiy yurish fazalari: son sinusoida bo'yicha oldinga/orqaga (+ — oldinga); tayanch oyoq to'g'ri,
      // oldinga chiqayotgan (havodagi) oyoq tizzadan bukiladi; tana — oyoq polda qoladigan balandlikka tushadi
      const A = (W.amp || 0.42) * Math.min(1, sp), s1 = Math.sin(ph), c1 = Math.cos(ph);
      const swR = Math.pow(Math.max(0, c1), 1.4) * Math.min(1, sp), swL = Math.pow(Math.max(0, -c1), 1.4) * Math.min(1, sp);
      rotWorld(B.thR, Rt, A * s1 + 0.12 * swR); rotWorld(B.thL, Rt, -A * s1 + 0.12 * swL);
      rotWorld(B.knR, Rt, -1.0 * swR - 0.04 * sp); rotWorld(B.knL, Rt, -1.0 * swL - 0.04 * sp);
      rotWorld(B.ftR, Rt, 0.25 * swR - 0.1 * Math.max(0, -s1) * sp); rotWorld(B.ftL, Rt, 0.25 * swL - 0.1 * Math.max(0, s1) * sp);
      rotWorld(B.hips, up, -s1 * 0.07 * sp); rotWorld(B.spine1, up, s1 * 0.1 * sp);               // tos va yelka qarama-qarshi buriladi
      drop = 0.8 * (1 - Math.cos(A * Math.abs(s1))) + 0.006 * Math.abs(c1) * sp;
    } else {
      rotWorld(B.thR, Rt, -sw * (W.amp || 0.45) - 0.05 * sp); rotWorld(B.thL, Rt, sw * (W.amp || 0.45) - 0.05 * sp);
      rotWorld(B.knR, Rt, -(k2 * 0.85 + 0.08 * sp)); rotWorld(B.knL, Rt, -(k1 * 0.85 + 0.08 * sp));
      rotWorld(B.ftR, Rt, -k2 * 0.25); rotWorld(B.ftL, Rt, -k1 * 0.25);
    }
    const Ai = Math.max(0, Math.min(1, this.air || 0));
    if (Ai > 0) { rotWorld(B.thR, Rt, 0.75 * Ai); rotWorld(B.thL, Rt, 0.55 * Ai); rotWorld(B.knR, Rt, -1.2 * Ai); rotWorld(B.knL, Rt, -1.0 * Ai); }   // sakrashda oyoqlar yig'iladi
    const St = Math.max(0, Math.min(1, this.sit || 0));
    if (St > 0) {
      rotWorld(B.thR, Rt, 1.5 * St); rotWorld(B.thL, Rt, 1.5 * St);
      rotWorld(B.knR, Rt, -1.55 * St); rotWorld(B.knL, Rt, -1.55 * St);
      rotWorld(B.ftR, Rt, -0.05 * St); rotWorld(B.ftL, Rt, -0.05 * St);
    }
    this.model.position.y = this.baseY - (this.sitDrop ?? 0.2) * St - drop;   // qadamdagi ko'tarilish-tushish
    // --- tana: egilish (sondan) va yurishdagi chayqalish ---
    rotWorld(B.hips, Rt, -L * 0.55); rotWorld(B.thR, Rt, L * 0.55); rotWorld(B.thL, Rt, L * 0.55);
    rotWorld(B.spine, Rt, -L * 0.25); rotWorld(B.spine1, Rt, -L * 0.15); rotWorld(B.spine2, Rt, -L * 0.1);
    rotWorld(B.spine, up, sw * 0.08);
    // tik turganda oyoq tovonlari polda bo'lishi uchun egilishda tosni orqaga surish
    this.model.position.z = 0;
    // --- qo'llar: yurishda tebranish yoki IK ---
    for (const s of ['R', 'L']) {
      const a = this.arms[s];
      a.w += ((a.target ? 1 : 0) - a.w) * Math.min(1, dt * 6);
      if (a.target) a.cur = a.cur ? a.cur.lerp(a.target, Math.min(1, dt * 9)) : a.target.clone();
      if (a.w < 0.01 || !a.cur) { rotWorld(B['up' + s], Rt, (s === 'R' ? 1 : -1) * sw * (this.armSwing ?? 0.35)); a.cur = a.w < 0.01 ? null : a.cur; }
      else this.solveArm(s, a.cur, a.w);
      a.gripCur += (a.grip - a.gripCur) * Math.min(1, dt * 10);
      this.curl(s, 0.22 + a.gripCur * 0.75);
    }
    // --- bosh: qarash ---
    if (this.look) {
      const hp = wp(B.head), d = this.look.clone().sub(hp).normalize();
      const f = F.clone(); const ang = f.angleTo(d); if (ang > 1.1) d.lerp(f, 1 - 1.1 / ang).normalize();
      this.lookCur.lerp(d, Math.min(1, dt * 5)).normalize();
    } else this.lookCur.lerp(F, Math.min(1, dt * 4)).normalize();
    const headF = () => wp(B.headTop).sub(wp(B.head)).normalize();
    // bosh oldinga qaragan yo'nalish: bosh tepasiga perpendikulyar — burilishni bo'yin va bosh o'rtasida taqsimlaymiz
    const cur = new THREE.Vector3().copy(F).applyAxisAngle(Rt, 0).projectOnPlane(headF()).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(cur, this.lookCur);
    const half = new THREE.Quaternion().slerp(q, 0.5);
    for (const b of [B.neck, B.head]) { b.parent.getWorldQuaternion(_q2); const wq = _q2.clone().multiply(b.quaternion).premultiply(half); b.quaternion.copy(_q2.invert().multiply(wq)); b.updateMatrixWorld(true); }
  }
  // ikki bo'g'imli IK: yelka S, tirsak E, bilak → nishon T; tirsak pastga-orqaga-tashqariga qaraydi
  solveArm(s, T, w) {
    const B = this.bones, up = B['up' + s], fo = B['fo' + s], ha = B['ha' + s];
    const S = wp(up), E0 = wp(fo), H0 = wp(ha);
    const l1 = S.distanceTo(E0), l2 = E0.distanceTo(H0);
    const rest = H0.clone(), tgt = rest.clone().lerp(T, w);
    let d = tgt.clone().sub(S); const dl = Math.min(d.length(), (l1 + l2) * 0.999); d.setLength(dl);
    const side = s === 'R' ? this.right() : this.right().negate();
    const pole = new THREE.Vector3(0, -1, 0).add(side.multiplyScalar(0.6)).add(this.fwd().multiplyScalar(-0.3)).normalize();
    const dn = d.clone().normalize();
    const cosA = (l1 * l1 + dl * dl - l2 * l2) / (2 * l1 * dl), a = Math.acos(Math.max(-1, Math.min(1, cosA)));
    const pperp = pole.clone().sub(dn.clone().multiplyScalar(pole.dot(dn))).normalize();
    const E = S.clone().add(dn.clone().multiplyScalar(Math.cos(a) * l1)).add(pperp.multiplyScalar(Math.sin(a) * l1));
    aim(up, fo, E.clone().sub(S));
    aim(fo, ha, S.clone().add(d).sub(wp(fo)));
    // kaft: barmoqlar oldinga-pastga
    const handDir = d.clone().normalize().add(new THREE.Vector3(0, -0.5, 0)).normalize();
    aim(ha, this['fing' + s][2][0], handDir, 0.8);
  }
  // barmoqlarni kaft tomonga bukish (0 — ochiq, 1 — musht)
  curl(s, c) {
    const fing = this['fing' + s], ha = this.bones['ha' + s];
    const side = wp(fing[1][0]).sub(wp(fing[4][0])).normalize(), dir = wp(fing[2][0]).sub(wp(ha)).normalize();
    const palm = new THREE.Vector3().crossVectors(dir, side).multiplyScalar(s === 'R' ? 1 : -1).normalize();
    fing.forEach((ch, fi) => {
      for (let j = 0; j < 3; j++) {
        const b = ch[j], n = ch[j + 1]; if (!b || !n) continue;
        const fd = wp(n).sub(wp(b)).normalize(), axis = new THREE.Vector3().crossVectors(fd, palm).normalize();
        const amt = fi === 0 ? c * [0.25, 0.45, 0.5][j] : c * [0.9, 1.1, 0.8][j];
        rotWorld(b, axis, amt);
      }
    });
  }
}
