// Xona: teshiklari bor devorlar, shtroba, belgilar, gofra quvur, stol, narvon, lampa.
import { THREE, M, brickMaps, concreteMaps, stripeTex, labelTex, cv, tex, rbox, mesh, cyl, rnd } from './gfx.js';

const TH = { N: 0, E: -Math.PI / 2, S: Math.PI, W: Math.PI / 2 };
export const WALLS = ['N', 'E', 'S', 'W'];

export class Wall {
  constructor(room, name, len, H) {
    Object.assign(this, { room, name, len, H, holes: [] });
    this.group = new THREE.Group(); this.group.rotation.y = TH[name];
    const o = room.origin(name); this.group.position.set(o[0], 0, o[1]); room.scene.add(this.group);
    this.mat = room.brick.clone(); this.mat.map = room.brick.map.clone(); this.mat.bumpMap = room.brick.bumpMap.clone();
    this.mat.map.repeat.set(1 / room.bm.tileW, 1 / room.bm.tileH); this.mat.bumpMap.repeat.copy(this.mat.map.repeat); this.mat.map.offset.set(rnd(), rnd()); this.mat.bumpMap.offset.copy(this.mat.map.offset); this.mat.map.needsUpdate = this.mat.bumpMap.needsUpdate = true;
    this.surface = null; this.coreMesh = null; this.rebuild();
  }
  rebuild() {
    if (this.surface) { this.group.remove(this.surface); this.surface.geometry.dispose(); }
    const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(this.len, 0), new THREE.Vector2(this.len, this.H), new THREE.Vector2(0, this.H)]);
    for (const h of this.holes) { const p = new THREE.Path([new THREE.Vector2(h.x0, h.y0), new THREE.Vector2(h.x0 + h.w, h.y0), new THREE.Vector2(h.x0 + h.w, h.y0 + h.h), new THREE.Vector2(h.x0, h.y0 + h.h)]); s.holes.push(p); }
    this.surface = mesh(new THREE.ShapeGeometry(s), this.mat, 0, 0, 0, true); this.group.add(this.surface);
    if (this.coreMesh) { this.group.remove(this.coreMesh); this.coreMesh.geometry.dispose(); }
    const c = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(this.len, 0), new THREE.Vector2(this.len, this.H), new THREE.Vector2(0, this.H)]);
    for (const h of this.holes.filter(h => h.through)) c.holes.push(new THREE.Path([new THREE.Vector2(h.x0, h.y0), new THREE.Vector2(h.x0 + h.w, h.y0), new THREE.Vector2(h.x0 + h.w, h.y0 + h.h), new THREE.Vector2(h.x0, h.y0 + h.h)]));
    this.coreMesh = mesh(new THREE.ShapeGeometry(c), this.room.coreMat, 0, 0, -0.3, false); this.group.add(this.coreMesh);
  }
  addHole(x0, y0, w, h, depth = 0.06, through = false) {
    const hole = { x0, y0, w, h, depth, through }; this.holes.push(hole); this.rebuild();
    if (!through) {
      const g = new THREE.Group(), m = this.room.cavMat, add = (pw, ph, x, y, z, ry, rx) => { const p = mesh(new THREE.PlaneGeometry(pw, ph), m, x, y, z, false); p.rotation.y = ry || 0; p.rotation.x = rx || 0; g.add(p); };
      add(w, h, x0 + w / 2, y0 + h / 2, -depth); add(depth, h, x0, y0 + h / 2, -depth / 2, Math.PI / 2); add(depth, h, x0 + w, y0 + h / 2, -depth / 2, Math.PI / 2);
      add(w, depth, x0 + w / 2, y0, -depth / 2, 0, Math.PI / 2); add(w, depth, x0 + w / 2, y0 + h, -depth / 2, 0, Math.PI / 2);
      this.group.add(g); hole.cav = g;
    }
    return hole;
  }
  removeHole(hole) { this.holes = this.holes.filter(h => h !== hole); if (hole.cav) this.group.remove(hole.cav); this.rebuild(); }
}

