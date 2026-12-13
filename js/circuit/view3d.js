// Sxema laboratoriyasi: 3D ko'rinish — sxema kesish gilamchasi ustida haqiqiy 3D modellar bilan quriladi (models3d.js)
// va simulyatsiya bilan birga «jonlanadi». Yuqoridan, oldidan, yondan va pastdan ko'rish mumkin.
import * as THREE from 'three';
import { OrbitControls } from '../../vendor/three/addons/OrbitControls.js';
import { CircuitModel } from './models3d.js';

export class View3D {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(0xeef2ed); s.fog = new THREE.Fog(0xeef2ed, 2500, 6000);
    s.add(new THREE.HemisphereLight(0xffffff, 0x9aa59e, 1.25));
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; s.add(sun, sun.target);
    const under = new THREE.DirectionalLight(0xdde6ff, 0.9); under.position.set(0, -800, 200); s.add(under);
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d');
    g.fillStyle = '#2f7a55'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i <= 1024; i += 32) { g.strokeStyle = i % 160 === 0 ? 'rgba(255,255,255,.38)' : 'rgba(255,255,255,.14)'; g.lineWidth = i % 160 === 0 ? 2 : 1; g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(8, 8); tex.anisotropy = 8;
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(3200, 3200), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    mat.rotation.x = -Math.PI / 2; mat.receiveShadow = true; s.add(mat);
    this.cm = new CircuitModel(); s.add(this.cm.group);
    this.camera = new THREE.PerspectiveCamera(40, 1, 2, 20000);
    const c = this.controls = new OrbitControls(this.camera, canvas);
    c.enableDamping = true; c.dampingFactor = 0.08; c.maxPolarAngle = Math.PI; c.screenSpacePanning = true; c.autoRotateSpeed = 0.8;
    this.anim = null; this.c = { x: 0, z: 0, r: 300 };
  }
  build(circuit) {
    this.cm.build(circuit);
    this.c = this.cm.bounds; const R = this.c.r;
    this.sun.position.set(this.c.x + R * 0.6, R * 2.2, this.c.z + R * 0.9); this.sun.target.position.set(this.c.x, 0, this.c.z);
    Object.assign(this.sun.shadow.camera, { left: -R * 1.4, right: R * 1.4, top: R * 1.4, bottom: -R * 1.4, near: 10, far: R * 6 }); this.sun.shadow.camera.updateProjectionMatrix();
    this.controls.maxDistance = R * 8; this.controls.minDistance = 30;
    if (!this.viewSet) { this.setView('iso', true); this.viewSet = true; }
  }
  setView(name, instant) {
    const { x, z, r } = this.c, D = r * 2.3;
    const V = { iso: [x + D * 0.55, D * 0.75, z + D * 0.85], top: [x, D * 1.15, z + 0.01], front: [x, D * 0.3, z + D * 1.05], side: [x + D * 1.05, D * 0.3, z], bottom: [x, -D * 1.05, z + 0.01], back: [x, D * 0.35, z - D * 1.05] }[name];
    if (!V) return;
    const to = new THREE.Vector3(...V), tgt = new THREE.Vector3(x, name === 'bottom' ? 0 : 8, z);
    this.controls.autoRotate = false;
    if (instant) { this.camera.position.copy(to); this.controls.target.copy(tgt); this.controls.update(); return; }
    this.anim = { t: 0, fp: this.camera.position.clone(), ft: this.controls.target.clone(), to, tgt };
  }
  resize() {
    const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    if (c.width !== Math.floor(w * this.renderer.getPixelRatio())) this.renderer.setSize(w, h, false);
    if (this.camera.aspect !== w / h) { this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  }
  update(dt, stMap) {
    this.resize();
    if (this.anim) { const A = this.anim; A.t += dt / 0.7; const k = Math.min(1, A.t), e = 1 - Math.pow(1 - k, 3); this.camera.position.lerpVectors(A.fp, A.to, e); this.controls.target.lerpVectors(A.ft, A.tgt, e); if (k >= 1) this.anim = null; }
    this.controls.update();
    this.texT = (this.texT || 0) + dt; const refresh = this.texT > 0.12; if (refresh) this.texT = 0;
    this.cm.update(stMap, dt, refresh);
    this.renderer.render(this.scene, this.camera);
  }
}
