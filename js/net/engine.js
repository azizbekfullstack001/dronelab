import { SKU, DEFAULT_SKU } from './catalog.js';
import { IOT, iotInit, iotCmp } from './iot.js';
import { trunking, vlanAllowed as allowedHas, vlanOn, bundleOf, bundleTx, stpBlocked, anyBlocked, psCheck, macFind, macLearn, l2Guard, hsrpActive, ownsMac, controlTick, isEdge, syslog } from './control.js';
import { lineOk, lineState, isFr, frDlciFor, frOwner, frUp, encOf, newCloud, cloudRx, bridgeRx, tvSignal, phoneDev } from './wan.js';
import { newWlc, isLap, isMeraki, bssOf, bssMatch, macOk, applyWlc, wlcRx, setWlcSelf, lapUp, capwapRx, capwapDisc, newMeraki, wlTick } from './wireless.js';
import { newServices, newFiles, svcRx, svcTick, hostFw } from './services.js';
import { newThing, newProg, progRun, progStop, thingSet } from './mcu.js';
import { is6, valid6, send6, rx6, tick6, mc6, v6on, dns6, clear6, addrs6, ifs6 } from './ip6.js';
import { cryptoOut, isakmpRx, espRx, clearText, clientOut, isVpnClient } from './vpn.js';
import { qosIn, qosOut, mlsIn } from './qos.js';
import { pppoeRx, pppUp, pppSend, pppSrv, pppSess, vtIp, callPeer, flowRec, flowRx, accessTick } from './access.js';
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
  iot: { model: 'IoT', base: 'IoT', ports: ['Wireless0'] },
  mcu: { model: 'MCU-PT', base: 'MCU', ports: [] }, thing: { model: 'Thing', base: 'Thing', ports: [] }
};
export const shortIf = n => n.replace('GigabitEthernet', 'Gig').replace('FastEthernet', 'Fa');
export const isHost = d => d.type === 'pc' || d.type === 'laptop' || d.type === 'server' || d.type === 'ipphone' || d.type === 'iot' || !!d.wlc || isLap(d) || isMeraki(d);
// marshrutlovchi qurilma: router yoki 'ip routing' yoqilgan multilayer switch
export const isL3 = d => d.type === 'router' || (d.type === 'switch' && !!d.ipRouting);

class Iface {
  constructor(dev, name) {
    Object.assign(this, { dev, name, mac: mkMac(), ip: '', mask: '', adminUp: dev.type !== 'router', link: null, desc: '',
      mode: 'access', accessVlan: 1, nativeVlan: 1, allowed: 'all', bw: name.startsWith('Gig') || name.startsWith('Ten') ? 1000 : /^Serial/.test(name) ? 1.544 : /^Ethernet/.test(name) ? 10 : 100, kind: kindOf(name), x: {} });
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
    this.arp = new Map(); this.pending = []; this.pings = new Map(); this.ex = {}; this.virt = new Map();   // ex — qo'shimcha sozlamalar, virt — Loopback / Tunnel / Port-channel
    if (sk && sk.kinds) for (const [n, k] of Object.entries(sk.kinds)) { const i = this.ifaces.get(n); if (i) i.kind = k; }
    this.pass = !!(sk && sk.pass); this.needPoe = sk && sk.needPoe || ''; this.poe = !!(sk && sk.poe); this.fw = !!(sk && sk.fw); this.power = true;
    if (type === 'router' || type === 'switch') {
      this.hostname = M.base; this.enableSecret = ''; this.banner = ''; this.saved = null; this.consolePw = ''; this.vtyPw = '';
      this.cli = null; // ios.js yaratadi
    }
    if (type === 'router') { this.subifs = new Map(); this.routes = []; this.pools = new Map(); this.excluded = []; this.leases = new Map(); }
    if (type === 'switch') { this.vlans = new Map([[1, 'default'], [1002, 'fddi-default'], [1003, 'token-ring-default'], [1004, 'fddinet-default'], [1005, 'trnet-default']]); this.macTable = []; this.svis = new Map(); this.gateway = ''; this.ipRouting = false; this.routes = []; this.pools = new Map(); this.excluded = []; this.leases = new Map(); }
    if (isHost(this)) { this.gateway = ''; this.dns = ''; this.dhcp = false; this.dhcpState = ''; }
    if (type === 'ipphone') { this.phone = { state: 'off', dn: '' }; this.adapter = !!(sk && sk.adapter); this.dhcp = true; }
    if (sk && sk.cloud) this.cloud = newCloud(); if (sk && sk.bridge) this.macTable = [];
    if (sk && sk.wlc) { this.wlc = newWlc(); this.gateway = ''; } if (sk && sk.lap) { this.ex.lap = true; this.gateway = ''; this.dhcp = true; } if (sk && sk.mer) { this.ex.mer = true; this.gateway = ''; this.dhcp = true; }
    if (type === 'mcu' || (sk && sk.sbc)) this.prog = newProg(); if (type === 'thing') this.thing = newThing(); if (['pc', 'laptop', 'server'].includes(type)) this.files = newFiles();
    if (type === 'ap' && !this.wlc) this.ap = { ssid: 'Default', auth: 'none', key: '', ch: 1 };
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
    if (type === 'server') this.services = { dhcp: { on: false, gw: '', dns: '', start: '', mask: '255.255.255.0', max: 50, pools: [] }, dns: { on: false, records: [] }, email: { on: false, domain: '', users: [] }, iot: { on: false, users: [], devices: {}, rules: [], authReg: true }, ...newServices(), ...(sk && sk.msrv ? { meraki: newMeraki() } : {}), http: { on: true, https: true, files: {}, page: '<h1>Cisco Packet Tracer</h1><p>Welcome to Cisco Packet Tracer. Opening doors to new opportunities. Mind Wide Open.</p>' } };
  }
  get label() { return this.name; }
  iface(n) { return this.ifaces.get(n) || (this.subifs && this.subifs.get(n)) || this.virt.get(n) || null; }
  // L3 interfeyslar (IP manzili bor)
  l3() {
    const L = [];
    if (isHost(this)) { const i = nic(this); if (i && i.ip) L.push(i); }
    if (this.type === 'router') { for (const i of this.ifaces.values()) if (i.ip) L.push(i); for (const s of this.subifs.values()) if (s.ip) L.push(s); if (this.svis) for (const s of this.svis.values()) if (s.ip) L.push(s); }
    if (this.type === 'switch') { for (const i of this.ifaces.values()) if (i.routed && i.ip) L.push(i); for (const s of this.svis.values()) if (s.ip) L.push(s); }
    for (const v of this.virt.values()) if (v.ip && (v.vk !== 'po' || v.routed)) L.push(v);
    for (const i of [...L]) for (const s of i.x.sec2 || []) L.push(secIf(i, s));
    return L;
  }
  l3Up(i) {
    if (!i.adminUp) return false;
    if (i.vk === 'lo') return true; if (i.vk === 'vt') return !!this.pppS && [...this.pppS.values()].some(s => s.vt === i); if (i.kind === 'dot11') return isOn(this); if (/^Modem/.test(i.name) && !this.cloud) return !!i.call && this.net.linkUp(i.link);
    if (i.vk === 'po') return [...this.ifaces.values()].some(p => p.x.po && 'Port-channel' + p.x.po.g === i.name && bundleOf(p));
    if (i.vk === 'tun') { const s = tunSrc(this, i); if (!s || !validIp(i.x.tdst || '')) return false; const r = route(this, i.x.tdst, i); return !!(r && r.ifc); }
    if (isFr(i)) return frUp(i);
    if (i.parent) return i.parent.adminUp && this.net.linkUp(i.parent.link) && lineOk(i.parent);
    if (i.svi) return this.svis.size && this.vlans.has(i.vid) && [...this.ifaces.values()].some(p => l2port(p) && this.net.linkUp(p.link) && (trunking(p) ? allowedHas(p, i.vid) : p.accessVlan === i.vid || p.voiceVlan === i.vid));
    return this.net.linkUp(i.link) && lineOk(i);
  }
  tvSignal() { return tvSignal(this); } applyWlc() { applyWlc(this); } progRun() { progRun(this); } progStop() { progStop(this); } thingRunning() { return !!this.run; } thingSet(v) { thingSet(this, v); }
  ownsIp(ip) { return this.l3().some(i => i.ip === ip || hsrpActive(i, ip)); }
}

// 2-qatlam porti: switch porti yoki routerdagi HWIC-4ESW porti
export const l2port = p => !p.routed && (p.dev.type === 'switch' || !!p.esw);

// Auto-MDIX: rozetka, uzaytirgich, kamera va kichik gigabit kommutatorlar kabel turini o'zi moslaydi
const autoX = p => !!(p.dev.pass || p.dev.needPoe || /^(PoE Injector|Media Converter|SG105|NVR)/.test(p.dev.sku || ''));

// ---------------- tarmoq ----------------
export class Network {
  constructor() {
    this.devices = []; this.links = []; this.seq = 0; this.time = 0; this.queue = []; this.inflight = []; this.events = [];
    this.mode = 'real'; this.listeners = new Set(); this.linkSeq = 0;
  }
  on(f) { this.listeners.add(f); return () => this.listeners.delete(f); }
  emit(type, d) { if (type === 'topo') this._dyn = this._l2 = this._dyn6 = null; for (const f of this.listeners) f(type, d); }
  uniqueName(base) { let i = 0; while (this.devices.some(d => d.name === base + i)) i++; return base + i; }
  add(type, x, y, name, sku) { const d = new Device(this, type, x, y, name, sku); this.devices.push(d); this.emit('topo'); return d; }
  remove(d) { for (const l of this.links.filter(l => l.a.dev === d || l.b.dev === d)) this.unlink(l); this.devices = this.devices.filter(x => x !== d); this.emit('topo'); }
  byName(n) { return this.devices.find(d => d.name === n || d.label === n); }

  // ---- kabellar ----
  correctCable(a, b) {
    const ka = portKind(a), kb = portKind(b);
    if (ka === 'async' || kb === 'async') return 'octal'; if (ka === 'console' || kb === 'console') return 'console'; if (ka === 'usb' || kb === 'usb') return 'usb';
    if (ka === 'wireless' || ka === 'radio') return 'wireless';
    if (ka !== kb) return ka === 'eth' ? 'straight' : { fiber: 'fiber', coax: 'coax', phone: 'phone', serial: 'dce', iot: 'iot' }[ka] || 'straight';
    if (ka === 'iot') return 'iot'; if (ka === 'fiber') return 'fiber'; if (ka === 'coax') return 'coax'; if (ka === 'phone') return 'phone'; if (ka === 'serial') return 'dce';
    // kabel turi fizik: L3 switch'ning routed porti ham switch porti bo'lib qoladi; faqat uy routerining Internet porti — router porti
    if ((a.x && a.x.mdix) || (b.x && b.x.mdix) || autoX(a) || autoX(b)) return 'straight';
    const sw = p => (['switch', 'hub'].includes(p.dev.type) && p.name !== 'Internet') || !!p.esw || (p.dev.type === 'ipphone' && p.name === 'PC');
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
    if (ka === 'async' || kb === 'async') return l.cable === 'octal' && (l.a.name === 'Console' || l.b.name === 'Console');
    if (ka === 'console' || kb === 'console') return l.cable === 'console' && (l.a.name === 'Console') !== (l.b.name === 'Console');
    if (ka !== kb || ck !== ka) return false;
    return ka === 'eth' ? l.cable === this.correctCable(l.a, l.b) || !!(l.a.x.mdix || l.b.x.mdix) || autoX(l.a) || autoX(l.b) : true;
  }
  linkUp(l) {
    if (!l || !this.cableOk(l) || l.cable === 'console' || l.cable === 'octal') return false;
    if (l.a.dev.pass || l.b.dev.pass) { const c = this.channel(l); return !!c && c.links.every(x => this.cableOk(x)) && c.ends.every(p => p.adminUp && !p.errdis && isOn(p.dev)) && !(this.span && !this.span(c.links).up); }
    if (this.span && l.cable !== 'wireless' && !this.span([l]).up) return false;      // span — kabel uzunligi (3D laboratoriya hisoblaydi)
    if (l.a.errdis || l.b.errdis || (l.a.x.speed && l.b.x.speed && l.a.x.speed !== l.b.x.speed)) return false;
    return l.a.adminUp && l.b.adminUp && isOn(l.a.dev) && isOn(l.b.dev);
  }
  // port chirog'i: green / amber / red / none
  portLed(p) {
    const l = p.link; if (!l) return 'none';
    if (l.cable === 'console' || l.cable === 'octal') return this.cableOk(l) ? 'console' : 'red';
    if (!this.linkUp(l) || !lineOk(p)) return 'red';
    if (p.dev.type === 'switch' && !p.routed && l.cable !== 'wireless' && ((this.now() - l.upSince < 2.5 && !isEdge(p)) || anyBlocked(p))) return 'amber';
    return 'green';
  }
  // rozetka va patch-panel orqali o'tgan butun kanal: ikki haqiqiy uchi va kabellari; liniya oxiri bo'sh bo'lsa — null
  channel(l) {
    const links = [l], end = p => { for (let k = 0; k < 8; k++) { if (!p.dev.pass) return p; const r = passPeer(p); if (!r || !r.link || links.includes(r.link)) return null; links.push(r.link); p = r.link.a === r ? r.link.b : r.link.a; } return null; };
    const a = end(l.a), b = a && end(l.b); return a && b ? { ends: [a, b], links } : null;
  }
  touchLink(l) { if (l) l.upSince = this.now(); }
  now() { return performance.now() / 1000; }

