// Kompyuter ichidagi dasturlar: Windows Command Prompt (ipconfig, netsh, ping, tracert, arp …)
// va PuTTY (COM1) — konsol kabeli orqali router/kommutatorning Cisco IOS CLI si.
import { nic, ping, tracert, validIp, validMask, dhcpRequest, dnsQuery } from '../net/engine.js';
import { IOS, openRemote } from '../net/ios.js';

const pad = (s, n) => String(s).padEnd(n);
export const USER = d => d.type === 'server' ? 'Administrator' : d.name === 'Oqituvchi-PC' ? 'Oqituvchi' : 'Talaba';

export class CmdShell {
  constructor(dev, net, hooks = {}) {
    this.dev = dev; this.net = net; this.hooks = hooks; this.hist = []; this.busy = false; this.kind = 'cmd';
  }
  get store() { const ex = this.net.extra.logs || (this.net.extra.logs = {}); if (ex[this.dev.name] == null) ex[this.dev.name] = `Microsoft Windows [Version 10.0.19045.3803]\n(c) Microsoft Corporation. All rights reserved.\n\n`; return ex; }
  get log() { return this.store[this.dev.name]; }
  set log(v) { this.store[this.dev.name] = v.length > 40000 ? v.slice(-30000) : v; this.hooks.change && this.hooks.change(); }
  password() { return !!this.rem && this.rem.hidden(); }
  prompt() { return this.rem ? this.rem.prompt() : this.busy ? '' : `C:\\Users\\${USER(this.dev)}>`; }
  out(t) { this.log += t + '\n'; }
  title() { return (this.dev.type === 'server' ? 'Administrator: ' : '') + 'Command Prompt'; }
  complete(v) { const c = ['ipconfig', 'ping', 'tracert', 'netsh', 'arp', 'telnet', 'ssh', 'cls', 'hostname', 'help', 'systeminfo', 'nslookup', 'exit', 'ver', 'whoami'].filter(x => x.startsWith(v.toLowerCase())); return c.length === 1 ? c[0] + ' ' : v; }
  adapter() {
    const i = nic(this.dev), d = this.dev, up = i.link && this.net.linkUp(i.link);
    if (!up) return `\nEthernet adapter Ethernet:\n\n   Media State . . . . . . . . . . . : Media disconnected\n   Connection-specific DNS Suffix  . :\n`;
    return `\nEthernet adapter Ethernet:\n\n   Connection-specific DNS Suffix  . :\n   Link-local IPv6 Address . . . . . : fe80::${i.mac.replace(/\./g, '').slice(4).match(/.{1,4}/g).join(':')}%12\n   IPv4 Address. . . . . . . . . . . : ${i.ip || '169.254.12.' + (d.id % 200 + 20)}\n   Subnet Mask . . . . . . . . . . . : ${i.mask || '255.255.0.0'}\n   Default Gateway . . . . . . . . . : ${d.gateway || ''}\n`;
  }
  exec(line) {
    if (this.rem) return this.rem.line(line);
    this.run(line);
    if (!this.busy && this.log && !this.log.endsWith('\n\n')) this.log += '\n';
  }
  run(line) {
    const d = this.dev, i = nic(d);
    this.log += this.prompt() + line + '\n';
    const raw = line.trim(); if (!raw) return;
    this.hist.push(raw);
    const a = raw.match(/"[^"]*"|\S+/g).map(x => x.replace(/^"|"$/g, '')), c = a[0].toLowerCase();
    const done = () => { this.busy = false; if (!this.log.endsWith('\n\n')) this.out(''); this.hooks.change && this.hooks.change(); };
    if (c === 'cls') { this.log = ''; return; }
    if (c === 'exit') { this.hooks.exit && this.hooks.exit(); return; }
    if (c === 'hostname') return this.out(d.name);
    if (c === 'systeminfo') return this.out(`\nHost Name:                 ${d.name}\nOS Name:                   Microsoft Windows ${d.type === 'server' ? 'Server 2022 Standard' : '10 Pro'}` + (d.ex && d.ex.hw || '\nSystem Type:               x64-based PC\n'));
    if (c === 'whoami') return this.out(`${d.name.toLowerCase()}\\${USER(d).toLowerCase()}`);
    if (c === 'ver') return this.out('\nMicrosoft Windows [Version 10.0.19045.3803]\n');
    if (c === 'help' || c === '/?') return this.out(`\nTarmoq buyruqlari:\n  ipconfig [/all | /release | /renew]   IP sozlamalarini ko'rish\n  netsh interface ip set address "Ethernet" static IP MASKA [SHLYUZ]\n  netsh interface ip set address "Ethernet" dhcp\n  netsh interface ip set dns "Ethernet" static IP\n  netsh interface ip show config\n  ping [-n soni] MANZIL                 aloqani tekshirish\n  tracert MANZIL                        marshrutni kuzatish\n  arp -a                                ARP jadvali\n  nslookup NOM                          DNS so'rovi\n  cls · hostname · whoami · ver · exit\n`);
    if (c === 'ipconfig') {
      const o = (a[1] || '').toLowerCase();
      if (o === '/release') { Object.assign(i, { ip: '', mask: '' }); d.gateway = ''; d.dhcp = false; this.net.emit('topo'); return this.out('\nWindows IP Configuration\n' + this.adapter()); }
      if (o === '/renew') {
        if (!i.link) return this.out('\nWindows IP Configuration\n\nNo operation can be performed on Ethernet while it has its media disconnected.\n');
        this.busy = true; d.dhcp = true; dhcpRequest(d);
        const off = this.net.on((t, x) => { if (t === 'dhcp' && x === d) { off(); clearTimeout(tm); this.out('\nWindows IP Configuration\n' + this.adapter()); done(); } });
        const tm = setTimeout(() => { off(); this.out('\nWindows IP Configuration\n\nAn error occurred while renewing interface Ethernet : unable to contact your DHCP server. Request has timed out.\n'); done(); }, 6000);
        return;
      }
      if (o === '/all') return this.out(`\nWindows IP Configuration\n\n   Host Name . . . . . . . . . . . . : ${d.name}\n   Primary Dns Suffix  . . . . . . . :\n   Node Type . . . . . . . . . . . . : Hybrid\n   IP Routing Enabled. . . . . . . . : No\n` + this.adapter().replace('   Connection-specific DNS Suffix  . :\n', `   Connection-specific DNS Suffix  . :\n   Description . . . . . . . . . . . : Intel(R) Ethernet Connection I219-V\n   Physical Address. . . . . . . . . : ${i.mac.replace(/\./g, '').toUpperCase().match(/../g).join('-')}\n   DHCP Enabled. . . . . . . . . . . : ${d.dhcp ? 'Yes' : 'No'}\n`) + `   DNS Servers . . . . . . . . . . . : ${d.dns || ''}\n`);
      return this.out('\nWindows IP Configuration\n' + this.adapter());
    }
    if (c === 'netsh') {
      const s = a.slice(1).map(x => x.toLowerCase());
      if (!['interface', 'int'].includes(s[0]) || !['ip', 'ipv4'].includes(s[1])) return this.out(`The following command was not found: ${raw.slice(6)}.`);
      if (s[2] === 'show') return this.out(`\nConfiguration for interface "Ethernet"\n    DHCP enabled:                         ${d.dhcp ? 'Yes' : 'No'}\n    IP Address:                           ${i.ip || '0.0.0.0'}\n    Subnet Prefix:                        ${i.mask || '0.0.0.0'}\n    Default Gateway:                      ${d.gateway || ''}\n    Statically Configured DNS Servers:    ${d.dns || 'None'}\n`);
      if (s[2] !== 'set' || !['address', 'dns'].includes(s[3])) return this.out('The syntax supplied for this command is not valid. Check help for the correct syntax.');
      const rest = a.slice(6).map(x => x.replace(/^(name|source|address|mask|gateway)=/i, '')), name = a[5] && a[5].replace(/^name=/i, '');
      if (!name) return this.out('The syntax supplied for this command is not valid. Check help for the correct syntax.');
      if (!/^(ethernet|fastethernet0|local area connection)$/i.test(name)) return this.out(`The filename, directory name, or volume label syntax is incorrect.\n\n(Bu kompyuterdagi tarmoq adapteri nomi: "Ethernet")`);
      if (s[3] === 'dns') { const ip = rest.find(validIp); if (!ip) return this.out('The syntax supplied for this command is not valid. Check help for the correct syntax.'); d.dns = ip; this.net.emit('topo'); return this.out(''); }
      if ((rest[0] || '').toLowerCase() === 'dhcp') { d.dhcp = true; if (i.link) dhcpRequest(d); return this.out(''); }
      const k = (rest[0] || '').toLowerCase() === 'static' ? 1 : 0, ip = rest[k], mask = rest[k + 1], gw = rest[k + 2];
      if (!validIp(ip || '') || !validMask(mask || '') || (gw && !validIp(gw))) return this.out('The syntax supplied for this command is not valid. Check help for the correct syntax.');
      d.dhcp = false; Object.assign(i, { ip, mask }); d.gateway = gw || ''; d.arp.clear(); this.net.emit('topo'); this.hooks.config && this.hooks.config(d);
      return this.out('');
    }
    if (c === 'ftp') { if (!validIp(a[1] || '')) return this.out('Usage: ftp IP'); this.rem = openRemote(d, a[1], 'ftp', null, t => { this.log += t; }, () => { this.rem = null; this.out(''); }); if (this.rem && this.rem.dead) this.rem = null; return; }
    if (c === 'telnet' || c === 'ssh') {
      const u = c === 'ssh' ? (a[1] === '-l' ? a[2] : (a[1] || '').includes('@') ? a[1].split('@')[0] : null) : null, h = c === 'telnet' ? a[1] : a[1] === '-l' ? a[3] : (a[1] || '').split('@')[1];
      if (!validIp(h || '') || (c === 'ssh' && !u)) return this.out(c === 'ssh' ? 'usage: ssh login@IP   yoki   ssh -l login IP' : 'telnet IP');
      this.rem = openRemote(d, h, c, u, t => { this.log += t; }, () => { this.rem = null; this.out(''); }); if (this.rem && this.rem.dead) this.rem = null; return;
    }
    if (c === 'arp' && (a[1] || '').toLowerCase() === '-d') { d.arp.clear(); return; }
    if (c === 'arp') {
      if ((a[1] || '').toLowerCase() !== '-a') return this.out('\nDisplays and modifies the IP-to-Physical address translation tables.\n\nARP -a      Displays current ARP entries.\n');
      if (!d.arp.size) return this.out('No ARP Entries Found.');
      return this.out(`\nInterface: ${i.ip} --- 0xc\n  Internet Address      Physical Address      Type\n${[...d.arp].map(([ip, e]) => `  ${pad(ip, 22)}${pad(e.mac.replace(/\./g, '').match(/../g).join('-'), 22)}dynamic`).join('\n')}\n`);
    }
    if (c === 'ping' || c === 'tracert' || c === 'nslookup') {
      const tgt = a.find((x, k) => k > 0 && !x.startsWith('-') && a[k - 1] !== '-n');
      if (!tgt) return this.out(c === 'ping' ? '\nUsage: ping [-t] [-n count] target_name' : `\nUsage: ${c} target_name`);
      if (!i.ip) return this.out(c === 'ping' ? 'PING: transmit failed. General failure.' : 'Unable to contact IP driver. General failure.');
      const n = a.includes('-n') ? Math.min(20, +a[a.indexOf('-n') + 1] || 4) : 4;
      const go = ip => {
        if (c === 'ping') {
          this.out(`\nPinging ${ip} with 32 bytes of data:`);
          ping(d, ip, {
            count: n, onReply: r => { this.out(r.type === 'reply' ? `Reply from ${ip}: bytes=32 time${r.ms ? '=' + r.ms : '<1'}ms TTL=${r.ttl}` : r.type === 'unreach' ? `Reply from ${r.from}: Destination host unreachable.` : r.type === 'ttl' ? `Reply from ${r.from}: TTL expired in transit.` : 'Request timed out.'); this.hooks.change && this.hooks.change(); },
            onDone: res => { const ok = res.filter(r => r.type === 'reply'), ms = ok.map(r => r.ms || 0); this.out(`\nPing statistics for ${ip}:\n    Packets: Sent = ${res.length}, Received = ${ok.length}, Lost = ${res.length - ok.length} (${Math.round((res.length - ok.length) / res.length * 100)}% loss),${ok.length ? `\nApproximate round trip times in milli-seconds:\n    Minimum = ${Math.min(...ms)}ms, Maximum = ${Math.max(...ms)}ms, Average = ${Math.round(ms.reduce((x, y) => x + y, 0) / ms.length)}ms` : ''}`); if (ok.length && this.hooks.ping) this.hooks.ping(d, ip); if (!ok.length && this.hooks.pingFail) this.hooks.pingFail(d, ip); done(); }
          });
        } else {
          this.out(`\nTracing route to ${ip} over a maximum of 30 hops\n`);
          tracert(d, ip, { onHop: (h, r) => { this.out(`  ${pad(h, 3)} ${r.from ? `${pad('<1 ms', 9)}${pad('<1 ms', 9)}${pad('<1 ms', 9)}${r.from}` : '*        *        *     Request timed out.'}`); this.hooks.change && this.hooks.change(); }, onDone: () => { this.out('\nTrace complete.'); done(); } });
        }
      };
      this.busy = true;
      if (c === 'nslookup') { this.out(`Server:  UnKnown\nAddress:  ${d.dns || '0.0.0.0'}\n`); dnsQuery(d, tgt, (ip, err) => { this.out(ip ? `Name:    ${tgt}\nAddress:  ${ip}` : `*** UnKnown can't find ${tgt}: ${err || 'Non-existent domain'}`); done(); }); return; }
      if (validIp(tgt)) go(tgt); else dnsQuery(d, tgt, ip => { if (ip) go(ip); else { this.out(`Ping request could not find host ${tgt}. Please check the name and try again.`); done(); } });
      return;
    }
    this.out(`'${a[0]}' is not recognized as an internal or external command,\noperable program or batch file.`);
  }
}

