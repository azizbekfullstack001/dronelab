// IPv6: manzillar, NDP (NS / NA / RS / RA), SLAAC, DHCPv6, marshrutlash (statik, OSPFv3, RIPng, EIGRPv6), ACL va kompyuter firewalli.
// Kadrda alohida f.ip6 maydoni bor; ilovalar (ping, HTTP, DNS, telnet…) IPv4 bilan bir xil sendIp / localRx orqali ishlaydi.
// Sozlama: i.x.v6 { on, a: [{ip, len}], ll, mode }, d.ex.v6route, d.ex.r6, d.ex.o6 / rip6 / e6, d.ex.acl6, d.ex.pool6. Ish holati: i.v6d, d.nd6, d.ll6.
import { sendFrame, localRx, isOn, isHost, l4, ifBw, tunSrc, portKind, l2port, passPeer } from './engine.js';
import { trunking, vlanAllowed, vlanOn, stpBlocked, peerPort, syslog, bundleOf } from './control.js';
import { isFr, frDlcis, frOwner, frPhys } from './wan.js';

// ---------------- manzil ----------------
export function parse6(s) {
  s = String(s || '').trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/%.*$/, ''); if (!s || !/^[0-9a-f:.]+$/.test(s) || !s.includes(':') || /:::/.test(s)) return null;
  const v4 = s.match(/^(.*:)(\d+)\.(\d+)\.(\d+)\.(\d+)$/); if (v4) { const b = v4.slice(2).map(Number); if (b.some(x => x > 255)) return null; s = v4[1] + ((b[0] << 8) | b[1]).toString(16) + ':' + ((b[2] << 8) | b[3]).toString(16); }
  if (s.includes('.')) return null; const two = s.split('::'); if (two.length > 2) return null;
  const side = t => t === '' ? [] : t.split(':'), A = side(two[0]), B = two.length === 2 ? side(two[1]) : null;
  const all = B ? [...A, ...B] : A; if (all.some(h => !/^[0-9a-f]{1,4}$/.test(h)) || (B ? all.length > 7 : all.length !== 8)) return null;
  const H = B ? [...A, ...Array(8 - all.length).fill('0'), ...B] : A; return H.reduce((n, h) => (n << 16n) | BigInt(parseInt(h, 16)), 0n);
}
export function fmt6(n) {
  const H = []; for (let k = 7n; k >= 0n; k--) H.push(Number((n >> (k * 16n)) & 0xffffn)); let best = [-1, 1];
  for (let i = 0; i < 8; i++) { let j = i; while (j < 8 && H[j] === 0) j++; if (j - i > best[1]) best = [i, j - i]; if (j > i) i = j; }
  const h = L => L.map(x => x.toString(16).toUpperCase()).join(':'); return best[0] < 0 ? h(H) : h(H.slice(0, best[0])) + '::' + h(H.slice(best[0] + best[1]));
}
export const is6 = s => typeof s === 'string' && s.includes(':');
export const norm6 = s => { const n = parse6(s); return n == null ? null : fmt6(n); };
export const valid6 = s => parse6(s) != null;
const ALL = (1n << 128n) - 1n, mask6 = l => l <= 0 ? 0n : (ALL << BigInt(128 - l)) & ALL;
export const net6 = (ip, len) => fmt6(parse6(ip) & mask6(len));
export const in6 = (ip, net, len) => ((parse6(ip) ^ parse6(net)) & mask6(len)) === 0n;
export const isLL = ip => /^fe[89ab]/i.test(ip); export const isMc = ip => /^ff/i.test(ip);
// "2001:DB8::1/64" → { ip, len }
export function pfx6(s) { const m = String(s).match(/^(.+)\/(\d{1,3})$/), ip = m && norm6(m[1]); return ip && +m[2] <= 128 ? { ip, len: +m[2] } : null; }
const macN = mac => BigInt('0x' + mac.replace(/\./g, ''));
const eui = mac => { const m = macN(mac) ^ (2n << 40n); return ((m >> 24n) << 40n) | (0xfffen << 24n) | (m & 0xffffffn); };
export const eui64 = (net, mac) => fmt6((parse6(net) & mask6(64)) | eui(mac));
const mcMac = ip => { const h = (parse6(ip) & 0xffffffffn).toString(16).padStart(8, '0'); return `3333.${h.slice(0, 4)}.${h.slice(4)}`; };
export const mc6 = mac => typeof mac === 'string' && mac.startsWith('3333');
const solicited = ip => fmt6((parse6('ff02::1:ff00:0')) | (parse6(ip) & 0xffffffn));