  // ---- vaqt va hodisalar ----
  hop() { return this.mode === 'sim' ? 1.0 : 0.004; }
  schedule(dt, fn) { this.queue.push({ t: this.time + dt, fn }); this.queue.sort((a, b) => a.t - b.t); }
  tick(dt) {
    this.time += dt;
    if ((this._wt = (this._wt || 0) + dt) > 0.4) { this._wt = 0; wirelessTick(this); dhcpClientTick(this); iotTick(this); controlTick(this); wlTick(this); svcTick(this); tick6(this); accessTick(this); }
    while (this.queue.length && this.queue[0].t <= this.time) this.queue.shift().fn();
    this.inflight = this.inflight.filter(f => f.t1 > this.time);
  }
  nextEventTime() { return this.queue.length ? this.queue[0].t : null; }
  resetSim() { this.queue = []; this.inflight = []; this.events = []; for (const d of this.devices) { d.pending = []; d.pend6 = []; d.pings.clear(); } this.emit('events'); }

  // kadrni portdan jo'natish
  transmit(port, frame) {
    const l = port.link;
    if (!this.linkUp(l)) return false;
    const peer = l.a === port ? l.b : l.a, dt = this.hop();
    const f = { ...frame, id: ++this.seq, n: (frame.n || 0) + 1 };
    if (this.span && l.cable !== 'wireless') { const s = this.span([l]); if (s.loss && Math.random() < s.loss) return true; }      // juda uzun kabel: kadrlarning bir qismi yo'qoladi
    if (f.n > 40 || this.queue.length > 6000) { if (this.time - (this._storm || -9) > 4) { this._storm = this.time; this.emit('log', "Broadcast storm: tarmoqda halqa (loop) bor va STP uni to'xtatmayapti"); this.emit('storm', port.dev); } return false; }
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
    for (const [k, o0] of j.devices.entries()) { let o = o0; if (!Number.isFinite(o.x)) o = { ...o, ex: o.ex || (typeof o.x === 'object' ? o.x : {}), x: 160 + (k % 6) * 120, y: Number.isFinite(o.y) ? o.y : 140 + Math.floor(k / 6) * 130 }; const d = this.add(o.type, o.x, o.y, o.name, o.sku); for (const m of o.mods || []) installModule(d, m, true); if (o.hostNic) installModule(d, o.hostNic, true); applyConfig(d, o); if (o.saved) d.saved = o.saved; }
    for (const l of j.links) for (const x of [l.a, l.b]) { const d = this.byName(x[0]); if (d && d.sku === 'VoIP Device') x[1] = { Switch: 'Ethernet', PC: 'Phone' }[x[1]] || x[1]; }
    for (const l of j.links) { const A = this.byName(l.a[0]), B = this.byName(l.b[0]); const pa = port(A, l.a[1]), pb = port(B, l.b[1]); if (pa && pb) this.connect(pa, pb, l.cable); }
    this.emit('topo');
  }
}
// bitta qurilma konfiguratsiyasi (copy run start / reload / saqlash uchun)
const ifJ = i => ({ ip: i.pppc && i.pppc.old ? i.pppc.old.ip : i.call && i.call.old ? i.call.old.ip : i.ip, mask: i.pppc && i.pppc.old ? i.pppc.old.mask : i.call && i.call.old ? i.call.old.mask : i.mask, up: i.adminUp, desc: i.desc, mode: i.mode, av: i.accessVlan, nv: i.nativeVlan, al: i.allowed, mac: i.mac, native: !!i.native, routed: !!i.routed, helper: i.helper || '', enc: !!i.enc, aclIn: i.aclIn || '', aclOut: i.aclOut || '', voiceVlan: i.voiceVlan || 0, nameif: i.nameif || '', sec: i.sec ?? null, dhcpClient: !!i.dhcpClient, clock: i.clock || 0, mset: !!i.modeSet, x: i.x || {} });
const setIf = (i, o) => Object.assign(i, { ip: o.ip || '', mask: o.mask || '', adminUp: !!o.up, desc: o.desc || '', mode: o.mode || 'access', accessVlan: o.av || 1, nativeVlan: o.nv || 1, allowed: o.al || 'all', mac: o.mac || i.mac, native: !!o.native, routed: !!o.routed, helper: o.helper || '', enc: !!o.enc, aclIn: o.aclIn || '', aclOut: o.aclOut || '', voiceVlan: o.voiceVlan || 0, nameif: o.nameif || '', sec: o.sec ?? (i.sec ?? null), dhcpClient: o.dhcpClient ?? !!i.dhcpClient, clock: o.clock || 0, modeSet: o.mset ?? (o.mode === 'trunk' || (o.av || 1) !== 1), x: JSON.parse(JSON.stringify(o.x || {})), errdis: null, psDyn: [], psCnt: 0, hs: {} });
export function devConfig(d) {
  return JSON.parse(JSON.stringify({
    hostname: d.hostname, ipRouting: d.ipRouting, enableSecret: d.enableSecret, banner: d.banner, consolePw: d.consolePw, vtyPw: d.vtyPw, consoleLogin: d.consoleLogin,
    ifs: Object.fromEntries([...d.ifaces].map(([n, i]) => [n, ifJ(i)])),
    subifs: d.subifs ? [...d.subifs.values()].map(s => ({ name: s.name, vid: s.vid, ...ifJ(s) })) : undefined,
    iot: d.iot ? { ...d.iot, reg: false } : undefined, iotGw: d.iotGw ? { users: d.iotGw.users, rules: d.iotGw.rules } : undefined,
    cloud: d.cloud, wlc: d.wlc ? { ...d.wlc, aps: {}, clients: {} } : undefined, prog: d.prog ? { lang: d.prog.lang, code: d.prog.code, out: '' } : undefined, thing: d.thing, files: d.files,
    power: d.power, adapter: d.adapter, ap: d.ap, wifi: d.wifi, tftp: d.tftp, tel: d.tel ? { ...d.tel, ephones: [] } : null, ephoneDns: d.ephoneDns ? [...d.ephoneDns] : null,
    nat: d.nat ? { ins: [...d.nat.ins], outs: [...d.nat.outs], pats: d.nat.pats, statics: d.nat.statics, pools: d.nat.pools } : null, acls: d.acls || null, textFile: d.textFile, mail: d.mail,
    ex: d.ex, virt: d.virt.size ? [...d.virt.values()].map(v => ({ name: v.name, ...ifJ(v) })) : undefined, users: d.users, eigrp: d.eigrp || null, bgp: d.bgp || null, pwEnc: d.pwEnc, noLookup: d.noLookup,
    ospf: d.ospf || null, rip: d.rip || null, noProxyArp: !!d.noProxyArp, routes: d.routes, pools: d.pools ? [...d.pools.entries()] : undefined, excluded: d.excluded,
    vlans: d.vlans ? [...d.vlans.entries()] : undefined, svis: d.svis ? [...d.svis.values()].map(s => ({ vid: s.vid, ...ifJ(s) })) : undefined,
    gateway: d.gateway, dns: d.dns, dhcp: d.dhcp, services: d.services
  }));
}
export function applyConfig(d, o) {
  for (const k of ['hostname', 'ipRouting', 'enableSecret', 'banner', 'consolePw', 'vtyPw', 'consoleLogin', 'gateway', 'dns', 'dhcp']) if (o[k] !== undefined) d[k] = o[k];
  d.ex = JSON.parse(JSON.stringify(o.ex || {})); d.virt.clear(); for (const v of o.virt || []) setIf(makeVirt(d, v.name), v);
  for (const k of ['pwEnc', 'noLookup']) d[k] = !!o[k];
  if (d.type === 'router' || d.type === 'switch') { d.users = o.users ? { ...o.users } : undefined; for (const k of ['eigrp', 'bgp']) d[k] = o[k] ? JSON.parse(JSON.stringify(o[k])) : null; }
  if (o.services) d.services = JSON.parse(JSON.stringify({ email: { on: false, domain: '', users: [] }, iot: { on: false, users: [], devices: {}, rules: [], authReg: true }, ...newServices(), ...o.services }));
  for (const k of ['power', 'adapter', 'tftp', 'textFile']) if (o[k] !== undefined) d[k] = o[k];
  if (d.services && d.services.http && !d.services.http.files) Object.assign(d.services.http, { https: true, files: {} }); if (d.services && !d.services.dhcp.pools) d.services.dhcp.pools = [];
  if (d.cloud) d.cloud = o.cloud ? JSON.parse(JSON.stringify(o.cloud)) : { ...newCloud(), auto: true };       // eski ishlarda bulut hammasini o'tkazardi
  for (const k of ['prog', 'thing', 'files']) if (o[k] && d[k]) d[k] = JSON.parse(JSON.stringify(o[k])); if (d.wlc && o.wlc) d.wlc = JSON.parse(JSON.stringify({ ...newWlc(), ...o.wlc }));
  if (o.iot) d.iot = { ...JSON.parse(JSON.stringify(o.iot)), reg: false };
  if (o.iotGw && d.iotGw) Object.assign(d.iotGw, JSON.parse(JSON.stringify(o.iotGw)), { devices: {} });
  if (d.services && d.services.iot) { d.services.iot.devices = {}; d.services.iot.authReg = true; }
  for (const k of ['ap', 'wifi', 'mail']) if (o[k]) d[k] = JSON.parse(JSON.stringify(o[k]));
  if (o.acls !== undefined) d.acls = o.acls ? JSON.parse(JSON.stringify(o.acls)) : null;
  if (o.tel !== undefined) d.tel = o.tel ? { ...JSON.parse(JSON.stringify(o.tel)), ephones: [] } : null;
  if (o.ephoneDns !== undefined) d.ephoneDns = new Map(o.ephoneDns || []);
  if (o.nat !== undefined) d.nat = o.nat ? Object.assign(mkNat(o.nat.ins, o.nat.outs), JSON.parse(JSON.stringify({ pats: o.nat.pats || [], statics: o.nat.statics || [], pools: o.nat.pools || {} }))) : null;
  for (const [n, v] of Object.entries(o.ifs || {})) { const i = d.ifaces.get(n); if (i) setIf(i, v); }
  if (d.subifs) { d.subifs.clear(); for (const s of o.subifs || []) setIf(makeSubif(d, s.name, s.vid), s); }
  if (d.routes) d.routes = JSON.parse(JSON.stringify(o.routes || []));
  if (d.type === 'router' || d.type === 'switch') { d.ospf = o.ospf ? JSON.parse(JSON.stringify(o.ospf)) : null; d.rip = o.rip ? JSON.parse(JSON.stringify(o.rip)) : null; d.noProxyArp = !!o.noProxyArp; d.net._dyn = null; }
  if (d.pools) d.pools = new Map(o.pools || []);
  if (d.excluded) d.excluded = o.excluded || [];
  if (d.vlans && o.vlans) d.vlans = new Map(o.vlans);
  if (d.svis) { d.svis.clear(); for (const s of o.svis || []) setIf(makeSvi(d, s.vid), s); }
  d.arp.clear(); clear6(d); for (const i of d.ifaces.values()) { i.v6d = null; i._q = i._qs = null; } d.sa = d.raCl = d.vpnc = d.pppS = d.flows = null;
}
export const port = (d, n) => d && (n === 'Console' ? d.console : n === 'RS 232' ? d.rs232 : d.ifaces.get(n));
export const CABLE_NAME = { straight: "to'g'ri (straight-through)", cross: 'kesishgan (crossover)', console: 'konsol', auto: 'avto', fiber: 'optik (fiber)', octal: 'octal (konsol-server)', usb: 'USB', coax: 'koaksial', phone: 'telefon', dce: 'serial DCE', dte: 'serial DTE', iot: 'IoT (maxsus)', wireless: 'simsiz' };

