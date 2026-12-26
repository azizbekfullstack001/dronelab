import { page, el, T, T3, COIN, coin, auth, toast } from '../common/page.js';
import { denied, openModal } from '../common/auth.js';
import { rpc, sandbox } from '../common/supa.js';
import { taskOf, LABS } from '../common/tasks.js';
import { sfx } from '../common/audio.js';
import { INFO, START, THUMB } from './games.js';

const ALL = ['kabel', 'paket', 'subnet', 'port', 'rezistor'], KEY = sandbox ? 'demo.gameWins' : 'lab.gameWins';
const BONUS_SUM = LABS.oxu.tasks.filter(t => t.id.startsWith('b-')).reduce((a, t) => a + t.coins, 0);
const local = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
let wins = new Set(), run = 0;
async function loadWins() { wins = new Set(auth.user ? [] : local()); if (auth.user) { try { const p = await rpc('profile_get', { p_token: auth.token, p_nick: null }); for (const t of p.tasks) if (t.startsWith('game/')) wins.add(t.slice(5)); } catch { local().forEach(w => wins.add(w)); } } }
function levels(id) {
  return el('div', { class: 'lv' }, ...[1, 2, 3].map(l => { const k = `${id}-${l}`, ok = wins.has(k), open = l === 1 || wins.has(`${id}-${l - 1}`) || ok, c = taskOf('game', k).coins, body = [el('span', {}, T(`${l}-daraja`, `Level ${l}`, `Уровень ${l}`)), el('small', ok ? {} : { html: COIN + ' ' + c }, ok ? T("o'tilgan", 'passed', 'пройден') : '')];
    return el('button', { type: 'button', class: ok ? 'ok' : '', disabled: open ? null : '', title: open ? null : T('Avval oldingi darajani o\'ting', 'Pass the previous level first', 'Сначала пройдите предыдущий уровень'), onclick: () => { location.hash = k; } }, ...body); }));
}
async function draw(root) {
  const my = ++run; if (denied('games')) { root.replaceChildren(el('section', { class: 'empty' }, el('h1', {}, T("O'yinlar siz uchun yopilgan", 'Games are closed for you', 'Игры для вас закрыты')), el('p', {}, T("Administrator bu bo'limni cheklagan. O'qituvchingizga murojaat qiling.", 'The administrator has restricted this section. Ask your teacher.', 'Администратор ограничил этот раздел. Обратитесь к преподавателю.')))); return; }
  const m = /^#([a-z]+)-([123])$/.exec(location.hash); if (m && START[m[1]]) { play(root, m[1], +m[2]); return; }
  await loadWins(); if (my !== run) return;
  root.replaceChildren(el('div', { class: 'head' }, el('div', {}, el('h1', {}, T("Tarmoqni o'ynab o'rganing", 'Learn networking by playing', 'Изучайте сети играя')), el('p', {}, T("Har bir daraja uchun tanga bir marta beriladi. Har kuni birinchi g'alabaga yana 10 tanga.", 'Each level pays coins once. The first win of the day adds 10 more.', 'За каждый уровень монеты даются один раз. Первая победа дня добавляет ещё 10.'))), auth.user ? null : el('button', { class: 'btn', type: 'button', onclick: () => openModal('login') }, T('Tanga yig\'ish uchun kiring', 'Sign in to collect coins', 'Войдите, чтобы собирать монеты'))),
    el('div', { class: 'gm-l' }, ...ALL.map(id => { const g = INFO[id]; return el('article', { class: 'gm', 'data-g': id }, el('div', { class: 'gm-p', html: THUMB[id]() }), el('div', {}, el('h2', {}, T3(g.name)), el('p', {}, T3(g.text))), levels(id)); }),
      el('article', { class: 'gm', 'data-g': 'bonus' }, el('div', { class: 'gm-p', html: THUMB.bonus() }), el('div', {}, el('h2', {}, T('Amaliy bonuslar', 'Practical bonuses', 'Бонусы за практику')), el('p', {}, T("3D binoda server xonasini 0 dan quring, kabel torting, kompyuterlar orasida aloqa o'rnating. Har bir natija o'zi tekshiriladi va tanga beradi.", 'Build a server room from zero in the 3D building, run cables, get computers talking. Every result is checked and pays coins.', 'Постройте серверную с нуля в 3D-здании, проложите кабели, наладьте связь компьютеров. Каждый результат проверяется и приносит монеты.'))), el('div', { class: 'lv' }, el('a', { href: 'classroom.html?bonus=1' }, el('span', {}, T('Boshlash', 'Start', 'Начать')), el('small', { html: `${COIN} ${BONUS_SUM}` }))))));
}
function play(root, id, lv) {
  const my = ++run, tries = el('div', { class: 'tries', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), body = el('div'), clk = el('span', { class: 'clock' }); let left = 3, over = false, iv = 0;
  const paint = () => { tries.setAttribute('aria-label', T(`${left} ta imkoniyat`, `${left} tries left`, `Осталось попыток: ${left}`)); tries.replaceChildren(...[0, 1, 2].map(i => el('i', { class: i < left ? '' : 'x' }))); };
  root.replaceChildren(el('div', { class: 'play' }, el('div', { class: 'play-h' }, el('button', { class: 'btn line sm', type: 'button', onclick: () => { location.hash = ''; } }, T("O'yinlar", 'Games', 'Игры')), el('h1', {}, `${T3(INFO[id].name)}, ${T(`${lv}-daraja`, `level ${lv}`, `уровень ${lv}`)}`), clk, id === 'subnet' ? null : tries), say, body)); paint(); if (matchMedia('(max-height: 500px) and (orientation: landscape)').matches) setTimeout(() => { if (my === run) root.firstChild.scrollIntoView(); }, 60); else scrollTo(0, 0);
  const end = (win, why) => {
    if (over || my !== run) return; over = true; clearInterval(iv); const k = `${id}-${lv}`, c = taskOf('game', k).coins, first = !wins.has(k);
    if (win) { wins.add(k); try { localStorage.setItem(KEY, JSON.stringify([...new Set([...local(), k])])); } catch { } dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'game', ids: [k] } })); sfx.success(); } else sfx.error();
    root.replaceChildren(el('div', { class: 'play fin' }, win ? el('div', { html: COIN }) : null, el('h1', {}, win ? T(`${lv}-daraja o'tildi`, `Level ${lv} passed`, `Уровень ${lv} пройден`) : T("Bu safar bo'lmadi", 'Not this time', 'В этот раз не вышло')), el('p', {}, win ? (first ? T(`${c} tanga hisobingizga yoziladi.`, `${c} coins go to your account.`, `${c} монет поступят на ваш счёт.`) : T('Bu daraja uchun tanga oldin berilgan.', 'Coins for this level were already paid.', 'Монеты за этот уровень уже начислены.')) : why),
      el('div', { class: 'dlg-f' }, win && lv < 3 ? el('button', { class: 'btn', type: 'button', onclick: () => { location.hash = `${id}-${lv + 1}`; } }, T('Keyingi daraja', 'Next level', 'Следующий уровень')) : null, el('button', { class: win && lv < 3 ? 'btn line' : 'btn', type: 'button', onclick: () => play(root, id, lv) }, T("Yana o'ynash", 'Play again', 'Сыграть ещё')), el('button', { class: 'btn line', type: 'button', onclick: () => { location.hash = ''; } }, T('Boshqa o\'yinlar', 'Other games', 'Другие игры')))));
  };
  const api = { over: () => over || my !== run, say: (t, k = '') => { say.className = 'say ' + k; say.textContent = t; }, win: () => end(true), lose: why => end(false, why), miss: t => { left--; paint(); sfx.error(); api.say(t, 'bad'); if (left <= 0) setTimeout(() => end(false, t), 900); },
    clock: sec => { const t1 = Date.now() + sec * 1000, f = () => { if (my !== run) { clearInterval(iv); return; } const s = Math.max(0, Math.ceil((t1 - Date.now()) / 1000)); clk.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; clk.classList.toggle('low', s <= 15); if (!s) end(false, T('Vaqt tugadi.', 'Time is up.', 'Время вышло.')); }; iv = setInterval(f, 250); f(); } };
  START[id](body, lv, api); window.__game = { id, lv, api };
}
const P = page('oyinlar', ["O'yinlar: tarmoqni o'ynab o'rganing", 'Games: learn networking by playing', 'Игры: изучайте сети играя'], draw);
addEventListener('hashchange', P.redraw);
