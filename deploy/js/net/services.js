// Server xizmatlari: TFTP, FTP, SYSLOG, NTP, AAA (RADIUS / TACACS+), SNMP va kompyuterning IPv4 firewalli.
// Har biri paket almashadi: yo'l, ACL yoki xizmat o'chiq bo'lsa haqiqatan ishlamaydi.
import { sendIp, validIp, nic, isOn, isL3, aclMatch, shortIf } from './engine.js';
import { is6 } from './ip6.js';

const IMG = [['c1841-advipservicesk9-mz.124-15.T1.bin', 33591768], ['c2800nm-advipservicesk9-mz.124-15.T1.bin', 50938004], ['c2900-universalk9-mz.SPA.155-3.M4a.bin', 33591768], ['c2950-i6q4l2-mz.121-22.EA8.bin', 3117390], ['c2960-lanbasek9-mz.150-2.SE4.bin', 4670455], ['c3560-advipservicesk9-mz.122-46.SE.bin', 10713279], ['isr4300-universalk9.16.06.04.SPA.bin', 486899872]];
const imgs = () => IMG.map(([name, size]) => ({ name, size }));
export const newServices = () => ({ tftp: { on: true, files: imgs() }, ftp: { on: true, users: [{ u: 'cisco', p: 'cisco', perm: 'RWDNL' }], files: imgs() }, syslog: { on: true, log: [] }, ntp: { on: true, auth: false, keyId: 1, key: '', offset: 0 }, aaa: { on: false, clients: [], users: [], log: [] } });
export const newFiles = () => [{ name: 'sampleFile.txt', size: 26, text: 'This is a sample text file' }];

// ---------------- so'rov–javob ----------------
let rid = 1; const wait = new Map();
export function request(dev, ip, app, msg, cb, tmo = 3) {
  const id = 'q' + rid++; let done = false; const fin = (m, e) => { if (done) return; done = true; wait.delete(id); cb(m, e); };
  wait.set(id, m => fin(m)); if (!(validIp(ip) || is6(ip)) || !sendIp(dev, { src: '', dst: ip, ttl: 255, app, msg: { ...msg, id } })) return fin(null, 'noroute');
  dev.net.schedule(dev.net.mode === 'sim' ? tmo * 8 : tmo, () => fin(null, 'timeout'));
}
const reply = (dev, p, msg) => sendIp(dev, { src: p.dst, dst: p.src, ttl: 128, app: p.app, msg: { ...msg, id: p.msg.id, srv: true } });
const put = (L, f) => { const i = L.findIndex(x => x.name === f.name); if (i >= 0) L[i] = f; else L.push(f); };

export function svcRx(dev, ifc, p) {
  const m = p.msg, S = dev.services; if (!m) return false; if (m.srv) { const w = wait.get(m.id); if (w) w(m); return true; }
  switch (p.app) {
    case 'tftp': { if (!S || !S.tftp || !S.tftp.on) return true; if (m.op === 'wrq') { put(S.tftp.files, m.file); reply(dev, p, { ok: 1 }); } else { const f = S.tftp.files.find(x => x.name === m.name); reply(dev, p, f ? { ok: 1, file: f } : { err: 'No such file or directory' }); } dev.net.emit('svc', dev); return true; }
    case 'ftpx': { if (!S || !S.ftp || !S.ftp.on) return true; const u = S.ftp.users.find(x => x.u === m.user && x.p === m.pass); if (!u) { reply(dev, p, { err: 'Authentication failed' }); return true; } if (m.op === 'put') { if (!/W/.test(u.perm)) reply(dev, p, { err: 'Permission denied' }); else { put(S.ftp.files, m.file); reply(dev, p, { ok: 1 }); } } else { const f = S.ftp.files.find(x => x.name === m.name); reply(dev, p, f && /R/.test(u.perm) ? { ok: 1, file: f } : { err: 'File not found' }); } dev.net.emit('svc', dev); return true; }
    case 'syslog': if (S && S.syslog && S.syslog.on) { S.syslog.log.push({ t: dev.net.time, at: Date.now(), from: p.src, host: m.host, msg: m.text }); if (S.syslog.log.length > 300) S.syslog.log.shift(); dev.net.emit('svc', dev); } return true;
    case 'ntp': { const N = S && S.ntp; if (N && N.on) reply(dev, p, { off: N.offset || 0, st: 1, ...(N.auth ? { keyId: +N.keyId, key: N.key } : {}) }); else if (dev.ex.ntp && (dev.ex.ntp.master || dev.ntpS)) reply(dev, p, { off: dev.clkOff || 0, st: dev.ex.ntp.master || (dev.ntpS.st || 1) + 1 }); return true; }
    case 'radius': case 'tacacs': { const A = S && S.aaa; if (!A || !A.on) return true; const c = A.clients.find(x => x.ip === p.src && x.type === p.app); if (!c || c.secret !== m.key) { A.log.push({ at: Date.now(), ip: p.src, u: m.u, r: c ? 'kalit mos emas' : "mijoz ro'yxatda yo'q" }); return true; } const ok = A.users.some(x => x.u === m.u && x.p === m.p); A.log.push({ at: Date.now(), ip: p.src, u: m.u, r: ok ? 'Passed' : 'Failed' }); reply(dev, p, { ok: ok ? 1 : 0 }); dev.net.emit('svc', dev); return true; }
    case 'snmp': { const C = (dev.ex && dev.ex.snmp) || []; const c = C.find(x => x.name === m.com); if (!c) return true; reply(dev, p, m.set ? (c.rw ? snmpSet(dev, m) : { err: 'noAccess (RO community)' }) : snmpGet(dev, m.oid)); return true; }
  }
  return false;
}

