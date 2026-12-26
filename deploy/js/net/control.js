// Kommutator va routerning boshqaruv tekisligi: DTP, EtherChannel, STP, VTP, port-security, err-disable,
// DHCP snooping / ARP inspection, HSRP. Konfiguratsiya i.x va d.ex da (saqlanadi), ish holati alohida maydonlarda.
import { ip2n, sameNet, validMask, isOn, shortIf, sendFrame, isL3, passPeer } from './engine.js';
import { toSyslog } from './services.js';

export const peerPort = p => p && p.link ? (p.link.a === p ? p.link.b : p.link.a) : null;
export const normMac = s => { const h = String(s).toLowerCase(); return /^[0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4}$/.test(h) ? h : null; };
// boshqa yozuvlar (00-1A-2B…, 00:1a:2b…, 001a2b…) → Cisco H.H.H ko'rinishi (faqat maslahat uchun)
export const anyMac = s => { const h = String(s).toLowerCase().replace(/[^0-9a-f]/g, ''); return h.length === 12 && /^[0-9a-f.:-]+$/i.test(s) ? h.match(/.{4}/g).join('.') : null; };
const managed = d => d.type === 'switch' && !d.home && !d.fw;

// ---------------- jurnal (syslog) ----------------
export function syslog(dev, text) {
  toSyslog(dev, text);
  (dev.slog = dev.slog || []).push({ t: dev.net.time, text }); if (dev.slog.length > 200) dev.slog.shift();
  if (dev.cli && !(dev.ex && dev.ex.noConLog)) dev.cli.out('\n' + text);
  dev.net.emit('log', `${dev.name}: ${text}`);
}

// ---------------- DTP: port amalda trunk bo'lib ishlayaptimi ----------------
export function trunking(p) {
  if (p.routed) return false;
  if (p.modeSet || p.mode === 'trunk' || !managed(p.dev)) return p.mode === 'trunk';
  const q = peerPort(p); if (!q || !managed(q.dev) || q.routed || (p.x && p.x.nonego) || (q.x && q.x.nonego)) return false;
  if (q.mode === 'trunk') return true;
  if (q.modeSet) return false;
  return (p.x && p.x.dtp) === 'desirable' || (q.x && q.x.dtp) === 'desirable';
}
export const vlanAllowed = (p, v) => p.allowed === 'all' || String(p.allowed).split(',').some(r => { const [a, b] = r.split('-').map(Number); return b ? v >= a && v <= b : v === a; });
export const carries = (p, v) => !p.routed && (trunking(p) ? vlanAllowed(p, v) : p.accessVlan === v || p.voiceVlan === v);
export const vlanOn = (sw, v) => sw.vlans.has(v) && !((sw.ex.vsus || []).includes(v));

// ---------------- EtherChannel ----------------
const PO_OK = { on: ['on'], active: ['active', 'passive'], passive: ['active'], desirable: ['desirable', 'auto'], auto: ['desirable'] };
function cache(net) {
  if (net._l2 && net.time - net._l2.t < 0.5 && net.time >= net._l2.t) return net._l2;
  const c = net._l2 = { t: net.time, po: new Map(), stp: new Map(), sig: net._stpSig || (net._stpSig = new Map()) };
  for (const d of net.devices) {
    if (!managed(d) || !isOn(d)) continue;
    const G = new Map(); for (const p of d.ifaces.values()) if (p.x.po && net.linkUp(p.link)) { const g = G.get(p.x.po.g) || []; g.push(p); G.set(p.x.po.g, g); }
    for (const [g, L] of G) {
      const ok = L.filter(p => { const q = peerPort(p); return q.x && q.x.po && managed(q.dev) && PO_OK[p.x.po.mode].includes(q.x.po.mode) && q.dev === peerPort(L[0]).dev && q.x.po.g === (peerPort(L[0]).x.po || {}).g; });
      if (ok.length) { const b = { g, members: ok, lead: ok[0], virt: d.virt.get('Port-channel' + g) || null }; for (const p of ok) c.po.set(p, b); }
    }
  }
  return c;
}
export const bundleOf = p => cache(p.dev.net).po.get(p) || null;
export function bundleTx(b, f) { const h = [...(f.src + f.dst)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7); return b.members[h % b.members.length]; }
export const invalidate = net => { net._l2 = null; net._dyn = null; };

