// Brauzerda (classroom.html?test&demo=1): marshrut chizig'i hech qachon devordan o'tmaydi — yurganda ham, orqaga qaytganda ham, yo'ldan chetga chiqqanda ham.
// Konsol: await (await import('/tools/tests/ui-route.js')).default()
export default async function (seed = 7) {
  const o = window.__oxu, T = await import('/vendor/three/three.module.js'), R = o.renderer, ro = R.render, FH = 3.6, V = (x, y, z) => new T.Vector3(x, y, z), bad = [], wait = () => new Promise(r => setTimeout(r));
  // yo'l kesmasi devor ichidan o'tadimi (eshik o'rni devorda bo'sh joy bo'lib turadi)
  const walls = o.occ.fix.filter(b => b.kind === 'wall'), inWall = p => walls.find(b => p.x > b.x0 && p.x < b.x1 && p.y + 0.5 > b.y0 && p.y + 0.5 < b.y1 && p.z > b.z0 && p.z < b.z1);
  const cuts = pts => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.ceil(a.distanceTo(b) / 0.05); for (let k = 0; k <= n; k++) { const p = a.clone().lerp(b, k / n); if (inWall(p)) return p.toArray().map(v => +v.toFixed(2)); } } return null; };
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, keep = o.P.position.clone(), old = o.gps.route.get(); let sinov = 0, slow = 0, near = 9;
  try {
    R.render = () => { };
    const stands = o.items.filter(i => i.stand), spots = stands.map(i => i.stand.clone()); for (let k = 0; k < 14; k++) spots.push(V(-11 + rnd() * 19, FH * Math.floor(rnd() * 3 - 1), -5.9 - rnd() * 0.9));      // yo'lakdagi tasodifiy joylar
    const tickAt = (p, what) => { o.tp(p.x, p.y, p.z); o.gps.update(0.31); const pts = o.gps.path; sinov++; if (!pts) return; const c = cuts(pts); if (c && bad.length < 12) bad.push(`${what}: devor ${c}`); };
    for (let k = 0; k < 70; k++) {
      const it = stands[Math.floor(rnd() * stands.length)], S = spots[Math.floor(rnd() * spots.length)], t0 = performance.now(), full = o.findPath(S.clone(), it.stand.clone()); slow = Math.max(slow, performance.now() - t0); if (!full) { bad.push(`${it.id}: yo'l topilmadi`); continue; }
      o.tp(S.x, S.y, S.z); o.gps.route.set({ id: it.id, name: it.label || it.id, stand: it.stand, it }); const way = [S, ...full], line = []; for (let i = 1; i < way.length; i++) { const n = Math.max(1, Math.ceil(way[i - 1].distanceTo(way[i]) / 0.35)); for (let q = 0; q < n; q++) line.push(way[i - 1].clone().lerp(way[i], q / n)); }
      const upTo = Math.floor(line.length * (0.4 + rnd() * 0.55)); for (let q = 0; q < upTo; q++) tickAt(line[q], `${it.id} oldinga`);
      if (!o.gps.route.get()) continue; for (let q = upTo - 1; q >= 0; q -= 2) tickAt(line[q], `${it.id} orqaga`);      // o'tgan yo'lidan qaytadi
      for (let q = 0; q < 6; q++) { const p = line[Math.floor(rnd() * line.length)].clone().add(V((rnd() - 0.5) * 1.6, 0, (rnd() - 0.5) * 1.6)); if (Math.abs(p.y / FH - Math.round(p.y / FH)) < 0.01 && o.bld.walkable(Math.round(p.y / FH), p.x, p.z) && !inWall(p)) tickAt(p, `${it.id} chetga`); }
      for (const p of full.slice(0, -1)) if (Math.abs(p.y / FH - Math.round(p.y / FH)) < 0.01) { const d = Math.min(...walls.filter(b => p.y + 0.5 > b.y0 && p.y + 0.5 < b.y1).map(b => Math.hypot(Math.max(b.x0 - p.x, 0, p.x - b.x1), Math.max(b.z0 - p.z, 0, p.z - b.z1)))); near = Math.min(near, d); }
      if (k % 5 === 4) await wait();
    }
    return { bad, sinov, engSekin: +slow.toFixed(1), devorgacha: +near.toFixed(2) };
  } finally { R.render = ro; if (old) o.gps.route.set(old); else o.gps.route.clear(); o.tp(keep.x, keep.y, keep.z); }
}
