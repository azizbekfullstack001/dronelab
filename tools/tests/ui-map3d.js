// Brauzerda (classroom.html?test&demo=1): 3D bino xaritasi — ochilishi, xona/jihoz ro'yxati, marshrut, qidiruv, filtr, yopilganda tozalanishi, telefon joylashuvi.
// Konsol: await (await import('/tools/tests/ui-map3d.js')).default()
export default async function () {
  const o = window.__oxu, M = o.map3, bad = [], ok = (c, m) => { if (!c) bad.push(m); }, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], nap = ms => new Promise(r => setTimeout(r, ms)), home = o.P.position.clone();
  const key = c => document.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c === 'Escape' ? 'Escape' : c.slice(-1).toLowerCase(), bubbles: true }));
  const out = {}; if (M.isOpen) M.close(); o.gps.route.clear(); if ($('#mod.on')) $('#mod .x').click(); if (document.activeElement) document.activeElement.blur();
  // ochish yo'llari: radar va M tugmasi
  $('#radar').click(); ok(M.isOpen, 'radar bosilganda ochilmadi'); key('Escape'); ok(!M.isOpen, 'Esc yopmadi'); if (document.activeElement) document.activeElement.blur(); key('KeyM'); ok(M.isOpen, 'M tugmasi ochmadi'); if (!M.isOpen) M.open();
  const rooms = M.labels.filter(l => l.room && l.room.no).map(l => l.room), its = M.labels.filter(l => l.it).map(l => l.it); out.rooms = rooms.length; out.items = its.length;
  ok(rooms.length === 7, `xonalar ${rooms.length}`); for (const L of [-1, 0, 1]) { const k = rooms.filter(r => r.L === L).map(r => r.kind).sort().join(); ok(k === (L ? 'class,office' : 'class,office,server'), `${L + 2}-qavat: ${k}`); }
  // har bir jihoz bitta xonada, yorlig'idagi raqam xonasiga mos
  for (const i of its) { const r = M.roomOf(i); ok(r, `${i.id}: xonasi yo'q`); const n = /^(\d{3})/.exec(i.label || ''); if (r && n && n[1] !== r.no) bad.push(`${i.id} (${i.label}) xaritada ${r.no} da`); }
  // hamma xona va jihozga marshrut
  let far = 0; for (const s of [...rooms.map(room => ({ room })), ...its.map(it => ({ it }))]) {
    const n = s.room ? s.room.no : s.it.id; M.pick(s); const b = $('.m3-go'); ok(b && !b.disabled, `${n}: marshrut yo'q`); ok($$('.m3-v').length >= 4, `${n}: ma'lumot kam`); ok(!/undefined|null|NaN/.test($('.m3-b').innerText), `${n}: buzilgan yozuv`);
    if (b && !b.disabled) { b.click(); ok(o.gps.route.get(), `${n}: marshrut qo'yilmadi`); far = Math.max(far, M.wayLen); }
  }
  out.engUzun = Math.round(far);
  // marshrut asosiy sahnada ham ko'rinadi, yetib borganda o'chadi
  o.gps.route.clear(); M.pick({ room: rooms.find(r => r.no === '315') }); $('.m3-go').click(); M.close(); await nap(60); for (let i = 0; i < 40; i++) o.step(0.05); ok(o.gps.target && o.gps.target.user, "yo'l ko'rsatkich marshrutni ko'rsatmadi"); ok(/315/.test(document.body.innerText), "yo'l ko'rsatkichda 315 yozuvi yo'q");
  const g = o.gps.route.get(); if (g) { o.tp(g.stand.x, g.stand.y, g.stand.z); for (let i = 0; i < 40; i++) o.step(0.05); ok(!o.gps.route.get(), "yetib borganda marshrut o'chmadi"); } o.tp(home.x, home.y, home.z); o.step(0.05);
  // qidiruv va filtr
  M.open(); const q = $('.m3-n input'), find = s => { q.value = s; q.dispatchEvent(new Event('input')); return $$('.m3-i').length; };
  out.qidiruv = { PC1: find('PC1'), SW1: find('SW1'), kafedra: find('kafedra'), yoq: find('zzzz') }; ok(out.qidiruv.PC1 >= 1 && out.qidiruv.SW1 >= 1 && !out.qidiruv.yoq && $('.m3-e'), 'qidiruv'); find('<b id=inj>x</b>'); ok(!$('#inj'), 'qidiruvda HTML ishladi'); find('');
  M.setMode(0); const n0 = $$('.m3-i').length; $('.m3-k button').click(); await nap(80); ok($$('.m3-i').length < n0, 'filtr ishlamadi'); M.tick(0.016); ok(!M.labels.some(l => l.k === 'pc' && l.e.style.display !== 'none'), 'filtr belgini yashirmadi'); $('.m3-k button').click();
  // qavat almashtirish
  for (const m of [1, -1, 0]) { M.setMode(m); for (let i = 0; i < 90; i++) M.tick(0.05); const v = M.labels.filter(l => l.room && l.room.no && l.e.style.display !== 'none').map(l => l.room.L); ok(v.length && v.every(L => L === m), `${m + 2}-qavat: yozuvlar ${v}`); }
  // joylashuv: hech narsa ekrandan chiqmaydi, telefonda tugmalar yetarlicha katta
  ok($('#map3').scrollWidth <= innerWidth + 1, 'yonga surilib ketgan'); if (innerWidth < 760) for (const b of $$('.m3-t button, .m3-z button, .m3-k button')) { const r = b.getBoundingClientRect(); if (r.height < 36) bad.push(`kichik tugma ${b.innerText || b.ariaLabel} ${Math.round(r.height)}`); }
  M.close(); ok(!$('#map3') && !document.body.classList.contains('map3-on'), 'yopilmadi');
  // ko'p marta ochib-yopish: asosiy sahnaning WebGL konteksti yo'qolmaydi
  let lost = 0; const on = () => lost++, cv = o.renderer.domElement; cv.addEventListener('webglcontextlost', on); for (let i = 0; i < 20; i++) { M.open(); await nap(30); M.close(); } await nap(200); cv.removeEventListener('webglcontextlost', on); ok(!lost && !o.renderer.getContext().isContextLost(), "asosiy sahna konteksti yo'qoldi");
  return { ...out, ekran: innerWidth + 'x' + innerHeight, bad };
}