// ---------------- interfeyslar ----------------
const host6 = d => ['pc', 'laptop', 'server'].includes(d.type);
export const v6of = i => i.x.v6 || (i.x.v6 = { on: false, a: [], ll: '', mode: '' });
export const v6on = i => host6(i.dev) ? i.vk == null : !!(i.x.v6 && (i.x.v6.on || i.x.v6.a.length || i.x.v6.ll || i.x.v6.mode));
export const ll6 = i => (i.x.v6 && i.x.v6.ll) || fmt6(parse6('fe80::') | eui(i.mac));
export const addrs6 = i => [...((i.x.v6 || {}).a || []), ...(i.x.v6 && i.x.v6.mode && i.v6d ? i.v6d.a : [])];
export const ifs6 = d => { const L = host6(d) ? [...d.ifaces.values()].filter(i => !['iot', 'console', 'usb'].includes(portKind(i))).slice(0, 1) : d.type === 'router' ? [...d.ifaces.values(), ...d.subifs.values(), ...(d.svis ? d.svis.values() : [])] : d.type === 'switch' ? [...[...d.ifaces.values()].filter(i => i.routed), ...d.svis.values()] : []; return [...L, ...[...d.virt.values()].filter(v => v.vk !== 'po' || v.routed)].filter(v6on); };
const ups = d => ifs6(d).filter(i => d.l3Up(i));
export const owns6 = (d, ip) => ifs6(d).some(i => ll6(i) === ip || addrs6(i).some(a => a.ip === ip));
export const route6on = d => !!d.ex.v6route && (d.type === 'router' || d.l3cap);
export const dns6 = d => { const i = ifs6(d)[0]; return d.ex.dns6 || (i && i.x.v6 && i.x.v6.mode && i.v6d && i.v6d.dns) || ''; };
export const gw6 = d => { const i = ifs6(d)[0]; return d.ex.gw6 || (i && i.x.v6 && i.x.v6.mode && i.v6d && i.v6d.gw) || ''; };

// ---------------- bir segmentdagi L3 interfeyslar (switch, hub, VLAN, tunnel orqali) ----------------
export function segment6(i) {
  const d = i.dev, net = d.net, out = [], seen = new Set();
  if (i.vk === 'lo') return out;
  if (i.vk === 'tun') { const s = tunSrc(d, i); for (const o of net.devices) if (o !== d) for (const v of o.virt.values()) if (v.vk === 'tun' && v.x.tdst === s && tunSrc(o, v) === i.x.tdst) out.push(v); return out; }
  if (isFr(i)) { for (const p of frDlcis(frPhys(i))) if (p.far && frOwner(frPhys(i), p.dlci) === i) out.push(frOwner(p.far.phys, p.far.dlci)); return out; }
  const send = (p, tag) => { const q = p.link && net.linkUp(p.link) && peerPort(p); if (q) recv(q, tag); };
  const flood = (sw, v, from) => { const s = sw.svis.get(v); if (s && s !== i) out.push(s); for (const p of sw.ifaces.values()) if (p !== from && l2port(p) && p.link && !stpBlocked(p, v)) { if (trunking(p)) { if (vlanAllowed(p, v)) send(p, v === p.nativeVlan ? null : v); } else if (p.accessVlan === v) send(p, null); } };
  const recv = (q, tag) => {
    const o = q.dev, k = o.id + '|' + q.name + '|' + tag; if (seen.has(k) || !isOn(o)) return; seen.add(k);
    if ((o.type === 'switch' || q.esw) && !q.routed) { const v = trunking(q) ? tag ?? q.nativeVlan : tag == null ? q.accessVlan : null; if (v != null && vlanOn(o, v) && !stpBlocked(q, v)) flood(o, v, q); return; }
    if (o.pass) { const p = passPeer(q); if (p && p.link) send(p, tag); return; }
    if (o.type === 'hub' || o.type === 'ap' || o.type === 'sniffer') { for (const p of o.ifaces.values()) if (p !== q && p.link) send(p, tag); return; }
    const b = bundleOf(q), m = b && b.virt && b.virt.routed ? b.virt : tag != null ? [...(o.subifs || new Map()).values()].find(s => s.parent === q && s.vid === tag) : [...(o.subifs || new Map()).values()].find(s => s.parent === q && s.native) || q; if (m && m !== i) out.push(m);
  };
  if (i.svi) flood(d, i.vid, null); else if (i.vk === 'po') { for (const p of d.ifaces.values()) if (p.x.po && 'Port-channel' + p.x.po.g === i.name) send(p, null); } else if (i.parent) send(i.parent, i.native ? null : i.vid); else send(i, null);
  return [...new Set(out)].filter(x => x !== i);
}

