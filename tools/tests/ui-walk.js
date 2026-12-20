// Brauzerda (classroom.html?test): yurishda tayanch oyoq polda sirg'anmasligini o'lchaydi.
// Konsol: await (await import('/tools/tests/ui-walk.js')).default()
export default async function () {
  for (let k = 0; k < 250 && !window.__oxu; k++) await new Promise(r => setTimeout(r, 100));
  const o = window.__oxu, T = await import('/vendor/three/three.module.js'), wp = b => b.getWorldPosition(new T.Vector3()), res = {}, bad = []; document.querySelector('#help').classList.remove('on'); if (!document.querySelector('#bCam').textContent.includes('3-')) document.querySelector('#bCam').click();
  const K = (c, d) => document.body.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, bubbles: true }));
  const run = (name, keys, speed, at = [1.5, -3.5], yaw = Math.PI) => {
    const G = o.avatar.gait, prev = {}; let slip = 0, n = 0, mx = 0, minY = 9, ik = 0, arm = 0; o.P.position.set(at[0], 0, at[1]); o.view(yaw, 0.3); for (let i = 0; i < 30; i++) o.step(1 / 60); for (const k of keys) K(k, 1); for (let i = 0; i < 40; i++) o.step(1 / 60); const p0 = o.P.position.clone();
    for (let i = 0; i < 60; i++) {
      o.step(1 / 60); o.avatar.root.updateMatrixWorld(true); const F = o.avatar.fwd(); arm += wp(o.avatar.bones.haL).sub(o.P.position).dot(F) * wp(o.avatar.bones.ftL).sub(o.P.position).dot(F);
      for (const s of ['R', 'L']) { const t = wp(o.avatar.bones['toe' + s]), a = wp(o.avatar.bones['ft' + s]), st = !G.f[s].sw; minY = Math.min(minY, t.y); ik = Math.max(ik, a.distanceTo(G.ankle(s))); if (st && prev[s]) { const d = Math.hypot(t.x - prev[s].x, t.z - prev[s].z) * 60; slip += d; n++; mx = Math.max(mx, d); } prev[s] = st ? t : null; }
    }
    for (const k of keys) K(k, 0); const r = { tezlik: +o.P.position.distanceTo(p0).toFixed(2), sirganish: +(slip / Math.max(1, n)).toFixed(3), eng: +mx.toFixed(2), uchY: +minY.toFixed(3), ikXato: +ik.toFixed(3), tos: +G.drop.toFixed(3), qolOyoq: +arm.toFixed(2) };
    for (let i = 0; i < 70; i++) o.step(1 / 60); r.toxtash = ['R', 'L'].map(s => { const h = G.home(s, o.P.rotation.y), f = G.f[s]; return +Math.hypot(f.x - h.x, f.z - h.z).toFixed(3); }); res[name] = r;
    if (r.sirganish > 0.08) bad.push(`${name}: oyoq sirg'anyapti ${r.sirganish} m/s`); if (r.uchY < -0.03) bad.push(`${name}: oyoq polga kirgan ${r.uchY}`); if (r.ikXato > 0.04) bad.push(`${name}: oyoq joyiga yetmayapti ${r.ikXato}`); if (speed && Math.abs(r.tezlik - speed) > 0.5) bad.push(`${name}: tezlik ${r.tezlik}`); if (Math.max(...r.toxtash) > 0.07) bad.push(`${name}: to'xtaganda oyoqlar yig'ilmadi ${r.toxtash}`); if (name === 'oldinga' && r.qolOyoq > 0) bad.push("qo'l shu tomondagi oyoq bilan chiqyapti");
  };
  run('oldinga', ['KeyW'], 1.85); run('yugurish', ['KeyW', 'ShiftLeft'], 3.5); run('orqaga', ['KeyS'], 1.85, [1.5, 3.5]); run('yonga', ['KeyD'], 1.85, [1.5, 3.5], Math.PI / 2); run('qiya', ['KeyW', 'KeyD'], 1.85, [1.5, -3.5], Math.PI + 0.78); return { bad, res };
}
