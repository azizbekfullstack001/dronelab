// Physical bo'limi: qurilmalarning real ko'rinishdagi tasviri (SVG, kod bilan chiziladi).
// Portlar haqiqiy holat chirog'i bilan; quvvat tugmasi tasvirning o'zida bosiladi (data-act="power").
import { shortIf, nic, isOn, portKind } from './engine.js';
import { iotIconURL } from './iconsiot.js';
import { iotActive } from './iot.js';
import { panelOf, panelSrc, faceSize, facePort } from './panels.js';

const NS = 'http://www.w3.org/2000/svg';
let U = 0;
function mk(W, H) {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('width', W); s.setAttribute('class', 'devart');
  const id = 'a' + (++U); let defs = '', body = '';
  const g = (n, stops, v = true) => { defs += `<linearGradient id="${id}${n}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`; return `url(#${id}${n})`; };
  return { s, id, g, add: x => { body += x; }, done: () => { s.innerHTML = `<defs>${defs}<filter id="${id}sh" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity=".28"/></filter></defs>${body}`; return s; }, sh: `filter="url(#${id}sh)"` };
}
const T = (x, y, t, sz = 10, c = '#e5e7eb', w = 400, anchor = 'start', fam = 'Segoe UI, Arial') => `<text x="${x}" y="${y}" font-family="${fam}" font-size="${sz}" font-weight="${w}" fill="${c}" text-anchor="${anchor}">${t}</text>`;
const screw = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#b8bec7" stroke="#5b6470" stroke-width=".8"/><path d="M${x - 2} ${y}h4M${x} ${y - 2}v4" stroke="#5b6470" stroke-width=".8"/>`;
const vents = (x, y, w, h, gap = 6, r = 1.6, c = '#0b0f14') => { let o = ''; for (let yy = y + gap / 2; yy < y + h; yy += gap) for (let xx = x + gap / 2 + ((yy / gap) % 2 ? gap / 2 : 0); xx < x + w; xx += gap) o += `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r}" fill="${c}"/>`; return o; };
const slots = (x, y, w, h, n, c = '#0b0f14') => Array.from({ length: n }, (_, i) => `<rect x="${x + i * (w / n) + 1}" y="${y}" width="${w / n - 3}" height="${h}" rx="1.5" fill="${c}"/>`).join('');
const LEDC = { green: '#22c55e', amber: '#f59e0b', red: '#ef4444', console: '#38bdf8', none: '#3b434e' };
// port chizish: turi bo'yicha (RJ45, SFP, serial DB60, coax, RJ11, konsol)
function port(A, net, p, x, y, lbl, lc = '#cbd5e1', ledAbove = true) {
  const k = p ? portKind(p) : 'eth', st = !p || !p.link ? 'none' : k === 'console' ? 'console' : net.portLed(p), led = LEDC[st] || LEDC.none;
  const tip = p ? `<title>${p.name}${p.link ? ' — ulangan' : ' — bo\'sh'}</title>` : '';
  let o = '';
  if (k === 'serial') o = `<path d="M${x} ${y}h34l-3 16h-28z" fill="#111827" stroke="#9ca3af"/>${Array.from({ length: 6 }, (_, i) => `<circle cx="${x + 6 + i * 4.4}" cy="${y + 8}" r=".9" fill="#d1d5db"/>`).join('')}<circle cx="${x - 4}" cy="${y + 8}" r="2.2" fill="#9ca3af"/><circle cx="${x + 38}" cy="${y + 8}" r="2.2" fill="#9ca3af"/>`;
  else if (k === 'fiber') o = `<rect x="${x}" y="${y}" width="22" height="16" rx="1" fill="#c7ccd3" stroke="#6b7280"/><rect x="${x + 3}" y="${y + 4}" width="7" height="8" fill="#111827"/><rect x="${x + 12}" y="${y + 4}" width="7" height="8" fill="#111827"/>`;
  else if (k === 'coax') o = `<circle cx="${x + 9}" cy="${y + 8}" r="8" fill="#d4af37" stroke="#7c6a1d"/><circle cx="${x + 9}" cy="${y + 8}" r="3" fill="#111"/>`;
  else if (k === 'phone') o = `<rect x="${x + 2}" y="${y + 2}" width="16" height="12" rx="1" fill="#111827" stroke="#9ca3af"/><rect x="${x + 6}" y="${y + 5}" width="8" height="4" fill="#4b5563"/>`;
  else if (k === 'console') o = `<rect x="${x}" y="${y}" width="22" height="18" rx="1.5" fill="#38bdf8" stroke="#0369a1"/><rect x="${x + 5}" y="${y + 4}" width="12" height="7" fill="#0c4a6e"/>`;
  else o = `<rect x="${x}" y="${y}" width="22" height="18" rx="1.5" fill="#c9ced6" stroke="#6b7280"/><rect x="${x + 2.5}" y="${y + 2.5}" width="17" height="13" fill="#0b0f14"/><rect x="${x + 7}" y="${y + 12}" width="8" height="3.5" fill="#0b0f14"/><path d="M${x + 5} ${y + 5}h12" stroke="#d4af37" stroke-width="1.2" stroke-dasharray="1 1"/>`;
  const ly = ledAbove ? y - 6 : y + 23, lw = k === 'serial' ? 34 : 22;
  if (k !== 'coax' && k !== 'phone') o += `<rect x="${x + 2}" y="${ly}" width="5" height="3" rx="1" fill="${led}"/>${st !== 'none' ? `<rect x="${x + 2}" y="${ly}" width="5" height="3" rx="1" fill="${led}" opacity=".6" filter="blur(1px)"/>` : ''}`;
  if (lbl) o += T(x + lw / 2, ledAbove ? y + 30 : y - 4, lbl, 8, lc, 400, 'middle');
  A.add(`<g class="dport">${tip}${o}</g>`);
}
const pwrBtn = (A, d, x, y, rocker = true) => { const on = isOn(d); A.add(`<g data-act="power" style="cursor:pointer"><title>Quvvat: ${on ? 'yoqilgan — o\'chirish uchun bosing' : "o'chiq — yoqish uchun bosing"}</title>${rocker ? `<rect x="${x}" y="${y}" width="20" height="28" rx="2" fill="#111" stroke="#555"/><rect x="${x + 3}" y="${on ? y + 3 : y + 13}" width="14" height="12" rx="1.5" fill="${on ? '#16a34a' : '#3f3f46'}"/><text x="${x + 10}" y="${on ? y + 24 : y + 10}" font-size="7" fill="#9ca3af" text-anchor="middle" font-family="Arial">${on ? 'I' : 'O'}</text>` : `<circle cx="${x}" cy="${y}" r="9" fill="#1f2937" stroke="#6b7280" stroke-width="1.5"/><path d="M${x - 3.5} ${y - 4}a5 5 0 1 0 7 0M${x} ${y - 6}v5" fill="none" stroke="${on ? '#22c55e' : '#6b7280'}" stroke-width="1.6"/>`}</g>`); };
const sysLed = (A, x, y, lbl, c) => A.add(`<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/>${T(x + 6, y + 3, lbl, 7, '#cbd5e1')}`);