// ---------------- OSPFv3, RIPng, EIGRPv6 ----------------
const v4rid = d => d.l3().map(i => i.ip).sort((a, b) => b.split('.').reduce((s, x) => s * 256 + +x, 0) - a.split('.').reduce((s, x) => s * 256 + +x, 0))[0];
export const rid6 = (d, P) => (P === 'ospf' ? (d.ex.o6 || {}).rid : (d.ex.e6 || {}).rid) || (d.ospf && P === 'ospf' && d.ospf.rid) || v4rid(d) || '';
export const proto6 = (d, P) => P === 'rip' ? [...new Set(ifs6(d).flatMap(i => i.x.rip6 || []))].length > 0 : P === 'ospf' ? ifs6(d).some(i => i.x.o6) : !!d.ex.e6 && ifs6(d).some(i => i.x.e6);
export const ifs6of = (d, P) => ifs6(d).filter(i => P === 'ospf' ? i.x.o6 && (!d.ex.o6 || i.x.o6.pid === d.ex.o6.pid) : P === 'rip' ? (i.x.rip6 || []).length : i.x.e6 && d.ex.e6 && i.x.e6 === d.ex.e6.as);
const passive6 = (d, P, i) => ((P === 'ospf' ? d.ex.o6 : P === 'eigrp' ? d.ex.e6 : (d.ex.rip6 || {})[(i.x.rip6 || [])[0]]) || {}).passive?.includes(i.name);
const ready6 = (d, P) => route6on(d) && isOn(d) && proto6(d, P) && (P === 'rip' || !!rid6(d, P)) && !(P === 'eigrp' && d.ex.e6.down);
export function nbrs6(d, P) {
  const L = []; if (!ready6(d, P)) return L;
  for (const i of ifs6of(d, P)) { if (!d.l3Up(i) || passive6(d, P, i)) continue; for (const j of segment6(i)) { const o = j.dev; if (o === d || !ready6(o, P) || !ifs6of(o, P).includes(j) || !o.l3Up(j) || passive6(o, P, j)) continue; if (P === 'ospf' && (String(i.x.o6.area) !== String(j.x.o6.area) || rid6(d, P) === rid6(o, P))) continue; if (P === 'eigrp' && d.ex.e6.as !== o.ex.e6.as) continue; L.push({ o, i, j }); } }
  return L;
}
export const cost6 = (d, i) => i.x.o6c || (i.vk === 'lo' ? 1 : Math.min(65535, Math.max(1, Math.floor(((d.ex.o6 && d.ex.o6.ref) || 100) / ifBw(i)))));
const eMet = (bw, dly) => 256 * (Math.floor(1e4 / bw) + dly), dly = i => /^Serial/.test((i.parent || i).name) ? 2000 : i.vk === 'tun' ? 50000 : ifBw(i) >= 1000 ? 1 : 10;
function table6(net) {
  const c = net._dyn6; if (c && net.time - c.t < 0.5 && net.time >= c.t) return c.m; const M = new Map(), old = c ? c.m : new Map(); net._dyn6 = { t: net.time, m: M };
  for (const [P, ad] of [['ospf', 110], ['eigrp', 90], ['rip', 120]]) {
    const R = net.devices.filter(d => ready6(d, P)); if (R.length < 2) continue; const NB = new Map(R.map(d => [d, nbrs6(d, P)]));
    for (const s of R) {
      const D = new Map([[s, { m: 0, bw: 1e6, dl: 0 }]]), q = new Set([s]), rt = M.get(s) || [], was = old.get(s) || [];
      while (q.size) { const u = [...q].reduce((a, b) => D.get(a).m <= D.get(b).m ? a : b), cu = D.get(u); q.delete(u); cu.done = true; for (const e of NB.get(u) || []) { const bw = Math.min(cu.bw, ifBw(e.i)), dl = cu.dl + dly(e.i), m = P === 'ospf' ? cu.m + cost6(u, e.i) : P === 'rip' ? cu.m + 1 : eMet(bw, dl), x = D.get(e.o); if (x && (x.done || x.m <= m)) continue; D.set(e.o, { m, bw, dl, first: u === s ? { ifc: e.i, nh: ll6(e.j) } : cu.first }); q.add(e.o); } }
      const areas = P === 'ospf' ? new Set(ifs6of(s, P).map(i => String(i.x.o6.area))) : null;
      const add = (n, len, X, m, ext, ia) => { if (ups(s).some(i => addrs6(i).some(a => a.len === len && net6(a.ip, len) === n)) || (P === 'rip' && m > 15)) return; const o = was.find(r => r.P === P && r.net === n && r.len === len && r.nh === X.first.nh), rec = { P, net: n, len, nh: X.first.nh, ifc: X.first.ifc, m, ad: ext && P === 'eigrp' ? 170 : ad, ext: !!ext, ia: !!ia, since: o ? o.since : net.time }, ex = rt.find(r => r.P === P && r.net === n && r.len === len); if (!ex) rt.push(rec); else if (m < ex.m && ex.ext === rec.ext || ex.ext && !ext) Object.assign(ex, rec); };
      for (const [o, X] of D) {
        if (o === s) continue; const cfg = (P === 'ospf' ? o.ex.o6 : P === 'eigrp' ? o.ex.e6 : Object.values(o.ex.rip6 || {})[0]) || {};
        const own = ifs6of(o, P); for (const i of own) if (o.l3Up(i)) for (const a of addrs6(i)) { const lo = i.vk === 'lo' && P === 'ospf'; add(lo ? a.ip : net6(a.ip, a.len), lo ? 128 : a.len, X, P === 'ospf' ? X.m + (lo ? 0 : cost6(o, i)) : P === 'rip' ? X.m + 1 : eMet(Math.min(X.bw, ifBw(i)), X.dl + dly(i)), false, areas && !areas.has(String(i.x.o6.area))); }
        const em = P === 'ospf' ? 20 : P === 'rip' ? X.m + 1 : X.m + 2560;
        if ((cfg.defOrig && ((o.ex.r6 || []).some(r => r.len === 0) || cfg.defAlways)) || (P === 'rip' && own.some(i => i.x.ripDef))) add('::', 0, X, P === 'ospf' ? 1 : em, true);
        for (const f of cfg.redist || []) { if (f === 'static') { for (const r of o.ex.r6 || []) if (r.len) add(r.net, r.len, X, em, true); } else if (f === 'connected') { for (const i of ups(o)) if (!own.includes(i)) for (const a of addrs6(i)) add(net6(a.ip, a.len), a.len, X, em, true); } else for (const r of old.get(o) || []) if (r.P === f) add(r.net, r.len, X, em, true); }
      }
      M.set(s, rt);
    }
  }
  return M;
}
export const dyn6 = d => route6on(d) ? table6(d.net).get(d) || [] : [];

