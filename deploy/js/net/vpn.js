// IPsec: site-to-site (crypto map, GRE tunnel protection, ASA) va masofaviy foydalanuvchi (Desktop → VPN).
// Sozlama d.ex.blk dagi "crypto …" bloklaridan o'qiladi. Muzokara haqiqiy ISAKMP paketlari bilan o'tadi (UDP 500), trafik ESP ichida yuradi.
// Ikki tomonda siyosat, kalit, transform-set, peer yoki ACL mos kelmasa tunnel ko'tarilmaydi va sababi show crypto isakmp sa da ko'rinadi.
import { sendIp, localRx, aclMatch, aclOk, route, n2ip, ip2n, tunSrc, nic } from './engine.js';
import { syslog } from './control.js';

const blk = (d, re) => Object.entries(d.ex.blk || {}).map(([h, B]) => [h.match(re), B.map(s => s.trim())]).filter(x => x[0]);
const val = (B, k) => { const s = B.find(x => x.startsWith(k + ' ')); return s ? s.slice(k.length + 1).trim() : ''; };
// ---------------- sozlamani o'qish ----------------
export function policies(d) {
  return blk(d, /^crypto (?:isakmp|ikev1) policy (\d+)$/).map(([m, B]) => { const e = (val(B, 'encryption') || 'des').replace(/^aes-(\d+)$/, 'aes $1'), g = val(B, 'group'); return { n: +m[1], enc: e === 'aes 128' ? 'aes' : e, hash: val(B, 'hash') || 'sha', auth: /^pre/.test(val(B, 'authentication')) ? 'pre-share' : val(B, 'authentication') || 'rsa-sig', group: g || (d.fw ? '2' : '1'), life: val(B, 'lifetime') || '86400' }; }).sort((a, b) => a.n - b.n);
}
export const transforms = d => Object.fromEntries(blk(d, /^crypto ipsec (?:ikev1 )?transform-set (\S+) (.+)$/).map(([m, B]) => [m[1], { algs: m[2].trim().split(/\s+/).join(' '), mode: /transport/.test(val(B, 'mode')) ? 'transport' : 'tunnel' }]));
export function cryptoMap(d, name) {
  return blk(d, /^crypto map (\S+) (\d+)(?: ipsec-isakmp(?: dynamic (\S+))?)?$/).filter(([m]) => m[1] === name).map(([m, B]) => ({ seq: +m[2], dyn: m[3], peer: val(B, 'set peer'), ts: (val(B, 'set transform-set') || val(B, 'set ikev1 transform-set')).split(/\s+/).filter(Boolean), acl: val(B, 'match address'), pfs: val(B, 'set pfs') })).sort((a, b) => a.seq - b.seq);
}
const dynMap = (d, name) => blk(d, /^crypto dynamic-map (\S+) (\d+)$/).filter(([m]) => m[1] === name).map(([, B]) => ({ ts: (val(B, 'set transform-set') || val(B, 'set ikev1 transform-set')).split(/\s+/).filter(Boolean) }));
const profile = (d, name) => { const b = blk(d, /^crypto ipsec profile (\S+)$/).find(([m]) => m[1] === name); return b ? { ts: val(b[1], 'set transform-set').split(/\s+/).filter(Boolean), pfs: val(b[1], 'set pfs') } : null; };
export const keyFor = (d, ip) => { const K = d.ex.ikeKeys || {}; return K[ip] ?? K['0.0.0.0'] ?? null; };
const aces = (d, n) => ((d.acls || {})[n] || []).filter(e => e.act);
const pid = e => [e.proto || 'ip', e.src.ip, e.src.wild, e.dst ? e.dst.ip : '0.0.0.0', e.dst ? e.dst.wild : '255.255.255.255'];
const ids = (d, acl, mir) => aces(d, acl).filter(e => e.act === 'permit').map(pid).map(([p, a, b, c, e]) => (mir ? [p, c, e, a, b] : [p, a, b, c, e]).join(' ')).sort();
const tsOf = (d, names) => { const T = transforms(d); return names.filter(n => T[n]).map(n => T[n].algs + '|' + T[n].mode); };
// tunnel himoyasi (tunnel protection ipsec profile) bo'lgan GRE interfeys
const protTun = (d, src, dst) => [...d.virt.values()].find(v => v.vk === 'tun' && v.x.tprot && v.x.tdst === dst && tunSrc(d, v) === src);
// paketga qaysi yozuv tegishli: { peer, ts, acl, pfs, key }
function want(d, ifc, p) {
  if (p.gre) { const t = protTun(d, p.src, p.dst); if (t) { const f = profile(d, t.x.tprot) || { ts: [] }; return { peer: p.dst, ts: f.ts, pfs: f.pfs, tun: t.name, me: p.src }; } }
  const n = (ifc.base || ifc).x.cmap; if (!n) return null;
  for (const e of cryptoMap(d, n)) { if (e.dyn || !e.peer || !e.acl) continue; const m = aces(d, e.acl).find(a => aclMatch(a, p)); if (m) return m.act === 'permit' ? { ...e, me: ifc.ip } : null; }
  return null;
}
const SA = d => d.sa || (d.sa = new Map()), sig = (d, w) => JSON.stringify([w.ts, w.acl && ids(d, w.acl), tsOf(d, w.ts), policies(d), keyFor(d, w.peer), w.pfs || '']);
const isa = (d, dst, msg, src) => sendIp(d, { src: src || '', dst, ttl: 255, app: 'isakmp', msg });
let spi = 0x1a2b3c00;

