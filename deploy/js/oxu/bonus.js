// Amaliy bonuslar: erkin ishlagan talabaning haqiqiy natijasi tarmoqning jonli holatidan tekshiriladi va bir marta tanga beradi.
// Faqat o'z qo'li bilan ulangan kabellar hisoblanadi: mashg'ulot tayyorlab qo'ygan kabel va sozlamalar bonus bermaydi.
import { nic, isOn } from '../net/engine.js';
import { taskOf, taskTitle } from '../common/tasks.js';
import { LANG } from '../common/i18n.js';
import { el } from '../common/ui.js';
import { COIN, auth, requireLogin } from '../common/auth.js';
import { rpc } from '../common/supa.js';
import { prod as findProd } from './build.js';

const T = (u, e, r) => LANG === 'en' ? e : LANG === 'ru' ? r : u, prod = id => findProd(id) || {};
const num = ip => ip.split('.').reduce((a, x) => a * 256 + +x, 0) >>> 0, sameNet = (i, ip) => (num(i.ip) & num(i.mask)) === (num(ip) & num(i.mask));
const far = l => l.a.dev === l.b.dev;
export const keyOf = l => [l.a, l.b].map(p => `${p.dev.name}|${p.name}`).sort().join('~') + '~' + l.cable;

// [id, guruh, nechta kerak, hozirgi qiymat(s), izoh]
const G = [['build', ["Server xonasini 0 dan qurish", 'Build the server room from zero', 'Серверная с нуля'], ['Qurish', 'Build', 'Сборка']], ['cable', ["Kabellarni to'g'ri ulash", 'Correct cabling', 'Правильное подключение кабелей'], ['Kabel', 'Cables', 'Кабели']], ['link', ['Kompyuterlar orasida aloqa', 'Computers talking to each other', 'Связь между компьютерами'], ['Aloqa', 'Links', 'Связь']], ['conf', ['Tarmoq qurilmalarini sozlash', 'Configuring network devices', 'Настройка сетевых устройств'], ['Sozlash', 'Setup', 'Настройка']]];
const svg = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// har ishning o'z belgisi
const ICO = {
  build: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 9h14M5 15h14M8.5 6h.01M8.5 12h.01M8.5 18h.01"/>', cable: '<path d="M7 3v5a5 5 0 0 0 10 0V3M5 3h4M15 3h4M12 13v8"/>', link: '<rect x="2.500" y="4" width="8" height="6" rx="1.500"/><rect x="13.500" y="14" width="8" height="6" rx="1.500"/><path d="M6.500 10v4.500a2.500 2.500 0 0 0 2.500 2.500h4.500"/>', conf: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12.500 15H17"/>',
  'b-mount': '<rect x="3" y="9" width="18" height="6" rx="1"/><path d="M6 12h.01M9 12h.01M13 12h5M12 2.500v4M10 4.700l2 2 2-2M5 18v3M19 18v3"/>', 'b-core': '<rect x="3" y="3" width="18" height="5" rx="1"/><rect x="3" y="9.500" width="18" height="5" rx="1"/><rect x="3" y="16" width="18" height="5" rx="1"/><path d="M6.500 5.500h.01M6.500 12h.01M6.500 18.500h.01M11 5.500h7M11 12h7M11 18.500h7"/>', 'b-power': '<path d="M13 2 5 13.500h6L10 22l9-12h-6.500z"/>', 'b-tidy': '<rect x="3" y="4" width="18" height="6" rx="1"/><path d="M6.500 7h.01M10 7h.01M14 7h.01M17.500 7h.01M6.500 10v3a3 3 0 0 0 3 3h5a3 3 0 0 1 3 3v2M12 10v11"/>', 'b-room': '<path d="M3 21V8l9-5 9 5v13M8 21v-9h8v9M10.500 15h3M10.500 18h3"/>',
  'b-cable1': '<path d="M4 9h5v6H4zM15 9h5v6h-5zM9 12h6M6 9V6.500M18 15v2.500"/>', 'b-cable5': '<path d="M4 5h4M4 12h4M4 19h4M8 5c6 0 4 7 8 7M8 12h8M8 19c6 0 4-7 8-7M16 9.500h4v5h-4z"/>', 'b-cable12': '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M6 6.500h.01M9 6.500h.01M12 6.500h.01M15 6.500h.01M18 6.500h.01M6 9v4M9 9v7M12 9v11M15 9v7M18 9v4"/>', 'b-floors': '<path d="M3 21h18M3 13h7M14 13h7M3 5h7M14 5h7M12 3v15M9.500 15.500 12 18l2.500-2.500"/>',
  'b-ping': '<rect x="2.500" y="8" width="6.500" height="6" rx="1"/><rect x="15" y="8" width="6.500" height="6" rx="1"/><path d="M10.500 9.500h3M10.500 12.500h3M4 17h3.500M16.500 17H20"/>', 'b-ping4': '<rect x="3" y="3" width="6" height="5" rx="1"/><rect x="15" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M9 5.500h6M9 18.500h6M6 8v8M18 8v8M9 8l6 8M15 8l-6 8"/>', 'b-pingfl': '<rect x="3" y="3" width="8" height="5.500" rx="1"/><rect x="13" y="15.500" width="8" height="5.500" rx="1"/><path d="M3 12h18M7 8.500v3M17 12.500v3"/>', 'b-route': '<circle cx="12" cy="12" r="5"/><path d="M2 12h5M17 12h5M12 2v5M12 17v5M10 12h4M12.500 10.500 14 12l-1.500 1.500"/>', 'b-wifi': '<path d="M3.500 9.500a13 13 0 0 1 17 0M6.500 13a8.500 8.500 0 0 1 11 0M9.500 16.500a4 4 0 0 1 5 0M12 20h.01"/>',
  'b-name': '<path d="M3 12V4h8l10 10-8 8z"/><path d="M7.500 8.500h.01"/>', 'b-dhcp': '<path d="M4 7h16v12H4zM4 8l8 6 8-6M12 2v3"/>', 'b-vlan': '<rect x="3" y="9" width="18" height="6" rx="1.500"/><path d="M12 7v10M6 4v5M9 4v5M15 15v5M18 15v5"/>', 'b-wlc': '<rect x="7" y="14" width="10" height="6" rx="1.500"/><path d="M12 14v-3M8 8.500a5.500 5.500 0 0 1 8 0M5 5.500a10 10 0 0 1 14 0M10 17h.01"/>'
};
export const BONUS = [
  ['b-mount', 'build', 1, s => s.slots.length, ["Do'kondan jihoz oling, shkafga qo'ying va to'liq mahkamlang.", 'Take a device from the shop, put it in the rack and fasten it.', 'Возьмите устройство в магазине, поставьте в шкаф и закрепите.']],
  ['b-core', 'build', 3, s => ['router', 'switch', 'server'].filter(c => s.slots.some(x => prod(x.pid).cat === c)).length, ["Router, kommutator va serverni shkafga o'rnating.", 'Mount a router, a switch and a server.', 'Установите роутер, коммутатор и сервер.']],
  ['b-power', 'build', 2, s => ['ups', 'pdu'].filter(c => s.slots.some(x => prod(x.pid).decor === c)).length, ["Shkafga UPS va rozetkalar bloki (PDU) qo'ying.", 'Add a UPS and a power strip (PDU).', 'Поставьте ИБП и блок розеток (PDU).']],
  ['b-tidy', 'build', 2, s => ['patch', 'manager'].filter(c => s.slots.some(x => prod(x.pid).decor === c)).length, ["Patch panel va kabel organayzerini o'rnating.", 'Mount a patch panel and a cable organiser.', 'Установите патч-панель и кабельный органайзер.']],
  ['b-room', 'build', 3, s => s.room, ["O'zingiz o'rnatgan router, kommutator va serverni kabellang, serverdan routerga ping yuboring.", 'Cable your own router, switch and server, then ping the router from the server.', 'Соедините свои роутер, коммутатор и сервер и отправьте ping с сервера на роутер.']],
  ['b-cable1', 'cable', 1, s => s.good, ['Ikki qurilmani mos kabel bilan ulang.', 'Join two devices with the right cable.', 'Соедините два устройства подходящим кабелем.']],
  ['b-cable5', 'cable', 5, s => s.good, ["Bir vaqtda beshta kabelingiz to'g'ri ulangan bo'lsin.", 'Have five of your cables connected correctly at once.', 'Пусть одновременно верно подключены пять ваших кабелей.']],
  ['b-cable12', 'cable', 12, s => s.good, ["O'n ikkita kabel, xato ulanish yo'q.", 'Twelve cables and no wrong connection.', 'Двенадцать кабелей без ошибок.']],
  ['b-floors', 'cable', 1, s => s.floors, ['Kabelni lotok orqali boshqa qavatga olib chiqing va ulang.', 'Run a cable through the riser to another floor.', 'Проведите кабель через стояк на другой этаж.']],
  ['b-ping', 'link', 1, s => s.pings.length, ["Kompyuterni o'zingiz kabellab, boshqasiga ping yuboring va javob oling.", 'Cable a computer yourself and get a ping reply from another one.', 'Подключите компьютер сами и получите ответ на ping от другого.']],
  ['b-ping4', 'link', 4, s => new Set(s.pings.flatMap(p => [p.a, p.b])).size, ["To'rtta kompyuter bir-biri bilan ping orqali gaplashsin.", 'Four computers exchange pings.', 'Четыре компьютера обмениваются ping.']],
  ['b-pingfl', 'link', 1, s => s.pings.filter(p => p.fl).length, ['Boshqa qavatdagi kompyuterdan javob oling.', 'Get a reply from a computer on another floor.', 'Получите ответ от компьютера на другом этаже.']],
  ['b-route', 'link', 1, s => s.pings.filter(p => p.rt).length, ['Boshqa tarmoqdagi kompyuterga router orqali ping yuboring.', 'Ping a computer in another network through a router.', 'Отправьте ping компьютеру в другой сети через роутер.']],
  ['b-wifi', 'link', 1, s => s.pings.filter(p => p.wf).length, ["Wi-Fi adapterli kompyuterdan boshqa kompyuterga ping yuboring.", 'Ping another computer over Wi-Fi.', 'Отправьте ping другому компьютеру по Wi-Fi.']],
  ['b-name', 'conf', 1, s => s.named, ['Konsoldan hostname bering va sozlamani write memory bilan saqlang.', 'Set a hostname in the console and save it with write memory.', 'Задайте hostname в консоли и сохраните командой write memory.']],
  ['b-dhcp', 'conf', 2, s => s.dhcp, ['Ikki kompyuter manzilni DHCP serverdan avtomatik olsin.', 'Two computers get their addresses from DHCP.', 'Два компьютера получают адреса по DHCP.']],
  ['b-vlan', 'conf', 2, s => s.vlans, ["Bitta kommutatorda ikki kompyuterni ikki xil VLAN ga ajrating.", 'Put two computers of one switch into different VLANs.', 'Разведите два компьютера одного коммутатора по разным VLAN.']],
  ['b-wlc', 'conf', 1, s => s.wlc, ["Aironet nuqtasini WLC 3504 kontrolleriga ulang va u orqali Wi-Fi mijozni tarmoqqa kiriting.", 'Join an Aironet to the WLC 3504 and connect a Wi-Fi client through it.', 'Подключите Aironet к контроллеру WLC 3504 и заведите через него клиента Wi-Fi.']]
];

