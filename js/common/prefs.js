// Sayt sozlamalari: tun/kun rejimi va interfeys tili (O'zbek · Русский · English). Hamma sahifada bir xil ishlaydi.
import { LANG, LANGS, setLang, initI18n, addRaw, addRx, refresh } from './i18n.js';
import { DATA, RXS } from './i18n-data.js';
import * as CIRC from './i18n-circuit.js';
import * as ROOM from './i18n-rooms.js';
import * as LABS from './i18n-labs.js';
import * as GAME from './i18n-game.js';

addRaw('Menyu|Menu|Меню\nTo\'liq ekran|Full screen|Во весь экран\nTo\'liq ekrandan chiqish|Exit full screen|Выйти из полного экрана'); addRaw(DATA); addRx(RXS); addRaw(CIRC.DATA); addRx(CIRC.RXS); addRaw(ROOM.DATA); addRx(ROOM.RXS); addRaw(LABS.DATA); addRx(LABS.RXS); addRaw(GAME.DATA); addRx(GAME.RXS);
const KEY = 'lab.theme';
const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const theme = () => document.documentElement.classList.contains('dark') ? 'dark' : 'light';
export function setTheme(t) {
  document.documentElement.classList.toggle('dark', t === 'dark');
  try { localStorage.setItem(KEY, t); } catch { }
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#0b1118' : '#eef2f5';
  document.dispatchEvent(new CustomEvent('themechange', { detail: t }));
  paint();
}
if (stored() === null && matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.classList.add('dark');

const SUN = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7z"/></svg>';
let box = null;
function paint() {
  if (!box) return;
  const dark = theme() === 'dark', tb = box.querySelector('.pf-theme');
  tb.innerHTML = dark ? SUN : MOON; tb.title = dark ? 'Kunduzgi rejim' : 'Tungi rejim'; tb.setAttribute('aria-label', tb.title);
  box.querySelectorAll('.pf-lang button').forEach(b => b.classList.toggle('on', b.dataset.l === LANG));
}
function mount() {
  if (box) return;
  box = document.createElement('div'); box.className = 'prefs'; const langBox = true;
  const lang = document.createElement('div'); lang.className = 'pf-lang notr'; lang.setAttribute('role', 'group'); lang.setAttribute('aria-label', 'Til');
  for (const [k, n] of LANGS) { const b = document.createElement('button'); b.type = 'button'; b.dataset.l = k; b.textContent = k.toUpperCase(); b.title = n; b.onclick = () => { setLang(k); paint(); }; lang.append(b); }
  const tb = document.createElement('button'); tb.type = 'button'; tb.className = 'pf-theme'; tb.onclick = () => setTheme(theme() === 'dark' ? 'light' : 'dark');
  box.append(lang, tb);
  const chip = document.querySelector('.auth-chip');
  if (chip) { chip.before(box); if (chip.classList.contains('float')) box.classList.add('float'); }
  else { box.classList.add('float'); document.body.append(box); }
  paint();
}
export function mountPrefs() {
  initI18n(); mount(); refresh(); setTimeout(refresh, 600); addEventListener('load', () => setTimeout(refresh, 300));
  // auth chip keyinroq paydo bo'lishi mumkin — joyini to'g'rilab turamiz
  const fix = () => { const chip = document.querySelector('.auth-chip'); if (chip && box && box.nextElementSibling !== chip && !box.classList.contains('float') && chip.previousElementSibling !== box) chip.before(box); };
  new MutationObserver(fix).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('langchange', paint);
}
