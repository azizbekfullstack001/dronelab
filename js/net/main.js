// Tarmoq laboratoriyasi: Packet Tracer uslubidagi mantiqiy ish maydoni, qurilma oynalari, terminal, simulyatsiya va laboratoriya ishlari.
import { el, toast, $, $$, muteButton } from '../common/ui.js';
import { cleanHtml, cleanCss } from '../common/clean.js';
import { sfx } from '../common/audio.js';
import { openRemote } from './ios.js';
import { Network, MODELS, isHost, shortIf, port, CABLE_NAME, applyConfig, nic, isOn, installModule, removeModule, MODULES, phoneAction, phoneRegister, mailRequest, CABLE_KIND, portKind, iotSet, iotTarget, iotRequest, protoOf, validIp, validMask, ping, tracert, dhcpRequest, dnsQuery, httpGet, maskLen, makeSvi } from './engine.js';
import { IOS, blank as blankCfg } from './ios.js';
import { LABS } from './labs.js';
import { SKU, SKUS, GROUPS, CABLES, DEFAULT_SKU } from './catalog.js';
import { iconURL } from './icons.js';
import { Drawing, DRAW_TOOLS } from './draw.js';
import { PhysNav } from './physnav.js';
import { deviceArt } from './devart.js';
import { devUI, DEV_CSS, AUTHS } from './devui.js';
import { bssOf } from './wireless.js';
import { guideOf } from './guide.js';
import { appUI, APP_CSS } from './appui.js';
import { norm6, ll6, addrs6, gw6, dns6, v6of, ifs6 } from './ip6.js';
import { pppUp } from './access.js';
import { initI18n, setLang, LANG, LANGS } from './i18n.js';
import { IOT, iotActive, iotToggle } from './iot.js';
import { deskIcon, DESK_APPS, modulesOf, attrsOf, MOD_DESC } from './ptwin.js';
import { Physical } from './physical.js';
import { openCrimp } from './crimp.js';
import { mountAuth } from '../common/auth.js';
import { initRooms, colorOf } from '../common/rooms.js';

const net = new Network(); window.__net = net;
const NS = 'http://www.w3.org/2000/svg';
const S = (tag, a = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); kids.forEach(k => e.append(k)); return e; };
const svg = $('#canvas'), gL = $('#gLinks'), gD = $('#gDevs'), gP = $('#gPkts'), rubber = $('#rubber');
const PCOL = { ARP: '#facc15', ICMP: '#d946ef', ICMPv6: '#c026d3', NDP: '#eab308', DHCPv6: '#16a34a', ESP: '#0f766e', ISAKMP: '#0e7490', PPPoE: '#9333ea', NETFLOW: '#475569', DHCP: '#22c55e', DNS: '#06b6d4', HTTP: '#3b82f6', TELNET: '#f97316', SSH: '#ea580c', FTP: '#8b5cf6', TFTP: '#a78bfa', SYSLOG: '#64748b', NTP: '#14b8a6', RADIUS: '#e11d48', TACACS: '#be123c', SNMP: '#84cc16', CAPWAP: '#0ea5e9', SMTP: '#f472b6', SCCP: '#d97706', IoE: '#10b981', GRE: '#78716c', IP: '#94a3b8', ETH: '#94a3b8' };
const LED = { green: '#22c55e', amber: '#f59e0b', red: '#ef4444', console: '#38bdf8', none: 'transparent' };
const ICON = { router: 'ic-router', switch: 'ic-switch', pc: 'ic-pc', laptop: 'ic-laptop', server: 'ic-server', hub: 'ic-hub' };
$('#muteSlot').append(muteButton());

let tool = 'select', placing = null, cable = null, cableFrom = null, labId = null, labSt = { pings: new Set(), web: new Set(), crafted: new Set() }, view = 'logic';
const inv = { straight: 0, cross: 0 };
const pdus = [];
const sim = { playing: false, speed: 1, filter: new Set(['ARP', 'ICMP', 'ICMPv6', 'NDP', 'DHCPv6', 'ESP', 'ISAKMP', 'PPPoE', 'DHCP', 'DNS', 'HTTP', 'TELNET', 'SSH', 'FTP', 'TFTP', 'SYSLOG', 'RADIUS', 'TACACS', 'SNMP', 'SMTP', 'SCCP', 'GRE']), cur: null };

// ====================================================================
//  PALITRA (Packet Tracer pastki paneli): kategoriya → kichik guruh → modellar
// ====================================================================
const skuImg = sk => sk ? iconURL(sk.ico) : null;
const devImg = d => d.iot ? iconURL('iot-' + d.iot.kind + (iotActive(d.iot.kind, d.iot.state) ? '-on' : '')) : skuImg(SKU[d.sku] || SKU[DEFAULT_SKU[d.type]]);
const symOf = (sk, type) => (sk && sk.icon) || ICON[type] || 'ic-board';
let palGroup = 'net', palSub = 'routers', palHover = '';
function tileIcon(img, sym, cls = '') { if (img) return el('img', { src: img, alt: '', class: cls, draggable: 'false' }); const s = S('svg', { viewBox: '0 0 64 48', class: cls }); s.append(S('use', { href: '#' + sym })); return s; }
function renderPalette() {
  const P = $('#palette'); P.innerHTML = '';
  const G = GROUPS.find(g => g.k === palGroup);
  const grp = el('div', { class: 'pal-row' }, ...GROUPS.map(g => el('button', { class: 'pal-cat' + (g.k === palGroup ? ' on' : ''), title: g.t, onclick: () => { palGroup = g.k; palSub = g.subs[0][0]; renderPalette(); } }, tileIcon(iconURL(g.ico)))),
    ...[['Miscellaneous', 'server'], ['Multiuser Connection', 'cloud']].map(([t, ico]) => el('button', { class: 'pal-cat off', title: t + ' — bu versiyada yo\'q', onclick: () => toast(`${t}: bu versiyada hali yo'q`, 'info', 1600) }, tileIcon(iconURL(ico)))));
  const subs = el('div', { class: 'pal-row' }, ...G.subs.map(([k, t, ico]) => el('button', { class: 'pal-cat' + (k === palSub ? ' on' : ''), title: t, onclick: () => { palSub = k; renderPalette(); } }, tileIcon(iconURL(ico)))));
  const subT = G.subs.find(x => x[0] === palSub);
  const left = el('div', { class: 'pal-left' }, grp, el('div', { class: 'pal-lbl' }, `[${subT ? subT[1] : G.t}]`), subs);
  let items;
  if (palSub === 'cables') items = CABLES.map(c => {
    const on = c.on !== false, b = el('div', { class: 'pal-it' + (cable === c.id ? ' on' : '') + (on ? '' : ' off'), title: c.t });
    const s = S('svg', { viewBox: '0 0 40 40' }); s.append(S('use', { href: '#' + c.sym })); b.append(s);
    b.onmouseenter = () => status(c.t + (on ? '' : ' — bu versiyada yo\'q')); b.onmouseleave = () => status('');
    b.onclick = () => on ? setTool('cable', c.id) : toast(`${c.t}: bu versiyada hali yo'q`, 'info', 1600);
    return b;
  });
  else items = SKUS.filter(s => s.sub === palSub).map(sk => {
    const on = sk.on !== false, lbl = sk.label || sk.id;
    const b = el('div', { class: 'pal-it' + (placing === sk.id ? ' on' : '') + (on ? '' : ' off'), draggable: on ? 'true' : null, title: sk.model }, tileIcon(skuImg(sk), symOf(sk, sk.type)), el('b', {}, lbl));
    b.onmouseenter = () => status(`${sk.model}${on ? '' : ' — bu versiyada hali ishlamaydi'}`); b.onmouseleave = () => status('');
    b.onclick = () => on ? setTool('place', sk.id) : toast(`${sk.model}: bu versiyada hali ishlamaydi`, 'info', 1800);
    b.ondragstart = e => { e.dataTransfer.setData('text/plain', 'sku:' + sk.id); };
    return b;
  });
  const right = el('div', { class: 'pal-right' }, el('div', { class: 'pal-items' }, ...items), el('div', { class: 'pal-status', id: 'palStatus' }, palHover || '(Select a Device to Drag and Drop to the Workspace)'));
  P.append(left, right);
}
const status = t => { palHover = t; const s = $('#palStatus'); if (s) s.textContent = t || (palSub === 'cables' ? '(Kabelni tanlang → qurilmani bosing → portni tanlang)' : '(Select a Device to Drag and Drop to the Workspace)'); };
svg.addEventListener('dragover', e => e.preventDefault());
svg.addEventListener('drop', e => { e.preventDefault(); const k = e.dataTransfer.getData('text/plain'); if (k.startsWith('sku:') && SKU[k.slice(4)]) { const p = svgPt(e); addDevice(k.slice(4), p.x, p.y); } });

function setTool(t, arg) {
  tool = t; placing = t === 'place' ? arg : null; cable = t === 'cable' ? arg : null; cableFrom = null; rubber.setAttribute('visibility', 'hidden');
  $$('#tools button').forEach(b => b.classList.toggle('on', b.dataset.tool === t || (t === 'place' || t === 'cable') && false));
  svg.classList.toggle('place', t === 'place'); svg.classList.toggle('cable', t === 'cable'); svg.classList.toggle('del', t === 'delete'); svg.classList.toggle('pdu', t === 'pdu'); svg.classList.toggle('draw', DRAW_TOOLS.includes(t)); svg.classList.toggle('inspecting', t === 'inspect');
  hint(t === 'place' ? `${SKU[arg].model}: ish maydoniga bosing` : t === 'inspect' ? 'Inspect: qurilmani bosing — jadvallari ko\'rinadi' : t === 'text' ? 'Matn yoziladigan joyni bosing' : DRAW_TOOLS.includes(t) ? 'Bosib, cho\'zib chizing (Shift — teng tomonli / tekis chiziq)' : t === 'cable' ? `${arg === 'auto' ? 'Avto kabel' : CABLE_NAME[arg] + ' kabel'}: birinchi qurilmani bosing` : t === 'delete' ? "O'chirish uchun qurilma yoki kabelni bosing" : t === 'pdu' ? 'Ping manbasi — birinchi qurilmani bosing' : '');
  renderPalette();
}
const hint = t => { const h = $('#wsHint'); h.textContent = t; h.style.display = t ? 'block' : 'none'; };
const svgPt = e => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left - pan.x) / zoom, y: (e.clientY - r.top - pan.y) / zoom }; };
function addDevice(id, x, y) { const sk = SKU[id]; const d = net.add(sk.type, Math.round(x), Math.round(y), null, id); sfx.place(); if (tool === 'place' && !window.event?.shiftKey) setTool('select'); return d; }

