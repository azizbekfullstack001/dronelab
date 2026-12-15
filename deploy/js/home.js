// Bosh sahifa: har bir bo'limda sichqonchaga javob beradigan sahna.
// Tezlik: bitta rAF tsikli, faqat ekranda ko'rinib turgan sahna chiziladi, DOM matnlari 10 marta/s yangilanadi.
import { sfx } from './common/audio.js';

const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = (dt, k) => 1 - Math.exp(-dt * k);
const angLerp = (a, b, t) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * t; };
const INK = '#0f1e2e';

// ---- umumiy kursor holati (oyna koordinatalarida) ----
const ptr = { x: -1, y: -1, t: -1e9, touch: false };
const setPtr = e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = performance.now(); ptr.touch = e.pointerType !== 'mouse'; };
addEventListener('pointermove', setPtr, { passive: true });
addEventListener('pointerdown', setPtr, { passive: true });
document.documentElement.addEventListener('mouseleave', () => { ptr.x = -1; });
addEventListener('blur', () => { ptr.x = -1; });

// ---- ovoz: sfx faqat foydalanuvchi bosgandan keyin ishlaydi (brauzer talabi) ----
const audio = new Proxy({}, { get: (_, k) => (...a) => { if (sfx.ctx && !sfx.muted) sfx[k](...a); } });
const ARD_AR = 842 / 595; let ardImg = null, ardLoading = false;

// ---- sahna asosi ----
class Scene {
  constructor(sec) { this.sec = sec; this.cv = sec.querySelector('canvas'); this.g = new.target.gl ? null : this.cv.getContext('2d'); this.on = false; this.w = 1; this.h = 1; this.live = false; this.T = { x: 0, y: 0 }; this.ui = 0; }
  resize() {
    const r = this.cv.getBoundingClientRect(), d = Math.min(this.constructor.dprMax || 2, devicePixelRatio || 1);
    if (!r.width || !r.height) return;
    this.w = r.width; this.h = r.height; this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d);
    this.g.setTransform(d, 0, 0, d, 0, 0); this.mobile = innerWidth < 980; this.layout(); this.ready = true;
  }
  // kursor shu bo'lim ichidami? bo'lsa — kanvasdagi nuqtasi
  readPtr(now) {
    if (ptr.x < 0 || (ptr.touch && now - ptr.t > 3500)) return (this.live = false);
    const s = this.sec.getBoundingClientRect();
    if (ptr.y < s.top || ptr.y > s.bottom) return (this.live = false);
    const r = this.cv.getBoundingClientRect();
    this.T.x = clamp(ptr.x - r.left, 8, this.w - 8); this.T.y = clamp(ptr.y - r.top, 8, this.h - 8);
    return (this.live = true);
  }
  tick(dt, t, now) { this.readPtr(now); this.update(dt, t); this.g.clearRect(0, 0, this.w, this.h); this.draw(t); if ((this.ui += dt) > .1) { this.ui = 0; this.text && this.text(); } }
}

// ---- egiluvchan arqon (kabel/sim): Verlet ----
class Rope {
  constructor(n) { this.n = n; this.p = new Float32Array(n * 2); this.o = new Float32Array(n * 2); }
  init(ax, ay, bx, by, len) { this.seg = len / (this.n - 1); for (let i = 0; i < this.n; i++) { const k = i / (this.n - 1), x = ax + (bx - ax) * k, y = ay + (by - ay) * k; this.p[i * 2] = this.o[i * 2] = x; this.p[i * 2 + 1] = this.o[i * 2 + 1] = y; } }
  step(dt, ax, ay, ex, ey) {
    const p = this.p, o = this.o, n = this.n, g = 1500 * dt * dt;
    for (let i = 1; i < n - 1; i++) { const j = i * 2, vx = (p[j] - o[j]) * .985, vy = (p[j + 1] - o[j + 1]) * .985; o[j] = p[j]; o[j + 1] = p[j + 1]; p[j] += vx; p[j + 1] += vy + g; }
    for (let it = 0; it < 14; it++) {
      p[0] = ax; p[1] = ay; p[n * 2 - 2] = ex; p[n * 2 - 1] = ey;
      for (let i = 0; i < n - 1; i++) {
        const a = i * 2, b = a + 2, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], d = Math.hypot(dx, dy) || 1e-4, f = (d - this.seg) / d * .5;
        const fa = i === 0 ? 0 : 1, fb = i === n - 2 ? 0 : 1, s = f / Math.max(.5, (fa + fb) / 2);
        p[a] += dx * s * fa; p[a + 1] += dy * s * fa; p[b] -= dx * s * fb; p[b + 1] -= dy * s * fb;
      }
    }
    p[0] = ax; p[1] = ay; p[n * 2 - 2] = ex; p[n * 2 - 1] = ey;
  }
  path(g) { const p = this.p, n = this.n; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 1; i < n - 1; i++) { const mx = (p[i * 2] + p[i * 2 + 2]) / 2, my = (p[i * 2 + 1] + p[i * 2 + 3]) / 2; g.quadraticCurveTo(p[i * 2], p[i * 2 + 1], mx, my); } g.lineTo(p[n * 2 - 2], p[n * 2 - 1]); }
  at(u) { const f = clamp(u, 0, 1) * (this.n - 1), i = Math.min(this.n - 2, f | 0), k = f - i, p = this.p; return [p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * k, p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * k]; }
  endAngle() { const p = this.p, n = this.n; return Math.atan2(p[n * 2 - 1] - p[n * 2 - 5], p[n * 2 - 2] - p[n * 2 - 6]); }
  stroke(g, w, col, edge) { this.path(g); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = edge; g.lineWidth = w + 3; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = Math.max(1, w * .22); g.save(); g.translate(-w * .18, -w * .18); g.stroke(); g.restore(); }
}

