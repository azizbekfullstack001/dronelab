// Doska yadrosi: tekshirish, amallar, shakl tanish.   node tools/tests/board-core.mjs
import * as B from '../../js/oxu/boardcore.js';
let ok = 0, bad = 0; const T = (n, c) => { c ? ok++ : (bad++, console.log('XATO', n)); };
const wob = (f, n = 60, a = 3) => { const p = []; for (let i = 0; i <= n; i++) { const [x, y] = f(i / n); p.push(x + Math.sin(i * 1.7) * a, y + Math.cos(i * 2.3) * a); } return p; };
const path = V => u => { const L = V.slice(1).map((v, i) => Math.hypot(v[0] - V[i][0], v[1] - V[i][1])), S = L.reduce((a, b) => a + b); let d = u * S; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = Math.min(1, d / L[i]); return [V[i][0] + (V[i + 1][0] - V[i][0]) * k, V[i][1] + (V[i + 1][1] - V[i][1]) * k]; } d -= L[i]; } };
const R = p => (B.recognise(p) || {}).t;
T('doira', R(wob(u => [500 + 120 * Math.cos(u * 6.2), 400 + 118 * Math.sin(u * 6.2)])) === 'ell');
T('ellips', R(wob(u => [500 + 220 * Math.cos(u * 6.2), 400 + 90 * Math.sin(u * 6.2)])) === 'ell');
T("to'rtburchak", R(wob(path([[100, 100], [400, 104], [396, 300], [102, 296], [100, 104]]))) === 'rect');
T('burchakdan emas boshlangan', R(wob(path([[250, 100], [400, 100], [400, 300], [100, 300], [100, 100], [245, 100]]))) === 'rect');
{ const t = B.recognise(wob(path([[300, 100], [450, 340], [150, 340], [300, 100]]))); T('uchburchak', t && t.t === 'poly' && t.p.length === 6); }
{ const t = B.recognise(wob(path([[300, 100], [420, 220], [300, 340], [180, 220], [300, 100]]))); T('romb', t && t.t === 'poly' && t.p.length === 8); }
{ const t = B.recognise(wob(u => [100 + 500 * u, 200 + 12 * u])); T('gorizontal chiziq', t && t.t === 'line' && t.p[1] === t.p[3]); }
T("yozuv shaklga aylanmaydi", !R(wob(u => [100 + 300 * u, 200 + 60 * Math.sin(u * 25)])));
T('harf S', !R(wob(u => [200 + 60 * Math.sin(u * 6.28), 100 + 200 * u])));
const pen = { i: 'a1', z: 1, t: 'pen', c: '#1d4ed8', w: 5, p: [1, 2, 3, 4] };
T('toza', !!B.clean(pen)); T('noto\'g\'ri tur', !B.clean({ ...pen, t: 'script' })); T('NaN', !B.clean({ ...pen, p: [1, 'x', 2, 3] })); T('rang', B.clean({ ...pen, c: 'url(x)' }).c === '#1b1f2a'); T('id', !B.clean({ ...pen, i: '<b>' })); T('katta', B.clean({ ...pen, w: 1e9 }).w === 260); T('ortiqcha maydon', !('x' in B.clean({ ...pen, x: 1 })));
T('matn chegarasi', B.clean({ i: 't', z: 1, t: 'text', c: '#1d4ed8', w: 40, p: [0, 0], s: 'a'.repeat(999) }).s.length === 300);
const mk = () => ({ v: 0, bg: null, o: [] }), a = mk(), b = mk(), ops = [{ k: 'add', o: [{ ...pen, z: 5 }] }, { k: 'add', o: [{ ...pen, i: 'b1', z: 3 }] }, { k: 'add', o: [{ ...pen, i: 'c1', z: 4, t: 'er' }] }];
for (const q of ops) B.applyOp(a, q); for (const q of [ops[2], ops[0], ops[1]]) B.applyOp(b, q); T('tartib farq qilmaydi', JSON.stringify(a.o) === JSON.stringify(b.o) && a.o.map(o => o.i).join() === 'b1,c1,a1');
B.applyOp(a, { k: 'del', i: ['b1'] }); T("o'chirish", a.o.length === 2); B.applyOp(a, { k: 'clr', bg: 'white' }); T('tozalash', !a.o.length && a.bg === 'white'); T("noma'lum amal", !B.applyOp(a, { k: 'eval' })); T('null', !B.applyOp(a, null));
for (let i = 0; i < 700; i++) B.applyOp(a, { k: 'add', o: [{ ...pen, i: 'n' + i }] }); T('chegara', a.o.length === B.MAXOBJ);
{ const p = []; for (let i = 0; i < 4000; i++) p.push(i / 3, 300 + 200 * Math.sin(i / 9)); T('soddalashtirish', B.simplify(p).length <= B.MAXPTS * 2); }
T('tanlash', B.hit([pen, { i: 'r', z: 2, t: 'rect', c: '#1d4ed8', w: 4, p: [100, 100, 300, 200] }], 200, 150).i === 'r'); T('teng tomon', B.straighten('rect', [0, 0, 100, 60])[3] === 100);
console.log(`doska yadrosi: ${ok} ok, ${bad} xato`); process.exit(bad ? 1 : 0);
