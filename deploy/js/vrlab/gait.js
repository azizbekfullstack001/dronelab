// Yurish: talabaning qadami o'z tanasiga nisbatan hisoblanadi. Faza bosib o'tilgan masofadan olinadi, tayanch oyoq tana tezligida orqaga
// ketadi (ya'ni polda bir joyda turadi), ikkinchisi esa oldinga o'tadi: tovon ko'tariladi, tizza bukiladi, oyoq tovonga tushadi.
// Tezlik ildizning haqiqiy siljishidan o'lchanadi — uni kim harakatlantirgani (klaviatura, joystik, do'st) farq qilmaydi.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wp = o => o.getWorldPosition(V()), { sin, cos, PI, hypot, abs, min, max } = Math;
const clamp = (x, a, b) => max(a, min(b, x)), smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, frac = x => x - Math.floor(x), wrap = a => Math.atan2(sin(a), cos(a)), lerp = (a, b, k) => a + (b - a) * k;
const AY = V(0, 1, 0), AX = V(1, 0, 0), SIDES = [['R', 0], ['L', 0.5]], TAU = PI * 2;
const hermite = (a, b, ma, mb, t) => { const t2 = t * t, t3 = t2 * t; return a * (2 * t3 - 3 * t2 + 1) + ma * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + mb * (t3 - t2); };

export class Gait {
  // av — AvatarStudent (suyaklari tinch holatda bo'lishi kerak)
  constructor(av) {
    this.av = av; const r = av.root, B = av.bones, iq = r.getWorldQuaternion(new THREE.Quaternion()).invert(), loc = b => r.worldToLocal(wp(b)); this.leg = {};
    for (const s of ['R', 'L']) { const h = loc(B['th' + s]), k = loc(B['kn' + s]), a = loc(B['ft' + s]), t = loc(B['toe' + s]); this.leg[s] = { l1: h.distanceTo(k), l2: k.distanceTo(a), a, hip: h.y, toeY: t.y, h: a.y - t.y, l: hypot(t.x - a.x, t.z - a.z), heel: 0.06, fq: iq.clone().multiply(B['ft' + s].getWorldQuaternion(new THREE.Quaternion())) }; }
    this.len = this.leg.R.l1 + this.leg.R.l2; this.reset();
  }
  ground(x, z) { const g = this.av.groundAt; return g ? g(x, z) : this.av.root.position.y; }
  reset() {
    const r = this.av.root, p = r.position; Object.assign(this, { x: p.x, y: p.y, z: p.z, yaw: r.rotation.y, lx: 0, lz: 0, dx: 0, dz: 1, v: 0, ph: this.ph ? Math.round(this.ph * 2) / 2 + 0.15 : 0.15, amp: 0, run: 0, S: 1, D: 0.6, st: 0, mark: 0, safe: 0, base: 0, acc: 0, turn: 0, fast: 0, on: false, f: {} });
    for (const [s, off] of SIDES) { const f = this.f[s] = { x: 0, z: 0, yaw: this.yaw, gy: 0, g0: 0, lift: 0, pitch: 0, tb: 0, sw: false, adj: 0, a0: 0, a1: 0, off }; this.put(s, f, 0, 0, 0); f.gy = f.g0 = this.ground(...this.mid(f)); }
  }
  // oyoqning tanaga nisbatan o'rni → dunyo: d — harakat yo'nalishi bo'ylab siljish, lat — oyoqlar orasi
  put(s, f, d, narrow, open) {
    const p = this.av.root.position, y = this.av.root.rotation.y, a = this.leg[s].a, sg = Math.sign(a.x) || 1, lx = a.x * (1 - narrow) + sg * open + this.dx * d, lz = a.z + this.dz * d, c = cos(y), n = sin(y);
    f.x = p.x + lx * c + lz * n; f.z = p.z - lx * n + lz * c; f.yaw = y + sg * 0.09;
  }
  mid(f) { const k = 0.06; return [f.x + sin(f.yaw) * k, f.z + cos(f.yaw) * k]; }
  // oyoq devor yoki mebel ichiga tushmaydi
  clear(f) { const c = this.av.clearFoot; if (!c) return; for (const k of [0.17, 0.05, -0.06, 0.17]) { const x = f.x + sin(f.yaw) * k, z = f.z + cos(f.yaw) * k, q = c(x, z); if (q) { f.x += q[0] - x; f.z += q[1] - z; } } }