// ---------------- chiqish: shifrlash kerakmi ----------------
// undefined — oddiy yo'l; true / false — paket shu yerda hal qilindi
export function cryptoOut(d, ifc, p) {
  if (p.esp || p.app === 'isakmp') return undefined;
  const cl = d.raCl && d.raCl.get(p.dst); if (cl) { cl.enc++; return sendIp(d, { src: '', dst: cl.peer, ttl: 255, esp: { in: p, spi: cl.spi, ra: true } }); }
  const w = want(d, ifc, p); if (!w) return undefined;
  const s = SA(d).get(w.peer), g = sig(d, w);
  if (s && s.st === 'up' && s.sig === g) { s.enc++; s.last = d.net.time; return sendIp(d, { src: w.me, dst: w.peer, ttl: 255, esp: { in: p, spi: s.spi } }); }
  if (s && s.st === 'neg' && d.net.time - s.t < (d.net.mode === 'sim' ? 20 : 1.5)) return true;        // muzokara ketmoqda — birinchi paket tushib qoladi
  const ph = policies(d), k = keyFor(d, w.peer), why = !ph.length ? 'nopolicy' : k == null ? 'nokey' : !tsOf(d, w.ts).length ? 'nots' : 'timeout';
  SA(d).set(w.peer, { st: 'neg', t: d.net.time, spi: ++spi, enc: 0, dec: 0, why, w, sig: g, n: (s ? s.n || 0 : 0) + 1 });
  if (why === 'timeout') isa(d, w.peer, { op: 'mm', pol: ph.map(x => ({ enc: x.enc, hash: x.hash, auth: x.auth, group: x.group })), key: k }, w.me); return true;
}
const matchPol = (d, L) => { for (const a of policies(d)) { const b = (L || []).find(b => b.enc === a.enc && b.hash === a.hash && b.auth === a.auth && b.group === a.group); if (b) return a; } return null; };

