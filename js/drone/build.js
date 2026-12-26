// 1-bo'lim: 5 dyuymli FPV dronni haqiqiy ketma-ketlikda yig'ish:
// qismlarni tanlash → rama → motorlar → elektronika → kavsharlash → yopish → tutun sinovi → propellerlar
import * as THREE from 'three';
import { workbenchScene, orbit, ghostify, label, Tweens, easeOutBack, easeInOut } from '../common/scene3d.js';
import { el, toast, safetyAlert, $ } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import * as P from './parts.js';
import { CATS, CAT, opt, analyze, recommended } from './catalog.js';

const V3 = THREE.Vector3;
const ASM = new V3(0, 0, 0.25);                       // dron yig'iladigan joy (gilamcha ustida)
const NAMES = ["M1 — old o'ng", "M2 — orqa o'ng", 'M3 — orqa chap', 'M4 — old chap'];
const LS_PARTS = 'dronelab.parts';
const FLOW = 1.0, HOT = 2.4, MAXH = 3.0, HEAT_RATE = 0.9;   // kavshar: oqish / qizib ketish chegaralari
const clamp01 = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const flip = d => d === 'CW' ? 'CCW' : 'CW';
const dirTxt = d => d === 'CW' ? '↻ CW' : '↺ CCW';

// Ish stolidagi joylar (sahna koordinatalari, metr)
const BAYS = {
  prop: { x: -0.14, z: -0.33, w: 0.5, d: 0.17 },
  bat: { x: 0.265, z: -0.33, w: 0.27, d: 0.17 },
  motor: { x: -0.3, z: -0.16, w: 0.19, d: 0.15 },
  esc: { x: -0.1, z: -0.16, w: 0.19, d: 0.15 },
  fc: { x: 0.1, z: -0.16, w: 0.19, d: 0.15 },
  cap: { x: 0.3, z: -0.16, w: 0.19, d: 0.15 },
  rx: { x: -0.3, z: 0.0, w: 0.19, d: 0.15 },
  cam: { x: -0.1, z: 0.0, w: 0.19, d: 0.15 },
  vtx: { x: 0.1, z: 0.0, w: 0.19, d: 0.15 },
  misc: { x: 0.3, z: 0.0, w: 0.19, d: 0.15 },
  kit: { x: 0.4, z: 0.25, w: 0.34, d: 0.32 },
  tools: { x: -0.4, z: 0.25, w: 0.34, d: 0.32 }
};
const VIEWS = {
  parts: { pos: new V3(0, 0.78, 0.36), target: new V3(0, 0, -0.15) },
  asm: { pos: new V3(0.05, 0.42, 0.8), target: new V3(0, 0.01, 0.12) },
  close: { pos: new V3(0.16, 0.2, 0.48), target: new V3(0, 0.015, 0.24) },
  solder: { pos: new V3(0.07, 0.15, 0.39), target: new V3(0, 0.012, 0.255) },
  test: { pos: new V3(0.2, 0.22, 0.55), target: new V3(0, 0.02, 0.24) }
};
// Batareya / tutun to'xtatgich joylari (dron koordinatalarida)
const PLUG = new V3(0.006, 0.0045, 0.092);
const SMOKE = new V3(0.045, 0.0009, 0.1);

export class BuildMode {
  constructor(ctx) { this.ctx = ctx; this.tw = new Tweens(); this.inited = false; }

