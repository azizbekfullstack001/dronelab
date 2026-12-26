// Talaba: noldan chizilgan skeletli model (models/talaba.glb, manbasi — tools/model/student.mjs).
// Suyaklar: umurtqa, bo'yin, qo'llar, har bir barmoq (3 bo'g'im), oyoqlar. Harakat dunyo fazosidagi burilishlar bilan:
//  • yurish — son/tizza/to'piq va qo'llar tebranishi, • egilish — umurtqa bo'ylab taqsimlangan,
//  • qo'l IK — yelka→tirsak→bilak (ikki bo'g'imli analitik), • barmoqlar — kaft tomonga bukiladi (ushlash),
//  • bosh — nishonga qaraydi (cheklov bilan).
// API eski RiggedStudent bilan bir xil: load, reach, lookAt, walk, lean, update, handWorld, eyeWorld, bones.head, root.
import * as THREE from 'three';
import { loadGLBScene } from './glb.js';
import { Gait } from './gait.js';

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
    const s = (this.height || HEIGHT) / (top - foot); root.scale.setScalar(s); root.position.y = -foot * s; this.baseY = root.position.y;
    this.root.add(root); this.model = root;
    const B = n => byName[n];
    this.eyes = [B('LeftEye'), B('RightEye')].filter(Boolean);
    this.bones = { hips: B('Hips'), spine: B('Spine'), spine1: B('Spine1'), spine2: B('Spine2'), neck: B('Neck'), head: B('Head'), headTop: B('HeadTop_End') };
    for (const s of ['Left', 'Right']) {
      const k = s[0] === 'L' ? 'L' : 'R';
      Object.assign(this.bones, { ['sh' + k]: B(s + 'Shoulder'), ['up' + k]: B(s + 'Arm'), ['fo' + k]: B(s + 'ForeArm'), ['ha' + k]: B(s + 'Hand'), ['th' + k]: B(s + 'UpLeg'), ['kn' + k]: B(s + 'Leg'), ['ft' + k]: B(s + 'Foot'), ['toe' + k]: B(s + 'ToeBase') });
      this['fing' + k] = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'].map(f => [1, 2, 3, 4].map(i => B(`${s}Hand${f}${i}`)));
    }
    this.all = []; root.traverse(o => { if (o.isBone) this.all.push(o); });
    root.updateMatrixWorld(true); { const U = this.bones.upR, F = this.bones.foR, H = this.bones.haR; this.armLen = wp(U).distanceTo(wp(F)) + wp(F).distanceTo(wp(H)); }
    this.assist = 0;
    this.rest = this.all.map(b => b.quaternion.clone());
    this.arms = { R: { target: null, cur: null, w: 0, grip: 0, gripCur: 0 }, L: { target: null, cur: null, w: 0, grip: 0, gripCur: 0 } };
    this.walk = { phase: 0, speed: 0 }; this.sit = 0; this.lean = 0; this.leanCur = 0; this.look = null; this.lookCur = new THREE.Vector3(0, 0, 1);
    this.gait = new Gait(this); this.ready = true; this.update(0);
    return this;
  }
  reach(side, p, grip = 0) { const a = this.arms[side]; a.target = p ? p.clone() : null; a.grip = grip; }
  lookAt(p) { this.look = p ? p.clone() : null; }
  // mushtning ichidagi ushlash nuqtasi va o'qlar (dunyo koordinatalarida): finger — bilakdan barmoqlar tomon,
  // axis — kaft bo'ylab jimjiloqdan ko'rsatkich barmoq tomon (asbob shu tomondan chiqib turadi), palm — kaft yuzasi normali
  gripFrame(s) {
    const f = this['fing' + s], H = wp(this.bones['ha' + s]), M = wp(f[2][0]), I = wp(f[1][0]), K = wp(f[4][0]), T = wp(f[0][1]);
    const finger = M.clone().sub(H).normalize(), axis = I.clone().sub(K); axis.addScaledVector(finger, -axis.dot(finger)).normalize();
    const palm = new THREE.Vector3().crossVectors(finger, axis).normalize();
    const mid = I.clone().add(K).multiplyScalar(0.5); if (T.clone().sub(mid).dot(palm) < 0) palm.negate();   // kaft — bosh barmoq tomonda
    const pos = H.clone().lerp(M, 0.6).addScaledVector(palm, 0.032).addScaledVector(axis, -0.01);
    return { pos, finger, axis, palm };
  }
  handWorld(s) { const f = this['fing' + s]; return wp(f[2][0]).add(wp(f[0][1])).multiplyScalar(0.5).add(wp(this.bones['ha' + s])).multiplyScalar(0.5).add(new THREE.Vector3(0, -0.02, 0)); }
  eyeWorld() {
    // ko'z suyaklari bo'lsa — kamera ko'zlarning o'rtasidan biroz oldinda (bosh va soch ichida qolib ketmaydi), bo'lmasa eski usul
    if (this.eyes.length === 2) { const m = wp(this.eyes[0]).add(wp(this.eyes[1])).multiplyScalar(0.5), hq = this.bones.head.getWorldQuaternion(new THREE.Quaternion()); return m.add(new THREE.Vector3(0, 0.01, 1).applyQuaternion(hq).multiplyScalar(0.11)); }
    return wp(this.bones.head).add(new THREE.Vector3(0, 0.08, 0).add(this.fwd().multiplyScalar(0.09)));
  }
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
    // tik turgan odam: qadamlar polga qadaladi (gait.js); o'tirish va sakrashda eski holatlar ishlaydi
    const plant = !!W.plant && !(this.sit > 0.01) && !(this.air > 0.01); let gs = null;
    if (W.plant) { if (plant) { gs = this.gait.update(dt); this.room = (this.room ?? 1) + ((this.armRoom ?? 1) - (this.room ?? 1)) * Math.min(1, dt * 9); W.phase = this.gait.ph * 2 * Math.PI; } else this.gait.reset(); }
    let body = null; const ph = W.phase, sw = W.plant ? 0 : Math.sin(ph) * sp, k1 = Math.max(0, Math.sin(ph)) * sp, k2 = Math.max(0, -Math.sin(ph)) * sp;
    this.leanCur += (this.lean - this.leanCur) * Math.min(1, dt * 4);
    // qo'l nishonga yetmasa tana o'zi egiladi (haqiqiy odam stolga cho'zilganda bukilgani kabi)
    let need = 0;
    for (const sd of ['R', 'L']) { const ar = this.arms[sd]; if (ar.target && this.armLen) { const d = wp(B['up' + sd]).distanceTo(ar.cur || ar.target); need = Math.max(need, Math.min(1, Math.max(0, (d - this.armLen * 0.86) / 0.34))); } }
    this.assist += (need * 0.55 - this.assist) * Math.min(1, dt * 3.5);
    const L = Math.max(this.leanCur, this.assist);
    // --- qo'llarni dam olish holatiga tushirish (T-pozadan) ---
    for (const s of this.keepArmRest ? [] : ['R', 'L']) {
      const side = s === 'R' ? Rt.clone() : Rt.clone().negate();
      aim(B['up' + s], B['fo' + s], new THREE.Vector3(0, -1, 0).add(side.clone().multiplyScalar(0.12)).add(F.clone().multiplyScalar(0.04)));
      aim(B['fo' + s], B['ha' + s], new THREE.Vector3(0, -1, 0).add(F.clone().multiplyScalar(0.18)).add(side.clone().multiplyScalar(0.03)));
    }
    // --- oyoqlar: yurish ---
    let drop = Math.abs(Math.sin(ph)) * 0.028 * Math.min(1, sp);
    if (W.plant) {
      drop = 0;
      if (gs) {
        // gavda haqiqiy odam harakatidan (motion.js): tos buriladi, og'adi va tayanch oyoq ustiga siljiydi; ko'krak qafasi unga teskari buriladi, tezlashganda oldinga engashadi
        const b = body = gs.B, a = gs.amp, La = Rt.clone().negate(), idle = 1 - Math.min(1, a * 1.4), t = this.t;
        rotWorld(B.hips, up, b.hy * a); rotWorld(B.hips, La, (b.hp + b.cp * 0.35) * a); rotWorld(B.hips, F, b.hr * a + Math.sin(t * 0.55) * 0.014 * idle - gs.bank * 0.4);
        const lean = (b.cp * 0.65 - b.hp) * a + Math.max(-0.1, Math.min(0.16, gs.acc * 0.014)), yaw = (b.cy - b.hy) * a + Math.sin(t * 0.37) * 0.02 * idle, roll = (b.cr - b.hr) * a - Math.sin(t * 0.55) * 0.012 * idle - gs.bank * 0.6;
        for (const [bn, k] of [[B.spine, 0.3], [B.spine1, 0.35], [B.spine2, 0.35]]) { rotWorld(bn, up, yaw * k); rotWorld(bn, La, lean * k); rotWorld(bn, F, roll * k); }
        rotWorld(B.spine2, La, -Math.sin(t * 1.7) * 0.012 * (1 + gs.run));                                            // nafas olish
      }
    } else if (W.gait2) {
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
    // yon qadam: oyoqlar yonga navbatma-navbat ochiladi, tizza biroz bukiladi, tos yonga chayqaladi
    const lat = W.lat || 0;
    if (!W.plant && Math.abs(lat) > 0.02) {
      W.lph = (W.lph || 0) + dt * 9; const sl = Math.sin(W.lph), m = Math.abs(lat), sg = Math.sign(lat);
      rotWorld(B.thR, F, sg * 0.22 * m * Math.max(0, sl)); rotWorld(B.thL, F, sg * 0.22 * m * Math.max(0, -sl));
      rotWorld(B.knR, Rt, -0.35 * m * Math.max(0, sl)); rotWorld(B.knL, Rt, -0.35 * m * Math.max(0, -sl));
      rotWorld(B.hips, F, -sg * 0.04 * m * sl); drop += 0.012 * m * Math.abs(sl);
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
    if (gs) { this.model.position.x = body.x * gs.len * gs.amp + Math.sin(this.t * 0.55) * 0.008 * (1 - Math.min(1, gs.amp * 1.4)); this.root.updateMatrixWorld(true); this.model.position.y -= this.gait.pelvis(dt); this.root.updateMatrixWorld(true); }
    // --- tana: egilish (sondan) va yurishdagi chayqalish ---
    rotWorld(B.hips, Rt, -L * 0.55); if (!gs) { rotWorld(B.thR, Rt, L * 0.55); rotWorld(B.thL, Rt, L * 0.55); }
    rotWorld(B.spine, Rt, -L * 0.25); rotWorld(B.spine1, Rt, -L * 0.15); rotWorld(B.spine2, Rt, -L * 0.1);
    if (!gs) rotWorld(B.spine, up, sw * 0.08); else this.gait.solve(aim);
    // tik turganda oyoq tovonlari polda bo'lishi uchun egilishda tosni orqaga surish
    this.model.position.z = 0; if (!gs) this.model.position.x = 0;
    // --- qo'llar: yurishda tebranish yoki IK ---
    for (const s of ['R', 'L']) {
      const a = this.arms[s];
      a.w += ((a.target ? 1 : 0) - a.w) * Math.min(1, dt * 6);
      if (a.target) a.cur = a.cur ? a.cur.lerp(a.target, Math.min(1, dt * 9)) : a.target.clone();
      // FK qo'l holati (masalan, boshqa o'yinchi kabel ushlaganda): yelka oldinga, tirsak bukiladi — IK siz, mesh cho'zilmaydi
      const T = this.fk && this.fk[s] ? this.fk[s] : null, kk = Math.min(1, dt * 7);
      a.fu = (a.fu || 0) + ((T ? T.up : 0) - (a.fu || 0)) * kk; a.ff = (a.ff || 0) + ((T ? T.fo : 0) - (a.ff || 0)) * kk; a.fi = (a.fi || 0) + ((T ? T.in || 0 : 0) - (a.fi || 0)) * kk;
      const fkOn = Math.abs(a.fu) > 0.004 || Math.abs(a.ff) > 0.004;
      if (a.w < 0.01 || !a.cur) { if (gs) {
        // yelka, tirsak va bilak yozib olingan harakat bo'yicha; tirsak oldinga chiqishda bukiladi, orqaga ketishda yoziladi
        const k = gs.amp * (this.room ?? 1) * (fkOn ? (T && T.swing) || 0.15 : 1), A = gs.arm(s), sx = s === 'R' ? 1 : -1, mix = (from, to, d) => { const c = wp(to).sub(wp(from)).normalize(), t = new THREE.Vector3(d[0], d[1], d[2]).applyQuaternion(this.root.quaternion); return c.lerp(t.normalize(), Math.min(1, k)).normalize(); };
        aim(B['up' + s], B['fo' + s], mix(B['up' + s], B['fo' + s], [A.ux * sx, A.uy, A.uz])); if (!fkOn) { aim(B['fo' + s], B['ha' + s], mix(B['fo' + s], B['ha' + s], [A.fx * sx, A.fy, A.fz])); }
        const br = Math.sin(this.t * 1.7) * 0.012 * (1 - Math.min(1, gs.amp)); rotWorld(B['up' + s], F, (s === 'R' ? -1 : 1) * br);
      } else rotWorld(B['up' + s], Rt, (s === 'R' ? 1 : -1) * sw * (this.armSwing ?? 0.35) * (fkOn ? 0.15 : 1));   /* qo'l qarama-qarshi oyoq bilan birga chiqadi */ a.cur = a.w < 0.01 ? null : a.cur; if (fkOn) { rotWorld(B['up' + s], F, (s === 'R' ? 1 : -1) * a.fi); rotWorld(B['up' + s], Rt, a.fu); rotWorld(B['fo' + s], Rt, a.ff); } }
      else this.solveArm(s, a.cur, a.w);
      a.gripCur += (a.grip - a.gripCur) * Math.min(1, dt * 10);
      this.curl(s, 0.36 + (gs ? 0.06 * gs.amp + 0.32 * gs.run * gs.amp : 0) + a.gripCur * 0.75);
    }
    // --- bosh: qarash ---
    if (this.look) {
      const hp = wp(B.head), d = this.look.clone().sub(hp).normalize();
      const f = F.clone(); const ang = f.angleTo(d); if (ang > 1.1) d.lerp(f, 1 - 1.1 / ang).normalize();
      this.lookCur.lerp(d, Math.min(1, dt * 5)).normalize();
    } else this.lookCur.lerp(gs ? F.clone().add(new THREE.Vector3(0, gs.stair ? -0.32 : -0.17, 0)).normalize() : F, Math.min(1, dt * 4)).normalize();      // yurayotgan odam bir necha metr oldindagi yerga qaraydi
    { const ang = F.angleTo(this.lookCur); if (ang > 0.9) this.lookCur.lerp(F, 1 - 0.9 / ang).normalize(); }   // bosh tanadan ko'p burilib ketmasin (tez burilganda ham bo'yin tabiiy qoladi)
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
    this.palmTo(s, new THREE.Vector3(0, -1, 0).addScaledVector(s === 'R' ? this.right() : this.right().negate(), -0.35).normalize(), w);
  }
  // kaftni kerakli tomonga burish: burilish bilak va panja o'rtasida taqsimlanadi (haqiqiy qo'ldagidek)
  palmTo(s, want, w) {
    const B = this.bones, g = this.gripFrame(s), a = g.palm, b = want.clone().addScaledVector(g.finger, -want.dot(g.finger)); if (b.lengthSq() < 0.02) return; b.normalize();
    const ang = Math.atan2(new THREE.Vector3().crossVectors(a, b).dot(g.finger), a.dot(b)) * w, fa = wp(B['ha' + s]).sub(wp(B['fo' + s])).normalize(); rotWorld(B['fo' + s], fa, ang * 0.5); rotWorld(B['ha' + s], g.finger, ang * 0.5);
  }
  // barmoqlarni kaft tomonga bukish (0 — ochiq, 1 — musht)
  curl(s, c) {
    const fing = this['fing' + s], ha = this.bones['ha' + s];
    const side = wp(fing[1][0]).sub(wp(fing[4][0])).normalize(), dir = wp(fing[2][0]).sub(wp(ha)).normalize();
    const palm = new THREE.Vector3().crossVectors(dir, side).normalize();
    // kaft tomoni bosh barmoq bo'yicha aniqlanadi (har xil skeletlarda o'qlar teskari bo'lishi mumkin)
    { const mid = wp(fing[1][0]).add(wp(fing[4][0])).multiplyScalar(0.5); if (wp(fing[0][1]).sub(mid).dot(palm) < 0) palm.negate(); }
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