// PuTTY: kompyuterning RS 232 porti → router/kommutator Console porti
export function consolePeer(dev, net) {
  const p = dev.rs232, l = p && p.link; if (!l) return null;
  const q = l.a === p ? l.b : l.a; if (q.name !== 'Console' || !net.cableOk(l)) return null;
  return q.dev;
}
export class ConShell {
  constructor(peer, hooks = {}) {
    this.dev = peer; this.hooks = hooks; this.kind = 'con'; this.busy = false;
    if (!peer.cli) { peer.cliLog = ''; peer.cli = new IOS(peer, t => { peer.cliLog += t; if (peer.cliLog.length > 60000) peer.cliLog = peer.cliLog.slice(-50000); this.hooks.change && this.hooks.change(); }); }
    peer.cli.out0 = t => { peer.cliLog += t; if (peer.cliLog.length > 60000) peer.cliLog = peer.cliLog.slice(-50000); this.hooks.change && this.hooks.change(); };
    this.cli = peer.cli; this.hist = this.cli.hist;
    if (!this.cli.booted) this.cli.boot();
  }
  get log() { return this.dev.cliLog; }
  set log(v) { this.dev.cliLog = v; }
  title() { return 'COM1 - PuTTY'; }
  prompt() { return this.cli.prompt(); }
  password() { return !!this.cli.pw; }
  complete(v) { return this.cli.complete(v); }
  exec(line) { if (!this.cli.remote) this.dev.cliLog += this.prompt() + (this.cli.pw ? '' : line) + '\n'; this.cli.exec(line); this.hooks.config && this.hooks.config(this.dev); this.hooks.change && this.hooks.change(); }
  ctrlZ() { if (!this.cli.remote && !['user', 'priv'].includes(this.cli.mode)) { this.dev.cliLog += this.prompt() + '^Z\n'; this.cli.end(); } }
}

