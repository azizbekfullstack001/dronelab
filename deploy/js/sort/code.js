// Saralash laboratoriyasi: 6-bosqich — kodni 0 dan yozish (animatsiyali dars) + erkin muharrir
import { attach } from '../common/codehl.js';
import { el, toast, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { lint, explainError, Board, Runner } from '../car/arduino.js';
import { lessons, lineDiff } from './lessons.js';
import { DEFAULT_PINS, PIN_INFO } from './geom.js';
import { loadCalib } from './calib.js';

export function compileCheck(src) {
  const errs = lint(src);
  if (errs.some(e => !e.warn)) return { ok: false, errors: errs };
  try { const r = new Runner(new Board({ onSerial() {}, trigPin: () => -1, pulseIn: () => ({ value: 0, wait: 0 }) })); r.load(src); }
  catch (e) { return { ok: false, errors: [...errs, { line: 0, msg: explainError(e) }] }; }
  return { ok: true, errors: errs };
}
export const pinsOf = state => ({ ...DEFAULT_PINS, ...((state.wiring || {}).pins || {}) });
export const allLessons = state => lessons(pinsOf(state), loadCalib(state));
// kod chala qadamda qolgan bo'lsa (masalan, 3/8), robot hech narsa qilmaydi — to'liq dastur yuklanadi
export const codeStatus = state => { const L = allLessons(state), c = state.code; if (!c || !c.trim()) return { empty: true }; const k = L.findIndex(l => l.code === c); return { partial: k >= 0 && k < L.length - 1, step: k + 1, total: L.length }; };
export const currentCode = state => { const s = codeStatus(state); return s.empty || s.partial ? allLessons(state).at(-1).code : state.code; };

export class CodeMode {
  constructor(ctx) { this.ctx = ctx; this.speed = 1; }
  get L() { return allLessons(this.ctx.state); }
  get idx() { return Math.min(this.L.length - 1, +(localStorage.getItem('sortlab.lesson') || 0)); }
  set idx(v) { localStorage.setItem('sortlab.lesson', v); }

  renderGutter(errLines = []) {
    const n = this.ta.value.split('\n').length;
    const nl = this.newLines || new Set();
    this.gutter.innerHTML = Array.from({ length: n }, (_, i) => errLines.includes(i + 1) ? `<span class="err">${i + 1}</span>` : nl.has(i) ? `<span class="new">${i + 1}</span>` : `${i + 1}`).join('\n');
    this.gutter.scrollTop = this.ta.scrollTop;
  }
  compile(silent) {
    const res = compileCheck(this.ta.value);
    this.out.innerHTML = '';
    if (res.ok) { this.out.append(el('div', { style: 'color:var(--c-ok)' }, `✔ Kompilyatsiya muvaffaqiyatli. ${this.ta.value.split('\n').length} qator.`)); if (!silent) sfx.success(); }
    else if (!silent) sfx.error();
    res.errors.forEach(e => this.out.append(el('div', { style: `color:${e.warn ? 'var(--c-warn)' : 'var(--c-err)'};cursor:pointer`, onclick: () => this.gotoLine(e.line) }, `${e.warn ? '⚠' : '✖'} ${e.line ? e.line + '-qator: ' : ''}${e.msg}`)));
    this.renderGutter(res.errors.map(e => e.line));
    return res.ok;
  }
  gotoLine(n) {
    if (!n) return;
    const lines = this.ta.value.split('\n');
    const pos = lines.slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0);
    this.ta.focus(); this.ta.setSelectionRange(pos, pos + lines[n - 1].length);
    this.ta.scrollTop = (n - 5) * 20;
  }
  setCode(src) { this.ta.value = src; this.ctx.state.code = src; this.renderGutter(); }

  // ---- yozish animatsiyasi ----
  typeTo(target, instant) {
    this.stopAnim();
    const ops = lineDiff(this.ta.value, target);
    if (instant) {
      this.newLines = new Set(); let r = 0; ops.forEach(o => { if (o.t === 'add') this.newLines.add(r); if (o.t !== 'del') r++; });
      this.setCode(target); this.compile(true); this.finishLesson(); return;
    }
    this.anim = { ops, k: 0, ch: 0, done: [], acc: 0 };
    this.newLines = new Set();
    this.ta.readOnly = true; this.wrap.classList.add('typing');
    this.renderLesson();
  }
  autoAll() { this.auto = true; this.cur = 0; this.idx = 0; this.ta.value = ''; this.startStage(0, false, true); }
  stopAnim() { if (this.anim) { this.anim = null; this.ta.readOnly = false; this.wrap.classList.remove('typing'); } }
  stepAnim(dt) {
    const A = this.anim; if (!A) return;
    A.acc += dt * 240 * this.speed;
    let budget = Math.floor(A.acc); A.acc -= budget;
    let typingLine = -1, clicks = 0;
    while (A.k < A.ops.length && budget > 0) {
      const o = A.ops[A.k];
      if (o.t === 'keep') { A.done.push(o.s); A.k++; continue; }
      if (o.t === 'del') { A.k++; budget -= 4; continue; }
      const take = Math.min(budget, o.s.length - A.ch + 1);
      A.ch += take; budget -= take; clicks += take;
      if (A.ch > o.s.length) { this.newLines.add(A.done.length); A.done.push(o.s); A.k++; A.ch = 0; }
    }
    // hozir yozilayotgan qator + qolgan eski qatorlar
    const lines = [...A.done];
    if (A.k < A.ops.length && A.ops[A.k].t === 'add') { typingLine = lines.length; this.newLines.add(lines.length); lines.push(A.ops[A.k].s.slice(0, A.ch)); }
    for (let k = A.k + (typingLine >= 0 ? 1 : 0); k < A.ops.length; k++) if (A.ops[k].t !== 'add') lines.push(A.ops[k].s);
    this.ta.value = lines.join('\n');
    if (typingLine >= 0) {
      const top = typingLine * 20, h = this.ta.clientHeight;
      if (top < this.ta.scrollTop + 40 || top > this.ta.scrollTop + h - 80) this.ta.scrollTop = top - h / 2;
    }
    this.renderGutter();
    if (clicks && (!this.keyT || performance.now() - this.keyT > 45)) { sfx.tone(1500 + Math.random() * 900, 0.012, 'square', 0.03); this.keyT = performance.now(); }
    if (A.k >= A.ops.length) {
      this.stopAnim();
      this.ctx.state.code = this.ta.value;
      this.compile(true); this.finishLesson();
    }
  }
  finishLesson() {
    const i = this.cur;
    const reached = +(localStorage.getItem('sortlab.reached') || 0);
    if (i + 1 > reached) localStorage.setItem('sortlab.reached', i + 1);
    if (i === this.L.length - 1) { this.ctx.state.markDone('kod'); }
    if (this.auto) {
      if (i < this.L.length - 1) { this.cur = i + 1; this.idx = this.cur; setTimeout(() => { if (this.auto && this.wrap.isConnected) this.startStage(this.cur, false, true); }, 700); }
      else { this.auto = false; this.ta.readOnly = false; toast("✔ Dastur to'liq yozildi. Endi o'zingiz qo'shimcha kod yozishingiz mumkin — o'zgarishlar saqlanadi.", 'ok', 5000); }
    }
    sfx.snap();
    this.renderLesson();
  }

  // ---- chap panel: dars ----
  renderLesson() {
    const P = this.lessonEl; P.innerHTML = '';
    const L = this.L, i = this.cur, st = L[i];
    const reached = +(localStorage.getItem('sortlab.reached') || 0);
    const typed = this.ta && this.ta.value === st.code;
    P.append(
      el('div', { class: 'step-head' }, el('span', { class: 'num' }, '6 / 7'), el('h3', { style: 'margin:0' }, '💻 Kodni 0 dan yozamiz')),
      el('div', { class: 'lesson-steps' }, ...L.map((l, k) => el('button', { class: 'ls' + (k === i ? ' on' : '') + (k < reached ? ' ok' : ''), title: l.title, onclick: () => { this.stopAnim(); this.cur = k; this.idx = k; this.renderLesson(); } }, String(k + 1)))),
      el('h4', { style: 'margin:10px 0 4px' }, `${i + 1}-qadam. ${st.title}`),
      el('div', { class: 'lesson-text', html: st.text }),
      el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin:10px 0' },
        this.anim
          ? el('button', { class: 'btn', onclick: () => { const t = st.code; this.typeTo(t, true); } }, '⏭ Oxiriga o\'tkazish')
          : el('button', { class: 'btn', onclick: () => this.startStage(i, false) }, typed ? '↺ Qayta yozish' : '✍ Kodni yozib ko\'rsat'),
        el('button', { class: 'btn ghost sm', onclick: () => this.startStage(i, true) }, '⚡ Darhol'),
        this.auto ? el('button', { class: 'btn ghost sm', onclick: () => { this.auto = false; this.stopAnim(); this.renderLesson(); } }, '⏸ Avtomatni to\'xtatish')
          : el('button', { class: 'btn sm', style: 'background:var(--mat);color:#fff', onclick: () => this.autoAll() }, '🤖 Hammasini avtomatik yozish'),
        el('div', { class: 'seg', style: 'flex:1;min-width:120px' }, ...[[0.5, '🐢'], [1, '1×'], [3, '3×']].map(([v, t]) => el('button', { class: this.speed === v ? 'on' : '', onclick: () => { this.speed = v; this.renderLesson(); } }, t)))),
      el('div', { class: 'info-box', html: `▶ <b>Sinab ko'ring:</b> ${st.try}` }),
      el('div', { style: 'display:flex;gap:6px' },
        el('button', { class: 'btn ghost sm', disabled: i === 0 ? '' : false, onclick: () => { this.stopAnim(); this.cur = i - 1; this.idx = this.cur; this.renderLesson(); } }, '← Oldingi'),
        el('button', { class: 'btn sm', onclick: () => this.tryRun() }, '▶ Robotda sinash'),
        i < L.length - 1 ? el('button', { class: 'btn ghost sm', onclick: () => { this.stopAnim(); this.cur = i + 1; this.idx = this.cur; this.renderLesson(); this.startStage(this.cur, false); } }, 'Keyingi →') : null),
      el('p', { class: 'muted small', style: 'margin-top:10px' }, "Yashil raqamli qatorlar — shu qadamda qo'shilgan kod. «🤖 Hammasini avtomatik yozish» — 8 qadam ketma-ket o'zi yoziladi. Tugagach, muharrirda o'zingiz qo'shimcha kod yozasiz (masalan, yangi rang yoki ovozli signal), so'ng «⬆ Yuklash».")
    );
  }
  startStage(i, instant, force) {
    const st = this.L[i];
    const prev = i > 0 ? this.L[i - 1].code : '';
    const wasAnim = !!this.anim; this.stopAnim();
    const curV = this.ta.value;
    if (!force && !wasAnim && curV.trim() && curV !== prev && curV !== st.code && !this.L.some(l => l.code === curV) && !confirm("Siz kodni o'zgartirgansiz. Dars kodi bilan almashtirilsinmi?")) return;
    if (!instant && curV !== prev && i > 0) { this.ta.value = prev; }
    if (i === 0 && !instant) this.ta.value = '';
    this.typeTo(st.code, instant);
  }
  tryRun() {
    if (this.anim) { toast('Avval yozish tugashini kuting', 'warn'); return; }
    if (!this.compile()) { toast('Kodda xato bor — avval tuzating', 'err'); return; }
    this.ctx.state.code = this.ta.value; sfx.arm(); toast('⬆ Dastur Arduinoga yuklandi!', 'ok'); this.ctx.go('ishga');
  }

  // ---- o'ng panel ----
  renderSide() {
    const S = this.side; S.innerHTML = '';
    this.out = el('div', { class: 'serial', style: 'height:120px;color:#cbd5e1' });
    S.append(
      el('h3', {}, '🛠 Kompilyator'),
      el('div', { style: 'display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap' },
        el('button', { class: 'btn sm', onclick: () => this.compile() }, '✔ Tekshirish'),
        el('button', { class: 'btn sm', onclick: () => this.tryRun() }, '⬆ Yuklash va ishga tushirish')),
      this.out,
      el('div', { style: 'display:flex;gap:6px;margin:10px 0;flex-wrap:wrap' },
        el('button', { class: 'btn ghost sm', onclick: () => this.matchPins() }, '🔌 Pinlarni moslash'),
        el('button', { class: 'btn ghost sm', onclick: () => this.matchCalib() }, '🎯 Kalibrlashni yozish')),
      el('h4', {}, 'Qo\'llanma'),
      el('div', { class: 'formula', style: 'font-size:11.5px' },
`pinMode(pin, OUTPUT/INPUT)  pin rejimi
digitalRead(pin)            0 yoki 1
digitalWrite(pin, HIGH)     5 V / 0 V
analogWrite(pin, 0..255)    PWM tezlik
pulseIn(pin, LOW)           impuls, mks
delay(ms)                   kutish
Servo s; s.attach(pin);
s.write(0..180); s.read()
lcd.init(); lcd.backlight();
lcd.setCursor(ustun, qator);
lcd.print(x); lcd.clear();
tone(pin, Hz, ms)           ovoz
Serial.println(x)           monitorga`),
      el('div', { class: 'info-box', html: "💡 <b>Algoritm:</b><br>1. Buyum kelishini kutish (IR)<br>2. Konveyerni to'xtatish<br>3. Rangni o'lchash (TCS3200)<br>4. Rangni aniqlash<br>5. Olib, qutiga qo'yish<br>6. Hisobni yangilash (LCD)<br>7. Konveyerni qayta yurgizish" })
    );
    this.compile(true);
  }
  matchPins() {
    const P = pinsOf(this.ctx.state); let src = this.ta.value, n = 0;
    for (const [k, info] of Object.entries(PIN_INFO)) src = src.replace(new RegExp(`(#define\\s+${info.define}\\s+)(A?\\d+)`), (m, a, old) => { if (old !== String(P[k])) n++; return a + P[k]; });
    this.setCode(src); this.compile(true);
    toast(n ? `${n} ta pin raqami ulanishga moslandi.` : 'Pinlar allaqachon ulanishga mos.', n ? 'ok' : 'info');
  }
  matchCalib() {
    const C = loadCalib(this.ctx.state); let src = this.ta.value, n = 0;
    const set = (name, v) => { src = src.replace(new RegExp(`(#define\\s+${name}\\s+)(-?\\d+)`), (m, a, old) => { if (+old !== v) n++; return a + v; }); };
    set('OLISH_ASOS', C.pick.b); set('OLISH_YELKA', C.pick.s); set('OLISH_TIRSAK', C.pick.e); set('TASH_YELKA', C.carry.s); set('TASH_TIRSAK', C.carry.e); set('OCHIQ', C.open); set('YOPIQ', C.close);
    src = src.replace(/(qutiBurchak\s*\[\s*4?\s*\]\s*=\s*\{)[^}]*\}/, (m, a) => { const v = `${a}${C.bins.join(', ')}}`; if (v !== m) n++; return v; });
    this.setCode(src); this.compile(true);
    toast(n ? `${n} ta qiymat kalibrlashdan yozildi.` : 'Kalibrlash qiymatlari allaqachon kodda.', n ? 'ok' : 'info');
  }

  enter() {
    this.ctx.canvas.style.display = 'none';
    this.cur = this.idx;
    this.ta = el('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off' });
    this.ta.value = this.ctx.state.code || '';
    this.gutter = el('div', { class: 'gutter' });
    this.ta.addEventListener('input', () => { if (this.anim) return; this.ctx.state.code = this.ta.value; this.newLines = null; this.renderGutter(); clearTimeout(this.tm); this.tm = setTimeout(() => this.compile(true), 600); });
    this.ta.addEventListener('scroll', () => this.gutter.scrollTop = this.ta.scrollTop);
    this.ta.addEventListener('keydown', e => {
      if (this.anim) return;
      if (e.key === 'Tab') { e.preventDefault(); const s = this.ta.selectionStart; this.ta.setRangeText('  ', s, this.ta.selectionEnd, 'end'); this.ta.dispatchEvent(new Event('input')); }
      if (e.key === 'Enter') {
        const s = this.ta.selectionStart, line = this.ta.value.slice(0, s).split('\n').pop();
        const ind = line.match(/^\s*/)[0] + (/\{\s*$/.test(line) ? '  ' : '');
        e.preventDefault(); this.ta.setRangeText('\n' + ind, s, this.ta.selectionEnd, 'end'); this.ta.dispatchEvent(new Event('input'));
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); this.compile(); }
    });
    this.lessonEl = el('div', { class: 'lesson-col' });
    this.side = el('div', { class: 'side-col' });
    this.wrap = el('div', { class: 'lesson-wrap' }, this.lessonEl, el('div', { class: 'editor' }, this.gutter, this.ta), this.side); attach(this.ta);
    this.ctx.stage.append(this.wrap);
    this.renderSide();
    this.renderLesson();
    this.renderGutter();
    if (!this.ta.value.trim()) this.autoAll();
    $('#hint').textContent = 'Ctrl+S — tekshirish';
  }
  exit() { this.stopAnim(); this.wrap.remove(); this.ctx.canvas.style.display = ''; $('#hint').textContent = ''; }
  update(dt) { this.stepAnim(dt); }
}
