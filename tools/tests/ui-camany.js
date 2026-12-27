// classroom.html?test&demo=1: kamerani istalgan devorga o'rnatish — yashil joy, narvonni keltirish, o'rnatish, kabel, yechish, saqlash.
export default async function () {
  for (let k = 0; k < 250 && !window.__oxu; k++) await new Promise(r => setTimeout(r, 100));
  const o = window.__oxu, L = o.lab215, W = o.wall, bad = []; let ok = 0; const $ = s => document.querySelector(s), ck = (t, v) => { if (v) ok++; else bad.push(t); }, tick = () => new Promise(r => setTimeout(r, 0)), wait = ms => new Promise(r => setTimeout(r, ms));
  const real = o.renderer.render, until = async (f, sec = 30) => { for (let k = 0; k < sec * 30; k++) { if (f()) return true; o.step(1 / 30); if (k % 10 === 0) await tick(); } return !!f(); }, run = s => until(() => false, s), key = c => { for (const t of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true })); };
  o.renderer.render = () => {};
  const FH = 3.6, stand = async (x, L2, z, dx, dz) => { o.tp(x, L2 * FH, z); o.view(Math.atan2(-dx, -dz), 0.12); await run(0.5); };
  try {
    $('#help').classList.remove('on'); if (!$('#bCam').textContent.includes('1-')) $('#bCam').click(); if (W.perch) { W.climbDown(); await run(1.5); }
    for (const s of [...W.sp.values()]) if (s.sub === 'cam' && s.w && !s.w.s) W.take(s); L.reset(); W.W.lad = W.W.lad.map(() => 'home'); W.W.marks = []; W.load(); for (const t of ['pliers', 'drill', 'screwdriver']) L.giveTool(t); await run(0.4);
    const cam = pid => L.st.inv.find(x => x.pid === pid), S0 = W.sp.size;
    // qo'lda kamera yo'q: taklif chiqmaydi
    await stand(-8, 0, -5.6, 0, -1); ck("qo'l bo'sh: taklif yo'q", o.near !== W.any);
    L.give('cambullet'); L.take(cam('cambullet')); const seen = {};
    // har qavat va xonada devorlar: nechta joyda bo'ladi
    for (const lv of [-1, 0, 1]) for (const [x, z, dx, dz, n] of [[-8, -6.2, 0, -1, "yo'lak shimol"], [-3, -5.7, 0, 1, "yo'lak janub"], [-10, 2, 1, 0, 'xona'], [-7, 2.5, 0, 1, 'xona deraza'], [-9.5, 0.5, -1, 0, "xona g'arb"], [6, 1, 1, 0, 'xona sharq']]) { await stand(x, lv, z, dx, dz); seen[`${lv} ${n}`] = W.any.at ? 'ok' : (W.any.hint().replace(/<[^>]+>/g, '').slice(0, 60)); }
    // yo'lakda belgilash
    let put = null; for (const x of [-8, -7.4, -6.8, -6.2, -9, -4.4, -2.6, 0.4, 3.4]) { await stand(x, 0, -5.6, 0, 1); if (W.any.at && o.near === W.any) { put = x; break; } } ck("yo'lakda joy topildi", put != null); if (put == null) return { ok, bad, seen };
    ck('maslahat: ' + $('#hint').textContent, /Yangi kamera joyi/.test($('#hint').textContent)); const ghost = o.scene.getObjectByName('camGhost'); ck("yashil nusxa ko'rindi", ghost.visible);
    key('KeyE'); await run(0.2); ck('narvon oynasi', $('#mod.on') && !!$('#mod [data-k=here]')); const id = W.W.marks[0] && W.W.marks[0].id, s = W.sp.get(id); ck('belgi yaratildi', !!s); $('#mod [data-k=here]').click(); await run(0.3); ck('narvon keldi', W.W.lad.includes(id)); ck('kamera qo\'lda', !!L.carrying);
    const it = s.it; let d = null; o.walkTo(it.stand).then(r => { d = r; }); await until(() => d !== null, 30); ck('narvon oldiga bordi', d === true); { const e = o.avatar.eyeWorld(), a = it.center.x - e.x, b = it.center.z - e.z; o.view(Math.atan2(-a, -b), Math.atan2(it.center.y - e.y, Math.hypot(a, b))); } await run(0.4); ck('tanlandi: ' + (o.near && o.near.id), o.near === it);
    key('KeyE'); ck('chiqdi', await until(() => W.perch, 12)); await run(0.3); key('KeyE'); await wait(900); ck('3D sahna', !!$('.cm-ov'));
    const kd = () => document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true })); for (let k = 0; k < 1200 && $('.cm-ov'); k++) { if (!$('.cm-ov').classList.contains('down')) kd(); await wait(25); } document.body.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true })); ck("o'rnatildi", !!s.w && !L.carrying); if (!s.w) return { ok, bad, seen };
    ck('joyi saqlandi', Array.isArray(s.w.at) && !W.W.marks.length); W.climbDown(); await until(() => !W.perch && !o.busy, 6); await run(0.4);
    // kabel: PoE kommutator bilan
    const nm = s.w.name, dv = o.net.byName(nm); ck('qurilma bor', !!dv); let pw = o.net.byName('PoET'); if (!pw) pw = o.net.add('switch', 100, 100, 'PoET', '3560-24PS'); const free = [...o.net.byName('SW2').ifaces.values()].find(p => !p.link && /Fast|Gig/.test(p.name)), eth = [...dv.ifaces.values()][0], l = o.net.connect(free, eth, 'straight'); o.sync ? o.sync() : 0; await run(0.6); const cb = o.cables && o.cables.get(l); ck('kabel devordan ketdi', !cb || (cb.segs && cb.segs.length > 1)); if (l) o.net.unlink(l); if (pw) o.net.remove(pw); await run(0.3);
    // qayta yuklash: joy va kamera saqlanadi
    W.load(); await run(0.2); const s2 = W.sp.get(id); ck('qayta yuklashda joyida', !!(s2 && s2.w && s2.w.name === nm && s2.cam)); ck('PTZ/sozlash nishoni', !!s2.it.pickM);
    // buzuq yozuv qabul qilinmaydi
    W.W.marks = [{ id: 'u900', at: [0, 1e9, 2.74, 0, 1, 0] }, { id: 'x', at: [0, 0, 0, 0, 1, 0] }, { id: 'u901', at: [0, NaN, 1, 1, 0, 1] }, null]; W.load(); ck('buzuq belgilar tashlandi', W.W.marks.length === 0 && !W.sp.has('u900'));
    // yechish, narvonni olish — belgi yo'qoladi
    W.take(W.sp.get(id)); await run(0.2); ck('kamera stolga qaytdi', !!cam('cambullet')); W.grab(W.W.lad.indexOf(id)); await run(0.3); ck("bo'sh belgi yo'qoldi", !W.sp.has(id) && W.W.marks.length === 0);
    // narvon bilan qo'yish: narvon qo'lda, devorga E
    await stand(put, 0, -5.6, 0, 1); await run(0.3); ck('narvon bilan taklif', o.near === W.any && /Narvonni qo'yish/.test($('#hint').textContent)); key('KeyE'); await run(0.3); ck("narvon tanlangan joyga qo'yildi", W.inHand() < 0 && W.W.marks.length === 1); const m = W.sp.get(W.W.marks[0].id); W.grab(W.W.lad.indexOf(m.id)); W.putBack(); await run(0.5); ck('hammasi tozalandi', W.sp.size === S0 && !W.W.marks.length);
    // kamera qo'lda belgilab, stolga qaytarilsa belgi yo'qoladi
    L.take(cam('cambullet')); await stand(put, 0, -5.6, 0, 1); key('KeyE'); await run(0.2); const x = $('#mod .x, #mod [aria-label="Yopish"]'); if (x) x.click(); else $('#mod').classList.remove('on'); await run(0.2); L.putBack(); await run(0.4); ck("qo'yilmagan belgi o'chdi", W.sp.size === S0);
    return { ok, bad, seen };
  } finally { o.renderer.render = real; L.reset(); W.W.lad = W.W.lad.map(() => 'home'); W.load(); }
}