// ---- monitordagi tasvir (3D ekranda ko'rinadi) ----
let logoImg = null;
export function drawMonitor(canvas, s) {
  const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  if (!logoImg) { logoImg = new Image(); logoImg.src = 'img/oxu-logo.webp'; }
  if (!s.on) { g.fillStyle = '#050608'; g.fillRect(0, 0, W, H); const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(255,255,255,.06)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); return; }
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#0b2a5c'); bg.addColorStop(1, '#2b365e'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (logoImg.complete && logoImg.naturalWidth) { g.globalAlpha = 0.18; g.drawImage(logoImg, W / 2 - 110, H / 2 - 150, 220, 285); g.globalAlpha = 1; }
  // ish stoli belgilar
  g.font = '15px Segoe UI'; g.fillStyle = '#fff'; [['Command Prompt', '#111'], ['PuTTY', '#1f4e8a']].forEach(([t, c], k) => { g.fillStyle = c; g.fillRect(22, 20 + k * 86, 44, 40); g.fillStyle = '#fff'; g.fillText(t, 10, 78 + k * 86); });
  // vazifalar paneli
  g.fillStyle = 'rgba(15,20,35,.92)'; g.fillRect(0, H - 40, W, 40); g.fillStyle = '#5aa0ff'; g.fillRect(14, H - 31, 22, 22); g.fillStyle = '#e5e7eb'; g.font = '14px Segoe UI'; g.fillText(s.clock || '', W - 70, H - 15);
  if (s.notif) { g.fillStyle = 'rgba(17,24,39,.95)'; g.fillRect(W - 330, H - 128, 316, 78); g.fillStyle = '#22c55e'; g.fillRect(W - 330, H - 128, 5, 78); g.fillStyle = '#fff'; g.font = 'bold 17px Segoe UI'; g.fillText(s.notif[0], W - 314, H - 100); g.font = '15px Segoe UI'; g.fillStyle = '#cbd5e1'; g.fillText(s.notif[1].slice(0, 34), W - 314, H - 72); }
  if (!s.win) return;
  // oyna
  const x = 110, y = 34, w = W - 160, h = H - 100;
  g.fillStyle = s.win.kind === 'con' ? '#ffffff' : '#1f1f1f'; g.fillRect(x, y, w, 30);
  g.fillStyle = s.win.kind === 'con' ? '#111' : '#e5e7eb'; g.font = '15px Segoe UI'; g.fillText(s.win.title, x + 12, y + 20);
  g.fillStyle = '#0c0c0c'; g.fillRect(x, y + 30, w, h - 30);
  g.font = '17px Consolas, monospace'; g.fillStyle = s.win.kind === 'con' ? '#f2f2f2' : '#cccccc';
  const lines = s.win.text.split('\n'), max = Math.floor((h - 44) / 20), view = lines.slice(-max);
  view.forEach((L, k) => g.fillText(L.slice(0, 92), x + 10, y + 52 + k * 20));
  if (s.notif) { g.fillStyle = 'rgba(17,24,39,.95)'; g.fillRect(W - 330, H - 128, 316, 78); g.fillStyle = '#22c55e'; g.fillRect(W - 330, H - 128, 5, 78); g.fillStyle = '#fff'; g.font = 'bold 17px Segoe UI'; g.fillText(s.notif[0], W - 314, H - 100); g.font = '15px Segoe UI'; g.fillStyle = '#cbd5e1'; g.fillText(s.notif[1].slice(0, 34), W - 314, H - 72); }
  if (s.blink) { const L = view[view.length - 1] || ''; g.fillRect(x + 10 + g.measureText(L.slice(0, 92)).width, y + 38 + (view.length - 1) * 20, 9, 16); }
}
