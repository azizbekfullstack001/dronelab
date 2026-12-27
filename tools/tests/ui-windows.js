// Derazalar ustiga hech narsa (logo, banner, rozetka, soat, lavha, kabel-kanal) tushmasligi: har bir tabaqa oynasi oldidagi 30 sm bo'shliqqa nur otiladi.
// Oynaning o'zigacha yetib borgan nur — toza; undan oldin to'xtagani — to'siq. Ishlatish: await (await import('/tools/tests/ui-windows.js')).default()
export default async function () {
  const T = await import('three'), { WINDOWS } = await import('/js/oxu/window.js'), sc = window.__oxu.scene; sc.updateMatrixWorld(true);
  const all = [], bad = [], ray = new T.Raycaster(), V = (x, y, z) => new T.Vector3(x, y, z); sc.traverse(m => { if (m.isMesh && !m.isSkinnedMesh && m.geometry.attributes.position) all.push(m); }); let rays = 0;
  for (const { m, w, h } of WINDOWS) {
    const n = V(0, 0, 1).transformDirection(m), k = w > 1.4 ? 2 : 1, sw = w / k, hits = new Set();
    for (let i = 0; i < k; i++) for (let a = 0; a <= 5; a++) for (let b = 0; b <= 6; b++) {
      const p = V(-w / 2 + sw * i + 0.08 + (sw - 0.16) * a / 5, -h / 2 + 0.08 + (h - 0.34) * b / 6, 0).applyMatrix4(m).addScaledVector(n, 0.32); rays++;
      ray.set(p, n.clone().negate()); ray.far = 0.4; const q = ray.intersectObjects(all, false)[0]; if (!q) hits.add('oyna topilmadi'); else if (q.distance < 0.3) hits.add(`${q.object.name || q.object.parent.name || q.object.geometry.type} ${q.distance.toFixed(3)}`);
    }
    if (hits.size) bad.push([V(0, 0, 0).applyMatrix4(m).toArray().map(v => +v.toFixed(2)), [...hits].slice(0, 4)]);
  }
  return { windows: WINDOWS.length, rays, bad };
}
