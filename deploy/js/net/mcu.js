// MCU-PT, SBC-PT va Thing: IoT Custom Cable bilan ulangan komponentlar va ularni boshqaradigan dastur.
// Dastur o'z interpretatorimizda bajariladi (JavaScript va Python ning o'quv qismi), brauzerda eval ishlatilmaydi —
// shuning uchun do'stdan kelgan faylni yoki xonadagi birgalikdagi dasturni ishga tushirish xavfsiz.
import { peerPort } from './control.js';
import { isOn } from './engine.js';

// ---------------- komponentlar ----------------
// io: 'out' — MCU boshqaradi, 'in' — MCU o'qiydi
export const THINGS = { led: ['LED', 'out'], rgb: ['Smart LED (dimmer)', 'out'], motor: ['Motor', 'out'], servo: ['Servo', 'out'], buzzer: ['Piezo speaker', 'out'], alarm: ['Alarm', 'out'], fan: ['Fan', 'out'], button: ['Push button', 'in'], switch: ['Toggle switch', 'in'], pot: ['Potentiometer', 'in'], photo: ['Photo sensor', 'in'], temp: ['Temperature sensor', 'in'], motion: ['Motion sensor', 'in'], sound: ['Sound sensor', 'in'] };
export const newThing = () => ({ kind: 'led', value: 0 });
export const DEMO = {
  js: 'function setup() {\n  pinMode(0, OUTPUT);\n  Serial.println("Blinking");\n}\n\nfunction loop() {\n  digitalWrite(0, HIGH);\n  delay(1000);\n  digitalWrite(0, LOW);\n  delay(500);\n}\n',
  py: 'from gpio import *\nfrom time import *\n\ndef main():\n    pinMode(0, OUT)\n    print("Blinking")\n    while True:\n        digitalWrite(0, HIGH)\n        delay(1000)\n        digitalWrite(0, LOW)\n        delay(500)\n\nmain()\n'
};
export const newProg = () => ({ lang: 'js', code: DEMO.js, out: '' });
export const pinName = s => /^[DA]\d+$/.test(String(s)) ? String(s) : 'D' + s;
const thingAt = (d, pin) => { const p = d.ifaces.get(pinName(pin)), q = peerPort(p); return q && d.net.cableOk(p.link) && isOn(q.dev) ? q.dev : null; };
const pinWrite = (d, pin, v) => { (d.pins = d.pins || {})[pinName(pin)] = v; const t = thingAt(d, pin); if (t && t.thing && THINGS[t.thing.kind][1] === 'out' && t.thing.value !== v) { t.thing.value = v; d.net.emit('thing', t); } };
const pinRead = (d, pin) => { const t = thingAt(d, pin); return t && t.thing ? t.thing.value : 0; };
export function thingSet(t, v) { t.thing.value = Math.max(0, Math.min(1023, Math.round(+v || 0))); t.net.emit('thing', t); }

