// Kompyuterning yangi dasturlari: VPN, PPPoE Dialer, Dial-up, IPv6 Firewall, Netflow Collector, Bluetooth, USB monitor; IPv6 sozlama formasi va DHCPv6 xizmati.
import { el, toast } from '../common/ui.js';
import { nic, validIp, isOn } from './engine.js';
import { parse6, norm6, pfx6, net6, v6of, ll6, addrs6, gw6, dns6, clear6, isLL } from './ip6.js';
import { vpnConnect, vpnClose, VPNERR } from './vpn.js';
import { pppDial, pppClose, dial, hangup, modemOf, btOf, btNear, btPair, btSend, usbMcu } from './access.js';

const PPPERR = { auth: "Login yoki parol noto'g'ri", noserver: 'PPPoE server javob bermadi', pool: "Serverda manzil hovuzi yo'q (ip local pool)", noip: "Serverda Virtual-Template IP manzili yo'q", link: 'Kabel ulanmagan' };
const DIALERR = { nomodem: "Modem kartasi yo'q: Physical → PT-HOST-NM-1AM", carrier: "Telefon liniyasi yo'q: Modem0 ni Cloud-PT ning Modem portiga ulang", number: 'Bunday raqam topilmadi: bulutda Config → Telephony', noanswer: 'Javob yo\'q: qarshi tomonda modem yoqilmagan', busy: 'Liniya band', auth: "Login yoki parol noto'g'ri" };
export function appUI(kit) {
  const { F, inpT, selT, net, renderWin } = kit;
  const btn = (t, f, cls = 'btn sm') => el('button', { class: cls, type: 'button', onclick: f }, t), note = t => el('p', { class: 'small muted' }, t), h = t => el('h4', { style: 'margin:4px 0' }, t);
  const sec = (t, ...k) => el('div', { class: 'gs', style: 'margin-bottom:8px' }, t ? el('div', { class: 'gs-t' }, t) : null, ...k), chk = (v, on, t = ' On') => { const c = el('input', { type: 'checkbox' }); c.checked = !!v; c.onchange = () => on(c.checked); return el('label', {}, c, t); };
  const tbl = (H, rows, empty) => el('div', { class: 'dv-sc' }, el('table', { class: 'mini dv-t' }, el('tr', {}, ...H.map(x => el('th', {}, x))), ...(rows.length ? rows.map(r => el('tr', {}, ...r.map(c => el('td', {}, c)))) : [el('tr', {}, el('td', { colspan: H.length, class: 'muted' }, empty))])));
  const pwd = (v, on) => { const i = el('input', { type: 'password', value: v || '', autocomplete: 'off' }); i.oninput = () => on(i.value); return i; }, txt = (v, on, ph) => { const i = el('input', { type: 'text', value: v || '', placeholder: ph || '', autocomplete: 'off' }); i.oninput = () => on(i.value.trim()); return i; };
  const st = (on, t) => el('p', { class: 'dv-st' + (on ? ' on' : '') }, t);

  // ---------------- VPN ----------------
  function vpn(d, b, back, w) {
    const M = w.vpn || (w.vpn = { group: '', key: '', host: '', user: '', pass: '' }), v = d.vpnc, up = v && v.st === 'up'; b.append(back, h('VPN Configuration'));
    if (up) return b.append(st(true, `Ulangan: ${v.ip}`), sec('', F('Server', el('span', {}, v.srv)), F('VPN IP', el('span', {}, v.ip)), el('div', { class: 'gs-btns' }, btn('Disconnect', () => { vpnClose(d); renderWin(w); }, 'btn ghost sm'))), note("Endi hamma trafik shifrlanib, shu server orqali o'tadi."));
    const go = btn(v ? 'Ulanmoqda…' : 'Connect', () => { if (!validIp(M.host)) return toast("Server IP manzili noto'g'ri", 'warn'); if (!M.group || !M.user) return toast('Guruh nomi va loginni kiriting', 'warn'); vpnConnect(d, M, r => { toast(r.op === 'raok' ? `VPN ulandi: ${r.ip}` : VPNERR[r.why] || 'Xato', r.op === 'raok' ? 'ok' : 'warn', 3200); renderWin(w); }); renderWin(w); }); go.disabled = !!v;
    b.append(sec('', F('GroupName', txt(M.group, x => { M.group = x; })), F('Group Key', pwd(M.key, x => { M.key = x; })), F('Host IP (Server IP)', txt(M.host, x => { M.host = x; }, '200.0.0.1')), F('Username', txt(M.user, x => { M.user = x; })), F('Password', pwd(M.pass, x => { M.pass = x; })), el('div', { class: 'gs-btns' }, go)), note("Routerda: crypto isakmp client configuration group, ip local pool va dinamik crypto map (Qo'llanma bo'limida misol bor)."));
  }

  // ---------------- PPPoE va Dial-up ----------------
  function pppoe(d, b, back, w) {
    const i = nic(d), C = i.pppc, M = w.ppp || (w.ppp = { u: '', p: '' }); b.append(back, h('PPPoE Dialer'));
    if (C && C.st === 'up') return b.append(st(true, `Ulangan: ${C.ip}`), sec('', F('IP', el('span', {}, C.ip)), F('Gateway', el('span', {}, C.gw)), el('div', { class: 'gs-btns' }, btn('Disconnect', () => { pppClose(d, i); renderWin(w); }, 'btn ghost sm'))));
    const go = btn(C ? 'Ulanmoqda…' : 'Connect', () => { if (!M.u) return toast('Loginni kiriting', 'warn'); pppDial(d, i, M.u, M.p, r => { toast(r.ip ? `Ulandi: ${r.ip}` : PPPERR[r.why] || 'Xato', r.ip ? 'ok' : 'warn', 3200); renderWin(w); }); if (i.pppc) renderWin(w); }); go.disabled = !!C;
    b.append(sec('', F('User Name', txt(M.u, x => { M.u = x; })), F('Password', pwd(M.p, x => { M.p = x; })), el('div', { class: 'gs-btns' }, go)), note('Provayder routerida: vpdn enable, vpdn-group, interface virtual-template, pppoe enable.'));
  }
  function dialup(d, b, back, w) {
    const i = modemOf(d), M = w.dial || (w.dial = { num: '', u: '', p: '' }); b.append(back, h('Dial-up')); if (!i) return b.append(note(DIALERR.nomodem));
    if (i.call) return b.append(st(true, `Ulangan: ${i.call.num || i.call.port.dev.name}`), sec('', F('IP', el('span', {}, i.ip || '—')), el('div', { class: 'gs-btns' }, btn('Disconnect', () => { hangup(i); renderWin(w); }, 'btn ghost sm'))));
    const go = btn(i.ring ? 'Terilmoqda…' : 'Dial', () => { if (!M.num) return toast('Telefon raqamini kiriting', 'warn'); dial(d, M, r => { toast(r.why ? DIALERR[r.why] || 'Xato' : 'Ulandi', r.why ? 'warn' : 'ok', 3400); renderWin(w); }); renderWin(w); }); go.disabled = !!i.ring;
    b.append(sec('', F('Username', txt(M.u, x => { M.u = x; })), F('Password', pwd(M.p, x => { M.p = x; })), F('Phone Number', txt(M.num, x => { M.num = x; }, '555-0105')), el('div', { class: 'gs-btns' }, go)), note('Raqamlar Cloud-PT da: Config → Telephony. Routerda WIC-1AM moduli bo\'lsin.'));
  }

  // ---------------- IPv6 firewall ----------------
  function fw6(d, b, back, w) {
    const X = d.ex.fw6 || (d.ex.fw6 = { on: false, rules: [] }), N = w.f6 || (w.f6 = { act: 'deny', proto: 'icmp', ip: '', port: '' });
    b.append(back, h('Firewall (IPv6, kiruvchi)'), sec('', F('Service', chk(X.on, v => { X.on = v; })), F('Action', selT([['allow', 'Allow'], ['deny', 'Deny']], N.act, v => { N.act = v; })), F('Protocol', selT(['icmp', 'tcp', 'udp', 'ip'].map(p => [p, p === 'icmp' ? 'ICMPv6' : p === 'ip' ? 'IPv6' : p.toUpperCase()]), N.proto, v => { N.proto = v; renderWin(w); })), F('Remote IP / Prefix', txt(N.ip, v => { N.ip = v; }, '2001:db8:1::/64')), N.proto === 'tcp' || N.proto === 'udp' ? F('Local Port', txt(N.port, v => { N.port = v; }, '80')) : null,
      el('div', { class: 'gs-btns' }, btn("Qo'shish", () => { if (N.ip && !(N.ip.includes('/') ? pfx6(N.ip) : norm6(N.ip))) return toast("IPv6 manzil noto'g'ri", 'warn'); X.rules.push({ ...N }); renderWin(w); }))), tbl(['#', 'Amal', 'Protokol', 'Manba', 'Port', ''], X.rules.map((r, i) => [i + 1, r.act === 'allow' ? 'Allow' : 'Deny', r.proto.toUpperCase(), r.ip || 'Any', r.port || 'Any', btn("O'chirish", () => { X.rules.splice(i, 1); renderWin(w); }, 'btn ghost sm')]), "qoida yo'q: yoqilsa hamma kiruvchi ulanishlar to'siladi"));
  }

  // ---------------- NetFlow ----------------
  function netflow(d, b, back, w) {
    const X = d.ex.nfc || (d.ex.nfc = { on: false, port: 9996 }), L = [...(d.nfd || new Map()).values()].reverse(), by = {}; for (const f of L) { const k = f.proto.toUpperCase() + (f.proto === 'tcp' || f.proto === 'udp' ? ' ' + Math.min(f.sp || 1e9, f.dp || 1e9) : ''); by[k] = (by[k] || 0) + f.by; }
    const T = Object.entries(by).sort((a, c) => c[1] - a[1]).slice(0, 8), mx = T.length ? T[0][1] : 1, all = L.reduce((s, f) => s + f.by, 0) || 1;
    b.append(back, h('Netflow Collector'), sec('', F('Service', chk(X.on, v => { X.on = v; renderWin(w); })), F('Port', inpT(X.port, v => { X.port = +v || 9996; })), el('div', { class: 'gs-btns' }, btn('Tozalash', () => { d.nfd = new Map(); renderWin(w); }, 'btn ghost sm'))), T.length ? el('div', { class: 'dv-nf notr' }, ...T.map(([k, v]) => el('div', {}, el('span', {}, k), el('i', { style: `width:${Math.max(2, v / mx * 100)}%` }), el('b', {}, `${Math.round(v / all * 100)}%`)))) : null,
      tbl(['Router', 'Interfeys', 'Manba', 'Qabul', 'Protokol', 'Port', 'Paket', 'Bayt'], L.slice(0, 60).map(f => [f.from, f.ifn, f.src, f.dst, f.proto.toUpperCase(), f.dp || '—', f.pk, f.by]), X.on ? "Hali ma'lumot yo'q" : 'Xizmatni yoqing'), note(`Routerda: ip flow ingress (interfeysda), ip flow-export destination ${nic(d).ip || 'IP'} ${X.port}`));
  }

  // ---------------- Bluetooth ----------------
  function bt(d, b, back, w) {
    const B = btOf(d), N = B.on ? btNear(d).filter(o => btOf(o).disc || B.paired.includes(o.name)) : []; b.append(back, h('Bluetooth'), sec('', F('Bluetooth', chk(B.on, v => { B.on = v; renderWin(w); })), F("Boshqalarga ko'rinish", chk(B.disc, v => { B.disc = v; }))));
    if (!B.on) return; const F0 = d.files || [];
    b.append(sec('Yaqin qurilmalar', tbl(['Qurilma', 'Holat', ''], N.map(o => { const p = B.paired.includes(o.name), f = F0[0] && selT(F0.map(x => [x.name, x.name]), (w.btF = F0.some(x => x.name === w.btF) ? w.btF : F0[0].name), v => { w.btF = v; }); return [o.name, p ? 'Juftlangan' : 'Topildi', el('div', { class: 'gs-btns dv-w' }, btn(p ? 'Uzish' : 'Juftlash', () => { btPair(d, o, !p); renderWin(w); }, 'btn sm' + (p ? ' ghost' : '')), p && f ? f : null, p && f ? btn('Faylni yuborish', () => { const ok = btSend(d, o, F0.find(x => x.name === w.btF)); toast(ok ? `${o.name} ga yuborildi` : 'Yuborilmadi', ok ? 'ok' : 'warn'); }) : null)]; }), "Yaqinda Bluetooth yoqilgan qurilma yo'q"), btn('Qayta qidirish', () => renderWin(w), 'btn ghost sm')), note('Ikkala qurilmada ham Bluetooth yoqilgan va ular ish maydonida yaqin turgan bo\'lishi kerak.'));
  }

  // ---------------- USB orqali MCU Serial monitori ----------------
  function usbTerm(d, b, w) { const m = usbMcu(d); if (!m) return false; const out = el('pre', { class: 'dv-out notr', style: 'height:260px' }); out.textContent = m.prog.out || ''; w.usbOut = out; w.usbDev = m; b.append(h(`USB: ${m.name}`), el('div', { class: 'gs-btns dv-w' }, btn('Run', () => { m.progRun(); renderWin(w); }), btn('Stop', () => { m.progStop(); renderWin(w); }, 'btn ghost sm')), out, note('Serial.println() chiqargan matn shu yerda ko\'rinadi.')); setTimeout(() => { out.scrollTop = out.scrollHeight; }, 0); return true; }

  // ---------------- IPv6 Configuration ----------------
  function form6(d, rerender) {
    const i = nic(d), V = v6of(i), a = addrs6(i)[0], man = !V.mode, msg = el('p', { class: 'small' }), say = t => { msg.textContent = t; }, dis = man ? null : '';
    const ip = el('input', { type: 'text', value: a ? a.ip : '', disabled: dis, placeholder: '2001:db8:1::10' }), ln = el('input', { type: 'text', value: a ? a.len : '', disabled: dis, placeholder: '64', style: 'max-width:60px', 'aria-label': 'Prefiks' }), ll = el('input', { type: 'text', value: ll6(i) }), gw = el('input', { type: 'text', value: gw6(d), disabled: dis, placeholder: 'FE80::1' }), dn = el('input', { type: 'text', value: dns6(d), disabled: dis });
    const ap = () => { say(''); if (ip.value.trim()) { const m = ip.value.trim().match(/^(.+)\/(\d+)$/); if (m) { ip.value = m[1]; ln.value = m[2]; } const n = norm6(ip.value), L = +(ln.value || 64); if (!n || isLL(n)) return say("IPv6 manzil noto'g'ri"); if (!(L >= 1 && L <= 128)) return say("Prefiks 1–128 oralig'ida bo'lsin"); ln.value = L; ip.value = n; V.a = [{ ip: n, len: L }]; } else V.a = []; for (const [f, k] of [[gw, 'gw6'], [dn, 'dns6']]) { if (f.value.trim() && parse6(f.value) == null) return say("IPv6 manzil noto'g'ri"); d.ex[k] = f.value.trim() ? norm6(f.value) : ''; f.value = d.ex[k]; } clear6(d); net.emit('topo'); };
    for (const f of [ip, ln, gw, dn]) f.onchange = ap; ll.onchange = () => { const n = norm6(ll.value); if (!n || !isLL(n)) { say('Link-local manzil FE80 bilan boshlanadi'); ll.value = ll6(i); return; } V.ll = n; clear6(d); net.emit('topo'); };
    const row = (t, ...k) => el('div', { class: 'row' }, el('label', {}, t), el('div', { class: 'dv-6' }, ...k));
    return el('div', { class: 'ipform' }, el('div', { class: 'gs-t' }, 'IPv6 Configuration'), row('Rejim', selT([['dhcp', 'DHCPv6'], ['auto', 'Automatic (SLAAC)'], ['', 'Static']], V.mode || '', v => { V.mode = v; i.v6d = null; if (v) { V.a = []; d.ex.gw6 = d.ex.dns6 = ''; } clear6(d); net.emit('topo'); rerender(); })), row('IPv6 manzil', ip, ' / ', ln), row('Link Local', ll), row('Shlyuz (gateway)', gw), row('DNS server', dn), V.mode && !a ? note('Routerdan javob kutilmoqda: ipv6 unicast-routing va interfeysda IPv6 manzil bo\'lsin.') : null, msg);
  }
  // server: DHCPv6 xizmati
  function dhcp6(S, m, w) {
    const D = S.dhcp6 || (S.dhcp6 = { on: false, net: '', len: 64, dns: '' }); m.append(el('h4', { style: 'margin-top:0' }, 'DHCPv6'), F('Xizmat', chk(D.on, v => { D.on = v; })), F('Prefiks', inpT(D.net ? `${D.net}/${D.len}` : '', v => { const p = v && pfx6(v); if (v && !p) return toast('Namuna: 2001:db8:1::/64', 'warn'); Object.assign(D, p ? { net: net6(p.ip, p.len), len: p.len } : { net: '' }); renderWin(w); }, '2001:db8:1::/64')), F('DNS server', inpT(D.dns, v => { if (v && !norm6(v)) return toast("IPv6 manzil noto'g'ri", 'warn'); D.dns = v ? norm6(v) : ''; renderWin(w); })),
      tbl(['MAC', 'IPv6'], [...(w.dev.l6 || new Map())], "Hali manzil berilmagan"), note('Routerda: ipv6 nd managed-config-flag; boshqa tarmoqdan: ipv6 dhcp relay destination SERVER_IPv6'));
  }
  // bulut: modem portlarining telefon raqamlari
  function tel(d, b, w) { const T = d.cloud.tel || (d.cloud.tel = {}), P = [...d.ifaces.values()].filter(p => /^Modem/.test(p.name)); b.append(sec('Telephony', ...(P.length ? P.map(p => F(p.name, inpT(T[p.name] || '', v => { T[p.name] = v.trim(); renderWin(w); }, '555-0104'))) : [note("Bu bulutda bunday port yo'q.")])), note('Dial-up: kompyuter (Modem0) va router (WIC-1AM) shu portlarga telefon kabeli bilan ulanadi, kompyuter qarshi portning raqamini teradi.')); }
  return { vpn, pppoe, dialup, fw6, netflow, bt, usbTerm, form6, dhcp6, tel, isOn };
}
export const APP_CSS = `
.dv-st { margin: 8px 0; padding: 8px 12px; border-radius: 6px; background: #e8edf4; font-weight: 600; } .dv-st.on { background: #dcf5e4; color: #14532d; } .dv-6 { display: flex; gap: 4px; align-items: center; min-width: 0; } .dv-6 input { min-width: 0; flex: 1; } .ipform + .ipform { margin-top: 14px; }
.dwin .row input[type=password], .dwin .row input[type=text] { min-width: 0; max-width: 100%; box-sizing: border-box; } .dwin .row input[type=password] { width: 100%; }
.dv-nf { display: grid; gap: 5px; margin: 8px 0; } .dv-nf > div { display: grid; grid-template-columns: 84px 1fr 44px; gap: 8px; align-items: center; font-size: 13px; } .dv-nf i { height: 14px; background: #2563eb; border-radius: 3px; } .dv-nf b { text-align: right; font-weight: 600; }
`;
