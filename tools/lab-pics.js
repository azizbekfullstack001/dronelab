// img/labs/*.webp rasmlarini laboratoriyalarning o'z 3D modellaridan olish (faqat ishlab chiquvchi uchun, saytda ishlatilmaydi).
// index.html ochiq brauzerda: const m = await import('/tools/lab-pics.js'); await m.shoot('car')  →  { url, marks }
// marks: har bosqichning rasmdagi o'rni, foizda — js/play/labpics.js ga yoziladi.
import * as THREE from 'three';
const W = 1120, H = 630, V = (...a) => new THREE.Vector3(...a);
const mid = o => new THREE.Box3().setFromObject(o).getCenter(V());
async function model(lab) {
  if (lab === 'car') { const m = await import('/js/car/model.js'), g = m.makeCar(); m.placeForStep(g, 'drive'); const u = g.userData, p = l => u.parts.find(x => x.userData.label === l);
    return { g, dir: V(-.75, .62, -.95), marks: { motors: mid(u.wheels[0]), decks: mid(p("O'rta paluba")).add(V(.03, .004, -.02)), power: mid(p('2×18650 batareya')), wiring: mid(u.wires).add(V(0, .01, 0)), code: mid(p('Arduino UNO')), drive: mid(p('HC-SR04 sensor')) } }; }
  if (lab === 'fire') { const m = await import('/js/fire/model.js'), g = m.makeRobot(); m.placeRobot(g, 'all'); const u = g.userData, p = l => u.parts.find(x => x.userData.label.startsWith(l));
    return { g, dir: V(.95, .62, .9), marks: { shassi: mid(p('Pastki rama')), suv: mid(p('Suv idishi')), sensor: mid(p('3 ta olov')), ulash: mid(u.wires), kod: mid(p('Arduino')), ishga: mid(p('Soplo (')) } }; }
  if (lab === 'sort') { const m = await import('/js/sort/model.js'), g = m.makeStation(); m.placeStation(g, 'all'); { const { ik } = await import('/js/sort/geom.js'), a = ik(0, .12, .02); m.setArm(g, a.b > 270 ? 0 : a.b, a.s, a.e, 100); } g.updateMatrixWorld(true); const u = g.userData, p = l => u.parts.find(x => x.userData.label.startsWith(l));
    return { g, dir: V(.35, .7, 1), marks: { konveyer: mid(p('Rezina lenta')).add(V(-.2, 0, 0)), qol: mid(p('Yelka')), elektronika: mid(p('Rang sensori')), ulash: mid(p('Arduino')), kalibr: mid(p('Qisqich')), kod: mid(p('LCD')), ishga: mid(p('Chiqindi')) } }; }
  if (lab === 'drone') { const m = await import('/js/drone/parts.js'), g = m.makeDrone({}); g.updateMatrixWorld(true); const u = g.userData;
    return { g, dir: V(-.7, .75, -1), marks: { frame: V(-.055, .01, -.055), motors: mid(u.motors[1]), stack: V(0, m.H.FC, 0), solder: V(.03, m.H.ESC_TOP, .03), close: V(0, m.H.TOP, -.03), test: V(0, m.H.BAT + .02, .02), props: mid(u.props[0]).add(V(-.03, 0, .02)), parts: V(0, .018, -.05) } }; }
}
export async function shoot(lab, o = {}) {
  const { g, dir, marks } = await model(lab); g.updateMatrixWorld(true);
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = o.exp || 1.1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const S = new THREE.Scene(); S.background = new THREE.Color(0xdfe5ea); S.add(new THREE.HemisphereLight(0xffffff, 0xaab4be, 2)); g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); S.add(g);
  const b = new THREE.Box3(); g.traverseVisible(m => { if (m.isMesh) b.expandByObject(m); }); const c = b.getCenter(V()), r = b.getSize(V()).length() / 2;
  const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.position.copy(c).add(V(-r, r * 2.6, r * .8)); sun.target.position.copy(c); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -r * 1.4, right: r * 1.4, top: r * 1.4, bottom: -r * 1.4, near: .01, far: r * 7 }); sun.shadow.bias = -.0004; sun.shadow.radius = 5; S.add(sun, sun.target);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(r * 40, r * 40), new THREE.ShadowMaterial({ opacity: .22 })); fl.rotation.x = -Math.PI / 2; fl.position.y = b.min.y - .0005; fl.receiveShadow = true; S.add(fl);
  const cam = new THREE.PerspectiveCamera(26, W / H, r * .02, r * 30), d = (o.dir ? V(...o.dir) : dir).normalize(); cam.position.copy(c).addScaledVector(d, r * (o.k || 3.6)); cam.lookAt(c); cam.updateMatrixWorld(true);
  // modelni kadrga sig'dirish: ko'rinadigan cho'qqilar chegarasi bo'yicha kesim
  let x0 = 1, x1 = -1, y0 = 1, y1 = -1; const v = V(); g.traverseVisible(m => { if (!m.isMesh) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i += 5) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
  const z = Math.max(x1 - x0, y1 - y0) / 2 * 1.16, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; cam.setViewOffset(W, H, (cx + 1 - z) / 2 * W, (1 - cy - z) / 2 * H, W * z, H * z);
  R.render(S, cam); await new Promise(f => setTimeout(f, o.wait || 1500)); R.render(S, cam);
  const url = R.domElement.toDataURL('image/webp', .86), pct = {}; for (const [k, p] of Object.entries(marks)) { const q = p.clone().project(cam); pct[k] = [Math.round((q.x + 1) * 500) / 10, Math.round((1 - q.y) * 500) / 10]; }
  R.dispose(); R.forceContextLoss(); return { url, marks: pct };
}
export const post = async (name, url) => (await fetch('http://127.0.0.1:8099/' + name + '.webp', { method: 'POST', body: await (await fetch(url)).blob() })).text();
