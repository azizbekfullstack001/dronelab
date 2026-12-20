// WAN: serial inkapsulyatsiya (HDLC / PPP + PAP, CHAP / Frame Relay), Cloud-PT (DSL, kabel, Frame Relay), TV signali,
// Bridge-PT (MAC o'rganadi), analog telefon → VoIP adapter bog'lanishi.
import { isOn, sameNet, ip2n, portKind } from './engine.js';
import { peerPort } from './control.js';
import { callPeer } from './access.js';

const isSerial = p => p && portKind(p) === 'serial';
export const encOf = p => p.x.encap || 'hdlc';
const isRouter = p => p && p.dev.type === 'router';

// ---------------- PPP / HDLC: liniya protokoli ----------------
const authOk = (srv, cli) => {                  // srv — tekshiruvchi tomon
  const m = srv.x.pppAuth; if (!m) return true; const U = srv.dev.users || {};
  if (m === 'chap') { const h = cli.x.chapHost || cli.dev.hostname, mine = cli.x.chapPw ?? (cli.dev.users || {})[srv.dev.hostname]; return U[h] != null && U[h] === mine; }
  return !!cli.x.papUser && U[cli.x.papUser] != null && U[cli.x.papUser] === cli.x.papPw;
};
// { ok, why } — serial liniyaning 2-qatlami ko'tarilganmi
export function lineState(p) {
  if (!isSerial(p) || !p.link) return { ok: true }; const q = peerPort(p);
  if (!isRouter(p) || !isRouter(q)) return encOf(p) === 'frame-relay' || !isRouter(q) ? (q.dev.cloud && !q.dev.cloud.auto ? frLmi(p, q) : { ok: true }) : { ok: true };
  const a = encOf(p), b = encOf(q); if (a !== b) return { ok: false, why: 'encap', a, b };
  if (a === 'ppp' && !(authOk(p, q) && authOk(q, p))) return { ok: false, why: 'auth', m: p.x.pppAuth || q.x.pppAuth };
  return { ok: true };
}
const frLmi = (p, q) => encOf(p) !== 'frame-relay' ? { ok: false, why: 'cloud' } : ((q.dev.cloud.fr || {})[q.name] || []).length ? { ok: true } : { ok: false, why: 'lmi' };
export const lineOk = p => lineState(p).ok;

// ---------------- Frame Relay ----------------
export const frPhys = i => i && (i.parent || i);
export const isFr = i => !!i && isSerial(frPhys(i)) && encOf(frPhys(i)) === 'frame-relay' && frPhys(i).dev.type === 'router';
// bulutdagi PVC ning narigi uchi: { port, dlci }
function pvcEnd(cloud, name, dlci) { for (const [a, x, b, y] of cloud.frmap || []) { if (a === name && +x === +dlci) return { port: b, dlci: +y }; if (b === name && +y === +dlci) return { port: a, dlci: +x }; } return null; }
export function frDlcis(phys) {                  // portda ko'rinadigan DLCI lar va holati
  const q = peerPort(phys); if (!q) return []; if (!q.dev.cloud) return [];
  return ((q.dev.cloud.fr || {})[q.name] || []).map(e => { const r = pvcEnd(q.dev.cloud, q.name, e.dlci), rp = r && q.dev.ifaces.get(r.port), o = rp && peerPort(rp); const up = !!(isOn(q.dev) && o && q.dev.net.linkUp(rp.link) && o.adminUp && isFr(o)); return { dlci: +e.dlci, name: e.name, state: up ? 'ACTIVE' : r ? 'INACTIVE' : 'DELETED', far: up ? { phys: o, dlci: r.dlci } : null }; });
}
export const frOwner = (phys, dlci) => [...phys.dev.subifs.values()].find(s => s.parent === phys && (s.x.dlci === dlci || (s.x.frmap || []).some(m => m.dlci === dlci))) || phys;
// { ip → dlci } xaritasi: statik va inverse-ARP
export function frMap(ifc) {
  const phys = frPhys(ifc), L = (ifc.x.frmap || []).map(m => ({ ...m, kind: 'static' })), mine = frDlcis(phys).filter(d => d.state === 'ACTIVE' && frOwner(phys, d.dlci) === ifc);
  if (!ifc.x.noInarp) for (const d of mine) { const r = frOwner(d.far.phys, d.far.dlci); if (r.ip && !L.some(m => m.ip === r.ip)) L.push({ ip: r.ip, dlci: d.dlci, kind: 'dynamic', bc: true }); }
  return L;
}
export function frDlciFor(ifc, nh) { if (ifc.x.p2p) return ifc.x.dlci || null; const m = frMap(ifc).find(x => x.ip === nh); return m ? m.dlci : null; }
export function frUp(ifc) { const phys = frPhys(ifc); if (!phys.adminUp || !phys.dev.net.linkUp(phys.link) || !lineOk(phys)) return false; if (!ifc.parent) return true; const A = frDlcis(phys).filter(d => d.state === 'ACTIVE'); return A.some(d => frOwner(phys, d.dlci) === ifc); }
export const frNet = (a, b) => a.ip && b.ip && sameNet(a.ip, b.ip, a.mask) && ip2n(a.ip) !== null;

