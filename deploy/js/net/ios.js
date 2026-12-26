// Cisco IOS buyruqlar qatori (router 2911 va switch 2960): rejimlar, qisqartmalar (conf t, int g0/0, sh ip int br),
// "?" yordami, Tab bilan to'ldirish, xato xabarlari va show buyruqlarining IOS formatidagi chiqishi.
import { install } from './ios-admin.js';
import { install6 } from './ios6.js';
import { installSec } from './ios-sec.js';
import { installAccess } from './ios-access.js';
import { installDev } from './ios-dev.js';
import { validIp, validMask, maskLen, ip2n, n2ip, netOf, sameNet, shortIf, makeSubif, makeSvi, devConfig, applyConfig, ping, tracert, route, isL3, dynRoutes, classful, neighbors, mkNat, nic } from './engine.js';
// buyruq kimga ruxsat: 'router' | 'switch' | 'l3' (router yoki multilayer switch) | 'ml' (faqat multilayer switch)
const ESW = /^(no )?(switchport|vlan |show vlan|show mac|show interfaces (trunk|switchport)|spanning-tree portfast)/;
const allowed = (p, d) => !p.only || (p.only === 'switch' && d.type === 'router' && !!d.vlans && ESW.test(p.w.join(' '))) || (p.only === d.type && !(d.fw && p.only === 'router')) || (p.only === 'l3' && (d.type === 'router' || d.l3cap || d.fw)) || (p.only === 'ml' && d.l3cap) || (p.only === 'fw' && d.fw) || (p.only === 'rt' && d.type === 'router' && !d.fw);

const pad = (s, n) => String(s).padEnd(n);
const IOSV = {
  C2900: ['C2900 Software (C2900-UNIVERSALK9-M), Version 15.1(4)M4', 'c2900-universalk9-mz.SPA.151-4.M4.bin', 'CISCO2911/K9'],
  C1900: ['C1900 Software (C1900-UNIVERSALK9-M), Version 15.1(4)M4', 'c1900-universalk9-mz.SPA.151-4.M4.bin', 'CISCO1941/K9'],
  ISR4300: ['ISR Software (X86_64_LINUX_IOSD-UNIVERSALK9-M), Version 16.6.4, RELEASE SOFTWARE (fc3)', 'isr4300-universalk9.16.06.04.SPA.bin', 'ISR4331/K9'],
  C1841: ['1841 Software (C1841-ADVIPSERVICESK9-M), Version 12.4(15)T1', 'c1841-advipservicesk9-mz.124-15.T1.bin', '1841'],
  C2800: ['2800 Software (C2800NM-ADVIPSERVICESK9-M), Version 12.4(15)T1', 'c2800nm-advipservicesk9-mz.124-15.T1.bin', '2811'],
  C2600: ['C2600 Software (C2600-I-M), Version 12.2(28)', 'c2600-i-mz.122-28.bin', '2620XM'],
  C2960: ['C2960 Software (C2960-LANBASEK9-M), Version 15.0(2)SE4', 'c2960-lanbasek9-mz.150-2.SE4.bin', 'WS-C2960-24TT-L'],
  C2950: ['C2950 Software (C2950-I6Q4L2-M), Version 12.1(22)EA4', 'c2950-i6q4l2-mz.121-22.EA4.bin', 'WS-C2950-24'],
  C3560: ['C3560 Software (C3560-ADVIPSERVICESK9-M), Version 12.2(37)SE1', 'c3560-advipservicesk9-mz.122-37.SE1.bin', 'WS-C3560-24PS'],
  C3650: ['IOS-XE Software, Catalyst L3 Switch Software (CAT3K_CAA-UNIVERSALK9-M), Version 16.3.2', 'cat3k_caa-universalk9.16.03.02.SPA.bin', 'WS-C3650-24PS'],
  C9300: ['IOS-XE Software, Catalyst L3 Switch Software (CAT9K_IOSXE), Version 17.9.4, RELEASE SOFTWARE (fc1)', 'cat9k_iosxe.17.09.04.SPA.bin', 'C9300-24P'],
  C1000: ['C1000 Software (C1000-UNIVERSALK9-M), Version 15.2(7)E8, RELEASE SOFTWARE (fc1)', 'c1000-universalk9-mz.152-7.E8.bin', 'C1000-8T-2G-L'],
  C800: ['C800 Software (C800-UNIVERSALK9-M), Version 15.5(3)M', 'c800-universalk9-mz.SPA.155-3.M.bin', 'C819G'],
  CGR1000: ['CGR1000 Software (CGR1000-UNIVERSALK9-M), Version 15.4(3)M', 'cgr1000-universalk9-mz.SPA.154-3.M.bin', 'CGR1240/K9'],
  IE2000: ['IE2000 Software (IE2000-UNIVERSALK9-M), Version 15.2(4)EA', 'ie2000-universalk9-mz.152-4.EA.bin', 'IE-2000-8TC'],
  ASA: ['Cisco Adaptive Security Appliance Software Version 9.6(1)', 'asa961-lfbff-k8.SPA', 'ASA5506']
};
const iosv = d => IOSV[d.ios] || IOSV[d.type === 'router' ? 'C2900' : 'C2960'];
const HELP = {
  router: 'Enable a routing process', ospf: 'Open Shortest Path First (OSPF)', rip: 'Routing Information Protocol (RIP)', area: 'Set the OSPF area ID', 'passive-interface': 'Suppress routing updates on an interface', version: 'Set routing protocol version', 'auto-summary': 'Enable automatic network number summarization', 'router-id': 'router-id for this OSPF process', protocols: 'IP routing protocol process parameters and statistics',
  routing: 'Enable IP routing', 'helper-address': 'Specify a destination address for UDP broadcasts',
  enable: 'Turn on privileged commands', disable: 'Turn off privileged commands', configure: 'Enter configuration mode', terminal: 'Configure from the terminal',
  show: 'Show running system information', ping: 'Send echo messages', traceroute: 'Trace route to destination', exit: 'Exit from the EXEC', end: 'Exit to privileged mode',
  copy: 'Copy from one file to another', write: 'Write running configuration to memory', reload: 'Halt and perform a cold restart', hostname: 'Set system\'s network name',
  interface: 'Select an interface to configure', vlan: 'Vlan commands', ip: 'Global IP configuration subcommands', no: 'Negate a command or set its defaults',
  shutdown: 'Shutdown the selected interface', description: 'Interface specific description', switchport: 'Set switching mode characteristics',
  encapsulation: 'Set encapsulation type for an interface', name: 'Ascii name of the VLAN', line: 'Configure a terminal line', password: 'Set a password',
  login: 'Enable password checking', banner: 'Define a login banner', service: 'Modify use of network based services', do: 'To run exec commands in config mode',
  network: 'Network number and mask', 'default-router': 'Default routers', 'dns-server': 'DNS servers', running: 'Current operating configuration',
  'running-config': 'Current operating configuration', 'startup-config': 'Contents of startup configuration', erase: 'Erase a filesystem', clear: 'Reset functions',
  address: 'Set the IP address of an interface', route: 'Establish static routes', dhcp: 'Configure DHCP server and relay parameters', 'default-gateway': 'Specify default gateway (if not routing IP)'
};

