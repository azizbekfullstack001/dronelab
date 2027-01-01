// Parvoz muhiti: mashg'ulot maydoni
import * as THREE from 'three';
import { snow, onWinter } from '../common/season.js';
import { placeArcha, snowfall, WEAK } from '../common/archa.js';

function grassTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512;
  const g = cv.getContext('2d');
  g.fillStyle = '#5c8a3a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const s = Math.random();
    g.fillStyle = `rgba(${60 + s * 60},${100 + s * 70},${30 + s * 30},0.5)`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2 + Math.random() * 4);
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// qishki maydon: bosilgan izlari bor qor
function snowTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = '#e9f0f7'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { const x = Math.random() * 512, y = Math.random() * 512, r = 14 + Math.random() * 60, c = Math.random() < .5 ? '255,255,255' : '196,212,230', q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},.34)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.setTransform(1, 0, 0, 1, dx, dy); g.fillRect(x - r, y - r, r * 2, r * 2); } g.setTransform(1, 0, 0, 1, 0, 0); }
  g.fillStyle = 'rgba(96,120,74,.5)'; for (let i = 0; i < 150; i++) g.fillRect(Math.random() * 512, Math.random() * 512, 1.5, 3 + Math.random() * 4);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function padTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = '#2b2f36'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.strokeStyle = '#facc15'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.stroke();
  g.fillStyle = '#fff'; g.font = 'bold 150px Segoe UI'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 128, 136);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeGate(w = 2.2, h = 2.2) {
  const g = new THREE.Group();
  const bar = 0.18;
  const mat = new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: 0xff5a00, emissiveIntensity: 0.4, roughness: 0.5 });
  const mk = (sx, sy, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, bar), mat); m.position.set(x, y, 0); m.castShadow = true; g.add(m); };
  mk(w + bar * 2, bar, 0, h / 2 + bar / 2); mk(w + bar * 2, bar, 0, -h / 2 - bar / 2);
  mk(bar, h, -w / 2 - bar / 2, 0); mk(bar, h, w / 2 + bar / 2, 0);
  // chiroqlar
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), 16);
  let k = 0; const d = new THREE.Object3D();
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const t = (j + 0.5) / 4;
    const pts = [[-w / 2 + t * w, h / 2 + bar], [w / 2, h / 2 - t * h], [w / 2 - t * w, -h / 2 - bar], [-w / 2 - bar, -h / 2 + t * h]];
    d.position.set(pts[i][0], pts[i][1], bar / 2 + 0.02); d.updateMatrix(); bulbs.setMatrixAt(k++, d.matrix);
  }
  g.add(bulbs);
  g.userData = { w, h, mat, bulbs };
  return g;
}

function addSkyAndLights(scene, fogFar) {
  scene.background = new THREE.Color(0x9cc8ef);
  scene.fog = new THREE.Fog(0xb9d6ef, fogFar * 0.25, fogFar);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(fogFar * 0.95, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { w: { value: 0 } },
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vp; uniform float w; void main(){ float h = max(vp.y,0.); vec3 c = mix(vec3(0.78,0.87,0.95), vec3(0.32,0.58,0.9), pow(h,0.6)); c = mix(c, mix(vec3(0.86,0.9,0.95), vec3(0.62,0.71,0.82), pow(h,0.7)), w); gl_FragColor = vec4(c,1.); }'
  }));
  sky.name = 'sky';
  scene.add(sky);
  scene.add(new THREE.HemisphereLight(0xdbeaff, 0x6b7a4a, 1.3));
  const sun = new THREE.DirectionalLight(0xfff3dd, 2.6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 400 });
  sun.shadow.bias = -0.0004;
  scene.add(sun); scene.add(sun.target);
  return { sun, sky };
}

