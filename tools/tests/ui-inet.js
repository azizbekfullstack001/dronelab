// L11 «Rozetka va internet» mashg'uloti boshidan oxirigacha: xarid, montaj oynasi, patch-kord, kompyuter, DHCP, ping, sayt
const w = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
export default async function () {
  const o = window.__oxu, n = o.net, L = o.lab215, bad = [], log = [], done = () => n.extra.lesson.done.length, until = async (f, ms = 9000) => { const t = performance.now(); while (performance.now() - t < ms) { if (f()) return true; await w(60); } return false; }, step = async (k, name) => { const ok = await until(() => done() > k); log.push(name + (ok ? '' : ' XATO')); if (!ok) bad.push(name); };
  $('#help')?.classList.remove('on'); for (const x of [...(n.extra.wall.items || [])]) if (x.pid === 'roz2' && !x.s) o.wall.take(o.wall.sp.get(x.id)); L.st.inv = L.st.inv.filter(i => i.pid !== 'roz2'); o.startLesson('L11', false); await w(300);
  L.give('roz2'); await step(0, 'xarid'); for (const t of ['pliers', 'screwdriver']) L.giveTool(t);
  L.take(L.st.inv.find(x => x.pid === 'roz2')); const s = o.wall.sp.get('214-3'); o.tp(s.it.stand.x, 0, s.it.stand.z); await w(200); o.wall.mountOut(s); await w(200);
  const holes = async () => { for (let i = 0; i < 12; i++) { const h = $$('.wz .bld-hole:not(:disabled)')[0]; if (!h) break; h.click(); await w(30); } };
  if (!$('.wz')) bad.push('montaj oynasi ochilmadi'); await holes(); if ($$('.wz-pile button').length !== 8) bad.push('8 sim yo\'q: ' + $$('.wz-pile button').length);
  $$('.wz-pile button')[0].click(); await w(30); if (!$('.wz-no')) bad.push("noto'g'ri simda ogohlantirish yo'q");
  const NM = ["Oq-to'q sariq", "To'q sariq", 'Oq-yashil', "Ko'k", "Oq-ko'k", 'Yashil', 'Oq-jigarrang', 'Jigarrang']; for (const m of NM) { const b = $$('.wz-pile button').find(q => q.textContent.trim() === m); if (!b) { bad.push('sim: ' + m); break; } b.click(); await w(20); } $('.wz-w .bld-btn')?.click(); await w(60); await holes(); await holes(); if (!$('.wz-tst')) bad.push('tester chiqmadi'); await until(() => $('.wz-w .bld-btn') && !$('.wz-w .bld-btn').disabled, 5000); $('.wz-w .bld-btn')?.click();
  await step(1, 'montaj'); const out = n.byName(s.w && s.w.name || ''), pp = n.byName('PP215'), sw = n.byName('SW2'); if (!out) return { bad, log };
  o.takeCable('straight'); o.plugPort(pp.ifaces.get('214-3')); o.plugPort([...sw.ifaces.values()].find(p => !p.link && p.kind !== 'fiber')); await step(2, 'patch-kord');
  o.takeCable('straight'); o.plugPort(n.byName('PC1').ifaces.get('FastEthernet0')); o.plugPort([...out.ifaces.values()][0]); await step(3, 'PC1');
  s.it.onInteract('B'); await w(100); if (!$('#mod.on .ch-n')) bad.push('liniya sxemasi yo\'q'); await step(4, 'liniya'); $('#modX').click();
  const pc = o.items.find(i => i.dev && i.dev.name === 'PC1'); pc.dev.dhcp = true; await step(5, 'DHCP'); log.push(pc.dev.ifaces.get('FastEthernet0').ip + ' gw ' + pc.dev.gateway + ' dns ' + pc.dev.dns);
  const { ping, httpGet } = await import('/js/net/engine.js'); pc.cmd.exec('ping 8.8.8.8'); await step(6, 'ping 8.8.8.8');
  o.useComputer(pc, 'web'); await until(() => $('#os.on .wb'), 12000); if (!$('#os.on .wb')) bad.push('brauzer ochilmadi'); $('.wb-bar .pri')?.click(); await step(7, 'sayt'); await w(300); log.push($('.wb-hero h1')?.textContent || 'sahifa yo\'q');
  return { bad, log };
}
