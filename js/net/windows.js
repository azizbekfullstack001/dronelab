// Qurilma oynalari (Physical, Config, CLI, Desktop, Services, GUI, Programming): 2D tarmoq laboratoriyasi ham, 3D bino ham shu
// modulni ishlatadi, shuning uchun har bir qurilma ikkala joyda bir xil sozlanadi.
// H: { net, toast, PCOL, icon(d), host(), closePop, lit, web, pduDialog, opened, closed } — net, toast, PCOL va icon shart, qolgani ixtiyoriy.
import { el } from '../common/ui.js';
import { cleanHtml, cleanCss } from '../common/clean.js';
import { openRemote } from './ios.js';
import { shortIf, port, CABLE_NAME, applyConfig, nic, isOn, installModule, removeModule, MODULES, phoneAction, phoneRegister, mailRequest, iotSet, iotTarget, iotRequest, protoOf, validIp, validMask, ping, tracert, dhcpRequest, dnsQuery, httpGet, maskLen } from './engine.js';
import { IOS, blank as blankCfg } from './ios.js';
import { iconURL } from './icons.js';
import { deviceArt } from './devart.js';
import { devUI, DEV_CSS, AUTHS } from './devui.js';
import { bssOf } from './wireless.js';
import { guideOf } from './guide.js';
import { appUI, APP_CSS } from './appui.js';
import { norm6, ll6, addrs6, gw6, dns6, v6of } from './ip6.js';
import { pppUp } from './access.js';
import { LANG } from './i18n.js';
import { IOT, iotActive, iotToggle } from './iot.js';
import { deskIcon, DESK_APPS, modulesOf, attrsOf, MOD_DESC } from './ptwin.js';

