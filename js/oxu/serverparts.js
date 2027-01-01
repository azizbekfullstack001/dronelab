// Serverni 0 dan yig'ish: qismlar katalogi, moslik qoidalari, narx va parametrlar hisobi, POST sinovi.
// Bu faylda faqat hisob-kitob bor (brauzersiz ham tekshiriladi: tools/tests/net-serverparts.mjs).
import { LANG } from '../common/i18n.js';

export const T = (u, e, r) => LANG === 'en' ? e : LANG === 'ru' ? r : u;
// price — so'm, 2026-yil dekabr. src — narx olingan do'kon. est — aynan shu qism O'zbekistonda topilmagan: xorijdagi narxga qarab
// Markaziy bank kursida (1 USD = 12 058,04 so'm) chamalangan. E-2336, SNK-P0046P va 1U korpus uchun aniq manba topilmadi. w — quvvat sarfi, vatt (quvvat blokida: beradigan quvvati).
const NAG = 'shop.nag.uz';
export const PARTS = [
  { id: 'ch2', k: 'ch', get name() { return T('Server korpusi 2U, 8 × 3,5″', '2U server chassis, 8 × 3.5″', 'Корпус сервера 2U, 8 × 3,5″'); }, price: 4800000, est: 1, u: 2, bays: 8, ff: 3.5, cards: 3 },
  { id: 'ch1', k: 'ch', get name() { return T('Server korpusi 1U, 8 × 2,5″', '1U server chassis, 8 × 2.5″', 'Корпус сервера 1U, 8 × 2,5″'); }, price: 3900000, est: 1, u: 1, bays: 8, ff: 2.5, cards: 1 },
  { id: 'mb-spl', k: 'mb', name: 'Supermicro X11SPL-F', price: 6262000, est: 1, sock: 'LGA3647', n: 1, dimm: 8, ram: 'RDIMM', chan: [0, 0, 1, 2, 3, 3, 4, 5], ord: [0, 4, 2, 6, 3, 7, 1, 5], sata: 8, lan: 2, w: 35, W: 0.305, D: 0.244 },
  { id: 'mb-dpi', k: 'mb', name: 'Supermicro X11DPi-N', price: 6953000, est: 1, sock: 'LGA3647', n: 2, dimm: 16, ram: 'RDIMM', chan: [0, 0, 1, 2, 3, 3, 4, 5], ord: [0, 4, 2, 6, 3, 7, 1, 5], sata: 10, lan: 2, w: 45, W: 0.305, D: 0.33 },
  { id: 'mb-stl', k: 'mb', name: 'Supermicro X12STL-F', price: 4069000, est: 1, sock: 'LGA1200', n: 1, dimm: 4, ram: 'UDIMM', chan: [0, 0, 1, 1], ord: [0, 2, 1, 3], sata: 6, lan: 2, w: 30, W: 0.244, D: 0.244 },
  { id: 'e2336', k: 'cpu', name: 'Intel Xeon E-2336', price: 3617000, est: 1, sock: 'LGA1200', c: 6, t: 12, ghz: 2.9, mts: 3200, w: 65 },
  { id: 's4208', k: 'cpu', name: 'Intel Xeon Silver 4208', price: 4372043, src: NAG, sock: 'LGA3647', c: 8, t: 16, ghz: 2.1, mts: 2400, w: 85 },
  { id: 's4210r', k: 'cpu', name: 'Intel Xeon Silver 4210R', price: 6672711, src: NAG, sock: 'LGA3647', c: 10, t: 20, ghz: 2.4, mts: 2400, w: 100 },
  { id: 's4214r', k: 'cpu', name: 'Intel Xeon Silver 4214R', price: 9173253, src: NAG, sock: 'LGA3647', c: 12, t: 24, ghz: 2.4, mts: 2400, w: 100 },
  { id: 'g6230', k: 'cpu', name: 'Intel Xeon Gold 6230', price: 40954891, src: NAG, sock: 'LGA3647', c: 20, t: 40, ghz: 2.1, mts: 2933, w: 125 },
  { id: 'mx4', k: 'paste', name: 'Arctic MX-4, 4 g', price: 108000, est: 1 },
  { id: 'hs2', k: 'cool', name: 'Supermicro SNK-P0068PS', price: 606000, est: 1, sock: 'LGA3647', u: 2 },
  { id: 'hs1', k: 'cool', name: 'Supermicro SNK-P0067PS', price: 808000, est: 1, sock: 'LGA3647', u: 1 },
  { id: 'hs12', k: 'cool', name: 'Supermicro SNK-P0046P', price: 422000, est: 1, sock: 'LGA1200', u: 1 },
  { id: 'r16', k: 'ram', name: 'Samsung 16 GB DDR4-3200 RDIMM', price: 2421246, src: NAG, gb: 16, type: 'RDIMM', mts: 3200, w: 4 },
  { id: 'r32', k: 'ram', name: 'Samsung 32 GB DDR4-2933 RDIMM', price: 3268682, src: NAG, gb: 32, type: 'RDIMM', mts: 2933, w: 5 },
  { id: 'u16', k: 'ram', name: 'Kingston 16 GB DDR4-3200 UDIMM', price: 3519644, src: NAG, gb: 16, type: 'UDIMM', mts: 3200, w: 4 },
  { id: 'ssd480', k: 'disk', name: 'Intel SSD S4510 480 GB', price: 3248464, src: NAG, gb: 480, bus: 'SATA', kind: 'SSD', ff: 2.5, w: 4 },
  { id: 'ssd960', k: 'disk', name: 'Samsung PM893 960 GB', price: 4096142, src: NAG, gb: 960, bus: 'SATA', kind: 'SSD', ff: 2.5, w: 4 },
  { id: 'sas12', k: 'disk', name: 'Seagate Exos 10E2400 1,2 TB', price: 2723901, src: NAG, gb: 1200, bus: 'SAS', kind: 'HDD', rpm: '10K', ff: 2.5, w: 8 },
  { id: 'sas24', k: 'disk', name: 'Seagate Exos 10E2400 2,4 TB', price: 4237180, src: NAG, gb: 2400, bus: 'SAS', kind: 'HDD', rpm: '10K', ff: 2.5, w: 8 },
  { id: 'hdd14', k: 'disk', name: 'Seagate Exos 14 TB', price: 3220257, src: NAG, gb: 14000, bus: 'SATA', kind: 'HDD', rpm: '7.2K', ff: 3.5, w: 10 },
  { id: 'r9341', k: 'card', name: 'LSI MegaRAID 9341-8i', price: 4629301, src: NAG, raid: ['0', '1', '5', '10'], ports: 8, w: 14 },
  { id: 'r9361', k: 'card', name: 'LSI MegaRAID 9361-8i, 2 GB', price: 4842492, src: NAG, raid: ['0', '1', '5', '6', '10'], ports: 8, cache: 2, w: 16 },
  { id: 'i350', k: 'card', name: 'Intel I350-T4', price: 1929000, est: 1, net: [4, '1 Gb/s', 'RJ45'], w: 5 },
  { id: 'x520', k: 'card', name: 'Intel X520-DA2', price: 4619010, src: NAG, net: [2, '10 Gb/s', 'SFP+'], w: 10 },
  { id: 'fan2', k: 'fan', name: 'SNR 80 × 38 mm, 2U', price: 273600, src: NAG, u: 2, w: 12 },
  { id: 'fan1', k: 'fan', name: 'SNR 40 × 56 mm, 1U', price: 273600, src: NAG, u: 1, w: 9 },
  { id: 'ps550', k: 'psu', name: 'SNR GC550PMP, 550 W', price: 1550202, src: NAG, w: 550 },
  { id: 'ps800', k: 'psu', name: 'SNR GC800PMP, 800 W', price: 1823803, src: NAG, w: 800 }
];
const BY = new Map(PARTS.map(p => [p.id, p]));
export const part = id => BY.get(id) || null;
export const FANS = 4, PSUS = 2;