export function makeSubif(d, name, vid) {
  const parent = d.ifaces.get(name.split('.')[0]);
  const s = Object.assign(new Iface(d, name), { parent, vid: vid ?? null, adminUp: true, mac: parent.mac, bw: parent.bw });
  d.subifs.set(name, s); return s;
}
export function makeVirt(d, name) {
  let v = d.virt.get(name); if (v) return v;
  const vk = /^Loop/.test(name) ? 'lo' : /^Tun/.test(name) ? 'tun' : /^Virtual/.test(name) ? 'vt' : 'po';
  v = Object.assign(new Iface(d, name), { vk, adminUp: true, bw: vk === 'lo' ? 8000 : vk === 'tun' ? 0.1 : 1000 }); d.virt.set(name, v); return v;
}
// ikkinchi (secondary) manzil — asosiy interfeysning soyasi
const secIf = (i, s) => { const k = s.ip + s.mask, C = i._sec || (i._sec = new Map()); if (!C.has(k)) C.set(k, Object.create(i, { ip: { value: s.ip }, mask: { value: s.mask }, base: { value: i } })); return C.get(k); };
export const tunSrc = (d, t) => { const s = t.x.tsrc; if (!s) return ''; if (validIp(s)) return s; const i = d.iface(s); return i ? i.ip : ''; };
export function makeSvi(d, vid) {
  let s = d.svis.get(vid); if (s) return s;
  s = Object.assign(new Iface(d, 'Vlan' + vid), { svi: true, vid, adminUp: vid !== 1 ? true : false, mac: [...d.ifaces.values()][0].mac.replace(/.$/, '1') });
  d.svis.set(vid, s); return s;
}

export function protoOf(f) {
  if (f.arp) return 'ARP';
  const p = f.ip || f.ip6; if (!p) return f.pppoe ? 'PPPoE' : 'ETH';
  if (p.nd) return 'NDP'; if (p.icmp) return f.ip6 ? 'ICMPv6' : 'ICMP';
  if (p.esp) return 'ESP';
  const N = { dhcp6: 'DHCPv6', isakmp: 'ISAKMP', netflow: 'NETFLOW', capwap: 'CAPWAP', tftp: 'TFTP', ftp: 'FTP', ftpx: 'FTP', syslog: 'SYSLOG', ntp: 'NTP', radius: 'RADIUS', tacacs: 'TACACS', snmp: 'SNMP', mail: 'SMTP', iot: 'IoE', sccp: 'SCCP' }[p.app]; if (N) return N;
  if (p.app === 'telnet') return 'TELNET'; if (p.app === 'ssh') return 'SSH'; if (p.gre) return 'GRE'; if (p.app === 'dhcp') return 'DHCP'; if (p.app === 'dns') return 'DNS'; if (p.app === 'http') return 'HTTP';
  return 'IP';
}

// ====================================================================
//  QABUL QILISH
// ====================================================================
function receive(dev, port, f) {
  if (!isOn(dev)) return;
  if (dev.pass) { const q = passPeer(port); if (q && q.link) dev.net.transmit(q, f); return; }
  if (dev.type === 'sniffer') { (dev.cap = dev.cap || []).push({ t: dev.net.time, port: port.name, f }); if (dev.cap.length > 400) dev.cap.shift(); dev.net.emit('sniff', dev); }
  if (portKind(port) === 'usb') return;
  if (dev.type === 'switch' || port.esw) return f.pppoe && port.routed ? pppoeRx(dev, port, f) : switchRx(dev, port, f);
  if (dev.type === 'ipphone') {                                      // telefon: Switch porti + kompyuter uchun PC porti (ichki ko'prik)
    const pcp = dev.ifaces.get('PC'), swp = nic(dev); if (port !== pcp && port !== swp) return;
    if (port === pcp) { if (swp.link) dev.net.transmit(swp, { ...f, vlan: null }); return; }
    if (f.vlan != null) { if (f.vlan !== dev.voiceVlan) return; f = { ...f, vlan: null }; }
    else if (pcp && pcp.link && f.dst !== swp.mac) dev.net.transmit(pcp, f);
    if (f.dst !== BCAST && f.dst !== swp.mac) return;
    return l3Rx(dev, swp, f);
  }
  // hub/repeater: 1-qatlam — kelgan signalni barcha boshqa portlarga takrorlaydi
  if (dev.cloud) return cloudRx(dev, port, f); if (dev.type === 'hub' && dev.macTable) return bridgeRx(dev, port, f);
  if (dev.wlc) return wlcRx(dev, port, f, g => l3Rx(dev, nic(dev), g));
  if (isLap(dev)) { if (port.kind === 'radio') return lapUp(dev, port, f); const me = nic(dev); if (f.vlan == null && (f.dst === BCAST || f.dst === me.mac)) l3Rx(dev, me, f); return; }
  if (isMeraki(dev) && port.kind !== 'radio' && (f.dst === BCAST || f.dst === port.mac)) { l3Rx(dev, port, f); if (f.dst === port.mac) return; }
  if (dev.type === 'hub' || dev.type === 'ap' || dev.type === 'sniffer') { for (const p of dev.ifaces.values()) if (p !== port && p.link && dev.net.linkUp(p.link)) dev.net.transmit(p, f); return; }
  // router: tegishli L3 interfeys (subinterfeys VLAN tegi bo'yicha)
  if (dev.type === 'router' && port.kind === 'radio') { const i = [...dev.ifaces.values()].find(p => p.kind === 'dot11'); if (!i || !i.adminUp) return; if (f.dst !== i.mac) for (const p of dev.ifaces.values()) if (p !== port && p.kind === 'radio' && p.link) dev.net.transmit(p, f); if (f.dst === BCAST || mc6(f.dst) || ownsMac(i, f.dst)) l3Rx(dev, i, f); return; }
  if (f.pppoe && (dev.type === 'router' || isHost(dev))) return pppoeRx(dev, port, f);
  let l3 = port;
  if (dev.type === 'router' && portKind(port) === 'serial') { if (!lineOk(port)) return; if (encOf(port) === 'frame-relay') { if (f.fr == null) return; return l3Rx(dev, frOwner(port, f.fr), f); } }
  if (dev.type === 'router') {
    if (f.vlan != null) { l3 = [...dev.subifs.values()].find(s => s.parent === port && s.vid === f.vlan); if (!l3) return; }
    else { const nat = [...dev.subifs.values()].find(s => s.parent === port && s.native); if (nat && !port.ip) l3 = nat; }
  } else if (f.vlan != null) return;
  if (f.dst !== BCAST && !mc6(f.dst) && !ownsMac(l3, f.dst)) return;
  l3Rx(dev, l3, f);
}

// ---------------- kommutator ----------------
function switchRx(sw, port, f) {
  const b = bundleOf(port); if (b) port = b.lead;
  if (port.routed) { if (f.vlan != null) return; const i = b && b.virt && b.virt.routed ? b.virt : port; if (f.dst === BCAST || mc6(f.dst) || ownsMac(i, f.dst)) l3Rx(sw, i, f); return; }
  let vlan; const tr = trunking(port);
  if (tr) { vlan = f.vlan ?? port.nativeVlan; if (!allowedHas(port, vlan)) return; }
  else { if (f.vlan != null) { if (!port.voiceVlan || f.vlan !== port.voiceVlan) return; vlan = f.vlan; } else vlan = port.accessVlan; }
  if (!vlanOn(sw, vlan) || stpBlocked(port, vlan)) return;
  if (!psCheck(sw, port, f.src) || !l2Guard(sw, port, vlan, f)) return;
  if ((macFind(sw, f.src, vlan) || {}).drop) return;
  macLearn(sw, f.src, vlan, port); f = mlsIn(sw, port, f);
  // SVI (boshqaruv IP yoki VLAN shlyuzi)
  const svi = sw.svis.get(vlan), mine = svi && svi.adminUp && ownsMac(svi, f.dst);
  if (svi && (svi.ip || v6on(svi)) && svi.adminUp && (mine || f.dst === BCAST || mc6(f.dst))) l3Rx(sw, svi, { ...f, vlan: null });
  if (mine) return;
  swFlood(sw, vlan, f, port);
}
// kadrni VLAN bo'ylab chiqarish: ma'lum manzil — bitta port, noma'lum yoki broadcast — hammasi
function swFlood(sw, vlan, f, from) {
  const out = p => {
    if (p === from || !l2port(p) || !sw.net.linkUp(p.link)) return;
    const b = bundleOf(p); if (b && (b.lead !== p || b.lead === from)) return;
    if (stpBlocked(p, vlan) || (from && from.x.prot && p.x.prot)) return;
    const tx = b ? bundleTx(b, f) : p;
    if (trunking(p)) { if (allowedHas(p, vlan)) sw.net.transmit(tx, { ...f, vlan: vlan === p.nativeVlan ? null : vlan }); }
    else if (p.accessVlan === vlan) sw.net.transmit(tx, { ...f, vlan: null });
    else if (p.voiceVlan === vlan) sw.net.transmit(tx, { ...f, vlan });
  };
  const known = f.dst !== BCAST && macFind(sw, f.dst, vlan);
  if (known && known.drop) return;
  if (known && known.port) out(known.port); else for (const p of sw.ifaces.values()) out(p);
}

// ---------------- L3 (host / router / SVI) ----------------
// shu interfeysda qaysi MAC bilan ARP ga javob beriladi: o'z IP, secondary, HSRP virtual IP, NAT global manzili
function arpFor(dev, ifc, ip) {
  if (ip === ifc.ip || (ifc.x.sec2 || []).some(s => s.ip === ip)) return ifc.mac;
  const h = hsrpActive(ifc, ip); if (h) return h.mac;
  if (dev.nat && dev.nat.outs.has(ifc.name) && natGlobal(dev, ip)) return ifc.mac;
  if (isL3(dev) && !dev.noProxyArp) { const r = route(dev, ip); if (r && r.ifc && (r.ifc.base || r.ifc) !== ifc && !sameNet(ip, ifc.ip, ifc.mask || '255.255.255.255')) return ifc.mac; }
  return null;
}
export function l3Rx(dev, ifc, f) {
  if (f.ip6) return rx6(dev, ifc, f);
  if (f.arp) {
    const a = f.arp;
    if (a.op === 'req' && a.sip === a.tip) { if (dev.arp.has(a.sip)) dev.arp.set(a.sip, { mac: a.smac, ifc }); return; }      // gratuitous ARP
    if (a.op === 'req') { const m = arpFor(dev, ifc, a.tip); if (!m) return; dev.arp.set(a.sip, { mac: a.smac, ifc }); sendFrame(dev, ifc, { src: m, dst: a.smac, arp: { op: 'rep', sip: a.tip, smac: m, tip: a.sip, tmac: a.smac } }); }
    if (a.op === 'rep' && (a.tip === ifc.ip || (ifc.x.sec2 || []).some(s => s.ip === a.tip))) { dev.arp.set(a.sip, { mac: a.smac, ifc }); flushPending(dev, a.sip); }
    return;
  }
  let p = f.ip; if (!p) return;
  if (ifc.x.spIn) { p = qosIn(dev, ifc, p); if (!p) return; }
  // DHCP (broadcast)
  if (p.app === 'dhcp' && (p.dst === '255.255.255.255' || dev.ownsIp(p.dst))) return dhcpRx(dev, ifc, f);
  if (p.app === 'capwap' && p.dst === '255.255.255.255') return capwapDisc(dev, ifc, p);
  if (p.dst === '255.255.255.255') return;
  if (isHost(dev) && !hostFw(dev, p)) return;
  if (!dev.fw && !isHost(dev) && !aclOk(dev, ifc, p, 'in')) return denied(dev, ifc, p);
  if (ifc.x.cmap && clearText(dev, ifc, p)) return dev.net.emit('log', `${dev.name}: shifrlanmagan paket tashlandi — u IPsec orqali kelishi kerak edi (${p.src} → ${p.dst})`);
  if (ifc.x.flow) flowRec(dev, ifc, p, 'ingress');
  const pn = natIn(dev, ifc, p);
  if (pn === p && dev.ownsIp(p.dst)) return localRx(dev, ifc, p);
  if (!isL3(dev)) return;
  // marshrutlash
  if (p.ttl <= 1) { if (p.icmp && p.icmp.type === 'echo') sendIp(dev, { src: ifc.ip, dst: p.src, ttl: 255, icmp: { type: 'ttl', id: p.icmp.id, seq: p.icmp.seq } }); return; }
  const q = forwardFilter(dev, { ...pn, ttl: pn.ttl - 1 }, ifc); if (q) sendIp(dev, q, true);
}