// ---------------- STP (PVST+): har VLAN uchun ildiz, rollar va bloklangan portlar ----------------
export const bidPrio = (sw, v) => ((sw.ex.stp && sw.ex.stp.prio) || {})[v] ?? 32768;
const bid = (sw, v) => [bidPrio(sw, v) + v, swMac(sw)];
export const swMac = sw => [...sw.ifaces.values()][0] ? [...sw.ifaces.values()][0].mac : 'ffff.ffff.ffff';
const cmp = (a, b) => { for (let i = 0; i < a.length; i++) { if (a[i] < b[i]) return -1; if (a[i] > b[i]) return 1; } return 0; };
export const portIdx = p => [...p.dev.ifaces.keys()].indexOf(p.name) + 1;
export function portCost(p, v) {
  const x = p.x.stp || {}, own = (x.vcost || {})[v] ?? x.cost; if (own) return own;
  const b = bundleOf(p), m = p.bw * (b ? b.members.length : 1);
  return m >= 2000 ? 3 : m >= 1000 ? 4 : m >= 200 ? 12 : m >= 100 ? 19 : 100;
}
const runsStp = (sw, v) => managed(sw) && isOn(sw) && vlanOn(sw, v) && !((sw.ex.stp && sw.ex.stp.off) || []).includes(v);
// port ulangan segment: to'g'ridan-to'g'ri yoki hub(lar) orqali yetib boriladigan boshqa switch portlari
function segment(p, v) {
  const net = p.dev.net, out = new Set([p]), seen = new Set(), q = [peerPort(p)];
  const add = r => { if (!r) return; if (r.dev.type === 'switch') { if (runsStp(r.dev, v) && carries(r, v)) out.add((bundleOf(r) || { lead: r }).lead); return; } if (r.dev.type !== 'hub' || !isOn(r.dev) || seen.has(r.dev)) return; seen.add(r.dev); if (r.dev.pass) { seen.delete(r.dev); const o = passPeer(r); if (o && o.link && !seen.has(o.link)) { seen.add(o.link); add(peerPort(o)); } return; } for (const o of r.dev.ifaces.values()) if (o !== r && o.link && net.linkUp(o.link)) add(peerPort(o)); };
  q.forEach(add); return [...out];
}
export function stp(net, v) {
  const c = cache(net); if (c.stp.has(v)) return c.stp.get(v);
  const S = net.devices.filter(d => runsStp(d, v)), segs = [], segOf = new Map(), R = { port: new Map(), root: new Map(), rpc: new Map(), rootPort: new Map() };
  for (const sw of S) for (const p of sw.ifaces.values()) {
    if (segOf.has(p) || !p.link || !net.linkUp(p.link) || !carries(p, v)) continue;
    const b = bundleOf(p); if (b && b.lead !== p) continue;
    const g = segment(p, v); segs.push(g); for (const q of g) segOf.set(q, g);
  }
  const done = new Set();
  for (const s0 of S) {
    if (done.has(s0)) continue;
    const comp = [s0]; done.add(s0);
    for (let k = 0; k < comp.length; k++) for (const g of segs) if (g.some(p => p.dev === comp[k])) for (const p of g) if (!done.has(p.dev)) { done.add(p.dev); comp.push(p.dev); }
    const root = comp.reduce((a, b) => cmp(bid(a, v), bid(b, v)) <= 0 ? a : b);
    for (const d of comp) { R.root.set(d, root); R.rpc.set(d, d === root ? 0 : Infinity); }
    for (let k = 0, ch = true; ch && k < comp.length + 1; k++) { ch = false; for (const g of segs) for (const a of g) for (const b of g) if (a.dev !== b.dev && R.rpc.has(a.dev) && R.rpc.has(b.dev)) { const n = R.rpc.get(a.dev) + portCost(b, v); if (n < R.rpc.get(b.dev)) { R.rpc.set(b.dev, n); ch = true; } } }
  }
  const pid = p => ((p.x.stp && p.x.stp.pprio) ?? 128) * 1000 + portIdx(p);
  const key = p => [R.rpc.get(p.dev), ...bid(p.dev, v), pid(p)], desg = new Map();
  for (const g of segs) desg.set(g, g.reduce((a, b) => cmp(key(a), key(b)) <= 0 ? a : b));
  for (const sw of S) {
    let best = null;
    for (const [p, g] of segOf) { if (p.dev !== sw || R.root.get(sw) === sw) continue; const d = desg.get(g); if (d.dev === sw) continue; const k = [R.rpc.get(d.dev) + portCost(p, v), ...bid(d.dev, v), pid(d), pid(p)]; if (!best || cmp(k, best.k) < 0) best = { p, k }; }
    if (best) R.rootPort.set(sw, best.p);
  }
  for (const [p, g] of segOf) { const role = R.rootPort.get(p.dev) === p ? 'Root' : desg.get(g) === p ? 'Desg' : desg.get(g).dev === p.dev ? 'Back' : 'Altn'; R.port.set(p, { role, st: role === 'Root' || role === 'Desg' ? 'FWD' : 'BLK', cost: portCost(p, v), edge: g.length === 1 }); }
  c.stp.set(v, R);
  // topologiya o'zgardi (TCN) — dinamik MAC yozuvlari tozalanadi
  const sig = [...R.port].map(([p, s]) => p.dev.id + p.name + s.role).join('|');
  if (c.sig.has(v) && c.sig.get(v) !== sig) for (const sw of S) sw.macTable = sw.macTable.filter(e => e.vlan !== v || ((R.port.get(e.port) || {}).edge && e.type === 'DYNAMIC'));
  c.sig.set(v, sig);
  return R;
}
export function stpBlocked(p, v) {
  if (!managed(p.dev)) return false;
  const s = stp(p.dev.net, v).port.get(p); return !!s && s.st === 'BLK';
}
// port biror VLAN da bloklanganmi (chiroq uchun)
export function anyBlocked(p) {
  if (!managed(p.dev) || p.routed || !p.link || !p.dev.net.linkUp(p.link)) return false;
  const L = trunking(p) ? [p.nativeVlan] : [p.accessVlan], b = bundleOf(p); return L.every(v => stpBlocked(b ? b.lead : p, v));
}

