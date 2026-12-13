// Saralash laboratoriyasi: 7-bosqich — dastur robotda ishlaydi, ekranda statistika
import * as THREE from 'three';
import { orbit } from '../common/scene3d.js';
import { el, toast, safetyAlert, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { Board, Runner, explainError } from '../car/arduino.js';
import { SortSim } from './sim.js';
import { G, COLORS, COLOR_KEYS, BINS, SHAPES, SHAPE_KEYS } from './geom.js';
import { compileCheck, currentCode, codeStatus, pinsOf } from './code.js';
import { DEFAULT_WIRING } from './wiring.js';

const SERVO_MAP = [['b', 'ASOS'], ['s', 'YELKA'], ['e', 'TIRSAK'], ['g', 'QISQICH']];
const LIM = { b: [0, 180], s: [10, 170], e: [30, 180], g: [20, 150] };
const CAMS = {
  umumiy: [[0.05, 0.5, 0.68], [0, 0.06, -0.05]],
  yaqin: [[0.2, 0.26, 0.3], [0, 0.1, 0.0]],
  yuqori: [[0.0, 0.95, 0.12], [0, 0, -0.04]]
};

export class RunMode {
  constructor(ctx) { this.ctx = ctx; this.inited = false; this.speed = 1; this.cam = 'umumiy'; }
  init() {
    this.sim = new SortSim();
    this.scene = this.sim.scene; this.camera = this.sim.camera;
    this.sim.preStep = dt => this.preStep(dt);
    this.inited = true;
  }
  get W() { return this.ctx.state.wiring || DEFAULT_WIRING(); }

  makeHw() {
    const self = this;
    return {
      trigPin: () => -1,
      onSerial: (s, warn) => self.serialAdd(s, warn),
      onServoMove: () => {},
      onLcd: () => { self.lcdDirty = true; },
      digitalRead(p) {
        const P = self.pins;
        if (p === P.IR) return self.wir.gnd ? (self.sim.irBlocked() ? 0 : 1) : (Math.random() < 0.5 ? 0 : 1);
        return null;
      },
      pulseIn(pin, state, timeout) {
        const P = self.pins, B = self.board;
        if (pin !== P.OUT) { B.warnOnce('out' + pin, `pulseIn(${pin}): bu pinga TCS3200 OUT ulanmagan (OUT = ${P.OUT}). Natija 0.`); return { value: 0, wait: Math.min(timeout, 1000000) }; }
        if (B.mode[P.S2] !== 1 || B.mode[P.S3] !== 1) B.warnOnce('s23', 'S2 va S3 uchun pinMode(..., OUTPUT) chaqirilmagan — filtr tanlanmaydi.');
        const s2 = B.val[P.S2] ? 1 : 0, s3 = B.val[P.S3] ? 1 : 0;
        const f = s2 === 0 && s3 === 0 ? 0 : s2 === 1 && s3 === 1 ? 1 : s2 === 0 && s3 === 1 ? 2 : 3;
        const v = self.sim.tcs(f);
        self.lastRGB[f] = v;
        return { value: v, wait: v * 2 + 60 };
      }
    };
  }

  loadProgram() {
    const src = currentCode(this.ctx.state);
    this.pins = pinsOf(this.ctx.state);
    this.wir = this.W; this.lastArm = null;
    this.board = new Board(this.makeHw());
    this.runner = new Runner(this.board);
    this.lastRGB = [null, null, null, null];
    this.err = null; this.lcdDirty = true;
    const chk = compileCheck(src);
    if (!chk.ok) { this.err = chk.errors.filter(e => !e.warn).map(e => `${e.line ? e.line + '-qator: ' : ''}${e.msg}`).join('<br>'); this.showError(); return false; }
    try { this.runner.load(src); } catch (e) { this.err = explainError(e); this.showError(); return false; }
    this.showError();
    return true;
  }
  showError() {
    if (!this.errBox) return;
    this.errBox.innerHTML = '';
    this.errBox.style.display = this.err ? '' : 'none';
    if (this.err) this.errBox.append(el('b', {}, '✖ Dastur xatosi: '), el('span', { html: this.err }), el('br'), el('button', { class: 'btn sm', style: 'margin-top:6px', onclick: () => this.ctx.go('kod') }, 'Kodga qaytish'));
  }
  restart() {
    this.serialBuf = ''; this.serialDirty = true;
    this.loadProgram(); this.running = true; this.brownT = 0; this.renderLeft(); sfx.arm();
  }

  // dasturning chiqishlarini simulyatsiyaga uzatish
  preStep(dt) {
    const B = this.board, S = this.sim;
    if (!B || !this.running) { S.beltCmd = 0; return; }
    this.runner.runUntil(B.clock + dt * 1000);
    if (this.runner.error && !this.err) { this.err = explainError(this.runner.error); this.showError(); sfx.error(); }
    const P = this.pins;
    S.beltCmd = P.BELT != null ? B.level(P.BELT) : 0;
    const prev = this.lastArm || { ...S.arm }; this.lastArm = { ...S.arm };
    for (const [k, name] of SERVO_MAP) {
      const sv = B.servos.find(s => s.pin != null && s.pin === P[name]);
      if (sv) S.target[k] = Math.max(LIM[k][0], Math.min(LIM[k][1], sv.angle + (this.wir.gnd ? 0 : (Math.random() - 0.5) * 14)));
    }
    // buzzer
    let f = 0;
    if (P.BUZZER != null) { if (B.toneState && B.toneState.pin === P.BUZZER && B.clock < B.toneState.until) f = B.toneState.f; else if (B.val[P.BUZZER] && B.pwm[P.BUZZER] == null) f = 2300; }
    this.buzzF = f;
    // servolar Arduino 5V dan: tez harakatda kuchlanish tushadi → qayta yuklanish
    if (this.wir.servoPower === 'arduino') {
      const sp = (Math.abs(S.arm.b - prev.b) + Math.abs(S.arm.s - prev.s) + Math.abs(S.arm.e - prev.e)) / Math.max(1e-4, dt);
      this.brownT = sp > 120 ? (this.brownT || 0) + dt : 0;
      if (this.brownT > 0.08) this.brownout();
    }
  }
  brownout() {
    this.brownT = 0; this.resets = (this.resets || 0) + 1;
    this.serialAdd('\n⸮⸮⸮⸮ ⸮⸮ ', false); this.serialAdd(`Arduino qayta yuklandi (${this.resets}) — servolar kuchlanishni tushirib yubordi!\n`, true);
    sfx.disarm();
    this.loadProgram();
    if (!this.brownShown) {
      this.brownShown = true;
      safetyAlert({ title: 'Arduino qayta-qayta yuklanmoqda!', body: "Servolar harakatlanganda 2 A dan ortiq tok tortadi. Arduino 5V regulyatori buni bera olmaydi: kuchlanish ~3.5 V gacha tushadi va mikrokontroller <b>reset</b> bo'ladi. Dastur boshidan boshlanadi, hisoblagichlar nolga tushadi.", fix: "Ulash bo'limida servolarni alohida 5 V 3 A blokka ulang.", fixLabel: "Ulash bo'limiga", onFix: () => this.ctx.go('ulash') });
    }
  }

  serialAdd(s, warn) { this.serialBuf += warn ? `\u0001${s}` : s; this.serialDirty = true; }
  flushSerial() {
    if (!this.serialDirty || !this.serialEl) return;
    this.serialDirty = false;
    let lines = this.serialBuf.split('\n');
    if (lines.length > 250) { lines = lines.slice(-250); this.serialBuf = lines.join('\n'); }
    this.serialEl.innerHTML = '';
    lines.forEach((l, i) => { const w = l.startsWith('\u0001'); this.serialEl.append(el('div', { style: w ? 'color:var(--c-warn)' : '' }, (w ? l.slice(1) : l) || (i < lines.length - 1 ? ' ' : ''))); });
    this.serialEl.scrollTop = this.serialEl.scrollHeight;
  }

  renderLeft() {
    const L = this.left; L.innerHTML = '';
    const S = this.sim;
    const seg = (opts, cur, fn) => el('div', { class: 'seg' }, ...opts.map(([v, t]) => el('button', { class: cur === v ? 'on' : '', onclick: () => { fn(v); this.renderLeft(); } }, t)));
    const chk = (obj, k, txt, css) => el('label', { class: 'chip' + (obj[k] ? ' on' : ''), style: css ? `--cc:${css}` : '' }, el('input', { type: 'checkbox', ...(obj[k] ? { checked: '' } : {}), onchange: e => { obj[k] = e.target.checked; this.renderLeft(); } }), txt);
    this.sens = {};
    const st = (k, t) => { const s = el('div', { class: 'stat' }, el('small', {}, t), el('b', {}, '—')); this.sens[k] = s; return s; };
    const light = el('input', { type: 'range', min: 40, max: 140, step: 5, value: Math.round(S.cfg.light * 100) });
    const lv = el('b', {}, `${Math.round(S.cfg.light * 100)}%`);
    light.oninput = () => { S.cfg.light = light.value / 100; lv.textContent = light.value + '%'; };
    const sp = el('input', { type: 'range', min: 8, max: 30, step: 1, value: Math.round(S.cfg.spacing * 100) });
    const spv = el('b', {}, `${Math.round(S.cfg.spacing * 100)} sm`);
    sp.oninput = () => { S.cfg.spacing = sp.value / 100; spv.textContent = sp.value + ' sm'; };
    L.append(
      el('h3', {}, '🏭 Saralash liniyasi'),
      el('div', { style: 'display:flex;gap:6px;margin-bottom:8px' },
        el('button', { class: 'btn', onclick: () => { this.running = !this.running; this.renderLeft(); } }, this.running ? '⏸ Pauza' : '▶ Davom'),
        el('button', { class: 'btn ghost', onclick: () => this.restart() }, '↺ Reset'),
        el('button', { class: 'btn ghost sm', onclick: () => this.ctx.go('kod') }, '💻 Kod')),
      el('div', { class: 'field' }, el('span', { class: 'muted small' }, 'Simulyatsiya tezligi'), seg([[1, '1×'], [2, '2×'], [4, '4×'], [8, '8×']], this.speed, v => this.speed = v)),
      el('div', { class: 'field' }, el('span', { class: 'muted small' }, 'Kamera'), seg([['umumiy', 'Umumiy'], ['yaqin', 'Yaqin'], ['yuqori', 'Yuqoridan']], this.cam, v => { this.cam = v; this.camT = 0; this.userCam = false; })),
      el('h4', { style: 'margin:10px 0 4px' }, 'Buyumlar ranglari'),
      el('div', { class: 'chips' }, ...COLOR_KEYS.map(k => chk(S.cfg.colors, k, COLORS[k].name, COLORS[k].css))),
      el('h4', { style: 'margin:8px 0 4px' }, 'Shakllar'),
      el('div', { class: 'chips' }, ...SHAPE_KEYS.map(k => chk(S.cfg.shapes, k, SHAPES[k].name))),
      el('label', { class: 'field' }, el('span', {}, 'Buyumlar oralig\'i', spv), sp),
      el('label', { class: 'field' }, el('span', {}, "Xona yorug'ligi (sensor)", lv), light),
      el('div', { style: 'display:flex;gap:5px;flex-wrap:wrap' },
        el('button', { class: 'btn ghost sm', onclick: () => { S.cfg.auto = !S.cfg.auto; this.renderLeft(); } }, S.cfg.auto ? '⏸ Buyum chiqarishni to\'xtatish' : '▶ Buyum chiqarish'),
        el('button', { class: 'btn ghost sm', onclick: () => { S.spawn(); sfx.place(); } }, '+ 1 buyum'),
        el('button', { class: 'btn ghost sm', onclick: () => { S.resetItems(); } }, '🧹 Tozalash'),
        el('button', { class: 'btn ghost sm', onclick: () => { S.resetStats(); this.renderStats(true); } }, '0 Statistika')),
      el('h4', { style: 'margin:10px 0 4px' }, 'Sensorlar va chiqishlar'),
      el('div', { class: 'stats' }, st('ir', 'IR sensor'), st('belt', 'Konveyer PWM'), st('rgb', 'R / G / B (mks)'), st('arm', 'Asos/Yelka/Tirsak'), st('grip', 'Qisqich'), st('time', 'millis()')),
      this.errBox
    );
    this.showError();
  }

  renderRight() {
    const R = this.right; R.innerHTML = '';
    this.lcdEl = el('div', { class: 'lcd' });
    this.statsEl = el('div');
    this.serialEl = el('div', { class: 'serial', style: 'height:150px' });
    R.append(
      el('h4', { style: 'margin:0 0 6px' }, '📟 Robot ekrani (LCD 1602)'), this.lcdEl,
      el('h3', { style: 'margin:12px 0 6px' }, '📊 Statistika'), this.statsEl,
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-top:10px' }, el('h4', { style: 'margin:0' }, '🖥 Serial monitor'), el('button', { class: 'btn ghost sm', onclick: () => { this.serialBuf = ''; this.serialDirty = true; } }, 'Tozalash')),
      this.serialEl
    );
    this.renderStats(true);
  }

  renderStats(force) {
    const S = this.sim.stats;
    const sorted = S.correct + S.wrong;
    const dt = S.t0 != null ? this.sim.time - S.t0 : 0;
    const acc = sorted ? Math.round(S.correct / sorted * 100) : null;
    const rate = dt > 5 ? (sorted / dt * 60) : null;
    const key = JSON.stringify([S.correct, S.wrong, S.missed, S.rejectOk, S.floor, S.hits, Math.floor(this.sim.time / 2)]);
    if (!force && key === this.statsKey) return; this.statsKey = key;
    const tile = (t, v, cls = '') => el('div', { class: 'stat ' + cls }, el('small', {}, t), el('b', {}, v));
    const rows = COLOR_KEYS.map(k => {
      const c = S.byColor[k];
      const bi = BINS.findIndex(b => b.color === k);
      const ok = bi >= 0 ? c.bin[bi] : c.reject;
      const wrong = c.bin.reduce((a, v, i) => a + (i === bi ? 0 : v), 0) + (bi >= 0 ? c.reject : 0);
      const tot = ok + wrong + c.floor;
      return el('tr', {},
        el('td', {}, el('i', { class: 'dot', style: `background:${COLORS[k].css}` }), COLORS[k].name),
        el('td', { class: 'num' }, String(c.spawned)),
        el('td', { class: 'num', style: 'color:var(--c-ok)' }, String(ok)),
        el('td', { class: 'num', style: wrong ? 'color:var(--c-err)' : '' }, String(wrong)),
        el('td', { style: 'width:70px' }, el('div', { class: 'bar' }, el('i', { style: `width:${tot ? ok / tot * 100 : 0}%;background:${COLORS[k].css}` }))));
    });
    const mx = el('table', { class: 'mini' }, el('tr', { class: 'muted' }, el('td', {}, ''), ...SHAPE_KEYS.map(s => el('td', { class: 'num' }, SHAPES[s].name.slice(0, 4)))),
      ...COLOR_KEYS.filter(k => k !== 'oq').map(k => el('tr', {}, el('td', {}, el('i', { class: 'dot', style: `background:${COLORS[k].css}` })), ...SHAPE_KEYS.map(s => el('td', { class: 'num' }, String(S.matrix[k][s] || '·'))))));
    this.statsEl.innerHTML = '';
    this.statsEl.append(
      el('div', { class: 'stats', style: 'grid-template-columns:1fr 1fr 1fr' },
        tile('Saralandi', String(sorted)), tile("To'g'ri", String(S.correct), 'good'), tile('Xato quti', String(S.wrong), S.wrong ? 'bad' : ''),
        tile('Aniqlik', acc == null ? '—' : acc + '%', acc == null ? '' : acc >= 95 ? 'good' : acc >= 75 ? 'mid' : 'bad'),
        tile('Unumdorlik', rate == null ? '—' : rate.toFixed(1) + '/min'),
        tile("O'tkazildi", String(S.missed), S.missed ? 'mid' : ''),
        tile('Oq → chiqindi', String(S.rejectOk), S.rejectOk ? 'good' : ''), tile('Yerga tushdi', String(S.floor), S.floor ? 'bad' : ''), tile('Urilish', String(S.hits), S.hits ? 'mid' : '')),
      el('table', { class: 'mini' }, el('tr', { class: 'muted' }, el('td', {}, 'Rang'), el('td', { class: 'num' }, 'Keldi'), el('td', { class: 'num' }, "To'g'ri"), el('td', { class: 'num' }, 'Xato'), el('td', {}, '')), ...rows),
      el('p', { class: 'muted small', style: 'margin:8px 0 2px' }, 'Qutilarga tushgan buyumlar: rang × shakl'), mx
    );
  }

  updateUi() {
    const set = (k, v, cls = '') => { const s = this.sens[k]; if (!s) return; s.querySelector('b').textContent = v; s.className = 'stat ' + cls; };
    const S = this.sim, B = this.board;
    const blocked = S.irBlocked();
    set('ir', blocked ? 'LOW (buyum)' : 'HIGH', blocked ? 'good' : '');
    set('belt', B && this.pins.BELT != null ? String(B.pwm[this.pins.BELT] ?? (B.val[this.pins.BELT] ? 255 : 0)) : '—', S.beltV > 0.005 ? 'good' : '');
    const c = this.lastRGB || [];
    set('rgb', c[0] == null ? '—' : `${c[0]}/${c[1] ?? '–'}/${c[2] ?? '–'}`);
    set('arm', `${S.arm.b.toFixed(0)}/${S.arm.s.toFixed(0)}/${S.arm.e.toFixed(0)}`);
    set('grip', S.held ? `ushlagan` : S.arm.g > 72 ? 'ochiq' : 'yopiq', S.held ? 'good' : '');
    set('time', B ? String(Math.floor(B.clock)) : '0');
    if (this.lcdDirty && B) {
      this.lcdDirty = false;
      const lcd = B.lcd;
      const lines = lcd && lcd.inited ? lcd.buf : ['', ''];
      const bl = !!(lcd && lcd.bl);
      S.setLcd(lines, bl);
      this.lcdEl.classList.toggle('off', !bl);
      this.lcdEl.innerHTML = '';
      for (let r = 0; r < 2; r++) this.lcdEl.append(el('div', {}, ((lines[r] || '') + ' '.repeat(16)).slice(0, 16).replace(/ /g, ' ')));
    }
  }

  enter() {
    if (!this.inited) this.init();
    this.ctx.canvas.style.display = '';
    if (!this.ctx.state.wiring) { this.ctx.state.wiring = DEFAULT_WIRING(); }
    const cs = codeStatus(this.ctx.state);
    if (cs.empty) toast("Kod hali yozilmagan — tayyor to'liq dastur yuklandi. 6-bosqichda uni avtomatik yozdirib, o'zingiz to'ldirishingiz mumkin.", 'warn', 6000);
    else if (cs.partial) toast(`Kod ${cs.step}/${cs.total}-qadamda to'xtagan — robot ishlashi uchun to'liq dastur yuklandi.`, 'warn', 6000);
    if (!this.W.gnd) toast("⚠ GND umumiy emas — servolar titraydi, sensor noto'g'ri o'qiydi.", 'warn', 5000);
    this.left = el('div', { class: 'panel left', style: 'width:300px' });
    this.right = el('div', { class: 'panel right', style: 'width:350px' });
    this.errBox = el('div', { class: 'info-box', style: 'border-color:#ef4444;background:rgba(239,68,68,.1);display:none' });
    this.ctx.stage.append(this.left, this.right);
    this.controls = orbit(this.camera, this.ctx.canvas, new THREE.Vector3(...CAMS[this.cam][1]));
    this.controls.minDistance = 0.15; this.controls.maxDistance = 1.8;
    this.controls.addEventListener('start', () => { this.userCam = true; });
    this.camT = 0; this.userCam = false;
    this.motor = sfx.carMotorLoop(); this.buzzer = sfx.buzzer();
    this.sim.onHit = () => { if (!this.hitToastT || performance.now() - this.hitToastT > 4000) { toast("⚠ Qisqich lentaga yoki stolga urildi — kalibrlashni tekshiring.", 'warn'); this.hitToastT = performance.now(); } };
    this.brownShown = false; this.resets = 0;
    this.renderLeft(); this.renderRight();
    this.restart();
    this.ctx.state.markDone('ishga');
    $('#hint').textContent = 'Dastur ishlamoqda · sichqoncha bilan kamerani aylantiring';
  }
  exit() {
    this.left.remove(); this.right.remove(); this.controls.dispose();
    this.motor.stop(); this.buzzer.set(0); this.running = false;
    $('#hint').textContent = '';
  }
  update(dt) {
    const S = this.sim;
    if (!this.running) S.beltCmd = 0;
    const prevB = { ...S.arm };
    S.update(dt * this.speed);
    // ovozlar
    this.motor.set(S.beltV / G.VBELT * 0.8, 0);
    const mv = Math.abs(S.arm.b - prevB.b) + Math.abs(S.arm.s - prevB.s) + Math.abs(S.arm.e - prevB.e);
    if (mv > 0.4 && (!this.servoT || performance.now() - this.servoT > 230)) { sfx.servo(0.22); this.servoT = performance.now(); }
    this.buzzer.set(this.running ? (this.buzzF || 0) : 0);
    // kamera
    if (!this.userCam && this.camT < 1) {
      this.camT = Math.min(1, this.camT + dt * 1.5);
      const [p, t] = CAMS[this.cam];
      this.camera.position.lerp(new THREE.Vector3(...p), this.camT);
      this.controls.target.lerp(new THREE.Vector3(...t), this.camT);
    }
    if (this.camT >= 1) this.userCam = false;
    this.controls.update();
    this.updateUi();
    this.flushSerial();
    if (!this.statT || performance.now() - this.statT > 250) { this.renderStats(); this.statT = performance.now(); }
  }
}
