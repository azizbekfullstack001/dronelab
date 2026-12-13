// Tarmoq laboratoriyasi — fizik ko'rinish (3D): 42U rack, unga o'rnatilgan router/switch/serverlar, patch-panellar,
// stollardagi kompyuterlar va haqiqiy portlarga ulangan kabellar. Port chiroqlari simulyator bilan bir xil yonadi.
// Yengil sahna: soyasiz, har qurilma bitta teksturali old panel + kichik port nishonlari.
import * as THREE from 'three';
import { OrbitControls } from '../../vendor/three/addons/OrbitControls.js';
import { shortIf, CABLE_NAME, nic } from './engine.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const U = 0.0445, RW = 0.4826, RACK_Z = 0.3, TOP = 1.72;
const LEDC = { green: 0x22c55e, amber: 0xf59e0b, red: 0xef4444, console: 0x38bdf8, none: 0x1f2937 };
const CAB = { straight: 0x2563eb, cross: 0xf59e0b, console: 0x7dd3fc };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
function tex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const box = (g, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };

// old panel: canvas piksellari → qurilma lokal koordinatalari
function face(dev, units) {
  const W = 1200, H = 110 * units, ports = [];
  const t = tex(W, H, (q) => {
    const bg = dev.type === 'router' ? '#3a4452' : dev.type === 'server' ? '#cdd3db' : '#2b3442';
    q.fillStyle = bg; q.fillRect(0, 0, W, H);
    q.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 18; x < 300; x += 10) q.fillRect(x, 10, 4, H - 20);
    q.fillStyle = dev.type === 'server' ? '#111827' : '#e5e7eb'; q.font = 'bold 30px Segoe UI'; q.fillText(dev.type === 'router' ? 'CISCO ' + dev.model : dev.type === 'switch' ? 'Catalyst ' + dev.model : dev.model, 330, 42);
    q.font = '24px Segoe UI'; q.fillStyle = dev.type === 'server' ? '#374151' : '#9ca3af'; q.fillText(dev.name, 330, 76);
    const rj = (x, y, p, lbl) => { q.fillStyle = '#0b1220'; q.fillRect(x, y, 40, 32); q.fillStyle = '#334155'; q.fillRect(x + 8, y + 8, 24, 14); q.strokeStyle = '#94a3b8'; q.strokeRect(x, y, 40, 32); if (lbl) { q.fillStyle = dev.type === 'server' ? '#111827' : '#cbd5e1'; q.font = '16px Consolas'; q.fillText(lbl, x, y + 52); } ports.push({ p, px: x + 20, py: y + 16 }); };
    const con = (x, y, p) => { q.fillStyle = '#38bdf8'; q.fillRect(x, y, 40, 30); q.fillStyle = '#0c4a6e'; q.font = '15px Consolas'; q.fillText('CON', x + 2, y + 50); ports.push({ p, px: x + 20, py: y + 15 }); };
    if (dev.type === 'switch') {
      // 2960 kabi: yuqori qatorda toq, pastki qatorda juft portlar
      [...dev.ifaces.values()].slice(0, 24).forEach((p, i) => { const col = Math.floor(i / 2); const x = 500 + col * 48 + Math.floor(col / 6) * 14, y = i % 2 ? 62 : 12; q.fillStyle = '#0b1220'; q.fillRect(x, y, 40, 34); q.fillStyle = '#334155'; q.fillRect(x + 8, y + 9, 24, 14); ports.push({ p, px: x + 20, py: y + 17 }); });
      [...dev.ifaces.values()].slice(24).forEach((p, i) => rj(1110, 12 + i * 50, p));
      if (dev.console) con(440, 40, dev.console);
    } else if (dev.type === 'router') {
      [...dev.ifaces.values()].forEach((p, i) => rj(760 + i * 110, 90, p, shortIf(p.name)));
      if (dev.console) con(600, 90, dev.console);
      q.fillStyle = '#22c55e'; q.beginPath(); q.arc(1130, 60, 10, 0, 7); q.fill();
    } else {
      if (dev.type === 'hub') [...dev.ifaces.values()].forEach((p, i) => rj(560 + i * 90, 30, p, p.name)); else rj(1080, 30, nic(dev), 'NIC');
    }
  });
  return { t, ports: ports.map(o => ({ p: o.p, x: (o.px / W - 0.5) * RW, y: (0.5 - o.py / H) * U * units })) };
}
function patchFace(n) {
  return tex(1200, 110, (q) => { q.fillStyle = '#1f2937'; q.fillRect(0, 0, 1200, 110); q.fillStyle = '#e5e7eb'; q.font = 'bold 22px Segoe UI'; q.fillText('PATCH PANEL', 30, 62);
    for (let i = 0; i < 24; i++) { const x = 230 + i * 40; q.fillStyle = '#0b1220'; q.fillRect(x, 34, 32, 30); q.fillStyle = '#9ca3af'; q.font = '14px Consolas'; q.fillText(String(i + 1), x + 6, 90); } });
}
const patchX = i => ((230 + i * 40 + 16) / 1200 - 0.5) * RW;

