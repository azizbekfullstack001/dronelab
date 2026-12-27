// Doska va ekranlarga chizish yadrosi (DOM va 3D siz): obyektlar, ularni chizish, tekshirish, tanlash, qo'lda chizilganni shaklga aylantirish.
// Koordinata: ekran eni doim 1600 birlik, balandligi nisbatga qarab. Obyekt: { i: id, z: tartib, t: tur, c: rang, w: qalinlik (matnda — harf o'lchami), p: [x, y, ...], f: to'ldirilgan, s: matn yoki qurilma turi }
export const BW = 1600;
export const STROKES = ['pen', 'hl', 'er'], BOXES = ['rect', 'ell', 'tri', 'rtri', 'dia', 'hex', 'star', 'cube', 'cyl', 'dev'], LINES = ['line', 'arrow', 'arrow2'];
export const DEVS = ['pc', 'switch', 'router', 'server', 'ap', 'cloud', 'phone', 'cam'];
export const BGS = ['base', 'white', 'grid', 'dark'];
const TYPES = [...STROKES, ...BOXES, ...LINES, 'poly', 'text'];
export const MAXOBJ = 500, MAXPTS = 900, MAXTOTAL = 120000;       // bitta doskadagi obyektlar, bitta chiziqdagi nuqtalar, hamma doskalar (belgi)
const num = (v, a, b) => { v = +v; return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : null; };
export const isDark = bg => bg === 'dark';