  update(dt) {
    const r = this.av.root, P = r.position, yaw = r.rotation.y; let mx = P.x - this.x, mz = P.z - this.z; if (hypot(mx, mz) > 0.8 || abs(P.y - this.y) > 1.2) { this.reset(); mx = mz = 0; } this.x = P.x; this.y = P.y; this.z = P.z;
    const dist = hypot(mx, mz), c = cos(yaw), n = sin(yaw), k = min(1, dt * 14), turn = dt > 0 ? wrap(yaw - this.yaw) / dt : 0; this.yaw = yaw; this.turn += (clamp(turn, -6, 6) - this.turn) * min(1, dt * 7);
    if (dt > 0) { this.lx += ((mx * c - mz * n) / dt - this.lx) * k; this.lz += ((mx * n + mz * c) / dt - this.lz) * k; } const v0 = this.v, v = this.v = hypot(this.lx, this.lz), moving = v > 0.12;
    if (moving) { const q = min(1, dt * 12); this.dx += (this.lx / v - this.dx) * q; this.dz += (this.lz / v - this.dz) * q; const l = hypot(this.dx, this.dz) || 1; this.dx /= l; this.dz /= l; }
    const fwd = this.dz, side = abs(this.dx), stair = !!(this.av.onStairs && this.av.onStairs()); this.stair = stair; this.st += ((stair ? 1 : 0) - this.st) * min(1, dt * 9); this.fast = stair && v > 1.1 ? this.fast + dt : 0;
    const run = this.run = stair ? 0 : smooth((v - 2.3) / 0.9), R0 = lerp(0.62 + 0.52 * v, 1.12 + 0.4 * v, run) * (1 - 0.42 * side) * (fwd < -0.3 ? 0.82 : 1), S1 = stair ? (this.fast > 0.35 ? 1.2 : 0.6) : R0, D1 = stair ? 0.6 : lerp(0.6, 0.36, run);
    if (!this.on && moving) { this.on = true; this.S = S1; this.D = D1; if (this.amp < 0.15) this.ph = Math.floor(this.ph) + (sin(this.ph * TAU) > 0 ? 0.32 : 0.82); } else if (!moving) this.on = false;
    if (moving) { this.S += (S1 - this.S) * min(1, dt * 9); this.D += (D1 - this.D) * min(1, dt * 9); } const S = this.S, D = this.D;
    this.amp += ((moving ? 1 : 0) - this.amp) * min(1, dt * (moving ? 9 : 7.5)); if (!moving && this.amp < 0.01) this.amp = 0;
    this.mark += ((moving ? 0 : clamp((abs(this.turn) - 0.5) / 1.6, 0, 1)) - this.mark) * min(1, dt * 8); if (this.mark < 0.01) this.mark = 0;      // joyida burilganda oyoqlar navbatma-navbat bosib turadi
    const amp = this.amp, mark = this.mark; this.ph += moving ? dist / max(0.25, S) : dt * 1.35 * max(amp > 0.06 ? amp : 0, mark);
    const half = S * D / 2, bias = lerp(-0.045, -0.03, run) * (1 - side) * (stair ? 0 : 1), nar = lerp(0.36, 0.55, run) * (1 - side) * amp * (1 - this.st * 0.6), open = 0.05 * side * amp, still = 1 - amp, calm = 1 - 0.65 * this.st, fk = clamp(fwd * 1.3, -0.35, 1);
    for (const [s, off] of SIDES) {
      const f = this.f[s], p = frac(this.ph + off), w = (p - D) / (1 - D); let d, pitch, tb, lift = 0; const HS = lerp(0.33, 0.12, run) * calm * max(0, fk), TO = lerp(0.72, 0.95, run) * calm * max(0.3, fk);
      if (p < D) {
        const u = p / D; if (f.sw) { f.sw = false; f.adj = f.a1; f.gy = f.g1 ?? f.gy; } d = half * (1 - 2 * u); pitch = -HS * (1 - smooth(u / 0.2)) + TO * smooth((u - lerp(0.6, 0.45, run)) / lerp(0.4, 0.55, run)); tb = min(0, pitch);
      } else {
        const m = -S * (1 - D); d = hermite(-half, half, m, m, w); pitch = lerp(TO * (1 + 0.12 * sin(min(1, w * 3) * PI)), -HS, smooth((w - 0.08) / 0.72)); tb = pitch * smooth(w * 3);
        const kick = Math.pow(sin(PI * Math.pow(w, 0.72)), 1.5); lift = sin(PI * w) * lerp(0.035, 0.05, run) + kick * lerp(0.035, 0.27, run) * (1 - 0.7 * this.st) * max(0.35, fk);
        if (!f.sw) { f.sw = true; f.g0 = f.gy; f.a0 = f.adj; f.a1 = 0; f.pk = false; }
        // qadam tushadigan joy: tana unga yetguncha yuradigan masofa ham qo'shiladi; zinada pog'ona o'rtasiga moslanadi
        const go = (1 - p) * S + half + bias, q = { x: 0, z: 0, yaw }; this.put(s, q, go * amp, nar, open); let [tx, tz] = this.mid(q); const sn = this.av.snapFoot, t = sn && amp > 0.3 ? sn(tx, tz) : null;
        if (t) { const e = (t[0] - tx) * (this.dx * c + this.dz * n) + (t[1] - tz) * (this.dz * c - this.dx * n); f.a1 = clamp(e, -0.17, 0.17); tx = t[0]; tz = t[1]; } else if (!f.pk) { f.a1 = 0; if (sn && amp > 0.3) for (let j = 0; j < 7; j++) { const X = tx + sin(yaw) * (0.15 - j * 0.03), Z = tz + cos(yaw) * (0.15 - j * 0.03), b = this.ground(tx - sin(yaw) * j * 0.03, tz - cos(yaw) * j * 0.03); if (abs(this.ground(X, Z) - b) < 0.04) { f.a1 = -j * 0.03; tx -= sin(yaw) * j * 0.03; tz -= cos(yaw) * j * 0.03; break; } } } f.pk = !!t; f.g1 = this.ground(tx, tz); if (abs(f.g1 - P.y) > 0.75) f.g1 = f.g0;
      }
      const e = f.sw ? smooth(w) : 1; this.put(s, f, (d + bias + (f.sw ? lerp(f.a0, f.a1, e) : f.adj)) * amp, nar, open); this.clear(f);
      // tayanch oyoqning uchi oldindagi pog'ona ichiga kirmaydi: zina oldida to'xtaydi
      if (!f.sw && !f.pk && fwd > 0.3) for (let j = 0, l = this.leg[s].l + 0.02; j < 14 && this.ground(f.x + sin(f.yaw) * l, f.z + cos(f.yaw) * l) - f.gy > 0.1; j++) { f.x -= sin(f.yaw) * 0.01; f.z -= cos(f.yaw) * 0.01; }
      if (f.sw) { const up = f.g1 > f.g0, h = abs(f.g1 - f.g0); f.gy = lerp(f.g0, f.g1, up ? smooth(w / 0.45) : smooth((w - 0.3) / 0.7)); lift += min(0.06, h * 0.35) * sin(PI * w); if (stair) { const t = this.ground(f.x + sin(f.yaw) * 0.15, f.z + cos(f.yaw) * 0.15); if (t - P.y < 0.4) f.gy = max(f.gy, t - lift * amp * 0.8); } } else if (amp < 0.5 || !stair) { const g = this.ground(...this.mid(f)); f.gy += (g - f.gy) * min(1, dt * 14); }
      f.lift = lift * amp + (f.sw ? 0.045 * sin(PI * w) * mark : 0); f.pitch = pitch * amp + (f.sw ? 0.2 * sin(PI * w) * mark : 0); f.tb = tb * amp;
    }
    // tos: qadam o'rtasida yuqorida, ikkala oyoq polda bo'lganda pastda; yugurganda aksincha — tayanchda prujina kabi cho'kadi
    const bob = lerp(0.026 - 0.016 * cos(2 * TAU * (this.ph - 0.3)), 0.062 + 0.03 * cos(2 * TAU * (this.ph - 0.17)), run); this.base = amp * bob * (1 - 0.6 * this.st) + still * (clamp(P.y - min(this.f.R.gy, this.f.L.gy), -0.2, 0.2) + 0.004);
    this.acc += ((dt > 0 ? clamp((v - v0) / dt, -14, 14) : 0) - this.acc) * min(1, dt * 7);
    const C = cos(this.ph * TAU), N = sin(this.ph * TAU), e = clamp(v / 1.7, 0.25, 1), F = max(0.25, abs(fwd));
    const B = { hy: 0.1 * C * e * F, cy: -lerp(0.11, 0.2, run) * C * e * F, hr: -0.045 * N * e, cr: 0.022 * N * e, hp: lerp(0.01, 0.07, run), cp: lerp(0.035, 0.17, run) * clamp(fwd * 1.5, -0.4, 1) + this.st * 0.09, x: -0.02 * N / this.len };
    return { B, arm: s => this.arm(s), run, stair, amp, acc: this.acc * Math.sign(fwd || 1), bank: clamp(this.turn * v * 0.018, -0.12, 0.12), len: this.len };
  }
  // qo'llar qarama-qarshi oyoq bilan birga chiqadi; tirsak oldinga chiqishda ko'proq bukiladi, yugurganda deyarli to'g'ri burchak
  arm(s) {
    const q = -cos((this.ph + (s === 'R' ? 0 : 0.5)) * TAU), run = this.run, e = clamp(this.v / 1.7, 0.2, 1) * (0.35 + 0.65 * abs(this.dz)) * (1 - 0.35 * this.st), a = 0.03 - 0.08 * run + q * lerp(0.36, 0.6, run) * e, b = a + lerp(0.2 + 0.1 * (q + 1) * e, 1.35 + 0.18 * q, run);
    return { ux: 0.13, uy: -cos(a), uz: sin(a), fx: lerp(0.05, -0.22, run), fy: -cos(b), fz: sin(b) };
  }

