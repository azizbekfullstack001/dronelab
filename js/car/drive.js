// Avto laboratoriyasi: 7-bosqich — sinov maydoni (kod real vaqtda bajariladi)
import * as THREE from 'three';
import { placeArcha } from '../common/archa.js';
import { orbit } from '../common/scene3d.js';
import { el, toast, safetyAlert, $, clamp } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { makeCar, placeForStep } from './model.js';
import { Board, Runner, explainError } from './arduino.js';
import { currentCode, compileCheck } from './code.js';
import { DEFAULT_WIRING } from './examples.js';

const HALF = 1.5;            // maydon 3 × 3 m
const TRACK = 0.145, RAD = 0.125, VMAX = 0.55;
const DEFAULT_ARENA = [
  { t: 'box', x: 0.55, z: -0.55, w: 0.3, d: 0.25, h: 0.2, r: 0.35 },
  { t: 'cyl', x: -0.65, z: -0.45, r: 0.18, h: 0.25 },
  { t: 'box', x: -0.75, z: 0.7, w: 0.5, d: 0.12, h: 0.15, r: 0 },
  { t: 'cyl', x: 0.85, z: 0.6, r: 0.12, h: 0.3 },
  { t: 'box', x: 0.05, z: -1.1, w: 0.6, d: 0.2, h: 0.2, r: -0.2 },
  { t: 'box', x: -1.0, z: 0.25, w: 0.25, d: 0.25, h: 0.25, r: 0.7 }
];

// 2D nur kesishuvi
function rayBox(ox, oz, dx, dz, b) {
  const c = Math.cos(b.r), s = Math.sin(b.r);
  const lx = (ox - b.x) * c - (oz - b.z) * s, lz = (ox - b.x) * s + (oz - b.z) * c;
  const ldx = dx * c - dz * s, ldz = dx * s + dz * c;
  let tmin = -Infinity, tmax = Infinity;
  for (const [o, d, h] of [[lx, ldx, b.w / 2], [lz, ldz, b.d / 2]]) {
    if (Math.abs(d) < 1e-9) { if (Math.abs(o) > h) return Infinity; continue; }
    let t1 = (-h - o) / d, t2 = (h - o) / d; if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
  }
  return tmax >= Math.max(0, tmin) ? Math.max(0, tmin) : Infinity;
}
function rayCyl(ox, oz, dx, dz, c) {
  const fx = ox - c.x, fz = oz - c.z;
  const b = fx * dx + fz * dz, cc = fx * fx + fz * fz - c.r * c.r;
  const disc = b * b - cc; if (disc < 0) return Infinity;
  const t = -b - Math.sqrt(disc); return t >= 0 ? t : (cc < 0 ? 0 : Infinity);
}
// doira va to'siq to'qnashuvi: itarish vektori
function pushCircle(x, z, r, o) {
  if (o.t === 'cyl') {
    const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), m = r + o.r;
    return d < m && d > 1e-6 ? [dx / d * (m - d), dz / d * (m - d)] : null;
  }
  const c = Math.cos(o.r), s = Math.sin(o.r);
  const lx = (x - o.x) * c - (z - o.z) * s, lz = (x - o.x) * s + (z - o.z) * c;
  const qx = clamp(lx, -o.w / 2, o.w / 2), qz = clamp(lz, -o.d / 2, o.d / 2);
  let ddx = lx - qx, ddz = lz - qz, d = Math.hypot(ddx, ddz);
  if (d >= r) return null;
  let px, pz;
  if (d < 1e-6) { // markaz ichida
    const ex = o.w / 2 - Math.abs(lx), ez = o.d / 2 - Math.abs(lz);
    if (ex < ez) { px = Math.sign(lx) * (ex + r); pz = 0; } else { px = 0; pz = Math.sign(lz) * (ez + r); }
  } else { px = ddx / d * (r - d); pz = ddz / d * (r - d); }
  return [px * c + pz * s, -px * s + pz * c];
}