// boshqa odamdan kelgan obyekt: faqat ma'lum maydonlar, chegaralangan qiymatlar
export function clean(o) {
  if (!o || typeof o !== 'object' || !TYPES.includes(o.t) || typeof o.i !== 'string' || !/^[\w-]{1,24}$/.test(o.i) || !Array.isArray(o.p)) return null;
  const n = STROKES.includes(o.t) || o.t === 'poly' ? Math.min(o.p.length, MAXPTS * 2) & ~1 : o.t === 'text' ? 2 : 4; if (o.p.length < n || n < 2) return null;
  const p = []; for (let k = 0; k < n; k++) { const v = num(o.p[k], -400, 2000); if (v === null) return null; p.push(Math.round(v * 10) / 10); }
  const r = { i: o.i, z: num(o.z, 0, 9e15) || 0, t: o.t, c: /^#[0-9a-f]{6}$/i.test(o.c) ? o.c : '#1b1f2a', w: num(o.w, 1, 260) || 6, p };
  if (o.f) r.f = 1; if (o.t === 'text') { r.s = String(o.s || '').slice(0, 300); if (!r.s.trim()) return null; } if (o.t === 'dev') r.s = DEVS.includes(o.s) ? o.s : 'pc';
  return r;
}
export function cleanBoard(b) {
  if (!b || typeof b !== 'object') return null; const o = (Array.isArray(b.o) ? b.o : []).slice(0, MAXOBJ).map(clean).filter(Boolean); sortZ(o);
  return { v: num(b.v, 0, 1e9) || 0, bg: BGS.includes(b.bg) ? b.bg : null, o };
}
export const sortZ = o => o.sort((a, b) => a.z - b.z || (a.i < b.i ? -1 : 1));

// ---------- chizish ----------
const ink = (c, dark) => dark ? (c === '#1b1f2a' ? '#ffffff' : c) : c === '#ffffff' ? '#1b1f2a' : c;       // fon almashsa qora va oq siyoh ko'rinmay qolmaydi
const poly = (g, p) => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
export function strokePath(g, p) {
  g.moveTo(p[0], p[1]); if (p.length === 2) { g.lineTo(p[0] + 0.1, p[1]); return; }
  for (let i = 2; i < p.length - 2; i += 2) g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
  g.lineTo(p[p.length - 2], p[p.length - 1]);
}
export function shapePath(g, t, x, y, w, h) {
  const P = a => poly(g, a.map((v, i) => i % 2 ? y + v * h : x + v * w));
  if (t === 'rect') g.rect(x, y, w, h); else if (t === 'ell') g.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, 7);
  else if (t === 'tri') P([0.5, 0, 1, 1, 0, 1]); else if (t === 'rtri') P([0, 0, 1, 1, 0, 1]); else if (t === 'dia') P([0.5, 0, 1, 0.5, 0.5, 1, 0, 0.5]); else if (t === 'hex') P([0.25, 0, 0.75, 0, 1, 0.5, 0.75, 1, 0.25, 1, 0, 0.5]);
  else if (t === 'star') { const a = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.2 : 0.5, q = -Math.PI / 2 + i * Math.PI / 5; a.push(0.5 + Math.cos(q) * r, 0.5 + Math.sin(q) * r); } P(a); }
}
const FONT = w => `600 ${w}px Archivo, "Segoe UI", Arial, sans-serif`;
export function drawObj(g, o, dark = false) {
  const c = ink(o.c, dark), p = o.p; g.save(); g.lineCap = g.lineJoin = 'round'; g.lineWidth = o.w; g.strokeStyle = g.fillStyle = c; g.beginPath();
  if (o.t === 'pen') { strokePath(g, p); g.stroke(); }
  else if (o.t === 'hl') { g.globalAlpha = 0.34; g.lineCap = 'butt'; strokePath(g, p); g.stroke(); }
  else if (o.t === 'er') { g.globalCompositeOperation = 'destination-out'; strokePath(g, p); g.stroke(); }
  else if (o.t === 'poly') { poly(g, p); if (o.f) { g.globalAlpha = 0.22; g.fill(); g.globalAlpha = 1; } g.stroke(); }
  else if (LINES.includes(o.t)) {
    const [x0, y0, x1, y1] = p, a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), s = Math.min(L * 0.6, 14 + o.w * 2.6), hd = (x, y, b) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(b - 0.42) * s, y - Math.sin(b - 0.42) * s); g.lineTo(x - Math.cos(b + 0.42) * s, y - Math.sin(b + 0.42) * s); g.closePath(); g.lineWidth = Math.min(o.w, 6); g.fill(); g.stroke(); }, k = s * 0.7;
    g.moveTo(x0 + (o.t === 'arrow2' ? Math.cos(a) * k : 0), y0 + (o.t === 'arrow2' ? Math.sin(a) * k : 0)); g.lineTo(x1 - (o.t !== 'line' ? Math.cos(a) * k : 0), y1 - (o.t !== 'line' ? Math.sin(a) * k : 0)); g.stroke();
    if (o.t !== 'line') hd(x1, y1, a); if (o.t === 'arrow2') hd(x0, y0, a + Math.PI);
  } else if (o.t === 'text') { g.font = FONT(o.w); g.textBaseline = 'top'; o.s.split('\n').forEach((s, i) => g.fillText(s, p[0], p[1] + i * o.w * 1.25)); }
  else {
    const x = Math.min(p[0], p[2]), y = Math.min(p[1], p[3]), w = Math.abs(p[2] - p[0]), h = Math.abs(p[3] - p[1]), fill = () => { if (o.f) { g.globalAlpha = 0.22; g.fill(); g.globalAlpha = 1; } };
    if (o.t === 'cube') { const d = Math.min(w, h) * 0.28; poly(g, [x, y + d, x + d, y, x + w, y, x + w, y + h - d, x + w - d, y + h, x, y + h]); fill(); g.stroke(); g.beginPath(); g.moveTo(x, y + d); g.lineTo(x + w - d, y + d); g.lineTo(x + w - d, y + h); g.moveTo(x + w - d, y + d); g.lineTo(x + w, y); g.stroke(); }
    else if (o.t === 'cyl') { const r = Math.min(h * 0.16, w * 0.3), m = x + w / 2; g.ellipse(m, y + r, w / 2, r, 0, Math.PI, 0); g.lineTo(x + w, y + h - r); g.ellipse(m, y + h - r, w / 2, r, 0, 0, Math.PI); g.closePath(); fill(); g.stroke(); g.beginPath(); g.ellipse(m, y + r, w / 2, r, 0, 0, Math.PI); g.stroke(); }
    else if (o.t === 'dev') drawDev(g, o.s, x, y, w, h, o.w, c, dark);
    else { shapePath(g, o.t, x, y, w, h); fill(); g.stroke(); }
  }
  g.restore();
}
// tarmoq sxemasi belgilari: 100 × 80 katakda, qalinlik o'lchamga bog'liq emas
function drawDev(g, k, x, y, w, h, lw, c, dark) {
  const X = v => x + v / 100 * w, Y = v => y + v / 80 * h, L = (...a) => { g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); for (let i = 2; i < a.length; i += 2) g.lineTo(X(a[i]), Y(a[i + 1])); }, st = () => g.stroke(), box = (a, b, d, e, r = 5) => { g.beginPath(); g.roundRect(X(a), Y(b), d / 100 * w, e / 80 * h, r / 100 * Math.min(w, h)); body(); }, body = () => { g.save(); g.fillStyle = dark ? '#16213f' : '#ffffff'; g.fill(); g.globalAlpha = 0.14; g.fillStyle = c; g.fill(); g.restore(); g.stroke(); }, ell = (a, b, r, s) => { g.beginPath(); g.ellipse(X(a), Y(b), r / 100 * w, s / 80 * h, 0, 0, 7); }, ar = (a, b, d, e) => { L(a, b, d, e); st(); const q = Math.atan2((e - b) * h / 80, (d - a) * w / 100), s = Math.min(w, h) * 0.1; g.beginPath(); g.moveTo(X(d) - Math.cos(q - 0.6) * s, Y(e) - Math.sin(q - 0.6) * s); g.lineTo(X(d), Y(e)); g.lineTo(X(d) - Math.cos(q + 0.6) * s, Y(e) - Math.sin(q + 0.6) * s); st(); };
  if (k === 'pc') { box(10, 6, 80, 50); L(50, 56, 50, 72); st(); L(30, 73, 70, 73); st(); }
  else if (k === 'switch') { box(4, 20, 92, 42); ar(22, 34, 44, 34); ar(56, 34, 78, 34); ar(44, 49, 22, 49); ar(78, 49, 56, 49); }
  else if (k === 'router') { ell(50, 40, 46, 34); body(); ar(20, 40, 40, 40); ar(80, 40, 60, 40); ar(50, 34, 50, 14); ar(50, 46, 50, 66); }
  else if (k === 'server') { box(24, 4, 52, 72); for (const v of [20, 34, 48]) { L(34, v, 66, v); st(); } ell(50, 63, 3.5, 3.5); g.fill(); }
  else if (k === 'ap') { box(16, 50, 68, 20); for (const r of [12, 24, 36]) { g.beginPath(); g.ellipse(X(50), Y(46), r / 100 * w, r / 80 * h * 0.9, 0, Math.PI * 1.22, Math.PI * 1.78); st(); } }
  else if (k === 'cloud') { g.beginPath(); g.moveTo(X(24), Y(66)); g.bezierCurveTo(X(0), Y(66), X(0), Y(38), X(20), Y(38)); g.bezierCurveTo(X(20), Y(12), X(54), Y(6), X(62), Y(26)); g.bezierCurveTo(X(84), Y(18), X(94), Y(38), X(84), Y(46)); g.bezierCurveTo(X(98), Y(54), X(90), Y(66), X(78), Y(66)); g.closePath(); body(); }
  else if (k === 'phone') { box(30, 4, 40, 72, 10); L(45, 66, 55, 66); st(); }
  else { box(8, 18, 60, 36); L(68, 30, 92, 20, 92, 52, 68, 42); st(); ell(30, 36, 9, 9); st(); L(38, 54, 38, 72, 60, 72); st(); }
}
export function background(g, bg, w, h) {
  if (bg === 'base' || !bg) return; g.fillStyle = bg === 'dark' ? '#0f1a35' : '#fcfdfe'; g.fillRect(0, 0, w, h); if (bg !== 'grid') return;
  g.lineWidth = 1; for (let k = 0; k <= w; k += 40) { g.strokeStyle = k % 200 ? '#dfe7f2' : '#bccbe2'; g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.stroke(); } for (let k = 0; k <= h; k += 40) { g.strokeStyle = k % 200 ? '#dfe7f2' : '#bccbe2'; g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); }
}