// buyruq naqshlari: so'zlar, <ip> <mask> <num> <word> <if> <rest> joy egalari
const P = (pat, fn, only) => ({ w: pat.split(' '), fn, only });
const SHOW = [
  P('show running-config', c => c.showRun()), P('show startup-config', c => c.showStart()), P('show ip interface brief', c => c.showIpIntBr()),
  P('show ip route', c => c.showRoute()), P('show vlan brief', c => c.showVlan(), 'switch'), P('show vlan', c => c.showVlan(), 'switch'),
  P('show mac address-table', c => c.showMac(), 'switch'), P('show arp', c => c.showArp()), P('show version', c => c.showVer()),
  P('show interfaces trunk', c => c.showTrunk(), 'switch'), P('show ip dhcp binding', c => c.showBind(), 'l3'), P('show cdp neighbors', c => c.showCdp()), P('show ip protocols', c => c.showProto(), 'l3'), P('show access-lists', c => c.showAcl()), P('show ip nat translations', c => c.showNat(), 'rt'),
  P('show ephone', c => c.showEphone(), 'rt'), P('show telephony-service', c => c.showEphone(), 'rt'), P('show interface ip brief', c => c.showIpIntBr(), 'fw'), P('show nameif', c => c.showNameif(), 'fw'), P('show route', c => c.showRoute(), 'fw'), P('show ip ospf neighbor', c => c.showOspfNb(), 'l3'), P('show ip rip database', c => c.showRipDb(), 'l3'),
  P('show interfaces <if>', (c, a) => c.showIf(a[0])), P('show history', c => c.out(c.hist.slice(-10).map(h => '  ' + h).join('\n')))
];
const EXECU = [P('enable', c => c.doEnable()), P('ping <word>', (c, a) => c.doPing(a[0])), P('traceroute <word>', (c, a) => c.doTrace(a[0])), P('exit', c => c.logout()), P('logout', c => c.logout()), ...SHOW];
const EXECP = [
  P('disable', c => { c.mode = 'user'; }), P('configure terminal', c => { c.out('Enter configuration commands, one per line.  End with CNTL/Z.'); c.mode = 'config'; }), P('configure', c => { c.out('Configuring from terminal, memory, or network [terminal]? '); c.mode = 'config'; }),
  P('copy running-config startup-config', c => c.save(true)), P('write memory', c => c.save()), P('write', c => c.save()),
  P('erase startup-config', c => { c.dev.saved = null; c.out('Erasing the nvram filesystem will remove all configuration files! Continue? [confirm]\n[OK]\nErase of nvram: complete'); }),
  P('reload', c => c.reload()), P('clear mac address-table', c => { c.dev.macTable = []; }, 'switch'), P('clear arp-cache', c => c.dev.arp.clear()),
  ...EXECU.filter(p => p.w[0] !== 'enable')
];
const CONF = [
  P('hostname <word>', (c, a) => { c.dev.hostname = a[0]; }), P('enable secret <word>', (c, a) => { c.dev.enableSecret = a[0]; }), P('enable password <word>', (c, a) => { c.dev.enableSecret = a[0]; }),
  P('no enable secret', c => { c.dev.enableSecret = ''; }), P('banner motd <rest>', (c, a) => { c.dev.banner = a[0].replace(/^(\S)(.*)\1$/, '$2'); }),
  P('interface range <rest>', (c, a) => c.ifRange(a[0])), P('interface <if>', (c, a) => c.enterIf(a[0])),
  P('vlan <num>', (c, a) => { const v = +a[0]; if (v < 1 || v > 4094) return c.err('% Bad VLAN list'); if (!c.dev.vlans.has(v)) c.dev.vlans.set(v, 'VLAN' + String(v).padStart(4, '0')); c.mode = 'vlan'; c.ctx = v; }, 'switch'),
  P('no vlan <num>', (c, a) => { const v = +a[0]; if (v === 1 || v >= 1002) return c.err('%Default VLAN ' + v + ' may not be deleted.'); c.dev.vlans.delete(v); }, 'switch'),
  P('ip route <ip> <mask> <ip>', (c, a) => c.addRoute(a), 'l3'), P('no ip route <ip> <mask> <ip>', (c, a) => { c.dev.routes = c.dev.routes.filter(r => !(r.net === a[0] && r.mask === a[1] && r.nh === a[2])); }, 'l3'),
  P('ip routing', c => { if (c.dev.type === 'switch') { c.dev.ipRouting = true; c.dev.arp.clear(); } }, 'l3'), P('no ip routing', c => { if (c.dev.type === 'switch') { c.dev.ipRouting = false; c.dev.arp.clear(); } else c.out('% IP routing o\'chirildi — bu simulyatorda router doim marshrutlaydi'); }, 'l3'),
  P('ip default-gateway <ip>', (c, a) => { c.dev.gateway = a[0]; }, 'switch'),
  P('ip dhcp pool <word>', (c, a) => { if (!c.dev.pools.has(a[0])) c.dev.pools.set(a[0], { network: '', mask: '', gw: '', dns: '' }); c.mode = 'dhcp'; c.ctx = a[0]; }, 'l3'),
  P('ip dhcp excluded-address <ip> <ip>', (c, a) => c.dev.excluded.push([a[0], a[1]]), 'l3'), P('ip dhcp excluded-address <ip>', (c, a) => c.dev.excluded.push([a[0], a[0]]), 'l3'),
  P('no ip dhcp pool <word>', (c, a) => c.dev.pools.delete(a[0]), 'l3'),
  P('no ip domain-lookup', c => { c.dev.noLookup = true; }), P('ip domain-name <word>', () => {}), P('service password-encryption', c => { c.dev.pwEnc = true; }),
  P('line console <num>', c => { c.mode = 'line'; c.ctx = 'con'; }), P('line vty <num> <num>', c => { c.mode = 'line'; c.ctx = 'vty'; }),
  P('username <word> password <word>', (c, a) => { c.dev.users = { ...(c.dev.users || {}), [a[0]]: a[1] }; }), P('username <word> secret <word>', (c, a) => { c.dev.users = { ...(c.dev.users || {}), [a[0]]: a[1] }; }),
  P('username <word> privilege <num> secret <word>', (c, a) => { c.dev.users = { ...(c.dev.users || {}), [a[0]]: a[2] }; }), P('username <word> privilege <num> password <word>', (c, a) => { c.dev.users = { ...(c.dev.users || {}), [a[0]]: a[2] }; }),
  P('crypto key generate rsa', c => c.out(`The name for the keys will be: ${c.dev.hostname}\nChoose the size of the key modulus in the range of 360 to 4096 for your\n  General Purpose Keys. Choosing a key modulus greater than 512 may take\n  a few minutes.\n\nHow many bits in the modulus [512]: 1024\n% Generating 1024 bit RSA keys, keys will be non-exportable...[OK]`)),
  P('crypto key generate rsa <rest>', c => c.out('% Generating 1024 bit RSA keys, keys will be non-exportable...[OK]')), P('ip ssh version <num>', () => {}), P('ip ssh <rest>', () => {}),
  P('spanning-tree mode <word>', () => {}), P('spanning-tree vlan <rest>', () => {}), P('spanning-tree portfast default', () => {}),
  P('cdp run', () => {}), P('no cdp run', () => {}), P('lldp run', () => {}), P('clock timezone <rest>', () => {}), P('ntp server <ip>', () => {}), P('logging <rest>', () => {}),
  P('ip name-server <ip>', (c, a) => { c.dev.dns = a[0]; }), P('no service password-encryption', c => { c.dev.pwEnc = false; }), P('no banner motd', c => { c.dev.banner = ''; }),
P('router eigrp <num>', c => c.err('% EIGRP bu simulyatorda hali yo\'q — statik marshrut (ip route) ishlating')),
  P('router ospf <num>', (c, a) => { if (!c.dev.ospf || c.dev.ospf.pid !== +a[0]) c.dev.ospf = { pid: +a[0], nets: [], passive: [], rid: '', defOrig: false }; c.mode = 'router'; c.ctx = 'ospf'; c.dirty(); }, 'l3'),
  P('router rip', c => { if (!c.dev.rip) c.dev.rip = { nets: [], passive: [], v2: false, autoSum: true, defOrig: false }; c.mode = 'router'; c.ctx = 'rip'; c.dirty(); }, 'l3'),
  P('no router ospf <num>', c => { c.dev.ospf = null; c.dirty(); }, 'l3'), P('no router rip', c => { c.dev.rip = null; c.dirty(); }, 'l3'),
  P('access-list <word> <rest>', (c, a) => { let words = a[1].split(/\s+/); const num = +a[0], ext = !(num >= 1 && num <= 99); if (words[0] === 'extended' || words[0] === 'standard') words = words.slice(1); if (words[0] === 'remark') return; const e = parseAce(words, ext); if (!e) return c.out('% Invalid input: ' + a[1]); c.dev.acls = c.dev.acls || {}; (c.dev.acls[a[0]] = c.dev.acls[a[0]] || []).push(e); }),
  P('no access-list <word>', (c, a) => { if (c.dev.acls) delete c.dev.acls[a[0]]; }),
  P('ip nat inside source list <word> interface <ifn> overload', (c, a) => { const n = parseIf(c.dev, a[1]); c.natCfg().pats = c.natCfg().pats.filter(r => r.acl !== a[0]); c.natCfg().pats.push({ acl: a[0], outIf: n ? n.name : '' }); }, 'rt'),
  P('ip nat inside source static <ip> <ip>', (c, a) => { c.natCfg().statics.push({ local: a[0], global: a[1] }); }, 'rt'),
  P('no ip nat inside source static <ip> <ip>', (c, a) => { if (c.dev.nat) c.dev.nat.statics = c.dev.nat.statics.filter(x => !(x.local === a[0] && x.global === a[1])); }, 'rt'),
  P('no ip nat inside source list <word> interface <ifn> overload', (c, a) => { if (c.dev.nat) c.dev.nat.pats = c.dev.nat.pats.filter(r => r.acl !== a[0]); }, 'rt'),
  P('telephony-service', c => { c.dev.tel = c.dev.tel || { maxEphones: 0, maxDn: 0, src: '', port: 2000, auto: null, ephones: [] }; c.dev.ephoneDns = c.dev.ephoneDns || new Map(); c.mode = 'tel'; }, 'rt'),
  P('ephone-dn <num>', (c, a) => { const t = +a[0], T = c.dev.tel; if (!T || !T.maxDn) return c.out('% Avval telephony-service ichida max-dn ni sozlang'); if (t > T.maxDn) return c.out(`% Ephone-dn ${t} exceeds max-dn ${T.maxDn}`); c.dev.ephoneDns = c.dev.ephoneDns || new Map(); if (!c.dev.ephoneDns.has(t)) { c.dev.ephoneDns.set(t, ''); c.out(`%LINK-3-UPDOWN: Interface ephone_dsp DN ${t}.1, changed state to up`); } c.mode = 'edn'; c.ctx = t; }, 'rt'),
  P('route <word> <ip> <mask> <ip>', (c, a) => c.addRoute([a[1], a[2], a[3]]), 'fw'),
  P('dhcpd address <rest>', (c, a) => { const m = a[0].match(/^(\S+)-(\S+)\s+(\S+)$/); if (!m || !validIp(m[1]) || !validIp(m[2])) return c.out('% Invalid input'); const i = c.byNameif(m[3]); if (!i || !i.ip) return c.out(`ERROR: ${m[3]} interfeysida IP yo'q`); const net = n2ip(netOf(i.ip, i.mask)); c.dev.pools.set(m[3], { network: net, mask: i.mask, gw: i.ip, dns: (c.dev.pools.get(m[3]) || {}).dns || '' }); c.dev.excluded = c.dev.excluded.filter(e => e.tag !== m[3]); const n0 = ip2n(net), b = (n0 | (~ip2n(i.mask) >>> 0)) >>> 0; c.dev.excluded.push(Object.assign([n2ip(n0 + 1), n2ip(ip2n(m[1]) - 1)], { tag: m[3] }), Object.assign([n2ip(ip2n(m[2]) + 1), n2ip(b - 1)], { tag: m[3] })); }, 'fw'),
  P('dhcpd dns <ip>', (c, a) => { for (const p of c.dev.pools.values()) p.dns = a[0]; }, 'fw'), P('dhcpd enable <word>', () => {}, 'fw'),
  P('access-group <word> in interface <word>', (c, a) => { const i = c.byNameif(a[1]); if (!i) return c.out(`ERROR: '${a[1]}' nomli interfeys yo'q`); i.aclIn = a[0]; }, 'fw'),
  P('ip route <ip> <mask> <ifn>', (c, a) => c.addRoute(a, true), 'l3'), P('no ip route <ip> <mask> <ifn>', (c, a) => { const n = parseIf(c.dev, a[2]); c.dev.routes = c.dev.routes.filter(r => !(r.net === a[0] && r.mask === a[1] && r.ifname === (n && n.name))); c.dirty(); }, 'l3'),
  P('no ip proxy-arp', c => { c.dev.noProxyArp = true; }, 'l3'), P('ip proxy-arp', c => { c.dev.noProxyArp = false; }, 'l3'),
  P('end', c => c.end()), P('exit', c => { c.mode = 'priv'; }), P('do <rest>', (c, a) => c.run(a[0], 'priv'))
];
const IFC = [
  P('ip address <ip> <mask>', (c, a) => c.eachIf(i => c.setIp(i, a[0], a[1]))), P('no ip address', c => c.eachIf(i => { i.ip = ''; i.mask = ''; })),
  P('shutdown', c => c.eachIf(i => c.setAdmin(i, false))), P('no shutdown', c => c.eachIf(i => c.setAdmin(i, true))),
  P('description <rest>', (c, a) => c.eachIf(i => { i.desc = a[0]; })), P('no description', c => c.eachIf(i => { i.desc = ''; })),
  P('ip nat inside', c => c.eachIf(i => { c.natCfg().ins.add(i.name); c.natCfg().outs.delete(i.name); }), 'rt'), P('ip nat outside', c => c.eachIf(i => { c.natCfg().outs.add(i.name); c.natCfg().ins.delete(i.name); }), 'rt'),
  P('no ip nat inside', c => c.eachIf(i => c.dev.nat && c.dev.nat.ins.delete(i.name)), 'rt'), P('no ip nat outside', c => c.eachIf(i => c.dev.nat && c.dev.nat.outs.delete(i.name)), 'rt'),
  P('ip access-group <word> <word>', (c, a) => c.eachIf(i => { if (a[1] === 'in') i.aclIn = a[0]; else if (a[1] === 'out') i.aclOut = a[0]; else c.out('% Invalid input'); })),
  P('no ip access-group <word> <word>', (c, a) => c.eachIf(i => { if (a[1] === 'in') i.aclIn = ''; else i.aclOut = ''; })),
  P('ip address dhcp', c => c.eachIf(i => { if (c.dev.type === 'switch' && !i.svi && !i.routed) return c.out('% Invalid input'); i.dhcpClient = true; i.ip = ''; i.mask = ''; i.dhcpT = -99; })),
  P('clock rate <num>', (c, a) => c.eachIf(i => { if (!/^Serial/.test(i.name)) return c.out('% Invalid input'); const l = i.link; if (l && l.dce && l.dce !== i) return c.out('This command applies only to DCE interfaces'); i.clock = +a[0]; })),
  P('switchport voice vlan <num>', (c, a) => c.eachIf(i => { const v = +a[0]; if (!c.dev.vlans.has(v)) c.dev.vlans.set(v, 'VLAN' + String(v).padStart(4, '0')); i.voiceVlan = v; }), 'switch'),
  P('no switchport voice vlan', c => c.eachIf(i => { i.voiceVlan = 0; }), 'switch'),
  P('nameif <word>', (c, a) => c.eachIf(i => { i.nameif = a[0]; if (i.sec == null || i.sec === 0) { i.sec = a[0] === 'inside' ? 100 : 0; c.out(`INFO: Security level for "${a[0]}" set to ${i.sec} by default.`); } }), 'fw'),
  P('security-level <num>', (c, a) => c.eachIf(i => { i.sec = Math.max(0, Math.min(100, +a[0])); }), 'fw'),
  P('no switchport', c => c.eachIf(i => c.setRouted(i, true)), 'ml'), P('switchport', c => c.eachIf(i => c.setRouted(i, false)), 'ml'),
  P('switchport trunk encapsulation dot1q', c => c.eachIf(i => { i.enc = true; }), 'ml'), P('switchport trunk encapsulation isl', c => c.out('% ISL bu simulyatorda yo\'q — dot1q ishlating'), 'ml'),
  P('ip helper-address <ip>', (c, a) => c.eachIf(i => { i.helper = a[0]; }), 'l3'), P('no ip helper-address', c => c.eachIf(i => { i.helper = ''; }), 'l3'),
  P('switchport mode access', c => c.eachIf(i => c.swMode(i, 'access')), 'switch'), P('switchport mode trunk', c => c.eachIf(i => c.swMode(i, 'trunk')), 'switch'),
  P('switchport access vlan <num>', (c, a) => c.eachIf(i => c.accessVlan(i, +a[0])), 'switch'), P('no switchport access vlan', c => c.eachIf(i => { i.accessVlan = 1; }), 'switch'),
  P('switchport trunk native vlan <num>', (c, a) => c.eachIf(i => { i.nativeVlan = +a[0]; }), 'switch'),
  P('switchport trunk allowed vlan <rest>', (c, a) => c.eachIf(i => { i.allowed = a[0].replace(/^all$/i, 'all').replace(/\s/g, ''); }), 'switch'),
  P('encapsulation dot1Q <num> native', (c, a) => c.encap(+a[0], true), 'router'), P('encapsulation dot1Q <num>', (c, a) => c.encap(+a[0]), 'router'),
  P('speed <word>', () => {}), P('duplex <word>', () => {}), P('bandwidth <num>', () => {}), P('clock rate <num>', () => {}), P('no ip address dhcp', () => {}),
  P('switchport nonegotiate', () => {}), P('switchport port-security', () => {}), P('switchport port-security <rest>', () => {}), P('no switchport port-security', () => {}), P('spanning-tree bpduguard enable', () => {}), P('no spanning-tree portfast', () => {}),
 P('spanning-tree portfast', c => c.out('%Warning: portfast should only be enabled on ports connected to a single\n host. Connecting hubs, concentrators, switches, bridges, etc... to this\n interface  when portfast is enabled, can cause temporary bridging loops.\n Use with CAUTION'), 'switch'),
  P('interface range <rest>', (c, a) => c.ifRange(a[0])), P('interface <if>', (c, a) => c.enterIf(a[0])),
  P('exit', c => { c.mode = 'config'; c.ctx = null; }), P('end', c => c.end()), P('do <rest>', (c, a) => c.run(a[0], 'priv'))
];
const VLAN = [P('name <word>', (c, a) => { c.dev.vlans.set(c.ctx, a[0]); }), P('exit', c => { c.mode = 'config'; }), P('end', c => c.end()), P('do <rest>', (c, a) => c.run(a[0], 'priv'))];
const DHCP = [
  P('network <ip> <mask>', (c, a) => Object.assign(c.dev.pools.get(c.ctx), { network: a[0], mask: a[1] })), P('default-router <ip>', (c, a) => { c.dev.pools.get(c.ctx).gw = a[0]; }),
  P('dns-server <ip>', (c, a) => { c.dev.pools.get(c.ctx).dns = a[0]; }), P('option 150 ip <ip>', (c, a) => { c.dev.pools.get(c.ctx).tftp = a[0]; }), P('exit', c => { c.mode = 'config'; }), P('end', c => c.end()), P('do <rest>', (c, a) => c.run(a[0], 'priv'))
];
const LINE = [P('transport input <rest>', () => {}), P('exec-timeout <rest>', () => {}), P('logging synchronous', () => {}), P('login local', c => { if (c.ctx === 'con') c.dev.consoleLogin = true; }), P('privilege level <num>', () => {}), P('no login', c => { if (c.ctx === 'con') c.dev.consoleLogin = false; }), P('password <word>', (c, a) => { if (c.ctx === 'con') c.dev.consolePw = a[0]; else c.dev.vtyPw = a[0]; }), P('login', c => { if (c.ctx === 'con') c.dev.consoleLogin = true; }), P('exit', c => { c.mode = 'config'; }), P('end', c => c.end()), P('do <rest>', (c, a) => c.run(a[0], 'priv'))];
// ACL qatori: permit|deny [proto] src [wild] [dst [wild]] [eq port]
const PORTS = { www: 80, http: 80, domain: 53, dns: 53, smtp: 25, pop3: 110, ftp: 21, telnet: 23, ssh: 22, bootps: 67 };
function parseAce(words, ext) {
  const w = [...words]; const act = w.shift(); if (!/^(permit|deny)$/.test(act)) return null;
  let proto = 'ip'; if (ext) { proto = w.shift(); if (!/^(ip|icmp|tcp|udp)$/.test(proto)) return null; }
  const addr = () => { const a = w.shift(); if (a === 'any') return { ip: '0.0.0.0', wild: '255.255.255.255', txt: 'any' }; if (a === 'host') { const h = w.shift(); return validIp(h) ? { ip: h, wild: '0.0.0.0', txt: 'host ' + h } : null; } if (!validIp(a)) return null; const wl = w[0] && validIp(w[0]) ? w.shift() : '0.0.0.0'; return { ip: a, wild: wl, txt: wl === '0.0.0.0' ? a : a + ' ' + wl }; };
  const src = addr(); if (!src) return null; let dst = null, port = 0;
  if (ext) { dst = addr(); if (!dst) return null; if (w[0] === 'eq') { w.shift(); const pv = w.shift(); port = PORTS[pv] || +pv || 0; } }
  return { act, proto, src, dst, port, txt: words.join(' ') };
}
const RT = fn => (c, a) => { fn(c, c.dev[c.ctx], a); c.dirty(); };
const ROUTER = [
  P('network <ip> <ip> area <num>', RT((c, o, a) => { if (c.ctx !== 'ospf') return c.out('% Invalid input: RIP da "network <tarmoq>" yoziladi'); if (!o.nets.some(n => n.net === a[0] && n.wild === a[1])) o.nets.push({ net: a[0], wild: a[1], area: +a[2] }); })),
  P('no network <ip> <ip> area <num>', RT((c, o, a) => { if (c.ctx === 'ospf') o.nets = o.nets.filter(n => !(n.net === a[0] && n.wild === a[1])); })),
  P('network <ip>', RT((c, o, a) => { if (c.ctx !== 'rip') return c.out('% Incomplete command. OSPF: network <tarmoq> <wildcard> area <raqam>'); const n = classful(a[0]); if (!o.nets.includes(n)) o.nets.push(n); })),
  P('no network <ip>', RT((c, o, a) => { if (c.ctx === 'rip') o.nets = o.nets.filter(n => n !== classful(a[0])); })),
  P('passive-interface <if>', RT((c, o, a) => { const n = parseIf(c.dev, a[0]); if (!n) return c.out('%Invalid interface type and number'); if (!o.passive.includes(n.name)) o.passive.push(n.name); })),
  P('no passive-interface <if>', RT((c, o, a) => { const n = parseIf(c.dev, a[0]); if (n) o.passive = o.passive.filter(x => x !== n.name); })),
  P('router-id <ip>', RT((c, o, a) => { if (c.ctx === 'ospf') { o.rid = a[0]; c.out('Reload or use "clear ip ospf process" command, for this to take effect'); } })),
  P('version <num>', RT((c, o, a) => { if (c.ctx === 'rip') o.v2 = +a[0] === 2; })), P('no auto-summary', RT((c, o) => { o.autoSum = false; })), P('auto-summary', RT((c, o) => { o.autoSum = true; })),
  P('default-information originate', RT((c, o) => { o.defOrig = true; })), P('no default-information originate', RT((c, o) => { o.defOrig = false; })),
  P('redistribute <rest>', () => {}), P('log-adjacency-changes', () => {}),
  P('exit', c => { c.mode = 'config'; c.ctx = null; }), P('end', c => c.end()), P('do <rest>', (c, a) => c.run(a[0], 'priv'))
];
const TEL = [
  P('max-ephones <num>', (c, a) => { c.dev.tel.maxEphones = +a[0]; }), P('max-dn <num>', (c, a) => { c.dev.tel.maxDn = +a[0]; }),
  P('ip source-address <ip> port <num>', (c, a) => { c.dev.tel.src = a[0]; c.dev.tel.port = +a[1]; }),
  P('auto assign <num> to <num>', (c, a) => { c.dev.tel.auto = [+a[0], +a[1]]; }), P('auto-reg-ephone', () => {}), P('create cnf-files', c => c.out('Creating CNF files')),
  P('exit', c => { c.mode = 'config'; }), P('end', c => c.end()), P('do <rest>', (c, a) => c.run(a[0], 'priv'))
];
const EDN = [P('number <word>', (c, a) => { c.dev.ephoneDns.set(c.ctx, a[0]); }), P('exit', c => { c.mode = 'config'; c.ctx = null; }), P('end', c => c.end()), P('do <rest>', (c, a) => c.run(a[0], 'priv'))];
const TABLE = { tel: TEL, edn: EDN, router: ROUTER, user: EXECU, priv: EXECP, config: CONF, if: IFC, subif: IFC, range: IFC, vlan: VLAN, dhcp: DHCP, line: LINE };
const SUFFIX = { user: '>', priv: '#', config: '(config)#', if: '(config-if)#', subif: '(config-subif)#', range: '(config-if-range)#', vlan: '(config-vlan)#', dhcp: '(dhcp-config)#', line: '(config-line)#', router: '(config-router)#', tel: '(config-telephony)#', edn: '(config-ephone-dn)#' };

