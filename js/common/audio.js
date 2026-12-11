// Ovoz effektlari — hammasi WebAudio orqali sintez qilinadi (fayl kerak emas)
class SFX {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('lab.muted') === '1';
    this.vol = 0.7;
    this.loops = new Set();
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    this.ctx = new C();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.vol;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(this.ctx.destination);
    // oq shovqin buferi
    const len = this.ctx.sampleRate * 2;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  setMuted(m) {
    this.muted = m; localStorage.setItem('lab.muted', m ? '1' : '0');
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : this.vol, this.ctx.currentTime, 0.05);
  }
  get t() { return this.ctx.currentTime; }
  _env(g, t0, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }
  tone(freq, dur = 0.15, type = 'sine', peak = 0.3, when = 0, slideTo = null) {
    if (!this.ctx) return;
    const t0 = this.t + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    this._env(g, t0, 0.008, peak, dur);
    o.connect(g); g.connect(this.master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  noise(dur = 0.2, filterFreq = 2000, q = 1, peak = 0.3, when = 0, type = 'bandpass') {
    if (!this.ctx) return;
    const t0 = this.t + when;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    s.loopStart = Math.random(); s.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = filterFreq; f.Q.value = q;
    const g = this.ctx.createGain(); this._env(g, t0, 0.005, peak, dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
  }
  click() { this.tone(1800, 0.04, 'square', 0.08); }
  hover() { this.tone(2400, 0.02, 'sine', 0.03); }
  place() { this.tone(180, 0.12, 'triangle', 0.4, 0, 90); this.noise(0.06, 3000, 2, 0.15); }
  snap() { this.tone(900, 0.03, 'square', 0.15); this.tone(1400, 0.05, 'square', 0.12, 0.03); }
  screw() { for (let i = 0; i < 6; i++) this.noise(0.025, 4000 + i * 200, 6, 0.25, i * 0.07); this.tone(300, 0.05, 'square', 0.05, 0.42); }
  solder() {
    this.noise(1.1, 6000, 0.8, 0.18, 0, 'highpass');
    for (let i = 0; i < 14; i++) this.noise(0.015, 3000 + Math.random() * 4000, 4, 0.25, 0.05 + Math.random() * 0.9);
  }
  success() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.22, i * 0.09)); }
  error() { this.tone(220, 0.18, 'sawtooth', 0.2); this.tone(165, 0.3, 'sawtooth', 0.2, 0.16); }
  warn() { this.tone(880, 0.12, 'square', 0.12); this.tone(880, 0.12, 'square', 0.12, 0.2); }
  whoosh() { this.noise(0.5, 800, 0.7, 0.25); }
  crash() {
    this.noise(0.6, 600, 0.5, 0.7, 0, 'lowpass');
    this.tone(90, 0.4, 'sawtooth', 0.4, 0, 40);
    for (let i = 0; i < 6; i++) this.noise(0.05, 2000 + Math.random() * 5000, 3, 0.3, 0.05 + i * 0.06);
  }
  bump() { this.tone(110, 0.12, 'triangle', 0.5, 0, 60); this.noise(0.08, 500, 1, 0.3, 0, 'lowpass'); }
  gate() { this.tone(1046, 0.12, 'triangle', 0.25); this.tone(1568, 0.25, 'triangle', 0.25, 0.08); }
  arm() { [440, 554, 659].forEach((f, i) => this.tone(f, 0.12, 'square', 0.12, i * 0.13)); }
  disarm() { [659, 554, 440].forEach((f, i) => this.tone(f, 0.12, 'square', 0.12, i * 0.13)); }
  lowBat() { this.tone(2000, 0.08, 'square', 0.12); this.tone(2000, 0.08, 'square', 0.12, 0.15); }
  beep(f = 1000, d = 0.1) { this.tone(f, d, 'square', 0.12); }
  servo(dur = 0.25) {
    if (!this.ctx) return;
    this.tone(700, dur, 'sawtooth', 0.04, 0, 900);
    this.noise(dur, 1500, 3, 0.06);
  }

  // ---- Uzluksiz ovozlar ----
  // Dron motorlari: har bir motor uchun arra to'lqin + umumiy shamol shovqini
  motorLoop(count = 4, base = 90) {
    if (!this.ctx) return { set() {}, stop() {} };
    const ctx = this.ctx, out = ctx.createGain(); out.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1200; lp.Q.value = 0.7;
    out.connect(lp); lp.connect(this.master);
    const oscs = [];
    for (let i = 0; i < count; i++) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = base;
      const g = ctx.createGain(); g.gain.value = 0.12 / Math.sqrt(count);
      o.connect(g); g.connect(out); o.start(); oscs.push(o);
    }
    const ns = ctx.createBufferSource(); ns.buffer = this.noiseBuf; ns.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 0.6;
    const ng = ctx.createGain(); ng.gain.value = 0;
    ns.connect(nf); nf.connect(ng); ng.connect(this.master); ns.start();
    const h = {
      set: (levels, wind = 0) => {
        const t = ctx.currentTime;
        let avg = 0;
        levels.forEach((l, i) => { avg += l; if (oscs[i]) oscs[i].frequency.setTargetAtTime(base + l * 380 + i * 1.7, t, 0.04); });
        avg /= Math.max(1, levels.length);
        out.gain.setTargetAtTime(avg > 0.01 ? 0.25 + avg * 0.6 : 0, t, 0.06);
        lp.frequency.setTargetAtTime(700 + avg * 2500, t, 0.05);
        ng.gain.setTargetAtTime(Math.min(0.35, wind * 0.02 + avg * 0.12), t, 0.1);
        nf.frequency.setTargetAtTime(500 + wind * 40, t, 0.1);
      },
      stop: () => { try { oscs.forEach(o => o.stop()); ns.stop(); } catch (e) {} this.loops.delete(h); }
    };
    this.loops.add(h);
    return h;
  }
  // Avto motorlari (TT motor g'uvullashi)
  carMotorLoop() {
    if (!this.ctx) return { set() {}, stop() {} };
    const ctx = this.ctx;
    const mk = () => {
      const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 60;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 2;
      const g = ctx.createGain(); g.gain.value = 0;
      o.connect(f); f.connect(g); g.connect(this.master); o.start();
      return { o, f, g };
    };
    const L = mk(), R = mk();
    const h = {
      set: (l, r) => {
        const t = ctx.currentTime;
        [[L, l], [R, r]].forEach(([m, v]) => {
          const a = Math.abs(v);
          m.o.frequency.setTargetAtTime(40 + a * 180, t, 0.05);
          m.f.frequency.setTargetAtTime(400 + a * 1600, t, 0.05);
          m.g.gain.setTargetAtTime(a > 0.02 ? 0.05 + a * 0.12 : 0, t, 0.05);
        });
      },
      stop: () => { try { L.o.stop(); R.o.stop(); } catch (e) {} this.loops.delete(h); }
    };
    this.loops.add(h);
    return h;
  }
  // Buzzer (tone() funksiyasi uchun)
  buzzer() {
    if (!this.ctx) return { set() {} };
    const ctx = this.ctx;
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 2500;
    const g = ctx.createGain(); g.gain.value = 0;
    o.connect(g); g.connect(this.master); o.start();
    return {
      set: (freq) => {
        const t = ctx.currentTime;
        if (freq > 0) { o.frequency.setValueAtTime(freq, t); g.gain.setTargetAtTime(0.07, t, 0.003); }
        else g.gain.setTargetAtTime(0, t, 0.003);
      }
    };
  }
}

export const sfx = new SFX();
// Birinchi bosishda audio yoqiladi (brauzer talabi)
const unlock = () => sfx.init();
window.addEventListener('pointerdown', unlock);
window.addEventListener('keydown', unlock);
