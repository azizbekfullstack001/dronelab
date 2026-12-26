// Brauzerda (classroom.html?test): kamera va odam tanasi devor, eshik, zinapoya va shkaflar ichiga kirmaydi. Haqiqiy tugmalar bilan yurib tekshiriladi.
// Konsol: await (await import('/tools/tests/ui-cam.js')).default(qavat, 3 | 1, 'xona' | 'zina')
export default async function (L = 0, person = 3, part = 'xona', ms = 38000, from = 0) {
  const o = window.__oxu, T = await import('/vendor/three/three.module.js'), R = o.renderer, ro = R.render, FH = 3.6, y = L * FH, cam = o.camera, t0 = performance.now(), out = { cam: [], tana: [] }; let n = 0, maxBody = 0, hid = 0;
  const K = (c, d) => document.body.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, bubbles: true })), wp = b => b.getWorldPosition(new T.Vector3()), btn = document.querySelector('#bCam'); document.querySelector('#help').classList.remove('on');
  if (btn.textContent.includes('3') !== (person === 3)) btn.click(); if (!o.occ.furn.length) o.occ.measure();
  const names = ['haR', 'haL', 'foR', 'foL', 'ftR', 'ftL', 'toeR', 'toeL', 'knR', 'knL', 'head'].filter(k => o.avatar.bones[k]), solid = b => b.kind === 'wall' || b.kind === 'door' || b.kind === 'furn';
  const depth = (p, b) => Math.min(p.x - b.x0, b.x1 - p.x, p.y - b.y0, b.y1 - p.y, p.z - b.z0, b.z1 - p.z);
  const check = tag => {
    n++; cam.updateMatrixWorld(); const head = o.P.position.clone().add(new T.Vector3(0, 1.5, 0)), c = cam.position, pts = [c.clone()]; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push(new T.Vector3(u, v, -1).unproject(cam));
    for (const p of pts) { const b = o.occ.inside(p); if (b) { out.cam.push(`${tag}: kamera ${b.kind} ichida ${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`); break; } const d = p.clone().sub(head), l = d.length(); if (l > 0.05) { const f = o.occ.sweep(head, d.divideScalar(l), l, 0); if (f < l - 0.02) { out.cam.push(`${tag}: bosh va kamera orasida to'siq (${f.toFixed(2)} < ${l.toFixed(2)}) @${o.P.position.x.toFixed(2)},${o.P.position.z.toFixed(2)}`); break; } } }
    if (person === 3) { if (!o.avatar.model.visible) hid++; o.avatar.root.updateMatrixWorld(true); for (const k of names) { const p = wp(o.avatar.bones[k]), b = o.occ.inside(p); if (b && solid(b)) { const d = depth(p, b); if (d > maxBody) maxBody = d; if (d > 0.03) out.tana.push(`${tag}: ${k} ${b.kind} ichida ${d.toFixed(2)} @${o.P.position.x.toFixed(2)},${o.P.position.z.toFixed(2)}`); } } }
  };
  const mc = new MessageChannel(), tick = () => new Promise(r => { mc.port1.onmessage = r; mc.port2.postMessage(0); });
  try {
    R.render = () => { }; const spots = [];
    if (part === 'xona') for (const [x0, x1, z0, z1] of [[-11.5, -0.5, -4, 4], [0.4, 2.6, -4, 4], [3.4, 8.6, -4, 4], [-11.5, 8.8, -7.3, -5]]) for (let x = x0; x <= x1; x += 1.45) for (let z = z0; z <= z1; z += 1.45) { const p = new T.Vector3(x, y + 0.5, z); if (!o.world.colliders.some(c => p.y >= (c.y0 ?? -1) && p.y <= (c.y1 ?? 2.6) && x > c.x0 - 0.3 && x < c.x1 + 0.3 && z > c.z0 - 0.3 && z < c.z1 + 0.3)) spots.push([x, y, z]); }
    else for (const z of [-6.9, -5.6, -4.2, -2.5]) for (const x of [9.9, 10.7, 11.9, 12.6]) { const g = o.bld.groundAt(x, z, y + (x > 11.25 ? 0.9 : 2.7), true); if (L < 1 || z < -6.2) spots.push([x, g, z]); }
    let done = 0; for (const s of spots.slice(from)) { if (performance.now() - t0 > ms) break; done++; await tick();
      for (const open of [0, 1]) { if (open && part !== 'xona') break; o.doors.load(open ? Object.fromEntries(o.doors.list.map(d => [d.id, 1])) : {}); if (open && done % 3) continue;
        for (let a = 0; a < 8; a++) { const yaw = a * Math.PI / 4 + 0.12 * (done % 5); o.tp(...s); o.view(yaw, person === 3 ? [0.32, 0, 0.8, -0.2][a % 4] : 0); o.step(1 / 60); o.step(1 / 60); const keys = a % 3 === 2 ? ['KeyD'] : a % 3 === 1 ? ['KeyW', 'ShiftLeft'] : ['KeyW']; for (const k of keys) K(k, 1); for (let i = 0; i < 48; i++) { o.step(1 / 30); if (i % 4 === 3) check(`${s.map(v => v.toFixed(1))}/${a}${open ? 'o' : ''}`); }
          for (const k of keys) K(k, 0); for (let i = 0; i < 6; i++) { o.view(yaw + i * 0.6, 0.2); o.step(1 / 30); check(`${s.map(v => v.toFixed(1))}/${a} burilish`); } } } }
    return { L, person, part, nuqta: `${done}/${spots.length}`, tekshiruv: n, yashirin: hid, kamera: out.cam.length, tana: out.tana.length, engChuqur: +maxBody.toFixed(3), misol: [...out.cam.slice(0, 12), ...out.tana.slice(0, 16)], ms: Math.round(performance.now() - t0) };
  } finally { R.render = ro; o.doors.load({}); for (const k of ['KeyW', 'KeyD', 'ShiftLeft']) K(k, 0); }
}