// ---------------- marshrut ----------------
export function route6(d, dst, oif, depth = 0) {
  const U = ups(d); if (isLL(dst) || isMc(dst)) { const i = oif || (d.ll6 && d.ll6.get(dst)) || (U.length === 1 ? U[0] : null); return i && U.includes(i) ? { ifc: i, nh: dst } : null; }
  const C = []; for (const i of U) for (const a of addrs6(i)) if (in6(dst, a.ip, a.len)) C.push({ len: a.len, ad: 0, r: { ifc: i, nh: dst } });
  for (const r of d.ex.r6 || []) if (in6(dst, r.net, r.len)) {
    if (r.ifname === 'Null0') { C.push({ len: r.len, ad: r.ad || 1, r: { ifc: null, st: r } }); continue; }
    if (r.ifname) { const i = U.find(x => x.name === r.ifname); if (i) C.push({ len: r.len, ad: r.ad || 1, r: { ifc: i, nh: r.nh || dst, st: r } }); }
    else if (depth < 3 && !(r.len && in6(r.nh, r.net, r.len))) { const v = route6(d, r.nh, null, depth + 1); if (v && v.ifc && !(v.st && v.st.len === 0)) C.push({ len: r.len, ad: r.ad || 1, r: { ifc: v.ifc, nh: v.nh, st: r } }); }
  }
  if (route6on(d)) for (const r of dyn6(d)) if (in6(dst, r.net, r.len)) C.push({ len: r.len, ad: r.ad, r: { ifc: r.ifc, nh: r.nh, dyn: r } });
  if (host6(d) || !route6on(d)) { const g = gw6(d) || (U.find(i => i.x.v6 && i.x.v6.mode && i.v6d && i.v6d.gw) || { v6d: {} }).v6d.gw, i = g && (isLL(g) ? U.find(x => !host6(d) ? x.v6d && x.v6d.gw === g : true) : U.find(x => addrs6(x).some(a => in6(g, a.ip, a.len)))); if (i) C.push({ len: 0, ad: 254, r: { ifc: i, nh: g } }); }
  else for (const i of U) if (i.x.v6.mode === 'auto' && i.x.v6.def && i.v6d && i.v6d.gw) C.push({ len: 0, ad: 2, r: { ifc: i, nh: i.v6d.gw } });
  C.sort((a, b) => b.len - a.len || a.ad - b.ad); return C.length ? C[0].r : null;
}
const pick = (d, i, dst) => { if (isLL(dst) || (isMc(dst) && /^ff02/i.test(dst))) return ll6(i); const A = addrs6(i); return ((A.find(a => in6(dst, a.ip, a.len)) || A[0] || ups(d).flatMap(addrs6)[0]) || {}).ip || null; };

