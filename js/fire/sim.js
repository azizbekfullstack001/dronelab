// Yong'in laboratoriyasi: xona simulyatsiyasi — robot harakati, olov, suv tomchilari, sensorlar, statistika.
// Grafikadan mustaqil (Node da ham sinash mumkin).
import { Board, Runner, explainError } from '../car/arduino.js';
import { R, ROOM, FURNITURE, START, WINDOW, SCENARIOS, DEFAULT_PINS, rayObs, pushCircle, walls, flameSignal, flameAO } from './geom.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const VMAX = 0.4, DEAD = 45;

export class FireSim {
  constructor(hooks = {}) {
    this.hooks = { onSerial() {}, onAlert() {}, onEvent() {}, ...hooks };
    this.obs = [...FURNITURE, ...walls()];
    this.wiring = { pins: { ...DEFAULT_PINS }, pump: 'rele', gnd: true };
    this.reset('uchta');
  }
  get P() { return this.wiring.pins; }

  reset(scn = this.scn, fires) {
    this.scn = scn;
    const S = SCENARIOS[scn] || SCENARIOS.uchta;
    this.sun = !!S.sun || !!this.sunForce;
    let list = fires || S.fires;
    if (!fires && S.random) list = this.randomFires(S.random);
    this.fires = list.map(([x, z, I], i) => ({ id: i + 1, x, z, I, I0: I, out: false, tSeen: null, tOut: null, hits: 0, heat: 0 }));
    this.robot = { x: START.x, z: START.z, a: START.a, vL: 0, vR: 0, servo: 90, pump: false, led: false, wheel: 0 };
    this.drops = []; this.puddles = []; this.dropAcc = 0;
    this.water = R.TANK_ML; this.t = 0; this.done = null;
    this.stats = { dist: 0, bumps: 0, overheat: 0, hits: 0, miss: 0, used: 0 };
    this.bumpT = -9; this.alerted = new Set(); this.manual = null;
    this.board = null; this.runner = null; this.err = null;
    this.lastSens = this.sensors();
  }
  randomFires(n) {
    const out = [];
    for (let k = 0; out.length < n && k < 500; k++) {
      const x = rnd(-ROOM.X + 0.25, ROOM.X - 0.25), z = rnd(-ROOM.Z + 0.25, ROOM.Z - 0.25);
      if (Math.hypot(x - START.x, z - START.z) < 0.7) continue;
      if (this.obs.some(o => pushCircle(x, z, 0.18, o))) continue;
      if (out.some(f => Math.hypot(f[0] - x, f[1] - z) < 0.6)) continue;
      out.push([+x.toFixed(2), +z.toFixed(2), +rnd(0.45, 0.65).toFixed(2)]);
    }
    return out;
  }
  addFire(x, z, I = 0.55) {
    if (this.obs.some(o => pushCircle(x, z, 0.08, o))) return false;
    this.fires.push({ id: this.fires.length + 1, x, z, I, I0: I, out: false, tSeen: null, tOut: null, hits: 0, heat: 0 });
    this.done = null; return true;
  }

  // ---------- dastur ----------
  load(code) {
    const self = this;
    const hw = {
      trigPin: () => self.P.TRIG,
      onSerial: (s, w) => self.hooks.onSerial(s, w),
      onServoMove: () => self.hooks.onEvent('servo'),
      analogRead: p => self.aRead(p),
      pulseIn(pin, state, timeout = 1000000) {
        const B = self.board;
        if (pin === self.P.ECHO && B.trigSeen && state === 1) {
          B.trigSeen = false;
          const d = self.sonar();
          const us = d >= 4 ? 38000 : d * 100 * 58.3 + rnd(-10, 10);
          if (us > timeout) return { value: 0, wait: timeout };
          return { value: Math.round(us), wait: us + 450 };
        }
        if (pin === self.P.ECHO) B.warnOnce('trig', "pulseIn(): TRIG impulsi yuborilmagan yoki TRIG pini ulanishdagidan farq qiladi.");
        else B.warnOnce('echo' + pin, `pulseIn(${pin}): bu pinga ECHO ulanmagan (ulanishda ECHO = ${self.P.ECHO}).`);
        return { value: 0, wait: Math.min(timeout, 1000000) };
      }
    };
    this.board = new Board(hw); this.runner = new Runner(this.board); this.err = null;
    try { this.runner.load(code); return { ok: true }; } catch (e) { this.err = explainError(e); return { ok: false, error: this.err }; }
  }