// =============== 1. DRON ===============
class Drone extends Scene {
  layout() { this.load3d(); if (this.d3) this.d3.resize(this.w, this.h); this.s = clamp(Math.min(this.w / 1400, this.h / 800), .62, 1.12); if (!this.p) { this.p = { x: this.w * .74, y: this.h * .42 }; this.v = { x: 0, y: 0 }; this.yaw = 0; this.prop = 0; this.trail = []; this.tt = 0; } }
  load3d() {
    if (this.d3 || this.loading3) return; this.loading3 = true;
    const cv = document.createElement('canvas'); cv.className = 'stage stage3'; cv.setAttribute('aria-hidden', 'true'); this.cv.after(cv);
    import('./home3d.js').then(m => m.createFlyingDrone(cv)).then(d => { this.d3 = d; d.resize(this.w, this.h); this.yaw3 = .5; })
      .catch(e => { console.warn('Dron modeli yuklanmadi', e); cv.remove(); });
  }
  update(dt, t) {
    this.dt = dt; const { p, v } = this, T = this.live ? (this.d3 ? { x: this.T.x, y: this.T.y - 70 * this.s } : { x: this.T.x - 26 * this.s, y: this.T.y - 34 * this.s }) : reduce ? { x: this.w * .74, y: this.h * .42 } :
      this.mobile ? { x: this.w * .5 + Math.cos(t * .33) * this.w * .26, y: this.h * .74 + Math.sin(t * .66) * this.h * .025 } : { x: this.w * .72 + Math.cos(t * .33) * this.w * .17, y: this.h * .44 + Math.sin(t * .66) * this.h * .12 };
    const k = this.live ? 16 : 7, c = this.live ? 6.4 : 4.6;
    v.x += ((T.x - p.x) * k - v.x * c) * dt; v.y += ((T.y - p.y) * k - v.y * c) * dt;
    p.x += v.x * dt; p.y += v.y * dt;
    const sp = Math.hypot(v.x, v.y); this.sp = sp;
    if (sp > 50) this.yaw = angLerp(this.yaw, Math.atan2(v.x, -v.y), ease(dt, 3.2));
    this.prop += dt * 58;
    if ((this.tt += dt) > .03) { this.tt = 0; this.trail.push(p.x, p.y); if (this.trail.length > 90) this.trail.splice(0, 2); }
    this.tilt = { x: clamp(v.x / 700, -.32, .32), y: clamp(v.y / 700, -.32, .32) };
  }
  body(g, x, y, s, shadow, t) {
    const tl = Math.hypot(this.tilt.x, this.tilt.y), ta = Math.atan2(this.tilt.y, this.tilt.x);
    g.save(); g.translate(x, y); g.rotate(ta); g.scale(1 - tl * .45, 1); g.rotate(-ta); g.rotate(this.yaw); g.scale(s, s);
    const R = 58, arms = [-Math.PI / 4, Math.PI / 4, Math.PI * 3 / 4, -Math.PI * 3 / 4];
    g.lineCap = 'round';
    g.strokeStyle = shadow ? 'rgba(15,30,46,.13)' : INK; g.lineWidth = 9;
    g.beginPath(); for (const a of arms) { g.moveTo(0, 0); g.lineTo(Math.sin(a) * R, -Math.cos(a) * R); } g.stroke();
    arms.forEach((a, i) => {
      const mx = Math.sin(a) * R, my = -Math.cos(a) * R;
      if (shadow) { g.fillStyle = 'rgba(15,30,46,.07)'; g.beginPath(); g.arc(mx, my, 30, 0, TAU); g.fill(); return; }
      g.fillStyle = 'rgba(15,30,46,.06)'; g.strokeStyle = 'rgba(15,30,46,.16)'; g.lineWidth = 1; g.beginPath(); g.arc(mx, my, 30, 0, TAU); g.fill(); g.stroke();
      const dir = i % 2 ? 1 : -1;
      for (let b = 0; b < 3; b++) { const an = this.prop * dir - b * .32 * dir; g.strokeStyle = `rgba(15,30,46,${.55 - b * .2})`; g.lineWidth = 3; g.beginPath(); g.moveTo(mx + Math.cos(an) * 27, my + Math.sin(an) * 27); g.lineTo(mx - Math.cos(an) * 27, my - Math.sin(an) * 27); g.stroke(); }
      g.fillStyle = INK; g.beginPath(); g.arc(mx, my, 9, 0, TAU); g.fill();
      g.fillStyle = i < 2 ? '#4da3ff' : '#ff4d4f'; g.beginPath(); g.arc(mx, my, 3.2, 0, TAU); g.fill();
    });
    if (shadow) { g.fillStyle = 'rgba(15,30,46,.13)'; g.beginPath(); g.roundRect(-16, -25, 32, 50, 10); g.fill(); g.restore(); return; }
    g.fillStyle = INK; g.beginPath(); g.roundRect(-16, -25, 32, 50, 10); g.fill();
    g.fillStyle = '#26394d'; g.beginPath(); g.roundRect(-11, -17, 22, 30, 6); g.fill();
    g.fillStyle = '#0b5fff'; g.beginPath(); g.roundRect(-6, -30, 12, 8, 3); g.fill();
    g.fillStyle = '#e8edf2'; g.beginPath(); g.arc(0, 8, 6.5, 0, TAU); g.fill();
    g.fillStyle = (t * 2 | 0) % 2 ? '#46e08a' : '#1b6b45'; g.beginPath(); g.arc(0, 20, 2.4, 0, TAU); g.fill();
    g.restore();
  }
  draw(t) {
    const g = this.g, s = this.s, tr = this.trail;
    if (tr.length > 4) { g.beginPath(); g.moveTo(tr[0], tr[1]); for (let i = 2; i < tr.length; i += 2) g.lineTo(tr[i], tr[i + 1]); g.setLineDash([5, 9]); g.lineWidth = 2; g.strokeStyle = 'rgba(11,95,255,.38)'; g.stroke(); g.setLineDash([]); }
    if (this.live) { const { x, y } = this.T; g.strokeStyle = 'rgba(15,30,46,.4)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.moveTo(x - 20, y); g.lineTo(x - 15, y); g.moveTo(x + 15, y); g.lineTo(x + 20, y); g.moveTo(x, y - 20); g.lineTo(x, y - 15); g.moveTo(x, y + 15); g.lineTo(x, y + 20); g.stroke(); }
    if (this.d3) {
      // yerdagi yumshoq soya + 3D model
      const sx = this.p.x + this.tilt.x * 40, sy = this.p.y + 120 * s, r = 95 * s;
      const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, 'rgba(15,30,46,.2)'); gr.addColorStop(1, 'rgba(15,30,46,0)');
      g.save(); g.translate(sx, sy); g.scale(1, .22); g.translate(-sx, -sy); g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill(); g.restore();
      this.yaw3 += (clamp(.5 - this.v.x / 520, -.5, 1.5) - this.yaw3) * ease(this.dt || .016, 2.5);
      this.d3.draw(this.dt || .016, this.p.x, this.p.y, 250 * s, this.v.x, this.v.y, this.yaw3);
      return;
    }
    this.body(g, this.p.x + (22 + this.tilt.x * 30) * s, this.p.y + (40 + this.tilt.y * 30) * s, s * .9, true, t);
    this.body(g, this.p.x, this.p.y, s, false, t);
  }
  sound(on) {
    if (!sfx.ctx) return;
    if (!this.loop) this.loop = sfx.motorLoop(4, 85);
    const l = on && !sfx.muted ? .16 + Math.min(1, this.sp / 900) * .34 : 0;
    this.loop.set([l, l * 1.02, l * .98, l * 1.01], on ? this.sp / 60 : 0);
  }
  text() {
    this.sound(true);
    const m = 40; $('#tX').textContent = ((this.p.x - this.w / 2) / m).toFixed(1) + ' m'; $('#tY').textContent = ((this.h / 2 - this.p.y) / m).toFixed(1) + ' m';
    $('#tV').textContent = (this.sp / m).toFixed(1) + ' m/s'; $('#tH').textContent = Math.round(((this.yaw * 180 / Math.PI) % 360 + 360) % 360) + '°';
    if (this.live && !this.hinted) { this.hinted = true; $('#hint').classList.add('off'); }
  }
}