export class Room {
  constructor(scene, { W, D, H }) {
    Object.assign(this, { scene, W, D, H }); this.colliders = []; this.targets = [];
    this.brick = new THREE.MeshStandardMaterial({ roughness: 0.93, bumpScale: 2.2, color: 0xffffff }); const bm = brickMaps(); this.bm = bm; this.brick.map = bm.map; this.brick.bumpMap = bm.bump;
    this.coreMat = new THREE.MeshStandardMaterial({ color: 0x4a3128, roughness: 1, side: THREE.DoubleSide });
    this.cavMat = new THREE.MeshStandardMaterial({ color: 0x5c3426, roughness: 1, side: THREE.DoubleSide });
    this.lens = { N: W, E: D, S: W, W: D };
    this.walls = {};
    for (const n of WALLS) this.walls[n] = new Wall(this, n, this.lens[n], H);
    const aoT = (dirY) => { const c = cv(8, 64, (x, w, h) => { const g = x.createLinearGradient(0, dirY ? h : 0, 0, dirY ? 0 : h); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); const t = new THREE.CanvasTexture(c); return t; };
    const aoV = new THREE.MeshBasicMaterial({ map: aoT(true), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), aoV2 = new THREE.MeshBasicMaterial({ map: aoT(false), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    for (const n of WALLS) { const L = this.lens[n], g = this.walls[n].group;
      const a = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.45), aoV); a.position.set(L / 2, 0.225, 0.003); g.add(a);
      const b = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.35), aoV2); b.position.set(L / 2, H - 0.175, 0.003); g.add(b);
      for (const [x, rot] of [[0.14, -Math.PI / 2], [L - 0.14, Math.PI / 2]]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(H, 0.28), aoV); c.rotation.z = rot; c.position.set(x, H / 2, 0.003); c.rotation.z = rot; g.add(c); } }
    const fl = concreteMaps([W / 1.2, D / 1.2], 138, true), floor = new THREE.MeshStandardMaterial({ map: fl.map, bumpMap: fl.bump, bumpScale: 1.4, roughness: 0.88 });
    const fg = new THREE.PlaneGeometry(W, D); fg.rotateX(-Math.PI / 2); const f = mesh(fg, floor, W / 2, 0, D / 2, false); scene.add(f);
    const cl = concreteMaps([W / 1.4, D / 1.4], 168, true), ceil = new THREE.MeshStandardMaterial({ map: cl.map, bumpMap: cl.bump, bumpScale: 1.2, roughness: 0.92 });
    const cg = new THREE.PlaneGeometry(W, D); cg.rotateX(Math.PI / 2); scene.add(mesh(cg, ceil, W / 2, H, D / 2, true));
    // plintus qoldiqlari (qurilish changi)
    const dust = new THREE.MeshStandardMaterial({ color: 0x8a8378, roughness: 1 });
    for (let i = 0; i < 26; i++) { const d = mesh(new THREE.CircleGeometry(0.1 + rnd() * 0.3, 10), dust, 0.5 + rnd() * (W - 1), 0.002, 0.5 + rnd() * (D - 1), false); d.rotation.x = -Math.PI / 2; d.material = d.material.clone(); d.material.transparent = true; d.material.opacity = 0.18 + rnd() * 0.2; scene.add(d); }
    this.R = { x0: 0.28, x1: W - 0.28, z0: 0.28, z1: D - 0.28 };
  }
  origin(n) { return { N: [0, 0], E: [this.W, 0], S: [this.W, this.D], W: [0, this.D] }[n]; }
  // devor koordinatasi (u,v,z) -> dunyo
  toWorld(wall, u, v, z = 0) { const g = this.walls[wall].group; g.updateMatrixWorld(true); return g.localToWorld(new THREE.Vector3(u, v, z)); }
  normal(wall) { return { N: [0, 0, 1], E: [-1, 0, 0], S: [0, 0, -1], W: [1, 0, 0] }[wall]; }
  // perimetr bo'ylab marshrut
  get P() { return 2 * (this.W + this.D); }
  off(w) { return { N: 0, E: this.W, S: this.W + this.D, W: 2 * this.W + this.D }[w]; }
  sOf(w, u) { return this.off(w) + u; }
  ring(w0, u0, w1, u1, v) {
    const P = this.P, s0 = this.sOf(w0, u0), s1 = this.sOf(w1, u1); let d = ((s1 - s0) % P + P) % P, dir = 1; if (d > P / 2) { d = P - d; dir = -1; }
    const cuts = [0, d];
    for (const n of WALLS) { const b = this.off(n), dd = dir > 0 ? (((b - s0) % P) + P) % P : (((s0 - b) % P) + P) % P; if (dd > 1e-6 && dd < d - 1e-6) cuts.push(dd); }
    cuts.sort((a, b) => a - b); const out = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i], b = cuts[i + 1], sm = (((s0 + dir * (a + b) / 2) % P) + P) % P, wn = WALLS.find(n => sm >= this.off(n) && sm < this.off(n) + this.lens[n]) || 'N';
      const um = sm - this.off(wn), h = dir * (b - a) / 2; out.push({ wall: wn, u0: um - h, v0: v, u1: um + h, v1: v });
    }
    return out;
  }
  addCollider(x0, z0, x1, z1) { this.colliders.push({ x0, z0, x1, z1 }); }
}