// ---------------- jo'natish ----------------
export function send6(d, pkt, fwd, inIf) {
  const dst = norm6(pkt.dst); if (!dst) return false; const { oif, ...rest } = pkt, base = { ...rest, dst };
  if (!fwd && (dst === '::1' || owns6(d, dst))) { const i = ifs6(d).find(x => ll6(x) === dst || addrs6(x).some(a => a.ip === dst)) || ifs6(d)[0]; if (!i || (dst !== '::1' && !d.l3Up(i))) return false; d.net.schedule(0.002, () => localRx(d, i, { ...base, src: base.src || dst })); return true; }
  const r = route6(d, dst, oif); if (!r || !r.ifc) { if (fwd) icmp6(d, inIf, pkt, 'unreach'); return false; }
  const src = base.src || pick(d, r.ifc, dst); if (!src) return false; const p = { ...base, src };
  if (fwd && !acl6Ok(d, r.ifc.x.tf6out, p)) { icmp6(d, inIf, pkt, 'unreach'); return false; }
  if (r.ifc.vk === 'tun') return sendFrame(d, r.ifc, { ip6: p });
  if (isFr(r.ifc)) { const L = frDlcis(frPhys(r.ifc)).filter(x => x.state === 'ACTIVE' && frOwner(frPhys(r.ifc), x.dlci) === r.ifc), x = L.length < 2 ? L[0] : L.find(x => { const o = frOwner(x.far.phys, x.far.dlci); return ll6(o) === r.nh || addrs6(o).some(a => a.ip === r.nh); }); return x ? d.net.transmit(frPhys(r.ifc), { src: r.ifc.mac, dst: r.ifc.mac, ip6: p, fr: x.dlci }) : false; }
  if (isMc(dst)) return sendFrame(d, r.ifc, { src: r.ifc.mac, dst: mcMac(dst), ip6: p }) !== false;
  const hit = nd(d).get(r.nh); if (hit && hit.ifc === r.ifc) { sendFrame(d, r.ifc, { src: r.ifc.mac, dst: hit.mac, ip6: p }); return true; }
  const Q = d.pend6 || (d.pend6 = []); Q.push({ nh: r.nh, ifc: r.ifc, p }); if (Q.filter(q => q.nh === r.nh).length === 1) ns(d, r.ifc, r.nh);
  d.net.schedule(2.5 * (d.net.mode === 'sim' ? 4 : 1), () => { d.pend6 = (d.pend6 || []).filter(q => q.p !== p); }); return true;
}
const nd = d => d.nd6 || (d.nd6 = new Map());
const ns = (d, i, t) => sendFrame(d, i, { src: i.mac, dst: mcMac(solicited(t)), ip6: { src: isLL(t) ? ll6(i) : pick(d, i, t) || ll6(i), dst: solicited(t), ttl: 255, nd: { op: 'ns', target: t, mac: i.mac } } });
const icmp6 = (d, i, p, type) => { if (p.icmp && p.icmp.type === 'echo' && i) { const src = (addrs6(i)[0] || {}).ip || ll6(i); send6(d, { src, dst: p.src, ttl: 64, icmp: { type, id: p.icmp.id, seq: p.icmp.seq }, oif: isLL(p.src) ? i : undefined }); } };
const learn = (d, ip, mac, ifc) => { if (!ip || ip === '::') return; nd(d).set(ip, { mac, ifc, t: d.net.time }); if (isLL(ip)) (d.ll6 || (d.ll6 = new Map())).set(ip, ifc); const go = (d.pend6 || []).filter(q => q.nh === ip); if (go.length) { d.pend6 = d.pend6.filter(q => q.nh !== ip); for (const q of go) sendFrame(d, q.ifc, { src: q.ifc.mac, dst: mac, ip6: q.p }); } };