// yig'ish bosqichlari (tartibi haqiqiy ishdagidek): kalit, nom, nima uchun
export const STEPS = [
  { k: 'ch', n: () => T('Korpus', 'Chassis', 'Корпус'), d: () => T("Balandligi U da o'lchanadi. 1U ingichka, 2U esa katta disk va ko'proq karta sig'diradi.", 'Height is measured in U. 1U is slim; 2U takes large drives and more cards.', 'Высота измеряется в U. 1U тонкий, в 2U входят большие диски и больше карт.') },
  { k: 'mb', n: () => T('Ona plata', 'Motherboard', 'Материнская плата'), d: () => T("Protsessor soketi va xotira turini shu belgilaydi, qolgan qismlar unga qarab tanlanadi.", 'It sets the processor socket and the memory type. Everything else is chosen to match.', 'Она задаёт сокет процессора и тип памяти. Остальное подбирают под неё.') },
  { k: 'cpu', n: () => T('Protsessor', 'Processor', 'Процессор'), d: () => T("Soketi ona platanikiga teng bo'lishi shart. Uchburchak belgini soket burchagiga to'g'rilang.", 'Its socket must match the board. Line up the triangle with the socket corner.', 'Сокет должен совпадать с платой. Совместите треугольник с углом сокета.') },
  { k: 'cool', n: () => T('Sovutgich', 'Cooler', 'Охлаждение'), d: () => T("Avval termopasta, keyin sovutgich. Pastasiz protsessor bir daqiqada qizib ketadi.", 'Thermal paste first, then the heatsink. Without paste the processor overheats within a minute.', 'Сначала термопаста, потом радиатор. Без пасты процессор перегреется за минуту.') },
  { k: 'ram', n: () => T('Xotira', 'Memory', 'Память'), d: () => T("Modullarni har kanalga bittadan qo'ying: shunda xotira tezroq ishlaydi.", 'Put one module on each channel first: memory runs faster that way.', 'Ставьте по одному модулю на канал: так память работает быстрее.') },
  { k: 'disk', n: () => T('Disklar', 'Drives', 'Диски'), d: () => T("Kamida ikkita bir xil disk qo'ying: bittasi buzilsa, RAID ma'lumotni saqlab qoladi.", 'Fit at least two equal drives: if one fails, RAID keeps the data.', 'Ставьте минимум два одинаковых диска: если один сломается, RAID сохранит данные.') },
  { k: 'card', n: () => T('Kartalar', 'Cards', 'Карты'), d: () => T("SAS disklar uchun RAID kontroller shart. Tarmoq kartasi qo'shimcha portlar beradi.", 'SAS drives need a RAID controller. A network card adds ports.', 'Для дисков SAS нужен RAID-контроллер. Сетевая карта добавляет порты.') },
  { k: 'fan', n: () => T('Ventilyator', 'Fans', 'Вентиляторы'), d: () => T("Havo olddan orqaga yuradi va sovutgich hamda xotira ustidan o'tadi.", 'Air flows from front to back across the heatsinks and memory.', 'Воздух идёт спереди назад через радиаторы и память.') },
  { k: 'psu', n: () => T('Quvvat', 'Power', 'Питание'), d: () => T("Ikkita blok qo'ysangiz, bittasi kuysa ham server o'chmaydi.", 'With two units the server stays on even if one burns out.', 'С двумя блоками сервер не выключится, даже если один сгорит.') },
  { k: 'cab', n: () => T('Kabellar', 'Cabling', 'Кабели'), d: () => T("Korpus bilan birga keladi. Har birini o'z joyiga ulang.", 'They come with the chassis. Connect each one.', 'Идут в комплекте с корпусом. Подключите каждый.') },
  { k: 'test', n: () => T('Yoqish', 'Power on', 'Запуск'), d: () => T("Server yoqilganda POST hamma qismni tekshiradi.", 'At power-on, POST checks every part.', 'При включении POST проверяет каждую деталь.') }
];
export const KINDS = STEPS.map(s => s.k).filter(k => k !== 'cab' && k !== 'test');
export const CABLES = [
  { k: 'atx', n: () => T('24 pinli quvvat, ona plataga', '24-pin power to the motherboard', 'Питание 24 pin на плату'), need: b => b.mb && b.psu.some(Boolean) },
  { k: 'eps', n: () => T('8 pinli quvvat, protsessorga', '8-pin power for the processor', 'Питание 8 pin для процессора'), need: b => b.mb && b.psu.some(Boolean) && b.cpu.some(Boolean) },
  { k: 'data', n: () => T('Disk savatidan plataga yoki RAID kartaga', 'Drive backplane to the board or RAID card', 'От корзины дисков к плате или RAID-карте'), need: b => b.mb && b.disk.some(Boolean) },
  { k: 'fan', n: () => T('Ventilyatorlar, ona plataga', 'Fans to the motherboard', 'Вентиляторы к плате'), need: b => b.mb && b.fan.some(Boolean) }
];