export function createWindows(H) {
const { net, toast, PCOL } = H;
// ====================================================================
//  QURILMA OYNALARI
// ====================================================================
const wins = new Map(); let winZ = 50, winN = 0;
const TABN = { GUI: 'GUI', Fizik: 'Physical', Konfiguratsiya: 'Config', CLI: 'CLI', Desktop: 'Desktop', Programming: 'Programming', Xizmatlar: 'Services', Attributes: 'Attributes', Guide: "Qo'llanma" };
function openWin(d) {
  H.closePop && H.closePop();
  let w = wins.get(d); if (w) { w.el.style.zIndex = ++winZ; return; }
  const spec = d.type === 'mcu' ? [['Fizik', 'Programming', 'Attributes'], 'Programming'] : d.type === 'thing' || d.sku === 'TV' || d.sku === 'Phone' ? [['Fizik', 'GUI', 'Attributes'], 'GUI'] : d.cloud ? [['Fizik', 'Konfiguratsiya', 'Attributes'], 'Konfiguratsiya'] : null;
  const tabs = spec ? spec[0] : d.iot ? ['Fizik', 'Konfiguratsiya', 'GUI', 'Attributes'] : d.home ? ['Fizik', 'GUI', 'Attributes'] : d.type === 'ipphone' ? ['Fizik', 'Konfiguratsiya', 'GUI', 'Attributes'] : d.type === 'sniffer' ? ['Fizik', 'GUI', 'Attributes'] : d.type === 'ap' ? ['Fizik', 'Konfiguratsiya', 'Attributes'] : d.type === 'router' || d.type === 'switch' ? ['Fizik', 'Konfiguratsiya', 'CLI', 'Attributes'] : d.type === 'hub' ? ['Fizik', 'Attributes'] : d.noDesktop ? ['Fizik', 'Konfiguratsiya', 'Attributes'] : d.type === 'server' ? ['Fizik', 'Konfiguratsiya', 'Xizmatlar', 'Desktop', 'Programming', 'Attributes'] : ['Fizik', 'Konfiguratsiya', 'Desktop', 'Programming', 'Attributes'];
  tabs.push('Guide');
  const head = el('div', { class: 'dwin-head' }), body = el('div', { class: 'dwin-body' }), tb = el('div', { class: 'dwin-tabs' });
  const s = H.icon(d); head.append(s, el('span', { class: 'wt' }, d.label), el('button', { class: 'x', title: 'Yopish', 'aria-label': 'Yopish', onclick: () => closeWin(w) }, '✕'));
  const box = el('div', { class: 'dwin', style: `left:${80 + (winN % 5) * 34}px;top:${70 + (winN % 5) * 30}px;z-index:${++winZ}` }, head, tb, body); winN++;
  w = { dev: d, el: box, body, tab: spec ? spec[1] : d.iot || d.home || d.type === 'ipphone' || d.type === 'sniffer' ? 'GUI' : d.type === 'ap' ? 'Konfiguratsiya' : d.type === 'router' || d.type === 'switch' ? 'CLI' : d.type === 'hub' ? 'Fizik' : d.noDesktop ? 'Konfiguratsiya' : 'Desktop', app: null };
  tabs.forEach(t => tb.append(el('button', { class: t === w.tab ? 'on' : '', 'data-k': t, onclick: () => { w.tab = t; w.app = null; tb.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === t)); renderWin(w); } }, TABN[t] || t)));
  box.addEventListener('pointerdown', () => { box.style.zIndex = ++winZ; });
  head.addEventListener('pointerdown', e => { if (e.target.closest('.x')) return; const x0 = e.clientX - box.offsetLeft, y0 = e.clientY - box.offsetTop; const mv = ev => { box.style.left = Math.max(0, ev.clientX - x0) + 'px'; box.style.top = Math.max(0, ev.clientY - y0) + 'px'; }; const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
  (H.host ? H.host() : document.body).append(box); H.opened && H.opened(d); wins.set(d, w); renderWin(w);
}
function closeWin(w) { w.el.remove(); wins.delete(w.dev); H.closed && H.closed(w.dev); }
const physSig = d => [isOn(d), d.adapter, (d.mods || []).join(), d.hostNic, d.iot && JSON.stringify(d.iot.state), d.console && !!d.console.link, ...[...d.ifaces.values()].map(p => p.link ? net.portLed(p) : '-')].join('|');
net.on((t, d) => {
  if (t === 'prog') for (const w of wins.values()) if (w.usbDev === d && w.usbOut && w.usbOut.isConnected) { w.usbOut.textContent = d.prog.out; w.usbOut.scrollTop = w.usbOut.scrollHeight; }
  if (['svc', 'ppp', 'vpn', 'dhcp6'].includes(t)) { for (const w of wins.values()) if (w.dev === d && ['netflow', 'vpn', 'pppoe', 'dialup', 'bt', 'ip'].includes(w.app) && !w.el.contains(document.activeElement)) renderWin(w); if (t !== 'svc') return; }
  if (t === 'prog') { const w = wins.get(d); if (w && w.tab === 'Programming' && w.progOut) { w.progOut.textContent = d.prog.out; w.progOut.scrollTop = w.progOut.scrollHeight; } return; }
  if (t === 'thing' || t === 'wlc' || t === 'svc') { const w = wins.get(d); if (w && !w.el.contains(document.activeElement) && ['GUI', 'Konfiguratsiya', 'Xizmatlar'].includes(w.tab)) renderWin(w); if (t === 'thing' && H.lit) H.lit(d, d.thing.value > 0); }
});
function refreshWins() { for (const w of wins.values()) { w.el.querySelector('.wt').textContent = w.dev.label; if ((w.tab === 'Fizik' && physSig(w.dev) !== w.psig) || ((w.tab === 'Konfiguratsiya' || w.tab === 'GUI') && !w.el.contains(document.activeElement))) renderWin(w); } }
function renderWin(w) {
  const b = w.body; b.innerHTML = ''; const d = w.dev;
  if (w.tab === 'Fizik') { w.psig = physSig(d); return physTab(d, b, w); }
  if (w.tab === 'Attributes') return attrTab(w, b);
  if (w.tab === 'Guide') return guideTab(w, b);
  if (w.tab === 'GUI') return guiTab(w, b);
  if (w.tab === 'Konfiguratsiya') { if (d.wlc) return UI.wlcCfg(d, b, w); if (d.cloud) return UI.cloudCfg(d, b, w); if (d.ex.lap || d.ex.mer) return UI.lapCfg(d, b, w); if (d.sku === 'VoIP Device') return UI.voipCfg(d, b, w); }
  if (w.tab === 'Konfiguratsiya' && d.type === 'ap') return apCfg(d, b, w);
  if (w.tab === 'Programming') return progTab(w, b);
  if (w.tab === 'CLI') return termIOS(d, b);
  if (w.tab === 'Konfiguratsiya') return d.type === 'router' || d.type === 'switch' ? cfgNet(w, b) : cfgHost(w, b);
  if (w.tab === 'Desktop') return desktop(w, b);
  if (w.tab === 'Xizmatlar') return services(w, b);
}

// ---- Fizik ko'rinish (old panel, port chiroqlari) ----
function physPanel(d, b) {
  const box = el('div', { class: 'phys' });
  let s; try { s = deviceArt(d, net); } catch (e) { console.error(e); s = el('div', { class: 'small muted' }, d.model); }
  s.addEventListener('pointerdown', e => { if (e.button === 0 && e.target.closest('[data-act="power"]')) { e.preventDefault(); powerToggle(d); const w = [...wins.values()].find(x => x.dev === d); if (w) renderWin(w); } });
  box.append(s, el('p', { class: 'small muted' }, "Quvvat tugmasini tasvirning o'zida bosish mumkin. Port chirog'i: yashil — ulanish ishlayapti, sariq — STP tekshirmoqda, qizil — ulanish yo'q (port o'chiq yoki kabel noto'g'ri)."));
  const L = [...d.ifaces.values()].filter(p => p.link).map(p => { const l = p.link, q = l.a === p ? l.b : l.a; return el('li', {}, `${p.name} → ${q.dev.label} ${q.name} · ${CABLE_NAME[l.cable]}${net.cableOk(l) ? '' : ' noto\'g\'ri kabel'}`); });
  if (L.length) box.append(el('ul', { class: 'small', style: 'align-self:stretch' }, ...L));
  b.append(box);
}

function physTab(d, b, w) {
  const inst = Object.keys(MODULES).filter(n => MODULES[n].fits(d)), txt = Object.fromEntries(modulesOf(d)), mods = inst.map(n => [n, txt[n] || MOD_DESC[n] || '']); w.pz = w.pz || 1;
  const list = el('div', { class: 'pv-mods' }, el('div', { class: 'pv-h' }, 'MODULES'), ...mods.map(([n, t]) => el('button', { class: w.mod === n ? 'on' : '', onclick: () => { w.mod = n; renderWin(w); } }, n)));
  if (!mods.length) list.append(el('div', { class: 'small muted', style: 'padding:6px' }, "Bu modelda qo'shimcha modul yo'q"));
  const view = el('div', { class: 'pv-view' });
  physPanel(d, view); const sv = view.querySelector('svg'); if (sv) sv.style.width = (+sv.getAttribute('width') * w.pz) + 'px';
  const zb = (t, f) => el('button', { class: 'btn ghost sm', onclick: () => { w.pz = Math.max(0.5, Math.min(2.5, f(w.pz))); renderWin(w); } }, t);
  const m = mods.find(x => x[0] === w.mod);
  const canInst = m && MODULES[m[0]] && MODULES[m[0]].fits(d), on = isOn(d);
  const desc = el('div', { class: 'pv-desc' }, m ? `${m[0]} — ${m[1]}${MODULES[m[0]] ? '' : " (bu modul o'rnatilmaydi)"}` : "Modulni tanlang. O'rnatish uchun avval qurilmani o'chiring (Packet Tracer'dagidek).",
    el('div', { class: 'pv-act' },
      el('button', { class: 'pwr ' + (d.type === 'ipphone' ? (d.adapter ? 'on' : '') : on ? 'on' : ''), title: d.type === 'ipphone' ? 'Quvvat adapteri' : 'Quvvat tugmasi', onclick: () => { powerToggle(d); renderWin(w); } }, '⏻', el('span', {}, d.type === 'ipphone' ? (d.adapter ? ' Adapter ulangan' : ' Adapter yo\'q') : on ? ' Yoqilgan' : " O'chiq")),
      canInst ? el('button', { class: 'btn sm', onclick: () => { const e = installModule(d, m[0]); toast(e || `${m[0]} o'rnatildi`, e ? 'warn' : 'ok', e ? 3600 : 1600); renderWin(w); } }, "O'rnatish") : '',
      (d.mods && d.mods.length) ? el('button', { class: 'btn ghost sm', onclick: () => { const e = removeModule(d); toast(e || "Modul olib tashlandi", e ? 'warn' : 'ok', 2400); renderWin(w); } }, `Olib tashlash (${d.mods[d.mods.length - 1]})`) : '',
      d.hostNic ? el('span', { class: 'small muted' }, `Karta: ${d.hostNic}`) : ''));
  b.append(el('div', { class: 'pv' }, list, el('div', { class: 'pv-main' }, el('div', { class: 'pv-t' }, 'Physical Device View'), el('div', { class: 'pv-zoom' }, zb('Zoom In', z => z * 1.25), zb('Original Size', () => 1), zb('Zoom Out', z => z / 1.25)), view, desc)));
}
// --- qo'llanma: kabel, qadamlar, sinovdan o'tgan buyruqlar ---
function guideTab(w, b) {
  const d = w.dev, g = guideOf(d, LANG); if (!g) return; const net2 = d.type === 'router' || (d.type === 'switch' && !d.home);
  const copy = t => navigator.clipboard ? navigator.clipboard.writeText(t).then(() => toast('Nusxa olindi', 'ok', 1200), () => toast("Clipboard'ga yozib bo'lmadi", 'warn')) : toast("Clipboard yo'q", 'warn');
  const put = code => { const c = iosOf(d); if (c.dialog) c.exec('no'); c.locked = false; if (c.mode !== 'user' && c.mode !== 'priv') c.end(); for (const l of ('enable\n' + code.replace(/^enable\n/, '')).split('\n')) { if (!l.trim() && !c.asking) continue; d.cliLog += c.prompt() + (c.pw ? '' : l) + '\n'; c.exec(l); } w.tab = 'CLI'; w.el.querySelectorAll('.dwin-tabs button').forEach(x => x.classList.toggle('on', x.dataset.k === 'CLI')); renderWin(w); };
  const list = (t, L) => L.length ? [el('h4', {}, t), el('ul', { class: 'gd-l notr' }, ...L.map(x => el('li', {}, x)))] : [];
  const ON = { router: 'Routerda yoziladi', serial: 'Routerda yoziladi (HWIC-2T moduli bilan)', switch: 'Switchda yoziladi', pc: 'Kompyuterda: Command Prompt', pcx: 'Kompyuterda: Command Prompt', js: 'Programming → JavaScript' };
  b.append(el('div', { class: 'gd' }, el('p', { class: 'gd-w notr' }, g.what), ...list('Ulanish', g.cable), ...list('Qadamlar', g.steps), ...(g.cmds.length ? [el('h4', {}, 'Buyruqlar')] : []),
    ...g.cmds.map(c => el('div', { class: 'gd-c' }, el('div', { class: 'gd-h' }, el('b', { class: 'notr' }, c.t), c.on !== 'self' ? el('span', { class: 'small muted' }, ON[c.on]) : null, el('span', { style: 'flex:1' }), el('button', { class: 'btn ghost sm', onclick: () => copy(c.code) }, 'Nusxa'), c.on === 'self' && net2 ? el('button', { class: 'btn sm', onclick: () => put(c.code) }, 'CLI da bajarish') : null, c.on === 'js' && d.prog ? el('button', { class: 'btn sm', onclick: () => { d.prog.lang = 'js'; d.prog.code = c.code; w.tab = 'Programming'; w.el.querySelectorAll('.dwin-tabs button').forEach(x => x.classList.toggle('on', x.dataset.k === 'Programming')); renderWin(w); } }, "Dasturga qo'yish") : null), el('pre', {}, c.code)))));
}
function attrTab(w, b) {
  const { A, P } = attrsOf(w.dev, net), tbl = (h, rows) => el('table', { class: 'attr' }, el('tr', {}, el('th', {}, h[0]), el('th', {}, h[1])), ...rows.map(([k, v]) => el('tr', {}, el('td', {}, k), el('td', {}, String(v)))));
  b.append(el('div', { class: 'small b' }, 'Attributes:'), tbl(['Name', 'Attribute'], A), el('div', { class: 'small b', style: 'margin-top:10px' }, 'Properties:'), tbl(['Property', 'Value'], P),
    el('div', { style: 'text-align:right;margin-top:8px' }, el('button', { class: 'btn ghost sm', onclick: () => renderWin(w) }, 'Refresh')));
}
const progTab = (w, b) => UI.progTab(w.dev, b, w);
// ====================================================================
//  QURILMALARNING MAXSUS OYNALARI: IP telefon, Sniffer, Access Point, uy routeri, Email, IP Communicator
// ====================================================================
const visPorts = d => [...d.ifaces.values()].filter(p => p.kind !== 'radio');
const F = (lbl, inp) => el('div', { class: 'row' }, el('label', {}, lbl), inp);
const inpT = (v, on, ph) => { const x = el('input', { type: 'text', value: v ?? '', placeholder: ph || '' }); if (on) x.onchange = () => on(x.value.trim()); return x; };
const selT = (opts, v, on) => { const s = el('select', {}, ...opts.map(([k, t]) => el('option', { value: k }, t))); s.value = v; s.onchange = () => on(s.value); return s; };
const KITX = {};
const AUTH = AUTHS, UI = devUI(Object.assign(KITX, { F: (...a) => F(...a), inpT: (...a) => inpT(...a), selT: (...a) => selT(...a), net, renderWin: w => renderWin(w), phoneUI: (...a) => phoneUI(...a), phoneRegister }));
const AU = appUI(KITX); KITX.tel = AU.tel; UI.SVC.DHCPv6 = AU.dhcp6;

document.head.append(el('style', {}, DEV_CSS + APP_CSS));
// --- quvvat (Physical bo'limi) ---
function powerToggle(d) {
  if (d.type === 'ipphone') { d.adapter = !d.adapter; toast(d.adapter ? 'Quvvat adapteri ulandi' : 'Quvvat adapteri uzildi', 'info', 1400); net.emit('topo'); return; }
  d.power = !d.power;
  if (d.power && (d.type === 'router' || d.type === 'switch') && !d.home) {        // yoqilganda startup-config dan yuklanadi (running-config yo'qoladi)
    applyConfig(d, d.saved || blankCfg(d)); d.cli = null; d.cliLog = ''; d.arp.clear(); if (d.macTable) d.macTable.length = 0;
    toast(d.saved ? `${d.name} yoqildi — startup-config yuklandi` : `${d.name} yoqildi — startup-config yo'q, sozlamalar tozalandi`, 'info', 2600);
  }
  for (const p of d.ifaces.values()) if (p.link) net.touchLink(p.link);
  net.emit('topo');
}
// --- IP telefon / IP Communicator ekrani ---
function phoneUI(d, b, w, soft) {
  const P = d.phone || (d.phone = { state: 'unreg', dn: '' });
  const ST = { off: "Quvvat yo'q", boot: 'Yuklanmoqda…', registering: "Ro'yxatdan o'tmoqda…", unreg: "Ro'yxatdan o'tmagan", idle: 'Tayyor', calling: `Chaqirilmoqda: ${P.peer}`, ringing: `Kiruvchi qo'ng'iroq: ${P.peer}`, connected: `Suhbat: ${P.peer}`, busy: P.why === 'busy' ? 'Band' : "Raqam topilmadi" };
  w.digits = w.digits || '';
  const scr = el('div', { class: 'ph-scr' + (P.state === 'off' ? ' off' : '') },
    el('div', { class: 'ph-top' }, el('span', {}, new Date().toTimeString().slice(0, 5)), el('b', {}, P.dn ? `Ext ${P.dn}` : '')),
    el('div', { class: 'ph-line' }, el('span', { class: 'ph-ln' }, '1'), P.dn || '—'),
    el('div', { class: 'ph-st' }, ST[P.state] || P.state), el('div', { class: 'ph-dig' }, w.digits || ' '),
    el('div', { class: 'ph-why' }, P.state === 'unreg' ? (P.why ? `Sabab: ${P.why}` : (d.tftp ? `TFTP: ${d.tftp}` : "DHCP option 150 (TFTP) yo'q")) : ''));
  const key = k => el('button', { class: 'ph-key', disabled: P.state !== 'idle' ? '' : null, onclick: () => { w.digits = (w.digits + k).slice(0, 12); renderWin(w); } }, k);
  const pad = el('div', { class: 'ph-pad' }, ...'123456789*0#'.split('').map(key));
  const act = el('div', { class: 'ph-act' },
    el('button', { class: 'ph-call', disabled: P.state === 'idle' && w.digits ? null : P.state === 'ringing' ? null : '', onclick: () => { if (P.state === 'ringing') phoneAction(d, 'answer'); else { phoneAction(d, 'dial', w.digits); w.digits = ''; } renderWin(w); } }, P.state === 'ringing' ? 'Answer' : 'Dial'),
    el('button', { class: 'ph-end', onclick: () => { if (['calling', 'ringing', 'connected', 'busy'].includes(P.state)) phoneAction(d, 'hang'); w.digits = ''; if (P.state === 'busy') P.state = 'idle'; renderWin(w); } }, 'End Call'),
    el('button', { class: 'ph-clr', onclick: () => { w.digits = w.digits.slice(0, -1); renderWin(w); } }, '⌫'));
  const box = el('div', { class: 'phone' + (soft ? ' soft' : '') }, scr, pad, act);
  if (soft) {
    const t = inpT(d.tftp || P.tftp || '', v => { P.tftp = v; }, 'masalan 10.0.0.1');
    box.prepend(el('div', { class: 'gs' }, el('div', { class: 'gs-t' }, 'Cisco IP Communicator'), F('TFTP / CME server', t), F('Holat', el('span', {}, ST[P.state] || P.state)),
      el('div', { class: 'gs-btns' }, el('button', { class: 'btn sm', onclick: () => { P.tftp = t.value.trim(); if (!validIp(P.tftp)) return toast("TFTP server IP manzilini kiriting", 'warn'); phoneRegister(d); renderWin(w); } }, "Ro'yxatdan o'tish"))));
  } else box.append(el('div', { class: 'small muted', style: 'margin-top:6px' }, `Quvvat: ${isOn(d) ? (d.adapter ? 'adapter' : 'PoE (switch)') : "yo'q — Physical bo'limida adapterni ulang yoki PoE switchga (3560/3650 PS) ulang"}`));
  b.append(box);
}
// --- Sniffer ---
function snifferUI(d, b, w) {
  const cap = d.cap || [], flt = w.flt || 'ALL';
  const types = ['ALL', ...Object.keys(PCOL)];
  const list = cap.filter(c => flt === 'ALL' || protoOf(c.f) === flt).slice(-120);
  const info = frameInfo;
  const tbl = el('table', { class: 'pp-tbl snf' }, el('tr', {}, ...['Vaqt', 'Port', 'Manba MAC', 'Qabul MAC', 'VLAN', 'Protokol', "Ma'lumot"].map(t => el('th', {}, t))),
    ...list.map(c => el('tr', { class: w.sel === c ? 'cur' : '', onclick: () => { w.sel = c; renderWin(w); } }, el('td', {}, c.t.toFixed(3)), el('td', {}, shortIf(c.port)), el('td', {}, c.f.src), el('td', {}, c.f.dst), el('td', {}, c.f.vlan ?? ''), el('td', {}, protoOf(c.f)), el('td', {}, info(c.f)))));
  b.append(el('div', { class: 'snf-bar' }, el('b', {}, `Ushlangan kadrlar: ${cap.length}`), selT(types.map(t => [t, t === 'ALL' ? 'Hammasi' : t]), flt, v => { w.flt = v; renderWin(w); }),
    el('button', { class: 'btn ghost sm', onclick: () => { d.cap = []; w.sel = null; renderWin(w); } }, 'Tozalash'), el('span', { class: 'small muted' }, "Sniffer ikki porti orasidan o'tgan barcha kadrlarni ko'rsatadi")),
    el('div', { class: 'snf-wrap' }, tbl), w.sel ? el('pre', { class: 'insp' }, JSON.stringify(w.sel.f, (k, v) => k === 'id' ? undefined : v, 1)) : '');
}
// kadrning qisqa tavsifi (Sniffer va simulyatsiya hodisalari jadvali uchun)
function frameInfo(f) { return f.ip6 || (f.pppoe && !f.ip) ? info6(f) : f.arp ? (f.arp.op === 'req' ? `Who has ${f.arp.tip}? Tell ${f.arp.sip}` : `${f.arp.sip} is at ${f.arp.smac}`) : f.ip ? `${f.ip.src} → ${f.ip.dst}${f.ip.icmp ? ' ICMP ' + f.ip.icmp.type : f.ip.app ? ' ' + f.ip.app.toUpperCase() : ''} TTL=${f.ip.ttl}` : ''; }
// --- Access Point ---
const info6 = f => { const p = f.ip6; if (!p) return `PPPoE ${(f.pppoe.op || '').toUpperCase()}${f.pppoe.sid ? ' session ' + f.pppoe.sid : ''}`; const n = p.nd; return `${p.src} → ${p.dst}${n ? ` ${{ ns: 'Neighbor Solicitation', na: 'Neighbor Advertisement', rs: 'Router Solicitation', ra: 'Router Advertisement' }[n.op]}${n.target ? ' ' + n.target : ''}` : p.icmp ? ' ICMPv6 ' + p.icmp.type : p.app ? ' ' + p.app.toUpperCase() : ''} HL=${p.ttl}`; };
function apCfg(d, b, w) {
  const A = d.ap, port = visPorts(d)[0], cl = [...d.ifaces.values()].filter(p => p.kind === 'radio' && p.link).map(p => (p.link.a === p ? p.link.b : p.link.a).dev.name);
  const on = el('input', { type: 'checkbox' }); on.checked = A.on !== false; on.onchange = () => { A.on = on.checked; net.emit('topo'); };
  b.append(el('div', { class: 'gs' }, el('div', { class: 'gs-t' }, 'Wireless (Port 1)'), F('Port Status', el('label', {}, on, ' On')), F('SSID', inpT(A.ssid, v => { A.ssid = v || 'Default'; net.emit('topo'); })),
    F('Channel', selT([1, 6, 11].map(c => [c, String(c)]), A.ch || 1, v => { A.ch = +v; })), F('Authentication', selT(AUTH, A.auth, v => { A.auth = v; net.emit('topo'); renderWin(w); })),
    A.auth !== 'none' ? F('PSK Pass Phrase', inpT(A.key, v => { if (A.auth !== 'wep' && v.length < 8) return toast("Kalit kamida 8 belgi bo'lishi kerak", 'warn'); A.key = v; net.emit('topo'); })) : '',
    F('Ulangan mijozlar', el('span', {}, cl.length ? cl.join(', ') : "yo'q")), F('Ethernet port', el('span', {}, `${port ? port.name : ''}${port && port.link ? ' — ulangan' : ' — ulanmagan'}`))));
}
// --- uy routeri (WRT300N, Home Router, Home Gateway) ---
function homeGui(d, b, w) {
  const wan = d.ifaces.get('Internet'), lan = d.svis.get(1), pool = d.pools.get('LAN'), A = d.ap, oct = ip => +String(ip).split('.')[3];
  const sec = (t, ...rows) => el('div', { class: 'gs', style: 'margin-bottom:8px' }, el('div', { class: 'gs-t' }, t), ...rows);
  const ppp = wan.x.ppp && wan.x.ppp.on, wanMode = ppp ? 'pppoe' : wan.dhcpClient ? 'dhcp' : 'static';
  const apply = () => { d.arp.clear(); net._dyn = null; net.emit('topo'); renderWin(w); };
  const setWan = (k, v) => { if (k === 'mode') { if (v === 'pppoe') wan.x.ppp = { u: '', p: '', ...(wan.x.ppp || {}), on: true }; else if (wan.x.ppp) { wan.x.ppp.on = false; wan.pppc = null; } wan.dhcpClient = v === 'dhcp'; wan.ip = ''; wan.mask = ''; wan.dhcpT = -99; d.routes = d.routes.filter(r => !r.dhcp && r.net !== '0.0.0.0'); } else if (k === 'gw') { d.routes = d.routes.filter(r => r.net !== '0.0.0.0'); if (validIp(v)) d.routes.push({ net: '0.0.0.0', mask: '0.0.0.0', nh: v }); } else wan[k] = v; apply(); };
  const dhcpOn = el('input', { type: 'checkbox' }); dhcpOn.checked = !!pool; dhcpOn.onchange = () => { if (dhcpOn.checked) d.pools.set('LAN', { network: n2ip(netOfIp(lan.ip, lan.mask)), mask: lan.mask, gw: lan.ip, dns: (pool || {}).dns || '' }); else d.pools.delete('LAN'); apply(); };
  const gwNow = (d.routes.find(r => r.net === '0.0.0.0') || {}).nh || '';
  b.append(el('div', { class: 'home-gui' },
    el('div', { class: 'home-h' }, el('b', {}, d.model), el('span', {}, 'Setup · Wireless · Status')),
    sec('Internet Setup', F('Internet Connection type', selT([['dhcp', 'Automatic Configuration - DHCP'], ['static', 'Static IP'], ['pppoe', 'PPPoE']], wanMode, v => setWan('mode', v))),
      ...(ppp ? [F('Username', inpT(wan.x.ppp.u, v => { wan.x.ppp.u = v; wan.pppc = null; wan.pppT = -99; })), F('Password', inpT(wan.x.ppp.p, v => { wan.x.ppp.p = v; wan.pppc = null; wan.pppT = -99; })), F('Holat', el('span', {}, pppUp(wan) ? `Ulangan: ${wan.ip}` : 'kutilmoqda…'))] : wanMode === 'static' ? [F('Internet IP Address', inpT(wan.ip, v => setWan('ip', v))), F('Subnet Mask', inpT(wan.mask, v => setWan('mask', v))), F('Default Gateway', inpT(gwNow, v => setWan('gw', v)))] : [F('Olingan IP', el('span', {}, wan.ip ? `${wan.ip} / ${wan.mask}  gw ${gwNow || '—'}` : 'kutilmoqda…'))])),
    sec('Network Setup', F('Router IP', inpT(lan.ip, v => { if (!validIp(v)) return toast("IP noto'g'ri", 'warn'); lan.ip = v; if (pool) { pool.gw = v; pool.network = n2ip(netOfIp(v, lan.mask)); } apply(); })), F('Subnet Mask', inpT(lan.mask, v => { if (!validMask(v)) return toast("Maska noto'g'ri", 'warn'); lan.mask = v; if (pool) { pool.mask = v; pool.network = n2ip(netOfIp(lan.ip, v)); } apply(); })),
      F('DHCP Server', el('label', {}, dhcpOn, ' Enabled')),
      ...(pool ? [F('Start IP Address', inpT(oct(d.excluded[0] ? d.excluded[0][1] : '0.0.0.99') + 1, v => { const n = +v; if (!(n > 1 && n < 255)) return; const base = lan.ip.split('.').slice(0, 3).join('.'); d.excluded = [[base + '.1', base + '.' + (n - 1)]]; apply(); })), F('DNS (klientlarga)', inpT(pool.dns, v => { pool.dns = v; }))] : [])),
    sec('Wireless', F('Network Name (SSID)', inpT(A.ssid, v => { A.ssid = v || 'Default'; apply(); })), F('Security Mode', selT(AUTH, A.auth, v => { A.auth = v; apply(); })), A.auth !== 'none' ? F('Passphrase', inpT(A.key, v => { if (v.length < 8) return toast("Kalit kamida 8 belgi", 'warn'); A.key = v; apply(); })) : ''),
    d.iotGw ? sec('IoT Server (Home Gateway)', F('Login', el('span', {}, `${d.iotGw.users[0].u} / ${d.iotGw.users[0].p}`)), F('Admin paroli', inpT(d.iotGw.users[0].p, v => { if (v) d.iotGw.users[0].p = v; })), F("Ro'yxatdagi qurilmalar", el('span', {}, Object.keys(d.iotGw.devices).join(', ') || "yo'q")), F('Shartlar', el('span', {}, String((d.iotGw.rules || []).length)))) : '',
    sec('Status', F('DHCP mijozlari', el('span', {}, [...d.leases.values()].join(', ') || "yo'q")), F('NAT', el('span', {}, `ichki tarmoq ${lan.ip}/${maskLen(lan.mask)} → ${wan.ip || 'Internet'}`)))));
}
const netOfIp = (ip, m) => (ip.split('.').reduce((a, x) => a * 256 + +x, 0) & m.split('.').reduce((a, x) => a * 256 + +x, 0)) >>> 0;
// --- PC Wireless ilovasi ---
function wifiApp(d, b, back) {
  const W = d.wifi || (d.wifi = { ssid: 'Default', auth: 'none', key: '' }), n = nic(d);
  if (!n || n.kind !== 'wireless') { b.append(back, el('h4', {}, 'PC Wireless'), el('p', {}, "Bu qurilmada simsiz karta yo'q. Physical bo'limida qurilmani o'chirib, WMP300N (PC) yoki WPC300N (Laptop) modulini o'rnating.")); return; }
  const ap = n.link && (n.link.a === n ? n.link.b : n.link.a).dev;
  const aps = net.devices.filter(x => x.ap && isOn(x)).flatMap(x => bssOf(x).map(y => ({ ap: y, name: x.name })));
  b.append(back, el('h4', { style: 'margin:4px 0' }, 'PC Wireless'), el('div', { class: 'gs' }, el('div', { class: 'gs-t' }, 'Link Information'), F('Holat', el('b', {}, ap ? `Ulangan: ${W.ssid} (${ap.name})` : 'Ulanmagan')), F('IP', el('span', {}, n.ip || '—'))),
    el('div', { class: 'gs', style: 'margin-top:8px' }, el('div', { class: 'gs-t' }, 'Connect — mavjud tarmoqlar'),
      el('table', { class: 'mini' }, el('tr', {}, el('th', {}, 'SSID'), el('th', {}, 'Xavfsizlik'), el('th', {}, '')), ...aps.map(a => { const k = el('input', { type: 'password', placeholder: 'kalit', style: 'width:120px' }); return el('tr', {}, el('td', {}, a.ap.ssid), el('td', {}, a.ap.auth === 'none' || !a.ap.auth ? 'Ochiq' : (AUTH.find(x => x[0] === a.ap.auth) || ['', a.ap.auth])[1]), el('td', {}, a.ap.auth !== 'none' ? k : '', el('button', { class: 'btn sm', onclick: () => { Object.assign(W, { ssid: a.ap.ssid, auth: a.ap.auth, key: k.value }); d.dhcp = d.dhcp || !n.ip; net.emit('topo'); setTimeout(() => net.emit('topo'), 600); toast(`«${a.ap.ssid}» ga ulanilmoqda…`, 'info', 1500); } }, 'Connect'))); }))));
}
// --- Email ilovasi ---
function mailApp(d, b, back, w) {
  const M = d.mail || (d.mail = { name: '', addr: '', server: '', user: '', pass: '', inbox: [] }), sub = w.mailTab || 'inbox';
  const tabs = el('div', { class: 'gs-btns', style: 'margin:6px 0' }, ...[['inbox', 'Pochta'], ['compose', 'Yangi xat'], ['cfg', 'Sozlamalar']].map(([k, t]) => el('button', { class: 'btn ' + (k === sub ? 'sm' : 'ghost sm'), onclick: () => { w.mailTab = k; renderWin(w); } }, t)));
  b.append(back, el('h4', { style: 'margin:4px 0' }, 'Email'), tabs);
  if (sub === 'cfg') { b.append(el('div', { class: 'gs' }, ...[['name', 'Ismingiz'], ['addr', 'Email manzil (ali@tatu.uz)'], ['server', 'Pochta serveri (IP yoki nom)'], ['user', 'Foydalanuvchi'], ['pass', 'Parol']].map(([k, t]) => F(t, inpT(M[k], v => { M[k] = v; }))))); return; }
  if (sub === 'compose') {
    const to = inpT('', null, 'vali@tatu.uz'), sj = inpT('', null, 'Mavzu'), bd = el('textarea', { class: 'txted', style: 'height:120px' });
    b.append(el('div', { class: 'gs' }, F('Kimga', to), F('Mavzu', sj), bd, el('div', { class: 'gs-btns', style: 'margin-top:6px' }, el('button', { class: 'btn sm', onclick: () => {
      if (!M.addr || !M.server) { w.mailTab = 'cfg'; renderWin(w); return toast("Avval Sozlamalar: email manzil va server", 'warn'); }
      mailRequest(d, M.server, { req: 'send', from: M.addr, to: to.value.trim(), subj: sj.value, body: bd.value }, r => { toast(r.ok ? 'Xat yuborildi' : r.err, r.ok ? 'ok' : 'err', 2200); });
    } }, 'Yuborish'))));
    return;
  }
  b.append(el('div', { class: 'gs-btns' }, el('button', { class: 'btn sm', onclick: () => { if (!M.server) return toast('Avval Sozlamalar', 'warn'); mailRequest(d, M.server, { req: 'get', user: M.user, pass: M.pass }, r => { if (r.mails) { M.inbox.push(...r.mails); toast(r.ok, 'ok', 1500); } else toast(r.err, 'err', 2200); renderWin(w); }); } }, 'Qabul qilish')),
    el('table', { class: 'pp-tbl', style: 'margin-top:6px' }, el('tr', {}, el('th', {}, 'Kimdan'), el('th', {}, 'Mavzu')), ...M.inbox.slice().reverse().map(m => el('tr', { class: w.mail === m ? 'cur' : '', onclick: () => { w.mail = m; renderWin(w); } }, el('td', {}, m.from), el('td', {}, m.subj)))),
    w.mail ? el('pre', { class: 'insp', style: 'background:#fff;color:#111;border:1px solid #cbd5e1;white-space:pre-wrap' }, `Kimdan: ${w.mail.from}\nMavzu: ${w.mail.subj}\n\n${w.mail.body}`) : '');
}
// --- server: Email xizmati ---
function emailService(S2, main, w) {
  const E = S2.email, u = inpT('', null, 'ali'), p = inpT('', null, 'parol');
  const on = el('input', { type: 'checkbox' }); on.checked = E.on; on.onchange = () => { E.on = on.checked; };
  main.append(el('h4', { style: 'margin-top:0' }, 'EMAIL (SMTP / POP3)'), F('Xizmat', el('label', {}, on, ' On')), F('Domain Name', inpT(E.domain, v => { E.domain = v; })),
    el('div', { class: 'gs-btns', style: 'margin:6px 0' }, u, p, el('button', { class: 'btn sm', onclick: () => { if (!u.value.trim()) return; E.users = (E.users || []).filter(x => x.u !== u.value.trim()); E.users.push({ u: u.value.trim(), p: p.value }); renderWin(w); } }, "Qo'shish")),
    el('table', { class: 'mini' }, el('tr', {}, el('th', {}, 'Foydalanuvchi'), el('th', {}, 'Xatlar'), el('th', {}, '')), ...(E.users || []).map((x, k) => el('tr', {}, el('td', {}, `${x.u}@${E.domain || '…'}`), el('td', {}, ((E.boxes || {})[x.u] || []).length), el('td', {}, el('button', { class: 'btn ghost sm', onclick: () => { E.users.splice(k, 1); renderWin(w); } }, "O'chirish"))))));
}
function guiTab(w, b) {
  const d = w.dev;
  if (d.type === 'thing') return UI.thingGui(d, b, w); if (d.sku === 'TV') return UI.tvGui(d, b, w); if (d.sku === 'Phone') return UI.analogGui(d, b, w);
  if (d.type === 'ipphone') return phoneUI(d, b, w);
  if (d.iot) return iotGui(d, b, w);
  if (d.type === 'sniffer') return snifferUI(d, b, w);
  if (d.home) { homeGui(d, b, w); return UI.homeExtra(d, b, w); }
}

// ====================================================================
//  IoT: qurilma GUI si, IoT server sozlamasi, IoT Monitor (PC), server IoT xizmati
// ====================================================================
const iotImg = d => iconURL('iot-' + d.iot.kind + (iotActive(d.iot.kind, d.iot.state) ? '-on' : ''));
function iotCtl(a, val, set) {
  if (a.ro) return el('b', {}, a.t === 'bool' ? (val ? 'Ha' : "Yo'q") : `${val}${a.u ? ' ' + a.u : ''}`);
  if (a.t === 'bool') return el('button', { class: 'tgl' + (val ? ' on' : ''), onclick: () => set(!val) }, el('i'), val ? 'On' : 'Off');
  if (a.t === 'enum') return el('div', { class: 'seg' }, ...a.o.map(o => el('button', { class: o === val ? 'on' : '', onclick: () => set(o) }, o)));
  const r = el('input', { type: 'range', min: a.min, max: a.max, value: val, style: 'width:160px' }), lab = el('b', {}, `${val}${a.u ? ' ' + a.u : ''}`);
  r.oninput = () => { lab.textContent = `${r.value}${a.u ? ' ' + a.u : ''}`; }; r.onchange = () => set(+r.value);
  return el('div', { style: 'display:flex;gap:8px;align-items:center' }, r, lab);
}
function iotGui(d, b, w) {
  const K = IOT[d.iot.kind], S0 = d.iot.state, t = iotTarget(d);
  const st = !isOn(d) ? "Quvvat o'chiq" : !nic(d).ip ? (nic(d).link ? 'IP manzil kutilmoqda (DHCP)…' : `Tarmoqqa ulanmagan — SSID «${(d.wifi || {}).ssid}» li AP/Home Gateway kerak`) : d.iot.server === 'none' ? 'IoT server tanlanmagan (Config)' : d.iot.reg ? `Ro'yxatdan o'tgan: ${d.iot.server === 'gw' ? 'Home Gateway' : 'Server'} ${t}` : d.iot.why || `Ro'yxatdan o'tmoqda: ${t || '—'}…`;
  b.append(el('div', { class: 'iot-gui' },
    el('div', { class: 'iot-hero' }, el('img', { src: iotImg(d), alt: '' }), el('div', {}, el('h4', { style: 'margin:0' }, d.name), el('div', { class: 'small muted' }, `${K.n} · ${K.sensor ? 'Sensor' : 'Aktuator'}`), el('div', { class: 'iot-st ' + (d.iot.reg ? 'ok' : '') }, st))),
    el('div', { class: 'gs' }, el('div', { class: 'gs-t' }, 'Holat va boshqaruv'), ...K.a.map(a => F(a.n, iotCtl(a, S0[a.k], v => { iotSet(d, { [a.k]: v }); renderWin(w); }))),
      el('div', { class: 'gs-btns', style: 'margin-top:8px' }, el('button', { class: 'btn ghost sm', onclick: () => { iotSet(d, iotToggle(d.iot.kind, { ...d.iot.state })); renderWin(w); } }, K.sensor ? 'Hodisani taqlid qilish (Alt+bosish)' : 'Almashtirish (Alt+bosish)'))),
    el('p', { class: 'small muted' }, "Ish maydonida qurilmani Alt bilan bossangiz ham holati o'zgaradi. Masofadan boshqarish: PC → Desktop → IoT Monitor.")));
}
function iotServerCfg(d, w) {
  const I = d.iot, mode = selT([['none', 'None'], ['gw', 'Home Gateway'], ['remote', 'Remote Server']], I.server, v => { I.server = v; I.reg = false; I.t = -99; renderWin(w); });
  const rows = [F('IoT Server', mode)];
  if (I.server === 'remote') rows.push(F('Server Address', inpT(I.srvIp, v => { I.srvIp = v; })), F('User Name', inpT(I.user, v => { I.user = v; })), F('Password', inpT(I.pass, v => { I.pass = v; })),
    el('div', { class: 'gs-btns' }, el('button', { class: 'btn sm', onclick: () => { I.reg = false; I.t = -99; toast('Serverga ulanmoqda…', 'info', 1200); } }, 'Connect')));
  rows.push(F('Holat', el('span', {}, I.reg ? "Ro'yxatdan o'tgan" : I.why || 'Ulanmagan')));
  return el('fieldset', { class: 'gs-f' }, el('legend', {}, 'IoT Server'), ...rows);
}
// --- PC: IoT Monitor (brauzerdagi boshqaruv paneli) ---
function iotMonitorApp(d, b, back, w) {
  const Sx = w.iotS || (w.iotS = { ip: d.gateway || '', user: 'admin', pass: 'admin', data: null, tab: 'dev' });
  b.append(back, el('h4', { style: 'margin:4px 0' }, 'IoT Monitor'));
  const call = (msg, after) => iotRequest(d, Sx.ip, { ...msg, user: Sx.user, pass: Sx.pass }, m => { if (m.res === 'list') { Sx.data = m; after && after(); } else { toast(m.res === 'denied' ? "Login yoki parol noto'g'ri" : m.why || 'Xato', 'err', 2200); if (m.res === 'denied') Sx.data = null; } if (w.app === 'iot') renderWin(w); });
  if (!Sx.data) {
    const ip = inpT(Sx.ip, v => { Sx.ip = v; }, '192.168.25.1'), u = inpT(Sx.user, v => { Sx.user = v; }), p = inpT(Sx.pass, v => { Sx.pass = v; });
    b.append(el('div', { class: 'gs' }, el('div', { class: 'gs-t' }, 'IoT Server Login'), F('Server manzili', ip), F('Username', u), F('Password', p),
      el('div', { class: 'gs-btns' }, el('button', { class: 'btn sm', onclick: () => { Sx.ip = ip.value.trim(); Sx.user = u.value.trim(); Sx.pass = p.value; call({ op: 'list' }); } }, 'Sign In'),
        el('button', { class: 'btn ghost sm', onclick: () => { Sx.ip = ip.value.trim(); Sx.user = u.value.trim(); Sx.pass = p.value; call({ op: 'signup' }, () => toast("Hisob yaratildi", 'ok', 1400)); } }, 'Sign Up')),
      el('p', { class: 'small muted' }, "Home Gateway: 192.168.25.1, login admin / admin. Server: IP manzili va Services → IoT da yaratilgan hisob.")));
    return;
  }
  const D = Sx.data.devices || [], R = Sx.data.rules || [];
  b.append(el('div', { class: 'gs-btns', style: 'margin:4px 0 8px' }, ...[['dev', 'Home / Devices'], ['cond', 'Conditions']].map(([k, t]) => el('button', { class: 'btn ' + (Sx.tab === k ? 'sm' : 'ghost sm'), onclick: () => { Sx.tab = k; renderWin(w); } }, t)),
    el('button', { class: 'btn ghost sm', onclick: () => call({ op: 'list' }) }, 'Yangilash'), el('button', { class: 'btn ghost sm', onclick: () => { Sx.data = null; renderWin(w); } }, 'Sign Out'), el('span', { class: 'small muted' }, `${Sx.ip} · ${D.length} qurilma`)));
  if (Sx.tab === 'dev') {
    if (!D.length) b.append(el('p', { class: 'small muted' }, "Ro'yxatdan o'tgan qurilma yo'q. Qurilmaning Config bo'limida IoT Server ni tanlang."));
    for (const x of D) {
      const K = IOT[x.kind]; if (!K) continue;
      b.append(el('div', { class: 'iot-row' }, el('img', { src: iconURL('iot-' + x.kind + (iotActive(x.kind, x.state) ? '-on' : '')), alt: '' }), el('div', { class: 'iot-rn' }, el('b', {}, x.name), el('span', { class: 'small muted' }, `${K.n} · ${x.ip}`)),
        el('div', { class: 'iot-rc' }, ...K.a.map(a => el('div', { class: 'iot-att' }, el('span', { class: 'small' }, a.n), iotCtl(a, x.state[a.k], v => call({ op: 'set', dev: x.name, attr: a.k, value: v })))))));
    }
    clearTimeout(w.iotT); w.iotT = setTimeout(() => { if (w.app === 'iot' && w.el.isConnected && Sx.data && !w.el.contains(document.activeElement)) call({ op: 'list' }); }, 2500);
    return;
  }
  // shartlar: Agar [qurilma].[atribut] [op] [qiymat] bo'lsa → [qurilma].[atribut] = [qiymat]
  const attrsOfDev = n => { const x = D.find(y => y.name === n); return x && IOT[x.kind] ? IOT[x.kind].a : []; };
  const nf = Sx.nf || (Sx.nf = { name: 'Rule ' + (R.length + 1), cd: D[0] && D[0].name, ca: '', op: '=', cv: 'true', ad: D[0] && D[0].name, aa: '', av: 'true' });
  const devSel = (k, ak) => selT(D.map(x => [x.name, x.name]), nf[k], v => { nf[k] = v; nf[ak] = (attrsOfDev(v)[0] || {}).k || ''; renderWin(w); });
  const atSel = (dk, k, ro) => { const A = attrsOfDev(nf[dk]).filter(a => ro || !a.ro); if (!nf[k] && A[0]) nf[k] = A[0].k; return selT(A.map(a => [a.k, a.n]), nf[k], v => { nf[k] = v; }); };
  b.append(el('table', { class: 'pp-tbl' }, el('tr', {}, ...['On', 'Nomi', 'Shart', 'Harakat', ''].map(t => el('th', {}, t))),
    ...R.map((r, i) => el('tr', {}, el('td', {}, (() => { const c = el('input', { type: 'checkbox' }); c.checked = r.on !== false; c.onchange = () => { r.on = c.checked; call({ op: 'rules', rules: R }); }; return c; })()), el('td', {}, r.name),
      el('td', {}, `${r.cond.dev}.${r.cond.attr} ${r.cond.op} ${r.cond.val}`), el('td', {}, r.acts.map(a => `${a.dev}.${a.attr} = ${a.val}`).join('; ')),
      el('td', {}, el('button', { class: 'pp-ic del', onclick: () => { R.splice(i, 1); call({ op: 'rules', rules: R }); } }, '✕'))))));
  if (D.length) b.append(el('div', { class: 'gs', style: 'margin-top:8px' }, el('div', { class: 'gs-t' }, "Yangi shart qo'shish"), F('Nomi', inpT(nf.name, v => { nf.name = v; })),
    F('Agar (If)', el('div', { class: 'gs-btns' }, devSel('cd', 'ca'), atSel('cd', 'ca', true), selT(['=', '!=', '>', '<', '>=', '<='].map(o => [o, o]), nf.op, v => { nf.op = v; }), inpT(nf.cv, v => { nf.cv = v; }, 'true / On / 30'))),
    F('Unda (Then)', el('div', { class: 'gs-btns' }, devSel('ad', 'aa'), atSel('ad', 'aa'), inpT(nf.av, v => { nf.av = v; }, 'true / High'))),
    el('div', { class: 'gs-btns' }, el('button', { class: 'btn sm', onclick: () => {
      const A = attrsOfDev(nf.ad).find(a => a.k === nf.aa), val = A && A.t === 'bool' ? /^(true|on|1|ha)$/i.test(nf.av) : A && A.t === 'num' ? +nf.av : nf.av;
      R.push({ name: nf.name, on: true, cond: { dev: nf.cd, attr: nf.ca, op: nf.op, val: nf.cv }, acts: [{ dev: nf.ad, attr: nf.aa, val }] }); Sx.nf = null; call({ op: 'rules', rules: R });
    } }, "Qo'shish")),
    el('p', { class: 'small muted' }, "Masalan: SmokeDetector0 · Tutun aniqlandi = true → Siren0 · Chalinmoqda = true. Qiymat: true/false, On/Off/High, raqam.")));
}
// --- Server: IoT xizmati ---
function iotService(S2, main, w) {
  const I = S2.iot, u = inpT('', null, 'foydalanuvchi'), p = inpT('', null, 'parol');
  const on = el('input', { type: 'checkbox' }); on.checked = I.on; on.onchange = () => { I.on = on.checked; renderWin(w); };
  const D = Object.values(I.devices || {});
  main.append(el('h4', { style: 'margin-top:0' }, 'IoT (Registration Server)'), F('Xizmat', el('label', {}, on, ' On')),
    el('div', { class: 'gs-btns', style: 'margin:6px 0' }, u, p, el('button', { class: 'btn sm', onclick: () => { if (!u.value.trim()) return; I.users = (I.users || []).filter(x => x.u !== u.value.trim()); I.users.push({ u: u.value.trim(), p: p.value }); renderWin(w); } }, "Hisob qo'shish")),
    el('table', { class: 'mini' }, el('tr', {}, el('th', {}, 'Hisob'), el('th', {}, '')), ...(I.users || []).map((x, k) => el('tr', {}, el('td', {}, x.u), el('td', {}, el('button', { class: 'btn ghost sm', onclick: () => { I.users.splice(k, 1); renderWin(w); } }, "O'chirish"))))),
    el('h4', {}, `Ro'yxatdan o'tgan qurilmalar (${D.length})`), el('table', { class: 'mini' }, ...D.map(x => el('tr', {}, el('td', {}, x.name), el('td', {}, (IOT[x.kind] || {}).n || x.kind), el('td', {}, x.ip)))),
    el('p', { class: 'small muted' }, "Qurilma: Config → IoT Server → Remote Server, shu server IP, hisob login/paroli → Connect."));
}

// ---- Terminal vidjeti ----
const terms = new Set();
function makeTerm(b, o) {
  const t = el('div', { class: 'term' }), pre = el('span'), line = el('div'), pr = el('span', { class: 'pr' }), inp = el('input', { spellcheck: 'false', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', enterkeyhint: 'send' });
  line.append(pr, inp); t.append(pre, line); b.append(t);
  let hi = -1; const hist = o.hist;
  const draw = () => { const lg = o.log(); pre.textContent = lg; pr.textContent = o.prompt(); inp.style.setProperty('width', !o.prompt() && lg && !lg.endsWith('\n') ? '10ch' : 'calc(100% - ' + (o.prompt().length + 2) + 'ch)', 'important'); inp.type = o.password && o.password() ? 'password' : 'text'; line.style.display = o.busy && o.busy() ? 'none' : ''; t.scrollTop = t.scrollHeight; };
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') { const v = inp.value; inp.value = ''; hi = -1; if (v.trim() && !(o.password && o.password())) hist.push(v); o.exec(v); draw(); }
    else if (e.key === 'Tab') { e.preventDefault(); if (o.complete) inp.value = o.complete(inp.value); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hist.length) { hi = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1); inp.value = hist[hi]; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (hi >= 0) { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ''; if (hi === hist.length) hi = -1; } }
    else if (e.key === 'z' && e.ctrlKey) { e.preventDefault(); o.ctrlZ && o.ctrlZ(); draw(); }
    else if (e.key === 'F6' && e.ctrlKey) { e.preventDefault(); inp.blur(); }
  });
  // telefon klaviaturasida Tab, strelka va Ctrl yo'q: ular terminal ostida tugma bo'lib turadi
  if (matchMedia('(pointer: coarse)').matches || matchMedia('(max-width: 860px)').matches) {
    const sim = (key, x = {}) => { inp.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...x })); inp.focus({ preventScroll: true }); }, k = (n, l, f) => el('button', { type: 'button', class: 'notr', 'aria-label': l, onpointerdown: e => e.preventDefault(), onclick: f }, n);
    b.append(el('div', { class: 'term-keys' }, k('Tab', 'Tab', () => sim('Tab')), k('↑', 'Oldingi buyruq', () => sim('ArrowUp')), k('↓', 'Keyingi buyruq', () => sim('ArrowDown')), k('?', '?', () => { inp.value += '?'; sim('Enter'); }), o.ctrlZ ? k('Ctrl+Z', 'Ctrl+Z', () => sim('z', { ctrlKey: true })) : null, k('↵', 'Yuborish', () => sim('Enter')))); b.classList.add('has-keys');
    // klaviatura ochilganda terminal ko'rinib turgan joyning hammasini egallaydi
    const vv = window.visualViewport, fit = () => { if (!t.isConnected) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); return; } const on = document.activeElement === inp && (vv.height < innerHeight - 90 || vv.height < 250); b.classList.toggle('kb', on); b.style.top = on ? vv.offsetTop + 'px' : ''; b.style.height = on ? vv.height + 'px' : ''; t.scrollTop = t.scrollHeight; };
    if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); inp.addEventListener('focus', () => setTimeout(fit, 80)); inp.addEventListener('blur', () => setTimeout(fit, 80)); }
  }
  t.addEventListener('mouseup', () => { if (!getSelection().toString()) inp.focus(); });
  // bir necha qatorli konfiguratsiyani joylash — har bir qator alohida buyruq
  inp.addEventListener('paste', e => { const txt = (e.clipboardData || window.clipboardData).getData('text'); if (!/\n/.test(txt)) return; e.preventDefault(); for (const L of txt.replace(/\r/g, '').split('\n')) { if (!L.trim()) continue; if (L.trim()[0] !== '!') hist.push(L); o.exec(L); } draw(); });
  const rec = { draw, key: o.key, el: t }; terms.add(rec);
  new MutationObserver(() => { if (!t.isConnected) terms.delete(rec); }).observe(b, { childList: true });
  draw(); setTimeout(() => inp.focus(), 0);
  return rec;
}
function refreshTerms() { for (const t of terms) if (t.el.isConnected) t.draw(); }
function iosOf(d) {
  if (!d.cli) { d.cliLog = ''; d.cli = new IOS(d, txt => { d.cliLog += txt; if (d.cliLog.length > 60000) d.cliLog = d.cliLog.slice(-50000); refreshTerms(); }); }
  // konsolni avval 3D dagi PuTTY ochgan bo'lishi mumkin: chiqish ikkala oynaga ham boradi
  if (!d.cliHist) d.cliHist = []; if (H.cliOut) d.cli.out0 = txt => { d.cliLog = (d.cliLog + txt).slice(-60000); refreshTerms(); H.cliOut(d); };
  d.cli.boot(); return d.cli;
}
function termIOS(d, b) {
  const c = iosOf(d), box = el('div', { class: 'cli-box' }), bar = el('div', { class: 'cli-bar' });
  b.append(el('div', { class: 'cli-t' }, 'IOS Command Line Interface'), box, bar);
  const runLines = txt => { for (const L of txt.replace(/\r/g, '').split('\n')) { if (!L.trim() && !c.dialog && !c.asking) continue; d.cliLog += c.prompt() + (c.pw ? '' : L) + '\n'; c.exec(L); } refreshTerms(); };
  bar.append(el('span', { class: 'small muted' }, 'Ctrl+F6 to exit CLI focus'), el('span', { style: 'flex:1' }),
    el('button', { class: 'btn ghost sm', onclick: () => { const t = getSelection().toString() || d.cliLog; navigator.clipboard ? navigator.clipboard.writeText(t).then(() => toast('Nusxa olindi', 'ok', 1200), () => toast("Clipboard'ga yozib bo'lmadi", 'warn')) : toast("Clipboard yo'q", 'warn'); } }, 'Copy'),
    el('button', { class: 'btn ghost sm', onclick: async () => { try { runLines(await navigator.clipboard.readText()); } catch { toast("Clipboard'ni o'qib bo'lmadi — terminalga Ctrl+V bilan joylang", 'warn', 2600); } } }, 'Paste'));
  makeTerm(box, { key: d, hist: d.cliHist, log: () => d.cliLog, prompt: () => c.prompt(), password: () => !!c.pw, complete: v => c.complete(v),
    exec: v => { if (!c.remote) d.cliLog += c.prompt() + (c.pw ? '' : v) + '\n'; c.exec(v); }, ctrlZ: () => { if (!c.remote && !['user', 'priv'].includes(c.mode)) { d.cliLog += c.prompt() + '^Z\n'; c.end(); } } });
}

