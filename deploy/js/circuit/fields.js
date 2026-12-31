// Qism parametrlari uchun maydonlar. Ikki xil:
//  • surgich + aniq raqam — ish paytida o'zgaradigan kattalik (harorat, masofa, kuchlanish manbasi, chastota …);
//  • faqat raqam — detalning pasport qiymati (rezistor, kondensator, zener …), ko'p ishlatiladigan qiymatlar tugma bo'lib turadi.
// Maydonga faqat raqam va shu birlikka mos qo'shimcha (k, M, u …) yoziladi: boshqa belgi umuman kiritilmaydi.
import { el } from '../common/ui.js';
import { parseSI, fmtSI } from './units.js';

// 'num' parametrlardan surgich bilan boshqariladiganlari: lin — bir tekis, log — keng oraliq (har o'n baravarga bir xil masofa)
export const SLIDE = { psu: { v: ['lin', 0.1], ilim: ['log'] }, fgen: { f: ['log'], amp: ['lin', 0.1], off: ['lin', 0.1] }, scope: { tdiv: ['log'], vdiv: ['log'] }, dht: { temp: ['lin', 0.5], hum: ['lin', 1] }, pulse: { bpm: ['lin', 1] }, neostrip: { n: ['lin', 1] }, neoring: { n: ['lin', 1] }, motor: { vr: ['lin', 0.5] } };
// birlikka mos qo'shimchalar; ro'yxatda yo'q birlikda (°C, %, BPM, sm, dona) faqat raqam yoziladi
const PRE = { 'Ω': 'mkMG', F: 'pnum', H: 'num', V: 'umk', A: 'num', Hz: 'mkM', s: 'num' };
const trim = v => String(+(+v).toPrecision(6));

