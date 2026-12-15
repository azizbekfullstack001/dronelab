// Birinchi shaxs ko'rinishidagi qo'l asboblari (kamera ichida). Asbob o'qi -z bo'ylab oldinga.
import { THREE, M, rbox, mesh, cyl, labelTex, cv, tex } from './gfx.js';
import { makeItemModel } from './parts.js';

const mat = (hex, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m });
const steel = mat(0xc9ced2, 0.28, 0.95), dark = mat(0x202226, 0.5), yellow = mat(0xf0b400, 0.45), red = mat(0xc2171d, 0.5);

function marker() {
  const g = new THREE.Group();
  g.add(cyl(0.0085, 0.12, mat(0x15161a, 0.45), 0, 0, -0.06)); g.add(cyl(0.0088, 0.03, yellow, 0, 0, -0.025));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.0085, 0.022, 16), mat(0x15161a, 0.5)); tip.rotation.x = -Math.PI / 2; tip.position.z = -0.131; tip.castShadow = true; g.add(tip);
  g.add(cyl(0.0033, 0.008, dark, 0, 0, -0.145)); g.add(cyl(0.0092, 0.022, mat(0xdddddd, 0.4), 0, 0, 0.002)); return { g, tip: new THREE.Vector3(0, 0, -0.15) };
}
function chaser() {
  const g = new THREE.Group(), blue = mat(0x1f6f87, 0.5);
  g.add(cyl(0.036, 0.2, blue, 0, 0, 0)); g.add(cyl(0.031, 0.1, dark, 0, 0, 0.14)); g.add(mesh(rbox(0.07, 0.07, 0.07, 0.01), blue, 0, 0, -0.12));
  const grip = mesh(rbox(0.04, 0.05, 0.12, 0.012), dark, 0, -0.065, 0.02); g.add(grip);
  const disc = new THREE.Group(); disc.add(mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.004, 40).rotateZ(Math.PI / 2), steel, 0, 0, 0)); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; const t = mesh(new THREE.BoxGeometry(0.006, 0.012, 0.005), mat(0x333333, 0.5), 0, Math.cos(a) * 0.086, Math.sin(a) * 0.086); t.rotation.x = -a; disc.add(t); }
  disc.position.set(0.027, 0.01, -0.16); g.add(disc);
  const guard = mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.045, 32, 1, true, Math.PI * 0.55, Math.PI * 1.0).rotateZ(Math.PI / 2), mat(0x15161a, 0.6), 0.003, 0.01, -0.16); guard.material.side = THREE.DoubleSide; g.add(guard);
  g.userData.disc = disc; return { g, spin: disc, tip: new THREE.Vector3(0.027, 0.0, -0.2) };
}
function drill() {
  const g = new THREE.Group();
  g.add(mesh(rbox(0.075, 0.085, 0.2, 0.012), yellow, 0, 0, -0.02)); g.add(mesh(rbox(0.078, 0.05, 0.08, 0.01), dark, 0, 0.012, 0.075));
  const h = mesh(rbox(0.038, 0.13, 0.05, 0.012), dark, 0, -0.1, 0.03); h.rotation.x = 0.18; g.add(h);
  g.add(cyl(0.024, 0.06, steel, 0, 0, -0.14)); g.add(cyl(0.03, 0.02, dark, 0, 0, -0.12));
  const bit = new THREE.Group(), tube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.09, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xaeb4ba, roughness: 0.3, metalness: 0.95, side: THREE.DoubleSide })); tube.rotation.x = Math.PI / 2; tube.position.z = -0.065; bit.add(tube);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; const t = mesh(new THREE.BoxGeometry(0.008, 0.006, 0.009), mat(0x555a5f, 0.4, 0.8), Math.cos(a) * 0.032, Math.sin(a) * 0.032, -0.112); bit.add(t); }
  bit.add(cyl(0.012, 0.025, steel, 0, 0, -0.01)); bit.position.z = -0.17; g.add(bit); return { g, spin: bit, tip: new THREE.Vector3(0, 0, -0.29) };
}
function screwdriver() {
  const g = new THREE.Group(), orange = mat(0xe05d10, 0.5);
  g.add(cyl(0.0155, 0.11, red, 0, 0, 0)); g.add(cyl(0.0162, 0.04, yellow, 0, 0, -0.03));
  for (let i = 0; i < 5; i++) g.add(cyl(0.0168, 0.004, mat(0x222222, 0.7), 0, 0, 0.015 + i * 0.01)); g.add(cyl(0.0098, 0.12, mat(0xe8c200, 0.45), 0, 0, -0.115));
  g.add(cyl(0.0034, 0.1, steel, 0, 0, -0.14)); g.add(mesh(new THREE.BoxGeometry(0.0055, 0.0012, 0.01), steel, 0, 0, -0.195)); return { g, tip: new THREE.Vector3(0, 0, -0.2) };
}
function stripper() {
  const g = new THREE.Group(), rg = mat(0xcc2222, 0.5);
  for (const s of [-1, 1]) { const h = mesh(rbox(0.018, 0.012, 0.12, 0.004), s < 0 ? rg : dark, 0, s * 0.022, 0.07); h.rotation.x = s * 0.12; g.add(h); const j = mesh(new THREE.BoxGeometry(0.014, 0.006, 0.07), steel, 0, s * 0.006, -0.04); g.add(j); }
  g.add(cyl(0.007, 0.02, steel, 0, 0, 0.006, 'x')); g.add(mesh(new THREE.BoxGeometry(0.016, 0.026, 0.02), steel, 0, 0, 0.008)); return { g, tip: new THREE.Vector3(0, 0, -0.08) };
}
function meter() {
  const g = new THREE.Group(), body = mesh(rbox(0.078, 0.145, 0.034, 0.012), yellow, 0, 0, 0); g.add(body);
  const cvs = document.createElement('canvas'); cvs.width = 128; cvs.height = 64; const ctx = cvs.getContext('2d'), t = new THREE.CanvasTexture(cvs); t.colorSpace = THREE.SRGBColorSpace;
  const draw = (txt, unit = 'V~') => { ctx.fillStyle = '#b7c9a0'; ctx.fillRect(0, 0, 128, 64); ctx.fillStyle = '#1c2616'; ctx.font = '700 38px monospace'; ctx.textAlign = 'right'; ctx.fillText(txt, 92, 44); ctx.font = '700 16px monospace'; ctx.fillText(unit, 122, 28); t.needsUpdate = true; }; draw('0.0');
  g.add(mesh(new THREE.PlaneGeometry(0.056, 0.028), new THREE.MeshBasicMaterial({ map: t }), 0, 0.04, 0.0175, false));
  const dial = cyl(0.022, 0.006, dark, 0, -0.018, 0.019); g.add(dial); const ptr = mesh(new THREE.BoxGeometry(0.003, 0.018, 0.002), mat(0xffffff, 0.4), 0, -0.018, 0.023, false); ptr.position.y = -0.011; g.add(ptr);
  for (let i = 0; i < 3; i++) g.add(cyl(0.0058, 0.004, mat(0x111111, 0.5), -0.018 + i * 0.018, -0.056, 0.018));
  const lead = (x, col) => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x, -0.066, 0.01), new THREE.Vector3(x * 1.5, -0.1, -0.04), new THREE.Vector3(x * 1.2, -0.06, -0.15), new THREE.Vector3(x * 0.6, -0.02, -0.27)]); const tb = mesh(new THREE.TubeGeometry(c, 24, 0.0025, 8), mat(col, 0.6), 0, 0, 0); g.add(tb); const pr = cyl(0.004, 0.06, mat(col, 0.5), x * 0.55, -0.01, -0.305); g.add(pr); g.add(cyl(0.0012, 0.03, steel, x * 0.5, 0.0, -0.355)); };
  lead(-0.018, 0x111111); lead(0.018, 0xc41920); g.rotation.x = -0.35; const w = new THREE.Group(); w.add(g); return { g: w, tip: new THREE.Vector3(0.01, 0.0, -0.37), meter: { draw } };
}
export const TOOLS = { marker, chaser, drill, screwdriver, stripper, meter };

