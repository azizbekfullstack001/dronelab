import { sfx } from './audio.js';
import { cleanHtml } from './clean.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}

let toastBox;
export function toast(msg, kind = 'info', ms = 3200) {
  if (!toastBox) { toastBox = el('div', { class: 'toasts' }); document.body.append(toastBox); }
  const t = el('div', { class: 'toast ' + kind }, cleanHtml(msg, { cls: true }));
  toastBox.append(t);
  if (kind === 'ok') sfx.success(); else if (kind === 'err') sfx.error(); else if (kind === 'warn') sfx.warn(); else sfx.click();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, ms);
}

// "Xavfsizlik rejimi" oynasi (videodagi kabi xatolik tushuntirishi)
export function safetyAlert({ title, body, fix, onFix, fixLabel = "Ko'rsat" }) {
  const old = $('.safety'); if (old) old.remove();
  sfx.error();
  const box = el('div', { class: 'safety' },
    el('div', { class: 'safety-head' }, el('span', {}, '⚠ Xavfsizlik rejimi xatoni ushladi'), el('button', { class: 'x', onclick: () => box.remove() }, '×')),
    el('h4', {}, title),
    el('p', {}, cleanHtml(body, { cls: true })),
    fix ? el('p', { class: 'fix' }, cleanHtml('<b>Tuzatish:</b> ' + fix, { cls: true })) : null,
    onFix ? el('button', { class: 'btn sm', onclick: () => { onFix(); box.remove(); } }, fixLabel) : null,
    el('p', { class: 'muted small' }, "Xavfsizlik rejimi yoqilgan, shuning uchun hech narsa buzilmadi. Haqiqiy hayotda bu qism kuyib ketgan bo'lardi.")
  );
  document.body.append(box);
  return box;
}

export function muteButton() {
  const b = el('button', { class: 'icon-btn', title: 'Ovoz' });
  const upd = () => b.textContent = sfx.muted ? '🔇' : '🔊';
  b.onclick = () => { sfx.init(); sfx.setMuted(!sfx.muted); upd(); };
  upd();
  return b;
}

export function fmt(n, d = 0) { return Number(n).toFixed(d); }
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

// Tugmalarga avtomatik klik ovozi
document.addEventListener('click', e => {
  if (e.target.closest('button, .tab, .chip')) sfx.click();
}, true);