// ---- Router / switch konfiguratsiya (GUI + ekvivalent IOS buyruqlari) ----
function cfgNet(w, b) {
  const d = w.dev, sel = w.cfgSel || 'Settings';
  const nav = el('div', { class: 'cfg-nav' }), main = el('div', { class: 'cfg-main' }), wrap = el('div', { class: 'cfg' }, nav, main);
  const item = (k, t) => nav.append(el('button', { class: sel === k ? 'on' : '', onclick: () => { w.cfgSel = k; renderWin(w); } }, t));
  nav.append(el('div', { class: 'grp' }, 'GLOBAL')); item('Settings', 'Settings'); item('Algo', 'Algorithm Settings');
  if (d.type === 'router' || d.l3cap) { nav.append(el('div', { class: 'grp' }, 'ROUTING')); item('Static', 'Static'); item('RIP', 'RIP'); }
  if (d.type === 'switch') { nav.append(el('div', { class: 'grp' }, 'SWITCHING')); item('VLAN', 'VLAN Database'); }
  nav.append(el('div', { class: 'grp' }, 'INTERFACE')); for (const p of d.ifaces.values()) if (!['radio', 'async'].includes(p.kind)) item(p.name, p.name);
  const eq = el('pre'); eq.textContent = w.eqLog || '';
  const run = lines => { const tmp = new IOS(d, t => { w.eqLog = (w.eqLog || '') + t; }); tmp.mode = 'config'; for (const L of lines) { w.eqLog = (w.eqLog || '') + d.hostname + '(config' + ({ config: '', vlan: '-vlan', router: '-router', dhcp: '-dhcp' }[tmp.mode] ?? '-if') + ')#' + L + '\n'; tmp.exec(L); } net.emit('topo'); };
  const row = (lbl, inp) => el('div', { class: 'row' }, el('label', {}, lbl), inp);
  if (sel === 'Settings') {
    const dn = el('input', { type: 'text', value: d.name }), hn = el('input', { type: 'text', value: d.hostname });
    dn.onchange = () => { if (!net.devices.some(x => x !== d && x.name === dn.value) && dn.value.trim()) { d.name = dn.value.trim(); net.emit('topo'); } };
    hn.onchange = () => run([`hostname ${hn.value.trim()}`]);
    const priv = (cmd) => { let o = ''; const t = new IOS(d, x => { o += x; }); t.booted = true; t.mode = 'priv'; t.exec(cmd); w.eqLog = (w.eqLog || '') + d.hostname + '#' + cmd + '\n'; return o; };
    const dl = (name, text) => { const a2 = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })), download: name }); a2.click(); setTimeout(() => URL.revokeObjectURL(a2.href), 2000); };
    const pick = cb => { const f = el('input', { type: 'file', accept: '.txt,.cfg,.conf' }); f.onchange = async () => { if (f.files[0]) cb(await f.files[0].text()); }; f.click(); };
    const cfgLines = txt => txt.replace(/\r/g, '').split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('!') && !/^(Building|Current configuration|version|end$)/.test(x));
    const btns = (...B) => el('div', { class: 'gs-btns' }, ...B.map(([t, f]) => el('button', { class: 'btn ghost sm', onclick: f }, t)));
    main.append(el('div', { class: 'gs' }, el('div', { class: 'gs-t' }, 'Global Settings'), row('Display Name', dn), row('Hostname', hn),
      row('NVRAM', btns(['Erase', () => { priv('erase startup-config'); renderWin(w); toast('NVRAM tozalandi (startup-config o\'chirildi)', 'info', 1600); }], ['Save', () => { iosOf(d).save(); w.eqLog = (w.eqLog || '') + d.hostname + '#copy running-config startup-config\n[OK]\n'; renderWin(w); toast('Konfiguratsiya NVRAM ga saqlandi', 'ok', 1500); }])),
      row('Startup Config', btns(['Load...', () => pick(txt => { run(cfgLines(txt)); iosOf(d).save(); renderWin(w); toast('Fayl startup-config sifatida yuklandi', 'ok', 1600); })], ['Export...', () => { if (!d.saved) return toast('startup-config yo\'q — avval Save', 'warn'); dl(`${d.hostname}_startup-config.txt`, priv('show startup-config')); renderWin(w); }])),
      row('Running Config', btns(['Export...', () => { dl(`${d.hostname}_running-config.txt`, priv('show running-config')); renderWin(w); }], ['Merge...', () => pick(txt => { run(cfgLines(txt)); renderWin(w); toast('Fayl running-config ga qo\'shildi', 'ok', 1600); })]))));
  } else if (sel === 'Algo') {
    main.append(el('div', { class: 'gs' }, el('div', { class: 'gs-t' }, 'Algorithm Settings'), el('p', { class: 'small' }, "Simulyatordagi vaqtlar (Packet Tracer kabi soddalashtirilgan):"),
      el('table', { class: 'mini' }, ...[['STP portni yoqish (sariq → yashil)', '2.5 s'], ['ARP so\'rovini kutish', '2.5 s'], ['Ping javobini kutish', '2 s'], ['OSPF / RIP yaqinlashuvi', 'darhol'], ['MAC jadval yozuvi', 'Power Cycle gacha']].map(([k, v]) => el('tr', {}, el('td', {}, k), el('td', {}, v))))));
  } else if (sel === 'RIP') {
    const n = el('input', { type: 'text', placeholder: '192.168.1.0' }), nets = (d.rip && d.rip.nets) || [];
    main.append(el('div', { class: 'gs' }, el('div', { class: 'gs-t' }, 'RIP Routing'), row('Network', n),
      el('div', { style: 'display:flex;gap:6px;margin:6px 0' }, el('button', { class: 'btn sm', onclick: () => { if (validIp(n.value.trim())) { run(['router rip', `network ${n.value.trim()}`, 'exit']); renderWin(w); } else toast("To'g'ri tarmoq manzilini kiriting", 'warn'); } }, 'Add')),
      el('table', { class: 'mini' }, el('tr', {}, el('th', {}, 'Network Address'), el('th', {}, '')), ...nets.map(x => el('tr', {}, el('td', {}, x), el('td', {}, el('button', { class: 'btn ghost sm', onclick: () => { run(['router rip', `no network ${x}`, 'exit']); renderWin(w); } }, 'Remove')))))));
  } else if (sel === 'Static') {
    const n = el('input', { type: 'text', placeholder: '192.168.2.0' }), m = el('input', { type: 'text', placeholder: '255.255.255.0' }), h = el('input', { type: 'text', placeholder: '10.0.0.2' });
    main.append(el('h4', { style: 'margin-top:0' }, 'Statik marshrutlar'), row('Tarmoq', n), row('Maska', m), row('Keyingi hop', h),
      el('button', { class: 'btn sm', onclick: () => { run([`ip route ${n.value} ${m.value} ${h.value}`]); renderWin(w); } }, "Qo'shish"),
      el('ul', {}, ...d.routes.map(r => el('li', {}, `${r.net}/${maskLen(r.mask)} via ${r.nh} `, el('button', { class: 'btn ghost sm', onclick: () => { run([`no ip route ${r.net} ${r.mask} ${r.nh}`]); renderWin(w); } }, "o'chirish")))));
  } else if (sel === 'VLAN') {
    const n = el('input', { type: 'number', min: 2, max: 1001, placeholder: '10' }), nm = el('input', { type: 'text', placeholder: 'ADMIN' });
    main.append(el('h4', { style: 'margin-top:0' }, 'VLAN bazasi'), row('VLAN raqami', n), row('VLAN nomi', nm),
      el('div', { style: 'display:flex;gap:6px' }, el('button', { class: 'btn sm', onclick: () => { if (n.value) run([`vlan ${n.value}`, ...(nm.value ? [`name ${nm.value}`] : []), 'exit']); renderWin(w); } }, "Qo'shish"), el('button', { class: 'btn ghost sm', onclick: () => { if (n.value) run([`no vlan ${n.value}`]); renderWin(w); } }, "O'chirish")),
      el('table', { class: 'mini' }, ...[...d.vlans].filter(([v]) => v < 1002).map(([v, nmv]) => el('tr', {}, el('td', { class: 'num' }, v), el('td', {}, nmv)))));
  } else {
    const p = d.ifaces.get(sel), ifn = `interface ${p.name}`;
    const on = el('input', { type: 'checkbox' }); on.checked = p.adminUp; on.onchange = () => run([ifn, on.checked ? 'no shutdown' : 'shutdown', 'exit']);
    main.append(el('h4', { style: 'margin-top:0' }, p.name), row('Port holati', el('label', {}, on, ' Yoqilgan')), row('MAC manzil', el('input', { type: 'text', value: p.mac, disabled: '' })));
    if ((d.type === 'router' && !p.esw) || p.routed) {
      const ip = el('input', { type: 'text', value: p.ip }), mk = el('input', { type: 'text', value: p.mask });
      const ap = () => { if (validIp(ip.value) && validMask(mk.value)) run([ifn, `ip address ${ip.value} ${mk.value}`, 'exit']); };
      ip.onchange = () => { if (!mk.value && validIp(ip.value)) mk.value = +ip.value.split('.')[0] < 128 ? '255.0.0.0' : +ip.value.split('.')[0] < 192 ? '255.255.0.0' : '255.255.255.0'; ap(); }; mk.onchange = ap;
      const V = v6of(p), i6 = el('input', { type: 'text', value: V.a[0] ? `${V.a[0].ip}/${V.a[0].len}` : '', placeholder: '2001:db8:1::1/64' });
      i6.onchange = () => { run([ifn, ...V.a.map(a => `no ipv6 address ${a.ip}/${a.len}`), ...(i6.value.trim() ? [`ipv6 address ${i6.value.trim()}`] : []), 'exit']); renderWin(w); };
      main.append(row('IP manzil', ip), row('Subnet maska', mk), ...(d.fw ? [] : [row('IPv6 manzil', i6), row('Link Local', el('input', { type: 'text', value: ll6(p), disabled: '' }))]));
    } else {
      const mode = el('select', {}, el('option', { value: 'access' }, 'Access'), el('option', { value: 'trunk' }, 'Trunk')); mode.value = p.mode;
      const vl = el('select', {}, ...[...d.vlans].filter(([v]) => v < 1002).map(([v, n]) => el('option', { value: v }, `${v}: ${n}`))); vl.value = p.accessVlan;
      mode.onchange = () => run([ifn, `switchport mode ${mode.value}`, 'exit']); vl.onchange = () => run([ifn, `switchport access vlan ${vl.value}`, 'exit']);
      main.append(row('Rejim', mode), row('Access VLAN', vl));
    }
  }
  main.append(el('div', { class: 'eq' }, el('b', { class: 'small' }, 'Equivalent IOS Commands'), eq));
  b.append(wrap); setTimeout(() => { eq.scrollTop = eq.scrollHeight; }, 0);
}