// ====================================================================
//  TOPOLOGIYA CHIZISH
// ====================================================================
const devEl = new Map(), linkEl = new Map();
function renderTopo() {
  for (const [d, g] of devEl) if (!net.devices.includes(d)) { g.remove(); devEl.delete(d); }
  for (const d of net.devices) {
    let g = devEl.get(d);
    if (!g) {
      g = S('g', { class: 'dev' }); g.append(S('rect', { class: 'sel', x: -36, y: -28, width: 72, height: 82, rx: 8 }), devImg(d) ? S('image', { href: devImg(d), x: -32, y: -26, width: 64, height: 48, preserveAspectRatio: 'xMidYMid meet' }) : S('use', { href: '#' + symOf(null, d.type), x: -32, y: -26, width: 64, height: 48 }), S('text', { class: 'mdl', y: 36 }), S('text', { class: 'lbl', y: 50 }));
      g.addEventListener('pointerdown', e => devDown(e, d)); gD.append(g); devEl.set(d, g);
    }
    g.setAttribute('transform', `translate(${d.x},${d.y})`);
    g.children[2].textContent = d.model; g.children[3].textContent = d.label;
    if (g.children[1].tagName === 'image') g.children[1].setAttribute('href', devImg(d)); g.classList.toggle('off', !isOn(d));
  }
  for (const [l, g] of linkEl) if (!net.links.includes(l)) { g.remove(); linkEl.delete(l); }
  for (const l of net.links) {
    if (linkEl.has(l)) continue;
    const col = { console: '#38bdf8', octal: '#0284c7', usb: '#7c3aed', fiber: '#ea580c', coax: '#1d4ed8', phone: '#111827', dce: '#dc2626', dte: '#dc2626', iot: '#0d9488', wireless: '#6b7280' }[l.cable] || '#1f2937';
    const g = S('g', { class: 'lnk' + (l.cable === 'wireless' ? ' wl' : '') }, S('line', { class: 'hit' }), S('line', { class: 'ln', stroke: col, 'stroke-width': 2.2, 'stroke-dasharray': l.cable === 'cross' ? '7 5' : l.cable === 'phone' ? '2 3' : l.cable === 'wireless' ? '3 5' : '', 'stroke-width': l.cable === 'wireless' ? 1.4 : 2.2 }), S('path', { class: 'led', 'stroke-width': .8 }), S('path', { class: 'led', 'stroke-width': .8 }), S('text', { class: 'plbl' }), S('text', { class: 'plbl' }));
    g.addEventListener('pointerdown', e => { if (tool === 'delete') { e.stopPropagation(); net.unlink(l); sfx.click(); } });
    g.append(S('title', {}, document.createTextNode(`${l.a.dev.label} ${l.a.name} ↔ ${l.b.dev.label} ${l.b.name}\nKabel: ${CABLE_NAME[l.cable]}${net.cableOk(l) ? '' : ' — NOTO\'G\'RI! Kerak: ' + CABLE_NAME[net.correctCable(l.a, l.b)]}`)));
    gL.append(g); linkEl.set(l, g);
  }
  updateLinks(); if (typeof markSel === 'function' && devEl.size) for (const d of [...selDevs]) if (!net.devices.includes(d)) selDevs.delete(d);
  for (const [d, g] of devEl) g.classList.toggle('selected', selDevs.has(d));
}
// Packet Tracer link chiroqlari: ishlayapti — yashil uchburchak, STP — to'q sariq doira, ishlamayapti — qizil pastga uchburchak
function ledPath([x, y], st) {
  if (st === 'green') return `M${x},${y - 6}L${x + 6},${y + 4}L${x - 6},${y + 4}Z`;
  if (st === 'red') return `M${x},${y + 6}L${x + 6},${y - 4}L${x - 6},${y - 4}Z`;
  return `M${x - 4.5},${y}a4.5,4.5 0 1,0 9,0a4.5,4.5 0 1,0 -9,0`;
}
function updateLinks() {
  for (const [l, g] of linkEl) {
    const A = l.a.dev, B = l.b.dev, dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    const a = [A.x + ux * 26, A.y + uy * 22], b = [B.x - ux * 26, B.y - uy * 22];
    for (const ln of [g.children[0], g.children[1]]) { ln.setAttribute('x1', a[0]); ln.setAttribute('y1', a[1]); ln.setAttribute('x2', b[0]); ln.setAttribute('y2', b[1]); }
    const la = [A.x + ux * 40, A.y + uy * 34], lb = [B.x - ux * 40, B.y - uy * 34];
    for (const [el2, p, port] of [[g.children[2], la, l.a], [g.children[3], lb, l.b]]) { const st = net.portLed(port); el2.setAttribute('d', ledPath(p, st)); el2.setAttribute('fill', LED[st]); el2.setAttribute('stroke', st === 'green' ? '#166534' : st === 'red' ? '#7f1d1d' : '#92400e'); }
    const off = (p, s) => [p[0] + (-uy) * 14 * s + ux * 8 * s, p[1] + ux * 14 * s + uy * 8 * s];
    const ta = off(la, 1), tb = off(lb, -1);
    g.children[4].setAttribute('x', ta[0]); g.children[4].setAttribute('y', ta[1]); g.children[4].textContent = shortIf(l.a.name);
    g.children[5].setAttribute('x', tb[0]); g.children[5].setAttribute('y', tb[1]); g.children[5].textContent = shortIf(l.b.name);
  }
}
function drawPackets() {
  gP.innerHTML = '';
  if (net.mode !== 'sim') return;
  for (const f of net.inflight) {
    const ty = protoOf(f.frame); if (!sim.filter.has(ty)) continue;
    const k = Math.min(1, Math.max(0, (net.time - f.t0) / (f.t1 - f.t0))), A = f.from.dev, B = f.to.dev;
    const x = A.x + (B.x - A.x) * k, y = A.y + (B.y - A.y) * k;
    gP.append(S('use', { href: '#ic-env', x: x - 14, y: y - 9, width: 28, height: 19, style: `color:${PCOL[ty]}`, class: 'pkt' }));
  }
}
// Realtime rejimida konvertlar yurmaydi (Packet Tracer'dagidek): ping darhol bajariladi, natijasi Paketlar tarixida va ✓/✗ belgisida ko'rinadi.
// Paketning yo'lini ko'rish — Simulation rejimida ▶ / ⏭ bilan.
const rtEnd = new Map();
// ---- natija belgisi: ping/PDU tugaganda manba va qabul qiluvchi ustida ✓ (yetib bordi) yoki ✗ (bormadi) ----
const badges = new Map();
function showBadge(dev, ok, label) {
  const old = badges.get(dev); if (old) { clearTimeout(old.t); old.g.remove(); }
  const g = S('g', { class: 'res-badge' + (ok ? ' ok' : ' bad'), transform: `translate(${dev.x + 22},${dev.y - 30})` });
  g.append(S('circle', { r: 13 }), S('text', { y: 5, 'text-anchor': 'middle' }, ok ? '✓' : '✗'));
  if (label) { const tx = S('text', { class: 'lbl', x: 18, y: 4 }, label); g.append(tx); }
  gP.parentNode.append(g); const t = setTimeout(() => { g.remove(); badges.delete(dev); }, 6000); badges.set(dev, { g, t });
}
net.on((t, d) => {
  if (t === 'pingdone') {
    const tgt = net.devices.find(x => x.ownsIp && x.ownsIp(d.to));
    const delay = net.mode === 'real' ? Math.max(0, ...[...rtEnd.values()].map(e => e - performance.now())) + 80 : 0;
    setTimeout(() => { showBadge(d.from, d.ok, d.ok ? (d.all ? 'yetib bordi' : 'qisman') : 'bormadi'); if (tgt) showBadge(tgt, d.ok, d.ok ? 'javob berdi' : null); }, delay);
  }
});
net.on((t, d) => {
  if (t === 'topo') { renderTopo(); refreshWins(); }
  if (t === 'events') scheduleSide();
  if (t === 'log') {}
  if (t === 'pingok') { const tgt = net.devices.find(x => x.ownsIp(d.to)); if (tgt) labSt.pings.add(d.from.name + '>' + tgt.name); }
  if (t === 'prompt') refreshTerms(d);
  if (t === 'dhcp') refreshWins();
  if (t === 'iot') { const g = devEl.get(d); if (g && g.children[1].tagName === 'image') g.children[1].setAttribute('href', devImg(d)); for (const w of wins.values()) if (w.dev === d && w.tab === 'GUI' && !w.el.contains(document.activeElement)) renderWin(w); }
  if (t === 'iotreg') for (const w of wins.values()) if (w.dev === d && (w.tab === 'Xizmatlar' || w.tab === 'GUI') && !w.el.contains(document.activeElement)) renderWin(w);
  if (t === 'phone') for (const w of wins.values()) if (w.dev === d && (w.tab === 'GUI' || w.app === 'phone') && !w.el.contains(document.activeElement)) renderWin(w);
  if (t === 'sniff' && !sniffQ) { sniffQ = true; setTimeout(() => { sniffQ = false; for (const w of wins.values()) if (w.dev.type === 'sniffer' && w.tab === 'GUI') renderWin(w); }, 400); }
});

// ====================================================================
//  SICHQONCHA: qurilmalar, kabellar, PDU
// ====================================================================
let drag = null, sniffQ = false;
function devDown(e, d) {
  e.stopPropagation(); sfx.init();
  if (tool === 'delete') { for (const w of wins.values()) if (w.dev === d) closeWin(w); net.remove(d); sfx.click(); return; }
  if (tool === 'cable') return cableClick(e, d);
  if (tool === 'pdu') return pduClick(d);
  if (tool === 'inspect') return inspect(d, e);
  if (DRAW_TOOLS.includes(tool)) return;
  if (e.altKey && d.iot && tool === 'select') { iotSet(d, iotToggle(d.iot.kind, { ...d.iot.state })); sfx.click(); return; }
  if (e.button === 2) { if (!selDevs.has(d)) { clearSel(); selDevs.add(d); markSel(); } return; }
  if (e.button !== 0) return;
  if (e.shiftKey || e.ctrlKey || e.metaKey) { if (selDevs.has(d)) selDevs.delete(d); else selDevs.add(d); drawing.select(null); markSel(); return; }
  if (selDevs.has(d) && groupDrag(e)) return;
  if (selDevs.size || drawing.picked.size) clearSel();
  drag = { d, x0: e.clientX, y0: e.clientY, dx: d.x, dy: d.y, moved: false };
}
window.addEventListener('pointermove', e => {
  if (drag) { const mx = e.clientX - drag.x0, my = e.clientY - drag.y0; if (Math.abs(mx) + Math.abs(my) > 4) drag.moved = true; if (drag.moved) { drag.d.x = drag.dx + mx; drag.d.y = drag.dy + my; devEl.get(drag.d).setAttribute('transform', `translate(${drag.d.x},${drag.d.y})`); updateLinks(); } }
  if (cableFrom) { const p = svgPt(e), A = cableFrom.dev; rubber.setAttribute('x1', A.x); rubber.setAttribute('y1', A.y); rubber.setAttribute('x2', p.x); rubber.setAttribute('y2', p.y); }
});
window.addEventListener('pointerup', () => { if (drag && !drag.moved) openWin(drag.d); drag = null; });
svg.addEventListener('pointerdown', e => {
  if (e.button === 1) { e.preventDefault(); return startPan(e); }
  if (e.button === 2) return;
  if (e.target.closest('.dev, .lnk, .ann, .ann-ui')) return;
  if (drawing.down(e, tool)) return;
  if (tool === 'select') { drawing.select(null); if (e.shiftKey || e.ctrlKey || e.metaKey) return marquee(e); clearSel(); return startPan(e); }
  if (tool === 'place') { const p = svgPt(e); addDevice(placing, p.x, p.y); }
  if (tool === 'cable' && cableFrom) { cableFrom = null; rubber.setAttribute('visibility', 'hidden'); hint('Bekor qilindi. Birinchi qurilmani bosing'); }
});
window.addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea, .term')) return;
  if (e.key === 'Escape') { setTool('select'); drawing.select(null); clearSel(); }
});

// port tanlash oynasi
function portMenu(d, e, want, cb) {
  closePop();
  const ports = [...visPorts(d), ...(d.console ? [d.console] : []), ...(d.rs232 ? [d.rs232] : [])];
  const isCon = p => p.name === 'Console' || p.name === 'RS 232';
  const pop = el('div', { class: 'portpop' }, el('div', { class: 'ttl' }, d.label + ' — portni tanlang'));
  for (const p of ports) {
    const k = portKind(p); if (k === 'radio' || k === 'wireless' || k === 'dot11') continue;
    const ok = !p.link && (want === 'console' ? isCon(p) : want === 'auto' ? true : want === 'eth' ? k === 'eth' : want === 'octal' ? k === 'async' || p.name === 'Console' : !isCon(p) && CABLE_KIND[want] === k);
    pop.append(el('button', { disabled: ok ? null : '', onclick: () => { closePop(); cb(p); } }, el('span', {}, p.name), el('span', {}, p.link ? '●' : '')));
  }
  document.body.append(pop);
  const r = pop.getBoundingClientRect(); pop.style.left = Math.min(innerWidth - r.width - 8, e.clientX + 8) + 'px'; pop.style.top = Math.min(innerHeight - r.height - 8, e.clientY + 8) + 'px';
  setTimeout(() => document.addEventListener('pointerdown', closeOut, { once: true }), 0);
}
const closeOut = e => { if (!e.target.closest('.portpop')) closePop(); };
const closePop = () => $$('.portpop').forEach(p => p.remove());
function cableClick(e, d) {
  if (cable === 'auto') {
    if (!cableFrom) { if (![...d.ifaces.values()].some(p => !p.link && !['radio', 'wireless'].includes(portKind(p)))) { toast(`${d.label} da bo'sh port yo'q`, 'warn', 2200); return; } cableFrom = { dev: d, auto: true }; rubber.setAttribute('visibility', 'visible'); hint(`${d.label} tanlandi → ikkinchi qurilmani bosing (port avtomatik tanlanadi)`); return; }
    if (d === cableFrom.dev) return;
    const A = cableFrom.dev, [pa, pb] = autoPair(A, d);
    rubber.setAttribute('visibility', 'hidden'); cableFrom = null;
    if (!pa || !pb) { toast(`${A.label} va ${d.label} da mos bo'sh port yo'q (Ethernet / fiber / serial / coax)`, 'warn', 2600); return; }
    const l = net.connect(pa, pb, net.correctCable(pa, pb));
    if (l) { sfx.snap(); toast(`${A.label} ${shortIf(pa.name)} ↔ ${d.label} ${shortIf(pb.name)} · ${CABLE_NAME[l.cable]}`, 'ok', 2200); }
    hint('Yana ulash uchun qurilmani bosing (Esc — tugatish)'); return;
  }
  if (!cableFrom) { portMenu(d, e, cable, p => { cableFrom = p; rubber.setAttribute('visibility', 'visible'); hint(`${d.label} ${p.name} tanlandi → ikkinchi qurilmani bosing`); }); return; }
  if (d === cableFrom.dev) return;
  const isCon = p => p.name === 'Console' || p.name === 'RS 232';
  portMenu(d, e, cable === 'auto' ? (isCon(cableFrom) ? 'console' : 'eth') : cable, p => {
    const c = cable === 'auto' ? net.correctCable(cableFrom, p) : cable;
    const l = net.connect(cableFrom, p, c);
    rubber.setAttribute('visibility', 'hidden'); cableFrom = null;
    if (l) { sfx.snap(); if (!net.cableOk(l)) toast(`${l.a.dev.label} ↔ ${l.b.dev.label}: ${CABLE_NAME[c]} kabel bu ulanish uchun mos emas. Kerak: <b>${CABLE_NAME[net.correctCable(l.a, l.b)]}</b>. Port chiroqlari qizil.`, 'warn', 5200); }
    hint('Yana kabel ulash uchun qurilmani bosing (Esc — tugatish)');
  });
}
// oddiy PDU (bitta ICMP ping)
let pduSrc = null;
function pduClick(d) {
  if (!pduSrc) { if (!d.l3().length) { toast(`${d.label} da IP manzil yo'q`, 'warn'); return; } pduSrc = d; hint(`Manba: ${d.label}. Endi qabul qiluvchini bosing`); return; }
  const dst = d, ip = dst.l3()[0] && dst.l3()[0].ip; const src = pduSrc; pduSrc = null; setTool('select');
  if (!ip) { toast(`${dst.label} da IP manzil yo'q`, 'warn'); return; }
  addPdu(src, ip, dst.label);
}