// ---------------- qabul qilish ----------------
export function rx6(d, ifc, f) {
  const p = f.ip6; if (!v6on(ifc)) return;
  if (p.nd) return ndRx(d, ifc, p); if (isLL(p.src)) (d.ll6 || (d.ll6 = new Map())).set(p.src, ifc);
  if (p.app === 'dhcp6') { if (isMc(p.dst) || owns6(d, p.dst)) dhcp6Rx(d, ifc, p); else if (route6on(d)) send6(d, { ...p, ttl: p.ttl - 1 }, true, ifc); return; }
  if (isHost(d) && !fw6Ok(d, p)) return; if (!acl6Ok(d, ifc.x.tf6in, p)) { d.net.emit('log', `${d.name}: IPv6 ACL paketni rad etdi (${p.src} → ${p.dst})`); return icmp6(d, ifc, p, 'unreach'); }
  if (isMc(p.dst)) return localRx(d, ifc, { ...p, dst: isLL(p.src) ? ll6(ifc) : (addrs6(ifc)[0] || {}).ip || ll6(ifc) });
  if (owns6(d, p.dst)) return localRx(d, ifc, p);
  if (!route6on(d) || isLL(p.src) || isLL(p.dst)) return; if (p.ttl <= 1) return icmp6(d, ifc, p, 'ttl');
  send6(d, { ...p, ttl: p.ttl - 1 }, true, ifc);
}
function ndRx(d, i, p) {
  const n = p.nd; if (n.op === 'ns') { if (ll6(i) !== n.target && !addrs6(i).some(a => a.ip === n.target)) return; learn(d, p.src, n.mac, i); sendFrame(d, i, { src: i.mac, dst: n.mac, ip6: { src: n.target, dst: p.src, ttl: 255, nd: { op: 'na', target: n.target, mac: i.mac, router: route6on(d) } } }); return; }
  if (n.op === 'na') return learn(d, n.target, n.mac, i);
  if (n.op === 'rs') { if (route6on(d) && !i.x.noRa) { learn(d, p.src, n.mac, i); ra(d, i); } return; }
  if (n.op === 'ra') {
    const V = i.x.v6; if (!V || !V.mode) return; const A = i.v6d || (i.v6d = { a: [], t: -99 }); learn(d, p.src, n.mac, i); A.gw = p.src; A.M = n.M; A.O = n.O; A.ok = true; A.up = d.net.time;
    if (V.mode === 'auto' && !n.M) { A.a = n.pfx.filter(x => x.len === 64).map(x => ({ ip: eui64(x.net, i.mac), len: 64, how: 'SLAAC' })); d.net._dyn6 = null; }
    if (V.mode === 'dhcp' || n.M) solicit(d, i); else if (n.O) dh(d, i, { op: 'info' }); d.net.emit('dhcp6', d);
  }
}
export function ra(d, i) { if (!route6on(d) || !v6on(i) || i.x.noRa || !d.l3Up(i)) return; sendFrame(d, i, { src: i.mac, dst: mcMac('ff02::1'), ip6: { src: ll6(i), dst: 'FF02::1', ttl: 255, nd: { op: 'ra', mac: i.mac, M: !!i.x.raM, O: !!i.x.raO, pfx: addrs6(i).map(a => ({ net: net6(a.ip, a.len), len: a.len })) } } }); }

