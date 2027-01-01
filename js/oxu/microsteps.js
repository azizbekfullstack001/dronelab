// Mashg'ulot qadamining ichidagi mayda ishlar: «hozir aynan nima qilaman». Holat har safar xonaning haqiqiy ahvolidan olinadi,
// shuning uchun belgi o'zi qo'yiladi. Tangalar va qadamlar soniga ta'sir qilmaydi (ular lessons.js da).
import { nic, isOn } from '../net/engine.js';
import { ROUTE, slots, inv, wl, hasIp, wired, myCamW, poeSw, cabSw, POE, SWS, RTRS, SRVS, mine, rtrPort, poePorts, outPort, outJack, ladAt, ladHand, needTools, rackTools, outOwned } from './waypoint.js';
import { wireState, clearNow, T } from './cabling.js';
import { best } from './devinfo.js';
import { lessonRows, clean, isEmpty } from './serverparts.js';

const KB = k => ` <kbd>${k}</kbd>`, TAKE = { straight: "To'g'ri (ko'k) kabelni oling", cross: "Kesishgan (to'q sariq) kabelni oling", console: 'Konsol (havorang) kabelni oling' };
// Kabel qadamlari: turi qurilmalarning o'zidan aniqlanadi; noto'g'ri kabel yoki port bo'lsa, avval uni uzish aytiladi. n — «nega shunday» izohi
const cableRows = (n, H, o) => {
  const w = wireState(n, H, o), { a, b, pa, pb } = o, at = (d, p) => p ? T(`${d} ning ${p} portiga`, `to ${d}, port ${p}`, `к ${d}, порт ${p}`) : T(`${d} ga`, `to ${d}`, `к ${d}`), flip = w.end === b, [x, px, y, py] = flip ? [b, pb, a, pa] : [a, pa, b, pb];
  return [...(w.fix && !w.hold ? [{ t: w.fix, ok: false, bad: 1 }] : []), { t: TAKE[w.type], n: w.why, ok: w.ok || (w.hold && !w.endBad) },
    { t: T(`Bir uchini ${at(x, px)} ulang`, `Plug one end in${at(x, px)}`, `Подключите один конец ${at(x, px)}`), ok: w.ok || !!w.end }, { t: T(`Ikkinchi uchini ${at(y, py)} ulang`, `Plug the other end in${at(y, py)}`, `Подключите другой конец ${at(y, py)}`), ok: w.ok }];
};
const GEN = {
  cable: cableRows,
  both(n, H, { pcs, sw }) {
    const rest = pcs.filter(p => !wired(n, p)), w = wireState(n, H, { a: rest[0] || pcs[0], b: sw });
    return [...(rest.length && w.fix && !w.hold ? [{ t: w.fix, ok: false, bad: 1 }] : []), { t: TAKE[w.type], n: w.why, ok: !rest.length || w.hold }, ...pcs.map(p => { const on = w.hold && H.A && !wired(n, p) ? H.A.dev.name : ''; return { t: `${p} ↔ ${sw}`, ok: wired(n, p), n: on === p ? T(`Bir uchi ${p} da. Endi ikkinchi uchini ${sw} ga ulang`, `One end is in ${p}. Now plug the other end into ${sw}`, `Один конец в ${p}. Теперь подключите другой к ${sw}`) : on === sw && p === rest[0] ? T(`Bir uchi ${sw} da. Endi ikkinchi uchini ${p} ga ulang`, `One end is in ${sw}. Now plug the other end into ${p}`, `Один конец в ${sw}. Теперь подключите другой к ${p}`) : '' }; })];
  },
  ip: (n, H, { list, ip }) => list.map(p => ({ t: `${p}: ${ip(p)}`, ok: hasIp(n, p, ip(p)) }))
};
const has = (n, re) => inv(n).some(i => re.test(i.pid || '')), carries = (c, re) => !!c.carrying && re.test(c.carrying.id);
// do'kondan olish: bir xil uch harakat
const buy = (c, cat, name, item, done) => [
  { t: "215-xonadagi do'kon stoliga boring va bosing" + KB('E'), ok: done || /^(shop|desk)/.test(c.page) },
  { t: c.page === 'desk' && !done ? "«Yana xarid qilish» tugmasini bosing" : `«${name}» bo'limini oching`, ok: done || c.page === 'shop:' + cat },
  { t: item, ok: done }];