// =============== 2. ROBOT QO'L — Saralash laboratoriyasining asl 3D modeli ===============
class Arm3D extends Scene {
  static gl = true;
  resize() {
    const r = this.cv.getBoundingClientRect(); if (!r.width || !r.height) return;
    this.w = r.width; this.h = r.height; this.ready = true;
    if (!this.api && !this.loading) { this.loading = true; import('./home3d.js').then(m => { this.api = m.createArm(this.cv); this.api.resize(this.w, this.h); }).catch(e => console.warn('3D yuklanmadi', e)); }
    else if (this.api) this.api.resize(this.w, this.h);
  }
  tick(dt, t, now) {
    if (!this.api) return;
    this.readPtr(now);
    const nx = this.T.x / this.w * 2 - 1, ny = -(this.T.y / this.h * 2 - 1);
    const mv = this.api.update(dt, reduce ? 0 : t, this.live ? nx : null, ny);
    this.api.render();
    if (mv > 80 && (this.snd = (this.snd || 0) - dt) <= 0) { this.snd = .16; audio.servo(); }
    if ((this.ui += dt) > .1) { this.ui = 0; const a = this.api.angles; $('#a1').textContent = Math.round(a.b) + '°'; $('#a2').textContent = Math.round(a.s) + '°'; $('#aD').textContent = Math.round(a.e) + '°'; }
  }
}

