// Beshta o'yin: kabel, paket yo'li, subnet poygasi, port va qatlamlar, rezistor. Har biri 3 daraja; yutuq — lab:done hodisasi.
// start(root, id, level, api) — api: say(matn, tur), miss() (xato), win(), lose(sabab), clock(soniya, tugaganda)
import { el, T, T3 } from '../common/page.js';
import { sfx } from '../common/audio.js';
import { shuffle, pick, rnd, WIRES, T568A, T568B, BANDS, GOLD, PAIRS, NETS, bestRoute, subnetQ, resistorQ, resistorV, bandsOf, ohm } from './data.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
const wireI = (k, h) => `<i class="${WIRES[k][4] ? 's' : ''}" style="--w:${WIRES[k][3]}${h ? ';' + h : ''}"></i>`;
const shake = n => { n.classList.remove('shake'); void n.offsetWidth; n.classList.add('shake'); };
export const INFO = {
  kabel: { name: ['Kabel ustasi', 'Cable master', 'Мастер кабеля'], text: ["RJ45 ulagichga sakkiz simni to'g'ri tartibda joylang: T568B, T568A va kesishgan kabel.", 'Put eight wires into the RJ45 plug in the right order: T568B, T568A and a crossover.', 'Вставьте восемь жил в разъём RJ45 по порядку: T568B, T568A и перекрёстный кабель.'] },
  paket: { name: ["Paket yo'li", 'Packet route', 'Путь пакета'], text: ["Paketni routerdan routerga o'tkazing: marshrut jadvalidan eng mos qatorni tanlang.", 'Move the packet from router to router: pick the best row in the routing table.', 'Ведите пакет от роутера к роутеру: выбирайте лучшую строку таблицы маршрутов.'] },
  subnet: { name: ['Subnet poygasi', 'Subnet race', 'Гонка подсетей'], text: ["IP hisoblarida raqibdan oldin marraga yeting. Har to'g'ri javob bir qadam.", 'Beat the rival to the finish with IP maths. Each right answer is one step.', 'Обгоните соперника, считая IP-адреса. Каждый верный ответ — шаг вперёд.'] },
  port: { name: ['Port va qatlamlar', 'Ports and layers', 'Порты и уровни'], text: ["Panelda juftlarni kabel bilan ulang: portlar, OSI qatlamlari, Cisco buyruqlari.", 'Patch the matching pairs: ports, OSI layers, Cisco commands.', 'Соедините пары кабелем: порты, уровни OSI, команды Cisco.'] },
  rezistor: { name: ['Rezistor kodi', 'Resistor code', 'Код резистора'], text: ["Rangli halqalardan qarshilikni o'qing yoki halqalarni o'zingiz bo'yang.", 'Read the resistance from the colour bands, or paint the bands yourself.', 'Определите сопротивление по кольцам или раскрасьте их сами.'] },
};

