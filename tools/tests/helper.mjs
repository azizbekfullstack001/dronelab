// Tarmoq sinovlari uchun umumiy yordamchi: topologiya qurish, CLI, ping, HTTP, masofaviy sessiya.
import { Network, port, ping, httpGet, dhcpRequest, nic, dnsQuery, installModule, MODULES } from '../../js/net/engine.js';
import { IOS, openRemote } from '../../js/net/ios.js';
import { SKU } from '../../js/net/catalog.js';

export const S = { net: null }, fails = []; export let passed = 0;
const only = process.argv[2];
export function T(name, fn) {
  if (only && !name.toLowerCase().includes(only.toLowerCase())) return;
  S.net = new Network(); const ck = (what, v) => { if (v) passed++; else fails.push(`${name}: ${what}`); };
  try { fn(ck); } catch (e) { fails.push(`${name}: XATO ${e.stack.split('\n').slice(0, 4).join(' | ')}`); }
}
export const D = n => S.net.byName(n);
export function dev(n, sku) { const d = S.net.add(SKU[sku].type, 0, 0, n, sku); if (d.type === 'router' || d.type === 'switch') d.hostname = n; return d; }
const FULL = { f: 'FastEthernet', g: 'GigabitEthernet', s: 'Serial', e: 'Ethernet' };
export const pt = (n, p) => p === undefined ? nic(D(n)) : port(D(n), /^[fgse]\d/.test(p) ? FULL[p[0]] + p.slice(1) : p);
export const wire = (a, ap, b, bp, cable) => { const A = pt(a, ap), B = pt(b, bp); if (!A || !B) throw new Error(`port yo'q: ${a} ${ap} / ${b} ${bp}`); return S.net.connect(A, B, cable || S.net.correctCable(A, B)); };
export const pc = (n, ip, gw, mask = '255.255.255.0', sku = 'PC') => { const d = dev(n, sku); Object.assign(nic(d), { ip: ip || '', mask: ip ? mask : '' }); d.gateway = gw || ''; return d; };
export const cli = n => { const d = D(n); if (!d.cli) { d.cli = new IOS(d, t => { d._o = (d._o || '') + t; }); d.cli.booted = true; } d.cli.mode = 'priv'; d.cli.ctx = null; return d.cli; };
export const conf = (n, s) => { const c = cli(n); D(n)._o = ''; c.exec('configure terminal'); for (const l of s.split(/\n|;/).map(x => x.trim()).filter(Boolean)) c.exec(l); c.mode = 'priv'; c.ctx = null; const o = D(n)._o; if (/% Invalid|Incomplete|Ambiguous|% Unrecognized/.test(o)) throw new Error(`${n}: ${o.slice(0, 400)}`); return o; };
export const show = (n, ...L) => { const c = cli(n); D(n)._o = ''; for (const l of L) c.exec(l); return D(n)._o; };
export const run = (s = 1) => { for (let k = 0; k < s * 50; k++) S.net.tick(0.02); };
export const pings = (a, ip, n = 2) => { let R = null; ping(D(a), ip, { count: n, onDone: r => { R = r; } }); for (let k = 0; k < 600 && !R; k++) S.net.tick(0.02); return R ? (R.filter(x => x.type === 'reply').length === n ? 'ok' : R[R.length - 1].type) : '?'; };
export const can = (a, ip) => pings(a, ip) === 'ok';
export const http = (a, url) => { let r; httpGet(D(a), url, b => { r = b; }); run(4); return r; };
export const dns = (a, n) => { let r; dnsQuery(D(a), n, ip => { r = ip; }); run(3); return r; };
export const dhcp = a => { D(a).dhcp = true; dhcpRequest(D(a)); run(4); return nic(D(a)).ip; };
export const mod = (n, m) => { const d = D(n), was = d.power; d.power = false; const e = installModule(d, m); d.power = was; if (e) throw new Error(`${n} ${m}: ${e}`); };
export const term = (from, ip, app, user) => { let o = '', closed = false; const r = openRemote(D(from), ip, app, user, t => { o += t; }, () => { closed = true; }); run(1); return { get o() { return o; }, get closed() { return closed; }, type(...L) { for (const l of L) { r && r.line(l); run(0.6); } return o; } }; };
export { SKU, nic, port, Network, MODULES, IOS };
export function done() { console.log(fails.length ? 'XATOLAR:\n  ' + fails.map(f => f.slice(0, 420)).join('\n  ') : 'Hammasi joyida'); console.log(`${passed} tekshiruv o'tdi, ${fails.length} ta o'tmadi`); process.exitCode = fails.length ? 1 : 0; }