// ---------------- Cloud-PT ----------------
export const newCloud = () => ({ prov: { Ethernet6: 'DSL' }, dsl: [], cable: [], fr: {}, frmap: [], tel: { Modem4: '555-0104', Modem5: '555-0105' } });
export function cloudRx(dev, port, f) {
  const C = dev.cloud, out = (n, g) => { const p = dev.ifaces.get(n); if (p && p.link && dev.net.linkUp(p.link)) dev.net.transmit(p, g || f); };
  if (C.auto) { for (const p of dev.ifaces.values()) if (p !== port) out(p.name); return; }             // eski saqlangan ishlar
  if (isSerial(port)) { const r = f.fr != null && pvcEnd(C, port.name, f.fr); if (r) out(r.port, { ...f, fr: r.dlci }); return; }
  if (portKind(port) === 'phone') { const c = callPeer(dev, port.name); if (c) return out(c); }
  for (const [kind, L] of [['DSL', C.dsl], ['Cable', C.cable]]) for (const [a, e] of L) if ((C.prov[e] || 'DSL') === kind) { if (port.name === a) out(e); else if (port.name === e) out(a); }
}
// televizor: koaksial daraxt bo'ylab ishlab turgan provayder (bulut) topiladimi
export function tvSignal(tv) {
  const seen = new Set([tv]), q = [...tv.ifaces.values()]; if (!isOn(tv)) return false;
  while (q.length) { const p = q.shift(), r = peerPort(p); if (!r || !tv.net.linkUp(p.link) || seen.has(r.dev)) continue; seen.add(r.dev); if (r.dev.cloud) return portKind(r) === 'coax'; if (r.dev.type === 'hub') for (const o of r.dev.ifaces.values()) if (o !== r && portKind(o) === 'coax') q.push(o); }
  return false;
}

// ---------------- Bridge-PT ----------------
export function bridgeRx(dev, port, f) {
  const L = dev.macTable, e = L.find(x => x.mac === f.src); if (e) { e.port = port; e.t = dev.net.time; } else L.push({ mac: f.src, vlan: 1, port, type: 'DYNAMIC', t: dev.net.time });
  const d = L.find(x => x.mac === f.dst); if (d && d.port === port) return;                              // shu tomonda — o'tkazilmaydi
  for (const p of dev.ifaces.values()) if (p !== port && p.link && dev.net.linkUp(p.link)) dev.net.transmit(p, f);
}

// ---------------- analog telefon: telefon kabeli orqali VoIP adapterni boshqaradi ----------------
export function phoneDev(d) { if (d.type === 'ipphone') return d; if (d.sku !== 'Phone') return d; const r = peerPort([...d.ifaces.values()][0]); return r && r.dev.type === 'ipphone' && r.name === 'Phone' ? r.dev : null; }
