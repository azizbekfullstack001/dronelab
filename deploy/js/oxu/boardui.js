// Doska oynasi: marker, o'chirgich, matn, geometrik shakllar, tarmoq belgilari. Pastdagi metall tokchada — haqiqiy doskadagidek markerlar.
// openBoard(api, s, onClose) → { id, pen, color, busy, ro, role(), close() }
import { BW, STROKES, BOXES, LINES, DEVS, background, bounds, drawObj, hit, isDark, moved, recognise, scaled, simplify, straighten } from './boardcore.js';
import { ic, svg } from './icons.js';

const el = (n, a = {}, ...k) => { const e = document.createElement(n); for (const [x, v] of Object.entries(a)) { if (v == null || v === false) continue; if (x.startsWith('on')) e[x] = v; else if (x === 'html') e.innerHTML = v; else e.setAttribute(x, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c); return e; };
const LIGHT = [['#1b1f2a', 'Qora'], ['#1d4ed8', "Ko'k"], ['#dc2626', 'Qizil'], ['#15803d', 'Yashil'], ['#ea580c', "To'q sariq"], ['#7c3aed', 'Binafsha']], DARK = [['#ffffff', 'Oq'], ['#38bdf8', 'Havorang'], ['#f87171', 'Qizil'], ['#4ade80', 'Yashil'], ['#facc15', 'Sariq'], ['#c084fc', 'Binafsha']];
const WID = [[4, 'Ingichka'], [8, "O'rtacha"], [16, "Yo'g'on"]], TXT = [34, 52, 84];
const SH = [['line', 'Chiziq'], ['arrow', "Ko'rsatkich"], ['arrow2', "Ikki tomonli ko'rsatkich"], ['rect', "To'rtburchak"], ['ell', 'Aylana'], ['tri', 'Uchburchak'], ['rtri', "To'g'ri burchakli uchburchak"], ['dia', 'Romb'], ['hex', 'Oltiburchak'], ['star', 'Yulduz'], ['cube', 'Kub'], ['cyl', 'Silindr']];
const DV = { pc: 'Kompyuter', switch: 'Kommutator', router: 'Router', server: 'Server', ap: 'Wi-Fi nuqtasi', cloud: 'Internet', phone: 'Telefon', cam: 'Kamera' };
const BG = [['base', 'Asl tasvir'], ['white', 'Oq doska'], ['grid', 'Katak'], ['dark', "To'q ekran"]];
const pref = { tool: 'pen', shape: 'rect', dev: 'pc', col: 1, wid: 1, fill: false, smart: false, snap: false };        // oyna yopilib ochilsa ham tanlov saqlanadi
// tugmadagi kichik chizma — shaklning o'zi
function mini(o, s = 26) { const c = document.createElement('canvas'), k = Math.min(3, (devicePixelRatio || 1) * 1.5); c.width = c.height = s * k; c.style.width = c.style.height = s + 'px'; const g = c.getContext('2d'); g.scale(k * s / 100, k * s / 100); drawObj(g, { c: '#24304f', w: 6, ...o }); return c; }

export function openBoard(api, s, onClose) {
  const W = BW, H = s.H, keepF = document.activeElement, undo = [], redo = []; let sel = null, cur = null, view = { k: 1, x: 0, y: 0 }, base = 1, pop = null, txt = null, closed = false, liveT = 0, sentN = 0;
  const ui = { id: s.id, pen: [W / 2, H * 0.6], color: 0x1d4ed8, busy: false, get ro() { const r = api.room(); return !!(r && r.inRoom && !r.canEdit); }, role: () => { if (ui.ro) { cur = null; sel = null; closeText(false); } tools(); top(); paintAll(); }, close };
  const dk = () => isDark(api.bgOf(s)), pal = () => dk() ? DARK : LIGHT, color = () => pal()[pref.col][0];
  const cv = n => el('canvas', { class: 'bd-' + n }), cB = cv('bg'), cI = cv('ink'), cL = cv('live'), G = {}, face = el('div', { class: 'bd-face' }, cB, cI, cL), tag = el('div', { class: 'bd-tag notr' }), size = el('div', { class: 'bd-size notr' });
  const frame = el('div', { class: 'bd-frame ' + s.kind }, face), stage = el('div', { class: 'bd-stage' }, frame), dock = el('div', { class: 'bd-dock', role: 'toolbar', 'aria-label': 'Asboblar' }), tray = el('div', { class: 'bd-tray' }), bar = el('header', { class: 'bd-top' });
  const root = el('div', { class: 'bd-ov keepc', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Doskaga yozish' }, bar, dock, stage, tray); face.append(tag, size);

  // ---------- o'lcham va chizish ----------
  function fit() {
    const r = stage.getBoundingClientRect(), pad = s.kind === 'white' ? 22 : 16; base = Math.max(0.1, Math.min((r.width - pad * 2) / W, (r.height - pad * 2) / H)); const w = Math.round(W * base), h = Math.round(H * base); face.style.width = w + 'px'; face.style.height = h + 'px';
    const D = Math.min(2.5, (devicePixelRatio || 1) * Math.max(1, view.k)); for (const [k, c] of [['b', cB], ['i', cI], ['l', cL]]) { c.width = Math.round(w * D); c.height = Math.round(h * D); G[k] = c.getContext('2d'); G[k].setTransform(c.width / W, 0, 0, c.height / H, 0, 0); G[k].imageSmoothingQuality = 'high'; } paintAll();
  }
  const place = () => { frame.style.transform = view.k === 1 ? '' : `translate(${view.x}px, ${view.y}px) scale(${view.k})`; };
  function paintBg() { const g = G.b; if (!g) return; g.clearRect(0, 0, W, H); const b = api.bgOf(s); if (b === 'base') { const im = s.src(); if (im) try { g.drawImage(im, 0, 0, W, H); } catch { } } else background(g, b, W, H); }
  function paintInk() { const g = G.i; if (!g) return; g.clearRect(0, 0, W, H); for (const o of s.b.o) if (!(cur && cur.hide && cur.hide === o.i)) drawObj(g, o, dk()); }
  function paintLive() {
    const g = G.l; if (!g) return; g.clearRect(0, 0, W, H); let t = null; for (const [n, l] of s.live) { drawObj(g, l.o.t === 'er' ? { ...l.o, t: 'hl', c: '#94a3b8' } : l.o, dk()); const p = l.o.p; t = [n, p[p.length - 2], p[p.length - 1]]; }
    tag.style.display = t ? '' : 'none'; if (t) { tag.textContent = '@' + t[0]; tag.style.left = t[1] / W * 100 + '%'; tag.style.top = t[2] / H * 100 + '%'; }
    if (cur && cur.o && cur.o.t !== 'er') drawObj(g, cur.o, dk());
    const o = cur && cur.sel || sel && s.b.o.find(q => q.i === sel); if (o) { const B = box(o); g.save(); g.setLineDash([9, 6]); g.lineWidth = 1.6 / base; g.strokeStyle = dk() ? '#7dd3fc' : '#0958d9'; g.strokeRect(...rect(B)); g.setLineDash([]); g.fillStyle = '#fff'; g.beginPath(); g.arc(B[2], B[3], hr(), 0, 7); g.fill(); g.stroke(); g.restore(); }
  }
  const paintAll = () => { paintBg(); paintInk(); paintLive(); placeSel(); };
  const hr = () => Math.max(9, 7 / base / view.k), box = o => { const B = bounds(o), m = 10 + (o.t === 'text' ? 0 : o.w / 2); return [B[0] - m, B[1] - m, B[2] + m, B[3] + m]; }, rect = B => [B[0], B[1], B[2] - B[0], B[3] - B[1]];

  // ---------- amallar ----------
  function push(q) { const inv = api.op(s.id, q); if (!inv) return false; undo.push(inv); if (undo.length > 100) undo.shift(); redo.length = 0; top(); return true; }
  const back = (a, b) => { const inv = a.pop(); if (!inv) return; sel = null; const r = api.undoable(s.id, inv); if (r.length) b.push(r); top(); paintAll(); };
  const mk = (t, p, x = {}) => ({ i: api.newId(), z: Date.now() * 10, t, c: color(), w: WID[pref.wid][0], p, ...x });
  const drop = () => { if (sel) { const i = sel; sel = null; push({ k: 'del', i: [i] }); } };
  const dup = () => { const o = s.b.o.find(q => q.i === sel); if (o) { const n = { ...moved(o, 40, 40), i: api.newId(), z: Date.now() * 10 }; if (push({ k: 'add', o: [n] })) { sel = n.i; paintLive(); placeSel(); } } };

  // ---------- qalam ----------
  const at = e => { const r = face.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }, grid = v => pref.snap ? Math.round(v / 20) * 20 : v;
  const pts = new Map(); let pinch = null;
  function down(e) {
    if (closed || e.button > 0) return; closePop(); e.preventDefault(); try { stage.setPointerCapture(e.pointerId); } catch { } pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { cancel(); const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], v: { ...view } }; return; } if (pts.size > 2) return;
    if (txt) { closeText(true); return; } const [x, y] = at(e), T = pref.tool; if (ui.ro) return; const inside = x > -20 && y > -20 && x < W + 20 && y < H + 20;
    if (T === 'sel') {
      const o = sel && s.b.o.find(q => q.i === sel), B = o && box(o); if (o && Math.hypot(x - B[2], y - B[3]) < hr() * 2.2) { cur = { m: 'size', src: o, x, y, sel: o, hide: null }; return; }
      const h = hit(s.b.o, x, y, 14 / view.k); sel = h ? h.i : null; if (h) cur = { m: 'move', src: h, x, y, sel: h, hide: null }; paintLive(); placeSel(); return;
    }
    if (!inside) return; ui.busy = true; ui.pen = [x, y]; if (T === 'text') { openText(x, y); ui.busy = false; return; }
    if (STROKES.includes(T)) cur = { m: 'draw', o: mk(T, [x, y], { w: T === 'pen' ? WID[pref.wid][0] : T === 'hl' ? [18, 30, 46][pref.wid] : [30, 60, 120][pref.wid] }) }; else { const t = T === 'dev' ? 'dev' : pref.shape; cur = { m: 'shape', o: mk(t, [grid(x), grid(y), grid(x), grid(y)], { ...(t === 'dev' ? { s: pref.dev, w: WID[pref.wid][0] * 0.75 } : {}), ...(pref.fill && BOXES.includes(t) ? { f: 1 } : {}) }) }; }
    sentN = 0; if (cur.o.t === 'er') erase(0); paintLive(); live(true);
  }
  function erase(from) { const g = G.i, p = cur.o.p, a = Math.max(0, from - 2); g.save(); g.globalCompositeOperation = 'destination-out'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = cur.o.w; g.beginPath(); g.moveTo(p[a], p[a + 1]); for (let i = a; i < p.length; i += 2) g.lineTo(p[i] + 0.01, p[i + 1]); g.stroke(); g.restore(); }
  function move(e) {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; zoom(pinch.v.k * d / Math.max(20, pinch.d), pinch.m, pinch.v, m); return; }
    if (!cur) return; const L = e.getCoalescedEvents ? e.getCoalescedEvents() : [], [x, y] = at(e); ui.pen = [x, y];
    if (cur.m === 'draw') { const p = cur.o.p, n = p.length; for (const q of L.length ? L : [e]) { const [a, b] = at(q); if (Math.hypot(a - p[p.length - 2], b - p[p.length - 1]) > 1.2) p.push(a, b); } if (p.length === n) return; if (cur.o.t === 'er') { erase(n); face.style.setProperty('--ex', x / W * 100 + '%'); face.style.setProperty('--ey', y / H * 100 + '%'); } else paintLive(); live(); return; }
    if (cur.m === 'shape') { let p = [cur.o.p[0], cur.o.p[1], grid(x), grid(y)]; if (e.shiftKey) p = straighten(cur.o.t, p); cur.o.p = p; dim(cur.o, x, y); paintLive(); live(true); return; }
    if (!cur.hide && Math.hypot(x - cur.x, y - cur.y) < 4) return; if (!cur.hide) { cur.hide = cur.src.i; paintInk(); }
    if (cur.m === 'move') { const B = bounds(cur.src), dx = pref.snap ? grid(B[0] + x - cur.x) - B[0] : x - cur.x, dy = pref.snap ? grid(B[1] + y - cur.y) - B[1] : y - cur.y; cur.sel = moved(cur.src, dx, dy); } else { const B = bounds(cur.src), w = Math.max(6, B[2] - B[0]), h = Math.max(6, B[3] - B[1]); let kx = Math.max(0.1, (w + x - cur.x) / w), ky = Math.max(0.1, (h + y - cur.y) / h); if (e.shiftKey || cur.src.t === 'text' || cur.src.t === 'dev') kx = ky = Math.max(kx, ky); if (h < 8) ky = 1; if (w < 8) kx = 1; cur.sel = scaled(cur.src, kx, ky); dim(cur.sel, x, y); }
    cur.o = cur.sel; paintLive(); placeSel(true); live(true);
  }
  function up(e) {
    pts.delete(e.pointerId); if (pinch) { if (!pts.size) { pinch = null; fit(); } return; } if (!cur) return; const c = cur; cur = null; ui.busy = false; size.style.display = 'none';
    if (c.m === 'move' || c.m === 'size') { if (c.hide) push({ k: 'set', o: [c.sel] }); paintInk(); paintLive(); placeSel(); return; }
    let o = c.o; if (c.m === 'draw') { const r = pref.smart && o.t === 'pen' && recognise(o.p); if (r) o = { ...o, ...r, ...(pref.fill && r.t !== 'line' ? { f: 1 } : {}) }; else o.p = simplify(o.p); }
    else if (Math.hypot(o.p[2] - o.p[0], o.p[3] - o.p[1]) < 14) { if (LINES.includes(o.t)) { endLive(); paintLive(); return; } const d = o.t === 'dev' ? [150, 120] : [200, 160]; o.p = [o.p[0] - d[0] / 2, o.p[1] - d[1] / 2, o.p[0] + d[0] / 2, o.p[1] + d[1] / 2]; }       // bir marta bosilsa — tayyor o'lchamdagi shakl
    if (!push({ k: 'add', o: [o] })) { endLive(); paintInk(); } paintLive();
  }
  function cancel() { if (!cur) return; cur = null; ui.busy = false; size.style.display = 'none'; endLive(); paintInk(); paintLive(); }
  const endLive = () => api.sendLive(s.id, { end: 1 });
  // chizilayotgan chiziq boshqalarga bo'lak-bo'lak yuboriladi
  function live(whole) { const now = performance.now(), o = cur && cur.o; if (!o || now - liveT < 130 && sentN) return; liveT = now; if (whole || !sentN) { api.sendLive(s.id, { o }); sentN = o.p.length; } else { api.sendLive(s.id, { i: o.i, p: o.p.slice(sentN).map(v => Math.round(v)) }); sentN = o.p.length; } }
  function dim(o, x, y) { const B = bounds(o), k = s.w / W * 100, w = B[2] - B[0], h = B[3] - B[1]; size.style.display = ''; size.textContent = LINES.includes(o.t) ? `${Math.round(Math.hypot(o.p[2] - o.p[0], o.p[3] - o.p[1]) * k)} sm` : `${Math.round(w * k)} × ${Math.round(h * k)} sm`; size.style.left = Math.min(x, W - 160) / W * 100 + '%'; size.style.top = Math.min(y, H - 70) / H * 100 + '%'; }
  function zoom(k, m, v0 = view, m2 = m) { const r = stage.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; k = Math.max(1, Math.min(6, k)); const q = k / v0.k; view = k <= 1.02 ? { k: 1, x: 0, y: 0 } : { k, x: m2[0] - cx - (m[0] - cx - v0.x) * q, y: m2[1] - cy - (m[1] - cy - v0.y) * q }; const lx = W * base * k / 2, ly = H * base * k / 2; view.x = Math.max(-lx, Math.min(lx, view.x)); view.y = Math.max(-ly, Math.min(ly, view.y)); place(); placeSel(); }

  // ---------- matn ----------
  function openText(x, y, o) {
    const w = o ? o.w : TXT[pref.wid], a = el('textarea', { class: 'bd-text notr', rows: 1, spellcheck: 'false', maxlength: 300, placeholder: 'Yozing', 'aria-label': 'Matn' }), sz = () => { a.style.height = 'auto'; a.style.height = a.scrollHeight + 'px'; a.style.width = Math.max(120, Math.min(face.clientWidth - x * base, Math.max(...a.value.split('\n').map(l => l.length + 2)) * w * base * 0.62)) + 'px'; }; y = o ? y : y - w * 0.6;
    Object.assign(a.style, { left: x / W * 100 + '%', top: y / H * 100 + '%', fontSize: w * base + 'px', color: o ? o.c : color() }); if (o) a.value = o.s; txt = { a, x, y, w, o }; if (o) { cur = { hide: o.i }; paintInk(); cur = null; } a.oninput = sz; a.onpointerdown = e => e.stopPropagation(); a.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') closeText(false); else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); closeText(true); } }; face.append(a); sz(); setTimeout(() => a.focus(), 0);
  }
  function closeText(ok) { if (!txt) return; const t = txt, v = t.a.value.replace(/\s+$/, ''); txt = null; t.a.remove(); if (ok) { if (t.o && !v) push({ k: 'del', i: [t.o.i] }); else if (t.o) { if (v !== t.o.s) push({ k: 'set', o: [{ ...t.o, s: v }] }); } else if (v) push({ k: 'add', o: [mk('text', [t.x, t.y], { w: t.w, s: v })] }); } paintInk(); }
  // tanlangan narsa ustidagi tugmalar
  const selBar = el('div', { class: 'bd-sel' }); face.append(selBar);
  function placeSel(quick) { const o = !ui.ro && sel && (cur && cur.sel || s.b.o.find(q => q.i === sel)); if (!o) { selBar.style.display = 'none'; if (sel && !cur) sel = null; return; } const B = box(o); selBar.style.display = ''; selBar.style.left = Math.max(8, Math.min(92, (B[0] + B[2]) / 2 / W * 100)) + '%'; const y = B[1] * base * view.k > 52 ? B[1] : null; selBar.classList.toggle('dn', y === null); selBar.style.top = (y === null ? B[3] : y) / H * 100 + '%'; selBar.style.scale = 1 / view.k; if (quick) return;
    selBar.replaceChildren(o.t === 'text' ? el('button', { type: 'button', title: "Matnni o'zgartirish", 'aria-label': "Matnni o'zgartirish", onclick: () => { sel = null; placeSel(); paintLive(); openText(o.p[0], o.p[1], o); } }, ic('text', 18)) : null, el('button', { type: 'button', title: 'Rangini almashtirish', 'aria-label': 'Rangini almashtirish', onclick: () => push({ k: 'set', o: [{ ...o, c: color() }] }) }, el('i', { class: 'dot', style: `background:${color()}` })), el('button', { type: 'button', title: 'Nusxalash', 'aria-label': 'Nusxalash', onclick: dup }, ic('copy', 18)), el('button', { type: 'button', class: 'del', title: "O'chirish", 'aria-label': "O'chirish", onclick: drop }, ic('trash', 18))); }
  selBar.onpointerdown = e => e.stopPropagation();

  // ---------- asboblar ----------
  function setTool(t) { closeText(true); pref.tool = t; if (t !== 'sel') { sel = null; placeSel(); } tools(); paintLive(); }
  const closePop = () => { if (pop) { pop.remove(); pop = null; root.querySelectorAll('[aria-expanded=true]').forEach(b => b.setAttribute('aria-expanded', 'false')); } };
  function popup(btn, cls, ...kids) { const was = pop && pop.dataset.k === cls; closePop(); if (was) return; pop = el('div', { class: 'bd-pop ' + cls, 'data-k': cls }, kids); root.append(pop); btn.setAttribute('aria-expanded', 'true'); const r = btn.getBoundingClientRect(), p = pop.getBoundingClientRect(), side = dock.contains(btn) && dock.clientHeight > dock.clientWidth; let x = side ? r.right + 10 : r.left + r.width / 2 - p.width / 2, y = side ? r.top - 6 : r.top > innerHeight / 2 ? r.top - p.height - 10 : r.bottom + 10; pop.style.left = Math.max(8, Math.min(innerWidth - p.width - 8, x)) + 'px'; pop.style.top = Math.max(8, Math.min(innerHeight - p.height - 8, y)) + 'px'; }
  const tb = (t, name, icon, key, on) => el('button', { type: 'button', class: 'bd-t', 'aria-pressed': String(on), title: name, 'aria-label': name, 'data-t': t, onclick: () => setTool(t) }, icon, el('span', {}, name));
  function tools() {
    root.classList.toggle('ro', ui.ro); ui.color = parseInt(color().slice(1), 16); stage.dataset.t = ui.ro ? '' : pref.tool; if (ui.ro) { dock.replaceChildren(); tray.replaceChildren(el('div', { class: 'bd-ro' }, ic('eye', 20), el('span', {}, "Siz kuzatyapsiz. Yozish uchun o'qituvchidan ruxsat so'rang."), el('button', { type: 'button', class: 'ab pri sm', onclick: () => api.room().requestEdit() }, "Ruxsat so'rash"))); return; }
    const T = pref.tool, shB = tb('shape', 'Shakllar', mini({ t: pref.shape, p: LINES.includes(pref.shape) ? [14, 86, 86, 14] : [12, 16, 88, 84] }), 'S', T === 'shape'), dvB = tb('dev', 'Tarmoq belgilari', mini({ t: 'dev', s: pref.dev, p: [6, 14, 94, 88], w: 5 }), 'D', T === 'dev'); shB.setAttribute('aria-haspopup', 'true'); dvB.setAttribute('aria-haspopup', 'true');
    const grid = (L, o, f) => el('div', { class: 'bd-gr' }, L.map(([k, n]) => el('button', { type: 'button', title: n, 'aria-label': n, 'data-s': k, 'aria-pressed': String(f(k)), onclick: () => { closePop(); o(k); } }, mini(BOXES.includes(k) || LINES.includes(k) ? { t: k, p: LINES.includes(k) ? [14, 86, 86, 14] : [10, 14, 90, 86] } : { t: 'dev', s: k, p: [6, 14, 94, 88], w: 5 }, 34), el('span', {}, n))));
    shB.onclick = () => { setTool('shape'); popup(dock.querySelector('[data-t=shape]'), 'sh', grid(SH, k => { pref.shape = k; tools(); }, k => k === pref.shape), el('button', { type: 'button', class: 'sw', role: 'switch', 'aria-checked': String(pref.fill), onclick: e => { pref.fill = !pref.fill; e.currentTarget.setAttribute('aria-checked', String(pref.fill)); } }, el('i'), el('span', {}, "Ichini bo'yash"))); };
    dvB.onclick = () => { setTool('dev'); popup(dock.querySelector('[data-t=dev]'), 'dv', grid(DEVS.map(k => [k, DV[k]]), k => { pref.dev = k; tools(); }, k => k === pref.dev)); };
    const keepS = dock.scrollLeft; dock.replaceChildren(tb('sel', 'Tanlash', ic('cursor', 22), 'V', T === 'sel'), tb('pen', 'Marker', ic('pen', 22), 'P', T === 'pen'), tb('hl', 'Belgilagich', ic('highlight', 22), 'H', T === 'hl'), tb('er', "O'chirgich", ic('eraser', 22), 'E', T === 'er'), tb('text', 'Matn', ic('text', 22), 'T', T === 'text'), shB, dvB,
      el('i', { class: 'sep' }), tgl('smart', 'Aqlli qalam', ic('magic', 22), "Qo'lda chizilgan doira, uchburchak va to'rtburchakni tekislaydi"), tgl('snap', "To'rga yopishtirish", ic('grid', 22))); dock.scrollLeft = keepS;
    // tokcha: markerlar, qalinlik, fon
    const er = T === 'er', pens = pal().map(([c, n], i) => el('button', { type: 'button', class: 'bd-mk', style: `--c:${c}`, title: n, 'aria-label': n, 'aria-pressed': String(i === pref.col && !er), onclick: () => { pref.col = i; if (er) pref.tool = 'pen'; tools(); placeSel(); if (txt) txt.a.style.color = color(); } }, el('i'))), sizes = WID.map(([w, n], i) => el('button', { type: 'button', class: 'bd-w', title: n, 'aria-label': n, 'aria-pressed': String(i === pref.wid), onclick: () => { pref.wid = i; tools(); } }, el('i', { style: `--s:${[6, 11, 18][i]}px` })));
    const bgB = el('button', { type: 'button', class: 'bd-bgb', 'aria-haspopup': 'true', onclick: () => popup(bgB, 'bg', el('div', { class: 'bd-gr' }, BG.map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String(api.bgOf(s) === k), onclick: () => { closePop(); if (api.bgOf(s) !== k) push({ k: 'bg', b: k }); tools(); } }, sw(k), el('span', {}, n))))) }, sw(api.bgOf(s)), el('span', {}, 'Fon'));
    tray.replaceChildren(el('div', { class: 'bd-pens', role: 'group', 'aria-label': 'Rang' }, pens, el('button', { type: 'button', class: 'bd-sp', title: "O'chirgich", 'aria-label': "O'chirgich", 'aria-pressed': String(er), onclick: () => setTool('er') }, el('i'))), el('div', { class: 'bd-ws', role: 'group', 'aria-label': 'Qalinlik' }, sizes), bgB);
  }
  const tgl = (k, n, icon, d) => el('button', { type: 'button', class: 'bd-t onf', role: 'switch', 'aria-checked': String(pref[k]), title: d || n, 'aria-label': n, 'data-t': k, onclick: () => { pref[k] = !pref[k]; if (k === 'smart' && pref[k]) pref.tool = 'pen'; tools(); } }, icon, el('span', {}, n));
  const sw = k => { const c = document.createElement('canvas'); c.width = 96; c.height = 60; const g = c.getContext('2d'); if (k === 'base') { const im = s.src(); try { im && g.drawImage(im, 0, 0, 96, 60); } catch { } } else { g.scale(0.3, 0.3); background(g, k, 320, 200); } return c; };
  function top() {
    const r = api.room(), inR = r && r.inRoom, own = inR && r.isOwner, B = (n, icon, f, dis, cls = '') => el('button', { type: 'button', class: 'bd-b ' + cls, title: n, 'aria-label': n, disabled: dis, onclick: f }, icon);
    bar.replaceChildren(el('div', { class: 'bd-n' }, ic(s.kind === 'white' ? 'board' : 'monitor', 22), el('div', {}, el('h2', {}, s.label), el('small', {}, el('span', { class: 'notr' }, s.no), inR ? [' ', el('span', {}, 'jonli:'), ' ', el('span', { class: 'notr' }, String(r.members.length)), ' ', el('span', {}, 'kishi')] : null))),
      ui.ro ? null : el('div', { class: 'bd-hist' }, B('Bekor qilish', ic('undo', 20), () => back(undo, redo), !undo.length), B('Qaytarish', ic('redo', 20), () => back(redo, undo), !redo.length), B('Hammasini tozalash', ic('trash', 20), () => { sel = null; push({ k: 'clr', bg: s.kind === 'white' ? 'white' : s.b.bg }); tools(); }, !s.b.o.length && !(s.kind === 'white' && api.bgOf(s) === 'base'))), el('i', { class: 'sp' }),
      ui.ro ? null : own ? el('button', { type: 'button', class: 'ab sm bd-show', onclick: () => { r.send('bdp', { s: s.id }); api.toast("Ekran hammaga ochildi", 'ok', 2500); } }, ic('cast', 18), el('span', {}, "Hammaga ko'rsatish")) : null,
      ui.ro ? null : el('button', { type: 'button', class: 'ab pri sm bd-task-b', 'aria-haspopup': 'true', onclick: e => taskPop(e.currentTarget) }, ic('flag', 18), el('span', {}, 'Vazifa berish')), el('button', { type: 'button', class: 'bd-b x', 'aria-label': 'Yopish', onclick: close }, ic('close', 22)));
  }
  function taskPop(btn) {
    const r = api.room(); if (!r || !r.inRoom) { popup(btn, 'tk', el('h3', {}, 'Avval xona oching'), el('p', {}, "Vazifani talabalar ko'rishi uchun birga ishlash xonasi kerak. Xona oching va kodni ularga bering."), el('button', { type: 'button', class: 'ab pri', onclick: () => { close(); api.openRoom(); } }, ic('person', 18), el('span', {}, 'Xona ochish'))); return; }
    if (!r.isOwner) { popup(btn, 'tk', el('h3', {}, 'Vazifani xona egasi beradi'), el('p', {}, "Siz doskaga yozishingiz mumkin, vazifani esa xonani ochgan o'qituvchi yuboradi.")); return; }
    const a = el('textarea', { rows: 4, maxlength: 400, class: 'notr', 'aria-label': 'Vazifa matni', placeholder: "Masalan: SW1 da VLAN 10 yarating va PC1 ni ulang" }); if (api.task) a.value = api.task.text; a.onkeydown = e => e.stopPropagation();
    popup(btn, 'tk', el('h3', {}, 'Talabalarga vazifa'), a, el('p', {}, 'Matn va shu ekran xonadagi hammada paydo bo\'ladi.'), el('div', { class: 'row' }, api.task ? el('button', { type: 'button', class: 'ab', onclick: () => { api.giveTask(null); closePop(); } }, 'Yakunlash') : null, el('button', { type: 'button', class: 'ab pri', onclick: () => { const v = a.value.trim(); if (!v) { a.focus(); return; } api.giveTask(v, s.id); api.toast('Vazifa yuborildi', 'ok', 2500); closePop(); } }, ic('send', 18), el('span', {}, 'Yuborish')))); setTimeout(() => a.focus(), 0);
  }

  // ---------- klaviatura ----------
  function keys(e) {
    if (closed) return; const inp = /INPUT|TEXTAREA/.test(e.target.tagName); if (document.querySelector('.room-pop.on')) return; if (e.key === 'Tab') { const f = [...root.querySelectorAll('button:not(:disabled), textarea')].filter(x => x.offsetParent), a = f[0], z = f[f.length - 1]; if (!root.contains(document.activeElement)) { e.preventDefault(); a && a.focus(); } else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } return; }
    if (e.key === 'Escape') { if (inp && txt) return; e.preventDefault(); e.stopImmediatePropagation(); if (pop) closePop(); else if (cur) cancel(); else if (sel) { sel = null; paintLive(); placeSel(); } else close(); return; }
    if (inp) return; e.stopImmediatePropagation(); if (ui.ro) return; const c = e.ctrlKey || e.metaKey;
    if (c && e.code === 'KeyZ') { e.preventDefault(); e.shiftKey ? back(redo, undo) : back(undo, redo); return; } if (c && e.code === 'KeyY') { e.preventDefault(); back(redo, undo); return; } if (c && e.code === 'KeyD') { e.preventDefault(); dup(); return; } if (c) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { drop(); return; } if (/^Digit[1-6]$/.test(e.code)) { pref.col = +e.code[5] - 1; tools(); return; } const t = { KeyV: 'sel', KeyP: 'pen', KeyH: 'hl', KeyE: 'er', KeyT: 'text', KeyS: 'shape', KeyD: 'dev' }[e.code]; if (t) { e.preventDefault(); setTool(t); }
  }
  const stopUp = e => { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) e.stopImmediatePropagation(); };
  const off = api.on((q, liveOnly) => { if (q !== s) return; if (!liveOnly) { paintBg(); paintInk(); if (sel && !s.b.o.some(o => o.i === sel)) sel = null; placeSel(); top(); } paintLive(); });
  function close() { if (closed) return; closeText(true); if (cur) cancel(); closed = true; off(); clearInterval(baseT); ro.disconnect(); removeEventListener('keydown', keys, true); removeEventListener('keyup', stopUp, true); root.classList.add('out'); setTimeout(() => root.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180); onClose(); keepF && keepF.focus && keepF.focus({ preventScroll: true }); }
  stage.onpointerdown = down; stage.onpointermove = move; stage.onpointerup = stage.onpointercancel = up; stage.oncontextmenu = e => e.preventDefault(); stage.ondblclick = e => { if (pref.tool !== 'sel' || ui.ro) return; const o = hit(s.b.o, ...at(e)); if (o && o.t === 'text') { sel = null; placeSel(); openText(o.p[0], o.p[1], o); } };
  stage.addEventListener('wheel', e => { e.preventDefault(); zoom(view.k * Math.exp(-e.deltaY * 0.0014), [e.clientX, e.clientY]); clearTimeout(stage._z); stage._z = setTimeout(fit, 160); }, { passive: false });
  document.body.append(root); addEventListener('keydown', keys, true); addEventListener('keyup', stopUp, true); tools(); top(); size.style.display = tag.style.display = 'none'; fit(); const ro = new ResizeObserver(() => { if (!txt) closePop(); fit(); }); ro.observe(stage); const baseT = setInterval(() => { if (api.bgOf(s) === 'base' && s.kind !== 'white') paintBg(); }, 1000);
  return ui;
}
