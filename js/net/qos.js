// QoS: class-map bo'yicha ajratish, belgilash (DSCP), police, shape, LLQ (priority) va CBWFQ (bandwidth) navbatlari, mls qos trust.
// service-policy output qo'yilgan interfeysda liniya tezligi (bandwidth) hisobga olinadi: sekin liniyada navbat hosil bo'ladi, ustun trafik oldin ketadi.
import { aclMatch, l4, ifBw } from './engine.js';

export const DSCP = { default: 0, ef: 46, cs1: 8, cs2: 16, cs3: 24, cs4: 32, cs5: 40, cs6: 48, cs7: 56, ...Object.fromEntries([1, 2, 3, 4].flatMap(c => [1, 2, 3].map(d => [`af${c}${d}`, c * 8 + d * 2]))) };
const PREC = { routine: 0, priority: 1, immediate: 2, flash: 3, 'flash-override': 4, critical: 5, internet: 6, network: 7 };
export const dscpN = s => DSCP[String(s).toLowerCase()] ?? (/^\d+$/.test(s) && +s < 64 ? +s : null); export const dscpT = n => (Object.entries(DSCP).find(e => e[1] === n) || [n])[0]; const precN = s => PREC[s] ?? (/^[0-7]$/.test(s) ? +s : null);
export const size = p => (p.size || (p.icmp ? 72 : p.msg && p.msg.body != null ? Math.min(1400, 200 + String(p.msg.body).length) : p.gre || p.esp ? 60 : 80)) + 28 + (p.gre ? size(p.gre) : p.esp ? size(p.esp.in) : 0);
const SVC = { telnet: 23, ssh: 22, smtp: 25, http: 80, https: 443, secure: 443, dns: 53, ftp: 21, tftp: 69, snmp: 161, ntp: 123, syslog: 514, sccp: 2000, skinny: 2000, dhcp: 67 };
const parse = (d, re) => Object.entries(d.ex.blk || {}).map(([h, B]) => [h.match(re), B]).filter(x => x[0]);

// ---------------- sozlamani o'qish ----------------
export const classMaps = d => Object.fromEntries(parse(d, /^class-map (?:(match-any|match-all) )?(\S+)$/).map(([m, B]) => [m[2], { any: m[1] === 'match-any', rules: B.map(s => s.trim()).filter(s => s.startsWith('match ')).map(s => s.slice(6)) }]));
export function policyMap(d, name) {
  const b = parse(d, /^policy-map (\S+)$/).find(([m]) => m[1] === name); if (!b) return null; const C = []; let c = null;
  for (const raw of b[1]) { const s = raw.trim(); if (/^class /.test(s)) { c = { name: s.slice(6).trim(), act: [] }; C.push(c); } else if (c && !/^description/.test(s)) c.act.push(s); } return { name, classes: C };
}
function hit(d, r, p, inIf) {
  const w = r.replace(/^ip /, '').split(/\s+/), L = l4(p), ds = p.dscp || 0; if (w[0] === 'any') return true; if (w[0] === 'not') return !hit(d, w.slice(1).join(' '), p, inIf);
  if (w[0] === 'access-group') { const A = (d.acls || {})[w[1] === 'name' ? w[2] : w[1]] || [], e = A.find(e => e.act && aclMatch(e, p)); return !!e && e.act === 'permit'; }
  if (w[0] === 'dscp') return w.slice(1).some(x => dscpN(x) === ds); if (w[0] === 'precedence') return w.slice(1).some(x => precN(x) === ds >> 3); if (w[0] === 'input-interface') return !!inIf && inIf.name.toLowerCase() === w[1].toLowerCase();
  if (w[0] === 'protocol') return w[1] === 'ip' || (w[1] === 'icmp' ? !!p.icmp : w[1] === 'tcp' || w[1] === 'udp' ? L.proto === w[1] : p.app === w[1] || (SVC[w[1]] != null && (L.dp === SVC[w[1]] || L.sp === SVC[w[1]])));
  return false;
}
const classify = (d, P, p, inIf) => { const M = classMaps(d); for (const c of P.classes) { if (c.name === 'class-default') continue; const m = M[c.name]; if (m && m.rules.length && (m.any ? m.rules.some(r => hit(d, r, p, inIf)) : m.rules.every(r => hit(d, r, p, inIf)))) return c; } return P.classes.find(c => c.name === 'class-default') || { name: 'class-default', act: [] }; };
const num = s => { const m = String(s).match(/\d+/); return m ? +m[0] : 0; }, act = (c, k) => { const s = c.act.find(x => x === k || x.startsWith(k + ' ')); return s == null ? null : s.slice(k.length).trim(); };

