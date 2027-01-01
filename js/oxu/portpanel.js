// Port paneli (yaqin ko'rinish): qurilmaning haqiqiy old/orqa paneli (devart.js) katta qilib ochiladi.
// Qo'ldagi kabel uchini sichqoncha bilan portga sudrab olib borib, qo'yib yuborilsa — ulanadi.
// Kabel qo'lda bo'lmasa: band portni bosib kabelni sug'urib olish mumkin.
import { deviceArt } from '../net/devart.js';
import { portKind, shortIf } from '../net/engine.js';
import { T } from './cabling.js';

const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [x, v] of Object.entries(a)) { if (v == null || v === false) continue; if (x.startsWith('on')) e[x] = v; else if (x === 'html') e.innerHTML = v; else e.setAttribute(x, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
const NS = 'http://www.w3.org/2000/svg';

function portRects(svg) {
  const vb = svg.getAttribute('viewBox').split(' ').map(Number), out = [];
  for (const g of svg.querySelectorAll('g.dport')) {
    const t = g.querySelector('title'); if (!t) continue; const name = t.textContent.split(' — ')[0];
    const s = [...g.children].find(c => c.tagName !== 'title'); if (!s) continue;
    let x, y, w = 22, h = 18;
    if (s.tagName === 'rect') { x = +s.getAttribute('x'); y = +s.getAttribute('y'); w = +s.getAttribute('width'); h = +s.getAttribute('height'); }
    else if (s.tagName === 'circle') { const r = +s.getAttribute('r'); x = +s.getAttribute('cx') - r; y = +s.getAttribute('cy') - r; w = h = 2 * r; }
    else { const m = (s.getAttribute('d') || '').match(/M\s*([\d.]+)\s+([\d.]+)/); if (!m) continue; x = +m[1]; y = +m[2]; w = name === 'RS 232' ? 40 : 34; h = name === 'RS 232' ? 12 : 16; }
    out.push({ name, x: x / vb[2], y: y / vb[3], w: w / vb[2], h: h / vb[3] });
  }
  return out;
}

// ulagich turlari: qulflisi (RJ45, RJ11, konsol) teskari kirmaydi, qolganlari boshqa usulda mahkamlanadi
const LATCH = { straight: 1, cross: 1, console: 1, phone: 1 };
const HOW = { coax: ["markaziy simni teshikka to'g'rilang", "gaykani burab mahkamlang"], serial: ["ulagichni port shakliga to'g'rilang", "ikki yon vintini qotiring"], usb: ["USB uchini portga to'g'rilang", "oxirigacha itaring"], iot: ["simlarni D, + va − oyoqlariga to'g'rilang", "oxirigacha itaring"], fiber: ["LC juftini portga to'g'rilang", "«klik»gacha itaring"] };
const howOf = t => HOW[{ dce: 'serial', dte: 'serial', octal: 'serial' }[t] || t] || HOW.usb;
const HEADS = {
  coax: '<circle cx="32" cy="24" r="21" fill="#c9cfd6" stroke="#8b95a1" stroke-width="1.500"/><path d="M32 5l16.500 9.500v19L32 43 15.500 33.500v-19z" fill="#dfe4ea" stroke="#8b95a1"/><circle cx="32" cy="24" r="11" fill="#f4f1e8" stroke="#b9975b" stroke-width="2.500"/><circle cx="32" cy="24" r="2.200" fill="#b9732a"/>',
  serial: `<path d="M3 8h58l-6 34H9z" fill="#c9cfd6" stroke="#7d8794" stroke-width="1.500"/><path d="M8 13h48l-4 24H12z" fill="#1f2630"/>${Array.from({ length: 24 }, (_, i) => `<circle cx="${13.500 + (i % 8) * 5.300}" cy="${18 + (i >> 3) * 7}" r="1.300" fill="#d9b45a"/>`).join('')}`,
  usb: '<rect x="12" y="10" width="40" height="28" rx="2" fill="#d5dae0" stroke="#7d8794" stroke-width="1.500"/><rect x="16" y="15" width="32" height="9" fill="#2563a8"/><path d="M19 28h6v6h-6zM29 28h6v6h-6zM39 28h6v6h-6z" fill="#d9b45a"/>',
  iot: '<rect x="8" y="12" width="14" height="28" rx="2" fill="#dc2626"/><rect x="25" y="12" width="14" height="28" rx="2" fill="#1f2937"/><rect x="42" y="12" width="14" height="28" rx="2" fill="#f59e0b"/><path d="M15 12V3M32 12V3M49 12V3" stroke="#d9b45a" stroke-width="3"/>',
  fiber: '<rect x="6" y="8" width="24" height="34" rx="2" fill="#2f6fd0"/><rect x="34" y="8" width="24" height="34" rx="2" fill="#2f6fd0"/><circle cx="18" cy="20" r="6" fill="#f8fafc"/><circle cx="46" cy="20" r="6" fill="#f8fafc"/><circle cx="18" cy="20" r="1.300" fill="#111"/><circle cx="46" cy="20" r="1.300" fill="#111"/>'
};

export function openPortPanel(o) {
  // o: { title, devs, net, held: { type, label, color } | null, ok(port) → '' | sabab, onPlug(port), onUnplug(link), onClose(), sound(kind) }
  closePortPanel(); const latch = !o.held || !!LATCH[o.held.type], how = o.held ? howOf(o.held.type) : null;
  const root = el('div', { id: 'pp', class: 'pp-ov' }), body = el('div', { class: 'pp-body' });
  const hint = el('div', { class: 'pp-hint' }, o.held && !latch ? `1) Ulagichni portga olib boring  2) ${how[0]}  3) bosib turing: ${how[1]}  |  Esc: bekor` : o.held ? "1) Ulagichni portga olib boring  2) qulf pastda bo'lsin (R)  3) bosib turib itaring — «klik»  |  Esc: bekor" : "Band portni bosib turing — qulf bosiladi va kabel sug'uriladi (uchi qo'lingizda qoladi)  |  Esc: yopish");
  root.append(el('div', { class: 'pp-top' }, el('b', {}, o.title), el('span', { class: 'pp-sp' }), el('button', { class: 'pp-x', title: 'Yopish (Esc)', onclick: () => close() }, '✕')), body, hint);
  const spots = [], isBad = p => !o.held && !!o.bad && o.bad(p); let first = null;
  for (const d of o.devs) {
    const svg = deviceArt(d, o.net); svg.removeAttribute('width'); svg.style.width = '100%'; svg.style.height = 'auto';
    const wrap = el('div', { class: 'pp-dev' }, svg), card = el('div', { class: 'pp-card' }, el('div', { class: 'pp-dh' }, d.name, el('small', {}, ' · ' + d.model)), wrap);
    body.append(card);
    // chizmada ko'rinmaydigan portlar (masalan orqadagi USB yoki RJ11) panel ostida alohida turadi
    const rects = portRects(svg), P = r => r.name === 'Console' ? d.console : r.name === 'RS 232' ? d.rs232 : d.ifaces.get(r.name), seen = new Set(rects.map(P)), rest = [...d.ifaces.values(), d.console, d.rs232].filter(p => p && !seen.has(p) && !['wireless', 'radio'].includes(portKind(p)) && (o.held ? !o.ok(p) || p.link : p.link || d.ifaces.size < 14));
    const row = rest.length ? el('div', { class: 'pp-rest' }) : null; if (row) card.append(row);
    for (const r of [...rects, ...rest.map(p => ({ p, name: p.name }))]) {
      const p = r.p || P(r); if (!p) continue;
      const why = o.held ? o.ok(p) : '', used = !!p.link;
      const s = el('div', { class: 'pp-spot' + (used ? ' used' : '') + (o.held && !why && !used ? ' can' : '') + (isBad(p) ? ' wrong' : ''), style: `left:${r.x * 100}%;top:${r.y * 100}%;width:${r.w * 100}%;height:${r.h * 100}%` });
      s.dataset.label = `${d.name} · ${shortIf(p.name)}`;
      s.title = used ? `${p.name} — band (bosing: sug'urish)` : `${p.name}${portKind(p) === 'console' ? ' (konsol)' : ''}`;
      if (isBad(p)) { first ||= card; const q = p.link.a === p ? p.link.b : p.link.a; card.prepend(el('p', { class: 'pp-bad notr' }, T(`${shortIf(p.name)} portidagi kabelni uzing (ikkinchi uchi: ${q.dev.name}). Qizil portni bosib turing.`, `Unplug the cable in port ${shortIf(p.name)} (its other end: ${q.dev.name}). Press and hold the red port.`, `Отключите кабель в порту ${shortIf(p.name)} (другой конец: ${q.dev.name}). Удерживайте красный порт.`), el('button', { type: 'button', onclick: () => { o.sound && o.sound('out'); o.onUnplug(p.link, p); close(true); } }, T('Kabelni uzish', 'Unplug', 'Отключить')))); }
      if (!o.held && used) s.onpointerdown = e => holdUnplug(e, s, p);
      if (r.p) { s.removeAttribute('style'); row.append(el('div', { class: 'pp-ro' }, s, el('span', {}, p.name))); } else wrap.append(s); spots.push({ s, p, why });
    }
  }
  // ---- kabelni sug'urish: qulfni bosib turib tortish ----
  function holdUnplug(e, s, p) {
    e.preventDefault(); let t0 = performance.now(), dead = false; s.classList.add('press');
    tag.textContent = "Qulfni bosib turing… va torting"; tag.className = 'pp-tag on good'; tag.style.transform = `translate(${e.clientX + 18}px, ${e.clientY - 44}px)`;
    const up = () => { dead = true; s.classList.remove('press'); s.style.removeProperty('--k'); tag.className = 'pp-tag'; removeEventListener('pointerup', up); };
    addEventListener('pointerup', up);
    const tick = () => { if (dead) return; const k = Math.min(1, (performance.now() - t0) / 650); s.style.setProperty('--k', k); if (k < 1) return requestAnimationFrame(tick); up(); o.sound && o.sound('out'); o.onUnplug(p.link, p); close(true); };
    tick();
  }
  // ---- qo'ldagi RJ45 ulagich: uchidan ko'rinishi (8 ta oltin kontakt tepada, qulf pastda) ----
  let drag = null, over = null, flip = latch && Math.random() < 0.5, state = 'free', aimed = null, push = 0, pushT = null;
  const cable = document.createElementNS(NS, 'svg'); cable.setAttribute('class', 'pp-cable'); const path = document.createElementNS(NS, 'path'); cable.append(path);
  const W = ['#f7d6b8', '#f97316', '#d9f2d0', '#2563eb', '#d6e4ff', '#16a34a', '#e8d6c8', '#7c4a1e'];
  const HD = o.held && HEADS[{ dce: 'serial', dte: 'serial', octal: 'serial' }[o.held.type] || o.held.type];
  const head = HD ? `<svg viewBox="0 0 64 84" width="64" height="84"><path d="M14 44h36l-4 38H18z" fill="var(--c)"/><path d="M18 52h28M19 60h26M20 68h24" stroke="rgba(0,0,0,.35)" stroke-width="2"/><g class="hd">${HD}</g></svg>` : `<svg viewBox="0 0 64 84" width="64" height="84"><defs><linearGradient id="ppb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--c)"/><stop offset="1" stop-color="#0b1220"/></linearGradient></defs>
    <path d="M14 44h36l-4 38H18z" fill="url(#ppb)" opacity=".95"/><path d="M18 52h28M19 60h26M20 68h24" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
    <g class="hd"><rect x="4" y="6" width="56" height="40" rx="3" fill="rgba(225,240,255,.55)" stroke="#9fb3c8" stroke-width="1.5"/>
    ${W.map((c, i) => `<rect x="${9.5 + i * 6}" y="14" width="3" height="28" fill="${c}" opacity=".9"/><rect x="${9 + i * 6}" y="7" width="4" height="7" fill="#d4a72c"/>`).join('')}
    <path d="M20 46h24l-3 8H23z" fill="rgba(225,240,255,.7)" stroke="#9fb3c8"/><text x="32" y="53" font-size="6" text-anchor="middle" fill="#475569" font-family="Arial">qulf</text></g></svg>`;
  const plug = el('div', { class: 'pp-plug2', html: head }), glove = el('div', { class: 'pp-glove' }), tag = el('div', { class: 'pp-tag' });
  const rot = el('button', { class: 'pp-rot', title: 'Ulagichni aylantirish (R)', onclick: () => { flip = !flip; o.sound && o.sound('grab'); upd(); } }, '⟲ Aylantirish (R)');
  const ring = el('div', { class: 'pp-ring' });
  if (o.held) { root.append(cable, glove, plug, tag, ...(latch ? [rot] : []), ring); plug.style.setProperty('--c', o.held.color); path.setAttribute('stroke', o.held.color); } else root.append(tag);
  const home = () => ({ x: innerWidth - 170, y: innerHeight - 150 });
  let pos = home();
  const upd = () => {
    plug.querySelector('.hd').setAttribute('transform', flip ? 'rotate(180 32 30)' : '');
    rot.textContent = `⟲ Aylantirish (R) · qulf: ${flip ? 'tepada ✗' : 'pastda ✓'}`; rot.classList.toggle('bad', flip);
  };
  const draw = () => {
    const sc = state === 'aligned' || state === 'push' ? 0.62 - push * 0.22 : 1;
    plug.style.transform = `translate(${pos.x - 32}px, ${pos.y - 26}px) scale(${sc})`;
    const h = { x: innerWidth - 60, y: innerHeight + 30 }, mx = (pos.x + h.x) / 2, my = Math.max(pos.y, h.y) + 80;
    path.setAttribute('d', `M ${h.x} ${h.y} Q ${mx} ${my} ${pos.x} ${pos.y + 50 * sc}`);
    glove.style.transform = drag || state !== 'free' ? `translate(${pos.x - 40}px, ${pos.y + 30 * sc}px) rotate(-12deg) scale(${0.7 + sc * 0.3})` : `translate(${innerWidth - 230}px, ${innerHeight - 120}px)`;
    if (aimed) { const b = aimed.s.getBoundingClientRect(); ring.style.transform = `translate(${b.left + b.width / 2 - 34}px, ${b.top + b.height / 2 - 34}px)`; ring.style.setProperty('--k', push); }
  };
  upd(); draw();
  const toHome = () => { state = 'free'; aimed = null; push = 0; ring.classList.remove('on'); pos = home(); plug.classList.add('snap'); draw(); setTimeout(() => plug.classList.remove('snap'), 300); };
  const say = (t, good, x = pos.x, y = pos.y) => { tag.textContent = t; tag.className = 'pp-tag on ' + (good ? 'good' : 'bad'); tag.style.transform = `translate(${Math.min(innerWidth - 380, x + 30)}px, ${y - 64}px)`; };
  function startPush() { if (state !== 'aligned') return; state = 'push'; drag = { moved: 0 }; const t0 = performance.now() - push * 700;
      const tick = () => { if (state !== 'push') return; push = Math.min(1, (performance.now() - t0) / 700); const b = aimed.s.getBoundingClientRect(); pos = { x: b.left + b.width / 2, y: b.top + b.height / 2 + 14 * (1 - push) }; draw();
        if (push < 1) return requestAnimationFrame(tick);
        state = 'in'; drag = null; o.sound && o.sound('in'); say(latch ? 'Klik! Qulf ilindi — ulandi' : 'Mahkamlandi — ulandi', true); ring.classList.add('done'); const target = aimed.p; setTimeout(() => { close(true); o.onPlug(target); }, 420); };
      say('Itaring… (bosib turing)', true); tick(); }
  function stopPush() { if (state !== 'push' || push >= 1) return; state = 'aligned'; drag = null; const t0 = performance.now(), p0 = push; const back = () => { if (state !== 'aligned') return; push = Math.max(0, p0 - (performance.now() - t0) / 400); const b = aimed.s.getBoundingClientRect(); pos = { x: b.left + b.width / 2, y: b.top + b.height / 2 + 14 * (1 - push) }; draw(); if (push > 0) requestAnimationFrame(back); }; back(); say("Oxirigacha itarilmadi — «klik» eshitilguncha bosib turing (sichqoncha yoki Space)", false); }
  plug.onpointerdown = e => {
    try { plug.setPointerCapture(e.pointerId); } catch { } e.preventDefault();
    if (state === 'aligned') return startPush();
    drag = { x: e.clientX, y: e.clientY }; state = 'free'; plug.classList.add('drag'); o.sound && o.sound('grab');
  };
  plug.onpointermove = e => {
    if (state === 'push' && drag) { drag.moved = Math.hypot(e.clientX - drag.x, e.clientY - drag.y); return; }
    if (!drag) return; pos = { x: e.clientX, y: e.clientY }; draw();
    over = null; for (const sp of spots) { const b = sp.s.getBoundingClientRect(), hit = e.clientX > b.left - 10 && e.clientX < b.right + 10 && e.clientY > b.top - 10 && e.clientY < b.bottom + 10; sp.s.classList.toggle('hot', hit); if (hit) over = sp; }
    if (over) say(over.p.link ? `${over.s.dataset.label} — band` : over.why ? `${over.s.dataset.label} — ${over.why}` : `${over.s.dataset.label} · qo'yib yuboring — port og'ziga to'g'rilanadi`, !(over.p.link || over.why));
    else tag.className = 'pp-tag';
  };
  plug.onpointerup = () => {
    if (state === 'push') return stopPush();
    if (!drag) return; drag = null; plug.classList.remove('drag'); tag.className = 'pp-tag';
    for (const sp of spots) sp.s.classList.remove('hot');
    if (over && !over.p.link && !over.why) {
      if (flip) { plug.classList.add('shake'); setTimeout(() => plug.classList.remove('shake'), 450); say('Ulagich teskari! Qulf (latch) port o\'yig\'iga — pastga qarashi kerak. R bilan aylantiring', false); o.sound && o.sound('bad'); setTimeout(toHome, 900); return; }
      aimed = over; state = 'aligned'; push = 0; const b = over.s.getBoundingClientRect(); pos = { x: b.left + b.width / 2, y: b.top + b.height / 2 + 14 };
      plug.classList.add('snap'); ring.classList.remove('done'); ring.classList.add('on'); draw(); setTimeout(() => plug.classList.remove('snap'), 300);
      say("To'g'rilandi. Endi ulagichni bosib turing (yoki Space ni bosib turing) — portga itaring", true, pos.x, pos.y);
    } else toHome();
  };
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (e.code === 'Space' && o.held && (state === 'aligned' || state === 'push')) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) startPush(); } else if ((e.key === 'r' || e.key === 'R') && o.held && latch && state !== 'push') { e.preventDefault(); e.stopPropagation(); flip = !flip; o.sound && o.sound('grab'); upd(); if (state === 'aligned') toHome(); } };
  addEventListener('keydown', key, true);
  const keyUp = e => { if (e.code === 'Space' && state === 'push') { e.preventDefault(); stopPush(); } }; addEventListener('keyup', keyUp, true);
  function close(silent) { removeEventListener('keydown', key, true); removeEventListener('keyup', keyUp, true); root.classList.remove('on'); setTimeout(() => root.remove(), 220); if (!silent) o.onClose && o.onClose(); }
  document.body.append(root); if (first) first.scrollIntoView({ block: 'start' }); requestAnimationFrame(() => root.classList.add('on'));
  return { close };
}
export function closePortPanel() { const r = document.getElementById('pp'); if (r) r.remove(); }
