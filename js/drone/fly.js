// 3-bo'lim: Parvoz simulyatori — real fizika (Nyuton qonunlari, reaktiv moment, batareya)
import * as THREE from 'three';
import { el, toast, $, clamp } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { makeDrone, spinProps, motorPos, correctDirs } from './parts.js';
import { flightParams, loadDesign } from './physics.js';
import { buildField } from './envs.js';

const MODES = {
  ALT: { name: 'Balandlikni ushlash', desc: "Boshlang'ich: W/S — ko'tarilish/tushish tezligi. Dron o'zi balandlikni saqlaydi." },
  ANGLE: { name: 'Barqaror (Angle)', desc: "O'rta: W/S — gaz. Qo'yib yuborilsa dron tekislanadi, lekin balandlikni siz boshqarasiz." },
  ACRO: { name: 'Akro (Rate)', desc: "Murakkab: tayoqchalar burchak tezligini boshqaradi. Dron o'zi tekislanmaydi — haqiqiy FPV uchuvchilar rejimi." }
};
const CAMS = ['chase', 'fpv', 'los'];
const CAM_NAMES = { chase: 'Orqadan kuzatish', fpv: 'FPV (dron ko\'zi)', los: 'Yerdan kuzatish' };

export class FlyMode {
  constructor(ctx) { this.ctx = ctx; this.envCache = {}; this.keys = {}; this.mode = 'ALT'; this.camMode = 'chase'; this.envKey = 'field'; }

  loadEnv(key = 'field') {
    if (!this.envCache[key]) this.envCache[key] = buildField();
    if (this.env && this.drone) this.env.scene.remove(this.drone);
    this.env = this.envCache[key];
    this.envKey = key;
    this.scene = this.env.scene;
    this.loading = false;
    this.setupDrone();
    this.reset();
  }

  setupDrone() {
    const d = loadDesign();
    this.fp = flightParams(d);
    const build = JSON.parse(localStorage.getItem('dronelab.build') || '{}');
    const ok = correctDirs(d.arms);
    // Yig'ish bo'limidagi propeller yo'nalishlari (faqat 4 rotorli 5" dron uchun)
    this.actualDirs = (this.useBuildDirs && build.dirs && d.arms === 4) ? build.dirs : ok;
    this.fcDirs = ok;
    this.wrongProps = this.actualDirs.some((x, i) => x !== ok[i]);
    if (this.drone) this.scene.remove(this.drone);
    this.drone = makeDrone({ arms: d.arms, L: this.fp.L, propInch: d.propInch, cells: d.cells, mAh: d.mAh, dirs: this.actualDirs, payload: d.payload, motorScale: Math.cbrt(this.fp.result.motor.mass / 33) });
    this.scene.add(this.drone);
    this.rpos = motorPos(d.arms, this.fp.L);
    this.sx = this.rpos.reduce((a, p) => a + p.x * p.x, 0);
    this.sz = this.rpos.reduce((a, p) => a + p.z * p.z, 0);
    if (this.sound) this.sound.stop();
    this.sound = sfx.motorLoop(Math.min(d.arms, 6), 70 + 30 * (5 / d.propInch));
    this.updateLeft();
  }