const gbText = g => g >= 1000 ? String(+(g / 1000).toFixed(2)).replace('.', LANG === 'en' ? '.' : ',') + ' TB' : g + ' GB';
export { gbText };
const dec = x => String(x).replace('.', LANG === 'en' ? '.' : ',');
export function specOf(p) {
  switch (p.k) {
    case 'ch': return T(`${p.bays} ta disk o'rni, ${p.cards} ta karta, 2 ta quvvat bloki joyi`, `${p.bays} drive bays, ${p.cards} card slot${p.cards > 1 ? 's' : ''}, 2 power bays`, `Отсеков для дисков: ${p.bays}, карт: ${p.cards}, блоков питания: 2`);
    case 'mb': return T(`${p.n > 1 ? '2 × ' : ''}${p.sock}, ${p.dimm} ta DDR4 ${p.ram}, ${p.sata} × SATA, 2 × 1 Gb/s`, `${p.n > 1 ? '2 × ' : ''}${p.sock}, ${p.dimm} DDR4 ${p.ram} slots, ${p.sata} × SATA, 2 × 1 Gb/s`, `${p.n > 1 ? '2 × ' : ''}${p.sock}, ${p.dimm} слотов DDR4 ${p.ram}, ${p.sata} × SATA, 2 × 1 Гб/с`);
    case 'cpu': return T(`${p.c} yadro, ${p.t} oqim, ${dec(p.ghz)} GHz, ${p.w} W, ${p.sock}`, `${p.c} cores, ${p.t} threads, ${p.ghz} GHz, ${p.w} W, ${p.sock}`, `Ядер: ${p.c}, потоков: ${p.t}, ${dec(p.ghz)} ГГц, ${p.w} Вт, ${p.sock}`);
    case 'paste': return T('Protsessor va sovutgich orasiga surtiladi', 'Goes between the processor and the heatsink', 'Наносится между процессором и радиатором');
    case 'cool': return T(`Passiv radiator, ${p.sock}, ${p.u}U`, `Passive heatsink, ${p.sock}, ${p.u}U`, `Пассивный радиатор, ${p.sock}, ${p.u}U`);
    case 'ram': return T(`ECC ${p.type}, ${p.mts} MT/s`, `ECC ${p.type}, ${p.mts} MT/s`, `ECC ${p.type}, ${p.mts} МТ/с`);
    case 'disk': return `${p.kind}, ${p.bus}, ${dec(p.ff)}″` + (p.rpm ? T(`, ${p.rpm} ayl/daq`, `, ${p.rpm} rpm`, `, ${p.rpm} об/мин`) : '');
    case 'card': return p.raid ? T(`RAID ${p.raid.join(', ')}; ${p.ports} ta SAS/SATA disk${p.cache ? `, ${p.cache} GB kesh` : ''}`, `RAID ${p.raid.join(', ')}; ${p.ports} SAS/SATA drives${p.cache ? `, ${p.cache} GB cache` : ''}`, `RAID ${p.raid.join(', ')}; дисков SAS/SATA: ${p.ports}${p.cache ? `, кэш ${p.cache} ГБ` : ''}`) : T(`${p.net[0]} ta port, ${p.net[1]}, ${p.net[2]}`, `${p.net[0]} ports, ${p.net[1]}, ${p.net[2]}`, `Портов: ${p.net[0]}, ${p.net[1]}, ${p.net[2]}`);
    case 'fan': return T(`${p.u}U korpus uchun, ${p.w} W`, `For a ${p.u}U chassis, ${p.w} W`, `Для корпуса ${p.u}U, ${p.w} Вт`);
    case 'psu': return T('Hot-swap: server ishlab turganda almashtiriladi', 'Hot-swap: replaceable while the server runs', 'Hot-swap: меняется без выключения сервера');
  }
  return '';
}

// ---------------- yig'ma holati ----------------
export const newBuild = () => ({ ch: null, mb: null, cpu: [], paste: [], cool: [], ram: [], disk: [], card: [], fan: [], psu: [], cab: {}, raid: '', ok: 0 });
const arr = n => Array(n).fill(null);
export const has = (b, k) => k === 'ch' || k === 'mb' ? !!b[k] : (b[k] || []).some(Boolean);
export const isEmpty = b => !b || !b.ch;
export const slotCount = (b, k) => { const c = part(b.ch), m = part(b.mb); switch (k) { case 'ch': return 1; case 'mb': return c ? 1 : 0; case 'cpu': case 'cool': case 'paste': return m ? m.n : 0; case 'ram': return m ? m.dimm : 0; case 'disk': return c ? c.bays : 0; case 'card': return c && m ? c.cards : 0; case 'fan': return c ? FANS : 0; case 'psu': return c ? PSUS : 0; } return 0; };
// saqlangan yoki do'stdan kelgan holat buzuq bo'lsa ham dastur to'xtamasin
export function clean(b) {
  const o = newBuild(), ok = (id, k) => { const p = part(id); return p && p.k === k ? id : null; }; if (!b || typeof b !== 'object') return o;
  o.ch = ok(b.ch, 'ch'); if (!o.ch) return o; o.mb = ok(b.mb, 'mb');
  for (const k of ['cpu', 'cool', 'ram', 'disk', 'card', 'fan', 'psu']) { const n = slotCount(o, k), a = Array.isArray(b[k]) ? b[k] : []; o[k] = arr(n).map((_, i) => ok(a[i], k)); }
  o.paste = arr(slotCount(o, 'cpu')).map((_, i) => Array.isArray(b.paste) && b.paste[i] && o.cpu[i] ? 1 : null);
  for (const c of CABLES) if (b.cab && b.cab[c.k] && c.need(o)) o.cab[c.k] = 1; o.raid = ['jbod', '0', '1', '5', '6', '10'].includes(b.raid) ? b.raid : ''; o.ok = b.ok && !issues(o).some(x => x.err) ? 1 : 0; return o;
}