// ====================================================================
//  QURILMA OYNALARI
// ====================================================================
const wins = new Map(); let winZ = 50, winN = 0;
const TABN = { GUI: 'GUI', Fizik: 'Physical', Konfiguratsiya: 'Config', CLI: 'CLI', Desktop: 'Desktop', Programming: 'Programming', Xizmatlar: 'Services', Attributes: 'Attributes', Guide: "Qo'llanma" };
function openWin(d) {
  closePop();
  let w = wins.get(d); if (w) { w.el.style.zIndex = ++winZ; return; }
  const spec = d.type === 'mcu' ? [['Fizik', 'Programming', 'Attributes'], 'Programming'] : d.type === 'thing' || d.sku === 'TV' || d.sku === 'Phone' ? [['Fizik', 'GUI', 'Attributes'], 'GUI'] : d.cloud ? [['Fizik', 'Konfiguratsiya', 'Attributes'], 'Konfiguratsiya'] : null;
  const tabs = spec ? spec[0] : d.iot ? ['Fizik', 'Konfiguratsiya', 'GUI', 'Attributes'] : d.home ? ['Fizik', 'GUI', 'Attributes'] : d.type === 'ipphone' ? ['Fizik', 'Konfiguratsiya', 'GUI', 'Attributes'] : d.type === 'sniffer' ? ['Fizik', 'GUI', 'Attributes'] : d.type === 'ap' ? ['Fizik', 'Konfiguratsiya', 'Attributes'] : d.type === 'router' || d.type === 'switch' ? ['Fizik', 'Konfiguratsiya', 'CLI', 'Attributes'] : d.type === 'hub' ? ['Fizik', 'Attributes'] : d.noDesktop ? ['Fizik', 'Konfiguratsiya', 'Attributes'] : d.type === 'server' ? ['Fizik', 'Konfiguratsiya', 'Xizmatlar', 'Desktop', 'Programming', 'Attributes'] : ['Fizik', 'Konfiguratsiya', 'Desktop', 'Programming', 'Attributes'];
  tabs.push('Guide');
  const head = el('div', { class: 'dwin-head' }), body = el('div', { class: 'dwin-body' }), tb = el('div', { class: 'dwin-tabs' });
  const s = tileIcon(devImg(d), symOf(null, d.type), 'wico'); head.append(s, el('span', { class: 'wt' }, d.label), el('button', { class: 'x', title: 'Yopish', 'aria-label': 'Yopish', onclick: () => closeWin(w) }, '✕'));
  const box = el('div', { class: 'dwin', style: `left:${80 + (winN % 5) * 34}px;top:${70 + (winN % 5) * 30}px;z-index:${++winZ}` }, head, tb, body); winN++;
  w = { dev: d, el: box, body, tab: spec ? spec[1] : d.iot || d.home || d.type === 'ipphone' || d.type === 'sniffer' ? 'GUI' : d.type === 'ap' ? 'Konfiguratsiya' : d.type === 'router' || d.type === 'switch' ? 'CLI' : d.type === 'hub' ? 'Fizik' : d.noDesktop ? 'Konfiguratsiya' : 'Desktop', app: null };
  tabs.forEach(t => tb.append(el('button', { class: t === w.tab ? 'on' : '', 'data-k': t, onclick: () => { w.tab = t; w.app = null; tb.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === t)); renderWin(w); } }, TABN[t] || t)));
  box.addEventListener('pointerdown', () => { box.style.zIndex = ++winZ; });
  head.addEventListener('pointerdown', e => { if (e.target.closest('.x')) return; const x0 = e.clientX - box.offsetLeft, y0 = e.clientY - box.offsetTop; const mv = ev => { box.style.left = Math.max(0, ev.clientX - x0) + 'px'; box.style.top = Math.max(0, ev.clientY - y0) + 'px'; }; const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
  $('#wins').append(box); wins.set(d, w); renderWin(w);
}
function closeWin(w) { w.el.remove(); wins.delete(w.dev); }
const physSig = d => [isOn(d), d.adapter, (d.mods || []).join(), d.hostNic, d.iot && JSON.stringify(d.iot.state), d.console && !!d.console.link, ...[...d.ifaces.values()].map(p => p.link ? net.portLed(p) : '-')].join('|');
net.on((t, d) => {
  if (t === 'prog') for (const w of wins.values()) if (w.usbDev === d && w.usbOut && w.usbOut.isConnected) { w.usbOut.textContent = d.prog.out; w.usbOut.scrollTop = w.usbOut.scrollHeight; }
  if (['svc', 'ppp', 'vpn', 'dhcp6'].includes(t)) { for (const w of wins.values()) if (w.dev === d && ['netflow', 'vpn', 'pppoe', 'dialup', 'bt', 'ip'].includes(w.app) && !w.el.contains(document.activeElement)) renderWin(w); if (t !== 'svc') return; }
  if (t === 'prog') { const w = wins.get(d); if (w && w.tab === 'Programming' && w.progOut) { w.progOut.textContent = d.prog.out; w.progOut.scrollTop = w.progOut.scrollHeight; } return; }
  if (t === 'thing' || t === 'wlc' || t === 'svc') { const w = wins.get(d); if (w && !w.el.contains(document.activeElement) && ['GUI', 'Konfiguratsiya', 'Xizmatlar'].includes(w.tab)) renderWin(w); const g = t === 'thing' && devEl.get(d); if (g) g.classList.toggle('lit', d.thing.value > 0); }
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
  const t = el('div', { class: 'term' }), pre = el('span'), line = el('div'), pr = el('span', { class: 'pr' }), inp = el('input', { spellcheck: 'false', autocomplete: 'off' });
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
  if (!d.cli) { d.cliLog = ''; d.cli = new IOS(d, txt => { d.cliLog += txt; if (d.cliLog.length > 60000) d.cliLog = d.cliLog.slice(-50000); refreshTerms(); }); d.cliHist = []; }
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
  if (w.app === 'traffic') { w.app = null; pduDialog(); return renderWin(w); }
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
      box.querySelectorAll('a[data-href]').forEach(x => { const h = x.dataset.href; x.href = '#'; x.onclick = ev => { ev.preventDefault(); if (/^#/.test(h)) return; url.value = /^https?:/.test(h) ? h : url.value.replace(/^(https?:\/\/)?([^/]+).*/, (m, p, q) => `${p || 'http://'}${q}/${h.replace(/^\//, '')}`); go(); }; }); labSt.web.add(d.name + '>' + host.toLowerCase());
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

// ====================================================================
//  O'NG PANEL: laboratoriya ishi / simulyatsiya / PDU ro'yxati
// ====================================================================
let sideQ = false;
const scheduleSide = () => { if (!sideQ) { sideQ = true; requestAnimationFrame(() => { sideQ = false; renderSide(); }); } };
function labScore() { const L = LABS.find(l => l.id === labId); if (!L) return null; const r = L.checks.map(([t, f]) => [t, (() => { try { return !!f(net, labSt); } catch { return false; } })()]); return { L, r, pct: Math.round(r.filter(x => x[1]).length / r.length * 100) }; }
function renderSide() {
  const s = $('#side'), wr0 = s.querySelector('.evwrap'), keep = wr0 && { top: wr0.scrollTop, end: wr0.scrollHeight - wr0.scrollTop - wr0.clientHeight < 30 }; s.innerHTML = '';
  s.append(el('button', { class: 'side-x', title: 'Panelni yopish (View → Laboratoriya paneli bilan qayta ochiladi)', 'aria-label': 'Yopish', onclick: () => toggleSide(false) }, '✕'));
  if (net.mode === 'sim') {
    const all = Object.keys(PCOL).filter(t => t !== 'ETH'), ev = net.events.filter(e => sim.filter.has(e.type)), start = Math.max(0, ev.length - 300);
    const setAll = on => { for (const t of all) on ? sim.filter.add(t) : sim.filter.delete(t); sim.fOpen = true; scheduleSide(); };
    const flt = el('details', { class: 'ev-flt' }, el('summary', {}, `Filtrlar: ${all.filter(t => sim.filter.has(t)).length} / ${all.length}`),
      el('div', { class: 'ev-flt-btns' }, el('button', { class: 'btn ghost sm', onclick: () => setAll(true) }, 'Hammasi'), el('button', { class: 'btn ghost sm', onclick: () => setAll(false) }, 'Hech biri')),
      el('div', { class: 'filters' }, ...all.map(t => { const c = el('input', { type: 'checkbox' }); c.checked = sim.filter.has(t); c.onchange = () => { c.checked ? sim.filter.add(t) : sim.filter.delete(t); sim.fOpen = true; scheduleSide(); }; return el('label', {}, c, el('span', { class: 'tchip', style: `background:${PCOL[t]}` }), t); })));
    flt.open = !!sim.fOpen; flt.ontoggle = () => { sim.fOpen = flt.open; };
    const head = el('tr', {}, ...[['№', 'n'], ['Vaqt (s)', 'tm'], ['Oldingi qurilma', 'dv'], ['Hozirgi qurilma', 'dv'], ['Tur', 'ty'], ["Ma'lumot", 'inf']].map(([t, c]) => el('th', { class: c, title: t }, c === 'inf' ? 'i' : t)));
    const rows = ev.slice(start).map((e, i) => { const inf = frameInfo(e.frame || {}); return el('tr', { class: e === sim.cur ? 'cur' : '', title: inf, onclick: () => { sim.cur = e; pduInfo(e); scheduleSide(); } },
      el('td', { class: 'n' }, start + i + 1), el('td', { class: 'tm' }, e.time.toFixed(3)), el('td', { class: 'dv' }, e.last), el('td', { class: 'dv' }, e.at), el('td', { class: 'ty' }, el('span', { class: 'tchip', style: `background:${PCOL[e.type]}` }), e.type), el('td', { class: 'inf' }, el('span', { class: 'ev-i', title: inf }, 'i'))); });
    const empty = el('tr', { class: 'ev-empty' }, el('td', { colspan: 6 }, net.queue.length ? "Paket tayyor turibdi — ▶ (Play) yoki ⏭ ni bosing." : "Hozircha hodisa yo'q. Paket yuboring (konvert belgisi yoki Command Prompt'da ping), so'ng ▶ ni bosing."));
    s.append(el('h3', {}, 'Simulyatsiya paneli'),
      el('div', { class: 'sim-ctl' },
        el('button', { class: 'icon-btn', title: 'Qaytadan', onclick: () => { net.resetSim(); sim.cur = null; sim.playing = false; scheduleSide(); } }, '⏮'),
        el('button', { class: 'icon-btn' + (sim.playing ? ' on' : ''), title: sim.playing ? 'Pauza' : 'Avto-ijro', onclick: () => togglePlay() }, sim.playing ? '⏸' : '▶'),
        el('button', { class: 'icon-btn', title: 'Keyingi qadam (Capture/Forward)', onclick: stepSim }, '⏭'),
        el('label', { class: 'small sim-speed' }, 'Tezlik ', (() => { const r = el('input', { type: 'range', min: 0.25, max: 4, step: 0.25, value: sim.speed }); r.oninput = () => { sim.speed = +r.value; }; return r; })())),
      el('div', { class: 'small sim-st' }, el('span', { class: 'sim-dot' + (sim.playing ? ' on' : '') }), el('b', {}, sim.playing ? 'Ijro etilmoqda' : 'To\'xtatilgan'), el('span', {}, `Vaqt: ${net.time.toFixed(2)} s · navbatda: ${net.queue.length}`)),
      el('h4', { class: 'ev-h' }, `Hodisalar ro'yxati (${ev.length})`),
      el('div', { class: 'evwrap' }, el('table', { class: 'evlist' }, el('thead', {}, head), el('tbody', {}, ...(rows.length ? rows : [empty])))),
      flt,
      el('p', { class: 'small muted', style: 'margin:8px 0 0' }, "Paket faqat ▶ yoki ⏭ bosilganda yuradi. Qatorni bossangiz, paketning har bir qatlami ko'rinadi."));
    const wr = s.querySelector('.evwrap'); if (wr) wr.scrollTop = !keep || keep.end ? wr.scrollHeight : keep.top;
  } else {
    const sc = labScore();
    if (sc) {
      const { L, r, pct } = sc;
      s.append(el('div', { class: 'small muted' }, `Laboratoriya ishi · ${'★'.repeat(L.level)}`), el('h3', {}, L.title), el('p', { class: 'lab-goal' }, L.goal),
        el('div', { class: 'score' }, el('b', {}, pct + '%'), el('div', { class: 'bar' }, el('i', { style: `width:${pct}%;background:${pct === 100 ? 'var(--ok)' : 'var(--accent)'}` }))),
        el('h4', {}, 'Topshiriqlar'), el('ol', { class: 'lab-steps' }, ...L.steps.map(t => el('li', { html: t }))),
        el('h4', {}, 'Tekshiruv'), el('ul', { class: 'chk' }, ...r.map(([t, ok]) => el('li', { class: ok ? 'ok' : '' }, t))),
        el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' }, el('button', { class: 'btn ghost sm', onclick: () => startLab(L.id) }, '↺ Qaytadan'), el('button', { class: 'btn ghost sm', onclick: showLabs }, 'Boshqa ish')));
      // tanga: shu urinishda bajarilmagan holatdan bajarilgan holatga o'tgan tekshiruvlar uchun
      if (!labSt.seen) labSt.seen = r.map(x => x[1]); const now = r.map((x, i) => x[1] && !labSt.seen[i] ? `${L.id}.${i + 1}` : null).filter(Boolean); labSt.seen = r.map((x, i) => x[1] || labSt.seen[i]);
      if (now.length) dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'net', ids: pct === 100 ? [...now, L.id] : now } }));
      if (pct === 100 && !L.doneToast) { L.doneToast = true; toast(`«${L.title}» — 100% bajarildi!`, 'ok', 4000); }
    } else {
      s.append(el('h3', {}, 'Tarmoq laboratoriyasi'), el('p', { class: 'lab-goal' }, "Packet Tracer uslubidagi virtual laboratoriya: qurilmalarni qo'ying, kabel bilan ulang, CLI da Cisco IOS buyruqlarini yozing va paketlar qanday yurishini simulyatsiyada kuzating."),
        el('div', { class: 'inv' }, `Tayyor kabellar: to'g'ri — ${inv.straight}, kesishgan — ${inv.cross}`), el('h4', {}, 'Laboratoriya ishlari'), labList(),
        el('h4', {}, 'Qisqacha'), el('ul', { class: 'lab-steps' }, el('li', { html: "Qurilmani bosing → <b>CLI</b>, <b>Desktop</b>, <b>Konfiguratsiya</b>." }), el('li', { html: "Kompyuter ↔ kommutator — <b>to'g'ri</b>, kompyuter ↔ router yoki switch ↔ switch — <b>kesishgan</b> kabel." }), el('li', { html: "Router portlari o'chiq turadi: <code>no shutdown</code>." }), el('li', { html: "CLI: <code>?</code> — yordam, <b>Tab</b> — to'ldirish, ↑ — tarix." })));
    }
  }
}
function labList() { return el('div', { class: 'lab-list' }, ...LABS.map((L, i) => el('button', { onclick: () => startLab(L.id) }, el('b', {}, `${i + 1}. ${L.title}`), el('span', { style: 'display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden' }, '★'.repeat(L.level) + ' · ', el('span', {}, L.goal))))); }
function showLabs() { labId = null; $('#labTitle').textContent = 'Laboratoriya ishlari'; renderSide(); }
function startLab(id) {
  const L = LABS.find(l => l.id === id); backup('laboratoriya ochishdan oldin', true);
  for (const w of [...wins.values()]) closeWin(w);
  net.load({ devices: [], links: [] }); drawing.clear(); L.build(net); labId = id; labSt = { pings: new Set(), web: new Set(), crafted: new Set() }; L.doneToast = false; pdus.length = 0; scenStore.list = [[]]; scenStore.cur = 0; renderPdus();
  for (const d of net.devices) { d.cli = null; d.cmdLog = null; }
  $('#labTitle').textContent = L.title; toggleSide(true); setMode('real'); renderSide(); toast(`${L.title}`, 'info', 2000);
}
function pduInfo(e) {
  $$('.pdumodal').forEach(m => m.remove());
  const f = e.frame, p = f.ip, a = f.arp, p6 = f.ip6;
  const rows = [['Layer 1 (fizik)', `Port: ${e.from.dev.label} ${e.from.name} → ${e.to.dev.label} ${e.to.name}`], ['Layer 2 (Ethernet)', `Manba MAC: ${f.src}<br>Qabul MAC: ${f.dst}${f.dst === 'ffff.ffff.ffff' ? ' (broadcast)' : ''}${f.vlan != null ? `<br>802.1Q VLAN tegi: <b>${f.vlan}</b>` : ''}`]];
  if (a) rows.push(['ARP', `${a.op === 'req' ? 'So\'rov: ' + a.tip + ' kimniki?' : 'Javob: ' + a.sip + ' → ' + a.smac}<br>Yuboruvchi: ${a.sip} (${a.smac})`]);
  if (f.pppoe) rows.push(['PPPoE', `${(f.pppoe.op || 'Session').toUpperCase()}${f.pppoe.sid ? ' · session ' + f.pppoe.sid : ''}`]);
  if (p6) rows.push(['Layer 3 (IPv6)', `Manba: ${p6.src}<br>Qabul: ${p6.dst}<br>Hop limit: ${p6.ttl}`], [p6.nd ? 'NDP (ICMPv6)' : p6.icmp ? 'ICMPv6' : (p6.app || '').toUpperCase(), info6(f).replace(/^.*? → \S+ ?/, '').replace(/</g, '&lt;')]);
  if (p && p.esp) rows.push(['IPsec ESP', `SPI 0x${p.esp.spi.toString(16).toUpperCase()}<br>Ichidagi paket shifrlangan`]); if (p && p.app === 'isakmp') rows.push(['ISAKMP (UDP 500)', { mm: 'Main Mode: policy va kalit', mmr: 'Main Mode javobi', qm: 'Quick Mode: transform-set va ACL', qmr: 'Quick Mode javobi', del: 'Delete SA', ra: 'VPN mijoz so\'rovi', raok: 'VPN mijozga IP berildi', rano: 'VPN rad etildi' }[p.msg.op] || p.msg.op]);
  if (p) { rows.push(['Layer 3 (IP)', `Manba IP: ${p.src}<br>Qabul IP: ${p.dst}<br>TTL: ${p.ttl}${p.dscp ? `<br>DSCP: ${p.dscp}` : ''}`]); if (p.icmp) rows.push(['ICMP', { echo: 'Echo request (8)', reply: 'Echo reply (0)', unreach: 'Destination unreachable (3)', ttl: 'Time exceeded (11)' }[p.icmp.type] + ` · seq ${p.icmp.seq}`]); if (p.app === 'dhcp') rows.push(['DHCP (UDP 67/68)', `${p.msg.op.toUpperCase()}${p.msg.yiaddr ? ' · taklif: ' + p.msg.yiaddr : ''}`]); if (p.app === 'dns') rows.push(['DNS (UDP 53)', p.msg.q ? `So'rov: ${p.msg.q}` : `Javob: ${p.msg.name} → ${p.msg.a || 'topilmadi'}`]); if (p.app === 'http') rows.push(['HTTP (TCP 80)', p.msg.get ? 'GET / HTTP/1.1' : 'HTTP/1.1 200 OK']); }
  const m = el('div', { class: 'pdumodal' }, el('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, el('h3', { style: 'margin:0' }, `PDU: ${e.type} · ${e.at} da`), el('button', { class: 'xbtn', title: 'Yopish', 'aria-label': 'Yopish', onclick: () => m.remove() }, '✕')),
    el('p', { class: 'small muted' }, `Vaqt ${e.time.toFixed(3)} s · ${e.last} → ${e.at}`), el('table', { class: 'osi' }, ...rows.map(([k, v]) => el('tr', {}, el('td', {}, k), el('td', {}, cleanHtml(v))))));
  document.body.append(m);
}
// navbat bo'sh, lekin Paketlar tarixida PDU bor (masalan, Realtime'da yuborilgan) — ularni simulyatsiyada qayta yuborish
function replayPdus() {
  if (net.mode !== 'sim' || net.queue.length || net.inflight.length) return true;
  const rows = pdus.filter(r => !r.busy); if (!rows.length) return false;
  for (const r of rows) firePdu(r); toast(`Paketlar tarixidagi ${rows.length} ta paket simulyatsiyada yuborildi`, 'info', 2200); return true;
}
function togglePlay(on = !sim.playing) {
  if (on && net.mode === 'sim' && !replayPdus()) { toast("Navbatda paket yo'q — avval paket yuboring (konvert belgisi yoki ping)", 'info', 2200); on = false; }
  sim.playing = on; const pp = $('#pcPlay'); if (pp) pp.textContent = on ? '⏸' : '▶'; scheduleSide();
}
function stepSim() {
  if (!net.queue.length && !replayPdus()) { toast("Navbatda paket yo'q — avval paket yuboring (konvert belgisi yoki ping)", 'info', 2200); return; }
  const t = net.nextEventTime(); if (t == null) return; sim.playing = false; net.tick(t - net.time + 1e-6); scheduleSide();
}
function setMode(m) {
  if (net.mode === m) return; net.mode = m; net.resetSim(); sim.playing = false; sim.cur = null;
  $$('.ws-mode button').forEach(b => b.classList.toggle('on', b.dataset.mode === m)); document.body.classList.toggle('simmode', m === 'sim'); if (m === 'sim' && !matchMedia('(max-width: 820px), (pointer: coarse) and (max-width: 1100px)').matches) toggleSide(true); scheduleSide();   // telefonda panel ish maydonini yopmaydi — «Event List» bilan ochiladi
  if (m === 'sim') toast("Simulyatsiya rejimi: paket faqat ▶ (Play) yoki ⏭ (qadam) bosilganda yuradi.", 'info', 3000);
}
$$('.ws-mode button').forEach(b => b.onclick = () => setMode(b.dataset.mode));
$('#btnPdu').onclick = () => { pduShow = !pduShow; renderPdus(); };
$('#pcBack').onclick = () => { net.resetSim(); sim.cur = null; sim.playing = false; scheduleSide(); };
$('#pcPlay').onclick = () => togglePlay();
$('#pcStep').onclick = () => { stepSim(); $('#pcPlay').textContent = '▶'; };
$('#btnEvents').onclick = () => { toggleSide(); renderSide(); };

// ====================================================================
//  FIZIK XONA (3D) va KABEL TAYYORLASH
// ====================================================================
const tip3d = $('#tip3d');
const phys = new Physical($('#ws'), net, {
  tip: (t, e) => { tip3d.textContent = t; tip3d.style.display = t ? 'block' : 'none'; if (t) { tip3d.style.left = e.clientX + 'px'; tip3d.style.top = e.clientY + 'px'; } },
  click: h => {
    if (tool === 'delete') { if (h.port && h.port.link) { net.unlink(h.port.link); sfx.click(); } else if (h.dev && !h.port) { for (const w of wins.values()) if (w.dev === h.dev) closeWin(w); net.remove(h.dev); } return; }
    if (tool === 'cable' && h.port) {
      if (h.port.link) { toast(`${h.dev.name} ${h.port.name} band — boshqa portni tanlang`, 'warn', 2000); return; }
      if (!cableFrom) { cableFrom = h.port; sfx.click(); hint(`${h.dev.name} ${h.port.name} tanlandi → ikkinchi portni bosing`); return; }
      if (h.port.dev === cableFrom.dev) return;
      const c = cable === 'auto' ? net.correctCable(cableFrom, h.port) : cable, l = net.connect(cableFrom, h.port, c); cableFrom = null;
      if (l) { sfx.snap(); if (!net.cableOk(l)) toast(`${CABLE_NAME[c]} kabel bu ulanish uchun mos emas. Kerak: <b>${CABLE_NAME[net.correctCable(l.a, l.b)]}</b>.`, 'warn', 5000); }
      hint('Yana ulash uchun portni bosing (Esc — tugatish)'); return;
    }
    if (h.dev) openWin(h.dev);
  }
});
const pnav = new PhysNav($('#ws'), net, {
  closet: on => { if (!on) return phys.show(false); try { phys.show(true); } catch (e) { console.error(e); phys.active = false; phys.canvas.style.display = 'none'; toast("3D xona bu brauzerda ochilmadi (WebGL ishlamayapti): " + e.message, 'err', 6000); pnav.go('office'); } },
  open: d => openWin(d), toast: t => toast(t, 'info', 1600)
});
function setView(v) {
  pnav.show(v === 'phys'); if (v !== 'phys') phys.show(false);
  view = v; svg.style.display = v === 'phys' ? 'none' : ''; tip3d.style.display = 'none';
  $$('.ws-view button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
}
$$('.ws-view button').forEach(b => b.onclick = () => setView(b.dataset.view));

// ====================================================================
//  PT OYNA ELEMENTLARI: menyu, asboblar paneli, zoom, eslatma/shakllar, Inspect, vaqt
// ====================================================================
const use = id => { const s = S('svg', { viewBox: '0 0 24 24' }); s.append(S('use', { href: '#' + id })); return s; };
let zoom = 1, pan = { x: 0, y: 0 };
function applyView(full = true) { $('#gRoot').setAttribute('transform', `translate(${pan.x.toFixed(1)},${pan.y.toFixed(1)}) scale(${zoom})`); if (full) drawing.render(); }
function setZoom(z, cx, cy) {
  const r = svg.getBoundingClientRect(); if (cx == null) { cx = r.width / 2; cy = r.height / 2; }
  const wx = (cx - pan.x) / zoom, wy = (cy - pan.y) / zoom; zoom = Math.max(0.3, Math.min(3, z)); pan.x = cx - wx * zoom; pan.y = cy - wy * zoom; applyView();
}
// hamma qurilma va chizmalar ekranga sig'adigan qilib markazlash
// qurilmalar bor, lekin ekranda birortasi ko'rinmasa — tugma chiqadi
function ensureVisible(auto = true) {
  const r = svg.getBoundingClientRect(), b = $('#offscreen'); if (!r.width) return;
  const vis = net.devices.some(d => { const x = d.x * zoom + pan.x, y = d.y * zoom + pan.y; return x > -20 && y > -20 && x < r.width + 20 && y < r.height + 20; });
  const off = net.devices.length && !vis && view === 'logic';
  if (b) b.style.display = off ? 'block' : 'none';
  if (off && auto === 'fit') fitView(1);
}
function fitView(maxZ = 1.4) {
  const xs = [], ys = [], r = svg.getBoundingClientRect();
  for (const d of net.devices) { xs.push(d.x - 60, d.x + 60); ys.push(d.y - 45, d.y + 65); }
  for (const a of drawing.items) { xs.push(a.x, a.x + (a.w || 120)); ys.push(a.y, a.y + (a.h || 30)); }
  if (!xs.length) { zoom = 1; pan = { x: 0, y: 0 }; return applyView(); }
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  zoom = Math.max(0.3, Math.min(maxZ, Math.min(r.width / (x1 - x0), r.height / (y1 - y0)) * 0.9));
  pan.x = r.width / 2 - (x0 + x1) / 2 * zoom; pan.y = r.height / 2 - (y0 + y1) / 2 * zoom; applyView();
}
// ish maydonini siljitish: bo'sh joyni sudrash (Select), o'rta tugma, g'ildirak, strelkalar
function startPan(e) {
  let x0 = e.clientX - pan.x, y0 = e.clientY - pan.y; let moved = false; svg.classList.add('panning');
  const mv = ev => { if (pinch) { x0 = ev.clientX - pan.x; y0 = ev.clientY - pan.y; return; } pan.x = ev.clientX - x0; pan.y = ev.clientY - y0; moved = true; applyView(false); };
  const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); svg.classList.remove('panning'); if (moved) applyView(); };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
}
// ikki barmoq bilan kattalashtirish (telefon)
const tps = new Map(); let pinch = null;
svg.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch') return;
  tps.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (tps.size === 2) { const [a, b] = [...tps.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: zoom }; }
}, true);
window.addEventListener('pointermove', e => {
  if (!tps.has(e.pointerId)) return; tps.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && tps.size === 2) { const [a, b] = [...tps.values()], r = svg.getBoundingClientRect(); setZoom(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); }
});
const tpEnd = e => { tps.delete(e.pointerId); if (tps.size < 2) pinch = null; };
window.addEventListener('pointerup', tpEnd); window.addEventListener('pointercancel', tpEnd);
svg.addEventListener('wheel', e => {
  e.preventDefault(); const r = svg.getBoundingClientRect();
  if (e.ctrlKey || e.metaKey) setZoom(zoom * Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
  else { pan.x -= e.shiftKey ? e.deltaY : e.deltaX; pan.y -= e.shiftKey ? 0 : e.deltaY; applyView(false); }
}, { passive: false });
// --- chizish qatlami ---
const drawing = new Drawing({ layer: $('#gAnn'), host: $('#ws'), pt: e => svgPt(e), zoom: () => zoom, tool: () => tool, done: () => setTool('select'), changed: () => {} });
// ====================================================================
//  BELGILASH VA CLIPBOARD: qurilmalar + chizmalar + matnlar
//  Shift+sudrash — ramka bilan belgilash, Ctrl/Shift+bosish — qo'shish/olib tashlash,
//  Ctrl+C / Ctrl+X / Ctrl+V / Ctrl+D / Ctrl+A / Del, o'ng tugma menyusi
// ====================================================================
const selDevs = new Set();
let clip = null, pasteN = 0, lastPt = { x: 120, y: 120 };
function markSel() { for (const [d, g] of devEl) g.classList.toggle('selected', selDevs.has(d)); const n = selDevs.size + drawing.picked.size; status(n ? `Belgilangan: ${selDevs.size} qurilma, ${drawing.picked.size} chizma/matn — Ctrl+C nusxa, Ctrl+X kesish, Del o'chirish` : ''); }
function clearSel() { selDevs.clear(); drawing.pick([]); markSel(); }
const selCount = () => selDevs.size + drawing.picked.size + (drawing.sel != null ? 1 : 0);
drawing.onPick = clearDevs => { if (clearDevs) selDevs.clear(); markSel(); };
// guruhni sudrash (qurilmalar + chizmalar birga)
function groupDrag(e) {
  if (selDevs.size + drawing.picked.size < 2) return false;
  const x0 = e.clientX, y0 = e.clientY, D0 = [...selDevs].map(d => [d, d.x, d.y]), I0 = [...drawing.picked].map(a => [a, a.x, a.y]); let moved = false;
  const mv = ev => { const dx = (ev.clientX - x0) / zoom, dy = (ev.clientY - y0) / zoom; moved = moved || Math.abs(dx) + Math.abs(dy) > 2;
    for (const [d, x, y] of D0) { d.x = Math.round(x + dx); d.y = Math.round(y + dy); devEl.get(d)?.setAttribute('transform', `translate(${d.x},${d.y})`); }
    for (const [a, x, y] of I0) { a.x = x + dx; a.y = y + dy; } updateLinks(); drawing.render(); };
  const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); return true;
}
drawing.groupDrag = groupDrag;
// ramka bilan belgilash
function marquee(e) {
  const p0 = svgPt(e), rb = $('#rubberBox'); rb.setAttribute('visibility', 'visible'); let box = { x: p0.x, y: p0.y, w: 0, h: 0 };
  const mv = ev => { const q = svgPt(ev); box = { x: Math.min(p0.x, q.x), y: Math.min(p0.y, q.y), w: Math.abs(q.x - p0.x), h: Math.abs(q.y - p0.y) }; rb.setAttribute('x', box.x); rb.setAttribute('y', box.y); rb.setAttribute('width', box.w); rb.setAttribute('height', box.h); rb.setAttribute('stroke-width', 1 / zoom); };
  const up = () => {
    window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); rb.setAttribute('visibility', 'hidden');
    const inB = (x, y) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
    for (const d of net.devices) if (inB(d.x, d.y)) selDevs.add(d);
    const P = [...drawing.picked]; for (const a of drawing.items) { const b = drawing.bbox(a); if (b.x < box.x + box.w && b.x + b.w > box.x && b.y < box.y + box.h && b.y + b.h > box.y) P.push(a); }
    drawing.select(null); drawing.pick(P); markSel();
  };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
}
function selectAll() { setTool('select'); for (const d of net.devices) selDevs.add(d); drawing.select(null); drawing.pick(drawing.items); markSel(); if (!net.devices.length && !drawing.items.length) toast("Ish maydoni bo'sh", 'info', 1600); }
// nusxa: qurilmalar konfiguratsiyasi bilan, ular orasidagi kabellar, chizmalar
function copySel(quiet) {
  const items = [...drawing.picked]; if (drawing.sel != null && !items.includes(drawing.items[drawing.sel])) items.push(drawing.items[drawing.sel]);
  if (!selDevs.size && !items.length) { if (!quiet) toast('Avval belgilang: bosing yoki Shift + sudrab ramka chizing', 'info', 2000); return false; }
  const J = net.toJSON(), names = new Set([...selDevs].map(d => d.name));
  clip = { devs: J.devices.filter(o => names.has(o.name)), links: J.links.filter(l => names.has(l.a[0]) && names.has(l.b[0])), items: JSON.parse(JSON.stringify(items)) };
  pasteN = 0;
  const txt = items.filter(a => a.k === 'text').map(a => a.text).join('\n'); if (txt && navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
  if (!quiet) toast(`Nusxa olindi: ${clip.devs.length} qurilma, ${clip.links.length} kabel, ${clip.items.length} chizma/matn`, 'ok', 1500);
  return true;
}
function deleteSel() {
  const n = selCount(); if (!n) return false; if (selDevs.size) backup("o'chirishdan oldin", true);
  for (const d of [...selDevs]) { for (const w of [...wins.values()]) if (w.dev === d) closeWin(w); net.remove(d); }
  const kill = new Set(drawing.picked); if (drawing.sel != null) kill.add(drawing.items[drawing.sel]);
  drawing.items = drawing.items.filter(a => !kill.has(a)); drawing.picked.clear(); drawing.select(null);
  selDevs.clear(); markSel(); sfx.click(); return true;
}
function cutSel() { if (copySel(true)) { deleteSel(); toast('Kesildi — Ctrl+V bilan joylang', 'ok', 1400); } }
function pasteClip(at) {
  if (!clip) { toast("Bufer bo'sh — avval Ctrl+C yoki Ctrl+X", 'info', 1600); return; }
  pasteN++;
  const xs = [...clip.devs.map(o => o.x), ...clip.items.map(a => a.x)], ys = [...clip.devs.map(o => o.y), ...clip.items.map(a => a.y)];
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const dx = at ? at.x - minX : 30 * pasteN, dy = at ? at.y - minY : 30 * pasteN;
  const map = new Map(); clearSel();
  for (const o of clip.devs) {
    const c = JSON.parse(JSON.stringify(o)); for (const v of Object.values(c.ifs || {})) delete v.mac; for (const v of c.subifs || []) delete v.mac; for (const v of c.svis || []) delete v.mac;
    const nd = net.add(o.type, Math.round(o.x + dx), Math.round(o.y + dy), null, o.sku); applyConfig(nd, c); nd.cli = null; map.set(o.name, nd); selDevs.add(nd);
  }
  for (const l of clip.links) { const A = map.get(l.a[0]), B = map.get(l.b[0]); const pa = port(A, l.a[1]), pb = port(B, l.b[1]); if (pa && pb) net.connect(pa, pb, l.cable); }
  const its = clip.items.map(a => ({ ...JSON.parse(JSON.stringify(a)), x: a.x + dx, y: a.y + dy })); drawing.items.push(...its); drawing.pick(its);
  renderTopo(); markSel(); sfx.place();
}
function duplicateSel() { if (copySel(true)) pasteClip(); }
// o'ng tugma menyusi
function ctxMenu(e) {
  e.preventDefault(); closePop(); lastPt = svgPt(e);
  const it = (t, k, f, dis) => el('button', { disabled: dis ? '' : null, onclick: () => { closePop(); f(); } }, el('span', {}, t), el('kbd', {}, k));
  const has = selCount() > 0;
  const pop = el('div', { class: 'portpop ctxpop' }, it('Kesish', 'Ctrl+X', cutSel, !has), it('Nusxa olish', 'Ctrl+C', () => copySel(), !has), it('Shu yerga joylash', 'Ctrl+V', () => pasteClip(lastPt), !clip), it('⧉ Dublikat', 'Ctrl+D', duplicateSel, !has),
    it("O'chirish", 'Del', deleteSel, !has), el('hr'), it('⏻ Yoqish', '', () => { for (const d of selDevs) if (!(d.type === 'ipphone' ? d.adapter : d.power)) powerToggle(d); renderTopo(); }, !selDevs.size), it('⭘ O\'chirish (quvvat)', '', () => { for (const d of selDevs) if (d.type === 'ipphone' ? d.adapter : d.power) powerToggle(d); renderTopo(); }, !selDevs.size), el('hr'), it('Hammasini belgilash', 'Ctrl+A', selectAll), it('Belgilashni bekor qilish', 'Esc', () => { clearSel(); drawing.select(null); }, !has), el('hr'), it("Hammasini ko'rsatish", 'Home', fitView));
  document.body.append(pop); const r = pop.getBoundingClientRect(); pop.style.left = Math.min(innerWidth - r.width - 8, e.clientX) + 'px'; pop.style.top = Math.min(innerHeight - r.height - 8, e.clientY) + 'px';
  setTimeout(() => document.addEventListener('pointerdown', closeOut, { once: true }), 0);
}
svg.addEventListener('contextmenu', ctxMenu);
svg.addEventListener('pointermove', e => { lastPt = svgPt(e); });
window.addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea, .term, select')) return;
  if (!(e.ctrlKey || e.metaKey)) return;
  const k = e.key.toLowerCase();
  if (k === 'c') { if (window.getSelection().toString()) return; e.preventDefault(); copySel(); }
  else if (k === 'x') { e.preventDefault(); cutSel(); } else if (k === 'v') { e.preventDefault(); pasteClip(); } else if (k === 'd') { e.preventDefault(); duplicateSel(); } else if (k === 'a') { e.preventDefault(); selectAll(); }
});
// avtomatik kabel: mos bo'sh Ethernet portini o'zi tanlaydi
function autoPort(d, peer, kind = 'eth') {
  const free = [...d.ifaces.values()].filter(p => !p.link && portKind(p) === kind); if (!free.length) return null;
  const gig = p => /^Gigabit/.test(p.name), infra = t => t === 'router' || t === 'switch';
  if (kind === 'eth' && d.type === 'switch' && infra(peer.type)) return free.find(gig) || free[0];
  if (kind === 'eth' && d.type === 'switch') return free.find(p => !gig(p)) || free[0];
  return free[0];
}
function autoPair(A, B) { for (const k of ['eth', 'fiber', 'serial', 'coax', 'phone', 'iot']) { const a = autoPort(A, B, k), b = autoPort(B, A, k); if (a && b) return [a, b]; } return [null, null]; }
// ====================================================================
//  PDU RO'YXATI (Packet Tracer "Scenario" paneli): qayta yuborish, tahrirlash, o'chirish, davriy
// ====================================================================
const PDU_COL = ['#d946ef', '#22c55e', '#f59e0b', '#3b82f6', '#ef4444', '#14b8a6', '#a855f7', '#eab308'];
let pduSeq = 0, pduOpen = true, pduShow = false;
// Scenario: har biri o'z PDU ro'yxati (faol ssenariy — pdus massivida)
const scenStore = { list: [[]], cur: 0 };
const serPdu = p => ({ src: p.src.name, ip: p.ip, dst: p.dst, count: p.count, periodic: p.periodic, interval: p.interval, size: p.size, dscp: p.dscp });
function switchScen(i) { scenStore.list[scenStore.cur] = pdus.splice(0); scenStore.cur = i; pdus.push(...(scenStore.list[i] || [])); scenStore.list[i] = []; renderPdus(); }
function newScen() { scenStore.list.push([]); switchScen(scenStore.list.length - 1); }
function delScen() { pdus.length = 0; if (scenStore.list.length > 1) { scenStore.list.splice(scenStore.cur, 1); scenStore.cur = Math.max(0, scenStore.cur - 1); pdus.push(...scenStore.list[scenStore.cur]); scenStore.list[scenStore.cur] = []; } renderPdus(); }
function addPdu(src, ip, dst, opt = {}, fire = true) {
  const row = mkPdu(src, ip, dst, opt);
  pdus.push(row); if (fire) { pduOpen = true; firePdu(row); } else renderPdus(); return row;
}
function mkPdu(src, ip, dst, opt = {}) {
  return { n: ++pduSeq, src, ip, dst: dst || ip, type: 'ICMP', color: PDU_COL[(pduSeq - 1) % PDU_COL.length], status: '—', ok: null, size: opt.size || 0, dscp: opt.dscp || 0, count: opt.count || 1, periodic: !!opt.periodic, interval: opt.interval || 5, next: 0, fired: 0, t: null, busy: false };
}
function firePdu(row) {
  if (!net.devices.includes(row.src)) { row.status = "Manba yo'q"; row.ok = false; renderPdus(); return; }
  if (!row.src.l3().length && !ifs6(row.src).some(i => addrs6(i).length)) { row.status = "Manbada IP yo'q"; row.ok = false; renderPdus(); return; }
  row.busy = true; row.status = 'Yuborilmoqda…'; row.ok = null; row.fired++; row.t = net.time; row.next = net.time + row.interval;
  ping(row.src, row.ip, { count: row.count, size: row.size, dscp: row.dscp, onDone: res => { const k = res.filter(r => r.type === 'reply').length; row.busy = false; row.ok = k === res.length; row.status = row.ok ? 'Muvaffaqiyatli' : k ? `Qisman ${k}/${res.length}` : 'Muvaffaqiyatsiz'; renderPdus(); } });
  renderPdus();
}
function delPdu(row) { const i = pdus.indexOf(row); if (i >= 0) pdus.splice(i, 1); renderPdus(); }
function renderPdus() {
  let P = $('#pduPanel');
  if (!P) { P = el('div', { class: 'pdu-panel', id: 'pduPanel' }); $('#ws').append(P); }
  P.innerHTML = ''; P.style.display = pduShow ? '' : 'none'; const cnt = $('#pduCnt'); if (cnt) cnt.textContent = pdus.length ? pdus.length : '';
  const sc = el('select', { title: 'Ssenariy' }, ...scenStore.list.map((_, i) => el('option', { value: i }, `Scenario ${i}`))); sc.value = scenStore.cur; sc.onchange = () => switchScen(+sc.value);
  const head = el('div', { class: 'pp-head' }, sc, el('button', { title: 'Yangi ssenariy', onclick: newScen }, 'New'), el('button', { title: "Joriy ssenariyni o'chirish", onclick: () => { if (!pdus.length || confirm(`Scenario ${scenStore.cur} va undagi PDU lar o'chirilsinmi?`)) delScen(); } }, 'Delete'), el('b', { class: 'small' }, `PDU: ${pdus.length}`), el('span', { class: 'spacer' }),
    el('button', { title: 'Complex PDU — yangi paket (manba, qabul, soni, davriy)', onclick: () => pduDialog() }, '＋ PDU'),
    el('button', { title: "Tarixni tozalash — yuborilgan barcha paketlarni ro'yxatdan o'chirish", disabled: pdus.length ? null : '', onclick: () => { if (confirm("Paketlar tarixi tozalansinmi?")) { pdus.length = 0; renderPdus(); } } }, 'Tarixni tozalash'),
    el('button', { class: 'pp-x', title: 'Yopish', 'aria-label': 'Yopish', onclick: () => { pduShow = false; renderPdus(); } }, '✕'));
  P.append(head);
  if (!pdus.length) { P.append(el('div', { class: 'pp-empty' }, "Simple PDU asbobi bilan ikki qurilmani bosing yoki «＋ Yangi» — yuborilgan paketlar shu yerda saqlanadi: qayta yuborish, tahrirlash, o'chirish.")); return; }
  const tbl = el('table', { class: 'pp-tbl' }, el('tr', {}, ...['Fire', 'Natija', 'Manba', 'Qabul', 'Tur', 'Rang', 'Vaqt (s)', 'Davriy', '№', 'Tahrir', "O'chirish"].map(t => el('th', {}, t))));
  for (const r of pdus) tbl.append(el('tr', {},
    el('td', {}, el('button', { class: 'pp-fire', title: 'Qayta yuborish (Fire)', style: `background:${r.color}`, disabled: r.busy ? '' : null, onclick: () => firePdu(r) })),
    el('td', { class: r.ok ? 'ok' : r.ok === false ? 'bad' : '' }, r.status), el('td', {}, r.src.name || '—'), el('td', {}, `${r.dst}${r.dst !== r.ip ? ' (' + r.ip + ')' : ''}`), el('td', {}, r.type + (r.count > 1 ? ` ×${r.count}` : '')),
    el('td', {}, el('i', { class: 'pp-col', style: `background:${r.color}` })), el('td', {}, r.t == null ? '—' : r.t.toFixed(1)), el('td', {}, r.periodic ? `har ${r.interval} s` : 'Yo\'q'), el('td', {}, r.fired),
    el('td', {}, el('button', { class: 'pp-ic', title: 'Tahrirlash', onclick: () => pduDialog(r) }, '✎')),
    el('td', {}, el('button', { class: 'pp-ic del', title: "O'chirish", onclick: () => delPdu(r) }, '×'))));
  P.append(el('div', { class: 'pp-wrap' }, tbl));
}
// Complex PDU oynasi: yangi yoki tahrirlash
function pduDialog(row) {
  $$('.pdumodal').forEach(m => m.remove());
  const hosts = net.devices.filter(d => d.l3().length);
  if (!hosts.length) { toast("Avval qurilmalarga IP manzil bering — PDU manbasi IP ga ega bo'lishi kerak", 'warn', 3000); return; }
  const src = el('select', {}, ...hosts.map(d => el('option', { value: d.name }, `${d.name} (${d.l3()[0].ip})`)));
  const dst = el('select', {}, el('option', { value: '' }, '— IP ni qo\'lda kiritish —'), ...net.devices.filter(d => d.l3().length).map(d => el('option', { value: d.l3()[0].ip }, `${d.name} (${d.l3()[0].ip})`)));
  const ip = el('input', { placeholder: 'masalan 192.168.1.11' }), sz = el('input', { type: 'number', min: 0, max: 15000, value: row ? row.size || 32 : 32, style: 'width:80px' }), ds = selT([['0', '0 (default)'], ['46', 'EF (46)'], ['34', 'AF41 (34)'], ['26', 'AF31 (26)'], ['18', 'AF21 (18)'], ['8', 'CS1 (8)']], String(row ? row.dscp || 0 : 0), () => { }), cnt = el('input', { type: 'number', min: 1, max: 20, value: row ? row.count : 1, style: 'width:70px' });
  const per = el('input', { type: 'checkbox' }), itv = el('input', { type: 'number', min: 1, max: 600, value: row ? row.interval : 5, style: 'width:70px' });
  if (row) { src.value = row.src.name; dst.value = [...dst.options].some(o => o.value === row.ip) ? row.ip : ''; ip.value = row.ip; per.checked = row.periodic; }
  dst.onchange = () => { if (dst.value) ip.value = dst.value; };
  if (!row && dst.options.length > 1) { dst.selectedIndex = Math.min(2, dst.options.length - 1); ip.value = dst.value; }
  const m = el('div', { class: 'pdumodal pdu-dlg' }, el('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, el('h3', { style: 'margin:0' }, row ? `PDU #${row.n} ni tahrirlash` : 'Complex PDU yaratish'), el('button', { class: 'xbtn', title: 'Yopish', 'aria-label': 'Yopish', onclick: () => m.remove() }, '✕')),
    el('div', { class: 'pd-grid' }, el('span', {}, 'Manba qurilma'), src, el('span', {}, 'Qabul qiluvchi'), dst, el('span', {}, 'Qabul IP'), ip, el('span', {}, 'Paketlar soni'), cnt, el('span', {}, 'Hajmi (bayt)'), sz, el('span', {}, 'DSCP'), ds,
      el('span', {}, 'Davriy yuborish'), el('label', {}, per, ' har ', itv, ' soniyada (o\'chirmaguningizcha)')),
    el('div', { style: 'display:flex;gap:8px;justify-content:flex-end;margin-top:10px' }, el('button', { class: 'btn ghost sm', onclick: () => m.remove() }, 'Bekor'),
      el('button', { class: 'btn sm', onclick: () => {
        const v = validIp(ip.value.trim()) ? ip.value.trim() : norm6(ip.value); if (!v) { toast("To'g'ri IP manzil kiriting", 'warn'); return; }
        const S0 = net.byName(src.value), dn = (net.devices.find(d => d.ownsIp(v)) || {}).name || v, opt = { size: Math.max(0, Math.min(15000, +sz.value || 0)), dscp: +ds.value || 0, count: Math.max(1, Math.min(20, +cnt.value || 1)), periodic: per.checked, interval: Math.max(1, +itv.value || 5) };
        if (row) { Object.assign(row, { src: S0, ip: v, dst: dn, ...opt }); firePdu(row); } else addPdu(S0, v, dn, opt);
        m.remove();
      } }, row ? 'Saqlash va yuborish' : 'Yaratish va yuborish')));
  document.body.append(m);
}
// --- Inspect (lupa): qurilma jadvallari ---
function inspect(d, e) {
  closePop();
  const run = cmd => { let o = ''; const c = new IOS(d, t => { o += t; }); c.booted = true; c.mode = 'priv'; c.exec(cmd); return o.trim(); };
  const pre = t => el('pre', { class: 'insp' }, t);
  const pop = el('div', { class: 'portpop inspop' }, el('div', { class: 'ttl' }, `${d.name} (${d.model})`));
  if (d.type === 'router') pop.append(el('b', {}, 'Routing Table'), pre(run('show ip route')), el('b', {}, 'ARP Table'), pre(run('show arp')), ...(ifs6(d).length ? [el('b', {}, 'IPv6'), pre(run('show ipv6 route')), pre(run('show ipv6 neighbors'))] : []));
  else if (d.type === 'switch') pop.append(el('b', {}, 'MAC Table'), pre(run('show mac address-table')), el('b', {}, 'VLAN'), pre(run('show vlan brief')));
  else if (d.type === 'hub' && d.macTable) pop.append(el('b', {}, 'MAC Table'), pre(d.macTable.map(x => `${x.mac}  ${x.port.name}`).join('\n') || "(bo'sh)"));
  else if (d.cloud) pop.append(pre('Bulut: Config bo\'limida DSL, Cable va Frame Relay ulanishlari sozlanadi.')); else if (d.type === 'mcu' || d.type === 'thing') pop.append(pre([...d.ifaces.values()].filter(p => p.link).map(p => `${p.name} → ${(p.link.a === p ? p.link.b : p.link.a).dev.name}`).join('\n') || "(ulanmagan)"));
  else if (d.type === 'hub') pop.append(pre("Hub 1-qatlam qurilmasi: jadvali yo'q, kelgan signalni barcha portlarga takrorlaydi."));
  else { const i = nic(d); pop.append(el('b', {}, 'IP'), pre(`IP: ${i.ip || '—'}  Mask: ${i.mask || '—'}\nGateway: ${d.gateway || '—'}  DNS: ${d.dns || '—'}\nMAC: ${i.mac}${addrs6(i).length ? `\nIPv6: ${addrs6(i).map(a => `${a.ip}/${a.len}`).join(', ')}\nIPv6 gateway: ${gw6(d) || '—'}` : ''}`), el('b', {}, 'ARP Table'), pre([...d.arp].map(([ip, v]) => `${ip.padEnd(16)} ${(v && v.mac) || v}`).join('\n') || '(bo\'sh)')); }
  document.body.append(pop);
  const r = pop.getBoundingClientRect(); pop.style.left = Math.min(innerWidth - r.width - 8, e.clientX + 8) + 'px'; pop.style.top = Math.max(8, Math.min(innerHeight - r.height - 8, e.clientY + 8)) + 'px';
  setTimeout(() => document.addEventListener('pointerdown', closeOut, { once: true }), 0);
}
// --- menyular ---
const fileIn = el('input', { type: 'file', accept: '.json', style: 'display:none' }); document.body.append(fileIn);
async function exportFile() {
  const name = (($('#labTitle').textContent || 'topologiya').replace(/[^\w\-]+/g, '_')) + '.netlab.json', text = '{"app":"netlab",' + snapshot().slice(1);
  if (window.showSaveFilePicker) {
    try { const h = await showSaveFilePicker({ suggestedName: name, types: [{ description: 'Tarmoq laboratoriyasi loyihasi', accept: { 'application/json': ['.json'] } }] }); const w = await h.createWritable(); await w.write(text); await w.close(); toast('Kompyuterga saqlandi: ' + h.name, 'ok', 2000); return true; }
    catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Kompyuterga saqlandi (Yuklab olishlar papkasi): ' + name, 'ok', 2200); return true;
}
fileIn.onchange = async () => { const f = fileIn.files[0]; if (!f) return; backup('fayl ochishdan oldin', true); try { const j = JSON.parse(await f.text()); for (const w of [...wins.values()]) closeWin(w); net.load(j.net); drawing.load(j.ann); labId = j.lab || null; $('#labTitle').textContent = f.name; renderSide(); toast('' + f.name + ' ochildi', 'ok', 1600); } catch { toast("Fayl o'qilmadi", 'err'); } fileIn.value = ''; };
function newWs() { if (net.devices.length && !confirm('Ish maydonini tozalaysizmi? (joriy ish zaxiraga saqlanadi: File → Zaxira nusxalar)')) return; backup('yangi ishdan oldin', true); for (const w of [...wins.values()]) closeWin(w); net.load({ devices: [], links: [] }); drawing.clear(); labId = null; pdus.length = 0; scenStore.list = [[]]; scenStore.cur = 0; renderPdus(); $('#labTitle').textContent = 'Bo\'sh ish maydoni'; renderSide(); }
function toggleSide(on) { document.body.classList.toggle('side-hide', on === undefined ? !document.body.classList.contains('side-hide') : !on); setTimeout(() => { if (view === 'phys') phys.frame(0); }, 0); }
function helpBox() {
  $$('.pdumodal').forEach(m => m.remove());
  const m = el('div', { class: 'pdumodal' }, el('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, el('h3', { style: 'margin:0' }, 'Yordam'), el('button', { class: 'xbtn', title: 'Yopish', 'aria-label': 'Yopish', onclick: () => m.remove() }, '✕')),
    el('ul', { class: 'lab-steps', html: "<li>Pastki panel: chapda kategoriya (Network Devices, End Devices, Connections…), o'ngda modellar. Modelni bosib ish maydoniga bosing yoki sudrab tashlang.</li><li>Kabel: Connections → kabel turi → qurilma → port → ikkinchi qurilma → port. — avtomatik.</li><li>Qurilmani bosing: Physical / Config / CLI / Desktop oynalari.</li><li>Belgilash: qurilma yoki shaklni Ctrl/Shift + bosing, yoki Shift + sudrab ramka chizing. Ctrl+C — nusxa, Ctrl+X — kesish, Ctrl+V — joylash, Ctrl+D — dublikat, Ctrl+A — hammasi, Del — o'chirish. O'ng tugma — menyu.</li><li>Kabel: avto kabel bilan ikki qurilmani bosing — bo'sh Ethernet portlar va kabel turi avtomatik tanlanadi.</li><li>Ekranni siljitish: Select asbobi bilan bo'sh joyni sudrang, yoki sichqonchaning o'rta tugmasi, g'ildirak (Shift — gorizontal), strelka tugmalari. Ctrl + g'ildirak — zoom, Home — hammasini ko'rsatish.</li><li>Chizish: Matn (T), Chiziq (L), To'rtburchak (R), Aylana (C), Ellips (E), Qalam (F). Shaklni bosing — tutqichlar bilan o'lchamini o'zgartiring, yuqoridagi panelda rang, shaffoflik, qalinlik, matn o'lchami. Del — o'chirish.</li><li>PDU: yuborilgan paketlar pastki o'ng paneldagi ro'yxatda qoladi — Fire (qayta yuborish), ✎ tahrirlash, × o'chirish, davriy yuborish.</li><li>Ctrl+S — saqlash, Ctrl+O — ochish, Ctrl+N — yangi, Del — o'chirish, Esc — tanlash, Ctrl + / − — zoom.</li><li>Pastda: Realtime / Simulation, Power Cycle, Fast Forward.</li>" }));
  document.body.append(m);
}
const MENU = {
  File: [['Yangi', 'Ctrl+N', newWs], ['Ochish (brauzer xotirasi)', 'Ctrl+O', () => load()], ['Saqlash', 'Ctrl+S', () => save()], '-', ['Zaxira nusxalardan tiklash…', '', backupBox], '-', ['Kompyuterga saqlash…', 'Ctrl+Shift+S', exportFile], ['Kompyuterdan ochish…', '', () => fileIn.click()], '-', ['Bosh sahifa', '', () => { location.href = 'index.html'; }]],
  Edit: [['Kesish', 'Ctrl+X', cutSel], ['Nusxa olish', 'Ctrl+C', () => copySel()], ['Joylash', 'Ctrl+V', () => pasteClip()], ['Dublikat', 'Ctrl+D', duplicateSel], ["O'chirish", 'Del', () => { if (!deleteSel()) toast("Avval belgilang (bosing yoki Shift + sudrang)", 'info', 1800); }], '-',
    ['Hammasini belgilash', 'Ctrl+A', selectAll], ['Belgilashni bekor qilish', 'Esc', () => { clearSel(); drawing.select(null); setTool('select'); }], '-', ["O'chirish asbobi", '', () => setTool('delete')], ["Barcha chizma va matnlarni o'chirish", '', () => drawing.clear()], ['Paketlar tarixini tozalash', '', () => { pdus.length = 0; renderPdus(); }]],
  Options: [...LANGS.map(([k, n]) => ['Til: ' + n, '', () => { setLang(k); $('#langSel').value = k; }, () => document.documentElement.lang === k]), '-', ['Port nomlarini ko\'rsatish', '', () => svg.classList.toggle('nolabels'), () => !svg.classList.contains('nolabels')], ['Qurilma nomlarini ko\'rsatish', '', () => svg.classList.toggle('nonames'), () => !svg.classList.contains('nonames')]],
  View: [['Kattalashtirish', 'Ctrl +', () => setZoom(zoom * 1.2)], ['Asl o\'lcham', '', () => setZoom(1)], ['Kichiklashtirish', 'Ctrl −', () => setZoom(zoom / 1.2)], ['Hammasini ko\'rsatish (markazlash)', 'Home', fitView], '-', ['Logical', '', () => setView('logic')], ['Physical (3D xona)', '', () => setView('phys')], ['OXU 3D xonasi (kabel, server, terminal)', '', () => { location.href = 'classroom.html'; }], '-', ['Laboratoriya paneli', '', () => toggleSide(), () => !document.body.classList.contains('side-hide')]],
  Tools: [['Kabel tayyorlash (RJ45 siqish)', '', () => openCrimp(crimpDone)], ['Simple PDU (ping)', '', () => setTool('pdu')], ['Inspect', '', () => setTool('inspect')]],
  Extensions: [['Laboratoriya ishlari', '', () => { toggleSide(true); showLabs(); }], ['Simulyatsiya rejimi', '', () => setMode(net.mode === 'sim' ? 'real' : 'sim')]],
  Help: [['Yordam', 'F1', helpBox], ['Bosh sahifa', '', () => { location.href = 'index.html'; }]]
};
function buildMenu() {
  const M = $('#menu');
  { const b = $('#ptBack'), r = document.referrer; let same = false; try { same = r && new URL(r).origin === location.origin && !/network\.html/.test(r); } catch {}
    if (same) { b.href = r; b.title = /classroom/.test(r) ? 'OXU 3D xonaga qaytish' : 'Oldingi sahifaga qaytish'; }
    const go = () => { if (same && history.length > 1) history.back(); else location.href = b.href; };
    b.onclick = e => { e.preventDefault(); leaveBox(go); }; }
function leaveBox(go) {
  if (!net.devices.length && !drawing.items.length) return go();
  $$('.pdumodal').forEach(m => m.remove());
  const m = el('div', { class: 'pdumodal leave-box' }, el('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, el('h3', { style: 'margin:0' }, 'Loyihani saqlaysizmi?'), el('button', { class: 'xbtn', title: 'Yopish', 'aria-label': 'Yopish', onclick: () => m.remove() }, '✕')),
    el('p', {}, "Chiqishdan oldin loyihangizni saqlab qo'ying: brauzer xotirasiga yoki kompyuteringizga fayl sifatida."),
    el('div', { class: 'leave-btns' },
      el('button', { class: 'btn', onclick: () => { save(); go(); } }, 'Saqlash va chiqish'),
      el('button', { class: 'btn', onclick: async () => { if (await exportFile()) { save(true); setTimeout(go, 600); } } }, 'Kompyuterga saqlash va chiqish'),
      el('button', { class: 'btn ghost', onclick: go }, 'Saqlamasdan chiqish'),
      el('button', { class: 'btn ghost', onclick: () => m.remove() }, 'Bekor qilish')));
  document.body.append(m);
}
  for (const [name, items] of Object.entries(MENU)) {
    const dd = el('div', { class: 'pt-dd' });
    const btn = el('button', { class: 'pt-mi', onclick: e => { e.stopPropagation(); const open = !dd.classList.contains('open'); $$('.pt-dd.open').forEach(x => x.classList.remove('open')); if (open) { fill(); dd.classList.add('open'); } }, onmouseenter: () => { if ($('.pt-dd.open') && !dd.classList.contains('open')) { $$('.pt-dd.open').forEach(x => x.classList.remove('open')); fill(); dd.classList.add('open'); } } }, name);
    const list = el('div', { class: 'pt-ddl' });
    const fill = () => { list.innerHTML = ''; for (const it of items) list.append(it === '-' ? el('hr') : el('button', { onclick: () => { $$('.pt-dd.open').forEach(x => x.classList.remove('open')); it[2](); } }, el('span', {}, (it[3] ? (it[3]() ? '✓ ' : '   ') : '') + it[0]), el('kbd', {}, it[1]))); };
    dd.append(btn, list); M.append(dd);
  }
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.pt-dd')) $$('.pt-dd.open').forEach(x => x.classList.remove('open')); });
}
function buildToolbars() {
  const tb = (id, t, f, extra = '') => el('button', { class: 'pt-ib ' + extra, title: t, onclick: f }, use(id));
  $('#tb1').append(tb('t-new', 'Yangi (Ctrl+N)', newWs), tb('t-open', 'Ochish (Ctrl+O)', () => load()), tb('t-save', 'Saqlash (Ctrl+S)', () => save()), tb('t-export', 'Kompyuterga saqlash (Ctrl+Shift+S)', exportFile), tb('t-import', 'Kompyuterdan ochish', () => fileIn.click()), el('span', { class: 'sep' }),
    tb('t-info', 'Yordam (F1)', helpBox), tb('t-labs', 'Laboratoriya ishlari (Activity)', () => { toggleSide(true); showLabs(); }), tb('t-crimp', 'Kabel tayyorlash: RJ45 siqish va tester', () => openCrimp(crimpDone)), el('span', { class: 'sep' }),
    tb('t-zin', 'Kattalashtirish', () => setZoom(zoom * 1.2)), tb('t-zreset', 'Asl o\'lcham', () => setZoom(1)), tb('t-zout', 'Kichiklashtirish', () => setZoom(zoom / 1.2)));
  const T = [['selall', 't-selall', 'Hammasini belgilash (Ctrl+A)'], ['select', 't-select', 'Select — tanlash, bo\'sh joyni sudrab ekranni siljitish (Esc)'], ['inspect', 't-inspect', 'Inspect — qurilma jadvallari (I)'], ['delete', 't-del', 'Delete (Del)'], 0,
    ['text', 't-text', 'Matn yozish (T)'], ['line', 't-line', 'Chiziq (L)'], ['rect', 't-rect', "To'rtburchak (R)"], ['circle', 't-circle', 'Aylana (C)'], ['ellipse', 't-ell', 'Ellips (E)'], ['free', 't-free', 'Qalam — erkin chizish (F)'], 0,
    ['pdu', 't-pdu', 'Add Simple PDU — bitta ping (P)'], ['cpdu', 't-cpdu', 'Add Complex PDU — manba, qabul, soni, davriy']];
  $('#tools').append(...T.map(x => x === 0 ? el('span', { class: 'sep' }) : tb(x[1], x[2], () => x[0] === 'cpdu' ? pduDialog() : x[0] === 'selall' ? selectAll() : setTool(x[0]))));
  $$('#tools button').forEach((b, i) => { const x = T.filter(Boolean)[i]; b.dataset.tool = x[0]; });
}
const crimpDone = type => { if (!type) return; inv[type]++; labSt.crafted.add(type); scheduleSide(); save(true); };
window.addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea, .term')) return;
  const k = e.key.toLowerCase();
  if (e.ctrlKey && k === 's') { e.preventDefault(); if (e.shiftKey) exportFile(); else save(); } else if (e.ctrlKey && k === 'o') { e.preventDefault(); load(); } else if (e.ctrlKey && k === 'n') { e.preventDefault(); newWs(); }
  else if (e.ctrlKey && (k === '=' || k === '+')) { e.preventDefault(); setZoom(zoom * 1.2); } else if (e.ctrlKey && k === '-') { e.preventDefault(); setZoom(zoom / 1.2); }
  else if (e.key === 'Delete' || e.key === 'Backspace') { if (!deleteSel() && e.key === 'Delete') setTool('delete'); } else if (e.key === 'Home') fitView();
  else if (e.key.startsWith('Arrow') && drawing.sel == null) { e.preventDefault(); const st = 60; if (e.key === 'ArrowLeft') pan.x += st; if (e.key === 'ArrowRight') pan.x -= st; if (e.key === 'ArrowUp') pan.y += st; if (e.key === 'ArrowDown') pan.y -= st; applyView(false); } else if (e.key === 'F1') { e.preventDefault(); helpBox(); }
  else if (!e.ctrlKey && k === 'i') setTool('inspect'); else if (!e.ctrlKey && ({ t: 'text', l: 'line', r: 'rect', c: 'circle', e: 'ellipse', f: 'free' })[k]) setTool(({ t: 'text', l: 'line', r: 'rect', c: 'circle', e: 'ellipse', f: 'free' })[k]); else if (!e.ctrlKey && k === 'p') setTool('pdu');
});
svg.addEventListener('pointermove', e => { const p = svgPt(e); $('#coords').textContent = `x: ${Math.round(p.x)}, y: ${Math.round(p.y)}`; });
const hms = t => [t / 3600, (t / 60) % 60, t % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
$('#btnPower').onclick = () => { for (const d of net.devices) { d.arp.clear(); if (d.macTable) d.macTable.length = 0; } net.resetSim(); for (const l of net.links) l.upSince = net.now(); toast('Qurilmalar qayta yoqildi: ARP va MAC jadvallari tozalandi', 'info', 2200); };
$('#btnFF').onclick = () => { for (let i = 0; i < 300; i++) net.tick(0.1); for (const l of net.links) l.upSince -= 30; toast('Vaqt 30 soniya oldinga surildi', 'info', 1600); };

// ====================================================================
//  SAQLASH, YUKLASH

// ====================================================================
// ?test rejimi — alohida xotira (sinovlar foydalanuvchi ishiga tegmaydi)
const TEST = new URLSearchParams(location.search).has('test');
const KEY = TEST ? 'netlab.test' : 'netlab.save', BKEY = TEST ? 'netlab.test.backups' : 'netlab.backups', BMAX = 20;
const snapshot = () => JSON.stringify({ net: net.toJSON(), ann: drawing.toJSON(), pdus: pdus.map(serPdu), scen: { cur: scenStore.cur, list: scenStore.list.map((l, i) => (i === scenStore.cur ? pdus : l).map(serPdu)) }, lab: labId, inv, crafted: [...labSt.crafted] });
const backups = () => { try { return JSON.parse(localStorage.getItem(BKEY)) || []; } catch { return []; } };
// zaxira: ish bo'sh bo'lmasa va oxirgi zaxiradan farq qilsa (avtomatik — kamida 60 s oraliq bilan, majburiy — darhol)
function backup(why, force) {
  if (!net.devices.length && !drawing.items.length) return;
  const data = snapshot(), B = backups(), last = B[B.length - 1];
  if (last && last.data === data) return;
  if (!force && last && Date.now() - last.t < 60000) return;
  B.push({ t: Date.now(), why, title: $('#labTitle').textContent, devs: net.devices.length, links: net.links.length, data });
  while (B.length > BMAX) B.shift();
  try { localStorage.setItem(BKEY, JSON.stringify(B)); } catch { B.splice(0, B.length - 5); try { localStorage.setItem(BKEY, JSON.stringify(B)); } catch {} }
}
const save = (quiet) => { try { localStorage.setItem(KEY, snapshot()); backup(quiet ? 'avtomatik' : 'saqlash', !quiet); if (!quiet) toast('Saqlandi (brauzer xotirasi)', 'ok', 1400); } catch (e) { toast('Saqlab bo\'lmadi: ' + e.message, 'err'); } };
function applySnap(j) { for (const w of [...wins.values()]) closeWin(w); net.load(j.net); drawing.load(j.ann); pdus.length = 0; for (const q of j.pdus || []) { const sd = net.byName(q.src); if (sd) addPdu(sd, q.ip, q.dst, q, false); } if (j.scen && j.scen.list) { scenStore.list = j.scen.list.map((l, i) => i === j.scen.cur ? [] : l.map(q => { const sd = net.byName(q.src); return sd && mkPdu(sd, q.ip, q.dst, q); }).filter(Boolean)); scenStore.cur = j.scen.cur; } else { scenStore.list = [[]]; scenStore.cur = 0; } renderPdus(); labId = j.lab; if (j.inv) Object.assign(inv, j.inv); labSt.crafted = new Set(j.crafted || []); const L = LABS.find(l => l.id === labId); $('#labTitle').textContent = L ? L.title : 'Mening topologiyam'; renderSide(); setTimeout(ensureVisible, 50); }
// zaxira nusxalar oynasi
function backupBox() {
  $$('.pdumodal').forEach(m => m.remove());
  const B = backups().reverse(), fmt = t => new Date(t).toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const m = el('div', { class: 'pdumodal bk-box' }, el('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, el('h3', { style: 'margin:0' }, 'Zaxira nusxalar'), el('button', { class: 'xbtn', title: 'Yopish', 'aria-label': 'Yopish', onclick: () => m.remove() }, '✕')),
    el('p', { class: 'small muted' }, `Ish avtomatik ravishda har daqiqada, saqlashda va o'chirishdan oldin zaxiralanadi (oxirgi ${BMAX} ta). Tiklashdan oldin joriy holat ham zaxiralanadi.`),
    B.length ? el('table', { class: 'pp-tbl' }, el('tr', {}, ...['Vaqt', 'Ish', 'Qurilma', 'Kabel', 'Sabab', ''].map(t => el('th', {}, t))),
      ...B.map(b => el('tr', {}, el('td', {}, fmt(b.t)), el('td', {}, b.title), el('td', {}, b.devs), el('td', {}, b.links), el('td', {}, b.why),
        el('td', {}, el('button', { class: 'btn sm', onclick: () => { backup('tiklashdan oldin', true); applySnap(JSON.parse(b.data)); save(true); m.remove(); toast('↺ Tiklandi: ' + fmt(b.t), 'ok', 2000); } }, 'Tiklash')))))
      : el('p', {}, "Hozircha zaxira yo'q."));
  document.body.append(m);
}
const load = (quiet) => { try { const j = JSON.parse(localStorage.getItem(KEY)); if (!j) { if (!quiet) toast('Saqlangan ish topilmadi', 'warn'); return false; } if (!quiet) backup('ochishdan oldin', true); applySnap(j); if (!quiet) toast('Yuklandi', 'ok', 1400); return true; } catch (e) { if (!quiet) toast('Yuklab bo\'lmadi', 'err'); return false; } };
setInterval(() => save(true), 8000);

// ====================================================================
//  ASOSIY SIKL
// ====================================================================
let last = performance.now(), scoreT = 0, ledT = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (net.mode === 'real') net.tick(dt); else if (sim.playing) { net.tick(dt * sim.speed); if (!net.queue.length && !net.inflight.length) togglePlay(false); }
  for (const r of pdus) if (r.periodic && !r.busy && r.t != null && net.time >= r.next) firePdu(r);
  if (net.mode === 'sim' && view === 'logic') drawPackets(); else if (gP.firstChild) gP.innerHTML = '';
  if (view === 'phys') phys.frame(dt);
  if ((ledT += dt) > 0.25) { ledT = 0; const pp = $('#pcPlay'); if (pp) pp.textContent = sim.playing ? '⏸' : '▶'; updateLinks(); $('#simTime').textContent = hms(net.time); $('#clock b').textContent = new Date().toTimeString().slice(0, 8); for (const w of wins.values()) if (w.tab === 'Fizik' && physSig(w.dev) !== w.psig && !w.el.matches(':active')) renderWin(w); }
  if ((scoreT += dt) > 0.7) { scoreT = 0; if (net.mode !== 'sim' && labId) renderSide(); else if (net.mode === 'sim' && sim.playing) scheduleSide(); }
  requestAnimationFrame(frame);
}
// har bir qadam alohida: bittasi xato bersa ham qolganlari ishlaydi
const safe = (name, f) => { try { return f(); } catch (e) { console.error(name, e); window.__netErr && window.__netErr(name + ': ' + e.message); } };
if (matchMedia('(max-width: 820px), (pointer: coarse) and (max-width: 1100px)').matches) document.body.classList.add('side-hide');   // telefonda yon panel yopiq turadi
safe('til', () => { const ls = $('#langSel'); ls.value = LANG; ls.onchange = () => setLang(ls.value); initI18n(); }); safe('menyu', buildMenu); safe('asboblar', buildToolbars); safe('palitra', () => setTool('select')); safe('topologiya', renderTopo); safe('PDU', renderPdus);
if (!safe('saqlangan ishni ochish', () => load(true))) safe('panel', renderSide);
$('#ws').append(el('button', { id: 'offscreen', class: 'offscreen', onclick: () => fitView(1) }, "Qurilmalar ekrandan tashqarida — ko'rsatish"));
setTimeout(() => ensureVisible('fit'), 80); setInterval(() => ensureVisible(), 700);
if (TEST) toast('Test rejimi: alohida xotira', 'info', 1500);
if (!labId) toggleSide(false);
$('#ws').append(el('button', { class: 'side-open', title: 'Laboratoriya panelini ochish', onclick: () => { toggleSide(true); renderSide(); } }, '◀ Laboratoriya'));
requestAnimationFrame(frame);
window.__lab = { pnav, scenStore, setZoom, fitView, get pan() { return pan; }, drawing, pdus, addPdu, firePdu, pduDialog, phys, setView, inv, net, openWin, startLab, setMode, stepSim, sim, labSt, wins, LABS };


// ---------- xona: do'st bilan bitta tarmoqda ishlash ----------
mountAuth();
{
  let lastSnap = '', lastCur = 0, curRaf = 0; const remote = new Map(), ws = $('#ws');
  const drawCur = () => { const r = ws.getBoundingClientRect(), sr = svg.getBoundingClientRect(); for (const [nick, c] of remote) { c.el.style.left = (sr.left - r.left + pan.x + c.x * zoom) + 'px'; c.el.style.top = (sr.top - r.top + pan.y + c.y * zoom) + 'px'; c.el.style.display = performance.now() - c.t > 6000 || !netRooms.cursorVisible(nick) ? 'none' : ''; } curRaf = remote.size ? requestAnimationFrame(drawCur) : 0; };
  const netRooms = initRooms({
    lab: 'net', title: 'Tarmoq laboratoriyasi',
    getState: () => JSON.parse(snapshot()),
    applyState: j => { try { applySnap(j); } finally { lastSnap = snapshot(); } },
    onEvent: (ev, p, from) => {
      if (ev !== 'cur') return; let c = remote.get(from);
      if (!c) { const e = el('div', { class: 'remote-cursor', style: `--c:${colorOf(from)}` }, el('i'), el('span', {}, from)); ws.append(e); c = { el: e, x: 0, y: 0, t: 0 }; remote.set(from, c); }
      c.x = p.x; c.y = p.y; c.t = performance.now(); if (!curRaf) curRaf = requestAnimationFrame(drawCur);
    },
    onPeers: list => { const names = new Set(list.map(m => m.nick)); for (const [n, c] of remote) if (!names.has(n)) { c.el.remove(); remote.delete(n); } },
    onLeave: () => { for (const c of remote.values()) c.el.remove(); remote.clear(); }
  });
  window.__rooms = netRooms;
  setInterval(() => { if (!netRooms.inRoom) return; const sn = snapshot(); if (sn !== lastSnap) { lastSnap = sn; netRooms.notify(); } }, 700);
  svg.addEventListener('pointermove', e => { if (!netRooms.inRoom) return; const now = performance.now(); if (now - lastCur < 70) return; lastCur = now; const p = svgPt(e); netRooms.send('cur', { x: p.x, y: p.y }); });
}