export class DriveMode {
  constructor(ctx) { this.ctx = ctx; this.inited = false; this.camMode = 'top'; this.manual = false; this.speed = 1; }

  init() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf3f4f1);
    scene.fog = new THREE.Fog(0xf3f4f1, 6, 14);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa3ad, 1.5));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(2, 4, 1.5); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 0.5, far: 10 });
    scene.add(sun);
    // pol
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d');
    g.fillStyle = '#e9ebe6'; g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = '#cfd4cc'; g.lineWidth = 2; for (let i = 0; i <= 1024; i += 1024 / 30) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
    g.strokeStyle = '#b8beb5'; g.lineWidth = 4; for (let i = 0; i <= 1024; i += 1024 / 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
    g.fillStyle = 'rgba(250,204,21,.35)'; g.fillRect(512 - 40, 512 + 230, 80, 100);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0xdfe2dc }));
    outer.rotation.x = -Math.PI / 2; outer.position.y = -0.002; outer.receiveShadow = true; scene.add(outer);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    this.walls = [];
    for (const [x, z, w, d] of [[0, -HALF - 0.025, HALF * 2 + 0.1, 0.05], [0, HALF + 0.025, HALF * 2 + 0.1, 0.05], [-HALF - 0.025, 0, 0.05, HALF * 2], [HALF + 0.025, 0, 0.05, HALF * 2]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.15, d), wallMat); m.position.set(x, 0.075, z); m.castShadow = m.receiveShadow = true; scene.add(m);
      this.walls.push({ t: 'box', x, z, w, d, h: 0.15, r: 0 });
    }
    this.obsGroup = new THREE.Group(); scene.add(this.obsGroup);
    this.car = makeCar(); placeForStep(this.car, 'drive'); this.car.userData.wires.visible = true;
    scene.add(this.car);
    // ultratovush nuri
    const beamGeo = new THREE.ConeGeometry(1, 1, 24, 1, true); beamGeo.translate(0, -0.5, 0); beamGeo.rotateX(Math.PI / 2);
    this.beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
    scene.add(this.beam);
    this.hitDot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 12), new THREE.MeshBasicMaterial({ color: 0x16a34a })); scene.add(this.hitDot);
    this.scene = scene; this.archa = placeArcha(scene, { h: .62, x: -HALF - .34, z: -HALF - .3, ry: .6 });
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.01, 50);
    this.camera.position.set(1.6, 2.4, 2.6);
    try { this.arena = JSON.parse(localStorage.getItem('carlab.arena')) || DEFAULT_ARENA.map(o => ({ ...o })); } catch { this.arena = DEFAULT_ARENA.map(o => ({ ...o })); }
    this.buildObstacles();
    this.inited = true;
  }

  buildObstacles() {
    this.obsGroup.clear();
    const box = new THREE.MeshStandardMaterial({ color: 0xd2a679, roughness: 0.9 });
    const tape = new THREE.MeshStandardMaterial({ color: 0xb8875a, roughness: 0.8 });
    const cyls = [0xe2725b, 0x7fa7d6, 0x9fd38a];
    this.arena.forEach((o, i) => {
      let m;
      if (o.t === 'box') { m = new THREE.Mesh(new THREE.BoxGeometry(o.w, o.h, o.d), box); const t = new THREE.Mesh(new THREE.BoxGeometry(o.w + 0.002, 0.002, 0.05), tape); t.position.y = o.h / 2; m.add(t); m.rotation.y = o.r; }
      else m = new THREE.Mesh(new THREE.CylinderGeometry(o.r, o.r, o.h, 32), new THREE.MeshStandardMaterial({ color: cyls[i % 3], roughness: 0.7 }));
      m.position.set(o.x, o.h / 2, o.z); m.castShadow = m.receiveShadow = true;
      this.obsGroup.add(m);
    });
    localStorage.setItem('carlab.arena', JSON.stringify(this.arena));
  }

  W() { return (this.ctx.state.wiring && this.ctx.state.wiring.pins) || {}; }

  makeHw() {
    const self = this;
    return {
      trigPin: () => self.W().TRIG,
      onSerial: (s, warn) => self.serialAdd(s, warn),
      onServoMove: () => { if (!self.servoSoundT || performance.now() - self.servoSoundT > 200) { sfx.servo(0.2); self.servoSoundT = performance.now(); } },
      analogRead: () => Math.floor(Math.random() * 6),
      pulseIn(pin, state, timeout) {
        const W = self.W(), B = self.board;
        if (pin === W.ECHO && W.TRIG != null && B.trigSeen && state === 1) {
          B.trigSeen = false;
          const d = self.measure();
          const us = d >= 4 ? 38000 : Math.max(2, d * 100) * 58.3 + (Math.random() - 0.5) * 20;
          if (us > timeout) return { value: 0, wait: timeout };
          return { value: Math.round(us), wait: us + 450 };
        }
        if (pin === W.ECHO && !B.trigSeen) self.board.warnOnce('trig', 'pulseIn(): TRIG impulsi yuborilmagan yoki TRIG pini noto\'g\'ri.');
        if (pin !== W.ECHO) self.board.warnOnce('echo' + pin, `pulseIn(${pin}): bu pinga ECHO ulanmagan (ECHO = ${W.ECHO ?? 'ulanmagan'}). Natija 0.`);
        return { value: 0, wait: timeout };
      }
    };
  }

  // sensordan masofa (metr)
  measure() {
    const c = this.cs;
    const a = c.th + (this.servoAng - 90) * Math.PI / 180;
    const ox = c.x - Math.sin(c.th) * 0.1, oz = c.z - Math.cos(c.th) * 0.1;
    let best = Infinity;
    for (const da of [-0.26, -0.13, 0, 0.13, 0.26]) {
      const dx = -Math.sin(a + da), dz = -Math.cos(a + da);
      for (const o of [...this.arena, ...this.walls]) {
        const t = o.t === 'box' ? rayBox(ox, oz, dx, dz, o) : rayCyl(ox, oz, dx, dz, o);
        if (t < best) best = t;
      }
    }
    this.lastDist = best;
    return best;
  }

  serialAdd(s, warn) {
    this.serialBuf += warn ? `\u0001${s}` : s;
    this.serialDirty = true;
  }
  flushSerial() {
    if (!this.serialDirty) return;
    this.serialDirty = false;
    let lines = this.serialBuf.split('\n');
    if (lines.length > 300) { lines = lines.slice(-300); this.serialBuf = lines.join('\n'); }
    this.serialEl.innerHTML = '';
    lines.forEach((l, i) => {
      const warn = l.startsWith('\u0001');
      this.serialEl.append(el('div', { style: warn ? 'color:var(--c-warn)' : '' }, (warn ? l.slice(1) : l) || (i < lines.length - 1 ? ' ' : '')));
    });
    this.serialEl.scrollTop = this.serialEl.scrollHeight;
  }

  resetCar() {
    this.cs = { x: 0, z: 1.15, th: 0, vL: 0, vR: 0 };
    this.servoAng = 90;
    this.contact = false;
  }

  loadProgram() {
    const src = currentCode(this.ctx.state);
    this.board = new Board(this.makeHw());
    this.runner = new Runner(this.board);
    this.serialBuf = ''; this.serialDirty = true; this.ledBurnt = false;
    this.err = null;
    const chk = compileCheck(src);
    if (!chk.ok) { this.err = chk.errors.filter(e => !e.warn).map(e => `${e.line ? e.line + '-qator: ' : ''}${e.msg}`).join('<br>'); this.showError(); return false; }
    try { this.runner.load(src); } catch (e) { this.err = explainError(e); this.showError(); return false; }
    this.showError();
    return true;
  }
  showError() {
    this.errBox.innerHTML = this.err ? '' : '';
    this.errBox.style.display = this.err ? '' : 'none';
    if (this.err) this.errBox.append(el('b', {}, '✖ Dastur xatosi: '), el('span', {}, this.err), el('br'), el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => this.ctx.go('code') }, 'Kodga qaytish'));
  }

  restart() { this.resetCar(); this.loadProgram(); this.running = true; this.renderLeft(); sfx.arm(); }

  // ---- fizika qadami ----
  step(dt) {
    const c = this.cs, W = this.W(), B = this.board;
    let tL = 0, tR = 0;
    if (B && this.running) {
      this.runner.runUntil(B.clock + dt * 1000);
      if (this.runner.error && !this.err) { this.err = explainError(this.runner.error); this.showError(); sfx.error(); }
      const side = (en, a, b) => {
        if (W[en] == null || W[a] == null || W[b] == null) return 0;
        const duty = B.level(W[en]);
        const dir = (B.val[W[a]] ? 1 : 0) - (B.val[W[b]] ? 1 : 0);
        return dir * duty;
      };
      const l = side('ENA', 'IN1', 'IN2'), r = side('ENB', 'IN3', 'IN4');
      this.pwmL = l * 255; this.pwmR = r * 255;
      const eff = d => Math.sign(d) * VMAX * clamp((Math.abs(d) - 0.28) / 0.72, 0, 1); // TT motor o'lik zonasi
      tL = eff(l); tR = eff(r);
      // servo
      const sv = B.servos.find(s => s.pin != null && s.pin === W.SERVO);
      if (sv) { const d = sv.angle - this.servoAng; this.servoAng += clamp(d, -600 * dt, 600 * dt); }
      // LED
      const led = W.LED != null ? B.level(W.LED) : 0;
      const res = (this.ctx.state.wiring || {}).resistor || 0;
      if (led > 0 && !this.ledBurnt && (!res || 3 / res * 1000 > 25)) {
        this.ledBurnt = true;
        safetyAlert({ title: `Qizil LED ${res ? (3 / res * 1000).toFixed(0) + ' mA' : 'cheksiz tok'} oldi va kuyib ketdi`, body: `(5.0 V − 2.0 V) ÷ ${res} Ω. 5 mm LED 20 mA ga mo'ljallangan.`, fix: "Ulash bo'limida 220 Ω yoki 330 Ω rezistor tanlang.", fixLabel: "Ulash bo'limiga", onFix: () => this.ctx.go('wiring') });
      }
      this.ledLevel = this.ledBurnt ? 0 : led;
      // buzzer
      let f = 0;
      if (W.BUZZER != null) {
        if (B.toneState && B.toneState.pin === W.BUZZER && B.clock < B.toneState.until) f = B.toneState.f;
        else if (B.val[W.BUZZER] && B.pwm[W.BUZZER] == null) f = 2300;
      }
      this.buzzF = f;
    } else { this.pwmL = this.pwmR = 0; }
    if (this.manual) {
      const k = this.keys;
      const f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
      const t = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
      tL = clamp(f + t * 0.7, -1, 1) * VMAX; tR = clamp(f - t * 0.7, -1, 1) * VMAX;
      this.pwmL = tL / VMAX * 255; this.pwmR = tR / VMAX * 255;
    }
    const tau = 0.12;
    c.vL += (tL - c.vL) * Math.min(1, dt / tau);
    c.vR += (tR - c.vR) * Math.min(1, dt / tau);
    const v = (c.vL + c.vR) / 2, w = (c.vR - c.vL) / TRACK;
    c.th += w * dt;
    c.x += -Math.sin(c.th) * v * dt; c.z += -Math.cos(c.th) * v * dt;
    // to'qnashuv
    let hit = false;
    // korpus: bo'ylab joylashgan 3 ta doira (to'rtburchakka yaqin shakl)
    for (const off of [-0.07, 0, 0.07]) {
      for (const o of [...this.arena, ...this.walls]) {
        const px = c.x - Math.sin(c.th) * off, pz = c.z - Math.cos(c.th) * off;
        const p = pushCircle(px, pz, 0.088, o);
        if (p) { c.x += p[0]; c.z += p[1]; hit = true; }
      }
    }
    if (hit) {
      if (!this.contact && Math.abs(v) > 0.08) { sfx.bump(); this.bumps = (this.bumps || 0) + 1; }
      c.vL *= 0.9; c.vR *= 0.9;
    }
    this.contact = hit;
  }

  renderLeft() {
    const L = this.left; L.innerHTML = '';
    const seg = (opts, cur, fn) => el('div', { class: 'seg' }, ...opts.map(([v, t]) => el('button', { class: cur === v ? 'on' : '', onclick: () => { fn(v); this.renderLeft(); } }, t)));
    this.stats = {};
    const st = (k, t) => { const s = el('div', { class: 'stat' }, el('small', {}, t), el('b', {}, '—')); this.stats[k] = s; return s; };
    this.pinsEl = el('div', { class: 'pins' });
    L.append(
      el('h3', {}, '🏁 Sinov maydoni'),
      el('div', { style: 'display:flex;gap:6px;margin-bottom:8px' },
        el('button', { class: 'btn', onclick: () => { this.running = !this.running; this.renderLeft(); } }, this.running ? '⏸ Pauza' : '▶ Davom'),
        el('button', { class: 'btn ghost', onclick: () => this.restart() }, '↺ Qayta yuklash')),
      el('div', { class: 'field' }, el('span', { class: 'muted small' }, 'Boshqaruv'), seg([[false, '💻 Dastur'], [true, '🎮 Qo\'lda (WASD)']], this.manual, v => { this.manual = v; })),
      el('div', { class: 'field' }, el('span', { class: 'muted small' }, 'Simulyatsiya tezligi'), seg([[0.5, '0.5×'], [1, '1×'], [2, '2×'], [4, '4×']], this.speed, v => { this.speed = v; })),
      el('div', { class: 'field' }, el('span', { class: 'muted small' }, 'Kamera'), seg([['top', 'Yuqoridan'], ['chase', 'Kuzatish'], ['free', 'Erkin']], this.camMode, v => { this.camMode = v; this.camInit = false; })),
      el('div', { class: 'stats' }, st('dist', 'Masofa'), st('servo', 'Servo'), st('l', 'Chap PWM'), st('r', "O'ng PWM"), st('led', 'LED'), st('buz', 'Buzzer'), st('time', 'millis()'), st('bump', "To'qnashuv")),
      el('h4', {}, 'Pinlar holati'), this.pinsEl,
      this.errBox
    );
  }

  renderRight() {
    const R = this.right; R.innerHTML = '';
    this.serialEl = el('div', { class: 'serial' });
    this.map = el('canvas', { width: 280, height: 280, style: 'width:100%;aspect-ratio:1;background:#0b0f15;border-radius:8px;border:1px solid var(--line);cursor:grab;touch-action:none' });
    R.append(
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, el('h4', { style: 'margin:0' }, '🖥 Serial monitor (9600)'), el('button', { class: 'btn ghost sm', onclick: () => { this.serialBuf = ''; this.serialDirty = true; } }, 'Tozalash')),
      this.serialEl,
      el('h4', { style: 'margin:12px 0 4px' }, "🗺 Maydon muharriri"),
      el('p', { class: 'muted small', style: 'margin:0 0 6px' }, "To'siqni sudrab joyini o'zgartiring. Ikki marta bosib o'chiring."),
      this.map,
      el('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;margin-top:6px' },
        el('button', { class: 'btn ghost sm', onclick: () => { this.arena.push({ t: 'box', x: (Math.random() - 0.5) * 2, z: (Math.random() - 0.5) * 1.5, w: 0.3, d: 0.25, h: 0.2, r: Math.random() * 3 }); this.buildObstacles(); sfx.place(); } }, '+ Quti'),
        el('button', { class: 'btn ghost sm', onclick: () => { this.arena.push({ t: 'cyl', x: (Math.random() - 0.5) * 2, z: (Math.random() - 0.5) * 1.5, r: 0.15, h: 0.25 }); this.buildObstacles(); sfx.place(); } }, '+ Silindr'),
        el('button', { class: 'btn ghost sm', onclick: () => { this.arena = DEFAULT_ARENA.map(o => ({ ...o })); this.buildObstacles(); } }, 'Standart'),
        el('button', { class: 'btn ghost sm', onclick: () => { this.arena = []; this.buildObstacles(); } }, 'Tozalash'),
        el('button', { class: 'btn ghost sm', onclick: () => { this.resetCar(); } }, '🚗 Startga'))
    );
    this.setupMapEditor();
  }

  setupMapEditor() {
    const cv = this.map;
    const toW = e => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width - 0.5) * HALF * 2, ((e.clientY - r.top) / r.height - 0.5) * HALF * 2]; };
    const find = (x, z) => this.arena.findIndex(o => o.t === 'cyl' ? Math.hypot(x - o.x, z - o.z) < o.r : !!pushCircle(x, z, 0.001, o));
    cv.addEventListener('pointerdown', e => { const [x, z] = toW(e); const i = find(x, z); if (i >= 0) { this.drag = { i, dx: this.arena[i].x - x, dz: this.arena[i].z - z }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; } else if (Math.hypot(x - this.cs.x, z - this.cs.z) < RAD) { this.drag = { car: true }; cv.setPointerCapture(e.pointerId); } });
    cv.addEventListener('pointermove', e => {
      if (!this.drag) return; const [x, z] = toW(e);
      if (this.drag.car) { this.cs.x = clamp(x, -HALF + RAD, HALF - RAD); this.cs.z = clamp(z, -HALF + RAD, HALF - RAD); return; }
      const o = this.arena[this.drag.i]; o.x = clamp(x + this.drag.dx, -HALF, HALF); o.z = clamp(z + this.drag.dz, -HALF, HALF);
      const m = this.obsGroup.children[this.drag.i]; m.position.x = o.x; m.position.z = o.z;
    });
    cv.addEventListener('pointerup', () => { if (this.drag && !this.drag.car) { this.buildObstacles(); sfx.place(); } this.drag = null; cv.style.cursor = 'grab'; });
    cv.addEventListener('dblclick', e => { const [x, z] = toW(e); const i = find(x, z); if (i >= 0) { this.arena.splice(i, 1); this.buildObstacles(); sfx.snap(); } });
    cv.addEventListener('wheel', e => { const [x, z] = toW(e); const i = find(x, z); if (i >= 0 && this.arena[i].t === 'box') { e.preventDefault(); this.arena[i].r += e.deltaY > 0 ? 0.15 : -0.15; this.buildObstacles(); } }, { passive: false });
  }

  drawMap() {
    const cv = this.map, g = cv.getContext('2d'), S = cv.width / (HALF * 2);
    g.clearRect(0, 0, cv.width, cv.height);
    g.save(); g.translate(cv.width / 2, cv.height / 2); g.scale(S, S);
    g.strokeStyle = '#1f2937'; g.lineWidth = 1 / S;
    for (let i = -HALF; i <= HALF; i += 0.5) { g.beginPath(); g.moveTo(i, -HALF); g.lineTo(i, HALF); g.moveTo(-HALF, i); g.lineTo(HALF, i); g.stroke(); }
    this.arena.forEach(o => {
      g.fillStyle = o.t === 'box' ? '#c69c6d' : '#e2725b';
      if (o.t === 'box') { g.save(); g.translate(o.x, o.z); g.rotate(-o.r); g.fillRect(-o.w / 2, -o.d / 2, o.w, o.d); g.restore(); }
      else { g.beginPath(); g.arc(o.x, o.z, o.r, 0, 7); g.fill(); }
    });
    const c = this.cs;
    // nur
    if (isFinite(this.lastDist)) {
      const a = c.th + (this.servoAng - 90) * Math.PI / 180;
      const ox = c.x - Math.sin(c.th) * 0.1, oz = c.z - Math.cos(c.th) * 0.1;
      g.strokeStyle = 'rgba(34,197,94,.9)'; g.lineWidth = 2 / S; g.beginPath(); g.moveTo(ox, oz); const d = Math.min(this.lastDist, 4); g.lineTo(ox - Math.sin(a) * d, oz - Math.cos(a) * d); g.stroke();
    }
    // iz
    g.strokeStyle = 'rgba(56,189,248,.5)'; g.lineWidth = 1.5 / S; g.beginPath(); this.trail.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.save(); g.translate(c.x, c.z); g.rotate(-c.th);
    g.fillStyle = '#facc15'; g.fillRect(-0.065, -0.12, 0.13, 0.24);
    g.fillStyle = '#111'; g.fillRect(-0.085, -0.1, 0.02, 0.06); g.fillRect(0.065, -0.1, 0.02, 0.06); g.fillRect(-0.085, 0.045, 0.02, 0.06); g.fillRect(0.065, 0.045, 0.02, 0.06);
    g.fillStyle = '#1565c0'; g.fillRect(-0.03, -0.13, 0.06, 0.02);
    g.restore(); g.restore();
  }

  updateUi() {
    const set = (k, v, cls = '') => { const s = this.stats[k]; if (!s) return; s.querySelector('b').textContent = v; s.className = 'stat ' + cls; };
    set('dist', isFinite(this.lastDist) ? `${Math.min(400, this.lastDist * 100).toFixed(0)} sm` : '—', this.lastDist < 0.22 ? 'bad' : '');
    set('servo', `${this.servoAng.toFixed(0)}°`);
    set('l', `${Math.round(this.pwmL || 0)}`); set('r', `${Math.round(this.pwmR || 0)}`);
    set('led', this.ledBurnt ? 'KUYDI' : this.ledLevel > 0 ? 'YONIQ' : "O'CHIQ", this.ledBurnt ? 'bad' : this.ledLevel > 0 ? 'good' : '');
    set('buz', this.buzzF ? `${this.buzzF.toFixed(0)} Hz` : '—', this.buzzF ? 'mid' : '');
    set('time', this.board ? `${Math.floor(this.board.clock)}` : '0');
    set('bump', String(this.bumps || 0), this.bumps ? 'mid' : '');
    if (this.board && this.pinsEl) {
      const B = this.board, W = this.W();
      const names = {}; Object.entries(W).forEach(([k, v]) => names[v] = k);
      this.pinsEl.innerHTML = '';
      for (let p = 2; p <= 13; p++) {
        const pw = B.pwm[p] != null, hi = B.val[p];
        this.pinsEl.append(el('div', { class: pw && B.pwm[p] > 0 ? 'pwm' : hi ? 'hi' : '', title: names[p] || '' }, `D${p}${pw ? ':' + B.pwm[p] : hi ? ':1' : ''}`, el('br'), el('small', { class: 'muted' }, names[p] || '·')));
      }
    }
  }

  updateCamera(dt) {
    const c = this.cs, cam = this.camera;
    if (this.camMode === 'free') { if (!this.camInit) { this.controls.enabled = true; this.camInit = true; } this.controls.target.set(c.x, 0.05, c.z); this.controls.update(); return; }
    this.controls.enabled = false;
    if (this.camMode === 'top') {
      const want = new THREE.Vector3(c.x * 0.8 + 0.1, 2.0, c.z * 0.8 + 1.5);
      cam.position.lerp(want, Math.min(1, dt * 2)); cam.lookAt(c.x * 0.85, 0, c.z * 0.85);
    } else {
      const want = new THREE.Vector3(c.x + Math.sin(c.th) * 0.55, 0.35, c.z + Math.cos(c.th) * 0.55);
      if (!this.camInit) { cam.position.copy(want); this.camInit = true; }
      cam.position.lerp(want, Math.min(1, dt * 5)); cam.lookAt(c.x - Math.sin(c.th) * 0.2, 0.06, c.z - Math.cos(c.th) * 0.2);
    }
  }

  enter() {
    if (!this.inited) this.init();
    this.ctx.canvas.style.display = '';
    if (!this.ctx.state.wiring) { this.ctx.state.wiring = { pins: { ...DEFAULT_WIRING }, resistor: 220 }; toast("Simlar ulanmagan edi — tavsiya etilgan sxema avtomatik qo'llandi.", 'warn', 5000); }
    this.left = el('div', { class: 'panel left', style: 'width:300px' });
    this.right = el('div', { class: 'panel right', style: 'width:320px' });
    this.errBox = el('div', { class: 'info-box', style: 'border-color:#ef4444;background:rgba(239,68,68,.1);display:none' });
    this.ctx.stage.append(this.left, this.right);
    this.controls = orbit(this.camera, this.ctx.canvas, new THREE.Vector3(0, 0, 0)); this.controls.enabled = false;
    this.keys = {}; this.trail = [];
    this._kd = e => { if (this.manual && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') return; this.keys[e.code] = true; };
    this._ku = e => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._kd); window.addEventListener('keyup', this._ku);
    this.motorSound = sfx.carMotorLoop();
    this.buzzer = sfx.buzzer();
    this.camInit = false; this.bumps = 0;
    this.renderLeft(); this.renderRight();
    this.restart();
    this.ctx.state.markDone('drive');
    $('#hint').textContent = 'Dastur ishlamoqda · WASD — qo\'lda boshqarish rejimida';
  }
  exit() {
    window.removeEventListener('keydown', this._kd); window.removeEventListener('keyup', this._ku);
    this.left.remove(); this.right.remove(); this.controls.dispose();
    this.motorSound.stop(); this.buzzer.set(0);
    this.running = false;
    $('#hint').textContent = '';
  }
  update(dt) {
    this.archa && this.archa(dt);
    if (!this.cs) return;
    const simDt = dt * this.speed;
    const n = Math.max(1, Math.ceil(simDt / 0.002));
    for (let i = 0; i < n; i++) this.step(simDt / n);
    if (!this.manual && !this.running) { this.pwmL = this.pwmR = 0; }
    if (!this.running) this.buzzF = 0;
    // ko'rinish
    const c = this.cs, ud = this.car.userData;
    this.car.position.set(c.x, 0, c.z); this.car.rotation.y = c.th;
    ud.wheels.forEach(w => { const v = w.userData.side < 0 ? c.vL : c.vR; w.rotation.x -= v / 0.033 * dt; });
    ud.sonar.rotation.y = (this.servoAng - 90) * Math.PI / 180;
    const lm = ud.led.userData; lm.mat.emissiveIntensity = (this.ledLevel || 0) * 3; lm.light.intensity = (this.ledLevel || 0) * 0.4;
    if (this.manual || !isFinite(this.lastDist) || performance.now() - (this.lastMeasureT || 0) > 120) { this.measure(); this.lastMeasureT = performance.now(); }
    const sp = new THREE.Vector3(); ud.sonar.getWorldPosition(sp);
    const a = c.th + (this.servoAng - 90) * Math.PI / 180;
    const d = Math.min(this.lastDist, 4);
    this.beam.position.copy(sp); this.beam.rotation.set(0, a, 0);
    this.beam.scale.set(Math.tan(0.13) * d, Math.tan(0.13) * d, d);
    this.hitDot.position.set(sp.x - Math.sin(a) * d, sp.y, sp.z - Math.cos(a) * d); this.hitDot.visible = this.lastDist < 4;
    this.beam.material.color.set(this.lastDist < 0.22 ? 0xef4444 : 0x22c55e);
    this.motorSound.set(c.vL / VMAX, c.vR / VMAX);
    this.buzzer.set(this.running ? (this.buzzF || 0) : 0);
    if (!this.trail.length || Math.hypot(this.trail[this.trail.length - 1][0] - c.x, this.trail[this.trail.length - 1][1] - c.z) > 0.02) { this.trail.push([c.x, c.z]); if (this.trail.length > 600) this.trail.shift(); }
    this.updateCamera(dt);
    this.drawMap();
    this.updateUi();
    this.flushSerial();
  }
}
