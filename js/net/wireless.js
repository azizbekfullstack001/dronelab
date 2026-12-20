// Markazlashgan Wi-Fi: WLC (2504 / 3504 / WLC-PT) va yengil nuqtalar (LAP, CAPWAP), Meraki AP + Meraki Server.
// Avtonom AP va uy routerlari o'z sozlamasi bilan ishlaydi; LAP esa WLC ga ro'yxatdan o'tmaguncha SSID tarqatmaydi.
import { validIp, validMask, nic, isOn, sendIp, sendFrame, dhcpRequest } from './engine.js';
import { syslog } from './control.js';

const BC = 'ffff.ffff.ffff';
export const newWlc = () => ({ ip: '', mask: '', gw: '', vlan: 0, ifs: [], wlans: [], aps: {}, clients: {} });
export const isLap = d => d.type === 'ap' && !!(d.ex && d.ex.lap);
export const isMeraki = d => d.type === 'ap' && !!(d.ex && d.ex.mer);

// nuqta tarqatayotgan tarmoqlar ro'yxati
export function bssOf(d) {
  if (d.wlc) return [];
  if (isLap(d) || isMeraki(d)) return d.bssT != null && d.net.time - d.bssT < 11 ? d.bss || [] : [];
  if (d.type === 'router') return d.ap && d.ap.ssid && [...d.ifaces.values()].some(p => p.kind === 'dot11' && p.adminUp) ? [d.ap] : [];
  return d.ap && d.ap.on !== false ? [d.ap] : [];
}
const keyed = { wep: 1, wpa: 1, wpa2: 1 };
export const bssMatch = (b, c) => b.ssid === c.ssid && (!keyed[b.auth] ? !keyed[c.auth] : b.auth === c.auth && b.key === c.key);
export const macOk = (d, mac) => { const F = d.ap && d.ap.macf; return !F || !F.on || (F.mode === 'deny') !== F.list.includes(mac); };

export function applyWlc(d) { const w = d.wlc, i = nic(d); Object.assign(i, { ip: validIp(w.ip) ? w.ip : '', mask: validMask(w.mask) ? w.mask : '' }); d.gateway = w.gw; d.arp.clear(); d.net.emit('topo'); }
const ifVlan = (w, n) => { const i = w.ifs.find(x => x.name === n); return i ? +i.vlan || 0 : +w.vlan || 0; };
const cfgFor = w => w.wlans.filter(x => x.on).map(x => ({ ssid: x.ssid, auth: x.auth, key: x.key }));
const cap = (dev, dst, msg) => sendIp(dev, { src: '', dst, ttl: 64, app: 'capwap', msg });

// ---------------- WLC ----------------
// mijoz kadri kerakli VLAN da simli tarmoqqa chiqadi; shu VLAN dagi boshqa simsiz mijozlarga ham yetkaziladi
function toClients(w, dev, vlan, f, skip) {
  const seen = new Set(); for (const [mac, c] of Object.entries(w.clients)) { if (c.vlan !== vlan || mac === skip || (f.dst !== BC && f.dst !== mac)) continue; const k = c.ap + c.ssid; if (f.dst === BC && seen.has(k)) continue; seen.add(k); cap(dev, c.ap, { op: 'down', ssid: c.ssid, f: { ...f, vlan: null } }); }
  return f.dst !== BC && !!w.clients[f.dst] && w.clients[f.dst].vlan === vlan;
}
export function wlcRx(dev, port, f, l3) {
  const w = dev.wlc, mg = +w.vlan || 0, v = f.vlan ?? 0, me = nic(dev);
  if (v === mg && (f.dst === BC || f.dst === me.mac)) l3({ ...f, vlan: null });
  if (f.dst !== me.mac) toClients(w, dev, v, f, f.src);
}
function wlcMsg(dev, p) {
  const w = dev.wlc, m = p.msg;
  if (m.op === 'join') { const was = w.aps[m.name]; w.aps[m.name] = { ip: p.src, model: m.model, mac: m.mac, t: dev.net.time, n: m.n }; if (!was) syslog(dev, `%CAPWAP-5-JOINED: AP ${m.name} (${p.src}) joined controller`); cap(dev, p.src, { op: 'cfg', bss: cfgFor(w), by: dev.name }); dev.net.emit('wlc', dev); return; }
  if (m.op === 'up') {
    const wl = w.wlans.find(x => x.on && x.ssid === m.ssid); if (!wl) return; const vlan = ifVlan(w, wl.ifn), f = m.f; w.clients[f.src] = { ap: p.src, ssid: m.ssid, vlan, t: dev.net.time };
    const local = toClients(w, dev, vlan, f, f.src), me = nic(dev), mg = +w.vlan || 0; if (vlan === mg && (f.dst === BC || f.dst === me.mac)) wlcSelf(dev, f); if (!local && f.dst !== me.mac) dev.net.transmit(me, { ...f, vlan: vlan || null, n: 0 });
  }
}
let wlcSelf = () => { }; export const setWlcSelf = f => { wlcSelf = f; };