// ---------------- DHCPv6 ----------------
const dh = (d, i, msg) => sendFrame(d, i, { src: i.mac, dst: mcMac('ff02::1:2'), ip6: { src: ll6(i), dst: 'FF02::1:2', ttl: 1, app: 'dhcp6', msg: { ...msg, duid: i.mac } } });
export function solicit(d, i) { const A = i.v6d || (i.v6d = { a: [], t: -99 }); if (A.st === 'sol' && d.net.time - (A.ts || 0) < 2) return; A.st = 'sol'; A.ts = d.net.time; dh(d, i, { op: 'solicit' }); }
function poolOf(d, i, m) { if (d.services) { const S = d.services.dhcp6; return S && S.on && S.net ? { ...S, len: S.len || 64 } : null; } const P = d.ex.pool6 || {}; if (m.link) return Object.values(P).find(x => x.net && in6(m.link, x.net, x.len)) || null; return i.x.dh6 ? P[i.x.dh6] || null : null; }
function dhcp6Rx(d, i, p) {
  const m = p.msg;
  if (['solicit', 'request', 'info'].includes(m.op)) {
    const P = poolOf(d, i, m); if (!P) { if (i.x.rel6 && !m.link && route6on(d)) send6(d, { dst: i.x.rel6, ttl: 64, app: 'dhcp6', msg: { ...m, link: (addrs6(i)[0] || {}).ip, cl: p.src } }); return; }
    const ans = { op: m.op === 'solicit' ? 'advertise' : 'reply', duid: m.duid, dns: P.dns || '', dom: P.dom || '', link: m.link, cl: m.cl };
    if (m.op !== 'info' && P.net) { const L = d.l6 || (d.l6 = new Map()); let ip = L.get(m.duid); if (!ip || !in6(ip, P.net, P.len)) ip = fmt6((parse6(P.net) & mask6(P.len)) | ((macN(m.duid) * 2654435761n) & ((1n << BigInt(Math.min(62, 128 - P.len))) - 1n))); if (m.op === 'request') L.set(m.duid, ip); ans.ip = ip; ans.len = P.len; } else if (m.op !== 'info') return;
    send6(d, { dst: p.src, ttl: 64, app: 'dhcp6', msg: ans, oif: isLL(p.src) ? i : undefined }); return;
  }
  if (m.link && owns6(d, m.link) && m.cl) { const o = ifs6(d).find(x => addrs6(x).some(a => a.ip === m.link)); if (o) send6(d, { src: ll6(o), dst: m.cl, ttl: 64, app: 'dhcp6', msg: { ...m, link: null, cl: null }, oif: o }); return; }
  if (m.duid !== i.mac || !i.v6d) return; const A = i.v6d; if (m.dns) A.dns = m.dns;
  if (m.op === 'advertise' && A.st === 'sol') { A.st = 'req'; dh(d, i, { op: 'request', ip: m.ip }); } else if (m.op === 'reply' && m.ip && A.st === 'req') { A.st = 'ok'; A.a = [{ ip: m.ip, len: m.len, how: 'DHCPv6' }]; d.net._dyn6 = null; } d.net.emit('dhcp6', d);
}
// avtomatik rejim: RS yuborib turiladi; kabel uzilsa olingan manzil ketadi
export function tick6(net) {
  for (const d of net.devices) { if (!isOn(d) || !d.ifaces.size) continue; for (const i of ifs6(d)) { const V = i.x.v6; if (!V || !V.mode) continue; if (!d.l3Up(i)) { i.v6d = null; continue; } const A = i.v6d || (i.v6d = { a: [], t: -99 }), gap = A.ok && A.a.length ? (net.mode === 'sim' ? 1e9 : 30) : net.mode === 'sim' ? 40 : 3; if (net.time - A.t < gap) continue; A.t = net.time; sendFrame(d, i, { src: i.mac, dst: mcMac('ff02::2'), ip6: { src: ll6(i), dst: 'FF02::2', ttl: 255, nd: { op: 'rs', mac: i.mac } } }); if (V.mode === 'dhcp' && !A.a.length) solicit(d, i); } }
}