// ---------- o'lcham, tanlash, siljitish ----------
export function bounds(o) {
  if (o.t === 'text') { const L = o.s.split('\n'); return [o.p[0], o.p[1], o.p[0] + Math.max(...L.map(s => s.length)) * o.w * 0.56, o.p[1] + L.length * o.w * 1.25]; }
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < o.p.length; i += 2) { a = Math.min(a, o.p[i]); c = Math.max(c, o.p[i]); b = Math.min(b, o.p[i + 1]); d = Math.max(d, o.p[i + 1]); } return [a, b, c, d];
}
const segD = (x, y, a, b, c, d) => { const u = c - a, v = d - b, q = u * u + v * v, t = q ? Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / q)) : 0; return Math.hypot(x - a - u * t, y - b - v * t); };
export function hit(list, x, y, tol = 14) {
  for (let k = list.length - 1; k >= 0; k--) {
    const o = list[k]; if (o.t === 'er') continue; const B = bounds(o), m = tol + (o.t === 'text' ? 0 : o.w / 2); if (x < B[0] - m || x > B[2] + m || y < B[1] - m || y > B[3] + m) continue;
    if (!STROKES.includes(o.t) && !LINES.includes(o.t)) return o; if (o.p.length === 2) return o;
    for (let i = 2; i < o.p.length; i += 2) if (segD(x, y, o.p[i - 2], o.p[i - 1], o.p[i], o.p[i + 1]) < m) return o;
  } return null;
}
export const moved = (o, dx, dy) => ({ ...o, p: o.p.map((v, i) => Math.round((v + (i % 2 ? dy : dx)) * 10) / 10) });
// B — eski chegara, k — kattalashtirish (chap yuqori burchak joyida qoladi)
export function scaled(o, kx, ky) { const B = bounds(o); if (o.t === 'text') { const k = Math.max(kx, ky); return { ...o, w: Math.max(12, Math.min(260, Math.round(o.w * k))) }; } return { ...o, p: o.p.map((v, i) => Math.round((i % 2 ? B[1] + (v - B[1]) * ky : B[0] + (v - B[0]) * kx) * 10) / 10) }; }