// qism shu yig'maga mos keladimi: null — ha, aks holda sababi
export function why(b, p) {
  const c = part(b.ch), m = part(b.mb), nx = (u, e, r) => T(u, e, r);
  if (p.k === 'ch') return null;
  if (!c) return nx('Avval korpusni tanlang', 'Choose a chassis first', 'Сначала выберите корпус');
  if (p.k === 'mb') return null;
  if (p.k === 'disk') return p.ff > c.ff ? nx(`${dec(p.ff)}″ disk 1U korpusning ${dec(c.ff)}″ joyiga sig'maydi`, `A ${p.ff}″ drive does not fit the ${c.ff}″ bays of this 1U chassis`, `Диск ${dec(p.ff)}″ не входит в отсеки ${dec(c.ff)}″ корпуса 1U`) : null;
  if (p.k === 'fan') return p.u !== c.u ? nx(`Bu ventilyator ${p.u}U korpus uchun, sizniki ${c.u}U`, `This fan is for a ${p.u}U chassis, yours is ${c.u}U`, `Вентилятор для корпуса ${p.u}U, а у вас ${c.u}U`) : null;
  if (p.k === 'psu') { const o = b.psu.find(Boolean); return o && o !== p.id ? nx("Ikkala quvvat bloki bir xil bo'lishi kerak", 'Both power supplies must be the same model', 'Оба блока питания должны быть одинаковыми') : null; }
  if (!m) return nx("Avval ona platani o'rnating", 'Install the motherboard first', 'Сначала установите материнскую плату');
  if (p.k === 'cpu') { if (p.sock !== m.sock) return nx(`Soket mos emas: protsessorda ${p.sock}, platada ${m.sock}`, `Socket mismatch: the processor is ${p.sock}, the board is ${m.sock}`, `Сокет не подходит: у процессора ${p.sock}, у платы ${m.sock}`); const o = b.cpu.find(Boolean); return o && o !== p.id ? nx("Ikkala protsessor bir xil bo'lishi kerak", 'Both processors must be the same model', 'Оба процессора должны быть одинаковыми') : null; }
  if (p.k === 'ram') return p.type !== m.ram ? nx(`Plata faqat ${m.ram} xotirani qabul qiladi, bu esa ${p.type}`, `The board only takes ${m.ram}, this module is ${p.type}`, `Плата принимает только ${m.ram}, а это ${p.type}`) : null;
  if (p.k === 'cool') return p.sock !== m.sock ? nx(`Mahkamlagichi ${p.sock} uchun, plata esa ${m.sock}`, `Its mount is for ${p.sock}, the board is ${m.sock}`, `Крепление под ${p.sock}, а плата ${m.sock}`) : p.u > c.u ? nx(`Balandligi ${p.u}U: 1U korpus qopqog'i yopilmaydi`, `It is ${p.u}U tall: the lid of a 1U chassis will not close`, `Высота ${p.u}U: крышка корпуса 1U не закроется`) : null;
  if (p.k === 'paste') return has(b, 'cpu') ? null : nx("Avval protsessorni o'rnating", 'Install the processor first', 'Сначала установите процессор');
  if (p.k === 'card') return p.raid && b.card.some(x => x && part(x).raid) ? nx('Bitta RAID kontroller yetarli', 'One RAID controller is enough', 'Достаточно одного RAID-контроллера') : null;
  return null;
}
// bo'sh va ishlatsa bo'ladigan joylar, tavsiya etilgan tartibda
export function freeSlots(b, k) {
  if (k === 'ch' || k === 'mb') return b[k] || (k === 'mb' && !b.ch) ? [] : [0];
  if (k === 'paste') return b.cpu.flatMap((c, i) => c && !b.paste[i] && !b.cool[i] ? [i] : []);
  if (k === 'cool') return b.cpu.flatMap((c, i) => c && !b.cool[i] ? [i] : []);
  const a = b[k] || [], free = i => i < a.length && !a[i];
  if (k === 'ram') { const m = part(b.mb); if (!m) return []; const cpus = m.n > 1 && b.cpu[1] ? [0, 8] : [0]; return m.ord.flatMap(i => cpus.map(o => o + i)).filter(free); }
  return a.map((_, i) => i).filter(free);
}
export function install(b, p, i) {
  const w = why(b, p); if (w) return w;
  const free = freeSlots(b, p.k); if (i == null) i = free[0];
  if (i == null || !free.includes(i)) return p.k === 'paste' ? T('Pasta allaqachon surtilgan', 'Paste is already applied', 'Паста уже нанесена') : p.k === 'cool' && !has(b, 'cpu') ? T("Avval protsessorni o'rnating", 'Install the processor first', 'Сначала установите процессор') : p.k === 'ram' && i != null ? T("Bu joy ikkinchi protsessorga tegishli, u hali o'rnatilmagan", 'This slot belongs to the second processor, which is not installed yet', 'Этот слот относится ко второму процессору, он ещё не установлен') : T("Bo'sh joy qolmadi", 'No free slot left', 'Свободных мест не осталось');
  b.ok = 0;
  if (p.k === 'ch') { b.ch = p.id; b.disk = arr(p.bays); b.fan = arr(FANS); b.psu = arr(PSUS); }
  else if (p.k === 'mb') { b.mb = p.id; b.cpu = arr(p.n); b.paste = arr(p.n); b.cool = arr(p.n); b.ram = arr(p.dimm); b.card = arr(part(b.ch).cards); }
  else if (p.k === 'paste') b.paste[i] = 1; else b[p.k][i] = p.id;
  if (p.k === 'disk' || p.k === 'card') fixRaid(b);
  return null;
}
// yechish: { err } yoki { id } (pasta artib tashlanadi, qaytmaydi)
export function uninstall(b, k, i = 0) {
  const no = (u, e, r) => ({ err: T(u, e, r) }), a = b[k];
  if (k === 'ch') { if (b.mb || has(b, 'disk') || has(b, 'fan') || has(b, 'psu')) return no("Avval ichidagi qismlarni oling", 'Take the inner parts out first', 'Сначала выньте детали изнутри'); const id = b.ch; Object.assign(b, newBuild()); return { id }; }
  if (k === 'mb') { if (has(b, 'cpu') || has(b, 'ram') || has(b, 'card')) return no("Avval protsessor, xotira va kartalarni oling", 'Remove the processor, memory and cards first', 'Сначала снимите процессор, память и карты'); const id = b.mb; b.mb = null; b.cpu = []; b.paste = []; b.cool = []; b.ram = []; b.card = []; b.cab = {}; b.ok = 0; return { id }; }
  if (k === 'cpu' && b.cool[i]) return no("Avval sovutgichni oling", 'Remove the heatsink first', 'Сначала снимите радиатор');
  if (k === 'cpu' && i === 0 && b.cpu[1]) return no("Avval ikkinchi protsessorni oling", 'Remove the second processor first', 'Сначала снимите второй процессор');
  if (k === 'cpu' && i === 1 && b.ram.slice(8).some(Boolean)) return no("Avval ikkinchi protsessorning xotirasini oling", 'Remove the memory of the second processor first', 'Сначала выньте память второго процессора');
  const id = a && a[i]; if (!id) return { err: '' }; b.ok = 0; a[i] = null; if (k === 'cool') b.paste[i] = null; if (k === 'cpu') b.paste[i] = null; if (k === 'disk' || k === 'card') fixRaid(b);
  for (const c of CABLES) if (b.cab[c.k] && !c.need(b)) delete b.cab[c.k]; return { id: k === 'paste' ? null : id };
}

