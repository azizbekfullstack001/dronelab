// Haqiqiy vaqtda yurish-to'xtash-burilish: kadrlar orasidagi vaqt (qotishlar). classroom.html?test&demo=1
// (await import('/tools/tests/bg.js')).start({ j: () => import('/tools/tests/perf-jank.js').then(m => m.default()) })
export default async function () {
  for (let k = 0; k < 400 && !performance.getEntriesByName('oxu: tayyor').length; k++) await new Promise(r => setTimeout(r, 100));
  const o = window.__oxu, ev = (t, c) => document.body.dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true })), nap = ms => new Promise(r => setTimeout(r, ms)); document.querySelector('#help')?.classList.remove('on');
  const fr = []; let on = true, last = performance.now(), spot = ''; const f = () => { const t = performance.now(); fr.push([t - last, spot]); last = t; on && requestAnimationFrame(f); };
  o.tp(-9, 0, 3.9); o.view(-Math.PI / 2, -0.05); await nap(2500); last = performance.now(); requestAnimationFrame(f);
  const go = async (n, p, yaw) => { spot = n; o.tp(...p); o.view(yaw, -0.05); for (let k = 0; k < 3; k++) { ev('keydown', 'KeyW'); for (let i = 0; i < 12; i++) { o.view(yaw + Math.sin(i / 3) * 0.25, -0.05); await nap(75); } ev('keyup', 'KeyW'); await nap(900); } };
  await go('214', [-9, 0, 3.9], -Math.PI / 2); await go('yolak', [-11, 0, -6.2], -Math.PI / 2); await go('215', [4, 0, 1], -Math.PI / 2); await go('114', [-9, -3.6, 3.9], -Math.PI / 2); on = false;
  const st = a => { const v = a.map(x => x[0]).sort((x, y) => x - y), s = v.reduce((x, y) => x + y, 0); return { fps: +(v.length / s * 1000).toFixed(1), p50: Math.round(v[v.length >> 1]), p95: Math.round(v[Math.floor(v.length * 0.95)]), max: Math.round(v.at(-1)), qotish100: v.filter(x => x > 100).length }; };
  return { hammasi: st(fr), ...Object.fromEntries(['214', 'yolak', '215', '114'].map(n => [n, st(fr.filter(x => x[1] === n))])), pr: o.renderer.getPixelRatio() };
}
