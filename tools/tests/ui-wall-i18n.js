// classroom.html?test&demo=1&i18n=collect: devor jihozlari va videokuzatuv oynalari ochilib, tarjimasiz matn yig'iladi. Til oxirida qaytariladi.
export default async function (lang = 'en') {
  const I = await import('/js/common/i18n.js'), o = window.__oxu, W = o.wall, L = o.lab215, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], w = ms => new Promise(r => setTimeout(r, ms)), was = I.LANG, st = ['lab.lang', 'netlab.lang'].map(k => [k, localStorage.getItem(k)]);
  $('#help').classList.remove('on'); I.setLang(lang); I.missing.clear(); const out = {}, snap = n => { out[n] = document.body.innerText.length; };
  const s = W.sp.get('h2a'), z = W.sp.get('214-1'), close = () => { $('#mod').classList.remove('on'); const x = $('.cv-x') || $('.bld-ov.on .bld-x'); x && x.click(); };
  const box = document.createElement('div'); document.body.append(box); const put = h => { box.append(Object.assign(document.createElement('p'), { innerHTML: h })); };
  for (const q of W.sp.values()) { put(q.it.hint(null)); put(q.it.hint({})); put(q.it.label); } put(W.lads ? '' : ''); for (const it of o.items) if (it.sub === 'lad') { put(it.hint(null)); put(it.label); }
  const X = o.LESSONS.find(l => l.id === 'L10'); put(X.title); put(X.intro); for (const q of X.steps) { put(q.t); put(q.ex); } await w(200); snap('hints'); box.remove();
  o.interact(z.it, 'B'); await w(150); close(); o.cableManager(); await w(150); close();
  if (s.w) { o.cctv.setup(s); await w(400); close(); } o.cctv.open(o.net.byName('Server0')); for (let k = 0; k < 4; k++) { $$('.cv-t button')[k].click(); await w(300); } close();
  L.openShop(); await w(100); for (const b of $$('.bld-cats button')) { b.click(); await w(80); } close();
  const z3 = [...W.sp.values()].find(q => q.sub === 'out' && !q.w); L.give('roz2'); L.giveTool('pliers'); if (!L.carrying) L.take(L.st.inv.find(x => x.pid === 'roz2')); W.mountOut(z3); await w(100); for (let k = 0; k < 40 && $('.bld-ov.on .wz'); k++) { const b = $('.wz .bld-hole:not(:disabled)') || $$('.bld-ov.on button').find(x => /tool box|ящик/i.test(x.textContent)); if (!b) break; b.click(); await w(40); } close(); if (z3.w) W.take(z3);
  await w(300); const miss = [...I.missing]; I.setLang(was); for (const [k, v] of st) v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return miss;
}
