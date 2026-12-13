// Saralash laboratoriyasi: 4-bosqich — pinlarni ulash va quvvat sxemasi
import { el, toast, safetyAlert, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { PWM_PINS } from '../car/arduino.js';
import { DEFAULT_PINS, PIN_INFO } from './geom.js';

export const DEFAULT_WIRING = () => ({ pins: { ...DEFAULT_PINS }, servoPower: 'tashqi', gnd: true });
const PIN_OPTS = [...Array.from({ length: 14 }, (_, i) => i), 14, 15, 16, 17, 18, 19];
const pinName = p => p >= 14 ? 'A' + (p - 14) : 'D' + p;

export function checkWiring(w) {
  const out = [];
  const used = {};
  for (const [k, p] of Object.entries(w.pins)) {
    if (p == null) { out.push({ kind: 'bad', k, msg: `${PIN_INFO[k].name}: ulanmagan.` }); continue; }
    (used[p] = used[p] || []).push(k);
  }
  for (const [p, ks] of Object.entries(used)) if (ks.length > 1) out.push({ kind: 'bad', msg: `${pinName(+p)} pini ${ks.length} ta signalga berilgan: ${ks.join(', ')}. Bitta pinga bitta signal!` });
  for (const [k, p] of Object.entries(w.pins)) {
    if (p === 0 || p === 1) out.push({ kind: 'warn', k, msg: `${k} → ${pinName(p)}: D0/D1 — Serial (USB) pinlari. Kod yuklash va Serial monitor buziladi.` });
    if (p === 18 || p === 19) out.push({ kind: 'bad', k, msg: `${k} → ${pinName(p)}: A4/A5 LCD ning I2C liniyasi (SDA/SCL) bilan band.` });
  }
  const b = w.pins.BELT;
  if (b != null && !PWM_PINS.includes(b)) out.push({ kind: 'bad', k: 'BELT', msg: `Konveyer ${pinName(b)} da — bu PWM pin emas. Tezlikni boshqarish uchun ~ belgili pin kerak: 3, 5, 6, 9, 10, 11.` });
  else if (b === 9 || b === 10) out.push({ kind: 'warn', k: 'BELT', msg: `Konveyer ${pinName(b)} da: Servo kutubxonasi Timer1 ni band qiladi, 9/10-pinlarda PWM ishlamaydi. 3, 5, 6 yoki 11 ni tanlang.` });
  if (w.servoPower === 'arduino') out.push({ kind: 'bad', msg: "Servolar Arduino 5V dan quvvatlanmoqda — harakat paytida kuchlanish tushib, Arduino qayta yuklanadi." });
  if (!w.gnd) out.push({ kind: 'bad', msg: "GND lar umumiy emas — signallar «suzib» qoladi, servolar titraydi." });
  return out;
}

export class WiringMode {
  constructor(ctx) { this.ctx = ctx; }
  get w() { return this.ctx.state.wiring || DEFAULT_WIRING(); }
  save(w) { this.ctx.state.wiring = w; this.render(); }

  render() {
    const w = this.w, P = this.panel; P.innerHTML = '';
    const issues = checkWiring(w);
    const rows = Object.entries(PIN_INFO).map(([k, info]) => {
      const sel = el('select', { style: 'width:90px' }, el('option', { value: '' }, '—'), ...PIN_OPTS.map(p => el('option', { value: p, ...(w.pins[k] === p ? { selected: '' } : {}) }, pinName(p) + (PWM_PINS.includes(p) ? ' ~' : ''))));
      sel.onchange = () => { const n = { ...w, pins: { ...w.pins, [k]: sel.value === '' ? null : +sel.value } }; sfx.snap(); this.save(n); };
      const iss = issues.filter(i => i.k === k);
      const mark = iss.length ? (iss.some(i => i.kind === 'bad') ? '✖' : '⚠') : '✔';
      return el('tr', {}, el('td', {}, el('b', {}, k)), el('td', { class: 'muted' }, info.name + (info.need === 'pwm' ? ' (PWM)' : '')), el('td', {}, sel),
        el('td', { style: `color:${mark === '✔' ? 'var(--c-ok)' : mark === '⚠' ? 'var(--c-warn)' : 'var(--c-err)'}` }, mark));
    });
    const radio = (val, txt) => el('label', { style: 'display:block;margin:4px 0;cursor:pointer' }, el('input', { type: 'radio', name: 'sp', ...(w.servoPower === val ? { checked: '' } : {}), onchange: () => {
      if (val === 'arduino') safetyAlert({ title: "4 ta servo ≈ 2.5 A, Arduino 5V esa ≈ 0.5 A beradi", body: "Servolar bir vaqtda harakatlanganda kuchlanish 5 V dan 3–4 V gacha tushadi. Arduino buni «quvvat o'chdi» deb qabul qilib, <b>qayta yuklanadi</b>: dastur boshidan boshlanadi, hisoblagichlar nolga tushadi.", fix: "Servolarni alohida 5 V 3 A blokdan quvvatlang, GND ni Arduino GND bilan ulang.", fixLabel: 'Tashqi blokka ulash', onFix: () => this.save({ ...this.w, servoPower: 'tashqi' }) });
      this.save({ ...this.w, servoPower: val });
    } }), ' ', txt);
    P.append(
      el('div', { class: 'wire-grid' },
        el('div', {},
          el('h3', {}, '🔌 Signal simlari: Arduino pinlari'),
          el('p', { class: 'muted small' }, "Har bir signal uchun Arduino pinini tanlang. ~ belgisi — PWM (analogWrite) pin. Kodda shu raqamlar #define orqali yoziladi."),
          el('table', { class: 'pin-table' }, el('tr', { class: 'muted small' }, el('td', {}, 'Signal'), el('td', {}, 'Qism'), el('td', {}, 'Pin'), el('td', {}, '')), ...rows),
          el('div', { style: 'display:flex;gap:8px;margin-top:10px;flex-wrap:wrap' },
            el('button', { class: 'btn ghost sm', onclick: () => { this.save(DEFAULT_WIRING()); toast('Tavsiya etilgan sxema qo\'llandi.', 'ok'); } }, '✨ Tavsiya etilgan sxema'),
            el('button', { class: 'btn', onclick: () => {
              const bad = checkWiring(this.w).filter(i => i.kind === 'bad');
              if (bad.length) { toast(`Hali ${bad.length} ta xato bor: ${bad[0].msg}`, 'err', 5000); return; }
              this.ctx.state.markDone('ulash'); toast('✔ Ulash to\'g\'ri! Endi qo\'lni kalibrlaymiz.', 'ok'); this.ctx.go('kalibr');
            } }, '✔ Tekshirish va davom etish')),
          el('h4', { style: 'margin-top:16px' }, 'Tekshiruv natijasi'),
          issues.length ? el('ul', { class: 'warn-list' }, ...issues.map(i => el('li', { class: i.kind === 'bad' ? 'bad' : '' }, i.msg))) : el('ul', { class: 'warn-list' }, el('li', { class: 'ok' }, "Xato topilmadi — sxema to'g'ri."))
        ),
        el('div', {},
          el('h3', {}, '⚡ Quvvat va doimiy ulanishlar'),
          el('div', { class: 'info-box' }, el('b', {}, 'Servolar quvvati:'), radio('tashqi', 'Alohida 5 V 3 A blok (to\'g\'ri)'), radio('arduino', 'Arduino 5V piniga')),
          el('label', { style: 'display:block;margin:8px 0;cursor:pointer' }, el('input', { type: 'checkbox', ...(w.gnd ? { checked: '' } : {}), onchange: e => this.save({ ...this.w, gnd: e.target.checked }) }), ' Barcha GND (minus) simlar umumiy nuqtaga ulangan'),
          el('div', { class: 'formula', style: 'font-size:11.5px' },
`TCS3200   VCC → 5V    GND → GND
          S0  → 5V    S1  → GND   (chastota 20 %)
          S2, S3, OUT → jadvaldagi pinlar
IR FC-51  VCC → 5V    GND → GND   OUT → IR
LCD I2C   SDA → A4    SCL → A5    (manzil 0x27)
Servolar  qizil → 5 V blok (+)  jigarrang → GND
          to'q sariq (signal) → jadvaldagi pinlar
MOSFET    SIG → BELT  VIN → 12 V adapter
          V+/V− → DC motor
Buzzer    (+) → BUZZER   (−) → GND`),
          el('div', { class: 'info-box', html: "💡 <b>Nima uchun umumiy GND?</b> Kuchlanish — ikki nuqta orasidagi farq. Servo signali «5 V» bo'lishi uchun Arduino va servo bloki bir xil «nol» (GND) ga ega bo'lishi shart. Aks holda servo signalni noto'g'ri o'qiydi va titraydi." }),
          el('div', { class: 'info-box', html: "💡 <b>TCS3200 qanday ishlaydi?</b> S2/S3 kombinatsiyasi fotodiod filtrini tanlaydi: LOW/LOW — qizil, HIGH/HIGH — yashil, LOW/HIGH — ko'k, HIGH/LOW — filtrsiz. OUT pinida kvadrat to'lqin chiqadi; <code>pulseIn(OUT, LOW)</code> uning yarim davrini mikrosekundlarda o'lchaydi." })
        )
      )
    );
  }
  enter() {
    this.ctx.canvas.style.display = 'none';
    if (!this.ctx.state.wiring) this.ctx.state.wiring = DEFAULT_WIRING();
    this.panel = el('div', { class: 'wiring', style: 'overflow:auto;padding:20px' });
    this.ctx.stage.append(this.panel);
    this.render();
    $('#hint').textContent = 'Pinni tanlang — tekshiruv avtomatik';
  }
  exit() { this.panel.remove(); this.ctx.canvas.style.display = ''; $('#hint').textContent = ''; }
}
