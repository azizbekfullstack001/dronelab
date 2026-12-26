// Brauzerda (classroom.html?test): qavatlararo tarmoq — 215-xonada switch sotib olinadi, qo'lda 1-qavatga (114) va 3-qavatga (314)
// olib borib devor shkafiga o'rnatiladi, kompyuterlar ulanadi, uplink kabeli zinapoya orqali 215-xonadagi SW2 ga tortiladi va ping.
// Konsol: await (await import('/tools/tests/ui-floors.js')).default()
export default async function () {
  for (let k = 0; k < 250 && !window.__oxu; k++) await new Promise(r => setTimeout(r, 100));
  const o = window.__oxu, L = o.lab215, bad = []; let ok = 0; const ck = (t, v) => { if (v) ok++; else bad.push(t); }, tick = () => new Promise(r => setTimeout(r, 0)), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const { nic, ping, port } = await import('/js/net/engine.js');
  $('#help').classList.remove('on'); if ($('#mis').style.display !== 'none') $('#misX').click(); const item = id => o.items.find(i => i.id === id), key = c => { document.body.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })); document.body.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true })); };
  const until = async (f, sec = 60) => { for (let k = 0; k < sec * 30; k++) { if (f()) return true; o.step(1 / 30); if (k % 10 === 0) await tick(); } return !!f(); }, run = s => until(() => false, s);
  const go = async id => { const it = item(id); let d = null; o.walkTo(it.stand).then(r => { d = r; }); await until(() => d !== null, 90); ck(id + ' ga yurib borildi', d && Math.abs(o.P.position.y - it.stand.y) < 0.05); const e = o.avatar.eyeWorld(); o.view(Math.atan2(-(it.center.x - e.x), -(it.center.z - e.z)), -0.05); await run(0.3); };
  const title = () => $('.bld-ov.on') ? $('.bld-h h3').textContent : '', btn = t => $$('.bld-ov.on button').find(b => b.textContent.trim().startsWith(t) && !b.disabled);
  if (!$('#bCam').textContent.includes('1-')) $('#bCam').click(); L.reset(); await run(0.2);
  for (const t of ['screwdriver', 'drill', 'pliers', 'clamp', 'crimper']) L.giveTool(t); L.st.cash = 99999;
  // qurilmalarni tozalash: bu test ulagan kabellar va IP lar qaytadan
  for (const n of ['PC11', 'PC31']) { const d = o.net.byName(n), p = nic(d); if (p.link) o.net.unlink(p.link); Object.assign(p, { ip: '', mask: '' }); }
  const SW2 = o.net.byName('SW2'); for (const n of ['FastEthernet0/20', 'FastEthernet0/21']) { const p = port(SW2, n); if (p.link) o.net.unlink(p.link); }
  // 1. ikkita switch: biri pastga (114), biri yuqoriga (314)
  const placed = {};
  for (const [cab, floorY] of [['cab114', -3.6], ['cab314', 3.6]]) {
    await go('shop'); key('KeyE'); if (title() !== "Do'kon") btn('Yana xarid qilish').click(); $$('.bld-cats button').find(b => b.textContent.trim() === 'Kommutatorlar').click();
    $$('.bld-item').find(x => x.querySelector('b').textContent.startsWith('Cisco Catalyst 2960')).querySelector('button').click(); $('.bld-x').click(); await run(0.1);
    key('KeyE'); const b = btn('Ochish va olish') || btn("Qo'lga olish"); ck('quti ochildi ' + cab, b); b && b.click(); ck('switch qo\'lda ' + cab, L.carrying && L.carrying.id === 's2960');
    await go(cab); ck('qurilma bilan ' + (floorY < 0 ? 'pastga tushdi' : 'yuqoriga chiqdi'), L.carrying && Math.abs(o.P.position.y - floorY) < 0.05);
    ck(cab + ': yashil joy', L.aimU() > 0 && /Yashil joyga/.test($('#hint').innerText));
    const s0 = L.st.slots.length; key('KeyE'); ck(cab + ': shkafga kirdi', await until(() => L.st.slots.length === s0 + 1, 15) && title().includes('mahkamlash'));
    for (let k = 0; k < 30 && title().includes('mahkamlash'); k++) { const c = $('.bld-hole:not(:disabled)') || $('.bld-clamp'); if (!c) break; c.click(); }
    const s = L.st.slots[L.st.slots.length - 1]; ck(cab + ': mahkamlandi', s && s.secured && s.r === cab); if (!s) return { ok, bad, joy: o.P.position.toArray().map(v => +v.toFixed(2)), near: o.near && o.near.id, eshik: o.nearDoor && o.nearDoor.id }; if (title()) $('.bld-x').click();
    const d = o.net.byName(s.name); ck(cab + ': switch yoqildi', d && d.power !== false && item(cab).devs.includes(s.name)); placed[cab] = d;
    // devor shkafiga server sig'maydi
  }
  // 2. kompyuter ↔ o'z qavatidagi switch; switch ↔ SW2 (215-xona) — kabel qo'lda zinapoya orqali
  const pcLink = (pc, sw) => { o.takeCable('straight', 'cat6'); o.plugPort(nic(o.net.byName(pc))); o.plugPort(port(sw, 'FastEthernet0/1')); const l = nic(o.net.byName(pc)).link; ck(pc + ' ulandi', l && o.net.cableOk(l)); };
  pcLink('PC11', placed.cab114); pcLink('PC31', placed.cab314);
  for (const [cab, sp] of [['cab114', 'FastEthernet0/20'], ['cab314', 'FastEthernet0/21']]) {
    await go(cab); o.takeCable('cross', 'cat6'); o.plugPort(port(placed[cab], 'GigabitEthernet0/1')); ck(cab + ': kabelning 1-uchi', o.H && o.H.A);
    await go('rack2'); const tr = o.H && o.H.trail || []; ck(cab + ': iz zinapoyadan o\'tdi', tr.some(q => q[2] && Math.abs(q[2]) > 0.3 && Math.abs(q[2]) < 3.3));
    o.plugPort(port(SW2, sp)); if ($('#mod.on') && /juda uzun/.test($('#modT').textContent)) $('#modB .cbtn').click();      // 100 m dan uzun: kuchaytirgich qo'yiladi
    const l = port(SW2, sp).link; ck(cab + ': uplink SW2 ga', l && o.net.cableOk(l));
    const c = o.cables.get(l); ck(cab + ': kabel 3D chizildi', c && c.curve); if (c && c.curve) { const ys = c.curve.getSpacedPoints(80).map(p => p.y); ck(cab + ': kabel ikki qavat orasida', Math.min(...ys) < -3 || Math.max(...ys) > 3); }
  }
  // 3. IP va ping: 1-qavat (PC11) → 3-qavat (PC31) — uchta switch orqali
  Object.assign(nic(o.net.byName('PC11')), { ip: '192.168.10.111', mask: '255.255.255.0' }); Object.assign(nic(o.net.byName('PC31')), { ip: '192.168.10.131', mask: '255.255.255.0' });
  await run(40);          // STP: yangi portlar listening → forwarding
  let res = null; ping(o.net.byName('PC11'), '192.168.10.131', { count: 3, onDone: r => { res = r; } }); await until(() => res, 30);
  ck('PC11 (1-qavat) → PC31 (3-qavat) ping', res && res.some(r => r.type === 'reply'));
  // 4. saqlash va qayta yuklash uchun: shkaf joyi saqlandi
  ck('shkaf joyi saqlanadi', o.net.extra.build.slots.some(s => s.r === 'cab114') && o.net.extra.build.slots.some(s => s.r === 'cab314'));
  return { ok, bad, ping: res && res.map(r => r.type) };
}