// ---------------- err-disable ----------------
export function errDisable(p, why) {
  if (p.errdis) return; const d = p.dev, s = shortIf(p.name), L = p.link;
  p.errdis = why; p.errT = d.net.time;
  syslog(d, `%PM-4-ERR_DISABLE: ${why} error detected on ${s}, putting ${s} in err-disable state`);
  syslog(d, `%LINK-3-UPDOWN: Interface ${p.name}, changed state to down`);
  if (L) d.net.touchLink(L); d.net.emit('topo');
}
export function errRecover(p) { if (!p.errdis) return; p.errdis = null; p.psDyn = []; if (p.link) p.dev.net.touchLink(p.link); p.dev.net.emit('topo'); }

// ---------------- port-security ----------------
export const psList = p => { const c = p.x.ps; return c ? [...(c.macs || []).map(m => ({ m, type: 'SecureConfigured' })), ...(c.sm || []).map(m => ({ m, type: 'SecureSticky' })), ...(p.psDyn || []).map(e => ({ m: e.m, type: 'SecureDynamic', t: e.t }))] : []; };
export function psCheck(sw, p, mac) {
  const c = p.x.ps; if (!c || !c.on) return true;
  const dyn = (p.psDyn || []).find(e => e.m === mac); if (dyn) dyn.last = sw.net.time;
  p.psLast = mac;
  if (psList(p).some(e => e.m === mac)) return true;
  const elsewhere = [...sw.ifaces.values()].some(o => o !== p && o.x.ps && o.x.ps.on && o.accessVlan === p.accessVlan && sw.net.linkUp(o.link) && psList(o).some(e => e.m === mac));
  if (!elsewhere && psList(p).length < (c.max || 1)) { if (c.sticky) (c.sm = c.sm || []).push(mac); else (p.psDyn = p.psDyn || []).push({ m: mac, t: sw.net.time, last: sw.net.time }); return true; }
  const viol = c.viol || 'shutdown'; if (viol === 'protect') return false;
  p.psCnt = (p.psCnt || 0) + 1;
  const note = `%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC address ${mac} on port ${p.name}.`;
  if (viol === 'restrict') { if (sw.net.time - (p.psNote || -9) > 1) { p.psNote = sw.net.time; syslog(sw, note); } return false; }
  errDisable(p, 'psecure-violation'); syslog(sw, note); return false;
}

