// Chizish qatlami: chiziq, to'rtburchak, aylana, ellips, qalam (erkin chiziq), matn.
// Tanlash, ko'chirish, 8 ta tutqich bilan o'lchamni o'zgartirish, rang/qalinlik/shaffoflik paneli, nusxa, oldinga/orqaga.
const NS = 'http://www.w3.org/2000/svg';
const S = (tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) if (v != null) e.setAttribute(k, v); return e; };
const H = (tag, a = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(a)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v); } kids.flat().forEach(k => k != null && e.append(k)); return e; };
export const DRAW_TOOLS = ['line', 'rect', 'circle', 'ellipse', 'free', 'text'];
const SWATCH = ['#ffffff', '#fef08a', '#bbf7d0', '#bfdbfe', '#fbcfe8', '#fed7aa', '#e5e7eb', '#111827', '#ef4444', '#f59e0b', '#22c55e', '#0ea5e9', '#2563eb', '#7c3aed'];
const BOX = ['rect', 'ellipse', 'circle', 'free'];
const HANDLES = { nw: [0, 0], n: [.5, 0], ne: [1, 0], e: [1, .5], se: [1, 1], s: [.5, 1], sw: [0, 1], w: [0, .5] };
const clone = o => JSON.parse(JSON.stringify(o));