// ---------------- belgilash va politsiya ----------------
const stat = (ifc, dir, c) => { const S = ifc._qs || (ifc._qs = {}), k = dir + '|' + c.name; return S[k] || (S[k] = { pk: 0, by: 0, drop: 0, conf: 0, exc: 0, mark: 0, depth: 0 }); };
function apply(d, ifc, dir, c, p) {
  const s = stat(ifc, dir, c), sz = size(p); s.pk++; s.by += sz; if (act(c, 'drop') != null) { s.drop++; return null; }
  for (const a of c.act) { const m = a.match(/^set (?:ip )?(dscp|precedence) (\S+)/); if (m) { const v = m[1] === 'dscp' ? dscpN(m[2]) : precN(m[2]) * 8; if (v != null) { p = { ...p, dscp: v }; s.mark++; } } }
  const po = act(c, 'police'); if (po != null) {
    const cir = num(po.replace(/^cir /, '')), B = Math.max(1500, +(po.match(/(?:bc |^(?:cir )?\d+ )(\d+)/) || [])[1] || cir / 32), b = s.tb || (s.tb = { n: B, t: d.net.time }); b.n = Math.min(B, b.n + (d.net.time - b.t) / scale(d) * cir / 8); b.t = d.net.time;
    if (b.n >= sz) { b.n -= sz; s.conf++; } else { s.exc++; if (!/exceed-action transmit/.test(po)) { s.drop++; return null; } }
  }
  return p;
}
const scale = d => d.net.hop() / 0.004;
export function qosIn(d, ifc, p) { const P = ifc.x.spIn && policyMap(d, ifc.x.spIn); return P ? apply(d, ifc, 'in', classify(d, P, p, ifc), p) : p; }

// ---------------- chiqish navbati: LLQ + CBWFQ, shape, tail-drop ----------------
export function qosOut(d, ifc, p, send) {
  const P = policyMap(d, ifc.x.spOut); if (!P) return send(p); const c = classify(d, P, p), q0 = apply(d, ifc, 'out', c, p); if (!q0) return true; p = q0;
  const Q = ifc._q || (ifc._q = { L: new Map(), free: 0, on: false }), s = stat(ifc, 'out', c), kbps = ifBw(ifc) * 1000, sh = act(c, 'shape'), pr = act(c, 'priority'), bw = act(c, 'bandwidth');
  const pc = (v, t) => /percent/.test(v) ? num(v) / 100 * t : num(v), key = c.name, f = Q.L.get(key) || { q: [], pr: pr != null, w: 1, v: 0, sh: 0, next: 0, s }; Q.L.set(key, f);
  f.pr = pr != null; f.w = Math.max(1, bw != null ? pc(bw, kbps) : pr != null ? pc(pr, kbps) : kbps / 10); f.sh = sh != null ? num(sh) : 0; f.lim = num(act(c, 'queue-limit') || '') || 64; f.s = s;
  if (f.q.length >= f.lim) { s.drop++; return true; } f.q.push({ p, send, sz: size(p) }); s.depth = Math.max(s.depth, f.q.length); if (!Q.on) pump(d, ifc, Q); return true;
}
function pump(d, ifc, Q) {
  const now = d.net.time, k = scale(d); if (now < Q.free - 1e-9) { Q.on = true; return d.net.schedule(Q.free - now, () => pump(d, ifc, Q)); }
  const R = [...Q.L.values()].filter(f => f.q.length), can = R.filter(f => !f.sh || f.next <= now + 1e-9); if (!R.length) { Q.on = false; return; }
  if (!can.length) { Q.on = true; return d.net.schedule(Math.max(1e-4, Math.min(...R.map(f => f.next)) - now), () => pump(d, ifc, Q)); }
  const f = can.find(x => x.pr) || can.reduce((a, b) => a.v <= b.v ? a : b), x = f.q.shift(), t = x.sz * 8 / (ifBw(ifc) * 1e6) * k; f.v += x.sz / f.w; const lo = Math.min(...can.map(a => a.v)); for (const a of Q.L.values()) if (!a.q.length && a.v < lo) a.v = lo;
  if (f.sh) f.next = Math.max(now, f.next) + x.sz * 8 / f.sh * k; Q.free = now + t; Q.on = true; x.send(x.p); d.net.schedule(Math.max(1e-6, t), () => pump(d, ifc, Q));
}

// ---------------- kommutator: mls qos ----------------
export function mlsIn(sw, port, f) { if (!sw.ex.mls || !f.ip || !f.ip.dscp || port.x.trust) return f; return { ...f, ip: { ...f.ip, dscp: 0 } }; }

// ---------------- show policy-map interface ----------------
export function showPolicy(d, ifc) {
  const o = []; for (const [dir, n, t] of [['in', ifc.x.spIn, 'input'], ['out', ifc.x.spOut, 'output']]) {
    const P = n && policyMap(d, n); if (!P) continue; o.push(` ${ifc.name}`, '', `  Service-policy ${t}: ${n}`); const M = classMaps(d), L = P.classes.some(c => c.name === 'class-default') ? P.classes : [...P.classes, { name: 'class-default', act: [] }];
    for (const c of L) {
      const s = stat(ifc, dir, c), m = M[c.name]; o.push('', `    Class-map: ${c.name} (${!m || m.any ? 'match-any' : 'match-all'})`, `      ${s.pk} packets, ${s.by} bytes`, ...(m ? m.rules : ['any']).map(r => '      Match: ' + r)); for (const a of c.act) {
        if (/^set/.test(a)) o.push('      QoS Set', '        ' + a.slice(4), `          Packets marked ${s.mark}`); else if (/^police/.test(a)) o.push('      police:', `          cir ${num(a)} bps`, `        conformed ${s.conf} packets; exceeded ${s.exc} packets`); else if (/^shape/.test(a)) o.push(`      Traffic Shaping: ${a}`);
        else if (/^priority/.test(a)) o.push(`      Priority: ${a.slice(8).trim()} kbps, strict priority`); else if (/^bandwidth/.test(a)) o.push(`      Queueing\n        ${a} kbps`); }
      if (dir === 'out') o.push(`      (max queue depth/total drops) ${s.depth}/${s.drop}`); else if (s.drop) o.push(`      (total drops) ${s.drop}`);
    }
  } return o.join('\n');
}
