// Kirish texnologiyalari: PPPoE (server va mijoz), Dial-up (Cloud-PT telefon liniyasi), NetFlow (eksport va yig'uvchi), Bluetooth, konsol-server (HWIC-8A).
import { sendFrame, sendIp, l3Rx, l4, isOn, ip2n, n2ip, nic, validIp, portKind } from './engine.js';
import { peerPort, syslog } from './control.js';
import { size } from './qos.js';

const BC = 'ffff.ffff.ffff', sim = (net, a, b) => net.mode === 'sim' ? b : a;
const poolIp = (d, name, used) => { const p = (d.ex.ipPools || {})[name]; if (!p) return ''; for (let n = ip2n(p.a); n <= ip2n(p.b || p.a); n++) if (!used.has(n2ip(n))) return n2ip(n); return ''; };
// "ip unnumbered X" bo'lsa shu interfeys manzili ishlatiladi
export const vtIp = (d, v) => v.ip || (v.x.unnum && d.iface(v.x.unnum) ? d.iface(v.x.unnum).ip : '');

// ---------------- PPPoE ----------------
export const pppUp = i => !!(i && i.pppc && i.pppc.st === 'up');
const serverVt = (d, i) => { if (!i.x.pppoe) return null; const G = d.ex.bba || {}, V = d.ex.vpdn || {}, g = i.x.pppoe === '*' ? Object.values(V.g || {}).find(x => x.vt) || Object.values(G)[0] : G[i.x.pppoe] || (V.g || {})[i.x.pppoe]; if (!g || !g.vt || (!Object.values(G).includes(g) && !V.on)) return null; return d.virt.get('Virtual-Template' + g.vt) || null; };
const tx = (d, i, dst, pppoe, ip) => sendFrame(d, i, { src: i.mac, dst, pppoe, ...(ip ? { ip } : {}) });
export function pppSend(d, i, p) { return tx(d, i, i.pppc.mac, { sid: i.pppc.sid }, p); }
export function pppSrv(d, s, p) { return tx(d, s.ifc, s.mac, { sid: s.sid }, p); }
export const pppSess = (d, ip) => d.pppS && [...d.pppS.values()].find(s => s.ip === ip);
export function pppoeRx(d, i, f) {
  if (f.dst !== BC && f.dst !== i.mac) return; const m = f.pppoe, C = i.pppc;
  if (f.ip) { if (pppUp(i) && m.sid === C.sid) return l3Rx(d, i, { src: f.src, dst: i.mac, ip: f.ip }); const s = d.pppS && d.pppS.get(m.sid); if (s && s.mac === f.src) l3Rx(d, s.vt, { src: f.src, dst: s.vt.mac, ip: f.ip }); else if (!C) tx(d, i, f.src, { op: 'padt', sid: m.sid }); return; }
  const vt = serverVt(d, i);
  if (m.op === 'padi' && vt && vt.adminUp) return tx(d, i, f.src, { op: 'pado', ac: d.hostname, tag: m.tag });
  if (m.op === 'padr' && vt && vt.adminUp) {
    const U = d.users || {}, S = d.pppS || (d.pppS = new Map()), no = why => tx(d, i, f.src, { op: 'nak', why, tag: m.tag }); if (vt.x.pppAuth && (U[m.u] == null || U[m.u] !== m.p)) { syslog(d, `%PPP-5-AUTHFAIL: user ${m.u || '-'} on ${vt.name}`); return no('auth'); }
    for (const [k, s] of S) if (s.mac === f.src) S.delete(k); const ip = poolIp(d, vt.x.peerPool, new Set([...S.values()].map(s => s.ip))), gw = vtIp(d, vt); if (!ip) return no('pool'); if (!gw) return no('noip');
    const sid = d.pppN = (d.pppN || 0) + 1; S.set(sid, { sid, ip, mac: f.src, ifc: i, user: m.u, vt, t: d.net.time }); syslog(d, `%LINK-3-UPDOWN: Interface Virtual-Access1.${sid}, changed state to up`); d.net._dyn = null; return tx(d, i, f.src, { op: 'pads', sid, ip, gw, dns: vt.x.peerDns || '', tag: m.tag });
  }
  if (m.op === 'padt') { if (d.pppS && d.pppS.delete(m.sid)) d.net._dyn = null; if (C && C.sid === m.sid) pppClose(d, i, true); return; }
  if (!C || m.tag !== C.tag) return;
  if (m.op === 'pado' && C.st === 'disc') { C.st = 'req'; C.mac = f.src; return tx(d, i, f.src, { op: 'padr', u: C.u, p: C.p, tag: C.tag }); }
  if (m.op === 'nak' && C.cb) { const cb = C.cb; i.pppc = null; cb({ why: m.why }); return d.net.emit('ppp', d); }
  if (m.op === 'pads' && C.st === 'req') { const cb = C.cb; Object.assign(C, { st: 'up', sid: m.sid, ip: m.ip, gw: m.gw, cb: null, old: { ip: i.ip, mask: i.mask, gw: d.gateway, dns: d.dns } }); Object.assign(i, { ip: m.ip, mask: '255.255.255.255' }); if (m.dns) d.dns = m.dns; if (d.home) { d.routes = d.routes.filter(r => r.net !== '0.0.0.0'); d.routes.push({ net: '0.0.0.0', mask: '0.0.0.0', nh: '', ifname: i.name, ppp: true }); } d.net._dyn = null; d.net.emit('topo'); d.net.emit('ppp', d); cb && cb({ ip: m.ip, gw: m.gw }); }
}
let tagN = 1;
export function pppDial(d, i, u, p, cb) {
  const C = i.pppc = { st: 'disc', u, p, cb, tag: tagN++ }, fail = why => { if (i.pppc === C && C.st !== 'up') { i.pppc = null; cb && cb({ why }); d.net.emit('ppp', d); } };
  if (!i.link || !d.net.linkUp(i.link)) return fail('link'); tx(d, i, BC, { op: 'padi', tag: C.tag }); d.net.schedule(sim(d.net, 3, 40), () => fail('noserver'));
}
export function pppClose(d, i, quiet) { const C = i.pppc; i.pppc = null; if (!C) return; if (C.st === 'up') { if (!quiet) tx(d, i, C.mac, { op: 'padt', sid: C.sid }); Object.assign(i, { ip: d.home ? '' : C.old.ip, mask: d.home ? '' : C.old.mask }); d.dns = C.old.dns; if (d.home) d.routes = d.routes.filter(r => !r.ppp); } d.net._dyn = null; d.net.emit('topo'); d.net.emit('ppp', d); }

