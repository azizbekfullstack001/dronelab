// Brauzerda (classroom.html?test&demo=1): yo'l ko'rsatkich — har bir mashg'ulotning har bir qismi uchun joy va u yergacha yo'l bor; boshqa qavatdan ham, jamoada ham.
// Konsol: await (await import('/tools/tests/ui-gps.js')).default()
export default async function () {
  const o = window.__oxu, T = await import('/vendor/three/three.module.js'), R = o.renderer, ro = R.render, bad = [], out = {}, FH = 3.6, inWall = p => o.occ.fix.find(b => b.kind === 'wall' && p.x > b.x0 && p.x < b.x1 && p.y + 0.5 > b.y0 && p.y + 0.5 < b.y1 && p.z > b.z0 && p.z < b.z1); const keep = JSON.stringify(o.net.extra.lesson), conf = window.confirm; let steps = 0, slow = 0;
  try {
    R.render = () => { }; window.confirm = () => true; const spots = [[-1.7, 0, 2.9], [6, FH, 1], [-5, -FH, -6.2]];
    for (let i = 0; i < o.LESSONS.length; i++) {
      const L = o.LESSONS[i]; o.startLesson(i, false); const row = out[L.id] = [];
      for (let k = 0; k < L.steps.length; k++) {
        o.net.extra.lesson = { id: L.id, done: Array(k).fill(true) }; const names = [];
        for (const s of spots) { o.tp(...s); o.step(0.01); const t0 = performance.now(), g = o.gps.resolve(); steps++; if (!g) { bad.push(`${L.id}.${k + 1}: joy topilmadi`); break; } const st = g.it.stand, path = o.findPath(o.P.position.clone(), st.clone()); slow = Math.max(slow, performance.now() - t0); names.push(g.dev || g.it.id); if (!path || !path.length) bad.push(`${L.id}.${k + 1}: yo'l yo'q (${s})`); else { const e = path[path.length - 1]; if (e.distanceTo(st) > 0.3) bad.push(`${L.id}.${k + 1}: yo'l manzilga yetmaydi ${e.distanceTo(st).toFixed(2)}`); let a = o.P.position.clone(); for (const b of path) { for (let u = 0; u <= 1; u += 0.05) { const w = inWall(a.clone().lerp(b, u)); if (w) { bad.push(`${L.id}.${k + 1}: yo'l devordan o'tgan`); u = 2; } } a = b; } } }
        row.push([...new Set(names)].join('/'));
      }
    }
    // jamoa: do'st PC lardan birida ishlayotgan bo'lsa — belgi bo'sh turganini ko'rsatadi; ikkalasi band bo'lsa — kim ishlayotganini aytadi
    const pp = o.gps.ctx.peers; try {
      const k = o.LESSONS.findIndex(l => l.id === 'L2'), sp = n => o.items.find(x => x.dev && x.dev.name === n).stand; o.startLesson(k, false); o.net.extra.lesson = { id: 'L2', done: [true, true, true] }; o.tp(-1.7, 0, 2.9); o.step(0.01); const jamoa = [];
      for (const n of ['PC1', 'PC2', 'PC3', 'PC4']) { const s = sp(n); o.gps.ctx.peers = () => [{ nick: 'dost', x: s.x, y: s.y, z: s.z }]; const g = o.gps.resolve(); jamoa.push(`${n} band → ${g.dev}`); if (g.dev === n) bad.push(`jamoa: ${n} band, lekin belgi ham o'sha yerda`); }
      o.net.extra.lesson = { id: 'L2', done: [true, true, true, true] }; const s = sp('PC1'); o.gps.ctx.peers = () => [{ nick: 'dost', x: s.x, y: s.y, z: s.z }]; const g = o.gps.resolve(); if (!(g.dev === 'PC1' && g.other && g.other.nick === 'dost')) bad.push("jamoa: yagona joyda do'st ko'rsatilmadi"); out.jamoa = jamoa;
    } finally { o.gps.ctx.peers = pp; }
    return { bad, mashgulot: o.LESSONS.length, sinov: steps, engSekin: +slow.toFixed(1), out };
  } finally { R.render = ro; window.confirm = conf; o.net.extra.lesson = JSON.parse(keep); }
}