// ---------------- LAP ----------------
export function lapMsg(dev, p) {
  const m = p.msg;
  if (m.op === 'offer') { dev.wlcIp = p.src; join(dev); return; }
  if (m.op === 'cfg') { const s = JSON.stringify(m.bss); if (s !== JSON.stringify(dev.bss || null) || dev.bssT == null || dev.net.time - dev.bssT > 11) { dev.bss = m.bss; dev.bssT = dev.net.time; dev.net.emit('topo'); } dev.bssT = dev.net.time; dev.ctl = m.by; return; }
  if (m.op === 'down') for (const r of dev.ifaces.values()) if (r.kind === 'radio' && r.link && r.bss === m.ssid && (m.f.dst === BC || peerMac(r) === m.f.dst)) dev.net.transmit(r, { ...m.f, n: 0 });
}
const peerMac = r => { const q = r.link.a === r ? r.link.b : r.link.a; return q.mac; };
const nRadio = d => [...d.ifaces.values()].filter(r => r.kind === 'radio' && r.link).length;
const join = d => cap(d, d.wlcIp, { op: 'join', name: d.name, model: d.model, mac: nic(d).mac, n: nRadio(d) });
export function lapUp(dev, radio, f) { if (dev.wlcIp) cap(dev, dev.wlcIp, { op: 'up', ssid: radio.bss, f: { ...f, vlan: null } }); }
export function capwapRx(dev, p) { if (dev.wlc) return wlcMsg(dev, p); if (dev.services && dev.services.meraki) return merakiSrv(dev, p); if (isLap(dev) || isMeraki(dev)) return lapMsg(dev, p); }
// L2 orqali qidirish: WLC bir tarmoqda bo'lsa keng tarqatma so'rovga javob beradi
export function capwapDisc(dev, ifc, p) { if (dev.wlc && nic(dev).ip && p.msg.op === 'disc') cap(dev, p.src, { op: 'offer' }); }

// ---------------- Meraki ----------------
export const newMeraki = () => ({ ssids: [1, 2, 3].map(i => ({ ssid: i === 1 ? 'Meraki Setup' : 'SSID ' + i, on: false, auth: 'none', key: '' })), aps: {} });
function merakiSrv(dev, p) { const M = dev.services.meraki, m = p.msg; if (m.op !== 'mreg') return; M.aps[m.name] = { ip: p.src, mac: m.mac, n: m.n, t: dev.net.time }; cap(dev, p.src, { op: 'cfg', bss: M.ssids.filter(s => s.on).map(({ ssid, auth, key }) => ({ ssid, auth, key })), by: dev.name }); dev.net.emit('wlc', dev); }

// ---------------- vaqt bo'yicha ----------------
export function wlTick(net) {
  for (const d of net.devices) {
    if (d.wlc && isOn(d)) { for (const [n, a] of Object.entries(d.wlc.aps)) if (net.time - a.t > 11) { delete d.wlc.aps[n]; syslog(d, `%CAPWAP-3-DISCONNECT: AP ${n} lost`); net.emit('wlc', d); } for (const [m, c] of Object.entries(d.wlc.clients)) if (!net.devices.some(x => { const i = nic(x); return i && i.mac === m && i.kind === 'wireless' && i.link; })) delete d.wlc.clients[m]; continue; }
    if (d.services && d.services.meraki) for (const [n, a] of Object.entries(d.services.meraki.aps)) if (net.time - a.t > 14) { delete d.services.meraki.aps[n]; net.emit('wlc', d); }
    if (!(isLap(d) || isMeraki(d)) || !isOn(d)) continue; const i = nic(d), up = i.link && net.linkUp(i.link);
    if (d.bssT != null && net.time - d.bssT > 11) { d.bssT = null; d.bss = []; d.wlcIp = null; net.emit('topo'); }
    if (!up) continue; if (!i.ip) { if (net.time - (i.dhcpT ?? -99) > 5) dhcpRequest(d); continue; }
    if (net.time - (d.capT ?? -99) < 2.5) continue; d.capT = net.time;
    if (isMeraki(d)) { const s = net.devices.find(x => x.services && x.services.meraki && nic(x).ip && isOn(x)); if (s) cap(d, nic(s).ip, { op: 'mreg', name: d.name, mac: i.mac, n: nRadio(d) }); continue; }
    if (d.wlcIp) { join(d); continue; } if (validIp(d.ex.wlcIp || '')) { d.wlcIp = d.ex.wlcIp; join(d); continue; } if (validIp(d.opt43 || '')) { d.wlcIp = d.opt43; join(d); continue; }
    sendFrame(d, i, { src: i.mac, dst: BC, ip: { src: i.ip, dst: '255.255.255.255', ttl: 1, app: 'capwap', msg: { op: 'disc' } } });
  }
}