// ---------- kabel ----------
function plugSvg(slots) {
  let s = '<svg class="rj" viewBox="0 0 420 210" role="img" aria-label="RJ45"><rect x="60" y="6" width="300" height="176" rx="12" fill="#bcd3e4" fill-opacity=".38" stroke="#8aa6ba" stroke-width="2"/><rect x="150" y="150" width="120" height="54" rx="6" fill="#bcd3e4" fill-opacity=".5" stroke="#8aa6ba" stroke-width="2"/>';
  for (let i = 0; i < 8; i++) { const x = 81 + i * 33, k = slots[i], w = k && WIRES[k]; s += `<rect x="${x}" y="40" width="26" height="124" rx="5" fill="${w ? (w[4] ? '#f7f7f7' : w[3]) : '#0f1e2e'}" fill-opacity="${w ? 1 : .16}"/>`; if (w && w[4]) for (let j = 0; j < 5; j++) s += `<path d="M${x} ${60 + j * 24}l26-11v8l-26 11z" fill="${w[3]}"/>`; s += `<rect x="${x + 5}" y="12" width="16" height="36" rx="2" fill="#d9a520" stroke="#94690a"/><text x="${x + 13}" y="34" text-anchor="middle" font-size="13" font-weight="800" fill="#3b2900">${i + 1}</text>`; }
  return s + '</svg>';
}
function kabel(root, lv, api) {
  const jobs = lv === 1 ? [['T568B', T568B]] : lv === 2 ? [['T568B', T568B], ['T568A', T568A]] : [['T568A', T568A], ['T568B', T568B]]; let j = 0, slots = [], order = [];
  const guide = el('div', { class: 'std' }), plug = el('div'), row = el('div', { class: 'w-row' }), h = el('p', { class: 'ask' }); root.append(h, guide, plug, row);
  const next = () => {
    slots = []; const [name, std] = jobs[j]; order = shuffle(Object.keys(WIRES)); guide.hidden = lv === 3; guide.innerHTML = std.map(k => wireI(k)).join('');
    h.textContent = lv === 3 ? T(`Kesishgan kabel: ${j + 1}-uchi ${name}`, `Crossover cable: end ${j + 1} is ${name}`, `Перекрёстный кабель: конец ${j + 1} — ${name}`) : T(`${name} tartibida joylang`, `Arrange the wires as ${name}`, `Разложите жилы по ${name}`);
    if (lv === 2) { api.say(T('Tartibni eslab qoling: 6 soniyadan keyin yashirinadi.', 'Remember the order: it hides in 6 seconds.', 'Запомните порядок: через 6 секунд он исчезнет.')); setTimeout(() => { guide.hidden = true; }, 6000); } else api.say(lv === 1 ? T("Namuna tepada. 1-kontaktdan boshlab simlarni bosing.", 'The guide is above. Tap the wires starting from pin 1.', 'Образец сверху. Нажимайте жилы, начиная с контакта 1.') : T('Namuna yo\'q. 1-kontaktdan boshlang.', 'No guide this time. Start from pin 1.', 'Без образца. Начните с контакта 1.'));
    draw();
  };
  const draw = () => { plug.innerHTML = plugSvg(slots); row.replaceChildren(...order.map(k => { const b = el('button', { class: 'w-b', type: 'button', 'data-k': k, html: wireI(k) + '<span></span>', onclick: () => put(k, b) }); b.lastChild.textContent = T3(WIRES[k].slice(0, 3)); b.disabled = slots.includes(k); return b; })); };
  const put = async (k, b) => {
    const std = jobs[j][1]; if (api.over() || slots.length >= 8) return;
    if (std[slots.length] !== k) { shake(b); api.miss(T(`${slots.length + 1}-kontaktga bu sim emas.`, `That is not the wire for pin ${slots.length + 1}.`, `Это не та жила для контакта ${slots.length + 1}.`)); return; }
    slots.push(k); sfx.snap(); draw(); if (slots.length < 8) return; j++; if (j < jobs.length) { api.say(T('Birinchisi tayyor.', 'The first end is ready.', 'Первый конец готов.'), 'ok'); await wait(900); next(); } else api.win();
  };
  if (lv === 3) api.clock(75); next();
}