// ---------------- MAC jadvali: statik → xavfsiz (port-security) → dinamik ----------------
export function macFind(sw, mac, vlan) {
  const s = (sw.ex.smac || []).find(e => e.mac === mac && e.vlan === vlan); if (s) return s.port ? { mac, vlan, type: 'STATIC', port: sw.ifaces.get(s.port) } : { drop: true };
  for (const p of sw.ifaces.values()) if (p.x.ps && p.x.ps.on && p.accessVlan === vlan && psList(p).some(e => e.m === mac)) return { mac, vlan, type: 'STATIC', port: p };
  const e = sw.macTable.find(x => x.mac === mac && x.vlan === vlan); if (!e) return null;
  if (!sw.net.linkUp(e.port.link) || stpBlocked(e.port, vlan)) { sw.macTable = sw.macTable.filter(x => x !== e); return null; }
  return e;
}
export function macLearn(sw, mac, vlan, port) {
  if ((sw.ex.smac || []).some(e => e.mac === mac && e.vlan === vlan) || (port.x.ps && port.x.ps.on)) return;
  const e = sw.macTable.find(x => x.mac === mac && x.vlan === vlan);
  if (e) { e.port = port; e.t = sw.net.time; } else sw.macTable.push({ mac, vlan, port, type: 'DYNAMIC', t: sw.net.time });
}
export function macAll(sw) {
  const L = (sw.ex.smac || []).map(e => ({ mac: e.mac, vlan: e.vlan, type: 'STATIC', port: e.port ? sw.ifaces.get(e.port) : null }));
  for (const p of sw.ifaces.values()) if (p.x.ps && p.x.ps.on) for (const e of psList(p)) if (!L.some(x => x.mac === e.m && x.vlan === p.accessVlan)) L.push({ mac: e.m, vlan: p.accessVlan, type: 'STATIC', port: p });
  for (const e of sw.macTable) if (!L.some(x => x.mac === e.mac && x.vlan === e.vlan) && sw.net.linkUp(e.port.link)) L.push(e);
  return L.sort((a, b) => a.vlan - b.vlan || (a.mac < b.mac ? -1 : 1));
}