// ---- chiziqlar: marker izi, shtroba, gofra quvur ----
export class PolyVis {
  constructor(room, segs, { kind = 'plane', width = 0.01, mat, z = 0.001, rib = 0.0125, hit = false }) {
    this.room = room; this.parts = []; this.total = 0; this.segs = segs; this.root = new THREE.Group(); this.hits = [];
    for (const s of segs) {
      const du = s.u1 - s.u0, dv = s.v1 - s.v0, len = Math.hypot(du, dv); if (len < 1e-4) continue;
      const pivot = new THREE.Group(); pivot.position.set(s.u0, s.v0, z); pivot.rotation.z = Math.atan2(dv, du); pivot.userData.len = len;
      let m;
      if (kind === 'plane') { const g = new THREE.PlaneGeometry(len, width); g.translate(len / 2, 0, 0); m = mesh(g, mat, 0, 0, 0, false); }
      else {
        const g = new THREE.CylinderGeometry(width / 2, width / 2, len, 14, 1, false); g.rotateZ(-Math.PI / 2); g.translate(len / 2, 0, 0);
        const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * len / rib); m = mesh(g, mat, 0, 0, 0, true);
      }
      pivot.add(m); room.walls[s.wall].group.add(pivot); this.parts.push({ pivot, len, wall: s.wall }); this.total += len;
      if (hit) { const hg = new THREE.PlaneGeometry(len, hit); hg.translate(len / 2, 0, 0); const hm = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ visible: false })); hm.position.z = 0.002; pivot.add(hm); this.hits.push(hm); }
    }
    this.reveal(0);
  }
  reveal(t) { let rem = t * this.total; for (const p of this.parts) { const k = Math.max(0, Math.min(1, rem / p.len)); p.pivot.visible = k > 0.001; p.pivot.scale.x = Math.max(k, 1e-3); rem -= p.len; } this.t = t; }
  dispose() { for (const p of this.parts) p.pivot.parent && p.pivot.parent.remove(p.pivot); }
  pointAt(t) { let rem = Math.min(t, 1) * this.total; for (let i = 0; i < this.parts.length; i++) { const p = this.parts[i], s = this.segs[i]; if (rem <= p.len + 1e-6) { const k = rem / p.len; return { wall: s.wall, u: s.u0 + (s.u1 - s.u0) * k, v: s.v0 + (s.v1 - s.v0) * k }; } rem -= p.len; } const s = this.segs[this.segs.length - 1]; return { wall: s.wall, u: s.u1, v: s.v1 }; }
}

