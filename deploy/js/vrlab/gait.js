// Yurish: tayanch oyoq polning bir nuqtasiga qadaladi, ikkinchisi keyingi qadam joyiga ko'chadi. Oyoqlar IK bilan yechiladi,
// shuning uchun istalgan tezlik va yo'nalishda (oldinga, orqaga, yonga, burilishda) poyabzal polda sirg'anmaydi.
// Tezlik va yo'nalish ildizning haqiqiy siljishidan o'lchanadi — uni kim harakatlantirgani (klaviatura, joystik, tarmoq) farq qilmaydi.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wp = o => o.getWorldPosition(V());
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, frac = x => x - Math.floor(x), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const UP = V(0, 1, 0), X = V(1, 0, 0);

export class Gait {
  // av — AvatarStudent (suyaklari tinch holatda bo'lishi kerak)
  constructor(av) {
    this.av = av; const r = av.root, B = av.bones, iq = r.getWorldQuaternion(new THREE.Quaternion()).invert(), loc = b => r.worldToLocal(wp(b)); this.leg = {};
    for (const s of ['R', 'L']) { const h = loc(B['th' + s]), k = loc(B['kn' + s]), a = loc(B['ft' + s]), t = loc(B['toe' + s]); this.leg[s] = { l1: h.distanceTo(k), l2: k.distanceTo(a), a, toeY: t.y, h: a.y - t.y, l: Math.hypot(t.x - a.x, t.z - a.z), fq: iq.clone().multiply(B['ft' + s].getWorldQuaternion(new THREE.Quaternion())) }; }
    this.reset();
  }
  home(s, yaw) { const a = this.leg[s].a, P = this.av.root.position, c = Math.cos(yaw), n = Math.sin(yaw); return { x: P.x + a.x * c + a.z * n, z: P.z - a.x * n + a.z * c }; }
  reset() { const r = this.av.root, y = r.rotation.y; this.x = r.position.x; this.z = r.position.z; this.vx = this.vz = this.ph = this.drop = this.v = this.run = 0; this.on = false; this.st = null; this.f = {}; for (const s of ['R', 'L']) this.f[s] = { ...this.home(s, y), yaw: y, sw: false, lift: 0, pitch: 0, end: 0 }; }

  // qadam holatini yangilash; qaytaradi: qo'llar tebranishi va tana burilishi uchun −1…1 qiymatlar
  update(dt) {
    const r = this.av.root, P = r.position, yaw = r.rotation.y; let dx = P.x - this.x, dz = P.z - this.z; if (Math.hypot(dx, dz) > 0.8) { this.reset(); dx = dz = 0; } this.x = P.x; this.z = P.z;
    const k = Math.min(1, dt * 14); if (dt > 0) { this.vx += (dx / dt - this.vx) * k; this.vz += (dz / dt - this.vz) * k; }
    const v = this.v = Math.hypot(this.vx, this.vz), dist = Math.hypot(dx, dz), run = this.run = clamp((v - 2.3) / 1.1, 0, 1), duty = 0.62 - 0.22 * run, S = 2 * clamp(0.33 + 0.185 * v, 0.3, 1.05), ux = v > 1e-4 ? this.vx / v : 0, uz = v > 1e-4 ? this.vz / v : 0, m = Math.min(1, v / 1.2);
    if (v > 0.14) {
      if (!this.on) {                                                       // yurish boshlandi: orqadagi oyoq birinchi ko'tariladi
        this.on = true; const b = s => { const h = this.home(s, yaw), f = this.f[s]; return (f.x - h.x) * ux + (f.z - h.z) * uz; }, first = this.st ? this.st.s : b('R') <= b('L') ? 'R' : 'L'; this.ph = Math.floor(this.ph) + 1 + (first === 'R' ? duty : duty - 0.5); this.st = null;
      }
      this.ph += dist / S;
      for (const [s, off] of [['R', 0], ['L', 0.5]]) {
        const f = this.f[s], p = frac(this.ph + off), h = this.home(s, yaw), along = Math.sin(f.yaw) * ux + Math.cos(f.yaw) * uz, roll = clamp(along, 0, 1) * m, off1 = (0.5 + 0.3 * run) * roll, strike = 0.28 * roll * (1 - run * 0.7);
        if (p < duty) { f.sw = false; f.lift = 0; const q = p / duty; f.pitch = q < 0.16 ? -strike * (1 - q / 0.16) : off1 * smooth((q - 0.52) / 0.48); f.end = f.pitch; }
        else {
          if (!f.sw) { f.sw = true; f.fx = f.x - h.x; f.fz = f.z - h.z; f.fy = f.yaw; f.end = Math.max(0, f.pitch); }
          const u = (p - duty) / (1 - duty), e = smooth(u), ahead = S * duty / 2; f.x = h.x + f.fx + (ux * ahead - f.fx) * e; f.z = h.z + f.fz + (uz * ahead - f.fz) * e; f.yaw = f.fy + wrap(yaw - f.fy) * e;
          f.lift = Math.sin(Math.PI * Math.pow(u, 0.85)) * (0.055 + 0.085 * run + 0.02 * m); f.pitch = u < 0.45 ? f.end * (1 - u / 0.45) : -strike * smooth((u - 0.45) / 0.55);
        }
      }
    } else {                                                                // to'xtash va joyida burilish: oyoqlar birin-ketin o'z o'rniga qadam tashlaydi
      if (this.on) { this.on = false; const s = ['R', 'L'].find(x => this.f[x].sw); if (s) this.begin(s, 0.35); }
      if (!this.st) { const er = s => { const h = this.home(s, yaw), f = this.f[s]; return Math.hypot(f.x - h.x, f.z - h.z) + Math.abs(wrap(yaw - f.yaw)) * 0.14; }, s = er('R') > er('L') ? 'R' : 'L'; if (er(s) > 0.055) this.begin(s, 0); }
      for (const s of ['R', 'L']) { const f = this.f[s]; if (!this.st || this.st.s !== s) { f.sw = false; f.lift = 0; f.pitch += (0 - f.pitch) * Math.min(1, dt * 12); } }
      if (this.st) { const q = this.st, f = this.f[q.s], h = this.home(q.s, yaw); q.t = Math.min(1, q.t + dt / 0.26); const e = smooth(q.t); f.x = q.x + (h.x - q.x) * e; f.z = q.z + (h.z - q.z) * e; f.yaw = q.yaw + wrap(yaw - q.yaw) * e; f.lift = q.l * (1 - e) + Math.sin(Math.PI * q.t) * 0.04; f.pitch = q.p * (1 - e); if (q.t >= 1) { f.lift = 0; this.st = null; } }
    }
    const fa = s => { const h = this.home(s, yaw), f = this.f[s]; return clamp(((f.x - h.x) * Math.sin(yaw) + (f.z - h.z) * Math.cos(yaw)) / (S / 2), -1, 1); }; return { R: fa('R') * m, L: fa('L') * m, m, run };
  }
  begin(s, t) { const f = this.f[s]; this.st = { s, t, x: f.x, z: f.z, yaw: f.yaw, l: f.lift * (t ? 1 : 0), p: f.pitch }; }