// ---------------- DHCP snooping va Dynamic ARP Inspection ----------------
export function l2Guard(sw, p, vlan, f) {
  const s = sw.ex.snoop, on = s && s.on && (s.vlans || []).includes(vlan), m = f.ip && f.ip.app === 'dhcp' && f.ip.msg;
  if (on && m && !p.x.snTrust && (m.op === 'offer' || m.op === 'ack')) { syslog(sw, `%DHCP_SNOOPING-5-DHCP_SNOOPING_UNTRUSTED_PORT: DHCP_SNOOPING drop message on untrusted port, message type: ${m.op === 'offer' ? 'DHCPOFFER' : 'DHCPACK'}, MAC sa: ${f.src}`); return false; }
  if (on && m && m.op === 'ack') { const to = macFind(sw, m.chaddr, vlan); sw.snoopB = (sw.snoopB || []).filter(e => e.mac !== m.chaddr); if (to && to.port) sw.snoopB.push({ mac: m.chaddr, ip: m.yiaddr, vlan, port: to.port.name }); }
  if (f.arp && (sw.ex.dai || []).includes(vlan) && !p.x.daiTrust && !(sw.snoopB || []).some(e => e.mac === f.arp.smac && e.ip === f.arp.sip)) { if (sw.net.time - (p.daiT || -9) > 1) { p.daiT = sw.net.time; syslog(sw, `%SW_DAI-4-DHCP_SNOOPING_DENY: 1 Invalid ARPs (${f.arp.op === 'req' ? 'Req' : 'Res'}) on ${shortIf(p.name)}, vlan ${vlan}.([${f.arp.smac}/${f.arp.sip}/${f.arp.tmac}/${f.arp.tip}])`); } return false; }
  return true;
}

// ---------------- HSRP ----------------
export const vmac = (g, v2) => v2 ? '0000.0c9f.f' + Number(g).toString(16).padStart(3, '0') : '0000.0c07.ac' + Number(g).toString(16).padStart(2, '0');
const l3Ifs = d => [...d.ifaces.values(), ...(d.subifs ? d.subifs.values() : []), ...(d.svis ? d.svis.values() : []), ...(d.virt ? d.virt.values() : [])];
export const hsrpPrio = (d, i, g) => { const c = i.x.hsrp[g]; let p = c.prio ?? 100; for (const t of c.track || []) { const k = d.iface(t.n) || (d.svis && [...d.svis.values()].find(s => s.name === t.n)); if (!k || !d.l3Up(k)) p -= t.dec; } return p; };
export const hsrpActive = (i, ip) => { for (const [g, c] of Object.entries((i.x && i.x.hsrp) || {})) if (c.ip && i.hs && i.hs[g] === 'Active' && (ip == null || c.ip === ip)) return { g, ip: c.ip, mac: vmac(g, i.x.hsrpV2) }; return null; };
export const ownsMac = (i, mac) => { if (mac === i.mac) return true; for (const [g, c] of Object.entries((i.x && i.x.hsrp) || {})) if (c.ip && i.hs && i.hs[g] === 'Active' && vmac(g, i.x.hsrpV2) === mac) return true; return false; };
function hsrpTick(net) {
  const G = new Map();
  for (const d of net.devices) if (isL3(d)) for (const i of l3Ifs(d)) for (const [g, c] of Object.entries(i.x.hsrp || {})) {
    i.hs = i.hs || {}; if (!isOn(d) || !i.ip || !d.l3Up(i) || !c.ip || !sameNet(i.ip, c.ip, i.mask)) { i.hs[g] = 'Init'; continue; }
    const k = g + '|' + c.ip + '|' + i.mask; (G.get(k) || G.set(k, []).get(k)).push({ d, i, g, c, p: hsrpPrio(d, i, g) });
  }
  for (const L of G.values()) {
    L.sort((a, b) => b.p - a.p || ip2n(b.i.ip) - ip2n(a.i.ip));
    const cur = L.find(x => x.i.hs[x.g] === 'Active'); let act = cur || L[0];
    if (cur && L[0] !== cur && L[0].p > cur.p && L[0].c.preempt) act = L[0];
    const rest = L.filter(x => x !== act);
    const set = (x, s) => { const o = x.i.hs[x.g]; if (o === s) return; x.i.hs[x.g] = s; syslog(x.d, `%HSRP-5-STATECHANGE: ${x.i.name} Grp ${x.g} state ${o && o !== 'Init' ? o : 'Speak'} -> ${s}`); if (s === 'Active') { const m = vmac(x.g, x.i.x.hsrpV2); sendFrame(x.d, x.i, { src: m, dst: 'ffff.ffff.ffff', arp: { op: 'req', sip: x.c.ip, smac: m, tip: x.c.ip, tmac: '0000.0000.0000' } }); } };
    rest.forEach((x, k) => set(x, k ? 'Listen' : 'Standby')); set(act, 'Active');
  }
}

