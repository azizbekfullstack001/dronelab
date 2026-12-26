// Brauzerda (classroom.html?test): yurishda tayanch oyoq polda sirg'anmasligini o'lchaydi.
// Konsol: await (await import('/tools/tests/ui-walk.js')).default()
export default async function () {
  for (let k = 0; k < 250 && !window.__oxu; k++) await new Promise(r => setTimeout(r, 100));
  const o = window.__oxu, T = await import('/vendor/three/three.module.js'), wp = b => b.getWorldPosition(new T.Vector3()), res = {}, bad = []; document.querySelector('#help').classList.remove('on'); if (!document.querySelector('#bCam').textContent.includes('3-')) document.querySelector('#bCam').click();
  const K = (c, d) => document.body.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, bubbles: true }));
  const run = (name, keys, speed, at = [1.5, -3.5], yaw = Math.PI) => {
    const G = o.avatar.gait, prev = {}; let slip = 0, n = 0, mx = 0, minY = 9, ik = 0, arm = 0; o.tp(at[0], 0, at[1]); o.view(yaw, 0.3); for (let i = 0; i < 30; i++) o.step(1 / 60); for (const k of keys) K(k, 1); for (let i = 0; i < 40; i++) o.step(1 / 60); const p0 = o.P.position.clone();
    for (let i = 0; i < 60; i++) {
      o.step(1 / 60); o.avatar.root.updateMatrixWorld(true); const F = o.avatar.fwd(); arm += wp(o.avatar.bones.haL).sub(o.P.position).dot(F) * wp(o.avatar.bones.ftL).sub(o.P.position).dot(F);
      for (const s of ['R', 'L']) { const t = wp(o.avatar.bones['toe' + s]), a = wp(o.avatar.bones['ft' + s]), st = !G.f[s].sw; minY = Math.min(minY, t.y); ik = Math.max(ik, a.distanceTo(G.ankle(s))); t.fx = G.f[s].x; t.fz = G.f[s].z; if (st && prev[s]) { const d = Math.min(Math.hypot(t.x - prev[s].x, t.z - prev[s].z), G.f[s].pitch < 0 ? Math.hypot(t.fx - prev[s].fx, t.fz - prev[s].fz) : 9) * 60; slip += d; n++; mx = Math.max(mx, d); } prev[s] = st ? t : null; }      // tovonda burilayotganda oyoq uchi emas, tovon o'lchanadi
    }
    for (const k of keys) K(k, 0); const r = { tezlik: +o.P.position.distanceTo(p0).toFixed(2), sirganish: +(slip / Math.max(1, n)).toFixed(3), eng: +mx.toFixed(2), uchY: +minY.toFixed(3), ikXato: +ik.toFixed(3), tos: +(G.base + G.safe).toFixed(3), qolOyoq: +arm.toFixed(2) };
    for (let i = 0; i < 70; i++) o.step(1 / 60); r.toxtash = ['R', 'L'].map(s => { const a = G.leg[s].a, y = o.P.rotation.y, c = Math.cos(y), n = Math.sin(y), f = G.f[s]; return +Math.hypot(f.x - o.P.position.x - a.x * c - a.z * n, f.z - o.P.position.z + a.x * n - a.z * c).toFixed(3); }); res[name] = r;
    if (r.sirganish > (speed > 3 ? 0.1 : 0.05)) bad.push(`${name}: oyoq sirg'anyapti ${r.sirganish} m/s`); if (r.uchY < -0.03) bad.push(`${name}: oyoq polga kirgan ${r.uchY}`); if (r.ikXato > 0.045) bad.push(`${name}: oyoq joyiga yetmayapti ${r.ikXato}`); if (speed && Math.abs(r.tezlik - speed) > 0.5) bad.push(`${name}: tezlik ${r.tezlik}`); if (Math.max(...r.toxtash) > 0.07) bad.push(`${name}: to'xtaganda oyoqlar yig'ilmadi ${r.toxtash}`); if (name === 'oldinga' && r.qolOyoq > 0) bad.push("qo'l shu tomondagi oyoq bilan chiqyapti");
  };
  // zinapoya: har qadam bitta pog'onaga, o'rtasiga tushadi; oyoq pog'ona ichiga kirmaydi, tizza orqaga bukilmaydi
  const stairs = (name, x, y, z, yaw) => {
    const G = o.avatar.gait; let slip = 0, n = 0, pen = 0, ik = 0, far = 0; const prev = {}, land = []; o.tp(x, y, z); o.view(yaw, 0.1); for (let i = 0; i < 30; i++) o.step(1 / 60); K('KeyW', 1); let was = {};
    for (let i = 0; i < 260 && o.bld.groundAt; i++) {
      o.step(1 / 60); o.avatar.root.updateMatrixWorld(true); if (!o.bld.onFlight(o.P.position.x, o.P.position.z)) { if (land.length > 3) break; continue; }
      for (const s of ['R', 'L']) { const f = G.f[s], t = wp(o.avatar.bones['toe' + s]), a = wp(o.avatar.bones['ft' + s]), gr = o.bld.groundAt(t.x, t.z, o.P.position.y + 0.35, false); if (f.sw) pen = Math.min(pen, t.y - gr); if (!f.sw) { const e = a.distanceTo(G.ankle(s)); ik = Math.max(ik, e); if (e > 0.04) far++; } if (!f.sw && was[s]) land.push(+f.gy.toFixed(2)); was[s] = f.sw; if (!f.sw && prev[s]) { slip += Math.hypot(t.x - prev[s].x, t.z - prev[s].z) * 60; n++; } prev[s] = f.sw ? null : t; }
    }
    K('KeyW', 0); for (let i = 0; i < 40; i++) o.step(1 / 60); const d = land.slice(1).map((v, i) => +Math.abs(v - land[i]).toFixed(2)), r = res[name] = { pogona: land, sirganish: +(slip / Math.max(1, n)).toFixed(3), chuqurlik: +pen.toFixed(3), ikXato: +ik.toFixed(3), uzoqKadr: +(far / Math.max(1, n)).toFixed(3) };
    if (d.length < 6 || d.some(v => v > 0.2)) bad.push(`${name}: qadamlar pog'onama-pog'ona emas ${land}`); if (r.sirganish > 0.1) bad.push(`${name}: oyoq sirg'anyapti ${r.sirganish}`); if (r.chuqurlik < -0.05) bad.push(`${name}: oyoq pog'onaga kirgan ${r.chuqurlik}`); if (r.ikXato > 0.1 || r.uzoqKadr > 0.05) bad.push(`${name}: oyoq joyiga yetmayapti ${r.ikXato}`);
  };
  const E = -Math.PI / 2, H = [-9, -6.2], ro = o.renderer.render; o.renderer.render = () => { };
  try {
  run('oldinga', ['KeyW'], 2.2, H, E); run('yugurish', ['KeyW', 'ShiftLeft'], 4.8, [-11, -6.2], E); run('orqaga', ['KeyS'], 2.2, [4, -6.2], E); run('yonga', ['KeyD'], 2.2, H, 0); run('qiya', ['KeyW', 'KeyD'], 2.2, H, E + 0.78);
  document.querySelector('#bCam').click(); run('1-shaxs orqaga', ['KeyS'], 1.32, [4, -6.2], E); run('1-shaxs yonga', ['KeyD'], 1.76, H, 0); document.querySelector('#bCam').click();
  stairs('zinadan chiqish', 12.25, 0, -6.7, Math.PI); stairs('zinadan tushish', 10.2, 3.6, -6.7, Math.PI);
  } finally { o.renderer.render = ro; } return { bad, res };
}