  aRead(p) {
    if (p < 14) p += 14;
    const P = this.P, s = this.lastSens;
    const noise = this.wiring.gnd ? 5 : 160;
    let v = null;
    if (p === P.OLOV_CHAP) v = s.L; else if (p === P.OLOV_MARKAZ) v = s.M; else if (p === P.OLOV_ONG) v = s.R;
    if (v == null) { this.board.warnOnce('an' + p, `A${p - 14} piniga hech narsa ulanmagan — analogRead() tasodifiy qiymat qaytaradi. Ulanishdagi pinlarni tekshiring.`); return Math.round(rnd(250, 600)); }
    return Math.round(clamp(v + rnd(-noise, noise), 0, 1023));
  }

  // ---------- sensorlar ----------
  blocked = (sx, sz, dx, dz, d) => this.obs.some(o => !o.wallOuter && rayObs(sx, sz, dx, dz, o) < d - 0.06);
  sources() { const s = this.fires.filter(f => !f.out); if (this.sun) s.push({ x: WINDOW.x, z: WINDOW.z + 0.05, I: WINDOW.I, sun: true }); return s; }
  sensors() {
    const r = this.robot, src = this.sources();
    const fx = Math.cos(r.a), fz = Math.sin(r.a), rx = -Math.sin(r.a), rz = Math.cos(r.a);
    const out = {};
    [['L', -1], ['M', 0], ['R', 1]].forEach(([k, s]) => {
      const sx = r.x + fx * R.SENSOR_FWD + rx * s * 0.045, sz = r.z + fz * R.SENSOR_FWD + rz * s * 0.045;
      out[k] = flameAO(flameSignal(sx, sz, r.a + s * R.SENSOR_ANG, src, this.blocked));
    });
    return out;
  }
  sonar() {
    const r = this.robot;
    const ox = r.x + Math.cos(r.a) * 0.13, oz = r.z + Math.sin(r.a) * 0.13;
    let best = Infinity;
    for (const da of [-0.22, -0.11, 0, 0.11, 0.22]) {
      const dx = Math.cos(r.a + da), dz = Math.sin(r.a + da);
      for (const o of this.obs) { const t = rayObs(ox, oz, dx, dz, o); if (t < best) best = t; }
    }
    this.lastSonar = best;
    return best;
  }