// =============== 3. SIM VA LED ===============
class Wire extends Scene {
  layout() {
    const w = this.w, h = this.h, m = this.mobile;
    const aw = Math.min(w * (m ? .72 : .62), h * .5 * ARD_AR);
    this.ard = { x: w * .92 - aw, y: h * .05, w: aw, h: aw / ARD_AR };
    const pin = fx => ({ x: this.ard.x + this.ard.w * fx, y: this.ard.y + this.ard.h * .041 });
    this.anchor = pin(.469); this.gnd = pin(.435);
    if (!ardImg && !ardLoading) { ardLoading = true; import('./home3d.js').then(m => m.renderArduino()).then(c => { ardImg = c; }).catch(e => console.warn('Arduino modeli yuklanmadi', e)); }
    this.bb = { x: w * .06, y: h * .62, w: w * .88, h: h * .3 };
    this.led = { x: this.bb.x + this.bb.w * .72, y: this.bb.y + this.bb.h * .3 };
    this.hole = { x: this.bb.x + this.bb.w * .38, y: this.bb.y + this.bb.h * .3 };
    this.rope = new Rope(26); this.rope.init(this.anchor.x, this.anchor.y, this.hole.x - 60, this.hole.y - 120, Math.max(w, h) * .82);
    this.E = { x: this.hole.x - 80, y: this.hole.y - 140 }; this.lit = 0;
  }
  update(dt, t) {
    const T = this.live ? this.T : reduce ? { x: this.w * .3, y: this.h * .46 } : { x: this.w * .3 + Math.sin(t * .8) * 30, y: this.h * .46 + Math.cos(t * 1.1) * 14 };
    const snap = Math.hypot(T.x - this.hole.x, T.y - this.hole.y) < 34;
    const tx = snap ? this.hole.x : T.x, ty = snap ? this.hole.y - 2 : T.y;
    this.E.x += (tx - this.E.x) * ease(dt, 14); this.E.y += (ty - this.E.y) * ease(dt, 14);
    this.closed = Math.hypot(this.E.x - this.hole.x, this.E.y - this.hole.y) < 6;
    this.lit += ((this.closed ? 1 : 0) - this.lit) * ease(dt, 12);
    this.rope.step(dt, this.anchor.x, this.anchor.y + 4, this.E.x, this.E.y);
    if (this.closed !== this.sndC) { if (this.sndC !== undefined && this.on) { if (this.closed) { audio.snap(); audio.tone(1320, .14, 'sine', .12, .06); } else audio.click(); } this.sndC = this.closed; }
  }
  draw(t) {
    const g = this.g, A = this.ard, bb = this.bb;
    // Arduino UNO (asl 3D model, tepadan)
    if (ardImg) g.drawImage(ardImg, A.x, A.y, A.w, A.h);
    else { g.fillStyle = '#1f5f9e'; g.beginPath(); g.roundRect(A.x, A.y, A.w, A.h, 8); g.fill(); }
    g.font = '700 12px Archivo, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#e7f2ec';
    // breadboard
    g.fillStyle = '#f1efe9'; g.beginPath(); g.roundRect(bb.x, bb.y, bb.w, bb.h, 6); g.fill();
    g.fillStyle = 'rgba(0,0,0,.18)'; for (let r = 0; r < 5; r++) for (let c = 0; c < 30; c++) g.fillRect(bb.x + 16 + c * (bb.w - 32) / 29 - 1.5, bb.y + bb.h * .16 + r * bb.h * .14 - 1.5, 3, 3);
    g.strokeStyle = '#e5484d'; g.lineWidth = 2; g.beginPath(); g.moveTo(bb.x + 10, bb.y + bb.h * .9); g.lineTo(bb.x + bb.w - 10, bb.y + bb.h * .9); g.stroke();
    // GND simi (doim ulangan)
    g.strokeStyle = '#111'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(this.gnd.x, this.gnd.y + 6); g.bezierCurveTo(this.gnd.x + 10, A.y + A.h + 40, bb.x + bb.w * .93, bb.y - 50, bb.x + bb.w * .93, bb.y + bb.h * .9); g.stroke();
    // rezistor va LED
    const H = this.hole, L = this.led, ry = H.y;
    g.strokeStyle = '#9aa3a8'; g.lineWidth = 2; g.beginPath(); g.moveTo(H.x + 14, ry); g.lineTo(L.x - 12, ry); g.moveTo(L.x + 8, ry); g.lineTo(L.x + 8, bb.y + bb.h * .9); g.stroke();
    g.fillStyle = '#d9b38c'; g.beginPath(); g.roundRect(H.x + 40, ry - 7, 56, 14, 7); g.fill();
    for (const [o, c] of [[50, '#d22'], [60, '#d22'], [70, '#8b4513'], [84, '#c9a227']]) { g.fillStyle = c; g.fillRect(H.x + o, ry - 7, 4, 14); }
    if (this.lit > .02) { const gr = g.createRadialGradient(L.x, L.y - 18, 2, L.x, L.y - 18, 80); gr.addColorStop(0, `rgba(255,70,70,${.75 * this.lit})`); gr.addColorStop(1, 'rgba(255,70,70,0)'); g.fillStyle = gr; g.fillRect(L.x - 80, L.y - 98, 160, 160); }
    g.fillStyle = this.lit > .5 ? '#ff5b5b' : '#7a1f1f'; g.beginPath(); g.arc(L.x, L.y - 22, 11, Math.PI, 0); g.lineTo(L.x + 11, L.y - 6); g.lineTo(L.x - 11, L.y - 6); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(L.x - 6, L.y - 26, 3, 12);
    // bo'sh teshik ko'rsatkichi
    if (!this.closed) { g.strokeStyle = `rgba(70,224,138,${.5 + .4 * Math.sin(t * 5)})`; g.lineWidth = 2; g.beginPath(); g.arc(H.x, H.y, 11, 0, TAU); g.stroke(); }
    // sim (qizil) va uchi
    this.rope.stroke(g, 6, '#e5484d', '#5a1214');
    const a = this.rope.endAngle(), E = this.E;
    g.save(); g.translate(E.x, E.y); g.rotate(a); g.fillStyle = '#c9ced3'; g.fillRect(-2, -1.5, 12, 3); g.fillStyle = '#1b1b1b'; g.fillRect(-20, -5, 18, 10); g.restore();
  }
  text() { if (this.closed !== this.was) { this.was = this.closed; $('#wireSt').innerHTML = this.closed ? '<b>Zanjir yopildi.</b> Tok 13-pindan rezistor va LED orqali GND ga oqyapti, LED yondi.' : 'Zanjir ochiq. LED o\'chiq.'; } }
}