// interfeys nomi: g0/0, gig 0/1, fa0/5, GigabitEthernet0/0.10, vlan 10
export function parseIf(dev, s) {
  const t = s.replace(/\s+/g, '').toLowerCase();
  let m = t.match(/^(g|gi|gig|giga|gigabit|gigabitethernet)(\d+(?:\/\d+)*)(\.(\d+))?$/); if (m) return { name: 'GigabitEthernet' + m[2] + (m[3] || ''), sub: m[4] };
  m = t.match(/^(fo|for|fort|forty|fortygig|fortygigabitethernet)(\d+(?:\/\d+)*)(\.(\d+))?$/); if (m) return { name: 'FortyGigabitEthernet' + m[2] + (m[3] || ''), sub: m[4] };
  m = t.match(/^(f|fa|fas|fast|fastethernet)(\d+(?:\/\d+)*)(\.(\d+))?$/); if (m) return { name: 'FastEthernet' + m[2] + (m[3] || ''), sub: m[4] };
  m = t.match(/^(s|se|ser|seri|seria|serial)(\d+(?:\/\d+)*)(\.(\d+))?$/); if (m) return { name: 'Serial' + m[2] + (m[3] || ''), sub: m[4] };
  m = t.match(/^(e|et|eth|ethe|ether|ethernet)(\d+(?:\/\d+)*)$/); if (m) return { name: 'Ethernet' + m[2] };
  m = t.match(/^(lo|loo|loop|loopb|loopba|loopbac|loopback)(\d+)$/); if (m) return { name: 'Loopback' + m[2], virt: true };
  m = t.match(/^(tu|tun|tunn|tunne|tunnel)(\d+)$/); if (m) return { name: 'Tunnel' + m[2], virt: true };
  m = t.match(/^(po|por|port|port-channel)(\d+)$/); if (m) return { name: 'Port-channel' + m[2], virt: true };
  if (/^nu(ll?)?0$/.test(t)) return { name: 'Null0' };
  m = t.match(/^(v|vl|vla|vlan)(\d+)$/); if (m && (dev.type === 'switch' || dev.vlans)) return { name: 'Vlan' + m[2], svi: +m[2] };
  m = t.match(/^(vi|virtual-t|virtual-temp|virtual-template)(\d+)$/); if (m && dev.type === 'router') return { name: 'Virtual-Template' + m[2], virt: true };
  m = t.match(/^(modem|mod|dot11radio|dot11|async|as)(\d+(?:\/\d+)*)$/); if (m) { const nm = (/^m/.test(m[1]) ? 'Modem' : /^d/.test(m[1]) ? 'Dot11Radio' : 'Async') + m[2]; return { name: nm }; }
  return null;
}
const isIfTok = s => /^(g|gi|gig|giga|gigabit|gigabitethernet|f|fa|fas|fast|fastethernet|fo|forty|fortygig|fortygigabitethernet|v|vl|vla|vlan|s|se|ser|seri|seria|serial|e|et|eth|ethe|ether|ethernet|lo|loop|loopback|tu|tun|tunnel|po|port-channel|null|vi|virtual-t|virtual-temp|virtual-template|mod|modem|dot11|dot11radio|as|async)?[\d/.]*$/i.test(s);

