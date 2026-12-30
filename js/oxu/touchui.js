// Telefon boshqaruvi: ekranda doim faqat joystik turadi. Biror narsaga yaqinlashilganda o'ng pastda o'sha narsaga mos tugmalar chiqadi
// (matni maslahat satridan olinadi, shuning uchun har jihoz o'zi biladigan ishlar ko'rinadi), uzoqlashilganda yo'qoladi.
import { svg } from './icons.js';
import { el } from '../common/ui.js';

const CODE = { E: 'KeyE', C: 'KeyC', B: 'KeyB', I: 'KeyI', Q: 'KeyQ', S: 'KeyS', SPACE: 'Space', L: 'KeyL', X: 'KeyX' };
const send = (type, k) => document.body.dispatchEvent(new KeyboardEvent(type, { code: CODE[k], key: k === 'SPACE' ? ' ' : k.toLowerCase(), bubbles: true, cancelable: true }));
const iconOf = (k, t) => k === 'C' ? 'terminal' : k === 'I' ? 'book' : k === 'B' ? /^(yechish|take off|снять)/i.test(t) ? 'undo' : 'info' : k === 'Q' ? 'undo' : k === 'S' ? 'down' : /shik/i.test(t) ? 'door' : /tirish/i.test(t) ? 'pc' : /abel|ort/i.test(t) ? 'cable' : /arvon/i.test(t) ? 'ladder' : /xarid|do'kon|quti/i.test(t) ? 'cart' : /amera|tasvir/i.test(t) ? 'camera' : /yoz|doska|chiz/i.test(t) ? 'pen' : /ko'rish|o'qish/i.test(t) ? 'eye' : 'hand';

// maslahat satri: "<b>Nomi</b> · holati <kbd>E</kbd> amal | <kbd>C</kbd> amal" → { name, acts: [[tugma, matn]] }
export function parseHint(h) {
  const plain = s => { const d = document.createElement('div'); d.innerHTML = s; return d.textContent.replace(/[\s|]+/g, ' ').trim(); }, i = h.search(/<kbd>/i), acts = [];
  for (const m of h.matchAll(/<kbd>\s*(\w+)\s*<\/kbd>([\s\S]*?)(?=<kbd>|$)/gi)) { const k = m[1].toUpperCase(), t = plain(m[2]); if (CODE[k] && t) acts.push([k, t]); }
  return { name: plain(i < 0 ? h : h.slice(0, i)), acts };
}

export function createTouchUI({ enabled }) {
  const cap = el('button', { type: 'button', class: 'tu-cap' }, el('b', {}), el('span', {})), side = el('div', { class: 'tu-side' }), main = el('button', { type: 'button', class: 'tu-main' }), jump = el('button', { type: 'button', class: 'tu-jump', 'aria-label': 'Sakrash', html: svg('jump', 24) });
  const root = el('div', { class: 'tu keepc' }, cap, side, el('div', { class: 'tu-row' }, jump, main)); document.body.append(root); let now = null, sig = null;
  const bind = (b, k) => { let d = false; const up = () => { if (!d) return; d = false; b.classList.remove('dn'); send('keyup', k); }; b.onpointerdown = e => { e.preventDefault(); if (d) return; d = true; try { b.setPointerCapture(e.pointerId); } catch { } b.classList.add('dn'); send('keydown', k); navigator.vibrate && navigator.vibrate(8); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = up; b.onclick = e => { if (!e.detail) { send('keydown', k); send('keyup', k); } }; };      // detail 0 — klaviatura yoki ekran o'quvchi
  bind(jump, 'SPACE'); bind(main, 'E'); bind(cap, 'E');
  function set(h) {
    if (h === sig) return; sig = h; now = h ? parseHint(h) : null; const a = now ? now.acts.find(x => x[0] === 'E') : null, rest = now ? now.acts.filter(x => x !== a) : [];
    root.classList.toggle('has', !!a); root.classList.toggle('any', !!now); cap.hidden = !now; cap.classList.toggle('info', !a);
    if (now) { cap.firstChild.replaceChildren(...now.name.split(' · ').flatMap((q, i) => i ? [' · ', document.createTextNode(q)] : [document.createTextNode(q)])); cap.firstChild.hidden = !now.name; cap.lastChild.textContent = a ? a[1] : ''; cap.lastChild.hidden = !a; }
    if (a) { const i = iconOf('E', a[1]); if (main.dataset.i !== i) { main.dataset.i = i; main.innerHTML = svg(i, 30); } main.setAttribute('aria-label', a[1]); }
    side.replaceChildren(...rest.map(([k, t]) => { const b = el('button', { type: 'button', class: 'tu-s' }, el('span', { html: svg(iconOf(k, t), 19) }), el('span', {}, t)); bind(b, k); return b; }));
  }
  set('');
  setInterval(() => { const on = enabled(); if (root.hidden === on) root.hidden = !on; }, 150);

  // marshrut yozuvi bosilsa mashg'ulot ochiladi
  const gps = document.getElementById('gps'); if (gps) gps.addEventListener('click', e => { if (gps.classList.contains('off') || e.target.closest('button')) return; document.getElementById('misOpen').click(); });
  // birinchi kirishda: qaysi barmoq nima qiladi
  if (!localStorage.getItem('oxu.touch')) { const g = el('button', { type: 'button', class: 'tu-tip keepc', onclick: () => { g.remove(); localStorage.setItem('oxu.touch', '1'); } }, el('span', {}, el('i', { class: 'tt-j' }), el('b', {}, 'Chap barmoq'), 'Yurish. Oxirigacha surilsa, yuguradi'), el('span', {}, el('i', { class: 'tt-l' }), el('b', {}, "O'ng barmoq"), 'Ekranni suring: atrofga qarash. Narsaga teging: unga boradi'), el('em', {}, 'Boshlash')); document.body.append(g); }
  return { set, root, get now() { return now; } };
}