export function numField({ value, min = -Infinity, max = Infinity, step = 0, int = false, unit = '', label = '', small = false, live = null, commit }) {
  const pre = PRE[unit] || '', neg = min < 0, frac = !int && !(step && Number.isInteger(step) && Number.isInteger(min)), u = pre ? pre.replace('u', 'uµ') : '';
  const part = new RegExp(`^${neg ? '[-+]?' : ''}\\d*${frac ? `(?:[.,]\\d*)?` : ''}${u ? `(?:e[+-]?\\d*|[${u}])?$|^\\d+[${u}]\\d*` : ''}$`), show = v => pre ? fmtSI(v).trim() : trim(v);
  const inp = el('input', { type: 'text', class: 'numin notr', value: show(value), spellcheck: 'false', autocomplete: 'off', autocapitalize: 'none', inputmode: pre || neg ? 'text' : frac ? 'decimal' : 'numeric', maxlength: 12, 'aria-label': label + (unit ? `, ${unit}` : ''), role: 'spinbutton', 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': value });
  const msg = el('small', { class: 'nf-m', role: 'status' }), box = el('span', { class: 'nf' + (small ? ' sm' : '') }, inp, unit ? el('i', {}, unit) : null); let cur = value, ok = inp.value, timer = 0;
  const lim = () => `${fmtSI(min, unit).trim()} … ${fmtSI(max, unit).trim()}`, note = (t, bad) => { msg.textContent = t; msg.classList.toggle('on', !!t); box.classList.toggle('bad', !!bad); };
  const read = s => { s = s.replace(',', '.'); const v = pre ? parseSI(s) : parseFloat(s); return Number.isFinite(v) ? int ? Math.round(v) : v : NaN; };
  const no = () => { box.classList.remove('no'); void box.offsetWidth; box.classList.add('no'); note(pre ? `Faqat raqam va ${[...pre].join(', ')} harflari yoziladi, masalan 4.7${pre.includes('k') ? 'k' : 'm'}` : frac ? 'Faqat raqam yoziladi' : 'Faqat butun raqam yoziladi'); clearTimeout(timer); timer = setTimeout(() => note(''), 3200); };
  const norm = x => x.replace(/\s+/g, '').replace(new RegExp((unit || '$^').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'), '').replace(/[KUNP](?=\d*$)/, c => pre.includes(c.toLowerCase()) ? c.toLowerCase() : c);
  // noto'g'ri belgi maydonga tushmasdan to'xtatiladi: belgilangan matn va kursor joyida qoladi (telefon klaviaturasi uchun pastdagi 'input' ham tekshiradi)
  inp.addEventListener('beforeinput', e => { if (e.data == null || e.isComposing || !e.cancelable) return; const a = inp.selectionStart, b = inp.selectionEnd, v = inp.value; if (!part.test(norm(v.slice(0, a) + e.data + v.slice(b)))) { e.preventDefault(); no(); } });
  inp.addEventListener('input', () => {
    const t = norm(inp.value); if (!part.test(t)) { const at = Math.max(0, (inp.selectionStart || 1) - 1); inp.value = ok; inp.setSelectionRange(at, at); return no(); }
    if (t !== inp.value) inp.value = t; ok = t; const v = read(t); if (!Number.isFinite(v)) return note(''); if (v < min || v > max) return note(`Oraliq: ${lim()}`, true); note(pre && /[a-zµ]/i.test(t) ? `= ${(+v.toPrecision(9)).toLocaleString('fr-FR', { maximumSignificantDigits: 9 })} ${unit}` : ''); live && live(v);
  });
  const done = v => { let c = Math.max(min, Math.min(max, v)); if (int) c = Math.round(c); if (step && !pre) c = +(Math.round((c - (Number.isFinite(min) ? min : 0)) / step) * step + (Number.isFinite(min) ? min : 0)).toFixed(6); clearTimeout(timer); note(c !== v && (v < min || v > max) ? `Oraliq: ${lim()}. ${fmtSI(c, unit).trim()} qo'yildi` : ''); timer = setTimeout(() => note(''), 3600); const was = cur; put(c); if (c !== was) commit(c); };
  const put = v => { cur = v; inp.value = ok = show(v); inp.setAttribute('aria-valuenow', v); };
  inp.addEventListener('change', () => { const v = read(inp.value); if (!Number.isFinite(v)) { note(''); put(cur); live && live(cur); } else done(v); });
  inp.addEventListener('focus', () => inp.select());
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') inp.blur(); else if (e.key === 'Escape') { put(cur); live && live(cur); inp.blur(); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const v = read(inp.value), b = Number.isFinite(v) ? v : cur, s = step || (int ? 1 : Math.pow(10, Math.floor(Math.log10(Math.abs(b) || 1)) - 1)); done(+(b + (e.key === 'ArrowUp' ? s : -s) * (e.shiftKey ? 10 : 1)).toPrecision(10)); inp.select(); } });
  return { box, msg, inp, set: put, done };
}
// surgich: lin yoki log; min nol bo'lsa log ishlatilmaydi
export function slider({ value, min, max, step = 1, log = false, label = '', onmove, onend }) {
  const N = 600, a = Math.log10(log ? min : 1), b = Math.log10(log ? max : 1), pos = v => log ? Math.round((Math.log10(Math.max(min, v)) - a) / (b - a) * N) : v, val = x => { if (!log) return +(+x).toFixed(6); const v = Math.pow(10, a + (b - a) * x / N); return Math.max(min, Math.min(max, +v.toPrecision(2))); };
  const r = el('input', { type: 'range', class: 'psl', min: log ? 0 : min, max: log ? N : max, step: log ? 1 : step, value: pos(value), 'aria-label': label }), fill = () => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100).toFixed(2) + '%');
  const text = v => r.setAttribute('aria-valuetext', trim(v)); r.addEventListener('input', () => { fill(); const v = val(+r.value); text(v); onmove(v); }); r.addEventListener('change', () => onend && onend(val(+r.value))); r.addEventListener('keydown', e => e.stopPropagation()); fill(); text(value);
  return { r, set: v => { r.value = pos(v); fill(); text(v); } };
}
