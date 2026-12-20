// IPv6 sinovi: manzillar, NDP, SLAAC, DHCPv6, statik, OSPFv3, RIPng, EIGRPv6, ACL, firewall, DNS / HTTP, VLAN, tunnel.
// node tools/tests/net-ipv6.mjs
import { S, T, D, dev, pc, wire, conf, show, run, mod, can, http, term, nic, done } from './helper.mjs';
import { parse6, fmt6, norm6, v6of, addrs6, ll6, gw6, dns6 } from '../../js/net/ip6.js';
import { tracert, dnsQuery } from '../../js/net/engine.js';

const set = (n, ip, gw, mode = '') => { const i = nic(D(n)), V = v6of(i); if (ip) { const [a, l] = ip.split('/'); V.a = [{ ip: norm6(a), len: +l }]; } V.mode = mode; if (gw) D(n).ex.gw6 = norm6(gw); };
const ga = n => (addrs6(nic(D(n)))[0] || {}).ip || '';
const hops = (a, ip) => { const L = []; tracert(D(a), norm6(ip), { max: 8, onHop: (n, r) => L.push(r.from) }); run(12); return L; };
const two = () => {
  dev('R1', '2911'); dev('R2', '2911'); dev('S1', '2960'); pc('A'); pc('A2'); pc('B', '', '', undefined, 'Server');
  wire('A', undefined, 'S1', 'f0/1'); wire('A2', undefined, 'S1', 'f0/2'); wire('S1', 'g0/1', 'R1', 'g0/0'); wire('R1', 'g0/1', 'R2', 'g0/1'); wire('R2', 'g0/0', 'B', undefined);
  conf('R1', 'ipv6 unicast-routing; int g0/0; ipv6 address 2001:db8:1::1/64; no shut; int g0/1; ipv6 address 2001:db8:12::1/64; no shut');
  conf('R2', 'ipv6 unicast-routing; int g0/0; ipv6 address 2001:db8:2::1/64; no shut; int g0/1; ipv6 address 2001:db8:12::2/64; no shut');
  set('A', '2001:db8:1::10/64', '2001:db8:1::1'); set('A2', '2001:db8:1::11/64', '2001:db8:1::1'); set('B', '2001:db8:2::10/64', '2001:db8:2::1'); run(1);
};
const stat = () => { conf('R1', 'ipv6 route ::/0 2001:db8:12::2'); conf('R2', 'ipv6 route ::/0 2001:db8:12::1'); run(1); };