// =============== 4. RJ45 KABEL ===============
class Cable extends Scene {
  static dprMax = 1.5;
  constructor(sec) { super(sec); this.box = sec.querySelector('.stage-box'); }
  layout() {
    // qurilmalar o'ng ustundagi (stage-box) maydonga joylanadi; kanvas esa butun bo'limni qoplaydi
    const bx = this.box.getBoundingClientRect(), cr = this.cv.getBoundingClientRect(), m = this.mobile;
    const vx = bx.left - cr.left, vy = bx.top - cr.top, w = bx.width, h = bx.height;
    this.vis = { x: vx, y: vy, w, h };
    this.sw = { x: vx + w * (m ? .08 : .3), y: vy + h * .08, w: w * (m ? .84 : .62), h: Math.min(84, h * .15) };
    this.ports = []; for (let i = 0; i < 8; i++) this.ports.push({ x: this.sw.x + this.sw.w * (.08 + i * .075), y: this.sw.y + this.sw.h * .62 });
    this.anchor = this.ports[6];
    const lw = Math.min(w * (m ? .62 : .44), 320);
    this.lap = { x: vx + w * (m ? .06 : .04), y: vy + h * .5, w: lw, h: lw * .62 };
    this.port = { x: this.lap.x + this.lap.w + 4, y: this.lap.y + this.lap.h + 22 };
    if (!this.rope) { this.rope = new Rope(28); this.rope.init(this.anchor.x, this.anchor.y, this.port.x, this.port.y, 600); }
    this.E = this.E || { x: vx + w * .62, y: vy + h * .5 }; this.pul = this.pul || []; this.replies = this.replies || 0; this.spawn = 0; this.lines = this.lines || []; this.blink = 0;
  }
  // ---- laboratoriya yorlig'i kabelga ilinadi, noutbukka olib boriladi va butun ekranga ochiladi ----
  grab(a) {
    const r = a.getBoundingClientRect(), title = a.querySelector('b').textContent;
    const chip = document.createElement('div'); chip.className = 'chip'; chip.innerHTML = `<b>${title}</b><span>kabelga ilindi</span>`; document.body.append(chip);
    this.car = { ph: 0, t: 0, title, href: a.href, chip, from: { x: r.left + 8, y: r.top + r.height / 2 - 32 }, lines: ['> ' + title, 'kabel ulandi · 1 Gbit/s', 'ochilmoqda...'] };
    document.documentElement.style.overflow = 'hidden';
    audio.click(); audio.tone(520, .08, 'triangle', .1, .03);
  }
  reset() { if (this.car) { this.car.chip.remove(); this.car = null; } document.querySelectorAll('.zoomv').forEach(e => e.remove()); document.documentElement.style.overflow = ''; }
  chipAt(x, y, sc, op) { const c = this.car.chip; c.style.transform = `translate(${x}px,${y}px) scale(${sc})`; c.style.opacity = op; }
  stepCar(dt) {
    const c = this.car, cr = this.cv.getBoundingClientRect(), P = this.port, E = this.E, T = { x: P.x + 26, y: P.y };
    const sm = u => u * u * (3 - 2 * u), io = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    c.t += dt;
    if (c.ph === 0) {                       // 1) yorliq menyudan uchib kelib, vilkaga ilinadi
      const u = Math.min(1, c.t / .45), e = sm(u), hx = cr.left + E.x - 115, hy = cr.top + E.y - 78;
      this.chipAt(c.from.x + (hx - c.from.x) * e, c.from.y + (hy - c.from.y) * e, .8 + .2 * e, Math.min(1, u * 3));
      if (u >= 1) { c.ph = 1; c.t = 0; c.p0 = { x: E.x, y: E.y }; audio.whoosh(); }
    } else if (c.ph === 1) {                // 2) vilka yorliqni noutbukning portiga olib boradi
      const u = Math.min(1, c.t / 1.15), e = io(u), arc = Math.sin(Math.PI * e) * Math.min(110, Math.hypot(T.x - c.p0.x, T.y - c.p0.y) * .22);
      E.x = c.p0.x + (T.x - c.p0.x) * e; E.y = c.p0.y + (T.y - c.p0.y) * e - arc;
      this.chipAt(cr.left + E.x - 115, cr.top + E.y - 78, 1, 1);
      if (u >= 1) { c.ph = 2; c.t = 0; E.x = T.x; E.y = T.y; }
    } else if (c.ph === 2) {                // 3) ulandi: yorliq ekranga singadi
      E.x = T.x; E.y = T.y;
      const u = Math.min(1, c.t / .5), e = sm(u), L = this.lap, sx = cr.left + L.x + L.w / 2 - 115, sy = cr.top + L.y + L.h / 2 - 28, hx = cr.left + E.x - 115, hy = cr.top + E.y - 78;
      this.chipAt(hx + (sx - hx) * e, hy + (sy - hy) * e, 1 - .85 * e, 1 - e);
      if (c.t >= .9) { c.ph = 3; c.t = 0; c.chip.remove(); this.launch(c); }
    }
  }
  launch(c) {
    const cr = this.cv.getBoundingClientRect(), L = this.lap, r = { l: cr.left + L.x + 10, t: cr.top + L.y + 10, w: L.w - 20, h: L.h - 20 };
    const ov = document.createElement('div'); ov.className = 'zoomv'; ov.innerHTML = `<div class="zv-in"><b>${c.title}</b><span>ochilmoqda...</span><i></i></div>`;
    Object.assign(ov.style, { left: r.l + 'px', top: r.t + 'px', width: r.w + 'px', height: r.h + 'px' }); document.body.append(ov);
    audio.whoosh(); audio.tone(300, .5, 'sine', .08, 0, 900);
    const an = ov.animate([{ left: r.l + 'px', top: r.t + 'px', width: r.w + 'px', height: r.h + 'px' }, { left: '0px', top: '0px', width: innerWidth + 'px', height: innerHeight + 'px' }], { duration: 800, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    an.finished.then(() => { audio.success(); setTimeout(() => { location.href = c.href; }, 1000); });
  }
  update(dt, t) {
    const V = this.vis;
    if (this.car) this.stepCar(dt);
    else {
      const T = this.live ? this.T : reduce ? { x: V.x + V.w * .7, y: V.y + V.h * .5 } : { x: V.x + V.w * .78 + Math.sin(t * .7) * 30, y: V.y + V.h * .55 + Math.cos(t * .9) * 16 };
      const P = this.port, snap = Math.hypot(T.x - P.x - 26, T.y - P.y) < 42;
      const tx = snap ? P.x + 26 : T.x, ty = snap ? P.y : T.y;
      this.E.x += (tx - this.E.x) * ease(dt, 14); this.E.y += (ty - this.E.y) * ease(dt, 14);
    }
    const P = this.port, was = this.conn; this.conn = Math.hypot(this.E.x - P.x - 26, this.E.y - P.y) < 5;
    if (this.conn && !was) { this.spawn = 0; this.lines = ['C:\\> ping 192.168.1.1']; audio.snap(); audio.tone(660, .06, 'square', .05, .08); }
    if (!this.conn && was) audio.click();
    if (!this.conn) { this.pul.length = 0; }
    // kabel uzunligi masofaga moslashadi: ozgina osilib turadi (uzoqqa ham yetadi)
    const dist = Math.hypot(this.E.x - this.anchor.x, this.E.y - this.anchor.y), n = this.rope.n;
    this.rope.seg += (clamp((dist * 1.12 + 50) / (n - 1), 8, 90) - this.rope.seg) * ease(dt, 8);
    this.rope.step(dt, this.anchor.x, this.anchor.y + 6, this.E.x, this.E.y);
    if (this.conn && (this.spawn -= dt) <= 0) { this.spawn = .9; this.pul.push({ u: 1, dir: -1, c: '#ffc53d' }); }
    for (const q of this.pul) q.u += q.dir * dt * .85;
    for (let i = this.pul.length - 1; i >= 0; i--) { const q = this.pul[i]; if (q.dir < 0 && q.u <= 0) { this.pul[i] = { u: 0, dir: 1, c: '#46e08a' }; this.blink = .25; } else if (q.dir > 0 && q.u >= 1) { this.pul.splice(i, 1); this.replies++; audio.tone(1760, .05, 'sine', .07); this.lines.push(`Javob 192.168.1.1: vaqt=1ms TTL=255`); if (this.lines.length > 5) this.lines.splice(1, 1); } }
    this.blink = Math.max(0, this.blink - dt);
  }
  draw(t) {
    const g = this.g, S = this.sw, Lp = this.lap;
    // switch
    g.fillStyle = '#20262e'; g.beginPath(); g.roundRect(S.x, S.y, S.w, S.h, 6); g.fill();
    g.fillStyle = '#2d3540'; g.fillRect(S.x, S.y, S.w, 8);
    g.fillStyle = '#8fa1b3'; g.font = '700 12px Archivo, sans-serif'; g.textAlign = 'right'; g.fillText(S.w > 420 ? 'SW1  Catalyst 2960' : 'SW1', S.x + S.w - 14, S.y + S.h * .45);
    this.ports.forEach((p, i) => {
      g.fillStyle = '#0d1116'; g.fillRect(p.x - 13, p.y - 10, 26, 20); g.fillStyle = '#2b333d'; g.fillRect(p.x - 6, p.y + 6, 12, 4);
      const on = i === 6 && this.conn; g.fillStyle = on ? ((this.blink > 0 || (t * 6 | 0) % 2) ? '#46e08a' : '#1e7a48') : '#3a2a12'; g.fillRect(p.x - 12, p.y - 18, 6, 4);
    });
    // noutbuk
    g.fillStyle = '#20262e'; g.beginPath(); g.roundRect(Lp.x, Lp.y, Lp.w, Lp.h, 8); g.fill();
    g.fillStyle = this.conn ? '#0b1d33' : '#111820'; g.fillRect(Lp.x + 10, Lp.y + 10, Lp.w - 20, Lp.h - 20);
    g.font = `500 ${Math.max(10, Lp.w / 26)}px Consolas, monospace`; g.textAlign = 'left';
    if (this.conn) { g.fillStyle = '#cfe3ff'; (this.car && this.car.ph >= 2 ? this.car.lines : this.lines).forEach((l, i) => g.fillText(l, Lp.x + 20, Lp.y + 30 + i * Lp.w / 18)); }
    else { g.fillStyle = '#ff8c8c'; g.fillText('Tarmoq kabeli ulanmagan', Lp.x + 20, Lp.y + 30); }
    g.fillStyle = '#c3ccd5'; g.beginPath(); g.moveTo(Lp.x - 22, Lp.y + Lp.h + 30); g.lineTo(Lp.x, Lp.y + Lp.h); g.lineTo(Lp.x + Lp.w, Lp.y + Lp.h); g.lineTo(Lp.x + Lp.w + 22, Lp.y + Lp.h + 30); g.fill();
    g.fillStyle = '#0d1116'; g.fillRect(this.port.x - 6, this.port.y - 7, 12, 14);
    if (!this.conn) { g.strokeStyle = `rgba(11,95,255,${.45 + .4 * Math.sin(t * 5)})`; g.lineWidth = 2; g.beginPath(); g.arc(this.port.x, this.port.y, 16, 0, TAU); g.stroke(); }
    // kabel
    this.rope.stroke(g, 8, '#2563eb', '#0b2a6b');
    for (const q of this.pul) { const [x, y] = this.rope.at(q.u); g.fillStyle = q.c; g.shadowColor = q.c; g.shadowBlur = 12; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.shadowBlur = 0; }
    if (this.over && !this.car) { g.strokeStyle = `rgba(11,95,255,${.5 + .4 * Math.sin(t * 7)})`; g.lineWidth = 2.5; g.beginPath(); g.arc(this.E.x, this.E.y, 22 + 3 * Math.sin(t * 7), 0, TAU); g.stroke(); }
    // RJ45 vilka
    const a = this.conn ? Math.PI : this.rope.endAngle(), E = this.E;
    g.save(); g.translate(E.x, E.y); g.rotate(a);
    g.fillStyle = '#1d4ed8'; g.beginPath(); g.roundRect(-30, -9, 18, 18, 3); g.fill();
    g.fillStyle = 'rgba(214,232,255,.85)'; g.strokeStyle = 'rgba(15,30,46,.5)'; g.lineWidth = 1; g.beginPath(); g.roundRect(-13, -10, 30, 20, 2); g.fill(); g.stroke();
    g.fillStyle = '#c9a227'; for (let i = 0; i < 8; i++) g.fillRect(12, -8 + i * 2.2, 4, 1.2);
    g.restore();
  }
  text() { if (this.car) { $('#netSt').innerHTML = `<b>${this.car.title}</b> kabelga ilindi, noutbukka ulanmoqda...`; this.was = null; return; } if (this.conn !== this.was || this.conn && this.replies !== this.rp) { this.was = this.conn; this.rp = this.replies; $('#netSt').innerHTML = this.conn ? `<b>Kabel ulandi.</b> Ping javoblari: <b>${this.replies}</b>. Sariq — so'rov, yashil — javob.` : 'Kabel ulanmagan.'; } }
}

// ---- sahnalarni ishga tushirish ----
const KINDS = { drone: Drone, arm: Arm3D, wire: Wire, cable: Cable };
const scenes = [...document.querySelectorAll('[data-scene]')].map(sec => new KINDS[sec.dataset.scene](sec));
const io = new IntersectionObserver(es => es.forEach(e => { const s = scenes.find(x => x.sec === e.target); s.on = e.isIntersecting; if (s.on && !s.ready) s.resize(); if (!s.on && s.sound) s.sound(false); }), { rootMargin: '80px' });
scenes.forEach(s => io.observe(s.sec));
const ro = new ResizeObserver(es => es.forEach(e => { const s = scenes.find(x => x.cv === e.target); s && s.resize(); }));
scenes.forEach(s => ro.observe(s.cv));
// Tarmoqlar: laboratoriya havolasi bosilganda kabel uni ilib, noutbukka olib boradi va butun ekranda ochadi
const cableScene = scenes.find(x => x instanceof Cable);
document.querySelectorAll('#net .labs a').forEach(a => {
  a.addEventListener('pointerenter', () => { cableScene.over = true; });
  a.addEventListener('pointerleave', () => { cableScene.over = false; });
  a.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduce || !cableScene.ready || !cableScene.on || cableScene.car) return;
    e.preventDefault(); cableScene.grab(a);
  });
});
addEventListener('pageshow', e => { if (e.persisted) { cableScene.reset(); cableScene.over = false; } });
let last = performance.now();
const loop = now => { const dt = Math.min(.033, (now - last) / 1000); last = now; const t = now / 1000; for (const s of scenes) if (s.on && s.ready) s.tick(dt, t, now); requestAnimationFrame(loop); };
requestAnimationFrame(loop);