// ---------------- leksik tahlil ----------------
function lexPy(src) {                          // python bloklari { } ga aylantiriladi
  const T = [], ind = [0]; let depth = 0; src.replace(/\r/g, '').split('\n').forEach((ln, i) => { const body = ln.replace(/\t/g, '    '); if (!depth && !/^\s*(#|$)/.test(body)) { const w = body.match(/^ */)[0].length; if (w > ind[ind.length - 1]) { ind.push(w); T.push({ t: '{', l: i + 1 }); } while (w < ind[ind.length - 1]) { ind.pop(); T.push({ t: '}', l: i + 1 }); } if (w !== ind[ind.length - 1]) throw new Error(`${i + 1}-qator: chekinish (indent) noto'g'ri`); } const L = lex(body, i + 1, true); if (!L.length) return; for (const k of L) { if ('([{'.includes(k.t) && k.t.length === 1) { depth++; k.p = 1; } if (')]}'.includes(k.t) && k.t.length === 1) { depth--; k.p = 1; } } T.push(...L); if (!depth) T.push({ t: 'nl', l: i + 1 }); });
  while (ind.length > 1) { ind.pop(); T.push({ t: '}', l: 0 }); } return T;
}
const OPS = ['===', '!==', '**=', '//=', '<<=', '>>=', '=>', '==', '!=', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=', '%=', '**', '<<', '>>'];
function lex(s, line0 = 1, py = false) {
  const T = []; let i = 0, l = line0; const push = (t, v) => T.push({ t, v, l });
  while (i < s.length) {
    const c = s[i]; if (c === '\n') { l++; i++; continue; } if (/\s/.test(c)) { i++; continue; }
    if (py && c === '#') break; if (!py && s.startsWith('//', i)) { while (i < s.length && s[i] !== '\n') i++; continue; } if (!py && s.startsWith('/*', i)) { while (i < s.length && !s.startsWith('*/', i)) { if (s[i] === '\n') l++; i++; } i += 2; continue; }
    if (/\d/.test(c) || (c === '.' && /\d/.test(s[i + 1] || ''))) { const m = s.slice(i).match(/^(0x[\da-f]+|\d*\.?\d+(?:e[+-]?\d+)?|\d+\.)/i)[0]; push('num', Number(m)); i += m.length; continue; }
    if (c === '"' || c === "'" || c === '`') { let j = i + 1, o = ''; while (j < s.length && s[j] !== c) { if (s[j] === '\\') { j++; o += { n: '\n', t: '\t' }[s[j]] ?? s[j]; } else { if (s[j] === '\n') { if (c !== '`') throw new Error(`${l}-qator: qo'shtirnoq yopilmagan`); l++; } o += s[j]; } j++; } if (j >= s.length) throw new Error(`${l}-qator: qo'shtirnoq yopilmagan`); push('str', o); i = j + 1; continue; }
    if (/[A-Za-z_$]/.test(c)) { const m = s.slice(i).match(/^[\w$]+/)[0]; push('id', m); i += m.length; continue; }
    const op = OPS.find(o => s.startsWith(o, i)) || (py && s.startsWith('//', i) ? '//' : c); if (!/^[-+*/%=<>!&|^~?:;,.()[\]{}]+$/.test(op)) throw new Error(`${l}-qator: tushunarsiz belgi «${c}»`); push(op); i += op.length;
  }
  return T;
}

// ---------------- sintaktik tahlil (ikkala til bitta daraxtga keladi) ----------------
function parse(src, py) {
  const T = py ? lexPy(src) : lex(src); let k = 0; const pk = (n = 0) => T[k + n] || { t: 'eof' }, is = (t, v) => pk().t === t && (v === undefined || pk().v === v), kw = v => is('id', v), err = m => { const x = pk().t === 'eof' ? T[T.length - 1] : pk(); throw new Error(`${x && x.l || '?'}-qator: ${m}`); };
  const eat = (t, v) => { if (!is(t, v)) err(`«${v || t}» kutilgan edi`); return T[k++]; }, opt = (t, v) => is(t, v) ? T[k++] : null, eos = () => { if (py) { if (!is('}') && pk().t !== 'eof') eat('nl'); } else opt(';'); };
  const block = () => { if (py) { eat(':'); if (!opt('nl')) return [stmt()]; } else if (!is('{')) return [stmt()]; if (py && !is('{')) err("blok bo'sh yoki chekinish yo'q"); eat('{'); const L = []; while (!is('}')) { if (pk().t === 'eof') err('«}» kutilgan edi'); const s = stmt(); if (s) L.push(s); } eat('}'); return L; };
  const params = () => { eat('('); const P = []; while (!is(')')) { const n = eat('id').v; if (opt('=')) P.push([n, expr()]); else P.push([n]); if (!opt(',')) break; } eat(')'); return P; };
  function stmt() {
    const l = pk().l, N = o => ({ ...o, l }); if (opt('nl') || opt(';')) return null;
    if (pk().t === 'id') {
      const v = pk().v;
      if (py && (v === 'from' || v === 'import')) { while (!is('nl') && pk().t !== 'eof') k++; return null; } if (py && v === 'pass') { k++; eos(); return null; } if (py && v === 'global') { k++; const L = []; do L.push(eat('id').v); while (opt(',')); eos(); return N({ k: 'global', L }); }
      if (v === (py ? 'def' : 'function')) { k++; const n = eat('id').v, p = params(); return N({ k: 'fn', n, p, b: block() }); }
      if (!py && (v === 'var' || v === 'let' || v === 'const')) { k++; const L = []; do { const n = eat('id').v; L.push(N({ k: 'let', n, e: opt('=') ? expr() : null })); } while (opt(',')); eos(); return N({ k: 'seq', L }); }
      if (v === 'if' || (py && v === 'elif')) { k++; let c; if (py) c = expr(); else { eat('('); c = expr(); eat(')'); } const a = block(); let b = null; if (py && kw('elif')) b = [stmt()]; else if (kw('else')) { k++; b = block(); } return N({ k: 'if', c, a, b }); }
      if (v === 'while') { k++; let c; if (py) c = expr(); else { eat('('); c = expr(); eat(')'); } return N({ k: 'while', c, b: block() }); }
      if (v === 'for') { k++; if (py) { const n = eat('id').v; eat('id', 'in'); const e = expr(); return N({ k: 'each', n, e, b: block() }); } eat('('); const i = is(';') ? (k++, null) : stmt(), c = is(';') ? null : expr(); eat(';'); const s = is(')') ? null : simple(); eat(')'); return N({ k: 'for', i, c, s, b: block() }); }
      if (v === 'return') { k++; const e = is('nl') || is(';') || is('}') || pk().t === 'eof' ? null : expr(); eos(); return N({ k: 'ret', e }); } if (v === 'break' || v === 'continue') { k++; eos(); return N({ k: v }); }
    }
    const s = simple(); eos(); return s;
  }
  function simple() { const l = pk().l, e = expr(); if (['=', '+=', '-=', '*=', '/=', '%='].includes(pk().t)) { if (!['var', 'idx', 'dot'].includes(e.k)) err("bunga qiymat berib bo'lmaydi"); const op = T[k++].t; return { k: 'set', to: e, op: op[0] === '=' ? null : op[0], e: expr(), l }; } if (is('++') || is('--')) { const op = T[k++].t[0]; return { k: 'set', to: e, op, e: { k: 'lit', v: 1 }, l }; } return { k: 'ex', e, l }; }
  const BIN = [['||', 'or'], ['&&', 'and'], ['==', '!=', '===', '!==', '<', '>', '<=', '>=', 'in'], ['|'], ['^'], ['&'], ['<<', '>>'], ['+', '-'], ['*', '/', '%', '//']];
  function expr() { let c = bin(0); if (!py && opt('?')) { const a = expr(); eat(':'); return { k: 'cond', c, a, b: expr() }; } if (py && kw('if')) { k++; const t = bin(0); eat('id', 'else'); return { k: 'cond', c: t, a: c, b: expr() }; } return c; }
  function bin(n) { if (n === BIN.length) return unary(); let a = py && n === 2 && kw('not') ? unary() : bin(n + 1); for (; ;) { const t = pk(), o = t.t === 'id' ? t.v : t.t; if (!BIN[n].includes(o) || (t.t === 'id' && !py)) return a; k++; a = { k: 'bin', o, a, b: bin(n + 1), l: t.l }; } }
  function unary() { const t = pk(); if (t.t === '!' || t.t === '-' || t.t === '+' || t.t === '~' || (py && t.t === 'id' && t.v === 'not')) { k++; return { k: 'un', o: t.t === 'id' ? '!' : t.t, a: py && t.v === 'not' ? bin(2) : unary() }; } const p = post(); if (is('**')) { k++; return { k: 'bin', o: '**', a: p, b: unary(), l: t.l }; } return p; }
  function post() { let e = atom(); for (; ;) { const l = pk().l; if (opt('(')) { const A = []; while (!is(')')) { A.push(expr()); if (!opt(',')) break; } eat(')'); e = { k: 'call', f: e, A, l }; } else if (opt('[')) { const i = expr(); eat(']'); e = { k: 'idx', o: e, i, l }; } else if (opt('.')) e = { k: 'dot', o: e, n: eat('id').v, l }; else return e; } }
  function atom() {
    const t = pk(); k++; if (t.t === 'num' || t.t === 'str') return { k: 'lit', v: t.v };
    if (t.t === 'id') { if (['true', 'True'].includes(t.v)) return { k: 'lit', v: true }; if (['false', 'False'].includes(t.v)) return { k: 'lit', v: false }; if (['null', 'None', 'undefined'].includes(t.v)) return { k: 'lit', v: null }; if (!py && t.v === 'function') { const p = params(); return { k: 'fnx', p, b: block() }; } return { k: 'var', n: t.v, l: t.l }; }
    if (t.t === '(') { const e = expr(); eat(')'); return e; } if (t.t === '[') { const A = []; while (!is(']')) { A.push(expr()); if (!opt(',')) break; } eat(']'); return { k: 'arr', A }; }
    if (t.t === '{') { const A = []; while (!is('}')) { const kt = T[k++]; eat(':'); A.push([kt.v, expr()]); if (!opt(',')) break; } eat('}'); return { k: 'obj', A }; } k--; err(`kutilmagan «${t.v ?? t.t}»`);
  }
  const L = []; while (pk().t !== 'eof') { const s = stmt(); if (s) L.push(s); } return L;
}

// ---------------- bajarish (generator: delay() da to'xtaydi) ----------------
const BRK = { b: 1 }, CNT = { c: 1 }; class Ret { constructor(v) { this.v = v; } }
const OWN = (o, n) => Object.prototype.hasOwnProperty.call(o, n);
function* runTree(tree, G, py) {
  const fail = (l, m) => { throw new Error(`${l || '?'}-qator: ${m}`); }; let steps = 0;
  const str = v => v === true ? (py ? 'True' : 'true') : v === false ? (py ? 'False' : 'false') : v == null ? (py ? 'None' : 'null') : Array.isArray(v) ? '[' + v.map(str).join(', ') + ']' : typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : typeof v === 'object' ? JSON.stringify(v) : String(v); G.$str = str;
  const find = (E, n) => { for (; E; E = E.up) if (OWN(E.v, n)) return E; return null; };
  function* ev(e, E) {
    switch (e.k) {
      case 'lit': return e.v; case 'arr': { const o = []; for (const x of e.A) o.push(yield* ev(x, E)); return o; } case 'obj': { const o = Object.create(null); for (const [n, x] of e.A) o[n] = yield* ev(x, E); return o; }
      case 'var': { const q = find(E, e.n); if (q) return q.v[e.n]; if (OWN(G, e.n) && e.n[0] !== '$') return G[e.n]; return fail(e.l, `«${e.n}» aniqlanmagan`); }
      case 'cond': return (yield* ev(e.c, E)) ? yield* ev(e.a, E) : yield* ev(e.b, E); case 'fnx': return { $fn: e, E };
      case 'un': { const a = yield* ev(e.a, E); return e.o === '!' ? !a : e.o === '-' ? -a : e.o === '~' ? ~a : +a; }
      case 'bin': {
        const a = yield* ev(e.a, E); if (e.o === '&&' || e.o === 'and') return a ? yield* ev(e.b, E) : a; if (e.o === '||' || e.o === 'or') return a ? a : yield* ev(e.b, E); const b = yield* ev(e.b, E);
        switch (e.o) { case '+': if (py && typeof a !== typeof b && (typeof a === 'string' || typeof b === 'string')) fail(e.l, 'matn va sonni qo\'shib bo\'lmaydi: str() ishlating'); return typeof a === 'string' || typeof b === 'string' ? str(a) + str(b) : Array.isArray(a) && Array.isArray(b) ? a.concat(b) : a + b; case '-': return a - b; case '*': return typeof a === 'string' ? a.repeat(Math.max(0, Math.min(1e4, b))) : a * b; case '/': if (b === 0 && py) fail(e.l, 'nolga bo\'lish xatosi'); return a / b; case '//': if (b === 0) fail(e.l, 'nolga bo\'lish xatosi'); return Math.floor(a / b); case '%': return py ? ((a % b) + b) % b : a % b; case '**': return a ** b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b; case '==': return a == b; case '===': return a === b; case '!=': return a != b; case '!==': return a !== b; case '|': return a | b; case '&': return a & b; case '^': return a ^ b; case '<<': return a << b; case '>>': return a >> b; case 'in': return Array.isArray(b) || typeof b === 'string' ? b.includes(a) : OWN(b, a); }
        return fail(e.l, 'noma\'lum amal'); }
      case 'idx': { const o = yield* ev(e.o, E), i = yield* ev(e.i, E); if (o == null) fail(e.l, 'bo\'sh qiymatdan element olinmaydi'); if (Array.isArray(o) || typeof o === 'string') return o[i < 0 ? o.length + i : i]; return OWN(o, i) ? o[i] : null; }
      case 'dot': { const o = yield* ev(e.o, E); if (o === G.Math) return OWN(o, e.n) ? o[e.n] : fail(e.l, `Math.${e.n} yo'q`); if (o && typeof o === 'object' && !Array.isArray(o) && OWN(o, e.n)) return o[e.n]; if ((Array.isArray(o) || typeof o === 'string') && e.n === 'length') return o.length; return { $m: e.n, o }; }
      case 'call': {
        const f = yield* ev(e.f, E), A = []; for (const x of e.A) A.push(yield* ev(x, E)); if (++steps % 400 === 0) yield 1;
        if (typeof f === 'function') { const r = f(...A); if (r && r.$wait != null) { yield Math.max(1, r.$wait); return null; } return r; }
        if (f && f.$fn) return yield* callFn(f, A); if (f && f.$m) return method(f.o, f.$m, A, e.l); return fail(e.l, 'bu funksiya emas'); }
    }
  }
  function method(o, m, A, l) { if (Array.isArray(o)) { if (m === 'push' || m === 'append') { if (o.length < 1e5) o.push(A[0]); return null; } if (m === 'pop') return o.pop(); if (m === 'indexOf' || m === 'index') return o.indexOf(A[0]); if (m === 'join') return o.map(str).join(A[0] ?? ','); } if (typeof o === 'string') { if (m === 'toUpperCase' || m === 'upper') return o.toUpperCase(); if (m === 'toLowerCase' || m === 'lower') return o.toLowerCase(); if (m === 'split') return o.split(A[0] ?? ' '); if (m === 'strip' || m === 'trim') return o.trim(); if (m === 'indexOf' || m === 'find') return o.indexOf(A[0]); } if (typeof o === 'number' && m === 'toFixed') return o.toFixed(A[0]); if (m === 'toString') return str(o); return fail(l, `«${m}» usuli yo'q`); }
  function* callFn(f, A, d) { const E = { v: Object.create(null), up: f.E, fn: true }; if ((G.$depth = (G.$depth || 0) + 1) > 200) { G.$depth = 0; throw new Error('juda chuqur rekursiya'); } for (let i = 0; i < f.$fn.p.length; i++) { const [n, df] = f.$fn.p[i]; E.v[n] = A[i] !== undefined ? A[i] : df ? yield* ev(df, f.E) : null; } const r = yield* body(f.$fn.b, E); G.$depth--; return r instanceof Ret ? r.v : null; }
  function* body(L, E) { for (const s of L) { const r = yield* st(s, E); if (r) return r; } return null; }
  const child = E => py ? E : { v: Object.create(null), up: E };
  function* st(s, E) {
    if (++steps % 400 === 0) yield 1;                       // cheksiz sikl brauzerni qotirmasin
    switch (s.k) {
      case 'ex': yield* ev(s.e, E); return null; case 'seq': for (const x of s.L) yield* st(x, E); return null; case 'let': E.v[s.n] = s.e ? yield* ev(s.e, E) : null; return null; case 'fn': E.v[s.n] = { $fn: s, E }; return null; case 'global': E.gl = [...(E.gl || []), ...s.L]; return null;
      case 'set': { const t = s.to; let v = yield* ev(s.op ? { k: 'bin', o: s.op, a: t, b: s.e, l: s.l } : s.e, E); if (t.k === 'var') { let q; if (py) { let r = E; while (r.up) r = r.up; q = (E.gl || []).includes(t.n) ? r : E; } else q = find(E, t.n) || E; q.v[t.n] = v; } else if (t.k === 'idx') { const o = yield* ev(t.o, E), i = yield* ev(t.i, E); if (!o || typeof o !== 'object') fail(s.l, "bunga qiymat berib bo'lmaydi"); if (Array.isArray(o) && !(i >= 0 && i < 1e5)) fail(s.l, 'indeks noto\'g\'ri'); if (String(i).startsWith('__')) fail(s.l, 'taqiqlangan nom'); o[i] = v; } else { const o = yield* ev(t.o, E); if (!o || typeof o !== 'object' || o === G.Math || o === G.Serial || t.n.startsWith('__')) fail(s.l, "bunga qiymat berib bo'lmaydi"); o[t.n] = v; } return null; }
      case 'if': return (yield* ev(s.c, E)) ? yield* body(s.a, child(E)) : s.b ? yield* body(s.b, child(E)) : null;
      case 'while': while (yield* ev(s.c, E)) { const r = yield* body(s.b, child(E)); if (r === BRK) break; if (r instanceof Ret) return r; if (++steps % 50 === 0) yield 1; } return null;
      case 'for': { const F2 = child(E); if (s.i) yield* st(s.i, F2); while (!s.c || (yield* ev(s.c, F2))) { const r = yield* body(s.b, child(F2)); if (r === BRK) break; if (r instanceof Ret) return r; if (s.s) yield* st(s.s, F2); if (++steps % 50 === 0) yield 1; } return null; }
      case 'each': { const L = yield* ev(s.e, E); if (!Array.isArray(L) && typeof L !== 'string') fail(s.l, 'for uchun ro\'yxat kerak'); for (const x of L) { E.v[s.n] = x; const r = yield* body(s.b, E); if (r === BRK) break; if (r instanceof Ret) return r; } return null; }
      case 'ret': return new Ret(s.e ? yield* ev(s.e, E) : null); case 'break': return BRK; case 'continue': return CNT;
    }
    return null;
  }
  const top = { v: Object.create(null), up: null }; yield* body(tree, top); const g = n => top.v[n] && top.v[n].$fn ? top.v[n] : null;
  if (!py) { if (g('setup')) yield* callFn(g('setup'), []); const lp = g('loop'); while (lp) { yield* callFn(lp, []); yield 1; } } else if (g('loop') && !g('main')) { if (g('setup')) yield* callFn(g('setup'), []); for (; ;) { yield* callFn(g('loop'), []); yield 1; } }
}

// ---------------- qurilmada ishga tushirish ----------------
export function progRun(d) {
  progStop(d); const P = d.prog, py = P.lang === 'py'; P.out = `Starting ${d.name} (${py ? 'Python' : 'JavaScript'})...\n`; const say = t => { P.out += t + '\n'; if (P.out.length > 8000) P.out = P.out.slice(-6000); d.net.emit('prog', d); }, t0 = d.net.time;
  const G = Object.assign(Object.create(null), { HIGH: 1023, LOW: 0, INPUT: 0, OUTPUT: 1, IN: 0, OUT: 1, pinMode: () => null, digitalWrite: (p, v) => { pinWrite(d, p, v === true || v >= 1 ? 1023 : 0); return null; }, analogWrite: (p, v) => { pinWrite(d, p, Math.max(0, Math.min(1023, Math.round(v)))); return null; }, customWrite: (p, v) => { pinWrite(d, p, +v || 0); return null; }, digitalRead: p => pinRead(d, p) >= 512 ? 1023 : 0, analogRead: p => pinRead(d, p), customRead: p => pinRead(d, p), delay: ms => ({ $wait: ms }), sleep: s => ({ $wait: s * 1000 }), millis: () => Math.round((d.net.time - t0) * 1000), uptime: () => d.net.time - t0, print: (...a) => { say(a.map(x => G.$str(x)).join(' ')); return null; }, len: a => a == null ? 0 : a.length, str: v => G.$str(v), int: v => Math.trunc(Number(v)), float: v => Number(v), parseInt: v => parseInt(v), parseFloat: v => parseFloat(v), Number: v => Number(v), String: v => G.$str(v), abs: v => Math.abs(v), min: (...a) => Math.min(...(Array.isArray(a[0]) ? a[0] : a)), max: (...a) => Math.max(...(Array.isArray(a[0]) ? a[0] : a)), round: (v, n = 0) => Math.round(v * 10 ** n) / 10 ** n, random: () => Math.random(), map: (v, a, b, x, y) => (v - a) * (y - x) / (b - a) + x, range: (a, b, c = 1) => { if (b == null) { b = a; a = 0; } if (!c || Math.abs((b - a) / c) > 1e5) throw new Error('range juda katta'); const o = []; for (let i = a; c > 0 ? i < b : i > b; i += c) o.push(i); return o; } });
  G.Math = Object.assign(Object.create(null), { PI: Math.PI, floor: v => Math.floor(v), ceil: v => Math.ceil(v), round: v => Math.round(v), abs: v => Math.abs(v), sqrt: v => Math.sqrt(v), sin: v => Math.sin(v), cos: v => Math.cos(v), pow: (a, b) => a ** b, min: (...a) => Math.min(...a), max: (...a) => Math.max(...a), random: () => Math.random() }); G.Serial = Object.assign(Object.create(null), { println: (...a) => G.print(...a), print: (...a) => G.print(...a), begin: () => null }); G.console = Object.assign(Object.create(null), { log: (...a) => G.print(...a) });
  let tree; try { tree = parse(P.code, py); } catch (e) { say('Xato (SyntaxError): ' + e.message); return; }
  const run = d.run = { it: runTree(tree, G, py), at: d.net.time }; const step = () => {
    if (d.run !== run) return; if (!isOn(d)) return progStop(d);
    try { const r = run.it.next(); if (r.done) { d.run = null; say(`${d.name} dasturi tugadi`); return; } d.net.schedule(r.value === 1 ? 0.02 : r.value / 1000, step); } catch (e) { d.run = null; say('Xato: ' + e.message); }
  }; step();
}
export function progStop(d) { if (!d.run) return; d.run = null; d.prog.out += `${d.name} stopped.\n`; d.net.emit('prog', d); }
