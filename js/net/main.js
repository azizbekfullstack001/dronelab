// Tarmoq laboratoriyasi: Packet Tracer uslubidagi mantiqiy ish maydoni, qurilma oynalari, terminal, simulyatsiya va laboratoriya ishlari.
import { el, toast, $, $$, muteButton } from '../common/ui.js';
import { cleanHtml } from '../common/clean.js';
import { sfx } from '../common/audio.js';
import { Network, MODELS, isHost, shortIf, port, CABLE_NAME, applyConfig, nic, isOn, CABLE_KIND, portKind, iotSet, protoOf, validIp, ping, makeSvi } from './engine.js';
import { IOS } from './ios.js';
import { LABS } from './labs.js';
import { SKU, SKUS, GROUPS, CABLES, DEFAULT_SKU } from './catalog.js';
import { iconURL } from './icons.js';
import { Drawing, DRAW_TOOLS } from './draw.js';
import { PhysNav } from './physnav.js';
import { createWindows } from './windows.js';
import { norm6, addrs6, gw6, ifs6 } from './ip6.js';
import { initI18n, setLang, LANG, LANGS } from './i18n.js';
import { IOT, iotActive, iotToggle } from './iot.js';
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
//  QURILMA OYNALARI — js/net/windows.js (3D bino bilan umumiy)
// ====================================================================
const { F, selT, wins, openWin, closeWin, renderWin, refreshWins, powerToggle, frameInfo, info6, refreshTerms, physSig } = createWindows({
  net, toast, PCOL, icon: d => tileIcon(devImg(d), symOf(null, d.type), 'wico'), host: () => $('#wins'), closePop: () => closePop(), pduDialog: () => pduDialog(),
  web: k => labSt.web.add(k), lit: (d, on) => { const g = devEl.get(d); if (g) g.classList.toggle('lit', on); }
});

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