// ---------- qo'lda chizilgan chiziq ----------
export function simplify(p, eps = 0.9) {
  const n = p.length / 2; if (n < 3) return p.slice(); const keep = new Uint8Array(n), st = [[0, n - 1]]; keep[0] = keep[n - 1] = 1;
  while (st.length) { const [a, b] = st.pop(); let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const d = segD(p[i * 2], p[i * 2 + 1], p[a * 2], p[a * 2 + 1], p[b * 2], p[b * 2 + 1]); if (d > m) { m = d; k = i; } } if (m > eps) { keep[k] = 1; st.push([a, k], [k, b]); } }
  const out = []; for (let i = 0; i < n; i++) if (keep[i]) out.push(Math.round(p[i * 2] * 10) / 10, Math.round(p[i * 2 + 1] * 10) / 10); return out.length > MAXPTS * 2 ? simplify(out, eps * 2) : out;
}
// aqlli qalam: chiziq, doira, uchburchak, to'rtburchak tanilsa — toza shakl qaytadi, aks holda null
export function recognise(p) {
  const n = p.length / 2; if (n < 6) return null; const B = bounds({ t: 'pen', p }), w = B[2] - B[0], h = B[3] - B[1], D = Math.hypot(w, h); if (D < 36) return null;
  const ax = p[0], ay = p[1], bx = p[p.length - 2], by = p[p.length - 1], gap = Math.hypot(ax - bx, ay - by);
  if (gap > 0.7 * D) { let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, segD(p[i * 2], p[i * 2 + 1], ax, ay, bx, by)); if (m > 0.055 * D) return null; const q = [ax, ay, bx, by]; if (Math.abs(by - ay) < 0.07 * D) q[3] = ay; else if (Math.abs(bx - ax) < 0.07 * D) q[2] = ax; return { t: 'line', p: q }; }
  if (gap > 0.28 * D || w < 24 || h < 24) return null;
  const cx = (B[0] + B[2]) / 2, cy = (B[1] + B[3]) / 2; let e = 0, len = 0; for (let i = 1; i < n; i++) { const L = Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]), r = Math.hypot((p[i * 2] - cx) / (w / 2), (p[i * 2 + 1] - cy) / (h / 2)); e += Math.abs(r - 1) * L; len += L; } e /= len;
  if (e < 0.085) { const s = Math.abs(w - h) < 0.16 * Math.max(w, h) ? (w + h) / 4 : 0; return { t: 'ell', p: s ? [cx - s, cy - s, cx + s, cy + s] : B }; }
  let far = 0, fk = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(p[i * 2] - cx, p[i * 2 + 1] - cy); if (d > far) { far = d; fk = i; } }
  const ring = []; for (let i = 0; i <= n; i++) { const k = (fk + i) % n; ring.push(p[k * 2], p[k * 2 + 1]); } let q = simplify(ring, 0.085 * D); q = q.slice(0, -2);
  for (let i = 0; q.length > 6 && i < q.length; i += 2) { const j = (i + 2) % q.length; if (Math.hypot(q[i] - q[j], q[i + 1] - q[j + 1]) < 0.16 * D) { q.splice(j, 2); i -= 2; if (i < -2) i = -2; } }
  if (q.length === 8) { const axis = [0, 2, 4, 6].every(i => { const j = (i + 2) % 8, a = Math.abs(Math.atan2(q[j + 1] - q[i + 1], q[j] - q[i])) % (Math.PI / 2); return Math.min(a, Math.PI / 2 - a) < 0.27; }); if (axis) { const s = Math.abs(w - h) < 0.1 * Math.max(w, h) ? (w + h) / 4 : 0; return { t: 'rect', p: s ? [cx - s, cy - s, cx + s, cy + s] : B }; } return { t: 'poly', p: q }; }
  if (q.length === 6) return { t: 'poly', p: q }; return null;
}
// shakl chizayotganda: Shift yoki «Tekis» — teng tomonli shakl, 15° ga karrali chiziq
export function straighten(t, p) {
  const [x0, y0, x1, y1] = p, dx = x1 - x0, dy = y1 - y0; if (LINES.includes(t)) { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * Math.PI / 12, L = Math.hypot(dx, dy); return [x0, y0, x0 + Math.cos(a) * L, y0 + Math.sin(a) * L]; }
  const s = Math.max(Math.abs(dx), Math.abs(dy)); return [x0, y0, x0 + (dx < 0 ? -s : s), y0 + (dy < 0 ? -s : s)];
}

// ---------- amallar: hammada bir xil natija beradi ----------
export function applyOp(b, op) {
  if (!op || typeof op !== 'object') return false; const k = op.k;
  if (k === 'add' || k === 'set') { const L = (Array.isArray(op.o) ? op.o : []).slice(0, MAXOBJ).map(clean).filter(Boolean); if (!L.length) return false; for (const o of L) { const i = b.o.findIndex(q => q.i === o.i); if (i >= 0) b.o[i] = o; else if (k === 'add' && b.o.length < MAXOBJ) b.o.push(o); } sortZ(b.o); }
  else if (k === 'del') { const s = new Set(Array.isArray(op.i) ? op.i : []); b.o = b.o.filter(o => !s.has(o.i)); }
  else if (k === 'clr') { b.o = []; if (op.bg === null || BGS.includes(op.bg)) b.bg = op.bg; }
  else if (k === 'bg') { if (!BGS.includes(op.b)) return false; b.bg = op.b; }
  else return false;
  b.v = Math.max(b.v + 1, num(op.v, 0, 1e9) || 0); return true;
}
