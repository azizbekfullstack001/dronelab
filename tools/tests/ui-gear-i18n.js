// classroom.html?test&demo=1&i18n=collect: yangi oynalar (qurilmalar, port paneli, doska, xarita, kamera joyi) ochilib, tarjimasiz matn yig'iladi.
export default async function (lang = 'en') {
  for (let k = 0; k < 250 && !window.__oxu; k++) await new Promise(r => setTimeout(r, 100));
  const I = await import('/js/common/i18n.js'), o = window.__oxu, L = o.lab215, W = o.wall, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], w = ms => new Promise(r => setTimeout(r, ms)), was = I.LANG, st = ['lab.lang', 'netlab.lang'].map(k => [k, localStorage.getItem(k)]), real = o.renderer.render;
  const box = document.createElement('div'); document.body.append(box); const put = h => box.append(Object.assign(document.createElement('p'), { innerHTML: h })), close = () => { $('#mod').classList.remove('on'); }, out = {}; o.renderer.render = () => {};
  try {
    $('#help').classList.remove('on'); I.setLang(lang); I.missing.clear(); L.reset(); const C = (await import('/js/oxu/build.js')).CATALOG;
    // qurilmalar: maslahat, sozlash oynasi, portlar
    const G = o.gear; let n = 0; for (const p of C.filter(x => x.fit === 'free')) { put(`<b>${p.name}</b><i>${p.spec || ''}</i><u>${L.putOf(p)}</u>`); n++; } out.gear = n;
    L.give('laptop', true); await w(60); o.tp(-2.4, 0, 2.8); o.step(1 / 30); put(G.spot.hint()); L.putBack(); await w(60);
    o.cableChooser(); await w(150); close(); { const g = o.items.find(i => i.dev && i.dev.name === 'PC1'); o.portsDialog(g); await w(100); close(); }
    for (const d of ['PC1', 'SW1', 'R1', 'Server0'].map(x => o.net.byName(x)).filter(Boolean)) { o.openWin(d); await w(80); const x = [...o.DW.wins.values()].pop(); if (x) for (const t of x.el.querySelectorAll('.dwin-tabs button')) { t.click(); await w(40); } o.DW.closeWin(x); }
    { const r = o.items.find(i => i.kind === 'rack' && i.devs && i.devs.length); if (r) o.consoleChooser(r); } await w(80); close();
    // doska
    const B = o.boards; if (B.open) { B.open('sb-214'); await w(500); for (const b of $$('.bd-ov button')) if (/Shakllar|Tarmoq|Fon|Rang|Qalinlik|Vazifa/.test(b.title + b.textContent + (b.getAttribute('aria-label') || ''))) { b.click(); await w(80); } const x = $('.bd-ov .bd-x, .bd-ov [aria-label]'); if (B.close) B.close(); await w(300); }
    // xarita
    o.map3.open(); await w(900); for (const b of $$('#map3 .m3-tb button, #map3 .m3-s button').slice(0, 12)) { b.click(); await w(90); } o.map3.close(); await w(200);
    // kamera joyi
    L.give('cambullet'); L.take(L.st.inv.find(x => x.pid === 'cambullet')); for (const [x, z] of [[-6, -7], [-7, 2.5]]) { o.tp(x, 0, z); o.view(Math.PI, 0.3); for (let k = 0; k < 8; k++) o.step(1 / 30); put(W.any.hint()); } o.tp(-6, 0, -7); for (let k = 0; k < 8; k++) o.step(1 / 30); W.any.onInteract('E'); await w(120); close(); const m = W.W.marks[0]; if (m) { put(W.sp.get(m.id).it.hint()); } L.putBack(); for (let k = 0; k < 8; k++) o.step(1 / 30); await w(100);
    out.missing = [...I.missing]; return out;
  } finally { o.renderer.render = real; box.remove(); L.reset(); I.setLang(was); for (const [k, v] of st) v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); }
}