let remoteConnect = null;
// telnet / SSH mijozi (kompyuter buyruq satri ham ishlatadi)
export const openRemote = (...a) => remoteConnect(...a);
const ARGN = { '<ip>': 'A.B.C.D', '<mask>': 'MASKA (255.255.255.0)', '<num>': '<raqam>', '<word>': 'WORD', '<if>': 'INTERFACE', '<ifn>': 'INTERFACE', '<rest>': 'LINE' };
export class IOS {
  constructor(dev, out) { this.dev = dev; this.out0 = out; this.mode = 'user'; this.ctx = null; this.hist = []; this.pw = null; this.booted = false; }
  out(t) { this.out0(t + '\n'); }
  err(t) { this.out(t); }
  prompt() { return this.dialog ? '' : this.pw ? 'Password: ' : this.dev.hostname + SUFFIX[this.mode]; }
  boot() {
    if (this.booted) return; this.booted = true;
    const [v, , hw] = iosv(this.dev), sw = this.dev.type === 'switch' && !this.dev.fw;
    if (this.dev.fw) { this.out(`${v}\nDevice Manager Version 7.6(1)\n\nCompiled on Fri 29-Apr-16 by builders\nSystem image file is "disk0:/${iosv(this.dev)[1]}"\n\nHardware:   ${this.dev.model}, 512 MB RAM\n\nType help or '?' for a list of available commands.\n`); return; }
    this.out(`${sw ? `\nSwitch Ports Model              SW Version            SW Image\n------ ----- -----               ----------            ----------\n*    1 ${pad(this.dev.ifaces.size, 6)}${pad(hw, 20)}${pad(v.match(/Version ([^,\s]+)/)[1], 22)}${hw.split('-')[1] || ''}\n\n` : ''}Cisco IOS Software, ${v}${/RELEASE/.test(v) ? '' : ', RELEASE SOFTWARE (fc1)'}\nTechnical Support: http://www.cisco.com/techsupport\nCopyright (c) 1986-2012 by Cisco Systems, Inc.\nCompiled by pt_team\n`);
    // NVRAM bo'sh bo'lsa (startup-config yo'q) — IOS boshlang'ich sozlash dialogini taklif qiladi
    if (!this.dev.saved) { this.dialog = true; this.out0('\n         --- System Configuration Dialog ---\n\nWould you like to enter the initial configuration dialog? [yes/no]: '); }
    else this.out('\nPress RETURN to get started!\n');
  }
  logout() { this.mode = 'user'; this.ctx = null; this.out(`\n${this.dev.hostname} con0 is now available\n\nPress RETURN to get started.\n`); }
  end() { this.mode = 'priv'; this.ctx = null; this.out('%SYS-5-CONFIG_I: Configured from console by console'); }