const mount = (n, c, re, where, slot) => [
  { t: /^shop/.test(c.page) ? "«Qutilarni ochish» tugmasini bosing" : "Do'kon stolidagi qutidan qurilmani oling", ok: !!slot || carries(c, re) },
  { t: where, ok: !!slot },
  { t: "Gayka, qisqich va 4 ta vint bilan mahkamlang", ok: !!(slot && slot.secured) }];

const CAM = /^cam/;
const lineNo = w => w ? w.id : '214-3';
// «... ni oling: masalan Falon model» — talaba qaysi modelni olishni bilsin
const pickRow = (id, cat, what) => { const p = best(id, cat); return T(`${what[0].toUpperCase() + what.slice(1)} sotib oling, masalan ${p}`, `Buy ${what}, for example ${p}`, `Купите ${what}, например ${p}`); };
// 7-mashg'ulot: router, kommutator va server — har biri alohida qator
const TRIO = [['RTR', RTRS, 'router', 'router', ['Router', 'Router', 'Маршрутизатор']], ['SW', SWS, 'switch', 'switch', ['Kommutator', 'Switch', 'Коммутатор']], ['SRV', SRVS, 'server', 'server', ['Server', 'Server', 'Сервер']]];
const srvName = n => (mine(n, 'SRV') || { name: 'SRV1' }).name, rtName = n => (mine(n, 'RTR') || { name: 'RTR1' }).name, swName = n => (mine(n, 'SW') || { name: 'SW3' }).name;
// L8 (serverni yig'ish): stoldagi yig'ma; stol bo'sh bo'lsa, oxirgi yig'ilgan server. Tayyor serverda kamchilik qolgan bo'lsa, avval uni stolga qaytarish aytiladi
const srvRows = q => (n, H, c) => {
  const B = n.extra.build || {}, bench = clean(B.bench), id = Object.keys(B.own || {}).at(-1), own = isEmpty(bench) && id ? clean(B.own[id]) : null, R = lessonRows(q, own || bench), tail = R.map(x => ({ t: x.t, n: x.n, ok: x.ok, ...(x.bad ? { bad: 1 } : {}) }));
  if (!own) return [{ t: T("Server yig'ish stoliga qarab bosing", 'Look at the server bench and press', 'Посмотрите на стол сборки и нажмите') + KB('E'), ok: c.page === 'bench' || R.some(x => x.ok) }, ...tail];
  if (R.every(x => x.ok)) return tail;
  const s = slots(n).find(x => x.pid === id), held = !!c.carrying && c.carrying.id === id;
  return [s ? { t: T(`Shkafga qarab <kbd>B</kbd> ni bosing va ${s.name} ni olib tashlang`, `Look at the rack, press <kbd>B</kbd> and remove ${s.name}`, `Посмотрите на шкаф, нажмите <kbd>B</kbd> и снимите ${s.name}`), ok: false, bad: 1 } : held ? { t: T("Serverni do'kon stoliga qaytaring", 'Put the server back on the shop table', 'Верните сервер на стол магазина') + KB('Q'), ok: false, bad: 1 } : { t: T("Yig'ish stolida «Stolga qo'yish» ni bosing: serverni to'g'rilash kerak", 'At the bench press “Put on the bench”: the server needs a fix', 'На столе сборки нажмите «На стол»: сервер нужно исправить') + KB('E'), ok: false, bad: 1 }, ...tail];
};
const MAP = {
  L8: { ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(q => [q, srvRows(q)])), 6: (n, H, c) => { const OWN = /^own/, s = slots(n).find(x => OWN.test(x.pid || '') && x.secured) || slots(n).find(x => OWN.test(x.pid || '')), got = !!s || carries(c, OWN); return [
    { t: has(n, OWN) && !got ? T("Serverni do'kon stolidan oling", 'Take the server from the shop table', 'Возьмите сервер со стола магазина') + KB('E') : T("Yig'ish stolida «Serverni olish» ni bosing", 'Press “Take the server” at the bench', 'На столе сборки нажмите «Взять сервер»'), ok: got },
    { t: T("42U shkafga qarab bo'sh joyga qo'ying", 'Look at the 42U rack and put it in a free place', 'Посмотрите на шкаф 42U и поставьте в свободное место') + KB('E'), ok: !!s },
    { t: T('Asboblar qutisidan asboblarni oling', 'Take the tools from the toolbox', 'Возьмите инструменты из ящика') + KB('E'), ok: !rackTools(n) || !!(s && s.secured) },
    { t: T('Shkafga qarab <kbd>E</kbd> ni, keyin «Mahkamlash» ni bosing', 'Look at the rack, press <kbd>E</kbd>, then “Fasten”', 'Посмотрите на шкаф, нажмите <kbd>E</kbd>, затем «Закрепить»'), n: T('Gayka, qisqich va 4 ta vint bilan mahkamlanadi', 'It is secured with cage nuts, the clamp and 4 screws', 'Крепится гайками, зажимом и 4 винтами'), ok: !!(s && s.secured) }]; } },
  L1: { 1: (n, H) => GEN.cable(n, H, { a: 'PC1', b: 'PC2' }).slice(0, -1), 2: (n, H) => GEN.cable(n, H, { a: 'PC1', b: 'PC2' }) },
  L7: {
    0: (n, H, c) => TRIO.map(([pre, re, cat, , nm]) => ({ t: T(`${nm[0]} sotib oling, masalan ${best('L7', cat)}`, `Buy a ${nm[1].toLowerCase()}, for example ${best('L7', cat)}`, `Купите: ${nm[2].toLowerCase()}, например ${best('L7', cat)}`), ok: has(n, re) || carries(c, re) || slots(n, pre).length > 0 })),
    1: (n, H, c) => [{ t: T('Asboblar qutisidan asboblarni oling', 'Take the tools from the toolbox', 'Возьмите инструменты из ящика') + KB('E'), ok: ((n.extra.build || {}).belt || []).length >= 3 || TRIO.every(([pre]) => (mine(n, pre) || {}).secured) }, ...TRIO.map(([pre, , , , nm]) => { const m = mine(n, pre); return { t: T(`${nm[0]}ni stoldagi qutidan oling, 42U shkafga qo'yib mahkamlang`, `Take the ${nm[1].toLowerCase()} from its box, put it in the 42U rack and secure it`, `${nm[2]}: достаньте из коробки, поставьте в шкаф 42U и закрепите`), ok: !!(m && m.secured) }; })],
    2: (n, H) => { const r = rtName(n), s = swName(n), p = rtrPort(n, r, s); return GEN.cable(n, H, { a: r, b: s, pa: p ? p.name : undefined }); },
    3: (n, H) => GEN.cable(n, H, { a: swName(n), b: srvName(n) }),
    4: n => { const r = rtName(n), d = n.byName(r), p = rtrPort(n, r, swName(n)), wrong = d && [...d.ifaces.values()].find(i => i !== p && i.ip === '192.168.50.1'), ip = !!p && p.ip === '192.168.50.1' && p.mask === '255.255.255.0', f = p ? p.name : '';
      return [{ t: T(`Shkafga qarab <kbd>C</kbd> ni bosing va ${r} konsolini oching`, `Look at the rack, press <kbd>C</kbd> and open the ${r} console`, `Посмотрите на шкаф, нажмите <kbd>C</kbd> и откройте консоль ${r}`), ok: ip || !!(n.extra.lap || {})[r] || !!wrong },
        ...(wrong ? [{ t: T(`IP ${wrong.name} ga yozilgan, kabel esa ${f} da: ${wrong.name} da <code>no ip address</code> yozing`, `The IP is on ${wrong.name} but the cable is in ${f}: type <code>no ip address</code> on ${wrong.name}`, `IP задан на ${wrong.name}, а кабель в ${f}: введите <code>no ip address</code> на ${wrong.name}`), ok: false, bad: 1 }] : []),
        { t: `<code>interface ${f}</code> → <code>ip address 192.168.50.1 255.255.255.0</code>`, ok: ip }, { t: '<code>no shutdown</code>', n: T("Router portlari zavoddan o'chiq keladi: shu buyruq portni yoqadi", 'Router ports are off by default: this command turns the port on', 'Порты маршрутизатора по умолчанию выключены: эта команда включает порт'), ok: ip && p.adminUp }]; },
    5: n => { const v = srvName(n), d = n.byName(v), i = d && nic(d); return [{ t: T(`Shkafga qarab <kbd>C</kbd> ni bosing va ${v} KVM konsolini oching`, `Look at the rack, press <kbd>C</kbd> and open the ${v} KVM console`, `Посмотрите на шкаф, нажмите <kbd>C</kbd> и откройте KVM-консоль ${v}`), ok: !!(i && i.ip) }, { t: `${v}: 192.168.50.10 / 255.255.255.0`, ok: !!i && i.ip === '192.168.50.10' && i.mask === '255.255.255.0' }, { t: T('Shlyuz: 192.168.50.1', 'Gateway: 192.168.50.1', 'Шлюз: 192.168.50.1'), ok: !!d && d.gateway === '192.168.50.1' }]; }
  },
  L11: {
    0: (n, H, c) => buy(c, 'cable', 'Kabel va rozetka', 'Devor rozetkasini sotib oling', has(n, /^roz2$/) || carries(c, /^roz2$/) || !!outOwned(n)),
    1: (n, H, c) => { const w = outOwned(n), held = carries(c, /^roz2$/); return [{ t: 'Asboblar qutisidan ombur va otvertkani oling' + KB('E'), ok: !!w || held || !needTools(n, ['pliers', 'screwdriver']) }, { t: "Do'kon stolidan rozetkani oling" + KB('E'), ok: !!w || held }, { t: "214-xonadagi sariq halqali qutiga qarab bosing" + KB('E'), ok: !!w }, { t: 'Qobiq, simlar, mexanizm, ramka va sinovni bajaring', ok: !!w }]; },
    2: (n, H) => GEN.cable(n, H, { a: 'PP215', b: 'SW2', pa: outPort(n) || lineNo(outOwned(n)) }),
    3: (n, H) => { const w = outOwned(n); return GEN.cable(n, H, { a: 'PC1', b: w ? w.name : 'ROZ-214', pb: outJack(n) }); }
  },
  L9: {
    0: (n, H, c) => buy(c, 'switch', 'Kommutatorlar', pickRow('L9', 'switch', T('kommutator', 'a switch', 'коммутатор')), has(n, SWS) || carries(c, SWS) || slots(n).some(s => s.r === 'cab114')),
    1: (n, H, c) => mount(n, c, SWS, "1-qavatga tushing, 114-xona shkafidagi yashil joyga qarab bosing" + KB('E'), slots(n, 'SW').find(s => s.r === 'cab114')),
    2: (n, H) => GEN.both(n, H, { pcs: ['PC11', 'PC12'], sw: cabSw(n) || 'SW1' }),
    3: (n, H) => GEN.cable(n, H, { a: cabSw(n) || 'SW1', b: 'SW2' })
  },
  L10: {
    0: (n, H, c) => buy(c, 'cam', 'Videokuzatuv', pickRow('L10', 'cam', T('IP kamera', 'an IP camera', 'IP-камеру')), has(n, CAM) || carries(c, CAM) || !!myCamW(n)),
    1: (n, H, c) => {
      const done = !!myCamW(n), at = ladAt(n), p = c.perch, k = p && p.m ? p.m.k || 0 : 0, up = !!p && !p.w, held = carries(c, CAM);
      return [
        { t: "Asboblar qutisidan ombur va shurupovyortni oling" + KB('E'), ok: done || held || !needTools(n, ['pliers', 'drill']) },
        { t: "Yo'lakda, zinapoya yonida turgan narvonni oling" + KB('E'), ok: done || !!at || ladHand(n) },
        { t: "Narvonni sariq belgi ostiga yoki o'zingiz tanlagan devorga qo'ying" + KB('E'), ok: done || !!at },
        { t: "215-xonaga qaytib, stoldagi qutidan kamerani oling" + KB('E'), ok: done || held },
        { t: 'Narvonga chiqing' + KB('E'), ok: done || up },
        { t: "O'rnatishni boshlang va ikkita teshik oching" + KB('E'), ok: done || (up && k >= 1) },
        { t: 'Teshiklarga dyubel kiriting', ok: done || (up && k >= 2) },
        { t: 'Montaj qutisini ikkita vint bilan torting', ok: done || (up && k >= 3) },
        { t: 'Kamerani qutiga burab qulflang', ok: done }];
    },
    2: (n, H, c) => {
      const s = slots(n).find(x => POE.test(x.pid || '')), ready = !!poeSw(n), name = poeSw(n) || (s && s.name) || 'SW3', got = !!s || has(n, POE) || carries(c, POE);
      return [...(got ? [{ t: 'PoE kommutator sotib olindi', ok: true }] : buy(c, 'switch', 'Kommutatorlar', pickRow('L10', 'switch', T('PoE kommutator', 'a PoE switch', 'коммутатор PoE')), false)),
        ...(ready ? [{ t: "PoE kommutator shkafda mahkam", ok: true }] : mount(n, c, POE, '42U shkafga boring, yashil joyga qarab bosing' + KB('E'), s)),
        ...GEN.cable(n, H, { a: name, b: 'SW2', pa: poePorts(n, name).up })];
    },
    3: (n, H, c) => {
      const w = myCamW(n), cam = w ? w.name : 'CAM1', src = poeSw(n) || 'SW3', l = w && nic(n.byName(cam)).link, out = poePorts(n, src).out, q = wireState(n, H, { a: src, b: cam, pa: out }), one = q.end === src;
      return [
        { t: 'Narvon kamera ostida tursin', ok: q.ok || (!!w && (wl(n).lad || []).includes(w.id)) },
        ...(q.fix && !q.hold ? [{ t: q.fix, ok: false, bad: 1 }] : []),
        { t: TAKE[q.type], n: q.why, ok: q.ok || (q.hold && !q.endBad) },
        { t: out ? T(`Bir uchini ${src} ning ${out} portiga ulang`, `Plug one end into port ${out} of ${src}`, `Подключите один конец к порту ${out} на ${src}`) : `Bir uchini ${src} ning PoE portiga ulang`, ok: q.ok || one },
        { t: 'Kabel bilan narvonga chiqing' + KB('E'), ok: q.ok || (one && !!c.perch) },
        { t: `Ikkinchi uchini ${cam} ga ulang` + KB('E'), ok: q.ok },
        { t: 'Kamera yondi: quvvat va aloqa bor', ok: q.ok && !!l && isOn(n.byName(cam)) && n.linkUp(l) }];
    },
    4: (n, H, c) => { const w = myCamW(n), ip = w && nic(n.byName(w.name)).ip, lad = !!w && (wl(n).lad || []).includes(w.id); return [
      ...(lad ? [{ t: 'Narvonga chiqing' + KB('E'), ok: !!ip || c.setup || !!c.perch }] : []),
      { t: "Kameraga qarab sozlash oynasini oching" + KB('E'), ok: !!ip || c.setup },
      { t: "«Bo'sh manzilni taklif qilish» ni bosing", ok: !!ip || !!c.ipTyped },
      { t: "«Saqlash» ni bosing", ok: !!ip }]; },
    5: (n, H, c) => { const w = myCamW(n) || {}; return [
      { t: "Sozlash oynasida «Yozuv qurilmasi»: Server0 ni tanlab saqlang", ok: !!w.rec },
      { t: 'Kamera serverga yetib bordi (ping)', ok: !!w.rn || c.rec },
      { t: 'Birinchi kadr diskka yozildi', ok: !!w.rn }]; },
    6: (n, H, c) => { const a = !!(n.extra.cctv || {}).arx; return [
      { t: 'Server shkafiga qarab bosing' + KB('C'), ok: a || c.center || c.dlg },
      { t: "Ro'yxatdan «Server0 — videokuzatuv» ni tanlang", ok: a || c.center },
      { t: "«Arxiv» bo'limini oching", ok: a }]; }
  }
};
// c: { carrying, page, perch: kamera joyi yoki null, setup, ipTyped, rec, center, dlg }
export function micro(id, k, n, H, c) {
  clearNow();
  const f = (MAP[id] || {})[k]; if (f) return f(n, H, c); if (id === 'L1' && k < 3) return []; const m = ((ROUTE[id] || [])[k] || {}).m; return m ? GEN[m.kind](n, H, m) : [];
}
// do'kon oynasi ochilganda kerakli bo'lim o'zi tanlanadi
export const wantCat = (id, k, n) => id === 'L7' && k === 0 && (inv(n).length || slots(n).length) ? (TRIO.find(([pre, re]) => !has(n, re) && !slots(n, pre).length) || [])[2] || null : id === 'L9' && k === 0 ? 'switch' : id === 'L11' && k === 0 ? 'cable' : id === 'L10' && k === 0 ? 'cam' : id === 'L10' && k === 2 && !poeSw(n) ? 'switch' : null;
// internet zanjiri: kompyuterdan saytgacha
export function netChain(n) {
  const w = outOwned(n), d = w && n.byName(w.name), ps = d ? [...d.ifaces.values()] : [], pc = n.byName('PC1'), i = nic(pc), here = !!i.link && ps.some(p => p.link === i.link), pp = n.byName('PP215'), sw = !!d && [...pp.ifaces.values()].some(p => p.link && p.name.startsWith('214-') && [p.link.a, p.link.b].some(q => q.dev.name === 'SW2')), up = here && n.linkUp(i.link), ip = !!i.ip, web = !!(n.extra.web || {})['PC1>oxu.uz'] || !!(n.extra.pings || {})['PC1>8.8.8.8'];
  return [{ i: 'pc', n: 'PC1', ok: up && ip }, { link: here }, { i: 'outlet', n: w ? w.name.replace('ROZ-', '') : 'Rozetka', ok: !!w }, { link: !!w }, { i: 'rack', n: 'PP215', ok: sw }, { link: up }, { i: 'switch', n: 'SW2', ok: up }, { link: ip }, { i: 'router', n: 'R2', ok: ip }, { link: web }, { i: 'globe', n: 'Internet', ok: web }];
}
// videokuzatuv zanjiri: tasvir kameradan serverga qanday yetib boradi. Yongan bo'g'in — tayyor
export function chain(n, rec) {
  const w = myCamW(n), cam = w && n.byName(w.name), src = poeSw(n), up = (a, b) => n.links.some(l => n.linkUp(l) && [l.a, l.b].some(p => p.dev.name === a) && [l.a, l.b].some(p => p.dev.name === b)), fed = !!cam && isOn(cam) && !!nic(cam).link && n.linkUp(nic(cam).link);
  return [{ i: 'camera', n: w ? w.name : 'Kamera', ok: !!w }, { link: fed }, { i: 'switch', n: src || 'PoE', ok: !!src }, { link: !!src && up(src, 'SW2') }, { i: 'switch', n: 'SW2', ok: true }, { link: !!(w && (w.rn || rec)) }, { i: 'server', n: 'Server0', ok: !!(w && w.rn) }];
}
