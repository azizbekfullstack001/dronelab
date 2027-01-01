// Mashg'ulot paneli: hozirgi qadam, uning ichidagi mayda ishlar, joyiga olib borish; barcha mashg'ulotlar ro'yxati; tasdiq oynasi.
import { el, toast } from '../common/ui.js';
import { LANG } from '../common/i18n.js';
import { LESSONS, MODULES, lessonById, moduleOf, numberOf, cmdOf } from './lessons.js';
import { about, buys, pickOf, fitness, groupOf } from './devinfo.js';
import { T } from './cabling.js';
import { micro, chain, netChain } from './microsteps.js';
import { ic, svg } from './icons.js';
import { lessonArt, stepIcon, ABOUT } from './lessonart.js';

const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)');
const FIN = 'netlab.oxu.fin' + (/[?&]test\b/.test(location.search) ? '.test' : ''), RING = 2 * Math.PI * 18;
const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); };

// ---- tasdiq oynasi (brauzerning oddiy confirm oynasi o'rniga) ----
export function askBox({ title, text, ok = 'Ha', no = 'Bekor qilish', danger, icon = 'warn' }) {
  return new Promise(res => {
    const was = document.activeElement, end = v => { removeEventListener('keydown', key, true); root.remove(); was && was.focus && was.focus({ preventScroll: true }); res(v); };
    const yes = el('button', { type: 'button', class: 'ab ' + (danger ? 'dan' : 'pri'), onclick: () => end(true) }, ok), nob = el('button', { type: 'button', class: 'ab', onclick: () => end(false) }, no);
    const root = el('div', { class: 'ask-ov', onclick: e => { if (e.target === root) end(false); } }, el('div', { class: 'ask', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'askT' }, el('span', { class: 'ask-i' + (danger ? ' dan' : ''), html: svg(icon, 24) }), el('div', {}, el('b', { id: 'askT' }, title), el('p', {}, text), el('div', { class: 'ask-f' }, nob, yes))));
    const key = e => { if (e.key === 'Escape') end(false); else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === yes ? nob : yes).focus(); } else if (e.key !== 'Enter' && e.key !== ' ') return e.stopPropagation(); e.stopPropagation(); };
    addEventListener('keydown', key, true); if (document.pointerLockElement) document.exitPointerLock(); document.body.append(root); (danger ? nob : yes).focus();
  });
}