// ---------- paket yo'li ----------
function paket(root, lv, api) {
  const N = NETS[lv], X = x => x * 8, Y = y => 24 + y * 2.7, jobs = shuffle(N.p).slice(0, lv + 2); let j = 0, at, ip, busy = false;
  const h = el('p', { class: 'ask' }), pic = el('div'), tab = el('table', { class: 'rtb' }); root.append(h, pic, tab);
  const map = () => { let s = '<svg class="net" viewBox="0 0 800 320">'; for (const [a, b] of N.e) s += `<line x1="${X(N.n[a][0])}" y1="${Y(N.n[a][1])}" x2="${X(N.n[b][0])}" y2="${Y(N.n[b][1])}"/>`; for (const r in N.n) { const [x, y] = N.n[r]; s += `<g data-r="${r}"><circle cx="${X(x)}" cy="${Y(y)}" r="25"/><path d="M${X(x) - 11} ${Y(y) - 5}h16l-5-5M${X(x) + 11} ${Y(y) + 5}h-16l5 5" stroke="#fff" stroke-width="2.6" fill="none"/><text x="${X(x)}" y="${Y(y) + 43}" text-anchor="middle">${r}</text><text class="sub" x="${X(x)}" y="${Y(y) + 58}" text-anchor="middle">${N.lan[r]}</text></g>`; } pic.innerHTML = s + '<g class="pkt"><rect x="-17" y="-47" width="34" height="23" rx="3" fill="#f5b81c"/><path d="M-17-46l17 12 17-12" stroke="#6b4a00" stroke-width="2.4" fill="none"/></g></svg>'; };
  const move = r => { const [x, y] = N.n[r]; pic.querySelector('.pkt').style.transform = `translate(${X(x)}px, ${Y(y)}px)`; pic.querySelectorAll('[data-r]').forEach(g => g.classList.toggle('here', g.dataset.r === r)); };
  const table = () => { const cap = T(`${at} marshrut jadvali: ${ip} ga qaysi qator?`, `Routing table of ${at}: which row leads to ${ip}?`, `Таблица ${at}: какая строка ведёт к ${ip}?`); tab.replaceChildren(el('caption', {}, cap), el('tbody', {}, ...N.rt[at].map(([p, n], i) => el('tr', {}, el('td', {}, el('button', { type: 'button', 'data-i': i, onclick: ev => go(i, ev.currentTarget) }, el('span', {}, p), el('span', {}, n === 'LAN' ? T("shu routerda ulangan", 'connected here', 'подключена здесь') : n === 'NET' ? T('internetga', 'to the internet', 'в интернет') : T(`${n} orqali`, `via ${n}`, `через ${n}`)))))))); };
  const next = () => { [at, ip] = jobs[j]; h.textContent = T(`${j + 1}/${jobs.length}. Paketni ${ip} manziliga yetkazing`, `${j + 1}/${jobs.length}. Deliver the packet to ${ip}`, `${j + 1}/${jobs.length}. Доставьте пакет на ${ip}`); move(at); table(); };
  const go = async (i, b) => {
    if (busy || api.over()) return; const best = bestRoute(N.rt[at], ip), [p, n] = N.rt[at][i];
    if (i !== best) { shake(b); const fits = bestRoute([[p, n]], ip) === 0; api.miss(fits ? T(`${p} ham mos, lekin aniqroq (uzunroq prefiksli) qator bor.`, `${p} matches too, but there is a more specific row with a longer prefix.`, `${p} тоже подходит, но есть более точная строка с длинным префиксом.`) : T(`${ip} manzili ${p} tarmog'iga kirmaydi.`, `${ip} is not inside ${p}.`, `${ip} не входит в ${p}.`)); return; }
    busy = true; sfx.click(); if (n === 'LAN' || n === 'NET') { sfx.gate(); api.say(T('Yetib bordi.', 'Delivered.', 'Доставлено.'), 'ok'); await wait(850); if (api.over()) return; busy = false; if (++j >= jobs.length) api.win(); else next(); return; }
    move(n); at = n; await wait(800); busy = false; if (!api.over()) { api.say(T(`Paket ${n} da. Endi uning jadvaliga qarang.`, `The packet is at ${n}. Look at its table now.`, `Пакет на ${n}. Теперь смотрите его таблицу.`)); table(); }
  };
  map(); api.say(T('Mos qatorlar bir nechta bo\'lsa, eng uzun prefikslisi tanlanadi.', 'If several rows match, the longest prefix wins.', 'Если подходят несколько строк, выбирается самый длинный префикс.')); next();
}

