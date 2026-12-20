// Sxema laboratoriyasi: elektr zanjirini hisoblash yadrosi.
// 1) Netlist: pinlar simlar, breadboard ichki ulanishlari va qism ichidagi ulanishlar orqali «tugun»larga birlashtiriladi.
// 2) Tugun potensiallari usuli (Modified Nodal Analysis): G·V = I tenglamalar sistemasi Gauss usuli bilan yechiladi.
//    Diodlar/LEDlar — bo'lakli-chiziqli model (ochiq: Von + Rs, yopiq: uzilgan), kalitlar — holati iteratsiya bilan topiladi.

export const GMIN = 1e-9;          // har bir tugundan yerga juda katta qarshilik (osilib qolgan tugunlar uchun)

export function rotPt(x, y, rot) {
  switch (((rot % 360) + 360) % 360) {
    case 90: return [-y, x];
    case 180: return [-x, -y];
    case 270: return [y, -x];
    default: return [x, y];
  }
}

// ---------- Netlist ----------
export function buildNetlist(circuit, DEFS) {
  const pins = [], index = new Map();
  for (const p of circuit.parts) {
    const def = DEFS[p.type]; if (!def) continue;
    for (const pin of def.pinList(p)) {
      const [wx, wy] = rotPt(pin.x, pin.y, p.rot || 0);
      const rec = { key: p.id + ':' + pin.n, part: p, name: pin.n, x: p.x + wx, y: p.y + wy, socket: !!pin.socket, gnd: pin.gnd || 0, label: pin.label || pin.n };
      index.set(rec.key, pins.length); pins.push(rec);
    }
  }
  const par = pins.map((_, i) => i);
  const find = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
  const union = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
  // qism ichidagi ulanishlar (breadboard qatorlari, tugmaning juft oyoqlari, Arduino GND lari)
  for (const p of circuit.parts) {
    const def = DEFS[p.type]; if (!def || !def.links) continue;
    for (const grp of def.links(p)) {
      const ids = grp.map(n => index.get(p.id + ':' + n)).filter(i => i != null);
      for (let k = 1; k < ids.length; k++) union(ids[0], ids[k]);
    }
  }
  // oyoqlar uyaga (breadboard teshigi, Arduino razyomi) tushsa — ulanadi
  const sockets = new Map();
  pins.forEach((r, i) => { if (r.socket) { const k = r.x + ',' + r.y; if (!sockets.has(k)) sockets.set(k, i); } });
  const plugged = new Map(); // pin key -> socket key
  pins.forEach((r, i) => {
    if (r.socket) return;
    const s = sockets.get(r.x + ',' + r.y);
    if (s != null) { union(i, s); plugged.set(r.key, pins[s].key); }
  });
  // simlar
  for (const w of circuit.wires) {
    const a = index.get(w.a.p + ':' + w.a.n), b = index.get(w.b.p + ':' + w.b.n);
    if (a != null && b != null) union(a, b);
  }
  // tugun raqamlari: 0 — yer (Arduino GND, u bo'lmasa batareya minusi)
  let gndRoot = -1;
  for (const lvl of [1, 2]) { const g = pins.findIndex(r => r.gnd === lvl); if (g >= 0) { gndRoot = find(g); break; } }
  const netOfRoot = new Map(); let count = 1;
  if (gndRoot >= 0) netOfRoot.set(gndRoot, 0);
  const net = new Int32Array(pins.length);
  pins.forEach((r, i) => { const rt = find(i); let n = netOfRoot.get(rt); if (n == null) { n = count++; netOfRoot.set(rt, n); } net[i] = n; });
  const netPins = Array.from({ length: count }, () => []);
  pins.forEach((r, i) => netPins[net[i]].push(i));
  return {
    pins, index, net, netPins, count, plugged, hasGnd: gndRoot >= 0,
    netOf(key) { const i = index.get(key); return i == null ? -1 : net[i]; }
  };
}

// ---------- Zich matritsa uchun Gauss usuli (qisman tanlov bilan) ----------
function solveDense(A, b, n) {
  const M = Float64Array.from(A), x = Float64Array.from(b);
  for (let c = 0; c < n; c++) {
    let piv = c, best = Math.abs(M[c * n + c]);
    for (let r = c + 1; r < n; r++) { const v = Math.abs(M[r * n + c]); if (v > best) { best = v; piv = r; } }
    if (best < 1e-30) continue;
    if (piv !== c) {
      for (let k = 0; k < n; k++) { const t = M[c * n + k]; M[c * n + k] = M[piv * n + k]; M[piv * n + k] = t; }
      const t = x[c]; x[c] = x[piv]; x[piv] = t;
    }
    const d = M[c * n + c];
    for (let r = c + 1; r < n; r++) {
      const f = M[r * n + c] / d; if (!f) continue;
      for (let k = c; k < n; k++) M[r * n + k] -= f * M[c * n + k];
      x[r] -= f * x[c];
    }
  }
  for (let r = n - 1; r >= 0; r--) {
    let s = x[r];
    for (let k = r + 1; k < n; k++) s -= M[r * n + k] * x[k];
    const d = M[r * n + r];
    x[r] = Math.abs(d) < 1e-30 ? 0 : s / d;
  }
  return x;
}

