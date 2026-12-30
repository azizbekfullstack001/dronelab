// Mashg'ulot qadamining ichidagi mayda ishlar: «hozir aynan nima qilaman». Holat har safar xonaning haqiqiy ahvolidan olinadi,
// shuning uchun belgi o'zi qo'yiladi. Tangalar va qadamlar soniga ta'sir qilmaydi (ular lessons.js da).
import { nic, isOn } from '../net/engine.js';
import { ROUTE, slots, inv, wl, hasIp, wired, myCamW, poeSw, cabSw, POE, ladAt, ladHand, needTools, outOwned } from './waypoint.js';

const KB = k => ` <kbd>${k}</kbd>`, TAKE = { straight: "To'g'ri (ko'k) kabelni oling", cross: "Kesishgan (to'q sariq) kabelni oling", console: 'Konsol (havorang) kabelni oling' };
const joined = (n, a, b) => n.links.some(l => n.cableOk(l) && ((l.a.dev.name === a && l.b.dev.name === b) || (l.a.dev.name === b && l.b.dev.name === a)));
const GEN = {
  cable(n, H, { type, a, b }) { const has = joined(n, a, b), hold = !!H && H.type === type, one = hold && H.A && H.A.dev.name, [p, q] = one === b ? [b, a] : [a, b];
    return [{ t: TAKE[type], ok: has || hold }, { t: `Bir uchini ${p} ga ulang`, ok: has || one === p }, { t: `Ikkinchi uchini ${q} ga ulang`, ok: has }]; },
  both: (n, H, { pcs, sw }) => pcs.map(p => ({ t: `${p} ↔ ${sw}`, ok: wired(n, p) })),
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

const CAM = /^cam/, SWS = /^(s\d|sg|sie)/;
const lineNo = w => w ? w.id : '214-3';
const MAP = {
  L11: {
    0: (n, H, c) => buy(c, 'cable', 'Kabel va rozetka', 'Devor rozetkasini sotib oling', has(n, /^roz2$/) || carries(c, /^roz2$/) || !!outOwned(n)),
    1: (n, H, c) => { const w = outOwned(n), held = carries(c, /^roz2$/); return [{ t: 'Asboblar qutisidan ombur va otvertkani oling' + KB('E'), ok: !!w || held || !needTools(n, ['pliers', 'screwdriver']) }, { t: "Do'kon stolidan rozetkani oling" + KB('E'), ok: !!w || held }, { t: "214-xonadagi sariq halqali qutiga qarab bosing" + KB('E'), ok: !!w }, { t: 'Qobiq, simlar, mexanizm, ramka va sinovni bajaring', ok: !!w }]; },
    2: (n, H) => { const w = outOwned(n), r = GEN.cable(n, H, { type: 'straight', a: 'PP215', b: 'SW2' }); r[1].t = `Bir uchini PP215 ning ${lineNo(w)} portiga ulang`; r[2].t = "Ikkinchi uchini SW2 ning bo'sh portiga ulang"; return r; },
    3: (n, H) => { const w = outOwned(n); return GEN.cable(n, H, { type: 'straight', a: 'PC1', b: w ? w.name : 'ROZ-214' }); }
  },
  L9: {
    0: (n, H, c) => buy(c, 'switch', 'Kommutatorlar', "Kommutatorni tanlab, «Sotib olish» ni bosing", has(n, SWS) || carries(c, SWS) || slots(n).some(s => s.r === 'cab114')),
    1: (n, H, c) => mount(n, c, SWS, "1-qavatga tushing, 114-xona shkafidagi yashil joyga qarab bosing" + KB('E'), slots(n, 'SW').find(s => s.r === 'cab114')),
    2: (n, H) => GEN.both(n, H, { pcs: ['PC11', 'PC12'], sw: cabSw(n) || 'SW1' }),
    3: (n, H) => GEN.cable(n, H, { type: 'cross', a: cabSw(n) || 'SW1', b: 'SW2' })
  },
  L10: {
    0: (n, H, c) => buy(c, 'cam', 'Videokuzatuv', "Kamerani tanlab, «Sotib olish» ni bosing", has(n, CAM) || carries(c, CAM) || !!myCamW(n)),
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
      return [...(got ? [{ t: 'PoE kommutator sotib olindi', ok: true }] : buy(c, 'switch', 'Kommutatorlar', 'TP-Link TL-SG105PP-M2 ni sotib oling', false)),
        ...(ready ? [{ t: "PoE kommutator shkafda mahkam", ok: true }] : mount(n, c, POE, '42U shkafga boring, yashil joyga qarab bosing' + KB('E'), s)),
        ...GEN.cable(n, H, { type: 'straight', a: name, b: 'SW2' })];
    },
    3: (n, H, c) => {
      const w = myCamW(n), cam = w ? w.name : 'CAM1', src = poeSw(n) || 'SW3', l = w && nic(n.byName(cam)).link, has = !!l, hold = !!H && H.type === 'straight', one = hold && H.A && H.A.dev.name === src;
      return [
        { t: 'Narvon kamera ostida tursin', ok: has || (!!w && (wl(n).lad || []).includes(w.id)) },
        { t: TAKE.straight, ok: has || hold },
        { t: `Bir uchini ${src} ning PoE portiga ulang`, ok: has || one },
        { t: 'Kabel bilan narvonga chiqing' + KB('E'), ok: has || (one && !!c.perch) },
        { t: `Ikkinchi uchini ${cam} ga ulang` + KB('E'), ok: has },
        { t: 'Kamera yondi: quvvat va aloqa bor', ok: has && isOn(n.byName(cam)) && n.linkUp(l) }];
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
  const f = (MAP[id] || {})[k]; if (f) return f(n, H, c); if (id === 'L1') return []; const m = ((ROUTE[id] || [])[k] || {}).m; return m ? GEN[m.kind](n, H, m) : [];
}
// do'kon oynasi ochilganda kerakli bo'lim o'zi tanlanadi
export const wantCat = (id, k, n) => id === 'L9' && k === 0 ? 'switch' : id === 'L11' && k === 0 ? 'cable' : id === 'L10' && k === 0 ? 'cam' : id === 'L10' && k === 2 && !poeSw(n) ? 'switch' : null;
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