function denied(dev, ifc, p) {
  dev.net.emit('log', `${dev.name}: ACL paketni rad etdi (${p.src} → ${p.dst})`);
  if (p.icmp && p.icmp.type === 'echo' && ifc) sendIp(dev, { src: ifc.ip, dst: p.src, ttl: 255, icmp: { type: 'unreach', id: p.icmp.id, seq: p.icmp.seq } });
}
export function sendFrame(dev, ifc, f) {
  ifc = ifc.base || ifc;
  if (ifc.vk === 'lo') return true;
  if (ifc.vk === 'tun') { const src = tunSrc(dev, ifc); if ((f.ip || f.ip6) && src) sendIp(dev, { src, dst: ifc.x.tdst, ttl: 255, gre: f.ip || f.ip6 }); return true; }
  if (ifc.vk === 'po') { const m = [...dev.ifaces.values()].find(p => p.x.po && 'Port-channel' + p.x.po.g === ifc.name && bundleOf(p)); return m ? dev.net.transmit(bundleTx(bundleOf(m), f), { ...f, vlan: null }) : false; }
  if (ifc.svi) return swFlood(dev, ifc.vid, f, null);
  if (ifc.kind === 'dot11') { for (const p of dev.ifaces.values()) if (p.kind === 'radio' && p.link && (f.dst === BCAST || mc6(f.dst) || (p.link.a === p ? p.link.b : p.link.a).mac === f.dst)) dev.net.transmit(p, f); return true; }
  if (ifc.parent) return dev.net.transmit(ifc.parent, { ...f, vlan: ifc.native ? null : ifc.vid });
  return dev.net.transmit(ifc, { ...f, vlan: dev.type === 'ipphone' && dev.voiceVlan ? dev.voiceVlan : null });
}

