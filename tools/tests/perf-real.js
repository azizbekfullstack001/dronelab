// Brauzerda (classroom.html?test): REAL vaqtda yurish tezligi va kadr tezligi — odam ekranda ko'radigan holat (step() qo'lda chaqirilmaydi).
// Konsol: await (await import('/tools/tests/perf-real.js')).default()
export default async function (ms = 2000) {
  for (let k = 0; k < 300 && !window.__oxu; k++) await new Promise(r => setTimeout(r, 100));
  const o = window.__oxu, ev = (t, c) => document.body.dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true })), res = {}; document.querySelector('#help').classList.remove('on');
  const run = async (name, [x, y, z], yaw, keys) => {
    o.tp(x, y, z); o.view(yaw, -0.05); await new Promise(r => setTimeout(r, 500)); keys.forEach(c => ev('keydown', c)); await new Promise(r => setTimeout(r, 350));
    const p0 = o.P.position.clone(), t0 = performance.now(), fr = []; let last = t0; await new Promise(d => { const f = () => { const t = performance.now(); fr.push(t - last); last = t; t - t0 > ms ? d() : requestAnimationFrame(f); }; requestAnimationFrame(f); });
    keys.forEach(c => ev('keyup', c)); const s = (last - t0) / 1000; fr.sort((a, b) => a - b); res[name] = { fps: +(fr.length / s).toFixed(1), p95ms: Math.round(fr[Math.floor(fr.length * 0.95)]), tezlik: +(o.P.position.distanceTo(p0) / s).toFixed(2), chizish: o.renderer.info.render.calls, uchburchak: Math.round(o.renderer.info.render.triangles / 1000) + 'k' };
  };
  await run('yolak yurish', [-11, 0, -6.2], -Math.PI / 2, ['KeyW']); await run('yolak yugurish', [-11, 0, -6.2], -Math.PI / 2, ['KeyW', 'ShiftLeft']);
  await run('214 yurish', [-9, 0, 3.9], -Math.PI / 2, ['KeyW']); await run('215', [5, 0, 3.4], 0.3, ['KeyA']); await run('114 yurish', [-9, -3.6, 3.9], -Math.PI / 2, ['KeyW']); await run('3-qavat yolak', [-11, 3.6, -6.2], -Math.PI / 2, ['KeyW']);
  return res;
}
