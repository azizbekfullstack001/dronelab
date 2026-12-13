// Bosh sahifa uchun 3D qismlar (faqat kerak bo'lganda yuklanadi):
//  • Saralash laboratoriyasining asl robot qo'li — kursorga teskari kinematika bilan cho'ziladi
//  • Arduino UNO ning asl GLB modeli — bir marta tepadan render qilinib, rasm sifatida ishlatiladi
import * as THREE from 'three';
import { makeStation, placeStation, setArm, HOME } from './sort/model.js';
import { G, ik } from './sort/geom.js';
import { loadGLBScene } from './vrlab/glb.js';

// ---------------- robot qo'l ----------------
export function createArm(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  R.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c4cf, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(.4, .9, .6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -.5, right: .5, top: .5, bottom: -.5, near: .1, far: 3 }); sun.shadow.bias = -.0005;
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.ShadowMaterial({ opacity: .16 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const st = makeStation(); placeStation(st, 'all'); scene.add(st);
  if (st.userData.wires) st.userData.wires.visible = false;
  // faqat robot qo'l va rangli qutilar: diqqat qo'lda bo'lsin
  for (const p of st.userData.parts) p.visible = p.userData.step === 'qol' || /quti$/.test(p.userData.label || '');
  st.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const cam = new THREE.PerspectiveCamera(32, 1, .01, 10);
  const look = new THREE.Vector3(0, .1, -.14);
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  const cur = { ...HOME }, tgt = { ...HOME };
  const SH = new THREE.Vector3(G.BASE_X, G.H0, G.BASE_Z);   // yelka bo'g'imi
  let still = 0, moving = 0, wide = true;

  const api = {
    angles: cur,
    resize(w, h) {
      R.setSize(w, h, false); cam.aspect = w / h; wide = w / h > 1.05;
      cam.position.set(look.x + (wide ? .3 : .12), look.y + .3, look.z + (wide ? .72 : .9)); cam.lookAt(look); cam.updateProjectionMatrix();
      plane.setFromNormalAndCoplanarPoint(new THREE.Vector3().subVectors(cam.position, look).setY(0).normalize(), new THREE.Vector3(G.BASE_X, 0, G.BASE_Z + .07));
    },
    // nx, ny: kanvasdagi kursor (-1..1); null — avtomatik harakat
    update(dt, t, nx, ny) {
      let p;
      if (nx == null) p = new THREE.Vector3(Math.cos(t * .6) * .15, .05 + Math.sin(t * 1.2) * .04, G.BASE_Z + .12 + Math.sin(t * .6) * .06);
      else { ndc.set(nx, ny); ray.setFromCamera(ndc, cam); p = ray.ray.intersectPlane(plane, hit) ? hit.clone() : null; }
      if (p) {
        p.y = Math.max(.012, p.y);
        const v = p.clone().add(new THREE.Vector3(0, G.GRIP, 0)).sub(SH), L = G.L1 + G.L2 - .004;
        if (v.length() > L) p.copy(SH).add(v.setLength(L)).sub(new THREE.Vector3(0, G.GRIP, 0));
        const a = ik(p.x, p.y, p.z);
        if (a) { tgt.b = THREE.MathUtils.clamp(a.b > 270 ? 0 : a.b, 0, 180); tgt.s = THREE.MathUtils.clamp(a.s, 0, 180); tgt.e = THREE.MathUtils.clamp(a.e, 0, 180); }
      }
      // servolar cheklangan tezlikda buriladi (≈ 300°/s)
      let mv = 0;
      for (const k of ['b', 's', 'e']) { const d = tgt[k] - cur[k], s = Math.sign(d) * Math.min(Math.abs(d), 300 * dt); cur[k] += s; mv += Math.abs(s); }
      moving = mv / Math.max(dt, 1e-3);
      still = moving < 20 ? still + dt : 0;
      tgt.g = still > .35 ? 40 : 120; cur.g += (tgt.g - cur.g) * Math.min(1, dt * 8);
      setArm(st, cur.b, cur.s, cur.e, cur.g);
      return moving;
    },
    render() { R.render(scene, cam); },
    dispose() { R.dispose(); }
  };
  return api;
}

// ---------------- Arduino UNO: tepadan ko'rinish ----------------
// Modelning eng yupqa o'qi kameraga qaratiladi, uzun tomoni gorizontal. Natija: shaffof fonli kanvas.
export async function renderArduino(px = 1600) {
  const { root } = await loadGLBScene('models/arduino_uno.glb');
  const g = new THREE.Group(); g.add(root); g.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(g), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  g.position.sub(c);
  const axes = [['x', size.x], ['y', size.y], ['z', size.z]].sort((a, b) => a[1] - b[1]);
  const thin = axes[0][0], long = axes[2][0];
  const pivot = new THREE.Group(); pivot.add(g);
  // yupqa o'q → +Y (tepaga), uzun o'q → X
  if (thin === 'x') pivot.rotation.z = Math.PI / 2; else if (thin === 'z') pivot.rotation.x = -Math.PI / 2;
  pivot.updateMatrixWorld(true);
  let b2 = new THREE.Box3().setFromObject(pivot), s2 = b2.getSize(new THREE.Vector3());
  if (s2.z > s2.x) { pivot.rotation.y = Math.PI / 2; pivot.updateMatrixWorld(true); b2 = new THREE.Box3().setFromObject(pivot); s2 = b2.getSize(new THREE.Vector3()); }
  const scene = new THREE.Scene(); scene.add(pivot);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 2.2));
  const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(.3, 1, .4); scene.add(d);
  const W = s2.x, H = s2.z, h = Math.round(px * H / W);
  const M = 1.9, cam = new THREE.OrthographicCamera(-W / 2 * M, W / 2 * M, H / 2 * M, -H / 2 * M, .001, 100);
  cam.position.set(0, b2.max.y + 1, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
  const cv = document.createElement('canvas'); cv.width = px; cv.height = h;
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.outputColorSpace = THREE.SRGBColorSpace; R.setSize(px, h, false); R.render(scene, cam);
  // shaffof chetlarni kesib tashlash (modelning chegara qutisi ishonchsiz)
  const tmp = document.createElement('canvas'); tmp.width = px; tmp.height = h; const tg = tmp.getContext('2d'); tg.drawImage(cv, 0, 0);
  R.dispose(); R.forceContextLoss();
  const px2 = tg.getImageData(0, 0, px, h).data; let x0 = px, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < px; x++) if (px2[(y * px + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const out = document.createElement('canvas'); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1; out.getContext('2d').drawImage(tmp, -x0, -y0);
  return out;
}

// ---------------- bosh qism: uchuvchi dron (models/flying_drone_animation.glb, «hover» animatsiyasi) ----------------
// Kamera ortografik, 1 birlik = 1 CSS piksel: dron ekrandagi (x, y) nuqtaga aniq qo'yiladi.
export async function createFlyingDrone(canvas, onProgress) {
  const { root, byName } = await loadGLBScene('models/flying_drone_animation.glb');
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa8b6, 2.0));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-300, 600, 500); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd8ff, 1.2); rim.position.set(400, 200, -400); scene.add(rim);

  root.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  root.updateMatrixWorld(true);
  // modeldagi «hover» animatsiyasi qismlarni sochib yuboradi — parraklarni o'zimiz aylantiramiz.
  // Bo'g'in markazi parrak o'qida emas: o'qni parrak cho'qqilarining o'rtasidan topamiz va shu nuqta atrofida buramiz.
  const bones = [1, 2, 3, 4].map(i => Object.entries(byName).find(([n]) => n.startsWith(`prop_${i}_jnt`))?.[1]).filter(Boolean);
  const hub = bones.map(() => ({ s: new THREE.Vector3(), n: 0 })), tmp = new THREE.Vector3();
  root.traverse(o => {
    if (!o.isSkinnedMesh) return;
    const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, bl = o.skeleton.bones;
    for (let k = 0; k < si.count; k += 3) { if (sw.getX(k) < .5) continue; const bi = bones.indexOf(bl[si.getX(k)]); if (bi < 0) continue; o.getVertexPosition(k, tmp); hub[bi].s.add(tmp.applyMatrix4(o.matrixWorld)); hub[bi].n++; }
  });
  const wq = new THREE.Quaternion(), inv = new THREE.Matrix4();
  const props = bones.map((b, i) => {
    if (!hub[i].n) return null;
    inv.copy(b.parent.matrixWorld).invert(); b.parent.getWorldQuaternion(wq);
    return { b, q0: b.quaternion.clone(), p0: b.position.clone(), c: hub[i].s.divideScalar(hub[i].n).applyMatrix4(inv), ax: new THREE.Vector3(0, 1, 0).applyQuaternion(wq.invert()).normalize(), dir: i % 2 ? 1 : -1 };
  }).filter(Boolean);
  const spinQ = new THREE.Quaternion(); let ang = 0;

  // o'lchamni 1 birlikka keltirish (animatsiyaning 1-kadri bo'yicha)
  const box = new THREE.Box3(), v = new THREE.Vector3();
  root.traverse(o => { if (o.isSkinnedMesh) { const pa = o.geometry.attributes.position; for (let i = 0; i < pa.count; i += 7) { o.getVertexPosition(i, v); box.expandByPoint(v.applyMatrix4(o.matrixWorld)); } } else if (o.isMesh) box.expandByObject(o); });
  const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), span = Math.max(size.x, size.z) || 1;
  const model = new THREE.Group(); root.position.sub(c); model.add(root); model.scale.setScalar(1 / span);
  const yawG = new THREE.Group(), bankG = new THREE.Group(), place = new THREE.Group();
  yawG.add(model); bankG.add(yawG); place.add(bankG); scene.add(place);
  place.rotation.x = .38;                         // tepadan biroz qiya ko'rinish

  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -5000, 5000); cam.position.z = 1000;
  let W = 1, H = 1;
  return {
    resize(w, h) { W = w; H = h; R.setSize(w, h, false); Object.assign(cam, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 }); cam.updateProjectionMatrix(); },
    // x, y — CSS piksel; px — dron eni; vx, vy — tezlik (px/s); yaw — yo'nalish (rad)
    draw(dt, x, y, px, vx, vy, yaw) {
      ang += dt * (26 + Math.min(14, Math.hypot(vx, vy) / 60));
      for (const p of props) { spinQ.setFromAxisAngle(p.ax, ang * p.dir); p.b.quaternion.copy(spinQ).multiply(p.q0); p.b.position.copy(p.p0).sub(p.c).applyQuaternion(spinQ).add(p.c); }
      place.position.set(x - W / 2, H / 2 - y, 0); place.scale.setScalar(px);
      bankG.rotation.z = THREE.MathUtils.clamp(-vx / 900, -.4, .4);
      bankG.rotation.x = THREE.MathUtils.clamp(vy / 900, -.35, .35);
      yawG.rotation.y = yaw;
      R.render(scene, cam);
    },
    dispose() { R.dispose(); }
  };
}