// ---------------- routerlar (orqa panel, PT dagi kabi) ----------------
function routerArt(d, net) {
  const ports = [...d.ifaces.values()], small = /C800|CGR/.test(d.ios), old = /C1841|C2800|C2600/.test(d.ios), isr4 = d.ios === 'ISR4300';
  const W = 640, H = small ? 120 : 150, A = mk(W, H), on = isOn(d);
  const body = old ? A.g('b', [[0, '#d8d4c8'], [1, '#a8a396']]) : isr4 ? A.g('b', [[0, '#5b6675'], [1, '#2a3038']]) : A.g('b', [[0, '#414b59'], [.5, '#2b333e'], [1, '#1b2028']]);
  const lc = old ? '#1f2937' : '#d1d5db';
  A.add(`<rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="5" fill="${body}" stroke="#0b0f14" stroke-width="1.5" ${A.sh}/>`);
  A.add(`<rect x="6" y="6" width="${W - 12}" height="8" rx="4" fill="#fff" opacity=".08"/>`);
  [18, W - 18].forEach(x => { A.add(screw(x, 18) + screw(x, H - 18)); });
  // blok pitaniya
  if (!small) {
    A.add(`<rect x="26" y="18" width="104" height="${H - 36}" rx="3" fill="#1b2028" stroke="#000"/><circle cx="66" cy="${H / 2 - 6}" r="30" fill="#0b0f14" stroke="#4b5563"/>${vents(40, H / 2 - 34, 54, 56, 5, 1.3, '#2d3540')}<circle cx="66" cy="${H / 2 - 6}" r="30" fill="none" stroke="#6b7280" stroke-width="2"/>`);
    A.add(`<rect x="100" y="${H - 52}" width="22" height="16" rx="2" fill="#0b0f14" stroke="#4b5563"/>${T(111, H - 26, 'AC', 7, '#9ca3af', 400, 'middle')}`);
    pwrBtn(A, d, 100, 24);
  } else pwrBtn(A, d, W - 40, H / 2 - 14);
  A.add(T(small ? 24 : 146, 30, 'CISCO', 13, old ? '#111827' : '#f3f4f6', 700, 'start', 'Arial Black, Arial') + T(small ? 24 : 146, 44, `${d.model} ${old ? 'Router' : isr4 ? 'Integrated Services Router' : 'Series'}`, 9, lc));
  // EHWIC / NIM slotlari
  const nSlots = small ? 0 : isr4 ? 2 : /C1900/.test(d.ios) ? 2 : /C2900/.test(d.ios) ? 4 : /PT/.test(d.model) ? 4 : 2;
  const mods = d.mods || [];
  for (let i = 0; i < nSlots; i++) {
    const x = 146 + i * 92, y = 54;
    A.add(`<rect x="${x}" y="${y}" width="86" height="34" rx="2" fill="${mods[i] ? '#1f2a38' : old ? '#bdb8aa' : '#323a46'}" stroke="#0b0f14"/>`);
    if (!mods[i]) A.add(screw(x + 7, y + 17) + screw(x + 79, y + 17) + T(x + 43, y + 21, isr4 ? 'NIM' : 'EHWIC ' + i, 8, old ? '#4b5563' : '#6b7280', 400, 'middle'));
    else { A.add(T(x + 4, y + 9, mods[i], 7, '#9ca3af')); const sp = ports.filter(p => p.name.includes(`/${isr4 ? i + 1 : i}/`) || (/PT/.test(d.model) && p.name.startsWith(/S/.test(mods[i]) ? `Serial${i + 2}` : `FastEthernet${i + 2}`))); if (mods[i] === 'HWIC-AP-AG-B') A.add([14, 62].map(dx => `<rect x="${x + dx}" y="${y + 4}" width="9" height="25" rx="4" fill="#0b0f14" stroke="#6b7280"/>`).join('') + `<circle cx="${x + 43}" cy="${y + 22}" r="3" fill="${on && sp[0] && sp[0].adminUp ? '#22c55e' : '#3b434e'}"/>`); else if (sp.length > 2) { const half = sp.length > 4 ? 4 : sp.length, w = 18; sp.forEach((p, k) => { const l = net.portLed(p), c = { green: '#22c55e', amber: '#f59e0b', red: '#ef4444', console: '#38bdf8' }[l] || '#3b434e', r = Math.floor(k / half), h = sp.length > 4 ? 9 : 14; A.add(`<g data-port="${p.name}"><title>${p.name}</title><rect x="${x + 6 + (k % half) * 20}" y="${y + 12 + r * 10}" width="${w}" height="${h}" rx="1" fill="#0b0f14" stroke="${p.link ? c : '#6b7280'}"/><circle cx="${x + 6 + (k % half) * 20 + w - 3}" cy="${y + 15 + r * 10}" r="1.6" fill="${c}"/></g>`); }); } else sp.slice(0, 2).forEach((p, k) => port(A, net, p, x + 6 + k * 42, y + 13, '', lc, false)); }
  }
  // o'rnatilgan portlar
  const builtin = ports.filter(p => !mods.length || !/\/\d+\/\d+$/.test(p.name) || /^GigabitEthernet0\/0\/\d$/.test(p.name)).filter(p => !/^Serial/.test(p.name) || !mods.length);
  const bx = small ? 120 : 146, by = small ? 54 : H - 48;
  builtin.forEach((p, i) => port(A, net, p, bx + i * 34, by, shortIf(p.name).replace('GigabitEthernet', 'G'), lc));
  const cx = small ? 30 : W - 112;
  port(A, net, d.console, cx, small ? 54 : H - 48, 'CON', lc); A.add(`<rect x="${cx + 34}" y="${small ? 54 : H - 48}" width="22" height="18" rx="1.5" fill="#111827" stroke="#6b7280"/>${T(cx + 45, (small ? 54 : H - 48) + 30, 'AUX', 8, lc, 400, 'middle')}`);
  if (!small) A.add(`<rect x="${W - 54}" y="${H - 50}" width="14" height="8" rx="1" fill="#0b0f14" stroke="#9ca3af"/>${T(W - 47, H - 30, 'USB', 7, lc, 400, 'middle')}`);
  sysLed(A, small ? 24 : W - 110, 30, 'SYS', on ? '#22c55e' : '#3b434e'); sysLed(A, small ? 70 : W - 70, 30, 'ACT', on && ports.some(p => p.link) ? '#22c55e' : '#3b434e');
  return A.done();
}
// ---------------- switchlar (old panel) ----------------
function switchArt(d, net) {
  const ports = [...d.ifaces.values()].filter(p => p.kind !== 'radio'), on = isOn(d), n = Math.max(ports.length, 8);
  const W = 700, H = 120, A = mk(W, H), l3 = d.l3cap;
  A.add(`<rect x="4" y="8" width="${W - 8}" height="${H - 16}" rx="3" fill="${A.g('b', [[0, l3 ? '#2b3a55' : '#3a4a5e'], [1, l3 ? '#141d2e' : '#1c2531']])}" stroke="#05080c" stroke-width="1.5" ${A.sh}/>`);
  A.add(`<rect x="4" y="8" width="${W - 8}" height="14" fill="#fff" opacity=".06"/>${screw(12, 20)}${screw(12, H - 20)}${screw(W - 12, 20)}${screw(W - 12, H - 20)}`);
  A.add(T(24, 34, 'CISCO', 12, '#f3f4f6', 700, 'start', 'Arial Black, Arial') + T(24, 48, d.ios === 'IE2000' ? 'IE 2000 Series' : `Catalyst ${d.model.split('-')[0]} Series`, 8.5, '#cbd5e1') + T(24, 60, d.model, 7.5, '#94a3b8'));
  [['SYST', on ? '#22c55e' : '#3b434e'], ['RPS', '#3b434e'], ['STAT', on ? '#22c55e' : '#3b434e'], ['DUPLX', '#3b434e'], ['SPEED', '#3b434e']].forEach(([t, c], i) => sysLed(A, 28 + (i % 3) * 34, 74 + Math.floor(i / 3) * 12, t, c));
  A.add(`<rect x="26" y="96" width="20" height="8" rx="4" fill="#9ca3af"/>${T(52, 103, 'MODE', 7, '#cbd5e1')}`);
  const base = ports.filter(p => !/^GigabitEthernet0\/[12]$|^GigabitEthernet1\/1\/|^GigabitEthernet1\/[12]$/.test(p.name) || ports.length <= 8), up = ports.filter(p => !base.includes(p));
  const perRow = Math.ceil(base.length / 2), x0 = 140;
  A.add(`<rect x="${x0 - 6}" y="22" width="${Math.ceil(perRow / 6) * 6 * 27 + Math.ceil(perRow / 6) * 8 + 6}" height="78" rx="3" fill="#0f141b" opacity=".55"/>`);
  base.forEach((p, i) => { const col = Math.floor(i / 2), row = i % 2; port(A, net, p, x0 + col * 27 + Math.floor(col / 6) * 8, row ? 66 : 34, i < 2 ? (i + 1) + '' : '', '#94a3b8', row === 0); });
  up.forEach((p, i) => port(A, net, p, W - 120 + (i % 2) * 34, i < 2 ? 34 : 66, shortIf(p.name), '#cbd5e1', i < 2));
  if (d.console) port(A, net, d.console, W - 48, 66, 'CON', '#cbd5e1');
  pwrBtn(A, d, W - 36, 30, false);
  if (d.poe) A.add(`<rect x="${W - 120}" y="94" width="40" height="10" rx="2" fill="#16a34a"/>${T(W - 100, 102, 'PoE+', 7, '#fff', 700, 'middle')}`);
  return A.done();
}
// ---------------- kompyuter (tizim bloki orqasi) ----------------
function pcArt(d, net) {
  const W = 560, H = 300, A = mk(W, H), on = isOn(d), n = nic(d), wl = n && n.kind === 'wireless';
  A.add(`<rect x="150" y="10" width="200" height="280" rx="6" fill="${A.g('c', [[0, '#e5e7eb'], [1, '#a3aab4']], false)}" stroke="#4b5563" stroke-width="1.5" ${A.sh}/>`);
  A.add(`<rect x="164" y="22" width="172" height="64" rx="3" fill="#2b313a"/>${vents(176, 28, 70, 52, 6, 1.6, '#0b0f14')}<rect x="292" y="34" width="34" height="22" rx="2" fill="#0b0f14"/><path d="M298 40h22v10h-22z" fill="none" stroke="#6b7280"/>`);
  pwrBtn(A, d, 300, 60);
  A.add(`<rect x="164" y="96" width="60" height="80" rx="2" fill="#c0c6ce" stroke="#6b7280"/>${[0, 1, 2, 3].map(i => `<rect x="170" y="${104 + i * 16}" width="20" height="9" rx="1" fill="#0b0f14"/><rect x="196" y="${104 + i * 16}" width="20" height="9" rx="1" fill="#2563eb"/>`).join('')}`);
  A.add(`<rect x="232" y="100" width="40" height="40" rx="20" fill="#0b0f14"/>${vents(236, 104, 32, 32, 5, 1.2, '#3b4450')}`);
  for (let i = 0; i < 5; i++) A.add(`<rect x="170" y="${190 + i * 18}" width="160" height="14" rx="1" fill="${i === 1 ? '#2f6f3e' : '#9aa1aa'}" stroke="#4b5563"/>`);
  A.add(`<rect x="170" y="208" width="160" height="14" rx="1" fill="#1e4d2b" stroke="#0b0f14"/>${T(176, 218, d.hostNic || (wl ? 'WMP300N' : 'PT-HOST-NM-1CFE'), 7, '#d1fae5')}`);
  if (n) { if (wl) A.add(`<rect x="300" y="210" width="8" height="10" fill="#111"/><path d="M304 210v-50" stroke="#111" stroke-width="4" stroke-linecap="round"/><path d="M314 172a14 14 0 0 1 0 18M320 166a22 22 0 0 1 0 30" fill="none" stroke="${n.link ? '#22c55e' : '#9ca3af'}" stroke-width="2"/>`); else port(A, net, n, 290, 205, '', '#1f2937', false); }
  if (d.rs232) { const r = d.rs232, on = r.link ? (net.cableOk(r.link) ? '#38bdf8' : '#ef4444') : '#3b434e'; A.add(`<g class="dport"><title>RS 232${r.link ? ' — ulangan' : " — bo'sh"}</title><path d="M182 252h40l-4 12h-32z" fill="#0b0f14" stroke="#9ca3af"/>${Array.from({ length: 5 }, (_, i) => `<circle cx="${190 + i * 6}" cy="257" r="1" fill="#d1d5db"/>`).join('')}</g><rect x="186" y="244" width="6" height="3" rx="1" fill="${on}"/>${T(202, 276, 'RS 232', 8, '#111827', 400, 'middle')}`); }
  A.add(T(250, 296, d.model, 10, '#111827', 600, 'middle'));
  return A.done();
}
function laptopArt(d, net) {
  const W = 560, H = 260, A = mk(W, H), on = isOn(d), n = nic(d), wl = n && n.kind === 'wireless', tab = /Tablet|SMART/.test(d.model);
  if (tab) {
    A.add(`<rect x="180" y="12" width="200" height="236" rx="18" fill="#111827" ${A.sh}/><rect x="192" y="32" width="176" height="196" rx="4" fill="${on ? A.g('s', [[0, '#60a5fa'], [1, '#1d4ed8']]) : '#0b0f14'}"/><circle cx="280" cy="22" r="3" fill="#374151"/>`);
    pwrBtn(A, d, 400, 60, false);
    A.add(`<path d="M392 120a14 14 0 0 1 0 22M398 114a22 22 0 0 1 0 34" fill="none" stroke="${n && n.link ? '#22c55e' : '#9ca3af'}" stroke-width="2"/>`);
    return A.done();
  }
  A.add(`<path d="M120 30h320a10 10 0 0 1 10 10v150H110V40a10 10 0 0 1 10-10z" fill="#1f2937" ${A.sh}/><rect x="128" y="44" width="304" height="138" rx="2" fill="${on ? A.g('s', [[0, '#60a5fa'], [1, '#1e3a8a']]) : '#0b0f14'}"/>`);
  A.add(`<path d="M80 190h400l30 38H50z" fill="${A.g('k', [[0, '#d1d5db'], [1, '#8b939e']])}" stroke="#4b5563"/><rect x="230" y="214" width="100" height="10" rx="3" fill="#9ca3af"/>`);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 14; c++) A.add(`<rect x="${110 + c * 24 + r * 4}" y="${194 + r * 7}" width="20" height="5" rx="1" fill="#374151"/>`);
  pwrBtn(A, d, 470, 205, false);
  if (n) { if (wl) A.add(`<path d="M60 200a14 14 0 0 1 0 20M54 194a22 22 0 0 1 0 32" fill="none" stroke="${n.link ? '#22c55e' : '#9ca3af'}" stroke-width="2"/>`); else port(A, net, n, 54, 232, 'NIC', '#1f2937', false); }
  return A.done();
}
function serverArt(d, net) {
  const W = 640, H = 170, A = mk(W, H), on = isOn(d), n = nic(d);
  A.add(`<rect x="6" y="10" width="${W - 12}" height="96" rx="4" fill="${A.g('b', [[0, '#d7dbe0'], [1, '#9aa2ad']])}" stroke="#4b5563" stroke-width="1.5" ${A.sh}/>${screw(16, 22)}${screw(W - 16, 22)}`);
  for (let i = 0; i < 8; i++) A.add(`<rect x="${34 + i * 54}" y="22" width="50" height="34" rx="2" fill="#2b313a" stroke="#0b0f14"/><rect x="${38 + i * 54}" y="28" width="30" height="4" fill="#4b5563"/><circle cx="${74 + i * 54}" cy="48" r="2" fill="${on ? (i % 3 ? '#22c55e' : '#60a5fa') : '#3b434e'}"/>`);
  A.add(vents(34, 62, 430, 38, 6, 1.5, '#4b5563') + T(480, 40, d.model === 'Server-PT' ? 'PowerEdge-PT' : d.model, 12, '#111827', 700) + T(480, 56, 'Rack Server 2U', 9, '#374151'));
  pwrBtn(A, d, 600, 70, false); A.add(`<circle cx="572" cy="70" r="3" fill="${on ? '#22c55e' : '#3b434e'}"/>`);
  A.add(`<rect x="6" y="116" width="${W - 12}" height="46" rx="4" fill="#1f2937"/>${T(18, 132, 'Orqa panel', 9, '#9ca3af')}${vents(18, 136, 150, 22, 5, 1.2, '#0b0f14')}`);
  if (n) port(A, net, n, 200, 132, n.name, '#cbd5e1', false);
  A.add(`<rect x="${W - 90}" y="126" width="60" height="28" rx="3" fill="#0b0f14" stroke="#4b5563"/>${T(W - 60, 144, 'PSU', 9, '#9ca3af', 400, 'middle')}`);
  return A.done();
}
function printerArt(d, net) {
  const W = 520, H = 230, A = mk(W, H), n = nic(d);
  A.add(`<rect x="130" y="30" width="260" height="40" rx="6" fill="#e5e7eb" stroke="#6b7280"/><rect x="170" y="10" width="180" height="26" fill="#fff" stroke="#9ca3af"/><rect x="110" y="70" width="300" height="110" rx="10" fill="${A.g('b', [[0, '#f3f4f6'], [1, '#b8bec7']])}" stroke="#4b5563" ${A.sh}/>`);
  A.add(`<rect x="150" y="150" width="220" height="40" rx="3" fill="#fff" stroke="#9ca3af"/><rect x="330" y="84" width="60" height="26" rx="3" fill="#1f2937"/><rect x="336" y="90" width="30" height="14" fill="#60a5fa"/>`);
  pwrBtn(A, d, 380, 126, false);
  if (n) port(A, net, n, 130, 100, 'LAN', '#1f2937', false);
  return A.done();
}
function phoneArt(d, net) {
  const W = 560, H = 250, A = mk(W, H), on = isOn(d);
  A.add(`<path d="M120 40h260l40 180H80z" fill="${A.g('b', [[0, '#4b5563'], [1, '#1f2937']])}" ${A.sh}/><path d="M60 50q-10 0-10 12v130q0 12 12 12h20V50z" fill="#111827"/>`);
  A.add(`<rect x="200" y="56" width="150" height="70" rx="4" fill="${on ? '#c9dfe8' : '#1e293b'}" stroke="#0b0f14" stroke-width="3"/>${on ? T(210, 76, d.phone && d.phone.dn ? 'Ext ' + d.phone.dn : 'Configuring IP…', 10, '#0f172a', 600) : ''}`);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) A.add(`<rect x="${212 + c * 34 + r * 3}" y="${140 + r * 18}" width="28" height="13" rx="3" fill="#6b7280"/>`);
  A.add(`<rect x="430" y="150" width="120" height="70" rx="4" fill="#111827"/>${T(440, 166, 'Orqa panel', 8, '#9ca3af')}`);
  [...d.ifaces.values()].forEach((p, i) => port(A, net, p, 440 + i * 36, 176, p.name, '#cbd5e1', false));
  if (d.type === 'ipphone') A.add(`<g data-act="power" style="cursor:pointer"><title>Quvvat adapteri</title><circle cx="530" cy="212" r="5" fill="${d.adapter ? '#22c55e' : '#3b434e'}"/>${T(486, 215, 'DC 48V', 7, '#9ca3af')}</g>`);
  return A.done();
}
// ---------------- uy routeri, AP, ASA, modem, hub, bulut, sniffer, IoT ----------------
function homeArt(d, net) {
  const W = 600, H = 210, A = mk(W, H), on = isOn(d), ports = [...d.ifaces.values()].filter(p => p.kind !== 'radio');
  [150, 300, 450].forEach(x => A.add(`<rect x="${x - 5}" y="10" width="10" height="80" rx="5" fill="#111827" ${A.sh}/>`));
  A.add(`<rect x="40" y="80" width="520" height="110" rx="12" fill="${A.g('b', [[0, d.iotGw ? '#0f766e' : '#1e40af'], [1, d.iotGw ? '#134e4a' : '#172554']])}" stroke="#0b0f14" stroke-width="1.5" ${A.sh}/>`);
  A.add(T(60, 104, d.iotGw ? 'Home Gateway' : d.model.replace('Linksys-', 'Linksys '), 13, '#fff', 700) + T(60, 120, 'Wireless-N Broadband Router · SSID: ' + ((d.ap || {}).ssid || ''), 9, '#bfdbfe'));
  ports.forEach((p, i) => { const inet = p.name === 'Internet'; A.add(`<rect x="${200 + i * 52 - 4}" y="${138 - 4}" width="30" height="26" rx="3" fill="${inet ? '#ca8a04' : '#1d4ed8'}"/>`); port(A, net, p, 200 + i * 52, 138, inet ? 'Internet' : p.name.replace('Ethernet ', ''), '#e0e7ff', false); });
  pwrBtn(A, d, 520, 150, false);
  return A.done();
}
function apArt(d, net) {
  const W = 520, H = 200, A = mk(W, H), p = [...d.ifaces.values()].find(x => x.kind !== 'radio'), on = isOn(d), cl = [...d.ifaces.values()].filter(x => x.kind === 'radio' && x.link).length;
  A.add(`<ellipse cx="200" cy="100" rx="140" ry="62" fill="${A.g('b', [[0, '#f8fafc'], [1, '#cbd5e1']])}" stroke="#94a3b8" stroke-width="2" ${A.sh}/><ellipse cx="200" cy="96" rx="110" ry="44" fill="none" stroke="#e2e8f0" stroke-width="2"/><circle cx="200" cy="100" r="7" fill="${on ? '#22c55e' : '#94a3b8'}"/>`);
  A.add(T(200, 130, d.model, 10, '#334155', 600, 'middle') + T(200, 146, `SSID: ${d.ex.lap || d.ex.mer ? (d.bss || []).map(x => x.ssid).join(', ') || 'kontroller kutilmoqda' : d.ap.ssid} · mijozlar: ${cl}`, 9, '#475569', 400, 'middle'));
  A.add(`<rect x="370" y="70" width="130" height="64" rx="6" fill="#1f2937"/>${T(380, 86, 'Orqa panel', 8, '#9ca3af')}`);
  if (p) port(A, net, p, 384, 96, p.name, '#cbd5e1', false);
  pwrBtn(A, d, 470, 104, false);
  return A.done();
}
function asaArt(d, net) {
  const ports = [...d.ifaces.values()], W = 680, H = 130, A = mk(W, H);
  A.add(`<rect x="6" y="10" width="${W - 12}" height="${H - 20}" rx="5" fill="${A.g('b', [[0, '#3b4656'], [1, '#161b22']])}" stroke="#000" stroke-width="1.5" ${A.sh}/>`);
  A.add(T(22, 36, 'CISCO', 13, '#fff', 700, 'start', 'Arial Black, Arial') + T(22, 52, d.model + ' Adaptive Security Appliance', 9, '#fca5a5'));
  sysLed(A, 26, 72, 'POWER', isOn(d) ? '#22c55e' : '#3b434e'); sysLed(A, 26, 86, 'STATUS', isOn(d) ? '#22c55e' : '#3b434e'); sysLed(A, 26, 100, 'ACTIVE', isOn(d) ? '#22c55e' : '#3b434e');
  ports.forEach((p, i) => port(A, net, p, 150 + i * 46, 52, shortIf(p.name), '#cbd5e1'));
  if (d.console) port(A, net, d.console, W - 96, 52, 'CONSOLE', '#cbd5e1');
  pwrBtn(A, d, W - 40, 60, false);
  return A.done();
}
function boxArt(d, net, opt = {}) {
  const ports = [...d.ifaces.values()].filter(p => p.kind !== 'radio'), n = ports.length, W = Math.max(380, 160 + n * 52), H = 140, A = mk(W, H), on = isOn(d);
  if (opt.cloud) { A.add(`<path d="M120 120a40 40 0 0 1-4-80a60 60 0 0 1 112-22a48 48 0 0 1 60 40a34 34 0 0 1-6 62z" fill="${A.g('c', [[0, '#bfdbfe'], [1, '#60a5fa']])}" stroke="#1d4ed8" stroke-width="2" ${A.sh}/>${T(190, 74, 'Cloud-PT (ISP / WAN)', 12, '#1e3a8a', 700, 'middle')}`); ports.forEach((p, i) => port(A, net, p, 30 + i * 46, 118 - 10, shortIf(p.name), '#1e3a8a', false)); return A.done(); }
  A.add(`<rect x="10" y="20" width="${W - 20}" height="${H - 40}" rx="8" fill="${A.g('b', [[0, opt.c1 || '#e5e7eb'], [1, opt.c2 || '#9ca3af']])}" stroke="#4b5563" stroke-width="1.5" ${A.sh}/>`);
  A.add(T(26, 44, d.model, 12, opt.tc || '#111827', 700) + T(26, 60, opt.sub || '', 9, opt.tc || '#374151'));
  ports.forEach((p, i) => port(A, net, p, 130 + i * 52, 70, shortIf(p.name), opt.tc || '#111827', true));
  pwrBtn(A, d, W - 34, 46, false);
  return A.done();
}
function iotArt(d, net) {
  const W = 480, H = 260, A = mk(W, H), n = nic(d), on = isOn(d);
  A.add(`<rect x="10" y="10" width="${W - 20}" height="${H - 20}" rx="10" fill="#f8fafc" stroke="#e2e8f0"/><image href="${iotIconURL(d.iot.kind, iotActive(d.iot.kind, d.iot.state))}" x="40" y="20" width="280" height="210"/>`);
  A.add(`<rect x="330" y="60" width="120" height="120" rx="8" fill="#1f2937"/>${T(340, 78, 'Modul', 9, '#9ca3af')}`);
  if (n) { if (n.kind === 'wireless') A.add(`<path d="M380 120a16 16 0 0 1 0 24M388 112a26 26 0 0 1 0 40" fill="none" stroke="${n.link ? '#22c55e' : '#9ca3af'}" stroke-width="2.4"/>${T(390, 170, n.name, 9, '#cbd5e1', 400, 'middle')}`); else port(A, net, n, 378, 110, n.name, '#cbd5e1', false); }
  pwrBtn(A, d, 430, 84, false);
  return A.done();
}
// ---------------- haqiqiy panel fotosurati / chizmasi + jonli chiroqlar ----------------
// face berilsa — faqat shu tomon (3D teksturasi uchun); bo'lmasa hamma tomonlar ustma-ust va rasmda yo'q portlar uchun alohida qator
function panelArt(d, net, P, face) {
  const W = 1000, F = face != null ? [P.faces[face]] : P.faces, solo = face != null, on = isOn(d), cap = solo ? 0 : 17, main = nic(d);
  const all = [...(d.console ? [d.console] : []), ...[...d.ifaces.values()].filter(p => p.kind !== 'radio'), ...(d.rs232 ? [d.rs232] : [])];
  const nicIs = p => d.type === 'server' && p === main && p.kind !== 'wireless', where = p => F.findIndex(f => facePort(f, p.name, nicIs(p)));
  const rest = solo ? [] : all.filter(p => where(p) < 0);
  const hs = F.map(f => { const s = faceSize(P, f); return W * s[1] / s[0]; });
  const H = hs.reduce((a, b) => a + b + cap, 0) + (F.length - 1) * (solo ? 0 : 10) + (rest.length ? 62 : 0), A = mk(W, Math.round(H * 100) / 100);
  let y0 = 0;
  F.forEach((f, k) => {
    if (!solo) { A.add(`<text x="2" y="${y0 + 12}" font-family="Segoe UI, Arial" font-size="11" font-weight="600" fill="#5a6b7a">${k ? f.cap : `${P.title} — ${f.cap}`}</text>`); y0 += cap; }
    const h = hs[k], L = f.ls || [0.006, 0.04], lw = L[0] * W, lh = L[1] * h;
    A.add(`<image href="${panelSrc(f)}" x="0" y="${y0}" width="${W}" height="${h}" preserveAspectRatio="none"/>`);
    const led = (x, y, c) => A.add(c ? `<rect x="${x * W - lw}" y="${y0 + y * h - lh}" width="${lw * 2}" height="${lh * 2}" rx="${lh}" fill="${c}" opacity=".35" filter="blur(1.4px)"/><rect x="${x * W - lw / 2}" y="${y0 + y * h - lh / 2}" width="${lw}" height="${lh}" rx="${Math.min(lw, lh) / 3}" fill="${c}"/>` : `<rect x="${x * W - lw / 2}" y="${y0 + y * h - lh / 2}" width="${lw}" height="${lh}" rx="${Math.min(lw, lh) / 3}" fill="#20262c" opacity=".8"/>`);
    for (const p of all) {
      const q = facePort(f, p.name, nicIs(p)); if (!q) continue; const st = !p.link ? 'none' : p === d.console ? 'console' : net.portLed(p), x = (q.x - q.w / 2) * W, y = y0 + (q.y - q.h / 2) * h, w = q.w * W, hh = q.h * h;
      A.add(`<g class="dport"><title>${p.name}${p.link ? ' — ulangan' : " — bo'sh"}</title><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="1" fill="${p.link ? '#cfe0ee' : '#000'}" fill-opacity="${p.link ? 0.82 : 0}" ${p.link ? 'stroke="#5f7386" stroke-width=".6"' : ''}/>${p.link ? `<rect x="${x + w * 0.28}" y="${y + hh * 0.3}" width="${w * 0.44}" height="${hh * 0.4}" fill="#8fa3b5"/>` : ''}</g>`);
      for (const [lx, ly] of q.led || []) led(lx, ly, st === 'none' || !on ? null : LEDC[st]);
    }
    for (const [x, y] of f.sys || []) led(x, y, on ? '#22c55e' : null);
    if (f.pwr && !solo) { const [x, y, w, hh] = f.pwr; A.add(`<g data-act="power" style="cursor:pointer"><title>Quvvat: ${on ? "yoqilgan — o'chirish uchun bosing" : "o'chiq — yoqish uchun bosing"}</title><rect x="${(x - w / 2) * W}" y="${y0 + (y - hh / 2) * h}" width="${w * W}" height="${hh * h}" rx="2" fill="${on ? '#22c55e' : '#ef4444'}" fill-opacity=".28" stroke="${on ? '#22c55e' : '#ef4444'}" stroke-width="1.2"/></g>`); }
    y0 += h + (solo ? 0 : 10);
  });
  if (!solo) {
    if (rest.length) {
      A.add(`<rect x="0" y="${y0 + 2}" width="${W}" height="56" rx="3" fill="#2a313a"/>${T(10, y0 + 18, 'Orqa tomon va modullar', 10, '#aab6c2')}`);
      rest.forEach((p, i) => port(A, net, p, 190 + i * 62, y0 + 16, p === d.console ? 'CONSOLE' : shortIf(p.name), '#d1d9e0'));
    }
    if (!F.some(f => f.pwr)) pwrBtn(A, d, W - 34, rest.length ? y0 + 12 : 1, false);
  }
  return A.done();
}
export function deviceArt(d, net, face) {
  const P = panelOf(d); if (P && (d.type !== 'server' || !d.iot)) return panelArt(d, net, P, face);
  if (d.iot) return iotArt(d, net);
  if (d.home) return homeArt(d, net);
  if (d.wlc) return boxArt(d, net, { c1: '#3a4656', c2: '#171c24', tc: '#e2e8f0', sub: 'Wireless LAN Controller' });
  if (d.type === 'mcu') return boxArt(d, net, { c1: '#0f766e', c2: '#134e4a', tc: '#ecfeff', sub: 'Mikrokontroller platasi' }); if (d.type === 'thing') return boxArt(d, net, { c1: '#f8fafc', c2: '#cbd5e1', sub: 'IoT komponenti' });
  if (d.fw) return asaArt(d, net);
  if (d.type === 'router') return routerArt(d, net);
  if (d.type === 'switch') return switchArt(d, net);
  if (d.type === 'server') return serverArt(d, net);
  if (d.type === 'laptop') return laptopArt(d, net);
  if (d.type === 'ipphone') return phoneArt(d, net);
  if (d.type === 'ap') return apArt(d, net);
  if (d.type === 'pc') return d.noDesktop && /Printer/.test(d.model) ? printerArt(d, net) : /SMART|Wireless End/.test(d.model) ? laptopArt(d, net) : pcArt(d, net);
  if (d.type === 'sniffer') return boxArt(d, net, { c1: '#334155', c2: '#0f172a', tc: '#e2e8f0', sub: 'Network Sniffer — inline' });
  if (/Cloud/.test(d.model)) return boxArt(d, net, { cloud: true });
  if (/Modem/.test(d.model)) return boxArt(d, net, { c1: '#f8fafc', c2: '#cbd5e1', sub: /DSL/.test(d.model) ? 'DSL Modem (RJ11 → Ethernet)' : 'Cable Modem (Coax → Ethernet)' });
  return boxArt(d, net, { sub: d.model });
}