T('Manzil yozuvi', ck => {
  for (const [a, b] of [['2001:0db8:0000:0000:0000:0000:0000:0001', '2001:DB8::1'], ['fe80::1', 'FE80::1'], ['::', '::'], ['::1', '::1'], ['2001:db8:0:1:0:0:0:1', '2001:DB8:0:1::1'], ['1:0:0:2:0:0:0:3', '1:0:0:2::3'], ['::ffff:192.168.1.1', '::FFFF:C0A8:101']]) ck(a + ' → ' + norm6(a), norm6(a) === b);
  for (const x of ['1::2::3', 'g::1', '1:2:3', '12345::', '1:2:3:4:5:6:7:8:9', ':::', '']) ck("noto'g'ri: " + x, parse6(x) == null);
  ck('teskari', fmt6(parse6('2001:DB8::A')) === '2001:DB8::A');
});
T('LAN, shlyuz, statik', ck => {
  two(); ck('PC → PC', can('A', '2001:DB8:1::11')); ck('link-local', can('A', ll6(nic(D('A2'))))); ck('shlyuz', can('A', '2001:db8:1::1')); ck("marshrutsiz o'tmaydi", !can('A', '2001:db8:2::10'));
  conf('R1', 'ipv6 route 2001:db8:2::/64 2001:db8:12::2'); conf('R2', 'ipv6 route ::/0 2001:db8:12::1'); run(1);
  ck('A → B', can('A', '2001:db8:2::10')); const h = hops('A', '2001:db8:2::10').join(); ck('tracert ' + h, h === '2001:DB8:1::1,2001:DB8:12::2,2001:DB8:2::10'); ck('http', !!http('A', 'http://[2001:db8:2::10]/'));
  ck('show route', /S +2001:DB8:2::\/64 \[1\/0\]\n +via 2001:DB8:12::2/.test(show('R1', 'show ipv6 route'))); ck('neighbors', /2001:DB8:1::10/.test(show('R1', 'show ipv6 neighbors'))); ck('int brief', /2001:DB8:1::1/.test(show('R1', 'show ipv6 interface brief')));
  show('R1', 'ping 2001:db8:2::10'); run(4); ck('router ping', /!!!/.test(D('R1')._o)); conf('R1', 'no ipv6 unicast-routing'); ck("marshrutlash o'chsa o'tmaydi", !can('A', '2001:db8:2::10'));
});
T('SLAAC va DHCPv6', ck => {
  two(); stat(); D('A').ex.gw6 = ''; v6of(nic(D('A'))).a = []; set('A', '', '', 'auto'); run(5); ck('SLAAC manzil ' + ga('A'), /^2001:DB8:1:/.test(ga('A'))); ck('RA shlyuz', /^FE80/.test(gw6(D('A')))); ck('boshqa tarmoqqa', can('A', '2001:db8:2::10'));
  conf('R1', 'ipv6 dhcp pool LAN6; address prefix 2001:db8:1::/64; dns-server 2001:db8:2::10; domain-name lab.uz; int g0/0; ipv6 dhcp server LAN6; ipv6 nd other-config-flag'); nic(D('A')).v6d = null; run(5);
  ck('stateless DNS ' + dns6(D('A')), dns6(D('A')) === '2001:DB8:2::10' && /^2001:DB8:1:/.test(ga('A')));
  conf('R1', 'int g0/0; ipv6 nd managed-config-flag'); set('A', '', '', 'dhcp'); nic(D('A')).v6d = null; run(6); ck('stateful', (addrs6(nic(D('A')))[0] || {}).how === 'DHCPv6'); ck('binding', show('R1', 'show ipv6 dhcp binding').includes(ga('A'))); ck('dhcp bilan ping', can('A', '2001:db8:2::10'));
});
T('DHCPv6 relay', ck => { two(); stat(); conf('R1', 'int g0/0; ipv6 dhcp relay destination 2001:db8:12::2; ipv6 nd managed-config-flag'); conf('R2', 'ipv6 dhcp pool F; address prefix 2001:db8:1::/64'); v6of(nic(D('A'))).a = []; set('A', '', '', 'dhcp'); run(8); ck('relay orqali ' + ga('A'), /^2001:DB8:1:/.test(ga('A'))); });
T('DHCPv6 server (Server-PT)', ck => { two(); stat(); conf('R1', 'int g0/0; ipv6 nd managed-config-flag; ipv6 dhcp relay destination 2001:db8:2::10'); D('B').services.dhcp6 = { on: true, net: '2001:DB8:1::', len: 64, dns: '2001:DB8:2::10' }; v6of(nic(D('A'))).a = []; set('A', '', '', 'dhcp'); run(8); ck('manzil ' + ga('A'), /^2001:DB8:1:/.test(ga('A'))); ck('DNS', dns6(D('A')) === '2001:DB8:2::10'); });
for (const [P, g, i] of [['OSPFv3', n => `ipv6 router ospf 1; router-id ${n}.${n}.${n}.${n}; exit; `, 'ipv6 ospf 1 area 0'], ['RIPng', () => '', 'ipv6 rip LAB enable'], ['EIGRPv6', n => `ipv6 router eigrp 10; eigrp router-id ${n}.${n}.${n}.${n}; no shutdown; exit; `, 'ipv6 eigrp 10']]) T(P, ck => {
  two(); for (const n of [1, 2]) conf('R' + n, `${g(n)}int g0/0; ${i}; int g0/1; ${i}`); run(2); ck('A → B', can('A', '2001:db8:2::10')); ck('jadval', /\n(O|R|D) +2001:DB8:2::\/64/.test(show('R1', 'show ipv6 route')));
  if (P !== 'OSPFv3') return; ck("qo'shni", /2\.2\.2\.2.*FULL/.test(show('R1', 'show ipv6 ospf neighbor')));
  conf('R2', 'int g0/1; ipv6 ospf 1 area 5'); run(1); ck("har xil area — qo'shni yo'q", !/FULL/.test(show('R1', 'show ipv6 ospf neighbor'))); conf('R2', 'int g0/1; ipv6 ospf 1 area 0; ipv6 router ospf 1; passive-interface g0/1'); run(1); ck('passive', !/FULL/.test(show('R1', 'show ipv6 ospf neighbor')));
});
T('OSPFv3 router-id siz', ck => { two(); conf('R1', 'int g0/0; ipv6 ospf 1 area 0'); ck('ogohlantirish', /NORTRID/.test(D('R1')._o)); });
T('OSPFv3 redistribute', ck => { two(); for (const n of [1, 2]) conf('R' + n, `ipv6 router ospf 1; router-id ${n}.${n}.${n}.${n}; exit; int g0/1; ipv6 ospf 1 area 0`); conf('R2', 'ipv6 router ospf 1; redistribute connected'); conf('R1', 'int g0/0; ipv6 ospf 1 area 0'); run(2); ck('OE2', /OE2 +2001:DB8:2::\/64/.test(show('R1', 'show ipv6 route'))); ck('ping', can('A', '2001:db8:2::10')); });
T('IPv6 ACL', ck => { two(); stat(); conf('R1', 'ipv6 access-list F; permit tcp any host 2001:db8:2::10 eq 80; deny icmp any any; permit ipv6 any any; int g0/0; ipv6 traffic-filter F in'); run(1); ck('http ochiq', !!http('A', 'http://[2001:db8:2::10]/')); ck('ping yopiq', !can('A', '2001:db8:2::10')); ck('hisob', /match/.test(show('R1', 'show ipv6 access-list'))); conf('R1', 'int g0/0; no ipv6 traffic-filter F in'); ck('olib tashlangach', can('A', '2001:db8:2::10')); });
T('IPv6 firewall (kompyuter)', ck => { two(); D('A2').ex.fw6 = { on: true, rules: [{ act: 'deny', proto: 'icmp', ip: '2001:db8:1::10', port: '' }, { act: 'allow', proto: 'ip', ip: '', port: '' }] }; ck("A to'siladi", !can('A', '2001:db8:1::11')); ck("router o'tadi", can('R1', '2001:db8:1::11')); ck("A2 o'zi chiqa oladi", can('A2', '2001:db8:1::10')); });
T('DNS AAAA va nom bilan sayt', ck => { two(); stat(); Object.assign(D('B').services.dns, { on: true, records: [{ name: 'lab.uz', type: 'AAAA', ip6: '2001:DB8:2::10' }, { name: 'www.lab.uz', type: 'CNAME', to: 'lab.uz' }] }); D('A').ex.dns6 = '2001:DB8:2::10'; let r; dnsQuery(D('A'), 'www.lab.uz', ip => { r = ip; }); run(2); ck('AAAA ' + r, r === '2001:DB8:2::10'); ck('http nom', !!http('A', 'http://www.lab.uz/')); });
T('Telnet IPv6 orqali', ck => { two(); conf('R1', 'enable secret class; line vty 0 4; password cisco; login'); const t = term('A', '2001:DB8:1::1', 'telnet'); t.type('cisco', 'enable', 'class', 'show ipv6 interface brief'); ck('kirdi', /2001:DB8:12::1/.test(t.o)); });
T('VLAN va L3 switch', ck => { dev('M', '3560'); pc('A'); pc('B'); wire('A', undefined, 'M', 'f0/1'); wire('B', undefined, 'M', 'f0/2'); conf('M', 'ip routing; ipv6 unicast-routing; vlan 10; vlan 20; int f0/1; switchport mode access; switchport access vlan 10; int f0/2; switchport mode access; switchport access vlan 20; int vlan 10; ipv6 address 2001:db8:10::1/64; no shut; int vlan 20; ipv6 address 2001:db8:20::1/64; no shut'); set('A', '', '', 'auto'); set('B', '2001:db8:20::5/64', '2001:db8:20::1'); run(6); ck('SVI SLAAC ' + ga('A'), /^2001:DB8:10:/.test(ga('A'))); ck('VLANlararo', can('A', '2001:db8:20::5')); });
T('Router-on-a-stick', ck => { dev('R', '2911'); dev('W', '2960'); pc('A'); pc('B'); wire('A', undefined, 'W', 'f0/1'); wire('B', undefined, 'W', 'f0/2'); wire('W', 'g0/1', 'R', 'g0/0'); conf('W', 'vlan 10; vlan 20; int f0/1; switchport mode access; switchport access vlan 10; int f0/2; switchport mode access; switchport access vlan 20; int g0/1; switchport mode trunk'); conf('R', 'ipv6 unicast-routing; int g0/0; no shut; int g0/0.10; encapsulation dot1q 10; ipv6 address 2001:db8:10::1/64; int g0/0.20; encapsulation dot1q 20; ipv6 address 2001:db8:20::1/64'); set('A', '', '', 'auto'); set('B', '', '', 'auto'); run(6); ck('VLANlararo ' + ga('B'), can('A', ga('B'))); });
T('Serial va tunnel ichida IPv6', ck => {
  for (const n of ['R1', 'R2']) { dev(n, '2911'); mod(n, 'HWIC-2T'); } pc('A'); pc('B'); wire('R1', 's0/0/0', 'R2', 's0/0/0'); wire('A', undefined, 'R1', 'g0/0'); wire('B', undefined, 'R2', 'g0/0');
  const c = (me, pe, lan, far) => `ipv6 unicast-routing; int s0/0/0; ip address 10.0.0.${me} 255.255.255.252; no shut; int tunnel 0; ipv6 address 2001:db8:99::${me}/64; tunnel source s0/0/0; tunnel destination 10.0.0.${pe}; tunnel mode ipv6ip; exit; int g0/0; ipv6 address 2001:db8:${lan}::1/64; no shut; ipv6 route 2001:db8:${far}::/64 ${me === 1 ? '2001:db8:99::2' : 'tunnel0'}`;
  conf('R1', c(1, 2, 1, 2)); conf('R2', c(2, 1, 2, 1)); set('A', '', '', 'auto'); set('B', '', '', 'auto'); run(6); ck('tunnel ' + ga('B'), can('A', ga('B'))); conf('R1', 'int s0/0/0; ipv6 address 2001:db8:5::1/64'); conf('R2', 'int s0/0/0; ipv6 address 2001:db8:5::2/64'); ck('serial', can('R1', '2001:db8:5::2'));
});
T('Saqlash, yuklash va running-config', ck => {
  two(); conf('R1', 'ipv6 router ospf 1; router-id 1.1.1.1; exit; int g0/0; ipv6 ospf 1 area 0; ipv6 address fe80::1 link-local; ipv6 route 2001:db8:2::/64 2001:db8:12::2 5; ipv6 access-list F; permit ipv6 any any; ipv6 dhcp pool P; address prefix 2001:db8:1::/64'); const r = show('R1', 'show running-config');
  for (const x of ['ipv6 unicast-routing', ' ipv6 address 2001:DB8:1::1/64', ' ipv6 address FE80::1 link-local', ' ipv6 ospf 1 area 0', 'ipv6 router ospf 1', ' router-id 1.1.1.1', 'ipv6 route 2001:DB8:2::/64 2001:DB8:12::2 5', 'ipv6 access-list F', 'ipv6 dhcp pool P']) ck(x, r.includes(x));
  S.net.load(JSON.parse(JSON.stringify(S.net.toJSON()))); run(1); ck('yuklangach ping', can('A', '2001:db8:1::1'));
  dev('R9', '2911'); conf('R9', r.split('\n').filter(l => l.trim() && !/^(!|Building|Current|version|end|no service|ip classless)/.test(l.trim())).join('\n')); const v6 = s => s.split('\n').filter(l => /ipv6/.test(l)).join('\n'); ck('joylangan config bir xil', v6(show('R9', 'show running-config')) === v6(r));
});
T('Wi-Fi orqali IPv6', ck => { dev('R', '2911'); dev('AP', 'AP-PT'); dev('L', 'Wireless Tablet'); wire('R', 'g0/0', 'AP', undefined); conf('R', 'ipv6 unicast-routing; int g0/0; ipv6 address 2001:db8:1::1/64; no shut'); D('L').wifi = { ssid: 'Default', auth: 'none', key: '' }; set('L', '', '', 'auto'); run(8); ck('SLAAC ' + ga('L'), /^2001:DB8:1:/.test(ga('L'))); ck('ping', can('L', '2001:db8:1::1')); });
T('Xato buyruqlar tushunarli rad etiladi', ck => {
  dev('R', '2911'); const t = (...l) => show('R', 'configure terminal', ...l, 'end'); ck('maska', /Invalid input/.test(t('int g0/0', 'ipv6 address 2001:db8::1'))); ck("ospf routing'siz", /unicast-routing/.test(t('int g0/0', 'ipv6 ospf 1 area 0'))); ck('ustma-ust', /overlapping/.test(t('int g0/0', 'ipv6 address 2001:db8:1::1/64', 'int g0/1', 'ipv6 address 2001:db8:1::2/64'))); ck('LL next-hop', /Interface has to be specified/.test(t('ipv6 route ::/0 fe80::1')));
  dev('W', '2960'); ck('switchport', /interface vlan/.test(show('W', 'configure terminal', 'int f0/1', 'ipv6 address 2001:db8::1/64')));
});
done();