// marshrut tanlash: { ifc, nh } yoki null
export function route(dev, dst, skip, depth = 0) {
  if (dev.pppS && dev.pppS.size) { const s = pppSess(dev, dst); if (s) return { ifc: s.vt, nh: dst, ppp: s }; }
  if (isHost(dev) && pppUp(nic(dev))) return { ifc: nic(dev), nh: nic(dev).pppc.gw };
  const ups = dev.l3().filter(i => i !== skip && !(skip && i.vk === 'tun') && dev.l3Up(i));
  const conn = ups.filter(i => validMask(i.mask) && sameNet(i.ip, dst, i.mask)).sort((a, b) => maskLen(b.mask) - maskLen(a.mask))[0];
  if (isL3(dev)) {
    const C = [], hit = (net, mask, ip = dst) => ((ip2n(ip) & ip2n(mask)) >>> 0) === ((ip2n(net) & ip2n(mask)) >>> 0);
    for (const i of ups) if (validMask(i.mask) && sameNet(i.ip, dst, i.mask)) C.push({ len: maskLen(i.mask), ad: 0, r: { ifc: i, nh: dst } });
    for (const st of dev.routes) if (hit(st.net, st.mask)) {
      if (st.ifname === 'Null0') C.push({ len: maskLen(st.mask), ad: st.ad || 1, r: { ifc: null, nul: true, stat: st } });
      else if (st.ifname) { const via = ups.find(i => i.name === st.ifname); if (via) C.push({ len: maskLen(st.mask), ad: st.ad || 1, r: { ifc: via, nh: st.nh || dst, stat: st } }); }
      else { const via = ups.find(i => sameNet(i.ip, st.nh, i.mask)); if (via) C.push({ len: maskLen(st.mask), ad: st.ad || 1, r: { ifc: via, nh: st.nh, stat: st } }); else if (depth < 3 && !hit(st.net, st.mask, st.nh)) { const r = route(dev, st.nh, skip, depth + 1); if (r && r.ifc) C.push({ len: maskLen(st.mask), ad: st.ad || 1, r: { ifc: r.ifc, nh: r.nh, stat: st } }); } }
    }
    for (const d of dynRoutes(dev)) if (d.ifc !== skip && hit(d.net, d.mask)) C.push({ len: maskLen(d.mask), ad: d.ad, r: { ifc: d.ifc, nh: d.nh, dyn: d } });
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
export const PROTOS = ['ospf', 'eigrp', 'rip', 'bgp'];
// interfeysning OSPF sohasi (network … area yoki interfeysdagi "ip ospf N area M")
export function ospfArea(d, i) { const c = d.ospf; if (!c) return null; if (i.x.ospfA && i.x.ospfA.pid === c.pid) return i.x.ospfA.area; const n = c.nets.filter(n => wildMatch(i.ip, n.net, n.wild)).sort((a, b) => ip2n(a.wild) - ip2n(b.wild))[0]; return n ? n.area : null; }
export function protoIfs(d, proto) {
  const cfg = d[proto]; if (!cfg || !isL3(d) || proto === 'bgp') return [];
  return d.l3().filter(i => validMask(i.mask) && (proto === 'ospf' ? ospfArea(d, i) != null : cfg.nets.some(n => typeof n === 'string' ? classful(i.ip) === n : wildMatch(i.ip, n.net, n.wild))));
}
export const isPassive = (cfg, i) => (cfg.passive || []).includes(i.name) || (!!cfg.passDef && !(cfg.noPassive || []).includes(i.name));
// qo'shnilar: bir subnetdagi, yoqilgan, passiv bo'lmagan va parametrlari mos interfeyslar
export function neighbors(d, proto) {
  const L = []; if (!d[proto] || !isL3(d)) return L;
  if (proto === 'bgp') {
    for (const n of d.bgp.nbrs || []) for (const o of d.net.devices) if (o !== d && o.bgp && isL3(o) && o.bgp.as === n.as && o.ownsIp(n.ip) && isOn(o) && isOn(d)) {
      const back = (o.bgp.nbrs || []).find(m => m.as === d.bgp.as && d.ownsIp(m.ip)), r = back && route(d, n.ip), r2 = back && route(o, back.ip);
      if (r && r.ifc && r2 && r2.ifc) L.push({ o, i: r.ifc, j: { ip: n.ip, mask: r.ifc.mask }, nh: r.nh, ibgp: o.bgp.as === d.bgp.as });
    }
    return L;
  }
  if (proto === 'eigrp' && !d.eigrp.as) return L;
  for (const i of protoIfs(d, proto)) {
    if (!d.l3Up(i) || i.vk === 'lo' || isPassive(d[proto], i)) continue;
    for (const o of d.net.devices) if (o !== d && o[proto] && isL3(o) && isOn(o) && (proto !== 'eigrp' || o.eigrp.as === d.eigrp.as)) for (const j of protoIfs(o, proto)) {
      if (!o.l3Up(j) || j.vk === 'lo' || isPassive(o[proto], j) || i.mask !== j.mask || !sameNet(i.ip, j.ip, i.mask) || i.ip === j.ip) continue;
      if (proto === 'ospf' && (ospfArea(d, i) !== ospfArea(o, j) || (i.x.oHello || 10) !== (j.x.oHello || 10) || (i.x.oDead || (i.x.oHello || 10) * 4) !== (j.x.oDead || (j.x.oHello || 10) * 4) || (i.x.oAuth || '') !== (j.x.oAuth || ''))) continue;
      L.push({ o, i, j });
    }
  }
  return L;
}
export const ifBw = i => i.x.bw ? i.x.bw / 1000 : i.parent ? i.parent.bw : i.svi ? 1000 : i.bw;      // Mbit/s
export const ospfCost = (d, i) => i.x.oCost || (i.vk === 'lo' ? 1 : Math.min(65535, Math.max(1, Math.floor(((d.ospf && d.ospf.ref) || 100) / ifBw(i)))));
const ifDly = i => i.x.dly || (i.vk === 'lo' ? 500 : i.vk === 'tun' ? 50000 : /^Serial/.test(i.name) ? 2000 : ifBw(i) >= 1000 ? 1 : 10);   // o'n mikrosekund
const eMetric = (bw, dly) => 256 * (Math.floor(1e7 / (bw * 1000)) + dly);
function dynTable(net) {
  if (net._dyn && net.time - net._dyn.t < 0.5 && net.time >= net._dyn.t) return net._dyn.m;
  if (net._dynBusy) return net._dynOld || new Map();                // qayta kirish (BGP/tunnel yo'l izlaganda)
  net._dynBusy = true; const old = net._dynOld || new Map(); let m = new Map();
  try {
    for (let pass = 0; pass < 3; pass++) {
      const prev = m; m = new Map(); net._dynOld = pass ? prev : old;
      for (const proto of PROTOS) {
        const R = net.devices.filter(d => d[proto] && isL3(d) && isOn(d)); if (!R.length) continue;
        const NB = new Map(R.map(d => [d, neighbors(d, proto)]));
        const step = (u, e, c) => proto === 'ospf' ? { m: c.m + ospfCost(u, e.i) } : proto === 'eigrp' ? { bw: Math.min(c.bw, ifBw(e.i)), dly: c.dly + ifDly(e.i), m: eMetric(Math.min(c.bw, ifBw(e.i)), c.dly + ifDly(e.i)) } : { m: c.m + 1 };
        for (const src of R) {
          const dist = new Map([[src, { m: 0, bw: 1e6, dly: 0 }]]), q = new Set([src]);
          while (q.size) {
            const u = [...q].reduce((a, b) => dist.get(a).m <= dist.get(b).m ? a : b); q.delete(u); const c = dist.get(u); c.done = true;
            for (const e of NB.get(u)) { if (proto === 'bgp' && e.ibgp && c.ibgp) continue; const n = step(u, e, c), ex = dist.get(e.o); if (ex && (ex.done || ex.m <= n.m)) continue; dist.set(e.o, { ...n, ibgp: !!e.ibgp, any: c.any || !e.ibgp, first: u === src ? { ifc: e.i, nh: e.nh || e.j.ip } : c.first, via: e }); q.add(e.o); }
          }
          const rt = m.get(src) || [], was = old.get(src) || [];
          const add = (nw, mask, o, D, mt, ext, ia) => {
            if (src.l3().some(x => src.l3Up(x) && validMask(x.mask) && x.mask === mask && sameNet(x.ip, nw, mask))) return;
            if (proto === 'rip' && mt > 15) return;
            const ad = (src[proto].ad) || (proto === 'ospf' ? 110 : proto === 'eigrp' ? (ext ? 170 : 90) : proto === 'rip' ? 120 : D.any && !D.ibgp ? 20 : 200);
            const ex = rt.find(r => r.proto === proto && r.net === nw && r.mask === mask), o2 = was.find(r => r.proto === proto && r.net === nw && r.mask === mask && r.nh === D.first.nh);
            const rec = { proto, net: nw, mask, nh: D.first.nh, ifc: D.first.ifc, metric: mt, ad, ext: !!ext, ia: !!ia, since: o2 ? o2.since : net.time, from: o };
            if (!ex) rt.push(rec); else if ((ex.ext && !ext) || (ex.ext === !!ext && mt < ex.metric)) Object.assign(ex, rec);
          };
          const areas = proto === 'ospf' ? new Set(protoIfs(src, 'ospf').map(i => String(ospfArea(src, i)))) : null;
          for (const [o, D] of dist) {
            if (o === src) continue; const cfg = o[proto];
            for (const i of protoIfs(o, proto)) if (o.l3Up(i)) add(i.vk === 'lo' && proto === 'ospf' ? i.ip : n2ip(netOf(i.ip, i.mask)), i.vk === 'lo' && proto === 'ospf' ? '255.255.255.255' : i.mask, o, D, proto === 'ospf' ? D.m + ospfCost(o, i) : proto === 'eigrp' ? eMetric(Math.min(D.bw, ifBw(i)), D.dly + ifDly(i)) : D.m, false, areas && !areas.has(String(ospfArea(o, i))));
            if (proto === 'bgp') for (const n of cfg.nets || []) if (o.l3().some(i => o.l3Up(i) && i.mask === n.mask && n2ip(netOf(i.ip, i.mask)) === n.net) || o.routes.some(r => r.net === n.net && r.mask === n.mask) || (prev.get(o) || []).some(r => r.proto !== 'bgp' && r.net === n.net && r.mask === n.mask)) add(n.net, n.mask, o, D, D.m);
            const hasDef = o.routes.some(r => r.net === '0.0.0.0' && r.mask === '0.0.0.0');
            if (cfg.defOrig && (hasDef || cfg.defAlways)) add('0.0.0.0', '0.0.0.0', o, D, proto === 'ospf' ? 1 : D.m, true);
            for (const rd of cfg.redist || []) {
              const mt = proto === 'ospf' ? (rd.metric || 20) : proto === 'eigrp' ? D.m + 2560 : proto === 'rip' ? D.m + (rd.metric || 1) : D.m;
              if (rd.from === 'static') for (const r of o.routes) { if (r.net === '0.0.0.0' && (proto === 'ospf' || proto === 'bgp')) continue; add(r.net, r.mask, o, D, mt, true); }
              else if (rd.from === 'connected') { const own = protoIfs(o, proto); for (const i of o.l3()) if (o.l3Up(i) && !own.includes(i) && validMask(i.mask)) add(n2ip(netOf(i.ip, i.mask)), i.mask, o, D, mt, true); }
              else if (o[rd.from] && (!rd.id || rd.id === (o[rd.from].pid || o[rd.from].as)) && (rd.metric || cfg.defMetric || proto === 'ospf' || proto === 'bgp')) {
                for (const r of (prev.get(o) || [])) if (r.proto === rd.from && r.net !== '0.0.0.0') add(r.net, r.mask, o, D, mt, true);
                for (const i of protoIfs(o, rd.from)) if (o.l3Up(i)) add(n2ip(netOf(i.ip, i.mask)), i.mask, o, D, mt, true);
              }
            }
          }
          m.set(src, rt);
        }
      }
      if (!net.devices.some(d => PROTOS.some(k => d[k] && ((d[k].redist || []).length || k === 'bgp')) || (d.virt && [...d.virt.values()].some(v => v.vk === 'tun')))) break;
    }
  } finally { net._dynBusy = false; }
  net._dynOld = m; net._dyn = { t: net.time, m }; return m;
}
export const dynRoutes = d => (PROTOS.some(k => d[k]) ? dynTable(d.net).get(d) || [] : []);

// ====================================================================
//  QURILMA QUVVATI, MODULLAR, SIMSIZ ULANISH, NAT / ACL / FIREWALL, IP TELEFON (CME), EMAIL
// ====================================================================
// quvvat: IP telefon — adapter yoki PoE switch porti orqali; qolganlar — quvvat tugmasi
const poePeer = d => { const p = nic(d), l = p && p.link; if (!l) return false; const q = l.a === p ? l.b : l.a; return !!(q.dev.poe && q.adminUp && isOn(q.dev, true)); };
// devor ichidagi doimiy liniya: rozetka porti ↔ patch-paneldagi shu nomli port (rozetkaning ex.line — birinchi port raqami)
export function passPeer(p) {
  const d = p.dev, net = d.net; if (!d.pass) return null;
  if (d.sku === 'Wall Outlet') { const pp = net.devices.find(x => x.sku === 'Wall Patch'), [r, n] = (d.ex.line || '').split('-'); return pp && r && pp.ifaces.get(`${r}-${+n + (p.name === 'Port 2' ? 1 : 0)}`) || null; }
  const [r, n] = p.name.split('-'); for (const x of net.devices) { if (x.sku !== 'Wall Outlet' || !x.ex.line) continue; const [q, m] = x.ex.line.split('-'); if (q === r && (+n === +m || +n === +m + 1)) return x.ifaces.get(+n === +m ? 'Port 1' : 'Port 2'); } return null;
}
// kabel orqali quvvat: PoE kommutator, injektor yoki o'zi ham quvvat olayotgan uzaytirgichdan
export function poeFeed(p, k = 0) {
  const l = p && p.link; if (!l || k > 8 || !p.dev.net.cableOk(l)) return null; let q = l.a === p ? l.b : l.a;
  for (let i = 0; i < 8 && q.dev.pass; i++) { const r = passPeer(q); if (!r || !r.link) return null; q = r.link.a === r ? r.link.b : r.link.a; }
  const d = q.dev; if (d.power === false || q.adminUp === false) return null;
  if (d.sku === 'PoE Injector') return q.name === 'PoE OUT' ? d : null;
  if (d.sku === 'PoE Extender') return /^PoE OUT/.test(q.name) && poeFeed(d.ifaces.get('PoE IN'), k + 1) ? d : null;
  return d.poe && d.type === 'switch' ? d : null;
}
export function isOn(d, noPoe) { if (d.power === false) return false; if (d.needPoe && !noPoe) return !!(d.adapter || poeFeed(d.ifaces.get(d.needPoe))); if (d.type === 'ipphone' && !noPoe) return !!(d.adapter || poePeer(d)); return true; }
export function portKind(p) { return p.name === 'Console' || p.name === 'RS 232' ? 'console' : p.kind || 'eth'; }
export const CABLE_KIND = { straight: 'eth', cross: 'eth', fiber: 'fiber', coax: 'coax', phone: 'phone', dce: 'serial', dte: 'serial', console: 'console', wireless: 'wireless', iot: 'iot', octal: 'async', usb: 'usb' };
const kindOf = n => /^USB/.test(n) ? 'usb' : /^Async/.test(n) ? 'async' : /^Dot11/.test(n) ? 'dot11' : /^Serial/.test(n) ? 'serial' : /^Coaxial/.test(n) ? 'coax' : /^Modem|^Line/.test(n) ? 'phone' : /^Wireless/.test(n) ? 'wireless' : /^Radio /.test(n) ? 'radio' : /^[DA]\d+$/.test(n) ? 'iot' : 'eth';
export const nic = d => d.ifaces.get('FastEthernet0') || d.ifaces.get('Wireless0') || d.ifaces.get('GigabitEthernet0') || d.ifaces.get('Switch') || [...d.ifaces.values()].find(p => p.kind !== 'usb' && p.kind !== 'iot') || [...d.ifaces.values()][0];

// ---- modullar (Physical bo'limida o'rnatiladi; qurilma o'chiq bo'lishi kerak) ----
const RT = d => d.type === 'router' && !d.fw, HOSTNIC = d => ['pc', 'laptop', 'server'].includes(d.type), HW = d => RT(d) && /C1900|C2900|C1841|C2800/.test(d.ios) && !/PT/.test(d.model);
const SLOTS = { C1900: 2, C2900: 4, C1841: 2, C2800: 4, C2600: 2, ISR4300: 2 }, slotOf = L => (L || []).filter(n => MODULES[n] && !MODULES[n].noslot).length;
// SFP uyalari: L3 switch va IE 2000 ning uplink portlari, HWIC-1GE-SFP porti
const sfpPorts = d => (d.type === 'switch' && (d.l3cap && !d.fw && !d.home || d.sku === 'IE2000')) ? [...d.ifaces.values()].filter(p => /^GigabitEthernet(0\/[12]|1\/1\/\d|1\/[12])$/.test(p.name)) : RT(d) && (d.mods || []).includes('HWIC-1GE-SFP') ? [...d.ifaces.values()].filter(p => /^GigabitEthernet0\/\d\/0$/.test(p.name)) : [];
const sfp = kind => ({ sfp: kind, noslot: true, hot: true, fits: d => sfpPorts(d).length > 0 }), acc = { acc: true, noslot: true, hot: true, fits: HOSTNIC, ports: () => [] };
export const MODULES = {
  'HWIC-2T': { fits: d => RT(d) && /C1900|C2900|C1841|C2800/.test(d.ios), ports: (d, s) => [`Serial0/${s}/0`, `Serial0/${s}/1`].map(n => [n, 'serial']) },
  'WIC-2T': { fits: d => RT(d) && /C1841|C2800|C2600/.test(d.ios), ports: (d, s) => [`Serial0/${s}/0`, `Serial0/${s}/1`].map(n => [n, 'serial']) },
  'NIM-2T': { fits: d => RT(d) && d.ios === 'ISR4300', ports: (d, s) => [`Serial0/${s + 1}/0`, `Serial0/${s + 1}/1`].map(n => [n, 'serial']) },
  'HWIC-1GE-SFP': { fits: d => RT(d) && /C1900|C2900/.test(d.ios), ports: (d, s) => [[`GigabitEthernet0/${s}/0`, 'fiber']] },
  'HWIC-4ESW': { fits: HW, ports: (d, s) => range(4, k => [`FastEthernet0/${s}/${k}`, 'eth', { esw: true }]) },
  'HWIC-8A': { fits: HW, ports: (d, s) => range(8, k => [`Async0/${s}/${k}`, 'async']) }, 'HWIC-AP-AG-B': { fits: HW, one: true, ports: (d, s) => [[`Dot11Radio0/${s}/0`, 'dot11']] },
  'WIC-1AM': { fits: d => RT(d) && /C1841|C2800|C2600|C1900|C2900/.test(d.ios) && !/PT/.test(d.model), ports: (d, s) => [[`Modem0/${s}/0`, 'phone']] }, 'PVDM3-16': { noslot: true, fits: d => RT(d) && /C2900/.test(d.ios), ports: () => [] },
  'GLC-LH-SMD': sfp('fiber'), 'GLC-T': sfp('eth'),
  'NM-1FE-TX': { fits: d => RT(d) && /C2600|C2800/.test(d.ios) && !/PT/.test(d.model), ports: (d, s) => [[`FastEthernet${s + 1}/0`, 'eth']] },
  'PT-ROUTER-NM-1CFE': { fits: d => RT(d) && /PT/.test(d.model), ports: (d, s) => [[`FastEthernet${s + 2}/0`, 'eth']] },
  'PT-ROUTER-NM-1FFE': { fits: d => RT(d) && /PT/.test(d.model), ports: (d, s) => [[`FastEthernet${s + 2}/0`, 'fiber']] },
  'PT-ROUTER-NM-1S': { fits: d => RT(d) && /PT/.test(d.model), ports: (d, s) => [[`Serial${s + 2}/0`, 'serial']] },
  'PT-SWITCH-NM-1CFE': { fits: d => d.type === 'switch' && /PT/.test(d.model), ports: (d, s) => [[`FastEthernet${s + 6}/1`, 'eth']] },
  'PT-SWITCH-NM-1FFE': { fits: d => d.type === 'switch' && /PT/.test(d.model), ports: (d, s) => [[`FastEthernet${s + 6}/1`, 'fiber']] },
  'PT-HOST-NM-1CFE': { fits: HOSTNIC, nic: ['FastEthernet0', 'eth'] }, 'PT-HOST-NM-1CGE': { fits: HOSTNIC, nic: ['GigabitEthernet0', 'eth'] },
  'PT-HOST-NM-1FFE': { fits: HOSTNIC, nic: ['FastEthernet0', 'fiber'] }, 'PT-HOST-NM-1FGE': { fits: HOSTNIC, nic: ['GigabitEthernet0', 'fiber'] },
  'WMP300N': { fits: d => d.type === 'pc' || d.type === 'server', nic: ['Wireless0', 'wireless'] }, 'WPC300N': { fits: d => d.type === 'laptop', nic: ['Wireless0', 'wireless'] },
  'PT-HOST-NM-1CE': { fits: HOSTNIC, nic: ['Ethernet0', 'eth'] }, 'PT-HOST-NM-1AM': { fits: HOSTNIC, nic: ['Modem0', 'phone'] }, 'PT-HOST-NM-1W-A': { fits: HOSTNIC, nic: ['Wireless0', 'wireless'] }, 'PT-HOST-NM-1W-AC': { fits: HOSTNIC, nic: ['Wireless0', 'wireless'] }, 'PT-HEADPHONE': acc, 'PT-MICROPHONE': acc,
  'PT-HOST-NM-1W': { fits: HOSTNIC, nic: ['Wireless0', 'wireless'] }, 'PT-LAPTOP-NM-1CFE': { fits: d => d.type === 'laptop', nic: ['FastEthernet0', 'eth'] }
};
export function installModule(d, name, force) {
  const M = MODULES[name]; if (!M || !M.fits(d)) return "Bu modul bu qurilmaga mos emas";
  if (!force && M.one && (d.mods || []).includes(name)) return 'Bu moduldan faqat bitta o\'rnatiladi';
  if (!force && !M.nic && !M.noslot && slotOf(d.mods) >= (SLOTS[/PT/.test(d.model) ? '' : d.ios] || 8)) return "Bo'sh slot qolmadi: avval bitta modulni olib tashlang";
  if (!force && !M.hot && isOn(d)) return "Avval qurilmani o'chiring (Physical bo'limidagi quvvat tugmasi) — Packet Tracer'da modul faqat o'chiq qurilmaga o'rnatiladi";
  const add = (n, k, o) => { const i = new Iface(d, n); i.kind = k; if (d.type === 'router') i.adminUp = !!(o && o.esw); Object.assign(i, o); d.ifaces.set(n, i); };
  if (M.sfp) { const free = sfpPorts(d).filter(p => !(d.sfp || []).some(s => s.n === p.name)), p = free.find(p => p.kind !== M.sfp) || free[0]; if (!p) return "Bo'sh SFP uyasi yo'q"; if (p.link && p.kind !== M.sfp) d.net.unlink(p.link); (d.sfp = d.sfp || []).push({ n: p.name, was: p.kind }); p.kind = M.sfp; (d.mods = d.mods || []).push(name); d.net.emit('topo'); return null; }
  if (name === 'HWIC-4ESW' && !d.vlans) { d.vlans = new Map([[1, 'default'], [1002, 'fddi-default'], [1003, 'token-ring-default'], [1004, 'fddinet-default'], [1005, 'trnet-default']]); d.macTable = []; d.svis = new Map(); }
  if (name === 'HWIC-AP-AG-B' && !d.ap) d.ap = { ssid: '', auth: 'none', key: '', ch: 1 };
  if (M.nic) {
    const old = nic(d); if (old) { if (old.link) d.net.unlink(old.link); d.ifaces.delete(old.name); }
    const ip = old ? { ip: old.ip, mask: old.mask } : {}; add(M.nic[0], M.nic[1]); Object.assign(d.ifaces.get(M.nic[0]), ip); d.hostNic = name;
  } else { const slot = slotOf(d.mods); for (const [n, k, o] of M.ports(d, slot)) add(n, k, o); (d.mods = d.mods || []).push(name); }
  d.net.emit('topo'); return null;
}
export function removeModule(d) {
  if (!d.mods || !d.mods.length) return "O'rnatilgan modul yo'q";
  const top = MODULES[d.mods[d.mods.length - 1]]; if (isOn(d) && !top.hot) return "Avval qurilmani o'chiring";
  const name = d.mods.pop(), slot = slotOf(d.mods);
  if (top.sfp) { const s = (d.sfp || []).pop(), p = s && d.ifaces.get(s.n); if (p) { if (p.link && p.kind !== s.was) d.net.unlink(p.link); p.kind = s.was; } d.net.emit('topo'); return null; }
  if (name === 'HWIC-AP-AG-B') { for (const p of [...d.ifaces.values()]) if (p.kind === 'radio') { if (p.link) d.net.unlink(p.link); d.ifaces.delete(p.name); } d.ap = undefined; }
  for (const [n] of MODULES[name].ports(d, slot)) { const i = d.ifaces.get(n); if (i && i.link) d.net.unlink(i.link); d.ifaces.delete(n); }
  if (d.type === 'router' && d.vlans && ![...d.ifaces.values()].some(p => p.esw)) { delete d.vlans; delete d.svis; delete d.macTable; }
  d.net.emit('topo'); return null;
}

// ---- simsiz: SSID va kalit mos bo'lsa mijoz AP ga avtomatik ulanadi ----
function radioPort(ap) {
  for (const p of ap.ifaces.values()) if (p.kind === 'radio' && !p.link) return p;
  const n = [...ap.ifaces.values()].filter(p => p.kind === 'radio').length; if (n >= 64) return null;
  const r = new Iface(ap, 'Radio ' + n); r.kind = 'radio'; r.adminUp = true; ap.ifaces.set(r.name, r); return r;
}
function wirelessTick(net) {
  const aps = net.devices.filter(d => (d.ap || d.wlc) && isOn(d) && d.type !== 'iot');
  for (const d of net.devices) {
    if (d.ap) continue;
    for (const p of d.ifaces.values()) {
      if (p.kind !== 'wireless') continue;
      const c = d.wifi || (d.wifi = { ssid: 'Default', auth: 'none', key: '' });
      const ok = a => macOk(a, p.mac) && bssOf(a).find(b => bssMatch(b, c)), rp = p.link && (p.link.a === p ? p.link.b : p.link.a), cur = rp && rp.dev;
      if (p.link && (!isOn(d) || !p.adminUp || !cur.ap || !isOn(cur) || !ok(cur))) { net.unlink(p.link); if (d.dhcp) Object.assign(p, { ip: '', mask: '' }); }
      if (!p.link && isOn(d) && p.adminUp) { const ap = aps.find(a => a.ap && ok(a)); const r = ap && radioPort(ap); if (r) { r.bss = c.ssid; net.connect(p, r, 'wireless'); if (d.dhcp && isHost(d)) dhcpRequest(d); } }
    }
  }
  // IP telefon ovozli VLAN ni switch portidan biladi (CDP o'rnida); quvvat o'zgarsa qayta yuklanadi
  for (const d of net.devices) if (d.phone && d.type === 'ipphone') {
    const p = nic(d), l = p.link, q = l && (l.a === p ? l.b : l.a);
    const vv = q && q.dev.type === 'switch' && q.voiceVlan || 0, on = isOn(d);
    if (vv !== (d.voiceVlan || 0)) { d.voiceVlan = vv; if (on) phoneBoot(d); }
    if (on !== !!d.phone.powered) { d.phone.powered = on; if (on) phoneBoot(d); else Object.assign(d.phone, { state: 'off', dn: '' }); net.emit('phone', d); }
  }
}

// ---- NAT, ACL, ASA firewall (marshrutlashda) ----
const natKey = p => p.icmp ? 'icmp:' + p.icmp.id : p.msg && p.msg.id != null ? p.app + ':' + p.msg.id : null;
function wildHit(ip, net2, wild) { return ((ip2n(ip) & ~ip2n(wild)) >>> 0) === ((ip2n(net2) & ~ip2n(wild)) >>> 0); }
const APP_PORT = { isakmp: [500, 'udp'], netflow: [9996, 'udp'], dhcp6: [547, 'udp'], tftp: [69, 'udp'], ftp: [21, 'tcp'], ftpx: [21, 'tcp'], syslog: [514, 'udp'], ntp: [123, 'udp'], radius: [1645, 'udp'], tacacs: [49, 'tcp'], snmp: [161, 'udp'], capwap: [5246, 'udp'], iot: [1883, 'tcp'], http: [80, 'tcp'], dns: [53, 'udp'], dhcp: [67, 'udp'], mail: [25, 'tcp'], sccp: [2000, 'tcp'], telnet: [23, 'tcp'], ssh: [22, 'tcp'] };
// paketning L4 ma'lumoti: protokol, manba va qabul qiluvchi port (javob paketida teskari)
export function l4(p) {
  if (p.icmp) return { proto: 'icmp', sp: 0, dp: 0 }; if (p.esp) return { proto: 'esp', sp: 0, dp: 0 }; if (p.gre) return { proto: 'gre', sp: 0, dp: 0 };
  const [n, proto] = APP_PORT[p.app] || [0, 'ip'], m = p.msg || {}, srv = p.svc || n, eph = 49152 + ((m.id || 0) % 16000);
  const rsp = p.app === 'http' ? m.body != null : p.app === 'dns' ? m.q == null : p.app === 'mail' ? !m.req : p.app === 'iot' ? !!m.res : !!m.srv;
  return { proto, sp: rsp ? srv : eph, dp: rsp ? eph : srv, rsp };
}
const ICMP_T = { echo: 'echo', 'echo-reply': 'reply', unreachable: 'unreach', 'host-unreachable': 'unreach', 'time-exceeded': 'ttl', 'ttl-exceeded': 'ttl' };
const opHit = (o, v) => !o || (o.op === 'eq' ? o.a === v : o.op === 'neq' ? o.a !== v : o.op === 'gt' ? v > o.a : o.op === 'lt' ? v < o.a : v >= o.a && v <= o.b);
export function aclMatch(e, p) {
  const L = l4(p);
  if (e.proto && e.proto !== 'ip' && e.proto !== L.proto) return false;
  if (!wildHit(p.src, e.src.ip, e.src.wild)) return false;
  if (e.dst && !wildHit(p.dst, e.dst.ip, e.dst.wild)) return false;
  if (e.port && !e.dop && L.dp !== e.port) return false;
  if (!opHit(e.sop, L.sp) || !opHit(e.dop, L.dp)) return false;
  if (e.est && !L.rsp) return false;
  if (e.it && (!p.icmp || ICMP_T[e.it] !== p.icmp.type)) return false;
  return true;
}
export function aclOk(dev, ifc, p, dir) {
  const name = ifc && (dir === 'in' ? ifc.aclIn : ifc.aclOut); if (!name || !dev.acls) return true;
  const L = dev.acls[name]; if (!L || !L.some(e => e.act)) return true;
  for (const e of L) if (e.act && aclMatch(e, p)) { e.hits = (e.hits || 0) + 1; if (e.log) syslog(dev, `%SEC-6-IPACCESSLOGP: list ${name} ${e.act === 'permit' ? 'permitted' : 'denied'} ${l4(p).proto} ${p.src} -> ${p.dst}, 1 packet`); return e.act === 'permit'; }
  return false;
}
const ifNm = i => i && i.name;
// tashqaridan kelgan paket: NAT jadvali bo'yicha ichki manzilga qaytarish
const stGlobal = (dev, s) => s.gif ? (dev.iface(s.gif) || {}).ip : s.global;
// manzil NAT ga tegishlimi (shunday bo'lsa router tashqi interfeysda ARP ga o'zi javob beradi)
const natGlobal = (dev, ip) => dev.nat.statics.some(s => stGlobal(dev, s) === ip) || Object.values(dev.nat.pools || {}).some(q => ip2n(ip) >= ip2n(q.a) && ip2n(ip) <= ip2n(q.b));
function natIn(dev, ifc, p) {
  const N = dev.nat; if (!N || !N.outs.has(ifNm(ifc))) return p;
  const L = l4(p);
  const st = N.statics.find(s => stGlobal(dev, s) === p.dst && (!s.proto || (s.proto === L.proto && s.gport === L.dp))); if (st) return { ...p, dst: st.local, ...(st.proto ? { svc: st.lport, nsvc: st.gport } : {}) };
  const k = natKey(p), e = k && N.table.get(k);
  if (e && p.dst === e.global) return { ...p, dst: e.local };
  for (const [l, g] of N.dyn) if (g === p.dst) return { ...p, dst: l };
  return p;
}
function natOut(dev, inIf, outIf, p) {
  const N = dev.nat; if (!N || !N.ins.has(ifNm(inIf)) || !N.outs.has(ifNm(outIf))) return p;
  if (isVpnClient(dev, p.dst) || (dev.ex.natX || []).some(x => { const O = dev.ex.obj || {}, s = O[x.s], d = O[x.d]; return s && d && wildHit(p.src, s.ip, s.wild) && wildHit(p.dst, d.ip, d.wild); })) return p;
  const L = l4(p), k = natKey(p), note = (local, global) => { if (k) N.table.set(k, { local: p.src, global, outside: p.dst, proto: L.proto, lp: L.sp, gp: L.sp, t: dev.net.time }); N.hits = (N.hits || 0) + 1; };
  const st = N.statics.find(s => s.local === p.src && (!s.proto || (s.proto === L.proto && s.lport === L.sp))); if (st) { N.hits = (N.hits || 0) + 1; return { ...p, src: stGlobal(dev, st), ...(st.proto ? { svc: st.gport } : {}) }; }
  for (const r of N.pats) {
    const A = dev.acls && dev.acls[r.acl], e = r.obj ? (wildHit(p.src, r.obj.ip, r.obj.wild) ? { act: 'permit' } : null) : r.acl === 'any' || (A && A.find(e => e.act && aclMatch(e, p)));
    if (!e || e.act === 'deny') continue;
    const pool = r.pool && (N.pools || {})[r.pool];
    if (r.pool && !pool) continue;
    if (pool && !r.over) {
      let g = N.dyn.get(p.src);
      if (!g) for (let n = ip2n(pool.a); n <= ip2n(pool.b); n++) if (![...N.dyn.values()].includes(n2ip(n))) { g = n2ip(n); break; }
      if (!g) { N.miss = (N.miss || 0) + 1; dev.net.emit('log', `${dev.name}: NAT pool ${r.pool} tugadi`); return null; }
      N.dyn.set(p.src, g); note(p.src, g); return { ...p, src: g };
    }
    const gip = pool ? pool.a : r.outIf ? (dev.l3().find(i => i.name === r.outIf) || outIf).ip : outIf.ip;
    note(p.src, gip); return { ...p, src: gip };
  }
  return p;
}
function fwOk(dev, inIf, outIf, p) {
  const si = inIf && inIf.sec != null ? inIf.sec : 0, so = outIf && outIf.sec != null ? outIf.sec : 0, k = natKey(p);
  dev.sessions = dev.sessions || new Set();
  if (si > so) { if (inIf && inIf.aclIn && !aclOk(dev, inIf, p, 'in')) return false; if (k) dev.sessions.add(k); return true; }
  if (k && dev.sessions.has(k)) return true;                     // ichkaridan boshlangan sessiyaning javobi
  const acl = inIf && inIf.aclIn; if (acl && aclOk(dev, inIf, p, 'in')) return true;
  return false;
}
// marshrutlashdan oldingi filtr: ACL (in/out), ASA xavfsizlik darajalari, NAT
function forwardFilter(dev, p, inIf) {
  const r = route(dev, p.dst); if (!r) return p; if (!r.ifc) return null;
  if (!dev.fw && !aclOk(dev, r.ifc, p, 'out')) { denied(dev, inIf, p); return null; }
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
  const tftp = d.ex.tftpSrv || (d.phone && d.phone.tftp) || d.tftp; if (!validIp(tftp) || !nic(d).ip) { d.phone.state = 'unreg'; d.net.emit('phone', d); return; }
  d.phone.state = 'registering'; d.phone.cme = tftp;
  sendIp(d, { src: '', dst: tftp, ttl: 64, app: 'sccp', msg: { op: 'reg', mac: nic(d).mac, id: appId++ } });
  d.net.schedule(d.net.mode === 'sim' ? 20 : 2.5, () => { if (d.phone.state === 'registering') { d.phone.state = 'unreg'; d.net.emit('phone', d); } });
  d.net.emit('phone', d);
}
export function phoneAction(d, op, arg) {
  d = phoneDev(d); if (!d) return; const P = d.phone; if (!P || !P.cme) return;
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

export function sendIp(dev, pkt, forwarding) {
  if (is6(pkt.dst)) return send6(dev, pkt, forwarding);
  if (dev.vpnc) { const v = clientOut(dev, pkt); if (v !== undefined) return v; }
  if (dev.raCl && !pkt.esp && isVpnClient(dev, pkt.dst)) return cryptoOut(dev, null, { ...pkt, src: pkt.src || (dev.l3()[0] || {}).ip });
  if (!forwarding && (dev.ownsIp(pkt.dst) || pkt.dst === '127.0.0.1')) { const i = dev.l3().find(x => x.ip === pkt.dst || hsrpActive(x, pkt.dst)) || nic(dev); if (i && i.ip && !dev.l3Up(i) && pkt.dst !== '127.0.0.1') return false; dev.net.schedule(0.002, () => localRx(dev, i, { ...pkt, src: pkt.src || pkt.dst })); return true; }
  const r = route(dev, pkt.dst);
  if (r && !r.ifc) return false;
  if (!r) {
    if (forwarding && pkt.icmp && pkt.icmp.type === 'echo') { const back = route(dev, pkt.src); if (back) sendIp(dev, { src: back.ifc.ip, dst: pkt.src, ttl: 255, icmp: { type: 'unreach', id: pkt.icmp.id, seq: pkt.icmp.seq } }); }
    return false;
  }
  const p = { ...pkt, src: pkt.src || r.ifc.ip || (r.ppp && vtIp(dev, r.ifc)) };
  if (r.ifc.x.flow) flowRec(dev, r.ifc, p, 'egress');
  if ((r.ifc.base || r.ifc).x.cmap || p.gre) { const v = cryptoOut(dev, r.ifc, p); if (v !== undefined) return v; }
  if (r.ifc.vk === 'tun') return outQ(dev, r.ifc, p, q => sendFrame(dev, r.ifc, { ip: q }));
  if (r.ppp) return outQ(dev, r.ifc, p, q => pppSrv(dev, r.ppp, q)); if (pppUp(r.ifc)) return outQ(dev, r.ifc, p, q => pppSend(dev, r.ifc, q));
  if (isFr(r.ifc)) { const dl = frDlciFor(r.ifc, r.nh); return dl ? outQ(dev, r.ifc, p, q => dev.net.transmit(r.ifc.parent || r.ifc, { src: r.ifc.mac, dst: r.ifc.mac, ip: q, fr: dl })) : false; }
  const hit = dev.arp.get(r.nh);
  if (hit) { outQ(dev, r.ifc, p, q => sendFrame(dev, r.ifc, { src: r.ifc.mac, dst: hit.mac, ip: q })); return true; }
  // ARP so'rovi, paket navbatda kutadi
  dev.pending.push({ nh: r.nh, ifc: r.ifc, p, t: dev.net.time });
  const at = dev._arpT || (dev._arpT = new Map()), gap = dev.net.mode === 'sim' ? 5 : 0.5;
  if (dev.pending.filter(q => q.nh === r.nh).length === 1 || dev.net.time - (at.get(r.nh) ?? -99) > gap) at.set(r.nh, dev.net.time), sendFrame(dev, r.ifc, { src: r.ifc.mac, dst: BCAST, arp: { op: 'req', sip: r.ifc.ip, smac: r.ifc.mac, tip: r.nh, tmac: '0000.0000.0000' } });
  dev.net.schedule(2.5 * (dev.net.mode === 'sim' ? 4 : 1), () => { dev.pending = dev.pending.filter(q => q.p !== p); });
  return true;
}
function flushPending(dev, ip) {
  const go = dev.pending.filter(q => q.nh === ip); dev.pending = dev.pending.filter(q => q.nh !== ip);
  const hit = dev.arp.get(ip); for (const q of go) outQ(dev, q.ifc, q.p, p => sendFrame(dev, q.ifc, { src: q.ifc.mac, dst: hit.mac, ip: p }));
}
// chiqish interfeysida service-policy bo'lsa paket QoS navbatidan o'tadi
function outQ(dev, ifc, p, tx) { const i = ifc.base || ifc, q = i.x.spOut ? i : i.parent && i.parent.x.spOut ? i.parent : null; return q ? qosOut(dev, q, p, tx) : tx(p); }

// ---------------- qurilmaga yetib kelgan paket ----------------
export const apps = {};                                            // telnet / SSH (remote.js ro'yxatdan o'tkazadi)
export function localRx(dev, ifc, p) {
  if (p.esp) return espRx(dev, ifc, p); if (p.app === 'isakmp') return isakmpRx(dev, ifc, p);
  if (p.gre) { const t = [...dev.virt.values()].find(v => v.vk === 'tun' && v.adminUp && v.x.tdst === p.src && tunSrc(dev, v) === p.dst); if (t && !(t.x.tprot && !p.dec)) l3Rx(dev, t, { dst: t.mac, [is6(p.gre.dst) ? 'ip6' : 'ip']: p.gre }); return; }
  if (p.app === 'capwap') return capwapRx(dev, p); if (p.app === 'netflow') return flowRx(dev, p);
  if (apps[p.app]) return apps[p.app](dev, ifc, p);
  if (svcRx(dev, ifc, p)) return;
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
    if (p.msg.q && dev.services && dev.services.dns.on) { const R = dev.services.dns.records, fnd = (n, k = 0) => { const r = R.find(x => x.name.toLowerCase() === String(n).toLowerCase()); return r && r.type === 'CNAME' ? (k < 8 ? fnd(r.to, k + 1) : null) : r; }, rec = fnd(p.msg.q), nm = rec && rec.name.toLowerCase(), by = k => rec && (R.find(x => x.name.toLowerCase() === nm && x[k]) || {})[k]; sendIp(dev, { src: p.dst, dst: p.src, ttl: 128, app: 'dns', msg: { id: p.msg.id, name: p.msg.q, a: by('ip') || null, a6: by('ip6') || null } }); }
    else if (!p.msg.q) { const w = dev.pings.get('dns:' + p.msg.id); if (w) { dev.pings.delete('dns:' + p.msg.id); w(p.msg); } }
    return;
  }
  if (p.app === 'http') {
    if (p.msg.get != null && dev.services && (p.svc === 443 ? dev.services.http.https !== false : (p.svc === undefined || p.svc === 80) && dev.services.http.on)) sendIp(dev, { src: p.dst, dst: p.src, ttl: 128, app: 'http', svc: p.svc, msg: { id: p.msg.id, body: httpBody(dev.services.http, p.msg.get) } });
    else if (p.msg.body != null) { const w = dev.pings.get('http:' + p.msg.id); if (w) { dev.pings.delete('http:' + p.msg.id); w(p.msg); } }
  }
}

function httpBody(H, path) { const n = String(path || '/').replace(/^\//, ''); return !n || n === 'index.html' ? H.page : (H.files || {})[n] ?? '<h1>404 Not Found</h1><p>' + n.replace(/[<>&]/g, '') + '</p>'; }

// ---------------- DHCP ----------------
function dhcpRx(dev, ifc, f) {
  const m = f.ip.msg;
  if (m.op === 'discover' || m.op === 'request') {
    // relay: mahalliy pool yo'q, interfeysda ip helper-address bor -> serverga unicast
    if (isL3(dev) && ifc.helper && !m.giaddr && !dhcpServe(dev, ifc, m)) { sendIp(dev, { src: ifc.ip, dst: ifc.helper, ttl: 255, app: 'dhcp', msg: { ...m, giaddr: ifc.ip } }); return; }
    const offer = dhcpServe(dev, ifc, m); if (!offer) return;
    if (m.giaddr) { if (m.op === 'request') offer.commit(); sendIp(dev, { src: '', dst: m.giaddr, ttl: 128, app: 'dhcp', msg: { op: m.op === 'discover' ? 'offer' : 'ack', xid: m.xid, chaddr: m.chaddr, yiaddr: offer.ip, mask: offer.mask, gw: offer.gw, dns: offer.dns, tftp: offer.tftp, o43: offer.o43, giaddr: m.giaddr } }); return; }
    const op = m.op === 'discover' ? 'offer' : 'ack';
    if (op === 'ack') offer.commit();
    sendFrame(dev, ifc, { src: ifc.mac, dst: m.chaddr, ip: { src: ifc.ip, dst: '255.255.255.255', ttl: 128, app: 'dhcp', msg: { op, xid: m.xid, chaddr: m.chaddr, yiaddr: offer.ip, mask: offer.mask, gw: offer.gw, dns: offer.dns, tftp: offer.tftp, o43: offer.o43, server: ifc.ip } } });
    return;
  }
  // relay javobni mijoz tarmog'iga qaytaradi
  if ((m.op === 'offer' || m.op === 'ack') && m.giaddr && !isHost(dev)) { const out = dev.l3().find(i => i.ip === m.giaddr); if (out) sendFrame(dev, out, { src: out.mac, dst: m.chaddr, ip: { src: out.ip, dst: '255.255.255.255', ttl: 128, app: 'dhcp', msg: { ...m, giaddr: null } } }); return; }
  if ((isHost(dev) || ifc.dhcpClient) && m.chaddr === ifc.mac) {
    const st = isHost(dev) ? dev : ifc;
    if (m.op === 'offer' && st.dhcpState === 'discover') { st.dhcpState = 'request'; sendFrame(dev, ifc, { src: ifc.mac, dst: BCAST, ip: { src: '0.0.0.0', dst: '255.255.255.255', ttl: 128, app: 'dhcp', msg: { op: 'request', xid: m.xid, chaddr: ifc.mac, want: m.yiaddr, server: m.server } } }); }
    if (m.op === 'ack' && st.dhcpState === 'request') {
      Object.assign(ifc, { ip: m.yiaddr, mask: m.mask }); st.dhcpState = 'ok';
      if (isHost(dev)) { dev.gateway = m.gw || ''; dev.dns = m.dns || ''; dev.tftp = m.tftp || dev.tftp || ''; dev.opt43 = m.o43 || ''; if (dev.iot) dev.iot.reg = false; }
      else { dev.routes = dev.routes.filter(r => !r.dhcp); if (m.gw) dev.routes.push({ net: '0.0.0.0', mask: '0.0.0.0', nh: m.gw, dhcp: true }); dev.net._dyn = null; }
      dev.net.emit('dhcp', dev); if (dev.phone && dev.type === 'ipphone') phoneRegister(dev);
    }
  }
}
function dhcpServe(dev, ifc, m) {
  const used = ip => dev.net.devices.some(d => d.l3().some(i => i.ip === ip && i.mac !== m.chaddr));
  if (dev.pools && dev.type !== 'server') {
    const ref = m.giaddr || ifc.ip; if (!ref) return null;
    if (dev.ex.noDhcp) return null;
    const pool = [...dev.pools.values()].find(p => p.network && sameNet(p.network, ref, p.mask)); if (!pool) return null;
    const ex = ip => dev.excluded.some(([a, b]) => ip2n(ip) >= ip2n(a) && ip2n(ip) <= ip2n(b || a)) || ip === ifc.ip;
    let ip = dev.leases.get(m.chaddr); if (ip && !sameNet(ip, pool.network, pool.mask)) ip = null;
    const fix = [...dev.pools.values()].find(q => q.host && q.hw === m.chaddr); if (fix) return { ip: fix.host, mask: fix.mask, gw: fix.gw || pool.gw, dns: fix.dns || pool.dns, commit: () => dev.leases.set(m.chaddr, fix.host) };
    if (!ip) { const base = ip2n(pool.network), size = 2 ** (32 - maskLen(pool.mask)); for (let k = 1; k < size - 1; k++) { const c = n2ip(base + k); if (!ex(c) && !used(c) && ![...dev.leases.values()].includes(c)) { ip = c; break; } } }
    if (!ip) return null;
    return { ip, mask: pool.mask, gw: pool.gw, dns: pool.dns, tftp: pool.tftp, o43: pool.o43, commit: () => dev.leases.set(m.chaddr, ip) };
  }
  if (dev.type === 'server' && dev.services.dhcp.on) {
    const ref = m.giaddr || ifc.ip, s = [dev.services.dhcp, ...(dev.services.dhcp.pools || [])].find(x => validIp(x.start) && validMask(x.mask) && sameNet(x.start, ref, x.mask)) || (!m.giaddr && validIp(dev.services.dhcp.start) ? dev.services.dhcp : null); if (!s) return null;
    dev.leases = dev.leases || new Map();
    let ip = dev.leases.get(m.chaddr); if (ip && !sameNet(ip, s.start, s.mask)) ip = null;
    if (!ip) for (let k = 0; k < (s.max || 50); k++) { const c = n2ip(ip2n(s.start) + k); if (c !== ifc.ip && !used(c) && ![...dev.leases.values()].includes(c)) { ip = c; break; } }
    if (!ip) return null;
    return { ip, mask: s.mask, gw: s.gw, dns: s.dns, tftp: s.tftp, o43: s.wlc, commit: () => dev.leases.set(m.chaddr, ip) };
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
const garp = (d, i) => sendFrame(d, i, { src: i.mac, dst: BCAST, arp: { op: 'req', sip: i.ip, smac: i.mac, tip: i.ip } });
// interfeysdagi DHCP mijozi (uy routeri Internet porti, ASA outside, "ip address dhcp")
function dhcpClientTick(net) {
  // kompyuterlar: kabel yoki Wi-Fi ulangach manzilsiz qolgan bo'lsa DHCP qayta so'raladi; karta yoki IP o'zgarsa — gratuitous ARP
  // (aks holda qo'shnilar eski MAC manzilni eslab qoladi va javob noto'g'ri qurilmaga ketadi). Simulyatsiya rejimida jim turadi.
  if (net.mode !== 'sim') for (const d of net.devices) {
    if (!/^(pc|laptop|server)$/.test(d.type) || !isOn(d)) continue; const i = nic(d); if (i && i.link !== d._lnk) { d._lnk = i.link; d.arp.clear(); d._garp = ''; }      // kabel uzilsa, ARP jadvali tozalanadi (Windows ham shunday qiladi)
    if (!i || !i.link || !net.linkUp(i.link) || net.now() - i.link.upSince < 3) continue;
    if (!i.ip) { if (d.dhcp && d.dhcpState !== 'discover' && d.dhcpState !== 'request' && net.time - (i.dhcpT || -99) > 6) dhcpRequest(d, i); continue; }
    const k = i.mac + '|' + i.ip; if (d._garp !== k) { d._garp = k; garp(d, i); }
  }
  // router, L3 kommutator, firewall: interfeys manzil bilan yonganda o'zini e'lon qiladi (qurilma almashtirilsa, kompyuterlar eski MAC da qolib ketmaydi)
  if (net.mode !== 'sim') for (const d of net.devices) {
    if (isHost(d) || !isOn(d)) continue; for (const i of d.l3()) { if (!i.ip || !i.mac || i.vk || pppUp(i) || isFr(i)) continue; const l = (i.base || i.parent || i).link, up = i.svi ? d.l3Up(i) : l && net.linkUp(l) && net.now() - l.upSince >= 1; if (!up) { i._garp = ''; continue; } const k = i.mac + '|' + i.ip; if (i._garp !== k) { i._garp = k; garp(d, i); } }
  }
  for (const d of net.devices) for (const i of [...d.ifaces.values(), ...(d.svis ? d.svis.values() : [])]) {
    if (!i.dhcpClient || i.ip || i.pppc || !isOn(d)) continue;
    const up = i.svi ? d.l3Up(i) : net.linkUp(i.link);
    if (up && i.dhcpState !== 'discover' && i.dhcpState !== 'request' && net.time - (i.dhcpT || -99) > 6) dhcpRequest(d, i);
  }
}
const mkNat = (ins = [], outs = []) => ({ ins: new Set(ins), outs: new Set(outs), pats: [], statics: [], pools: {}, table: new Map(), dyn: new Map() });
export { mkNat };

// ====================================================================
//  ILOVALAR: ping, tracert, DNS, HTTP
// ====================================================================
let pingId = 1;
export function ping(dev, target, { count = 4, ttl, onReply, onDone, interval, src = '', size, dscp, oif } = {}) {
  const id = pingId++, res = [];
  const iv = interval ?? (dev.net.mode === 'sim' ? 6 : 0.6), tmo = dev.net.mode === 'sim' ? 12 : 1.5;
  let k = 0;
  const one = () => {
    const seq = k++, t0 = dev.net.time; let done = false;
    const fin = r => { if (done) return; done = true; res.push(r); if (r.type === 'reply') dev.net.emit('pingok', { from: dev, to: target }); onReply && onReply(r, seq); if (res.length === count) { if (ttl == null) dev.net.emit('pingdone', { from: dev, to: target, ok: res.some(x => x.type === 'reply'), all: res.every(x => x.type === 'reply'), res }); onDone && onDone(res); } };
    dev.pings.set(id + ':' + seq, x => fin({ ...x, ms: Math.round((dev.net.time - t0) / dev.net.hop() * 0.4) }));
    const ok = sendIp(dev, { src, dst: target, ...(size ? { size } : {}), ...(dscp ? { dscp } : {}), ...(oif ? { oif } : {}), ttl: ttl ?? (dev.type === 'router' || dev.type === 'switch' ? 255 : 128), icmp: { type: 'echo', id, seq } });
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
export function dnsQuery(dev, name, cb, want) {
  const srv = validIp(dev.dns) ? dev.dns : dns6(dev); if (!srv) return cb(null, 'DNS server sozlanmagan');
  const id = appId++, tmo = dev.net.mode === 'sim' ? 20 : 2;
  dev.pings.set('dns:' + id, m => { const v4 = (nic(dev) || {}).ip, a = want === 6 ? m.a6 : want === 4 ? m.a : v4 ? m.a || m.a6 : m.a6 || m.a; cb(a, a ? null : 'nom topilmadi'); });
  if (!sendIp(dev, { src: '', dst: srv, ttl: 128, app: 'dns', msg: { id, q: name } })) { dev.pings.delete('dns:' + id); return cb(null, "DNS serverga yo'l yo'q"); }
  dev.net.schedule(tmo, () => { if (dev.pings.delete('dns:' + id)) cb(null, 'DNS javob bermadi'); });
}
export function httpGet(dev, url, cb) {
  const auth = url.replace(/^https?:\/\//, '').split('/')[0], b6 = auth.match(/^\[(.+)\](?::(\d+))?$/), [host, pt] = b6 ? [b6[1], b6[2]] : valid6(auth) ? [auth] : auth.split(':'), svc = +pt || (/^https:/.test(url) ? 443 : undefined);
  const go = ip => {
    const id = appId++, tmo = dev.net.mode === 'sim' ? 24 : 2.5;
    dev.pings.set('http:' + id, m => cb(m.body));
    if (!sendIp(dev, { src: '', dst: ip, ttl: 128, app: 'http', svc, msg: { id, get: '/' + url.replace(/^https?:\/\//, '').split('/').slice(1).join('/') } })) { dev.pings.delete('http:' + id); return cb(null, 'Host unreachable'); }
    dev.net.schedule(tmo, () => { if (dev.pings.delete('http:' + id)) cb(null, 'Request Timeout'); });
  };
  if (validIp(host) || valid6(host)) go(host); else dnsQuery(dev, host, (ip, err) => ip ? go(ip) : cb(null, 'Host Name Unresolved' + (err ? ` (${err})` : '')));
}

setWlcSelf((dev, f) => l3Rx(dev, nic(dev), { ...f, vlan: null }));
export { lineState, encOf, bssOf, phoneDev, isLap, isMeraki, is6, valid6, addrs6, ifs6 };