export class Drawing {
  constructor(o) {
    Object.assign(this, o); // layer, host, pt(e), zoom(), tool(), done(), changed()
    this.items = []; this.sel = null; this.picked = new Set(); // picked — guruh tanlovi (belgilash, nusxa, kesish)
    this.style = { fill: '#bfdbfe', fillOn: true, op: 0.55, stroke: '#1d4ed8', sw: 2, dash: false, color: '#111827', size: 18, bold: false, arrow: false, r: 6 };
    this.panel = H('div', { class: 'draw-props' }); this.panel.style.display = 'none'; this.host.append(this.panel);
  }
  // ---- saqlash ----
  toJSON() { return clone(this.items); }
  load(arr) {
    this.items = (arr || []).map(a => a.k === 'note' ? { k: 'text', x: a.x, y: a.y, text: a.text, size: 14, color: '#111827' }
      : a.k === 'ell' ? { k: 'ellipse', x: a.x, y: a.y, w: a.w, h: a.h, fill: a.c || '#bfdbfe', fillOn: true, op: 1, stroke: '#334155', sw: 1 }
      : a.k === 'rect' && a.c ? { k: 'rect', x: a.x, y: a.y, w: a.w, h: a.h, fill: a.c, fillOn: true, op: 1, stroke: '#334155', sw: 1, r: 0 } : a);
    this.select(null);
  }
  clear() { this.items = []; this.picked.clear(); this.select(null); }
  pick(list) { this.picked = new Set(list); this.render(); }
  // ---- chizish ----
  render() {
    const L = this.layer; L.innerHTML = '';
    const z = this.zoom();
    this.items.forEach((a, i) => {
      const g = S('g', { class: 'ann' + (i === this.sel ? ' sel' : '') + (this.picked.has(a) ? ' picked' : '') });
      g.append(this.shape(a));
      g.addEventListener('pointerdown', e => this.itemDown(e, i));
      g.addEventListener('dblclick', e => { if (a.k === 'text') { e.stopPropagation(); this.editText(i); } });
      L.append(g);
    });
    for (const p of this.picked) { if (!this.items.includes(p)) { this.picked.delete(p); continue; } const b = this.bbox(p); L.append(S('rect', { x: b.x - 4 / z, y: b.y - 4 / z, width: b.w + 8 / z, height: b.h + 8 / z, class: 'ann-pick', 'stroke-width': 1.4 / z, 'stroke-dasharray': `${5 / z} ${3 / z}` })); }
    const a = this.items[this.sel]; if (!a) return;
    // tanlov ramkasi va tutqichlar (ekranda doimiy o'lcham)
    const hs = 7 / z, g = S('g', { class: 'ann-ui' });
    const bb = this.bbox(a);
    g.append(S('rect', { x: bb.x - 3 / z, y: bb.y - 3 / z, width: bb.w + 6 / z, height: bb.h + 6 / z, class: 'ann-box', 'stroke-width': 1 / z, 'stroke-dasharray': `${4 / z} ${3 / z}` }));
    const handle = (id, x, y) => { const h = S('rect', { x: x - hs / 2, y: y - hs / 2, width: hs, height: hs, class: 'ann-h h-' + id, 'stroke-width': 1 / z }); h.addEventListener('pointerdown', e => this.resizeDown(e, id)); g.append(h); };
    if (a.k === 'line') { handle('p1', a.x, a.y); handle('p2', a.x + a.w, a.y + a.h); }
    else if (a.k === 'text') handle('se', bb.x + bb.w, bb.y + bb.h);
    else for (const [id, [u, v]] of Object.entries(HANDLES)) handle(id, a.x + a.w * u, a.y + a.h * v);
    L.append(g);
  }
  shape(a) {
    const fill = a.fillOn === false ? 'none' : a.fill, common = { stroke: a.sw > 0 ? a.stroke : 'none', 'stroke-width': a.sw, 'fill-opacity': a.op, 'stroke-dasharray': a.dash ? `${a.sw * 3} ${a.sw * 2}` : null, 'vector-effect': 'non-scaling-stroke' };
    if (a.k === 'rect') return S('rect', { x: a.x, y: a.y, width: a.w, height: a.h, rx: a.r || 0, fill, ...common });
    if (a.k === 'ellipse' || a.k === 'circle') return S('ellipse', { cx: a.x + a.w / 2, cy: a.y + a.h / 2, rx: a.w / 2, ry: a.h / 2, fill, ...common });
    if (a.k === 'line') {
      const g = S('g'); g.append(S('line', { x1: a.x, y1: a.y, x2: a.x + a.w, y2: a.y + a.h, ...common, 'stroke-linecap': 'round' }), S('line', { x1: a.x, y1: a.y, x2: a.x + a.w, y2: a.y + a.h, stroke: 'transparent', 'stroke-width': 12 }));
      if (a.arrow) { const an = Math.atan2(a.h, a.w), L = 8 + a.sw * 2, ex = a.x + a.w, ey = a.y + a.h; g.append(S('path', { d: `M${ex},${ey}L${ex - L * Math.cos(an - .45)},${ey - L * Math.sin(an - .45)}L${ex - L * Math.cos(an + .45)},${ey - L * Math.sin(an + .45)}z`, fill: a.stroke })); }
      return g;
    }
    if (a.k === 'free') {
      const d = a.pts.map(([u, v], j) => `${j ? 'L' : 'M'}${(a.x + u * a.w).toFixed(1)},${(a.y + v * a.h).toFixed(1)}`).join('');
      const g = S('g'); g.append(S('path', { d, fill: 'none', ...common, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), S('path', { d, fill: 'none', stroke: 'transparent', 'stroke-width': 12 })); return g;
    }
    // matn
    const t = S('text', { x: a.x, y: a.y, fill: a.color, 'font-size': a.size, 'font-weight': a.bold ? 700 : 400, class: 'ann-text', 'dominant-baseline': 'hanging' });
    String(a.text).split('\n').forEach((s, j) => { const sp = S('tspan', { x: a.x, dy: j ? a.size * 1.25 : 0 }); sp.textContent = s || ' '; t.append(sp); });
    return t;
  }
  bbox(a) {
    if (a.k === 'text') { const n = this.layer.querySelectorAll('.ann')[this.items.indexOf(a)]; const b = n && n.getBBox ? n.getBBox() : { x: a.x, y: a.y, width: 60, height: a.size }; return { x: b.x, y: b.y, w: b.width, h: b.height }; }
    return { x: Math.min(a.x, a.x + a.w), y: Math.min(a.y, a.y + a.h), w: Math.abs(a.w), h: Math.abs(a.h) };
  }
  // ---- yaratish ----
  down(e, tool) {
    if (!DRAW_TOOLS.includes(tool)) return false;
    e.preventDefault(); const p = this.pt(e), st = this.style;
    if (tool === 'text') {
      const t = prompt("Matn kiriting (keyin panelda tahrirlash va ko'p qatorli qilish mumkin):", '');
      if (t) { this.items.push({ k: 'text', x: p.x, y: p.y, text: t, size: st.size, color: st.color, bold: st.bold }); this.select(this.items.length - 1); this.changed(); }
      this.done(); return true;
    }
    const base = { stroke: st.stroke, sw: st.sw, dash: st.dash, op: st.op, fill: st.fill, fillOn: st.fillOn };
    const a = tool === 'line' ? { k: 'line', x: p.x, y: p.y, w: 0, h: 0, ...base, arrow: st.arrow }
      : tool === 'free' ? { k: 'free', x: p.x, y: p.y, w: 0, h: 0, ...base, raw: [[p.x, p.y]] }
      : { k: tool, x: p.x, y: p.y, w: 0, h: 0, ...base, r: tool === 'rect' ? st.r : undefined };
    this.items.push(a); this.sel = this.items.length - 1;
    const mv = ev => {
      const q = this.pt(ev);
      if (a.k === 'free') { a.raw.push([q.x, q.y]); const xs = a.raw.map(r => r[0]), ys = a.raw.map(r => r[1]); a.x = Math.min(...xs); a.y = Math.min(...ys); a.w = Math.max(1, Math.max(...xs) - a.x); a.h = Math.max(1, Math.max(...ys) - a.y); a.pts = a.raw.map(([x, y]) => [(x - a.x) / a.w, (y - a.y) / a.h]); }
      else if (a.k === 'line') { a.w = q.x - p.x; a.h = q.y - p.y; if (ev.shiftKey) { if (Math.abs(a.w) > Math.abs(a.h)) a.h = 0; else a.w = 0; } }
      else { let w = q.x - p.x, h = q.y - p.y; if (a.k === 'circle' || ev.shiftKey) { const m = Math.max(Math.abs(w), Math.abs(h)); w = Math.sign(w || 1) * m; h = Math.sign(h || 1) * m; } a.x = Math.min(p.x, p.x + w); a.y = Math.min(p.y, p.y + h); a.w = Math.abs(w); a.h = Math.abs(h); }
      this.render();
    };
    const up = () => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      delete a.raw;
      if ((a.k === 'line' ? Math.hypot(a.w, a.h) : Math.max(a.w, a.h)) < 4 || (a.k === 'free' && !a.pts)) { this.items.pop(); this.select(null); }
      else { this.select(this.items.length - 1); this.changed(); }
      this.done();
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    this.render(); return true;
  }
  // ---- tanlash va ko'chirish ----
  itemDown(e, i) {
    const t = this.tool();
    if (t === 'delete') { e.stopPropagation(); this.items.splice(i, 1); this.select(null); this.changed(); return; }
    if (t !== 'select') return;
    e.stopPropagation(); const it = this.items[i];
    if (e.shiftKey || e.ctrlKey || e.metaKey) { if (this.picked.has(it)) this.picked.delete(it); else this.picked.add(it); this.select(null); this.onPick && this.onPick(); return; }
    if (this.picked.has(it) && this.groupDrag && this.groupDrag(e)) return;
    this.picked.clear(); this.onPick && this.onPick(true); this.select(i);
    const a = this.items[i], x0 = e.clientX, y0 = e.clientY, ax = a.x, ay = a.y, z = this.zoom();
    const mv = ev => { a.x = ax + (ev.clientX - x0) / z; a.y = ay + (ev.clientY - y0) / z; this.render(); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); this.changed(); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  resizeDown(e, id) {
    e.stopPropagation(); e.preventDefault();
    const a = this.items[this.sel], o = clone(a), z = this.zoom(), x0 = e.clientX, y0 = e.clientY;
    const mv = ev => {
      const dx = (ev.clientX - x0) / z, dy = (ev.clientY - y0) / z;
      if (a.k === 'line') { if (id === 'p1') { a.x = o.x + dx; a.y = o.y + dy; a.w = o.w - dx; a.h = o.h - dy; } else { a.w = o.w + dx; a.h = o.h + dy; } }
      else if (a.k === 'text') { const bb = this.bboxCache || (this.bboxCache = this.bbox(o)); a.size = Math.max(8, Math.round(o.size * (bb.h + dy) / bb.h)); }
      else {
        let x1 = o.x, y1 = o.y, x2 = o.x + o.w, y2 = o.y + o.h;
        if (id.includes('w')) x1 += dx; if (id.includes('e')) x2 += dx; if (id.includes('n')) y1 += dy; if (id.includes('s')) y2 += dy;
        if (a.k === 'circle' || ev.shiftKey) { const m = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); if (id.includes('w')) x1 = x2 - m; else x2 = x1 + m; if (id.includes('n')) y1 = y2 - m; else y2 = y1 + m; }
        a.x = Math.min(x1, x2); a.y = Math.min(y1, y2); a.w = Math.max(4, Math.abs(x2 - x1)); a.h = Math.max(4, Math.abs(y2 - y1));
      }
      this.render();
    };
    const up = () => { this.bboxCache = null; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); this.renderPanel(); this.changed(); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  select(i) { this.sel = i == null || !this.items[i] ? null : i; this.render(); this.renderPanel(); }
  remove() { if (this.sel == null) return false; this.items.splice(this.sel, 1); this.select(null); this.changed(); return true; }
  editText(i) { const a = this.items[i]; const t = prompt('Matn:', a.text); if (t != null) { a.text = t; this.render(); this.renderPanel(); this.changed(); } }
  // ---- xususiyatlar paneli ----
  renderPanel() {
    const P = this.panel, a = this.items[this.sel];
    if (!a) { P.style.display = 'none'; return; }
    P.innerHTML = ''; P.style.display = 'flex';
    const set = (k, v, re = true) => { a[k] = v; if (k in this.style) this.style[k] = v; this.render(); if (re) this.renderPanel(); this.changed(); };
    const color = (k, title) => { const c = H('input', { type: 'color', value: a[k], title }); c.oninput = () => set(k, c.value, false); c.onchange = () => this.renderPanel(); return c; };
    const num = (k, min, max, step, title, w = 54) => { const n = H('input', { type: 'number', min, max, step, value: a[k] ?? 0, title, style: `width:${w}px` }); n.oninput = () => set(k, +n.value, false); return n; };
    const grp = (label, ...kids) => H('label', { class: 'dp-g' }, H('span', {}, label), ...kids);
    const sw = k => H('div', { class: 'dp-sw' }, ...SWATCH.map(c => H('button', { title: c, style: `background:${c}`, onclick: () => set(k, c) })));
    const NAME = { rect: "To'rtburchak", ellipse: 'Ellips', circle: 'Aylana', line: 'Chiziq', free: 'Qalam', text: 'Matn' };
    P.append(H('b', { class: 'dp-t' }, NAME[a.k]));
    if (a.k === 'text') {
      const ta = H('textarea', { rows: 2, class: 'dp-text' }); ta.value = a.text; ta.oninput = () => set('text', ta.value, false);
      P.append(ta, grp('Rang', color('color', 'Matn rangi')), sw('color'), grp("O'lcham", num('size', 8, 96, 1, "Shrift o'lchami")),
        H('button', { class: 'dp-b' + (a.bold ? ' on' : ''), title: 'Qalin', onclick: () => set('bold', !a.bold) }, H('b', {}, 'B')));
    } else {
      if (a.k !== 'line' && a.k !== 'free') {
        const fo = H('input', { type: 'checkbox', title: "Ichini bo'yash" }); fo.checked = a.fillOn !== false; fo.onchange = () => set('fillOn', fo.checked);
        const op = H('input', { type: 'range', min: 0.05, max: 1, step: 0.05, value: a.op ?? 1, title: 'Shaffoflik', style: 'width:70px' }); op.oninput = () => set('op', +op.value, false);
        P.append(grp("Bo'yoq", fo, color('fill', "Ichki rang")), sw('fill'), grp('Shaffoflik', op));
      }
      const ds = H('input', { type: 'checkbox', title: 'Uzuq chiziq' }); ds.checked = !!a.dash; ds.onchange = () => set('dash', ds.checked);
      P.append(grp('Chegara', color('stroke', 'Chiziq rangi'), num('sw', 0, 16, 1, 'Qalinlik', 46)), grp('Uzuq', ds));
      if (a.k === 'line') { const ar = H('input', { type: 'checkbox' }); ar.checked = !!a.arrow; ar.onchange = () => set('arrow', ar.checked); P.append(grp('Strelka', ar)); }
      if (a.k === 'rect') P.append(grp('Burchak', num('r', 0, 60, 1, 'Burchak radiusi', 46)));
      if (a.k !== 'line' && a.k !== 'text') P.append(grp('O\'lcham', num('w', 4, 4000, 1, 'Eni', 58), H('span', {}, '×'), num('h', 4, 4000, 1, "Bo'yi", 58)));
    }
    const act = (t, title, f) => H('button', { class: 'dp-b', title, onclick: f }, t);
    P.append(H('span', { class: 'dp-sep' }),
      act('⬆', 'Oldinga olib chiqish', () => { const [x] = this.items.splice(this.sel, 1); this.items.push(x); this.select(this.items.length - 1); this.changed(); }),
      act('⬇', 'Orqaga surish', () => { const [x] = this.items.splice(this.sel, 1); this.items.unshift(x); this.select(0); this.changed(); }),
      act('⧉', 'Nusxa olish', () => { const c = clone(a); c.x += 20; c.y += 20; this.items.push(c); this.select(this.items.length - 1); this.changed(); }),
      act('', "O'chirish (Del)", () => this.remove()),
      act('✕', 'Tanlovni bekor qilish (Esc)', () => this.select(null)));
  }
}
