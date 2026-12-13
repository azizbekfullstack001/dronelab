// Avto laboratoriyasi: 5-bosqich — simlarni ulash (interaktiv sxema)
import { el, toast, safetyAlert, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { PWM_PINS } from './arduino.js';
import { DEFAULT_WIRING } from './examples.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); kids.forEach(k => e.append(k)); return e; };

const COLORS = { ENA: '#f97316', IN1: '#22c55e', IN2: '#3b82f6', IN3: '#eab308', IN4: '#a855f7', ENB: '#ec4899', TRIG: '#06b6d4', ECHO: '#84cc16', SERVO: '#fb923c', BUZZER: '#f43f5e', LED: '#ef4444' };
const DESC = {
  ENA: "Chap motorlar tezligi (PWM)", IN1: "Chap motorlar yo'nalishi 1", IN2: "Chap motorlar yo'nalishi 2", IN3: "O'ng motorlar yo'nalishi 1", IN4: "O'ng motorlar yo'nalishi 2", ENB: "O'ng motorlar tezligi (PWM)",
  TRIG: 'Sensor: impuls yuborish', ECHO: 'Sensor: aks-sadoni qabul qilish', SERVO: 'Servo boshqaruv signali', BUZZER: 'Buzzer (+)', LED: 'LED (rezistor orqali)'
};
// Arduino UNO yuqori qatori (haqiqiy tartibda)
const TOP = [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
const ANALOG = [14, 15, 16, 17, 18, 19];
const pinName = p => p >= 14 ? 'A' + (p - 14) : 'D' + p;

export class WiringMode {
  constructor(ctx) { this.ctx = ctx; }

  load() {
    const w = this.ctx.state.wiring;
    this.wires = w ? { ...w.pins } : {};
    this.resistor = w ? w.resistor : 0;
    this.sel = null;
  }
  save() { this.ctx.state.wiring = { pins: this.wires, resistor: this.resistor }; }

  layout() {
    const P = {};
    // Arduino pinlari
    TOP.forEach((p, i) => { P['a' + p] = { x: 395 + i * 19 + (i > 5 ? 10 : 0), y: 222 }; });
    ANALOG.forEach((p, i) => { P['a' + p] = { x: 545 + i * 19, y: 400 }; });
    // komponent pinlari
    ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB'].forEach((k, i) => P[k] = { x: 250, y: 215 + i * 30 });
    P.TRIG = { x: 775, y: 132 }; P.ECHO = { x: 815, y: 132 };
    P.SERVO = { x: 760, y: 262 };
    P.BUZZER = { x: 770, y: 420 };
    P.LED = { x: 640, y: 500 };
    return P;
  }

  draw() {
    const P = this.P = this.layout();
    const root = svg('svg', { viewBox: '0 0 1000 620', preserveAspectRatio: 'xMidYMid meet' });
    const defs = svg('defs');
    defs.innerHTML = `<pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#1b2433" stroke-width="1"/></pattern>`;
    root.append(defs, svg('rect', { width: 1000, height: 620, fill: 'url(#grid)' }));
    const T = (x, y, t, o = {}) => { const e = svg('text', { x, y, fill: o.fill || '#e6edf3', 'font-size': o.size || 12, 'font-family': 'Segoe UI, sans-serif', 'text-anchor': o.anchor || 'middle', 'font-weight': o.bold ? 700 : 400 }); e.textContent = t; return e; };
    const R = (x, y, w, h, fill, rx = 8) => svg('rect', { x, y, width: w, height: h, fill, rx, stroke: 'rgba(0,0,0,.4)', 'stroke-width': 2 });

    // oldindan ulangan quvvat simlari (kulrang, punktir)
    const pw = svg('g', { stroke: '#6b7280', 'stroke-width': 3, fill: 'none', 'stroke-dasharray': '6 5', opacity: 0.8 });
    pw.innerHTML = `<path d="M150 470 C150 420 120 420 120 382"/><path d="M180 470 C180 430 200 420 200 382"/>
      <path d="M220 382 C260 470 470 470 470 420"/><path d="M200 382 C260 500 500 500 500 420"/>
      <path d="M820 132 C820 170 500 160 500 420" opacity=".5"/><path d="M850 280 C900 330 520 470 520 420" opacity=".5"/>`;
    root.append(pw);

    // Batareya
    root.append(R(80, 470, 150, 60, '#1f2937'), svg('rect', { x: 92, y: 482, width: 58, height: 36, rx: 16, fill: '#2a6cd6' }), svg('rect', { x: 158, y: 482, width: 58, height: 36, rx: 16, fill: '#2a6cd6' }),
      T(155, 548, '2×18650 · 7.4 V', { fill: '#9ca3af' }));
    // Motorlar
    [[20, 190], [20, 320]].forEach(([x, y], i) => {
      root.append(R(x, y, 50, 60, '#f5b800', 6), T(x + 25, y + 35, i ? "O'ng" : 'Chap', { fill: '#111', size: 11, bold: true }));
      root.append(svg('path', { d: `M70 ${y + 30} L90 ${y + 30}`, stroke: '#9ca3af', 'stroke-width': 3 }));
    });
    // L298N
    root.append(R(90, 180, 160, 200, '#b91c1c'), T(170, 205, 'L298N', { bold: true, size: 15 }), T(170, 222, 'motor drayveri', { fill: '#fecaca', size: 11 }));
    root.append(svg('rect', { x: 125, y: 240, width: 80, height: 60, fill: '#111', rx: 3 }));
    for (let i = 0; i < 8; i++) root.append(svg('rect', { x: 128 + i * 10, y: 236, width: 4, height: 68, fill: '#222' }));
    root.append(T(120, 395, '12V', { size: 10, fill: '#9ca3af' }), T(200, 395, 'GND', { size: 10, fill: '#9ca3af' }), T(222, 395, '5V', { size: 10, fill: '#9ca3af' }));
    // Arduino
    root.append(R(370, 200, 320, 220, '#00838f', 12), T(530, 300, 'ARDUINO UNO', { bold: true, size: 20, fill: '#e0f7fa' }), T(530, 320, 'ATmega328P · 16 MHz', { size: 11, fill: '#b2ebf2' }));
    root.append(svg('rect', { x: 352, y: 250, width: 40, height: 40, fill: '#cfd8dc', rx: 3 }), T(372, 305, 'USB', { size: 10, fill: '#cfd8dc' }));
    root.append(svg('rect', { x: 388, y: 210, width: 290, height: 24, fill: '#111', rx: 3 }), svg('rect', { x: 388, y: 388, width: 290, height: 24, fill: '#111', rx: 3 }));
    root.append(T(440, 404, '5V  GND  VIN', { size: 10, fill: '#9ca3af' }), T(600, 380, 'ANALOG', { size: 9, fill: '#b2ebf2' }), T(500, 250, 'RAQAMLI (~ = PWM)', { size: 9, fill: '#b2ebf2' }));
    // HC-SR04
    root.append(R(730, 40, 200, 80, '#1565c0'), svg('circle', { cx: 780, cy: 80, r: 26, fill: '#cfd8dc' }), svg('circle', { cx: 880, cy: 80, r: 26, fill: '#cfd8dc' }),
      svg('circle', { cx: 780, cy: 80, r: 18, fill: '#374151' }), svg('circle', { cx: 880, cy: 80, r: 18, fill: '#374151' }), T(830, 60, 'HC-SR04', { size: 11, bold: true }));
    root.append(T(745, 146, 'VCC', { size: 10, fill: '#9ca3af' }), T(850, 146, 'GND', { size: 10, fill: '#9ca3af' }));
    // Servo
    root.append(R(770, 230, 150, 64, '#1e40af'), T(845, 258, 'SG90 servo', { bold: true }), T(845, 278, '0° … 180°', { size: 11, fill: '#bfdbfe' }));
    // Buzzer
    root.append(svg('circle', { cx: 830, cy: 420, r: 42, fill: '#111', stroke: '#333', 'stroke-width': 3 }), svg('circle', { cx: 830, cy: 420, r: 6, fill: '#333' }), T(830, 485, 'Buzzer', {}));
    // LED + rezistor
    const ledOn = this.resistor > 0;
    root.append(svg('path', { d: 'M640 500 L700 500', stroke: '#9ca3af', 'stroke-width': 3 }));
    root.append(R(660, 490, 34, 20, this.resistor ? '#d6b48a' : '#374151', 4));
    root.append(T(677, 530, this.resistor ? `${this.resistor} Ω` : 'rezistor yo\'q!', { size: 11, fill: this.resistor ? '#e6edf3' : '#f87171' }));
    root.append(svg('path', { d: 'M694 500 L740 500', stroke: '#9ca3af', 'stroke-width': 3 }), svg('circle', { cx: 752, cy: 500, r: 13, fill: '#ef4444', opacity: ledOn ? 1 : 0.6 }), T(752, 535, 'LED', {}));
    root.append(svg('path', { d: 'M765 500 C800 500 800 560 520 560 L500 420', stroke: '#6b7280', 'stroke-width': 3, fill: 'none', 'stroke-dasharray': '6 5' }));

    // simlar
    const wireLayer = svg('g'); root.append(wireLayer);
    for (const [k, ap] of Object.entries(this.wires)) {
      const a = P[k], b = P['a' + ap]; if (!a || !b) continue;
      const dx = Math.abs(b.x - a.x) * 0.5;
      const isLeft = a.x < b.x;
      const c1 = isLeft ? { x: a.x + dx, y: a.y } : { x: a.x - dx * 0.3, y: a.y + (b.y > a.y ? -40 : 40) };
      const c2 = { x: b.x, y: b.y + (b.y > 300 ? 80 : -90) };
      const path = svg('path', { d: `M${a.x} ${a.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${b.x} ${b.y}`, class: 'wire', stroke: COLORS[k] });
      const tt = svg('title'); tt.textContent = `${k} → ${pinName(ap)} (bosib o'chirish)`; path.append(tt);
      path.addEventListener('click', () => { delete this.wires[k]; sfx.snap(); this.save(); this.refresh(); });
      wireLayer.append(path);
    }
    // pinlar
    const pinG = (x, y, label, key, kind, labelPos = 'below', color = '#e5e7eb') => {
      const g = svg('g', { class: 'pin' });
      const used = kind === 'ard' ? Object.values(this.wires).includes(+key.slice(1)) : this.wires[key] != null;
      const isSel = this.sel && this.sel.key === key;
      g.append(svg('circle', { cx: x, cy: y, r: 6, fill: isSel ? '#facc15' : used ? color : '#0b0f15', stroke: isSel ? '#fff' : color, 'stroke-width': 2.5 }));
      const ly = labelPos === 'below' ? y + 20 : labelPos === 'above' ? y - 12 : y + 4;
      const lx = labelPos === 'left' ? x - 12 : labelPos === 'right' ? x + 12 : x;
      g.append(T(lx, ly, label, { size: 10.5, anchor: labelPos === 'left' ? 'end' : labelPos === 'right' ? 'start' : 'middle', fill: isSel ? '#facc15' : '#e6edf3', bold: kind !== 'ard' }));
      g.addEventListener('click', () => this.clickPin(key, kind));
      g.addEventListener('mouseenter', () => sfx.hover());
      return g;
    };
    TOP.forEach(p => root.append(pinG(P['a' + p].x, P['a' + p].y, (PWM_PINS.includes(p) ? '~' : '') + p, 'a' + p, 'ard', 'below', '#d1d5db')));
    ANALOG.forEach(p => root.append(pinG(P['a' + p].x, P['a' + p].y, pinName(p), 'a' + p, 'ard', 'above', '#d1d5db')));
    ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB'].forEach(k => root.append(pinG(P[k].x, P[k].y, k, k, 'comp', 'left', COLORS[k])));
    root.append(pinG(P.TRIG.x, P.TRIG.y, 'TRIG', 'TRIG', 'comp', 'below', COLORS.TRIG), pinG(P.ECHO.x, P.ECHO.y, 'ECHO', 'ECHO', 'comp', 'below', COLORS.ECHO));
    root.append(pinG(P.SERVO.x, P.SERVO.y, 'SIG', 'SERVO', 'comp', 'left', COLORS.SERVO));
    root.append(pinG(P.BUZZER.x, P.BUZZER.y, '+', 'BUZZER', 'comp', 'left', COLORS.BUZZER));
    root.append(pinG(P.LED.x, P.LED.y, 'LED +', 'LED', 'comp', 'below', COLORS.LED));
    return root;
  }

  clickPin(key, kind) {
    sfx.click();
    if (!this.sel) { this.sel = { key, kind }; this.refresh(); return; }
    if (this.sel.key === key) { this.sel = null; this.refresh(); return; }
    if (this.sel.kind === kind) { this.sel = { key, kind }; this.refresh(); return; }
    const comp = kind === 'comp' ? key : this.sel.key;
    const ard = +(kind === 'ard' ? key : this.sel.key).slice(1);
    // shu Arduino pini band bo'lsa — eski simni olib tashlash
    for (const [k, v] of Object.entries(this.wires)) if (v === ard && k !== comp) { delete this.wires[k]; toast(`${pinName(ard)} pinidan ${k} simi olib tashlandi (bitta pinga bitta signal).`, 'warn', 2500); }
    this.wires[comp] = ard;
    this.sel = null;
    sfx.snap();
    this.save(); this.refresh();
  }

  validate() {
    const W = this.wires, out = [];
    const need = Object.keys(DEFAULT_WIRING);
    const missing = need.filter(k => W[k] == null);
    if (missing.length) out.push(['bad', `Ulanmagan: ${missing.join(', ')}`]);
    ['ENA', 'ENB'].forEach(k => { if (W[k] != null && !PWM_PINS.includes(W[k])) out.push(['warn', `${k} ${pinName(W[k])} ga ulangan — bu PWM pin emas. Tezlikni boshqarib bo'lmaydi (faqat to'liq tezlik yoki to'xtash). PWM pinlar: 3, 5, 6, 9, 10, 11.`]); });
    Object.entries(W).forEach(([k, v]) => { if (v === 0 || v === 1) out.push(['warn', `${k} ${pinName(v)} ga ulangan. D0/D1 — Serial (USB) liniyalari: kod yuklashda va Serial monitorda muammo chiqaradi.`]); });
    if (W.LED === 13) out.push(['ok', "LED 13-pinga ulangan — Arduino platasidagi ichki LED ham birga yonadi."]);
    if (W.LED != null) {
      if (!this.resistor) out.push(['bad', 'LED rezistorsiz ulangan! I = (5 V − 2 V) / 0 Ω → juda katta tok. LED va Arduino pini kuyadi.']);
      else {
        const I = (5 - 2) / this.resistor * 1000;
        if (I > 20) out.push(['bad', `LED toki I = (5 − 2) / ${this.resistor} = ${I.toFixed(1)} mA — 20 mA dan ko'p. LED tez ishdan chiqadi. Kattaroq rezistor tanlang.`]);
        else if (I < 3) out.push(['warn', `LED toki ${I.toFixed(1)} mA — LED juda xira yonadi.`]);
        else out.push(['ok', `LED toki ${I.toFixed(1)} mA — xavfsiz (≤ 20 mA).`]);
      }
    }
    if (!missing.length && !out.some(x => x[0] === 'bad')) out.unshift(['ok', 'Barcha signal simlari ulangan.']);
    return out;
  }

  check() {
    const v = this.validate();
    const bad = v.filter(x => x[0] === 'bad');
    if (this.wires.LED != null && (!this.resistor || 3 / this.resistor * 1000 > 20)) {
      const I = this.resistor ? 3 / this.resistor * 1000 : Infinity;
      safetyAlert({
        title: `Qizil LED ga ${isFinite(I) ? I.toFixed(1) + ' mA' : 'cheksiz tok'} keladi`,
        body: `(5.0 V − 2.0 V) ÷ ${this.resistor || 0} Ω = ${isFinite(I) ? I.toFixed(1) + ' mA' : '∞'}. 5 mm LED 20 mA ga mo'ljallangan, Arduino UNO pini esa ≈ 20 mA beradi.`,
        fix: "Kattaroq rezistor qo'ying: 220 Ω (≈ 13.6 mA) yoki 330 Ω (≈ 9 mA) — standart qiymatlar.",
        fixLabel: '220 Ω qo\'yish', onFix: () => { this.resistor = 220; this.save(); this.refresh(); }
      });
      return;
    }
    if (bad.length) { toast('❌ ' + bad[0][1], 'err', 5000); return; }
    this.ctx.state.markDone('wiring');
    toast('✅ Sxema to\'g\'ri! Endi dastur yozamiz.', 'ok');
    this.refresh();
  }

  refresh() {
    this.board.innerHTML = '';
    this.board.append(this.draw());
    const R = this.right; R.innerHTML = '';
    const resSel = el('select', {}, ...[[0, "Rezistor yo'q (0 Ω)"], [47, '47 Ω'], [100, '100 Ω'], [220, '220 Ω'], [330, '330 Ω'], [1000, '1 kΩ'], [10000, '10 kΩ']].map(([v, t]) => el('option', { value: v, selected: this.resistor === v ? '' : false }, t)));
    resSel.onchange = () => { this.resistor = +resSel.value; this.save(); this.refresh(); };
    const v = this.validate();
    R.append(
      el('h3', {}, '🔌 Ulanishlar'),
      el('p', { class: 'muted small' }, "Avval komponent pinini (rangli), keyin Arduino pinini bosing. Simni o'chirish uchun uning ustiga bosing."),
      el('table', { style: 'width:100%;font-size:12.5px;border-collapse:collapse' }, ...Object.keys(DEFAULT_WIRING).map(k => el('tr', { style: 'border-bottom:1px dashed var(--line)' },
        el('td', { style: `padding:4px 0;color:${COLORS[k]};font-weight:700` }, k),
        el('td', { class: 'muted', style: 'font-size:11px' }, DESC[k]),
        el('td', { style: 'text-align:right;font-family:var(--mono)' }, this.wires[k] != null ? pinName(this.wires[k]) : '—')))),
      el('label', { class: 'field' }, el('span', {}, 'LED rezistori'), resSel),
      el('ul', { class: 'warn-list' }, ...v.map(([c, t]) => el('li', { class: c === 'warn' ? '' : c }, t))),
      el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' },
        el('button', { class: 'btn', onclick: () => this.check() }, '✔ Tekshirish'),
        el('button', { class: 'btn ghost sm', onclick: () => { this.wires = { ...DEFAULT_WIRING }; this.resistor = 220; this.save(); sfx.success(); this.refresh(); } }, '💡 Tavsiya etilgan sxema'),
        el('button', { class: 'btn ghost sm', onclick: () => { this.wires = {}; this.save(); this.refresh(); } }, '🗑 Tozalash')),
      this.ctx.state.done.wiring ? el('button', { class: 'btn', style: 'width:100%;margin-top:10px', onclick: () => this.ctx.go('code') }, 'Kod yozishga o\'tish →') : null,
      el('div', { class: 'info-box', html: "💡 <b>PWM</b> (impuls-kenglik modulyatsiyasi): pin sekundiga ~1000 marta yonib-o'chadi. analogWrite(pin, 128) — vaqtning 50% yoqiq, motor yarim tezlikda aylanadi. Faqat ~ belgili pinlar PWM qila oladi." })
    );
  }

  enter() {
    this.load();
    this.ctx.canvas.style.display = 'none';
    this.board = el('div', { class: 'wiring blueprint', style: 'right:350px' });
    this.right = el('div', { class: 'panel right', style: 'width:330px' });
    this.ctx.stage.append(this.board, this.right);
    $('#hint').textContent = 'Pin → pin bosib sim torting';
    this.refresh();
  }
  exit() { this.board.remove(); this.right.remove(); this.ctx.canvas.style.display = ''; $('#hint').textContent = ''; }
}
