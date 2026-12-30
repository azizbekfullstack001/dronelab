// Kabelni devor bo'ylab tartibli tortish.
//  1) yo'l: chizilgan nuqtalar (yoki eng qisqa yo'l) bo'yicha faqat tik va yotiq bo'laklar; eshik, deraza, doska va rasmlar aylanib o'tiladi;
//  2) chizish: kabelning bir uchi ulangach devorga qaraladi, belgilangan balandliklarga o'zi tekislanadigan nuqtalar qo'yiladi.
import * as THREE from 'three';
import { FH, backDoors, levelOf } from './building.js';
import { zoneAt } from './zones.js';
import { sfx } from '../common/audio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TY = 3.06, LOW = 0.1;
const PRE = [[LOW, 'plintus'], [0.4, 'rozetka balandligi'], [1.1, 'stol usti'], [2.36, 'eshik usti'], [TY, 'shift osti']];

export function createWallPath({ scene, shell, face, RECT, around, run, rise, near, ctx, LM, trunkMesh }) {
  // ---------------- devordagi to'siqlar: [bo'ylab boshi, oxiri, pastki, yuqori, eshikmi] ----------------
  const obs = new Map(), key = (L, k, e) => L + k + e, E = (R, e) => e === 0 ? R[2] : e === 1 ? R[1] : e === 2 ? R[3] : R[0];
  { const bb = new THREE.Box3(), boxes = shell.map(m => bb.setFromObject(m).clone()).filter(b => !b.isEmpty() && b.max.y - b.min.y > 0.08);
    for (const L of [-1, 0, 1]) for (const k of L === 0 ? ['A', 'M', 'B', 'H'] : ['A', 'B', 'H']) { const R = RECT(k, L), f = L * FH; for (let e = 0; e < 4; e++) {
      const ax = e % 2 ? 'z' : 'x', nx = e % 2 ? 'x' : 'z', lo = e % 2 ? R[2] : R[0], hi = e % 2 ? R[3] : R[1], c = E(R, e), sg = e === 0 || e === 3 ? 1 : -1, list = [];
      for (const b of boxes) { if (b.max.y < f + 0.05 || b.min.y > f + 3.2) continue; const d0 = sg > 0 ? b.min[nx] - c : c - b.max[nx], d1 = sg > 0 ? b.max[nx] - c : c - b.min[nx], len = b.max[ax] - b.min[ax]; if (d0 < -0.14 || d0 > 0.16 || d1 < 0.004 || d1 > 0.36 || len < 0.12 || len > 5.2 || b.max.y - b.min.y > 2.9) continue; if (d1 - d0 < 0.012 && b.min.y < f + 0.03) continue;      // pastki bo'yoq paneli to'siq emas
        const a = Math.max(lo, b.min[ax]), z = Math.min(hi, b.max[ax]); if (z - a > 0.1) list.push([a, z, b.min.y, b.max.y, false]); }
      if ((k !== 'H' && e === 0) || (k === 'H' && e === 2)) for (const d of backDoors(L)) if (k === 'H' || d.k === k) list.push([d.x - d.w / 2 - 0.12, d.x + d.w / 2 + 0.12, f - 1, f + 2.3, true]);
      obs.set(key(L, k, e), list); } }
  }
  // bitta devor bo'lagi: s0 → s1, y balandlikda; to'siqlar atrofidan o'tadi. Natija: [[s, y]] va eshiklar soni
  function hop(L, k, e, s0, s1, y) {
    const up = s1 >= s0, a = Math.min(s0, s1), b = Math.max(s0, s1), f = L * FH, all = obs.get(key(L, k, e)) || [], M = 0.06, cut = []; let doors = 0;
    for (const o of all) { if (y < o[2] - 0.03 || y > o[3] + 0.03 || o[0] > b || o[1] < a) continue; if (!o[4] && (a > o[0] && a < o[1] || b > o[0] && b < o[1])) continue; cut.push([Math.max(a, o[0] - M), Math.min(b, o[1] + M), o]); }
    cut.sort((p, q) => p[0] - q[0]); const gr = []; for (const c of cut) { const g = gr[gr.length - 1]; if (g && c[0] < g[1] + 0.2) { g[1] = Math.max(g[1], c[1]); g[2].push(c[2]); } else gr.push([c[0], c[1], [c[2]]]); }
    const out = [[a, y]]; for (const [p, q, os] of gr) {
      const door = os.some(o => o[4]); if (door) doors++; const clear = v => !all.some(o => v > o[2] - 0.03 && v < o[3] + 0.03 && o[0] < q && o[1] > p); let hi = Math.max(...os.map(o => o[3])) + 0.06, lo = Math.min(...os.map(o => o[2])) - 0.06;
      for (let i = 0; i < 12 && !clear(hi); i++) hi += 0.1; for (let i = 0; i < 12 && lo > f + 0.06 && !clear(lo); i++) lo -= 0.1; const okLo = !door && lo > f + 0.06, okHi = hi < f + 3.2, v = okLo && (!okHi || y - lo < hi - y) ? lo : okHi ? hi : y; out.push([p, y], [p, v], [q, v], [q, y]); }
    out.push([b, y]); return { pts: up ? out : out.reverse(), doors };
  }
  // xona perimetri bo'ylab a → b (bir xil balandlikda): ikki tomondan qisqarog'i va eshigi kami
  function walk(L, k, a, b, y) {
    const R = RECT(k, L); let best = null; for (const flip of [false, true]) {
      const r = around(R, L, a, b, flip), seg = []; let len = 0, doors = 0; for (let i = 1; i < r.length; i++) { const n = r[i].n, e = n.z > 0.5 ? 0 : n.x < -0.5 ? 1 : n.z < -0.5 ? 2 : 3, ax = e % 2 ? 'z' : 'x', h = hop(L, k, e, r[i - 1].p[ax], r[i].p[ax], y), c = E(R, e); doors += h.doors; const ps = h.pts.map(([s, v]) => ax === 'x' ? V(s, v, c) : V(c, v, s)); for (let j = 1; j < ps.length; j++) { len += ps[j].distanceTo(ps[j - 1]); seg.push([ps[j - 1], ps[j], n]); } }
      const cost = len + doors * 3; if (!best || cost < best.cost) best = { seg, cost }; } return best.seg;
  }
  // bo'lak haqiqiy devor yuzasiga tushiriladi (pastki panel devordan biroz oldinga chiqqan: o'sha joyda kanal ham pog'ona hosil qiladi)
  function lay(seg) {
    const out = []; for (const [a, b, n] of seg) { const d = b.clone().sub(a), len = d.length(); if (len < 0.004) continue; d.divideScalar(len); const inn = Math.min(0.04, len / 3), dep = p => { const q = face(p, n); return Math.max(-0.02, Math.min(0.2, q.clone().sub(p).dot(n))); }, da = dep(a.clone().addScaledVector(d, inn)), db = dep(b.clone().addScaledVector(d, -inn)), at = (u, w) => a.clone().addScaledVector(d, u).addScaledVector(n, w);
      if (Math.abs(da - db) < 0.012) out.push([at(0, da), at(len, da), n]); else { let lo = 0, hi = len; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; Math.abs(dep(at(m, 0)) - da) < 0.012 ? lo = m : hi = m; } out.push([at(0, da), at(lo, da), n], [at(hi, db), at(len, db), n]); } }
    return out;
  }
  const nodeOf = q => ({ L: q[0], p: V(q[1], q[2], q[3]), n: V(q[4], 0, q[5]), k: zoneAt(q[1] + q[4] * 0.3, q[3] + q[5] * 0.3, q[0]) });
  function link(a, b) {                       // a, b: { L, k, p }
    if (a.L === b.L && a.k === b.k) { const s = walk(a.L, a.k, a.p, b.p, a.p.y), l = s.length ? s[s.length - 1] : null, e = l ? l[1] : a.p, n = l ? l[2] : near(RECT(a.k, a.L), b.p).n; if (Math.abs(b.p.y - e.y) > 0.01) s.push([e.clone(), e.clone().setY(b.p.y), n]); return s; }
    const up = (q, y) => { const w = near(RECT(q.k, q.L), q.p); return [w.p.clone().setY(q.p.y), w.p.clone().setY(y), w.n]; }, s1 = up(a, a.L * FH + TY), s2 = up(b, b.L * FH + TY), r = run(a.L, a.k, s1[1], b.L, b.k, s2[1]); return [s1, ...r.segs, ...(a.L === b.L ? [] : [null]), [s2[1], s2[0], s2[2]]];
  }
  // A, B — port joylari; w — chizilgan nuqtalar ([] — yo'lni dastur tanlaydi)
  function route(A, B, w) {
    const nd = (w || []).map(nodeOf).filter(q => q.k !== 'S'), za = where(A), zb = where(B), same = za.L === zb.L && za.k === zb.k, h0 = nd.length ? (nd[0].L === za.L && nd[0].k === za.k ? nd[0].p.y - za.L * FH : TY) : same ? LOW : TY, last = nd[nd.length - 1], h1 = last ? (last.L === zb.L && last.k === zb.k ? last.p.y - zb.L * FH : TY) : h0;
    const a = rise(A, h0), b = rise(B, h1), list = [{ L: a.L, k: a.k, p: a.w }, ...nd, { L: b.L, k: b.k, p: b.w }], raw = []; for (let i = 1; i < list.length; i++) raw.push(...link(list[i - 1], list[i]));
    const segs = lay(raw.filter(Boolean)), pts = [...a.pts.slice(0, -1)]; if (za.L !== zb.L || nd.some(q => q.L !== za.L)) { const r = run(a.L, a.k, a.w, b.L, b.k, b.w); if (!nd.length) return { pts: [...a.pts, ...r.pts.slice(1, -1), ...b.pts.slice().reverse()], segs: [...a.segs, ...r.segs, ...b.segs] }; }      // qavatlararo: tik kabel lotogi
    for (const [p, q] of segs) pts.push(p, q); pts.push(...b.pts.slice(0, -1).reverse()); return { pts, segs: [...lay(a.segs), ...segs, ...lay(b.segs)] };
  }
  const where = A => { const it = A.item, s = it && it.spot, L = s ? s.L : levelOf(it ? it.stand.y : A.pos.y), k = zoneAt(A.pos.x, A.pos.z, L); return { L, k: k === 'S' ? 'H' : k }; };
  // yo'l o'zi tanlanganda: bir xonaning o'rtasida yonma-yon turgan stollar orasida devorga borib kelish shart emas
  function wanted(A, B) { if (A.item && A.item === B.item) return false; const a = where(A), b = where(B); if (a.L !== b.L || a.k !== b.k) return true; const R = RECT(a.k, a.L), d = Math.hypot(A.pos.x - B.pos.x, A.pos.z - B.pos.z); return d > 1.6 && Math.max(near(R, A.pos).d, near(R, B.pos).d) < 1.9; }

  // ---------------- chizish ----------------
  const pen = new THREE.Group(), mk = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, toneMapped: false, depthWrite: o === 1 }), solid = mk(0xff9d1f, 1), soft = mk(0x35d07f, 0.75), dotG = new THREE.CircleGeometry(0.035, 24), cur = new THREE.Group(), ring = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.062, 32), mk(0x35d07f, 1)); cur.add(ring); pen.name = 'wallPen'; pen.userData.hand = 1; pen.visible = false; const done = new THREE.Group(), next = new THREE.Group(); pen.add(done, next, cur); scene.add(pen);
  // grab — ko'chirilayotgan nuqta, hit — qaralgan nuqta yoki bo'lak
  let on = false, at = null, why = '', tick = 0, sig = '', len = 0, grab = -1, back = null, hit = null; const wipe = g => { for (const m of [...g.children]) { m.removeFromParent(); m.geometry !== dotG && m.geometry.dispose(); } };
  const ribbon = (g, segs, m) => { let l = 0; for (const [a, b, n] of segs) { const d = b.clone().sub(a), k = d.length(); if (k < 0.005) continue; l += k; d.divideScalar(k); const u = V().crossVectors(n, d), q = new THREE.Mesh(new THREE.PlaneGeometry(k + 0.018, 0.018), m); q.position.copy(a).lerp(b, 0.5).addScaledVector(n, 0.012); q.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, u, n)); g.add(q); } return l; };
  const H = () => ctx.held(), way = () => { const h = H(); return h ? h.way ||= [] : []; };
  const start = () => { const h = H(); if (!h || !h.anchor) return null; const z = where(h.anchor); return { z, A: h.anchor }; };
  function find() {                           // qaralgan devor nuqtasi, balandligi tekislangan
    why = ''; const P = ctx.P.position, L = levelOf(P.y + 0.05), k = zoneAt(P.x, P.z, L); if (k === 'S') return why = 'Zinapoyada chizib bo\'lmaydi: kabel lotokdan o\'tadi', null; const R = RECT(k, L), o = ctx.camera.getWorldPosition(V()), d = ctx.camera.getWorldDirection(V()), h = Math.hypot(d.x, d.z); if (h < 0.15) return null;
    const tx = Math.abs(d.x) < 1e-4 ? 99 : ((d.x > 0 ? R[1] : R[0]) - o.x) / d.x, tz = Math.abs(d.z) < 1e-4 ? 99 : ((d.z > 0 ? R[3] : R[2]) - o.z) / d.z, t = Math.min(tx, tz); if (!(t > 0.1) || t * h > 6.5) return why = 'Devorga yaqinroq boring', null; const n = tx < tz ? V(-Math.sign(d.x), 0, 0) : V(0, 0, -Math.sign(d.z)), q = o.addScaledVector(d, t); let y = q.y - L * FH, name = '';
    y = Math.max(LOW, Math.min(TY, y)); const w = way(), p = grab >= 0 ? w[grab - 1] || w[grab + 1] : w[w.length - 1]; if (p && p[0] === L && Math.abs(y - (p[2] - L * FH)) < 0.14) y = p[2] - L * FH; else { const s = PRE.find(x => Math.abs(x[0] - y) < 0.13); y = s ? s[0] : Math.round(y * 20) / 20; } name = (PRE.find(x => Math.abs(x[0] - y) < 0.01) || [])[1] || '';
    const ax = n.x ? 'z' : 'x', e = n.z > 0.5 ? 0 : n.x < -0.5 ? 1 : n.z < -0.5 ? 2 : 3; q[ax] = Math.round(q[ax] * 20) / 20; if (p && p[0] === L && Math.abs(q[ax] - (ax === 'x' ? p[1] : p[3])) < 0.14 && Math.abs(p[4] - n.x) + Math.abs(p[5] - n.z) < 0.1) q[ax] = ax === 'x' ? p[1] : p[3];      // oldingi nuqta ustida: chiziq tik tushadi
    const Y = L * FH + y, bad = (obs.get(key(L, k, e)) || []).find(o2 => q[ax] > o2[0] && q[ax] < o2[1] && Y > o2[2] && Y < o2[3]); if (bad) return why = bad[4] ? "Eshik o'rni: sal chetroqqa qarang" : "Bu joy band: bo'sh devorga qarang", null;
    return { L, k, p: V(q.x, Y, q.z), n, name, y };
  }
  // qaralgan joyda mavjud nuqta (n) yoki ikki nuqta orasidagi chiziq (s) bormi
  function pick() {
    hit = null; if (grab >= 0) return; const P = ctx.P.position, L = levelOf(P.y + 0.05), k = zoneAt(P.x, P.z, L); if (k === 'S') return; const R = RECT(k, L), o = ctx.camera.getWorldPosition(V()), d = ctx.camera.getWorldDirection(V()), tx = Math.abs(d.x) < 1e-4 ? 99 : ((d.x > 0 ? R[1] : R[0]) - o.x) / d.x, tz = Math.abs(d.z) < 1e-4 ? 99 : ((d.z > 0 ? R[3] : R[2]) - o.z) / d.z, q = o.addScaledVector(d, Math.min(tx, tz)), w = way(); let best = 0.11;
    w.forEach((n, i) => { if (n[0] !== L) return; const r = Math.hypot(n[1] - q.x, n[2] - q.y, n[3] - q.z); if (r < best) { best = r; hit = { n: i }; } }); if (hit) return; const c = V(), ln = new THREE.Line3(); best = 0.07;
    for (const [i, segs] of bits) for (const [a, b, m] of segs) { ln.set(a, b); ln.closestPointToPoint(q, true, c); const r = c.distanceTo(q); if (r < best) { best = r; hit = { s: i, L, p: c.clone(), n0: m }; } }
  }
  let bits = [];
  function draw() {
    const w = way(), S = start(); wipe(done); wipe(next); len = 0; bits = []; const nd = w.map(nodeOf), live = grab >= 0 && at ? nd.map((n, i) => i === grab ? at : n) : nd; let q = null;
    if (S) { const f = live[0] || at, h0 = f && f.L === S.z.L && f.k === S.z.k ? f.p.y - S.z.L * FH : TY, a = rise(S.A, h0); len += ribbon(done, lay(a.segs), live.length ? solid : soft); q = { L: a.L, k: a.k, p: a.w }; }
    live.forEach((n, i) => { if (q) { const g = lay(link(q, n).filter(Boolean)); bits.push([i, g]); len += ribbon(done, g, grab >= 0 && (i === grab || i === grab + 1) ? soft : solid); } q = n; const h = hit && hit.n === i, m = new THREE.Mesh(dotG, h || i === grab ? soft : solid); m.position.copy(face(n.p.clone(), n.n)).addScaledVector(n.n, 0.014); m.rotation.y = Math.atan2(n.n.x, n.n.z); if (h) m.scale.setScalar(1.6); done.add(m); });
    const h = H(); if (h && h.B && q) { const B = ctx.anchor(h.B); if (B) { const b = rise(B, q.p.y - q.L * FH), g = lay(link(q, { L: b.L, k: b.k, p: b.w }).filter(Boolean)); bits.push([w.length, g]); len += ribbon(done, g, solid) + ribbon(done, lay(b.segs), solid); } }
    const add = at && grab < 0 && !hit && !(h && h.B); if (add && q) len += ribbon(next, lay(link(q, at).filter(Boolean)), soft); if (at) { cur.position.copy(face(at.p.clone(), at.n)).addScaledVector(at.n, 0.016); cur.rotation.y = Math.atan2(at.n.x, at.n.z); } cur.visible = !!at;
  }
  function toggle(v = !on) { const h = H(); if (v && !h) return false; on = v; sig = ''; grab = -1; back = null; hit = null; pen.visible = on; at = null; if (!on) { wipe(done); wipe(next); } sfx.click(); return true; }
  const item = { id: 'wallPen', kind: 'wall', sub: 'pen', level: 0, label: '', devs: [], dev: null, n: V(0, 0, 1), stand: V(), center: V(), ports: () => [], fits: () => false, on: () => true,
    hint: () => {
      const n = way().length, end = ` &nbsp;|&nbsp; <kbd>L</kbd> Tortish &nbsp;|&nbsp; <kbd>Q</kbd> Bekor qilish`; if (grab >= 0) return at ? `<b>Nuqta ko'chirilmoqda</b> &nbsp; <kbd>E</kbd> Shu yerga qo'yish &nbsp;|&nbsp; <kbd>Q</kbd> Joyida qoldirish` : `<b>${why || 'Devorga qarang'}</b> &nbsp;|&nbsp; <kbd>Q</kbd> Joyida qoldirish`;
      if (hit && hit.n != null) return `<b>Kabel nuqtasi</b> &nbsp; <kbd>E</kbd> Ko'chirish &nbsp;|&nbsp; <kbd>X</kbd> Shu nuqtani o'chirish${end}`; if (hit) return `<b>Kabel chizig'i</b> &nbsp; <kbd>E</kbd> Bu yerga nuqta qo'shish${end}`;
      const x = n ? ` &nbsp;|&nbsp; <kbd>X</kbd> Oxirgisini o'chirish` : ''; if (H() && H().B) return `<b>Kabel yo'li</b> · ${Math.round(len * LM)} m &nbsp;|&nbsp; Nuqta yoki chiziqqa qarang${end}`;
      return at ? `<b>Kabel yo'li</b> · ${Math.round(at.y * 100)} sm${at.name ? ', ' + at.name : ''} · ${Math.round(len * LM)} m &nbsp; <kbd>E</kbd> Nuqta qo'yish${x}${end}` : `<b>${why || 'Devorga qarang'}</b>${x}${end}`; },
    onInteract: k => {
      if (k !== 'E') return true; const w = way(), put = a => [a.L, +a.p.x.toFixed(2), +a.p.y.toFixed(3), +a.p.z.toFixed(2), a.n.x, a.n.z];
      if (grab >= 0) { if (!at) return true; w[grab] = put(at); grab = -1; back = null; sig = ''; sfx.snap(); return true; }
      if (hit && hit.n != null) { grab = hit.n; back = w[grab].slice(); hit = null; sig = ''; sfx.click(); return true; }
      if (hit) { w.splice(hit.s, 0, put({ L: hit.L, p: hit.p, n: hit.n0 })); grab = hit.s; back = null; hit = null; sig = ''; sfx.click(); return true; }
      const h = H(), z = w[w.length - 1]; if (!at || (h && h.B)) return true; if (z && z[0] === at.L && Math.hypot(z[1] - at.p.x, z[2] - at.p.y, z[3] - at.p.z) < 0.06) return true; w.push(put(at)); sig = ''; sfx.snap(); return true; } };
  const drop = () => { if (grab < 0) return false; if (back) way()[grab] = back; else way().splice(grab, 1); grab = -1; back = null; sig = ''; sfx.click(); return true; };        // ko'chirishni bekor qilish
  const undo = () => { if (!on || !way().length) return false; if (grab >= 0) return drop(); if (hit && hit.n != null) way().splice(hit.n, 1); else if (!H().B) way().pop(); else return false; hit = null; sig = ''; sfx.click(); return true; };
  function update(dt) {
    if (!on) return; if (!H()) return toggle(false); if ((tick += dt) < 0.07) return; tick = 0; at = ctx.using() ? null : find(); pick(); const s = [way().length, grab, hit && (hit.n != null ? 'n' + hit.n : 's' + hit.s), at && [at.L, at.k, at.p.x, at.p.y, at.p.z].join(), why].join('|'); if (s !== sig) { sig = s; draw(); }
    item.stand.copy(ctx.P.position); item.center.copy(at ? at.p : ctx.P.position); item.level = levelOf(ctx.P.position.y + 0.05);
  }
  return { route, wanted, where, toggle, undo, drop, get hit() { return hit; }, get grab() { return grab; }, get bits() { return bits; }, update, item, obs, hop, walk, find, get on() { return on; }, get at() { return at; }, get len() { return len; }, pen };
}