  // bitta qatorni bajarish
  exec(line) {
    if (this.dialog) {
      const a = line.trim().toLowerCase();
      if (/^no?$/.test(a)) { this.dialog = false; this.out('\n\nPress RETURN to get started!\n\n'); }
      else if (/^y(es?)?$/.test(a)) { this.dialog = false; this.out("\n% Bu simulyatorda setup dialogi yo'q — sozlamalarni buyruqlar bilan kiriting.\n\nPress RETURN to get started!\n\n"); }
      else this.out0("% Please answer 'yes' or 'no'.\nWould you like to enter the initial configuration dialog? [yes/no]: ");
      return;
    }
    if (this.pw) { const ok = line === this.dev.enableSecret; this.pw = null; if (ok) this.mode = 'priv'; else this.out('% Access denied'); return; }
    const L = line.trim();
    if (!L) return;
    this.hist.push(L); if (this.hist.length > 50) this.hist.shift();
    if (L.endsWith('?')) return this.help(L);
    this.run(L, this.mode);
  }
  run(L, mode) {
    const toks = L.split(/\s+/);
    const pats = TABLE[mode].filter(p => allowed(p, this.dev));
    let r = matchCmd(pats, toks, this.dev);
    // quyi rejimda faqat qisqartma sifatida mos kelib, global rejimda so'zma-so'z mos kelsa — global buyruq (masalan "ip route")
    if (r.ok && !r.exact && !['user', 'priv', 'config', 'sub'].includes(mode)) { const g = matchCmd(CONF.filter(p => allowed(p, this.dev)), toks, this.dev); if (g.ok && g.exact) r = { at: 0 }; }
    if (r.ok) {
      const before = this.mode; if (mode !== this.mode) { /* do ... */ }
      try { r.p.fn(this, r.args); } catch (e) { this.out('% ' + e.message); }
      if (mode !== before && this.mode === mode && mode === 'priv' && before !== 'priv') this.mode = before;
      return;
    }
    // IOS: quyi rejimda global buyruq yozilsa, (config) rejimiga qaytib bajariladi
    if (mode === this.mode && !['user', 'priv', 'config'].includes(mode)) {
      const r2 = matchCmd(CONF.filter(p => allowed(p, this.dev)), toks, this.dev);
      if (r2.ok && !['exit', 'end', 'do'].includes(r2.p.w[0])) { this.mode = 'config'; this.ctx = null; try { r2.p.fn(this, r2.args); } catch (e) { this.out('% ' + e.message); } return; }
    }
    if (r.amb) return this.out(`% Ambiguous command: "${L}"`);
    if (r.inc) { const w = [...new Set(pats.filter(p => toks.every((t, i) => p.w[i] && tokMatch(p.w[i], t, this.dev))).map(p => p.w[toks.length]).filter(Boolean))].slice(0, 14); return this.out('% Incomplete command.\n' + (w.length ? `! ${toks.join(' ')} ${w.length > 1 ? '{ ' + w.map(x => ARGN[x] || x).join(' | ') + ' }' : ARGN[w[0]] || w[0]}` : '')); }
    const pos = toks.slice(0, r.at).join(' ').length + (r.at ? 1 : 0);
    const pr = (mode === this.mode ? this.prompt() : '').length;
    if (mode === 'user' && TABLE.priv.some(p => p.w[0].startsWith(toks[0].toLowerCase()))) { this.out(`${' '.repeat(pr + pos)}^\n% Invalid input detected at '^' marker.\n${this.hint(toks, r.at, mode)}`); return; }
    this.out(`${' '.repeat(pr + pos)}^\n% Invalid input detected at '^' marker.\n${this.hint(toks, r.at, mode)}`);
  }
  help(L) {
    const body = L.slice(0, -1), endsSpace = body === '' || /\s$/.test(body), toks = body.trim() ? body.trim().split(/\s+/) : [];
    const pats = TABLE[this.mode].filter(p => allowed(p, this.dev));
    const at = endsSpace ? toks.length : toks.length - 1, pre = endsSpace ? '' : toks[toks.length - 1].toLowerCase();
    const cand = pats.filter(p => toks.slice(0, at).every((t, i) => p.w[i] && tokMatch(p.w[i], t, this.dev)));
    const words = new Map();
    if (this.mode === 'sub') for (const w of this.ctx.words) if (w.startsWith(pre)) words.set(w, '');
    for (const p of cand) { const w = p.w[at]; if (!w) { words.set('<cr>', ''); continue; } if (w.startsWith('<')) words.set({ '<ip>': 'A.B.C.D', '<mask>': 'A.B.C.D', '<num>': '<1-4094>', '<word>': 'WORD', '<if>': 'GigabitEthernet / FastEthernet / Vlan', '<ifn>': 'GigabitEthernet / FastEthernet / Vlan', '<rest>': 'LINE' }[w], ''); else if (w.startsWith(pre)) words.set(w, HELP[w] || ''); }
    if (!words.size) return this.out('% Unrecognized command');
    this.out([...words].sort().map(([w, h]) => endsSpace ? `  ${pad(w, 18)}${h}` : w).join(endsSpace ? '\n' : '  '));
  }
  complete(line) {
    const toks = line.split(/\s+/), last = toks[toks.length - 1].toLowerCase(); if (!last) return line;
    const pats = TABLE[this.mode].filter(p => allowed(p, this.dev)), at = toks.length - 1;
    const cand = new Set(pats.filter(p => toks.slice(0, at).every((t, i) => p.w[i] && tokMatch(p.w[i], t, this.dev))).map(p => p.w[at]).filter(w => w && !w.startsWith('<') && w.startsWith(last)));
    if (cand.size === 1) { toks[at] = [...cand][0]; return toks.join(' ') + ' '; }
    if (at > 0 && /^interface|^int/.test(toks[0])) { const i = parseIf(this.dev, toks.slice(1).join('')); if (i) return toks[0] + ' ' + i.name; }
    return line;
  }

  // ---- yordamchilar ----
  doEnable() { if (this.dev.enableSecret) { this.pw = true; return; } this.mode = 'priv'; }
  save(ask) { this.dev.saved = devConfig(this.dev); this.out((ask ? 'Destination filename [startup-config]? \n' : '') + 'Building configuration...\n[OK]'); }
  reload() {
    this.out('Proceed with reload? [confirm]\n%SYS-5-RELOAD: Reload requested by console.');
    const s = this.dev.saved; applyConfig(this.dev, s || blank(this.dev)); this.mode = 'user'; this.ctx = null; this.booted = false; this.boot();
    this.dev.net.emit('topo');
  }
  enterIf(s) {
    const p = parseIf(this.dev, s); if (!p) return this.out('%Invalid interface type and number');
    if (p.svi != null) { const sv = makeSvi(this.dev, p.svi); this.mode = 'if'; this.ctx = [sv]; return; }
    if (p.sub) { if (this.dev.type !== 'router') return this.out('%Invalid interface type and number'); const base = this.dev.ifaces.get(p.name.split('.')[0]); if (!base) return this.out('%Invalid interface type and number'); const si = this.dev.subifs.get(p.name) || makeSubif(this.dev, p.name, null); this.mode = 'subif'; this.ctx = [si]; return; }
    const i = this.dev.ifaces.get(p.name); if (!i) return this.out('%Invalid interface type and number');
    this.mode = 'if'; this.ctx = [i];
  }
  ifRange(s) {
    const L = [];
    for (const part of s.split(',').map(x => x.replace(/\s+/g, '')).filter(Boolean)) {
      let m = part.match(/^([a-z]+)((?:\d+\/)+)(\d+)-(\d+)$/i), one = !m && parseIf(this.dev, part);
      if (one) { const i = this.dev.ifaces.get(one.name); if (!i) return this.out('%Invalid interface type and number'); L.push(i); continue; }
      if (!m) { const prev = L[L.length - 1]; m = prev && part.match(/^(\d+)-(\d+)$/); if (!m) return this.out('% Invalid input'); m = [0, prev.name.replace(/[\d/]+$/, ''), prev.name.match(/((?:\d+\/)+)\d+$/)[1], m[1], m[2]]; }
      const base = parseIf(this.dev, m[1] + m[2] + m[3]); if (!base) return this.out('%Invalid interface type and number');
      const pre = base.name.replace(/\d+$/, '');
      if (+m[4] < +m[3]) return this.out('% Invalid input');
      for (let k = +m[3]; k <= +m[4]; k++) { const i = this.dev.ifaces.get(pre + k); if (!i) return this.out('%Invalid interface type and number'); if (!L.includes(i)) L.push(i); }
    }
    if (!L.length) return this.out('% Incomplete command.');
    this.mode = 'range'; this.ctx = L;
  }
  eachIf(f) { for (const i of this.ctx) f(i); this.dev.net.emit('topo'); }
  setIp(i, ip, mask) {
    if (this.dev.type === 'switch' && !i.svi && !i.routed) return this.out(this.dev.l3cap ? `% ${i.name} — bu switchport. Avval "no switchport" bilan L3 (routed) portga aylantiring.` : '                     ^\n% Invalid input detected at \'^\' marker.\n');
    if (i.parent && i.vid == null && !/^Serial/.test(i.parent.name)) return this.out('% Configuring IP routing on a LAN subinterface is only allowed if that\nsubinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q,\nor ISL vLAN.');
    if (!validMask(mask) || maskLen(mask) === 0) return this.out('% Bad mask 0x' + (ip2n(mask) >>> 0).toString(16).toUpperCase() + ' for address ' + ip);
    const net = netOf(ip, mask), bc = (net | (~ip2n(mask) >>> 0)) >>> 0;
    if (maskLen(mask) < 31 && (ip2n(ip) === net || ip2n(ip) === bc)) return this.out('Bad mask /' + maskLen(mask) + ' for address ' + ip);
    const clash = this.dev.l3().find(x => x !== i && x.ip && validMask(x.mask) && (sameNet(x.ip, ip, x.mask) || sameNet(x.ip, ip, mask)));
    if (clash && (this.dev.type === 'router' || this.dev.l3cap)) return this.out(`% ${n2ip(netOf(ip, mask))} overlaps with ${shortIf(clash.name)}`);
    i.ip = ip; i.mask = mask; this.dev.arp.clear();
  }
  setAdmin(i, up) {
    if (i.adminUp === up) return; i.adminUp = up;
    const n = i.name, L = i.link || (i.parent && i.parent.link), net = this.dev.net;
    if (!i.parent && !i.svi) net.touchLink(L);
    const st = !up ? 'administratively down' : i.svi ? 'up' : (i.parent ? net.linkUp(i.parent.link) && i.parent.adminUp : net.linkUp(L)) ? 'up' : 'down';
    this.out(`\n%LINK-5-CHANGED: Interface ${n}, changed state to ${st}`);
    if (st === 'up' || (!up && net.linkUp(L) === false)) this.out(`\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${n}, changed state to ${st === 'up' ? 'up' : 'down'}`);
    if (L && !i.parent && !i.svi) { const peer = L.a === i ? L.b : L.a; if (peer.dev.cli && net.cableOk(L)) peer.dev.cli.out(`\n%LINK-5-CHANGED: Interface ${peer.name}, changed state to ${net.linkUp(L) ? 'up' : 'down'}`); }
  }
  setRouted(i, on) {
    if (i.svi) return this.out('% Invalid input');
    i.routed = on; if (on) { i.mode = 'access'; i.accessVlan = 1; } else { i.ip = ''; i.mask = ''; i.helper = ''; }
    this.dev.macTable = this.dev.macTable.filter(e => e.port !== i); this.dev.arp.clear(); this.dev.net.touchLink(i.link);
  }
  swMode(i, m) {
    if (i.routed) return this.out('% Command rejected: ' + i.name + ' is not a switching port.');
    if (m === 'trunk' && this.dev.isl && !i.enc) return this.out(`Command rejected: An interface whose trunk encapsulation is "Auto" can not be configured to "trunk" mode.`);
    i.modeSet = true; if (i.mode === m) return; i.mode = m; this.dev.net.touchLink(i.link); if (m === 'trunk' && i.link) this.out(`\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${i.name}, changed state to down\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${i.name}, changed state to up`); }
  accessVlan(i, v) { if (!this.dev.vlans.has(v)) { this.dev.vlans.set(v, 'VLAN' + String(v).padStart(4, '0')); this.out(`% Access VLAN does not exist. Creating vlan ${v}`); } i.accessVlan = v; }
  encap(v, native) { const s = this.ctx[0]; if (!s.parent) return this.out('% Invalid input'); s.vid = v; s.native = !!native; }
  dirty() { this.dev.net._dyn = null; }
  addRoute([net, mask, nh], viaIf) {
    if (viaIf) { const n = parseIf(this.dev, nh); if (!n || !this.dev.ifaces.get(n.name) && !(this.dev.subifs && this.dev.subifs.get(n.name)) && !(this.dev.svis && this.dev.svis.get(n.svi))) return this.out('%Invalid interface type and number'); if (!validMask(mask) || ((ip2n(net) & ip2n(mask)) >>> 0) !== ip2n(net)) return this.out('%Inconsistent address and mask'); const nm = n.svi != null ? 'Vlan' + n.svi : n.name; if (!this.dev.routes.some(r => r.net === net && r.mask === mask && r.ifname === nm)) this.dev.routes.push({ net, mask, nh: '', ifname: nm }); return this.dirty(); }
    if (!validMask(mask)) return this.out('%Inconsistent address and mask');
    if (((ip2n(net) & ip2n(mask)) >>> 0) !== ip2n(net)) return this.out('%Inconsistent address and mask');
    if (!this.dev.routes.some(r => r.net === net && r.mask === mask && r.nh === nh)) this.dev.routes.push({ net, mask, nh }); this.dirty();
  }
  doPing(t) {
    const dev = this.dev; if (!validIp(t)) return this.out(`Translating "${t}"...domain server (255.255.255.255)\n% Unrecognized host or address, or protocol not running.`);
    this.out(`Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${t}, timeout is 2 seconds:`);
    let line = '';
    ping(dev, t, { count: 5, onReply: r => { line += r.type === 'reply' ? '!' : r.type === 'unreach' ? 'U' : '.'; this.out0(r.type === 'reply' ? '!' : r.type === 'unreach' ? 'U' : '.'); },
      onDone: res => { const ok = res.filter(r => r.type === 'reply'), ms = ok.map(r => r.ms); this.out(`\nSuccess rate is ${Math.round(ok.length / res.length * 100)} percent (${ok.length}/${res.length})${ok.length ? `, round-trip min/avg/max = ${Math.min(...ms)}/${Math.round(ms.reduce((a, b) => a + b, 0) / ms.length)}/${Math.max(...ms)} ms` : ''}`); this.dev.net.emit('prompt', this.dev); } });
  }
  doTrace(t) {
    if (!validIp(t)) return this.out('% Unrecognized host or address');
    this.out(`Type escape sequence to abort.\nTracing the route to ${t}\n`);
    tracert(this.dev, t, { max: 15, onHop: (h, r) => this.out(`  ${pad(h, 3)}${r.from ? `${pad(r.from, 16)} ${r.ms || 0} msec ${r.ms || 0} msec ${r.ms || 0} msec` : '*     *     *'}`), onDone: () => this.dev.net.emit('prompt', this.dev) });
  }

