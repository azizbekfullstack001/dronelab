// Amaliy bonuslar: erkin ish natijasi bo'yicha tanga (js/oxu/bonus.js). classroom.html?test&demo=1 sahifasida, sinov hisobiga kirilgan holda:
//   await (await import('/tools/tests/ui-bonus.js')).run()
import { ping, nic, port } from '/js/net/engine.js';
import { IOS } from '/js/net/ios.js';
import { CATALOG } from '/js/oxu/build.js';
import { BONUS } from '/js/oxu/bonus.js';
import { auth, logout, register } from '/js/common/auth.js'; import { rpc, sandbox } from '/js/common/supa.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
export async function run() {
  if (!sandbox) return 'faqat ?demo=1'; const O = window.__oxu, { net, lab215: L, bonus: b } = O, out = [], ck = (n, v, x = '') => out.push([v ? 'ok' : 'BAD', n, x].join(' | ')), has = id => { b.check(); return b.done.includes(id); };
  let raf = 0, pt = performance.now(), live = true; const beat = () => { raf = performance.now(); if (live) requestAnimationFrame(beat); }; beat(); const pump = setInterval(() => { const n = performance.now(); if (n - raf > 400) for (let k = Math.min(40, Math.round((n - pt) / 50)); k > 0; k--) net.tick(0.05); pt = n; }, 50);
  const until = async (f, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await wait(120); } return !!f(); }, pc = n => net.byName(n);
  const term = async (d, ip) => { const r = await new Promise(q => { ping(d, ip, { count: 2, onDone: x => q(x.filter(y => y.type === 'reply').length) }); setTimeout(() => q(-1), 9000); }); if (r > 0) b.pinged(d, ip); return r; };
  const own = (pa, pb, type) => { for (const p of [pa, pb]) if (p.link) net.unlink(p.link); O.takeCable(type || net.correctCable(pa, pb), 'cat6'); O.plugPort(pa); O.plugPort(pb); return pa.link; }, set = (d, ip, gw = '', mask = '255.255.255.0') => { Object.assign(nic(d), { ip, mask }); d.gateway = gw; d.dhcp = false; };
  L.reset(); for (const l of [...net.links]) net.unlink(l); for (const it of O.items) if (it.kind === 'pc' && nic(it.dev).kind === 'wireless') L.pullNic(it.dev); for (const d of net.devices) if (d.type === 'pc') { nic(d).ip = ''; d.dhcp = false; } net.extra.bonus = {}; await wait(300);
  ck("bo'sh xonada bonus yo'q", !BONUS.some(x => has(x[0])), b.done.join());
  // tayyor kabel (mashg'ulot tortib qo'ygan) hisoblanmaydi
  net.connect(nic(pc('PC1')), port(pc('SW1'), 'FastEthernet0/1'), 'straight'); net.connect(nic(pc('PC2')), port(pc('SW1'), 'FastEthernet0/2'), 'straight'); set(pc('PC1'), '10.5.5.1'); set(pc('PC2'), '10.5.5.2'); await wait(2500); const n0 = await term(pc('PC1'), '10.5.5.2'); ck('birovning kabeli bonus bermaydi', n0 > 0 && !has('b-cable1') && !has('b-ping'), n0);
  // noto'g'ri kabel hisoblanmaydi, to'g'risi hisoblanadi
  own(nic(pc('PC1')), port(pc('SW1'), 'FastEthernet0/1'), 'crossover'); const auto = net.cableOk(nic(pc('PC1')).link); await wait(300); ck("noto'g'ri kabel", auto || !has('b-cable1'), auto ? 'auto-MDIX' : ''); own(nic(pc('PC1')), port(pc('SW1'), 'FastEthernet0/1')); ck("to'g'ri kabel", has('b-cable1'));
  own(nic(pc('PC2')), port(pc('SW1'), 'FastEthernet0/2')); await until(() => net.portLed(port(pc('SW1'), 'FastEthernet0/2')) === 'green', 6000); const n1 = await term(pc('PC1'), '10.5.5.2'); ck('ikki kompyuter aloqasi', n1 > 0 && has('b-ping'), n1); ck("to'rttalik hali yo'q", !has('b-ping4'));
  for (const [k, i] of [['PC3', 3], ['PC4', 4]]) { own(nic(pc(k)), port(pc('SW1'), 'FastEthernet0/' + i)); set(pc(k), '10.5.5.' + i); } await wait(3500); await term(pc('PC3'), '10.5.5.4'); ck("to'rt kompyuter", has('b-ping4'));
  // server xonasi 0 dan
  const slot = (pid, r, u) => { const p = CATALOG.find(x => x.id === pid), n = p.pre + 'B' + (L.st.slots.length + 1); L.sync({ slots: [...L.st.slots, { id: ++L.st.seq, pid, u, name: n, secured: true, r, m: {} }], inv: L.st.inv, seq: L.st.seq }); return net.byName(n); };
  const rt = slot('r4331', 'rack3', 1); ck('birinchi jihoz', has('b-mount') && !has('b-core')); const sw = slot('s2960', 'rack3', 3), sv = slot(CATALOG.find(p => p.cat === 'server').id, 'rack3', 5); ck("router, kommutator, server", has('b-core')); let u = 12; for (const k of ['ups', 'pdu', 'patch', 'manager']) if (!L.st.slots.some(s => CATALOG.find(p => p.id === s.pid)?.decor === k)) { const p = CATALOG.find(p => p.decor === k); slot(p.id, 'rack3', u); u += p.u; } ck('quvvat va tartib', has('b-power') && has('b-tidy'), L.st.slots.map(s => s.pid).join());
  await wait(500); const g = rt.ifaces.get('GigabitEthernet0/0/0'); Object.assign(g, { ip: '192.168.50.1', mask: '255.255.255.0', adminUp: true }); set(sv, '192.168.50.10', '192.168.50.1'); own(g, port(sw, 'GigabitEthernet0/1')); own(nic(sv), port(sw, 'FastEthernet0/1')); await wait(3500); ck("ping dan oldin tugamaydi", !has('b-room')); const n2 = await term(sv, '192.168.50.1'); ck('server xonasi ishga tushdi', n2 > 0 && has('b-room'), n2);
  // boshqa tarmoq: router orqali
  const g1 = rt.ifaces.get('GigabitEthernet0/0/1'); Object.assign(g1, { ip: '10.5.5.254', mask: '255.255.255.0', adminUp: true }); own(g1, port(pc('SW1'), 'GigabitEthernet0/1')); pc('PC1').gateway = '10.5.5.254'; await wait(3500); let n3 = await term(pc('PC1'), '192.168.50.10'); if (n3 < 1) n3 = await term(pc('PC1'), '192.168.50.10'); ck('router orqali boshqa tarmoq', n3 > 0 && has('b-route'), n3);
  // DHCP va VLAN, hostname
  const cli = new IOS(rt, () => { }); cli.booted = true; cli.mode = 'priv'; rt.cli = cli; ck("hostname hali yo'q", !has('b-name')); for (const x of ['configure terminal', 'hostname YADRO', 'ip dhcp excluded-address 10.5.5.1 10.5.5.20', 'ip dhcp pool A', 'network 10.5.5.0 255.255.255.0', 'default-router 10.5.5.254', 'end', 'write memory']) { cli.exec(x); (cli.hist ||= []).includes(x) || cli.hist.push(x); } ck('hostname va saqlash', has('b-name'), (cli.hist || []).length);
  for (const k of ['PC3', 'PC4']) { Object.assign(nic(pc(k)), { ip: '', mask: '' }); pc(k).dhcp = true; } ck('DHCP', await until(() => has('b-dhcp'), 14000), nic(pc('PC3')).ip + ' ' + nic(pc('PC4')).ip);
  port(pc('SW1'), 'FastEthernet0/1').accessVlan = 10; ck('VLAN', has('b-vlan')); port(pc('SW1'), 'FastEthernet0/1').accessVlan = 1;
  // qavatlararo
  const up = nic(pc('PC31')); own(up, port(sw, 'FastEthernet0/5')); set(pc('PC31'), '192.168.50.31', '192.168.50.1'); await wait(3500); ck('qavatlararo kabel', has('b-floors')); const n4 = await term(pc('PC31'), '192.168.50.10'); ck('boshqa qavat bilan aloqa', n4 > 0 && has('b-pingfl'), n4); ck('beshta kabel', has('b-cable5'), b.state().good);
  for (let i = 10; b.state().good < 12 && i < 20; i++) own(port(pc('SW1'), 'FastEthernet0/' + i), port(pc('SW2'), 'FastEthernet0/' + i)); await wait(200); ck("o'n ikki kabel", has('b-cable12'), b.state().good);
  await wait(1500); const got = [...b.done]; ck('Wi-Fi bonuslari ui-wifi.js da', BONUS.length - got.length <= 2, BONUS.map(x => x[0]).filter(x => !got.includes(x)).join());
  if (auth.user) { await wait(3500); const p = await rpc('profile_get', { p_token: auth.token, p_nick: null }), t = got.filter(id => !p.tasks.includes('oxu/' + id)); ck('tangalar hisobga yozildi', !t.length, t.join() || 'oxu: ' + p.labs.oxu); }
  await b.open(); await wait(400); const li = [...document.querySelectorAll('.bnx li[data-b]')]; ck('oyna', li.length === BONUS.length && li.filter(x => x.classList.contains('ok')).length >= got.length && !/null|undefined|NaN/.test(document.querySelector('.bnx').innerText), li.length); 
  // umumiy kompyuter: boshqa hisob kirsa, oldingi talaba qurgani unga yozilmaydi; o'zi qilgani yoziladi
  if (auth.user) { await logout(); await register('b2_' + Math.random().toString(36).slice(2, 7), '1234', false); await wait(1200); b.check(); ck('boshqa hisobga eski ishlar yozilmaydi', !b.done.length, b.done.join()); own(nic(pc('PC1')), port(pc('SW1'), 'FastEthernet0/1')); slot('s1000', 'rack3', 20); await wait(300); ck("yangi hisob o'z ishi uchun oladi", has('b-cable1') && has('b-mount') && !has('b-core'), b.done.join()); }
  document.querySelector('.bnx-x')?.click(); live = false; clearInterval(pump); return out;
}
