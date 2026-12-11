import { SKU, DEFAULT_SKU } from './catalog.js';
import { IOT, iotInit, iotCmp } from './iot.js';
// Tarmoq simulyatori dvigateli: qurilmalar, portlar, kabellar va paketlar oqimi.
// Ethernet (MAC o'rganish, VLAN 802.1Q, trunk), ARP, IPv4 marshrutlash (ulangan + statik), ICMP (ping, tracert),
// DHCP (DISCOVER/OFFER/REQUEST/ACK), DNS va HTTP. Vaqt diskret hodisalar bilan yuradi — real va simulyatsiya rejimi bir xil dvigatelda.

// ---------------- IP yordamchilari ----------------
export const ip2n = s => { const p = String(s).trim().split('.'); if (p.length !== 4 || p.some(x => !/^\d{1,3}$/.test(x) || +x > 255)) return null; return ((+p[0] << 24) >>> 0) + (+p[1] << 16) + (+p[2] << 8) + +p[3]; };
export const n2ip = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
export const validIp = s => ip2n(s) != null;
export const maskLen = m => { const n = ip2n(m); if (n == null) return -1; let c = 0, seen0 = false; for (let i = 31; i >= 0; i--) { const b = (n >>> i) & 1; if (b && seen0) return -1; if (b) c++; else seen0 = true; } return c; };
export const validMask = m => maskLen(m) >= 0;
export const netOf = (ip, mask) => (ip2n(ip) & ip2n(mask)) >>> 0;
export const sameNet = (a, b, mask) => validIp(a) && validIp(b) && validMask(mask) && netOf(a, mask) === netOf(b, mask);
export const lenMask = l => n2ip(l === 0 ? 0 : (0xffffffff << (32 - l)) >>> 0);
const BCAST = 'ffff.ffff.ffff';
const mkMac = () => { const h = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0'); return `00${h().slice(2)}.${h()}.${h()}`; };

// ---------------- qurilma modellari ----------------
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const MODELS = {
  router: { model: '2911', base: 'Router', ports: ['GigabitEthernet0/0', 'GigabitEthernet0/1', 'GigabitEthernet0/2'], console: true },
  switch: { model: '2960-24TT', base: 'Switch', ports: [...range(24, i => `FastEthernet0/${i + 1}`), 'GigabitEthernet0/1', 'GigabitEthernet0/2'], console: true },
  pc: { model: 'PC-PT', base: 'PC', ports: ['FastEthernet0'], rs232: true },
  laptop: { model: 'Laptop-PT', base: 'Laptop', ports: ['FastEthernet0'], rs232: true },
  server: { model: 'Server-PT', base: 'Server', ports: ['FastEthernet0'] },
  hub: { model: 'Hub-PT', base: 'Hub', ports: range(6, i => `Port ${i}`) },
  ipphone: { model: '7960', base: 'IP Phone', ports: ['Switch', 'PC'] },
  ap: { model: 'AccessPoint-PT', base: 'Access Point', ports: ['Port 0'] },
  sniffer: { model: 'Sniffer', base: 'Sniffer', ports: ['FastEthernet0', 'FastEthernet1'] },
  iot: { model: 'IoT', base: 'IoT', ports: ['Wireless0'] }
};
export const shortIf = n => n.replace('GigabitEthernet', 'Gig').replace('FastEthernet', 'Fa');
export const isHost = d => d.type === 'pc' || d.type === 'laptop' || d.type === 'server' || d.type === 'ipphone' || d.type === 'iot';
// marshrutlovchi qurilma: router yoki 'ip routing' yoqilgan multilayer switch
export const isL3 = d => d.type === 'router' || (d.type === 'switch' && !!d.ipRouting);

class Iface {
  constructor(dev, name) {
    Object.assign(this, { dev, name, mac: mkMac(), ip: '', mask: '', adminUp: dev.type !== 'router', link: null, desc: '',
      mode: 'access', accessVlan: 1, nativeVlan: 1, allowed: 'all', bw: name.startsWith('Gig') ? 1000 : 100, kind: kindOf(name) });
  }
}

export class Device {
  constructor(net, type, x, y, name, skuId) {
    const sk = SKU[skuId] || SKU[DEFAULT_SKU[type]], D0 = MODELS[type];
    const M = sk ? { model: sk.model, base: sk.base || D0.base, ports: sk.ports || D0.ports, console: sk.console ?? D0.console, rs232: sk.rs232 ?? D0.rs232 } : D0;
    Object.assign(this, { net, type, x, y, id: ++net.seq, model: M.model, sku: sk ? sk.id : null, ios: sk && sk.ios || (type === 'router' ? 'C2900' : 'C2960'), noDesktop: !!(sk && sk.noDesktop), l3cap: !!(sk && sk.l3), isl: !!(sk && sk.isl) });
    this.name = name || net.uniqueName(M.base);
    this.ifaces = new Map(M.ports.map(p => [p, new Iface(this, p)]));
    this.console = M.console ? { name: 'Console', link: null, dev: this, adminUp: true } : null;
    this.rs232 = M.rs232 ? { name: 'RS 232', link: null, dev: this, adminUp: true } : null;
    this.arp = new Map(); this.pending = []; this.pings = new Map();
    if (sk && sk.kinds) for (const [n, k] of Object.entries(sk.kinds)) { const i = this.ifaces.get(n); if (i) i.kind = k; }
    this.poe = !!(sk && sk.poe); this.fw = !!(sk && sk.fw); this.power = true;
    if (type === 'router' || type === 'switch') {
      this.hostname = M.base; this.enableSecret = ''; this.banner = ''; this.saved = null; this.consolePw = ''; this.vtyPw = '';
      this.cli = null; // ios.js yaratadi
    }
    if (type === 'router') { this.subifs = new Map(); this.routes = []; this.pools = new Map(); this.excluded = []; this.leases = new Map(); }
    if (type === 'switch') { this.vlans = new Map([[1, 'default'], [1002, 'fddi-default'], [1003, 'token-ring-default'], [1004, 'fddinet-default'], [1005, 'trnet-default']]); this.macTable = []; this.svis = new Map(); this.gateway = ''; this.ipRouting = false; this.routes = []; this.pools = new Map(); this.excluded = []; this.leases = new Map(); }
    if (isHost(this)) { this.gateway = ''; this.dns = ''; this.dhcp = false; this.dhcpState = ''; }
    if (type === 'ipphone') { this.phone = { state: 'off', dn: '' }; this.adapter = !!(sk && sk.adapter); this.dhcp = true; }
    if (type === 'ap') this.ap = { ssid: 'Default', auth: 'none', key: '', ch: 1 };
    if (type === 'iot') { const k = (sk && sk.iot) || 'lamp'; this.iot = { kind: k, state: iotInit(k), server: 'gw', srvIp: '', user: '', pass: '', reg: false }; this.dhcp = true; this.wifi = { ssid: 'HomeGateway', auth: 'none', key: '' }; }
    if (type === 'switch' && sk && sk.home) {                      // uy routeri: LAN switch + simsiz AP + Internet porti, DHCP va NAT
      Object.assign(this, { home: true, ipRouting: true, hostname: 'Router', ap: { ssid: sk.ssid || 'Default', auth: 'none', key: '', ch: 1 } });
      const w = this.ifaces.get('Internet'); w.routed = true; w.dhcpClient = true; w.kind = sk.wanKind || 'eth';
      const lan = sk.lan || '192.168.0', gwip = lan + '.1';
      Object.assign(makeSvi(this, 1), { ip: gwip, mask: '255.255.255.0', adminUp: true });
      this.pools.set('LAN', { network: lan + '.0', mask: '255.255.255.0', gw: gwip, dns: '' }); this.excluded = [[gwip, lan + '.99']];
      if (sk.iotgw) this.iotGw = { users: [{ u: 'admin', p: 'admin' }], devices: {}, rules: [] };
      this.nat = mkNat(['Vlan1'], ['Internet']); this.nat.pats.push({ acl: 'any' });
    }
    if (this.fw) {                                                 // Cisco ASA
      this.hostname = 'ciscoasa'; this.ipRouting = true;
      if (type === 'switch') {
        this.vlans.set(2, 'VLAN0002'); this.ifaces.get('Ethernet0/0').accessVlan = 2;
        Object.assign(makeSvi(this, 1), { ip: '192.168.1.1', mask: '255.255.255.0', adminUp: true, nameif: 'inside', sec: 100 });
        Object.assign(makeSvi(this, 2), { adminUp: true, nameif: 'outside', sec: 0, dhcpClient: true });
        this.pools.set('inside', { network: '192.168.1.0', mask: '255.255.255.0', gw: '192.168.1.1', dns: '' }); this.excluded = [['192.168.1.1', '192.168.1.4'], ['192.168.1.37', '192.168.1.254']];
      }
    }
    if (type === 'server') this.services = { dhcp: { on: false, gw: '', dns: '', start: '', mask: '255.255.255.0', max: 50 }, dns: { on: false, records: [] }, email: { on: false, domain: '', users: [] }, iot: { on: false, users: [], devices: {}, rules: [], authReg: true }, http: { on: true, page: '<h1>Cisco Packet Tracer</h1><p>Welcome to Cisco Packet Tracer. Opening doors to new opportunities. Mind Wide Open.</p>' } };
  }
  get label() { return this.name; }
  iface(n) { return this.ifaces.get(n) || (this.subifs && this.subifs.get(n)) || null; }
  // L3 interfeyslar (IP manzili bor)
  l3() {
    const L = [];
    if (isHost(this)) { const i = nic(this); if (i && i.ip) L.push(i); }
    if (this.type === 'router') { for (const i of this.ifaces.values()) if (i.ip) L.push(i); for (const s of this.subifs.values()) if (s.ip) L.push(s); }
    if (this.type === 'switch') { for (const i of this.ifaces.values()) if (i.routed && i.ip) L.push(i); for (const s of this.svis.values()) if (s.ip) L.push(s); }
    return L;
  }
  l3Up(i) {
    if (!i.adminUp) return false;
    if (i.parent) return i.parent.adminUp && this.net.linkUp(i.parent.link);
    if (i.svi) return this.svis.size && this.vlans.has(i.vid) && [...this.ifaces.values()].some(p => !p.routed && this.net.linkUp(p.link) && (p.mode === 'trunk' ? allowedHas(p, i.vid) : p.accessVlan === i.vid || p.voiceVlan === i.vid));
    return this.net.linkUp(i.link);
  }
  ownsIp(ip) { return this.l3().some(i => i.ip === ip); }
}

// ---------------- tarmoq ----------------
export class Network {
  constructor() {
    this.devices = []; this.links = []; this.seq = 0; this.time = 0; this.queue = []; this.inflight = []; this.events = [];
    this.mode = 'real'; this.listeners = new Set(); this.linkSeq = 0;
  }
  on(f) { this.listeners.add(f); return () => this.listeners.delete(f); }
  emit(type, d) { if (type === 'topo') this._dyn = null; for (const f of this.listeners) f(type, d); }
  uniqueName(base) { let i = 0; while (this.devices.some(d => d.name === base + i)) i++; return base + i; }
  add(type, x, y, name, sku) { const d = new Device(this, type, x, y, name, sku); this.devices.push(d); this.emit('topo'); return d; }
  remove(d) { for (const l of this.links.filter(l => l.a.dev === d || l.b.dev === d)) this.unlink(l); this.devices = this.devices.filter(x => x !== d); this.emit('topo'); }
  byName(n) { return this.devices.find(d => d.name === n || d.label === n); }

  // ---- kabellar ----
  correctCable(a, b) {
    const ka = portKind(a), kb = portKind(b);
    if (ka === 'console' || kb === 'console') return 'console';
    if (ka === 'wireless' || ka === 'radio') return 'wireless';
    if (ka !== kb) return ka === 'eth' ? 'straight' : { fiber: 'fiber', coax: 'coax', phone: 'phone', serial: 'dce' }[ka] || 'straight';
    if (ka === 'fiber') return 'fiber'; if (ka === 'coax') return 'coax'; if (ka === 'phone') return 'phone'; if (ka === 'serial') return 'dce';
    // kabel turi fizik: L3 switch'ning routed porti ham switch porti bo'lib qoladi; faqat uy routerining Internet porti — router porti
    const sw = p => (['switch', 'hub'].includes(p.dev.type) && p.name !== 'Internet') || (p.dev.type === 'ipphone' && p.name === 'PC');
    return sw(a) !== sw(b) ? 'straight' : 'cross';
  }
  connect(a, b, cable) {
    if (a.link || b.link || a.dev === b.dev) return null;
    const isCon = p => p.name === 'Console' || p.name === 'RS 232';
    if (isCon(a) !== isCon(b) && cable !== 'console') { /* noto'g'ri port turi — baribir ulanadi, lekin ishlamaydi */ }
    const l = { id: ++this.linkSeq, a, b, cable, upSince: this.now() };
    if (cable === 'dce' || cable === 'dte') l.dce = cable === 'dce' ? a : b;
    a.link = b.link = l; this.links.push(l);
    this.emit('topo'); if (cable !== 'wireless') this.emit('log', `${a.dev.label} ${shortIf(a.name)} ↔ ${b.dev.label} ${shortIf(b.name)} (${CABLE_NAME[cable]})`);
    return l;
  }
  unlink(l) { l.a.link = l.b.link = null; this.links = this.links.filter(x => x !== l); for (const d of [l.a.dev, l.b.dev]) if (d.macTable) d.macTable = d.macTable.filter(e => e.port !== l.a && e.port !== l.b); this.emit('topo'); }
  cableOk(l) {
    if (l.cable === 'wireless') return true;
    const ka = portKind(l.a), kb = portKind(l.b), ck = CABLE_KIND[l.cable];
    if (ka === 'console' || kb === 'console') return l.cable === 'console' && (l.a.name === 'Console') !== (l.b.name === 'Console');
    if (ka !== kb || ck !== ka) return false;
    return ka === 'eth' ? l.cable === this.correctCable(l.a, l.b) : true;
  }
  linkUp(l) {
    if (!l || !this.cableOk(l) || l.cable === 'console') return false;
    return l.a.adminUp && l.b.adminUp && isOn(l.a.dev) && isOn(l.b.dev);
  }
  // port chirog'i: green / amber / red / none
  portLed(p) {
    const l = p.link; if (!l) return 'none';
    if (l.cable === 'console') return this.cableOk(l) ? 'console' : 'red';
    if (!this.linkUp(l)) return 'red';
    if (p.dev.type === 'switch' && !p.routed && l.cable !== 'wireless' && this.now() - l.upSince < 2.5) return 'amber';
    return 'green';
  }
  touchLink(l) { if (l) l.upSince = this.now(); }
  now() { return performance.now() / 1000; }

  // ---- vaqt va hodisalar ----
  hop() { return this.mode === 'sim' ? 1.0 : 0.004; }
  schedule(dt, fn) { this.queue.push({ t: this.time + dt, fn }); this.queue.sort((a, b) => a.t - b.t); }
  tick(dt) {
    this.time += dt;
    if ((this._wt = (this._wt || 0) + dt) > 0.4) { this._wt = 0; wirelessTick(this); dhcpClientTick(this); iotTick(this); }
    while (this.queue.length && this.queue[0].t <= this.time) this.queue.shift().fn();
    this.inflight = this.inflight.filter(f => f.t1 > this.time);
  }
  nextEventTime() { return this.queue.length ? this.queue[0].t : null; }
  resetSim() { this.queue = []; this.inflight = []; this.events = []; for (const d of this.devices) { d.pending = []; d.pings.clear(); } this.emit('events'); }

  // kadrni portdan jo'natish
  transmit(port, frame) {
    const l = port.link;
    if (!this.linkUp(l)) return false;
    const peer = l.a === port ? l.b : l.a, dt = this.hop();
    const f = { ...frame, id: ++this.seq };
    this.inflight.push({ frame: f, from: port, to: peer, t0: this.time, t1: this.time + dt });
    this.schedule(dt, () => {
      if (!this.linkUp(l)) return;
      this.events.push({ time: this.time, last: port.dev.label, at: peer.dev.label, type: protoOf(f), frame: f, from: port, to: peer });
      if (this.events.length > 400) this.events.shift();
      this.emit('events');
      receive(peer.dev, peer, f);
    });
    return true;
  }

  // ---- saqlash / yuklash ----
  toJSON() {
    return { devices: this.devices.map(d => ({ type: d.type, sku: d.sku, mods: d.mods, hostNic: d.hostNic, name: d.name, x: d.x, y: d.y, ...devConfig(d), saved: d.saved })),
      links: this.links.map(l => ({ a: [l.a.dev.name, l.a.name], b: [l.b.dev.name, l.b.name], cable: l.cable })) };
  }
  load(j) {
    this.devices = []; this.links = []; this.resetSim();
    for (const o of j.devices) { const d = this.add(o.type, o.x, o.y, o.name, o.sku); for (const m of o.mods || []) installModule(d, m, true); if (o.hostNic) installModule(d, o.hostNic, true); applyConfig(d, o); if (o.saved) d.saved = o.saved; }
    for (const l of j.links) { const A = this.byName(l.a[0]), B = this.byName(l.b[0]); const pa = port(A, l.a[1]), pb = port(B, l.b[1]); if (pa && pb) this.connect(pa, pb, l.cable); }
    this.emit('topo');
  }
}
// bitta qurilma konfiguratsiyasi (copy run start / reload / saqlash uchun)
const ifJ = i => ({ ip: i.ip, mask: i.mask, up: i.adminUp, desc: i.desc, mode: i.mode, av: i.accessVlan, nv: i.nativeVlan, al: i.allowed, mac: i.mac, native: i.native, routed: !!i.routed, helper: i.helper || '', enc: !!i.enc, aclIn: i.aclIn || '', aclOut: i.aclOut || '', voiceVlan: i.voiceVlan || 0, nameif: i.nameif || '', sec: i.sec ?? null, dhcpClient: !!i.dhcpClient, clock: i.clock || 0 });
const setIf = (i, o) => Object.assign(i, { ip: o.ip || '', mask: o.mask || '', adminUp: !!o.up, desc: o.desc || '', mode: o.mode || 'access', accessVlan: o.av || 1, nativeVlan: o.nv || 1, allowed: o.al || 'all', mac: o.mac || i.mac, native: !!o.native, routed: !!o.routed, helper: o.helper || '', enc: !!o.enc, aclIn: o.aclIn || '', aclOut: o.aclOut || '', voiceVlan: o.voiceVlan || 0, nameif: o.nameif || '', sec: o.sec ?? (i.sec ?? null), dhcpClient: o.dhcpClient ?? !!i.dhcpClient, clock: o.clock || 0 });
export function devConfig(d) {
  return JSON.parse(JSON.stringify({
    hostname: d.hostname, ipRouting: d.ipRouting, enableSecret: d.enableSecret, banner: d.banner, consolePw: d.consolePw, vtyPw: d.vtyPw, consoleLogin: d.consoleLogin,
    ifs: Object.fromEntries([...d.ifaces].map(([n, i]) => [n, ifJ(i)])),
    subifs: d.subifs ? [...d.subifs.values()].map(s => ({ name: s.name, vid: s.vid, ...ifJ(s) })) : undefined,
    iot: d.iot ? { ...d.iot, reg: false } : undefined, iotGw: d.iotGw ? { users: d.iotGw.users, rules: d.iotGw.rules } : undefined,
    power: d.power, adapter: d.adapter, ap: d.ap, wifi: d.wifi, tftp: d.tftp, tel: d.tel ? { ...d.tel, ephones: [] } : null, ephoneDns: d.ephoneDns ? [...d.ephoneDns] : null,
    nat: d.nat ? { ins: [...d.nat.ins], outs: [...d.nat.outs], pats: d.nat.pats, statics: d.nat.statics } : null, acls: d.acls || null, textFile: d.textFile, mail: d.mail,
    ospf: d.ospf || null, rip: d.rip || null, noProxyArp: !!d.noProxyArp, routes: d.routes, pools: d.pools ? [...d.pools.entries()] : undefined, excluded: d.excluded,
    vlans: d.vlans ? [...d.vlans.entries()] : undefined, svis: d.svis ? [...d.svis.values()].map(s => ({ vid: s.vid, ...ifJ(s) })) : undefined,
    gateway: d.gateway, dns: d.dns, dhcp: d.dhcp, services: d.services
  }));
}
export function applyConfig(d, o) {
  for (const k of ['hostname', 'ipRouting', 'enableSecret', 'banner', 'consolePw', 'vtyPw', 'consoleLogin', 'gateway', 'dns', 'dhcp']) if (o[k] !== undefined) d[k] = o[k];
  if (o.services) d.services = JSON.parse(JSON.stringify({ email: { on: false, domain: '', users: [] }, iot: { on: false, users: [], devices: {}, rules: [], authReg: true }, ...o.services }));
  for (const k of ['power', 'adapter', 'tftp', 'textFile']) if (o[k] !== undefined) d[k] = o[k];
  if (o.iot) d.iot = { ...JSON.parse(JSON.stringify(o.iot)), reg: false };
  if (o.iotGw && d.iotGw) Object.assign(d.iotGw, JSON.parse(JSON.stringify(o.iotGw)), { devices: {} });
  if (d.services && d.services.iot) { d.services.iot.devices = {}; d.services.iot.authReg = true; }
  for (const k of ['ap', 'wifi', 'mail']) if (o[k]) d[k] = JSON.parse(JSON.stringify(o[k]));
  if (o.acls !== undefined) d.acls = o.acls ? JSON.parse(JSON.stringify(o.acls)) : null;
  if (o.tel !== undefined) d.tel = o.tel ? { ...JSON.parse(JSON.stringify(o.tel)), ephones: [] } : null;
  if (o.ephoneDns !== undefined) d.ephoneDns = new Map(o.ephoneDns || []);
  if (o.nat !== undefined) d.nat = o.nat ? Object.assign(mkNat(o.nat.ins, o.nat.outs), { pats: o.nat.pats || [], statics: o.nat.statics || [] }) : null;
  for (const [n, v] of Object.entries(o.ifs || {})) { const i = d.ifaces.get(n); if (i) setIf(i, v); }
  if (d.subifs) { d.subifs.clear(); for (const s of o.subifs || []) setIf(makeSubif(d, s.name, s.vid), s); }
  if (d.routes) d.routes = JSON.parse(JSON.stringify(o.routes || []));
  if (d.type === 'router' || d.type === 'switch') { d.ospf = o.ospf ? JSON.parse(JSON.stringify(o.ospf)) : null; d.rip = o.rip ? JSON.parse(JSON.stringify(o.rip)) : null; d.noProxyArp = !!o.noProxyArp; d.net._dyn = null; }
  if (d.pools) d.pools = new Map(o.pools || []);
  if (d.excluded) d.excluded = o.excluded || [];
  if (d.vlans && o.vlans) d.vlans = new Map(o.vlans);
  if (d.svis) { d.svis.clear(); for (const s of o.svis || []) setIf(makeSvi(d, s.vid), s); }
  d.arp.clear();
}
export const port = (d, n) => d && (n === 'Console' ? d.console : n === 'RS 232' ? d.rs232 : d.ifaces.get(n));
export const CABLE_NAME = { straight: "to'g'ri (straight-through)", cross: 'kesishgan (crossover)', console: 'konsol', auto: 'avto' };

export function makeSubif(d, name, vid) {
  const parent = d.ifaces.get(name.split('.')[0]);
  const s = Object.assign(new Iface(d, name), { parent, vid: vid ?? null, adminUp: true, mac: parent.mac });
  d.subifs.set(name, s); return s;
}
export function makeSvi(d, vid) {
  let s = d.svis.get(vid); if (s) return s;
  s = Object.assign(new Iface(d, 'Vlan' + vid), { svi: true, vid, adminUp: vid !== 1 ? true : false, mac: [...d.ifaces.values()][0].mac.replace(/.$/, '1') });
  d.svis.set(vid, s); return s;
}

export function protoOf(f) {
  if (f.arp) return 'ARP';
  const p = f.ip; if (!p) return 'ETH';
  if (p.icmp) return 'ICMP';
  if (p.app === 'dhcp') return 'DHCP'; if (p.app === 'dns') return 'DNS'; if (p.app === 'http') return 'HTTP';
  return 'IP';
}

// ====================================================================
//  QABUL QILISH
// ====================================================================
function receive(dev, port, f) {
  if (!isOn(dev)) return;
  if (dev.type === 'sniffer') { (dev.cap = dev.cap || []).push({ t: dev.net.time, port: port.name, f }); if (dev.cap.length > 400) dev.cap.shift(); dev.net.emit('sniff', dev); }
  if (dev.type === 'switch') return switchRx(dev, port, f);
  if (dev.type === 'ipphone') {                                      // telefon: Switch porti + kompyuter uchun PC porti (ichki ko'prik)
    const pcp = dev.ifaces.get('PC'), swp = nic(dev);
    if (port === pcp) { if (swp.link) dev.net.transmit(swp, { ...f, vlan: null }); return; }
    if (f.vlan != null) { if (f.vlan !== dev.voiceVlan) return; f = { ...f, vlan: null }; }
    else if (pcp && pcp.link && f.dst !== swp.mac) dev.net.transmit(pcp, f);
    if (f.dst !== BCAST && f.dst !== swp.mac) return;
    return l3Rx(dev, swp, f);
  }
  // hub/repeater: 1-qatlam — kelgan signalni barcha boshqa portlarga takrorlaydi
  if (dev.type === 'hub' || dev.type === 'ap' || dev.type === 'sniffer') { for (const p of dev.ifaces.values()) if (p !== port && p.link && dev.net.linkUp(p.link)) dev.net.transmit(p, f); return; }
  // router: tegishli L3 interfeys (subinterfeys VLAN tegi bo'yicha)
  let l3 = port;
  if (dev.type === 'router') {
    if (f.vlan != null) { l3 = [...dev.subifs.values()].find(s => s.parent === port && s.vid === f.vlan); if (!l3) return; }
    else { const nat = [...dev.subifs.values()].find(s => s.parent === port && s.native); if (nat && !port.ip) l3 = nat; }
  } else if (f.vlan != null) return;
  if (f.dst !== BCAST && f.dst !== l3.mac) return;
  l3Rx(dev, l3, f);
}

// ---------------- kommutator ----------------
const allowedHas = (p, v) => p.allowed === 'all' || String(p.allowed).split(',').some(r => { const [a, b] = r.split('-').map(Number); return b ? v >= a && v <= b : v === a; });
function switchRx(sw, port, f) {
  if (port.routed) { if (f.vlan != null) return; if (f.dst === port.mac || f.dst === BCAST) l3Rx(sw, port, f); return; }
  let vlan;
  if (port.mode === 'trunk') { vlan = f.vlan ?? port.nativeVlan; if (!allowedHas(port, vlan)) return; }
  else { if (f.vlan != null) { if (!port.voiceVlan || f.vlan !== port.voiceVlan) return; vlan = f.vlan; } else vlan = port.accessVlan; }
  if (!sw.vlans.has(vlan)) return;
  // MAC o'rganish
  const e = sw.macTable.find(x => x.mac === f.src && x.vlan === vlan);
  if (e) e.port = port; else sw.macTable.push({ mac: f.src, vlan, port, type: 'DYNAMIC' });
  // SVI (boshqaruv IP)
  const svi = sw.svis.get(vlan);
  if (svi && svi.ip && svi.adminUp && (f.dst === svi.mac || f.dst === BCAST)) l3Rx(sw, svi, { ...f, vlan: null });
  if (svi && f.dst === svi.mac) return;
  const out = p => {
    if (p === port || p.routed || !sw.net.linkUp(p.link)) return;
    if (p.mode === 'trunk') { if (!allowedHas(p, vlan)) return; sw.net.transmit(p, { ...f, vlan: vlan === p.nativeVlan ? null : vlan }); }
    else if (p.accessVlan === vlan) sw.net.transmit(p, { ...f, vlan: null });
    else if (p.voiceVlan === vlan) sw.net.transmit(p, { ...f, vlan });
  };
  const known = f.dst !== BCAST && sw.macTable.find(x => x.mac === f.dst && x.vlan === vlan);
  if (known) out(known.port); else for (const p of sw.ifaces.values()) out(p);
}

// ---------------- L3 (host / router / SVI) ----------------
function l3Rx(dev, ifc, f) {
  if (f.arp) {
    const a = f.arp;
    if (a.op === 'req' && a.tip !== ifc.ip && isL3(dev) && !dev.noProxyArp) { const r = route(dev, a.tip); if (r && r.ifc !== ifc && !sameNet(a.tip, ifc.ip, ifc.mask || '255.255.255.255')) { dev.arp.set(a.sip, { mac: a.smac, ifc }); sendFrame(dev, ifc, { src: ifc.mac, dst: a.smac, arp: { op: 'rep', sip: a.tip, smac: ifc.mac, tip: a.sip, tmac: a.smac } }); return; } }
    if (a.op === 'req' && a.tip === ifc.ip) { dev.arp.set(a.sip, { mac: a.smac, ifc }); sendFrame(dev, ifc, { src: ifc.mac, dst: a.smac, arp: { op: 'rep', sip: ifc.ip, smac: ifc.mac, tip: a.sip, tmac: a.smac } }); }
    if (a.op === 'rep' && a.tip === ifc.ip) { dev.arp.set(a.sip, { mac: a.smac, ifc }); flushPending(dev, a.sip); }
    return;
  }
  const p = f.ip; if (!p) return;
  // DHCP (broadcast)
  if (p.app === 'dhcp' && (p.dst === '255.255.255.255' || dev.ownsIp(p.dst))) return dhcpRx(dev, ifc, f);
  if (p.dst === '255.255.255.255') return;
  const pn = natIn(dev, ifc, p);
  if (pn === p && dev.ownsIp(p.dst)) return localRx(dev, ifc, p);
  if (!isL3(dev)) return;
  // marshrutlash
  if (p.ttl <= 1) { if (p.icmp && p.icmp.type === 'echo') sendIp(dev, { src: ifc.ip, dst: p.src, ttl: 255, icmp: { type: 'ttl', id: p.icmp.id, seq: p.icmp.seq } }); return; }
  const q = forwardFilter(dev, { ...pn, ttl: pn.ttl - 1 }, ifc); if (q) sendIp(dev, q, true);
}

function sendFrame(dev, ifc, f) {
  if (ifc.svi) { // SVI: VLAN portlaridan chiqadi
    for (const p of dev.ifaces.values()) {
      if (p.routed || !dev.net.linkUp(p.link)) continue;
      const known = dev.macTable.find(x => x.mac === f.dst && x.vlan === ifc.vid);
      if (known && known.port !== p) continue;
      if (p.mode === 'trunk' && allowedHas(p, ifc.vid)) dev.net.transmit(p, { ...f, vlan: ifc.vid === p.nativeVlan ? null : ifc.vid });
      else if (p.mode !== 'trunk' && p.accessVlan === ifc.vid) dev.net.transmit(p, { ...f, vlan: null });
      else if (p.mode !== 'trunk' && p.voiceVlan === ifc.vid) dev.net.transmit(p, { ...f, vlan: ifc.vid });
    }
    return;
  }
  if (ifc.parent) return dev.net.transmit(ifc.parent, { ...f, vlan: ifc.native ? null : ifc.vid });
  return dev.net.transmit(ifc, { ...f, vlan: dev.type === 'ipphone' && dev.voiceVlan ? dev.voiceVlan : null });
}

// marshrut tanlash: { ifc, nh } yoki null
export function route(dev, dst) {
  const ups = dev.l3().filter(i => dev.l3Up(i));
  const conn = ups.filter(i => validMask(i.mask) && sameNet(i.ip, dst, i.mask)).sort((a, b) => maskLen(b.mask) - maskLen(a.mask))[0];
  if (isL3(dev)) {
    const C = [], hit = (net, mask) => ((ip2n(dst) & ip2n(mask)) >>> 0) === ((ip2n(net) & ip2n(mask)) >>> 0);
    for (const i of ups) if (validMask(i.mask) && sameNet(i.ip, dst, i.mask)) C.push({ len: maskLen(i.mask), ad: 0, r: { ifc: i, nh: dst } });
    for (const st of dev.routes) if (hit(st.net, st.mask)) {
      if (st.ifname) { const via = ups.find(i => i.name === st.ifname); if (via) C.push({ len: maskLen(st.mask), ad: 1, r: { ifc: via, nh: dst, stat: st } }); }
      else { const via = ups.find(i => sameNet(i.ip, st.nh, i.mask)); if (via) C.push({ len: maskLen(st.mask), ad: 1, r: { ifc: via, nh: st.nh, stat: st } }); }
    }
    for (const d of dynRoutes(dev)) if (hit(d.net, d.mask)) C.push({ len: maskLen(d.mask), ad: d.ad, r: { ifc: d.ifc, nh: d.nh, dyn: d } });
    C.sort((x, y) => y.len - x.len || x.ad - y.ad);
    return C.length ? C[0].r : null;
  }
  if (conn) return { ifc: conn, nh: dst };
  const gw = dev.gateway, gi = gw && ups.find(i => sameNet(i.ip, gw, i.mask));
  return gi ? { ifc: gi, nh: gw } : null;
}

// ---------------- dinamik marshrutlash: OSPF va RIP (soddalashtirilgan, darhol yaqinlashadi) ----------------
const wildMatch = (ip, net, wild) => ((ip2n(ip) & ~ip2n(wild)) >>> 0) === ((ip2n(net) & ~ip2n(wild)) >>> 0);
export const classful = ip => { const a = ip2n(ip) >>> 24; return n2ip(netOf(ip, a < 128 ? '255.0.0.0' : a < 192 ? '255.255.0.0' : '255.255.255.0')); };
export function protoIfs(d, proto) {
  const cfg = d[proto]; if (!cfg || !isL3(d)) return [];
  return d.l3().filter(i => validMask(i.mask) && (proto === 'ospf' ? cfg.nets.some(n => wildMatch(i.ip, n.net, n.wild)) : cfg.nets.some(n => classful(i.ip) === n)));
}
// qo'shnilar: bir xil subnetdagi, yoqilgan va passiv bo'lmagan interfeyslar
export function neighbors(d, proto) {
  const L = []; if (!d[proto] || !isL3(d)) return L;
  for (const i of protoIfs(d, proto)) {
    if (!d.l3Up(i) || (d[proto].passive || []).includes(i.name)) continue;
    for (const o of d.net.devices) if (o !== d && o[proto] && isL3(o)) for (const j of protoIfs(o, proto)) if (o.l3Up(j) && !(o[proto].passive || []).includes(j.name) && i.mask === j.mask && sameNet(i.ip, j.ip, i.mask)) L.push({ o, i, j });
  }
  return L;
}
function dynTable(net) {
  if (net._dyn && net.time - net._dyn.t < 0.5) return net._dyn.m;
  const m = new Map();
  for (const proto of ['ospf', 'rip']) {
    const R = net.devices.filter(d => d[proto] && isL3(d)), NB = new Map(R.map(d => [d, neighbors(d, proto)]));
    for (const src of R) {
      const dist = new Map([[src, 0]]), first = new Map(), q = [src];
      while (q.length) { const u = q.shift(); for (const { o, i, j } of NB.get(u)) if (!dist.has(o)) { dist.set(o, dist.get(u) + 1); first.set(o, u === src ? { ifc: i, nh: j.ip } : first.get(u)); q.push(o); } }
      const rt = m.get(src) || [];
      const add = (nw, mask, o, dd, ext) => {
        if (src.l3().some(x => src.l3Up(x) && validMask(x.mask) && x.mask === mask && sameNet(x.ip, nw, mask))) return;
        const f = first.get(o), ex = rt.find(r => r.proto === proto && r.net === nw && r.mask === mask);
        if (!ex) rt.push({ proto, net: nw, mask, nh: f.nh, ifc: f.ifc, metric: dd, ad: proto === 'ospf' ? 110 : 120, ext, since: net.time });
        else if (dd < ex.metric) Object.assign(ex, { nh: f.nh, ifc: f.ifc, metric: dd });
      };
      for (const [o, dd] of dist) {
        if (o === src) continue;
        for (const i of protoIfs(o, proto)) if (o.l3Up(i)) add(n2ip(netOf(i.ip, i.mask)), i.mask, o, dd);
        if (o[proto].defOrig && o.routes.some(r => r.net === '0.0.0.0' && r.mask === '0.0.0.0')) add('0.0.0.0', '0.0.0.0', o, dd, true);
      }
      m.set(src, rt);
    }
  }
  net._dyn = { t: net.time, m }; return m;
}
export const dynRoutes = d => (d.ospf || d.rip ? dynTable(d.net).get(d) || [] : []);

// ====================================================================
//  QURILMA QUVVATI, MODULLAR, SIMSIZ ULANISH, NAT / ACL / FIREWALL, IP TELEFON (CME), EMAIL
// ====================================================================
// quvvat: IP telefon — adapter yoki PoE switch porti orqali; qolganlar — quvvat tugmasi
const poePeer = d => { const p = d.ifaces.get('Switch'), l = p && p.link; if (!l) return false; const q = l.a === p ? l.b : l.a; return !!(q.dev.poe && q.adminUp && isOn(q.dev, true)); };
export function isOn(d, noPoe) { if (d.power === false) return false; if (d.type === 'ipphone' && !noPoe) return !!(d.adapter || poePeer(d)); return true; }
export function portKind(p) { return p.name === 'Console' || p.name === 'RS 232' ? 'console' : p.kind || 'eth'; }
export const CABLE_KIND = { straight: 'eth', cross: 'eth', fiber: 'fiber', coax: 'coax', phone: 'phone', dce: 'serial', dte: 'serial', console: 'console', wireless: 'wireless' };
const kindOf = n => /^Serial/.test(n) ? 'serial' : /^Coaxial/.test(n) ? 'coax' : /^Modem|^Line/.test(n) ? 'phone' : /^Wireless/.test(n) ? 'wireless' : /^Radio /.test(n) ? 'radio' : 'eth';
export const nic = d => d.ifaces.get('FastEthernet0') || d.ifaces.get('Wireless0') || d.ifaces.get('GigabitEthernet0') || d.ifaces.get('Switch') || [...d.ifaces.values()][0];

// ---- modullar (Physical bo'limida o'rnatiladi; qurilma o'chiq bo'lishi kerak) ----
const RT = d => d.type === 'router' && !d.fw, HOSTNIC = d => ['pc', 'laptop', 'server'].includes(d.type);
export const MODULES = {
  'HWIC-2T': { fits: d => RT(d) && /C1900|C2900|C1841|C2800/.test(d.ios), ports: (d, s) => [`Serial0/${s}/0`, `Serial0/${s}/1`].map(n => [n, 'serial']) },
  'WIC-2T': { fits: d => RT(d) && /C1841|C2800|C2600/.test(d.ios), ports: (d, s) => [`Serial0/${s}/0`, `Serial0/${s}/1`].map(n => [n, 'serial']) },
  'NIM-2T': { fits: d => RT(d) && d.ios === 'ISR4300', ports: (d, s) => [`Serial0/${s + 1}/0`, `Serial0/${s + 1}/1`].map(n => [n, 'serial']) },
  'HWIC-1GE-SFP': { fits: d => RT(d) && /C1900|C2900/.test(d.ios), ports: (d, s) => [[`GigabitEthernet0/${s}/0`, 'fiber']] },
  'PT-ROUTER-NM-1CFE': { fits: d => RT(d) && /PT/.test(d.model), ports: (d, s) => [[`FastEthernet${s + 2}/0`, 'eth']] },
  'PT-ROUTER-NM-1FFE': { fits: d => RT(d) && /PT/.test(d.model), ports: (d, s) => [[`FastEthernet${s + 2}/0`, 'fiber']] },
  'PT-ROUTER-NM-1S': { fits: d => RT(d) && /PT/.test(d.model), ports: (d, s) => [[`Serial${s + 2}/0`, 'serial']] },
  'PT-SWITCH-NM-1CFE': { fits: d => d.type === 'switch' && /PT/.test(d.model), ports: (d, s) => [[`FastEthernet${s + 6}/1`, 'eth']] },
  'PT-SWITCH-NM-1FFE': { fits: d => d.type === 'switch' && /PT/.test(d.model), ports: (d, s) => [[`FastEthernet${s + 6}/1`, 'fiber']] },
  'PT-HOST-NM-1CFE': { fits: HOSTNIC, nic: ['FastEthernet0', 'eth'] }, 'PT-HOST-NM-1CGE': { fits: HOSTNIC, nic: ['GigabitEthernet0', 'eth'] },
  'PT-HOST-NM-1FFE': { fits: HOSTNIC, nic: ['FastEthernet0', 'fiber'] }, 'PT-HOST-NM-1FGE': { fits: HOSTNIC, nic: ['GigabitEthernet0', 'fiber'] },
  'WMP300N': { fits: d => d.type === 'pc' || d.type === 'server', nic: ['Wireless0', 'wireless'] }, 'WPC300N': { fits: d => d.type === 'laptop', nic: ['Wireless0', 'wireless'] },
  'PT-HOST-NM-1W': { fits: HOSTNIC, nic: ['Wireless0', 'wireless'] }, 'PT-LAPTOP-NM-1CFE': { fits: d => d.type === 'laptop', nic: ['FastEthernet0', 'eth'] }
};
export function installModule(d, name, force) {
  const M = MODULES[name]; if (!M || !M.fits(d)) return "Bu modul bu qurilmaga mos emas";
  if (!force && isOn(d)) return "Avval qurilmani o'chiring (Physical bo'limidagi quvvat tugmasi) — Packet Tracer'da modul faqat o'chiq qurilmaga o'rnatiladi";
  const add = (n, k) => { const i = new Iface(d, n); i.kind = k; if (d.type === 'router') i.adminUp = false; d.ifaces.set(n, i); };
  if (M.nic) {
    const old = nic(d); if (old) { if (old.link) d.net.unlink(old.link); d.ifaces.delete(old.name); }
    const ip = old ? { ip: old.ip, mask: old.mask } : {}; add(M.nic[0], M.nic[1]); Object.assign(d.ifaces.get(M.nic[0]), ip); d.hostNic = name;
  } else { const slot = (d.mods || []).length; for (const [n, k] of M.ports(d, slot)) add(n, k); (d.mods = d.mods || []).push(name); }
  d.net.emit('topo'); return null;
}
export function removeModule(d) {
  if (isOn(d)) return "Avval qurilmani o'chiring";
  if (!d.mods || !d.mods.length) return "O'rnatilgan modul yo'q";
  const name = d.mods.pop(), slot = d.mods.length;
  for (const [n] of MODULES[name].ports(d, slot)) { const i = d.ifaces.get(n); if (i && i.link) d.net.unlink(i.link); d.ifaces.delete(n); }
  d.net.emit('topo'); return null;
}

// ---- simsiz: SSID va kalit mos bo'lsa mijoz AP ga avtomatik ulanadi ----
function radioPort(ap) {
  for (const p of ap.ifaces.values()) if (p.kind === 'radio' && !p.link) return p;
  const n = [...ap.ifaces.values()].filter(p => p.kind === 'radio').length; if (n >= 32) return null;
  const r = new Iface(ap, 'Radio ' + n); r.kind = 'radio'; r.adminUp = true; ap.ifaces.set(r.name, r); return r;
}
const wifiOk = (ap, c) => ap.ap.ssid === c.ssid && (ap.ap.auth === 'none' ? c.auth === 'none' || !c.auth : ap.ap.auth === c.auth && ap.ap.key === c.key);
function wirelessTick(net) {
  const aps = net.devices.filter(d => d.ap && isOn(d) && d.ap.on !== false);
  for (const d of net.devices) {
    if (d.ap) continue;
    for (const p of d.ifaces.values()) {
      if (p.kind !== 'wireless') continue;
      const c = d.wifi || (d.wifi = { ssid: 'Default', auth: 'none', key: '' });
      const cur = p.link && (p.link.a === p ? p.link.b : p.link.a).dev;
      if (p.link && (!isOn(d) || !p.adminUp || !cur.ap || !isOn(cur) || cur.ap.on === false || !wifiOk(cur, c))) net.unlink(p.link);
      if (!p.link && isOn(d) && p.adminUp) { const ap = aps.find(a => wifiOk(a, c)); const r = ap && radioPort(ap); if (r) { net.connect(p, r, 'wireless'); if (d.dhcp && isHost(d)) dhcpRequest(d); } }
    }
  }
  // IP telefon ovozli VLAN ni switch portidan biladi (CDP o'rnida); quvvat o'zgarsa qayta yuklanadi
  for (const d of net.devices) if (d.phone && d.type === 'ipphone') {
    const p = d.ifaces.get('Switch'), l = p.link, q = l && (l.a === p ? l.b : l.a);
    const vv = q && q.dev.type === 'switch' && q.voiceVlan || 0, on = isOn(d);
    if (vv !== (d.voiceVlan || 0)) { d.voiceVlan = vv; if (on) phoneBoot(d); }
    if (on !== !!d.phone.powered) { d.phone.powered = on; if (on) phoneBoot(d); else Object.assign(d.phone, { state: 'off', dn: '' }); net.emit('phone', d); }
  }
}

// ---- NAT, ACL, ASA firewall (marshrutlashda) ----
const natKey = p => p.icmp ? 'icmp:' + p.icmp.id : p.msg && p.msg.id != null ? p.app + ':' + p.msg.id : null;
function wildHit(ip, net2, wild) { return ((ip2n(ip) & ~ip2n(wild)) >>> 0) === ((ip2n(net2) & ~ip2n(wild)) >>> 0); }
const APP_PORT = { iot: [1883, 'tcp'], http: [80, 'tcp'], dns: [53, 'udp'], dhcp: [67, 'udp'], mail: [25, 'tcp'], sccp: [2000, 'tcp'] };
export function aclMatch(e, p) {
  const proto = p.icmp ? 'icmp' : (APP_PORT[p.app] || [0, 'ip'])[1];
  if (e.proto && e.proto !== 'ip' && e.proto !== proto) return false;
  if (!wildHit(p.src, e.src.ip, e.src.wild)) return false;
  if (e.dst && !wildHit(p.dst, e.dst.ip, e.dst.wild)) return false;
  if (e.port && (APP_PORT[p.app] || [0])[0] !== e.port) return false;
  return true;
}
function aclOk(dev, ifc, p, dir) {
  const name = ifc && (dir === 'in' ? ifc.aclIn : ifc.aclOut); if (!name || !dev.acls) return true;
  const L = dev.acls[name]; if (!L || !L.length) return true;
  for (const e of L) if (aclMatch(e, p)) { e.hits = (e.hits || 0) + 1; return e.act === 'permit'; }
  return false;
}
const ifNm = i => i && i.name;
// tashqaridan kelgan paket: NAT jadvali bo'yicha ichki manzilga qaytarish
function natIn(dev, ifc, p) {
  if (!dev.nat || !dev.nat.outs.has(ifNm(ifc))) return p;
  const st = dev.nat.statics.find(s => s.global === p.dst); if (st) return { ...p, dst: st.local };
  const k = natKey(p), e = k && dev.nat.table.get(k);
  if (e && p.dst === e.global) return { ...p, dst: e.local };
  return p;
}
function natOut(dev, inIf, outIf, p) {
  const N = dev.nat; if (!N || !N.ins.has(ifNm(inIf)) || !N.outs.has(ifNm(outIf))) return p;
  const st = N.statics.find(s => s.local === p.src); if (st) return { ...p, src: st.global };
  for (const r of N.pats) {
    const ok = r.acl === 'any' || (dev.acls && (dev.acls[r.acl] || []).some(e => e.act === 'permit' && aclMatch(e, { ...p, dst: p.dst })));
    if (!ok) continue;
    const gip = r.outIf ? (dev.l3().find(i => i.name === r.outIf) || outIf).ip : outIf.ip, k = natKey(p);
    if (k) N.table.set(k, { local: p.src, global: gip, outside: p.dst, proto: p.icmp ? 'icmp' : p.app, t: dev.net.time });
    return { ...p, src: gip };
  }
  return p;
}
function fwOk(dev, inIf, outIf, p) {
  const si = inIf && inIf.sec != null ? inIf.sec : 0, so = outIf && outIf.sec != null ? outIf.sec : 0, k = natKey(p);
  dev.sessions = dev.sessions || new Set();
  if (si > so) { if (k) dev.sessions.add(k); return true; }
  if (k && dev.sessions.has(k)) return true;                     // ichkaridan boshlangan sessiyaning javobi
  const acl = inIf && inIf.aclIn; if (acl && aclOk(dev, inIf, p, 'in')) return true;
  return false;
}
// marshrutlashdan oldingi filtr: ACL (in/out), ASA xavfsizlik darajalari, NAT
function forwardFilter(dev, p, inIf) {
  const r = route(dev, p.dst); if (!r) return p;
  if (!dev.fw && (!aclOk(dev, inIf, p, 'in') || !aclOk(dev, r.ifc, p, 'out'))) { dev.net.emit('log', `${dev.name}: ACL paketni rad etdi (${p.src} → ${p.dst})`); return null; }
  if (dev.fw && !fwOk(dev, inIf, r.ifc, p)) { dev.net.emit('log', `${dev.name}: firewall paketni to'sdi (${p.src} → ${p.dst})`); return null; }
  return natOut(dev, inIf, r.ifc, p);
}

// ---- IP telefon va Cisco CME (telephony-service) ----
function phoneBoot(d) {
  Object.assign(d.phone, { state: 'boot', dn: '', digits: '', peer: '' });
  if (isHost(d) || d.type === 'ipphone') { d.dhcp = true; dhcpRequest(d); }
  d.net.emit('phone', d);
}
export function phoneRegister(d) {
  const tftp = d.tftp || (d.phone && d.phone.tftp); if (!validIp(tftp) || !nic(d).ip) { d.phone.state = 'unreg'; d.net.emit('phone', d); return; }
  d.phone.state = 'registering'; d.phone.cme = tftp;
  sendIp(d, { src: '', dst: tftp, ttl: 64, app: 'sccp', msg: { op: 'reg', mac: nic(d).mac, id: appId++ } });
  d.net.schedule(d.net.mode === 'sim' ? 20 : 2.5, () => { if (d.phone.state === 'registering') { d.phone.state = 'unreg'; d.net.emit('phone', d); } });
  d.net.emit('phone', d);
}
export function phoneAction(d, op, arg) {
  const P = d.phone; if (!P || !P.cme) return;
  const send = msg => sendIp(d, { src: '', dst: P.cme, ttl: 64, app: 'sccp', msg: { ...msg, id: appId++ } });
  if (op === 'dial' && P.state === 'idle' && arg) { P.state = 'calling'; P.peer = arg; send({ op: 'call', from: P.dn, to: arg }); }
  else if (op === 'answer' && P.state === 'ringing') { P.state = 'connected'; send({ op: 'answer', from: P.dn, to: P.peer }); }
  else if (op === 'hang' && ['calling', 'ringing', 'connected', 'busy'].includes(P.state)) { const peer = P.peer; P.state = 'idle'; P.peer = ''; if (peer) send({ op: 'hang', from: P.dn, to: peer }); }
  d.net.emit('phone', d);
}
function sccpRx(dev, p) {
  const m = p.msg, T = dev.tel;
  if (T) {                                                           // CME (router)
    const reply = (dst, msg) => sendIp(dev, { src: T.src || '', dst, ttl: 64, app: 'sccp', msg: { ...msg, id: appId++ } });
    const byDn = n => T.ephones.find(e => e.dn && e.dn === n);
    if (m.op === 'reg') {
      let e = T.ephones.find(x => x.mac === m.mac);
      if (!e) {
        if (T.ephones.length >= (T.maxEphones || 0)) return reply(p.src, { op: 'regfail', why: 'max-ephones' });
        const used = new Set(T.ephones.map(x => x.tag)), tags = [...dev.ephoneDns.keys()].sort((a, b) => a - b).filter(t => !used.has(t) && (!T.auto || (t >= T.auto[0] && t <= T.auto[1])));
        if (!T.auto || !tags.length) return reply(p.src, { op: 'regfail', why: T.auto ? "bo'sh ephone-dn yo'q" : 'auto assign sozlanmagan' });
        e = { n: T.ephones.length + 1, mac: m.mac, tag: tags[0] }; T.ephones.push(e);
      }
      e.ip = p.src; e.dn = dev.ephoneDns.get(e.tag) || ''; e.reg = true;
      return reply(p.src, { op: 'regok', dn: e.dn, n: e.n });
    }
    const src = T.ephones.find(e => e.ip === p.src), dst = byDn(m.to);
    if (m.op === 'call') { if (!dst || !dst.reg) return reply(p.src, { op: 'fail', why: 'unknown' }); if (dst.busy) return reply(p.src, { op: 'fail', why: 'busy' }); dst.busy = src.busy = true; reply(dst.ip, { op: 'ring', from: m.from }); return reply(p.src, { op: 'ringback' }); }
    if (m.op === 'answer' && dst) { reply(dst.ip, { op: 'connected', peer: m.from }); return; }
    if (m.op === 'hang') { if (src) src.busy = false; if (dst) { dst.busy = false; reply(dst.ip, { op: 'hangup' }); } return; }
    return;
  }
  const P = dev.phone; if (!P) return;                              // telefon
  if (m.op === 'regok') Object.assign(P, { state: 'idle', dn: m.dn, n: m.n });
  else if (m.op === 'regfail') Object.assign(P, { state: 'unreg', why: m.why });
  else if (m.op === 'ring') Object.assign(P, { state: 'ringing', peer: m.from });
  else if (m.op === 'ringback') P.state = 'calling';
  else if (m.op === 'fail') Object.assign(P, { state: 'busy', why: m.why });
  else if (m.op === 'connected') P.state = 'connected';
  else if (m.op === 'hangup') Object.assign(P, { state: 'idle', peer: '' });
  dev.net.emit('phone', dev);
}

// ---- IoT: ro'yxat serveri (Home Gateway yoki Server → IoT xizmati), holat, buyruq, qoidalar ----
const iotReg = d => d.iotGw || (d.services && d.services.iot && d.services.iot.on ? d.services.iot : null);
const iotAuth = (R, u, p) => (R.users || []).some(x => x.u === u && x.p === p);
export const iotTarget = d => { const I = d.iot; if (!I || I.server === 'none') return null; return I.server === 'gw' ? d.gateway : I.srvIp; };
function iotSend(dev, dst, msg) { return validIp(dst) && sendIp(dev, { src: '', dst, ttl: 64, app: 'iot', msg: { ...msg, id: appId++ } }); }
function iotReport(d) { const t = iotTarget(d); if (t && d.iot.reg) iotSend(d, t, { op: 'state', name: d.name, state: d.iot.state }); }
// qurilmaning o'zida holatni o'zgartirish (GUI, Alt+bosish yoki serverdan kelgan buyruq)
export function iotSet(d, patch) { Object.assign(d.iot.state, patch); d.net.emit('iot', d); iotReport(d); }
function iotTick(net) {
  for (const d of net.devices) {
    if (!d.iot || !isOn(d)) { if (d.iot && d.iot.reg) { d.iot.reg = false; net.emit('iot', d); } continue; }
    const t = iotTarget(d);
    if (!t || !nic(d).ip) { if (d.iot.reg) { d.iot.reg = false; net.emit('iot', d); } continue; }
    if (!d.iot.reg && net.time - (d.iot.t ?? -99) > 4) { d.iot.t = net.time; iotSend(d, t, { op: 'reg', name: d.name, kind: d.iot.kind, state: d.iot.state, user: d.iot.user, pass: d.iot.pass }); }
  }
}
function iotRules(dev, R) {
  for (const r of R.rules || []) {
    if (r.on === false || !r.cond) continue;
    const e = R.devices[r.cond.dev], ok = !!(e && iotCmp(e.state[r.cond.attr], r.cond.op, r.cond.val));
    if (ok && !r.last) for (const a of r.acts || []) { const t = R.devices[a.dev]; if (!t) continue; t.state = { ...t.state, [a.attr]: a.val }; sendIp(dev, { src: '', dst: t.ip, ttl: 64, app: 'iot', msg: { op: 'cmd', attr: a.attr, value: a.val, id: appId++ } }); }
    r.last = ok;
  }
}
function iotRx(dev, p) {
  const m = p.msg, R = iotReg(dev);
  const reply = (dst, msg) => sendIp(dev, { src: p.dst, dst, ttl: 64, app: 'iot', msg: { ...msg, id: m.id } });
  if (R && m.op && m.op !== 'cmd') {
    R.devices = R.devices || {};
    const view = () => ({ res: 'list', devices: Object.values(R.devices), rules: R.rules || [] });
    if (m.op === 'reg') { if (R.authReg && !iotAuth(R, m.user, m.pass)) return reply(p.src, { res: 'regfail' }); R.devices[m.name] = { name: m.name, kind: m.kind, ip: p.src, state: m.state, t: dev.net.time }; dev.net.emit('iotreg', dev); return reply(p.src, { res: 'regok' }); }
    if (m.op === 'state') { const e = R.devices[m.name]; if (e) { e.state = m.state; e.ip = p.src; iotRules(dev, R); dev.net.emit('iotreg', dev); } return; }
    if (!iotAuth(R, m.user, m.pass)) return reply(p.src, { res: 'denied' });
    if (m.op === 'set') { const e = R.devices[m.dev]; if (e) { e.state = { ...e.state, [m.attr]: m.value }; sendIp(dev, { src: '', dst: e.ip, ttl: 64, app: 'iot', msg: { op: 'cmd', attr: m.attr, value: m.value, id: appId++ } }); } }
    if (m.op === 'rules') { R.rules = m.rules; iotRules(dev, R); }
    if (m.op === 'signup' && !(R.users || []).some(x => x.u === m.user)) R.users.push({ u: m.user, p: m.pass });
    dev.net.emit('iotreg', dev); return reply(p.src, view());
  }
  if (m.op === 'cmd' && dev.iot) { Object.assign(dev.iot.state, { [m.attr]: m.value }); dev.net.emit('iot', dev); iotReport(dev); return; }
  if (m.res === 'regok' && dev.iot) { dev.iot.reg = true; dev.iot.why = ''; dev.net.emit('iot', dev); return; }
  if (m.res === 'regfail' && dev.iot) { dev.iot.why = 'Server login/parolni qabul qilmadi'; dev.net.emit('iot', dev); return; }
  const w = dev.pings.get('iot:' + m.id); if (w) { dev.pings.delete('iot:' + m.id); w(m); }
}
// IoT Monitor (PC brauzeri) so'rovi
export function iotRequest(dev, ip, msg, cb) {
  const id = appId++, tmo = dev.net.mode === 'sim' ? 24 : 2.5;
  dev.pings.set('iot:' + id, cb);
  if (!validIp(ip) || !sendIp(dev, { src: '', dst: ip, ttl: 64, app: 'iot', msg: { ...msg, id } })) { dev.pings.delete('iot:' + id); return cb({ res: 'err', why: "Serverga yo'l yo'q" }); }
  dev.net.schedule(tmo, () => { if (dev.pings.delete('iot:' + id)) cb({ res: 'err', why: 'Server javob bermadi' }); });
}

// ---- Email (SMTP/POP3 soddalashtirilgan) ----
function mailRx(dev, p) {
  const m = p.msg;
  if (m.req) {
    const E = dev.services && dev.services.email, res = x => sendIp(dev, { src: p.dst, dst: p.src, ttl: 128, app: 'mail', msg: { id: m.id, res: x } });
    if (!E || !E.on) return res({ err: 'Server: Email xizmati yoqilmagan' });
    const user = (E.users || []).find(u => u.u === m.user);
    if (m.req === 'send') {
      const [to, dom] = String(m.to).split('@'), rcpt = (E.users || []).find(u => u.u === to);
      if (dom !== E.domain || !rcpt) return res({ err: `Qabul qiluvchi topilmadi: ${m.to}` });
      (E.boxes = E.boxes || {})[to] = [...(E.boxes[to] || []), { from: m.from, subj: m.subj, body: m.body, t: Date.now() }];
      return res({ ok: 'Yuborildi' });
    }
    if (m.req === 'get') { if (!user || user.p !== m.pass) return res({ err: 'Login yoki parol noto\'g\'ri' }); const box = (E.boxes || {})[m.user] || []; (E.boxes = E.boxes || {})[m.user] = []; return res({ ok: `${box.length} ta xat`, mails: box }); }
    return;
  }
  const w = dev.pings.get('mail:' + m.id); if (w) { dev.pings.delete('mail:' + m.id); w(m.res); }
}
export function mailRequest(dev, serverIp, msg, cb) {
  const go = ip => {
    const id = appId++, tmo = dev.net.mode === 'sim' ? 24 : 2.5;
    dev.pings.set('mail:' + id, cb);
    if (!sendIp(dev, { src: '', dst: ip, ttl: 128, app: 'mail', msg: { ...msg, id } })) { dev.pings.delete('mail:' + id); return cb({ err: 'Serverga yo\'l yo\'q' }); }
    dev.net.schedule(tmo, () => { if (dev.pings.delete('mail:' + id)) cb({ err: 'Server javob bermadi' }); });
  };
  if (validIp(serverIp)) go(serverIp); else dnsQuery(dev, serverIp, (ip, err) => ip ? go(ip) : cb({ err: 'Server nomi topilmadi' + (err ? ` (${err})` : '') }));
}

function sendIp(dev, pkt, forwarding) {
  const r = route(dev, pkt.dst);
  if (!r) {
    if (forwarding && pkt.icmp && pkt.icmp.type === 'echo') { const back = route(dev, pkt.src); if (back) sendIp(dev, { src: back.ifc.ip, dst: pkt.src, ttl: 255, icmp: { type: 'unreach', id: pkt.icmp.id, seq: pkt.icmp.seq } }); }
    return false;
  }
  const p = { ...pkt, src: pkt.src || r.ifc.ip };
  const hit = dev.arp.get(r.nh);
  if (hit) { sendFrame(dev, r.ifc, { src: r.ifc.mac, dst: hit.mac, ip: p }); return true; }
  // ARP so'rovi, paket navbatda kutadi
  dev.pending.push({ nh: r.nh, ifc: r.ifc, p, t: dev.net.time });
  if (dev.pending.filter(q => q.nh === r.nh).length === 1) sendFrame(dev, r.ifc, { src: r.ifc.mac, dst: BCAST, arp: { op: 'req', sip: r.ifc.ip, smac: r.ifc.mac, tip: r.nh, tmac: '0000.0000.0000' } });
  dev.net.schedule(2.5 * (dev.net.mode === 'sim' ? 4 : 1), () => { dev.pending = dev.pending.filter(q => q.p !== p); });
  return true;
}
function flushPending(dev, ip) {
  const go = dev.pending.filter(q => q.nh === ip); dev.pending = dev.pending.filter(q => q.nh !== ip);
  const hit = dev.arp.get(ip); for (const q of go) sendFrame(dev, q.ifc, { src: q.ifc.mac, dst: hit.mac, ip: q.p });
}

// ---------------- qurilmaga yetib kelgan paket ----------------
function localRx(dev, ifc, p) {
  if (p.app === 'sccp') return sccpRx(dev, p);
  if (p.app === 'mail') return mailRx(dev, p);
  if (p.app === 'iot') return iotRx(dev, p);
  if (p.icmp) {
    const c = p.icmp;
    if (c.type === 'echo') return sendIp(dev, { src: p.dst, dst: p.src, ttl: dev.type === 'router' || dev.type === 'switch' ? 255 : 128, icmp: { type: 'reply', id: c.id, seq: c.seq } });
    const w = dev.pings.get(c.id + ':' + c.seq); if (w) { dev.pings.delete(c.id + ':' + c.seq); w({ type: c.type, from: p.src, ttl: p.ttl }); }
    return;
  }
  if (p.app === 'dns') {
    if (p.msg.q && dev.services && dev.services.dns.on) { const rec = dev.services.dns.records.find(r => r.name.toLowerCase() === p.msg.q.toLowerCase()); sendIp(dev, { src: p.dst, dst: p.src, ttl: 128, app: 'dns', msg: { id: p.msg.id, name: p.msg.q, a: rec ? rec.ip : null } }); }
    else if (!p.msg.q) { const w = dev.pings.get('dns:' + p.msg.id); if (w) { dev.pings.delete('dns:' + p.msg.id); w(p.msg); } }
    return;
  }
  if (p.app === 'http') {
    if (p.msg.get != null && dev.services && dev.services.http.on) sendIp(dev, { src: p.dst, dst: p.src, ttl: 128, app: 'http', msg: { id: p.msg.id, body: dev.services.http.page } });
    else if (p.msg.body != null) { const w = dev.pings.get('http:' + p.msg.id); if (w) { dev.pings.delete('http:' + p.msg.id); w(p.msg); } }
  }
}

// ---------------- DHCP ----------------
function dhcpRx(dev, ifc, f) {
  const m = f.ip.msg;
  if (m.op === 'discover' || m.op === 'request') {
    // relay: mahalliy pool yo'q, interfeysda ip helper-address bor -> serverga unicast
    if (isL3(dev) && ifc.helper && !m.giaddr && !dhcpServe(dev, ifc, m)) { sendIp(dev, { src: ifc.ip, dst: ifc.helper, ttl: 255, app: 'dhcp', msg: { ...m, giaddr: ifc.ip } }); return; }
    const offer = dhcpServe(dev, ifc, m); if (!offer) return;
    if (m.giaddr) { if (m.op === 'request') offer.commit(); sendIp(dev, { src: '', dst: m.giaddr, ttl: 128, app: 'dhcp', msg: { op: m.op === 'discover' ? 'offer' : 'ack', xid: m.xid, chaddr: m.chaddr, yiaddr: offer.ip, mask: offer.mask, gw: offer.gw, dns: offer.dns, tftp: offer.tftp, giaddr: m.giaddr } }); return; }
    const op = m.op === 'discover' ? 'offer' : 'ack';
    if (op === 'ack') offer.commit();
    sendFrame(dev, ifc, { src: ifc.mac, dst: m.chaddr, ip: { src: ifc.ip, dst: '255.255.255.255', ttl: 128, app: 'dhcp', msg: { op, xid: m.xid, chaddr: m.chaddr, yiaddr: offer.ip, mask: offer.mask, gw: offer.gw, dns: offer.dns, tftp: offer.tftp, server: ifc.ip } } });
    return;
  }
  // relay javobni mijoz tarmog'iga qaytaradi
  if ((m.op === 'offer' || m.op === 'ack') && m.giaddr && !isHost(dev)) { const out = dev.l3().find(i => i.ip === m.giaddr); if (out) sendFrame(dev, out, { src: out.mac, dst: m.chaddr, ip: { src: out.ip, dst: '255.255.255.255', ttl: 128, app: 'dhcp', msg: { ...m, giaddr: null } } }); return; }
  if ((isHost(dev) || ifc.dhcpClient) && m.chaddr === ifc.mac) {
    const st = isHost(dev) ? dev : ifc;
    if (m.op === 'offer' && st.dhcpState === 'discover') { st.dhcpState = 'request'; sendFrame(dev, ifc, { src: ifc.mac, dst: BCAST, ip: { src: '0.0.0.0', dst: '255.255.255.255', ttl: 128, app: 'dhcp', msg: { op: 'request', xid: m.xid, chaddr: ifc.mac, want: m.yiaddr, server: m.server } } }); }
    if (m.op === 'ack' && st.dhcpState === 'request') {
      Object.assign(ifc, { ip: m.yiaddr, mask: m.mask }); st.dhcpState = 'ok';
      if (isHost(dev)) { dev.gateway = m.gw || ''; dev.dns = m.dns || ''; dev.tftp = m.tftp || dev.tftp || ''; if (dev.iot) dev.iot.reg = false; }
      else { dev.routes = dev.routes.filter(r => !r.dhcp); if (m.gw) dev.routes.push({ net: '0.0.0.0', mask: '0.0.0.0', nh: m.gw, dhcp: true }); dev.net._dyn = null; }
      dev.net.emit('dhcp', dev); if (dev.phone && dev.type === 'ipphone') phoneRegister(dev);
    }
  }
}
function dhcpServe(dev, ifc, m) {
  const used = ip => dev.net.devices.some(d => d.l3().some(i => i.ip === ip && i.mac !== m.chaddr));
  if (dev.pools && dev.type !== 'server') {
    const ref = m.giaddr || ifc.ip; if (!ref) return null;
    const pool = [...dev.pools.values()].find(p => p.network && sameNet(p.network, ref, p.mask)); if (!pool) return null;
    const ex = ip => dev.excluded.some(([a, b]) => ip2n(ip) >= ip2n(a) && ip2n(ip) <= ip2n(b || a)) || ip === ifc.ip;
    let ip = dev.leases.get(m.chaddr);
    if (!ip) { const base = ip2n(pool.network), size = 2 ** (32 - maskLen(pool.mask)); for (let k = 1; k < size - 1; k++) { const c = n2ip(base + k); if (!ex(c) && !used(c) && ![...dev.leases.values()].includes(c)) { ip = c; break; } } }
    if (!ip) return null;
    return { ip, mask: pool.mask, gw: pool.gw, dns: pool.dns, tftp: pool.tftp, commit: () => dev.leases.set(m.chaddr, ip) };
  }
  if (dev.type === 'server' && dev.services.dhcp.on) {
    const s = dev.services.dhcp; if (!validIp(s.start)) return null;
    if (m.giaddr && !sameNet(s.start, m.giaddr, s.mask)) return null;
    dev.leases = dev.leases || new Map();
    let ip = dev.leases.get(m.chaddr);
    if (!ip) for (let k = 0; k < (s.max || 50); k++) { const c = n2ip(ip2n(s.start) + k); if (c !== ifc.ip && !used(c) && ![...dev.leases.values()].includes(c)) { ip = c; break; } }
    if (!ip) return null;
    return { ip, mask: s.mask, gw: s.gw, dns: s.dns, commit: () => dev.leases.set(m.chaddr, ip) };
  }
  return null;
}
export function dhcpRequest(dev, ifc = nic(dev)) {
  if (!ifc) return; const st = isHost(dev) ? dev : ifc; ifc.dhcpT = dev.net.time;
  Object.assign(ifc, { ip: '', mask: '' }); if (isHost(dev)) dev.gateway = ''; st.dhcpState = 'discover';
  const xid = Math.floor(Math.random() * 1e9);
  sendFrame(dev, ifc, { src: ifc.mac, dst: BCAST, ip: { src: '0.0.0.0', dst: '255.255.255.255', ttl: 128, app: 'dhcp', msg: { op: 'discover', xid, chaddr: ifc.mac } } });
  dev.net.schedule(dev.net.mode === 'sim' ? 30 : 3, () => { if (st.dhcpState !== 'ok') { st.dhcpState = 'fail'; dev.net.emit('dhcp', dev); if (dev.phone && dev.type === 'ipphone') { dev.phone.state = 'unreg'; dev.phone.why = 'DHCP'; dev.net.emit('phone', dev); } } });
}
// interfeysdagi DHCP mijozi (uy routeri Internet porti, ASA outside, "ip address dhcp")
function dhcpClientTick(net) {
  for (const d of net.devices) for (const i of [...d.ifaces.values(), ...(d.svis ? d.svis.values() : [])]) {
    if (!i.dhcpClient || i.ip || !isOn(d)) continue;
    const up = i.svi ? d.l3Up(i) : net.linkUp(i.link);
    if (up && i.dhcpState !== 'discover' && i.dhcpState !== 'request' && net.time - (i.dhcpT || -99) > 6) dhcpRequest(d, i);
  }
}
const mkNat = (ins = [], outs = []) => ({ ins: new Set(ins), outs: new Set(outs), pats: [], statics: [], table: new Map() });
export { mkNat };

// ====================================================================
//  ILOVALAR: ping, tracert, DNS, HTTP
// ====================================================================
let pingId = 1;
export function ping(dev, target, { count = 4, ttl, onReply, onDone, interval } = {}) {
  const id = pingId++, res = [];
  const iv = interval ?? (dev.net.mode === 'sim' ? 6 : 0.6), tmo = dev.net.mode === 'sim' ? 12 : 1.5;
  let k = 0;
  const one = () => {
    const seq = k++, t0 = dev.net.time; let done = false;
    const fin = r => { if (done) return; done = true; res.push(r); if (r.type === 'reply') dev.net.emit('pingok', { from: dev, to: target }); onReply && onReply(r, seq); if (res.length === count) onDone && onDone(res); };
    dev.pings.set(id + ':' + seq, x => fin({ ...x, ms: Math.round((dev.net.time - t0) / dev.net.hop() * 0.4) }));
    const ok = sendIp(dev, { src: '', dst: target, ttl: ttl ?? (dev.type === 'router' || dev.type === 'switch' ? 255 : 128), icmp: { type: 'echo', id, seq } });
    if (!ok) { dev.pings.delete(id + ':' + seq); fin({ type: 'noroute' }); }
    else dev.net.schedule(tmo, () => { dev.pings.delete(id + ':' + seq); fin({ type: 'timeout' }); });
    if (k < count) dev.net.schedule(iv, one);
  };
  one();
}
export function tracert(dev, target, { onHop, onDone, max = 30 } = {}) {
  let hop = 1;
  const next = () => ping(dev, target, { count: 1, ttl: hop, onDone: ([r]) => { onHop && onHop(hop, r); if (r.type === 'reply' || hop >= max || r.type === 'noroute') { onDone && onDone(); return; } hop++; next(); } });
  next();
}
let appId = 1;
export function dnsQuery(dev, name, cb) {
  if (!validIp(dev.dns)) return cb(null, 'DNS server sozlanmagan');
  const id = appId++, tmo = dev.net.mode === 'sim' ? 20 : 2;
  dev.pings.set('dns:' + id, m => cb(m.a, m.a ? null : 'nom topilmadi'));
  if (!sendIp(dev, { src: '', dst: dev.dns, ttl: 128, app: 'dns', msg: { id, q: name } })) { dev.pings.delete('dns:' + id); return cb(null, "DNS serverga yo'l yo'q"); }
  dev.net.schedule(tmo, () => { if (dev.pings.delete('dns:' + id)) cb(null, 'DNS javob bermadi'); });
}
export function httpGet(dev, url, cb) {
  const host = url.replace(/^https?:\/\//, '').split('/')[0];
  const go = ip => {
    const id = appId++, tmo = dev.net.mode === 'sim' ? 24 : 2.5;
    dev.pings.set('http:' + id, m => cb(m.body));
    if (!sendIp(dev, { src: '', dst: ip, ttl: 128, app: 'http', msg: { id, get: '/' } })) { dev.pings.delete('http:' + id); return cb(null, 'Host unreachable'); }
    dev.net.schedule(tmo, () => { if (dev.pings.delete('http:' + id)) cb(null, 'Request Timeout'); });
  };
  if (validIp(host)) go(host); else dnsQuery(dev, host, (ip, err) => ip ? go(ip) : cb(null, 'Host Name Unresolved' + (err ? ` (${err})` : '')));
}
