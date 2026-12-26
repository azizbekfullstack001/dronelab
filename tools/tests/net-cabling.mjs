// Strukturali kabel tizimi: rozetka va patch-panel (passiv liniya), PoE zanjiri, kabel uzunligi chegarasi
import { Network, port, nic, ping, isOn, passPeer, poeFeed } from '../../js/net/engine.js';
let ok = 0, bad = 0; const T = (c, m) => { c ? ok++ : (bad++, console.log('XATO:', m)); };
const run = (n, s) => { for (let i = 0; i < s * 20; i++) n.tick(0.05); };
const say = (n, a, ip) => { let r = null; ping(a, ip, { count: 2, onDone: x => { r = x.some(q => q.type === 'reply'); } }); run(n, 8); return r; };
const ipSet = (d, ip) => Object.assign(nic(d), { ip, mask: '255.255.255.0' });
const mk = () => { const n = new Network(), pp = n.add('hub', 0, 0, 'PP215', 'Wall Patch'), o = n.add('hub', 0, 0, 'ROZ-114', 'Wall Outlet'), a = n.add('pc', 0, 0, 'A', 'PC'), s = n.add('switch', 0, 0, 'S', '2960'), b = n.add('pc', 0, 0, 'B', 'PC'); o.ex.line = '114-3'; ipSet(a, '10.0.0.1'); ipSet(b, '10.0.0.2'); n.connect(nic(b), port(s, 'FastEthernet0/2'), 'straight'); return { n, pp, o, a, s, b }; };
{
  const { n, pp, o, a, s } = mk(); T(passPeer(port(o, 'Port 1')) === port(pp, '114-3') && passPeer(port(o, 'Port 2')) === port(pp, '114-4'), "rozetka porti patch-paneldagi o'z liniyasiga tushadi"); T(passPeer(port(pp, '114-4')) === port(o, 'Port 2'), 'teskari yo\'nalish');
  const l1 = n.connect(nic(a), port(o, 'Port 1'), 'straight'); T(!n.linkUp(l1), "patch-panel tomoni bo'sh: aloqa yo'q"); T(n.portLed(nic(a)) === 'red', "chiroq qizil");
  const l2 = n.connect(port(pp, '114-3'), port(s, 'FastEthernet0/1'), 'straight'); T(n.linkUp(l1) && n.linkUp(l2), 'ikkala tomoni ulangach kanal ishlaydi'); run(n, 4); T(say(n, a, '10.0.0.2') === true, 'ping rozetka orqali o\'tadi');
  n.unlink(l2); n.connect(port(pp, '114-4'), port(s, 'FastEthernet0/1'), 'straight'); T(!n.linkUp(l1), "boshqa liniyaga ulansa ishlamaydi");
}
{ // uzunlik
  const { n, pp, o, a, s } = mk(); const l1 = n.connect(nic(a), port(o, 'Port 1'), 'straight'), l2 = n.connect(port(pp, '114-3'), port(s, 'FastEthernet0/1'), 'straight'); l1.m = 20; l2.m = 70;
  n.span = ls => { const m = ls.reduce((q, x) => q + (x.m || 0), 0); return { up: m <= 120, loss: m > 100 ? 1 : 0 }; }; run(n, 4); T(say(n, a, '10.0.0.2') === true, '90 m ishlaydi'); l2.m = 110; T(!n.linkUp(l1), '130 m kanal uzilgan'); l2.m = 90; T(n.linkUp(l1), '110 m: chiroq yonadi'); 
}
{ // PoE
  const n = new Network(), s = n.add('switch', 0, 0, 'S', '2960'), p = n.add('switch', 0, 0, 'P', 'SG105PP'), c = n.add('pc', 0, 0, 'CAM1', 'IP Camera'), i = n.add('hub', 0, 0, 'INJ1', 'PoE Injector'), e = n.add('hub', 0, 0, 'EXT1', 'PoE Extender'), v = n.add('server', 0, 0, 'NVR1', 'NVR');
  T(!isOn(c), 'kabelsiz kamera o\'chiq'); let l = n.connect(nic(c), port(s, 'FastEthernet0/1'), 'straight'); T(!isOn(c) && !n.linkUp(l), 'oddiy switch kameraga quvvat bermaydi'); n.unlink(l);
  l = n.connect(nic(c), port(i, 'PoE OUT'), 'straight'); T(isOn(c), 'injektor quvvat beradi'); n.connect(port(i, 'LAN IN'), port(s, 'FastEthernet0/1'), 'straight'); n.connect(nic(v), port(s, 'FastEthernet0/2'), 'straight'); ipSet(c, '10.0.0.9'); ipSet(v, '10.0.0.8'); run(n, 4); T(say(n, v, '10.0.0.9') === true, 'NVR kamerani injektor orqali ko\'radi'); n.unlink(l);
  l = n.connect(nic(c), port(i, 'LAN IN') , 'straight'); T(l === null || !isOn(c), 'injektorning LAN tomoni quvvat bermaydi'); if (l) n.unlink(l);
  n.connect(port(p, 'GigabitEthernet0/1'), port(e, 'PoE IN'), 'straight'); T(isOn(e) && poeFeed(port(e, 'PoE IN')) === p, 'uzaytirgich PoE dan ishlaydi'); n.connect(port(e, 'PoE OUT 2'), nic(c), 'straight'); T(isOn(c), 'uzaytirgich kameraga quvvat uzatadi'); p.power = false; T(!isOn(c) && !isOn(e), 'PoE kommutator o\'chsa kamera ham o\'chadi');
  const j = JSON.parse(JSON.stringify(n.toJSON())), m = new Network(); m.load(j); T(m.links.length === n.links.length && m.byName('CAM1').needPoe === 'FastEthernet0', 'saqlab yuklash');
}
{ // halqa: ikki switch orasida rozetka liniyasi orqali ham STP ishlaydi
  const { n, pp, o, s } = mk(), q = n.add('switch', 0, 0, 'Q', '2960'); n.connect(port(o, 'Port 1'), port(q, 'FastEthernet0/1'), 'straight'); n.connect(port(pp, '114-3'), port(s, 'FastEthernet0/10'), 'straight'); n.connect(port(q, 'FastEthernet0/2'), port(s, 'FastEthernet0/11'), 'cross'); let storm = false; n.on(t => { if (t === 'storm') storm = true; }); const c = n.add('pc', 0, 0, 'C', 'PC'); ipSet(c, '10.0.0.3'); n.connect(nic(c), port(q, 'FastEthernet0/5'), 'straight'); run(n, 5); T(say(n, c, '10.0.0.2') === true && !storm, 'halqada ham ping bor, bo\'ron yo\'q');
}
console.log(`kabel tizimi: ${ok} o'tdi, ${bad} xato`); process.exit(bad ? 1 : 0);
