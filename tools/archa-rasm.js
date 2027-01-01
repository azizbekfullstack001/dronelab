// img/archa.webp va img/archa.json ni tayyorlaydi (LED lar joyi bilan). Brauzerda: (await import('/tools/archa-rasm.js')).renderArcha(1000)
import * as THREE from 'three';
import { buildArcha } from '../js/common/archa.js';

export function renderArcha(px) {
  const h = 2, t = buildArcha({ h, gifts: true }), sc = new THREE.Scene(), AR = .74, H = 2.32, cam = new THREE.PerspectiveCamera(18, AR, .1, 40); t.userData.halo.visible = t.userData.starGlow.visible = false; sc.add(t); t.rotation.y = .5;
  sc.add(new THREE.HemisphereLight(0xdfeaff, 0x3b4a44, 1.7)); const k = new THREE.DirectionalLight(0xfff0d8, 2.6); k.position.set(-2, 3, 3); sc.add(k); const b = new THREE.DirectionalLight(0x9cc4ff, 1.4); b.position.set(3, 1, -2); sc.add(b);
  const dist = H / 2 / Math.tan(9 * Math.PI / 180); cam.position.set(0, 1.45, dist); cam.lookAt(0, h * .485, 0);
  const cv = document.createElement('canvas'); cv.width = Math.round(px * AR); cv.height = px; const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.setSize(cv.width, px, false); R.render(sc, cam);
  const out = document.createElement('canvas'); out.width = cv.width; out.height = px; out.getContext('2d').drawImage(cv, 0, 0);
  const v = new THREE.Vector3(), P = t.userData.P, pts = []; t.updateMatrixWorld(true); for (let i = 0; i < t.userData.n; i++) { v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(t.matrixWorld); const z = v.z; v.project(cam); if (z > -.06) pts.push({ x: v.x * .5 + .5, y: .5 - v.y * .5, i }); }
  v.set(0, h, 0).applyMatrix4(t.matrixWorld).project(cam); const star = { x: v.x * .5 + .5, y: .5 - v.y * .5 };
  sc.traverse(o => { o.geometry && o.geometry.dispose(); o.material && [].concat(o.material).forEach(m => m.dispose()); }); R.dispose(); R.forceContextLoss(); return { img: out, pts, star, ratio: AR };
}