// ---------------- RAID ----------------
export const RAID = {
  jbod: { min: 1, n: () => T('RAIDsiz', 'No RAID', 'Без RAID'), d: () => T('Disklar alohida ishlaydi', 'Drives work separately', 'Диски работают отдельно'), use: n => n, lose: 0 },
  0: { min: 2, d: () => T("Tez, lekin bitta disk buzilsa hammasi yo'qoladi", 'Fast, but one failure loses everything', 'Быстро, но один отказ теряет всё'), use: n => n, lose: 0 },
  1: { min: 2, max: 2, d: () => T("Ikki diskda bir xil nusxa", 'The same copy on two drives', 'Одинаковая копия на двух дисках'), use: () => 1, lose: 1 },
  5: { min: 3, d: () => T("Bitta disk buzilsa ham ma'lumot butun", 'Survives one failed drive', 'Выдерживает отказ одного диска'), use: n => n - 1, lose: 1 },
  6: { min: 4, d: () => T("Ikki disk buzilsa ham ma'lumot butun", 'Survives two failed drives', 'Выдерживает отказ двух дисков'), use: n => n - 2, lose: 2 },
  10: { min: 4, even: 1, d: () => T('Juftlangan nusxa: tez va ishonchli', 'Mirrored pairs: fast and safe', 'Зеркальные пары: быстро и надёжно'), use: n => n / 2, lose: 1 }
};
export const disksOf = b => (b.disk || []).filter(Boolean).map(part);
export const ctrlOf = b => (b.card || []).filter(Boolean).map(part).find(p => p.raid) || null;
export function raidWhy(b, lv) {
  const D = disksOf(b), n = D.length, R = RAID[lv], c = ctrlOf(b); if (!R || !n) return T("Avval disk o'rnating", 'Fit a drive first', 'Сначала установите диск'); if (lv === 'jbod') return null;
  if (!(c ? c.raid : ['0', '1', '5', '10']).includes(String(lv))) return c ? T(`${c.name} bu darajani bilmaydi`, `${c.name} does not support this level`, `${c.name} не поддерживает этот уровень`) : T('RAID kontroller kerak', 'Needs a RAID controller', 'Нужен RAID-контроллер');
  if (n < R.min) return T(`Kamida ${R.min} ta disk kerak`, `Needs at least ${R.min} drives`, `Нужно дисков: минимум ${R.min}`); if (R.max && n > R.max) return T('Faqat 2 ta disk bilan', 'Only with 2 drives', 'Только с двумя дисками'); if (R.even && n % 2) return T('Juft sonli disk kerak', 'Needs an even number of drives', 'Нужно чётное число дисков');
  if (new Set(D.map(d => d.bus + d.kind)).size > 1) return T("Disklar bir turda bo'lishi kerak", 'All drives must be of one type', 'Все диски должны быть одного типа'); return null;
}
function fixRaid(b) { if (b.raid && raidWhy(b, b.raid)) b.raid = ''; if (!b.raid && disksOf(b).length === 1) b.raid = 'jbod'; else if (b.raid === 'jbod' && disksOf(b).length > 1) b.raid = ''; }