  // to'piqning dunyodagi nuqtasi (tovon ko'tarilganda oyoq uchi atrofida buriladi)
  ankle(s) { const f = this.f[s], g = this.leg[s], a = Math.max(0, f.pitch), fw = g.l - (g.l * Math.cos(a) - g.h * Math.sin(a)); return V(f.x + Math.sin(f.yaw) * fw, this.av.root.position.y + g.toeY + g.h * Math.cos(a) + g.l * Math.sin(a) + f.lift, f.z + Math.cos(f.yaw) * fw); }
  // tos balandligi: oyoqlar yetadigan darajada pasayadi
  pelvis(dt) {
    const B = this.av.bones; let need = 0; for (const s of ['R', 'L']) { const g = this.leg[s], H = wp(B['th' + s]), A = this.ankle(s), R = (g.l1 + g.l2) * 0.988, d2 = Math.min(R * R * 0.9, (H.x - A.x) ** 2 + (H.z - A.z) ** 2), n = H.y - A.y - Math.sqrt(R * R - d2); if (!this.f[s].sw || n < 0.1) need = Math.max(need, n); }
    need += 0.012 * this.run; this.drop = need > this.drop ? need : this.drop + (need - this.drop) * Math.min(1, dt * 9); return this.drop;
  }
  // oyoqlarni yechish: son → tizza → to'piq
  solve(aim) {
    const av = this.av, B = av.bones; for (const s of ['R', 'L']) {
      const g = this.leg[s], f = this.f[s], th = B['th' + s], kn = B['kn' + s], ft = B['ft' + s], H = wp(th), d = this.ankle(s).sub(H), L = Math.min(d.length(), (g.l1 + g.l2) * 0.9995); d.setLength(L); const n = d.clone().normalize();
      const my = av.root.rotation.y + wrap(f.yaw - av.root.rotation.y) * 0.5, pole = V(Math.sin(my), 0.15, Math.cos(my)); pole.addScaledVector(n, -pole.dot(n)).normalize(); const c = clamp((g.l1 * g.l1 + L * L - g.l2 * g.l2) / (2 * g.l1 * L), -1, 1);
      aim(th, kn, n.clone().multiplyScalar(c * g.l1).addScaledVector(pole, Math.sqrt(1 - c * c) * g.l1)); aim(kn, ft, H.clone().add(d).sub(wp(kn)));
      const q = new THREE.Quaternion().setFromAxisAngle(UP, f.yaw).multiply(new THREE.Quaternion().setFromAxisAngle(X, f.pitch)).multiply(g.fq); ft.quaternion.copy(ft.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); ft.updateMatrixWorld(true);
      if (f.pitch > 0.01) { const t = B['toe' + s], ax = X.clone().applyAxisAngle(UP, f.yaw), pq = t.parent.getWorldQuaternion(new THREE.Quaternion()), tq = pq.clone().multiply(t.quaternion).premultiply(new THREE.Quaternion().setFromAxisAngle(ax, -f.pitch * 0.85)); t.quaternion.copy(pq.invert().multiply(tq)); t.updateMatrixWorld(true); }
    }
  }
}
