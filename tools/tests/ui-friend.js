// Brauzerda (classroom.html?test): do'st avatari — 12 Hz joylashuv xabarlari bo'yicha yurish, yugurish va zinapoya. Tarmoqqa hech narsa yuborilmaydi.
// Konsol: await (await import('/tools/tests/ui-friend.js')).default()
export default async function () {
  const o = window.__oxu, T = await import('/vendor/three/three.module.js'), { RemotePlayers } = await import('/js/common/remote3d.js'), { loadHuman } = await import('/js/common/human3d.js'), R = o.renderer, ro = R.render, res = {}, bad = [];
  const K = (c, d) => document.body.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, bubbles: true })), wp = b => b.getWorldPosition(new T.Vector3());
  const rp = new RemotePlayers(o.scene, () => loadHuman(), { ik: true, terrain: o.bld });
  try {
    R.render = () => { }; document.querySelector('#help').classList.remove('on');
    const run = async (name, x, y, z, yaw, keys, n) => {
      o.tp(x, y, z); o.view(yaw, 0.1); for (let i = 0; i < 30; i++) o.step(1 / 60); rp.remove('sinov'); const send = () => { const p = o.P.position, r = v => +v.toFixed(2); rp.set('sinov', { x: r(p.x), y: r(p.y), z: r(p.z), ry: r(o.P.rotation.y), sp: r(o.avatar.walk.speed) }); };
      send(); const F = rp.map.get('sinov'); for (let i = 0; i < 100 && !F.ready; i++) await new Promise(r => setTimeout(r, 50));
      for (const k of keys) K(k, 1); let slip = 0, cnt = 0, pen = 0, ik = 0, far = 0, jerk = 0, vp = null, last = null; const prev = {}, vs = [];
      for (let i = 0; i < n; i++) {
        o.step(1 / 60); if (i % 5 === 0) send(); rp.update(1 / 60); const a = F.a, G = a.gait; a.root.updateMatrixWorld(true); if (i < 25) { last = F.pos.clone(); continue; }
        const v = Math.hypot(F.pos.x - last.x, F.pos.z - last.z) * 60; last = F.pos.clone(); vs.push(v); if (vp != null) jerk = Math.max(jerk, Math.abs(v - vp)); vp = v;
        for (const s of ['R', 'L']) { const f = G.f[s], t = wp(a.bones['toe' + s]), e = wp(a.bones['ft' + s]).distanceTo(G.ankle(s)); pen = Math.min(pen, t.y - o.bld.groundAt(t.x, t.z, F.pos.y + 0.35, false)); if (!f.sw) { ik = Math.max(ik, e); if (e > 0.04) far++; if (prev[s]) { slip += Math.hypot(t.x - prev[s].x, t.z - prev[s].z) * 60; cnt++; } } prev[s] = f.sw ? null : t; }
      }
      for (const k of keys) K(k, 0); for (let i = 0; i < 30; i++) o.step(1 / 60);
      const r = res[name] = { tezlik: +(vs.reduce((a, b) => a + b, 0) / vs.length).toFixed(2), sakrash: +jerk.toFixed(2), sirganish: +(slip / Math.max(1, cnt)).toFixed(3), chuqurlik: +pen.toFixed(3), ikXato: +ik.toFixed(3), uzoqKadr: +(far / Math.max(1, cnt)).toFixed(3), y: +F.pos.y.toFixed(2) };
      if (r.sirganish > 0.12) bad.push(`${name}: sirg'anish ${r.sirganish}`); if (r.chuqurlik < -0.06) bad.push(`${name}: oyoq polga kirgan ${r.chuqurlik}`); if (r.uzoqKadr > 0.08) bad.push(`${name}: oyoq yetmayapti ${r.uzoqKadr}`); if (r.sakrash > 1.6) bad.push(`${name}: tezlik sakrayapti ${r.sakrash}`);
    };
    await run('yurish', -11, 0, -6.2, -Math.PI / 2, ['KeyW'], 200); await run('yugurish', -11, 0, -6.2, -Math.PI / 2, ['KeyW', 'ShiftLeft'], 170);
    await run('chiqish', 12.25, 0, -6.7, Math.PI, ['KeyW'], 220); await run('tushish', 10.2, 3.6, -6.7, Math.PI, ['KeyW'], 220);
    return { bad, res };
  } finally { R.render = ro; rp.clear(); }
}