// ---------------- ISAKMP (UDP 500) ----------------
export function isakmpRx(d, ifc, p) {
  const m = p.msg, from = p.src, S = SA(d), s = S.get(from), back = x => isa(d, from, { ...x, srv: true }, p.dst);
  if (m.op === 'ra') return raServe(d, p); if (m.op === 'raok' || m.op === 'rano') { const v = d.vpnc; if (v && v.srv === from && v.cb) { const cb = v.cb; v.cb = null; if (m.op === 'raok') Object.assign(v, { st: 'up', ip: m.ip, spi: m.spi }); else { v.st = 'off'; v.err = m.why; } cb(m); d.net.emit('vpn', d); } return; }
  if (m.op === 'del') { if (s) S.delete(from); if (d.raCl) for (const [ip, c] of d.raCl) if (c.peer === from) d.raCl.delete(ip); if (d.vpnc && d.vpnc.srv === from) { d.vpnc = null; d.net.emit('vpn', d); } return; }
  const entries = [...[...d.ifaces.values(), ...(d.subifs || new Map()).values(), ...(d.svis || new Map()).values()].filter(i => i.x.cmap && i.ip === p.dst).flatMap(i => cryptoMap(d, i.x.cmap).filter(e => !e.dyn && e.peer === from)), ...[...d.virt.values()].filter(v => v.x.tprot && v.x.tdst === from && tunSrc(d, v) === p.dst).map(v => ({ peer: from, tun: v.name, ...(profile(d, v.x.tprot) || { ts: [] }) }))];
  if (m.op === 'mm') {                                              // 1-bosqich: siyosat va umumiy kalit
    if (!entries.length) return; const a = matchPol(d, m.pol), k = keyFor(d, from), why = !a ? 'policy' : a.auth !== 'pre-share' ? 'auth' : k == null || k !== m.key ? 'key' : '';
    if (why) { S.set(from, { st: 'fail', t: d.net.time, why, enc: 0, dec: 0, w: entries[0] }); syslog(d, why === 'key' ? `%CRYPTO-4-IKMP_BAD_MESSAGE: IKE message from ${from} failed its sanity check or is malformed` : `%CRYPTO-6-IKMP_MODE_FAILURE: Processing of Main mode failed with peer at ${from}`); }
    return back({ op: 'mmr', why });
  }
  if (m.op === 'mmr') { if (!s || s.st !== 'neg') return; if (m.why) { s.st = 'fail'; s.why = m.why; return; } s.ph1 = true; return isa(d, from, { op: 'qm', ts: tsOf(d, s.w.ts), id: s.w.acl ? ids(d, s.w.acl) : 'tun', pfs: s.w.pfs || '', spi: s.spi }, p.dst); }
  if (m.op === 'qm') {                                              // 2-bosqich: transform-set va himoyalanadigan trafik
    const good = entries.map(e => ({ e, ts: tsOf(d, e.ts).some(t => m.ts.includes(t)), id: m.id === 'tun' ? !!e.tun : !!e.acl && ids(d, e.acl, true).some(x => m.id.includes(x)), pfs: (e.pfs || '') === m.pfs })), ok = good.find(g => g.ts && g.id && g.pfs), g0 = good[0] || {};
    const why = ok ? '' : !good.some(g => g.ts) ? 'ts' : !good.some(g => g.id) ? 'acl' : 'pfs';
    if (ok) S.set(from, { st: 'up', t: d.net.time, last: d.net.time, spi: m.spi, enc: 0, dec: 0, ph1: true, w: { ...ok.e, me: p.dst }, sig: sig(d, ok.e) }); else S.set(from, { st: 'fail', ph1: true, t: d.net.time, why, enc: 0, dec: 0, w: g0.e || {} });
    d.net.emit('vpn', d); return back({ op: 'qmr', why });
  }
  if (m.op === 'qmr' && s) { if (m.why) { s.st = 'fail'; s.why = m.why; } else { s.st = 'up'; s.why = ''; s.last = d.net.time; } d.net.emit('vpn', d); }
}

