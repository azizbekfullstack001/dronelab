// Provayder tomoni: ISP routeri va WWW serveri, R2 ni internetga sozlash buyruqlari (3D siz, node sinovlarida ham ishlaydi).
import { nic, port } from '../net/engine.js';

export const WAN = ['ISP', 'WWW'], isWan = l => WAN.includes(l.a.dev.name) || WAN.includes(l.b.dev.name);
const HOSTS = ['www.oxu.uz', 'oxu.uz', 'kutubxona.oxu.uz', 'tezlik.uz'];
export function ensureWan(net) {
  let r = net.byName('ISP'), w = net.byName('WWW'); if (!r) { r = net.add('router', 560, -160, 'ISP', '2911'); r.hostname = 'ISP'; } if (!w) { w = net.add('server', 420, -160, 'WWW', 'Server'); w.hostname = 'WWW'; }
  const g0 = r.ifaces.get('GigabitEthernet0/0'), g1 = r.ifaces.get('GigabitEthernet0/1'); Object.assign(g0, { ip: '203.0.113.1', mask: '255.255.255.252', adminUp: true }); Object.assign(g1, { ip: '8.8.8.1', mask: '255.255.255.0', adminUp: true });
  Object.assign(nic(w), { ip: '8.8.8.8', mask: '255.255.255.0' }); w.gateway = '8.8.8.1'; w.services.http.on = true; w.services.dns.on = true; w.services.dns.records = HOSTS.map(name => ({ name, type: 'A', ip: '8.8.8.8' }));
  for (const l of [g0.link, g1.link]) if (l && !net.cableOk(l)) net.unlink(l);
  if (!g1.link && !nic(w).link) net.connect(g1, nic(w), 'cross'); const out = port(net.byName('R2'), 'GigabitEthernet0/0/1'); if (out && !out.link && !g0.link) net.connect(out, g0, 'cross');
}
export const R2CMDS = ['hostname R2', 'interface GigabitEthernet0/0/0', 'ip address 192.168.10.1 255.255.255.0', 'ip nat inside', 'no shutdown', 'exit', 'interface GigabitEthernet0/0/1', 'ip address 203.0.113.2 255.255.255.252', 'ip nat outside', 'no shutdown', 'exit', 'ip route 0.0.0.0 0.0.0.0 203.0.113.1', 'access-list 1 permit 192.168.10.0 0.0.0.255', 'ip nat inside source list 1 interface GigabitEthernet0/0/1 overload', 'ip dhcp excluded-address 192.168.10.1 192.168.10.99', 'ip dhcp excluded-address 192.168.10.200 192.168.10.254', 'ip dhcp pool OFIS', 'network 192.168.10.0 255.255.255.0', 'default-router 192.168.10.1', 'dns-server 8.8.8.8'];

