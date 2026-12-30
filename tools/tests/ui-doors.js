// Eshiklar: har biri faqat bitta tomonga ochiladi va ochiq turganda ham, yopiq turganda ham xonadan yo'lakka yurib o'tib bo'ladi
export default async function () {
  const o = window.__oxu, V = o.P.position.constructor, bad = [], out = [], nap = () => new Promise(r => setTimeout(r, 0)), was = o.doors.state();
  for (const D of o.doors.list) o.doors.set(D, 0, true);
  for (const D of o.doors.list) {
    const y = D.L * 3.6, room = new V(D.x, y, -3.9), hall = new V(D.x, y, -6.2); let sides = new Set();
    for (const from of [room, hall, room]) { o.P.position.copy(from); o.doors.toggle(D, from); sides.add(D.to); o.doors.toggle(D, from); } if (sides.size !== 1) bad.push(`${D.id}: ikki tomonga ochiladi`);
    for (const [a, b, n] of [[new V(D.x - 0.2, y, -6.3), null, 'kirish'], [null, new V(D.x, y, -6.3), 'chiqish']]) for (const open of [0, D.dir]) {
      o.doors.set(D, 0, true); o.doors.set(D, open, true); const inside = [new V(D.x + 0.1, y, -0.9), new V(D.x + (D.k === 'A' ? -1.3 : 0.6), y, -0.6)].find(p => o.findPath(p.clone(), new V(D.x, y, -6.3))); if (!inside) { bad.push(`${D.id}: ${open ? 'ochiq' : 'yopiq'} holatda yo'l yo'q`); continue; }
      const S = a || inside, T = b || inside; o.tp(S.x, y, S.z); let r = null; o.walkTo(T.clone()).then(v => { r = v; }); for (let k = 0; k < 420 && r === null; k++) { o.step(1 / 30); if (k % 25 === 0) await nap(); } if (r !== true) bad.push(`${D.id}: ${n}, ${open ? 'ochiq' : 'yopiq'} eshikdan o'tolmadi`);
    }
    out.push(`${D.id} ${D.dir > 0 ? 'xonaga' : "yo'lakka"} ${D.leaves.map(l => l.s).join()}`);
  }
  o.doors.load(was); return { bad, out };
}