export class Viewmodel {
  constructor(camera) {
    this.root = new THREE.Group(); camera.add(this.root); this.cur = null; this.t = 0; this.use = 0; this.base = new THREE.Vector3(0.16, -0.17, -0.32); this.draw = null;
    this.root.position.copy(this.base); this.model = null; this.spin = null; this.tipObj = null; this.noSwitch = 0;
  }
  set(id, isItem) {
    if (this.model) { this.root.remove(this.model); this.model = null; } this.cur = id; this.spin = null; this.draw = null; this.tipObj = null;
    if (!id || id === 'hand') return;
    let r;
    if (isItem) { const g = makeItemModel(id); r = { g, tip: new THREE.Vector3(0, 0, -0.1) }; g.position.set(-0.05, -0.02, -0.12); g.scale.setScalar(0.7); const w = new THREE.Group(); w.add(g); r.g = w; }
    else r = TOOLS[id](); this.model = r.g; this.spin = r.spin; this.draw = r.meter && r.meter.draw; this.tip = r.tip;
    r.g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; o.renderOrder = 5; } });
    this.root.add(r.g); this.pose = id; this.tipLocal = r.tip.clone(); this.noSwitch = 0.25;
    if (id === 'meter') this.base.set(0.13, -0.15, -0.3); else if (isItem) this.base.set(0.15, -0.15, -0.32); else this.base.set(0.16, -0.17, -0.32);
    this.root.scale.setScalar(id === 'chaser' || id === 'drill' ? 0.6 : id === 'meter' ? 0.85 : 0.9);
  }
  tipWorld(out) { return this.root.localToWorld(out.copy(this.tipLocal)); }
  update(dt, { moving, using, speed = 1 }) {
    this.t += dt * (moving ? 7.5 * speed : 1.4); this.use += ((using ? 1 : 0) - this.use) * Math.min(1, dt * 10);
    const bob = moving ? 0.006 : 0.0015, u = this.use;
    this.root.position.set(this.base.x + Math.sin(this.t * 0.5) * bob * 1.2, this.base.y + Math.abs(Math.sin(this.t * 0.5)) * bob - u * 0.012, this.base.z - u * 0.07);
    this.root.rotation.set(0.17 + u * 0.03 + Math.sin(this.t * 3.1) * u * 0.006, 0.27 - u * 0.06 + Math.sin(this.t * 2.3) * u * 0.006, Math.sin(this.t * 0.5) * 0.01);
    if (this.spin) { const sp = (this.cur === 'chaser' ? 60 : 40) * u; if (this.cur === 'chaser') this.spin.rotation.x -= sp * dt; else this.spin.rotation.z -= sp * dt; }
    if (this.cur === 'screwdriver' && this.model) this.model.rotation.z = Math.sin(this.t * 6) * u * 0.6;
    else if (this.model && this.cur !== 'chaser' && this.cur !== 'drill') this.model.rotation.z = 0;
  }
}