// ---- Kompyuter konfiguratsiyasi ----
function ipForm(d, onApply) {
  const i = nic(d), f = el('div', { class: 'ipform' });
  const dh = el('input', { type: 'radio', name: 'm' + d.id }), st = el('input', { type: 'radio', name: 'm' + d.id }); (d.dhcp ? dh : st).checked = true;
  const ip = el('input', { type: 'text', value: i.ip }), mk = el('input', { type: 'text', value: i.mask }), gw = el('input', { type: 'text', value: d.gateway }), dn = el('input', { type: 'text', value: d.dns });
  const msg = el('p', { class: 'small' });
  const dis = () => [ip, mk, gw, dn].forEach(x => x.disabled = dh.checked);
  const apply = () => {
    if (dh.checked) return;
    if (ip.value && !validIp(ip.value)) { msg.textContent = 'IP manzil noto\'g\'ri'; return; }
    if (ip.value && !mk.value) mk.value = +ip.value.split('.')[0] < 128 ? '255.0.0.0' : +ip.value.split('.')[0] < 192 ? '255.255.0.0' : '255.255.255.0';
    if (mk.value && !validMask(mk.value)) { msg.textContent = 'Maska noto\'g\'ri'; return; }
    Object.assign(i, { ip: ip.value.trim(), mask: mk.value.trim() }); d.gateway = gw.value.trim(); d.dns = dn.value.trim(); d.dhcp = false; d.arp.clear(); msg.textContent = ''; net.emit('topo'); onApply && onApply();
  };
  [ip, mk, gw, dn].forEach(x => x.onchange = apply);
  st.onchange = () => { d.dhcp = false; dis(); };
  dh.onchange = () => { d.dhcp = true; dis(); msg.textContent = 'DHCP so\'rovi yuborildi…'; dhcpRequest(d); const off = net.on((t, x) => { if (t === 'dhcp' && x === d) { off(); msg.textContent = d.dhcpState === 'ok' ? 'DHCP so\'rovi muvaffaqiyatli.' : 'DHCP muvaffaqiyatsiz. APIPA ishlatilmoqda.'; if (d.dhcpState !== 'ok') { Object.assign(i, { ip: '169.254.' + (1 + Math.floor(Math.random() * 250)) + '.' + (1 + Math.floor(Math.random() * 250)), mask: '255.255.0.0' }); } ip.value = i.ip; mk.value = i.mask; gw.value = d.gateway; dn.value = d.dns; } }); };
  f.append(el('div', { class: 'row' }, el('label', {}, 'Rejim'), el('div', {}, el('label', {}, dh, ' DHCP'), ' ', el('label', {}, st, ' Statik'))),
    el('div', { class: 'row' }, el('label', {}, 'IPv4 manzil'), ip), el('div', { class: 'row' }, el('label', {}, 'Subnet maska'), mk),
    el('div', { class: 'row' }, el('label', {}, 'Shlyuz (gateway)'), gw), el('div', { class: 'row' }, el('label', {}, 'DNS server'), dn),
    el('div', { class: 'row' }, el('label', {}, 'MAC manzil'), el('input', { type: 'text', value: i.mac, disabled: '' })), msg);
  dis(); return f;
}
function cfgHost(w, b) {
  const d = w.dev, sel = w.cfgSel || 'Settings', i = nic(d);
  const nav = el('div', { class: 'cfg-nav' }), main = el('div', { class: 'cfg-main' });
  const item = (k, t) => nav.append(el('button', { class: sel === k ? 'on' : '', onclick: () => { w.cfgSel = k; renderWin(w); } }, t));
  nav.append(el('div', { class: 'grp' }, 'GLOBAL')); item('Settings', 'Settings'); item('Algo', 'Algorithm Settings'); nav.append(el('div', { class: 'grp' }, 'INTERFACE')); item('NIC', nic(d).name);
  const row = (lbl, inp) => el('div', { class: 'row' }, el('label', {}, lbl), inp);
  if (sel === 'Settings') {
    const dn = el('input', { type: 'text', value: d.name }), gw = el('input', { type: 'text', value: d.gateway, disabled: d.dhcp ? '' : null }), dns = el('input', { type: 'text', value: d.dns, disabled: d.dhcp ? '' : null });
    dn.onchange = () => { if (dn.value.trim() && !net.devices.some(x => x !== d && x.name === dn.value.trim())) { d.name = dn.value.trim(); net.emit('topo'); } };
    gw.onchange = () => { if (!gw.value || validIp(gw.value.trim())) { d.gateway = gw.value.trim(); d.arp.clear(); } else toast("Gateway noto'g'ri", 'warn'); };
    dns.onchange = () => { if (!dns.value || validIp(dns.value.trim())) d.dns = dns.value.trim(); else toast("DNS noto'g'ri", 'warn'); };
    main.append(el('div', { class: 'gs' }, el('div', { class: 'gs-t' }, 'Global Settings'), row('Display Name', dn), row('Interfaces', el('input', { type: 'text', value: 'FastEthernet0', disabled: '' })),
      el('fieldset', { class: 'gs-f' }, el('legend', {}, 'Gateway/DNS IPv4'), el('div', { class: 'small muted' }, d.dhcp ? 'DHCP orqali olinadi (FastEthernet0 bo\'limida o\'zgartiriladi)' : 'Static'), row('Gateway', gw), row('DNS Server', dns)), d.iot ? iotServerCfg(d, w) : ''));
  } else if (sel === 'Algo') {
    main.append(el('div', { class: 'gs' }, el('div', { class: 'gs-t' }, 'Algorithm Settings'), el('p', { class: 'small' }, "Ping kutish vaqti — 2 s, ARP kutish — 2.5 s, DHCP so'rovi — 4 marta urinish.")));
  } else {
    const on = el('input', { type: 'checkbox' }); on.checked = i.adminUp; on.onchange = () => { i.adminUp = on.checked; net.touchLink && net.touchLink(i.link); net.emit('topo'); };
    const wl = i.kind === 'wireless', W = d.wifi || (d.wifi = { ssid: 'Default', auth: 'none', key: '' });
    if (wl) main.append(el('div', { class: 'gs', style: 'margin-bottom:8px' }, el('div', { class: 'gs-t' }, 'Wireless0'), row('SSID', inpT(W.ssid, v => { W.ssid = v || 'Default'; net.emit('topo'); })), row('Authentication', selT(AUTH, W.auth || 'none', v => { W.auth = v; net.emit('topo'); renderWin(w); })), W.auth && W.auth !== 'none' ? row('PSK Pass Phrase', inpT(W.key, v => { W.key = v; net.emit('topo'); })) : '', row('Holat', el('span', {}, i.link ? 'AP ga ulangan' : 'Ulanmagan'))));
    main.append(el('div', { class: 'gs' }, el('div', { class: 'gs-t' }, i.name), row('Port Status', el('label', {}, on, ' On')), row('Bandwidth', el('input', { type: 'text', value: wl ? '54 Mbps (802.11g)' : /Gigabit/.test(i.name) ? '1000 Mbps (Auto)' : '100 Mbps (Auto)', disabled: '' })), row('Duplex', el('input', { type: 'text', value: 'Full Duplex (Auto)', disabled: '' })),
      el('fieldset', { class: 'gs-f' }, el('legend', {}, 'IP Configuration'), ipForm(d, () => renderWin(w))), ['pc', 'laptop', 'server'].includes(d.type) ? el('fieldset', { class: 'gs-f' }, el('legend', {}, 'IPv6'), AU.form6(d, () => renderWin(w))) : ''));
  }
  b.append(el('div', { class: 'cfg' }, nav, main));
}