// ---------------- VTP ----------------
export const vtpOf = d => d.ex.vtp || (d.ex.vtp = { mode: 'server', domain: '', pw: '', rev: 0, ver: 1 });
export function vtpBump(d) { const v = vtpOf(d); if (v.mode === 'server' && v.domain) v.rev++; }
function vtpTick(net) {
  const S = net.devices.filter(d => managed(d) && isOn(d)); if (S.length < 2 || !S.some(d => d.ex.vtp && d.ex.vtp.domain)) return;
  for (const a of S) {
    const A = vtpOf(a); if (!A.domain || A.mode === 'transparent') continue;
    const seen = new Set([a]), q = [a];
    while (q.length) {
      const u = q.shift();
      for (const p of u.ifaces.values()) {
        if (!p.link || !net.linkUp(p.link) || !trunking(p)) continue; const r = peerPort(p); if (!managed(r.dev) || seen.has(r.dev) || !trunking(r)) continue; seen.add(r.dev); q.push(r.dev);
        const B = vtpOf(r.dev); if (B.mode === 'transparent') continue;
        if (!B.domain) { B.domain = A.domain; syslog(r.dev, `%SW_VLAN-6-VTP_DOMAIN_NAME_CHG: VTP domain name changed to ${A.domain}.`); }
        if (B.domain === A.domain && B.pw === A.pw && A.rev > B.rev) { r.dev.vlans = new Map(a.vlans); B.rev = A.rev; net.emit('topo'); }
      }
    }
  }
}

// ---------------- vaqt bo'yicha ishlar (engine.tick dan har 0.4 s) ----------------
export function controlTick(net) {
  hsrpTick(net); vtpTick(net);
  for (const d of net.devices) {
    if (!managed(d) || !isOn(d)) continue; const g = d.ex.stp || {}, rec = d.ex.errRec || {}, age = (d.ex.age ?? 300);
    if (age > 0 && d.macTable.length) d.macTable = d.macTable.filter(e => net.time - (e.t ?? net.time) < age);
    for (const p of d.ifaces.values()) {
      if (p.errdis && (rec.all || (rec.causes || []).includes(p.errdis)) && net.time - p.errT > (rec.int || 300)) { syslog(d, `%PM-4-ERR_RECOVER: Attempting to recover from ${p.errdis} err-disable state on ${shortIf(p.name)}`); errRecover(p); }
      if (!p.link || !net.linkUp(p.link)) { if (p.psDyn && p.psDyn.length) p.psDyn = []; continue; }
      const c = p.x.ps; if (c && c.age && p.psDyn) p.psDyn = p.psDyn.filter(e => net.time - (c.ageT === 'inactivity' ? e.last : e.t) < c.age * 60);
      const guard = p.x.bpdu === 'enable' || (p.x.bpdu !== 'disable' && g.guardDef && isEdge(p));
      if (guard && !p.routed) { const s = stp(net, trunking(p) ? p.nativeVlan : p.accessVlan).port.get((bundleOf(p) || { lead: p }).lead); if (s && !s.edge) { syslog(d, `%SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on port ${p.name} with BPDU Guard enabled. Disabling port.`); errDisable(p, 'bpduguard'); } }
    }
  }
}
export const isEdge = p => p.x.pfast === true || (p.x.pfast !== false && !!(p.dev.ex.stp && p.dev.ex.stp.fastDef) && !trunking(p));
export { validMask };