// ---------- savol-javob ----------
function ask(root, q, answered) {
  const box = el('div', { class: 'opts' }, ...q.o.map(o => el('button', { class: 'opt', type: 'button', 'data-a': o, onclick: ev => { const ok = o === q.a; box.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (b.dataset.a === q.a) b.classList.add('ok'); }); if (!ok) { ev.currentTarget.classList.add('no'); shake(ev.currentTarget); } answered(ok); } }, o))); root.append(box);
}
function subnet(root, lv, api) {
  const NEED = 8, SEC = [100, 110, 130][lv - 1]; let me = 0, bot = 0, stop = false;
  const mk = c => el('div', { class: 'lane ' + c }, el('i')), a = mk(''), b = mk('bot'), body = el('div'); root.append(a, b, body); a.firstChild.textContent = T('Siz', 'You', 'Вы'); b.firstChild.textContent = T('Raqib', 'Rival', 'Соперник');
  const put = (l, k) => { l.firstChild.style.left = `calc(${Math.min(1, k) * 100}% - ${Math.min(1, k) * 84}px)`; }; put(a, 0); put(b, 0);
  const t0 = performance.now(), iv = setInterval(() => { if (!root.isConnected || stop || api.over()) { clearInterval(iv); return; } bot = (performance.now() - t0) / 1000 / SEC; put(b, bot + pen / SEC); if (bot + pen / SEC >= 1) { stop = true; clearInterval(iv); api.lose(T('Raqib oldin yetib bordi.', 'The rival got there first.', 'Соперник пришёл первым.')); } }, 300); let pen = 0;
  const next = () => { const q = subnetQ(lv); body.replaceChildren(el('p', { class: 'ask' }, T3(q.q)), el('p', { class: 'big-ip' }, q.big)); ask(body, q, async ok => { if (stop) return; if (ok) { me++; put(a, me / NEED); sfx.gate(); api.say(T3(q.why), 'ok'); } else { pen += 6; sfx.error(); api.say(T3(q.why), 'bad'); } if (me >= NEED) { stop = true; await wait(600); api.win(); return; } await wait(ok ? 750 : 2100); if (!stop && !api.over()) next(); }); };
  api.say(T('Xato javob raqibni oldinga suradi.', 'A wrong answer pushes the rival ahead.', 'Ошибка продвигает соперника вперёд.')); next();
}

// ---------- juftini top ----------
const CORD = ['#2f7df6', '#f0a90a', '#e5484d', '#29a35a', '#a86bf0', '#f07a13', '#22b8c7', '#e667a8'];
function port(root, lv, api) {
  const set = shuffle(PAIRS[lv]).slice(0, 5 + lv), R = shuffle(set.map((_, i) => i)); let sel = null, done = 0;
  const box = el('div', { class: 'match' }), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); box.append(svg); root.append(el('p', { class: 'ask' }, lv === 1 ? T('Protokolni portiga ulang', 'Patch each protocol to its port', 'Соедините протокол с портом') : lv === 2 ? T("Tushunchani ta'rifiga ulang", 'Patch each term to its meaning', 'Соедините понятие с описанием') : T('Buyruqni vazifasiga ulang', 'Patch each command to its job', 'Соедините команду с её назначением')), el('div', { style: 'height:12px' }), box);
  const btn = (side, i) => el('button', { class: 'mt', type: 'button', 'data-s': side, 'data-i': i, onclick: ev => tap(ev.currentTarget) }, T3(set[i][side])); for (let r = 0; r < set.length; r++) box.append(btn(0, r), btn(1, R[r]));
  const tap = b => {
    if (api.over()) return; if (!sel || sel.dataset.s === b.dataset.s) { sel?.classList.remove('sel'); sel = b; b.classList.add('sel'); sfx.click(); return; }
    const a = sel; sel = null; a.classList.remove('sel'); if (a.dataset.i !== b.dataset.i) { shake(a); shake(b); api.miss(T('Bu juft emas.', 'These do not match.', 'Это не пара.')); return; }
    a.disabled = b.disabled = true; sfx.snap(); link(...(a.dataset.s === '0' ? [a, b] : [b, a]), CORD[done++]); if (done === set.length) setTimeout(api.win, 700);
  };
  const cords = [], line = ([a, b, p]) => { const o = box.getBoundingClientRect(), A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), x1 = A.right - o.left, y1 = A.top + A.height / 2 - o.top, x2 = B.left - o.left, y2 = B.top + B.height / 2 - o.top, m = (x1 + x2) / 2; p.setAttribute('d', `M${x1} ${y1}C${m} ${y1 + 14} ${m} ${y2 + 14} ${x2} ${y2}`); };
  const link = (a, b, c) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('stroke', c); svg.append(p); cords.push([a, b, p]); line([a, b, p]); }; new ResizeObserver(() => cords.forEach(line)).observe(box);
  if (lv === 3) api.clock(120); api.say(T("Chapdan bittasini, keyin o'ngdan juftini bosing.", 'Tap one on the left, then its match on the right.', 'Нажмите слева, затем пару справа.'));
}

