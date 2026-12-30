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
  if (!toastBox) { toastBox = document.getElementById('toast'); if (!toastBox) { toastBox = el('div', { class: 'toasts' }); document.body.append(toastBox); } }      // 3D xonada o'z qutisi bor: ikkalasi ustma-ust chiqmasin
  const t = el('div', { class: 'toast ' + kind }, cleanHtml(msg, { cls: true }));
  for (const o of [...toastBox.children]) if (o.textContent === t.textContent) o.remove(); while (toastBox.children.length >= (innerHeight < 420 ? 1 : innerHeight < 520 || innerWidth < 600 ? 2 : 3)) toastBox.firstElementChild.remove();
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
  const upd = () => { b.setAttribute('aria-label', 'Ovoz'); b.setAttribute('aria-pressed', String(!sfx.muted)); b.innerHTML = `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/>${sfx.muted ? '<path d="m16 9.500 5 5m0-5-5 5"/>' : '<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.500a8 8 0 0 1 0 11"/>'}</svg>`; };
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