// ---------------- kirish: ESP ni ochish ----------------
export function espRx(d, ifc, p) {
  const q = p.esp.in;
  if (d.vpnc && d.vpnc.st === 'up' && d.vpnc.srv === p.src) { d.vpnc.rx = (d.vpnc.rx || 0) + 1; if (q.dst === d.vpnc.ip) localRx(d, ifc, q); return; }
  const c = p.esp.ra && d.raCl && d.raCl.get(q.src), s = c && c.peer === p.src ? c : SA(d).get(p.src);
  if (!s || (!c && s.st !== 'up') || s.spi !== p.esp.spi) return isa(d, p.src, { op: 'del' }, p.dst);
  s.dec++; s.last = d.net.time; if (q.gre || d.ownsIp(q.dst)) return localRx(d, ifc, { ...q, dec: true }); if (q.ttl <= 1) return;
  const r = route(d, q.dst), x = { ...q, ttl: q.ttl - 1 }; if (!r || !r.ifc || (!d.fw && !aclOk(d, r.ifc, x, 'out'))) return; sendIp(d, x, true);
}
// crypto map ACL iga mos trafik ochiq holda kelsa — tashlanadi (haqiqiy IOS kabi)
export const clearText = (d, ifc, p) => !p.esp && p.app !== 'isakmp' && !!(ifc.x && ifc.x.cmap) && cryptoMap(d, ifc.x.cmap).some(e => !e.dyn && e.acl && e.peer && aces(d, e.acl).some(a => a.act === 'permit' && a.dst && aclMatch({ ...a, src: a.dst, dst: a.src, sop: a.dop, dop: a.sop }, p)));