// ---------------- parametrlar va narx ----------------
export function summary(b) {
  const L = k => (b[k] || []).filter(Boolean).map(part), c = part(b.ch), m = part(b.mb), cpu = L('cpu'), ram = L('ram'), D = disksOf(b), cards = L('card'), fans = L('fan'), psu = L('psu'), sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
  const raw = sum(D, d => d.gb), min = D.length ? Math.min(...D.map(d => d.gb)) : 0, R = b.raid && !raidWhy(b, b.raid) ? RAID[b.raid] : null, usable = !R ? 0 : b.raid === 'jbod' ? raw : R.use(D.length) * min;
  const chans = m ? new Set(b.ram.flatMap((x, i) => x ? [(i >> 3) * 10 + m.chan[i % 8]] : [])).size : 0;
  const load = Math.round((sum(cpu, p => p.w) + sum(ram, p => p.w) + sum(D, p => p.w) + sum(cards, p => p.w) + sum(fans, p => p.w) + (m ? m.w : 0)) * 1.2), one = psu.length ? psu[0].w : 0;
  const count = new Map(); for (const id of [b.ch, b.mb, ...(b.cpu || []), ...((b.paste || []).some(Boolean) ? ['mx4'] : []), ...(b.cool || []), ...(b.ram || []), ...(b.disk || []), ...(b.card || []), ...(b.fan || []), ...(b.psu || [])]) if (id) count.set(id, (count.get(id) || 0) + 1);
  const lines = [...count].map(([id, n]) => ({ p: part(id), n, sum: part(id).price * n }));
  return { u: c ? c.u : 0, cpu: cpu[0] || null, sockets: cpu.length, cores: sum(cpu, p => p.c), threads: sum(cpu, p => p.t), ghz: cpu[0] ? cpu[0].ghz : 0, ram: sum(ram, p => p.gb), modules: ram.length, ramType: ram[0] ? ram[0].type : '', mts: ram.length ? Math.min(...ram.map(p => p.mts), ...(cpu.length ? [cpu[0].mts] : [])) : 0, chans,
    drives: D.length, raw, usable, raid: b.raid || '', lose: R ? R.lose : 0, bus: [...new Set(D.map(d => `${d.bus} ${d.kind}`))].join(', '), net: [...(m ? [[m.lan, '1 Gb/s', 'RJ45']] : []), ...cards.filter(p => p.net).map(p => p.net)], ctrl: ctrlOf(b), fans: fans.length,
    load, psuW: one, psuN: psu.length, redundant: psu.length > 1 && one >= load, enough: one * psu.length >= load && one > 0, lines, cost: sum(lines, x => x.sum), est: lines.some(x => x.p.est) };
}
// kamchiliklar: err — server ishga tushmaydi, qolgani — tavsiya. k — qaysi bosqichda tuzatiladi
export function issues(b) {
  const o = [], S = summary(b), c = part(b.ch), m = part(b.mb), er = (k, u, e, r, code) => o.push({ k, err: 1, t: T(u, e, r), code }), wr = (k, u, e, r) => o.push({ k, err: 0, t: T(u, e, r) });
  if (!c) { er('ch', "Korpus yo'q", 'No chassis', 'Нет корпуса'); return o; }
  if (!m) { er('mb', "Ona plata yo'q", 'No motherboard', 'Нет материнской платы'); return o; }
  if (!S.psuN) er('psu', "Quvvat bloki yo'q: server umuman yonmaydi", 'No power supply: the server will not turn on at all', 'Нет блока питания: сервер вообще не включится', 'dead');
  else if (!S.enough) er('psu', `Quvvat yetmaydi: server ${S.load} W oladi`, `Not enough power: the server draws ${S.load} W`, `Не хватает питания: серверу нужно ${S.load} Вт`, 'dead');
  if (!b.cab.atx) er('cab', '24 pinli quvvat kabeli ulanmagan', 'The 24-pin power cable is not connected', 'Не подключён кабель питания 24 pin', 'dead');
  if (!S.sockets) er('cpu', "Protsessor yo'q", 'No processor', 'Нет процессора', 'cpu'); else if (!b.cab.eps) er('cab', 'Protsessorning 8 pinli quvvat kabeli ulanmagan', 'The 8-pin processor power cable is not connected', 'Не подключён кабель питания процессора 8 pin', 'cpu');
  b.cpu.forEach((x, i) => { if (!x) return; const no = b.cpu.filter(Boolean).length > 1 ? ` (CPU${i + 1})` : ''; if (!b.cool[i]) er('cool', `Sovutgich yo'q${no}: protsessor qizib, server o'chadi`, `No heatsink${no}: the processor overheats and shuts down`, `Нет радиатора${no}: процессор перегреется и выключится`, 'hot'); else if (!b.paste[i]) er('cool', `Termopasta surtilmagan${no}: harorat 97 °C ga chiqadi`, `No thermal paste${no}: the temperature climbs to 97 °C`, `Нет термопасты${no}: температура поднимется до 97 °C`, 'hot'); });
  if (!S.ram) er('ram', "Xotira yo'q", 'No memory', 'Нет памяти', 'ram');
  if (!S.fans) er('fan', "Ventilyator yo'q: korpusda havo yurmaydi", 'No fans: air does not move through the chassis', 'Нет вентиляторов: воздух в корпусе не движется', 'hot'); else if (!b.cab.fan) er('cab', 'Ventilyatorlar ona plataga ulanmagan', 'The fans are not connected to the motherboard', 'Вентиляторы не подключены к плате', 'hot');
  const D = disksOf(b), C = S.ctrl;
  if (!D.length) er('disk', "Disk yo'q: tizim yuklanadigan joy yo'q", 'No drives: there is nothing to boot from', 'Нет дисков: загружаться не с чего', 'boot');
  else {
    if (!C && D.some(d => d.bus === 'SAS')) er('card', "SAS diskni ona plata ko'rmaydi: RAID kontroller kerak", 'The motherboard cannot see SAS drives: add a RAID controller', 'Плата не видит диски SAS: нужен RAID-контроллер', 'boot'); else if (!C && D.length > m.sata) er('card', `Platada ${m.sata} ta SATA port bor, disk esa ${D.length} ta: RAID kontroller qo'shing`, `The board has ${m.sata} SATA ports for ${D.length} drives: add a RAID controller`, `На плате портов SATA: ${m.sata}, а дисков ${D.length}. Добавьте RAID-контроллер`, 'boot');
    if (!b.cab.data) er('cab', 'Disklar kabeli ulanmagan', 'The drive cable is not connected', 'Не подключён кабель дисков', 'boot'); if (!b.raid) er('disk', 'RAID darajasi tanlanmagan', 'No RAID level chosen', 'Не выбран уровень RAID', 'boot');
    else if (S.drives > 1 && !S.lose) wr('disk', "Disk buzilsa ma'lumot yo'qoladi: RAID 1, 5, 6 yoki 10 xavfsizroq", 'One failed drive loses data: RAID 1, 5, 6 or 10 is safer', 'При отказе диска данные пропадут: надёжнее RAID 1, 5, 6 или 10'); else if (S.drives === 1) wr('disk', "Disk bitta: buzilsa ma'lumot yo'qoladi", 'Only one drive: if it fails, the data is gone', 'Диск один: при поломке данные пропадут');
  }
  if (S.sockets > 1 && !b.ram.slice(8).some(Boolean)) wr('ram', "Ikkinchi protsessorga ham xotira qo'ying", 'Give the second processor some memory too', 'Поставьте память и для второго процессора'); if (S.ram && S.modules === 1) wr('ram', 'Bitta modul bitta kanalda ishlaydi, ikkitasi tezroq', 'One module uses one channel, two are faster', 'Один модуль занимает один канал, два быстрее');
  if (S.fans && S.fans < FANS) wr('fan', `Ventilyator ${S.fans} ta, ${FANS} ta bo'lgani yaxshi`, `${S.fans} of ${FANS} fans fitted`, `Вентиляторов ${S.fans} из ${FANS}`);
  if (S.psuN === 1 && S.enough) wr('psu', "Quvvat bloki bitta: u kuysa server o'chadi", 'Only one power supply: if it fails, the server goes down', 'Блок питания один: если он сгорит, сервер выключится'); else if (S.psuN > 1 && S.enough && !S.redundant) wr('psu', "Bittasi kuysa, ikkinchisi yolg'iz yukni ko'tara olmaydi", 'If one fails, the other cannot carry the load alone', 'Если один сгорит, второй не потянет нагрузку');
  return o;
}
export const cpuTemp = b => { const S = summary(b); return S.cpu ? Math.round(31 + S.cpu.w * 0.17 + (FANS - S.fans) * 4 + (S.u === 1 ? 5 : 0)) : 0; };
// bosqich tugaganmi (belgi uchun): kartalar ixtiyoriy
export const stepDone = (b, k) => { const S = summary(b); switch (k) { case 'ch': return !!b.ch; case 'mb': return !!b.mb; case 'cpu': return S.sockets > 0; case 'cool': return S.sockets > 0 && b.cpu.every((x, i) => !x || (b.cool[i] && b.paste[i])); case 'ram': return S.ram > 0; case 'disk': return S.drives > 0 && !!b.raid; case 'card': return !!b.mb && has(b, 'card'); case 'fan': return S.fans > 0; case 'psu': return S.enough; case 'cab': return CABLES.every(c => b.cab[c.k]); case 'test': return !!b.ok; } return false; };