// ---------------- SNMP ----------------
const ifs = d => [...d.ifaces.values()];
export const OIDS = [['1.3.6.1.2.1.1.1.0', 'sysDescr'], ['1.3.6.1.2.1.1.3.0', 'sysUpTime'], ['1.3.6.1.2.1.1.4.0', 'sysContact'], ['1.3.6.1.2.1.1.5.0', 'sysName'], ['1.3.6.1.2.1.1.6.0', 'sysLocation'], ['1.3.6.1.2.1.2.1.0', 'ifNumber'], ['1.3.6.1.2.1.2.2.1.2', 'ifDescr'], ['1.3.6.1.2.1.2.2.1.6', 'ifPhysAddress'], ['1.3.6.1.2.1.2.2.1.7', 'ifAdminStatus'], ['1.3.6.1.2.1.2.2.1.8', 'ifOperStatus'], ['1.3.6.1.2.1.4.20.1.1', 'ipAdEntAddr'], ['1.3.6.1.2.1.4.21.1.1', 'ipRouteDest']];
function snmpGet(d, oid) {
  const n = (OIDS.find(o => o[0] === oid || o[1] === oid) || [])[1], L = (f, A = ifs(d)) => ({ rows: A.map((x, i) => [i + 1, f(x)]) });
  switch (n) {
    case 'sysDescr': return { rows: [[0, `Cisco IOS Software, ${d.model}`]] }; case 'sysUpTime': return { rows: [[0, `${Math.floor(d.net.time)} s`]] }; case 'sysContact': return { rows: [[0, d.ex.snmpContact || '']] }; case 'sysName': return { rows: [[0, d.hostname]] }; case 'sysLocation': return { rows: [[0, d.ex.snmpLoc || '']] };
    case 'ifNumber': return { rows: [[0, String(ifs(d).length)]] }; case 'ifDescr': return L(i => i.name); case 'ifPhysAddress': return L(i => i.mac); case 'ifAdminStatus': return L(i => i.adminUp ? 'up(1)' : 'down(2)'); case 'ifOperStatus': return L(i => d.net.linkUp(i.link) ? 'up(1)' : 'down(2)');
    case 'ipAdEntAddr': return L(i => `${i.ip} / ${i.mask} (${shortIf(i.name)})`, d.l3()); case 'ipRouteDest': return L(r => `${r.net} → ${r.nh || r.ifname}`, d.routes || []);
  }
  return { err: 'noSuchName' };
}
function snmpSet(d, m) { const n = (OIDS.find(o => o[0] === m.oid || o[1] === m.oid) || [])[1]; if (n === 'sysName') d.hostname = m.set; else if (n === 'sysContact') d.ex.snmpContact = m.set; else if (n === 'sysLocation') d.ex.snmpLoc = m.set; else return { err: 'notWritable' }; d.net.emit('topo'); return { rows: [[0, m.set]] }; }

// ---------------- SYSLOG mijoz ----------------
export function toSyslog(dev, text) { if (dev._sl || dev.ex.logOff) return; for (const ip of dev.ex.logHost || []) dev.net.schedule(0.05, () => { if (!isOn(dev)) return; dev._sl = true; try { sendIp(dev, { src: '', dst: ip, ttl: 255, app: 'syslog', msg: { host: dev.hostname, text: text.trim() } }); } finally { dev._sl = false; } }); }

// ---------------- NTP mijoz ----------------
export function svcTick(net) {
  for (const d of net.devices) {
    const N = d.ex.ntp; if (!N || !isOn(d)) continue; if (d.ntpS && net.time - d.ntpS.t > 20) d.ntpS = null; if (!(N.servers || []).length) { d.ntpS = null; continue; } if (net.time - (d.ntpT ?? -99) < 3) continue; d.ntpT = net.time;
    for (const s of N.servers) request(d, s.ip, 'ntp', {}, m => { if (!m || !d.ex.ntp) return; if (d.ex.ntp.auth) { const k = s.key, good = k != null && (d.ex.ntp.trusted || []).includes(+k) && m.keyId === +k && (d.ex.ntp.keys || {})[k] === m.key; if (!good) { if (d.ntpS && d.ntpS.ip === s.ip) d.ntpS = null; return; } } if (d.ntpS && d.ntpS.ip !== s.ip && d.ntpS.st <= m.st) return; d.ntpS = { ip: s.ip, t: net.time, st: m.st }; d.clkOff = m.off; }, 2);
  }
}

