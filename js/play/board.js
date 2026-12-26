// Laboratoriya taxtasi: labning o'z rasmi (3D modelidan olingan, tools/lab-pics.js), rasm ustida bosqich raqamlari va yonida ishlar ro'yxati.
import { el, T, ava, date, coin } from '../common/page.js';
import { LABS, LAB_KEYS, mainTasks, finishOf, labTitle, taskTitle } from '../common/tasks.js';
import { LANG } from '../common/i18n.js';
import { badge } from './badge.js';
// [rasmdagi raqamlar: vazifa → foizda x, y], rasm izohi
const P = {
  oxu: [{ 'b-tidy': [48, 38], 'b-power': [48, 46.5], 'b-core': [48, 57], 'b-vlan': [48, 73], 'b-route': [42, 91], 'b-cable5': [53, 91] }, ['215-xona, server shkafi', 'Room 215, server rack', 'Комната 215, серверный шкаф']],
  net: [{ router: [37.7, 16], web: [36, 88], lan: [51.8, 53], dhcp: [57.2, 60], vlan: [79, 60], cable: [44, 34], console: [28, 23] }, ['Router, kommutator va server', 'Router, switch and server', 'Роутер, коммутатор и сервер']],
  vr: [{ place: [66, 61], wire: [46.5, 52], usb: [85, 74], run: [93, 40], solder: [64, 40] }, ['VR ish stoli', 'VR workbench', 'VR-верстак']],
  circuit: [{}, ['Arduino va maketdagi sxema', 'Arduino and a breadboard circuit', 'Arduino и схема на макетной плате']],
  drone: [{ parts: [41.5, 57], frame: [32, 54], motors: [77.5, 43], stack: [55, 47], solder: [55, 60], close: [44, 47], test: [52, 35], props: [56, 80], mission: [60, 11] }, ['Yig\'iladigan 5 dyuymli dron', 'The 5-inch drone you build', '5-дюймовый дрон, который вы собираете']],
  car: [{ parts: [38, 56], motors: [58, 76], decks: [70, 32], power: [54, 42], wiring: [43, 29], code: [59, 21], drive: [31, 27] }, ['Robot-avtomobil', 'The robot car', 'Робот-автомобиль']],
  sort: [{ konveyer: [27, 42], qol: [56, 33], elektronika: [46.5, 53], ulash: [32, 29], kalibr: [48.5, 37], kod: [44, 22.5], ishga: [89, 70] }, ['Saralash stansiyasi', 'The sorting station', 'Сортировочная станция']],
  fire: [{ shassi: [24, 62], suv: [38, 20], sensor: [66, 68], ulash: [56, 44], kod: [48, 36], ishga: [66, 39] }, ["O't o'chiruvchi robot", 'The firefighting robot', 'Робот-пожарный']],
  game: [{}, ['Besh xil o\'yin, uch daraja', 'Five games, three levels each', 'Пять игр по три уровня']]
};
export const pic = lab => `img/labs/${lab}.webp`;
export const progress = (lab, mine) => { const ts = mainTasks(lab), n = ts.filter(t => mine.has(lab + '/' + t.id)).length; return [n, ts.length]; };
export const medalProgress = (lab, mine) => { const f = finishOf(lab); return [f.filter(id => mine.has(lab + '/' + id)).length, f.length]; };
export const finished = (lab, mine) => finishOf(lab).every(id => mine.has(lab + '/' + id));
export const medalsOf = mine => LAB_KEYS.filter(l => finished(l, mine));
const MEDAL = { oxu: ['Server muhandisi', 'Server engineer', 'Инженер серверной'], net: ['Tarmoq muhandisi', 'Network engineer', 'Сетевой инженер'], vr: ['Sxema ustasi', 'Circuit builder', 'Мастер схем'], circuit: ['Elektronik', 'Electronics engineer', 'Электронщик'], drone: ['Dron uchuvchisi', 'Drone pilot', 'Пилот дрона'], car: ['Robot quruvchi', 'Robot car builder', 'Создатель робота'], sort: ['Avtomatika ustasi', 'Automation specialist', 'Мастер автоматики'], fire: ["O't o'chiruvchi", 'Firefighter', 'Пожарный'], game: ["O'yin chempioni", 'Game champion', 'Чемпион игр'] };
export const medalName = lab => T(...MEDAL[lab]);
// nishon: emal belgi (badge.js); olinmagan bo'lsa kulrang, hoshiyasi bajarilgan qismini ko'rsatadi
export const medal = (lab, on, size = 76, part = 0) => el('span', { class: 'mdl' + (on ? ' keepc' : ' no'), style: `--s:${size}px`, role: 'img', 'aria-label': medalName(lab), title: `${medalName(lab)}: ${labTitle(lab, LANG)}`, html: badge(lab, on, part) });
export const medalRow = (labs, size = 30) => labs && labs.length ? el('span', { class: 'mdls' }, ...labs.filter(l => P[l]).map(l => medal(l, true, size))) : null;