export class Physical {
  constructor(ws, net, hooks) {
    Object.assign(this, { ws, net, hooks, active: false, dirty: true, t: 0 });
    const cv = this.canvas = document.createElement('canvas'); cv.className = 'ws-3d'; cv.style.display = 'none'; ws.append(cv);
    net.on(t => { if (t === 'topo') this.dirty = true; });
    cv.addEventListener('pointermove', e => this.onMove(e));
    cv.addEventListener('pointerdown', e => { this.down = [e.clientX, e.clientY]; });
    cv.addEventListener('pointerup', e => { if (this.down && Math.hypot(e.clientX - this.down[0], e.clientY - this.down[1]) < 5) this.onClick(e); });
  }
  // 3D sahna birinchi marta kerak bo'lganda yaratiladi (WebGL ishlamasa, sahifaning qolgan qismi ishlayveradi)
  init() {
    if (this.renderer) return;
    const cv = this.canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
    const s = this.scene = new THREE.Scene(); s.background = new THREE.Color(0xe7ebef);
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.02, 40); this.camera.position.set(1.9, 1.7, 3.6);
    this.controls = new OrbitControls(this.camera, cv); this.controls.target.set(0, 0.95, 0.7); this.controls.enableDamping = true; this.controls.maxPolarAngle = Math.PI * 0.49; this.controls.minDistance = 0.4; this.controls.maxDistance = 12;
    s.add(new THREE.HemisphereLight(0xffffff, 0x8a94a3, 1.6)); const d = new THREE.DirectionalLight(0xffffff, 1.8); d.position.set(2, 4, 3); s.add(d);
    // xona
    const tiles = tex(512, 512, (q) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const c = 196 + ((i + j) % 2) * 10; q.fillStyle = `rgb(${c},${c + 3},${c + 6})`; q.fillRect(i * 64, j * 64, 64, 64); q.strokeStyle = 'rgba(0,0,0,.08)'; q.strokeRect(i * 64, j * 64, 64, 64); } });
    tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(7, 7);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), std(0xffffff, { map: tiles })); fl.rotation.x = -Math.PI / 2; fl.position.z = 2; s.add(fl);
    box(s, 10, 3, 0.1, std(0xdfe4ea), 0, 1.5, -0.65);
    box(s, 4, 0.08, 0.3, std(0x9aa3ad, { metalness: 0.5 }), 0, 2.35, -0.3); // kabel lotogi
    this.root = new THREE.Group(); s.add(this.root);
    this.ray = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
  }
  show(on) { if (on) this.init(); this.active = on; this.canvas.style.display = on ? 'block' : 'none'; if (on) this.dirty = true; }

  // ---- sahnani topologiyadan qurish ----
  rebuild() {
    this.dirty = false;
    for (const o of [...this.root.children]) { this.root.remove(o); o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.map) m.material.map.dispose(); }); }
    this.ports = new Map(); this.hits = []; this.leds = []; this.patch = new Map();
    const R = this.root, N = this.net;
    // rack ramasi
    const frameM = std(0x1f2937, { metalness: 0.4 });
    for (const x of [-0.29, 0.29]) for (const z of [-0.28, 0.28]) box(R, 0.04, 2.0, 0.04, frameM, x, 1.0, z);
    box(R, 0.62, 0.04, 0.6, frameM, 0, 2.0, 0); box(R, 0.62, 0.06, 0.6, frameM, 0, 0.03, 0);
    for (const x of [-RW / 2 - 0.012, RW / 2 + 0.012]) box(R, 0.02, 1.95, 0.01, std(0x9ca3af, { metalness: 0.7 }), x, 1.0, RACK_Z - 0.02);
    // pastda: UPS (2U) va elektr taqsimlagich (PDU)
    const ups = tex(600, 110, (q) => { q.fillStyle = '#111827'; q.fillRect(0, 0, 600, 110); q.fillStyle = '#e5e7eb'; q.font = 'bold 22px Segoe UI'; q.fillText('UPS 1500VA', 24, 44); q.fillStyle = '#0f766e'; q.fillRect(420, 26, 120, 52); q.fillStyle = '#5eead4'; q.font = '20px Consolas'; q.fillText('230V 38%', 428, 60); q.fillStyle = '#22c55e'; q.beginPath(); q.arc(380, 52, 8, 0, 7); q.fill(); });
    const ug = new THREE.Group(); ug.position.set(0, 0.07 + U, RACK_Z - 0.02); R.add(ug); box(ug, RW - 0.004, U * 2 - 0.002, 0.45, std(0x1f2937), 0, 0, -0.225);
    const uf = new THREE.Mesh(new THREE.PlaneGeometry(RW, U * 2), new THREE.MeshStandardMaterial({ map: ups, roughness: 0.5 })); uf.position.z = 0.0012; ug.add(uf);
    box(R, 0.04, 1.3, 0.05, std(0x374151), 0.27, 0.95, -0.24);
    let y = TOP;
    const mount = (dev, units) => {
      const { t, ports } = face(dev, units), h = U * units;
      const g = new THREE.Group(); g.position.set(0, y - h / 2, RACK_Z - 0.02); R.add(g);
      box(g, RW - 0.004, h - 0.002, 0.4, std(dev.type === 'server' ? 0xbfc6cf : 0x2b3442, { metalness: 0.3 }), 0, 0, -0.2);
      const fr = new THREE.Mesh(new THREE.PlaneGeometry(RW, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); fr.position.z = 0.0012; g.add(fr);
      for (const ear of [-1, 1]) box(g, 0.02, h, 0.004, std(0x6b7280, { metalness: 0.6 }), ear * (RW / 2 + 0.01), 0, 0);
      const body = new THREE.Mesh(new THREE.BoxGeometry(RW, h, 0.02), new THREE.MeshBasicMaterial({ visible: false })); body.userData.dev = dev; body.position.z = 0.006; g.add(body); this.hits.push(body);
      for (const P of ports) this.addPort(g, P.p, V(P.x, P.y, 0.004), dev);
      y -= h + U * 0.25; return g;
    };
    const sws = N.devices.filter(d => d.type === 'switch'), rts = N.devices.filter(d => d.type === 'router'), svs = N.devices.filter(d => d.type === 'server');
    sws.forEach(sw => {
      // patch-panel (switch tepasida)
      const g = new THREE.Group(); g.position.set(0, y - U / 2, RACK_Z - 0.02); R.add(g);
      box(g, RW, U - 0.002, 0.08, std(0x1f2937), 0, 0, -0.04);
      const fr = new THREE.Mesh(new THREE.PlaneGeometry(RW, U), new THREE.MeshStandardMaterial({ map: patchFace(), roughness: 0.6 })); fr.position.z = 0.0012; g.add(fr);
      this.patch.set(sw, g); y -= U * 1.15;
      mount(sw, 1);
      // kabel tartiblagich
      box(R, RW, U * 0.8, 0.06, std(0x111827), 0, y - U * 0.4, RACK_Z + 0.01); y -= U;
    });
    rts.forEach(r => mount(r, 2)); svs.forEach(s => mount(s, 1)); N.devices.filter(d => d.type === 'hub').forEach(h => mount(h, 1));
    // stollar va kompyuterlar
    const hosts = N.devices.filter(d => d.type === 'pc' || d.type === 'laptop');
    // stollar rack atrofida yoy bo'ylab, monitorlar kameraga qaragan
    const n = hosts.length, R2 = Math.max(2.1, n * 1.3 / 2.3), span = n > 1 ? Math.min(2.3, (n - 1) * 1.3 / R2) : 0;
    hosts.forEach((d, i) => { const th = n > 1 ? -span / 2 + span * i / (n - 1) : 0; this.desk(d, Math.sin(th) * R2, RACK_Z + Math.cos(th) * R2, th); });
    if (this.firstView !== n) { this.firstView = n; this.camera.position.set(0.9, 2.4, RACK_Z + R2 + 2.2); this.controls.target.set(0, 1.05, RACK_Z + R2 * 0.45); }
    // kabellar
    for (const l of N.links) this.cable(l);
    this.updateLeds(true);
  }
  addPort(g, p, pos, dev) {
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.016, 0.01), new THREE.MeshBasicMaterial({ visible: false })); hit.position.copy(pos); hit.userData.port = p; hit.userData.dev = dev; g.add(hit); this.hits.push(hit);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.003, 0.002), new THREE.MeshBasicMaterial({ color: LEDC.none })); led.position.copy(pos).add(V(0.0, 0.012, 0.001)); g.add(led); this.leds.push({ led, p });
    g.updateMatrixWorld(true); this.ports.set(p, { g, pos: g.localToWorld(pos.clone()) });
  }
  desk(d, x, z, rot = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; this.root.add(g); g.updateMatrixWorld(true);
    const wood = std(0xc8a27a), metal = std(0x4b5563, { metalness: 0.5 });
    box(g, 1.1, 0.03, 0.6, wood, 0, 0.74, 0); for (const sx of [-0.52, 0.52]) box(g, 0.04, 0.73, 0.55, metal, sx, 0.365, 0);
    const scr = tex(512, 320, (q) => { q.fillStyle = '#0b3d91'; q.fillRect(0, 0, 512, 320); q.fillStyle = '#fff'; q.font = 'bold 40px Segoe UI'; q.fillText(d.name, 24, 70); const i = nic(d); q.font = '28px Consolas'; q.fillText(`IP:  ${i.ip || '—'}`, 24, 140); q.fillText(`GW:  ${d.gateway || '—'}`, 24, 186); q.fillStyle = '#93c5fd'; q.font = '22px Segoe UI'; q.fillText(d.dhcp ? 'DHCP' : 'Statik IP', 24, 240); });
    if (d.type === 'laptop') {
      box(g, 0.34, 0.02, 0.24, std(0x6b7280), 0, 0.765, 0.05);
      const lid = new THREE.Group(); lid.position.set(0, 0.775, -0.07); lid.rotation.x = -0.25; g.add(lid); box(lid, 0.34, 0.22, 0.012, std(0x374151), 0, 0.11, 0);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.19), new THREE.MeshBasicMaterial({ map: scr })); s.position.set(0, 0.11, 0.007); lid.add(s);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.3), new THREE.MeshBasicMaterial({ visible: false })); body.position.set(0, 0.86, 0); body.userData.dev = d; g.add(body); this.hits.push(body);
      this.addPort(g, nic(d), V(-0.17, 0.77, 0.0), d); if (d.rs232) this.addPort(g, d.rs232, V(-0.17, 0.77, 0.05), d);
    } else {
      box(g, 0.05, 0.12, 0.05, metal, 0, 0.81, -0.12); box(g, 0.5, 0.31, 0.03, std(0x1f2937), 0, 1.02, -0.12);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.47, 0.28), new THREE.MeshBasicMaterial({ map: scr })); s.position.set(0, 1.02, -0.104); g.add(s);
      box(g, 0.42, 0.02, 0.14, std(0x111827), 0, 0.765, 0.12);
      const tower = box(g, 0.19, 0.42, 0.44, std(0xd1d5db), 0.42, 0.21, 0.0);
      tower.userData.dev = d; this.hits.push(tower);
      this.addPort(g, nic(d), V(0.42, 0.32, -0.225), d); if (d.rs232) this.addPort(g, d.rs232, V(0.42, 0.25, -0.225), d);
      const sm = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.28, 0.02), new THREE.MeshBasicMaterial({ visible: false })); sm.position.set(0, 1.02, -0.11); sm.userData.dev = d; g.add(sm); this.hits.push(sm);
    }
    const lbl = tex(256, 64, (q) => { q.fillStyle = 'rgba(17,24,39,.85)'; q.fillRect(0, 0, 256, 64); q.fillStyle = '#fff'; q.font = 'bold 30px Segoe UI'; q.textAlign = 'center'; q.fillText(d.name, 128, 43); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: lbl, depthTest: false })); sp.scale.set(0.3, 0.075, 1); sp.position.set(0, 1.32, -0.12); g.add(sp);
  }
  // kabel yo'li: rack ichida — old tomondan halqa; stol ↔ rack — pol orqali, rack yonidan ko'tariladi; switch porti patch-panel orqali
  cable(l) {
    const A = this.ports.get(l.a), B = this.ports.get(l.b); if (!A || !B) return;
    const col = CAB[l.cable] || 0x2563eb, r = l.cable === 'console' ? 0.0035 : 0.003;
    const tube = pts => { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const m = new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(24, pts.length * 10), r, 6), std(col, { roughness: 0.5 })); this.root.add(m); };
    const inRack = p => p.pos.z < RACK_Z + 0.05 && Math.abs(p.pos.x) < 0.4;
    let a = A.pos, b = B.pos, pa = l.a, pb = l.b;
    if (!inRack(A) && inRack(B)) { [a, b] = [b, a]; [pa, pb] = [pb, pa]; }
    if (inRack({ pos: a }) && inRack({ pos: b })) { const mid = a.clone().lerp(b, 0.5); mid.z += 0.1 + Math.abs(a.y - b.y) * 0.3; mid.x += (a.x + b.x) / 2 > 0 ? 0.05 : -0.05; tube([a, a.clone().add(V(0, 0, 0.04)), mid, b.clone().add(V(0, 0, 0.04)), b]); return; }
    if (!inRack({ pos: a }) && !inRack({ pos: b })) { const m = a.clone().lerp(b, 0.5); m.y = 0.02; tube([a, V(a.x, a.y - 0.06, a.z), V(a.x, 0.03, a.z), m, V(b.x, 0.03, b.z), V(b.x, b.y - 0.06, b.z), b]); return; }
    // a — rackda, b — stolda: stol ostidan polga tushadi, pol bo'ylab rack yoniga, rack yon ustuni bo'ylab ko'tariladi
    const rd = pa.dev, side = b.x >= 0 ? 1 : -1, sideX = side * 0.34;
    const floor = [V(b.x, 0.02, b.z).lerp(V(0, 0.02, RACK_Z), 0.08), V(b.x, 0.02, b.z).lerp(V(sideX, 0.02, RACK_Z + 0.5), 0.6), V(sideX * 0.9, 0.03, RACK_Z + 0.25), V(sideX, 0.12, RACK_Z + 0.06)];
    const down = [b, V(b.x, b.y - 0.06, b.z), V(b.x, 0.04, b.z)];
    const pg = rd.type === 'switch' && this.patch.get(rd), num = pg && /FastEthernet0\/(\d+)/.exec(pa.name);
    if (num) {
      // patch-kord: switch porti → patch-panel porti; gorizontal kabel patch-panel ortidan chiqadi
      pg.updateMatrixWorld(true); const pp = pg.localToWorld(V(patchX(+num[1] - 1), 0, 0.004));
      const m = a.clone().lerp(pp, 0.5); m.z += 0.06;
      tube([a, a.clone().add(V(0, 0, 0.03)), m, pp.clone().add(V(0, 0, 0.03)), pp]);
      const back = pp.clone(); back.z -= 0.08;
      tube([back, V(sideX * 0.8, back.y, back.z - 0.05), V(sideX, back.y - 0.1, RACK_Z - 0.1), V(sideX, 0.12, RACK_Z + 0.06), ...floor.slice(0, 3).reverse(), ...down.reverse()]);
      return;
    }
    tube([a, a.clone().add(V(0, 0, 0.05)), V(sideX, a.y - 0.03, RACK_Z + 0.08), V(sideX, 0.12, RACK_Z + 0.06), ...floor.slice(0, 3).reverse(), ...down.reverse()]);
  }
  updateLeds(force) {
    for (const { led, p } of this.leds) { const c = p.link ? this.net.portLed(p) : 'none'; led.material.color.setHex(LEDC[c] ?? LEDC.none); }
  }

  // ---- sichqoncha ----
  pick(e) {
    const r = this.canvas.getBoundingClientRect(); this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.mouse, this.camera); const all = this.ray.intersectObjects(this.hits, false), h = all.find(x => x.object.userData.port) || all[0];
    return h ? { port: h.object.userData.port, dev: h.object.userData.dev, x: e.clientX, y: e.clientY } : null;
  }
  onMove(e) {
    const h = this.pick(e); this.canvas.style.cursor = h ? 'pointer' : '';
    let t = '';
    if (h && h.port) { const p = h.port, l = p.link, q = l && (l.a === p ? l.b : l.a); t = `${h.dev.name} · ${p.name}` + (l ? ` → ${q.dev.name} ${q.name} (${CABLE_NAME[l.cable]}${this.net.cableOk(l) ? '' : ', noto\'g\'ri kabel!'})` : ' · bo\'sh'); }
    else if (h && h.dev) t = `${h.dev.name} — bosing: oynasi ochiladi`;
    this.hooks.tip(t, e);
  }
  onClick(e) { const h = this.pick(e); if (h) this.hooks.click(h, e); }

  frame(dt) {
    if (!this.active || !this.renderer) return;
    if (this.dirty) this.rebuild();
    const c = this.canvas, w = c.clientWidth, h = c.clientHeight;
    if (w && h && (c.width !== Math.floor(w * this.renderer.getPixelRatio()) || Math.abs(this.camera.aspect - w / h) > 1e-3)) { this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
    if ((this.t += dt) > 0.25) { this.t = 0; this.updateLeds(); }
    this.controls.update(); this.renderer.render(this.scene, this.camera);
  }
}