// ---------- Hisoblagich ----------
// Element: { t: 'R'|'V'|'I'|'D'|'S', a, b (tugunlar), r, e, von, rs, fn, key }
// Element toki a→b: i = g·(Va − Vb) − ieq
export class Solver {
  constructor(count) { this.count = count; this.v = new Float64Array(count); this.dOn = new Map(); this.sOn = new Map(); this.oa = new Map(); this.used = new Map(); }
  solve(els) {
    const used = new Map(); let n = 0;
    const id = net => { if (net <= 0) return -1; let k = used.get(net); if (k === undefined) { k = n++; used.set(net, k); } return k; };
    for (const e of els) { e.ia = id(e.a); e.ib = id(e.b); if (e.t === 'OA') { e.ip = id(e.p); e.im = id(e.m); } }
    const V = net => net <= 0 ? 0 : (used.has(net) ? this.v[net] : 0);
    for (const e of els) {
      if (e.t === 'D' && !this.dOn.has(e.key)) this.dOn.set(e.key, false);
      if (e.t === 'S') this.sOn.set(e.key, !!e.fn(V));
    }
    let A, z;
    for (let iter = 0; iter < 40; iter++) {
      A = new Float64Array(n * n); z = new Float64Array(n);
      for (let k = 0; k < n; k++) A[k * n + k] = GMIN;
      for (const e of els) {
        if (e.t === 'OA') {
          const st = this.oa.get(e.key) || 'lin', g = 1 / e.r, o = e.ia; e.g = g;
          if (o >= 0) { A[o * n + o] += g; if (st === 'lin') { const k = g * e.A; if (e.ip >= 0) A[o * n + e.ip] -= k; if (e.im >= 0) A[o * n + e.im] += k; } else z[o] += g * (st === 'hi' ? e.hi : e.lo); }
          continue;
        }
        let g = 0, ieq = 0;
        if (e.t === 'R') g = 1 / e.r;
        else if (e.t === 'V') { g = 1 / e.r; ieq = g * e.e; }
        else if (e.t === 'I') { ieq = -e.e; }
        else if (e.t === 'D') { if (this.dOn.get(e.key)) { g = 1 / e.rs; ieq = g * e.von; } else g = GMIN; }
        else if (e.t === 'S') g = this.sOn.get(e.key) ? 1 / e.r : GMIN;
        e.g = g; e.ieq = ieq;
        const a = e.ia, b = e.ib;
        if (a >= 0) { A[a * n + a] += g; z[a] += ieq; }
        if (b >= 0) { A[b * n + b] += g; z[b] -= ieq; }
        if (a >= 0 && b >= 0) { A[a * n + b] -= g; A[b * n + a] -= g; }
      }
      const x = solveDense(A, z, n);
      for (const [net, k] of used) this.v[net] = x[k];
      let changed = false;
      for (const e of els) {
        if (e.t === 'OA') {
          const E = e.A * (V(e.p) - V(e.m)), st = E > e.hi ? 'hi' : E < e.lo ? 'lo' : 'lin', old = this.oa.get(e.key) || 'lin';
          if (st !== old) { this.oa.set(e.key, st); changed = true; }
          continue;
        }
        if (e.t === 'D') {
          const vd = V(e.a) - V(e.b), on = this.dOn.get(e.key);
          if (on && (vd - e.von) < -1e-9) { this.dOn.set(e.key, false); changed = true; }
          else if (!on && vd > e.von + 1e-9) { this.dOn.set(e.key, true); changed = true; }
        } else if (e.t === 'S') {
          const on = !!e.fn(V);
          if (on !== this.sOn.get(e.key)) { this.sOn.set(e.key, on); changed = true; }
        }
      }
      if (!changed) break;
    }
    for (const e of els) {
      if (e.t === 'OA') { const st = this.oa.get(e.key) || 'lin', E = st === 'hi' ? e.hi : st === 'lo' ? e.lo : e.A * (V(e.p) - V(e.m)); e.i = (E - V(e.a)) / e.r; continue; }
      if (e.t === 'D' && !this.dOn.get(e.key)) e.i = 0;
      else e.i = e.g * (V(e.a) - V(e.b)) - e.ieq;
    }
    this.A = A; this.n = n; this.used = used; this.rthCache = new Map();
    return used;
  }
  volt(net) { return net === 0 ? 0 : (this.used.has(net) ? this.v[net] : NaN); }
  // tugunning yerga nisbatan ekvivalent qarshiligi (Tevenin): juda katta bo'lsa — pin «osilib» qolgan
  rth(net) {
    if (net === 0) return 0;
    const k = this.used.get(net); if (k == null) return Infinity;
    if (this.rthCache.has(net)) return this.rthCache.get(net);
    const e = new Float64Array(this.n); e[k] = 1;
    const r = solveDense(this.A, e, this.n)[k];
    this.rthCache.set(net, r); return r;
  }
}