  // ---------- qadam ----------
  step(dt) {
    const r = this.robot, P = this.P, B = this.board;
    this.lastSens = this.sensors();
    if (this.runner && !this.err) {
      this.runner.runUntil(B.clock + dt * 1000);
      if (this.runner.error) { this.err = explainError(this.runner.error); this.hooks.onEvent('error', this.err); }
    }
    // chiqishlar
    let tl = 0, tr = 0;
    if (this.manual) { tl = this.manual[0]; tr = this.manual[1]; }
    else if (B) {
      const side = (en, a, b) => {
        const dir = B.val[a] && !B.val[b] ? 1 : (!B.val[a] && B.val[b] ? -1 : 0);
        const pwm = B.level(en) * 255;
        return dir * VMAX * clamp((pwm - DEAD) / (255 - DEAD), 0, 1);
      };
      tl = side(P.ENA, P.IN1, P.IN2); tr = side(P.ENB, P.IN3, P.IN4);
      const sv = B.servos.find(s => s.pin === P.SERVO);
      if (sv) r.servo += clamp(sv.angle - r.servo, -400 * dt, 400 * dt);
      if (!this.wiring.gnd && sv) r.servo += rnd(-3, 3);
      const want = B.mode[P.NASOS] === 1 && B.val[P.NASOS] === 1;
      if (want && this.wiring.pump === 'pin') { this.alert('pumppin', { title: "Nasos aylanmadi: u Arduino piniga to'g'ridan-to'g'ri ulangan", body: "Kod nasosni yoqdi (HIGH), lekin pin 40 mA dan ortiq tok bera olmaydi — nasosga esa ≈ 400 mA kerak. Haqiqiy robotda pin kuyib qolardi.", fix: "«Ulash» bo'limida nasosni rele yoki MOSFET orqali ulang." }); r.pump = false; }
      else r.pump = want && this.water > 0;
      if (want && this.water <= 0) this.alert('empty', { title: '💧 Suv tugadi!', body: `Idishdagi ${R.TANK_ML} ml suv sarflandi. Nasos bo'sh aylanmoqda — bu nasosni buzadi.`, fix: "Suvni tejang: nasosni faqat olovga yaqin kelganda yoqing, soploni olovga qarating (servo), o'chganini tekshirib nasosni darhol o'chiring." });
      r.led = !!B.val[P.LED];
    }
    const k = Math.min(1, dt / 0.12);
    r.vL += (tl - r.vL) * k; r.vR += (tr - r.vR) * k;
    const v = (r.vL + r.vR) / 2, w = (r.vL - r.vR) / R.TRACK;
    r.a += w * dt;
    const ox = r.x, oz = r.z;
    r.x += Math.cos(r.a) * v * dt; r.z += Math.sin(r.a) * v * dt;
    let hit = false;
    for (let it = 0; it < 2; it++) for (const o of this.obs) { const p = pushCircle(r.x, r.z, R.RADIUS, o); if (p) { r.x += p[0]; r.z += p[1]; hit = true; } }
    if (hit && Math.abs(v) > 0.05 && this.t - this.bumpT > 0.8) { this.bumpT = this.t; this.stats.bumps++; this.hooks.onEvent('bump'); }
    const moved = Math.hypot(r.x - ox, r.z - oz); this.stats.dist += moved; r.wheel += v * dt / 0.033;
    // olov
    for (const f of this.fires) {
      if (f.out) continue;
      f.I = Math.min(1, f.I + 0.004 * dt);
      const d = Math.hypot(f.x - r.x, f.z - r.z);
      if (d < R.RADIUS + 0.05 + 0.07 * f.I + 0.05 && f.I > 0.25) f.heat += dt; else f.heat = Math.max(0, f.heat - dt);
      if (f.heat > 1.5) { f.heat = -5; this.stats.overheat++; this.alert('heat' + f.id, { title: '🌡 Robot olovga juda yaqin keldi — qizib ketdi!', body: "Olovga 15–20 sm dan yaqin kelganda plastik qismlar eriydi, simlar izolyatsiyasi buziladi.", fix: "YAQIN chegarasini kattaroq qiling (masalan 300) — robot uzoqroqda to'xtab purkaydi. Soplo 50–60 sm ga yetadi." }); }
      if (f.tSeen == null && this.lastSens.M < 900) {
        const fx = Math.cos(r.a), fz = Math.sin(r.a);
        const dot = ((f.x - r.x) * fx + (f.z - r.z) * fz) / Math.max(0.01, d);
        if (dot > 0.6 && !this.blocked(r.x, r.z, (f.x - r.x) / d, (f.z - r.z) / d, d)) f.tSeen = this.t;
      }
    }
    // suv
    if (r.pump) {
      const ml = R.PUMP_MLS * dt; this.water = Math.max(0, this.water - ml); this.stats.used += ml;
      this.dropAcc += R.DROPS_PER_S * dt;
      const yaw0 = r.a - (r.servo - 90) * Math.PI / 180;
      const nx = r.x + Math.cos(r.a) * R.NOZZLE_FWD, nz = r.z + Math.sin(r.a) * R.NOZZLE_FWD;
      while (this.dropAcc >= 1) {
        this.dropAcc--;
        const yaw = yaw0 + rnd(-0.035, 0.035), el = R.JET_ELEV + rnd(-0.03, 0.03), sp = R.JET_V * rnd(0.94, 1.04);
        this.drops.push({ x: nx + Math.cos(yaw) * 0.07, y: R.NOZZLE_H, z: nz + Math.sin(yaw) * 0.07, vx: Math.cos(yaw) * Math.cos(el) * sp, vy: Math.sin(el) * sp, vz: Math.sin(yaw) * Math.cos(el) * sp });
      }
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.vy -= 9.81 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      let gone = false;
      for (const f of this.fires) {
        if (f.out) continue;
        if (Math.hypot(d.x - f.x, d.z - f.z) < 0.1 + 0.08 * f.I && d.y < 0.11 + 0.25 * f.I) {
          f.I -= 0.012; f.hits++; this.stats.hits++; gone = true;
          if (f.I < 0.06) { f.out = true; f.I = 0; f.tOut = this.t; this.hooks.onEvent('out', f); if (this.fires.every(q => q.out)) { this.done = { t: this.t }; this.hooks.onEvent('done', this.summary()); } }
          break;
        }
      }
      if (!gone && (d.y <= 0 || this.obs.some(o => pushCircle(d.x, d.z, 0.002, o)))) {
        gone = true; this.stats.miss++;
        if (d.y <= 0.01) { const p = this.puddles.find(q => Math.hypot(q.x - d.x, q.z - d.z) < 0.05); if (p) p.s = Math.min(0.09, p.s + 0.002); else if (this.puddles.length < 220) this.puddles.push({ x: d.x, z: d.z, s: 0.025 }); }
      }
      if (gone) this.drops.splice(i, 1);
    }
    this.t += dt;
  }
  alert(key, a) { if (this.alerted.has(key)) return; this.alerted.add(key); this.hooks.onAlert(a); }
  summary() {
    const s = this.stats, n = this.fires.length, out = this.fires.filter(f => f.out).length;
    const acc = s.hits + s.miss ? s.hits / (s.hits + s.miss) : 0;
    let stars = out === n && n ? 1 : 0;
    if (stars && acc > 0.35 && s.used < R.TANK_ML * 0.75) stars++;
    if (stars === 2 && s.bumps <= 2 && s.overheat === 0) stars++;
    return { out, n, t: this.done ? this.done.t : this.t, used: s.used, acc, bumps: s.bumps, overheat: s.overheat, dist: s.dist, stars };
  }
}
