// Yong'in laboratoriyasi: 4-bosqich — pinlarni ulash va quvvat sxemasi
import { el, toast, safetyAlert, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { PWM_PINS } from '../car/arduino.js';
import { DEFAULT_PINS, PIN_INFO, pinName } from './geom.js';

export const DEFAULT_WIRING = () => ({ pins: { ...DEFAULT_PINS }, pump: 'rele', gnd: true });
const PIN_OPTS = [...Array.from({ length: 14 }, (_, i) => i), 14, 15, 16, 17, 18, 19];
const nm = p => p >= 14 ? 'A' + (p - 14) : 'D' + p;

export function checkWiring(w) {
  const out = [], used = {};
  for (const [k, p] of Object.entries(w.pins)) {
    if (p == null) { out.push({ kind: 'bad', k, msg: `${PIN_INFO[k].name}: ulanmagan.` }); continue; }
    (used[p] = used[p] || []).push(k);
  }
  for (const [p, ks] of Object.entries(used)) if (ks.length > 1) out.push({ kind: 'bad', msg: `${nm(+p)} pini ${ks.length} ta signalga berilgan: ${ks.join(', ')}. Bitta pinga bitta signal!` });
  for (const [k, p] of Object.entries(w.pins)) {
    if (p == null) continue;
    const info = PIN_INFO[k];
    if (p === 0 || p === 1) out.push({ kind: 'warn', k, msg: `${k} → D${p}: D0/D1 — Serial (USB) pinlari. Kod yuklash va Serial monitor buziladi.` });
    if (info.need === 'analog' && p < 14) out.push({ kind: 'bad', k, msg: `${k} → D${p}: olov sensorining AO chiqishi analog signal — faqat A0–A5 pinlarida analogRead() ishlaydi.` });
    if (info.need === 'pwm' && !PWM_PINS.includes(p)) out.push({ kind: 'bad', k, msg: `${k} → ${nm(p)}: tezlikni boshqarish uchun PWM (~) pin kerak: 3, 5, 6, 9, 10, 11.` });
    else if (info.need === 'pwm' && (p === 9 || p === 10)) out.push({ kind: 'bad', k, msg: `${k} → D${p}: Servo kutubxonasi Timer1 ni band qiladi — 9/10-pinlarda analogWrite() ishlamaydi. 3, 5, 6 yoki 11 ni tanlang.` });
  }
  if (w.pump === 'pin') out.push({ kind: 'bad', msg: "Nasos Arduino piniga to'g'ridan-to'g'ri ulangan: nasos 400 mA tortadi, pin esa 40 mA beradi. Nasos aylanmaydi, pin kuyadi." });
  if (!w.gnd) out.push({ kind: 'bad', msg: "GND lar umumiy emas: L298N, rele va sensorlar Arduino bilan bir xil «nol»ga ega bo'lishi kerak. Aks holda signallar noto'g'ri o'qiladi." });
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
      const sel = el('select', { style: 'width:90px' }, el('option', { value: '' }, '—'), ...PIN_OPTS.map(p => el('option', { value: p, ...(w.pins[k] === p ? { selected: '' } : {}) }, nm(p) + (PWM_PINS.includes(p) ? ' ~' : ''))));
      sel.onchange = () => { sfx.snap(); this.save({ ...w, pins: { ...w.pins, [k]: sel.value === '' ? null : +sel.value } }); };
      const iss = issues.filter(i => i.k === k), mark = iss.length ? (iss.some(i => i.kind === 'bad') ? '✖' : '⚠') : '✔';
      return el('tr', {}, el('td', {}, el('b', {}, k)), el('td', { class: 'muted' }, info.name + (info.need === 'pwm' ? ' (PWM)' : info.need === 'analog' ? ' (analog)' : '')), el('td', {}, sel), el('td', { style: `color:${mark === '✔' ? 'var(--c-ok)' : mark === '⚠' ? 'var(--c-warn)' : 'var(--c-err)'}` }, mark));
    });
    const radio = (val, txt) => el('label', { style: 'display:block;margin:4px 0;cursor:pointer' }, el('input', { type: 'radio', name: 'pump', ...(w.pump === val ? { checked: '' } : {}), onchange: () => {
      if (val === 'pin') safetyAlert({ title: 'Nasos 400 mA, Arduino pini — 40 mA', body: "Nasos motori ishga tushganda yanada ko'proq tok tortadi. Arduino pini buni bera olmaydi: nasos aylanmaydi, pin (yoki butun mikrokontroller) kuyadi.", fix: "Nasosni batareyadan rele (yoki MOSFET) orqali quvvatlang. Arduino faqat rele IN piniga signal beradi.", fixLabel: 'Rele orqali ulash', onFix: () => this.save({ ...this.w, pump: 'rele' }) });
      this.save({ ...this.w, pump: val });
    } }), ' ', txt);
    P.append(el('div', { class: 'wire-grid' },
      el('div', {},
        el('h3', {}, '🔌 Signal simlari: Arduino pinlari'),
        el('p', { class: 'muted small' }, "Har bir signal uchun Arduino pinini tanlang. ~ — PWM pin, A0–A5 — analog kirishlar. Kodda shu raqamlar #define orqali yoziladi."),
        el('table', { class: 'pin-table' }, el('tr', { class: 'muted small' }, el('td', {}, 'Signal'), el('td', {}, 'Qism'), el('td', {}, 'Pin'), el('td', {}, '')), ...rows),
        el('div', { style: 'display:flex;gap:8px;margin-top:10px;flex-wrap:wrap' },
          el('button', { class: 'btn ghost sm', onclick: () => { this.save(DEFAULT_WIRING()); toast("Tavsiya etilgan sxema qo'llandi.", 'ok'); } }, '✨ Tavsiya etilgan sxema'),
          el('a', { class: 'btn ghost sm', href: 'circuit.html', title: "Sxema laboratoriyasi: olov sensori + rele + nasos misolini oching" }, '⚡ Sxema laboratoriyasi da sinash'),
          el('button', { class: 'btn', onclick: () => {
            const bad = checkWiring(this.w).filter(i => i.kind === 'bad');
            if (bad.length) { toast(`Hali ${bad.length} ta xato bor: ${bad[0].msg}`, 'err', 5000); return; }
            this.ctx.state.markDone('ulash'); toast("✔ Ulash to'g'ri! Endi kodni yozamiz.", 'ok'); this.ctx.go('kod');
          } }, '✔ Tekshirish va davom etish')),
        el('h4', { style: 'margin-top:16px' }, 'Tekshiruv natijasi'),
        issues.length ? el('ul', { class: 'warn-list' }, ...issues.map(i => el('li', { class: i.kind === 'bad' ? 'bad' : '' }, i.msg))) : el('ul', { class: 'warn-list' }, el('li', { class: 'ok' }, "Xato topilmadi — sxema to'g'ri."))),
      el('div', {},
        el('h3', {}, '⚡ Quvvat sxemasi'),
        el('div', { class: 'info-box' }, el('b', {}, 'Nasos qanday ulanadi?'), radio('rele', 'Rele orqali, batareyadan (to\'g\'ri)'), radio('mosfet', 'MOSFET orqali, batareyadan (to\'g\'ri)'), radio('pin', "To'g'ridan-to'g'ri Arduino piniga")),
        el('label', { style: 'display:block;margin:8px 0;cursor:pointer' }, el('input', { type: 'checkbox', ...(w.gnd ? { checked: '' } : {}), onchange: e => this.save({ ...this.w, gnd: e.target.checked }) }), ' Barcha GND (minus) simlar umumiy nuqtaga ulangan'),
        el('div', { class: 'formula', style: 'font-size:11.5px' },
`Batareya 7.4 V ─ kalit ─┬─ L298N 12V kirish
                        ├─ Rele COM → NO → Nasos (+)
                        └─ (GND umumiy)
L298N 5V chiqish → Arduino 5V (jumper yoqilgan)
L298N OUT1/OUT2 → chap motorlar, OUT3/OUT4 → o'ng
Olov sensorlari  VCC → 5V  GND → GND  AO → A0/A1/A2
HC-SR04          VCC → 5V  GND → GND  TRIG, ECHO → pin
Servo            qizil → 5V  jigarrang → GND  signal → pin
Rele moduli      VCC → 5V  GND → GND  IN → NASOS pini`),
        el('div', { class: 'info-box', html: "💡 <b>L298N nima qiladi?</b> Har bir kanal — H-ko'prik: 4 ta kalit. IN1 = HIGH, IN2 = LOW → motor oldinga; IN1 = LOW, IN2 = HIGH → orqaga; ikkalasi LOW → to'xtaydi. ENA ga PWM berilsa, kalitlar tez yoqilib-o'chadi va o'rtacha kuchlanish (tezlik) o'zgaradi." }),
        el('div', { class: 'info-box', html: "💡 <b>Nima uchun olov sensorlari analog pinga?</b> AO chiqishi olov masofasiga qarab 0–5 V oralig'ida o'zgaradi. <code>analogRead()</code> bu kuchlanishni 0–1023 songa aylantiradi — robot olov qaysi tomonda va qanchalik yaqinligini biladi. DO chiqishi esa faqat «bor/yo'q» deydi." })
      )));
  }
  enter() {
    this.ctx.canvas.style.display = 'none';
    if (!this.ctx.state.wiring) this.ctx.state.wiring = DEFAULT_WIRING();
    this.panel = el('div', { class: 'wiring', style: 'overflow:auto;padding:20px' }); this.ctx.stage.append(this.panel);
    this.render(); $('#hint').textContent = 'Pinni tanlang — tekshiruv avtomatik';
  }
  exit() { this.panel.remove(); this.ctx.canvas.style.display = ''; $('#hint').textContent = ''; }
}