// ---------------- Dial-up: Cloud-PT dagi modem portlarining telefon raqamlari ----------------
export const modemOf = d => [...d.ifaces.values()].find(p => /^Modem/.test(p.name) && !d.cloud);
export function dial(d, o, cb) {
  const i = modemOf(d), end = why => d.net.schedule(sim(d.net, 1.2, 2), () => { if (i) i.ring = false; cb(why ? { why } : { ip: i.ip }); d.net.emit('ppp', d); }); if (!i) return cb({ why: 'nomodem' }); i.ring = true;
  const c = peerPort(i); if (!c || !c.dev.cloud || !d.net.linkUp(i.link)) return end('carrier'); const C = c.dev, num = s => String(s || '').replace(/\D/g, ''), to = Object.entries(C.cloud.tel || {}).find(([n, v]) => num(v) && num(v) === num(o.num) && n !== c.name); if (!to) return end('number');
  const q = peerPort(C.ifaces.get(to[0])); if (!q || !d.net.linkUp(q.link) || !isOn(q.dev) || !/^Modem/.test(q.name)) return end('noanswer'); if (q.call) return end('busy');
  const R = q.dev; if (R.type === 'router' && q.x.pppAuth) { const U = R.users || {}; if (U[o.u] == null || U[o.u] !== o.p) return end('auth'); }
  (C.calls = C.calls || []).push([c.name, to[0]]); i.call = { port: q, cloud: C, num: o.num, t: d.net.time }; q.call = { port: i, cloud: C, num: (C.cloud.tel || {})[c.name] || '' };
  if (R.type === 'router' && q.x.peerPool) { const ip = poolIp(R, q.x.peerPool, new Set(R.net.devices.flatMap(x => x.l3().map(y => y.ip)))); if (ip) { i.call.old = { ip: i.ip, mask: i.mask, gw: d.gateway }; Object.assign(i, { ip, mask: q.mask || '255.255.255.0' }); d.gateway = q.ip; } }
  d.net._dyn = null; d.net.emit('topo'); syslog(R, `%LINK-3-UPDOWN: Interface ${q.name}, changed state to up`); end('');
}
export function hangup(i) { const c = i.call; if (!c) return; for (const p of [i, c.port]) { const o = p.call && p.call.old; if (o) { Object.assign(p, { ip: o.ip, mask: o.mask }); p.dev.gateway = o.gw; } p.call = null; p.dev.arp.clear(); } const C = c.cloud, a = peerPort(i), b = peerPort(c.port); C.calls = (C.calls || []).filter(([x, y]) => ![a && a.name, b && b.name].some(n => n === x || n === y)); i.dev.net._dyn = null; i.dev.net.emit('topo'); i.dev.net.emit('ppp', i.dev); }
export const callPeer = (cloud, name) => { const c = (cloud.calls || []).find(x => x.includes(name)); return c ? c[0] === name ? c[1] : c[0] : null; };

