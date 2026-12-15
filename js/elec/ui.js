// DOM qatlami: menyu, vazifalar paneli, panel (hotbar), do'kon, reja, natija.
import { t, tn, getLang, setLang, LANGS } from './i18n.js';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in attrs) { const v = attrs[k]; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
export const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

export const ICON = {
  hand: '<path d="M7 11V5a1.5 1.5 0 0 1 3 0v5m0-1V4a1.5 1.5 0 0 1 3 0v5m0-1V5.5a1.5 1.5 0 0 1 3 0V12m0-3a1.5 1.5 0 0 1 3 0v6c0 4-3 6-6 6h-1c-3 0-4-1.5-6-4l-2-3a1.5 1.5 0 0 1 2.3-2L7 14"/>',
  marker: '<path d="M4 20l1-4 11-11 3 3L8 19l-4 1zM14 7l3 3"/><path d="M3 22h8"/>',
  chaser: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v3M12 17v3M4 12h3M17 12h3M6.3 6.3l2.1 2.1M15.6 15.6l2.1 2.1M17.7 6.3l-2.1 2.1M8.4 15.6l-2.1 2.1"/>',
  drill: '<path d="M3 9h11a3 3 0 0 1 3 3v1H8l-1 6H4l1-6V9z"/><path d="M17 11h4M21 11l1-1v4l-1-1"/>',
  screwdriver: '<path d="M5 19l3-3 8-8 2 2-8 8-3 3-2-2z" transform="translate(-1 1)"/><path d="M17 4l3 3-2 2-3-3z"/>',
  stripper: '<path d="M6 21l5-9M18 21l-5-9M11 12l-2-8M13 12l2-8"/><circle cx="12" cy="12" r="1.2"/>',
  meter: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><rect x="8" y="5" width="8" height="4.5" rx="1"/><circle cx="12" cy="15" r="3"/><path d="M12 15l1.5-1.5"/>'
};
export const svg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[k] || ''}</svg>`;

let H = {}, toastT = 0;
export function init(handlers) {
  H = handlers;
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => { setLang(b.dataset.lang); H.onLang && H.onLang(); }));
  $('#btnPlan').addEventListener('click', () => H.onPlan && H.onPlan());
  $('#btnMenu').addEventListener('click', () => H.onMenu && H.onMenu());
  $('#btnSound').addEventListener('click', () => H.onSound && H.onSound());
  $('#btnHelp').addEventListener('click', () => $('#help').classList.toggle('on'));
  $('#help .x').addEventListener('click', () => $('#help').classList.remove('on'));
  $('#objToggle').addEventListener('click', () => $('#obj').classList.toggle('min'));
  $('#shop .x').addEventListener('click', () => H.onShopClose && H.onShopClose());
  $('#plan .x').addEventListener('click', () => { $('#plan').classList.remove('on'); H.onPlanClose && H.onPlanClose(); });
  $('#shopCheck').addEventListener('click', () => H.onShopCheck && H.onShopCheck());
  $$('#hotbar').forEach(h => h.addEventListener('wheel', (e) => { e.preventDefault(); h.scrollLeft += e.deltaY; }, { passive: false }));
}
export function applyStatic() {
  $$('[data-i]').forEach(n => { n.textContent = t(n.dataset.i); });
  $$('[data-ititle]').forEach(n => { n.title = t(n.dataset.ititle); n.setAttribute('aria-label', t(n.dataset.ititle)); });
  $$('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === getLang()));
  document.documentElement.lang = getLang();
}
export function setTitle(s) { $('#ttl').textContent = s; }

export function setPrompt(msg, { state = 'ok', key = '' } = {}) {
  const p = $('#prompt'); p.textContent = msg || ''; p.className = msg ? 'on ' + state : ''; $('#cross').className = state === 'ok' && msg ? 'act' : '';
}
export function setRing(p) { const r = $('#ring'); r.style.opacity = p > 0.01 ? 1 : 0; r.querySelector('circle.v').style.strokeDashoffset = 100 - p * 100; }
export function toast(msg, kind = 'info', ms = 3800) {
  const box = $('#toast'), n = el('div', { class: 'tt ' + kind, html: msg }); box.append(n); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => n.classList.add('out'), ms); setTimeout(() => n.remove(), ms + 400);
}
export function setObjective(o) {
  $('#objPhase').textContent = o.title; $('#objStep').textContent = o.step; $('#objHint').textContent = o.hint || '';
  const ul = $('#objTasks'); ul.replaceChildren(...o.tasks.map(k => el('li', { class: (k.done ? 'done ' : '') + (k.now ? 'now' : '') }, el('i'), el('span', {}, k.text), k.count ? el('b', {}, k.count) : null)));
  const bar = $('#objBar'); bar.style.width = Math.round(o.progress * 100) + '%';
}
export function setHotbar(slots, sel, onPick) {
  const hb = $('#hotbar'); hb.replaceChildren(...slots.map((s, i) => el('button', { class: 'slot' + (i === sel ? ' on' : '') + (s.kind === 'item' ? ' item' : ''), title: s.name, onclick: () => onPick(i) },
    el('em', {}, s.key || ''), s.img ? el('img', { src: s.img, alt: '' }) : el('span', { class: 'ic', html: svg(s.id) }), el('small', {}, s.name), s.count != null ? el('b', {}, s.count) : null)));
  const on = hb.querySelector('.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
}

// ---- menyu ----
export function showMenu(jobs, best, onStart, canResume, onResume) {
  const m = $('#menu'); m.classList.add('on');
  const list = $('#jobList'); list.replaceChildren(...jobs.map((j, i) => el('button', { class: 'job', onclick: () => { m.classList.remove('on'); onStart(i); } },
    el('span', { class: 'lv' }, t('lvl') + ' ' + (i + 1)), el('b', {}, t('job.' + j.id)), el('small', {}, t('job.' + j.id + '.d')), el('span', { class: 'meta' }, `${j.circuits.length} ${tn(j.circuits.length, 'circuits')} · ${j.circuits.reduce((a, c) => a + c.points.length, 0)} ${tn(j.circuits.reduce((a, c) => a + c.points.length, 0), 'points')}`), best[j.id] ? el('em', {}, `${t('best')}: ${best[j.id]}`) : null)));
  const rb = $('#resume'); rb.style.display = canResume ? '' : 'none'; rb.onclick = () => { m.classList.remove('on'); onResume(); };
  applyStatic();
}
export function hideMenu() { $('#menu').classList.remove('on'); }
export const menuOpen = () => $('#menu').classList.contains('on');

// ---- do'kon ----
let shopCat = 'enc';
export function openShop(S) { $('#shop').classList.add('on'); renderShop(S); }
export function closeShop() { $('#shop').classList.remove('on'); }
export const shopOpen = () => $('#shop').classList.contains('on');
export function renderShop(S) {
  $('#shopMoney').textContent = S.money + ' ' + t('cur');
  const tabs = $('#shopTabs'); tabs.replaceChildren(...S.cats.map(c => el('button', { class: c === shopCat ? 'on' : '', onclick: () => { shopCat = c; renderShop(S); } }, t('cat.' + c))));
  const grid = $('#shopGrid'); grid.replaceChildren(...S.items.filter(i => i.cat === shopCat).map(i => {
    const have = S.inv[i.id] || 0, cantMore = i.max && have >= i.max, cantPay = S.money < i.price;
    return el('div', { class: 'card' + (have ? ' has' : '') }, i.img ? el('img', { src: i.img, alt: '' }) : el('div', { class: 'ph' }),
      el('b', {}, t('item.' + i.id)), el('small', {}, t('spec.' + i.id)), el('div', { class: 'row' }, el('span', { class: 'pr' }, i.price + ' ' + t('cur')),
        el('div', { class: 'qty' }, el('button', { disabled: have <= 0, onclick: () => S.sell(i.id), 'aria-label': '-' }, '−'), el('span', {}, have), el('button', { disabled: cantMore || cantPay, onclick: () => S.buy(i.id), 'aria-label': '+' }, '+'))));
  }));
  const list = $('#shopCart'); const owned = S.items.filter(i => (S.inv[i.id] || 0) > 0);
  list.replaceChildren(...(owned.length ? owned.map(i => el('li', {}, el('span', {}, t('item.' + i.id)), el('b', {}, '×' + S.inv[i.id]))) : [el('li', { class: 'empty' }, t('cartEmpty'))]));
  $('#shopStatus').textContent = S.status || ''; $('#shopStatus').className = S.ok ? 'ok' : '';
}

// ---- reja (yuqoridan ko'rinish) ----
export function openPlan(draw, info) {
  const m = $('#plan'); m.classList.add('on'); const c = $('#planCv'); const r = c.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = Math.max(320, r.width * dpr); c.height = Math.max(240, r.height * dpr); draw(c.getContext('2d'), c.width, c.height);
  $('#planInfo').replaceChildren(...info);
}
export const planOpen = () => $('#plan').classList.contains('on');

export function showDone(S) {
  const d = $('#done'); d.classList.add('on');
  $('#doneStars').textContent = '★'.repeat(S.stars) + '☆'.repeat(3 - S.stars);
  $('#doneStats').replaceChildren(...[[t('score'), S.score + ' / 100'], [t('time'), S.time], [t('errors'), S.errors], [t('spent'), S.spent + ' ' + t('cur')], [t('left'), S.left + ' ' + t('cur')]].map(([a, b]) => el('div', {}, el('small', {}, a), el('b', {}, b))));
  $('#doneNote').textContent = S.note; $('#doneAgain').onclick = S.again; $('#doneNext').onclick = S.next; $('#doneNext').style.display = S.hasNext ? '' : 'none'; $('#doneMenu').onclick = S.menu;
}
export function hideDone() { $('#done').classList.remove('on'); }