// ---- sarlavha paneli ----
const top = $('#top'), nav = $('#nav'), nb = $('#navBtn');
const solid = () => top.classList.toggle('solid', scrollY > 10); addEventListener('scroll', solid, { passive: true }); solid();
nb.onclick = () => { const o = nav.classList.toggle('open'); nb.setAttribute('aria-expanded', o); };
nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); nb.setAttribute('aria-expanded', false); } });
const links = [...nav.querySelectorAll('a')];
// bo'limga kirganda — shu qurilmaning ovozi
const CUE = {
  hero: () => audio.arm(),
  robot: () => { audio.servo(.35); audio.servo(.25); },
  elec: () => { audio.tone(2200, .07, 'square', .07); audio.tone(2200, .07, 'square', .07, .12); },
  net: () => { audio.click(); audio.tone(523, .08, 'triangle', .1, .05); audio.tone(784, .1, 'triangle', .1, .14); },
  plan: () => audio.tone(880, .12, 'sine', .08)
};
let curSec = null;
const spy = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); if (curSec !== e.target.id) { if (curSec) CUE[e.target.id]?.(); curSec = e.target.id; } }), { rootMargin: '-45% 0px -50% 0px' });

// ovoz tugmasi
const snd = $('#snd');
const sndUI = () => { const on = !!sfx.ctx && !sfx.muted; snd.setAttribute('aria-pressed', on); snd.querySelector('span').textContent = on ? 'Ovoz yoqilgan' : sfx.muted ? "Ovoz o'chiq" : 'Ovozni yoqish'; };
snd.onclick = () => { const on = snd.getAttribute('aria-pressed') === 'true'; sfx.init(); sfx.setMuted(on); if (!on) CUE[curSec || 'hero']?.(); sndUI(); };
const later = e => { if (!e.target.closest || !e.target.closest('#snd')) setTimeout(sndUI, 0); };
addEventListener('pointerdown', later); addEventListener('keydown', later); sndUI();
document.querySelectorAll('main > section').forEach(s => spy.observe(s));

