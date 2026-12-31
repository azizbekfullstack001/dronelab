// Avto laboratoriyasi: 6-bosqich — Arduino kodi muharriri
import { attach } from '../common/codehl.js';
import { el, toast, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { lint, transpile, explainError, Board, Runner } from './arduino.js';
import { EXAMPLES, DEFAULT_WIRING, DEFINE_NAMES } from './examples.js';

export function currentCode(state) { return state.code || EXAMPLES[0].code; }

export function compileCheck(src) {
  const errs = lint(src);
  const hard = errs.filter(e => !e.warn);
  if (hard.length) return { ok: false, errors: errs };
  try {
    const b = new Board({ onSerial() {}, trigPin: () => -1, pulseIn: () => ({ value: 0, wait: 0 }) });
    const r = new Runner(b); r.load(src);
  } catch (e) { return { ok: false, errors: [...errs, { line: 0, msg: explainError(e) }] }; }
  return { ok: true, errors: errs };
}

export class CodeMode {
  constructor(ctx) { this.ctx = ctx; }

  renderGutter(errLines = []) {
    const n = this.ta.value.split('\n').length;
    this.gutter.innerHTML = Array.from({ length: n }, (_, i) => errLines.includes(i + 1) ? `<span class="err">${i + 1}</span>` : `${i + 1}`).join('\n');
    this.gutter.scrollTop = this.ta.scrollTop;
  }

  compile(silent) {
    const res = compileCheck(this.ta.value);
    this.out.innerHTML = '';
    if (res.ok) {
      this.out.append(el('div', { style: 'color:var(--c-ok)' }, `✔ Kompilyatsiya muvaffaqiyatli. ${this.ta.value.split('\n').length} qator.`));
      if (!silent) { sfx.success(); }
    } else if (!silent) sfx.error();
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

  // #define qatorlarini Ulash bo'limidagi pinlarga moslash
  matchPins() {
    const w = (this.ctx.state.wiring || {}).pins || DEFAULT_WIRING;
    let src = this.ta.value, n = 0;
    for (const [k, name] of Object.entries(DEFINE_NAMES)) {
      if (w[k] == null) continue;
      const re = new RegExp(`(#define\\s+${name}\\s+)(A?\\d+)`);
      const pin = w[k] >= 14 ? 'A' + (w[k] - 14) : String(w[k]);
      src = src.replace(re, (m, a, old) => { if (old !== pin) n++; return a + pin; });
    }
    this.ta.value = src; this.ctx.state.code = src; this.renderGutter();
    toast(n ? `${n} ta pin raqami ulanishga moslandi.` : 'Pinlar allaqachon ulanishga mos.', n ? 'ok' : 'info');
  }

  pinTable() {
    const w = (this.ctx.state.wiring || {}).pins;
    if (!w) return el('p', { class: 'small', style: 'color:var(--c-err)' }, "Hali simlar ulanmagan — avval 5-bosqichni bajaring.");
    const src = this.ta ? this.ta.value : currentCode(this.ctx.state);
    const rows = Object.entries(DEFINE_NAMES).map(([k, name]) => {
      const m = src.match(new RegExp(`#define\\s+${name}\\s+(A?\\d+)`));
      const codePin = m ? (m[1].startsWith('A') ? 14 + +m[1].slice(1) : +m[1]) : null;
      const ok = codePin == null || codePin === w[k];
      return el('tr', {}, el('td', { style: 'padding:2px 0' }, k), el('td', { style: 'font-family:var(--mono)' }, w[k] != null ? String(w[k]) : '—'),
        el('td', { style: `font-family:var(--mono);color:${ok ? 'var(--c-ok)' : 'var(--c-err)'}` }, codePin == null ? '—' : String(codePin) + (ok ? ' ✓' : ' ✗')));
    });
    return el('table', { style: 'width:100%;font-size:12px' }, el('tr', { class: 'muted' }, el('td', {}, 'Signal'), el('td', {}, 'Sim'), el('td', {}, 'Kodda')), ...rows);
  }

  renderSide() {
    const S = this.side; S.innerHTML = '';
    const exSel = el('select', {}, el('option', { value: '' }, 'Namuna dasturni yuklash…'), ...EXAMPLES.map((e, i) => el('option', { value: i }, e.name)));
    exSel.onchange = () => {
      if (exSel.value === '') return;
      const ex = EXAMPLES[+exSel.value];
      if (this.ta.value !== ex.code && !confirm("Joriy kod almashtiriladi. Davom etasizmi?")) { exSel.value = ''; return; }
      this.ta.value = ex.code; this.ctx.state.code = ex.code; this.renderGutter(); this.compile(true); this.renderSide();
      toast(ex.desc, 'info', 6000);
    };
    this.out = el('div', { class: 'serial', style: 'height:110px;color:#cbd5e1' });
    S.append(
      el('h3', {}, '💻 Arduino dasturi'),
      exSel,
      el('div', { style: 'display:flex;gap:6px;margin:10px 0;flex-wrap:wrap' },
        el('button', { class: 'btn', onclick: () => this.compile() }, '✔ Tekshirish'),
        el('button', { class: 'btn', onclick: () => { if (this.compile()) { this.ctx.state.markDone('code'); sfx.arm(); toast('⬆ Dastur robotga yuklandi!', 'ok'); this.ctx.go('drive'); } } }, '⬆ Yuklash va haydash'),
        el('button', { class: 'btn ghost sm', onclick: () => this.matchPins() }, '🔌 Pinlarni moslash')),
      this.out,
      el('h4', { style: 'margin-top:12px' }, 'Pinlar: sim ↔ kod'),
      this.pinTable(),
      el('h4', { style: 'margin-top:12px' }, 'Qo\'llanma'),
      el('div', { class: 'formula', style: 'font-size:11.5px' },
        `pinMode(pin, OUTPUT)      pin rejimi
digitalWrite(pin, HIGH)   5 V / 0 V chiqarish
analogWrite(pin, 0..255)  PWM (faqat ~ pinlar)
delay(ms)                 kutish
millis()                  ishga tushgandan beri ms
pulseIn(pin, HIGH)        impuls uzunligi (mks)
tone(pin, Hz, ms)         buzzer ovozi
noTone(pin)               ovozni o'chirish
Servo s; s.attach(pin); s.write(0..180)
Serial.begin(9600); Serial.println(x)
map(x, a, b, c, d)        oraliqni o'zgartirish
constrain(x, min, max)    chegaralash`),
      el('p', { class: 'muted small' }, "Emulyator haqiqiy Arduino C++ kodining keng tarqalgan qismini bajaradi: o'zgaruvchilar, funksiyalar, if/for/while, massivlar, Servo kutubxonasi.")
    );
    this.compile(true);
  }

  enter() {
    this.ctx.canvas.style.display = 'none';
    this.ta = el('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off' });
    this.ta.value = currentCode(this.ctx.state);
    this.gutter = el('div', { class: 'gutter' });
    this.ta.addEventListener('input', () => { this.ctx.state.code = this.ta.value; this.renderGutter(); clearTimeout(this.tm); this.tm = setTimeout(() => this.compile(true), 600); });
    this.ta.addEventListener('scroll', () => this.gutter.scrollTop = this.ta.scrollTop);
    this.ta.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); const s = this.ta.selectionStart; this.ta.setRangeText('  ', s, this.ta.selectionEnd, 'end'); this.ta.dispatchEvent(new Event('input')); }
      if (e.key === 'Enter') { // avtomatik chekinish
        const s = this.ta.selectionStart, line = this.ta.value.slice(0, s).split('\n').pop();
        const ind = line.match(/^\s*/)[0] + (/\{\s*$/.test(line) ? '  ' : '');
        e.preventDefault(); this.ta.setRangeText('\n' + ind, s, this.ta.selectionEnd, 'end'); this.ta.dispatchEvent(new Event('input'));
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); this.compile(); }
    });
    this.side = el('div', { style: 'padding:14px;overflow:auto;border-left:1px solid var(--line);background:var(--bg2)' });
    this.wrap = el('div', { class: 'code-wrap', style: 'position:absolute;inset:0' }, el('div', { class: 'editor' }, this.gutter, this.ta), this.side); attach(this.ta);
    this.ctx.stage.append(this.wrap);
    this.renderGutter();
    this.renderSide();
    $('#hint').textContent = 'Ctrl+S — tekshirish';
  }
  exit() { this.wrap.remove(); this.ctx.canvas.style.display = ''; $('#hint').textContent = ''; }
}
