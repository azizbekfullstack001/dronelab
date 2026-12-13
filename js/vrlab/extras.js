// VR laboratoriya qo'shimchalari:
//  • komponentlar vitrinasi — Sxema laboratoriyasidagi barcha elektron komponentlar ikki stolda, nomlari bilan;
//  • kompyuter (sistema bloki) va USB kabel — Arduino ga ulash uchun;
//  • doska — marker bilan yozish uchun chizma qatlami.
import * as THREE from 'three';
import { PARTS } from '../circuit/parts.js';
import { buildPart } from '../circuit/models3d.js';
import { loadGLBScene } from './glb.js';

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
function labelTex(text, sub) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const q = cv.getContext('2d');
  q.fillStyle = '#ffffff'; q.fillRect(0, 0, 512, 128); q.fillStyle = '#f2b705'; q.fillRect(0, 0, 10, 128);
  q.fillStyle = '#1d2421'; q.font = 'bold 40px Segoe UI'; q.fillText(text.length > 22 ? text.slice(0, 21) + '…' : text, 26, 58);
  q.fillStyle = '#7b8580'; q.font = '28px Segoe UI'; q.fillText(sub, 26, 102);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const defProps = def => Object.fromEntries(Object.entries(def.props || {}).map(([k, v]) => [k, v.def]));

// tables: [[x, z, y], ...] — stol usti markazi; o'yinchi −z tomondan yaqinlashadi
export function buildShowcase(scene, tables, PX) {
  const types = Object.keys(PARTS).filter(t => !['wire'].includes(t));
  const per = Math.ceil(types.length / tables.length), out = [];
  types.forEach((type, i) => {
    const def = PARTS[type], [tx, tz, ty] = tables[Math.floor(i / per)], k = i % per;
    const col = k % 5, row = Math.floor(k / 5);
    const p = { id: 'show-' + type, type, x: 0, y: 0, rot: 0, props: defProps(def) };
    let g; try { g = buildPart(p, { noMoving: false, static: true }); } catch (e) { return; }
    const holder = new THREE.Group(); holder.add(g); scene.add(holder);
    const b = new THREE.Box3().setFromObject(g), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    const s = Math.min(PX, 0.2 / Math.max(1, sz.x), 0.13 / Math.max(1, sz.z));
    g.position.set(-c.x, -b.min.y, -c.z); holder.scale.setScalar(s);
    const pos = new THREE.Vector3(tx - 0.6 + col * 0.3, ty + 0.003, tz - 0.27 + row * 0.19);
    holder.position.copy(pos);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.0375), new THREE.MeshBasicMaterial({ map: labelTex(def.name, def.cat || '') }));
    lab.position.set(pos.x, ty + 0.012, pos.z - 0.085); lab.rotation.set(-1.0, Math.PI, 0, 'YXZ'); scene.add(lab);
    // nishonga olish uchun ko'rinmas quti
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(0.26, Math.max(0.05, sz.y * s + 0.02), 0.18), new THREE.MeshBasicMaterial({ visible: false }));
    proxy.position.set(pos.x, ty + Math.max(0.025, sz.y * s / 2), pos.z); scene.add(proxy);
    const item = { type, def, holder, proxy, pos }; proxy.userData.show = item; out.push(item);
  });
  return out;
}

// sistema bloki polda, stolning o'ng tomonida; USB kabel undan Arduino portigacha
export function buildPC(scene, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const box = (w, h, d, m, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  box(0.2, 0.44, 0.42, std(0x1f2226, { roughness: 0.35 }), 0, 0.22, 0);
  box(0.004, 0.36, 0.3, std(0x2c3035, { roughness: 0.2, metalness: 0.4 }), -0.101, 0.23, 0.0);
  const led = box(0.006, 0.01, 0.01, new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 2 }), -0.103, 0.4, 0.15);
  for (let i = 0; i < 2; i++) box(0.006, 0.006, 0.014, std(0x1d4ed8), -0.103, 0.36, 0.06 + i * 0.03);
  box(0.006, 0.02, 0.02, std(0xc0c6cc, { metalness: 0.8 }), -0.103, 0.4, 0.11);   // quvvat tugmasi
  return { group: g, port: new THREE.Vector3(x - 0.106, 0.36, z + 0.06), led };
}
export function usbCable(pts) {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const geo = new THREE.TubeGeometry(curve, 120, 0.0028, 8);
  const mesh = new THREE.Mesh(geo, std(0x1c1d1f, { roughness: 0.45 })); mesh.castShadow = true;
  const plug = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.03), std(0x2b2d30)); body.position.z = 0.012; plug.add(body);
  const metal = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.011, 0.012), std(0xc8cdd3, { metalness: 0.9, roughness: 0.25 })); metal.position.z = -0.008; plug.add(metal);
  return { curve, mesh, plug, n: geo.index.count };
}

// doska ustida marker bilan chizish
export function whiteboardPainter(mesh) {
  const base = mesh.material.map, W = 2048, H = 1024;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const q = cv.getContext('2d');
  const img = base.userData && base.userData.cv || base.image;
  const reset = () => { q.fillStyle = '#fbfbf9'; q.fillRect(0, 0, W, H); try { q.drawImage(img, 0, 0, W, H); } catch (e) {} tex.needsUpdate = true; };
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  mesh.material.map = tex; mesh.material.emissive = new THREE.Color(0xffffff); mesh.material.emissiveMap = tex; mesh.material.emissiveIntensity = 0.45; mesh.material.needsUpdate = true; mesh.receiveShadow = false; mesh.castShadow = false; reset();
  let last = null;
  return {
    color: '#1f3f9a',
    stroke(uv) { const x = uv.x * W, y = (1 - uv.y) * H; q.strokeStyle = this.color; q.lineWidth = this.color === '#fbfbf9' ? 40 : 7; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(last ? last[0] : x, last ? last[1] : y); q.lineTo(x, y); q.stroke(); last = [x, y]; tex.needsUpdate = true; },
    lift() { last = null; },
    clear() { q.fillStyle = '#fbfbf9'; q.fillRect(0, 0, W, H); tex.needsUpdate = true; },
    restore: reset,
  };
}

// ko'rgazma eksponatlari (Sketchfab modellari): stolga qo'yiladi va yaqinlashganda o'ng panelda ma'lumot chiqadi
export function addExhibit(scene, list, file, pos, size, def, ry = 0) {
  const holder = new THREE.Group(); holder.position.copy(pos); holder.rotation.y = ry; scene.add(holder);
  const proxy = new THREE.Mesh(new THREE.BoxGeometry(size * 0.9, size, size * 0.9), new THREE.MeshBasicMaterial({ visible: false }));
  proxy.position.set(pos.x, pos.y + size / 2, pos.z); scene.add(proxy);
  const item = { type: file, def, holder, proxy, pos }; proxy.userData.show = item; list.push(item);
  loadGLBScene(`models/${file}.glb`).then(({ root }) => {
    root.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(root), sz = b.getSize(new THREE.Vector3()), k = size / Math.max(sz.x, sz.y, sz.z);
    root.scale.multiplyScalar(k); root.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(root), c = b2.getCenter(new THREE.Vector3());
    root.position.set(-c.x, -b2.min.y, -c.z); root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    holder.add(root);
  }).catch(() => {});
  return item;
}