// ---- darslar rejasi ----
const LAB = { drone: ['Dron laboratoriyasi', 'drone.html'], car: ['Avto laboratoriyasi', 'car.html'], sort: ['Saralash laboratoriyasi', 'sort.html'], circuit: ['Sxema laboratoriyasi', 'circuit.html'], elec: ['Elektromontaj laboratoriyasi', 'electrical.html'], vr: ['VR Laboratoriya', 'vrlab.html'], net: ['Tarmoq laboratoriyasi', 'network.html'], oxu: ['OXU 3D xona', 'classroom.html'] };
const LESSONS = [
  ['Kuchlar va tortish', 'drone', "Tortish/og'irlik nisbatini 1.5 dan 4 gacha o'zgartirib, parvozdagi farqni kuzating."],
  ['Reaktiv moment', 'drone', "Propellerlarni ataylab noto'g'ri qo'ying va dron nima uchun aylanib ketishini tahlil qiling."],
  ['Batareya va energiya', 'drone', "mAh, kuchlanish, tok va parvoz vaqti o'rtasidagi bog'liqlikni hisoblang."],
  ['Om qonuni', 'circuit', 'LED uchun rezistor tanlang: I = (U − U<sub>LED</sub>) / R.'],
  ['PWM va motorlar', 'car', "analogWrite() qiymati g'ildirak tezligini L298N orqali qanday o'zgartirishini ko'ring."],
  ['Sensorlar va algoritm', 'car', "HC-SR04, pulseIn() va to'siqdan qochish algoritmini yozing."],
  ['Rang sensori', 'sort', "Xona yorug'ligi o'zgarsa, TCS3200 bilan saralash aniqligi qanday tushishini tekshiring."],
  ["Robot qo'l kinematikasi", 'sort', "Kosinuslar teoremasi bilan servo burchaklarini hisoblang (IK) va qo'lni kalibrlang."],
  ['Quvvat manbai', 'sort', "Servolarni Arduino 5V dan quvvatlash nima uchun qayta yuklanishga olib kelishini aniqlang."],
  ['Elektr zanjiri', 'circuit', "LED ni rezistorsiz ulang va nima uchun kuyishini multimetr bilan o'lchang."],
  ['Pull-down va «osilib qolgan» pin', 'circuit', "Tugmani 10 kΩ rezistorsiz ulab Serial monitorni kuzating, INPUT_PULLUP bilan solishtiring."],
  ['Elektr montaj: shtroba, kabel va shchit', 'elec', "Xonadon, ofis yoki bino texnik xonasida montaj qiling: avtomat va kabel kesimini tanlang, shchitni yig'ing, UZO ni sinang."],
  ['VR laboratoriyada amaliy ish', 'vr', "Sxemani stolda qo'l bilan yig'ing va 5V chiqishni multimetr bilan tekshiring."],
  ['Ikki kompyuterni ulash va ping', 'oxu', "Kesishgan kabel bilan ikki kompyuterni ulang, IP bering va ping yuboring."],
  ['VLAN va trunk', 'net', "ADMIN va TALABA VLAN larini yarating: bir VLAN ichida ping o'tadi, VLAN lar orasida o'tmaydi."]
];
$('#planList').innerHTML = LESSONS.map(([t, k, d]) => `<li><b>${t}</b><a href="${LAB[k][1]}">${LAB[k][0]}</a><p>${d}</p></li>`).join('');