// ---------------- mashg'ulot ----------------
// «Serverni 0 dan yig'ish» qadamining mayda ishlari: aynan shu yig'mada nima yetishmaydi. s — qaysi bosqichda bajariladi, bad — noto'g'ri tanlangan narsa.
// Chap panel ham, yig'ish oynasi ham shu ro'yxatni ko'rsatadi. Hamma qator bajarilsa, qadam o'tadi (tekshiruv: tools/tests/net-assemble.mjs)
export function lessonRows(q, b) {
  const S = summary(b), m = part(b.mb), c = part(b.ch), D = disksOf(b), fit = (k, f = () => true) => PARTS.find(p => p.k === k && !why(b, p) && f(p)), name = p => p ? p.name : '', row = (s, ok, u, e, r, n) => ({ s, ok: !!ok, t: T(u, e, r), ...(n ? { n } : {}) }), bad = (s, u, e, r) => ({ s, ok: false, bad: 1, t: T(u, e, r) });
  if (q === 0) return [
    row('ch', c, 'Korpusni tanlang: 1U yoki 2U', 'Choose a chassis: 1U or 2U', 'Выберите корпус: 1U или 2U', T("2U ga katta disk va ko'proq karta sig'adi", '2U takes large drives and more cards', 'В 2U входят большие диски и больше карт')),
    row('mb', m, "Ona platani o'rnating", 'Install the motherboard', 'Установите материнскую плату', T('Protsessor soketi va xotira turi shunga qarab tanlanadi', 'The processor socket and memory type depend on it', 'От неё зависят сокет процессора и тип памяти'))];
  if (q === 1) {
    const cpu = S.sockets > 0, dry = b.cpu.some((x, i) => x && b.cool[i] && !b.paste[i]), P = b.cpu.every((x, i) => !x || b.paste[i]), K = b.cpu.every((x, i) => !x || b.cool[i]), a = fit('cpu'), h = fit('cool');
    return [row('cpu', cpu, `Protsessorni o'rnating, masalan ${name(a)}`, `Install a processor, for example ${name(a)}`, `Установите процессор, например ${name(a)}`, m ? T(`Plata soketi: ${m.sock}`, `Board socket: ${m.sock}`, `Сокет платы: ${m.sock}`) : ''),
      ...(dry ? [bad('cool', "Sovutgich pastasiz qo'yilgan: uni yeching, pasta surting, keyin qaytaring", 'The heatsink has no paste under it: take it off, apply paste, put it back', 'Радиатор стоит без пасты: снимите его, нанесите пасту и верните')] : []),
      row('cool', cpu && P, 'Termopasta surting', 'Apply thermal paste', 'Нанесите термопасту'), row('cool', cpu && K, `Sovutgichni o'rnating: ${name(h)}`, `Fit the heatsink: ${name(h)}`, `Установите радиатор: ${name(h)}`)];
  }
  if (q === 2) return [row('ram', S.ram >= 32, `Xotira qo'ying: kamida 32 GB, hozir ${S.ram} GB`, `Add memory: at least 32 GB, now ${S.ram} GB`, `Добавьте память: минимум 32 ГБ, сейчас ${S.ram} ГБ`, m ? T(`Bu plataga ${m.ram} mos keladi`, `This board takes ${m.ram}`, `Этой плате подходит ${m.ram}`) : '')];
  if (q === 3) {
    const two = D.length >= 2, same = new Set(D.map(d => d.bus + d.kind)).size < 2, ctl = !S.ctrl && (D.some(d => d.bus === 'SAS') || (m && D.length > m.sata)), able = ['1', '5', '6', '10'].filter(l => !raidWhy(b, l));
    return [row('disk', two, `Kamida 2 ta bir xil disk qo'ying, hozir ${D.length} ta`, `Fit at least 2 equal drives, now ${D.length}`, `Поставьте минимум 2 одинаковых диска, сейчас ${D.length}`),
      ...(two && !same ? [bad('disk', "Disklar har xil turda: faqat bir turini qoldiring", 'The drives are of different types: keep only one type', 'Диски разных типов: оставьте один тип')] : []),
      ...(ctl ? [bad('card', "Bu disklar uchun «Kartalar» bosqichidan RAID kontroller qo'ying", 'These drives need a RAID controller from the Cards stage', 'Для этих дисков нужен RAID-контроллер из раздела «Карты»')] : []),
      row('disk', S.lose > 0 && !ctl, able.length ? `RAID darajasini tanlang: ${able.join(' yoki ')}` : 'RAID 1, 5, 6 yoki 10 ni tanlang', able.length ? `Choose a RAID level: ${able.join(' or ')}` : 'Choose RAID 1, 5, 6 or 10', able.length ? `Выберите уровень RAID: ${able.join(' или ')}` : 'Выберите RAID 1, 5, 6 или 10', S.raid === 'jbod' || S.raid === '0' ? T("Hozirgi daraja disk buzilishidan himoya qilmaydi", 'The current level does not survive a failed drive', 'Текущий уровень не защищает от отказа диска') : '')];
  }
  if (q === 4) {
    const weak = S.psuN > 1 && !S.redundant, left = CABLES.filter(x => !b.cab[x.k]);
    return [row('fan', S.fans === FANS, `${FANS} ta ventilyator qo'ying, hozir ${S.fans} ta`, `Fit ${FANS} fans, now ${S.fans}`, `Поставьте ${FANS} вентилятора, сейчас ${S.fans}`), row('psu', S.psuN === PSUS, `${PSUS} ta quvvat bloki qo'ying, hozir ${S.psuN} ta`, `Fit ${PSUS} power supplies, now ${S.psuN}`, `Поставьте ${PSUS} блока питания, сейчас ${S.psuN}`),
      ...(weak ? [bad('psu', `Server ${S.load} W oladi, bitta blok esa ${S.psuW} W beradi: ikkalasini 800 W ga almashtiring`, `The server draws ${S.load} W but one unit gives ${S.psuW} W: replace both with 800 W`, `Серверу нужно ${S.load} Вт, а один блок даёт ${S.psuW} Вт: замените оба на 800 Вт`)] : []),
      row('cab', !left.length, `Kabellarni ulang: ${CABLES.length - left.length}/${CABLES.length}`, `Connect the cables: ${CABLES.length - left.length}/${CABLES.length}`, `Подключите кабели: ${CABLES.length - left.length}/${CABLES.length}`, left.length && left.length < CABLES.length ? left[0].n() : '')];
  }
  const E = issues(b).find(x => x.err); return [...(E ? [{ s: E.k, ok: false, bad: 1, t: E.t }] : []), row('test', b.ok, '«Yoqish» bosqichida serverni yoqing', 'Power the server on at the Power on stage', 'Включите сервер на этапе «Запуск»')];
}