  reset() {
    const e = this.env;
    this.p = e.start.clone(); this.p.y = e.heightAt(this.p.x, this.p.z) + 0.03;
    this.v = new THREE.Vector3();
    this.q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), e.startYaw);
    this.w = new THREE.Vector3();
    const n = this.fp.arms;
    this.f = new Array(n).fill(0);
    this.thr = 0; this.armed = false; this.crashed = false; this.landed = true;
    this.mAhUsed = 0; this.voltage = this.fp.cells * 4.2; this.current = 0;
    this.time = 0; this.gateIdx = 0; this.missionDone = false; this.timerOn = false;
    this.altInt = 0; this.lowBatWarned = 0; this.batDead = false;
    this.history = [];
    e.gates.forEach((g, i) => this.styleGate(g, i === 0 ? 'next' : 'idle'));
    this.prevP = this.p.clone();
    this.setMsg('');
    this.camPos = null;
  }

  styleGate(g, s) {
    const c = s === 'next' ? 0x22c55e : s === 'done' ? 0x6b7280 : 0xff7a1a;
    g.userData.mat.color.set(c); g.userData.mat.emissive.set(c); g.userData.mat.emissiveIntensity = s === 'next' ? 0.8 : 0.25;
  }

  setMsg(h, sub = '') { this.msg.innerHTML = h ? `<h2>${h}</h2><p>${sub}</p>` : ''; }

  // ---------- Kirish (klaviatura / joystik) ----------
  readInput(dt) {
    const k = this.keys;
    let roll = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0);
    let pitch = (k.ArrowUp ? 1 : 0) - (k.ArrowDown ? 1 : 0);
    let yaw = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0);
    let climb = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0);
    if (this.mode !== 'ALT') this.thr = clamp(this.thr + climb * dt * 0.55, 0, 1);
    const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(g => g) : null;
    if (gp) {
      const dz = v => Math.abs(v) < 0.06 ? 0 : v;
      const [lx, ly, rx, ry] = gp.axes.map(dz);
      if (lx || ly || rx || ry) {
        yaw = lx; roll = rx; pitch = -ry;
        if (this.mode === 'ALT') climb = -ly; else this.thr = clamp((1 - gp.axes[1]) / 2, 0, 1);
      }
      const b = gp.buttons;
      if (b[0] && b[0].pressed && !this.gpA) this.toggleArm(); this.gpA = b[0] && b[0].pressed;
      if (b[1] && b[1].pressed && !this.gpB) this.reset(); this.gpB = b[1] && b[1].pressed;
      if (b[3] && b[3].pressed && !this.gpY) this.cycleCam(); this.gpY = b[3] && b[3].pressed;
    }
    // klaviaturada silliq kirish
    const sm = (o, n) => o + (n - o) * Math.min(1, dt * 8);
    this.in = this.in || { roll: 0, pitch: 0, yaw: 0, climb: 0 };
    this.in.roll = sm(this.in.roll, roll); this.in.pitch = sm(this.in.pitch, pitch);
    this.in.yaw = sm(this.in.yaw, yaw); this.in.climb = sm(this.in.climb, climb);
  }

  toggleArm() {
    if (this.crashed) return;
    if (!this.armed) {
      if (this.mode !== 'ALT' && this.thr > 0.08) { toast("Xavfsizlik: gaz past bo'lmasa motorlar yoqilmaydi (S tugmasi bilan gazni 0 ga tushiring).", 'warn', 4000); return; }
      if (this.batDead) { toast('Batareya tugagan. R — qayta boshlash.', 'err'); return; }
      this.armed = true; sfx.arm(); this.timerOn = true;
      if (this.mode === 'ALT') this.altTarget = 0;
    } else { this.armed = false; sfx.disarm(); }
  }
  cycleCam() { this.camMode = CAMS[(CAMS.indexOf(this.camMode) + 1) % CAMS.length]; toast('Kamera: ' + CAM_NAMES[this.camMode], 'info', 1200); this.updateLeft(); }

  // ---------- Fizika ----------
  physics(dt) {
    const fp = this.fp, n = fp.arms, m = fp.mass;
    const I = fp.inertia;
    const qInv = this.q.clone().invert();
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.q);
    // Batareya: kuchlanish → maksimal tortish
    const cells = fp.cells;
    const soc = clamp(1 - this.mAhUsed / fp.mAh, 0, 1);
    const ocv = cells * (3.3 + 0.9 * soc - 0.25 * Math.pow(1 - soc, 4) * (soc < 0.15 ? 2 : 0) + (soc > 0.9 ? 0.05 : 0));
    const Rint = 0.012 * cells * (1500 / fp.mAh);
    this.voltage = Math.max(0, ocv - this.current * Rint);
    const Vnom = cells * 3.7;
    let Tm = fp.Tmax * Math.pow(this.voltage / Vnom, 2);
    if (this.voltage / cells < 3.0) { if (!this.batDead && this.armed) { this.batDead = true; toast('🔋 Batareya butunlay tugadi! Motorlar o\'chdi.', 'err', 5000); } }
    if (this.batDead) Tm = 0;

    // --- Parvoz kontrolleri (FC) ---
    let f0, tau = new THREE.Vector3();
    const inp = this.in;
    if (this.armed && !this.crashed) {
      if (this.mode === 'ACRO') {
        const R = 7;
        const wd = new THREE.Vector3(-inp.pitch * R, -inp.yaw * 4, -inp.roll * R);
        tau.set((wd.x - this.w.x) * 30 * I[0], (wd.y - this.w.y) * 12 * I[1], (wd.z - this.w.z) * 30 * I[2]);
        f0 = this.thr * this.thr * Tm;
      } else {
        const maxA = (this.mode === 'ALT' ? 30 : 42) * Math.PI / 180;
        const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.q);
        const yawNow = Math.atan2(-fwd.x, -fwd.z);
        const qd = new THREE.Quaternion().setFromEuler(new THREE.Euler(-inp.pitch * maxA, yawNow, -inp.roll * maxA, 'YXZ'));
        const qe = qInv.clone().multiply(qd);
        if (qe.w < 0) { qe.x *= -1; qe.y *= -1; qe.z *= -1; qe.w *= -1; }
        const e = new THREE.Vector3(qe.x * 2, 0, qe.z * 2);
        const Kp = 90, Kd = 15;
        tau.set((Kp * e.x - Kd * this.w.x) * I[0], (-inp.yaw * 3.5 - this.w.y) * 10 * I[1], (Kp * e.z - Kd * this.w.z) * I[2]);
        if (this.mode === 'ALT') {
          const vzDes = inp.climb * 3.5;
          const err = vzDes - this.v.y;
          this.altInt = clamp(this.altInt + err * dt, -3, 3);
          const acc = 9.81 + 4 * err + 1.5 * this.altInt;
          const tilt = Math.max(0.5, up.y);
          f0 = clamp(m * acc / tilt / n, 0, Tm);
          this.thr = Tm > 0 ? Math.sqrt(f0 / Tm) : 0;
          if (this.landed && inp.climb <= 0.05) f0 = Math.min(f0, m * 9.81 / n * 0.7);
        } else f0 = this.thr * this.thr * Tm;
      }
      // Mikser: kerakli momentni motorlar orasida taqsimlash (FC to'g'ri yo'nalishlarni nazarda tutadi)
      const kY = fp.kYaw;
      const cmd = this.rpos.map((r, i) => {
        const s = this.fcDirs[i] === 'CW' ? 1 : -1;
        // burilish (yaw) ulushi cheklangan — u umumiy gazni oshirib yubormasligi kerak
        const yl = 0.35 * f0 + 0.03 * Tm;
        return f0 + (-r.z * tau.x / this.sz) + (r.x * tau.z / this.sx) + clamp(s * tau.y / (n * kY), -yl, yl);
      });
      const mx = Math.max(...cmd); if (mx > Tm) for (let i = 0; i < n; i++) cmd[i] -= mx - Tm;
      for (let i = 0; i < n; i++) cmd[i] = clamp(cmd[i], f0 > 0.01 ? Tm * 0.04 : 0, Tm);
      for (let i = 0; i < n; i++) this.f[i] += (cmd[i] - this.f[i]) * Math.min(1, dt / 0.03);
    } else {
      for (let i = 0; i < n; i++) this.f[i] += (0 - this.f[i]) * Math.min(1, dt / 0.08);
    }

    // --- Haqiqiy kuchlar va momentlar ---
    let Ft = 0; const tq = new THREE.Vector3();
    this.rpos.forEach((r, i) => {
      const fi = this.f[i]; Ft += fi;
      tq.x += -r.z * fi; tq.z += r.x * fi;
      tq.y += (this.actualDirs[i] === 'CW' ? 1 : -1) * fp.kYaw * fi; // reaktiv moment
    });
    // tok
    let P = 0; for (const fi of this.f) { const x = Math.max(0, fi) / fp.Tmax; P += fp.Pmax * Math.pow(x, 1.5) * (1 + (1 - Math.min(1, x)) * 1.1); }
    this.current = P / Math.max(1, this.voltage * 0.85) + (this.armed ? 0.6 : 0.2);
    this.mAhUsed += this.current * dt / 3.6;

    const F = up.clone().multiplyScalar(Ft);
    F.y -= m * 9.81;
    const sp = this.v.length();
    F.addScaledVector(this.v, -0.5 * 1.225 * fp.CdA * sp - 0.05);
    this.v.addScaledVector(F, dt / m);
    this.p.addScaledVector(this.v, dt);
    // aylanish dinamikasi: Iω' = τ − ω × Iω
    const Iw = new THREE.Vector3(I[0] * this.w.x, I[1] * this.w.y, I[2] * this.w.z);
    const gyro = new THREE.Vector3().crossVectors(this.w, Iw);
    tq.sub(gyro).addScaledVector(this.w, -0.0006);
    this.w.x += tq.x / I[0] * dt; this.w.y += tq.y / I[1] * dt; this.w.z += tq.z / I[2] * dt;
    // propellerlar aerodinamikasi aylanish tezligini cheklaydi
    this.w.x = clamp(this.w.x, -40, 40); this.w.y = clamp(this.w.y, -40, 40); this.w.z = clamp(this.w.z, -40, 40);
    const wq = new THREE.Quaternion(this.w.x * dt * 0.5, this.w.y * dt * 0.5, this.w.z * dt * 0.5, 0);
    const dq = this.q.clone().multiply(wq);
    this.q.x += dq.x; this.q.y += dq.y; this.q.z += dq.z; this.q.w += dq.w; this.q.normalize();

    // --- To'qnashuv ---
    const h = this.env.heightAt(this.p.x, this.p.z);
    const bottom = this.p.y - 0.03;
    if (bottom < h && this.crashed) {
      // halokatdan keyin: dron yerda yotadi, sirpanib to'xtaydi (yer ostiga tushib ketmaydi)
      this.p.y = h + 0.03;
      if (this.v.y < 0) this.v.y *= -0.15;
      this.v.x *= 0.9; this.v.z *= 0.9; this.w.multiplyScalar(0.9);
      if (this.v.lengthSq() < 0.0004) this.v.set(0, 0, 0);
    } else if (bottom < h) {
      const prevH = this.env.heightAt(this.prevP.x, this.prevP.z);
      const wall = h - (this.prevP.y - 0.03) > 0.4 && prevH < h - 0.3;
      const tilt = Math.acos(clamp(up.y, -1, 1)) * 180 / Math.PI;
      const vs = -this.v.y;
      if (wall) this.crash(`Bino yoki to'siqqa urildingiz (tezlik ${(sp * 3.6).toFixed(0)} km/s)`);
      else if (sp > 4 || tilt > 50 || vs > 3.2) this.crash(vs > 3.2 ? `Juda tez tushdingiz: ${vs.toFixed(1)} m/s (xavfsiz < 3 m/s)` : tilt > 50 ? `Dron yonboshlab yerga tegdi (og'ish ${tilt.toFixed(0)}°)` : `Yerga katta tezlikda urildingiz (${(sp * 3.6).toFixed(0)} km/s)`);
      else {
        this.p.y = h + 0.03;
        this.v.multiplyScalar(0.3); if (this.v.y < 0) this.v.y = 0;
        this.w.multiplyScalar(0.5);
        // yer ustida tekislash
        const e = new THREE.Euler().setFromQuaternion(this.q, 'YXZ'); e.x *= 0.8; e.z *= 0.8; this.q.setFromEuler(e);
        if (!this.landed) { this.landed = true; this.onLanded(); }
      }
    } else if (bottom > h + 0.08) this.landed = false;
    // darvozalar
    this.checkGates();
    this.prevP.copy(this.p);
  }

  crash(reason) {
    if (this.crashed) return;
    this.crashed = true; this.armed = false;
    this.killMotors();
    sfx.crash();
    this.v.multiplyScalar(0.2); this.w.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    let why = reason;
    if (this.wrongProps) why += "<br><b>Eslatma:</b> propellerlar noto'g'ri o'rnatilgan — reaktiv moment muvozanati buzilgan.";
    this.setMsg('💥 Halokat!', why + '<br><br><kbd>R</kbd> — qaytadan boshlash');
  }

  // Motorlarni darhol o'chirish (halokat yoki failsafe)
  killMotors() {
    this.f.fill(0); this.thr = 0;
    if (this.sound) this.sound.set(this.f.slice(0, 6).map(() => 0), 0);
  }

  onLanded() {
    const d = this.p.distanceTo(this.env.pad.clone().setY(this.p.y));
    if (this.gateIdx >= this.env.gates.length && !this.missionDone && d < 2.2) {
      this.missionDone = true; this.timerOn = false; sfx.success(); dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'drone', ids: ['mission'] } }));
      this.setMsg('🏆 Missiya bajarildi!', `Vaqt: ${this.time.toFixed(1)} s · Sarflangan: ${this.mAhUsed.toFixed(0)} mAh<br><kbd>R</kbd> — yana urinish`);
    } else if (this.time > 1) sfx.place();
  }

  checkGates() {
    const gs = this.env.gates;
    if (this.gateIdx >= gs.length) return;
    const g = gs[this.gateIdx];
    const inv = g.matrixWorld.clone().invert();
    const a = this.prevP.clone().applyMatrix4(inv), b = this.p.clone().applyMatrix4(inv);
    if ((a.z > 0) !== (b.z > 0)) {
      const t = a.z / (a.z - b.z); const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
      const { w, h } = g.userData;
      if (Math.abs(x) < w / 2 && Math.abs(y) < h / 2) {
        this.styleGate(g, 'done'); sfx.gate();
        this.gateIdx++;
        if (this.gateIdx < gs.length) { this.styleGate(gs[this.gateIdx], 'next'); toast(`Darvoza ${this.gateIdx} / ${gs.length} ✓`, 'ok', 1200); }
        else toast('Barcha darvozalardan o\'tdingiz! Endi <b>H</b> maydonchasiga qo\'ning.', 'ok', 4000);
      } else if (Math.abs(x) < w / 2 + 0.25 && Math.abs(y) < h / 2 + 0.25) this.crash('Darvoza ramasiga urildingiz');
    }
  }

  // ---------- Kamera ----------
  updateCamera(dt) {
    const cam = this.camera;
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.q);
    if (this.camMode === 'fpv') {
      cam.fov = 100;
      const off = new THREE.Vector3(0, 0.03, -0.06).applyQuaternion(this.q);
      cam.position.copy(this.p).add(off);
      const tiltQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 20 * Math.PI / 180);
      cam.quaternion.copy(this.q).multiply(tiltQ);
    } else if (this.camMode === 'chase') {
      cam.fov = 65;
      const flat = new THREE.Vector3(fwd.x, 0, fwd.z); if (flat.lengthSq() < 1e-4) flat.set(0, 0, -1); flat.normalize();
      const want = this.p.clone().addScaledVector(flat, -1.6 - this.fp.L * 4).add(new THREE.Vector3(0, 0.6, 0));
      const gh = this.env.heightAt(want.x, want.z); if (want.y < gh + 0.3) want.y = gh + 0.3;
      if (!this.camPos) this.camPos = want.clone();
      this.camPos.lerp(want, Math.min(1, dt * 4));
      cam.position.copy(this.camPos);
      cam.lookAt(this.p.x, this.p.y + 0.1, this.p.z);
    } else {
      cam.fov = Math.max(20, Math.min(60, 60 - this.p.distanceTo(this.env.start) * 0.4));
      cam.position.copy(this.env.start).add(new THREE.Vector3(-2, 1.7, 3));
      cam.lookAt(this.p);
    }
    cam.updateProjectionMatrix();
    // soya kamerasi dron atrofida
    const s = this.env.sun; s.position.copy(this.p).add(new THREE.Vector3(30, 60, 20)); s.target.position.copy(this.p);
    this.env.sky.position.copy(cam.position);
  }

  // ---------- HUD ----------
  drawHorizon() {
    const c = this.hz, g = c.getContext('2d');
    const w = c.width = c.clientWidth, h = c.height = c.clientHeight;
    g.clearRect(0, 0, w, h);
    if (this.camMode !== 'fpv') return;
    const e = new THREE.Euler().setFromQuaternion(this.q, 'YXZ');
    g.save(); g.translate(w / 2, h / 2); g.rotate(e.z);
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2; g.font = '12px monospace'; g.fillStyle = '#fff';
    const pp = h / 90;
    for (let a = -40; a <= 40; a += 10) {
      const y = (e.x * 180 / Math.PI - a) * pp + 20 * pp * 0;
      const len = a === 0 ? 160 : 50;
      g.beginPath(); g.moveTo(-len, y); g.lineTo(-20, y); g.moveTo(20, y); g.lineTo(len, y); g.stroke();
      if (a) g.fillText(a, len + 6, y + 4);
    }
    g.restore();
    g.strokeStyle = '#facc15'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(w / 2 - 14, h / 2); g.lineTo(w / 2 - 4, h / 2); g.moveTo(w / 2 + 4, h / 2); g.lineTo(w / 2 + 14, h / 2); g.moveTo(w / 2, h / 2 - 4); g.lineTo(w / 2, h / 2 + 4); g.stroke();
    g.font = 'bold 22px monospace'; g.fillStyle = '#fff'; g.textAlign = 'left';
    g.fillText(`${(this.v.length() * 3.6).toFixed(0)} KM/S`, 30, h / 2);
    g.textAlign = 'right'; g.fillText(`${(this.p.y - this.env.heightAt(this.p.x, this.p.z)).toFixed(1)} M`, w - 30, h / 2);
    g.textAlign = 'center'; g.font = 'bold 16px monospace';
    g.fillText(`GAZ ${(this.thr * 100).toFixed(0)}%   ${(this.voltage / this.fp.cells).toFixed(2)}V`, w / 2, h - 110);
    if (!this.armed && !this.crashed) { g.fillStyle = '#ef4444'; g.fillText('DISARMED — SPACE', w / 2, h / 2 + 60); }
  }

  updateHud() {
    const agl = this.p.y - this.env.heightAt(this.p.x, this.p.z);
    const vc = this.voltage / this.fp.cells;
    const set = (k, v, c) => { const s = this.hudEls[k]; s.querySelector('b').textContent = v; s.className = 'stat ' + (c || ''); };
    set('mode', this.mode);
    set('arm', this.crashed ? 'HALOKAT' : this.armed ? 'YOQIQ' : "O'CHIQ", this.crashed ? 'bad' : this.armed ? 'good' : '');
    set('thr', `${(this.thr * 100).toFixed(0)}%`);
    set('alt', `${agl.toFixed(1)} m`);
    set('spd', `${(this.v.length() * 3.6).toFixed(0)} km/s`);
    set('bat', `${vc.toFixed(2)} V`, vc < 3.4 ? 'bad' : vc < 3.6 ? 'mid' : 'good');
    set('mah', `${this.mAhUsed.toFixed(0)}`);
    set('time', `${this.time.toFixed(1)} s`);
    set('gates', `${Math.min(this.gateIdx, this.env.gates.length)}/${this.env.gates.length}`);
    // telemetriya
    const tm = this.fp.Tmax;
    this.motorBars.forEach((b, i) => { b.style.height = `${Math.sqrt(clamp(this.f[i] / tm, 0, 1)) * 100}%`; });
    this.telemTxt.textContent = `Tok: ${this.current.toFixed(1)} A   Quvvat: ${(this.current * this.voltage).toFixed(0)} W\nBatareya: ${this.voltage.toFixed(1)} V (${this.fp.cells}S)   Qoldi: ${Math.max(0, 100 - this.mAhUsed / this.fp.mAh * 100).toFixed(0)}%`;
    // grafik
    const c = this.graph, g = c.getContext('2d');
    const W = c.width = c.clientWidth, H = c.height = 70;
    g.clearRect(0, 0, W, H);
    const hist = this.history;
    const draw = (key, max, col) => { g.strokeStyle = col; g.beginPath(); hist.forEach((p, i) => { const x = i / 240 * W, y = H - clamp(p[key] / max, 0, 1) * (H - 4) - 2; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); };
    g.lineWidth = 1.5; draw('alt', 30, '#38bdf8'); draw('cur', this.fp.Imax * this.fp.arms, '#f59e0b'); draw('spd', 30, '#22c55e');
  }

  updateLeft() {
    if (!this.left) return;
    const r = this.fp.result;
    this.left.innerHTML = '';
    const modeSel = el('div', { class: 'seg' }, ...Object.keys(MODES).map(k => el('button', { class: this.mode === k ? 'on' : '', onclick: () => { this.mode = k; if (k !== 'ALT') this.thr = this.armed ? this.thr : 0; this.updateLeft(); } }, k)));
    this.left.append(
      el('h3', {}, '🛫 Parvoz'),
      el('p', { class: 'muted small' }, "Missiya: yashil darvozadan boshlab barcha darvozalardan o'ting, so'ng H maydonchasiga qo'ning."),
      el('div', { class: 'field' }, el('span', { class: 'muted small' }, `Parvoz rejimi: ${MODES[this.mode].name}`), modeSel),
      el('p', { class: 'small muted' }, MODES[this.mode].desc),
      el('div', { class: 'info-box', html:
        `<b>Boshqaruv</b><br><kbd>Space</kbd> motorlarni yoqish/o'chirish (ARM)<br><kbd>W</kbd>/<kbd>S</kbd> ${this.mode === 'ALT' ? "ko'tarilish / tushish" : 'gaz +/−'}<br><kbd>A</kbd>/<kbd>D</kbd> chapga/o'ngga burilish (yaw)<br><kbd>↑</kbd>/<kbd>↓</kbd> oldinga/orqaga (pitch)<br><kbd>←</kbd>/<kbd>→</kbd> chapga/o'ngga og'ish (roll)<br><kbd>C</kbd> kamera: ${CAM_NAMES[this.camMode]}<br><kbd>R</kbd> qaytadan boshlash<br><span class="muted">Joystik (gamepad) ham ishlaydi: Mode 2.</span>` }),
      el('h4', {}, 'Sizning droningiz'),
      el('div', { class: 'stats' },
        el('div', { class: 'stat' }, el('small', {}, "Og'irlik"), el('b', {}, `${r.massG.toFixed(0)} g`)),
        el('div', { class: 'stat ' + (r.tw < 1.6 ? 'bad' : r.tw < 2.5 ? 'mid' : 'good') }, el('small', {}, 'T/W'), el('b', {}, r.tw.toFixed(2))),
        el('div', { class: 'stat' }, el('small', {}, 'Batareya'), el('b', {}, `${this.fp.cells}S ${this.fp.mAh}`)),
        el('div', { class: 'stat' }, el('small', {}, 'Rotorlar'), el('b', {}, this.fp.arms))
      ),
      el('button', { class: 'btn ghost sm', onclick: () => this.ctx.go('design') }, "📐 Loyihani o'zgartirish"),
    );
    const build = JSON.parse(localStorage.getItem('dronelab.build') || '{}');
    if (build.dirs && build.dirs.some((d, i) => d !== correctDirs(4)[i]) && this.fp.arms === 4) {
      const cb = el('input', { type: 'checkbox' }); cb.checked = !!this.useBuildDirs;
      cb.onchange = () => { this.useBuildDirs = cb.checked; this.setupDrone(); this.reset(); };
      this.left.append(el('div', { class: 'info-box', style: 'border-color:#ef4444;background:rgba(239,68,68,.08)' },
        el('b', {}, "⚠ Yig'ish bo'limida propellerlar noto'g'ri o'rnatilgan."), el('br'),
        el('label', { class: 'small' }, cb, ' Shu (noto\'g\'ri) propellerlar bilan uchib ko\'rish — tajriba')));
    }
  }

  // ---------- Hayot sikli ----------
  enter() {
    const stage = this.ctx.stage;
    if (!this.camera) this.camera = new THREE.PerspectiveCamera(65, 1, 0.02, 5000);
    this.left = el('div', { class: 'panel left', style: 'width:300px' });
    this.motorBars = [];
    const bars = el('div', { style: 'display:flex;gap:6px;height:70px;align-items:flex-end;margin:6px 0' });
    const n = loadDesign().arms;
    for (let i = 0; i < n; i++) { const b = el('i', { style: 'display:block;width:100%;background:var(--accent);border-radius:3px 3px 0 0;height:0' }); this.motorBars.push(b); bars.append(el('div', { style: 'flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;background:var(--bg);border-radius:4px;position:relative' }, b, el('small', { style: 'position:absolute;bottom:-16px;width:100%;text-align:center;font-size:10px;color:var(--muted)' }, 'M' + (i + 1)))); }
    this.telemTxt = el('div', { class: 'formula', style: 'margin-top:20px' });
    this.graph = el('canvas', { style: 'width:100%;height:70px;background:var(--bg);border-radius:6px;margin-top:8px' });
    this.right = el('div', { class: 'panel right', style: 'width:260px' },
      el('h4', {}, '📡 Telemetriya'), el('p', { class: 'muted small', style: 'margin:0' }, 'Motorlar aylanish tezligi (mikser chiqishi):'), bars, this.telemTxt, this.graph,
      el('p', { class: 'small', html: '<span style="color:#38bdf8">— balandlik</span> · <span style="color:#f59e0b">— tok</span> · <span style="color:#22c55e">— tezlik</span>' }));
    this.hudEls = {};
    const hud = el('div', { class: 'hud' }, ...[['mode', 'Rejim'], ['arm', 'Motor'], ['thr', 'Gaz'], ['alt', 'Balandlik'], ['spd', 'Tezlik'], ['bat', 'Yacheyka'], ['mah', 'mAh'], ['time', 'Vaqt'], ['gates', 'Darvoza']].map(([k, t]) => {
      const s = el('div', { class: 'stat' }, el('small', {}, t), el('b', {}, '—')); this.hudEls[k] = s; return s;
    }));
    this.hz = el('canvas', { style: 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none' });
    this.msg = el('div', { class: 'overlay-msg' });
    stage.append(this.hz, this.left, this.right, hud, this.msg);
    this.hud = hud;
    this._kd = e => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.keys[e.code] = true;
      if (e.code === 'Space') this.toggleArm();
      if (e.code === 'KeyR') this.reset();
      if (e.code === 'KeyC') this.cycleCam();
      if (e.code === 'KeyM') { const ks = Object.keys(MODES); this.mode = ks[(ks.indexOf(this.mode) + 1) % 3]; this.updateLeft(); }
    };
    this._ku = e => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd); window.addEventListener('keyup', this._ku);
    this.scene = this.scene || new THREE.Scene();
    if (!this.env) this.loadEnv(this.envKey);
    else { this.setupDrone(); this.reset(); }
    $('#hint').textContent = 'Space — motorlarni yoqish, W — ko\'tarilish';
  }
  exit() {
    window.removeEventListener('keydown', this._kd); window.removeEventListener('keyup', this._ku);
    [this.left, this.right, this.hud, this.hz, this.msg].forEach(e => e.remove());
    this.left = null;
    if (this.sound) { this.sound.stop(); this.sound = null; }
    this.keys = {};
    $('#hint').textContent = '';
  }
  update(dt) {
    this.env && this.env.winter && this.env.winter(dt);
    if (!this.env || this.loading || !this.drone) return;
    this.readInput(dt);
    const steps = Math.max(1, Math.ceil(dt / 0.002)), h = dt / steps;
    for (let i = 0; i < steps; i++) this.physics(h);
    if (![this.p.x, this.p.y, this.p.z, this.q.w, this.w.x, this.v.x].every(Number.isFinite)) { // raqamli xavfsizlik
      const keep = this.p.clone(); this.reset(); if (Number.isFinite(keep.x)) this.p.set(keep.x, this.p.y, keep.z);
      this.crash("Fizik model barqarorligini yo'qotdi");
    }
    if (this.timerOn && !this.crashed) this.time += dt;
    // boshqaruvdan chiqib aylanish (masalan, propellerlar noto'g'ri bo'lsa)
    if (this.armed && Math.abs(this.w.y) > 12) {
      this.spinT = (this.spinT || 0) + dt;
      if (this.spinT > 1.2) {
        this.armed = false; this.crashed = true; this.killMotors(); sfx.error();
        this.setMsg('🌀 Dron boshqaruvdan chiqdi!', `O'z o'qi atrofida sekundiga ${(Math.abs(this.w.y) / 6.283).toFixed(1)} marta aylanmoqda.<br>` +
          (this.wrongProps ? "Sabab: propellerlar noto'g'ri o'rnatilgan. Reaktiv momentlar bir-birini yo'qotmaydi, parvoz kontrolleri esa motorlarni teskari yo'nalishda tuzatishga urinadi va aylanishni yanada kuchaytiradi." : "Burilish momenti juda katta.") +
          '<br>Xavfsizlik uchun motorlar o\'chirildi (failsafe).<br><br><kbd>R</kbd> — qaytadan boshlash');
      }
    } else this.spinT = 0;
    // batareya ogohlantirishi
    const vc = this.voltage / this.fp.cells;
    if (this.armed && vc < 3.5 && performance.now() - this.lowBatWarned > 3000) { this.lowBatWarned = performance.now(); sfx.lowBat(); if (vc < 3.45) toast('🔋 Batareya kam! Tezda qo\'ning.', 'warn', 2000); }
    this.drone.position.copy(this.p); this.drone.quaternion.copy(this.q);
    const tm = this.fp.Tmax;
    const lv = this.f.map(f => Math.sqrt(clamp(f / tm, 0, 1)));
    spinProps(this.drone.userData.props, lv, dt);
    if (this.sound) this.sound.set(this.crashed ? lv.slice(0, 6).map(() => 0) : lv.slice(0, 6), this.crashed ? 0 : this.v.length());
    this.updateCamera(dt);
    this.drone.visible = this.camMode !== 'fpv';
    this.history.push({ alt: this.p.y - this.env.heightAt(this.p.x, this.p.z), cur: this.current, spd: this.v.length() });
    if (this.history.length > 240) this.history.shift();
    this.updateHud();
    this.drawHorizon();
  }
}
