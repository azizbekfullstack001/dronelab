// Profil, reyting, o'yinlar va admin sahifalarining umumiy qobig'i: sarlavha paneli, uch tilli matn, sana, avatar, RJ45 port.
import { auth, onAuth, isStaff, colorOf, COIN, openModal, errText, toast } from './auth.js';
import { LANG } from './i18n.js';
import { el } from './ui.js';
export { el, COIN, colorOf };

export const T = (u, e, r) => LANG === 'en' ? e : LANG === 'ru' ? r : u;
export const T3 = a => Array.isArray(a) ? T(...a) : a;
const LOC = () => LANG === 'en' ? 'en-GB' : LANG === 'ru' ? 'ru-RU' : 'uz-UZ';
export const num = n => String(n ?? 0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const MON = { uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'] };
const p2 = n => String(n).padStart(2, '0');
export const date = (d, time) => { if (!d) return ''; const x = new Date(d); return `${x.getDate()} ${(MON[LANG] || MON.uz)[x.getMonth()]}${x.getFullYear() !== new Date().getFullYear() ? ' ' + x.getFullYear() : ''}${time ? `, ${p2(x.getHours())}:${p2(x.getMinutes())}` : ''}`; };
export function ago(d) { if (!d) return T('hali kirmagan', 'never', 'ещё не заходил'); const m = Math.floor((Date.now() - new Date(d)) / 6e4); return m < 3 ? T('hozir saytda', 'online now', 'сейчас на сайте') : m < 60 ? T(`${m} daqiqa oldin`, `${m} min ago`, `${m} мин назад`) : m < 1440 ? T(`${Math.floor(m / 60)} soat oldin`, `${Math.floor(m / 60)} h ago`, `${Math.floor(m / 60)} ч назад`) : m < 14400 ? T(`${Math.floor(m / 1440)} kun oldin`, `${Math.floor(m / 1440)} d ago`, `${Math.floor(m / 1440)} дн назад`) : date(d); }
export const coin = n => el('span', { class: 'cnum', html: COIN + '<b>' + num(n) + '</b>' });
export const ava = (u, size = 32) => el('span', { class: 'ava', style: `--h:${colorOf(u)};width:${size}px;height:${size}px;font-size:${Math.round(size * 0.46)}px`, 'aria-hidden': 'true' }, (u.name || u.nick || '?')[0].toUpperCase());
export const ROLE = r => ({ admin: T('Administrator', 'Administrator', 'Администратор'), teacher: T("O'qituvchi", 'Teacher', 'Преподаватель') }[r] || T('Talaba', 'Student', 'Студент'));

// sahifa: active — joriy bo'lim, render — tarkibni chizadi (til yoki hisob o'zgarsa qayta chaqiriladi)
export function page(active, title, render) {
  const main = document.querySelector('main'), nav = document.getElementById('pnav'); let lastNick, first = true;
  const links = () => { document.title = T3(title); nav.replaceChildren(...[['index.html', T('Laboratoriyalar', 'Labs', 'Лаборатории')], ['oyinlar.html', T("O'yinlar", 'Games', 'Игры')], ['reyting.html', T('Reyting', 'Leaderboard', 'Рейтинг')], ['profil.html', T('Profil', 'Profile', 'Профиль')], isStaff(auth.user) ? ['admin.html', T('Boshqaruv', 'Admin', 'Управление')] : null].filter(Boolean).map(([h, t]) => el('a', { href: h, class: h === active + '.html' ? 'on' : '', 'aria-current': h === active + '.html' ? 'page' : null }, t))); nav.querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest' }); };
  const go = () => { links(); render(main); };
  auth.ready.then(() => { onAuth(u => { const n = u ? u.nick + u.role : ''; if (first || n !== lastNick) { first = false; lastNick = n; go(); } }); });
  document.addEventListener('langchange', go); return { redraw: go };
}
export const needLogin = (root, text) => root.replaceChildren(el('section', { class: 'empty' }, el('h1', {}, text), el('p', {}, T('Nickname va parol kifoya, pochta kerak emas.', 'A nickname and a password are enough, no email needed.', 'Достаточно никнейма и пароля, почта не нужна.')), el('button', { class: 'btn', type: 'button', onclick: () => openModal('login') }, T('Kirish', 'Sign in', 'Войти'))));
export const failed = (root, e, retry) => root.replaceChildren(el('section', { class: 'empty' }, el('h1', {}, T("Ma'lumot kelmadi", 'Nothing loaded', 'Данные не загрузились')), el('p', {}, e.message === 'no_function' ? T('Serverda tanga va reyting hali yoqilmagan. Administrator tanga_reyting_admin.sql faylini bir marta ishga tushirishi kerak.', 'Coins and ratings are not enabled on the server yet. The administrator has to run tanga_reyting_admin.sql once.', 'Монеты и рейтинг ещё не включены на сервере. Администратор должен один раз запустить tanga_reyting_admin.sql.') : errText(e)), el('button', { class: 'btn', type: 'button', onclick: retry }, T('Qayta urinish', 'Try again', 'Повторить'))));
export { errText, toast, auth };
