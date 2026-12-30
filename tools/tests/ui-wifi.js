// Do'kondagi yangi tarmoq qurilmalari 3D xonada: har biri olinadi, o'rnatiladi, ulanadi, sozlanadi va ping bilan tekshiriladi.
// Ishlatish: classroom.html?test&demo=1 sahifasida  await (await import('/tools/tests/ui-wifi.js')).run()
import { ping, nic } from '/js/net/engine.js';
import { IOS } from '/js/net/ios.js';
import { CATALOG } from '/js/oxu/build.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
export async function run() {
  const O = window.__oxu, { net, lab215: L } = O, out = [], ck = (n, v, x = '') => out.push([v ? 'ok' : 'BAD', n, x].join(' | '));
  // oyna yashirin bo'lsa brauzer kadr chizmaydi — tarmoq soatini o'zimiz yuritamiz
  let raf = 0, pt = performance.now(); const beat = () => { raf = performance.now(); requestAnimationFrame(beat); }; requestAnimationFrame(beat); const pump = setInterval(() => { const n = performance.now(); if (n - raf > 400) for (let k = Math.min(40, Math.round((n - pt) / 50)); k > 0; k--) net.tick(0.05); pt = n; }, 50);
  const until = async (f, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await wait(150); } return !!f(); };
  const pg = (d, ip) => new Promise(r => { ping(d, ip, { count: 4, onDone: q => { const k = q.filter(x => x.type === 'reply').length; if (k) O.bonus.pinged(d, ip); r(k); } }); setTimeout(() => r(-1), 12000); });
  net.extra.bonus = {}; L.reset(); for (const l of [...net.links]) net.unlink(l); for (const it of O.items) if (it.kind === 'pc' && nic(it.dev).kind === 'wireless') L.pullNic(it.dev);
  L.reset(); for (const t of ['screwdriver', 'drill', 'pliers', 'clamp']) L.giveTool(t);
  // har bir mahsulotni to'g'ridan-to'g'ri joyiga qo'yish (o'rnatish oynasi ui-rack.js da sinaladi)
  const slot = (pid, r, u) => { const p = CATALOG.find(x => x.id === pid), n = p.pre + 'T' + (L.st.slots.length + 1); L.sync({ slots: [...L.st.slots, { id: ++L.st.seq, pid, u, name: n, secured: true, r, m: {} }], inv: L.st.inv, seq: L.st.seq }); return net.byName(n); };
  let u = 1; const RACK = CATALOG.filter(p => !p.nic && !p.ap && !p.fit).slice(0), LIST = []; for (const p of [...RACK.filter(p => ['s1000', 's2960', 's3560', 's9200', 's9300'].includes(p.id)), ...RACK]) if (!LIST.includes(p) && LIST.reduce((k, q) => k + q.u, 0) + p.u <= 42) LIST.push(p); const at = {}; for (const p of LIST) { at[p.id] = slot(p.id, 'rack3', u); u += p.u; }
  ck('hamma jihoz shkafga sig\'di', L.st.slots.length === LIST.length, u - 1 + 'U');
  for (const p of LIST) if (!p.decor) ck(p.name + ' tarmoqda', !!at[p.id] && at[p.id].power);
  const ap1 = slot('capax', 'ap214', 1), lap1 = slot('ap3702', 'ap215', 1); ck('nuqtalar kronshteynda', !!ap1 && !!lap1); await wait(900);
  const pc = n => net.byName(n), wire = (a, pa, b, pb, c = 'straight') => { const l = net.connect(a.ifaces.get(pa), b.ifaces.get(pb), c); return l && net.cableOk(l); }, set = (d, ip, gw) => { Object.assign(nic(d), { ip, mask: '255.255.255.0' }); d.gateway = gw || ''; d.dhcp = false; };
  // 1) har bir kommutator orqali ikki kompyuter
  for (const id of ['s1000', 's2960', 's3560', 's9200', 's9300']) { const s = at[id], P = [...s.ifaces.keys()]; set(pc('PC1'), '10.1.1.1'); set(pc('PC2'), '10.1.1.2'); const a = wire(pc('PC1'), 'FastEthernet0', s, P[0]), b = wire(pc('PC2'), 'FastEthernet0', s, P[7]); await until(() => net.linkUp(pc('PC1').ifaces.get('FastEthernet0').link) && net.portLed(s.ifaces.get(P[0])) === 'green' && net.portLed(s.ifaces.get(P[7])) === 'green', 7000); const n = await pg(pc('PC1'), '10.1.1.2'); ck(s.model + ' orqali ping', a && b && n >= 3, n + '/4'); for (const l of [...net.links]) net.unlink(l); }
  // 2) hAP ac²: simli mijoz DHCP dan IP oladi, adapterli kompyuter Wi-Fi orqali ulanadi
  const fit = n => { L.st.inv.push({ id: ++L.st.seq, pid: 'pcen15', open: true }); L.sync({ slots: L.st.slots, inv: L.st.inv, seq: L.st.seq }); const it = O.items.find(i => i.id === n || (i.dev && i.dev.name === n)); L.take && L.take(L.st.inv[L.st.inv.length - 1]); const r = L.fitNic(it); return r && nic(it.dev).kind === 'wireless'; };
  const hap = at.hapac2; Object.assign(hap.ap, { ssid: 'UY-WIFI', auth: 'wpa2', key: 'toshkent2026' }); const p1 = pc('PC1'); p1.dhcp = true; Object.assign(nic(p1), { ip: '', mask: '' });
  ck('hAP: 2-port ↔ PC1', wire(p1, 'FastEthernet0', hap, 'Ethernet 1')); ck('hAP: PC1 DHCP', await until(() => /^192\.168\.0\./.test(nic(p1).ip)), nic(p1).ip);
  ck("PC2 ga Wi-Fi adapter o'rnatildi", fit('PC2')); const p2 = pc('PC2');
  p2.wifi = { ssid: 'UY-WIFI', auth: 'wpa2', key: 'xato-parol' }; p2.dhcp = true; await wait(1500); ck("noto'g'ri parol bilan ulanmaydi", !nic(p2).link);
  p2.wifi = { ssid: 'UY-WIFI', auth: 'wpa2', key: 'toshkent2026' }; ck('hAP: Wi-Fi ulanish va DHCP', await until(() => /^192\.168\.0\./.test(nic(p2).ip)), nic(p2).ip); { const n = await pg(p2, nic(p1).ip); ck('hAP: Wi-Fi PC2 → simli PC1 ping', n >= 3, n + '/4'); }
  // hAP internet porti: router ortidagi server
  const r1 = at.r4331; Object.assign(r1.ifaces.get('GigabitEthernet0/0/0'), { ip: '10.9.9.1', mask: '255.255.255.0', adminUp: true }); const wan = hap.ifaces.get('Internet'); Object.assign(wan, { dhcpClient: false, ip: '10.9.9.2', mask: '255.255.255.0' }); hap.routes = [{ net: '0.0.0.0', mask: '0.0.0.0', nh: '10.9.9.1' }]; ck('hAP WAN ↔ ISR 4331', wire(hap, 'Internet', r1, 'GigabitEthernet0/0/0', net.correctCable(hap.ifaces.get('Internet'), r1.ifaces.get('GigabitEthernet0/0/0')))); { const n = await pg(p2, '10.9.9.1'); ck('hAP: Wi-Fi → NAT → router ping', n >= 3, n + '/4'); }
  // 3) cAP ax (mustaqil) Catalyst 1000 orqali
  const s1 = at.s1000; Object.assign(ap1.ap, { ssid: 'OXU-214', auth: 'wpa2', key: 'laboratoriya' }); set(pc('PC3'), '172.16.5.3'); wire(ap1, 'Port 0', s1, 'GigabitEthernet1/0/1'); wire(pc('PC3'), 'FastEthernet0', s1, 'GigabitEthernet1/0/2'); set(p2, '172.16.5.2'); p2.wifi = { ssid: 'OXU-214', auth: 'wpa2', key: 'laboratoriya' };
  ck('cAP ax: PC2 ulandi', await until(() => nic(p2).link && (nic(p2).link.a.dev === ap1 || nic(p2).link.b.dev === ap1))); await wait(2600); { const n = await pg(p2, '172.16.5.3'); ck('cAP ax: Wi-Fi PC2 → PC3 ping', n >= 3, n + '/4'); }
  // 4) WLC 3504 + Aironet 3702i, DHCP — 9300 da
  const c9 = at.s9300, wlc = at.wlc3504, cli = new IOS(c9, () => { }); cli.booted = true; cli.mode = 'priv'; for (const x of ['configure terminal', 'interface vlan 1', 'ip address 192.168.77.1 255.255.255.0', 'no shutdown', 'exit', 'ip dhcp excluded-address 192.168.77.1 192.168.77.20', 'ip dhcp pool WIFI', 'network 192.168.77.0 255.255.255.0', 'default-router 192.168.77.1', 'end']) cli.exec(x); Object.assign(wlc.wlc, { ip: '192.168.77.5', mask: '255.255.255.0', gw: '192.168.77.1', wlans: [{ id: 1, ssid: 'OXU-WiFi', on: true, auth: 'wpa2', key: 'universitet', ifn: '' }] }); wlc.applyWlc();
  wire(wlc, 'GigabitEthernet1', c9, 'GigabitEthernet1/0/1'); wire(lap1, 'GigabitEthernet0', c9, 'GigabitEthernet1/0/2'); wire(pc('PC4'), 'FastEthernet0', c9, 'GigabitEthernet1/0/3'); set(pc('PC4'), '192.168.77.4', '192.168.77.1');
  ck('Aironet DHCP dan IP oldi', await until(() => !!nic(lap1).ip, 12000), nic(lap1).ip); ck("Aironet kontrollerga ro'yxatdan o'tdi", await until(() => !!wlc.wlc.aps[lap1.name], 14000), Object.keys(wlc.wlc.aps).join());
  p2.wifi = { ssid: 'OXU-WiFi', auth: 'wpa2', key: 'universitet' }; p2.dhcp = true; Object.assign(nic(p2), { ip: '', mask: '' }); ck('WLC: PC2 Wi-Fi va DHCP', await until(() => /^192\.168\.77\./.test(nic(p2).ip), 14000), nic(p2).ip); { const n = await pg(p2, '192.168.77.4'); ck('WLC: Wi-Fi PC2 → PC4 ping', n >= 3, n + '/4'); }
  O.bonus.check(); ck('Wi-Fi bonuslari', O.bonus.done.includes('b-wifi') && O.bonus.done.includes('b-wlc'), O.bonus.done.join());
  // 5) saqlash/yuklash: adapter va Wi-Fi qoladi
  { const j = JSON.parse(JSON.stringify(net.toJSON())), N = new net.constructor(); N.load(j); ck('saqlash: adapter qoladi', nic(N.byName('PC2')).kind === 'wireless'); }
  L.pullNic(p2); ck('adapter yechildi, kabel porti qaytdi', nic(p2).name === 'FastEthernet0');
  clearInterval(pump); return out;
}