  // to'piqning dunyodagi nuqtasi: tovon ko'tarilsa panja barmoqlar bo'g'imi, barmoqlar ko'tarilsa tovon atrofida buriladi
  ankle(s) {
    const f = this.f[s], g = this.leg[s], a = f.pitch, c = cos(a), n = sin(a); let fw, y;
    if (a >= 0) { fw = g.l - g.l * c + g.h * n; y = g.toeY + g.h * c + g.l * n; } else { const h = g.toeY + g.h; fw = h * n + g.heel * c - g.heel; y = h * c - g.heel * n; }
    return V(f.x + sin(f.yaw) * fw, f.gy + y + f.lift, f.z + cos(f.yaw) * fw);
  }
  // tos tik turgandagidan qancha past: oyoq yetmay qolsa yana biroz pasayadi, tizza hech qachon taranglashib qolmaydi
  pelvis(dt) {
    const B = this.av.bones; let need = 0; for (const [s, off] of SIDES) { const f = this.f[s], q = f.sw ? smooth(((frac(this.ph + off) - this.D) / (1 - this.D) - 0.55) / 0.4) * this.amp : 1; if (q < 0.02) continue; const g = this.leg[s], H = wp(B['th' + s]), A = this.ankle(s), R = (g.l1 + g.l2) * 0.992, d2 = min(R * R * 0.9, (H.x - A.x) ** 2 + (H.z - A.z) ** 2); need = max(need, q * (H.y - this.base - A.y - Math.sqrt(R * R - d2))); }
    need = clamp(need, 0, 0.22 + 0.16 * this.st); this.safe += (need - this.safe) * min(1, dt * (need > this.safe ? 26 + 20 * this.run : 10)); return this.base + this.safe;
  }
  // oyoqlarni yechish: son → tizza → to'piq; tizza doim oyoq uchi qaragan tomonga bukiladi
  solve(aim) {
    const B = this.av.bones; for (const s of ['R', 'L']) {
      const g = this.leg[s], f = this.f[s], th = B['th' + s], kn = B['kn' + s], ft = B['ft' + s], H = wp(th), d = this.ankle(s).sub(H), L = clamp(d.length(), abs(g.l1 - g.l2) + 0.12, (g.l1 + g.l2) * 0.998); d.setLength(L); const n = d.clone().normalize();
      const pole = V(sin(f.yaw), 0.12, cos(f.yaw)); pole.addScaledVector(n, -pole.dot(n)).normalize(); const c = clamp((g.l1 * g.l1 + L * L - g.l2 * g.l2) / (2 * g.l1 * L), -1, 1);
      aim(th, kn, n.clone().multiplyScalar(c * g.l1).addScaledVector(pole, Math.sqrt(1 - c * c) * g.l1)); aim(kn, ft, H.clone().add(d).sub(wp(kn)));
      const q = new THREE.Quaternion().setFromAxisAngle(AY, f.yaw).multiply(new THREE.Quaternion().setFromAxisAngle(AX, f.pitch)).multiply(g.fq); ft.quaternion.copy(ft.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); ft.updateMatrixWorld(true);
      const bend = clamp(f.tb - f.pitch, -0.9, 0.35); if (abs(bend) > 0.01) { const t = B['toe' + s], ax = AX.clone().applyAxisAngle(AY, f.yaw), pq = t.parent.getWorldQuaternion(new THREE.Quaternion()), tq = pq.clone().multiply(t.quaternion).premultiply(new THREE.Quaternion().setFromAxisAngle(ax, bend)); t.quaternion.copy(pq.invert().multiply(tq)); t.updateMatrixWorld(true); }
    }
  }
}