// ---------------- AAA mijoz ----------------
// methods: ['radius', 'tacacs', 'local', 'none'] — server javob bermasagina keyingisiga o'tiladi
export function aaaCheck(dev, methods, u, p, cb) {
  const M = [...methods], next = () => {
    const m = M.shift(); if (!m) return cb(false); if (m === 'none') return cb(true); if (m === 'local') { const U = dev.users || {}; return cb(U[u] != null && U[u] === p); } if (m === 'enable') return cb(p === dev.enableSecret);
    const L = [...((dev.ex.aaaSrv || {})[m] || [])], one = () => { const s = L.shift(); if (!s) return next(); request(dev, s.ip, m, { u, p, key: s.key || '' }, r => r ? cb(!!r.ok) : one(), 2); }; one();
  }; next();
}

// ---------------- FTP sessiyasi (server tomoni) ----------------
export class FtpShell {
  constructor(dev, out, cliDev) { Object.assign(this, { dev, out, c: cliDev, st: 'user', u: null }); out(`Connected to ${dev.name}\n220- Welcome to PT Ftp server\n`); }
  get pw() { return this.st === 'pass'; } prompt() { return this.st === 'user' ? 'Username:' : this.st === 'pass' ? 'Password:' : 'ftp>'; }
  exec(line) {
    const F = this.dev.services.ftp, o = t => this.out(t + '\n'), a = line.trim().split(/\s+/), c = a[0].toLowerCase(), L = this.c.files || (this.c.files = newFiles());
    if (!F.on) { o('421- Service not available'); return this.onClose(); }
    if (this.st === 'user') { this.n = line.trim(); this.st = 'pass'; return o('331- Username ok, need password'); }
    if (this.st === 'pass') { this.u = F.users.find(x => x.u === this.n && x.p === line); if (!this.u) { o('530- Login incorrect'); return this.onClose(); } this.st = 'in'; return o('230- Logged in\n(passive mode On)'); }
    const can = x => this.u.perm.includes(x) || (o('550- Permission denied'), false);
    if (!a[0]) return; if (c === 'quit' || c === 'bye') { o('221- Service closing control connection.'); return this.onClose(); }
    if (c === 'dir' || c === 'ls') { if (can('L')) o('Listing /ftp directory from ' + this.dev.name + ':\n' + F.files.map((f, i) => `${String(i).padEnd(4)}: ${f.name.padEnd(54)}${f.size}`).join('\n')); return; }
    if (c === 'put') { if (!can('W')) return; const f = L.find(x => x.name === a[1]); if (!f) return o(`%Error ftp://${this.dev.name}/${a[1] || ''} (No such file on the PC. Type dir on the PC)`); put(F.files, { ...f }); this.dev.net.emit('svc', this.dev); return o(`\nWriting file ${f.name} to ${this.dev.name}:\nFile transfer in progress...\n\n[Transfer complete - ${f.size} bytes]`); }
    if (c === 'get') { if (!can('R')) return; const f = F.files.find(x => x.name === a[1]); if (!f) return o(`%Error opening ftp://${this.dev.name}/${a[1] || ''} (No such file or directory)`); put(L, { ...f }); return o(`\nReading file ${f.name} from ${this.dev.name}:\nFile transfer in progress...\n\n[Transfer complete - ${f.size} bytes]`); }
    if (c === 'delete') { if (!can('D')) return; const n = F.files.length; F.files = F.files.filter(x => x.name !== a[1]); return o(n === F.files.length ? '550- File not found' : `\nDeleting file ${a[1]}\n[Deleted file ${a[1]} successfully]`); }
    if (c === 'rename') { if (!can('N')) return; const f = F.files.find(x => x.name === a[1]); if (!f || !a[2]) return o('550- File not found'); f.name = a[2]; return o('[Renamed file successfully]'); }
    if (c === 'pwd') return o('/ftp is current working directory.'); if (c === 'cd' || c === 'passive') return; if (c === 'help' || c === '?') return o('?  cd  delete  dir  get  help  passive  put  pwd  quit  rename'); o('Invalid or non supported command.');
  }
}

// ---------------- kompyuter firewalli (IPv4): kiruvchi paketlar, birinchi mos qoida ----------------
export function hostFw(dev, p) { const F = dev.ex.fw4; if (!F || !F.on) return true; const m = p.msg || {}; if ((p.icmp && p.icmp.type !== 'echo') || m.srv || m.body != null || (p.app === 'dns' && m.q == null) || p.app === 'dhcp') return true; for (const r of F.rules || []) if (aclMatch({ proto: r.proto, src: { ip: r.ip || '0.0.0.0', wild: r.ip ? r.wild || '0.0.0.0' : '255.255.255.255' }, port: +r.port || 0 }, p)) return r.act === 'allow'; return false; }
export { isL3, nic };