// ---------------- filtr ----------------
const ICT = { 'echo-request': 'echo', 'echo-reply': 'reply', unreachable: 'unreach', 'time-exceeded': 'ttl' }, op = (o, v) => !o || (o.op === 'eq' ? v === o.a : o.op === 'neq' ? v !== o.a : o.op === 'gt' ? v > o.a : o.op === 'lt' ? v < o.a : v >= o.a && v <= o.b);
export function ace6(e, p) { const L = l4(p); return (e.proto === 'ipv6' || e.proto === L.proto) && in6(p.src, e.src.ip, e.src.len) && (!e.dst || in6(p.dst, e.dst.ip, e.dst.len)) && op(e.sop, L.sp) && op(e.dop, L.dp) && (!e.est || L.rsp) && (!e.it || (p.icmp && p.icmp.type === ICT[e.it])); }
export function acl6Ok(d, name, p) { const A = name && (d.ex.acl6 || {})[name]; if (!A || !A.length) return true; for (const e of A) if (ace6(e, p)) { e.hits = (e.hits || 0) + 1; if (e.log) syslog(d, `%IPV6_ACL-6-ACCESSLOGP: list ${name}/10 ${e.act === 'permit' ? 'permitted' : 'denied'} ${l4(p).proto} ${p.src} -> ${p.dst}, 1 packet`); return e.act === 'permit'; } return false; }
export function fw6Ok(d, p) { const F = d.ex.fw6; if (!F || !F.on) return true; const m = p.msg || {}; if ((p.icmp && p.icmp.type !== 'echo') || m.srv || m.body != null || (p.app === 'dns' && m.q == null)) return true; for (const r of F.rules || []) { const L = l4(p), s = r.ip ? (r.ip.includes('/') ? pfx6(r.ip) : { ip: norm6(r.ip), len: 128 }) : null; if ((r.proto === 'ip' || r.proto === L.proto) && (!s || in6(p.src, s.ip, s.len)) && (!+r.port || +r.port === L.dp)) return r.act === 'allow'; } return false; }
export const clear6 = d => { d.nd6 = new Map(); d.ll6 = new Map(); d.pend6 = []; d.net._dyn6 = null; };