  // ---- show ----
  ifStatus(i) {
    const net = this.dev.net;
    if (!i.adminUp) return ['administratively down', 'down'];
    if (i.svi) { const up = this.dev.l3Up(i); return [up ? 'up' : 'down', up ? 'up' : 'down']; }
    if (i.parent) { const up = i.parent.adminUp && net.linkUp(i.parent.link); return [up ? 'up' : 'down', up ? 'up' : 'down']; }
    return net.linkUp(i.link) ? ['up', 'up'] : ['down', 'down'];
  }
  showIpIntBr() {
    const rows = [...this.dev.ifaces.values(), ...(this.dev.subifs ? this.dev.subifs.values() : []), ...(this.dev.svis ? this.dev.svis.values() : [])];
    if (this.dev.type === 'router') rows.push({ name: 'Vlan1', ip: '', adminUp: false, svi: true, fake: true });
    this.out('Interface              IP-Address      OK? Method Status                Protocol ');
    for (const i of rows) { const [st, pr] = i.fake ? ['administratively down', 'down'] : this.ifStatus(i); this.out(`${pad(i.name, 23)}${pad(i.ip || 'unassigned', 16)}YES ${pad(i.ip ? 'manual' : 'unset', 7)}${pad(st, 22)}${pr}`); }
  }
  configLines(d) {
    const L = ['!', 'version 15.1', 'no service timestamps log datetime msec', 'no service timestamps debug datetime msec', d.pwEnc ? 'service password-encryption' : 'no service password-encryption', '!', `hostname ${d.hostname}`, '!'];
    if (d.enableSecret) L.push(`enable secret 5 $1$mERr$${btoa(d.enableSecret).replace(/=/g, '').slice(0, 22)}`, '!');
    if (d.type === 'switch' && d.ipRouting) L.push('ip routing', '!');
    if (d.type === 'router' || (d.pools && (d.pools.size || d.excluded.length))) {
      for (const [a, b] of d.excluded) L.push(`ip dhcp excluded-address ${a}${b !== a ? ' ' + b : ''}`);
      if (d.excluded.length) L.push('!');
      for (const [n, p] of d.pools) L.push(`ip dhcp pool ${n}`, ...(p.network ? [` network ${p.network} ${p.mask}`] : []), ...(p.gw ? [` default-router ${p.gw}`] : []), ...(p.dns ? [` dns-server ${p.dns}`] : []), ...(p.tftp ? [` option 150 ip ${p.tftp}`] : []));
      if (d.pools.size) L.push('!');
      if (d.type === 'router') L.push('!', 'ip cef', 'no ipv6 cef', '!');
    }
    if (d.noLookup) L.push('no ip domain-lookup', '!');
    if (d.type === 'switch') L.push('spanning-tree mode pvst', '!');
    const ifL = i => {
      const o = [`interface ${i.name}`];
      if (i.desc) o.push(` description ${i.desc}`);
      if (i.parent) { if (i.vid != null) o.push(` encapsulation dot1Q ${i.vid}${i.native ? ' native' : ''}`); }
      if (d.type === 'switch' && !i.svi && i.routed) o.push(' no switchport');
      if (d.type === 'switch' && !i.svi && !i.routed) {
        if (i.enc) o.push(' switchport trunk encapsulation dot1q');
        if (i.mode === 'trunk') { if (i.nativeVlan !== 1) o.push(` switchport trunk native vlan ${i.nativeVlan}`); if (i.allowed !== 'all') o.push(` switchport trunk allowed vlan ${i.allowed}`); o.push(' switchport mode trunk'); }
        else { if (i.accessVlan !== 1) o.push(` switchport access vlan ${i.accessVlan}`); if (i.modeSet) o.push(' switchport mode access'); }
      }
      if (d.type === 'router' || i.svi || i.routed) o.push(i.ip ? ` ip address ${i.ip} ${i.mask}` : ' no ip address');
      if (i.helper) o.push(` ip helper-address ${i.helper}`);
      if (i.dhcpClient) o.push(' ip address dhcp');
      if (i.nameif) o.push(` nameif ${i.nameif}`, ` security-level ${i.sec ?? 0}`);
      if (d.nat && d.nat.ins.has(i.name)) o.push(' ip nat inside'); if (d.nat && d.nat.outs.has(i.name)) o.push(' ip nat outside');
      if (i.aclIn && !d.fw) o.push(` ip access-group ${i.aclIn} in`); if (i.aclOut) o.push(` ip access-group ${i.aclOut} out`);
      if (i.voiceVlan) o.push(` switchport voice vlan ${i.voiceVlan}`); if (i.clock) o.push(` clock rate ${i.clock}`);
      if (d.type === 'router' && !i.parent) o.push(' duplex auto', ' speed auto');
      if (!i.adminUp) o.push(' shutdown');
      return [...o, '!'];
    };
    for (const i of d.ifaces.values()) { L.push(...ifL(i)); if (d.subifs) for (const s of d.subifs.values()) if (s.parent === i) L.push(...ifL(s)); }
    if (d.svis) { if (!d.svis.has(1)) L.push('interface Vlan1', ' no ip address', ' shutdown', '!'); for (const s of d.svis.values()) L.push(...ifL(s)); }
    if (d.type === 'switch' && d.gateway) L.push(`ip default-gateway ${d.gateway}`, '!');
    if (d.nat) { for (const r of d.nat.pats) if (r.acl !== 'any') L.push(`ip nat inside source list ${r.acl} interface ${r.outIf} overload`); for (const x of d.nat.statics) L.push(`ip nat inside source static ${x.local} ${x.global}`); }
    for (const [n, A] of Object.entries(d.acls || {})) for (const e of A) L.push(`access-list ${n} ${d.fw ? 'extended ' : ''}${e.txt}`);
    if (d.fw) for (const i of [...d.ifaces.values(), ...(d.svis ? d.svis.values() : [])]) if (i.aclIn && i.nameif) L.push(`access-group ${i.aclIn} in interface ${i.nameif}`);
    if (d.tel) { L.push('!', 'telephony-service', ` max-ephones ${d.tel.maxEphones}`, ` max-dn ${d.tel.maxDn}`, ...(d.tel.src ? [` ip source-address ${d.tel.src} port ${d.tel.port}`] : []), ...(d.tel.auto ? [` auto assign ${d.tel.auto[0]} to ${d.tel.auto[1]}`] : []), '!'); for (const [t, n] of d.ephoneDns || []) L.push(`ephone-dn ${t}`, ...(n ? [` number ${n}`] : []), '!'); }
    if (d.ospf) L.push(`router ospf ${d.ospf.pid}`, ...(d.ospf.rid ? [` router-id ${d.ospf.rid}`] : []), ' log-adjacency-changes', ...d.ospf.passive.map(p => ` passive-interface ${p}`), ...d.ospf.nets.map(n => ` network ${n.net} ${n.wild} area ${n.area}`), ...(d.ospf.defOrig ? [' default-information originate'] : []), '!');
    if (d.rip) L.push('router rip', ...(d.rip.v2 ? [' version 2'] : []), ...d.rip.passive.map(p => ` passive-interface ${p}`), ...d.rip.nets.map(n => ` network ${n}`), ...(d.rip.defOrig ? [' default-information originate'] : []), ...(d.rip.autoSum ? [] : [' no auto-summary']), '!');
    if (d.type === 'router' || (d.type === 'switch' && d.routes.length)) { L.push('ip classless'); for (const r of d.routes) L.push(`ip route ${r.net} ${r.mask} ${r.nh || r.ifname}`); L.push('!', 'ip flow-export version 9', '!'); }
    if (d.banner) L.push(`banner motd ^C${d.banner}^C`, '!');
    L.push('!', 'line con 0', ...(d.consolePw ? [` password ${d.consolePw}`] : []), ...(d.consoleLogin ? [' login'] : []), '!', 'line aux 0', '!', 'line vty 0 4', ...(d.vtyPw ? [` password ${d.vtyPw}`, ' login'] : [' login']), '!', '!', '!', 'end');
    return L;
  }
  showRun() { const L = this.configLines(this.dev); this.out(`Building configuration...\n\nCurrent configuration : ${L.join('\n').length + 120} bytes\n` + L.join('\n')); }
  showStart() {
    if (!this.dev.saved) return this.out('startup-config is not present');
    const tmp = Object.create(Object.getPrototypeOf(this.dev)); Object.assign(tmp, this.dev); tmp.ifaces = new Map([...this.dev.ifaces].map(([k, v]) => [k, { ...v }]));
    tmp.subifs = this.dev.subifs && new Map(); tmp.svis = this.dev.svis && new Map(); tmp.arp = new Map(); applyConfig(tmp, this.dev.saved);
    const L = this.configLines(tmp); this.out(`Using ${L.join('\n').length + 120} bytes\n` + L.join('\n'));
  }
  showRoute() {
    if (!isL3(this.dev)) { const g = this.dev.gateway; return this.out(`Default gateway is ${g || 'not set'}\n\nHost               Gateway           Last Use    Total Uses  Interface\nICMP redirect cache is empty`); }
    const d = this.dev, L = ['Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP', '       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area', '       N1 - OSPF NSSA external type 1, N2 - OSPF NSSA external type 2', '       E1 - OSPF external type 1, E2 - OSPF external type 2, E - EGP', '       i - IS-IS, L1 - IS-IS level-1, L2 - IS-IS level-2, ia - IS-IS inter area', '       * - candidate default, U - per-user static route, o - ODR', '       P - periodic downloaded static route', ''];
    const def = d.routes.find(r => r.net === '0.0.0.0' && r.mask === '0.0.0.0');
    const ddef = dynRoutes(d).find(r => r.net === '0.0.0.0');
    L.push(def && (def.ifname || route(d, def.nh)) ? `Gateway of last resort is ${def.nh || def.ifname} to network 0.0.0.0` : ddef ? `Gateway of last resort is ${ddef.nh} to network 0.0.0.0` : 'Gateway of last resort is not set', '');
    const ups = d.l3().filter(i => d.l3Up(i));
    for (const i of ups) { const net = n2ip(netOf(i.ip, i.mask)); L.push(`     ${net}/${maskLen(i.mask)} is variably subnetted, 2 subnets, 2 masks`, `C       ${net}/${maskLen(i.mask)} is directly connected, ${i.name}`, `L       ${i.ip}/32 is directly connected, ${i.name}`); }
    for (const r of d.routes) { if (r.ifname) { if (ups.some(i => i.name === r.ifname)) L.push(`S${r.net === '0.0.0.0' ? '*' : ' '}   ${r.net}/${maskLen(r.mask)} is directly connected, ${r.ifname}`); continue; } const ok = ups.some(i => sameNet(i.ip, r.nh, i.mask)); if (ok) L.push(`S${r.net === '0.0.0.0' ? '*' : ' '}   ${r.net}/${maskLen(r.mask)} [1/0] via ${r.nh}`); }
    const age = t => { const x = Math.max(0, Math.floor(d.net.time - t)); return `00:${String(Math.floor(x / 60) % 60).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
    for (const r of dynRoutes(d).filter(r => !d.routes.some(s => s.net === r.net && s.mask === r.mask)).sort((a, b) => ip2n(a.net) - ip2n(b.net))) {
      const code = r.proto === 'ospf' ? (r.ext ? 'O*E2' : 'O   ') : (r.net === '0.0.0.0' ? 'R*  ' : 'R   ');
      L.push(`${code} ${r.net}/${maskLen(r.mask)} [${r.ad}/${r.proto === 'ospf' ? (r.ext ? 1 : r.metric + 1) : r.metric}] via ${r.nh}, ${age(r.since)}, ${r.ifc.name}`);
    }
    this.out(L.join('\n'));
  }
  showProto() {
    const d = this.dev, o = d.ospf, r = d.rip, L = [];
    if (o) L.push(`Routing Protocol is "ospf ${o.pid}"`, '  Outgoing update filter list for all interfaces is not set', '  Incoming update filter list for all interfaces is not set', `  Router ID ${o.rid || (d.l3().map(i => i.ip).sort((a, b) => ip2n(b) - ip2n(a))[0] || '0.0.0.0')}`, '  Routing for Networks:', ...o.nets.map(n => `    ${n.net} ${n.wild} area ${n.area}`), ...(o.passive.length ? ['  Passive Interface(s):', ...o.passive.map(p => '    ' + p)] : []), '  Distance: (default is 110)', '');
    if (r) L.push('Routing Protocol is "rip"', `  Sending updates every 30 seconds`, `  Default version control: send version ${r.v2 ? 2 : 1}, receive ${r.v2 ? 2 : 'any'} version`, `  Automatic network summarization is ${r.autoSum ? '' : 'not '}in effect`, '  Routing for Networks:', ...r.nets.map(n => '    ' + n), ...(r.passive.length ? ['  Passive Interface(s):', ...r.passive.map(p => '    ' + p)] : []), '  Distance: (default is 120)');
    this.out(L.length ? L.join('\n') : '');
  }
  showOspfNb() {
    if (!this.dev.ospf) return this.out('');
    this.out('\nNeighbor ID     Pri   State           Dead Time   Address         Interface');
    const rid = o => o.ospf.rid || o.l3().map(i => i.ip).sort((a, b) => ip2n(b) - ip2n(a))[0];
    for (const { o, i, j } of neighbors(this.dev, 'ospf')) this.out(`${pad(rid(o), 16)}${pad('1', 6)}${pad('FULL/DR', 16)}${pad('00:00:35', 12)}${pad(j.ip, 16)}${i.name}`);
  }
  showRipDb() { for (const r of dynRoutes(this.dev).filter(x => x.proto === 'rip')) this.out(`${r.net}/${maskLen(r.mask)}\n    [${r.metric}] via ${r.nh}, ${r.ifc.name}`); }
  natCfg() { return this.dev.nat || (this.dev.nat = mkNat()); }
  byNameif(n) { return [...this.dev.ifaces.values(), ...(this.dev.svis ? this.dev.svis.values() : [])].find(i => i.nameif === n); }
  showAcl() { for (const [n, L] of Object.entries(this.dev.acls || {})) { this.out(`${+n >= 1 && +n <= 99 ? 'Standard' : 'Extended'} IP access list ${n}`); L.forEach((e, k) => this.out(`    ${(k + 1) * 10} ${e.txt}${e.hits ? ` (${e.hits} match(es))` : ''}`)); } }
  showNat() { const N = this.dev.nat; this.out('Pro  Inside global     Inside local       Outside local      Outside global'); if (!N) return; for (const s of N.statics) this.out(`---  ${pad(s.global, 19)}${pad(s.local, 19)}---                ---`); for (const [k, e] of N.table) this.out(`${pad(e.proto || 'icmp', 5)}${pad(e.global + ':' + k.split(':')[1], 19)}${pad(e.local + ':' + k.split(':')[1], 19)}${pad(e.outside + ':' + k.split(':')[1], 19)}${e.outside}:${k.split(':')[1]}`); }
  showEphone() { const T = this.dev.tel; if (!T) return this.out('% telephony-service sozlanmagan'); this.out(`CONFIG (Version=4.1(0))\n=====================\nip source-address ${T.src || '-'} port ${T.port}\nmax-ephones ${T.maxEphones}\nmax-dn ${T.maxDn}\nauto assign ${T.auto ? T.auto.join(' to ') : '-'}\n`); for (const e of T.ephones) this.out(`ephone-${e.n} Mac:${e.mac.replace(/\./g, '').toUpperCase()} TCP socket:[1] activeLine:0 REGISTERED in SCCP ver 12/17\nIP:${e.ip} 7960  keepalive 0 max_line 2\nbutton 1: dn ${e.tag}  number ${e.dn} CH1   ${e.busy ? 'BUSY' : 'IDLE'}\n`); }
  showNameif() { this.out('Interface                Name                     Security'); for (const i of [...this.dev.ifaces.values(), ...(this.dev.svis ? this.dev.svis.values() : [])]) if (i.nameif) this.out(`${pad(i.name, 25)}${pad(i.nameif, 25)}${i.sec ?? 0}`); }
  showVlan() {
    const d = this.dev; this.out('\nVLAN Name                             Status    Ports\n---- -------------------------------- --------- -------------------------------');
    for (const [v, n] of [...d.vlans].sort((a, b) => a[0] - b[0])) {
      const ports = [...d.ifaces.values()].filter(i => i.mode !== 'trunk' && i.accessVlan === v).map(i => shortIf(i.name));
      const chunks = []; for (let k = 0; k < Math.max(1, ports.length); k += 4) chunks.push(ports.slice(k, k + 4).join(', '));
      this.out(`${pad(v, 5)}${pad(n, 33)}${pad(v >= 1002 ? 'act/unsup' : 'active', 10)}${chunks[0] || ''}`);
      for (const c of chunks.slice(1)) this.out(' '.repeat(48) + c);
    }
  }
  showMac() {
    const d = this.dev; this.out('          Mac Address Table\n-------------------------------------------\n\nVlan    Mac Address       Type        Ports\n----    -----------       --------    -----\n');
    for (const e of [...d.macTable].sort((a, b) => a.vlan - b.vlan)) this.out(`${pad(String(e.vlan).padStart(4), 8)}${pad(e.mac, 18)}${pad(e.type, 12)}${shortIf(e.port.name)}`);
  }
  showArp() {
    const d = this.dev; this.out('Protocol  Address          Age (min)  Hardware Addr   Type   Interface');
    for (const i of d.l3().filter(x => d.l3Up(x))) this.out(`Internet  ${pad(i.ip, 17)}-          ${pad(i.mac, 16)}ARPA   ${i.name}`);
    for (const [ip, e] of d.arp) this.out(`Internet  ${pad(ip, 17)}0          ${pad(e.mac, 16)}ARPA   ${e.ifc.name}`);
  }
  showTrunk() {
    const T = [...this.dev.ifaces.values()].filter(i => i.mode === 'trunk' && this.dev.net.linkUp(i.link));
    this.out('Port        Mode         Encapsulation  Status        Native vlan'); for (const i of T) this.out(`${pad(shortIf(i.name), 12)}${pad('on', 13)}${pad('802.1q', 15)}${pad('trunking', 14)}${i.nativeVlan}`);
    this.out('\nPort        Vlans allowed on trunk'); for (const i of T) this.out(`${pad(shortIf(i.name), 12)}${i.allowed === 'all' ? '1-1005' : i.allowed}`);
  }
  showBind() { this.out('IP address       Client-ID/              Lease expiration        Type\n                 Hardware address'); for (const [mac, ip] of this.dev.leases) this.out(`${pad(ip, 17)}${pad(mac, 24)}--                      Automatic`); }
  showCdp() {
    const d = this.dev; this.out('Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge\n                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone\nDevice ID    Local Intrfce   Holdtme    Capability   Platform    Port ID');
    for (const i of d.ifaces.values()) { const l = i.link; if (!l || !d.net.linkUp(l)) continue; const p = l.a === i ? l.b : l.a; if (p.dev.type !== 'router' && p.dev.type !== 'switch') continue; this.out(`${pad(p.dev.hostname, 13)}${pad(shortIf(i.name), 16)}${pad('160', 11)}${pad(p.dev.type === 'router' ? 'R' : 'S', 13)}${pad(p.dev.model, 12)}${shortIf(p.name)}`); }
  }
  showIf(s) {
    const p = parseIf(this.dev, s), i = p && this.dev.iface(p.name); if (!i) return this.out('% Invalid interface');
    const [st, pr] = this.ifStatus(i);
    this.out(`${i.name} is ${st}, line protocol is ${pr}\n  Hardware is ${i.name.startsWith('Gig') ? 'CN Gigabit Ethernet' : 'Lance'}, address is ${i.mac} (bia ${i.mac})${i.desc ? '\n  Description: ' + i.desc : ''}${i.ip ? `\n  Internet address is ${i.ip}/${maskLen(i.mask)}` : ''}\n  MTU 1500 bytes, BW ${i.bw * 1000} Kbit, DLY 10 usec,\n     reliability 255/255, txload 1/255, rxload 1/255\n  Encapsulation ARPA, loopback not set`);
  }
  showVer() { this.out(`Cisco IOS Software, ${iosv(this.dev)[0]}${/RELEASE/.test(iosv(this.dev)[0]) ? '' : ', RELEASE SOFTWARE (fc1)'}\n\nROM: System Bootstrap, Version 15.1(4)M4\n\n${this.dev.hostname} uptime is 1 hours, 12 minutes\nSystem image file is "flash0:${iosv(this.dev)[1]}"\n\nCisco ${this.dev.model} with ${this.dev.type === 'router' ? '491520K/32768K' : '65536K'} bytes of memory.\n${this.dev.ifaces.size} ${this.dev.type === 'router' ? 'Gigabit Ethernet' : 'Ethernet'} interfaces\nConfiguration register is 0x2102`); }
}
export function blank(d) { const o = devConfig(d); for (const [nm, v] of Object.entries(o.ifs)) Object.assign(v, { ip: '', mask: '', up: d.type !== 'router' || !!(d.ifaces.get(nm) || {}).esw, desc: '', mode: 'access', mset: false, av: 1, nv: 1, al: 'all', aclIn: '', aclOut: '', voiceVlan: 0, helper: '', enc: false, routed: false, native: false, clock: 0, x: {}, ...(d.fw ? { nameif: '', sec: null } : {}) }); return { ...o, hostname: d.fw ? 'ciscoasa' : d.type === 'router' ? 'Router' : 'Switch', enableSecret: '', banner: '', consolePw: '', vtyPw: '', consoleLogin: false, subifs: [], routes: [], ex: {}, virt: [], users: null, eigrp: null, bgp: null, pwEnc: false, noLookup: false, ospf: null, rip: null, nat: null, acls: null, tel: null, ephoneDns: null, pools: [], excluded: [], svis: [], vlans: d.vlans ? [[1, 'default'], [1002, 'fddi-default'], [1003, 'token-ring-default'], [1004, 'fddinet-default'], [1005, 'trnet-default']] : undefined, gateway: '' }; }

// so'z-baso'z moslash
function tokMatch(w, t, dev) {
  if (w === '<ip>' || w === '<mask>') return validIp(t);
  if (w === '<num>') return /^\d+$/.test(t);
  if (w === '*') return t === '*';
  if (w === '<word>') return true;
  if (w === '<if>') return isIfTok(t);
  if (w === '<ifn>') return /^[a-z-]+\d/i.test(t) && isIfTok(t);
  if (w === '<rest>') return true;
  return w.toLowerCase().startsWith(t.toLowerCase());
}
// Avval so'zma-so'z to'liq mos kelgan, keyin qisqartma bo'yicha nomzodlar qoladi; oxirida eng aniq naqsh tanlanadi.
function matchCmd(pats, toks, dev) {
  let cand = pats.map(p => ({ p, args: [], ex: 0 }));
  const last = p => p.w[p.w.length - 1];
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k], next = [];
    for (const c of cand) {
      const w = c.p.w[k];
      if (w === undefined) { const l = last(c.p); if (l === '<if>' || l === '<rest>') { const A = [...c.args]; A[A.length - 1] += (l === '<if>' ? '' : ' ') + t; next.push({ ...c, args: A }); } continue; }
      if (w === '<rest>') { next.push({ ...c, args: [...c.args, t] }); continue; }
      if (tokMatch(w, t, dev)) next.push({ ...c, args: w.startsWith('<') ? [...c.args, t] : c.args, ex: c.ex + (w.startsWith('<') ? 0 : w.toLowerCase() === t.toLowerCase() ? 2 : 1) });
    }
    if (!next.length) return { at: k };
    const full = next.filter(c => c.p.w[k] && !c.p.w[k].startsWith('<') && c.p.w[k].toLowerCase() === t.toLowerCase());
    cand = full.length ? next.filter(c => full.includes(c) || c.p.w[k] === undefined || c.p.w[k].startsWith('<')) : next;
  }
  const ok = cand.filter(c => c.p.w.length === toks.length || (c.p.w.length < toks.length && ['<rest>', '<if>'].includes(last(c.p))));
  if (!ok.length) return { inc: true, at: toks.length };
  const lit = c => c.p.w.filter(w => !w.startsWith('<')).length;
  ok.sort((a, b) => lit(b) - lit(a) || b.ex - a.ex || (b.p.w.length === toks.length) - (a.p.w.length === toks.length));
  const top = ok.filter(c => lit(c) === lit(ok[0]) && c.ex === ok[0].ex);
  if (toks[0].length === 1 && new Set(top.map(c => c.p.w[0])).size > 1) return { amb: true, at: 0 };
  return { ok: true, p: ok[0].p, args: ok[0].args, exact: ok[0].ex === 2 * lit(ok[0]) };
}
const KIT = { IOS, P, SHOW, EXECU, EXECP, CONF, IFC, VLAN, DHCP, LINE, ROUTER, TABLE, SUFFIX, HELP, parseIf, matchCmd, allowed, blank, iosv, get connect() { return this._c; }, set connect(f) { this._c = f; remoteConnect = f; } };
install(KIT); installDev(KIT); install6(KIT); installSec(KIT); installAccess(KIT);
// SHOW ga qo'shilganlar EXEC rejimlariga ham kirsin
for (const p of SHOW) { if (!EXECU.includes(p)) EXECU.push(p); if (!EXECP.includes(p)) EXECP.push(p); }
for (const T of [EXECU, EXECP]) for (let k = T.length - 1; k >= 0; k--) if (T[k].w[0] === 'show' && !SHOW.includes(T[k])) T.splice(k, 1);
