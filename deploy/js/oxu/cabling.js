// Ikki qurilma orasiga qaysi kabel kerak va u qayergacha ulangan. Javob har doim haqiqiy qurilmalarning portlaridan olinadi:
// talaba do'kondan boshqa model olgan bo'lsa ham mashg'ulot paneli, yo'l ko'rsatkich va xabarlar bir xil va to'g'ri kabelni aytadi.
import { portKind, l2port } from '../net/engine.js';
import { LANG } from '../common/i18n.js';

export const T = (uz, en, ru) => LANG === 'en' ? en : LANG === 'ru' ? ru : uz;
export const eth = d => d ? [...d.ifaces.values()].filter(p => portKind(p) === 'eth') : [];
const isSw = d => ['switch', 'hub'].includes(d.type) && !d.pass, WIRE = c => c === 'straight' || c === 'cross';
const kind = d => ({ switch: T('kommutator', 'switch', 'коммутатор'), hub: T('kommutator turidagi qurilma', 'switch-type device', 'устройство типа коммутатора'), router: T('router', 'router', 'маршрутизатор'), server: T('server', 'server', 'сервер'), pc: T('kompyuter', 'computer', 'компьютер') })[d.type] || d.type;
export const cableName = t => ({ straight: T("to'g'ri (ko'k)", 'straight (blue)', 'прямой (синий)'), cross: T("kesishgan (to'q sariq)", 'crossover (orange)', 'перекрёстный (оранжевый)'), console: T('konsol (havorang)', 'console (light blue)', 'консольный (голубой)') })[t] || t;

