// Ko'z bilan ko'rish uchun: 214-xonaga bir nechta qurilma qo'yib, haqiqiy yo'l bilan kabel ulaydi. classroom.html?test&demo=1
export default async function (list, links) {
  for (let k = 0; k < 250 && !window.__oxu; k++) await new Promise(r => setTimeout(r, 100));
  const o = window.__oxu, L = o.lab215, G = o.gear, net = o.net, out = []; document.querySelector('#help').classList.remove('on'); L.reset(); if (!document.querySelector('#bCam').textContent.includes('1-')) document.querySelector('#bCam').click();
  const run = window.__rn = async s => { for (let k = 0; k < s * 30; k++) { o.step(1 / 30); if (k % 10 === 0) await new Promise(r => setTimeout(r, 0)); } };
  const look = window.__look = async (x, y, z) => { for (let k = 0; k < 2; k++) { const e = o.avatar.eyeWorld(), dx = x - e.x, dz = z - e.z; o.view(Math.atan2(-dx, -dz), Math.atan2(y - e.y, Math.hypot(dx, dz))); await run(0.35); } };
  const port = (d, n) => { const q = net.byName(d); return n === 'Console' ? q.console : n === 'RS 232' ? q.rs232 : q.ifaces.get(n) || [...q.ifaces.values()][0]; };
  window.__put = async (pid, px, pz, x, y, z) => { L.give(pid, true); o.tp(px, 0, pz); await run(0.3); await look(x, y, z); const n = new Set(G.on.keys()); if (!G.aim) { const w = G.why; L.consume(); return pid + ':' + w; } G.spot.onInteract('E'); for (let k = 0; k < 200 && (G.on.size === n.size || o.busy); k++) await run(0.1); return [...G.on.keys()].find(k => !n.has(k)); };
  window.__link = async (a, b, c, d, t) => { o.takeCable(t); await run(0.3); if (!o.H || o.H.type !== t) return 'kabel olinmadi ' + t; o.plugPort(port(a, b)); await run(0.2); o.plugPort(port(c, d)); await run(0.2); const l = port(a, b).link; return [a, c, t, !!l && net.cableOk(l), l && l.m && +l.m.toFixed(2)].join(); };
  for (const p of list) out.push(await window.__put(...p)); for (const l of links) out.push(await window.__link(...l)); return out;
}