export function chaseMat() {
  const t = tex(cv(64, 64, (c, W, H) => { c.fillStyle = '#4b3a32'; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(0.3, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(255,200,160,.18)'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd() > 0.5 ? '190,120,90' : '20,10,5'},${rnd() * 0.4})`; c.fillRect(rnd() * W, rnd() * H, 2, 2); } }));
  return new THREE.MeshStandardMaterial({ map: t, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
}
export const markMat = () => new THREE.MeshBasicMaterial({ color: 0x0b0b0c, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
export function conduitMat(color = 0x22252a) { const t = stripeTex('#2b2f34', '#14161a', 8, 32); t.repeat.set(1, 1); return new THREE.MeshStandardMaterial({ map: t, color: 0xffffff, roughness: 0.55 }); }
export function conduitMatGrey() { const t = stripeTex('#aab0b6', '#7d848b', 8, 32); return new THREE.MeshStandardMaterial({ map: t, color: 0xffffff, roughness: 0.5 }); }

// X belgi (marker)
export function xMark(room, wall, u, v, size = 0.08) {
  const g = new THREE.Group(), m = markMat();
  for (const a of [Math.PI / 4, -Math.PI / 4]) { const p = mesh(new THREE.PlaneGeometry(size * 1.4, 0.006), m, 0, 0, 0, false); p.rotation.z = a; g.add(p); }
  g.position.set(u, v, 0.0015); room.walls[wall].group.add(g); return g;
}
export function rectMark(room, wall, u, v, w, h) {
  const g = new THREE.Group(), m = markMat();
  for (const [pw, ph, x, y] of [[w, 0.005, 0, h / 2], [w, 0.005, 0, -h / 2], [0.005, h, w / 2, 0], [0.005, h, -w / 2, 0]]) g.add(mesh(new THREE.PlaneGeometry(pw, ph), m, x, y, 0, false));
  g.position.set(u, v, 0.0015); room.walls[wall].group.add(g); return g;
}

// ---- jihozlar ----
export function makeBench() {
  const g = new THREE.Group(), top = mesh(rbox(1.7, 0.05, 0.75, 0.01, 0.004), M.wood, 0, 0.9, 0); g.add(top);
  const leg = (x, z) => { const l = mesh(new THREE.BoxGeometry(0.06, 0.9, 0.06), M.grey, x, 0.45, z); g.add(l); }; leg(-0.78, -0.31); leg(0.78, -0.31); leg(-0.78, 0.31); leg(0.78, 0.31);
  const sh = mesh(new THREE.BoxGeometry(1.6, 0.03, 0.66), M.grey, 0, 0.3, 0); g.add(sh);
  // plastik quti, kabel, gofra
  for (let i = 0; i < 3; i++) { const bx = mesh(rbox(0.3, 0.12, 0.2, 0.01), new THREE.MeshStandardMaterial({ color: [0xc8a46a, 0xb89658, 0xd1b078][i], roughness: 0.9 }), -0.55 + i * 0.1, 0.1, 0.05 - i * 0.02); g.add(bx); bx.position.y = 0.37 + i * 0.12; bx.rotation.x = 0; }
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 10, 28), new THREE.MeshStandardMaterial({ map: stripeTex('#2b2f34', '#14161a', 6, 32), roughness: 0.6 })); coil.rotation.x = Math.PI / 2; coil.position.set(0.45, 0.97 + 0.02, -0.1); coil.castShadow = true; g.add(coil);
  const spool = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 20), M.white, -0.35, 0.99, -0.15); g.add(spool);
  const wr = mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.1, 20), M.black, -0.35, 0.99, -0.15); wr.scale.set(1.05, 1.05, 1.05); g.add(wr);
  // planshet (katalog)
  const scr = labelTex(256, 160, (c, W, H) => { c.fillStyle = '#0e1d2c'; c.fillRect(0, 0, W, H); c.fillStyle = '#e07b00'; c.fillRect(0, 0, W, 26); c.fillStyle = '#fff'; c.font = '700 17px Archivo, Arial'; c.fillText('ELEKTRO-SHOP', 10, 19); c.fillStyle = '#9fb3c8'; for (let i = 0; i < 5; i++) { c.fillRect(14, 44 + i * 22, 150 - (i % 2) * 30, 8); c.fillStyle = '#e07b00'; c.fillRect(190, 40 + i * 22, 50, 14); c.fillStyle = '#9fb3c8'; } });
  const tab = new THREE.Group(), body = mesh(rbox(0.32, 0.2, 0.014, 0.01), M.black, 0, 0, 0); tab.add(body);
  const sc = mesh(new THREE.PlaneGeometry(0.29, 0.17), new THREE.MeshBasicMaterial({ map: scr, toneMapped: false }), 0, 0, 0.0075, false); tab.add(sc);
  tab.position.set(0.1, 0.99, 0.18); tab.rotation.x = -1.2; g.add(tab); g.userData.tablet = tab;
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.7, 0.8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.62; g.add(hit); g.userData.hit = hit;
  g.userData.size = [1.7, 0.78]; return g;
}
export function makeLadder() {
  const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: 0xc72a1c, roughness: 0.5 });
  const a = mesh(new THREE.BoxGeometry(0.045, 2.0, 0.025), red, -0.22, 1.0, 0), b = mesh(new THREE.BoxGeometry(0.045, 2.0, 0.025), red, 0.22, 1.0, 0); g.add(a, b);
  for (let i = 0; i < 7; i++) g.add(mesh(new THREE.BoxGeometry(0.44, 0.03, 0.04), M.zinc, 0, 0.3 + i * 0.27, 0.0));
  g.rotation.x = -0.2; return g;
}
export function makeBulb(room) {
  const g = new THREE.Group(); g.add(cyl(0.004, 0.5, M.black, 0, -0.25, 0, 'y', 6));
  g.add(cyl(0.022, 0.05, M.brass, 0, -0.52, 0, 'y', 16));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 20, 14), new THREE.MeshStandardMaterial({ color: 0xfff1cc, emissive: 0xffd89a, emissiveIntensity: 2.4, roughness: 0.2 })); bulb.position.y = -0.585; g.add(bulb);
  const light = new THREE.PointLight(0xffd7a0, 5, 9, 1.6); light.position.y = -0.6; light.castShadow = false; g.add(light);
  g.position.set(room.W / 2, room.H, room.D / 2); return g;
}
export function skyTex() {
  return tex(cv(256, 256, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#79b4ec'); g.addColorStop(0.7, '#d4e8f7'); g.addColorStop(1, '#f2e6cf'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(70, 70, 40, 12, 0, 0, 7); c.ellipse(190, 100, 50, 14, 0, 0, 7); c.fill(); c.fillStyle = '#b8a998'; for (let i = 0; i < 6; i++) c.fillRect(i * 46, 175 - ((i * 37) % 40), 38, 90); }));
}
export function makeWindow(wall, u0, v0, w, h) {
  const g = new THREE.Group(), fr = new THREE.MeshStandardMaterial({ color: 0xf1f1ef, roughness: 0.4 }), t = 0.055;
  g.add(mesh(rbox(w + 0.02, t, 0.09, 0.004), fr, w / 2, 0, -0.03), mesh(rbox(w + 0.02, t, 0.09, 0.004), fr, w / 2, h, -0.03));
  g.add(mesh(rbox(t, h, 0.09, 0.004), fr, 0, h / 2, -0.03), mesh(rbox(t, h, 0.09, 0.004), fr, w, h / 2, -0.03), mesh(rbox(0.05, h, 0.08, 0.004), fr, w / 2, h / 2, -0.03));
  const sill = mesh(rbox(w + 0.14, 0.03, 0.2, 0.006), fr, w / 2, -0.01, 0.07); g.add(sill);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0xbfd9f0, transparent: true, opacity: 0.1, depthWrite: false })); glass.position.set(w / 2, h / 2, -0.03); g.add(glass);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(w * 3, h * 3), new THREE.MeshBasicMaterial({ map: skyTex(), toneMapped: false })); sky.position.set(w / 2, h / 2 + 0.2, -2.5); g.add(sky);
  g.position.set(u0, v0, 0); return g;
}