// ctx: { net, held(), state(), start(id, opt), gps, lead(), near(tgt), live(), openModal, closeModal, ownCams(), touch() }
export function createLessonPanel(ctx) {
  const box = $('#misList'), ring = $('#misBar'); let hint = false, showDone = false, sig = '', mic = '', lastK = -1, lastId = '', where = null, liveBox = null;
  let fin = new Set(); try { fin = new Set(JSON.parse(localStorage.getItem(FIN)) || []); } catch { }
  const finish = id => { if (fin.has(id)) return; fin.add(id); try { localStorage.setItem(FIN, JSON.stringify([...fin])); } catch { } };
  const isFin = id => fin.has(id) || (ctx.state().id === id && ctx.state().done.length >= lessonById(id).steps.length);
  const nextOf = id => LESSONS.slice(numberOf(id)).find(l => !isFin(l.id)) || LESSONS.find(l => !isFin(l.id)) || null;
  // telefonda E, C, Q, B tugmalari yo'q: o'rniga ekrandagi tugmaning nomi yoziladi
  const PAD = { E: 'Ishlatish', C: 'Konsol', Q: 'Qaytarish', B: "Ma'lumot" }, keys = h => ctx.touch() ? h.replace(/<kbd>([ECQB])<\/kbd>/g, (_, k) => `<kbd>${PAD[k]}</kbd>`) : h;

  // ---- qadam ichidagi mayda ishlar ----
  const list = (L, k) => micro(L.id, k, ctx.net, ctx.held(), ctx.live());
  function microRows(m) { const cur = m.findIndex(x => !x.ok); return m.map((x, j) => el('li', { class: (x.ok ? 'ok' : j === cur ? 'cur' : '') + (x.bad ? ' bad' : '') }, el('span', { class: 'mk', html: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.2"/><path pathLength="1" d="m6.2 10.3 2.6 2.6 5-5.4"/></svg>' }), el('span', {}, el('span', { html: keys(x.t) }), x.n ? el('small', { class: 'notr' }, x.n) : null))); }
  function patch(ul, m) { const cur = m.findIndex(x => !x.ok), li = [...ul.children]; if (li.length !== m.length || ul.dataset.t !== m.map(x => x.t + (x.n || '')).join('|')) { ul.replaceChildren(...microRows(m)); ul.dataset.t = m.map(x => x.t + (x.n || '')).join('|'); return; } m.forEach((x, j) => { li[j].className = (x.ok ? 'ok' : j === cur ? 'cur' : '') + (x.bad ? ' bad' : ''); }); }
  // qaysi qurilmani olish kerak: surati, nima qilishi va nega aynan shu model
  // karta faqat hali olinmagan qurilma uchun chiqadi: ro'yxatdagi «masalan …» qatori bajarilguncha
  const needCats = (L, k, m) => buys(L.id, k).filter(c => { const q = pickOf(L.id, c); return !!q && m.some(x => !x.ok && x.t.includes(q.name)); });
  function pickCards(L, k, m) {
    return needCats(L, k, m).map(c => { const q = pickOf(L.id, c), p = ctx.prod(q.id), a = about(p), more = ctx.catalog().filter(x => x.cat === c && x.id !== q.id && (fitness(L.id, x) || {}).rank === 1);
      return el('div', { class: 'pk notr' }, el('div', { class: 'pk-h' }, el('span', { class: 'pk-i' }, el('img', { src: ctx.pic(q.id), alt: '' })), el('div', {}, el('small', {}, T('Tavsiya etilgan model', 'Recommended model', 'Рекомендуемая модель')), el('b', {}, p.name))), el('p', {}, a.what), el('p', {}, el('b', {}, T('Nega aynan shu: ', 'Why this one: ', 'Почему именно эта: ')), q.why + '.'),
        more.length ? el('details', {}, el('summary', {}, T(`Boshqa mos modellar: ${more.length} ta`, `Other suitable models: ${more.length}`, `Другие подходящие модели: ${more.length}`)), el('span', {}, more.map(x => x.name).join(', '))) : null); });
  }
  const hasChain = id => id === 'L10' || id === 'L11';
  function chainRow() { const c = ctx.state().id === 'L11' ? netChain(ctx.net) : chain(ctx.net, ctx.live().rec); return el('div', { class: 'ch' + (c.length > 7 ? ' tight' : ''), role: 'img', 'aria-label': 'Kameradan servergacha aloqa' }, ...c.map(x => x.i ? el('span', { class: 'ch-n' + (x.ok ? ' ok' : '') }, el('i', { html: svg(x.i, 20) }), el('b', {}, x.n)) : el('span', { class: 'ch-l' + (x.link ? ' ok' : '') }))); }

  function draw() {
    const st = ctx.state(), L = lessonById(st.id), k = st.done.length, n = L.steps.length, M = moduleOf(L.id), over = k >= n, moved = lastId === L.id && k > lastK && lastK >= 0; lastId = L.id; lastK = k;
    $('#misMod').textContent = M.title; $('#misT').textContent = `${numberOf(L.id)}. ${L.title}`; $('#misT').title = L.title; $('#misCnt').textContent = `${Math.min(k, n)}/${n}`; ring.style.strokeDasharray = RING; ring.style.strokeDashoffset = RING * (1 - k / n); ring.parentElement.parentElement.classList.toggle('full', over);
    const out = []; where = liveBox = null;
    if (hasChain(L.id)) out.push(chainRow());
    out.push(el('details', { class: 'ls-intro', open: k === 0 ? '' : null }, el('summary', {}, ic('book', 18), el('span', {}, 'Nazariya'), ic('down', 16)), el('div', { html: keys(L.intro) })));
    out.push(el('button', { type: 'button', class: 'ls-dev notr', onclick: () => devices() }, ic('switch', 18), el('span', {}, T('Qaysi qurilma nima uchun kerak?', 'What is each device for?', 'Какое устройство для чего нужно?')), ic('right', 15)));
    const ol = el('ol', { class: 'sts' });
    if (k > 0 && !over) ol.append(el('li', { class: 'fold' }, el('button', { type: 'button', 'aria-expanded': String(showDone), onclick: () => { showDone = !showDone; draw(); } }, el('span', {}, `${k} ta qadam bajarildi`), ic(showDone ? 'down' : 'right', 15))));
    L.steps.forEach((x, j) => {
      const cur = j === k; if (j < k && !showDone && !over) return;
      const li = el('li', { class: (j < k ? 'ok' : cur ? 'cur' : 'next') + (cur && moved ? ' in' : ''), 'aria-current': cur ? 'step' : null }, el('span', { class: 'no', html: j < k ? svg('check', 15) : String(j + 1) }), el('div', { class: 'tt', html: keys(x.t) }));
      if (cur) {
        const m = list(L, k); mic = JSON.stringify(m);
        const cards = pickCards(L, k, m); if (cards.length === 1) li.append(cards[0]);
        if (m.length) { liveBox = el('ul', { class: 'mc' }, ...microRows(m)); liveBox.dataset.t = m.map(q => q.t + (q.n || '')).join('|'); li.append(liveBox); } if (cards.length > 1) li.append(...cards);
        const tx = el('span', { class: 'notr' }), go = el('button', { type: 'button', class: 'ab pri sm', onclick: () => { if (ctx.touch()) close(); ctx.lead(); } }, ic('walk', 17), el('span', {}, 'Olib borish')), sw = el('button', { type: 'button', class: 'sw', role: 'switch', 'aria-checked': String(ctx.gps().on), onclick: () => { const g = ctx.gps(); g.on = !g.on; try { localStorage.setItem('oxu.gps', g.on ? '1' : '0'); } catch { } sw.setAttribute('aria-checked', String(g.on)); } }, el('i'), el('span', {}, "Yo'l chizig'i"));
        const wb = el('div', { class: 'wh' }, el('div', { class: 'wh-t' }, ic('pin', 18), tx), el('div', { class: 'wh-b' }, go, sw)); where = { wb, tx, go, sw }; li.append(wb);
        if (x.ex) li.append(m.length ? el('details', { class: 'ls-more' }, el('summary', {}, el('span', {}, 'Batafsil tushuntirish'), ic('down', 15)), el('div', { class: 'ls-ex', html: keys(x.ex) })) : el('div', { class: 'ls-ex', html: keys(x.ex) }));
        if (x.cmd) li.append(el('button', { type: 'button', class: 'ls-hint', 'aria-expanded': String(hint), onclick: () => { hint = !hint; draw(); } }, ic('terminal', 17), el('span', {}, hint ? 'Buyruqlarni yashirish' : "Aniq buyruqlarni ko'rsatish")), hint ? el('pre', { class: 'ls-cmd' }, cmdOf(x, ctx.net).map(c => c || '↵ (Enter)').join('\n')) : '');
      }
      ol.append(li);
    });
    if (over) { const nx = nextOf(L.id); out.push(el('div', { class: 'ls-done' }, el('span', { class: 'okb', html: svg('check', 26) }), el('b', {}, "Mashg'ulot bajarildi"), nx ? el('button', { type: 'button', class: 'ab pri', onclick: () => catalog(nx.id) }, el('span', {}, 'Keyingi mashg\'ulot'), el('span', {}, nx.title)) : el('span', {}, "Barcha mashg'ulotlar tugadi"))); }
    out.push(ol, el('div', { class: 'ls-foot' }, el('button', { type: 'button', class: 'ab txt', onclick: () => catalog() }, ic('list', 17), el('span', {}, "Barcha mashg'ulotlar")), el('button', { type: 'button', class: 'ab txt', onclick: () => catalog(L.id) }, ic('reset', 17), el('span', {}, 'Qaytadan'))));
    const y = box.scrollTop; box.replaceChildren(...out); const c = box.querySelector('li.cur'); if (moved && c) c.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); else box.scrollTop = y; spot();
  }
  // qayerda: xona nomi va masofa
  function spot() {
    if (!where) return; const g = ctx.gps(); if (!g) return; const t = g.resolve(); where.wb.hidden = !t; if (!t) return; const nr = ctx.near(t), txt = g.place(t.it.stand); if (where.tx.textContent !== txt) where.tx.textContent = txt; where.wb.classList.toggle('here', nr); const see = nr && ctx.facing(t); where.go.disabled = see; const on = String(g.on); if (where.sw.getAttribute('aria-checked') !== on) where.sw.setAttribute('aria-checked', on); const b = where.go.lastChild, w = see ? 'Siz shu yerdasiz' : nr ? 'Shunga qarash' : 'Olib borish'; if (where.w !== w) { where.w = w; b.textContent = w; }
  }
  // har 0,6 soniyada: o'zgarmagan bo'lsa hech narsa qayta chizilmaydi
  function update(force) {
    const st = ctx.state(), L = lessonById(st.id), k = st.done.length, s = [st.id, k, LANG].join('|'); if (k >= L.steps.length) finish(L.id);
    if (force || s !== sig) { if (s !== sig) hint = showDone = false; sig = s; return draw(); }
    if ($('#mis').style.display === 'none') return; spot();
    if (k < L.steps.length) { const m = list(L, k), j = JSON.stringify(m); if (j !== mic) { mic = j; if (liveBox && box.querySelectorAll('.pk').length === needCats(L, k, m).length) patch(liveBox, m); else if (m.length || liveBox) return draw(); } }
    if (hasChain(L.id)) { const old = box.querySelector('.ch'), nw = chainRow(); if (old && old.innerHTML !== nw.innerHTML) [...nw.children].forEach((c, i) => { const o = old.children[i]; if (!o) return; if (o.className !== c.className) o.className = c.className; if (o.querySelector('b') && o.querySelector('b').textContent !== c.querySelector('b').textContent) o.querySelector('b').textContent = c.querySelector('b').textContent; }); }
  }
  const close = () => { $('#mis').style.display = 'none'; $('#misOpen').classList.add('on'); }, open = () => { $('#mis').style.display = ''; $('#misOpen').classList.remove('on'); update(true); const c = box.querySelector('li.cur'); if (c && c.offsetTop + Math.min(c.offsetHeight, 240) > box.scrollTop + box.clientHeight) box.scrollTop = Math.max(0, c.offsetTop - box.offsetTop - 8); };
  $('#misX').onclick = close; $('#misOpen').onclick = open; $('#misAll').onclick = () => catalog();

  // ---- qurilmalar qo'llanmasi: har bir tur bir marta, do'kondagi birinchi modelining surati bilan ----
  const GUIDE = [[['Tarmoqni quradigan qurilmalar', 'Devices that build the network', 'Устройства, из которых строят сеть'], ['router', 'l2', 'l3', 'minipoe', 'mini', 'wrouter', 'ap', 'wlc', 'fw', 'hub']], [['Server, kamera va kabel', 'Servers, cameras and cabling', 'Серверы, камеры и кабели'], ['server', 'camera', 'nvr', 'outlet', 'patch', 'injector', 'extender', 'converter', 'ups', 'pdu']], [['Maxsus va o\'quv qurilmalari', 'Special and training devices', 'Специальные и учебные устройства'], ['industrial', 'rugged', 'modular', 'lap', 'meraki', 'ipphone', 'modem', 'cloud', 'repeater', 'sniffer']]];
  const TYPE = { router: ['Router', 'Router', 'Маршрутизатор'], l2: ['Kommutator (switch), L2', 'Switch, L2', 'Коммутатор, L2'], l3: ['L3 kommutator, PoE bilan', 'L3 switch with PoE', 'Коммутатор L3 с PoE'], minipoe: ['Kichik PoE kommutator', 'Small PoE switch', 'Небольшой PoE-коммутатор'], mini: ['Kichik kommutator', 'Small switch', 'Небольшой коммутатор'], wrouter: ['Wi-Fi router', 'Wi-Fi router', 'Wi-Fi роутер'], ap: ['Wi-Fi nuqtasi', 'Access point', 'Точка доступа Wi-Fi'], wlc: ['Wi-Fi kontrolleri', 'Wireless controller', 'Контроллер Wi-Fi'], fw: ['Xavfsizlik devori', 'Firewall', 'Межсетевой экран'], hub: ['Hub', 'Hub', 'Концентратор (hub)'], server: ['Server', 'Server', 'Сервер'], camera: ['IP kamera', 'IP camera', 'IP-камера'], nvr: ['Videoregistrator (NVR)', 'Video recorder (NVR)', 'Видеорегистратор (NVR)'], outlet: ['Devor rozetkasi', 'Wall outlet', 'Сетевая розетка'], patch: ['Patch-panel', 'Patch panel', 'Патч-панель'], injector: ['PoE injektor', 'PoE injector', 'PoE-инжектор'], extender: ['PoE uzaytirgich', 'PoE extender', 'PoE-удлинитель'], converter: ['Mediakonverter', 'Media converter', 'Медиаконвертер'], ups: ['UPS', 'UPS', 'ИБП'], pdu: ['PDU', 'PDU', 'PDU'], industrial: ['Sanoat kommutatori', 'Industrial switch', 'Промышленный коммутатор'], rugged: ['Mustahkam router', 'Rugged router', 'Защищённый маршрутизатор'], modular: ['Modulli qurilma', 'Modular device', 'Модульное устройство'], lap: ['Yengil Wi-Fi nuqtasi', 'Lightweight access point', 'Лёгкая точка доступа'], meraki: ['Meraki nuqtasi', 'Meraki access point', 'Точка Meraki'], ipphone: ['IP telefon', 'IP phone', 'IP-телефон'], modem: ['Modem', 'Modem', 'Модем'], cloud: ['Provayder tarmog\'i', 'Provider network', 'Сеть провайдера'], repeater: ['Repeater', 'Repeater', 'Повторитель'], sniffer: ['Sniffer', 'Sniffer', 'Сниффер'] };
  const CAB = [['straight', ["To'g'ri kabel (ko'k)", 'Straight cable (blue)', 'Прямой кабель (синий)'], ["Har xil turdagi qurilmalar orasida: kompyuter yoki server ↔ kommutator, kommutator ↔ router.", 'Between devices of different types: computer or server ↔ switch, switch ↔ router.', 'Между устройствами разных типов: компьютер или сервер ↔ коммутатор, коммутатор ↔ маршрутизатор.']], ['cross', ["Kesishgan kabel (to'q sariq)", 'Crossover cable (orange)', 'Перекрёстный кабель (оранжевый)'], ["Bir xil turdagi qurilmalar orasida: kompyuter ↔ kompyuter, kommutator ↔ kommutator, router ↔ kompyuter. Auto-MDIX bor qurilmada to'g'ri kabel ham ishlaydi.", 'Between devices of the same type: computer ↔ computer, switch ↔ switch, router ↔ computer. With Auto-MDIX a straight cable works too.', 'Между устройствами одного типа: компьютер ↔ компьютер, коммутатор ↔ коммутатор, маршрутизатор ↔ компьютер. С Auto-MDIX подойдёт и прямой.']], ['console', ['Konsol kabeli (havorang)', 'Console cable (light blue)', 'Консольный кабель (голубой)'], ["Kommutator yoki routerni sozlash uchun: kompyuterning RS 232 porti ↔ qurilmaning Console porti. Internet yoki fayl o'tkazmaydi.", "For configuring a switch or router: computer RS 232 ↔ device Console port. It does not carry internet or files.", 'Для настройки коммутатора или маршрутизатора: RS 232 компьютера ↔ порт Console. Интернет и файлы не передаёт.']]];
  function devices() {
    const first = g => ctx.catalog().find(p => groupOf(p) === g), card = g => { const p = first(g); if (!p) return null; const a = about(p); return el('article', { class: 'dg-c' }, el('span', { class: 'dg-i' }, el('img', { src: ctx.pic(p.id), alt: '', loading: 'lazy' })), el('div', {}, el('h4', {}, T(...TYPE[g])), el('small', {}, p.name), el('p', {}, a.what), el('p', {}, a.use))); };
    const root = el('div', { class: 'dg notr' }, el('p', { class: 'dg-t' }, T("Har bir qurilma nima qilishi va qaysi kabel bilan ulanishi. Do'konda ham har bir modelning ostida shu tushuntirish bor.", 'What each device does and which cable it takes. The shop shows the same explanation under every model.', 'Что делает каждое устройство и каким кабелем подключается. В магазине такое же пояснение есть под каждой моделью.')),
      el('h3', {}, T('Uch xil kabel', 'Three kinds of cable', 'Три вида кабеля')), el('div', { class: 'dg-k' }, ...CAB.map(([k, t, d]) => el('div', { class: 'dg-w ' + k }, el('b', {}, T(...t)), el('p', {}, T(...d))))), ...GUIDE.flatMap(([h, L]) => [el('h3', {}, T(...h)), el('div', { class: 'dg-g' }, ...L.map(card).filter(Boolean))]));
    ctx.openModal(T('Qaysi qurilma nima uchun kerak', 'What each device is for', 'Какое устройство для чего нужно'), [root]); $('#mod .dlg').classList.add('wide');
  }

  // ---- barcha mashg'ulotlar: chapda bo'limlar, o'ngda tanlangani haqida ----
  function catalog(id) {
    const st = ctx.state(), first = !id; let sel = id || st.id, det = !!id; const root = el('div', { class: 'ct' });
    const status = l => { const cur = st.id === l.id, k = st.done.length; return isFin(l.id) ? ['ok', 'Bajarildi'] : cur && k ? ['run', `${k}/${l.steps.length}`] : cur ? ['run', 'Tanlangan'] : rec && rec.id === l.id ? ['rec', 'Keyingi'] : null; };
    const rec = nextOf(isFin(st.id) ? st.id : LESSONS[0].id === st.id ? st.id : LESSONS[0].id);
    // ro'yxatdagi mashg'ulot: kichik sxemasi, nomi va holati
    function item(l) { const s = status(l); return el('button', { type: 'button', class: 'ct-i' + (sel === l.id ? ' on' : '') + (isFin(l.id) ? ' fin' : ''), 'aria-pressed': String(sel === l.id), 'data-id': l.id, onclick: () => { sel = l.id; det = true; render(); } }, el('span', { class: 'ct-th keepc', html: lessonArt(l.id, true) }), el('span', { class: 'ct-n' }, el('b', {}, l.title), el('small', {}, el('span', {}, `${l.steps.length} ta qadam`), s ? el('em', { class: 'tag ' + s[0] }, s[1]) : null))); }
    // patch-panel: har bir port — bitta mashg'ulot, bajarilganining chirog'i yonadi
    const port = l => { const s = status(l), n = numberOf(l.id); return el('button', { type: 'button', class: 'pt' + (s ? ' ' + s[0] : '') + (sel === l.id ? ' on' : ''), title: `${n}. ${l.title}`, 'aria-label': `${n}. ${l.title}`, onclick: () => { sel = l.id; det = true; render(); } }, el('i'), el('span', { html: '<svg viewBox="0 0 26 22" aria-hidden="true"><path class="pt-h" d="M2 20V6h5V3.500h12V6h5v14Z"/><path class="pt-p" d="M8 20v-5M11.300 20v-5M14.700 20v-5M18 20v-5"/></svg>' }), el('b', { class: 'notr' }, String(n))); };
    function detail(l) {
      const M = moduleOf(l.id), cur = st.id === l.id, k = cur ? st.done.length : 0, A = ABOUT[l.id] || { room: [], gear: [] }, S = status(l), fresh = l.id === 'L10' && ctx.ownCams() > 0 ? el('label', { class: 'ck' }, el('input', { type: 'checkbox', checked: '' }), el('span', {}, "O'rnatilgan kameralarni yechib, do'kon stoliga qaytarish: o'rnatishni boshidan mashq qilasiz")) : null;
      const go = () => { const f = !!(fresh && fresh.firstChild.checked); ctx.closeModal(); ctx.start(l.id, { fresh: f }); if ($('#mis').style.display === 'none' && !ctx.touch()) open(); };
      return el('div', { class: 'ct-d', 'data-id': l.id, style: `--m:${M.color}` },
        el('div', { class: 'ct-sc' },
          el('div', { class: 'ct-hero keepc' }, el('button', { type: 'button', class: 'ct-bk', onclick: () => { det = false; render(); } }, el('span', { class: 'flip' }, ic('right', 17)), el('span', {}, "Ro'yxatga qaytish")), el('div', { class: 'ct-hd' }, el('span', { class: 'ct-m' }, ic(M.icon, 17), el('span', {}, M.title)), el('h3', {}, l.title), el('div', { class: 'ct-f1' }, el('span', {}, ic('list', 16), el('span', {}, `${l.steps.length} ta qadam`)), ...A.room.map(r => el('span', {}, ic('pin', 16), el('span', {}, /^\d/.test(r) ? `${r}-xona` : r))), S && S[0] === 'ok' ? el('span', { class: 'done' }, ic('check', 16), el('span', {}, 'Bajarildi')) : null)), el('div', { class: 'ct-art', html: lessonArt(l.id) })),
          el('div', { class: 'ct-bd' }, el('p', { class: 'ct-in', html: keys(l.intro) }),
            el('div', { class: 'ct-g' }, ...A.gear.map(g => el('div', { class: 'gr' }, g.img ? el('span', { class: 'gr-p' }, el('img', { src: g.img, alt: '', loading: 'lazy', class: /tool-/.test(g.img) ? null : 'w' })) : el('span', { class: 'gr-p' }, ic(g.ic, 26)), el('span', {}, g.n)))),
            el('ol', { class: 'ct-s' }, ...l.steps.map((x, j) => el('li', { class: j < k ? 'ok' : cur && k && j === k ? 'cur' : '' }, el('span', { class: 'si', html: svg(j < k ? 'check' : stepIcon(x.t), 19) }), el('b', { class: 'notr' }, String(j + 1)), el('span', { html: keys(x.t) })))))),
        el('div', { class: 'ct-f' }, fresh, el('div', { class: 'ct-b' }, el('p', { class: 'ct-w' }, el('span', {}, "Boshlanganda xonadagi kabel va sozlamalar shu mashg'ulotga tayyorlanadi. O'zingiz qurgan shkaf jihozlari qoladi.")),
          cur && k && k < l.steps.length ? el('button', { type: 'button', class: 'ab', onclick: go }, 'Boshidan boshlash') : null, cur && k && k < l.steps.length ? el('button', { type: 'button', class: 'ab pri lg', onclick: () => { ctx.closeModal(); open(); } }, `Davom ettirish: ${k + 1}-qadam`) : el('button', { type: 'button', class: 'ab pri lg', onclick: go }, cur && k ? 'Boshidan boshlash' : 'Boshlash'))));
    }
    function render() {
      const nf = LESSONS.filter(l => isFin(l.id)).length, y = root.querySelector('.ct-l') ? root.querySelector('.ct-l').scrollTop : 0; root.classList.toggle('det', det);
      root.replaceChildren(el('div', { class: 'ct-l' }, el('div', { class: 'ct-p keepc' }, el('div', { class: 'ct-pt' }, el('b', { class: 'notr' }, String(nf)), el('span', {}, `${LESSONS.length} mashg'ulotdan bajarildi`)), el('div', { class: 'pts' }, ...LESSONS.map(port))),
        ...MODULES.map(m => el('section', {}, el('h4', { style: `--c:${m.color}` }, ic(m.icon, 20), el('span', {}, el('b', {}, m.title), el('small', {}, m.sub))), ...m.ids.map(q => item(lessonById(q)))))), detail(lessonById(sel)));
      root.querySelector('.ct-l').scrollTop = y;
    }
    render(); ctx.openModal("Amaliy mashg'ulotlar", [root]); $('#mod .dlg').classList.add('wide', 'cat'); root.classList.add('first'); setTimeout(() => root.classList.remove('first'), 700); const on = root.querySelector('.ct-i.on'); if (on && !first) on.scrollIntoView({ block: 'nearest' });
  }
  document.addEventListener('langchange', () => update(true));
  return { update, draw: () => update(true), catalog, devices, open, close, isFin, nextOf, plain };
}