// Mashg'ulot maydoni
export function buildField() {
  const scene = new THREE.Scene();
  const { sun, sky } = addSkyAndLights(scene, 700);
  const tex = grassTexture(); tex.repeat.set(120, 120);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // yo'lak
  const track = new THREE.Mesh(new THREE.PlaneGeometry(6, 120), new THREE.MeshStandardMaterial({ color: 0x8a7d6a, roughness: 1 }));
  track.rotation.x = -Math.PI / 2; track.position.set(0, 0.01, -40); track.receiveShadow = true; scene.add(track);
  // daraxtlar
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.2, 2, 6), new THREE.MeshStandardMaterial({ color: 0x5b3b22 }), 160);
  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.6, 0), new THREE.MeshStandardMaterial({ color: 0x2f6b2a, flatShading: true }), 160);
  trunk.castShadow = crown.castShadow = true;
  const d = new THREE.Object3D(); const trees = [];
  for (let i = 0; i < 160; i++) {
    const a = Math.random() * Math.PI * 2, r = 70 + Math.random() * 150;
    const x = Math.cos(a) * r, z = Math.sin(a) * r, s = 0.8 + Math.random() * 0.9;
    d.position.set(x, 1 * s, z); d.scale.setScalar(s); d.updateMatrix(); trunk.setMatrixAt(i, d.matrix);
    d.position.set(x, 2.6 * s, z); d.updateMatrix(); crown.setMatrixAt(i, d.matrix);
    trees.push({ x, z, r: 1.6 * s, h: 4.2 * s });
  }
  scene.add(trunk, crown);
  // qorli toj: har bir daraxt tepasidagi oq qalpoq
  const hat = new THREE.InstancedMesh(new THREE.SphereGeometry(1.42, 9, 4, 0, Math.PI * 2, 0, 1.15), new THREE.MeshStandardMaterial({ color: 0xf4f8fd, roughness: 1, flatShading: true }), 160);
  trees.forEach((t, i) => { const s = t.r / 1.6; d.position.set(t.x, 2.6 * s + .36 * s, t.z); d.scale.setScalar(s); d.updateMatrix(); hat.setMatrixAt(i, d.matrix); }); scene.add(hat);
  let snowTex = null; const falling = snowfall({ n: WEAK ? 500 : 1100, box: [46, 26, 46], size: .085 }); scene.add(falling);
  const dress = () => { const w = snow(); if (w && !snowTex) { snowTex = snowTexture(); snowTex.repeat.set(120, 120); } ground.material.map = w ? snowTex : tex; ground.material.emissive.set(w ? 0x5d6b7a : 0); ground.material.needsUpdate = true; hat.visible = falling.visible = w; sky.material.uniforms.w.value = w ? 1 : 0; scene.fog.color.set(w ? 0xd9e3ee : 0xb9d6ef); track.material.color.set(w ? 0xdbe2ea : 0x8a7d6a); };
  dress(); onWinter(dress); const archa = placeArcha(scene, { h: 5.5, x: -6.5, z: -17, ry: .4 }); let wt = 0;
  const winter = dt => { wt += dt; if (falling.visible) falling.userData.tick(wt, innerHeight); archa(dt); };
  // to'siqlar (qutilar)
  const boxes = [];
  const boxMat = new THREE.MeshStandardMaterial({ color: 0xc69c6d, roughness: 0.9 });
  [[12, -20, 3, 2, 3], [-10, -55, 4, 3, 4], [18, -70, 2, 5, 2], [-20, -15, 3, 1.5, 6]].forEach(([x, z, w, h, dd]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), boxMat); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; scene.add(m);
    boxes.push({ x, z, w, h, d: dd });
  });
  // darvozalar
  const gateDefs = [[0, 2, -15, 0], [8, 3, -35, -0.4], [14, 2.5, -60, 0], [4, 4, -85, 0.6], [-12, 3, -95, 1.4], [-22, 2, -70, Math.PI], [-16, 5, -40, Math.PI - 0.3], [-6, 2, -22, Math.PI * 0.75]];
  const gates = gateDefs.map(([x, y, z, ry]) => {
    const g = makeGate(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, y - 1.2, 8), new THREE.MeshStandardMaterial({ color: 0x333 }));
    pole.position.set(x, (y - 1.2) / 2, z); if (y > 1.4) scene.add(pole);
    return g;
  });
  // qo'nish maydonchasi
  const pad = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), new THREE.MeshStandardMaterial({ map: padTexture(), roughness: 0.8 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(4, 0.02, 4); pad.receiveShadow = true; scene.add(pad);
  // bayroqlar
  for (const [x, z, c] of [[-3, -8, 0xef4444], [3, -8, 0x3b82f6]]) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.4, 3, 4), new THREE.MeshStandardMaterial({ color: c })); f.position.set(x, 1.5, z); f.castShadow = true; scene.add(f);
  }
  const heightAt = (x, z) => {
    for (const b of boxes) if (Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2) return b.h;
    for (const t of trees) if ((x - t.x) ** 2 + (z - t.z) ** 2 < t.r * t.r) return t.h;
    return 0;
  };
  return { scene, sun, sky, gates, pad: pad.position.clone(), start: new THREE.Vector3(0, 0, 0), startYaw: 0, heightAt, winter, name: "Mashg'ulot maydoni" };
}