  // ------------------------------------------------------------------ init
  init() {
    const { scene } = workbenchScene({ size: 0.6 });
    this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.005, 20);
    this.camera.position.copy(VIEWS.parts.pos);
    this.camera.lookAt(VIEWS.parts.target);
    this.ray = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.root = new THREE.Group(); this.root.position.copy(ASM); scene.add(this.root);
    this.benchG = new THREE.Group(); scene.add(this.benchG);
    this.spin = [0, 0, 0, 0];
    this.makeTools();
    this.makeSmoke();
    try { this.sel = JSON.parse(localStorage.getItem(LS_PARTS)) || {}; } catch { this.sel = {}; }
    if (!this.sel.frame) this.sel.frame = 'x5';
    this.reset(true);
    this.inited = true;
  }

  makeTools() {
    const t = BAYS.tools;
    this.station = P.makeIronStation(); this.station.position.set(t.x - 0.07, 0, t.z + 0.05); this.scene.add(this.station);
    const spool = P.makeSolderSpool(); spool.position.set(t.x + 0.1, 0, t.z - 0.09); this.scene.add(spool);
    this.iron = P.makeIron(); this.scene.add(this.iron);
    this.solderWire = new P.Lead(P.MATS.solder, 0.0005, 10); this.solderWire.mesh.visible = false; this.scene.add(this.solderWire.mesh);
    this.ironTarget = new V3();
    this.ironHome(true);
  }
  ironHomePose() {
    this.station.updateMatrixWorld(true);
    const p =this.station.localToWorld(new V3(0.1, 0.028, 0.03));
    return { p, r: new THREE.Euler(-0.78, 0, 0) };
  }
  ironHome(instant) {
    const { p, r } = this.ironHomePose();
    this.iron.userData.free = false;
    if (instant) { this.iron.position.copy(p); this.iron.rotation.copy(r); return; }
    const p0 = this.iron.position.clone(), q0 = this.iron.quaternion.clone(), q1 = new THREE.Quaternion().setFromEuler(r);
    this.tw.add(0.6, k => { const e = easeInOut(k); this.iron.position.lerpVectors(p0, p, e); this.iron.quaternion.slerpQuaternions(q0, q1, e); });
  }
  ironTake() {
    const q0 = this.iron.quaternion.clone(), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, -0.75));
    const p0 = this.iron.position.clone(), p1 = this.root.localToWorld(new V3(0.02, 0.022, 0.0));
    this.ironTarget.copy(p1);
    this.tw.add(0.6, k => { const e = easeInOut(k); this.iron.position.lerpVectors(p0, p1, e); this.iron.quaternion.slerpQuaternions(q0, q1, e); }).then(() => { this.iron.userData.free = true; });
  }

  // Tutun zarrachalari (kavshar bug'i)
  makeSmoke() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const g = cv.getContext('2d'), grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,0.9)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(cv);
    this.puffs = Array.from({ length: 48 }, () => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, color: 0xe8ecef }));
      s.visible = false; s.userData = { life: 0, v: new V3() }; this.scene.add(s); return s;
    });
  }
  puff(at, n = 1) {
    for (let i = 0; i < n; i++) {
      const s = this.puffs.find(p => p.userData.life <= 0); if (!s) return;
      s.position.copy(at); s.visible = true; s.userData.life = 1;
      s.userData.v.set((Math.random() - 0.5) * 0.01, 0.025 + Math.random() * 0.02, (Math.random() - 0.5) * 0.01);
      s.scale.setScalar(0.004);
    }
  }

  // ------------------------------------------------------------------ holat
  reset(first) {
    this.root.clear(); this.benchG.clear();
    this.ghosts = new Map(); this.markers = []; this.piles = {}; this.optObjs = []; this.blobs = {};
    this.parts = { motors: [], props: [], wires: [[], [], [], []], kit: null };
    this.st = { phase: 0, done: new Set(), held: null, joints: {}, motorDir: null, seen: [false, false, false, false], dirs: [null, null, null, null], powered: false, finalOk: false };
    this.busy = false; this.hold = null; this.focus = null; this.hover = null; this.completing = false;
    this.joints = null; this.labels = null; this.arrows = null; this.jumpers = []; this.ghostKit = null; this.framePreview = null;
    this.spin = [0, 0, 0, 0];
    if (this.motorSound) { this.motorSound.stop(); this.motorSound = null; }
    this.buildPhases();
    this.ironHome(true); this.solderWire.mesh.visible = false;
    this.layoutPartsBench();
    if (!first && this.left) { this.goView('parts'); this.refresh(); }
  }

  phase() { return this.phases[this.st.phase]; }

  // ------------------------------------------------------------------ yordamchilar
  restOn(obj, x, z, rotY = 0) {
    obj.position.set(0, 0, 0); obj.rotation.y = rotY; obj.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(obj), size = bb.getSize(new V3());
    obj.position.set(x, -bb.min.y + 0.0004, z);
    obj.userData.rad = Math.max(size.x, size.z) / 2;
    return obj;
  }
  makeHalo(obj) {
    const r = Math.min(0.09, (obj.userData.rad || 0.02) + 0.006);
    const m = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.0022, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(obj.position.x, 0.0007, obj.position.z); m.visible = false;
    this.benchG.add(m); obj.userData.halo = m;
    return m;
  }
  addBay(b, text) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(b.w - 0.01, b.d - 0.01), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, depthWrite: false }));
    plane.rotation.x = -Math.PI / 2; plane.position.set(b.x, 0.0003, b.z); this.benchG.add(plane);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(plane.geometry), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }));
    edges.rotation.x = -Math.PI / 2; edges.position.copy(plane.position); this.benchG.add(edges);
    if (text) {
      const s = label(text, { size: 0.011, color: '#eafff3', bg: 'rgba(8,38,26,0.78)' });
      s.position.set(b.x - b.w / 2 + s.scale.x / 2 + 0.006, 0.004, b.z - b.d / 2 + 0.011); this.benchG.add(s);
    }
  }
  optionModel(cat, o, dir = 'CW') {
    switch (cat) {
      case 'motor': return P.makeMotor({ color: o.color });
      case 'prop': return P.makeProp(o.inch, dir, o.blades);
      case 'esc': return P.makeESC({ color: o.color, amps: o.amps });
      case 'fc': return P.makeFC({ color: o.color, name: o.chip });
      case 'cap': return P.makeCap({ uf: o.uf, v: o.v });
      case 'rx': return P.makeRX({ kind: o.kind });
      case 'cam': return P.makeCamera({ sys: o.sys, mm: o.mm });
      case 'vtx': return P.makeVTX({ sys: o.sys, mw: o.mw });
      case 'bat': return P.makeBattery(o.cells, o.mAh);
    }
  }
  o(k) { return opt(k, this.sel[k]); }

  async fly(obj, to, rot = null, { lift = 0.07, dur = 0.75 } = {}) {
    this.root.attach(obj);
    const p0 = obj.position.clone(), q0 = obj.quaternion.clone();
    const q1 = rot == null ? q0.clone() : new THREE.Quaternion().setFromEuler(rot.isEuler ? rot : new THREE.Euler(0, rot, 0));
    sfx.whoosh();
    await this.tw.add(dur, k => { const e = easeInOut(k); obj.position.lerpVectors(p0, to, e); obj.position.y += Math.sin(Math.PI * e) * lift; obj.quaternion.slerpQuaternions(q0, q1, e); });
    obj.position.copy(to); obj.quaternion.copy(q1);
    sfx.place();
  }
  async screwIn(list, drop = 0.01, turns = 14) {
    list.forEach(b => { if (b.userData.y0 == null) b.userData.y0 = b.position.y; b.position.y = b.userData.y0 + drop; b.visible = true; });
    sfx.screw();
    await this.tw.add(0.6, k => list.forEach((b, j) => {
      const e = easeInOut(clamp01(k * 1.35 - j * 0.1));
      b.position.y = b.userData.y0 + drop * (1 - e); b.rotation.y = e * turns;
    }));
  }
  goView(name, dur = 0.9) {
    const v = VIEWS[name]; if (!v || !this.controls) return;
    const p0 = this.camera.position.clone(), t0 = this.controls.target.clone();
    this.tw.add(dur, k => { const e = easeInOut(k); this.camera.position.lerpVectors(p0, v.pos, e); this.controls.target.lerpVectors(t0, v.target, e); });
  }
  lead(m, r, pts) { const l = new P.Lead(m, r); l.set(pts); this.root.add(l.mesh); return l; }

  // ------------------------------------------------------------------ 1. qismlar ish stoli
  layoutPartsBench() {
    this.benchG.clear(); this.optObjs = [];
    CATS.filter(c => c.key !== 'frame').forEach(cat => {
      const b = BAYS[cat.key];
      this.addBay(b, `${cat.name.toUpperCase()} · 3 tadan 1 tasini tanlang`);
      cat.opts.forEach((o, j) => {
        const x = b.x + (j - 1) * b.w / 3, z = b.z + 0.006;
        const obj = this.optionModel(cat.key, o);
        this.restOn(obj, x, z, cat.key === 'prop' ? j * 0.6 : 0);
        obj.userData.pick = { cat: cat.key, id: o.id };
        obj.userData.tipText = `${o.name} — tanlash uchun bosing`;
        this.benchG.add(obj); this.makeHalo(obj); this.optObjs.push(obj);
        const s = label(o.short, { size: 0.0105, color: '#0b1220', bg: 'rgba(255,255,255,0.92)' });
        s.position.set(x, 0.003, b.z + b.d / 2 - 0.012); this.benchG.add(s);
      });
    });
    this.updateSelection();
    this.updateFramePreview();
  }
  updateSelection() {
    this.optObjs.forEach(obj => {
      const { cat, id } = obj.userData.pick, h = obj.userData.halo;
      const on = this.sel[cat] === id;
      h.visible = true;
      h.material.color.set(on ? 0x4ade80 : 0xffffff);
      h.material.opacity = on ? 0.95 : 0;
      obj.userData.on = on;
    });
  }
  updateFramePreview() {
    if (this.framePreview) this.root.remove(this.framePreview);
    const f = opt('frame', this.sel.frame);
    this.framePreview = ghostify(P.makeFrame(4, f.L, f.accent), 0x7dd3fc);
    this.framePreview.userData.ghostMat.opacity = 0.28;
    this.root.add(this.framePreview);
  }
  choose(cat, id) {
    this.sel[cat] = id; this.focus = { cat, id };
    sfx.snap();
    if (cat === 'frame') this.updateFramePreview(); else this.updateSelection();
    this.refresh();
  }

  startAssembly() {
    const a = analyze(this.sel);
    if (!a.all) { toast("Avval har bir toifadan bitta qism tanlang", 'warn'); return; }
    if (!a.ok) {
      safetyAlert({
        title: "Tanlangan qismlar bir-biriga mos emas",
        body: a.notes.filter(n => n.lvl === 'bad').map(n => '• ' + n.t).join('<br>'),
        fix: "Qizil bilan belgilangan qismlarni almashtiring yoki tavsiya etilgan to'plamni oling.",
        fixLabel: "Tavsiya etilgan to'plam",
        onFix: () => { this.sel = recommended(); this.updateSelection(); this.updateFramePreview(); this.refresh(); }
      });
      return;
    }
    localStorage.setItem(LS_PARTS, JSON.stringify(this.sel));
    const f = this.o('frame'); this.L = f.L; this.accent = f.accent;
    this.mpos = P.motorPos(4, this.L);
    if (this.framePreview) { this.root.remove(this.framePreview); this.framePreview = null; }
    this.layoutAssemblyBench();
    this.makeIndicators();
    this.gotoPhase(1);
  }

  // ------------------------------------------------------------------ yig'ish ish stoli
  addPile(key, obj, x, z, tip, rotY = 0, dy = 0) {
    this.restOn(obj, x, z, rotY); obj.position.y += dy;
    obj.userData.benchKey = key; obj.userData.tipText = tip;
    obj.userData.home = obj.position.clone(); obj.userData.homeQ = obj.quaternion.clone();
    this.benchG.add(obj); this.makeHalo(obj);
    (this.piles[key] ||= []).push(obj);
    return obj;
  }
  layoutAssemblyBench() {
    this.benchG.clear(); this.piles = {}; this.optObjs = [];
    const o = k => this.o(k);
    const B = BAYS;
    this.addBay(B.motor, 'MOTORLAR · 4 ta');
    this.addBay(B.prop, 'PROPELLERLAR · CW va CCW');
    this.addBay(B.bat, 'BATAREYA');
    this.addBay(B.misc, "XT60 · TUTUN TO'XTATGICH");
    this.addBay(B.cap, 'KONDENSATOR');
    this.addBay(B.esc, '4-IN-1 ESC');
    this.addBay(B.fc, 'PARVOZ KONTROLLERI');
    this.addBay(B.rx, 'QABUL QILGICH');
    this.addBay(B.cam, 'FPV KAMERA');
    this.addBay(B.vtx, 'VTX');
    this.addBay(B.kit, `RAMA TO'PLAMI · ${o('frame').name}`);
    this.addBay(B.tools, 'ASBOBLAR');

    const m = o('motor');
    for (let j = 0; j < 4; j++) this.addPile('motor', P.makeMotor({ color: m.color }), B.motor.x + (j - 1.5) * 0.045, B.motor.z + 0.01, `${m.name} motor`);
    const p = o('prop');
    [['propCW', 'CW', -0.1], ['propCCW', 'CCW', 0.1]].forEach(([key, dir, dx]) => {
      for (let j = 0; j < 4; j++) this.addPile(key, P.makeProp(p.inch, dir, p.blades), B.prop.x + dx, B.prop.z + 0.006, `${p.name} — ${dir === 'CW' ? '↻ CW (soat mili bo\'yicha)' : '↺ CCW (teskari)'}`, j * 0.9, j * 0.0034);
      const s = label(dir === 'CW' ? '↻ CW' : '↺ CCW', { size: 0.012, color: dir === 'CW' ? '#0e7490' : '#6d28d9' });
      s.position.set(B.prop.x + dx, 0.004, B.prop.z + B.prop.d / 2 - 0.012); this.benchG.add(s);
    });
    const b = o('bat');
    this.addPile('bat', P.makeBattery(b.cells, b.mAh), B.bat.x, B.bat.z, `${b.name} LiPo batareya`);
    this.addPile('smoke', P.makeSmokeStopper(), B.misc.x - 0.04, B.misc.z, "Tutun to'xtatgich (smoke stopper)");
    const c = o('cap');
    this.addPile('cap', P.makeCap({ uf: c.uf, v: c.v }), B.cap.x, B.cap.z, `Kondensator ${c.name}`);
    const e = o('esc');
    this.addPile('esc', P.makeESC({ color: e.color, amps: e.amps }), B.esc.x, B.esc.z, e.name);
    this.addPile('xt60', this.makeXT60Lead(), B.misc.x + 0.045, B.misc.z + 0.02, 'XT60 quvvat kabeli (12 AWG)');
    const f = o('fc');
    this.addPile('fc', P.makeFC({ color: f.color, name: f.chip }), B.fc.x, B.fc.z, `Parvoz kontrolleri ${f.name}`);
    const r = o('rx');
    this.addPile('rx', P.makeRX({ kind: r.kind }), B.rx.x, B.rx.z - 0.01, `Qabul qilgich ${r.name}`);
    const cm = o('cam');
    this.addPile('cam', P.makeCamera({ sys: cm.sys, mm: cm.mm }), B.cam.x, B.cam.z, `Kamera ${cm.name}`);
    const v = o('vtx');
    this.addPile('vtx', P.makeVTX({ sys: v.sys, mw: v.mw }), B.vtx.x, B.vtx.z, `${v.name}`);

    // rama to'plami
    const kit = P.makeFrameKit({ arms: 4, L: this.L, accent: this.accent });
    this.parts.kit = kit;
    this.ghostKit = P.makeFrameKit({ arms: 4, L: this.L, accent: this.accent });
    this.addPile('bottom', kit.bottom, 0.27, 0.33, 'Pastki plastina (2 mm karbon)');
    kit.arms.forEach((a, j) => this.addPile('arm', a, 0.33 + j * 0.034, 0.38, "Qo'l (5 mm karbon)", Math.PI / 2));
    kit.standoffs.forEach((s, j) => { s.rotation.z = Math.PI / 2; this.addPile('standoff', s, 0.52, 0.3 + j * 0.022, 'Tirgak (standoff) 25 mm'); });
    this.addPile('camPlates', kit.camPlates, 0.5, 0.16, 'Kamera yon plastinalari');
    this.addPile('top', kit.top, 0.27, 0.16, 'Ustki plastina');
    this.addPile('strap', P.makeStrap(0, 0, true), 0.565, 0.2, 'Batareya remeni');
  }
  makeXT60Lead() {
    const g = new THREE.Group(); g.name = 'xt60lead';
    const plug = P.makeXT60(); plug.rotation.y = Math.PI; g.add(plug);
    [[P.MATS.wireR, 0.0035], [P.MATS.wireB, -0.0035]].forEach(([m, x]) => {
      const c = new THREE.CatmullRomCurve3([new V3(x, 0, -0.006), new V3(x * 1.4, -0.002, -0.03), new V3(x * 2.5, -0.0025, -0.06)]);
      const t = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.0013, 6), m); t.name = 'decor'; g.add(t);
    });
    return g;
  }
  makeIndicators() {
    this.labels = this.mpos.map((p, i) => { const s = label(`M${i + 1}`, { size: 0.011 }); s.position.copy(p).setY(0.062); s.visible = false; this.root.add(s); return s; });
    this.arrows = this.mpos.map(p => {
      const g = new THREE.Group();
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0018, 6, 40, Math.PI * 1.5), m); ring.rotation.x = Math.PI / 2; g.add(ring);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.012, 12), m); cone.position.set(0, 0, 0.03); cone.rotation.z = Math.PI / 2; g.add(cone);
      g.renderOrder = 15; g.userData.mat = m; g.position.copy(p).setY(0.036); g.visible = false; this.root.add(g); return g;
    });
  }
  setArrow(i, dir, ok) {
    const a = this.arrows[i]; a.visible = true; a.userData.dir = dir;
    a.scale.x = dir === 'CW' ? -1 : 1;
    a.userData.mat.color.set(ok ? 0x22c55e : 0xef4444);
  }

  // ------------------------------------------------------------------ bosqichlar
  buildPhases() {
    const S = () => this.st, done = id => this.st.done.has(id);
    const kitAsm = o => o.userData.asm;
    const ghostOf = (obj, p, r = 0) => { obj.position.copy(p); if (r.isEuler) obj.rotation.copy(r); else obj.rotation.y = r; return ghostify(obj); };
    const exp = P.correctDirs(4);

    this.phases = [
      {
        key: 'parts', title: 'Qismlarni tanlash', short: 'Qismlar', icon: '🧺', view: 'parts',
        text: "Ish stolida har bir toifadan 3 tadan variant bor. Bittasini bosib tanlang. Avval ramani chap paneldan tanlang. O'ng panel tanlovingiz bir-biriga mosligini tekshiradi.",
        info: "Dron — yaxlit tizim. <b>KV × kuchlanish</b> = aylanish tezligi. Motor toki ESC tokidan oshmasligi kerak. <b>Kondensator</b> kuchlanishi batareyanikidan yuqori bo'lishi shart. Kamera va VTX bir xil tizimda (analog yoki raqamli) bo'lishi kerak.",
        quiz: { q: "Nima uchun 2450KV motor 6S batareyaga to'g'ri kelmaydi?", a: ['Batareya juda og\'ir', 'Motor juda tez aylanib, ko\'p tok tortadi va qizib kuyadi', 'Propeller sig\'maydi'], ok: 1, why: "2450 × 22.2 V ≈ 54 000 ayl/min. Bunday tezlikda tok ikki baravar oshadi va chulg'am kuyadi. 6S uchun ≈ 1700–1950KV motor olinadi." }
      },
      {
        key: 'frame', title: "Ramani yig'ish", short: 'Rama', icon: '🔲', view: 'asm',
        text: "Ramani bo'laklardan yig'ing: pastki plastina, 4 ta qo'l, kamera plastinalari va tirgaklar. Bo'lakni o'ngdagi to'plamdan yoki ko'k shaffof joyini bosing.",
        info: "<b>Uglerod tolasi</b> (carbon fiber) po'latdan ≈ 5 marta yengil, lekin juda qattiq. Qo'llar alohida bo'lgani uchun sinsa, faqat bitta qo'l almashtiriladi. Diqqat: karbon tokni o'tkazadi — simlar ramaga tegmasligi kerak!",
        quiz: { q: "Nima uchun rama uglerod tolasidan yasaladi?", a: ['Arzon bo\'lgani uchun', 'Yengil va qattiq bo\'lgani uchun', 'Elektr tokini o\'tkazmaydi'], ok: 1, why: "Uglerod tolasi yengil va qattiq. U tokni o'tkazadi, shuning uchun simlar ramaga tegmasligi kerak!" },
        slots: () => [
          { id: 'bottom', label: 'Pastki plastina', bench: 'bottom', ready: () => true,
            ghost: () => ghostOf(this.ghostKit.bottom.clone(), new V3()),
            place: async obj => {
              await this.fly(obj, kitAsm(obj).p, kitAsm(obj).r);
              const bolts = this.parts.kit.stackBolts.map(b => { b.position.copy(b.userData.asm.p); this.root.add(b); return b; });
              await this.screwIn(bolts, 0.03, 10);
            } },
          ...[0, 1, 2, 3].map(i => ({ id: 'arm' + i, label: `${NAMES[i]} qo'li`, bench: 'arm', ready: () => done('bottom'),
            ghost: () => { const a = this.ghostKit.arms[i].clone(); a.traverse(c => { if (c.userData.bolt) c.visible = false; }); return ghostOf(a, kitAsm(this.ghostKit.arms[i]).p, kitAsm(this.ghostKit.arms[i]).r); },
            place: async obj => {
              const a = kitAsm(this.ghostKit.arms[i]);
              await this.fly(obj, a.p, a.r);
              await this.screwIn(obj.children.filter(c => c.userData.bolt), 0.012);
            } })),
          { id: 'camPlates', label: 'Kamera yon plastinalari', bench: 'camPlates', ready: () => done('bottom'),
            ghost: () => ghostOf(this.ghostKit.camPlates.clone(), kitAsm(this.ghostKit.camPlates).p),
            place: async obj => { await this.fly(obj, kitAsm(obj).p, 0); sfx.screw(); } },
          ...[0, 1, 2, 3].map(i => ({ id: 'so' + i, label: `Tirgak ${i + 1} (25 mm)`, bench: 'standoff', ready: () => [0, 1, 2, 3].every(j => done('arm' + j)),
            ghost: () => ghostOf(this.ghostKit.standoffs[i].clone(), kitAsm(this.ghostKit.standoffs[i]).p),
            place: async obj => {
              const to = kitAsm(this.ghostKit.standoffs[i]).p;
              await this.fly(obj, to.clone().setY(to.y + 0.006), new THREE.Euler(0, 0, 0));
              sfx.screw();
              await this.tw.add(0.5, k => { obj.position.y = to.y + 0.006 * (1 - k); obj.rotation.y = k * 9; });
            } }))
        ]
      },
      {
        key: 'motors', title: "Motorlarni o'rnatish", short: 'Motorlar', icon: '⚙', view: 'asm', manualTarget: true,
        text: "Ish stolidan motorni bosing, keyin uni qaysi qo'lga o'rnatishni tanlang. Har bir motor pastdan 4 ta M3 vint bilan buraladi. Motor simlarini qo'l bo'ylab markazga yotqizamiz.",
        info: "<b>2207</b> — stator diametri 22 mm, balandligi 7 mm. <b>KV</b> — har 1 volt uchun minutiga aylanish soni. Vint juda uzun bo'lsa, u motor chulg'amiga tegib, qisqa tutashuv qiladi — shuning uchun vint uzunligini doim tekshiring!",
        quiz: { q: "2450KV motorga 10 V berilsa, yuksiz holatda minutiga necha marta aylanadi?", a: ['2 450', '24 500', '245 000'], ok: 1, why: 'KV × V = 2450 × 10 = 24 500 ayl/min.' },
        slots: () => [0, 1, 2, 3].map(i => ({ id: 'mot' + i, label: NAMES[i], bench: 'motor', ready: () => true,
          ghost: () => ghostOf(P.makeMotor(), this.mpos[i].clone().setY(P.H.MOTOR)),
          place: async obj => {
            await this.fly(obj, this.mpos[i].clone().setY(P.H.MOTOR), 0);
            sfx.screw(); await this.tw.add(0.35, k => { obj.rotation.y = k * 0.8; });
            this.parts.motors[i] = obj;
            const wm = [P.MATS.wireB, P.MATS.wireR, P.MATS.wireY];
            P.motorPads(this.mpos[i]).forEach((pad, k) => { this.parts.wires[i][k] = this.lead(wm[k], 0.0008, P.motorWirePoints(this.mpos[i], k, pad, 0)); });
          } }))
      },
      {
        key: 'stack', title: 'Elektronika', short: 'Elektronika', icon: '🧠', view: 'asm',
        text: "Stekni yig'ing: pastda 4-in-1 ESC, uning ustida parvoz kontrolleri (FC), eng tepada VTX. Keyin kamera, qabul qilgich, XT60 kabeli va kondensatorni joylang.",
        info: "<b>ESC</b> batareyaning o'zgarmas tokini motor uchun 3 fazali tokka aylantiradi. <b>FC</b> — dronning \"miyasi\": giroskop yordamida sekundiga 8000 marta holatni o'lchaydi. Platalar <b>rezina amortizatorlar</b>da turadi — titrash giroskopga yetib bormasligi uchun.",
        quiz: { q: "Dron muvozanatini nima saqlaydi?", a: ['Uchuvchining o\'zi', 'Parvoz kontrolleri (giroskop + PID)', 'Batareya'], ok: 1, why: "FC giroskop orqali og'ishni sezadi va PID algoritmi bilan motorlar tezligini to'g'rilaydi." },
        slots: () => {
          const cam = this.o('cam'), rx = this.o('rx'), cap = this.o('cap'), vtx = this.o('vtx');
          return [
            { id: 'esc', label: '4-in-1 ESC (stekning pastki qavati)', bench: 'esc', ready: () => true,
              ghost: () => ghostOf(P.makeESC(), new V3(0, P.H.ESC, 0)),
              place: async obj => { await this.fly(obj, new V3(0, P.H.ESC, 0), 0); sfx.snap(); } },
            { id: 'fc', label: 'Parvoz kontrolleri + 8-pin kabel', bench: 'fc', ready: () => done('esc'),
              ghost: () => ghostOf(P.makeFC(), new V3(0, P.H.FC, 0)),
              place: async obj => {
                await this.fly(obj, new V3(0, P.H.FC, 0), 0); sfx.snap();
                [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6].forEach((c, k) => {
                  const x = -0.003 + k * 0.002, a = new V3(x, P.H.ESC + 0.0034, -0.0185), b = new V3(x, P.H.FC - 0.0032, -0.0155);
                  this.lead(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }), 0.0004, [a, a.clone().add(new V3(0, 0.002, -0.006)), b.clone().add(new V3(0, -0.002, -0.007)), b]);
                });
              } },
            { id: 'vtx', label: `VTX (${vtx.short}) + antenna`, bench: 'vtx', ready: () => done('fc'),
              ghost: () => ghostOf(P.makeVTX({ sys: vtx.sys, mw: vtx.mw }), new V3(0, P.H.VTX, 0)),
              place: async obj => {
                await this.fly(obj, new V3(0, P.H.VTX, 0), 0); sfx.snap();
                const ant = P.makeAntenna(); ant.position.set(0.009, 0.006, 0.057); this.root.add(ant);
                ant.scale.setScalar(0.01); await this.tw.add(0.35, k => ant.scale.setScalar(0.01 + 0.99 * easeOutBack(k)));
                this.lead(P.MATS.wireB, 0.0007, [new V3(0.009, P.H.VTX + 0.002, 0.0095), new V3(0.012, P.H.VTX, 0.025), new V3(0.01, 0.01, 0.05), new V3(0.009, 0.007, 0.057)]);
              } },
            { id: 'cam', label: `FPV kamera (${cam.short})`, bench: 'cam', ready: () => done('camPlates'),
              ghost: () => ghostOf(P.makeCamera({ sys: cam.sys, mm: cam.mm }), new V3(0, 0.019, -0.048), new THREE.Euler(0.4, 0, 0)),
              place: async obj => {
                await this.fly(obj, new V3(0, 0.019, -0.048), new THREE.Euler(0.4, 0, 0)); sfx.screw();
                this.lead(P.MATS.wireB, 0.0006, [new V3(0, 0.016, -0.037), new V3(0.002, 0.016, -0.029), new V3(0.004, P.H.FC - 0.001, -0.022), new V3(0.001, P.H.FC - 0.0025, -0.0165)]);
              } },
            { id: 'rx', label: `Qabul qilgich (${rx.short})`, bench: 'rx', ready: () => done('esc'),
              ghost: () => { const g = P.makeRX({ kind: rx.kind }); return ghostOf(g, new V3(-0.013, P.H.BP + g.userData.h / 2, 0.039)); },
              place: async obj => {
                const h = obj.userData.h, d = obj.userData.d;
                await this.fly(obj, new V3(-0.013, P.H.BP + h / 2, 0.039), 0); sfx.snap();
                const m = [P.MATS.wireR, P.MATS.wireB, P.MATS.wireY, P.MATS.wireW];
                this.parts.rxWires = ['5V', 'G', 'R2', 'T2'].map((pad, k) => {
                  const start = new V3(-0.013 + (k - 1.5) * 0.0016, P.H.BP + h, 0.039 - d / 2 + 0.002);
                  return { start, lead: this.lead(m[k], 0.0005, this.rxPts(start, P.FC_PADS[pad], 0)) };
                });
              } },
            { id: 'xt60', label: 'XT60 quvvat kabeli', bench: 'xt60', ready: () => done('esc'),
              ghost: () => { const g = P.makeXT60(); return ghostOf(g, PLUG.clone(), Math.PI); },
              place: async obj => {
                obj.children.filter(c => c.name === 'decor').forEach(c => obj.remove(c));
                await this.fly(obj, PLUG.clone(), 0);
                this.parts.xt = {
                  '+': this.lead(P.MATS.wireR, 0.0013, this.xtPts('+', 0)),
                  '-': this.lead(P.MATS.wireB, 0.0013, this.xtPts('-', 0))
                };
              } },
            { id: 'cap', label: `Kondensator (${cap.short})`, bench: 'cap', ready: () => done('esc'),
              ghost: () => { const g = P.makeCap({ uf: cap.uf, v: cap.v }); return ghostOf(g, this.capPos(g)); },
              place: async obj => {
                const at = this.capPos(obj); await this.fly(obj, at, 0); this.parts.capObj = obj;
                this.parts.capLegs = Object.fromEntries(['+', '-'].map(k => [k, this.lead(P.MATS.steel, 0.00045, this.capPts(k, 0))]));
              } }
          ];
        }
      },
      {
        key: 'solder', title: 'Kavsharlash', short: 'Kavshar', icon: '🔥', view: 'solder',
        text: "Kavsharlagich qo'lingizda. Yonib turgan padni bosing va kavshar oqguncha <b>ushlab turing</b>, keyin qo'yib yuboring. Erta qo'yib yuborsangiz — <i>sovuq kavshar</i>, juda uzoq ushlasangiz — pad qizib ketadi.",
        info: "<b>Xavfsizlik:</b> kavsharlagich uchi ≈ 350 °C. Ko'zoynak taqing, xonani shamollating. Yaxshi kavshar — yaltiroq, konus shaklida. Xira va dumaloq kavshar — <b>sovuq kavshar</b>: u parvozda uzilib ketadi. Juda uzoq qizdirilsa, pad platadan ko'chib ketadi.",
        quiz: { q: "XT60 ulagichining qizil simi qaysi padga kavsharlanadi?", a: ['GND (−)', 'VBAT (+)', 'Motor fazasiga'], ok: 1, why: "Qizil — musbat (+). Qutblarni adashtirish ESC ni bir zumda kuydiradi!" },
        enter: () => { this.buildJoints(); this.ironTake(); },
        leave: () => { this.ironHome(); },
        complete: () => this.joints.every(j => this.jointDone(j.id))
      },
      {
        key: 'close', title: 'Yopish', short: 'Yopish', icon: '🔩', view: 'close',
        text: "Ustki plastinani tirgaklarga qo'yib, 4 ta vint bilan mahkamlang. Keyin batareya remenini plastinadagi teshiklardan o'tkazing.",
        info: "Ustki plastina elektronikani urilishlardan himoya qiladi va batareya uchun platforma bo'ladi. Vintlarni haddan tashqari qattiq burab yubormang: alyumin tirgakning rezbasi yalanib ketadi.",
        slots: () => [
          { id: 'top', label: 'Ustki plastina + 4 vint', bench: 'top', ready: () => true,
            ghost: () => { const t = this.ghostKit.top.clone(); t.traverse(c => { if (c.userData.bolt) c.visible = false; }); return ghostOf(t, this.ghostKit.top.userData.asm.p); },
            place: async obj => { await this.fly(obj, obj.userData.asm.p, 0); await this.screwIn(obj.children.filter(c => c.userData.bolt), 0.012); } },
          { id: 'strap', label: 'Batareya remeni', bench: 'strap', ready: () => done('top'),
            ghost: () => ghostOf(P.makeStrap(0, 0, true), new V3(0, P.H.TOP + P.H.TOP_T + 0.0006, 0), Math.PI / 2),
            place: async obj => { await this.fly(obj, new V3(0, P.H.TOP + P.H.TOP_T + 0.0006, 0), Math.PI / 2); this.parts.strapFlat = obj; } }
        ]
      },
      {
        key: 'test', title: "Tutun sinovi va motorlar", short: 'Sinov', icon: '🔌', view: 'test',
        text: "Birinchi ulash har doim <b>tutun to'xtatgich</b> orqali! Keyin har bir motor qaysi tomonga aylanayotganini tekshiring. Propellerlar hali <b>yechilgan</b> — bu xavfsizlik qoidasi.",
        info: "<b>Smoke stopper</b> — ichida lampochka bor saqlagich. Agar biror joyda qisqa tutashuv bo'lsa, lampochka yorqin yonadi va tokni cheklaydi — ESC kuymaydi. Motor teskari aylansa, simlarni qayta kavsharlash shart emas: ESC sozlamasida (BLHeli / Bluejay) yo'nalishni teskari qilish kifoya.",
        quiz: { q: "6S batareyaning nominal kuchlanishi qancha?", a: ['11.1 V', '22.2 V', '25.2 V'], ok: 1, why: '6 × 3.7 V = 22.2 V. (25.2 V — to\'liq zaryadlangan holat.)' },
        slots: () => [
          { id: 'smoke', label: "Tutun to'xtatgichni ulash", bench: 'smoke', ready: () => true,
            ghost: () => ghostOf(P.makeSmokeStopper(), SMOKE.clone()),
            place: async obj => { await this.fly(obj, SMOKE.clone(), 0); this.parts.smokeObj = obj; this.setJumper('smoke'); sfx.snap(); } },
          { id: 'bat', label: 'Batareyani qo\'yib, remen bilan tortish', bench: 'bat', ready: () => done('smoke'),
            ghost: () => { const b = this.o('bat'); return ghostOf(P.makeBattery(b.cells, b.mAh), new V3(0, P.H.BAT, 0)); },
            place: async obj => {
              await this.fly(obj, new V3(0, P.H.BAT, 0), 0); this.parts.batObj = obj;
              if (this.parts.strapFlat) this.root.remove(this.parts.strapFlat);
              const s = P.makeStrap(0.034, obj.userData.height); s.position.y = P.H.BAT; s.scale.y = 0.2; this.root.add(s);
              await this.tw.add(0.35, k => s.scale.y = 0.2 + 0.8 * k); sfx.snap();
            } },
          { id: 'plug', label: 'Batareyani ulash (tutun sinovi)', ready: () => done('bat'),
            ghost: () => { const g = P.makeXT60({ female: true }); return ghostOf(g, this.batPlugPos(), Math.PI); },
            place: async () => { await this.smokeTest(); } },
          { id: 'motors', label: "Har bir motor yo'nalishini tekshirish", ready: () => done('plug'), ghost: null }
        ],
        enter: () => {
          if (!this.st.motorDir) {
            let wrong; do { wrong = [0, 1, 2, 3].map(() => Math.random() < 0.5); } while (!wrong.some(Boolean));
            this.st.motorDir = exp.map((d, i) => wrong[i] ? flip(d) : d);
          }
        },
        leave: () => { this.spin = [0, 0, 0, 0]; this.arrows.forEach(a => a.visible = false); }
      },
      {
        key: 'props', title: 'Propellerlar', short: 'Propeller', icon: '🌀', view: 'asm', manualTarget: true,
        text: "Har bir motorga to'g'ri propellerni qo'ying: avval ish stolidan <b>CW</b> yoki <b>CCW</b> propeller to'dasini bosing, keyin motorni tanlang. Noto'g'ri qo'yganingizni bossangiz, qaytib oladi.",
        info: "<b>CW</b> — yuqoridan qaraganda soat mili bo'yicha, <b>CCW</b> — teskari. Aylanayotgan propeller dron korpusini teskari tomonga buradi (Nyutonning 3-qonuni). Diagonal juftlar bir xil yo'nalishda aylanadi — shunda momentlar bir-birini yo'qotadi.",
        quiz: { q: "Qaysi motorlar bir xil yo'nalishda aylanishi kerak?", a: ['Yonma-yon turganlari', 'Diagonal bo\'yicha qarama-qarshilari', 'Hammasi bir xil'], ok: 1, why: "Diagonal juftlar bir xil yo'nalishda aylanadi: M1 va M3 — CCW, M2 va M4 — CW." },
        slots: () => [0, 1, 2, 3].map(i => ({ id: 'p' + i, label: `${NAMES[i]} — kerak: ${dirTxt(exp[i])}`, bench: ['propCW', 'propCCW'], ready: () => true,
          ghost: () => { const p = this.o('prop'), d = this.st.held ? (this.st.held.key === 'propCW' ? 'CW' : 'CCW') : 'CW'; const g = ghostOf(P.makeProp(p.inch, d, p.blades), this.mpos[i].clone().setY(P.H.MOTOR + P.PROP_OFF)); g.userData.ghostMat.color.set(this.st.held ? (d === 'CW' ? 0x22d3ee : 0xa78bfa) : 0x94a3b8); return g; },
          place: async obj => {
            const to = this.mpos[i].clone().setY(P.H.MOTOR + P.PROP_OFF);
            await this.fly(obj, to.clone().setY(to.y + 0.006), 0);
            const nut = obj.userData.nut; nut.position.y = 0.012; sfx.screw();
            await this.tw.add(0.5, k => { obj.position.y = to.y + 0.006 * (1 - k); nut.position.y = 0.012 - 0.009 * k; nut.rotation.y = k * 12; });
            obj.userData.propOf = i; this.parts.props[i] = obj; this.st.dirs[i] = obj.userData.dir;
          } })),
        complete: () => this.st.finalOk
      }
    ];
    this.phases.forEach(ph => { if (ph.slots) { ph._slots = null; ph.getSlots = () => (ph._slots ||= ph.slots()); if (!ph.complete) ph.complete = () => ph.getSlots().every(s => this.st.done.has(s.id)); } });
  }

  // ---- geometriya: simlar ----
  xtPts(key, t) {
    const sx = key === '+' ? 1 : -1;
    const plugEnd = PLUG.clone().add(new V3(sx * 0.0035, 0, -0.006));
    const pad = P.BAT_PADS[key].clone().add(new V3(0, 0, 0.0005));
    const loose = pad.clone().add(new V3(sx * 0.004, 0.007, 0.007));
    const end = loose.clone().lerp(pad, t);
    return [plugEnd, plugEnd.clone().add(new V3(sx * 0.001, 0.002, -0.012)), new V3(sx * 0.009, 0.01, 0.045), end.clone().add(new V3(0, 0.004, 0.008)), end];
  }
  capPos(cap) { return new V3(0, P.H.BP + cap.userData.r, 0.036); }
  capPts(key, t) {
    const c = this.parts.capObj, at = this.capPos(c);
    const start = at.clone().add(c.userData.legs[key]);
    const pad = P.BAT_PADS[key].clone().add(new V3(0, 0, -0.0012));
    const loose = pad.clone().add(new V3(0, 0.005, 0.004));
    const end = loose.clone().lerp(pad, t);
    return [start, start.clone().add(new V3(0, 0, -0.003)), end.clone().add(new V3(0, 0.003, 0.004)), end];
  }
  rxPts(start, pad, t) {
    const loose = pad.clone().add(new V3(0, 0.006, 0.006));
    const end = loose.clone().lerp(pad, t);
    return [start, start.clone().add(new V3(0, 0.003, -0.003)), end.clone().add(new V3(0, 0.005, 0.004)), end];
  }
  batPlugPos() {
    const b = this.parts.batObj; if (!b) return new V3(0, 0.05, 0.065);
    return new V3(0, P.H.BAT + b.userData.height * 0.6, b.userData.len / 2 + 0.026);
  }
  setJumper(mode) {
    (this.jumpers || []).forEach(l => this.root.remove(l.mesh)); this.jumpers = [];
    if (!mode) return;
    const routes = [];
    const smokeIn = SMOKE.clone().add(new V3(0.018, 0.0048, 0)), smokeOut = SMOKE.clone().add(new V3(-0.015, 0.004, 0));
    const bp = this.parts.batObj ? this.batPlugPos().add(new V3(0, 0, 0.006)) : null;
    const dp = PLUG.clone().add(new V3(0, 0, 0.007));
    if (mode === 'smoke' || mode === 'smokebat') routes.push([smokeOut, dp]);
    if (mode === 'smokebat') routes.push([bp, smokeIn]);
    if (mode === 'direct') routes.push([bp, dp]);
    routes.forEach(([a, b]) => [[P.MATS.wireR, 0.0035], [P.MATS.wireB, -0.0035]].forEach(([m, x]) => {
      const A = a.clone().add(new V3(x, 0, 0)), B = b.clone().add(new V3(x, 0, 0));
      const mid = A.clone().lerp(B, 0.5); mid.y = Math.max(A.y, B.y) + 0.012;
      const l = new P.Lead(m, 0.0013, 16); l.set([A, A.clone().add(new V3(0, 0, 0.012)), mid, B.clone().add(new V3(0, 0.004, 0.01)), B]); this.root.add(l.mesh); this.jumpers.push(l);
    }));
  }

  // ------------------------------------------------------------------ kavsharlash
  buildJoints() {
    if (this.joints) return;
    const T = [];
    this.mpos.forEach((p, i) => P.motorPads(p).forEach((pad, k) => T.push({
      id: `m${i}${k}`, group: 'motor', label: `M${i + 1}: ${k + 1}-faza simi`, markers: { pad }, correct: 'pad',
      lead: () => this.parts.wires[i][k], pts: t => P.motorWirePoints(p, k, pad, t), at: pad
    })));
    const polarity = (what, key, right) => safetyAlert({
      title: `Qutblar teskari: ${what} → «${key === '+' ? '+' : '−'}» pad`,
      body: right === '+' ? `Bu sim/oyoq <b>musbat (+)</b> bo'lishi kerak. Teskari ulansa, batareya ulanishi bilan ${what.includes('ondensator') ? "elektrolitik kondensator qizib, shishib <b>portlaydi</b>" : "ESC dagi MOSFETlar bir zumda <b>kuyadi</b>"}.` : `Bu sim/oyoq <b>manfiy (−, GND)</b>. Uni + padga ulash — qutblarni teskari qilish demak.`,
      fix: `Uni <b>${right === '+' ? '+' : '−'}</b> belgili padga kavsharlang. ESC dagi «+» va «−» yozuvlariga qarang.`
    });
    const batSeq = [
      { id: 'xr', label: 'XT60 qizil sim → «+» pad', correct: '+', lead: () => this.parts.xt['+'], pts: t => this.xtPts('+', t), wrong: k => polarity('XT60 qizil sim', k, '+') },
      { id: 'xb', label: 'XT60 qora sim → «−» pad', correct: '-', lead: () => this.parts.xt['-'], pts: t => this.xtPts('-', t), wrong: k => polarity('XT60 qora sim', k, '-') },
      { id: 'cp', label: "Kondensator uzun oyog'i (+)", correct: '+', lead: () => this.parts.capLegs['+'], pts: t => this.capPts('+', t), wrong: k => polarity("Kondensatorning uzun oyog'i", k, '+'), z: -0.0012 },
      { id: 'cm', label: "Kondensator chiziqli oyog'i (−)", correct: '-', lead: () => this.parts.capLegs['-'], pts: t => this.capPts('-', t), wrong: k => polarity("Kondensatorning oq chiziqli oyog'i", k, '-'), z: -0.0012 }
    ];
    batSeq.forEach(j => { j.group = 'bat'; j.markers = { '+': P.BAT_PADS['+'].clone().add(new V3(0, 0, j.z ?? 0.0005)), '-': P.BAT_PADS['-'].clone().add(new V3(0, 0, j.z ?? 0.0005)) }; j.at = j.markers[j.correct]; T.push(j); });
    const uart = (wire, key, right) => {
      const power = key === '5V' || key === 'G' || right === '5V' || right === 'G';
      safetyAlert({
        title: `${wire} → «${key}» pad noto'g'ri`,
        body: power
          ? (right === '5V' || right === 'G'
            ? `Quvvat simi faqat o'z padiga ulanadi: <b>qizil → 5V</b>, <b>qora → G</b>. ${key === 'G' || key === '5V' ? '5V ni GND ga ulash — qisqa tutashuv: FC ning stabilizatori kuyadi.' : "Ma'lumot padiga 5V berilsa, protsessor oyoqchasi kuyishi mumkin."}`
            : "Ma'lumot simini quvvat padiga ulash mumkin emas — qabul qilgich 5V yoki qisqa tutashuvdan kuyadi.")
          : `<b>TX → TX</b> ishlamaydi: uzatkich uzatkichga \"gapiradi\", hech kim eshitmaydi. UART da simlar <b>kesishadi</b>: qabul qilgichning <b>TX</b> i FC ning <b>RX (R2)</b> iga, <b>RX</b> i esa FC ning <b>TX (T2)</b> iga ulanadi.`,
        fix: `Bu simni <b>${right}</b> padiga kavsharlang.`
      });
    };
    const fc = P.FC_PADS;
    const rxSeq = [
      { id: 'r5', label: 'Qabul qilgich: qizil sim (5V)', correct: '5V', k: 0, wire: 'Qizil (5V) sim' },
      { id: 'rg', label: 'Qabul qilgich: qora sim (GND)', correct: 'G', k: 1, wire: 'Qora (GND) sim' },
      { id: 'rt', label: 'Qabul qilgich: sariq sim (TX) → ?', correct: 'R2', k: 2, wire: 'Sariq (TX) sim' },
      { id: 'rr', label: 'Qabul qilgich: oq sim (RX) → ?', correct: 'T2', k: 3, wire: 'Oq (RX) sim' }
    ];
    rxSeq.forEach(j => {
      j.group = 'rx'; j.markers = Object.fromEntries(Object.entries(fc).map(([k, v]) => [k, v.clone()])); j.at = j.markers[j.correct];
      j.lead = () => this.parts.rxWires[j.k].lead; j.pts = t => this.rxPts(this.parts.rxWires[j.k].start, fc[j.correct], t);
      j.wrong = key => uart(j.wire, key, j.correct);
      T.push(j);
    });
    this.joints = T;
  }
  jointDone(id) { const q = this.st.joints[id]; return q === 'good' || q === 'hot'; }
  activeJoints() {
    const J = this.joints || [];
    const first = g => J.find(j => j.group === g && !this.jointDone(j.id));
    return [...J.filter(j => j.group === 'motor' && !this.jointDone(j.id)), first('bat'), first('rx')].filter(Boolean);
  }
  syncMarkers() {
    this.markers.forEach(m => this.root.remove(m)); this.markers = [];
    if (this.phase().key !== 'solder') return;
    const showKeys = j => j.group !== 'motor';
    this.activeJoints().forEach(j => Object.entries(j.markers).forEach(([key, pos]) => {
      const g = new THREE.Group(); g.position.copy(pos);
      const col = this.st.joints[j.id] === 'cold' ? 0x60a5fa : 0xff8a00;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0026, 0.00042, 8, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true, depthTest: false }));
      ring.rotation.x = Math.PI / 2; ring.renderOrder = 20; g.add(ring);
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.0034, 10, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      g.add(hit);
      if (showKeys(j)) { const s = label(key === '-' ? '−' : key, { size: 0.0035, bg: 'rgba(17,24,39,.85)', color: '#fff' }); s.position.set(0, 0.0045, 0); g.add(s); }
      g.userData.joint = { j, key }; g.userData.ring = ring;
      this.root.add(g); this.markers.push(g);
    }));
  }
  blobFor(j) {
    let b = this.blobs[j.id];
    if (!b) { b = new THREE.Mesh(new THREE.SphereGeometry(0.0019, 18, 12), P.MATS.solder.clone()); b.scale.set(1, 0.55, 1); b.position.copy(j.at); b.castShadow = true; this.root.add(b); this.blobs[j.id] = b; }
    return b;
  }
  startHold(j, key, auto = false) {
    if (key !== j.correct) { j.wrong(key); return null; }
    const lead = j.lead();
    this.hold = { j, heat: 0, t: 0, snd: 0, auto, lead, blob: this.blobFor(j) };
    this.hold.blob.visible = true; this.hold.blob.material.color.set(0xe6e9ee); this.hold.blob.material.roughness = 0.12;
    if (this.controls) this.controls.enabled = false;
    return new Promise(r => this.hold.resolve = r);
  }
  updateHold(dt) {
    const h = this.hold; if (!h) return;
    h.heat += dt * HEAT_RATE * (h.auto ? 3.2 : 1); h.t += dt;
    const lt = clamp01(h.t / 0.22); if (lt !== h.lt) { h.lt = lt; h.lead.set(h.j.pts(easeInOut(lt))); }
    const e = smooth(0.65, 1.15, h.heat);
    h.blob.scale.set(0.25 + 0.75 * e, (0.25 + 0.75 * e) * 0.55, 0.25 + 0.75 * e);
    if (h.heat > HOT) { const k = clamp01((h.heat - HOT) / (MAXH - HOT)); h.blob.material.color.setRGB(0.9 - k * 0.25, 0.9 - k * 0.32, 0.92 - k * 0.5); h.blob.material.roughness = 0.12 + k * 0.5; }
    const at = this.root.localToWorld(h.j.at.clone());
    this.ironTarget.copy(at).add(new V3(0, 0.0004, 0));
    this.iron.userData.glow.opacity = 0.9;
    // kavshar simi
    const sw = this.solderWire; sw.mesh.visible = true;
    const feed = 0.0015 + (1 - e) * 0.002;
    sw.set([at.clone().add(new V3(-0.035, 0.03, 0.012)), at.clone().add(new V3(-0.012, 0.007, 0.004)), at.clone().add(new V3(-feed, 0.0012, 0.0005))]);
    // tutun va ovoz
    if (h.heat > 0.35 && Math.random() < dt * 26 * Math.min(1.4, h.heat)) this.puff(at.clone().add(new V3(0, 0.002, 0)));
    h.snd -= dt;
    if (h.heat > 0.4 && h.snd <= 0) { h.snd = 0.09; sfx.noise(0.14, 5200 + Math.random() * 2600, 1.2, 0.04 + 0.07 * Math.min(1, h.heat), 0, 'highpass'); }
    if (h.auto && h.heat >= 1.55) this.endHold();
    else if (h.heat >= MAXH) this.endHold();
  }
  endHold() {
    const h = this.hold; if (!h) return;
    this.hold = null;
    if (this.controls) this.controls.enabled = true;
    this.solderWire.mesh.visible = false;
    this.iron.userData.glow.opacity = 0;
    this.heatEl.style.display = 'none'; this.heatLbl.style.display = 'none';
    const q = h.heat < FLOW * 0.95 ? 'cold' : h.heat > HOT ? 'hot' : 'good';
    this.st.joints[h.j.id] = q;
    const b = h.blob;
    if (q === 'cold') {
      b.material.color.set(0x8e9297); b.material.roughness = 0.85; b.scale.set(0.6, 0.45, 0.6);
      if (!h.auto) toast("Sovuq kavshar: kavshar oqmadi, sim yopishmadi. Padni yana bosib, ko'proq ushlab turing.", 'warn', 3600);
    } else if (q === 'hot') {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.0018, 0.0036, 24), new THREE.MeshBasicMaterial({ color: 0x7c4a12, transparent: true, opacity: 0.55, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.copy(h.j.at).add(new V3(0, 0.0001, 0)); this.root.add(ring);
      toast("Juda uzoq qizdirildi: flyus kuyib, pad ko'chishi mumkin. Kavshar ushlandi, lekin keyingisida tezroq qo'yib yuboring.", 'warn', 3800);
    } else { sfx.tone(1500, 0.05, 'sine', 0.08); }
    h.resolve && h.resolve();
    this.refresh();
    if (this.phase().key === 'solder' && this.phase().complete()) this.completePhase();
  }
  heatUI() {
    const h = this.hold;
    if (!h || h.auto) { this.heatEl.style.display = 'none'; this.heatLbl.style.display = 'none'; return; }
    const at = this.root.localToWorld(h.j.at.clone()).project(this.camera);
    const c = this.ctx.canvas, x = (at.x + 1) / 2 * c.clientWidth, y = (1 - at.y) / 2 * c.clientHeight;
    const p = clamp01(h.heat / MAXH) * 100;
    const col = h.heat < FLOW ? '#f59e0b' : h.heat < HOT ? '#22c55e' : '#ef4444';
    Object.assign(this.heatEl.style, { display: 'block', left: x + 'px', top: y + 'px' });
    this.heatEl.style.setProperty('--p', p.toFixed(1)); this.heatEl.style.setProperty('--c', col);
    Object.assign(this.heatLbl.style, { display: 'block', left: x + 'px', top: y + 'px' });
    this.heatLbl.textContent = h.heat < FLOW ? `${Math.round(150 + h.heat * 200)}°C · qizimoqda` : h.heat < HOT ? 'oqdi — qo\'yib yuboring!' : 'juda issiq!';
    this.heatLbl.style.color = col;
  }
  async autoJoint(j) {
    const at = this.root.localToWorld(j.at.clone()).add(new V3(0, 0.0004, 0));
    this.ironTarget.copy(at);
    await sleep(160);
    await this.startHold(j, j.correct, true);
  }

  // ------------------------------------------------------------------ tutun sinovi, motor sinovi
  async smokeTest() {
    this.setJumper('smokebat');
    const bulb = this.parts.smokeObj.userData.bulb;
    sfx.snap();
    await this.tw.add(1.0, k => { bulb.emissiveIntensity = k < 0.15 ? k / 0.15 * 2.5 : 2.5 * (1 - (k - 0.15) / 0.85) * 0.1; });
    bulb.emissiveIntensity = 0.04;
    [523, 659, 784].forEach((f, i) => sfx.tone(f, 0.12, 'square', 0.1, i * 0.15));
    [988, 988].forEach((f, i) => sfx.tone(f, 0.1, 'square', 0.1, 0.7 + i * 0.18));
    toast("Lampochka bir lahza yonib o'chdi — qisqa tutashuv yo'q ✓. ESC lar ovoz chiqarib ishga tushdi.", 'ok', 4200);
    await sleep(1300);
    const sm = this.parts.smokeObj;
    this.setJumper(null);
    this.benchG.attach(sm); const home = new V3(BAYS.misc.x - 0.04, sm.position.y, BAYS.misc.z);
    const p0 = sm.position.clone();
    await this.tw.add(0.7, k => { const e = easeInOut(k); sm.position.lerpVectors(p0, home, e); sm.position.y += Math.sin(Math.PI * e) * 0.06; });
    this.setJumper('direct'); sfx.snap();
    this.st.powered = true;
  }
  spinMotor(i) {
    if (!this.st.powered) return;
    const exp = P.correctDirs(4), d = this.st.motorDir[i];
    if (!this.motorSound) this.motorSound = sfx.motorLoop(4, 70);
    this.spin = [0, 0, 0, 0]; this.spin[i] = 0.35;
    this.setArrow(i, d, d === exp[i]);
    clearTimeout(this._spinT);
    this._spinT = setTimeout(() => { this.spin = [0, 0, 0, 0]; }, 2200);
    this.st.seen[i] = true;
    this.refresh();
    this.checkMotorTest();
  }
  reverseMotor(i) {
    this.st.motorDir[i] = flip(this.st.motorDir[i]); this.st.seen[i] = false;
    this.arrows[i].visible = false; sfx.beep(1200, 0.08);
    toast(`M${i + 1}: ESC sozlamasida yo'nalish teskari qilindi (Motor Direction → Reversed). Endi yana aylantirib tekshiring.`, 'info', 3200);
    this.refresh();
  }
  checkMotorTest() {
    const exp = P.correctDirs(4);
    if (this.st.done.has('motors')) return;
    if (this.st.seen.every(Boolean) && this.st.motorDir.every((d, i) => d === exp[i])) {
      setTimeout(() => {
        this.spin = [0, 0, 0, 0]; this.arrows.forEach(a => a.visible = false);
        this.setJumper(null); this.st.powered = false; sfx.disarm();
        toast("Barcha motorlar to'g'ri aylanyapti. Batareya uzildi — endi propellerlarni o'rnatish mumkin.", 'ok', 4000);
        this.st.done.add('motors'); this.afterAction();
      }, 1400);
    }
  }
  async runFinal() {
    if (this.busy || this.st.finalOk) return;
    if (!this.parts.props.every(Boolean)) { toast("Avval barcha propellerlarni o'rnating", 'warn'); return; }
    this.busy = true;
    const S = this.st, ok = P.correctDirs(4);
    this.setJumper('direct'); sfx.arm();
    if (!this.motorSound) this.motorSound = sfx.motorLoop(4, 80);
    for (let i = 0; i < 4; i++) {
      toast(`M${i + 1} aylanmoqda: propeller ${S.dirs[i]}`, 'info', 1100);
      this.spin = [0, 0, 0, 0]; this.spin[i] = 0.25;
      this.setArrow(i, S.dirs[i], S.dirs[i] === ok[i]);
      await sleep(1200);
    }
    this.spin = [0.3, 0.3, 0.3, 0.3]; await sleep(1200); this.spin = [0, 0, 0, 0];
    this.setJumper(null); sfx.disarm();
    const wrong = S.dirs.map((d, i) => d !== ok[i] ? i : -1).filter(i => i >= 0);
    const cw = S.dirs.filter(d => d === 'CW').length;
    localStorage.setItem('dronelab.build', JSON.stringify({ done: true, dirs: S.dirs }));
    this.busy = false;
    if (!wrong.length) this.finishBuild();
    else safetyAlert({
      title: `Propeller yo'nalishi noto'g'ri: ${wrong.map(i => 'M' + (i + 1)).join(', ')}`,
      body: `Hozir ${cw} ta propeller CW, ${4 - cw} tasi CCW${cw !== 2 ? ' — momentlar muvozanatda emas: Σ M ≠ 0. Dron havoga ko\'tarilishi bilan o\'z o\'qi atrofida aylanib ketadi.' : ", lekin juftlar noto'g'ri joylashgan — teskari propeller havoni pastga emas, yuqoriga suradi va dron ag'darilib ketadi."}<br>To'g'ri sxema: <b>M1, M3 — CCW</b>; <b>M2, M4 — CW</b>.`,
      fix: "Noto'g'ri propellerni bosing — u ish stoliga qaytadi. Keyin to'g'risini qo'ying. (Yoki shu holatda Parvoz bo'limida nima bo'lishini sinab ko'ring!)",
      fixLabel: 'Avtomatik tuzatish',
      onFix: () => {
        const p = this.o('prop');
        wrong.forEach(i => { this.root.remove(this.parts.props[i]); const pr = P.makeProp(p.inch, ok[i], p.blades); pr.position.copy(this.mpos[i]).setY(P.H.MOTOR + P.PROP_OFF); pr.userData.propOf = i; this.root.add(pr); this.parts.props[i] = pr; S.dirs[i] = ok[i]; this.setArrow(i, ok[i], true); });
        localStorage.setItem('dronelab.build', JSON.stringify({ done: true, dirs: S.dirs }));
        sfx.snap(); this.finishBuild();
      }
    });
    this.refresh();
  }
  finishBuild() {
    this.st.finalOk = true;
    const q = Object.values(this.st.joints);
    toast(`🎉 Dron yig'ildi! Kavsharlar: ${q.filter(x => x === 'good').length} ta a'lo, ${q.filter(x => x === 'hot').length} ta qizib ketgan.`, 'ok', 5000);
    dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'drone', ids: [this.phase().key] } })); this.ctx.markDone('build');
    this.refresh();
  }

  // ------------------------------------------------------------------ bosqich mexanikasi
  gotoPhase(n) {
    const prev = this.phase();
    if (prev && prev.leave && n !== this.st.phase) prev.leave();
    this.st.phase = n; this.st.held = null; this.completing = false;
    this.ghosts.forEach(g => this.root.remove(g)); this.ghosts.clear();
    const ph = this.phase();
    this.goView(ph.view);
    ph.enter && ph.enter();
    this.refresh();
  }
  completePhase() {
    if (this.completing) return;
    this.completing = true;
    const ph = this.phase();
    sfx.success();
    toast(`✓ ${ph.title}: tayyor`, 'ok', 2200); dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'drone', ids: [ph.key] } }));
    setTimeout(() => { if (this.phase() === ph && this.st.phase < this.phases.length - 1) this.gotoPhase(this.st.phase + 1); }, 900);
  }
  openSlots() {
    const ph = this.phase(); if (!ph.getSlots) return [];
    return ph.getSlots().filter(s => !this.st.done.has(s.id) && s.ready());
  }
  accepts(slot, key) { return [].concat(slot.bench || []).includes(key); }
  syncGhosts() {
    const open = new Set(this.openSlots().filter(s => s.ghost).map(s => s.id));
    for (const [id, g] of this.ghosts) if (!open.has(id) || g.userData.heldKey !== (this.st.held && this.st.held.key)) { this.root.remove(g); this.ghosts.delete(id); }
    this.openSlots().filter(s => s.ghost && !this.ghosts.has(s.id)).forEach(s => {
      const g = s.ghost(); g.userData.slotId = s.id; g.userData.heldKey = this.st.held && this.st.held.key;
      this.root.add(g); this.ghosts.set(s.id, g);
    });
  }
  syncHalos() {
    const ph = this.phase();
    if (ph.key === 'parts') return;
    const need = new Set(); this.openSlots().forEach(s => [].concat(s.bench || []).forEach(k => need.add(k)));
    Object.entries(this.piles).forEach(([key, pile]) => pile.forEach((o, j) => {
      const h = o.userData.halo; if (!h) return;
      const isTop = key.startsWith('prop') ? j === pile.length - 1 : true;
      h.visible = need.has(key) && isTop;
      h.material.color.set(this.st.held && this.st.held.obj === o ? 0xfacc15 : 0x7dd3fc);
      o.userData.needed = h.visible;
    }));
  }
  holdObj(obj) {
    this.st.held = { obj, key: obj.userData.benchKey };
    const y0 = obj.userData.home.y;
    this.tw.add(0.2, k => obj.position.y = y0 + 0.014 * easeOutBack(k));
    sfx.click();
  }
  unhold() {
    const h = this.st.held; if (!h) return;
    this.st.held = null;
    const o = h.obj, y = o.position.y, y0 = o.userData.home.y;
    this.tw.add(0.18, k => o.position.y = y + (y0 - y) * k);
  }
  clickBench(obj) {
    const key = obj.userData.benchKey, ph = this.phase();
    const open = this.openSlots().filter(s => this.accepts(s, key));
    if (!open.length) {
      const next = this.openSlots()[0];
      toast(next ? `Bu qism hozir kerak emas. Navbatdagi: <b>${next.label}</b>` : 'Bu qism hozir kerak emas', 'warn', 2400);
      return;
    }
    const pile = this.piles[key];
    if (key.startsWith('prop')) obj = pile[pile.length - 1];
    if (this.st.held && this.st.held.obj === obj) { this.unhold(); this.refresh(); return; }
    this.unhold();
    if (open.length === 1 && !ph.manualTarget) { this.st.held = { obj, key }; this.placeSlot(open[0]); return; }
    this.holdObj(obj); this.refresh();
  }
  async placeSlot(slot) {
    if (this.busy) return;
    const keys = [].concat(slot.bench || []);
    let obj = null;
    if (keys.length) {
      if (this.st.held && keys.includes(this.st.held.key)) obj = this.st.held.obj;
      else {
        if (keys.length > 1) { toast("Avval ish stolidan CW yoki CCW propellerni tanlang", 'warn', 2400); return; }
        const pile = this.piles[keys[0]];
        if (!pile || !pile.length) { toast("Ish stolida bu qism qolmadi", 'err'); return; }
        obj = pile[pile.length - 1];
      }
      const pile = this.piles[obj.userData.benchKey]; pile.splice(pile.indexOf(obj), 1);
      if (obj.userData.halo) { this.benchG.remove(obj.userData.halo); obj.userData.halo = null; }
    }
    this.busy = true;
    this.st.held = null;
    const g = this.ghosts.get(slot.id); if (g) { this.root.remove(g); this.ghosts.delete(slot.id); }
    this.renderBanner();
    try { await slot.place(obj); } catch (e) { console.error(e); }
    this.st.done.add(slot.id);
    this.busy = false;
    this.afterAction();
  }
  afterAction() {
    this.refresh();
    const ph = this.phase();
    if (ph.complete && ph.complete()) this.completePhase();
  }
  async returnProp(i) {
    if (this.busy || this.st.finalOk) return;
    const obj = this.parts.props[i]; if (!obj) return;
    this.busy = true;
    this.parts.props[i] = null; this.st.dirs[i] = null; this.st.done.delete('p' + i);
    delete obj.userData.propOf;
    this.benchG.attach(obj);
    const key = obj.userData.benchKey, pile = this.piles[key];
    const B = BAYS.prop, x = B.x + (key === 'propCW' ? -0.1 : 0.1);
    const to = new V3(x, 0.0034 + pile.length * 0.0034, B.z + 0.012), p0 = obj.position.clone();
    sfx.whoosh();
    await this.tw.add(0.6, k => { const e = easeInOut(k); obj.position.lerpVectors(p0, to, e); obj.position.y += Math.sin(Math.PI * e) * 0.06; });
    obj.userData.home = obj.position.clone();
    pile.push(obj); this.makeHalo(obj);
    this.busy = false; this.refresh();
  }

  async autoPhase() {
    if (this.busy || this.hold || this.autoRunning) return;
    const ph = this.phase();
    if (ph.key === 'parts') {
      if (!analyze(this.sel).ok) { this.sel = recommended(); this.updateSelection(); this.updateFramePreview(); this.refresh(); await sleep(350); }
      this.startAssembly(); return;
    }
    this.autoRunning = true;
    const n = this.st.phase;
    try {
      if (ph.key === 'solder') {
        let j; while (this.st.phase === n && (j = this.activeJoints()[0])) await this.autoJoint(j);
      } else {
        const ok = P.correctDirs(4);
        for (let guard = 0; guard < 30 && this.st.phase === n; guard++) {
          const s = this.openSlots().find(x => x.ghost);
          if (!s) break;
          if (ph.key === 'props') {
            const i = +s.id.slice(1), key = ok[i] === 'CW' ? 'propCW' : 'propCCW', pile = this.piles[key];
            this.unhold(); this.st.held = { obj: pile[pile.length - 1], key };
          }
          await this.placeSlot(s);
        }
        if (ph.key === 'test' && this.st.phase === n && !this.st.done.has('motors')) {
          const exp = P.correctDirs(4);
          this.st.motorDir = this.st.motorDir.map((d, i) => d !== exp[i] ? (this.st.motorDir[i] = flip(d)) : d);
          for (let i = 0; i < 4; i++) { this.spinMotor(i); await sleep(450); }
        }
        if (ph.key === 'props' && this.st.phase === n) { this.autoRunning = false; await this.runFinal(); }
      }
    } finally { this.autoRunning = false; }
  }

  // ------------------------------------------------------------------ UI
  progress() {
    const ph = this.phase(), n = this.phases.length;
    let f = 0;
    if (ph.key === 'parts') f = CATS.filter(c => this.sel[c.key]).length / CATS.length * 0.9;
    else if (ph.key === 'solder') f = this.joints ? this.joints.filter(j => this.jointDone(j.id)).length / this.joints.length : 0;
    else if (ph.getSlots) f = ph.getSlots().filter(s => this.st.done.has(s.id)).length / ph.getSlots().length;
    if (ph.key === 'props' && this.st.finalOk) f = 1;
    return (this.st.phase + f) / n;
  }
  taskList() {
    const ph = this.phase();
    if (ph.key === 'parts') return CATS.map(c => [`${c.icon} ${c.name}: <b>${this.sel[c.key] ? opt(c.key, this.sel[c.key]).short : '—'}</b>`, !!this.sel[c.key]]);
    if (ph.key === 'solder') {
      const J = this.joints || [], cnt = f => { const a = J.filter(f); return [a.filter(j => this.jointDone(j.id)).length, a.length]; };
      const rows = [0, 1, 2, 3].map(i => [`M${i + 1} motor simlari`, j => j.id.startsWith('m' + i)]);
      rows.push(['XT60 quvvat simi (+ / −)', j => j.id === 'xr' || j.id === 'xb'], ["Kondensator (+ / −)", j => j.id === 'cp' || j.id === 'cm'], ['Qabul qilgich: 5V, G, TX, RX', j => j.group === 'rx']);
      return rows.map(([t, f]) => { const [d, n] = cnt(f); return [`${t} <span class="muted">${d}/${n}</span>`, d === n && n > 0]; });
    }
    if (ph.getSlots) {
      const rows = ph.getSlots().map(s => [s.label, this.st.done.has(s.id)]);
      if (ph.key === 'props') rows.push(['Yakuniy tekshiruv', this.st.finalOk]);
      return rows;
    }
    return [];
  }
  quizBox(ph) {
    const q = ph.quiz, box = el('div', { class: 'info-box', style: 'border-left-color:#facc15;background:#fffbe6' }, el('b', {}, '❓ Savol: '), q.q);
    const res = el('p', { class: 'small' });
    q.a.forEach((a, i) => box.append(el('button', { class: 'btn ghost sm', style: 'display:block;width:100%;text-align:left;margin-top:6px', onclick: () => {
      if (i === q.ok) { res.innerHTML = "✅ To'g'ri! " + q.why; sfx.success(); } else { res.innerHTML = "❌ Noto'g'ri. Yana o'ylab ko'ring."; sfx.error(); }
    } }, a)));
    box.append(res);
    return box;
  }
  renderLeft() {
    if (!this.left) return;
    const ph = this.phase(), S = this.st, L = this.left;
    L.innerHTML = '';
    L.style.display = ph.key === 'parts' ? 'none' : '';
    if (ph.key === 'parts') return;
    L.append(
      el('div', { class: 'step-head' }, el('span', { class: 'num' }, `${S.phase + 1} / ${this.phases.length}`), el('h3', { style: 'margin:0' }, `${ph.icon} ${ph.title}`)),
      el('div', { class: 'bar', style: 'margin:8px 0 12px' }, el('i', { style: `width:${this.progress() * 100}%` })),
      el('p', { html: ph.text })
    );
    const tasks = this.taskList();
    if (tasks.length) L.append(el('ul', { class: 'task-list' }, ...tasks.map(([t, d], i, arr) => el('li', { class: d ? 'done' : (arr.findIndex(x => !x[1]) === i ? 'now' : ''), html: t }))));
    L.append(el('div', { class: 'info-box', html: '💡 ' + ph.info }));
    if (ph.quiz) L.append(this.quizBox(ph));
    L.append(el('div', { style: 'display:flex;gap:8px;margin-top:10px;flex-wrap:wrap' },
      el('button', { class: 'btn ghost sm', onclick: () => { if (confirm("Yig'ishni boshidan boshlaysizmi?")) this.reset(); } }, '↺ Qaytadan'),
      el('button', { class: 'btn ghost sm', onclick: () => this.autoPhase() }, '⏩ Bu bosqichni avtomatik')
    ));
  }
  statsBox(a) {
    const cls = (v, g, m) => v == null ? '' : v >= g ? 'good' : v >= m ? 'mid' : 'bad';
    return el('div', { class: 'stats' },
      el('div', { class: 'stat' }, el('small', {}, "To'liq vazn"), el('b', {}, `${Math.round(a.auw)} g`)),
      el('div', { class: 'stat ' + cls(a.twr, 6, 4) }, el('small', {}, 'Tortish / vazn'), el('b', {}, a.twr ? a.twr.toFixed(1) + ' : 1' : '—')),
      el('div', { class: 'stat ' + cls(a.flight, 4, 3) }, el('small', {}, 'Parvoz vaqti'), el('b', {}, a.flight ? `≈ ${a.flight.toFixed(1)} min` : '—')),
      el('div', { class: 'stat' }, el('small', {}, 'Maks. tok / motor'), el('b', {}, a.amp ? `${a.amp} A` : '—'))
    );
  }
  renderRight() {
    if (!this.right) return;
    const ph = this.phase(), R = this.right, a = analyze(this.sel);
    R.innerHTML = '';
    if (ph.key === 'parts') {
      const n = CATS.filter(c => this.sel[c.key]).length;
      R.append(
        el('div', { class: 'step-head' }, el('span', { class: 'num' }, `1 / ${this.phases.length}`), el('h3', { style: 'margin:0' }, `${ph.icon} ${ph.title}`)),
        el('div', { class: 'bar', style: 'margin:8px 0 8px' }, el('i', { style: `width:${n / CATS.length * 100}%` })),
        el('p', { class: 'small', style: 'margin-top:0' }, "Ish stolida har bir toifadan 3 tadan variant bor — bittasini bosing. Ramani shu yerdan tanlang."),
        el('div', { class: 'frame-opts' }, ...CAT.frame.opts.map(f =>
          el('button', { class: this.sel.frame === f.id ? 'on' : '', onclick: () => this.choose('frame', f.id), onmouseenter: () => { this.focus = { cat: 'frame', id: f.id }; this.renderRight(); } }, el('b', {}, f.name), f.specs[0][1]))));
      const f = this.focus || (this.hover && this.hover.pick) || null;
      if (f) {
        const o = opt(f.cat, f.id), on = this.sel[f.cat] === f.id;
        R.append(el('div', { class: 'part-card' },
          el('div', { class: 'pc-cat' }, `${CAT[f.cat].icon} ${CAT[f.cat].name}${o.rec ? ' · tavsiya' : ''}`),
          el('h4', {}, o.name),
          el('table', { class: 'mini' }, ...o.specs.map(([k, v]) => el('tr', {}, el('td', {}, k), el('td', { class: 'num' }, v)))),
          el('p', { class: 'small', style: 'margin:8px 0 0' }, o.about),
          on ? el('p', { class: 'small', style: 'color:var(--c-ok);font-weight:600;margin:6px 0 0' }, '✓ Tanlangan') : el('button', { class: 'btn sm', style: 'margin-top:8px', onclick: () => this.choose(f.cat, f.id) }, 'Tanlash')
        ));
      } else R.append(el('div', { class: 'part-card' }, el('div', { class: 'pc-cat' }, "Ma'lumot"), el('p', { class: 'small', style: 'margin:4px 0 0' }, "Sichqonchani ish stolidagi qism ustiga olib boring — uning xususiyatlari shu yerda chiqadi.")));
      R.append(el('h4', { style: 'margin:12px 0 0' }, "To'plam hisobi"), this.statsBox(a));
      if (a.notes.length) R.append(el('ul', { class: 'warn-list' }, ...a.notes.map(n => el('li', { class: n.lvl, html: (n.lvl === 'bad' ? '⛔ ' : '⚠ ') + n.t }))));
      else if (a.all) R.append(el('ul', { class: 'warn-list' }, el('li', { class: 'ok' }, "✓ Barcha qismlar bir-biriga mos.")));
      R.append(el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:8px' },
        el('button', { class: 'btn ghost sm', onclick: () => { this.sel = recommended(); this.updateSelection(); this.updateFramePreview(); sfx.snap(); this.refresh(); } }, "Tavsiya etilgan to'plam"),
        el('button', { class: 'btn sm', disabled: !a.all || null, onclick: () => this.startAssembly() }, "Yig'ishni boshlash →")));
      R.append(el('div', { class: 'info-box', html: '💡 ' + ph.info }), this.quizBox(ph));
      return;
    }
    // yig'ish bosqichlari: qisqa xulosa + bosqichga xos boshqaruv
    if (ph.key === 'test' && this.st.done.has('plug')) R.append(this.motorTestUI());
    if (ph.key === 'props') R.append(this.propsUI());
    if (ph.key === 'solder') {
      const q = Object.values(this.st.joints);
      R.append(el('h4', {}, 'Kavshar sifati'), el('div', { class: 'stats' },
        el('div', { class: 'stat good' }, el('small', {}, "A'lo"), el('b', {}, q.filter(x => x === 'good').length)),
        el('div', { class: 'stat mid' }, el('small', {}, 'Qizib ketgan'), el('b', {}, q.filter(x => x === 'hot').length)),
        el('div', { class: 'stat bad' }, el('small', {}, 'Sovuq (qayta)'), el('b', {}, q.filter(x => x === 'cold').length)),
        el('div', { class: 'stat' }, el('small', {}, 'Qoldi'), el('b', {}, this.activeJoints().length ? (this.joints.length - this.joints.filter(j => this.jointDone(j.id)).length) : 0))),
        el('div', { class: 'heat-legend' }, el('span', { style: '--c:#f59e0b' }, 'qizimoqda'), el('span', { style: '--c:#22c55e' }, 'oqdi ✓'), el('span', { style: '--c:#ef4444' }, 'juda issiq')));
    }
    R.append(el('h4', { style: 'margin:12px 0 4px' }, 'Sizning droningiz'),
      el('ul', { class: 'sel-list' }, ...CATS.map(c => el('li', {}, el('span', {}, `${c.icon} ${c.name}`), el('span', {}, opt(c.key, this.sel[c.key]).short)))),
      this.statsBox(a));
  }
  motorTestUI() {
    const exp = P.correctDirs(4), S = this.st;
    const box = el('div', {}, el('h4', {}, 'Motor sinovi'), el('p', { class: 'small muted', style: 'margin-top:0' }, "Betaflight → Motors sahifasi kabi. ▶ bilan motorni aylantiring, yo'nalishini solishtiring. Teskari bo'lsa ⇄ bosing."));
    [0, 1, 2, 3].forEach(i => {
      const seen = S.seen[i], d = S.motorDir[i], ok = d === exp[i];
      box.append(el('div', { class: 'mt-row' },
        el('span', {}, el('b', {}, `M${i + 1}`), ` · kerak ${dirTxt(exp[i])}`),
        el('span', { class: 'st ' + (seen ? (ok ? 'ok' : 'bad') : '') }, seen ? `${dirTxt(d)} ${ok ? '✓' : '✗'}` : '?'),
        el('button', { class: 'icon-btn', title: 'Aylantirish', disabled: !S.powered || null, onclick: () => this.spinMotor(i) }, '▶'),
        el('button', { class: 'icon-btn', title: "Yo'nalishni teskari qilish", disabled: !S.powered || null, onclick: () => this.reverseMotor(i) }, '⇄')));
    });
    if (S.done.has('motors')) box.append(el('p', { class: 'small', style: 'color:var(--c-ok);font-weight:600' }, "✓ Motor sinovi o'tdi"));
    return box;
  }
  propsUI() {
    const exp = P.correctDirs(4), S = this.st;
    const box = el('div', {}, el('h4', {}, "Propeller sxemasi"),
      el('div', { class: 'prop-map' }, ...[3, 0, 2, 1].map(i => el('div', { class: 'pm ' + (S.dirs[i] ? (S.dirs[i] === exp[i] ? 'ok' : 'bad') : '') }, el('b', {}, `M${i + 1}`), el('span', {}, `kerak ${dirTxt(exp[i])}`), el('span', {}, S.dirs[i] ? `qo'yilgan ${dirTxt(S.dirs[i])}` : "bo'sh")))),
      el('p', { class: 'small muted' }, "Diagonallar bir xil: M1 va M3 — CCW, M2 va M4 — CW. Old tomon — kamera tarafi."));
    const all = this.parts.props.every(Boolean);
    if (this.st.finalOk) box.append(el('button', { class: 'btn', style: 'width:100%;margin-top:6px', onclick: () => this.ctx.go('fly') }, "🛫 Parvozga o'tish →"));
    else box.append(el('button', { class: 'btn', style: 'width:100%;margin-top:6px', disabled: !all || this.busy || null, onclick: () => this.runFinal() }, '▶ Yakuniy tekshiruv'));
    return box;
  }
  bannerText() {
    const ph = this.phase(), S = this.st;
    if (ph.key === 'parts') {
      const a = analyze(this.sel), n = CATS.filter(c => this.sel[c.key]).length;
      if (!a.all) return `Ish stolidan qismlarni tanlang: <b>${n} / ${CATS.length}</b>`;
      return a.ok ? "Hammasi tanlandi — <b>«Yig'ishni boshlash»</b> ni bosing" : "Mos kelmaydigan qismlar bor — o'ngdagi qizil ogohlantirishlarni o'qing";
    }
    if (this.busy) return "Bajarilmoqda…";
    if (ph.key === 'solder') {
      const h = this.hold;
      if (h && !h.auto) return h.heat < FLOW ? 'Qizdirilmoqda… kavshar hali erimadi, <b>ushlab turing</b>' : h.heat < HOT ? '✓ Kavshar oqdi — <b>sichqonchani qo\'yib yuboring!</b>' : '⚠ Juda uzoq! Pad qizib ketmoqda';
      const act = this.activeJoints(), seq = act.find(j => j.group !== 'motor');
      if (!act.length) return 'Barcha kavsharlar tayyor';
      const m = act.filter(j => j.group === 'motor').length;
      if (m) return `Yonib turgan padni bosib, kavshar oqguncha <b>ushlab turing</b> · motor simlari qoldi: <b>${m}</b>`;
      return `Hozir: <b>${seq.label}</b> — to'g'ri padni tanlang va kavsharlang`;
    }
    if (ph.key === 'test' && S.done.has('plug') && !S.done.has('motors')) return "O'ngdagi panelda har bir motorni <b>▶ aylantiring</b> va teskari aylanganini <b>⇄</b> bilan tuzating";
    if (ph.key === 'props' && this.parts.props.every(Boolean) && !S.finalOk) return "Barcha propellerlar o'rnatildi — <b>«Yakuniy tekshiruv»</b> ni bosing";
    if (ph.key === 'props' && S.finalOk) return "🎉 Dron tayyor! Endi uni <b>Parvoz</b> bo'limida uchirib ko'ring";
    if (S.held) {
      const t = S.held.obj.userData.tipText || 'Qism';
      return `<b>${t}</b> qo'lingizda — endi uni qayerga o'rnatishni bosing`;
    }
    const s = this.openSlots()[0];
    if (!s) return '…';
    if (ph.key === 'props') return `Avval ish stolidan <b>CW</b> yoki <b>CCW</b> propellerni bosing, keyin motorni tanlang`;
    if (ph.key === 'motors') return `Ish stolidan motorni bosing, keyin qo'lni tanlang · qoldi: <b>${this.openSlots().length}</b>`;
    if (s.id === 'plug') return "Batareya XT60 ulagichini bosib, <b>tutun to'xtatgich orqali</b> ulang";
    return `Bosing: <b>${s.label}</b> — ish stolidan yoki ko'k shaffof joyidan`;
  }
  renderBanner() {
    if (!this.banner) return;
    const ph = this.phase(), h = this.hold;
    this.banner.className = 'build-banner' + (h && !h.auto ? (h.heat < FLOW ? ' heating' : h.heat < HOT ? ' flow' : ' hot') : '');
    this.bannerTxt.innerHTML = this.bannerText();
    this.bannerStep.textContent = `${String(this.st.phase + 1).padStart(2, '0')} / ${String(this.phases.length).padStart(2, '0')}`;
    this.skipBtn.style.display = (ph.key === 'props' && this.st.finalOk) ? 'none' : '';
  }
  renderStrip() {
    if (!this.strip) return;
    this.strip.innerHTML = '';
    this.phases.forEach((p, i) => this.strip.append(el('div', { class: 'ph ' + (i < this.st.phase || (i === this.st.phase && p.complete && p.complete()) ? 'done' : i === this.st.phase ? 'on' : '') }, el('b', {}, String(i + 1).padStart(2, '0')), p.short)));
  }
  refresh() {
    const ph = this.phase();
    if (ph.getSlots) this.syncGhosts();
    this.syncMarkers();
    this.syncHalos();
    if (this.labels) this.labels.forEach(l => l.visible = ['motors', 'test', 'props'].includes(ph.key));
    this.renderLeft(); this.renderRight(); this.renderBanner(); this.renderStrip();
  }

  // ------------------------------------------------------------------ sichqoncha
  pick(e) {
    const r = this.ctx.canvas.getBoundingClientRect();
    this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.mouse, this.camera);
    const ph = this.phase();
    let targets;
    if (ph.key === 'parts') targets = this.optObjs;
    else if (ph.key === 'solder') targets = this.markers;
    else {
      targets = [...this.ghosts.values(), ...Object.values(this.piles).flat().filter(o => o.userData.needed || (this.st.held && this.st.held.obj === o))];
      if (ph.key === 'props' && !this.st.finalOk) targets.push(...this.parts.props.filter(Boolean));
      if (ph.key !== 'props') targets.push(...Object.values(this.piles).flat());
    }
    const hit = this.ray.intersectObjects(targets, true)[0];
    let o = hit && hit.object;
    while (o) {
      const u = o.userData;
      if (u.pick) return { pick: u.pick, obj: o };
      if (u.slotId) return { slot: u.slotId, obj: o };
      if (u.joint) return { joint: u.joint, obj: o };
      if (u.propOf != null && o.parent === this.root) return { prop: u.propOf, obj: o };
      if (u.benchKey && o.parent === this.benchG) return { bench: o, obj: o };
      o = o.parent;
    }
    return null;
  }
  tipFor(h) {
    if (!h) return '';
    if (h.pick) return h.obj.userData.tipText;
    if (h.slot) { const s = this.phase().getSlots().find(x => x.id === h.slot); return s ? `O'rnatish: ${s.label}` : ''; }
    if (h.joint) return h.joint.j.group === 'motor' ? `${h.joint.j.label} — bosib ushlab turing` : `«${h.joint.key === '-' ? '−' : h.joint.key}» pad`;
    if (h.prop != null) return `M${h.prop + 1} propelleri — bossangiz, ish stoliga qaytadi`;
    if (h.bench) return h.bench.userData.tipText + (h.bench.userData.needed ? '' : ' (hozir kerak emas)');
    return '';
  }
  onMove(e) {
    if (this.phase().key === 'solder' && this.iron.userData.free && !this.hold) {
      const r = this.ctx.canvas.getBoundingClientRect();
      this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.ray.setFromCamera(this.mouse, this.camera);
      const pt = new V3();
      if (this.ray.ray.intersectPlane(new THREE.Plane(new V3(0, 1, 0), -(ASM.y + 0.016)), pt)) this.ironTarget.copy(pt);
    }
    if (this.hold) return;
    const h = this.pick(e);
    const key = h ? (h.obj.uuid) : null;
    if (key !== this.hoverKey) { if (h) sfx.hover(); this.hoverKey = key; }
    this.hover = h;
    this.ctx.canvas.style.cursor = h ? 'pointer' : '';
    this.ghosts.forEach(g => g.userData.hot = h && h.obj === g);
    this.markers.forEach(m => m.userData.hot = h && h.obj === m);
    this.optObjs.forEach(o => o.userData.hot = h && h.obj === o);
    const t = this.tipFor(h);
    this.tip.style.display = t ? 'block' : 'none';
    if (t) { const r = this.ctx.stage.getBoundingClientRect(); this.tip.textContent = t; this.tip.style.left = (e.clientX - r.left) + 'px'; this.tip.style.top = (e.clientY - r.top) + 'px'; }
    if (this.phase().key === 'parts' && h && h.pick && (!this._lastHover || this._lastHover !== h.obj)) { this._lastHover = h.obj; this.focus = h.pick; this.renderRight(); }
  }
  onDown(e) {
    sfx.init();
    this.downAt = [e.clientX, e.clientY];
    if (this.phase().key === 'solder' && !this.busy && !this.hold && !this.autoRunning && e.button === 0) {
      const h = this.pick(e);
      if (h && h.joint) { this.startHold(h.joint.j, h.joint.key); this.tip.style.display = 'none'; this.renderBanner(); }
    }
  }
  onUp(e) {
    if (this.hold && !this.hold.auto) { this.endHold(); return; }
    if (!this.downAt || Math.hypot(e.clientX - this.downAt[0], e.clientY - this.downAt[1]) > 5 || e.button !== 0) return;
    if (this.busy || this.autoRunning) return;
    const h = this.pick(e);
    const ph = this.phase();
    if (ph.key === 'parts') { if (h && h.pick) this.choose(h.pick.cat, h.pick.id); return; }
    if (!h) { if (this.st.held) { this.unhold(); this.refresh(); } return; }
    if (h.slot) { const s = ph.getSlots().find(x => x.id === h.slot); if (s) this.placeSlot(s); }
    else if (h.bench) this.clickBench(h.bench);
    else if (h.prop != null) this.returnProp(h.prop);
  }

  // ------------------------------------------------------------------ rejimga kirish / chiqish
  enter() {
    if (!this.inited) this.init();
    const stage = this.ctx.stage;
    stage.classList.add('building');
    this.left = el('div', { class: 'panel left' });
    this.right = el('div', { class: 'panel right' });
    this.bannerStep = el('span', { class: 'bn-step' });
    this.bannerTxt = el('span', { class: 'bn-text' });
    this.skipBtn = el('button', { onclick: () => this.autoPhase(), title: "Bu bosqichni avtomatik bajarish" }, "O'tkazib yuborish ⏭");
    this.banner = el('div', { class: 'build-banner' }, this.bannerStep, this.bannerTxt, this.skipBtn);
    this.strip = el('div', { class: 'phase-strip' });
    this.tip = el('div', { class: 'btip', style: 'display:none' });
    this.heatEl = el('div', { class: 'heat', style: 'display:none' });
    this.heatLbl = el('div', { class: 'heat-lbl', style: 'display:none' });
    stage.append(this.left, this.right, this.banner, this.strip, this.tip, this.heatEl, this.heatLbl);
    const v = VIEWS[this.phase().view];
    this.camera.position.copy(v.pos);
    this.controls = orbit(this.camera, this.ctx.canvas, v.target.clone());
    this.controls.minDistance = 0.08; this.controls.maxDistance = 1.6;
    this._move = e => this.onMove(e);
    this._down = e => this.onDown(e);
    this._up = e => this.onUp(e);
    this._leave = () => { this.tip.style.display = 'none'; };
    const c = this.ctx.canvas;
    c.addEventListener('pointermove', this._move); c.addEventListener('pointerdown', this._down); window.addEventListener('pointerup', this._up); c.addEventListener('pointerleave', this._leave);
    this.refresh();
    $('#hint').textContent = 'Qismlarni bosing · kavsharlashda padni bosib ushlab turing';
  }
  exit() {
    const c = this.ctx.canvas;
    if (this.hold) this.endHold();
    c.removeEventListener('pointermove', this._move); c.removeEventListener('pointerdown', this._down); window.removeEventListener('pointerup', this._up); c.removeEventListener('pointerleave', this._leave);
    this.controls.dispose();
    [this.left, this.right, this.banner, this.strip, this.tip, this.heatEl, this.heatLbl].forEach(x => x.remove());
    this.left = this.right = this.banner = this.strip = null;
    this.ctx.stage.classList.remove('building');
    if (this.motorSound) { this.motorSound.stop(); this.motorSound = null; }
    c.style.cursor = '';
    $('#hint').textContent = '';
  }

  applyViewOffset() {
    const c = this.ctx.canvas, w = c.clientWidth, h = c.clientHeight;
    const occ = p => p && p.style.display !== 'none' ? p.offsetWidth + 16 : 0;
    const shift = Math.round((occ(this.right) - occ(this.left)) / 2);
    const v = this._vo || {};
    if (w && h && (v.w !== w || v.h !== h || v.s !== shift)) { this.camera.setViewOffset(w, h, shift, 0, w, h); this._vo = { w, h, s: shift }; }
  }
  update(dt) {
    this.applyViewOffset();
    this.tw.update(dt);
    if (this.controls) this.controls.update();
    const t = performance.now() / 1000, pulse = 0.5 + Math.sin(t * 4) * 0.5;
    this.ghosts.forEach(g => { const m = g.userData.ghostMat; if (m) m.opacity = g.userData.hot ? 0.7 : 0.22 + pulse * 0.16; });
    Object.values(this.piles).flat().forEach(o => { const h = o.userData.halo; if (h && h.visible) h.material.opacity = (this.st.held && this.st.held.obj === o) ? 0.95 : 0.35 + pulse * 0.5; });
    if (this.phase().key === 'parts') this.optObjs.forEach(o => { const h = o.userData.halo; if (!o.userData.on) h.material.opacity = o.userData.hot ? 0.8 : 0; });
    this.markers.forEach(m => { const s = 1 + pulse * 0.35 + (m.userData.hot ? 0.4 : 0); m.userData.ring.scale.set(s, s, s); });
    // motorlar va propellerlar
    const dirs = this.st.motorDir || P.correctDirs(4);
    this.parts.motors.forEach((m, i) => { if (m && this.spin[i]) m.getObjectByName('bell').rotation.y += (dirs[i] === 'CW' ? -1 : 1) * this.spin[i] * 90 * dt; });
    const props = this.parts.props.map((p, i) => [p, i]).filter(([p]) => p);
    P.spinProps(props.map(([p]) => p), props.map(([, i]) => this.spin[i]), dt);
    if (this.motorSound) this.motorSound.set(this.spin);
    if (this.arrows) this.arrows.forEach(a => { if (a.visible) a.rotation.y += (a.userData.dir === 'CW' ? -1 : 1) * dt * 3; });
    // kavsharlagich
    this.updateHold(dt);
    if (this.iron.userData.free && this.phase().key === 'solder') {
      this.iron.position.lerp(this.ironTarget, 1 - Math.exp(-dt * (this.hold ? 30 : 16)));
      if (!this.hold) this.iron.userData.glow.opacity = 0.25 + pulse * 0.2;
    }
    this.heatUI();
    if (this.hold && !this.hold.auto) this.renderBanner();
    // tutun
    this.puffs.forEach(s => {
      const u = s.userData; if (u.life <= 0) return;
      u.life -= dt * 0.7; s.position.addScaledVector(u.v, dt); u.v.x += (Math.random() - 0.5) * dt * 0.02;
      s.scale.setScalar(0.004 + (1 - u.life) * 0.022); s.material.opacity = Math.max(0, u.life) * 0.45;
      if (u.life <= 0) s.visible = false;
    });
  }
}
