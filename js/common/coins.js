// Tanga: laboratoriyalar «vazifa bajarildi» deb xabar beradi — done('oxu', 'L1.2'), shu modul serverga yuboradi va yutuqni ko'rsatadi.
// Tanga miqdorini va takrorlanmasligini server tekshiradi. Kirmagan foydalanuvchining yutug'i shu tab yopilguncha eslab turiladi.
import { auth, onAuth, openModal, refreshMe, COIN, requireLogin } from './auth.js';
import { rpc } from './supa.js';
import { taskOf, taskTitle, levelOf, rankName, labTitle } from './tasks.js';
import { LANG } from './i18n.js';
import { sfx } from './audio.js';

const get = (st, k, d) => { try { return JSON.parse(st.getItem(k)) ?? d; } catch { return d; } }, put = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch { } };
const GUEST = 'lab.guestTasks', qKey = () => 'lab.coinQueue.' + auth.user.nick, gotKey = () => 'lab.gotTasks.' + auth.user.nick;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let timer = 0, busy = false, off = false, retry = 0, asked = false;

export function done(lab, ...ids) {
  const items = ids.flat().filter(id => taskOf(lab, id)); if (!items.length || document.body.classList.contains('room-ro')) return;      // xonada faqat kuzatayotgan odamga boshqaning ishi uchun tanga berilmaydi
  if (!auth.user) {
    const g = get(sessionStorage, GUEST, []), n = g.length; for (const id of items) if (!g.includes(lab + '/' + id)) g.push(lab + '/' + id); put(sessionStorage, GUEST, g);
    if (g.length > n && !asked && items.some(id => taskOf(lab, id).kind !== 'step')) { asked = true; const sum = g.reduce((a, k) => a + taskOf(...k.split('/')).coins, 0); pop([{ t: tr('Tangalar sizni kutmoqda', 'Your coins are waiting', 'Монеты ждут вас'), s: tr('Hisobingizga kiring va ularni oling', 'Sign in to collect them', 'Войдите, чтобы их получить'), c: sum }], () => openModal('login')); }
    return;
  }
  const got = new Set(get(sessionStorage, gotKey(), [])), q = get(localStorage, qKey(), []); let add = false;
  for (const id of items) { const k = lab + '/' + id; if (got.has(k) || q.includes(k)) continue; q.push(k); add = true; }
  if (add) { put(localStorage, qKey(), q); clearTimeout(timer); timer = setTimeout(flush, 350); }
}
async function flush() {
  if (busy || off || !auth.user) return; const q = get(localStorage, qKey(), []).slice(0, 100); if (!q.length) return; busy = true; const nick = auth.user.nick;
  try {
    const r = await rpc('award', { p_token: auth.token, p_items: q.map(k => { const i = k.indexOf('/'); return { lab: k.slice(0, i), task: k.slice(i + 1) }; }) });
    if (!auth.user || auth.user.nick !== nick) return; retry = 0;
    if (!r.limited) { const rest = get(localStorage, qKey(), []).filter(k => !q.includes(k)); if (rest.length) put(localStorage, qKey(), rest); else localStorage.removeItem(qKey()); put(sessionStorage, gotKey(), [...new Set([...get(sessionStorage, gotKey(), []), ...q])]); if (rest.length) timer = setTimeout(flush, 300); }
    auth.user.coins = r.coins; document.dispatchEvent(new CustomEvent('coins', { detail: r })); if (r.got.length) show(r);
  } catch (e) { if (e.message === 'no_function') off = true; else if (++retry < 6) timer = setTimeout(flush, 4000 * retry); } finally { busy = false; }
}
const tr = (u, e, r) => LANG === 'en' ? e : LANG === 'ru' ? r : u;

// ---------- yutuq ko'rsatkichi ----------
let box = null;
function pop(rows, onclick, ms = 3600) {
  if (!box) { box = document.createElement('div'); box.className = 'coinpops notr'; box.setAttribute('role', 'status'); document.body.append(box); }
  for (const r of rows) {
    const e = document.createElement(onclick ? 'button' : 'div'); e.className = 'coinpop' + (r.big ? ' big' : ''); e.innerHTML = `<span class="cp-c">${COIN}</span><span class="cp-t"><b></b><small></small></span><span class="cp-n"></span>`;
    e.querySelector('b').textContent = r.t; e.querySelector('small').textContent = r.s || ''; e.querySelector('.cp-n').textContent = r.c != null ? '+' + r.c : ''; if (onclick) e.onclick = () => { e.remove(); onclick(); };
    while (box.children.length > 2) box.firstChild.remove(); box.append(e); setTimeout(() => { e.classList.add('out'); setTimeout(() => e.remove(), 300); }, r.big ? ms + 1800 : ms);
  }
}
function show(r) {
  const main = r.got.filter(g => g.kind !== 'step'), step = r.got.filter(g => g.kind === 'step'), rows = [];
  if (step.length) rows.push({ t: step.length > 1 ? tr(`${step.length} ta qadam bajarildi`, `${step.length} steps done`, `Выполнено шагов: ${step.length}`) : taskTitle(step[0].lab, step[0].task, LANG), s: labTitle(step[0].lab, LANG), c: step.reduce((a, g) => a + g.coins, 0) });
  for (const g of main.slice(-2)) rows.push({ t: taskTitle(g.lab, g.task, LANG), s: g.kind === 'daily' ? '' : g.kind === 'lesson' ? tr('Amaliy ish tugadi', 'Practical finished', 'Практическая завершена') : g.kind === 'game' ? tr("O'yin darajasi o'tildi", 'Game level passed', 'Уровень игры пройден') : tr('Yangi bosqich', 'New stage', 'Новый этап'), c: g.coins });
  const a = levelOf(r.before), b = levelOf(r.coins); if (b > a) rows.push({ big: true, t: tr(`${b}-daraja!`, `Level ${b}!`, `Уровень ${b}!`), s: rankName(b, LANG) });
  pop(rows); chime(b > a); bump(r.before, r.coins);
}
function chime(up) { try { sfx.init(); if (sfx.muted) return; (up ? [784, 988, 1175, 1568] : [988, 1319]).forEach((f, i) => setTimeout(() => sfx.tone(f, i ? 0.22 : 0.08, 'sine', 0.1), i * 85)); } catch { } }
// tugmadagi son oldingisidan yangisiga sanab chiqadi
function bump(from, to) {
  const chip = document.querySelector('.auth-chip .cn'); if (!chip) return; const b = chip.querySelector('b'); chip.classList.remove('hit'); void chip.offsetWidth; chip.classList.add('hit');
  if (calm.matches || document.hidden) { b.textContent = to; return; } const t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / 700); b.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(() => { b.textContent = auth.user ? auth.user.coins : to; }, 900);
}

addEventListener('lab:done', e => done(e.detail.lab, e.detail.ids));
addEventListener('online', () => { retry = 0; flush(); });
let last = null;
onAuth(u => {
  if (!u || u.nick === last) { if (!u) last = null; return; } last = u.nick; off = u.coins == null;          // eski server: tanga bo'limi yo'q
  const g = get(sessionStorage, GUEST, []); if (g.length) { sessionStorage.removeItem(GUEST); const by = {}; for (const k of g) { const i = k.indexOf('/'); (by[k.slice(0, i)] ||= []).push(k.slice(i + 1)); } for (const l in by) done(l, by[l]); }
  clearTimeout(timer); timer = setTimeout(flush, 600);
});
export { requireLogin, refreshMe };