// ---------- rezistor ----------
const BX = f => f ? [150, 192, 234, 276, 392] : [158, 212, 266, 388];
export function resSvg(cols) { const xs = BX(cols.length === 5); return `<svg class="res" viewBox="0 0 560 170" role="img" aria-label="rezistor"><path d="M0 85h110M450 85h110" stroke="#9aa6b0" stroke-width="9"/><path d="M104 85c0-46 22-56 48-56 24 0 26 13 50 13h156c24 0 26-13 50-13 26 0 48 10 48 56s-22 56-48 56c-24 0-26-13-50-13H202c-24 0-26 13-50 13-26 0-48-10-48-56z" fill="#dcc197"/><path d="M130 48c14-11 34-10 48-3 12 6 22 7 30 7h148c12 0 22-3 34-8 14-5 28-4 40 4" stroke="#fff" stroke-opacity=".5" stroke-width="7" fill="none" stroke-linecap="round"/>${cols.map((c, i) => { const x = xs[i], e = x < 180 || x > 380; return `<rect x="${x}" y="${e ? 30 : 42}" width="22" height="${e ? 110 : 86}" fill="${c || '#fff'}" ${c ? '' : 'fill-opacity=".35" stroke="#7b6a48" stroke-dasharray="5 4" stroke-width="2"'}/>`; }).join('')}</svg>`; }
function rezistor(root, lv, api) {
  const N = 6; let n = 0; const body = el('div'); root.append(body);
  const right = async why => { sfx.gate(); api.say(why, 'ok'); await wait(900); if (api.over()) return; if (++n >= N) api.win(); else next(); }, head = t => el('p', { class: 'ask' }, `${n + 1}/${N}. ${t}`);
  const quiz = () => { const q = resistorQ(lv); body.replaceChildren(head(T3(q.q)), el('div', { html: resSvg([...q.bands.map(b => BANDS[b][3]), GOLD[3]]) })); ask(body, q, async ok => { if (ok) right(T3(q.why)); else { api.miss(T3(q.why)); await wait(2200); if (!api.over()) next(); } }); };
  const paint = () => {
    const five = lv === 3, v = resistorV(lv), need = bandsOf(v, five), got = [], pic = el('div'), show = () => { pic.innerHTML = resSvg([...need.map((_, i) => got[i] == null ? null : BANDS[got[i]][3]), GOLD[3]]); };
    body.replaceChildren(head(T("Halqalarni chapdan o'ngga bo'yang", 'Paint the bands from left to right', 'Раскрасьте кольца слева направо')), el('p', { class: 'big-ip' }, ohm(v)), pic, el('div', { class: 'bands' }, ...BANDS.map((b, i) => el('button', { type: 'button', style: `--w:${b[3]}`, title: T3(b), 'aria-label': T3(b), 'data-b': i, onclick: ev => { if (api.over() || got.length >= need.length) return; if (need[got.length] !== i) { shake(ev.currentTarget); api.miss(T(`${got.length + 1}-halqa bu rangda emas.`, `Band ${got.length + 1} is not this colour.`, `Кольцо ${got.length + 1} другого цвета.`)); return; } got.push(i); sfx.click(); show(); if (got.length === need.length) right(`${need.slice(0, -1).join('')} × 10^${need.at(-1)} = ${ohm(v)}`); } })))); show();
  };
  const next = () => (lv === 1 || (lv === 3 && n % 2 === 0) ? quiz : paint)(); if (lv === 3) api.clock(150);
  api.say(T('Qora 0, jigarrang 1, qizil 2, to\'q sariq 3, sariq 4, yashil 5, ko\'k 6, binafsha 7, kulrang 8, oq 9. Oxirgi rangli halqa — nollar soni.', 'Black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, grey 8, white 9. The last colour band is the number of zeros.', 'Чёрный 0, коричневый 1, красный 2, оранжевый 3, жёлтый 4, зелёный 5, синий 6, фиолетовый 7, серый 8, белый 9. Последнее цветное кольцо — число нулей.')); next();
}
export const START = { kabel, paket, subnet, port, rezistor };
export const THUMB = {
  kabel: () => `<svg viewBox="0 0 232 124">${T568B.map((k, i) => { const w = WIRES[k], x = 30 + i * 22; return `<rect x="${x}" y="34" width="16" height="90" fill="${w[4] ? '#f4f4f4' : w[3]}"/>${w[4] ? [0, 1, 2, 3].map(j => `<path d="M${x} ${52 + j * 22}l16-8v7l-16 8z" fill="${w[3]}"/>`).join('') : ''}<rect x="${x + 3}" y="16" width="10" height="26" fill="#d9a520"/>`; }).join('')}</svg>`,
  paket: () => '<svg viewBox="0 0 232 124"><path d="M40 62L116 30 192 62 116 98z" fill="none" stroke="#53626f" stroke-width="4"/>' + [[40, 62], [116, 30], [192, 62], [116, 98]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="15" fill="${i === 1 ? '#0b5fff' : '#33414d'}" stroke="#8296a7" stroke-width="2"/>`).join('') + '<rect x="100" y="-1" width="32" height="20" rx="3" fill="#f5b81c"/><path d="M100 0l16 11 16-11" stroke="#6b4a00" stroke-width="2.4" fill="none"/></svg>',
  subnet: () => '<svg viewBox="0 0 232 124" font-family="Archivo" font-weight="800"><text x="16" y="50" font-size="27" fill="#eef3f7">10.4.7.19<tspan fill="#f5b81c">/27</tspan></text><path d="M16 78h200M16 102h200" stroke="#4a5966" stroke-width="5" stroke-dasharray="13 8"/><circle cx="168" cy="78" r="10" fill="#4d8bff"/><circle cx="104" cy="102" r="10" fill="#e8651a"/></svg>',
  port: () => '<svg viewBox="0 0 232 124" font-family="Archivo" font-weight="700" font-size="14">' + [['HTTPS', '22'], ['SSH', '53'], ['DNS', '443']].map(([a, b], i) => `<rect x="12" y="${12 + i * 36}" width="70" height="28" rx="4" fill="#2b353f"/><text x="22" y="${31 + i * 36}" fill="#eef3f7">${a}</text><rect x="160" y="${12 + i * 36}" width="60" height="28" rx="4" fill="#2b353f"/><text x="172" y="${31 + i * 36}" fill="#eef3f7">${b}</text>`).join('') + [[26, 98, '#2f7df6'], [62, 26, '#f0a90a'], [98, 62, '#e5484d']].map(([a, b, c]) => `<path d="M82 ${a}C121 ${a + 8} 121 ${b + 8} 160 ${b}" stroke="${c}" stroke-width="5" fill="none"/>`).join('') + '</svg>',
  rezistor: () => resSvg([BANDS[4][3], BANDS[7][3], BANDS[2][3], GOLD[3]]).replace('class="res"', ''),
  bonus: () => '<svg viewBox="0 0 232 124"><rect width="232" height="124" fill="#2b353f"/><path d="M0 104h232v20H0z" fill="#46525d"/><rect x="78" y="10" width="76" height="98" rx="3" fill="#141b22"/>' + [0, 1, 2, 3, 4].map(k => `<rect x="84" y="${17 + k * 17}" width="64" height="13" rx="1.5" fill="${k === 3 ? '#5b6875' : '#cfd6dc'}"/>` + (k < 3 ? [0, 1, 2, 3, 4, 5].map(j => `<rect x="${88 + j * 8}" y="${21 + k * 17}" width="5" height="5" fill="#26313b"/>`).join('') : '') + `<circle cx="142" cy="${23.5 + k * 17}" r="1.8" fill="#2fbf71"/>`).join('') + '<path d="M90 24C40 30 60 84 14 100M106 41c-50 6-44 60-74 62M130 58c40 6 40 40 82 44" fill="none" stroke="#f5b81c" stroke-width="3" stroke-linecap="round"/></svg>',
};