// mine: Set('lab/task'); by: lab_board natijasi (ixtiyoriy) — kim qachon bajargani; o.head: sarlavha o'ngidagi matn; o.plain: sarlavhasiz
export function board(lab, mine, by, o = {}) {
  const ts = mainTasks(lab), who = new Map((by || []).map(b => [b.task, b])), [done, all] = progress(lab, mine), marks = P[lab][0], info = el('div', { class: 'lbd-i', 'aria-live': 'polite', hidden: '' });
  const pick = t => {
    root.querySelectorAll('[data-t]').forEach(p => p.setAttribute('aria-pressed', p.dataset.t === t.id)); const w = who.get(t.id), me = mine.has(lab + '/' + t.id);
    info.hidden = false; info.replaceChildren(el('b', {}, taskTitle(lab, t.id, LANG)), el('p', {}, [o.other ? '' : me ? T('Siz bajargansiz.', 'You have done it.', 'Вы выполнили.') : T(`Bajarilsa ${t.coins} tanga.`, `Worth ${t.coins} coins.`, `За выполнение ${t.coins} монет.`), by ? w && w.n ? T(`${w.n} kishi bajargan:`, `Done by ${w.n}:`, `Выполнили: ${w.n}`) : T("Hali hech kim bajarmagan.", 'Nobody has done it yet.', 'Пока никто не выполнил.') : ''].filter(Boolean).join(' ')),
      ...(w && w.n ? [el('div', { class: 'pwho' }, ...w.who.map(u => el('a', { href: 'profil.html?u=' + encodeURIComponent(u.nick) }, ava(u, 22), '@' + u.nick, el('small', {}, date(u.at)))), ...(w.n > w.who.length ? [el('small', {}, T(`yana ${w.n - w.who.length} kishi`, `and ${w.n - w.who.length} more`, `и ещё ${w.n - w.who.length}`))] : []))] : []));
  };
  const st = t => (mine.has(lab + '/' + t.id) ? ' ok' : '') + ((who.get(t.id)?.n || 0) > 0 ? ' some' : '');
  const item = (t, i) => { const n = who.get(t.id)?.n || 0; return el('li', {}, el('button', { class: 'lbd-t' + st(t), type: 'button', 'data-t': t.id, 'aria-pressed': 'false', onclick: () => pick(t) }, el('i', {}, String(i + 1)), el('span', {}, taskTitle(lab, t.id, LANG)), by ? el('small', {}, T(`${n} kishi`, n === 1 ? '1 person' : `${n} people`, `${n} чел.`)) : coin(t.coins))); };
  const groups = lab === 'oxu' ? [[T('Darslar', 'Lessons', 'Уроки'), t => t.kind === 'lesson'], [T('Amaliy bonuslar', 'Practical bonuses', 'Бонусы за практику'), t => t.kind !== 'lesson']] : [['', () => true]];
  const root = el('section', { class: 'lbd', 'data-lab': lab }, ...(o.plain ? [] : [el('div', { class: 'lbd-h' }, el('a', { href: LABS[lab].page }, labTitle(lab, LANG)), el('span', {}, o.head || T(`${done} / ${all} bajarildi`, `${done} / ${all} done`, `выполнено ${done} / ${all}`)))]),
    el('div', { class: 'lbd-g' }, el('figure', { class: 'lbd-p' }, el('div', {}, el('img', { src: pic(lab), alt: T(...P[lab][1]), width: 1120, height: 630, loading: 'lazy' }), ...ts.map((t, i) => marks[t.id] ? el('button', { class: 'hot' + st(t), type: 'button', 'data-t': t.id, 'aria-pressed': 'false', 'aria-label': `${i + 1}. ${taskTitle(lab, t.id, LANG)}`, title: taskTitle(lab, t.id, LANG), style: `left:${marks[t.id][0]}%;top:${marks[t.id][1]}%`, onclick: () => pick(t) }, String(i + 1)) : null).filter(Boolean)), el('figcaption', {}, T(...P[lab][1]))),
      el('div', { class: 'lbd-r' }, info, ...groups.flatMap(([n, f]) => [n ? el('h3', {}, n) : null, el('ol', { class: 'lbd-l' }, ...ts.map((t, i) => f(t) ? item(t, i) : null).filter(Boolean))]).filter(Boolean))));
  return root;
}
export const hint = lab => Object.keys(P[lab][0]).length ? T("Rasmdagi raqam bosqich qaysi qismda bajarilishini ko'rsatadi. Raqamni yoki ish nomini bossangiz, uni kimlar bajargani chiqadi. Yashil: siz bajargansiz.", 'A number on the picture shows the part a stage belongs to. Tap a number or a name to see who has done it. Green means you have.', 'Цифра на снимке показывает, к какой части относится этап. Нажмите на цифру или название, чтобы увидеть, кто его выполнил. Зелёным отмечено выполненное вами.')
  : T("Ish nomini bossangiz, uni kimlar bajargani chiqadi. Yashil: siz bajargansiz.", 'Tap a name to see who has done it. Green means you have.', 'Нажмите на название, чтобы увидеть, кто выполнил. Зелёным отмечено выполненное вами.');
