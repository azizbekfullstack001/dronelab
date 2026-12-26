// Simsiz tarmoq: Wi-Fi qurilmalarining veb-boshqaruvi (WLC 3504, Aironet, cAP ax, hAP ac²) va kompyuterdagi «Wi-Fi» ilovasi.
// Sozlamalar tarmoq dvigatelidagi haqiqiy maydonlarga yoziladi, shuning uchun 2D laboratoriyadagi bilan bir xil ishlaydi.
import { nic, isOn, validIp, validMask, dhcpRequest } from '../net/engine.js';
import { bssOf } from '../net/wireless.js';

const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [x, v] of Object.entries(a)) { if (v == null || v === false) continue; if (x.startsWith('on')) e[x] = v; else e.setAttribute(x, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
const AUTH = [['none', 'Ochiq (parolsiz)'], ['wpa2', 'WPA2-Personal'], ['wpa', 'WPA-Personal'], ['wep', 'WEP (eskirgan)']];
const authName = a => (AUTH.find(x => x[0] === (a || 'none')) || AUTH[0])[1];
export const isWlanDev = d => !!d && (d.type === 'ap' || !!d.home);

const CSS = `
.wm { border: 1px solid #c9d2e3; border-radius: 10px; overflow: hidden; background: #fff; color: #16224a; }
.wm-url { display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: #e9edf5; font: 500 13px Consolas, monospace; color: #33406b; } .wm-url i { width: 9px; height: 9px; border-radius: 50%; background: #2f9e6a; } .wm-url.off i { background: #b3261e; }
.wm-b { padding: 14px 16px 16px; display: grid; gap: 16px; } .wm-s { display: grid; gap: 9px; } .wm-s h4 { margin: 0; font-size: 15px; } .wm-s p { margin: 0; font-size: 13px; line-height: 1.5; color: #475569; }
.wm-f { display: grid; grid-template-columns: 170px 1fr; align-items: center; gap: 10px; font-size: 14px; } .wm input[type=text], .wm select { width: 100%; box-sizing: border-box; padding: 8px 10px; border: 1px solid #b9c4da; border-radius: 7px; font: 14px var(--ui, system-ui); background: #fff; color: #16224a; } .wm input:focus-visible, .wm select:focus-visible { outline: 2px solid #2563eb; outline-offset: 1px; }
.wm-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; } .wm-msg { min-height: 20px; font-size: 13.5px; font-weight: 600; } .wm-msg.bad { color: #b3261e; } .wm-msg.ok { color: #1b7a4b; }
.wm-t { width: 100%; border-collapse: collapse; font-size: 13.5px; } .wm-t td, .wm-t th { text-align: left; padding: 7px 8px; border-bottom: 1px solid #e3e8f2; } .wm-t th { color: #55618a; font-weight: 600; }
.wm-w { border: 1px solid #dbe1f0; border-radius: 9px; padding: 12px; display: grid; gap: 9px; }
@media (max-width: 620px) { .wm-f { grid-template-columns: 1fr; gap: 4px; } .wm-b { padding: 12px; } }
.wf { padding: 16px 18px; display: grid; gap: 12px; max-width: 560px; color: #1b1b1b; font: 14px 'Segoe UI', system-ui; } .wf h4 { margin: 0; font-size: 17px; font-weight: 600; } .wf p { margin: 0; line-height: 1.5; }
.wf-n { border: 1px solid #d6d6d6; border-radius: 6px; background: #fff; } .wf-n > button { display: flex; width: 100%; align-items: center; gap: 12px; padding: 11px 12px; border: 0; background: none; text-align: left; font: inherit; color: inherit; cursor: pointer; } .wf-n > button:hover { background: #eef4fb; } .wf-n b { display: block; font-weight: 600; } .wf-n small { color: #5d5d5d; } .wf-n.on { border-color: #0a64c2; }
.wf-n div.in { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 12px 12px 48px; } .wf-n input { flex: 1; min-width: 150px; padding: 7px 9px; border: 1px solid #8a8a8a; border-radius: 4px; font: inherit; background: #fff; color: #1b1b1b; } .wf-bar { width: 24px; height: 18px; flex: none; }
.wf .w-btn { cursor: pointer; } .wf-m { min-height: 20px; font-weight: 600; } .wf-m.bad { color: #b3261e; } .wf-m.ok { color: #1b7a4b; }`;
function css() { if (!document.getElementById('wlan-css')) { const s = document.createElement('style'); s.id = 'wlan-css'; s.textContent = CSS; document.head.append(s); } }
const F = (t, ...k) => el('label', { class: 'wm-f' }, el('span', {}, t), ...k);
const txt = (v, ph) => el('input', { type: 'text', value: v ?? '', placeholder: ph || '', spellcheck: 'false', autocomplete: 'off' });
const sel = (L, v, f) => { const s = el('select', {}, ...L.map(([a, b]) => el('option', { value: a }, b))); s.value = v; s.onchange = () => f(s.value); return s; };
const chk = (on, t) => { const c = el('input', { type: 'checkbox' }); c.checked = on; return [c, el('label', { class: 'wm-row' }, c, t)]; };

// SSID, himoya turi va parol — uch turdagi qurilmada ham bir xil
function ssidForm(x, save) {
  const s = txt(x.ssid, 'OXU-WiFi'), k = txt(x.key, 'kamida 8 belgi'); let a = x.auth || 'none'; const kr = F('Parol', k), show = () => { kr.style.display = a === 'none' ? 'none' : ''; };
  const as = sel(AUTH, a, v => { a = v; show(); }); show();
  return { rows: [F('Tarmoq nomi (SSID)', s), F('Himoya turi', as), kr], read() { const ssid = s.value.trim(), key = k.value; if (!ssid) return "Tarmoq nomini yozing"; if (a !== 'none' && key.length < (a === 'wep' ? 5 : 8)) return a === 'wep' ? "WEP kaliti kamida 5 belgi bo'lsin" : "Parol kamida 8 belgi bo'lsin"; Object.assign(x, { ssid, auth: a, key: a === 'none' ? '' : key }); save && save(); return ''; } };
}

// boshqaruv oynasi ichidagi veb-sahifa; ctx: { net, changed() }
export function webManage(d, ctx) {
  css(); const { net } = ctx, root = el('div', { class: 'wm' }); let msg = ['', ''];
  const done = t => { msg = ['ok', t]; d.arp && d.arp.clear(); net._dyn = null; net.emit('topo'); ctx.changed && ctx.changed(); draw(); }, bad = t => { msg = ['bad', t]; draw(true); };
  const clients = () => net.devices.filter(x => { const n = nic(x), q = n && n.kind === 'wireless' && n.link && (n.link.a === n ? n.link.b : n.link.a); return q && (q.dev === d || (d.wlc && d.wlc.aps[q.dev.name])); });
  const cliTable = () => { const L = clients(); return el('div', { class: 'wm-s' }, el('h4', {}, 'Ulangan kompyuterlar'), L.length ? el('table', { class: 'wm-t' }, el('tr', {}, el('th', {}, 'Nomi'), el('th', {}, 'IP manzil'), el('th', {}, 'Tarmoq')), ...L.map(x => el('tr', {}, el('td', {}, x.name), el('td', {}, nic(x).ip || 'olinmoqda'), el('td', {}, (x.wifi || {}).ssid || '')))) : el('p', {}, "Hozircha hech kim ulanmagan. Kompyuterga Wi-Fi adapter o'rnating va undagi Wi-Fi ilovasidan shu tarmoqni tanlang.")); };
  const btn = (t, f, c = 'btn') => el('button', { class: c, type: 'button', onclick: f }, t);
  let last = null;
  function draw(keep) {
    if (keep && last) { last.className = 'wm-msg ' + msg[0]; last.textContent = msg[1]; return; }
    const b = el('div', { class: 'wm-b' }), on = isOn(d), addr = d.wlc ? d.wlc.ip || '192.168.1.1' : d.home ? (d.svis.get(1) || {}).ip : (nic(d) || {}).ip || 'capwap';
    root.replaceChildren(el('div', { class: 'wm-url' + (on ? '' : ' off') }, el('i'), d.ex && d.ex.lap ? `${d.name} · CAPWAP` : `https://${addr}`), b);
    if (!on) { b.append(el('p', { style: 'margin:0' }, "Qurilma o'chiq. Avval uni mahkamlang va yoqing.")); return; }
    if (d.wlc) wlc(b); else if (d.home) home(b); else if (d.ex.lap) lap(b); else ap(b);
    last = el('div', { class: 'wm-msg ' + msg[0], role: 'status' }, msg[1]); b.append(last); msg = ['', ''];
  }
  function ap(b) {
    const f = ssidForm(d.ap); b.append(el('div', { class: 'wm-s' }, el('h4', {}, 'Wi-Fi tarmoq'), el('p', {}, "Bu nuqta mustaqil ishlaydi: uni kabel bilan switchga ulang, Wi-Fi orqali kirgan kompyuterlar o'sha tarmoqqa tushadi."), ...f.rows, el('div', { class: 'wm-row' }, btn('Saqlash', () => { const e = f.read(); e ? bad(e) : done(`«${d.ap.ssid}» tarmog'i tarqatilmoqda`); }))), cliTable());
  }
  function lap(b) {
    const i = nic(d), live = bssOf(d); b.append(el('div', { class: 'wm-s' }, el('h4', {}, 'Yengil nuqta holati'), el('p', {}, "Aironet 3702i o'zi tarmoq tarqatmaydi: uni WLC 3504 kontrolleri boshqaradi. Kontroller bilan bitta tarmoqda bo'lishi va DHCP dan IP olishi kerak."),
      el('table', { class: 'wm-t' }, el('tr', {}, el('td', {}, 'IP manzil (DHCP)'), el('td', {}, i.ip || (i.link ? 'kutilmoqda' : 'kabel ulanmagan'))), el('tr', {}, el('td', {}, 'Kontroller'), el('td', {}, live.length ? d.ctl || 'WLC' : 'topilmadi')), el('tr', {}, el('td', {}, 'Tarqatilayotgan tarmoqlar'), el('td', {}, live.map(x => x.ssid).join(', ') || "yo'q"))), el('div', { class: 'wm-row' }, btn('Yangilash', () => { if (i.link && !i.ip) dhcpRequest(d); draw(); }, 'btn ghost'))), cliTable());
  }
  function wlc(b) {
    const W = d.wlc, ip = txt(W.ip, '192.168.1.5'), mk = txt(W.mask || '255.255.255.0'), gw = txt(W.gw, '192.168.1.1'), aps = Object.entries(W.aps);
    b.append(el('div', { class: 'wm-s' }, el('h4', {}, '1. Kontroller manzili'), F('IP manzil', ip), F('Maska', mk), F('Shlyuz', gw), el('div', { class: 'wm-row' }, btn('Saqlash', () => { const a = ip.value.trim(), m = mk.value.trim(), g = gw.value.trim(); if (!validIp(a)) return bad("IP manzil noto'g'ri. Masalan: 192.168.1.5"); if (!validMask(m)) return bad("Maska noto'g'ri. Masalan: 255.255.255.0"); if (g && !validIp(g)) return bad("Shlyuz manzili noto'g'ri"); Object.assign(W, { ip: a, mask: m, gw: g }); d.applyWlc(); done('Kontroller manzili saqlandi'); }))),
      el('div', { class: 'wm-s' }, el('h4', {}, '2. Wi-Fi tarmoqlari (WLAN)'), ...W.wlans.map((x, i) => { const f = ssidForm(x), [c, cl] = chk(x.on !== false, 'Yoqilgan'); return el('div', { class: 'wm-w' }, ...f.rows, cl, el('div', { class: 'wm-row' }, btn('Saqlash', () => { const e = f.read(); if (e) return bad(e); x.on = c.checked; d.applyWlc(); done(`«${x.ssid}» saqlandi`); }), btn("O'chirish", () => { W.wlans.splice(i, 1); d.applyWlc(); done("Tarmoq o'chirildi"); }, 'btn ghost'))); }), el('div', { class: 'wm-row' }, btn("Tarmoq qo'shish", () => { W.wlans.push({ id: W.wlans.reduce((a, x) => Math.max(a, x.id), 0) + 1, ssid: 'OXU-WiFi' + (W.wlans.length ? '-' + (W.wlans.length + 1) : ''), on: true, auth: 'none', key: '', ifn: '' }); d.applyWlc(); done('Yangi tarmoq yaratildi. Nomi va parolini belgilang'); }, 'btn ghost'))),
      el('div', { class: 'wm-s' }, el('h4', {}, '3. Boshqarilayotgan nuqtalar'), aps.length ? el('table', { class: 'wm-t' }, el('tr', {}, el('th', {}, 'Nomi'), el('th', {}, 'Model'), el('th', {}, 'IP manzil')), ...aps.map(([n, a]) => el('tr', {}, el('td', {}, n), el('td', {}, a.model), el('td', {}, a.ip)))) : el('p', {}, W.ip ? "Aironet nuqtasi kutilmoqda: uni shu tarmoqdagi switchga ulang, DHCP server ham bo'lsin." : "Avval kontrollerga IP manzil bering.")), cliTable());
  }
  function home(b) {
    const wan = d.ifaces.get('Internet'), lan = d.svis.get(1), pool = d.pools.get('LAN'), f = ssidForm(d.ap); let mode = wan.dhcpClient ? 'dhcp' : 'static';
    const ip = txt(mode === 'static' ? wan.ip : '', '10.0.0.2'), mk = txt(wan.mask && mode === 'static' ? wan.mask : '255.255.255.0'), gw = txt((d.routes.find(r => r.net === '0.0.0.0') || {}).nh || '', '10.0.0.1'), st = [F('IP manzil', ip), F('Maska', mk), F('Shlyuz', gw)], show = () => st.forEach(x => { x.style.display = mode === 'static' ? '' : 'none'; });
    const [dc, dl] = chk(!!pool, 'DHCP server yoqilgan'), lip = txt(lan.ip); show();
    b.append(el('div', { class: 'wm-s' }, el('h4', {}, 'Internet (1-port)'), F('Ulanish turi', sel([['dhcp', 'Avtomatik (DHCP)'], ['static', "Qo'lda (statik IP)"]], mode, v => { mode = v; show(); })), ...st, el('p', {}, wan.ip ? `Hozirgi manzil: ${wan.ip} / ${wan.mask}` : wan.link ? 'Provayderdan manzil kutilmoqda.' : "1-portga kabel ulanmagan. Ichki tarmoq busiz ham ishlaydi."),
      el('div', { class: 'wm-row' }, btn('Saqlash', () => { if (mode === 'static') { const a = ip.value.trim(), m = mk.value.trim(), g = gw.value.trim(); if (!validIp(a) || !validMask(m)) return bad("IP manzil yoki maska noto'g'ri"); if (g && !validIp(g)) return bad("Shlyuz manzili noto'g'ri"); d.routes = d.routes.filter(r => r.net !== '0.0.0.0'); if (g) d.routes.push({ net: '0.0.0.0', mask: '0.0.0.0', nh: g }); Object.assign(wan, { dhcpClient: false, ip: a, mask: m }); } else if (!wan.dhcpClient) { d.routes = d.routes.filter(r => r.net !== '0.0.0.0'); Object.assign(wan, { dhcpClient: true, ip: '', mask: '', dhcpT: -99 }); } done('Internet sozlamasi saqlandi'); }))),
      el('div', { class: 'wm-s' }, el('h4', {}, 'Ichki tarmoq (2–5-portlar va Wi-Fi)'), F('Router manzili', lip), dl, el('div', { class: 'wm-row' }, btn('Saqlash', () => { const a = lip.value.trim(); if (!validIp(a)) return bad("Router manzili noto'g'ri"); const base = a.split('.').slice(0, 3).join('.'); lan.ip = a; lan.mask = '255.255.255.0'; d.excluded = [[base + '.1', base + '.99']]; d.leases.clear(); if (dc.checked) d.pools.set('LAN', { network: base + '.0', mask: '255.255.255.0', gw: a, dns: (pool || {}).dns || '' }); else d.pools.delete('LAN'); done('Ichki tarmoq saqlandi'); }))),
      el('div', { class: 'wm-s' }, el('h4', {}, 'Wi-Fi tarmoq'), ...f.rows, el('div', { class: 'wm-row' }, btn('Saqlash', () => { const e = f.read(); e ? bad(e) : done(`«${d.ap.ssid}» tarmog'i tarqatilmoqda`); }))), cliTable());
  }
  draw(); return root;
}

// ---------------- kompyuterdagi Wi-Fi ilovasi ----------------
const bars = n => { const s = el('span', { class: 'wf-bar', 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 24 18" width="24" height="18">${[0, 1, 2, 3].map(i => `<rect x="${i * 6}" y="${13 - i * 4}" width="4" height="${5 + i * 4}" rx="1" fill="${i < n ? '#0a64c2' : '#c9ced6'}"/>`).join('')}</svg>`; return s; };
export function wifiApp(box, ctx) {
  css(); const d = ctx.dev, net = ctx.net, i = nic(d), st = ctx.state, root = el('div', { class: 'wf' }); box.append(root);
  if (!i || i.kind !== 'wireless') { root.append(el('h4', {}, 'Wi-Fi'), el('p', {}, "Bu kompyuterda Wi-Fi adapter yo'q. Server xonasidagi do'kondan adapter sotib oling, shu kompyuterga olib kelib E ni bosing.")); return; }
  const W = d.wifi || (d.wifi = { ssid: '', auth: 'none', key: '' }), peer = i.link && (i.link.a === i ? i.link.b : i.link.a);
  const L = []; for (const a of net.devices) if (isOn(a)) for (const b of bssOf(a)) { const n = ctx.signal ? ctx.signal(a) : 4, o = L.find(x => x.b.ssid === b.ssid && x.b.auth === b.auth); if (!o) L.push({ b, n, a }); else if (n > o.n) Object.assign(o, { n, a }); } L.sort((a, b) => b.n - a.n);
  const say = (t, c = '') => { st.msg = [t, c]; };
  function join(b, key) {
    if (b.auth !== 'none' && key.length < (b.auth === 'wep' ? 5 : 8)) { say(b.auth === 'wep' ? 'Kalit kamida 5 belgi' : "Parol kamida 8 belgidan iborat", 'bad'); return ctx.rerender(); }
    Object.assign(W, { ssid: b.ssid, auth: b.auth || 'none', key }); if (!i.ip || d.dhcp) d.dhcp = true; if (i.link) net.unlink(i.link); say(`«${b.ssid}» tarmog'iga ulanmoqda…`); net.emit('topo'); ctx.changed(); ctx.rerender();
    let n = 0; const t = setInterval(() => { n++; if (!root.isConnected && !box.querySelector('.wf')) return clearInterval(t); if (i.link && (i.ip || n > 9)) { clearInterval(t); say(i.ip ? `Ulandi. IP manzil: ${i.ip}` : "Wi-Fi ulandi, lekin IP manzil kelmadi. Tarmoqda DHCP server yo'q bo'lsa, IP ni qo'lda kiriting.", i.ip ? 'ok' : 'bad'); st.open = null; ctx.changed(); ctx.rerender(); } else if (!i.link && n > 5) { clearInterval(t); say("Ulanmadi: parol noto'g'ri yoki nuqta o'chiq", 'bad'); ctx.changed(); ctx.rerender(); } }, 500);
  }
  root.append(el('h4', {}, 'Wi-Fi'), el('p', {}, peer ? `Ulangan: ${W.ssid} (${peer.dev.name}). IP manzil: ${i.ip || 'olinmoqda'}` : L.length ? "Tarmoqni tanlang va parolini kiriting." : "Atrofda Wi-Fi tarmoq yo'q. Nuqta yoki Wi-Fi routerni o'rnatib, sozlab, yoqing."),
    ...L.map(({ b, n }) => { const me = !!peer && W.ssid === b.ssid, open = st.open === b.ssid && !me, k = el('input', { type: 'text', placeholder: 'Tarmoq paroli', 'aria-label': 'Tarmoq paroli', autocomplete: 'off', spellcheck: 'false' }); k.onkeydown = e => { if (e.key === 'Enter') join(b, k.value); };
      return el('div', { class: 'wf-n' + (me ? ' on' : '') }, el('button', { type: 'button', 'aria-expanded': String(open), onclick: () => { st.open = open ? null : b.ssid; say(''); ctx.rerender(); } }, bars(n), el('span', {}, el('b', {}, b.ssid), el('small', {}, me ? 'Ulangan' : authName(b.auth)))), me ? el('div', { class: 'in' }, el('button', { class: 'w-btn', type: 'button', onclick: () => { Object.assign(W, { ssid: '', auth: 'none', key: '' }); if (i.link) net.unlink(i.link); if (d.dhcp) Object.assign(i, { ip: '', mask: '' }); say('Tarmoqdan uzildi'); net.emit('topo'); ctx.changed(); ctx.rerender(); } }, 'Uzish')) : open ? el('div', { class: 'in' }, b.auth && b.auth !== 'none' ? k : null, el('button', { class: 'w-btn pri', type: 'button', onclick: () => join(b, k.value) }, 'Ulanish')) : null); }),
    el('div', { class: 'wf-m ' + ((st.msg || [])[1] || ''), role: 'status' }, (st.msg || [''])[0]));
}
