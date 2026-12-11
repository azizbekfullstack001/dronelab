// Kompyuter ichidagi grafik ilovalar (to'liq ekranli Windows oynasida):
//  • IP Configuration — «Internet Protocol Version 4 (TCP/IPv4) Properties»: statik IP, maska, shlyuz, DNS yoki DHCP
//  • Xabarlar — boshqa kompyuter/serverga xabar yuborish
//  • Fayl almashish — fayl yuborish (tezlik va jarayon bilan)
// Xabar va fayl haqiqiy tarmoq orqali boradi: avval engine.ping bilan manzilga yetib borishi tekshiriladi
// (kabel, IP, VLAN noto'g'ri bo'lsa — yetib bormaydi).
import { nic, ping, validIp, validMask, dhcpRequest } from '../net/engine.js';

const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [x, v] of Object.entries(a)) { if (v == null || v === false) continue; if (x.startsWith('on')) e[x] = v; else if (x === 'html') e.innerHTML = v; else e.setAttribute(x, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
export const FILES = [['Laboratoriya_ishi_3.docx', 248e3], ['Tarmoq_sxemasi.png', 1.36e6], ['Konfiguratsiya_R1.txt', 4.2e3], ['Maruza_VLAN.pdf', 3.8e6], ['Video_dars.mp4', 24.5e6]];
const fmt = b => b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.round(b / 1e3) + ' KB';
const byIp = (net, ip) => net.devices.find(d => [...d.ifaces.values()].some(i => i.ip === ip));
// manzilga haqiqiy tarmoq orqali yetib borish
function reach(d, ip, cb) {
  const i = nic(d);
  if (!i.link) return cb(false, "Tarmoq kabeli ulanmagan (Media disconnected)");
  if (!i.ip) return cb(false, "Bu kompyuterda IP manzil yo'q — IP Configuration da sozlang");
  if (!validIp(ip)) return cb(false, "Manzil noto'g'ri");
  ping(d, ip, { count: 2, onDone: res => { const ok = res.some(r => r.type === 'reply'); cb(ok, ok ? '' : `${ip} javob bermadi (Request timed out) — kabel, IP manzil yoki VLAN ni tekshiring`); } });
}

export function ipConfigApp(box, ctx) {
  const d = ctx.dev, i = nic(d), st = ctx.state;
  if (!st.ip) Object.assign(st, { dhcp: !!d.dhcp, ip: i.ip || '', mask: i.mask || '', gw: d.gateway || '', dns: d.dns || '' });
  const inp = (k, ph) => { const e = el('input', { type: 'text', value: st[k], 'data-k': k, spellcheck: 'false', placeholder: ph || '', disabled: st.dhcp && k !== 'dns' ? '' : null }); e.oninput = () => { st[k] = e.value.trim(); }; e.onfocus = () => { if (k === 'mask' && !st.mask && validIp(st.ip)) { const a = +st.ip.split('.')[0]; st.mask = e.value = a < 128 ? '255.0.0.0' : a < 192 ? '255.255.0.0' : '255.255.255.0'; } }; return e; };
  const radio = (on, t, f) => { const r = el('input', { type: 'radio', name: 'ipm' }); r.checked = on; r.onchange = f; return el('label', { class: 'w-rad' }, r, t); };
  box.append(el('div', { class: 'w-dlg' },
    el('div', { class: 'w-cap' }, 'Internet Protocol Version 4 (TCP/IPv4) Properties'),
    el('div', { class: 'w-tabs' }, el('span', { class: 'on' }, 'General')),
    el('div', { class: 'w-body' },
      el('p', {}, "You can get IP settings assigned automatically if your network supports this capability. Otherwise, you need to ask your network administrator for the appropriate IP settings."),
      el('fieldset', {}, el('legend', {}, radio(st.dhcp, ' Obtain an IP address automatically', () => { st.dhcp = true; ctx.rerender(); })),
        el('legend', { style: 'margin-top:4px' }, radio(!st.dhcp, ' Use the following IP address:', () => { st.dhcp = false; ctx.rerender(); })),
        el('div', { class: 'w-row' }, el('span', {}, 'IP address:'), inp('ip', '192.168.10.11')),
        el('div', { class: 'w-row' }, el('span', {}, 'Subnet mask:'), inp('mask', '255.255.255.0')),
        el('div', { class: 'w-row' }, el('span', {}, 'Default gateway:'), inp('gw', '192.168.10.1'))),
      el('fieldset', {}, el('legend', {}, 'DNS server'), el('div', { class: 'w-row' }, el('span', {}, 'Preferred DNS server:'), inp('dns', ''))),
      el('div', { class: 'w-st', id: 'ipSt' }, st.msg || '')),
    el('div', { class: 'w-foot' },
      el('button', { class: 'w-btn pri', onclick: () => apply() }, 'OK'), el('button', { class: 'w-btn', onclick: () => { Object.assign(st, { ip: '', mask: '', gw: '', dns: '', msg: '' }); ctx.rerender(); } }, 'Cancel'))));
  function apply() {
    if (st.dhcp) { d.dhcp = true; if (i.link) dhcpRequest(d); st.msg = 'DHCP yoqildi — manzil serverdan olinadi.'; ctx.changed(); return ctx.rerender(); }
    if (!validIp(st.ip)) { st.msg = "⚠ IP address noto'g'ri (masalan 192.168.10.11)"; return ctx.rerender(); }
    if (!validMask(st.mask)) { st.msg = "⚠ Subnet mask noto'g'ri (masalan 255.255.255.0)"; return ctx.rerender(); }
    if (st.gw && !validIp(st.gw)) { st.msg = "⚠ Default gateway noto'g'ri"; return ctx.rerender(); }
    if (st.dns && !validIp(st.dns)) { st.msg = "⚠ DNS server manzili noto'g'ri"; return ctx.rerender(); }
    d.dhcp = false; Object.assign(i, { ip: st.ip, mask: st.mask }); d.gateway = st.gw; d.dns = st.dns; d.arp.clear(); ctx.net.emit('topo');
    st.msg = `✔ Saqlandi: ${st.ip} / ${st.mask}${st.gw ? ', shlyuz ' + st.gw : ''}`; ctx.changed(); ctx.rerender();
  }
}
// avto-to'ldirish (inson yozgandek): IP Configuration maydonlarini terish
export async function typeIpConfig(box, ctx, vals, typeKey) {
  const st = ctx.state; st.dhcp = false; ctx.rerender();
  for (const k of ['ip', 'mask', 'gw']) {
    if (ctx.stopped()) return;
    const e = box.querySelector(`input[data-k="${k}"]`); if (!e) return; e.focus(); e.value = ''; st[k] = '';
    for (const ch of vals[k]) { if (ctx.stopped()) return; e.value += ch; st[k] = e.value; typeKey(ch === '.'); await new Promise(r => setTimeout(r, 55 + Math.random() * 90)); }
    await new Promise(r => setTimeout(r, 250));
  }
  await new Promise(r => setTimeout(r, 300)); box.querySelector('.w-btn.pri').click();
}

export function messengerApp(box, ctx) {
  const d = ctx.dev, net = ctx.net, inbox = ((net.extra.inbox ||= {})[d.name] ||= []), st = ctx.state;
  const all = inbox.filter(m => m.text != null); for (const m of inbox) m.read = true;
  const to = el('input', { type: 'text', value: st.to || '', placeholder: '192.168.10.10', spellcheck: 'false' }); to.oninput = () => { st.to = to.value.trim(); };
  const txt = el('textarea', { rows: 3, placeholder: 'Xabar matni…' }); txt.value = st.text || ''; txt.oninput = () => { st.text = txt.value; };
  const log = el('div', { class: 'm-log' }, ...(all.length ? all : [{ sys: true }]).map(m => m.sys ? el('div', { class: 'm-empty' }, "Hali xabar yo'q. Pastda qabul qiluvchining IP manzilini yozib xabar yuboring.") :
    el('div', { class: 'm-msg' + (m.out ? ' out' : '') }, el('b', {}, m.out ? `Siz → ${m.peer} (${m.ip})` : `${m.peer} (${m.ip})`), el('span', {}, m.text), el('small', {}, m.time + (m.out ? ' · yetkazildi ✓' : '')))));
  const send = () => {
    const ip = to.value.trim(), text = txt.value.trim(); if (!text) return ctx.toast('Xabar matnini yozing', 'warn');
    st.msg = 'Yuborilmoqda…'; ctx.rerender();
    reach(d, ip, (ok, why) => {
      if (!ok) { st.msg = '⚠ ' + why; return ctx.rerender(); }
      const tgt = byIp(net, ip), time = new Date().toTimeString().slice(0, 5);
      ((net.extra.inbox[tgt.name] ||= [])).push({ peer: d.name, ip: nic(d).ip, text, time });
      inbox.push({ peer: tgt.name, ip, text, time, out: true }); (net.extra.sent ||= {})[`msg:${d.name}>${tgt.name}`] = true;
      st.text = ''; st.msg = `✔ ${tgt.name} ga yetkazildi`; ctx.changed(); ctx.rerender();
    });
  };
  box.append(el('div', { class: 'm-app' }, el('div', { class: 'm-head' }, '💬 Xabarlar', el('small', {}, ` ${d.name} · ${nic(d).ip || 'IP yo\'q'}`)), log,
    el('div', { class: 'm-form' }, el('label', {}, 'Kimga (IP):', to), txt, el('div', { class: 'm-row' }, el('span', { class: 'm-st' }, st.msg || ''), el('button', { class: 'w-btn pri', onclick: send }, 'Yuborish')))));
  log.scrollTop = log.scrollHeight;
}

export function fileApp(box, ctx) {
  const d = ctx.dev, net = ctx.net, inbox = ((net.extra.inbox ||= {})[d.name] ||= []), st = ctx.state;
  const got = inbox.filter(m => m.file);
  const to = el('input', { type: 'text', value: st.to || '', placeholder: '192.168.10.10', spellcheck: 'false' }); to.oninput = () => { st.to = to.value.trim(); };
  st.sel = st.sel ?? 0;
  const bar = el('div', { class: 'f-bar' }, el('i', { style: `width:${st.prog || 0}%` }));
  const send = () => {
    if (st.busy) return; const ip = to.value.trim(), [name, size] = FILES[st.sel];
    st.busy = true; st.prog = 0; st.msg = `${ip} ga ulanmoqda…`; ctx.rerender();
    reach(d, ip, (ok, why) => {
      if (!ok) { st.busy = false; st.msg = '⚠ ' + why; return ctx.rerender(); }
      const tgt = byIp(net, ip), i = nic(d), mbps = Math.min(i.bw || 100, 100), secs = Math.max(0.8, size * 8 / (mbps * 1e6) * 6), t0 = performance.now();
      const tick = () => {
        const k = Math.min(1, (performance.now() - t0) / 1000 / secs); st.prog = Math.round(k * 100);
        st.msg = `${name} → ${tgt.name}: ${fmt(size * k)} / ${fmt(size)} · ${mbps} Mbit/s`;
        const b = box.querySelector('.f-bar i'); if (b) b.style.width = st.prog + '%'; const m = box.querySelector('.f-st'); if (m) m.textContent = st.msg;
        if (k < 1) return requestAnimationFrame(tick);
        const time = new Date().toTimeString().slice(0, 5);
        ((net.extra.inbox[tgt.name] ||= [])).push({ peer: d.name, ip: i.ip, file: name, size, time });
        (net.extra.sent ||= {})[`file:${d.name}>${tgt.name}`] = true;
        st.busy = false; st.msg = `✔ ${name} ${tgt.name} ga yuborildi (${fmt(size)})`; ctx.changed(); ctx.rerender();
      };
      requestAnimationFrame(tick);
    });
  };
  box.append(el('div', { class: 'm-app' }, el('div', { class: 'm-head' }, '📁 Fayl almashish', el('small', {}, ` ${d.name} · ${nic(d).ip || 'IP yo\'q'}`)),
    el('div', { class: 'f-grid' },
      el('div', {}, el('div', { class: 'f-h' }, 'Mening fayllarim'), el('div', { class: 'f-list' }, ...FILES.map(([n, s], k) => el('button', { class: 'f-item' + (st.sel === k ? ' on' : ''), onclick: () => { st.sel = k; ctx.rerender(); } }, el('span', {}, n), el('small', {}, fmt(s)))))),
      el('div', {}, el('div', { class: 'f-h' }, 'Qabul qilingan fayllar'), el('div', { class: 'f-list' }, ...(got.length ? got.map(m => el('div', { class: 'f-item' }, el('span', {}, '📄 ' + m.file), el('small', {}, `${m.peer} (${m.ip}) · ${fmt(m.size)} · ${m.time}`))) : [el('div', { class: 'm-empty' }, "Hali fayl kelmagan")])))),
    el('div', { class: 'm-form' }, el('label', {}, 'Kimga (IP):', to), bar, el('div', { class: 'm-row' }, el('span', { class: 'f-st m-st' }, st.msg || `Tanlangan: ${FILES[st.sel][0]}`), el('button', { class: 'w-btn pri', onclick: send, disabled: st.busy ? '' : null }, 'Yuborish')))));
}
