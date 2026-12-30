// Binodagi hamma xona eshiklari: E bilan ochiladi va yopiladi, yopiq eshikdan o'tib bo'lmaydi.
// Har eshik faqat bitta tomonga ochiladi (odatda xona ichiga, mebel xalaqit bersa — yo'lakka); yo'lida turgan odam bir qadam chekinadi.
import * as THREE from 'three';
import { backDoors, FH, LEVELS } from './building.js';

const TH = 0.044, HGT = 2.13, OPEN = Math.PI / 2 * 0.98, R = 0.27;          // qalinlik, balandlik, ochiq burchak, odam radiusi
const box = (list) => { const gs = list.map(([w, h, d, x, y, z]) => new THREE.BoxGeometry(w, h, d).toNonIndexed().translate(x, y, z)), n = gs.reduce((a, g) => a + g.attributes.position.count, 0), out = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const s = gs[0].attributes[k].itemSize, arr = new Float32Array(n * s); let o = 0; for (const g of gs) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(arr, s)); } return out; };

export function buildDoors(bld, world) {
  const wood = world.doorM, steel = new THREE.MeshStandardMaterial({ color: 0xc3c9d1, metalness: 0.8, roughness: 0.28 }), glass = new THREE.MeshStandardMaterial({ color: 0xc9dbe6, roughness: 0.35, metalness: 0.05, emissive: 0x6f8794, emissiveIntensity: 0.35 });
  const hitM = new THREE.MeshBasicMaterial({ visible: false }), list = [];
  const defs = []; for (const L of LEVELS) backDoors(L).forEach(d => defs.push({ id: L + d.id, k: d.k, L, ax: 'z', x: d.x, z: -4.6, w: d.w }));
  // mahalliy (u — ochilish bo'ylab, n — devorga tik) ↔ dunyo koordinatalari
  const world2 = (d, u, n) => d.ax === 'z' ? [d.x + u, d.z + n] : [d.x + n, d.z - u];
  const local2 = (d, x, z) => d.ax === 'z' ? [x - d.x, z - d.z] : [d.z - z, x - d.x];
  const segs = (lf, a) => { const dx = -lf.s * Math.cos(a), dn = lf.s * Math.sin(a), N = lf.N, half = lf.w / N / 2, out = []; for (let k = 0; k < N; k++) { const t = (k + 0.5) * lf.w / N; out.push([lf.u + dx * t, dn * t, Math.abs(dx) * half + 0.024, Math.abs(dn) * half + 0.024]); } return out; };
  // tabaqa shu burchakka mebel yoki devorga tegmasdan ochiladimi
  const clear = (d, s, dir, lw, u) => { const lf = { s, w: lw, u, N: Math.ceil(lw / 0.2) }, y = d.L * FH + 0.5; for (const f of [0.3, 0.6, 0.85, 1]) for (const [cu, cn, hu, hn] of segs(lf, s * dir * OPEN * f)) { if (Math.abs(cn) < 0.16) continue; const [x, z] = world2(d, cu, cn), hx = d.ax === 'z' ? hu : hn, hz = d.ax === 'z' ? hn : hu; if (world.colliders.some(c => !c.door && y >= (c.y0 ?? -1) && y <= (c.y1 ?? 2.6) && x + hx > c.x0 && x - hx < c.x1 && z + hz > c.z0 && z - hz < c.z1)) return false; } return true; };

  // ochiq tabaqa yonidan o'tib, xona va yo'lakning qancha joyiga yetib bo'ladi (13 sm li kataklar; odam eni hisobga olingan)
  const space = (d, ss, dir, lw) => {
    const Q = 0.13, m = 0.335, y = d.L * FH + 0.5, near = world.colliders.filter(c => !c.door && y >= (c.y0 ?? -1) && y <= (c.y1 ?? 2.6) && c.x1 > d.x - 5 && c.x0 < d.x + 5), leaf = ss.flatMap(s => segs({ s, w: lw, u: s * (d.w / 2 - 0.024), N: Math.ceil(lw / 0.2) }, s * dir * OPEN));
    const bad = (u, n) => { if (Math.abs(n) < 0.42 && Math.abs(u) > d.w / 2 - m + 0.02) return true; if (leaf.some(([cu, cn, hu, hn]) => Math.abs(u - cu) < hu + m && Math.abs(n - cn) < hn + m)) return true; const [x, z] = world2(d, u, n); return near.some(c => x > c.x0 - m && x < c.x1 + m && z > c.z0 - m && z < c.z1 + m); };
    let n0 = 0; for (const side of [1, -1]) { const seen = new Set(), st = []; for (let i = -3; i <= 3; i++) if (!bad(i * Q, 0)) st.push([i, 0]); let k = 0; while (st.length) { const [i, j] = st.pop(), id = i + ',' + j; if (seen.has(id) || Math.abs(i) > 30 || j < 0 || j > (side > 0 ? 34 : 20) || bad(i * Q, j * Q * side)) continue; seen.add(id); k++; st.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); } n0 += k; }
    return n0;
  };
  for (const d of defs) {
    const two = d.w > 1.2, lw = two ? d.w / 2 - 0.026 : d.w - 0.05, g = new THREE.Group(); g.position.set(d.x, d.L * FH, d.z); g.rotation.y = d.ax === 'z' ? 0 : Math.PI / 2; bld.levels[d.L].add(g);
    // oshiq-moshiq tomoni va ochilish yo'nalishi: tabaqa to'liq ochilganda odam eng bemalol o'tadigani; teng bo'lsa — xona ichiga
    let best = null; for (const ss of two ? [[-1, 1]] : [[-1], [1]]) for (const dir of [1, -1]) { const fits = ss.every(s => clear(d, s, dir, lw, s * (d.w / 2 - 0.024))), v = (fits ? 1000 : 0) + space(d, ss, dir, lw) * (dir > 0 ? 1.6 : 1); if (!best || v > best.v) best = { ss, dir, v }; }
    const D = { ...d, g, dir: best.dir, to: 0, leaves: [], c: new THREE.Vector3(d.x, d.L * FH + 1.05, d.z), held: 0 };
    for (const s of best.ss) {
      const h = new THREE.Group(), u = s * (d.w / 2 - 0.024), mid = -s * lw / 2, edge = -s * (lw - 0.075); h.position.set(u, 0, 0); g.add(h);
      const add = (geo, m, sh = false) => { const q = new THREE.Mesh(geo, m); q.castShadow = sh; q.receiveShadow = true; h.add(q); return q; };
      add(new THREE.BoxGeometry(lw, HGT, TH).translate(mid, HGT / 2 + 0.008, 0), wood, true);
      add(box([[0.15, 0.78, TH + 0.012, mid + -s * lw * 0.18, 1.5, 0]]), glass);
      add(box([[lw - 0.06, 0.2, TH + 0.008, mid, 0.14, 0], [0.05, 0.17, TH + 0.014, edge, 1.03, 0]]), steel);
      const lever = new THREE.Group(); lever.position.set(edge, 1.06, 0); h.add(lever); const lv = new THREE.Mesh(box([-1, 1].flatMap(k => [[0.02, 0.02, 0.05, 0, 0, k * 0.045], [0.125, 0.02, 0.016, s * 0.052, 0, k * 0.068]])), steel); lever.add(lv);
      const lf = { s, h, lever, w: lw, u, N: Math.ceil(lw / 0.2), a: 0, v: 0, turn: 0, col: [] };
      for (let k = 0; k < lf.N; k++) { const c = { door: D, x0: 0, x1: 0, z0: 0, z1: 0, y0: d.L * FH - 0.6, y1: d.L * FH + 2.4 }; lf.col.push(c); world.colliders.push(c); }
      D.leaves.push(lf);
    }
    // butun o'rinni to'suvchi yupqa to'siq: tabaqa to'liq yopiq turganda tirqish qolmaydi
    const hit = new THREE.Mesh(new THREE.BoxGeometry(d.w, 2.2, 0.12), hitM); hit.position.y = 1.1; hit.userData.door = D; g.add(hit); D.hit = hit; list.push(D); place(D);
  }
  function place(D) { for (const lf of D.leaves) { lf.h.rotation.y = lf.a; lf.lever.rotation.z = lf.s * -0.65 * lf.turn; segs(lf, lf.a).forEach(([cu, cn, hu, hn], k) => { const [x, z] = world2(D, cu, cn), hx = D.ax === 'z' ? hu : hn, hz = D.ax === 'z' ? hn : hu, c = lf.col[k]; c.x0 = x - hx; c.x1 = x + hx; c.z0 = z - hz; c.z1 = z + hz; }); } }
  const goal = (D, lf) => D.to ? lf.s * D.to * OPEN : 0;
  const touches = (D, lf, a, p) => { const [pu, pn] = local2(D, p.x, p.z); return segs(lf, a).some(([cu, cn, hu, hn]) => Math.hypot(pu - Math.max(cu - hu, Math.min(cu + hu, pu)), pn - Math.max(cn - hn, Math.min(cn + hn, pn))) < R); };

  const api = {
    list, onSound: null, onChange: null,
    isOpen: D => D.to !== 0, shut: D => D.to === 0 && D.leaves.every(l => Math.abs(l.a) < 0.012), ready: D => D.to !== 0 && D.leaves.every(l => Math.abs(l.a) > OPEN * 0.8),
    // to'liq ochilgan va to'xtagan (yo'l xaritasida tabaqa shundagina to'siq hisoblanadi: ochilayotgan eshik yo'lni bekitmaydi)
    still: D => D.to !== 0 && D.leaves.every(l => Math.abs(l.a - goal(D, l)) < 0.03),
    // to: 0 — yopiq, boshqasi — ochiq (tomoni eshikning o'ziga bog'liq; eski yozuvdagi teskari tomon ham shunga keltiriladi)
    set(D, to, instant = false) { to = to ? D.dir : 0; if (D.to === to && !instant) return; const was = D.to; D.to = to; D.held = 0; D.side = was || to; if (instant) { for (const l of D.leaves) { l.a = goal(D, l); l.v = 0; } place(D); } else for (const l of D.leaves) l.turn = to ? 1 : 0; api.onChange && api.onChange(D, instant); if (!instant && api.onSound) api.onSound(D, to ? 'open' : 'swing'); },
    toggle(D) { api.set(D, D.to ? 0 : D.dir); },
    // yopilayotgan tabaqa yo'lida turgan odam qaysi tomonga chekinishi kerak (dunyo yo'nalishi) yoki null
    stepBack(p) { for (const D of list) { if (!D.side || Math.abs(p.y - D.L * FH) > 1.2 || D.leaves.every(l => D.to ? Math.abs(l.a) > OPEN * 0.9 : Math.abs(l.a) < 0.05)) continue; const [u, n] = local2(D, p.x, p.z), far = D.leaves[0].w + R + 0.04, k = n * D.side; if (Math.abs(u) > D.w / 2 + R || k < -R || k > far) continue; const s = k < 0.12 ? -D.side : D.side, [ax, az] = world2(D, 0, 0), [bx, bz] = world2(D, 0, s); return new THREE.Vector3(bx - ax, 0, bz - az); } return null; },
    state: () => Object.fromEntries(list.filter(d => d.to).map(d => [d.id, d.to])),
    load(st, instant = true) { for (const d of list) api.set(d, (st && st[d.id]) || 0, instant); },
    // yurish yo'lidagi (p → q kesma bilan kesishgan) hali ochilmagan eshik
    across(p, q, L) { for (const D of list) { if (D.L !== L || api.ready(D)) continue; const [u0, n0] = local2(D, p.x, p.z), [u1, n1] = local2(D, q.x, q.z); if (n0 * n1 > 0 || Math.abs(n0) > 1.5 || n0 === n1) continue; const u = u0 + (u1 - u0) * n0 / (n0 - n1); if (Math.abs(u) < D.w / 2 + 0.15) return D; } return null; },
    // odam qaragan va qo'l yetadigan eshik
    facing(p, yaw, L) { let best = 1.05, r = null; for (const D of list) { if (D.L !== L) continue; const pts = [[D.x, D.z]]; if (D.to) for (const l of D.leaves) { const [cu, cn] = segs(l, l.a)[l.N - 1]; pts.push(world2(D, cu, cn)); } for (const [x, z] of pts) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > 1.75) continue; let a = Math.atan2(-dx, -dz) - yaw; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > (d < 0.6 ? 1.4 : 0.65)) continue; const q = d * 0.4 + a * 0.6; if (q < best) { best = q; r = D; } } } return r; },
    handle(D) { const l = D.leaves[D.leaves.length - 1]; return l.lever.getWorldPosition(new THREE.Vector3()); },
    // qaytaradi: biror tabaqa harakatlandimi
    update(dt, players) {
      let moved = false;
      for (const D of list) for (const lf of D.leaves) {
        const g = goal(D, lf); if (lf.turn > 0) { lf.turn = Math.max(0, lf.turn - dt * 2.6); moved = true; if (lf.turn > 0.72 && D.to && Math.abs(lf.a) < 0.02) { place(D); continue; } }     // avval dasta buriladi, keyin tabaqa qo'zg'aladi
        if (Math.abs(g - lf.a) < 0.002 && Math.abs(lf.v) < 0.01) { if (lf.a !== g) { lf.a = g; lf.v = 0; place(D); moved = true; } continue; }
        const was = lf.a; for (let t = dt; t > 1e-5; t -= 1 / 90) { const s = Math.min(t, 1 / 90); lf.v += ((g - lf.a) * 42 - lf.v * 11.5) * s; lf.a += lf.v * s; }
        if (Math.abs(lf.a) > OPEN + 0.05) { lf.a = Math.sign(lf.a) * (OPEN + 0.05); lf.v = 0; } if (!D.to && lf.a * was < 0) { lf.a = 0; lf.v = 0; }
        if (players.some(p => Math.abs(p.y - D.L * FH) < 1.2 && touches(D, lf, lf.a, p) && !touches(D, lf, was, p))) { lf.a = was; lf.v = 0; D.held += dt; if (D.held > 2.5 && !D.to && D.side) { D.held = 0; api.set(D, D.side); } continue; }      // yo'lida odam bor — eshik kutadi, joy bo'shamasa qayta ochiladi
        place(D); moved = true; if (!D.to && Math.abs(was) > 0.03 && Math.abs(lf.a) <= 0.03 && api.onSound) api.onSound(D, 'close');
      }
      return moved;
    }
  };
  return api;
}