export function makeProps(room) {
  const g = new THREE.Group(), bm = room.bm, brickM = new THREE.MeshStandardMaterial({ map: bm.map.clone(), bumpMap: bm.bump.clone(), bumpScale: 2, roughness: 0.95 });
  brickM.map.repeat.set(0.4, 0.4); brickM.bumpMap.repeat.set(0.4, 0.4); brickM.map.needsUpdate = brickM.bumpMap.needsUpdate = true;
  const x = 0.5, z = room.D - 0.5;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const b = mesh(rbox(0.25, 0.14, 0.12, 0.004, 0.002), brickM, x + (r % 2 ? 0.06 : 0) - 0.06 + c * 0.012, 0.07 + r * 0.14, z - 0.35 + c * 0.14); b.rotation.set(Math.PI / 2 * 0, 0, 0); b.rotation.y = Math.PI / 2 + (rnd() - 0.5) * 0.08; g.add(b); }
  const bucket = new THREE.Group(); bucket.add(mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.3, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a6bb5, roughness: 0.5, side: THREE.DoubleSide }), 0, 0.15, 0)); bucket.add(mesh(new THREE.CircleGeometry(0.12, 20).rotateX(-Math.PI / 2), M.grey, 0, 0.01, 0, false));
  bucket.add(mesh(new THREE.CircleGeometry(0.145, 24).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xcfc8b8, roughness: 1 }), 0, 0.22, 0, false)); bucket.position.set(x + 0.55, 0, z - 0.1); g.add(bucket);
  const sack = mesh(rbox(0.5, 0.75, 0.2, 0.08, 0.03), new THREE.MeshStandardMaterial({ color: 0xd8cdb4, roughness: 1 }), x + 1.2, 0.2, z + 0.05); sack.rotation.set(-Math.PI / 2 + 0.1, 0, 0.5); sack.position.y = 0.1; g.add(sack);
  const box = mesh(rbox(0.45, 0.3, 0.4, 0.01), new THREE.MeshStandardMaterial({ color: 0xb59462, roughness: 0.9 }), x + 1.9, 0.15, z + 0.0); g.add(box);
  room.addCollider(x - 0.2, z - 0.5, x + 0.95, z + 0.3); room.addCollider(x + 1.65, z - 0.2, x + 2.15, z + 0.2); return g;
}