// ---------------- NetFlow ----------------
export function flowRec(d, i, p, dir) {
  if (!i.x.flow || !i.x.flow[dir] || p.app === 'netflow') return; const L = l4(p), F = d.flows || (d.flows = new Map()), k = [i.name, dir, p.src, p.dst, L.proto, L.sp, L.dp].join('|'), e = F.get(k) || { ifn: i.name, dir, src: p.src, dst: p.dst, proto: L.proto, sp: L.sp, dp: L.dp, tos: p.dscp || 0, pk: 0, by: 0, first: d.net.time };
  e.pk++; e.by += size(p); e.last = d.net.time; e.new = true; F.delete(k); F.set(k, e); if (F.size > 400) F.delete(F.keys().next().value);
}
export function flowRx(d, p) { const X = d.ex.nfc; if (!X || !X.on || p.l4p !== (+X.port || 9996)) return; const M = d.nfd || (d.nfd = new Map()); for (const f of p.msg.flows) M.set([p.src, f.ifn, f.dir, f.src, f.dst, f.proto, f.sp, f.dp].join('|'), { ...f, from: p.msg.host || p.src, at: Date.now() }); while (M.size > 500) M.delete(M.keys().next().value); d.net.emit('svc', d); }
function flowTick(d) { const X = d.ex.nfx; if (!X || !X.ip || !d.flows || d.net.time - (d.nfT ?? -99) < sim(d.net, 3, 30)) return; const L = [...d.flows.values()].filter(f => f.new); if (!L.length) return; d.nfT = d.net.time; d.nfN = (d.nfN || 0) + 1; for (const f of L) f.new = false; const s = X.src && d.iface(X.src); sendIp(d, { src: s ? s.ip : '', dst: X.ip, ttl: 255, app: 'netflow', l4p: +X.port, msg: { host: d.hostname, ver: X.ver || 9, flows: L.slice(0, 30).map(({ new: _, ...f }) => ({ ...f })) } }); }

// ---------------- Bluetooth (yaqin qurilmalar) ----------------
export const btOf = d => d.ex.bt || (d.ex.bt = { on: false, disc: true, paired: [] });
export const btNear = d => d.net.devices.filter(o => o !== d && ['pc', 'laptop'].includes(o.type) && isOn(o) && o.ex.bt && o.ex.bt.on && Math.hypot(o.x - d.x, o.y - d.y) <= 320);
export function btPair(a, b, on) { for (const [x, y] of [[a, b], [b, a]]) { const B = btOf(x); B.paired = B.paired.filter(n => n !== y.name); if (on) B.paired.push(y.name); } a.net.emit('ppp', a); }
export function btSend(a, b, f) { if (!btNear(a).includes(b) || !btOf(a).on || !btOf(a).paired.includes(b.name)) return false; b.files = (b.files || []).filter(x => x.name !== f.name); b.files.push({ ...f }); a.net.emit('ppp', b); return true; }

// ---------------- konsol-server: HWIC-8A ning asinxron portlari (telnet IP 20NN) ----------------
export const ttyNum = p => { const m = p.name.match(/^Async0\/(\d+)\/(\d+)$/); return 2 + +m[1] * 16 + +m[2]; };
export const ttys = d => [...d.ifaces.values()].filter(p => portKind(p) === 'async');
export function ttyTarget(d, n) { const p = ttys(d).find(p => ttyNum(p) === n), q = p && peerPort(p); return q && q.name === 'Console' && d.net.cableOk(p.link) && isOn(q.dev) ? q.dev : null; }
export const usbMcu = d => { const p = d.ifaces.get('USB0'), q = p && peerPort(p); return q && d.net.linkUp(p.link) && q.dev.prog ? q.dev : null; };

export function accessTick(net) {
  for (const d of net.devices) {
    if (!isOn(d)) { if (d.pppS) d.pppS.clear(); for (const i of d.ifaces.values()) { if (i.call) hangup(i); if (i.pppc) pppClose(d, i, true); } continue; }
    if (d.flows) flowTick(d); if (d.pppS) for (const [k, s] of d.pppS) if (!net.linkUp(s.ifc.link) || !s.ifc.x.pppoe || d.virt.get(s.vt.name) !== s.vt) d.pppS.delete(k);
    for (const i of d.ifaces.values()) { if (i.call && !(net.linkUp(i.link) && net.linkUp(i.call.port.link))) hangup(i); if (i.pppc && i.pppc.st === 'up' && !net.linkUp(i.link)) pppClose(d, i, true); if (i.x.ppp && i.x.ppp.on && !i.pppc && net.linkUp(i.link) && net.time - (i.pppT ?? -99) > sim(net, 5, 60)) { i.pppT = net.time; pppDial(d, i, i.x.ppp.u, i.x.ppp.p, null); } }
  }
}
export { nic, validIp };
