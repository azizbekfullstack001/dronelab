// Sxema laboratoriyasi: SVG muharriri — qismlarni joylash, sudrash, burish, simlarni tortish, kattalashtirish.
// Holatlar: bo'sh → (qismni sudrash | sim tortish | ko'rinishni surish | egilish nuqtasini sudrash)
import { safeSvg } from '../common/clean.js';
import { PARTS, ART_DEFS } from './parts.js';
import { rotPt, buildNetlist } from './engine.js';

const NS = 'http://www.w3.org/2000/svg';
const GRID = 10;
const snap = (v, g = GRID) => Math.round(v / g) * g;
export const WIRE_COLORS = ['#16a34a', '#2563eb', '#dc2626', '#111827', '#f59e0b', '#9333ea', '#0891b2', '#ea580c', '#f8fafc'];
const mk = (tag, attrs = {}, html) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (html != null) e.innerHTML = html; return e; };
const Z = { breadboard: 0, uno: 1 };

export function fillProps(c) {
  // sxema fayldan yoki xonadan kelishi mumkin: har qiymat qismning o'z ta'rifiga mos turda bo'lmasa, standarti olinadi
  const num = (v, d = 0) => Number.isFinite(+v) && v !== null && v !== '' ? +v : d, id = v => /^[\w-]{1,40}$/.test(String(v)), end = e => e && id(e.p) && /^[\w+~.#\-]{1,24}$/.test(String(e.n));
  c.parts = (Array.isArray(c.parts) ? c.parts : []).filter(p => p && Object.hasOwn(PARTS, p.type) && id(p.id));
  for (const p of c.parts) {
    p.x = num(p.x); p.y = num(p.y); p.rot = num(p.rot); const d = PARTS[p.type], df = d.propDefaults(), was = p.props && typeof p.props === 'object' ? p.props : {}, out = {};
    for (const [k, v] of Object.entries(was)) if (typeof v === 'number' && Number.isFinite(v) || typeof v === 'boolean') out[k] = v;
    for (const k in df) { const v = was[k], o = d.props?.[k]?.options; if (o) { const f = o.find(x => String(x[0]) === String(v)); out[k] = f ? f[0] : df[k]; } else if (typeof df[k] === 'number') out[k] = num(v, df[k]); else out[k] = typeof v === typeof df[k] ? (typeof v === 'string' ? v.replace(/[<>"'&]/g, '') : v) : df[k]; }
    p.props = out;
  }
  c.wires = (Array.isArray(c.wires) ? c.wires : []).filter(w => w && id(w.id) && end(w.a) && end(w.b));
  for (const w of c.wires) { if (!/^(#[0-9a-f]{3,8}|[a-z]{3,20})$/i.test(String(w.color))) w.color = '#22c55e'; if (w.pts) w.pts = (Array.isArray(w.pts) ? w.pts : []).filter(q => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).map(q => [+q[0], +q[1]]); }
  return c;
}

export class Editor {
  constructor(svg, hooks) {
    this.svg = svg; this.hooks = hooks;
    this.c = { parts: [], wires: [] };
    this.view = { x: 40, y: 40, k: 1.6 };
    this.sel = null;            // { kind: 'part'|'wire', id }
    this.undoStack = []; this.redoStack = [];
    this.locked = false;        // simulyatsiya paytida tahrirlash yopiq
    this.mode = 'move';         // 'move' — qismlarni surish, 'wire' — sim ulash (telefon uchun)
    this.touches = new Map(); this.pinch = null;
    this.uid = 1; this.colorIdx = 0;
    this.build();
    this.bind();
  }

  // ---------- SVG tuzilmasi ----------
  build() {
    this.svg.innerHTML = `<defs>
      <filter id="glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3"/></filter>
      <pattern id="mesh" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".7" fill="#555"/></pattern>
      <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10,0 L0,0 0,10" fill="none" stroke="rgba(47,122,85,.10)" stroke-width=".5"/></pattern>
      <pattern id="grid5" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#e8f0e9"/><path d="M50,0 L0,0 0,50" fill="none" stroke="rgba(47,122,85,.28)" stroke-width=".8"/></pattern>
      ${ART_DEFS}
    </defs>`;
    this.vg = mk('g'); this.svg.append(this.vg);
    this.vg.append(mk('rect', { x: -5000, y: -5000, width: 10000, height: 10000, fill: 'url(#grid5)' }), mk('rect', { x: -5000, y: -5000, width: 10000, height: 10000, fill: 'url(#grid)' }));
    this.gParts = mk('g'); this.gPlug = mk('g', { 'pointer-events': 'none' }); this.gWires = mk('g'); this.gOver = mk('g', { 'pointer-events': 'none' }); this.gHandles = mk('g');
    this.vg.append(this.gParts, this.gPlug, this.gWires, this.gOver, this.gHandles);
    this.applyView();
  }
  applyView() { this.vg.setAttribute('transform', `translate(${this.view.x} ${this.view.y}) scale(${this.view.k})`); }
  toWorld(e) { const r = this.svg.getBoundingClientRect(); return [(e.clientX - r.left - this.view.x) / this.view.k, (e.clientY - r.top - this.view.y) / this.view.k]; }
  part(id) { return this.c.parts.find(p => p.id === id); }
  pinPos(p, n) {
    const pin = PARTS[p.type].pinList(p).find(q => q.n === n); if (!pin) return null;
    const [x, y] = rotPt(pin.x, pin.y, p.rot || 0); return [p.x + x, p.y + y];
  }

  // ---------- ma'lumot ----------
  load(c, keepHistory) {
    this.c = JSON.parse(JSON.stringify(c)); fillProps(this.c);
    this.uid = 1 + Math.max(0, ...this.c.parts.map(p => +(String(p.id).match(/\d+$/) || [0])[0]), ...this.c.wires.map(w => +(String(w.id).match(/\d+$/) || [0])[0]));
    if (!keepHistory) { this.undoStack = []; this.redoStack = []; }
    this.sel = null; this.render(); this.hooks.onSelect(null);
  }
  snapshot() { return JSON.stringify(this.c); }
  commit(prev) { // prev: o'zgarishdan oldingi holat
    this.undoStack.push(prev); if (this.undoStack.length > 120) this.undoStack.shift();
    this.redoStack = []; this.hooks.onChange();
  }
  undo() { if (this.locked || !this.undoStack.length) return false; this.redoStack.push(this.snapshot()); this.restore(this.undoStack.pop()); return true; }
  redo() { if (this.locked || !this.redoStack.length) return false; this.undoStack.push(this.snapshot()); this.restore(this.redoStack.pop()); return true; }
  restore(s) { const sel = this.sel; this.c = fillProps(JSON.parse(s)); this.sel = sel && (sel.kind === 'part' ? this.part(sel.id) : this.c.wires.find(w => w.id === sel.id)) ? sel : null; this.render(); this.hooks.onSelect(this.sel); this.hooks.onChange(); }

  addPart(type, x, y) {
    if (this.locked) return null;
    const def = PARTS[type], prev = this.snapshot();
    const p = { id: type + this.uid++, type, x: snap(x), y: snap(y), rot: 0, props: def.propDefaults() };
    this.c.parts.push(p); this.render(); this.select({ kind: 'part', id: p.id }); this.commit(prev);
    const g = this.partEls[p.id]; if (g) { g.classList.add('pop'); setTimeout(() => g.classList.remove('pop'), 400); }
    return p;
  }
  deleteSel() {
    if (this.locked || !this.sel) return;
    const prev = this.snapshot();
    if (this.sel.kind === 'part') { const id = this.sel.id; this.c.parts = this.c.parts.filter(p => p.id !== id); this.c.wires = this.c.wires.filter(w => w.a.p !== id && w.b.p !== id); }
    else this.c.wires = this.c.wires.filter(w => w.id !== this.sel.id);
    this.sel = null; this.render(); this.hooks.onSelect(null); this.commit(prev);
  }
  rotateSel() {
    if (this.locked || !this.sel || this.sel.kind !== 'part') return;
    const prev = this.snapshot(), p = this.part(this.sel.id); p.rot = ((p.rot || 0) + 90) % 360;
    this.render(); this.commit(prev);
  }
  duplicateSel() {
    if (this.locked || !this.sel || this.sel.kind !== 'part') return;
    const p = this.part(this.sel.id); const n = this.addPart(p.type, p.x + 40, p.y + 40); n.rot = p.rot; n.props = { ...p.props }; this.render();
  }
  setProp(id, k, v, live) {
    const p = this.part(id); if (!p) return;
    const prev = this.snapshot(); p.props[k] = v;
    this.renderPart(p);
    if (!live) this.commit(prev); else this.hooks.onChange(true);
  }
  setWireColor(id, col) { const w = this.c.wires.find(x => x.id === id); if (!w) return; const prev = this.snapshot(); w.color = col; this.renderWires(); this.commit(prev); }
  clear() { if (this.locked) return; const prev = this.snapshot(); this.c = { parts: [], wires: [] }; this.sel = null; this.render(); this.hooks.onSelect(null); this.commit(prev); }

  select(s) { this.sel = s; this.renderSel(); this.hooks.onSelect(s); }

  // ---------- chizish ----------
  render() {
    this.gParts.innerHTML = '';
    const sorted = [...this.c.parts].sort((a, b) => (Z[a.type] ?? 5) - (Z[b.type] ?? 5));
    this.partEls = {};
    for (const p of sorted) {
      const g = mk('g', { class: 'part', 'data-id': p.id });
      this.gParts.append(g); this.partEls[p.id] = g; this.renderPart(p);
    }
    this.renderWires(); this.renderPlugs(); this.renderSel();
  }
  renderPart(p) {
    const g = this.partEls[p.id]; if (!g) return;
    const def = PARTS[p.type];
    g.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.rot || 0})`);
    const [x0, y0, x1, y1] = def.box;
    let pins = '';
    for (const q of def.pinList(p)) pins += `<rect class="pp${q.socket ? ' sock' : ''}" data-pin="${q.n}" x="${q.x - 4}" y="${q.y - 4}" width="8" height="8" rx="1.5"/>`;
    g.innerHTML = `<rect class="selbox" x="${x0 - 6}" y="${y0 - 6}" width="${x1 - x0 + 12}" height="${y1 - y0 + 12}" rx="6"/><g class="body">${safeSvg(def.body(p))}</g><g class="dyn">${def.dyn ? safeSvg(def.dyn(p, this.dynSt?.[p.id] || {})) : ''}</g><g class="pins">${safeSvg(pins)}</g>`;
    g.classList.toggle('sel', !!(this.sel && this.sel.kind === 'part' && this.sel.id === p.id));
  }
  // simulyatsiya holatiga ko'ra dinamik qatlam
  renderDyn(stMap) {
    this.dynSt = stMap;
    for (const p of this.c.parts) {
      const def = PARTS[p.type]; if (!def.dyn) continue;
      const g = this.partEls[p.id] && this.partEls[p.id].querySelector('.dyn');
      if (g) { const h = def.dyn(p, (stMap && stMap[p.id]) || {}); if (g._h !== h) { g.innerHTML = safeSvg(h); g._h = h; } }
    }
  }
  wirePts(w) {
    const pa = this.part(w.a.p), pb = this.part(w.b.p); if (!pa || !pb) return null;
    const a = this.pinPos(pa, w.a.n), b = this.pinPos(pb, w.b.n); if (!a || !b) return null;
    return [a, ...(w.pts || []), b];
  }
  renderWires() {
    this.gWires.innerHTML = '';
    for (const w of this.c.wires) {
      const pts = this.wirePts(w); if (!pts) continue;
      const d = 'M' + pts.map(p => p.join(',')).join(' L');
      const g = mk('g', { class: 'wire' + (w.id === this.newWire ? ' new' : ''), 'data-id': w.id });
      const sel = this.sel && this.sel.kind === 'wire' && this.sel.id === w.id;
      g.innerHTML = `<path class="w-hit" d="${d}"/><path d="${d}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${w.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${sel ? `<path d="${d}" fill="none" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="4 3"/>` : ''}<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="2.6" fill="${w.color}" stroke="#000" stroke-width=".6"/><circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="2.6" fill="${w.color}" stroke="#000" stroke-width=".6"/>`;
      this.gWires.append(g);
    }
    this.renderHandles();
  }
  renderHandles() {
    this.gHandles.innerHTML = '';
    if (!this.sel || this.sel.kind !== 'wire' || this.locked) return;
    const w = this.c.wires.find(x => x.id === this.sel.id); if (!w) return;
    (w.pts || []).forEach((p, i) => this.gHandles.append(mk('circle', { class: 'bend', 'data-i': i, cx: p[0], cy: p[1], r: 4 })));
  }
  // breadboard/Arduino uyasiga tushgan oyoqlar — yashil belgi
  renderPlugs() {
    this.nl = buildNetlist(this.c, PARTS);
    let s = '';
    for (const [k, sk] of this.nl.plugged) { const r = this.nl.pins[this.nl.index.get(k)]; s += `<rect x="${r.x - 3}" y="${r.y - 3}" width="6" height="6" rx="1" fill="none" stroke="#22c55e" stroke-width="1.4"/>`; }
    this.gPlug.innerHTML = s;
  }
  renderSel() {
    for (const [id, g] of Object.entries(this.partEls || {})) g.classList.toggle('sel', !!(this.sel && this.sel.kind === 'part' && this.sel.id === id));
    this.renderWires();
  }
  // breadboard teshigi ustida: u bilan ulangan barcha teshiklarni ko'rsatish
  highlightNet(key) {
    this.gOver.innerHTML = '';
    if (!key || !this.nl) return;
    const i = this.nl.index.get(key); if (i == null) return;
    const net = this.nl.net[i];
    let s = '';
    for (const j of this.nl.netPins[net]) { const r = this.nl.pins[j]; s += `<rect x="${r.x - 3.5}" y="${r.y - 3.5}" width="7" height="7" rx="1.5" fill="rgba(34,197,94,.55)" stroke="#16a34a" stroke-width=".8"/>`; }
    this.gOver.innerHTML = s;
  }
  // sxemaning hammasi ko'rinadigan qilib moslash
  fit() {
    if (!this.c.parts.length) { this.view = { x: 60, y: 60, k: 1.6 }; this.applyView(); return; }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of this.c.parts) {
      const [a, b, c, d] = PARTS[p.type].box;
      for (const [x, y] of [[a, b], [c, b], [a, d], [c, d]]) { const [rx, ry] = rotPt(x, y, p.rot || 0); x0 = Math.min(x0, p.x + rx); y0 = Math.min(y0, p.y + ry); x1 = Math.max(x1, p.x + rx); y1 = Math.max(y1, p.y + ry); }
    }
    for (const w of this.c.wires) for (const [x, y] of (w.pts || [])) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const r = this.svg.getBoundingClientRect(), pad = 40;
    const k = Math.min(3, Math.max(0.4, Math.min((r.width - pad * 2) / (x1 - x0), (r.height - pad * 2) / (y1 - y0))));
    this.view = { k, x: (r.width - (x1 - x0) * k) / 2 - x0 * k, y: (r.height - (y1 - y0) * k) / 2 - y0 * k };
    this.applyView();
  }
  zoom(f, cx, cy) {
    const r = this.svg.getBoundingClientRect();
    if (cx == null) { cx = r.width / 2; cy = r.height / 2; }
    const k = Math.max(0.3, Math.min(5, this.view.k * f)); const s = k / this.view.k;
    this.view.x = cx - (cx - this.view.x) * s; this.view.y = cy - (cy - this.view.y) * s; this.view.k = k; this.applyView();
  }

  // ---------- sichqoncha ----------
  hit(e) {
    // sichqoncha «ushlangan» paytda e.target har doim svg bo'ladi — shuning uchun nuqta bo'yicha aniqlaymiz
    const t = (e.type === 'pointermove' || e.type === 'pointerup') ? (document.elementFromPoint(e.clientX, e.clientY) || e.target) : e.target;
    const pp = t.closest && t.closest('.pp'), partG = t.closest && t.closest('.part'), wireG = t.closest && t.closest('.wire'), bend = t.closest && t.closest('.bend');
    return { pp, pin: pp && { p: partG.dataset.id, n: pp.dataset.pin }, part: partG && partG.dataset.id, wire: wireG && wireG.dataset.id, bend: bend && +bend.dataset.i };
  }
  bind() {
    const S = this.svg;
    S.addEventListener('pointerdown', e => this.down(e));
    S.addEventListener('pointermove', e => this.move(e));
    S.addEventListener('pointerup', e => this.up(e));
    S.addEventListener('pointercancel', e => this.up(e));
    S.addEventListener('pointerleave', () => { this.hooks.onHover(null); this.highlightNet(null); });
    S.addEventListener('dblclick', e => this.dbl(e));
    S.addEventListener('wheel', e => {
      e.preventDefault();
      const h = this.hit(e);
      if (this.locked && h.part && this.hooks.onWheelPart && this.hooks.onWheelPart(h.part, e.deltaY)) return;
      const r = S.getBoundingClientRect(); this.zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    S.addEventListener('contextmenu', e => { e.preventDefault(); if (this.wiring) this.cancelWire(); });
  }
  // ---- ko'p barmoqli ishoralar (telefon): ikki barmoq — kattalashtirish va surish ----
  abortSingle() {
    if (this.drag) { const d = this.drag; this.drag = null; for (const { q, ox, oy } of d.group) { q.x = ox; q.y = oy; this.renderPart(q); } for (const { w, pts } of d.wires) w.pts = pts; this.renderWires(); this.partEls[d.id] && this.partEls[d.id].classList.remove('dragging'); }
    this.pan = null; this.bendDrag = null; this.pressed = null; if (this.wiring && this.wiring.startClient) this.cancelWire();
  }
  startPinch() {
    const pts = [...this.touches.values()], r = this.svg.getBoundingClientRect();
    this.pinch = { d0: Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]) || 1, cx: (pts[0][0] + pts[1][0]) / 2 - r.left, cy: (pts[0][1] + pts[1][1]) / 2 - r.top, v0: { ...this.view } };
  }
  movePinch() {
    const pts = [...this.touches.values()]; if (pts.length < 2 || !this.pinch) return; const r = this.svg.getBoundingClientRect(), P = this.pinch;
    const d = Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]) || 1, cx = (pts[0][0] + pts[1][0]) / 2 - r.left, cy = (pts[0][1] + pts[1][1]) / 2 - r.top;
    const k = Math.max(0.3, Math.min(5, P.v0.k * d / P.d0)), s = k / P.v0.k;
    this.view.k = k; this.view.x = cx - (P.cx - P.v0.x) * s; this.view.y = cy - (P.cy - P.v0.y) * s; this.applyView();
  }
  down(e) {
    if (e.pointerType === 'touch') {
      this.touches.set(e.pointerId, [e.clientX, e.clientY]);
      if (this.touches.size === 2) { this.abortSingle(); this.startPinch(); S_capture(this.svg, e); return; }
      if (this.touches.size > 2) return;
    }
    if (e.button === 1 || (e.button === 0 && this.spaceDown)) { this.pan = { x: e.clientX, y: e.clientY, vx: this.view.x, vy: this.view.y, moved: true }; S_capture(this.svg, e); return; }
    if (e.button !== 0) return;
    const h = this.hit(e), [wx, wy] = this.toWorld(e), touch = e.pointerType === 'touch';
    if (this.mode === 'wire' && !this.locked) {          // sim ulash rejimi: barmoq qalinligiga mos kattaroq pin qidiruvi
      if (!h.pin) { const q = this.nearestPin(wx, wy, 24 / this.view.k); if (q) { h.pin = q; } }
      if (!this.wiring && !h.pin) { h.part = null; h.wire = null; h.bend = null; }
    }
    this.downAt = [e.clientX, e.clientY];
    if (this.locked) {
      if (h.part && this.hooks.onPartPress) this.hooks.onPartPress(h.part, true, wx, wy);
      if (h.part) this.select({ kind: 'part', id: h.part }); else if (!h.wire) this.pan = { x: e.clientX, y: e.clientY, vx: this.view.x, vy: this.view.y };
      this.pressed = h.part; S_capture(this.svg, e); return;
    }
    if (this.wiring) {
      if (!h.pin) h.pin = this.nearestPin(wx, wy, touch ? 24 / this.view.k : 6);
      if (h.pin && !(h.pin.p === this.wiring.a.p && h.pin.n === this.wiring.a.n)) this.finishWire(h.pin);
      else if (!h.pin) { this.wiring.pts.push([snap(wx, 5), snap(wy, 5)]); this.drawRubber(wx, wy); }
      return;
    }
    if (h.bend != null && this.sel && this.sel.kind === 'wire') { this.bendDrag = { i: h.bend, prev: this.snapshot() }; S_capture(this.svg, e); return; }
    if (h.pin) { this.wiring = { a: h.pin, pts: [], startClient: [e.clientX, e.clientY] }; this.select(null); this.drawRubber(wx, wy); S_capture(this.svg, e); return; }
    if (h.wire) { this.select({ kind: 'wire', id: h.wire }); return; }
    if (h.part) {
      const p = this.part(h.part);
      if (touch && this.mode !== 'wire' && (p.type === 'uno' || p.type === 'nano' || p.type === 'breadboard') && !(this.sel && this.sel.kind === 'part' && this.sel.id === p.id)) {
        this.select({ kind: 'part', id: p.id }); this.pan = { x: e.clientX, y: e.clientY, vx: this.view.x, vy: this.view.y, keepSel: true }; S_capture(this.svg, e); return;   // katta plata: avval tanlanadi, barmoq bilan surilsa — ekran suriladi
      }
      this.select({ kind: 'part', id: p.id });
      // breadboardga qadalgan qismlar u bilan birga ko'chadi
      const carried = new Set([p.id]);
      if (this.nl) for (const [k, sk] of this.nl.plugged) if (sk.startsWith(p.id + ':')) carried.add(k.split(':')[0]);
      const group = [...carried].map(id => { const q = this.part(id); return { q, ox: q.x, oy: q.y }; });
      this.drag = { id: p.id, dx: wx - p.x, dy: wy - p.y, prev: this.snapshot(), moved: false, group, wires: this.c.wires.filter(w => carried.has(w.a.p) && carried.has(w.b.p)).map(w => ({ w, pts: (w.pts || []).map(q => [...q]) })), ox: p.x, oy: p.y };
      this.partEls[p.id].classList.add('dragging');
      S_capture(this.svg, e); return;
    }
    this.pan = { x: e.clientX, y: e.clientY, vx: this.view.x, vy: this.view.y }; S_capture(this.svg, e);
  }
  move(e) {
    if (e.pointerType === 'touch' && this.touches.has(e.pointerId)) { this.touches.set(e.pointerId, [e.clientX, e.clientY]); if (this.pinch) { this.movePinch(); return; } }
    const [wx, wy] = this.toWorld(e);
    if (this.locked && this.pressed && this.hooks.onPartDrag) { this.hooks.onPartDrag(this.pressed, wx, wy, e); return; }
    if (this.pan) { this.view.x = this.pan.vx + e.clientX - this.pan.x; this.view.y = this.pan.vy + e.clientY - this.pan.y; if (Math.hypot(e.clientX - this.pan.x, e.clientY - this.pan.y) > 3) this.pan.moved = true; this.applyView(); return; }
    if (this.drag) {
      const p = this.part(this.drag.id), nx = snap(wx - this.drag.dx), ny = snap(wy - this.drag.dy);
      if (nx !== p.x || ny !== p.y) {
        this.drag.moved = true;
        const ddx = nx - this.drag.ox, ddy = ny - this.drag.oy;
        for (const { q, ox, oy } of this.drag.group) { q.x = ox + ddx; q.y = oy + ddy; this.renderPart(q); }
        // ikki uchi ham ko'chayotgan qismlarda bo'lgan simlarning egilish nuqtalari ham suriladi
        for (const { w, pts } of this.drag.wires) w.pts = pts.map(([x, y]) => [x + ddx, y + ddy]);
        this.renderWires();
      }
      return;
    }
    if (this.bendDrag) { const w = this.c.wires.find(x => x.id === this.sel.id); w.pts[this.bendDrag.i] = [snap(wx, 5), snap(wy, 5)]; this.renderWires(); return; }
    if (this.wiring) this.drawRubber(wx, wy);
    const h = this.hit(e);
    if (h.pin) {
      const key = h.pin.p + ':' + h.pin.n;
      if (key !== this.hoverKey) { this.hoverKey = key; this.highlightNet(key); }
      this.hooks.onHover({ pin: h.pin, key, x: e.clientX, y: e.clientY });
    } else { if (this.hoverKey) { this.hoverKey = null; this.highlightNet(null); } this.hooks.onHover(h.part ? { part: h.part, x: e.clientX, y: e.clientY } : h.wire ? { wire: h.wire, x: e.clientX, y: e.clientY } : null); }
  }
  up(e) {
    if (e.pointerType === 'touch') { this.touches.delete(e.pointerId); if (this.pinch) { if (this.touches.size < 2) this.pinch = null; return; } }
    if (this.pressed && this.hooks.onPartPress) { const [wx, wy] = this.toWorld(e); this.hooks.onPartPress(this.pressed, false, wx, wy); }
    this.pressed = null;
    if (this.pan) { if (!this.pan.moved && !this.locked && !this.pan.keepSel) this.select(null); this.pan = null; return; }
    if (this.drag) {
      const d = this.drag; this.drag = null; this.partEls[d.id] && this.partEls[d.id].classList.remove('dragging');
      if (d.moved) { this.renderPlugs(); this.commit(d.prev); this.hooks.onPlug && this.hooks.onPlug(); }
      return;
    }
    if (this.bendDrag) { this.commit(this.bendDrag.prev); this.bendDrag = null; return; }
    if (this.wiring && this.wiring.startClient) {
      const moved = Math.hypot(e.clientX - this.wiring.startClient[0], e.clientY - this.wiring.startClient[1]) > 6;
      this.wiring.startClient = null;
      const h = this.hit(e); if (!h.pin) { const [wx, wy] = this.toWorld(e); h.pin = this.nearestPin(wx, wy, e.pointerType === 'touch' ? 24 / this.view.k : 6); }
      if (moved && h.pin && !(h.pin.p === this.wiring.a.p && h.pin.n === this.wiring.a.n)) this.finishWire(h.pin);
    }
  }
  dbl(e) {
    if (this.locked) return;
    const h = this.hit(e), [wx, wy] = this.toWorld(e);
    if (h.bend != null && this.sel && this.sel.kind === 'wire') { const w = this.c.wires.find(x => x.id === this.sel.id), prev = this.snapshot(); w.pts.splice(h.bend, 1); this.renderWires(); this.commit(prev); return; }
    if (h.wire) {
      const w = this.c.wires.find(x => x.id === h.wire), pts = this.wirePts(w), prev = this.snapshot();
      let best = 0, bd = 1e9;
      for (let i = 0; i < pts.length - 1; i++) { const d = segDist(wx, wy, pts[i], pts[i + 1]); if (d < bd) { bd = d; best = i; } }
      w.pts = w.pts || []; w.pts.splice(best, 0, [snap(wx, 5), snap(wy, 5)]);
      this.select({ kind: 'wire', id: w.id }); this.commit(prev);
    }
  }
  drawRubber(wx, wy) {
    const W = this.wiring, p = this.part(W.a.p), a = this.pinPos(p, W.a.n);
    const t = this.nearestPin(wx, wy), tp = t && this.pinPos(this.part(t.p), t.n);
    const pts = [a, ...W.pts, tp || [wx, wy]];
    this.gOver.innerHTML = (tp ? `<circle cx="${tp[0]}" cy="${tp[1]}" r="5" fill="none" stroke="#22c55e" stroke-width="2"/>` : '') + `<path d="M${pts.map(q => q.join(',')).join(' L')}" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-dasharray="5 4" stroke-linecap="round"/><circle cx="${a[0]}" cy="${a[1]}" r="4" fill="#38bdf8"/>`;
  }
  finishWire(b) {
    const W = this.wiring; this.wiring = null; this.gOver.innerHTML = '';
    if (this.c.wires.some(w => (w.a.p === W.a.p && w.a.n === W.a.n && w.b.p === b.p && w.b.n === b.n) || (w.b.p === W.a.p && w.b.n === W.a.n && w.a.p === b.p && w.a.n === b.n))) return;
    const prev = this.snapshot();
    const w = { id: 'w' + this.uid++, a: W.a, b, pts: W.pts, color: this.autoColor(W.a, b) };
    this.c.wires.push(w); this.newWire = w.id; setTimeout(() => { this.newWire = null; }, 500); this.renderWires(); this.renderPlugs(); this.select({ kind: 'wire', id: w.id }); this.commit(prev);
    this.hooks.onWire && this.hooks.onWire(w);
  }
  // qism korpusi teshikni yopib qo'ygan bo'lsa ham — eng yaqin pinni topish (sim uchini «magnit» qilib tortadi)
  nearestPin(wx, wy, r = 6) {
    if (!this.nl) return null;
    let best = null, bd = r;
    for (const q of this.nl.pins) { const d = Math.hypot(q.x - wx, q.y - wy); if (d < bd) { bd = d; best = q; } }
    return best && { p: best.part.id, n: best.name };
  }
  cancelWire() { this.wiring = null; this.gOver.innerHTML = ''; }
  autoColor(a, b) {
    const t = n => /GND|^N$|^K$|COM$|^tm|^bm/.test(n) ? 'g' : /5V|VCC|^P$|^V$|VS|^tp|^bp|VIN/.test(n) ? 'p' : '';
    const k = t(a.n) || t(b.n);
    if (k === 'g') return '#111827';
    if (k === 'p') return '#dc2626';
    const pal = ['#16a34a', '#2563eb', '#f59e0b', '#9333ea', '#0891b2', '#ea580c'];
    return pal[this.colorIdx++ % pal.length];
  }
  key(e) {
    if (e.target.closest('input, textarea, select')) return false;
    const k = e.key.toLowerCase();
    if (k === 'escape') { if (this.wiring) this.cancelWire(); else this.select(null); return true; }
    if (k === 'delete' || k === 'backspace') { this.deleteSel(); return true; }
    if (k === 'r' && !e.ctrlKey) { this.rotateSel(); return true; }
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.shiftKey ? this.redo() : this.undo(); return true; }
    if ((e.ctrlKey || e.metaKey) && k === 'y') { this.redo(); return true; }
    if ((e.ctrlKey || e.metaKey) && k === 'd') { this.duplicateSel(); return true; }
    if (k === 'f' && !e.ctrlKey) { this.fit(); return true; }
    return false;
  }
}
function S_capture(svg, e) { try { svg.setPointerCapture(e.pointerId); } catch {} }
function segDist(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}
