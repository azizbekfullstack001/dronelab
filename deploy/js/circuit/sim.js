// Sxema laboratoriyasi: simulyatsiya — Arduino emulyatori + elektr zanjiri hisoblagichi birgalikda ishlaydi.
// Har kadr 6 ta kichik qadamga bo'linadi: PWM signal shu qadamlarda yoqilib-o'chiriladi va natijalar o'rtachalanadi.
import { buildNetlist, Solver } from './engine.js';
import { PARTS, unoPinName } from './parts.js';
import { Board, Runner, explainError } from '../car/arduino.js';
import { sfx } from '../common/audio.js';
import { fillProps } from './editor.js';

const SUB = 6;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class CircuitSim {
  constructor(hooks) { this.hooks = hooks; this.running = false; }

  start(circuit, code) {
    this.circuit = fillProps(circuit);
    this.nl = buildNetlist(circuit, PARTS);
    this.solver = new Solver(this.nl.count);
    this.st = {}; for (const p of circuit.parts) this.st[p.id] = {};
    this.unos = circuit.parts.filter(p => p.type === 'uno' || p.type === 'nano'); this.uno = this.unos[0];
    this.t = 0; this.alerted = new Set(); this.lastServo = -1; this.floatA = {};
    this.avgV = new Float64Array(this.nl.count); this.avgI = new Map();
    this.board = null; this.runner = null;
    if (this.uno) {
      const hw = {
        onSerial: (s, warn) => { this.hooks.onSerial(s, warn); if (this.uno) this.st[this.uno.id].tx = 0.06; },
        trigPin: () => this.trigPin,
        pulseIn: (pin, state, timeout) => this.pulseIn(pin, state, timeout),
        digitalRead: p => this.dRead(p),
        onWrite: (pin, v) => this.hookEach('onWrite', pin, v),
        onNeo: (pin, colors) => this.hookEach('onNeo', pin, colors),
        dhtRead: pin => this.dhtRead(pin),
        analogRead: p => this.aRead(p),
        onLcd() {}
      };
      this.board = new Board(hw); this.runner = new Runner(this.board);
      try { this.runner.load(code); } catch (e) { return { error: explainError(e) }; }
      const sonar = circuit.parts.find(p => p.type === 'sonar');
      this.trigPin = -1;
      if (sonar) { const n = this.nl.netOf(sonar.id + ':TRIG'); for (let k = 0; k < 20; k++) if (n >= 0 && this.unoNet(k) === n) this.trigPin = k; }
    }
    this.buzz = sfx.buzzer(); this.motorSnd = sfx.carMotorLoop();
    this.running = true;
    // birinchi yechim: kuchlanishlar «qisman» tayyor bo'lishi uchun
    this.solver.solve(this.collect(0));
    this.priming = true;
    for (const p of circuit.parts) { const def = PARTS[p.type]; if (def.after) def.after(this.api(p, 0), p, this.st[p.id]); }
    this.priming = false;
    this.solver.solve(this.collect(0));
    return { ok: true, warnings: this.unos.length > 1 ? ['Sxemada bir nechta Arduino bor — kod faqat birinchisida bajariladi.'] : [] };
  }
  stop() {
    if (!this.running) return;
    this.running = false;
    this.buzz && this.buzz.set(0); this.motorSnd && this.motorSnd.stop();
  }

  unoNet(n) { return this.uno ? this.nl.netOf(this.uno.id + ':' + unoPinName(n)) : -1; }
  netV(net) { const v = this.avgV[net]; return net === 0 ? 0 : v; }
  vPrev(net) { const v = this.solver.volt(net); return isFinite(v) ? v : 0; }

  // ---- qismlardan elementlar to'plash ----
  sig() { const B = this.board; return B ? JSON.stringify([B.mode, B.val, B.pwm]) : ''; }
  // kod pin rejimini/qiymatini o'zgartirgan bo'lsa — o'qishdan oldin zanjirni qayta hisoblash
  fresh() { if (this.board && this.sig() !== this.lastSig) this.solver.solve(this.collect(0)); }
  collect(phase) {
    this.lastSig = this.sig();
    const els = [], nl = this.nl;
    for (const p of this.circuit.parts) {
      const def = PARTS[p.type]; if (!def || !def.stamp) continue;
      const st = this.st[p.id], id = p.id + ':';
      const net = n => nl.netOf(id + n);
      const S = {
        board: this.board, phase, t: this.t, dt: this.subDt || 1 / 360,
        R: (a, b, r, k) => els.push({ t: 'R', a: net(a), b: net(b), r, key: id + k }),
        V: (a, b, e, r, k) => els.push({ t: 'V', a: net(a), b: net(b), e, r, key: id + k }),
        D: (a, b, von, rs, k) => els.push({ t: 'D', a: net(a), b: net(b), von, rs, key: id + k }),
        OA: (o, pp, mm, hi, lo, A, r, k) => els.push({ t: 'OA', a: net(o), p: net(pp), m: net(mm), hi, lo, A, r, key: id + k }),
        I: (a, b, i, k) => els.push({ t: 'I', a: net(a), b: net(b), e: i, key: id + k }),
        SW: (a, b, r, fn, k) => els.push({ t: 'S', a: net(a), b: net(b), r, key: id + k, fn: V => fn(pin => V(net(pin))) }),
        vp: pin => this.vPrev(net(pin))
      };
      def.stamp(S, p, st);
    }
    return els;
  }

  step(dt) {
    if (!this.running) return;
    const off = Math.random();
    this.avgV.fill(0); this.avgI.clear();
    this.subDt = dt / SUB;
    for (let k = 0; k < SUB; k++) {
      const els = this.collect((k + off) / SUB % 1);
      this.solver.solve(els);
      this.subUpdate();
      for (const e of els) this.avgI.set(e.key, (this.avgI.get(e.key) || 0) + e.i / SUB);
      for (let n = 1; n < this.nl.count; n++) this.avgV[n] += this.solver.volt(n) / SUB;
      if (this.runner) {
        this.runner.runUntil(this.board.clock + dt * 1000 / SUB);
        if (this.runner.error) { this.hooks.onError(explainError(this.runner.error)); this.stop(); return; }
      }
      this.t += dt / SUB;
    }
    // qismlarning javobi
    let snd = 0, mot = 0;
    for (const p of this.circuit.parts) {
      const def = PARTS[p.type]; if (!def.after) continue;
      const A = this.api(p, dt);
      A.sound = f => { snd = Math.max(snd, f); }; A.motor = w => { if (Math.abs(w) > Math.abs(mot)) mot = w; };
      def.after(A, p, this.st[p.id]);
      if (!this.running) return;
    }
    this.buzz.set(snd); this.motorSnd.set(Math.min(1, Math.abs(mot)), 0);
  }

  // har kichik qadamdan keyin holatli qismlar (kondensator) yangilanadi
  subUpdate() {
    for (const p of this.circuit.parts) {
      const def = PARTS[p.type]; if (!def.sub) continue;
      def.sub(pin => { const n = this.nl.netOf(p.id + ':' + pin); return n <= 0 ? 0 : this.vPrev(n); }, p, this.st[p.id], this.subDt || 1 / 360);
    }
  }
  // qism uchun o'qish interfeysi (after() va inspektor uchun)
  api(p, dt = 0) {
    const nl = this.nl, id = p.id + ':';
    const net = n => nl.netOf(id + n);
    return {
      dt, t: this.t, board: this.board,
      i: k => this.avgI.get(id + k) || 0,
      v: pin => { const n = net(pin); return n < 0 ? NaN : (n === 0 ? 0 : this.avgV[n]); },
      vp: pin => this.vPrev(net(pin)),
      net, unoNet: n => this.unoNet(n),
      alert: a => { if (this.priming || this.alerted.has(a.key)) return; this.alerted.add(a.key); this.hooks.onAlert(a); if (a.stop) this.stop(); },
      click: () => sfx.snap(),
      servoSound: () => { if (this.t - this.lastServo > 0.3) { this.lastServo = this.t; sfx.servo(0.25); } },
      sound() {}, motor() {}
    };
  }

  // ---- qismlar uchun Arduino hodisalari ----
  hookCtx(p) {
    const nl = this.nl, id = p.id + ':';
    return {
      net: n => nl.netOf(id + n), pinNet: pin => this.unoNet(pin),
      level: (net, floatVal = 0) => {
        if (net < 0) return floatVal;
        for (let k = 0; k < 20; k++) if (this.unoNet(k) === net && this.board.mode[k] === 1) return this.board.val[k] ? 1 : 0;
        const v = this.solver.volt(net); return isFinite(v) ? (v > 2.5 ? 1 : 0) : floatVal;
      }
    };
  }
  hookEach(name, a, b) {
    if (!this.running || !this.circuit) return;
    for (const p of this.circuit.parts) { const def = PARTS[p.type]; if (def && def[name]) def[name](this.hookCtx(p), p, this.st[p.id], a, b); }
  }
  dhtRead(pin) {
    const net = this.unoNet(pin); if (net < 0) return null;
    const d = this.circuit.parts.find(p => p.type === 'dht' && this.st[p.id].pw && this.nl.netOf(p.id + ':DATA') === net); if (!d) return null;
    const q = d.props, r = q.kind === 11 ? 1 : 10; return { t: Math.round(q.temp * r) / r, h: Math.round(q.hum * r) / r };
  }

  // ---- Arduino ↔ zanjir ----
  dRead(p) {
    const B = this.board;
    if (B.mode[p] === 1) return B.val[p] || 0;
    this.fresh();
    const net = this.unoNet(p), v = this.solver.volt(net), r = this.solver.rth(net);
    if (!isFinite(v) || r > 5e6) {
      B.warnOnce('fl' + p, `${unoPinName(p)} pini «osilib» qolgan (hech qayerga aniq ulanmagan) — digitalRead() tasodifiy 0/1 qaytaradi. Pull-down rezistor (10 kΩ → GND) qo'ying yoki pinMode(${p}, INPUT_PULLUP) ishlating.`);
      return Math.random() < 0.5 ? 1 : 0;
    }
    if (v >= 3) return 1;
    if (v <= 1.5) return 0;
    B.warnOnce('mid' + p, `${unoPinName(p)} pinida ${v.toFixed(2)} V — bu 1.5…3 V oralig'ida: HIGH yoki LOW ekani aniq emas.`);
    return Math.random() < 0.5 ? 1 : 0;
  }
  aRead(p) {
    if (p < 14) p += 14;
    this.fresh();
    const net = this.unoNet(p), v = this.solver.volt(net), r = this.solver.rth(net);
    if (!isFinite(v) || r > 5e6) {
      this.board.warnOnce('fa' + p, `${unoPinName(p)} analog pini hech narsaga ulanmagan — analogRead() «shovqin» (tasodifiy qiymatlar) qaytaradi.`);
      this.floatA[p] = clamp((this.floatA[p] ?? 380) + (Math.random() - 0.5) * 70, 150, 700);
      return Math.round(this.floatA[p]);
    }
    return Math.round(clamp(v / 5 * 1023 + (Math.random() - 0.5) * 2, 0, 1023));
  }
  pulseIn(pin, state = 1, timeout = 1000000) {
    const B = this.board, wait = Math.min(timeout, 1000000);
    const sonar = this.circuit.parts.find(p => p.type === 'sonar' && this.st[p.id].pw && this.nl.netOf(p.id + ':ECHO') === this.unoNet(pin) && this.unoNet(pin) >= 0);
    if (!sonar) { B.warnOnce('pi' + pin, `pulseIn(${pin}): bu pinga quvvatlangan HC-SR04 ning ECHO chiqishi ulanmagan — javob kelmadi (0).`); return { value: 0, wait }; }
    if (!B.trigSeen) { B.warnOnce('tr', "HC-SR04: TRIG piniga impuls berilmadi (digitalWrite(trig, HIGH) → 10 mks → LOW) yoki TRIG boshqa pinga ulangan."); return { value: 0, wait }; }
    B.trigSeen = false;
    const us = Math.round(sonar.props.dist * 58.3 * (1 + (Math.random() - 0.5) * 0.01));
    if (us > timeout) return { value: 0, wait: timeout };
    return { value: us, wait: us + 450 };
  }
}
