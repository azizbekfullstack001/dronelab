// classroom.html?test&demo=1: shkafga kirmaydigan barcha qurilmalar — qo'yish, oyna ochish, port, olib ketish (sozlama saqlanishi), saqlashdan qayta tiklash, tarmoqda ishlashi.
export default async function () {
  for (let k = 0; k < 250 && !window.__oxu; k++) await new Promise(r => setTimeout(r, 100));
  const o = window.__oxu, L = o.lab215, G = o.gear, net = o.net, bad = [], $ = s => document.querySelector(s); let ok = 0; const ck = (t, v) => { if (v) ok++; else bad.push(t); return !!v; }, tick = () => new Promise(r => setTimeout(r, 0));
  const E = await import('/js/net/engine.js'), { GEAR } = await import('/js/oxu/gearcat.js'), { mountsOf } = await import('/js/oxu/gear3d.js'), { productImage } = await import('/js/oxu/tools.js');
  const errs = [], oe = e => errs.push(e.message || String(e.reason)); addEventListener('error', oe); addEventListener('unhandledrejection', oe);
  const render = o.renderer.render; o.renderer.render = () => { };
  const run = async s => { for (let k = 0; k < s * 30; k++) { o.step(1 / 30); if (k % 10 === 0) await tick(); } }, until = async (f, s = 20) => { for (let k = 0; k < s * 30; k++) { if (f()) return true; o.step(1 / 30); if (k % 6 === 0) await tick(); } return !!f(); };
  const look = async (x, y, z) => { for (let k = 0; k < 2; k++) { const e = o.avatar.eyeWorld(), dx = x - e.x, dz = z - e.z; o.view(Math.atan2(-dx, -dz), Math.atan2(y - e.y, Math.hypot(dx, dz))); await run(0.35); } };
  // joylar: [o'yinchi x, z, qavat, qarash nuqtalari]
  const SPOT = { t: [-2.55, 2.9, 0, [[-1.75, 0.76, 3.95], [-2.55, 0.76, 3.95], [-3.3, 0.76, 3.95], [-2.1, 0.76, 3.9], [-2.9, 0.76, 3.9]]], w: [-1.5, 2.6, 0, [[0, 1.5, 2.6], [0, 1.4, 3], [0, 1.6, 2.2], [0, 1.2, 2.6]]], c: [-4.2, 2.2, 0, [[-4.2, 3.4, 3], [-3.7, 3.4, 3], [-4.7, 3.4, 3]]] };
  const put = async (pid, m) => { const [x, z, F, a] = SPOT[m]; if (pid) L.give(pid, true); if (!L.carrying) return null; o.tp(x, F * 3.6, z); await run(0.3); for (const [ax, ay, az] of a) { await look(ax, F * 3.6 + ay, az); if (G.aim && G.aim.e.m === m) break; } if (!G.aim) return null; const n = new Set(G.on.keys()); G.spot.onInteract('E'); if (!await until(() => G.on.size > n.size && !o.busy, 6)) return null; return G.on.get([...G.on.keys()].find(k => !n.has(k))); };
  $('#help').classList.remove('on'); L.reset(); for (const k of ['ArrowUp']) void k; if (!$('#bCam').textContent.includes('1-')) $('#bCam').click(); await run(0.4);
  const free = GEAR.filter(p => p.fit === 'free'), rack = GEAR.filter(p => p.fit !== 'free'); ck('katalog ' + free.length + '+' + rack.length, free.length > 40 && rack.length > 8);
  // 1. har bir qurilma, har bir joylashuv: qo'yish → barcha bo'limlari bilan oyna → portlar → olib ketish
  for (const p of free) for (const m of mountsOf(p)) {
    const it = await put(p.id, m); if (!ck(`${p.id}/${m} qo'yildi (${G.why})`, it)) { if (L.carrying) L.consume(); continue; }
    if (m === mountsOf(p)[0]) {
      ck(p.id + ' rasm', productImage(p).length > 40); o.openWin(it.dev); const w = o.DW.wins.get(it.dev); ck(p.id + ' oyna', w && $('#gwin.on .dwin'));
      if (w) for (const b of w.el.querySelectorAll('.dwin-tabs button')) { b.click(); await tick(); ck(`${p.id} «${b.dataset.k}» bo'sh`, w.body.children.length > 0); }
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })); ck(p.id + ' Esc', !o.DW.wins.size && !$('#gwin.on'));
      for (const q of [...it.dev.ifaces.values(), it.dev.console, it.dev.rs232]) if (q && q.kind !== 'wireless') { const a = o.anchorOf(q); ck(`${p.id} port ${q.name}`, a && [a.pos.x, a.pos.y, a.pos.z, a.n.x].every(Number.isFinite) && a.pos.distanceTo(it.center) < 1.4); }
      o.portsDialog(it); ck(p.id + ' portlar oynasi', $('#mod.on')); const take = [...document.querySelectorAll('#mod button')].find(b => b.textContent === 'Olib ketish'); ck(p.id + ' olib ketish tugmasi', take); take && take.click(); await run(0.1);
    } else G.take(it);
    ck(`${p.id}/${m} qo'lga qaytdi`, L.carrying && L.carrying.id === p.id && !G.on.size && !net.byName(it.entry.name)); if (L.carrying) L.consume();
  }
  // 2. sozlama saqlanishi: IP berilgan mini kompyuter boshqa joyga ko'chadi
  { const it = await put('minipc', 't'), nm = it.entry.name, q = E.nic(it.dev); q.ip = '192.168.1.77'; q.mask = '255.255.255.0'; G.take(it); await run(0.1); ck('nomi saqlandi', L.carry && L.carry.name === nm); const b = await put(null, 't'); ck("ko'chirilgach IP saqlandi", b && b.dev.name === nm && E.nic(b.dev).ip === '192.168.1.77'); if (b) G.take(b); if (L.carrying) L.consume(); }
  // 3. tarmoq: hub orqali ikki mini kompyuter, haqiqiy ping
  { const hub = await put('hubpt', 't'), a = await put('minipc', 't'), b = await put('laptop', 't'); ck('uchta jihoz bir stolda', hub && a && b);
    if (hub && a && b) { const set = (d, ip) => { const q = E.nic(d); q.ip = ip; q.mask = '255.255.255.0'; }; set(a.dev, '10.7.0.1'); set(b.dev, '10.7.0.2'); const hp = [...hub.dev.ifaces.values()]; for (const [d, h] of [[a.dev, hp[0]], [b.dev, hp[1]]]) net.connect(E.nic(d), h, 'straight'); await run(1); ck('kabel chizildi', o.cables.size >= 2);
      o.openWin(a.dev); const w = o.DW.wins.get(a.dev); w.app = 'cmd'; o.DW.renderWin(w); const inp = w.el.querySelector('.term input'); ck('Command Prompt', inp); if (inp) { inp.value = 'ping 10.7.0.2'; inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await until(() => /Lost = /.test(a.dev.cmdLog || ''), 30); ck('ping: ' + (a.dev.cmdLog || '').slice(-160), /Received = [34]/.test(a.dev.cmdLog || '')); } o.DW.closeWin(w);
      // saqlash va qayta tiklash
      const saved = JSON.parse(JSON.stringify(L.st.free)); ck('saqlandi', saved.length === 3); L.st.free = G_sync(saved.slice(0, 2)); await run(0.1); ck("do'st olib ketdi", G.on.size === 2); L.st.free = G_sync(saved); await run(0.1); ck("do'st qo'ydi", G.on.size === 3);
      const junk = G_sync([...saved, null, { id: 'x' }, { ...saved[0], name: '<img>' }, { ...saved[0], name: 'A1', x: NaN }, { ...saved[0], name: 'A2', pid: 'yoq' }, { ...saved[0], name: 'A3', L: 9 }]); ck('buzuq yozuvlar olinmadi', junk.length === 3 && G.on.size === 3); L.st.free = junk; } }
  function G_sync(a) { L.sync({ ...JSON.parse(JSON.stringify(L.st)), free: a }); return L.st.free; }
  // 4. aqlli chiroq: E bilan yoqiladi
  L.reset(); await run(0.2); { const p = free.find(q => /light/.test(q.id)), it = p && await put(p.id, mountsOf(p)[0]); ck('chiroq', it); if (it) { const s0 = JSON.stringify(it.dev.iot.state); it.onInteract('E'); await until(() => JSON.stringify(it.dev.iot.state) !== s0, 4); ck('chiroq holati almashdi', JSON.stringify(it.dev.iot.state) !== s0); } }
  L.reset(); await run(0.2); ck('tozalandi', !G.on.size); o.renderer.render = render; removeEventListener('error', oe); removeEventListener('unhandledrejection', oe); ck('xatolar: ' + errs.slice(0, 3).join('; '), !errs.length); return { ok, bad };
}
