// Brauzerda (classroom.html?test): butun bino tarmog'i — har xonaga switch (qo'lda olib borib, devor shkafiga o'rnatib),
// xonadan xonaga (bir qavatda) va qavatdan qavatga kabellar, so'ng barcha xonalar orasida ping.
// Konsol: await (await import('/tools/tests/ui-network3d.js')).default()
export default async function () {
  for (let k = 0; k < 250 && !window.__oxu; k++) await new Promise(r => setTimeout(r, 100));
  const o = window.__oxu, L = o.lab215, net = o.net, bad = []; let ok = 0; const ck = (t, v) => { if (v) ok++; else bad.push(t); }, tick = () => new Promise(r => setTimeout(r, 0)), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const { nic, ping, port } = await import('/js/net/engine.js');
  $('#help').classList.remove('on'); if ($('#mis').style.display !== 'none') $('#misX').click(); const item = id => o.items.find(i => i.id === id), key = c => { document.body.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })); document.body.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true })); };
  const until = async (f, sec = 60) => { for (let k = 0; k < sec * 30; k++) { if (f()) return true; o.step(1 / 30); if (k % 10 === 0) await tick(); } return !!f(); }, run = s => until(() => false, s);
  const go = async id => { const it = item(id); let d = null; o.walkTo(it.stand).then(r => { d = r; }); await until(() => d !== null, 120); ck(id + ' ga yurib borildi', d && Math.abs(o.P.position.y - it.stand.y) < 0.05); const e = o.avatar.eyeWorld(); o.view(Math.atan2(-(it.center.x - e.x), -(it.center.z - e.z)), -0.05); await run(0.3); };
  const title = () => $('.bld-ov.on') ? $('.bld-h h3').textContent : '', btn = t => $$('.bld-ov.on button').find(b => b.textContent.trim().startsWith(t) && !b.disabled);
  if (!$('#bCam').textContent.includes('1-')) $('#bCam').click(); L.reset(); await run(0.2);
  for (const t of ['screwdriver', 'drill', 'pliers', 'clamp', 'crimper']) L.giveTool(t); L.st.cash = 99999;
  // 2-qavat asosi: 214 (SW1, PC2) ↔ 215 (SW2, Server0) — boshqa mashg'ulotlardan qolgan holatdan qat'i nazar
  const P = (d, n) => n ? port(net.byName(d), n) : nic(net.byName(d)), wire = (a, ap, b, bp) => { const pa = P(a, ap), pb = P(b, bp); for (const p of [pa, pb]) if (p.link) net.unlink(p.link); o.takeCable(net.correctCable(pa, pb), 'cat6'); o.plugPort(pa); o.plugPort(pb); return pa.link; };
  const ip = (n, a) => { const d = net.byName(n); Object.assign(nic(d), { ip: a, mask: '255.255.255.0' }); d.gateway = ''; };
  wire('SW1', 'GigabitEthernet0/1', 'SW2', 'GigabitEthernet0/2'); wire('PC2', '', 'SW1', 'FastEthernet0/2'); wire('Server0', '', 'SW2', 'FastEthernet0/2');
  ip('PC2', '192.168.10.12'); ip('Server0', '192.168.10.10');
  // 1. har xonaga switch: do'kondan olib, qo'lda olib borib, devor shkafiga o'rnatish
  const SW = {};
  for (const cab of ['cab114', 'cab115', 'cab314', 'cab315']) {
    await go('shop'); key('KeyE'); if (title() !== "Do'kon") btn('Yana xarid qilish').click(); $$('.bld-cats button').find(b => b.textContent.trim() === 'Kommutatorlar').click();
    $$('.bld-item').find(x => x.querySelector('b').textContent.startsWith('Cisco Catalyst 2960')).querySelector('button').click(); $('.bld-x').click(); await run(0.1);
    key('KeyE'); const b = btn('Ochish va olish') || btn("Qo'lga olish"); b && b.click(); ck(cab + ': switch qo\'lda', L.carrying && L.carrying.id === 's2960');
    await go(cab); ck(cab + ': yashil joy', L.aimU() > 0); const s0 = L.st.slots.length; key('KeyE'); ck(cab + ': shkafga kirdi', await until(() => L.st.slots.length === s0 + 1, 15));
    for (let k = 0; k < 30 && title().includes('mahkamlash'); k++) { const c = $('.bld-hole:not(:disabled)') || $('.bld-clamp'); if (!c) break; c.click(); }
    const s = L.st.slots[L.st.slots.length - 1]; ck(cab + ': mahkamlandi', s && s.secured && s.r === cab); if (title()) $('.bld-x').click(); SW[cab] = net.byName(s.name);
    ck(cab + ': yorliqda switch nomi', (() => { const it = item(cab); return it.hint(false).includes(s.name); })());
  }
  // 2. kompyuterlar o'z xonasidagi switchga
  const pcs = [['PC11', 'cab114', 1, '192.168.10.111'], ['PC12', 'cab114', 2, '192.168.10.112'], ['B1', 'cab115', 1, '192.168.10.151'], ['PC31', 'cab314', 1, '192.168.10.131'], ['K1', 'cab315', 1, '192.168.10.171']];
  for (const [pc, cab, n, a] of pcs) { const p = nic(net.byName(pc)); if (p.link) net.unlink(p.link); o.takeCable('straight', 'cat6'); o.plugPort(p); o.plugPort(port(SW[cab], `FastEthernet0/${n}`)); ck(`${pc} ↔ ${cab}`, p.link && net.cableOk(p.link)); ip(pc, a); }
  // 3. xonadan xonaga (bir qavat) va qavatdan qavatga (kabel lotogi orqali)
  const boosted = [], sw = (cab, n) => port(SW[cab], n), link = (pa, pb, what) => { for (const p of [pa, pb]) if (p.link) net.unlink(p.link); o.takeCable(net.correctCable(pa, pb), 'cat6'); o.plugPort(pa); o.plugPort(pb); if ($('#mod.on') && /juda uzun/.test($('#modT').textContent)) { $('#modB .cbtn').click(); boosted.push(what); } const l = pa.link; ck(what, l && net.cableOk(l)); return l; };
  // kuchaytirgich qo'yilgan bo'lsa kabel ikki bo'lak: ikkalasi birga o'lchanadi
  const parts = l => { const out = [l]; for (const e of [l.a, l.b]) if (/^KSW/.test(e.dev.name)) for (const p of e.dev.ifaces.values()) if (p.link && p.link !== l) out.push(p.link); return out; };
  const ys = L0 => parts(L0).flatMap(l => { const c = o.cables.get(l); return c && c.curve ? c.curve.getSpacedPoints(120).map(p => p.y) : []; });
  const l1 = link(sw('cab115', 'GigabitEthernet0/1'), sw('cab114', 'FastEthernet0/24'), '115 ↔ 114 (1-qavat, xonadan xonaga)');
  const l2 = link(sw('cab315', 'GigabitEthernet0/1'), sw('cab314', 'FastEthernet0/24'), '315 ↔ 314 (3-qavat, xonadan xonaga)');
  const l3 = link(sw('cab114', 'GigabitEthernet0/1'), port(net.byName('SW2'), 'FastEthernet0/20'), '114 ↔ 215 (1 → 2-qavat)');
  const l4 = link(sw('cab314', 'GigabitEthernet0/1'), port(net.byName('SW2'), 'FastEthernet0/21'), '314 ↔ 215 (3 → 2-qavat)');
  const l5 = link(sw('cab114', 'GigabitEthernet0/2'), sw('cab314', 'GigabitEthernet0/2'), '114 ↔ 314 (1 → 3-qavat, zaxira)');
  for (const [l, nm, cross] of [[l1, '115↔114', 0], [l2, '315↔314', 0], [l3, '114↔215', 1], [l4, '314↔215', 1], [l5, '114↔314', 1]]) { const y = ys(l); ck(nm + ': kabel 3D chizildi', y.length > 0); if (!y.length) continue; const span = Math.max(...y) - Math.min(...y); ck(`${nm}: kabel ${cross ? 'qavatlar orasidan o\'tadi' : 'o\'z qavatida'} (${Math.min(...y).toFixed(1)}…${Math.max(...y).toFixed(1)} m)`, cross ? span > 3 : span < 2.2); }
  // 4. STP: yangi portlar forwarding ga o'tguncha
  await run(45);
  const tries = [['PC11', '192.168.10.151', '114 → 115 (bir qavat)'], ['PC11', '192.168.10.131', '114 → 314 (1 → 3)'], ['B1', '192.168.10.171', '115 → 315 (1 → 3)'], ['K1', '192.168.10.12', '315 → 214 (3 → 2)'], ['PC12', '192.168.10.10', '114 → Server0 (1 → 215)'], ['PC31', '192.168.10.10', '314 → Server0 (3 → 215)'], ['PC2', '192.168.10.111', '214 → 114 (2 → 1)']];
  const res = {};
  for (const [from, to, nm] of tries) { let r = null; ping(net.byName(from), to, { count: 3, onDone: x => { r = x; } }); await until(() => r, 30); const okk = r && r.filter(x => x.type === 'reply').length; res[nm] = `${okk}/3`; ck('ping ' + nm, okk >= 2); }
  // 5. zaxira kabel uzilsa ham tarmoq ishlaydi (STP qayta quradi)
  net.unlink(l3); o.cables.get(l3) && o.cables.get(l3).dispose(); await run(50); let r2 = null; ping(net.byName('PC11'), '192.168.10.10', { count: 3, onDone: x => { r2 = x; } }); await until(() => r2, 30);
  const k2 = r2 && r2.filter(x => x.type === 'reply').length; res['114 → Server0 (114↔215 uzilgan, 314 orqali)'] = `${k2}/3`; ck('zaxira yo\'l ishlaydi', k2 >= 2);
  return { ok, bad, res, boosted };
}