// ctx: { net, items, units, levelOfDev(d), openModal, toast, changed() }
export function createBonus(ctx) {
  let who = '', seen = new Map();                                    // seen: hisob almashganda konsolda allaqachon yozilgan buyruqlar soni
  const { net } = ctx,
    me = () => auth.user ? auth.user.nick : '-', racked = () => (net.extra.build || {}).slots || [], hist = d => (d.cli && d.cli.hist) || [],
    // har kimning o'z daftari: umumiy xona yoki umumiy kompyuterda boshqaning jihozi, kabeli va natijasi hisoblanmaydi. Kirmasdan boshlangan ish kirgandan keyin o'ziga o'tadi
    B = () => { const all = net.extra.bonus ||= {}, n = me(); if (n !== who) { if (who && who !== '-') seen = new Map(net.devices.map(d => [d, hist(d).length])); who = n; } if (n !== '-' && all['-']) { all[n] ||= { ...all['-'], done: [] }; delete all['-']; for (const s of racked()) if (s.by === '-') s.by = n; } for (const s of racked()) s.by ||= n; const b = all[n] ||= {}; b.links ||= {}; b.pings ||= []; b.done ||= []; return b; };
  const other = p => p.link && (p.link.a === p ? p.link.b : p.link.a), mine = l => !!l && !!B().links[keyOf(l)];
  // kompyuter tarmoqqa o'z qo'li bilan (yoki Wi-Fi orqali) ulanganmi
  const own = d => { const i = nic(d); return !!i && !!i.link && (i.kind === 'wireless' || mine(i.link)); };
  const isPc = d => /^(pc|laptop|server)$/.test(d.type);
  function state() {
    const b = B(), slots = racked().filter(s => s.secured && s.by === me()), names = new Set(slots.map(s => s.name)), cat = n => prod((slots.find(s => s.name === n) || {}).pid).cat;
    const good = net.links.filter(l => l.cable !== 'wireless' && !far(l) && mine(l) && net.cableOk(l)), j = (x, y) => good.some(l => { const p = cat(l.a.dev.name), q = cat(l.b.dev.name); return (p === x && q === y) || (p === y && q === x); });
    const vl = net.devices.filter(d => d.type === 'switch').map(d => new Set([...d.ifaces.values()].filter(p => p.link && p.mode !== 'trunk' && mine(p.link) && other(p).dev.type === 'pc').map(p => p.accessVlan || 1)).size), nets = net.devices.filter(d => d.type === 'pc' && isOn(d));
    return { slots, good: good.length, pings: b.pings, room: j('router', 'switch') + j('switch', 'server') + b.pings.some(p => p.srv && names.has(p.a)),
      floors: good.filter(l => { const p = ctx.levelOfDev(l.a.dev), q = ctx.levelOfDev(l.b.dev); return p != null && q != null && p !== q && net.linkUp(l); }).length,
      named: net.devices.filter(d => { const h = hist(d).slice(seen.get(d) || 0); return h.some(x => /^\s*hostname\s+\S/i.test(x)) && h.some(x => /^\s*(do\s+)?(wr|write|copy\s+run)/i.test(x)); }).length,
      dhcp: nets.filter(d => d.dhcp && d.dhcpState === 'ok' && nic(d).ip && own(d) && (nic(d).kind !== 'wireless' || names.has(other(nic(d)).dev.name))).length, vlans: Math.max(0, ...vl),
      wlc: nets.filter(d => { const i = nic(d), q = i && i.kind === 'wireless' && other(i); return q && q.dev.ex && q.dev.ex.lap && i.ip && names.has(q.dev.name); }).length };
  }
  function check() {
    if (document.body.classList.contains('room-ro')) return; const b = B(), left = BONUS.filter(x => !b.done.includes(x[0])); if (!left.length) return; const s = state(), got = left.filter(x => x[3](s) >= x[2]).map(x => x[0]); if (!got.length) return;
    b.done.push(...got); for (const id of got) ctx.toast(`${T('Bonus', 'Bonus', 'Бонус')}: ${taskTitle('oxu', id, LANG)}, +${taskOf('oxu', id).coins}`, 'ok', 4200); dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'oxu', ids: got } })); ctx.changed();
  }
  let acc = 0;
  return {
    state, check, get done() { return B().done; },
    linked(l) { B().links[keyOf(l)] = 1; setTimeout(check, 700); },
    // javob kelgan ping: kimdan, kimga, qavat/tarmoq/Wi-Fi belgilari bilan yoziladi
    pinged(d, ip) {
      const i = nic(d); if (!i || !i.ip || !own(d)) return; const t = net.devices.find(x => x !== d && [...(x.ifaces ? x.ifaces.values() : []), ...(x.svis ? x.svis.values() : [])].some(p => p.ip === ip)); if (!t) return;
      const b = B(), wf = i.kind === 'wireless', srv = d.type === 'server' && t.type === 'router';
      const p = { a: d.name, b: t.name, fl: ctx.levelOfDev(d) !== ctx.levelOfDev(t) ? 1 : 0, rt: sameNet(i, ip) ? 0 : 1, wf: wf ? 1 : 0, srv: srv ? 1 : 0 }; if (!isPc(t) && !srv) return;
      if (!b.pings.some(q => q.a === p.a && q.b === p.b && q.fl === p.fl && q.rt === p.rt && q.wf === p.wf)) { b.pings.push(p); if (b.pings.length > 60) b.pings.shift(); } check();
    },
    update(dt) { if ((acc += dt) > 1.5) { acc = 0; check(); } },
    async open() {
      if (document.querySelector('.bnx')) return; if (document.pointerLockElement) document.exitPointerLock(); const back = document.activeElement, all = BONUS.reduce((a, x) => a + taskOf('oxu', x[0]).coins, 0); let extra = [], shown = 0, track = '', opened = null;
      const list = el('div', { class: 'bns' }), num = el('b', {}, '0'), sub = el('small'), tabs = el('div', { class: 'bnx-t', role: 'tablist' }), info = el('div'), root = el('div', { class: 'bnx keepc notr', role: 'dialog', 'aria-modal': 'true', 'aria-label': T('Amaliy bonuslar', 'Practical bonuses', 'Бонусы за практику'), onpointerdown: e => { if (e.target === root) close(); } }, el('div', { class: 'bnx-b' },
        el('div', { class: 'bnx-h' }, el('div', {}, el('h2', {}, T('Amaliy bonuslar', 'Practical bonuses', 'Бонусы за практику')), el('p', {}, T("Erkin ishlang: natijangiz o'zi tekshiriladi, tanga hisobingizga tushadi. Har bir bonus bir marta beriladi.", 'Work freely: results are checked automatically and the coins go to your account. Each bonus is given once.', 'Работайте свободно: результат проверяется сам, монеты идут на ваш счёт. Каждый бонус даётся один раз.'))), el('div', { class: 'bnx-s' }, el('span', { html: COIN }), el('div', {}, num, sub)), el('button', { class: 'bnx-x', type: 'button', 'aria-label': T('Yopish', 'Close', 'Закрыть'), onclick: () => close(), html: svg('<path d="M6 6l12 12M18 6 6 18"/>') })), info, tabs, list));
      const close = () => { root.remove(); removeEventListener('keydown', keys, true); back && back.focus && back.focus({ preventScroll: true }); };
      const keys = e => { if (document.querySelector('.amodal')) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === 'Tab') { const f = [...root.querySelectorAll('button')].filter(x => x.offsetParent), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } else if (e.key !== 'Enter' && e.key !== ' ' && !/^Arrow|^Page|^Home|^End/.test(e.key)) e.stopPropagation(); };
      const count = to => { const from = shown, t0 = performance.now(); shown = to; if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) { num.textContent = to; return; } const f = n => { const k = Math.min(1, (n - t0) / 900); num.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1 && root.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); };
      const draw = () => {
        const d = new Set([...B().done, ...extra]), s = state(), sum = BONUS.filter(x => d.has(x[0])).reduce((a, x) => a + taskOf('oxu', x[0]).coins, 0), next = g => (BONUS.find(x => x[1] === g && !d.has(x[0])) || [])[0]; count(sum); sub.textContent = T(`${all} tangadan`, `of ${all} coins`, `из ${all} монет`); if (!track) track = (G.find(([g]) => next(g)) || G[0])[0]; if (!opened) opened = new Set(G.map(([g]) => next(g)));
        info.replaceChildren(...(auth.user ? [] : [el('div', { class: 'bnx-l' }, el('span', {}, T('Tangani olish uchun hisobingizga kiring.', 'Sign in to collect the coins.', 'Войдите, чтобы получить монеты.')), el('button', { type: 'button', onclick: () => requireLogin().then(u => u && root.isConnected && load()) }, T('Kirish', 'Sign in', 'Войти')))]));
        tabs.replaceChildren(...G.map(([g, , short]) => el('button', { type: 'button', role: 'tab', class: 't-' + g, 'aria-selected': String(g === track), onclick: () => { track = g; draw(); list.scrollTop = 0; } }, el('i', { html: svg(ICO[g]) }), T(...short))));
        let n = 0; list.replaceChildren(...G.map(([g, name]) => { const its = BONUS.filter(x => x[1] === g), k = its.filter(x => d.has(x[0])).length, nx = next(g);
          return el('section', { class: `trk t-${g}${g === track ? ' cur' : ''}` }, el('div', { class: 'trk-p' }, el('h3', {}, T(...name), el('small', {}, `${k} / ${its.length}`)), el('div', { class: 'prt', 'aria-hidden': 'true' }, ...its.map(x => el('i', { class: d.has(x[0]) ? 'on' : '', style: `--i:${n++}` })))),
            el('ul', {}, ...its.map((x, i) => { const ok = d.has(x[0]), v = Math.min(x[2], x[3](s)), li = el('li', { class: [ok ? 'ok' : x[0] === nx ? 'now' : '', opened.has(x[0]) ? 'op' : ''].join(' ').trim(), 'data-b': x[0], style: `--i:${i}` },
              el('button', { type: 'button', 'aria-expanded': String(opened.has(x[0])), onclick: e => { const o = li.classList.toggle('op'); opened[o ? 'add' : 'delete'](x[0]); e.currentTarget.setAttribute('aria-expanded', String(o)); } }, el('span', { class: 'nd', html: svg(ICO[x[0]]) }), el('span', {}, el('b', {}, taskTitle('oxu', x[0], LANG)), el('span', { class: 'bns-p' }, ok ? T('Tanga olindi', 'Collected', 'Получено') : x[0] === nx ? T('Navbatdagi ish', 'Do this next', 'Следующее задание') : x[2] > 1 ? `${v} / ${x[2]}` : T('Bajarilmagan', 'Not done yet', 'Не выполнено'))), el('strong', { html: COIN + '+' + taskOf('oxu', x[0]).coins })),
              el('div', { class: 'bns-d' }, el('div', {}, el('p', {}, T(...x[4])), !ok && x[2] > 1 ? el('div', { class: 'bns-m', role: 'img', 'aria-label': `${v} / ${x[2]}` }, ...Array.from({ length: x[2] }, (_, j) => el('i', { class: j < v ? 'on' : '' }))) : null))); return li; }))); }));
      };
      const load = async () => { draw(); if (auth.user) try { const p = await rpc('profile_get', { p_token: auth.token, p_nick: null }), got = p.tasks.filter(t => t.startsWith('oxu/b-')).map(t => t.slice(4)).filter(id => BONUS.some(b => b[0] === id)); if (root.isConnected && got.some(id => !B().done.includes(id))) { extra = got; opened = null; draw(); } } catch { } };
      document.body.append(root); addEventListener('keydown', keys, true); load(); root.querySelector('.bnx-x').focus({ preventScroll: true });
    }
  };
}