// Uskuna haqidagi satrlar: do'kon kartasi, shkaf ro'yxati va serverning buyruq satri (systeminfo) uchun
export const titleOf = b => T(`Yig'ma server, ${summary(b).u}U`, `Self-built server, ${summary(b).u}U`, `Собранный сервер, ${summary(b).u}U`);
export function shortSpec(b) { const S = summary(b); return [T(`${S.cores} yadro`, `${S.cores} cores`, `Ядер: ${S.cores}`), `${S.ram} GB RAM`, S.raid === 'jbod' ? gbText(S.usable) : `RAID ${S.raid}, ${gbText(S.usable)}`, S.psuN > 1 ? `2 × ${S.psuW} W` : `${S.psuW} W`].join(', '); }
export function hwLines(b) {
  const S = summary(b), m = part(b.mb); return ['', `System Manufacturer:       Supermicro`, `System Model:              ${m.name.replace('Supermicro ', '')} (${S.u}U)`, `System Type:               x64-based PC`, `Processor(s):              ${S.sockets} Processor(s) Installed.`, ...b.cpu.filter(Boolean).map((id, i) => `                           [0${i + 1}]: ${part(id).name} ~${Math.round(part(id).ghz * 1000)} Mhz`), `Logical processors:        ${S.threads}`, `Total Physical Memory:     ${(S.ram * 1024).toLocaleString('en-US')} MB (${S.modules} x DDR4 ${S.ramType}, ${S.mts} MT/s)`, `Disk drives:               ${S.drives} x ${S.bus}`, `Volume C:                  ${S.raid === 'jbod' ? 'Basic' : 'RAID ' + S.raid}, ${S.usable.toLocaleString('en-US')} GB`, `Storage controller:        ${S.ctrl ? S.ctrl.name : 'Intel chipset SATA'}`, `Power supplies:            ${S.psuN} x ${S.psuW} W, load ${S.load} W`, ''].join('\n');
}