// ---- Desktop ilovalari ----
function desktop(w, b) {
  const d = w.dev;
  if (!w.app) {
    b.append(el('div', { class: 'desk2' }, ...DESK_APPS.map(([k, t, on]) => el('button', { class: on ? '' : 'off', title: on ? t : t + " — bu versiyada yo'q", onclick: () => { if (!on) return toast(`${t}: bu versiyada hali yo'q`, 'info', 1600); w.app = k; renderWin(w); } }, el('img', { src: deskIcon(k), alt: '' }), el('span', {}, t)))));
    return;
  }
  const back = el('button', { class: 'btn ghost sm app-back', onclick: () => { w.app = null; renderWin(w); } }, '← Desktop');
  if (w.app === 'ip') { b.append(back, el('h4', { style: 'margin:4px 0' }, 'IP Configuration'), ipForm(d), AU.form6(d, () => renderWin(w))); return; }
  if (w.app === 'cmd') { const box = el('div', { style: 'position:absolute;inset:40px 0 0 0' }); b.append(back, box); termCmd(d, box); return; }
  if (w.app === 'web') return browser(d, b, back);
  if (w.app === 'wifi') return wifiApp(d, b, back);
  if (w.app === 'iot') return iotMonitorApp(d, b, back, w);
  if (w.app === 'fw4') return UI.fwApp(d, b, back, w); if (w.app === 'mib') return UI.mibApp(d, b, back, w);
  if (['vpn', 'pppoe', 'fw6', 'netflow', 'bt'].includes(w.app)) return AU[w.app](d, b, back, w); if (w.app === 'dialup') return AU.dialup(d, b, back, w);
  if (w.app === 'mail') return mailApp(d, b, back, w);
  if (w.app === 'phone') { b.append(back); return phoneUI(d, b, w, true); }
  if (w.app === 'traffic') { w.app = null; if (H.pduDialog) H.pduDialog(); else toast("Traffic Generator 2D tarmoq laboratoriyasida ochiladi", 'info'); return renderWin(w); }
  if (w.app === 'text') { const ta = el('textarea', { class: 'txted', spellcheck: 'false' }); ta.value = d.textFile || ''; ta.oninput = () => { d.textFile = ta.value; }; b.append(back, el('h4', { style: 'margin:4px 0' }, 'Text Editor'), ta); return; }
  if (w.app === 'term' && !(d.rs232 && d.rs232.link)) { const k = b.children.length; b.append(back); if (AU.usbTerm(d, b, w)) return; while (b.children.length > k) b.lastChild.remove(); }
  if (w.app === 'term' && !d.rs232) { b.append(back, el('p', {}, "Bu qurilmada RS 232 (konsol) porti yo'q.")); return; }
  if (w.app === 'term') {
    const l = d.rs232.link, peer = l && (l.a === d.rs232 ? l.b : l.a);
    if (!l || !net.cableOk(l) || !peer || peer.name !== 'Console') { b.append(back, el('p', {}, "Terminal ulanmagan. Konsol kabeli bilan bu kompyuterning ", el('b', {}, 'RS 232'), " portini router yoki kommutatorning ", el('b', {}, 'Console'), " portiga ulang."), el('p', { class: 'small muted' }, 'Sozlamalar: 9600 bit/s, 8 data bit, paritet yo\'q, 1 stop bit, oqim nazorati yo\'q.')); return; }
    const box = el('div', { style: 'position:absolute;inset:40px 0 0 0' }); b.append(back, box); termIOS(peer.dev, box);
  }
}
function termCmd(d, box) {
  if (d.cmdLog == null) { d.cmdLog = '\nCisco Packet Tracer PC Command Line 1.0\n'; d.cmdHist = []; }
  let busy = false, rem = null;
  const out = t => { d.cmdLog += t + '\n'; refreshTerms(); };
  const done = () => { busy = false; out(''); };
  const term = makeTerm(box, { key: d, hist: d.cmdHist, log: () => d.cmdLog, prompt: () => rem ? rem.prompt() : 'C:\\>', busy: () => busy, password: () => !!rem && rem.hidden(), exec: v => {
    if (rem) return rem.line(v);
    d.cmdLog += 'C:\\>' + v + '\n';
    const a = v.trim().split(/\s+/), c = (a[0] || '').toLowerCase(), i = nic(d);
    if (!c) return;
    if (c === 'cls') { d.cmdLog = ''; return; }
    if (UI.cmd(d, a, out)) return;
    if (c === 'help' || c === '?') return out('Mavjud buyruqlar:\n  arp -a | -d     ARP jadvali / tozalash\n  ssh -l LOGIN IP  SSH orqali ulanish\n  telnet IP       telnet orqali ulanish\n  ipconfig [/all] [/renew] [/release]\n  nslookup NOM    DNS so\'rovi\n  ping MANZIL [-n soni]\n  tracert MANZIL  marshrutni kuzatish\n  ftp IP          FTP serverga ulanish\n  ipconfig IP MASKA [SHLYUZ]\n  ipv6config [MANZIL/PREFIKS SHLYUZ]\n  netstat         ochiq ulanishlar\n  route print     marshrutlar\n  dir, type, delete, echo matn > fayl.txt\n  cls             ekranni tozalash\n');
    if (c === 'ipconfig') {
      if (a[1] === '/renew') { busy = true; dhcpRequest(d); d.dhcp = true; const off = net.on((t, x) => { if (t === 'dhcp' && x === d) { off(); out(d.dhcpState === 'ok' ? `\n   IP Address......................: ${i.ip}\n   Subnet Mask.....................: ${i.mask}\n   Default Gateway.................: ${d.gateway}\n   DNS Server......................: ${d.dns}` : '\nDHCP request failed.'); done(); } }); return; }
      if (a[1] === '/release') { Object.assign(i, { ip: '', mask: '' }); d.gateway = ''; return out('\n   IP Address......................: 0.0.0.0\n'); }
      const all = a[1] === '/all';
      const A6 = addrs6(i), G6 = gw6(d);
      return out(`\n${i.name} Connection:(default port)\n\n   Connection-specific DNS Suffix..: \n${all ? `   Physical Address................: ${i.mac.toUpperCase()}\n` : ''}   Link-local IPv6 Address.........: ${ll6(i)}\n${A6.length ? A6.map(a => `   IPv6 Address....................: ${a.ip}`).join('\n') : '   IPv6 Address....................: ::'}\n   IPv4 Address....................: ${i.ip || '0.0.0.0'}\n   Subnet Mask.....................: ${i.mask || '0.0.0.0'}\n   Default Gateway.................: ${G6 ? G6 + '\n                                     ' : ''}${d.gateway || '0.0.0.0'}\n${d.vpnc && d.vpnc.st === 'up' ? `\nVPN Connection:\n   IPv4 Address....................: ${d.vpnc.ip}\n` : ''}${all ? `   DHCP Servers....................: ${d.dhcp ? 'yes' : '0.0.0.0'}\n   DNS Servers.....................: ${d.dns || '0.0.0.0'}${dns6(d) ? '\n                                     ' + dns6(d) : ''}\n` : ''}`);
    }
    if (c === 'ipv6config') { const [x, gx] = [a[1] || '', a[2]]; if (x.includes('/')) { const m = x.match(/^(.+)\/(\d+)$/), n = m && norm6(m[1]); if (!n) return out('Invalid IPv6 address.\nUsage: ipv6config ADDRESS/PREFIX [GATEWAY]'); Object.assign(v6of(i), { a: [{ ip: n, len: +m[2] }], mode: '' }); if (gx) d.ex.gw6 = norm6(gx) || ''; net.emit('topo'); return out(''); } return out(`\n${i.name} Connection:(default port)\n\n   Link-local IPv6 Address.........: ${ll6(i)}\n${addrs6(i).map(q => `   IPv6 Address....................: ${q.ip}/${q.len}`).join('\n') || '   IPv6 Address....................: ::/0'}\n   Default Gateway.................: ${gw6(d) || '::'}\n   DNS Servers.....................: ${dns6(d) || '::'}\n`); }
    if (c === 'ftp') { if (!validIp(a[1] || '')) return out('Usage: ftp target'); out(`Trying to connect...${a[1]}`); rem = openRemote(d, a[1], 'ftp', null, t => { d.cmdLog += t; refreshTerms(); }, () => { rem = null; refreshTerms(); }); if (rem && rem.dead) rem = null; return; }
    if (c === 'arp' && a[1] === '-d') { d.arp.clear(); return; }
    if (c === 'telnet' || c === 'ssh') { const u = c === 'ssh' && a[1] === '-l' ? a[2] : null, h0 = (c === 'ssh' ? a[3] : a[1]) || '', h = validIp(h0) ? h0 : norm6(h0), tp = c === 'telnet' && +a[2] || 0; if (!h || (c === 'ssh' && !u)) return out(c === 'ssh' ? 'Usage: ssh -l username target' : 'Usage: telnet target [port]'); rem = openRemote(d, h, c, u, t => { d.cmdLog += t; refreshTerms(); }, () => { rem = null; refreshTerms(); }, tp); if (rem && rem.dead) rem = null; return; }
    if (c === 'arp') { if (!d.arp.size) return out('No ARP Entries Found'); return out(`  Internet Address      Physical Address      Type\n${[...d.arp].map(([ip, e]) => `  ${ip.padEnd(22)}${e.mac.padEnd(22)}dynamic`).join('\n')}\n`); }
    if (c === 'ping' || c === 'tracert' || c === 'nslookup') {
      const tgt = a.find((x, k) => k > 0 && !x.startsWith('-') && a[k - 1] !== '-n'); if (!tgt) return out(c === 'ping' ? 'Cisco Packet Tracer PC Ping\n\nUsage: ping [-n count] target' : 'Usage: ' + c + ' target');
      const n = a.includes('-n') ? +a[a.indexOf('-n') + 1] || 4 : 4;
      const go = ip => {
        if (c === 'ping') {
          out(`\nPinging ${ip} with 32 bytes of data:\n`);
          ping(d, ip, { count: n, onReply: r => out(r.type === 'reply' ? `Reply from ${ip}: bytes=32 time${r.ms ? '=' + r.ms : '<1'}ms TTL=${r.ttl}` : r.type === 'unreach' ? `Reply from ${r.from}: Destination host unreachable.` : r.type === 'ttl' ? `Reply from ${r.from}: TTL expired in transit.` : 'Request timed out.'),
            onDone: res => { const ok = res.filter(r => r.type === 'reply'), ms = ok.map(r => r.ms); out(`\nPing statistics for ${ip}:\n    Packets: Sent = ${res.length}, Received = ${ok.length}, Lost = ${res.length - ok.length} (${Math.round((res.length - ok.length) / res.length * 100)}% loss),${ok.length ? `\nApproximate round trip times in milli-seconds:\n    Minimum = ${Math.min(...ms)}ms, Maximum = ${Math.max(...ms)}ms, Average = ${Math.round(ms.reduce((x, y) => x + y, 0) / ms.length)}ms` : ''}`); done(); } });
        } else {
          out(`\nTracing route to ${ip} over a maximum of 30 hops: \n`);
          tracert(d, ip, { onHop: (h, r) => out(`  ${String(h).padEnd(3)} ${r.from ? `${r.ms || 0} ms       ${r.ms || 0} ms       ${r.ms || 0} ms       ${r.from}` : '*        *        *        Request timed out.'}`), onDone: () => { out('\nTrace complete.'); done(); } });
        }
      };
      busy = true;
      if (c === 'nslookup') { out(`Server: [${d.dns || '0.0.0.0'}]\nAddress:  ${d.dns || '0.0.0.0'}\n`); dnsQuery(d, tgt, (ip, err) => { out(ip ? `Non-authoritative answer:\nName:   ${tgt}\nAddress:  ${ip}` : `*** UnKnown can't find ${tgt}: ${err || 'Non-existent domain'}`); done(); }); return; }
      if (validIp(tgt)) go(tgt); else if (norm6(tgt)) go(norm6(tgt)); else dnsQuery(d, tgt, (ip, err) => { if (ip) go(ip); else { out(`Ping request could not find host ${tgt}. Please check the name and try again.`); done(); } }, a.includes('-6') ? 6 : a.includes('-4') ? 4 : undefined);
      return;
    }
    out(`Invalid Command.`);
  } });
  return term;
}
function browser(d, b, back) {
  const url = el('input', { type: 'text', value: d.lastUrl || 'http://' }), page = el('div', { class: 'page' }, el('p', { class: 'muted' }, 'Manzilni yozing va Go ni bosing.'));
  const go = () => {
    d.lastUrl = url.value; page.innerHTML = '<p class="muted">Ulanmoqda…</p>';
    const host = url.value.replace(/^https?:\/\//, '').split('/')[0];
    httpGet(d, url.value, (body, err) => {
      if (body == null) { page.innerHTML = ''; page.append(el('h3', {}, err || 'Request Timeout'), el('p', { class: 'muted' }, 'Server javob bermadi: IP manzil, DNS va serverdagi HTTP xizmatini tekshiring.')); return; }
      // sahifani boshqa talaba yozgan bo'lishi mumkin: faqat xavfsiz teglar nusxalanadi, o'z <style> i esa shu oynadan tashqariga chiqmaydi
      const css = cleanCss(body), out = cleanHtml(body, { links: true, ids: true }); let box = page; page.replaceChildren();
      if (css) { const h = el('div', { class: 'wpg' }); page.append(h); const sh = h.attachShadow({ mode: 'open' }), st = document.createElement('style'); st.textContent = css; box = document.createElement('div'); sh.append(st, box); } box.append(out);
      box.querySelectorAll('a[data-href]').forEach(x => { const h = x.dataset.href; x.href = '#'; x.onclick = ev => { ev.preventDefault(); if (/^#/.test(h)) return; url.value = /^https?:/.test(h) ? h : url.value.replace(/^(https?:\/\/)?([^/]+).*/, (m, p, q) => `${p || 'http://'}${q}/${h.replace(/^\//, '')}`); go(); }; }); H.web && H.web(d.name + '>' + host.toLowerCase());
    });
  };
  url.onkeydown = e => { if (e.key === 'Enter') go(); };
  b.append(el('div', { class: 'browser' }, el('div', { class: 'url' }, back, url, el('button', { class: 'btn sm', onclick: go }, 'Go')), page));
}
// ---- Server xizmatlari ----
function services(w, b) {
  const d = w.dev, S2 = d.services, sel = w.svc || (S2.meraki ? 'MERAKI' : 'HTTP');
  const nav = el('div', { class: 'cfg-nav' }), main = el('div', { class: 'cfg-main' });
  for (const k of [...(S2.meraki ? ['MERAKI'] : []), 'HTTP', 'DHCP', 'DHCPv6', 'TFTP', 'DNS', 'SYSLOG', 'AAA', 'NTP', 'EMAIL', 'FTP', 'IoT']) nav.append(el('button', { class: sel === k ? 'on' : '', onclick: () => { w.svc = k; renderWin(w); } }, k));
  if (UI.SVC[sel]) UI.SVC[sel](S2, main, w);
  if (sel === 'EMAIL') emailService(S2, main, w);
  if (sel === 'IoT') iotService(S2, main, w);
  b.append(el('div', { class: 'cfg' }, nav, main));
}
return { F, inpT, selT, UI, AU, wins, openWin, closeWin, renderWin, refreshWins, powerToggle, frameInfo, info6, refreshTerms, physSig, iosOf, desktop, phoneUI, iotCtl };
}