// ---------------- masofaviy foydalanuvchi (VPN client) ----------------
const raCfg = d => { const i = [...d.ifaces.values(), ...(d.subifs || new Map()).values(), ...(d.svis || new Map()).values()].find(i => i.x.cmap && cryptoMap(d, i.x.cmap).some(e => e.dyn)); return i ? { i, e: cryptoMap(d, i.x.cmap).find(e => e.dyn), opt: (d.ex.cmOpt || {})[i.x.cmap] || {} } : null; };
function raServe(d, p) {
  const m = p.msg, no = why => isa(d, p.src, { op: 'rano', why, srv: true }, p.dst), R = raCfg(d); if (!R || R.i.ip !== p.dst) return;
  const G = blk(d, /^crypto isakmp client configuration group (\S+)$/).find(([g]) => g[1] === m.group); if (!G || val(G[1], 'key') !== m.key) return no('group');
  if (!policies(d).some(x => x.auth === 'pre-share')) return no('policy'); if (!tsOf(d, (dynMap(d, R.e.dyn)[0] || { ts: [] }).ts).length) return no('ts');
  const U = d.users || {}; if (R.opt.auth !== undefined && (U[m.user] == null || U[m.user] !== m.pass)) return no('user');
  const pl = (d.ex.ipPools || {})[val(G[1], 'pool')]; if (!pl) return no('pool'); const C = d.raCl || (d.raCl = new Map()); for (const [ip, c] of C) if (c.peer === p.src) C.delete(ip);
  let ip = ''; for (let n = ip2n(pl.a); n <= ip2n(pl.b || pl.a); n++) if (!C.has(n2ip(n))) { ip = n2ip(n); break; } if (!ip) return no('pool');
  const id = ++spi; C.set(ip, { peer: p.src, spi: id, user: m.user, enc: 0, dec: 0, t: d.net.time }); isa(d, p.src, { op: 'raok', ip, spi: id, dns: val(G[1], 'dns'), srv: true }, p.dst); d.net.emit('vpn', d);
}
export function vpnConnect(d, o, cb) {
  d.vpnc = { st: 'neg', srv: o.host, user: o.user, cb }; const me = d.vpnc;
  const fail = why => { if (d.vpnc === me && me.cb) { me.cb = null; d.vpnc = null; cb({ op: 'rano', why }); } };
  if (!isa(d, o.host, { op: 'ra', group: o.group, key: o.key, user: o.user, pass: o.pass })) return fail('noroute'); d.net.schedule(d.net.mode === 'sim' ? 24 : 3, () => fail('timeout'));
}
export function vpnClose(d) { if (d.vpnc && d.vpnc.srv) isa(d, d.vpnc.srv, { op: 'del' }); d.vpnc = null; d.net.emit('vpn', d); }
// kompyuterda VPN ulangan bo'lsa hamma trafik serverga shifrlanib ketadi
export function clientOut(d, p) { const v = d.vpnc; if (!v || v.st !== 'up' || p.esp || p.app === 'isakmp' || p.dst === v.srv || p.dst === (nic(d) || {}).ip || p.dst === v.ip || p.dst === '127.0.0.1') return undefined; v.tx = (v.tx || 0) + 1; return sendIp(d, { src: '', dst: v.srv, ttl: 128, esp: { in: { ...p, src: v.ip }, spi: v.spi, ra: true } }); }
export const isVpnClient = (d, ip) => !!(d.raCl && d.raCl.has(ip));
export const WHY = { nopolicy: ["crypto isakmp policy yozilmagan", 'no crypto isakmp policy', 'не задана crypto isakmp policy'], nokey: ["Bu peer uchun kalit yo'q: crypto isakmp key KALIT address IP", 'No key for this peer: crypto isakmp key KEY address IP', 'Нет ключа для этого peer: crypto isakmp key КЛЮЧ address IP'], nots: ['transform-set topilmadi: crypto map ichida set transform-set NOM', 'No transform-set: in the crypto map use set transform-set NAME', 'Нет transform-set: в crypto map укажите set transform-set ИМЯ'], timeout: ["Qarshi tomon javob bermadi: peer IP ga ping boradimi, u tomonda interfeysga crypto map qo'yilganmi va set peer shu routerni ko'rsatadimi?", 'No answer from the peer: does it answer ping, is a crypto map applied on its interface, and does its set peer point here?', 'Нет ответа от peer: отвечает ли он на ping, применён ли crypto map на его интерфейсе и указывает ли set peer сюда?'], policy: ['1-bosqich: isakmp policy mos emas (encryption, hash, authentication, group ikki tomonda bir xil bo\'lsin)', 'Phase 1: isakmp policies differ (encryption, hash, authentication, group must match)', 'Фаза 1: политики isakmp не совпадают (encryption, hash, authentication, group)'], auth: ['1-bosqich: authentication pre-share yozilmagan', 'Phase 1: authentication pre-share is missing', 'Фаза 1: не задано authentication pre-share'], key: ['1-bosqich: kalitlar har xil (crypto isakmp key)', 'Phase 1: the keys differ (crypto isakmp key)', 'Фаза 1: ключи не совпадают (crypto isakmp key)'], ts: ['2-bosqich: transform-set ikki tomonda har xil', 'Phase 2: the transform-sets differ', 'Фаза 2: transform-set не совпадают'], acl: ["2-bosqich: crypto ACL lar ko'zgudagidek emas (manba va qabul qiluvchi o'rin almashgan bo'lsin)", 'Phase 2: the crypto ACLs are not mirror images (swap source and destination)', 'Фаза 2: crypto ACL не зеркальны (поменяйте источник и назначение)'], pfs: ['2-bosqich: set pfs ikki tomonda har xil', 'Phase 2: set pfs differs', 'Фаза 2: set pfs не совпадает'] };
export const VPNERR = { group: "Guruh nomi yoki kaliti noto'g'ri", user: "Login yoki parol noto'g'ri", pool: 'Serverda manzil hovuzi (ip local pool) sozlanmagan', policy: "Serverda ISAKMP siyosati yo'q", ts: "Serverda transform-set yo'q", noroute: "Serverga yo'l yo'q", timeout: 'Server javob bermadi' };
export const clearSa = d => { for (const ip of SA(d).keys()) isa(d, ip, { op: 'del' }); d.sa = new Map(); d.raCl = new Map(); };