// kerakli kabel: { type, any — ikkala tur ham ishlaydi, why — nega aynan shu }
export function need(n, a, b, pa, pb) {
  const A = n.byName(a), B = n.byName(b), at = (d, p) => (p && d && d.ifaces.get(p)) || eth(d).find(x => !x.link) || eth(d)[0], x = at(A, pa), y = at(B, pb);
  if (!x || !y) return { type: 'straight', any: false, why: '' };
  const type = n.correctCable(x, y), any = ['straight', 'cross'].every(cable => n.cableOk({ a: x, b: y, cable }));
  const why = any ? T(`${a} va ${b} orasida kabel turi avtomatik moslashadi (Auto-MDIX), shuning uchun oddiy to'g'ri kabel yetadi`, `The ports between ${a} and ${b} adapt to the cable (Auto-MDIX), so an ordinary straight cable is enough`, `Порты между ${a} и ${b} сами подстраиваются под кабель (Auto-MDIX), поэтому достаточно обычного прямого`)
    : type === 'cross' ? (isSw(A) ? T(`${a} va ${b} — ikkalasi ham kommutator, ya'ni bir xil turdagi qurilma: shuning uchun kesishgan kabel`, `${a} and ${b} are both switches, that is, devices of the same type: that is why the cable is crossover`, `${a} и ${b} — оба коммутаторы, то есть устройства одного типа: поэтому кабель перекрёстный`) : T(`${a} va ${b} — bir xil turdagi qurilmalar (kommutator emas): shuning uchun kesishgan kabel`, `${a} and ${b} are devices of the same type (not switches): that is why the cable is crossover`, `${a} и ${b} — устройства одного типа (не коммутаторы): поэтому кабель перекрёстный`))
      : T(`${a} — ${kind(A)}, ${b} — ${kind(B)}: har xil turdagi qurilmalar to'g'ri kabel bilan ulanadi`, `${a} is a ${kind(A)} and ${b} is a ${kind(B)}: devices of different types take a straight cable`, `${a} — ${kind(A)}, ${b} — ${kind(B)}: устройства разных типов соединяют прямым кабелем`);
  return { type, any, why };
}
// Mashg'ulotning hozirgi qadami so'rayotgan narsa: uzilishi kerak bo'lgan kabel va olinadigan kabel turi (port oynasi va kabel stendi shuni belgilab ko'rsatadi)
const now = { link: null, type: null };
export const clearNow = () => { now.link = now.type = null; }, fixLink = n => now.link && n.links.includes(now.link) ? now.link : null, wantType = () => now.type;
// Hozirgi ahvol. pa, pb — aniq port kerak bo'lsa uning nomi. Natija: ok, hold (qo'ldagi kabel mos), end (ulangan birinchi uchi), fix (avval nimani uzish kerak)
export function wireState(n, H, { a, b, pa, pb, type }) {
  const con = type === 'console', q = con ? { type, any: false, why: T("Sozlash uchun kompyuterning RS 232 porti qurilmaning Console portiga shu kabel bilan ulanadi", "For configuration, the computer's RS 232 port connects to the device's Console port with this cable", 'Для настройки порт RS 232 компьютера соединяют с портом Console устройства этим кабелем') } : need(n, a, b, pa, pb);
  const side = (l, d) => l.a.dev.name === d ? l.a : l.b.dev.name === d ? l.b : null, isC = p => p.name === 'Console' || p.name === 'RS 232';
  const L = n.links.filter(l => l.cable !== 'wireless' && side(l, a) && side(l, b) && (con ? isC(l.a) || isC(l.b) : !isC(l.a) && !isC(l.b))), portOk = l => (!pa || side(l, a).name === pa) && (!pb || side(l, b).name === pb);
  const ok = L.some(l => n.cableOk(l) && portOk(l)); let fix = null, fl = null;
  if (!ok && L.length) { const l = fl = L[0]; fix = !n.cableOk(l) ? T(`${a} ↔ ${b} orasida ${cableName(l.cable)} kabel turibdi, u bu yerda ishlamaydi. E ni bosing, qizil portni bosib turib kabelni uzing`, `A ${cableName(l.cable)} cable runs between ${a} and ${b}, and it does not work here. Press E, then press and hold the red port to unplug it`, `Между ${a} и ${b} стоит ${cableName(l.cable)} кабель, здесь он не работает. Нажмите E, затем удерживайте красный порт, чтобы отключить его`)
    : T(`Kabel boshqa portda turibdi (${pa && side(l, a).name !== pa ? `${a} ${side(l, a).name}` : `${b} ${side(l, b).name}`}): uni uzing`, `The cable is in another port (${pa && side(l, a).name !== pa ? `${a} ${side(l, a).name}` : `${b} ${side(l, b).name}`}): unplug it`, `Кабель стоит в другом порту (${pa && side(l, a).name !== pa ? `${a} ${side(l, a).name}` : `${b} ${side(l, b).name}`}): отключите его`); }
  // yagona porti bor qurilma (kompyuter, kamera) yoki kerakli port boshqa joyga ulangan
  if (!ok && !fix && !con) for (const [d, p, o] of [[a, pa, b], [b, pb, a]]) { const D = n.byName(d), e = eth(D), x = p ? D && D.ifaces.get(p) : e.length === 1 ? e[0] : null; if (x && x.link) { const r = x.link.a === x ? x.link.b : x.link.a; if (r.dev.name !== o) { fl = x.link; fix = T(`${d} hozir ${r.dev.name} ga ulangan: avval shu kabelni uzing`, `${d} is connected to ${r.dev.name} now: unplug that cable first`, `${d} сейчас подключён к ${r.dev.name}: сначала отключите этот кабель`); break; } } }
  const hold = !!H && (H.type === q.type || (q.any && WIRE(H.type))), end = hold && H.A ? H.A.dev.name : null;
  const endBad = end && ((end === a && pa && H.A.name !== pa) || (end === b && pb && H.A.name !== pb));
  now.link = fix ? fl : null; now.type = ok || hold ? null : q.type;
  return { ok, fix, hold, end: endBad ? null : end, endBad, ...q };
}
// router tomonida IP yoziladigan (3-qatlam) port kerak: ichki switch portlari to'g'ri kelmaydi
export const l3eth = d => eth(d).filter(p => !l2port(p));
