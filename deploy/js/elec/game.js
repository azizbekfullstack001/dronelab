// Elektromontaj laboratoriyasi: birinchi shaxs ko'rinishida real elektr montaj simulyatori.
import { THREE, M, mesh, cyl, rbox, buildEnv, rnd } from './gfx.js';
import { Room, PolyVis, makeProps, WALLS, chaseMat, markMat, conduitMat, xMark, makeBench, makeLadder, makeBulb, makeWindow } from './world.js';
import { makeMCB, makeRCD, makeBar, makeEnclosure, makeFlushBox, makeSocket, makeSwitch, makeLamp, makeStub, tubeWire, roleHex, makeItemModel, MODW, DH, DD, encSize, ENC } from './parts.js';
import { Viewmodel } from './tools.js';
import { JOBS, CATALOG, ITEM, CAT, cableSec, MCB_SEC, CONDUIT_COIL, CABLE_COIL } from './jobs.js';
import { t, getLang } from './i18n.js';
import { sfx } from '../common/audio.js';
import * as UI from './ui.js';
const { $, $$ } = UI;

const REACH = 3.3, EYE = 1.65, PR = 0.27, TOOLS = ['hand', 'marker', 'chaser', 'drill', 'screwdriver', 'stripper', 'meter'];
const PHASES = ['plan', 'shop', 'mark', 'cut', 'install', 'panel', 'cable', 'wire', 'fix', 'test'];
const CIRC_COL = ['#e07b00', '#1f7ae0', '#2aa34a', '#c33333', '#8a4fd0'];
const LOAD = { light: 1.5, sock: 3.5, desk1: 3.0, desk2: 3.0, ac: 4.2, emerg: 0.9, service: 3.0, pump: 4.4, vent: 1.0, heat: 7.0 };
const HOLD = { markPt: 0.5, markPanel: 0.9, markRoute: 1.8, cutRoute: 3.0, holePt: 2.0, holePanel: 3.0, box: 0.6, enc: 1.4, conduit: 2.2, cable: 2.4, dev: 0.45, term: 0.9, strip: 0.5, connect: 1.2, mount: 0.5, measure: 0.7, remove: 0.6 };

// ---------- renderer / scene ----------
const canvas = $('#gl'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, UI.isTouch ? 1.5 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; let shadowDirty = 2;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(72, 1, 0.03, 40); scene.add(camera);
scene.background = new THREE.Color(0x15171a); scene.environment = buildEnv(renderer); scene.environmentIntensity = 0.3;
const vm = new Viewmodel(camera), ray = new THREE.Raycaster(); ray.far = REACH;

// ---------- holat ----------
let world = null, room = null, job = null, jobIdx = 0, circuits = [], points = [], P = null, G = null, bench = null, bulbLight = null;
const player = { x: 2, z: 2, yaw: 0, pitch: 0, vx: 0, vz: 0, moving: false };
const keys = new Set(); let useDown = false, locked = false, joy = { x: 0, y: 0 }, modal = true, started = false;

function newState() {
  return { inv: {}, money: 0, minCost: 0, held: 'hand', errors: 0, t0: performance.now(), spent: 0, planSeen: false, used: {}, cond: 0, hold: { id: null, p: 0 }, act: null, tgts: [], guides: [], T: { meas: new Set(), lamps: false, tested: false, power: false }, done: false, lastErr: 0, encMods: 0 };
}
const nc = () => circuits.length;
const modulesNeeded = () => 2 + nc() + 6;
const minEnc = () => [6, 8, 12, 18].find(m => m >= modulesNeeded());

// ---------- yordamchilar ----------
const hitPlane = (wall, u, v, w, h, z = 0.004) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(u, v, z); room.walls[wall].group.add(m); return m; };
const tgtOf = (o) => { while (o) { if (o.userData && o.userData.tgt) return o.userData.tgt; o = o.parent; } return null; };
function addTgt(obj, tg) { obj.userData.tgt = tg; if (!G.tgts.includes(obj)) G.tgts.push(obj); return obj; }
function dropTgt(obj) { G.tgts = G.tgts.filter(o => o !== obj); }
const wg = (wall) => room.walls[wall].group;
const toLocal = (wall, p) => wg(wall).worldToLocal(p.clone());
function err(msg, key) { G.errors++; UI.toast(msg, 'err', 4600); sfx.error(); }
function ok(msg) { UI.toast(msg, 'ok', 2600); }
function dust(p, n = 6, col = 0xb9a58f) { for (let i = 0; i < n; i++) { const q = parts[partI++ % parts.length]; q.life = 0.6 + rnd() * 0.5; q.p.copy(p); q.v.set((rnd() - 0.5) * 0.7, rnd() * 0.5, (rnd() - 0.5) * 0.7).add(camDir.clone().multiplyScalar(-0.6)); q.m.material.color.setHex(col); q.m.visible = true; } }
const camDir = new THREE.Vector3();
const parts = []; let partI = 0;
for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.012), new THREE.MeshBasicMaterial({ color: 0xb9a58f, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; m.frustumCulled = false; scene.add(m); parts.push({ m, p: m.position, v: new THREE.Vector3(), life: 0 }); }

// ---------- ovoz (arra, perforator, marker) ----------
const loops = {};
function loopStart(kind) {
  sfx.init(); if (!sfx.ctx || sfx.muted || loops[kind]) return; const c = sfx.ctx, src = c.createBufferSource(); src.buffer = sfx.noiseBuf; src.loop = true;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = { chaser: 2600, drill: 1100, marker: 4200 }[kind]; f.Q.value = kind === 'marker' ? 1.5 : 0.7;
  const g = c.createGain(); g.gain.value = 0; src.connect(f); f.connect(g); g.connect(sfx.master); src.start();
  let osc = null; if (kind !== 'marker') { osc = c.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = kind === 'chaser' ? 310 : 120; const og = c.createGain(); og.gain.value = 0.05; osc.connect(og); og.connect(g); osc.start(); }
  g.gain.linearRampToValueAtTime(kind === 'marker' ? 0.1 : 0.35, c.currentTime + 0.12); loops[kind] = { src, g, osc, c };
}
function loopStop(kind) { const l = loops[kind]; if (!l) return; delete loops[kind]; l.g.gain.cancelScheduledValues(l.c.currentTime); l.g.gain.linearRampToValueAtTime(0, l.c.currentTime + 0.08); setTimeout(() => { try { l.src.stop(); l.osc && l.osc.stop(); } catch (e) { } }, 140); }
const loopStopAll = () => Object.keys(loops).forEach(loopStop);

// ---------- hotbar eskizlari ----------
let thumbR = null, thumbScene = null, thumbCam = null; const thumbs = {};
function thumb(id) {
  if (thumbs[id]) return thumbs[id];
  if (!thumbR) { thumbR = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); thumbR.setSize(112, 112); thumbR.setPixelRatio(1); thumbR.outputColorSpace = THREE.SRGBColorSpace; thumbR.toneMapping = THREE.ACESFilmicToneMapping; thumbScene = new THREE.Scene(); thumbScene.environment = buildEnv(thumbR); thumbScene.environmentIntensity = 0.9; const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(1, 2, 3); thumbScene.add(d, new THREE.HemisphereLight(0xffffff, 0x887766, 0.8)); thumbCam = new THREE.PerspectiveCamera(30, 1, 0.01, 10); }
  const m = makeItemModel(id), g = new THREE.Group(); g.add(m); thumbScene.add(g); g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), r = Math.max(s.x, s.y, s.z) * 0.62 / Math.tan(THREE.MathUtils.degToRad(15));
  g.position.sub(c); thumbCam.position.set(0, 0.0, r * 1.15); thumbCam.lookAt(0, 0, 0); thumbR.render(thumbScene, thumbCam); const url = thumbR.domElement.toDataURL('image/png'); thumbScene.remove(g); thumbs[id] = url; return url;
}

// ---------- ishni yuklash ----------
function clearWorld() { if (world) { scene.remove(world); world.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } world = null; }
function startJob(i) {
  shadowDirty = 3; clearWorld(); jobIdx = i; job = JOBS[i]; world = new THREE.Group(); scene.add(world); room = new Room(world, job); G = newState(); circuits = []; points = [];
  UI.hideDone(); UI.hideMenu(); vm.set("hand");
  // derazа
  const wd = job.window; room.walls[wd.wall].addHole(wd.u, wd.v, wd.w, wd.h, 0, true); wg(wd.wall).add(makeWindow(wd.wall, wd.u, wd.v, wd.w, wd.h));
  // yoritish
  world.add(new THREE.HemisphereLight(0xdfe8ff, 0x6a5a4c, 0.3));
  const sun = new THREE.DirectionalLight(0xfff0d6, 5.2), n = room.normal(wd.wall), wc = room.toWorld(wd.wall, wd.u + wd.w / 2, wd.v + wd.h / 2, 0);
  sun.position.set(wc.x - n[0] * 7, 8, wc.z - n[2] * 7); sun.target.position.set(job.W / 2, 0, job.D / 2); sun.castShadow = true; sun.shadow.mapSize.set(UI.isTouch ? 1024 : 2048, UI.isTouch ? 1024 : 2048);
  const sc = sun.shadow.camera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.near = 0.5; sc.far = 22; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; world.add(sun, sun.target);
  const bulb = makeBulb(room); world.add(bulb); bulbLight = bulb;
  bench = makeBench(); bench.position.set(job.bench.x, 0, job.bench.z); bench.rotation.y = job.bench.rot; world.add(bench);
  { const bm = new THREE.MeshBasicMaterial({ color: 0x35e0ff, transparent: true, opacity: 0.9, depthWrite: false, depthTest: false, toneMapped: false }); const br = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.115, 40), bm); br.renderOrder = 9; world.add(br); bench.userData.tablet.getWorldPosition(br.position); br.position.y += 0.12; G.benchRing = br; }
  const hit = bench.userData.hit; addTgt(hit, { kind: 'bench' }); room.addCollider(job.bench.x - 0.42, job.bench.z - 0.92, job.bench.x + 0.42, job.bench.z + 0.92);
  world.add(makeProps(room)); const ld = makeLadder(); ld.position.set(job.ladder.x, 0, job.ladder.z); ld.rotation.y = job.ladder.rot; world.add(ld); room.addCollider(0, job.ladder.z - 0.27, job.ladder.x + 0.3, job.ladder.z + 0.27);
  // panel
  P = { marked: false, holeDone: false, enc: null, encInstalled: false, slots: [], devs: [], barsPlaced: 0, bars: {}, comb: null, rcd: null, done: new Set(), wires: [], termTg: [], mods: 0, guide: null, markObj: null, hole: null, supply: null };
  const pw = job.panel.wall, pl = hitPlane(pw, job.panel.u, job.panel.v, 0.6, 0.5, 0.006); addTgt(pl, { kind: 'panel' }); P.plane = pl;
  // aylanalar va nuqtalar
  const topV = job.panel.v + 0.105;
  job.circuits.forEach((cd, ci) => {
    const c = { def: cd, idx: ci, entryDx: 0.02 + (ci - (job.circuits.length - 1) / 2) * 0.03, marked: false, chased: false, conduit: false, pulled: false, conn: {}, pts: [], len: 0 };
    c.ui = job.panel.u + c.entryDx; c.V = job.H - 0.3 - 0.045 * ci; c.cap = c.def.rating; circuits.push(c);
    let segs = [{ wall: pw, u0: c.ui, v0: topV, u1: c.ui, v1: c.V }];
    cd.points.forEach(pd => {
      const p = { def: pd, c, marked: false, hole: null, boxed: false, stub: null, stripped: false, wired: false, mounted: false, dev: null }; points.push(p); c.pts.push(p);
      segs.push(...room.ring(pw, c.ui, pd.wall, pd.u, c.V)); const end = pd.v > c.V ? pd.v - 0.0375 : pd.v + 0.0375; segs.push({ wall: pd.wall, u0: pd.u, v0: c.V, u1: pd.u, v1: end });
      const pl2 = hitPlane(pd.wall, pd.u, pd.v, 0.22, 0.22, 0.006); addTgt(pl2, { kind: 'point', p }); p.plane = pl2;
    });
    segs = mergeSegs(segs); c.segs = segs; c.len = segs.reduce((a, s) => a + Math.hypot(s.u1 - s.u0, s.v1 - s.v0), 0) + 0.8 * c.pts.length;
    c.vis = {
      guide: new PolyVis(room, segs, { width: 0.02, mat: new THREE.MeshBasicMaterial({ color: 0x35e0ff, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }), z: 0.0025 }),
      mark: new PolyVis(room, segs, { width: 0.006, mat: markMat(), z: 0.0018 }),
      chase: new PolyVis(room, segs, { width: 0.034, mat: chaseMat(), z: 0.0012, hit: 0.14 }),
      conduit: new PolyVis(room, segs, { kind: 'cyl', width: 0.02, mat: conduitMat(), z: -0.001 })
    };
    c.vis.guide.reveal(1); c.vis.guide.parts.forEach(p => p.pivot.visible = true);
    c.vis.chase.hits.forEach(h => addTgt(h, { kind: 'route', c }));
    G.guides.push(c.vis.guide);
  });
  // BOM va byudjet
  const bom = computeBom(); G.bom = bom; G.minCost = Object.entries(bom).reduce((a, [id, n]) => a + ITEM[id].price * n, 0); G.money = Math.ceil(G.minCost * 1.3 / 100) * 100; G.startMoney = G.money;
  // ta'minot kabeli (oldindan o'rnatilgan, shiftdan)
  const su = job.panel.u - 0.082, sseg = [{ wall: pw, u0: su, v0: job.H, u1: su, v1: topV }];
  const sch = new PolyVis(room, sseg, { width: 0.034, mat: chaseMat(), z: 0.0012 }); sch.reveal(1); const scd = new PolyVis(room, sseg, { kind: 'cyl', width: 0.02, mat: conduitMat(), z: -0.001 }); scd.reveal(1);
  // vizual ko'rsatkichlar (yordam): panel va nuqtalar
  P.guide = new THREE.Group(); const gm = new THREE.MeshBasicMaterial({ color: 0x35e0ff, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false });
  const rg = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.068, 40), gm); rg.position.set(job.panel.u, job.panel.v, 0.003); wg(pw).add(rg); G.guides.push({ material: gm, ring: true }); P.ring = rg;
  points.forEach(p => { const r = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.052, 32), gm.clone()); r.position.set(p.def.u, p.def.v, 0.003); wg(p.def.wall).add(r); p.ring = r; G.guides.push(r); });
  // o'yinchi
  player.x = job.W / 2 + 0.3; player.z = job.D * 0.62; player.yaw = 0.0; player.pitch = 0.0; resetInput();
  refresh(true); started = true;
}
function mergeSegs(segs) {
  const out = [], hz = new Map();
  for (const s of segs) {
    if (Math.abs(s.v1 - s.v0) < 1e-6 && Math.abs(s.u1 - s.u0) > 1e-4) { const k = s.wall + ':' + s.v0.toFixed(4); const a = Math.min(s.u0, s.u1), b = Math.max(s.u0, s.u1); (hz.get(k) || hz.set(k, []).get(k)).push([a, b, s.wall, s.v0]); }
    else if (Math.hypot(s.u1 - s.u0, s.v1 - s.v0) > 1e-4) out.push(s);
  }
  for (const [, arr] of hz) { arr.sort((x, y) => x[0] - y[0]); let cur = null; for (const a of arr) { if (cur && a[0] <= cur[1] + 1e-4) cur[1] = Math.max(cur[1], a[1]); else { if (cur) out.push({ wall: cur[2], u0: cur[0], v0: cur[3], u1: cur[1], v1: cur[3] }); cur = a.slice(); } } if (cur) out.push({ wall: cur[2], u0: cur[0], v0: cur[3], u1: cur[1], v1: cur[3] }); }
  return out;
}
function computeBom() {
  const b = {}, add = (id, n = 1) => b[id] = (b[id] || 0) + n;
  add('rcd' + job.rcd); add('enc' + minEnc()); add('comb'); add('bars');
  const bySec = {}; let cl = 0;
  circuits.forEach(c => { add('mcb' + c.def.rating); bySec[c.def.sec] = (bySec[c.def.sec] || 0) + c.len; cl += c.segs.reduce((a, s) => a + Math.hypot(s.u1 - s.u0, s.v1 - s.v0), 0); });
  for (const s in bySec) add('cable' + String(s).replace('.', '_'), Math.ceil(bySec[s] / CABLE_COIL)); add('conduit', Math.ceil(cl / CONDUIT_COIL));
  points.forEach(p => { add('box'); add(p.def.type); }); return b;
}
const amps = (c) => (LOAD[c.def.key] * 1000 / 230);

// ---------- ombor / do'kon ----------
const have = (id) => G.inv[id] || 0;
function shopState() { const st = bomCheck(); return { cats: CAT, items: CATALOG.map(i => ({ ...i, img: thumb(i.id) })), inv: G.inv, money: G.money, status: st.text, ok: st.ok, buy, sell }; }
function buy(id) { const it = ITEM[id]; if (G.money < it.price || (it.max && have(id) >= it.max)) return; G.money -= it.price; G.spent += it.price; G.inv[id] = have(id) + 1; if (it.cat === 'enc') G.encMods = ENC[id]; sfx.click(); afterInv(); }
function sell(id) { if (have(id) <= 0) return; const it = ITEM[id]; G.money += it.price; G.spent -= it.price; G.inv[id]--; if (!G.inv[id]) delete G.inv[id]; if (it.cat === 'enc' && !have(id)) G.encMods = 0; sfx.click(); afterInv(); }
function afterInv() { if (!itemAvailable(G.held) && !TOOLS.includes(G.held)) selectTool('hand'); UI.renderShop(shopState()); refresh(); }
const itemAvailable = (id) => TOOLS.includes(id) || have(id) > 0;
function bomCheck() {
  const issues = [], inv = G.inv, name = (c) => t('circ.' + c.def.key);
  const encs = Object.keys(inv).filter(k => k.startsWith('enc'));
  if (!encs.length) issues.push(t('bom.enc')); else if (ENC[encs[0]] < modulesNeeded()) issues.push(t('bom.encSmall', { n: modulesNeeded() }));
  const rc = Object.keys(inv).filter(k => k.startsWith('rcd')).map(k => +k.slice(3));
  if (!rc.length) issues.push(t('bom.rcd')); else if (!rc.some(r => r >= job.rcd)) issues.push(t('bom.rcdSmall'));
  const need = {}; circuits.forEach(c => { need[c.def.rating] = (need[c.def.rating] || []); need[c.def.rating].push(c); });
  for (const r in need) { const lack = need[r].length - have('mcb' + r); if (lack > 0) need[r].slice(0, lack).forEach(c => issues.push(t('bom.mcb', { c: name(c), kw: LOAD[c.def.key], a: amps(c).toFixed(0) }))); }
  const secs = {}; circuits.forEach(c => secs[c.def.sec] = (secs[c.def.sec] || 0) + c.len);
  for (const s in secs) if (have('cable' + String(s).replace('.', '_')) * CABLE_COIL < secs[s]) { const cs = circuits.filter(c => c.def.sec === +s).map(name).join(', '); issues.push(t('bom.cable', { c: cs })); }
  const cl = circuits.reduce((a, c) => a + c.segs.reduce((q, s) => q + Math.hypot(s.u1 - s.u0, s.v1 - s.v0), 0), 0); if (have('conduit') * CONDUIT_COIL < cl) issues.push(t('bom.conduit'));
  for (const ty of ['box', 'socket', 'switch', 'lamp']) { const n = points.filter(p => ty === 'box' || p.def.type === ty).length; if (n && have(ty) < n) issues.push(t('bom.' + ty, { n })); }
  if (!have('comb')) issues.push(t('bom.comb')); if (!have('bars')) issues.push(t('bom.bars'));
  const okAll = issues.length === 0; return { ok: okAll, issues, text: okAll ? t('bom.ok') : issues.slice(0, 6).join('\n') + (issues.length > 6 ? '\n…' : '') };
}

// ---------- asbob tanlash ----------
let slots = [];
function buildSlots() {
  const arr = TOOLS.map((id, i) => ({ id, kind: 'tool', name: t('tool.' + id), key: String(i + 1) }));
  CATALOG.filter(i => have(i.id) > 0).forEach(i => arr.push({ id: i.id, kind: 'item', name: t('item.' + i.id), count: have(i.id), img: thumb(i.id), key: arr.length < 9 ? String(arr.length + 1) : '' }));
  slots = arr; return arr;
}
function selectTool(id) { G.held = id; vm.set(id, !TOOLS.includes(id)); if (id !== 'hand') sfx.hover && sfx.hover(); refresh(); }
const selIndex = () => Math.max(0, slots.findIndex(s => s.id === G.held));
function pickSlot(i) { const s = slots[i]; if (s) selectTool(s.id); }

// ---------- harakatlar ----------
function actionFor(tg, hit) {
  const h = G.held, isEnc = h.startsWith('enc'), W = (key, p) => ({ warn: true, label: t(key, p) });
  switch (tg.kind) {
    case 'bench': return { label: t('a.shop'), hold: 0, run: openShop };
    case 'panel': {
      if (!P.marked) { if (!G.encMods && !P.encInstalled) return W('w.encFirst'); return h === 'marker' ? { label: t('a.markPanel'), hold: HOLD.markPanel, sound: 'marker', progress: (p) => previewPanelMark(p), run: markPanel } : W('need.marker'); }
      if (!P.holeDone) return h === 'drill' ? { label: t('a.cutPanel'), hold: HOLD.holePanel, sound: 'drill', dust: true, run: cutPanel } : W('need.drill');
      if (!P.encInstalled) return isEnc ? { label: t('a.instEnc'), hold: HOLD.enc, sound: 'screwloop', run: installEnc } : W('need.enc');
      if (/^(rcd|mcb)/.test(h) || h === 'bars') return railAction(h, hit);
      if (h === 'comb') return combAction();
      return null;
    }
    case 'point': {
      const p = tg.p;
      if (!p.marked) return h === 'marker' ? { label: t('a.markPt'), hold: HOLD.markPt, sound: 'marker', run: () => markPoint(p) } : W('need.marker');
      if (!p.hole) return h === 'drill' ? { label: t('a.cutPt'), hold: HOLD.holePt, sound: 'drill', dust: true, run: () => cutPoint(p) } : W('need.drill');
      if (!p.boxed) return h === 'box' ? { label: t('a.box'), hold: HOLD.box, run: () => installBox(p) } : W('need.box');
      return null;
    }
    case 'route': {
      const c = tg.c;
      if (!c.marked) return h === 'marker' ? { label: t('a.markRoute', { c: t('circ.' + c.def.key) }), hold: HOLD.markRoute, sound: 'marker', progress: (p) => c.vis.mark.reveal(p), cancel: () => c.vis.mark.reveal(0), run: () => { c.marked = true; c.vis.mark.reveal(1); c.vis.guide.parts.forEach(q => q.pivot.visible = false); ok(t('ok.route')); sfx.click(); refresh(); } } : W('need.marker');
      if (!c.chased) return h === 'chaser' ? { label: t('a.chase'), hold: HOLD.cutRoute, sound: 'chaser', dust: true, progress: (p) => { c.vis.chase.reveal(p); dustAt = c.vis.chase.pointAt(p); dustWall = dustAt.wall; }, cancel: () => { if (!c.chased) c.vis.chase.reveal(0); }, run: () => { c.chased = true; c.vis.chase.reveal(1); ok(t('ok.chase')); refresh(); } } : W('need.chaser');
      if (!c.conduit) {
        if (!h.startsWith('conduit')) return W('need.conduit'); const len = c.segs.reduce((a, s) => a + Math.hypot(s.u1 - s.u0, s.v1 - s.v0), 0);
        return { label: t('a.conduit'), hold: HOLD.conduit, sound: 'screwloop', progress: (p) => c.vis.conduit.reveal(p), cancel: () => { if (!c.conduit) c.vis.conduit.reveal(0); }, run: () => { if ((G.cond + len) > have('conduit') * CONDUIT_COIL) { c.vis.conduit.reveal(0); return err(t('err.noConduit')); } G.cond += len; c.conduit = true; c.vis.conduit.reveal(1); ok(t('ok.conduit')); sfx.snap(); refresh(); } };
      }
      if (!c.pulled) {
        if (!/^cable/.test(h)) return W('need.cable'); const sec = cableSec(h);
        return { label: t('a.cable', { s: sec }), hold: HOLD.cable, sound: 'screwloop', run: () => pullCable(c, sec) };
      }
      return null;
    }
    case 'stub': {
      const p = tg.p;
      if (!p.stripped) return h === 'stripper' ? { label: t('a.strip'), hold: HOLD.strip, run: () => stripStub(p) } : W('need.stripper');
      if (!p.wired) { if (h !== 'screwdriver') return W('need.screwdriver'); return { label: t('a.connect'), hold: HOLD.connect, sound: 'screw', run: () => connectPoint(p) }; }
      return null;
    }
    case 'hang': return { label: t('a.mount'), hold: HOLD.mount, run: () => mountPoint(tg.p) };
    case 'mounted': return mountedAction(tg.p);
    case 'term': return termAction(tg);
    case 'dev': return devAction(tg);
    case 'rcdtest': return G.wired ? { label: t('a.test'), hold: 0, run: pressTest } : W('w.wireFirst');
  }
  return null;
}
let dustAt = null, dustWall = null;
function previewPanelMark(p) { if (!P.markObj) { const w = encW() + 0.012, h = 0.212, g = new THREE.Group(), m = markMat(); for (const [pw, ph, x, y] of [[w, 0.006, 0, h / 2], [w, 0.006, 0, -h / 2], [0.006, h, w / 2, 0], [0.006, h, -w / 2, 0]]) g.add(mesh(new THREE.PlaneGeometry(pw, ph), m, x, y, 0, false)); g.position.set(job.panel.u, job.panel.v, 0.0018); wg(job.panel.wall).add(g); P.markObj = g; } P.markObj.visible = true; P.markObj.scale.set(Math.max(0.05, p), Math.max(0.05, p), 1); }
const encW = () => encSize(P.mods || G.encMods || minEnc()).w;
function markPanel() { P.mods = G.encMods; previewPanelMark(1); P.markObj.scale.set(1, 1, 1); P.marked = true; P.ring.visible = false; ok(t('ok.markPanel')); sfx.click(); refresh(); }
function cutPanel() {
  const w = encSize(P.mods).w + 0.012, h = 0.212; P.hole = room.walls[job.panel.wall].addHole(job.panel.u - w / 2, job.panel.v - h / 2, w, h, 0.06); P.holeDone = true; if (P.markObj) P.markObj.visible = false;
  dust(room.toWorld(job.panel.wall, job.panel.u, job.panel.v, 0.05), 24); ok(t('ok.cutPanel')); sfx.bump(); refresh();
}
function installEnc() {
  const id = G.held; if (ENC[id] !== P.mods) return err(t('err.encMismatch'));
  const enc = makeEnclosure(P.mods); enc.position.set(job.panel.u, job.panel.v, 0); wg(job.panel.wall).add(enc); P.enc = enc; P.encInstalled = true; P.slots = Array(P.mods).fill(null);
  consume(id); buildSupply(); ok(t('ok.enc')); sfx.snap(); refresh();
}
function consume(id) { G.inv[id]--; if (G.inv[id] <= 0) { delete G.inv[id]; if (G.held === id) { selectTool('hand'); } } }
function markPoint(p) { p.marked = true; p.markObj = xMark(room, p.def.wall, p.def.u, p.def.v, 0.09); p.ring.visible = false; sfx.click(); refresh(); }
function cutPoint(p) { p.hole = room.walls[p.def.wall].addHole(p.def.u - 0.0375, p.def.v - 0.0375, 0.075, 0.075, 0.06); p.markObj && (p.markObj.visible = false); dust(room.toWorld(p.def.wall, p.def.u, p.def.v, 0.05), 16); sfx.bump(); ok(t('ok.cutPt')); refresh(); }
function installBox(p) { const b = makeFlushBox(); b.position.set(p.def.u, p.def.v, 0); wg(p.def.wall).add(b); p.boxMesh = b; p.boxed = true; consume('box'); sfx.snap(); refresh(); }

// ---- shchit ichi ----
const slotX = (k) => P.enc.userData.x0 + (k + 0.5) * MODW, devZ = () => P.enc.userData.railZ + 0.002 + DD / 2;
function buildSupply() { // shiftdan kelgan 3 tomirli kabel
  const g = new THREE.Group(), h = P.enc.userData.h, x = -0.082;
  g.add(mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0xe9e7e1, roughness: 0.5 }), x, h / 2 - 0.02, -0.027));
  const ends = {}; for (const [role, dx, dz] of [['L', -0.006, -0.03], ['N', 0.0, -0.024], ['PE', 0.006, -0.03]]) { const w = tubeWire([new THREE.Vector3(x, h / 2 - 0.04, -0.027), new THREE.Vector3(x + dx, h / 2 - 0.05, dz), new THREE.Vector3(x + dx * 1.3, h / 2 - 0.066, dz)], roleHex(role), 6, role === 'PE'); g.add(w); ends[role] = { w, p: new THREE.Vector3(x, h / 2 - 0.036, -0.027) }; }
  P.enc.add(g); P.supply = { g, ends, x };
}
function slotInfo(hit, w) {
  const lp = P.enc.worldToLocal(hit.point.clone()), kf = (lp.x - P.enc.userData.x0) / MODW; let s = Math.round(kf - w / 2); s = Math.max(0, Math.min(P.mods - w, s));
  let free = true; for (let i = s; i < s + w; i++) if (P.slots[i]) free = false; return { s, free };
}
const modsOf = (id) => id.startsWith('rcd') ? 2 : id === 'bars' ? 3 : 1;
function ghostFor(id) {
  if (P.ghostId === id && P.ghost) return P.ghost; if (P.ghost) P.enc.remove(P.ghost);
  const g = id.startsWith('rcd') ? makeRCD(+id.slice(3)) : id.startsWith('mcb') ? makeMCB(+id.slice(3)) : makeBar(P.barsPlaced === 0 ? 'N' : 'PE'); g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.5; o.castShadow = false; } });
  P.enc.add(g); P.ghost = g; P.ghostId = id + (id === 'bars' ? P.barsPlaced : ''); return g;
}
function railAction(h, hit) {
  const w = modsOf(h), si = slotInfo(hit, w), g = ghostFor(h); const bar = h === 'bars'; g.visible = true;
  g.position.set(P.enc.userData.x0 + (si.s + w / 2) * MODW, 0, bar ? P.enc.userData.railZ + 0.002 + 0.015 : devZ()); P.ghost.userData.free = si.free; g.traverse(o => { if (o.isMesh && o.material.color && !o.userData.keep) { } });
  if (!si.free) return { warn: true, label: t('w.slotBusy') };
  if (h.startsWith('rcd') && P.rcd) return { warn: true, label: t('w.oneRcd') };
  return { label: t('a.place', { n: t(bar ? (P.barsPlaced === 0 ? 'bar.N' : 'bar.PE') : 'item.' + h) }), hold: HOLD.dev, run: () => placeDev(h, si.s) };
}
function placeDev(h, s) {
  const bar = h === 'bars'; let d;
  if (h.startsWith('rcd')) d = makeRCD(+h.slice(3)); else if (h.startsWith('mcb')) d = makeMCB(+h.slice(3)); else d = makeBar(P.barsPlaced === 0 ? 'N' : 'PE');
  const w = modsOf(h); const x = P.enc.userData.x0 + (s + w / 2) * MODW, z = bar ? P.enc.userData.railZ + 0.002 + 0.015 : devZ();
  d.position.set(x, 0, z + 0.05); P.enc.add(d); for (let i = s; i < s + w; i++) P.slots[i] = d; d.userData.s = s; d.userData.w = w; P.devs.push(d);
  const to = z, t0 = performance.now(); anim(0.22, k => d.position.z = to + 0.05 * (1 - k)); sfx.snap();
  if (bar) { const kind = P.barsPlaced === 0 ? 'N' : 'PE'; P.bars[kind] = d; d.userData.used = new Set(); P.barsPlaced++; if (P.barsPlaced === 2) consume('bars'); }
  else { consume(h); if (d.userData.kind === 'rcd') P.rcd = d; }
  addTgt(d, { kind: 'dev', d }); makeTerms(d); if (P.ghost) { P.ghost.visible = false; P.ghostId = null; } refresh();
}
function termWorldLocal(d, key) { // enc-local anchor
  const u = d.userData; if (u.kind === 'bar') return null; const tt = key === 'top' ? u.terms.top : key === 'bot' ? u.terms.bot : u.terms[key]; return new THREE.Vector3(d.position.x + tt.position.x, d.position.y + tt.position.y, d.position.z + tt.position.z + 0.0092);
}
function makeTerms(d) {
  const u = d.userData, add = (pos, info) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(pos); P.enc.add(m); addTgt(m, { kind: 'term', ...info }); P.termTg.push(m); d.userData.tm = (d.userData.tm || []).concat(m); };
  if (u.kind === 'rcd') for (const k of ['tl', 'tr', 'bl', 'br']) add(termWorldLocal(d, k), { dev: d, which: k });
  else if (u.kind === 'mcb') add(termWorldLocal(d, 'top'), { dev: d, which: 'top' });
  else if (u.kind === 'nbar' || u.kind === 'pebar') u.pos.forEach((v, i) => add(new THREE.Vector3(d.position.x + v.x, d.position.y, d.position.z + v.z), { dev: d, which: 'bar', idx: i }));
}
function combAction() {
  if (!P.rcd) return { warn: true, label: t('w.rcdFirst') }; const m = P.devs.filter(d => d.userData.kind === 'mcb'); if (m.length < nc()) return { warn: true, label: t('w.mcbFirst') };
  const ss = m.map(d => d.userData.s).sort((a, b) => a - b); if (ss[ss.length - 1] - ss[0] !== ss.length - 1) return { warn: true, label: t('w.combGap') }; if (P.comb) return null;
  return { label: t('a.comb'), hold: 0.8, run: () => { const x0 = slotX(ss[0]) - 0.006, x1 = slotX(ss[ss.length - 1]) + 0.006, z = devZ() + DD / 2 - 0.0035, y = -DH / 2 + 0.0105; const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(x1 - x0, 0.0055, 0.0035), M.copper, (x0 + x1) / 2, y, z)); for (const s of ss) g.add(mesh(new THREE.BoxGeometry(0.009, 0.014, 0.003), M.copper, slotX(s), y + 0.0045, z - 0.001)); P.enc.add(g); P.comb = { g, x0, x1, y, z }; consume('comb'); sfx.snap(); ok(t('ok.comb')); refresh(); } };
}
function devAction(tg) {
  const d = tg.d, u = d.userData, h = G.held;
  if (G.wired) { // sinov bosqichi: dastakni bosish
    if (u.kind === 'rcd' || u.kind === 'mcb') return { label: u.on ? t('a.off') : t('a.on'), hold: 0, run: () => toggleDev(d) }; return null;
  }
  if (h === 'hand' && !d.userData.locked) return { label: t('a.remove'), hold: HOLD.remove, run: () => removeDev(d) };
  return null;
}
function removeDev(d) {
  const u = d.userData; if (u.locked) return err(t('w.locked')); P.enc.remove(d); for (let i = 0; i < P.slots.length; i++) if (P.slots[i] === d) P.slots[i] = null; P.devs = P.devs.filter(x => x !== d); dropTgt(d); (u.tm || []).forEach(m => { P.enc.remove(m); dropTgt(m); });
  if (u.kind === 'rcd') { P.rcd = null; G.inv['rcd' + u.rating] = have('rcd' + u.rating) + 1; } else if (u.kind === 'mcb') G.inv['mcb' + u.rating] = have('mcb' + u.rating) + 1; else { G.inv.bars = 1; P.bars[u.kind === 'nbar' ? 'N' : 'PE'] = null; P.barsPlaced--; if (P.barsPlaced < 0) P.barsPlaced = 0; }
  sfx.place(); refresh();
}
// ---- ulanishlar ----
const connIds = () => ['s-L', 's-N', 's-PE', 'comb', 'nout'].concat(circuits.flatMap(c => ['L' + c.idx, 'N' + c.idx, 'PE' + c.idx]));
const connDone = (id) => P.done.has(id);
function termAction(tg) {
  const h = G.held; const W = (k, p) => ({ warn: true, label: t(k, p) }); if (h !== 'screwdriver') return W('need.screwdriver');
  const r = resolveTerm(tg); if (r.err) return { warn: true, label: r.err, err: r.err }; return { label: t('a.screw'), hold: HOLD.term, sound: 'screw', run: () => doTerm(tg, r) };
}
function pendCircuit(pred) { return circuits.find(pred); }
function resolveTerm(tg) {
  const d = tg.dev, u = d.userData;
  if (u.kind === 'rcd') {
    if (tg.which === 'tl') return connDone('s-L') ? { err: t('w.done') } : { id: 's-L' }; if (tg.which === 'tr') return connDone('s-N') ? { err: t('w.done') } : { id: 's-N' };
    if (tg.which === 'bl') { if (connDone('comb')) return { err: t('w.done') }; if (!P.comb) return { err: t('w.needComb') }; return { id: 'comb' }; }
    if (tg.which === 'br') { if (connDone('nout')) return { err: t('w.done') }; if (!P.bars.N) return { err: t('w.needN') }; return { id: 'nout' }; }
  }
  if (u.kind === 'mcb') {
    if (u.locked) return { err: t('w.done') }; const cand = circuits.filter(c => c.pulled && !connDone('L' + c.idx)); if (!cand.length) return { err: circuits.some(c => !c.pulled) ? t('w.pullFirst') : t('w.nothing') };
    const exact = cand.find(c => c.def.rating === u.rating); if (exact) return { id: 'L' + exact.idx, c: exact };
    const c = cand[0], a = MCB_SEC[u.rating]; return { err: a > c.def.sec ? t('w.burn', { r: u.rating, s: c.def.sec, c: t('circ.' + c.def.key) }) : t('w.small', { r: u.rating, c: t('circ.' + c.def.key), a: amps(c).toFixed(0) }), count: true };
  }
  if (tg.which === 'bar') {
    const used = u.used; if (used.has(tg.idx)) return { err: t('w.used') }; const bn = u.kind === 'nbar';
    if (bn) { const c = pendCircuit(c => c.pulled && !connDone('N' + c.idx)); if (!c) return { err: circuits.some(c => !c.pulled) ? t('w.pullFirst') : t('w.nothing') }; return { id: 'N' + c.idx, c }; }
    if (!connDone('s-PE')) return { id: 's-PE' }; const c = pendCircuit(c => c.pulled && !connDone('PE' + c.idx)); if (!c) return { err: circuits.some(c => !c.pulled) ? t('w.pullFirst') : t('w.nothing') }; return { id: 'PE' + c.idx, c };
  }
  return { err: t('w.nothing') };
}
function entryPos(c) { return new THREE.Vector3(c.entryDx, P.enc.userData.h / 2 - 0.036, -0.027); }
function barTerm(bar, idx) { return new THREE.Vector3(bar.position.x + bar.userData.pos[idx].x, bar.position.y, bar.position.z + bar.userData.pos[idx].z); }
function drawWire(pts, role, sec) { const w = tubeWire(pts, roleHex(role), sec, role === 'PE'); P.enc.add(w); P.wires.push(w); return w; }
function doTerm(tg, r) {
  const d = tg.dev, u = d.userData, id = r.id, c = r.c, hlp = (a, b, y) => [a, a.clone().add(new THREE.Vector3(0, 0.012, 0.004)), new THREE.Vector3((a.x + b.x) / 2, y, -0.012), b.clone().add(new THREE.Vector3(0, 0.012, 0.004)), b];
  let pts, role, sec;
  if (id === 's-L') { const a = P.supply.ends.L.p, b = termWorldLocal(d, 'tl'); role = 'L'; sec = 6; pts = [a, new THREE.Vector3(a.x, a.y - 0.012, -0.02), new THREE.Vector3(b.x - 0.002, b.y + 0.018, -0.016), b]; P.supply.ends.L.w.visible = false; }
  else if (id === 's-N') { const a = P.supply.ends.N.p, b = termWorldLocal(d, 'tr'); role = 'N'; sec = 6; pts = [a, new THREE.Vector3(a.x + 0.01, a.y - 0.02, -0.022), new THREE.Vector3(b.x + 0.002, b.y + 0.02, -0.014), b]; P.supply.ends.N.w.visible = false; }
  else if (id === 's-PE') { const a = P.supply.ends.PE.p, bar = P.bars.PE, b = barTerm(bar, tg.idx).add(new THREE.Vector3(0, 0.0, 0.003)); role = 'PE'; sec = 6; pts = [a, new THREE.Vector3(a.x + 0.006, 0.075, -0.034), new THREE.Vector3(b.x, 0.056, -0.03), b]; P.supply.ends.PE.w.visible = false; bar.userData.used.add(tg.idx); }
  else if (id === 'comb') { const a = termWorldLocal(d, 'bl'), b = new THREE.Vector3(P.comb.x0 > a.x ? P.comb.x0 : P.comb.x1, P.comb.y + 0.003, P.comb.z + 0.002); role = 'L'; sec = 4; pts = [a, new THREE.Vector3(a.x + (b.x - a.x) * 0.3, a.y - 0.016, a.z + 0.003), new THREE.Vector3(a.x + (b.x - a.x) * 0.7, b.y - 0.016, b.z + 0.003), b]; }
  else if (id === 'nout') { const a = termWorldLocal(d, 'br'), bar = P.bars.N; let idx = 0; while (bar.userData.used.has(idx)) idx++; const b = barTerm(bar, idx).add(new THREE.Vector3(0, 0, 0.003)); bar.userData.used.add(idx); role = 'N'; sec = 6; pts = [a, new THREE.Vector3(a.x, -0.058, -0.018), new THREE.Vector3((a.x + b.x) / 2, -0.06, -0.02), new THREE.Vector3(b.x, -0.04, -0.02), b]; }
  else if (id[0] === 'L') { const a = entryPos(c), b = termWorldLocal(d, 'top'); role = 'L'; sec = c.def.sec; pts = [a, new THREE.Vector3(a.x, a.y - 0.016, -0.026), new THREE.Vector3((a.x + b.x) / 2, Math.max(b.y + 0.016, a.y - 0.02), -0.022), new THREE.Vector3(b.x, b.y + 0.016, -0.012), b]; u.locked = true; c.mcb = d; c.conn.L = true; }
  else if (id[0] === 'N') { const bar = P.bars.N, a = entryPos(c), b = barTerm(bar, tg.idx).add(new THREE.Vector3(0, 0.002, 0.003)); role = 'N'; sec = c.def.sec; pts = [a, new THREE.Vector3(a.x, a.y - 0.014, -0.03), new THREE.Vector3((a.x + b.x) / 2, 0.055 - c.idx * 0.004, -0.032), new THREE.Vector3(b.x, 0.03, -0.02), b]; bar.userData.used.add(tg.idx); c.conn.N = true; }
  else { const bar = P.bars.PE, a = entryPos(c), b = barTerm(bar, tg.idx).add(new THREE.Vector3(0, 0.002, 0.003)); role = 'PE'; sec = c.def.sec; pts = [a, new THREE.Vector3(a.x + 0.004, a.y - 0.018, -0.03), new THREE.Vector3((a.x + b.x) / 2, 0.062 - c.idx * 0.004, -0.034), new THREE.Vector3(b.x, 0.032, -0.022), b]; bar.userData.used.add(tg.idx); c.conn.PE = true; }
  drawWire(pts, role, sec); P.done.add(id); if (c) c.stubGroupHide && c.stubGroupHide(id[0]); if (id[0] === 'L' && c) { /* qolgan tomirlar uchun */ } sfx.screw(); refresh();
}

// ---- kabel tortish va nuqtalar ----
function pullCable(c, sec) {
  if (!P.encInstalled) return err(t('w.encFirst2')); if (c.pts.some(p => !p.boxed)) return err(t('w.boxesFirst'));
  if (sec !== c.def.sec) { return err(sec < c.def.sec ? t('err.cableThin', { s: sec, a: c.def.rating, c: t('circ.' + c.def.key) }) : t('err.cableThick', { s: sec, a: c.def.rating })); }
  const key = String(sec), need = c.len; if ((G.used[key] || 0) + need > have('cable' + key.replace('.', '_')) * CABLE_COIL) return err(t('err.noCable'));
  G.used[key] = (G.used[key] || 0) + need; c.pulled = true;
  c.pts.forEach(p => { const s = makeStub(sec); s.position.set(p.def.u, p.def.v, -0.012); wg(p.def.wall).add(s); p.stub = s; const hit = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.15), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, 0, 0.07); s.add(hit); addTgt(hit, { kind: 'stub', p }); });
  // shchitdagi kirish
  const g = new THREE.Group(), x = c.entryDx, h = P.enc.userData.h; g.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.036, 12), new THREE.MeshStandardMaterial({ color: 0xe9e7e1, roughness: 0.5 }), x, h / 2 - 0.018, -0.027));
  const dang = []; for (const [role, dx] of [['L', -0.005], ['N', 0.0], ['PE', 0.005]]) { const w = tubeWire([new THREE.Vector3(x, h / 2 - 0.034, -0.027), new THREE.Vector3(x + dx, h / 2 - 0.042, -0.027), new THREE.Vector3(x + dx * 1.2, h / 2 - 0.052, -0.027)], roleHex(role), sec, role === 'PE'); g.add(w); dang.push(w); }
  P.enc.add(g); c.entryG = g; c.dang = dang; ok(t('ok.cable')); sfx.snap(); refresh();
}
function stripStub(p) { p.stub.userData.strip(); p.stripped = true; sfx.click(); refresh(); }
function connectPoint(p) {
  const ty = p.def.type; if (have(ty) < 1) return err(t('err.noDevice', { d: t('item.' + ty) }));
  consume(ty); const d = ty === 'socket' ? makeSocket() : ty === 'switch' ? makeSwitch() : makeLamp(); d.position.set(p.def.u, p.def.v, 0.11); d.rotation.set(0.0, 0.0, 0.1); wg(p.def.wall).add(d); p.dev = d; p.wired = true;
  p.stub.visible = true; p.stub.userData.sheath.scale.z = 0.5; dropTgt(p.stub.children.find(c => c.userData.tgt)); addTgt(d, { kind: 'hang', p }); sfx.screw(); refresh();
}
function mountPoint(p) {
  const d = p.dev; dropTgt(d); const z0 = d.position.z; anim(0.28, k => { d.position.z = z0 * (1 - k); d.rotation.z = 0.1 * (1 - k); }, () => { p.stub.visible = false; });
  p.mounted = true; addTgt(d, { kind: 'mounted', p }); sfx.snap(); ok(t('ok.mount')); refresh();
}
function mountedAction(p) {
  const h = G.held, ty = p.def.type; if (!G.wired || !G.fixDone) return null; if (ty === 'switch') return { label: p.sw ? t('a.swOff') : t('a.swOn'), hold: 0, run: () => toggleSwitch(p) };
  if (ty === 'socket') { if (h !== 'meter') return { warn: true, label: t('need.meter') }; return { label: t('a.measure'), hold: HOLD.measure, sound: 'beepmeter', run: () => measure(p) }; }
  return null;
}
// ---- sinov ----
const circuitLive = (c) => P.rcd && P.rcd.userData.on && c.mcb && c.mcb.userData.on;
function toggleDev(d) {
  const u = d.userData; if (!u.on) { u.setOn(true); sfx.click(); } else { u.setOn(false); sfx.click(); } checkTests(); refresh();
}
function pressTest() { const d = P.rcd; if (!d.userData.on) return err(t('w.rcdOff')); const b = d.userData.test, z = b.position.z; anim(0.2, k => b.position.z = z - 0.002 * Math.sin(k * Math.PI)); sfx.click(); setTimeout(() => { d.userData.setOn(false); sfx.bump(); sfx.warn(); UI.toast(t('ok.test'), 'warn', 5000); G.T.tripped = true; refresh(); }, 220); }
function toggleSwitch(p) { p.sw = !p.sw; p.dev.userData.setOn(p.sw); sfx.click(); lampsUpdate(); if (p.sw && circuitLive(p.c)) G.T.lamps = true; refresh(); }
function lampsUpdate() { points.filter(q => q.def.type === 'lamp' && q.mounted).forEach(q => { const sw = q.c.pts.find(z => z.def.type === 'switch'); q.dev.userData.setOn(circuitLive(q.c) && (!sw || sw.sw)); }); }
function measure(p) { const live = circuitLive(p.c), v = live ? (229.2 + rnd() * 2).toFixed(1) : '0.0'; vm.draw && vm.draw(v); if (live) G.T.meas.add(p.def.id); UI.toast(t(live ? 'ok.measure' : 'w.measure0', { v, id: p.def.id }), live ? 'ok' : 'warn', 3000); sfx.beep && sfx.beep(live ? 1400 : 500, 0.12); refresh(); }
function checkTests() {
  const allOn = P.rcd && P.rcd.userData.on && circuits.every(c => c.mcb && c.mcb.userData.on); if (allOn) G.T.power = true; lampsUpdate();
}

// ---------- vazifalar paneli ----------
function allDone(list, f) { return list.length > 0 && list.every(f); }
const PH = {
  plan: () => G.planSeen || Object.keys(G.inv).length > 0, shop: () => (G.shopOK = G.shopOK || bomCheck().ok),
  mark: () => P.marked && points.every(p => p.marked) && circuits.every(c => c.marked),
  cut: () => P.holeDone && points.every(p => p.hole) && circuits.every(c => c.chased),
  install: () => circuits.every(c => c.conduit) && points.every(p => p.boxed) && P.encInstalled,
  panel: () => !!P.rcd && P.devs.filter(d => d.userData.kind === 'mcb').length >= nc() && P.barsPlaced === 2 && !!P.comb,
  cable: () => circuits.every(c => c.pulled), wire: () => connIds().every(connDone), fix: () => points.every(p => p.mounted),
  test: () => G.T.power && points.filter(p => p.def.type === 'socket').every(p => G.T.meas.has(p.def.id)) && G.T.lamps && G.T.tripped && P.rcd.userData.on
};
const curPhase = () => PHASES.find(ph => !PH[ph]()) || 'done';
function taskList(ph) {
  const n = (a, b) => `${a}/${b}`, c = (list, f) => list.filter(f).length;
  switch (ph) {
    case 'plan': return [{ text: t('tk.plan'), done: G.planSeen }];
    case 'shop': { const b = bomCheck(); return [{ text: t('tk.shop'), done: b.ok }, { text: t('tk.money', { m: G.money }), done: false, plain: true }]; }
    case 'mark': return [{ text: t('tk.markPanel'), done: P.marked }, { text: t('tk.markPts'), done: points.every(p => p.marked), count: n(c(points, p => p.marked), points.length) }, { text: t('tk.markRoutes'), done: circuits.every(x => x.marked), count: n(c(circuits, x => x.marked), nc()) }];
    case 'cut': return [{ text: t('tk.cutPanel'), done: P.holeDone }, { text: t('tk.cutPts'), done: points.every(p => p.hole), count: n(c(points, p => p.hole), points.length) }, { text: t('tk.chase'), done: circuits.every(x => x.chased), count: n(c(circuits, x => x.chased), nc()) }];
    case 'install': return [{ text: t('tk.conduit'), done: circuits.every(x => x.conduit), count: n(c(circuits, x => x.conduit), nc()) }, { text: t('tk.boxes'), done: points.every(p => p.boxed), count: n(c(points, p => p.boxed), points.length) }, { text: t('tk.enc'), done: P.encInstalled }];
    case 'panel': return [{ text: t('tk.rcd'), done: !!P.rcd }, { text: t('tk.mcb'), done: P.devs.filter(d => d.userData.kind === 'mcb').length >= nc(), count: n(P.devs.filter(d => d.userData.kind === 'mcb').length, nc()) }, { text: t('tk.bars'), done: P.barsPlaced === 2, count: n(P.barsPlaced, 2) }, { text: t('tk.comb'), done: !!P.comb }];
    case 'cable': return circuits.map(x => ({ text: t('tk.cable', { c: t('circ.' + x.def.key) }), done: x.pulled }));
    case 'wire': { const ids = connIds(); return [{ text: t('tk.wire'), done: ids.every(connDone), count: n(ids.filter(connDone).length, ids.length) }]; }
    case 'fix': return [{ text: t('tk.strip'), done: points.every(p => p.stripped), count: n(c(points, p => p.stripped), points.length) }, { text: t('tk.connect'), done: points.every(p => p.wired), count: n(c(points, p => p.wired), points.length) }, { text: t('tk.mount'), done: points.every(p => p.mounted), count: n(c(points, p => p.mounted), points.length) }];
    case 'test': { const so = points.filter(p => p.def.type === 'socket'); return [{ text: t('tk.power'), done: G.T.power }, { text: t('tk.meas'), done: so.every(p => G.T.meas.has(p.def.id)), count: n(so.filter(p => G.T.meas.has(p.def.id)).length, so.length) }, { text: t('tk.lamps'), done: G.T.lamps }, { text: t('tk.rcdTest'), done: G.T.tripped && P.rcd.userData.on }]; }
  }
  return [];
}
function refresh(first) {
  if (!G) return; shadowDirty = 3; const ph = curPhase(); G.wired = PH.wire(); G.fixDone = PH.fix(); circuits.forEach(c => { if (c.entryG) { } });
  if (ph === 'done') return finish();
  const tasks = taskList(ph); let now = tasks.findIndex(x => !x.done); tasks.forEach((x, i) => x.now = i === now);
  const idx = PHASES.indexOf(ph), total = PHASES.length; let part = tasks.length ? tasks.filter(x => x.done).length / tasks.length : 0;
  UI.setObjective({ title: t('ph.' + ph), step: `${idx + 1} / ${total}`, hint: t('hint.' + ph), tasks: tasks.map(x => ({ ...x })), progress: (idx + part) / total });
  UI.setHotbar(buildSlots(), selIndex(), pickSlot); UI.setTitle(t('job.' + job.id));
  guidesRefresh(ph);
  if (G.wired) { lampsUpdate(); }
  if (P.rcd && !P.rcdTestTg && G.wired) { P.rcdTestTg = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); const b = P.rcd.userData.test; P.rcdTestTg.position.set(P.rcd.position.x + b.position.x, b.position.y, P.rcd.position.z + b.position.z + 0.004); P.enc.add(P.rcdTestTg); addTgt(P.rcdTestTg, { kind: 'rcdtest' }); }
}
function guidesRefresh(ph) {
  if (G.benchRing) G.benchRing.visible = ph === 'shop' || ph === 'plan';
  circuits.forEach(c => { const on = !c.marked && (ph === 'mark' || ph === 'plan' || ph === 'shop'); c.vis.guide.parts.forEach(p => p.pivot.visible = on); });
  P.ring.visible = !P.marked && (ph === 'mark' || ph === 'plan' || ph === 'shop'); points.forEach(p => p.ring.visible = !p.marked && (ph === 'mark' || ph === 'plan' || ph === 'shop'));
  if (P.ghost && !(P.encInstalled && /^(rcd|mcb|bars)/.test(G.held))) P.ghost.visible = false;
}

// ---------- tugash ----------
function finish() {
  if (G.done) return; G.done = true; const secs = Math.round((performance.now() - G.t0) / 1000), tm = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  const over = Math.max(0, G.spent - G.minCost), score = Math.max(20, Math.round(100 - Math.min(45, G.errors * 4) - Math.min(20, over / G.minCost * 40)));
  const stars = score >= 90 ? 3 : score >= 70 ? 2 : 1, best = JSON.parse(localStorage.getItem('elec.best') || '{}'); if (!best[job.id] || best[job.id] < score) best[job.id] = score; localStorage.setItem('elec.best', JSON.stringify(best));
  sfx.success(); setModal(true);
  UI.showDone({ stars, score, time: tm, errors: G.errors, spent: G.spent, left: G.money, note: t('done.note'), again: () => { startJob(jobIdx); setModal(false); }, next: () => { startJob(jobIdx + 1); setModal(false); }, menu: () => { UI.hideDone(); openMenu(); }, hasNext: jobIdx < JOBS.length - 1 });
}

// ---------- o'yinchi va kiritish ----------
function resetInput() { keys.clear(); useDown = false; joy = { x: 0, y: 0 }; }
function setModal(m) { modal = m; if (m) { resetInput(); loopStopAll(); if (document.pointerLockElement) document.exitPointerLock(); UI.setPrompt(''); UI.setRing(0); } }
function openShop() { setModal(true); UI.openShop(shopState()); }
function openMenu() { setModal(true); UI.showMenu(JOBS, JSON.parse(localStorage.getItem('elec.best') || '{}'), (i) => { startJob(i); setModal(false); }, !!started && !G.done, () => setModal(false)); }
function openPlan() { setModal(true); const cols = CIRC_COL; UI.openPlan(drawPlan, planInfo()); }
function planInfo() {
  const { el } = UI; const rows = circuits.map(c => el('tr', {}, el('td', {}, el('i', { class: 'dot', style: `background:${CIRC_COL[c.idx]}` }), t('circ.' + c.def.key)), el('td', {}, LOAD[c.def.key].toFixed(1) + ' ' + t('kw')), el('td', {}, amps(c).toFixed(1) + ' A'), el('td', {}, c.pts.length), el('td', {}, '≈' + Math.round(c.len) + ' m')));
  const cheat = [['6 A', '1.5'], ['10 A', '1.5'], ['16 A', '2.5'], ['20 A', '4'], ['32 A', '6']].map(r => el('td', {}, el('b', {}, r[0]), el('small', {}, r[1] + ' mm²')));
  return [el('h3', {}, t('plan.circuits')), el('table', { class: 'tbl' }, el('thead', {}, el('tr', {}, ...['plan.c', 'plan.p', 'plan.i', 'plan.n', 'plan.l'].map(k => el('th', {}, t(k))))), el('tbody', {}, ...rows)), el('h3', {}, t('plan.cheat')), el('table', { class: 'cheat' }, el('tr', {}, ...cheat)), el('p', { class: 'note' }, t('plan.rcdNote', { a: job.rcd })), el('p', { class: 'note' }, t('plan.rule'))];
}
function drawPlan(ctx, W, H) {
  const pad = 40, sx = (W - pad * 2) / job.W, sy = (H - pad * 2) / job.D, s = Math.min(sx, sy), ox = (W - job.W * s) / 2, oy = (H - job.D * s) / 2;
  ctx.fillStyle = '#f5f1e8'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#d7d1c3'; ctx.lineWidth = 1; for (let x = 0; x <= job.W; x += 0.5) { ctx.beginPath(); ctx.moveTo(ox + x * s, oy); ctx.lineTo(ox + x * s, oy + job.D * s); ctx.stroke(); } for (let z = 0; z <= job.D; z += 0.5) { ctx.beginPath(); ctx.moveTo(ox, oy + z * s); ctx.lineTo(ox + job.W * s, oy + z * s); ctx.stroke(); }
  ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 6; ctx.strokeRect(ox, oy, job.W * s, job.D * s);
  const wp = (wall, u) => { const o = { N: [u, 0], E: [job.W, u], S: [job.W - u, job.D], W: [0, job.D - u] }[wall]; return [ox + o[0] * s, oy + o[1] * s]; };
  const wd = job.window, a = wp(wd.wall, wd.u), b = wp(wd.wall, wd.u + wd.w); ctx.strokeStyle = '#4aa3e8'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
  const pp = wp(job.panel.wall, job.panel.u);
  circuits.forEach(c => { ctx.strokeStyle = CIRC_COL[c.idx]; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); c.pts.forEach(p => { const q = wp(p.def.wall, p.def.u); ctx.beginPath(); ctx.moveTo(pp[0] + (c.idx - 2) * 5, pp[1] + 14); ctx.lineTo(q[0], q[1]); ctx.stroke(); }); ctx.setLineDash([]); });
  const sym = (p, col) => { const q = wp(p.def.wall, p.def.u); ctx.fillStyle = '#fff'; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(q[0], q[1], 11, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.font = '700 13px Archivo, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText({ socket: '⏚', switch: '/', lamp: '✱' }[p.def.type], q[0], q[1] + 1); ctx.fillStyle = '#222'; ctx.font = '600 11px Archivo, Arial'; ctx.fillText(p.def.id, q[0], q[1] + 24); };
  circuits.forEach(c => c.pts.forEach(p => sym(p, CIRC_COL[c.idx])));
  ctx.fillStyle = '#e07b00'; ctx.fillRect(pp[0] - 22, pp[1] - 4, 44, 22); ctx.fillStyle = '#fff'; ctx.font = '800 12px Archivo, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t('plan.panel'), pp[0], pp[1] + 7);
  ctx.fillStyle = '#4aa3e8'; const wm = wp(wd.wall, wd.u + wd.w / 2); ctx.font = '700 12px Archivo, Arial'; ctx.fillText(t('plan.window'), wm[0], wm[1] + (wd.wall === 'S' ? -14 : 14));
  ctx.fillStyle = '#555'; ctx.font = '600 13px Archivo, Arial'; ctx.textAlign = 'left'; ctx.fillText(`${job.W} × ${job.D} m   H ${job.H} m`, ox, oy - 14);
}

// ---------- kiritish hodisalari ----------
function bindInput() {
  addEventListener('keydown', e => {
    if (e.repeat) return; if (e.key === 'Escape') { if (UI.shopOpen()) { UI.closeShop(); setModal(false); } else if (UI.planOpen()) { $('#plan').classList.remove('on'); setModal(false); G.planSeen = true; refresh(); } else if (!modal) { openMenu(); } return; }
    if (modal) return; const k = e.key.toLowerCase(); keys.add(k);
    if (/^[1-9]$/.test(k)) pickSlot(+k - 1); else if (k === 'e' || k === 'f') useDown = true; else if (k === 'm' || k === 'p') openPlan(); else if (k === 'b') openShop(); else if (k === 'q') cycle(-1); else if (k === 'r') cycle(1);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  });
  addEventListener('keyup', e => { const k = e.key.toLowerCase(); keys.delete(k); if (k === 'e' || k === 'f') useDown = false; });
  canvas.addEventListener('mousedown', e => { if (modal) return; sfx.init(); if (!UI.isTouch && !locked && e.button === 0) { try { const r = canvas.requestPointerLock && canvas.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch (er) { } } if (e.button === 0) useDown = true; if (e.button === 2) dragLook = { x: e.clientX, y: e.clientY }; });
  addEventListener('mouseup', e => { if (e.button === 0) useDown = false; dragLook = null; });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  let dragLook = null;
  addEventListener('mousemove', e => { if (modal) return; if (locked) { player.yaw -= e.movementX * 0.0024; player.pitch = clamp(player.pitch - e.movementY * 0.0024, -1.45, 1.45); } else if (dragLook) { player.yaw -= (e.clientX - dragLook.x) * 0.004; player.pitch = clamp(player.pitch - (e.clientY - dragLook.y) * 0.004, -1.45, 1.45); dragLook = { x: e.clientX, y: e.clientY }; } });
  document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === canvas; });
  addEventListener('wheel', e => { if (!modal && !e.target.closest('#hotbar')) cycle(e.deltaY > 0 ? 1 : -1); }, { passive: true });
  // sensorli boshqaruv
  const joyEl = $('#joy'), knob = $('#knob'); let jid = null, jc = null, lid = null, lp = null;
  joyEl.addEventListener('pointerdown', e => { jid = e.pointerId; joyEl.setPointerCapture(e.pointerId); const r = joyEl.getBoundingClientRect(); jc = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; moveJoy(e); sfx.init(); });
  const moveJoy = (e) => { let dx = (e.clientX - jc.x) / jc.r, dy = (e.clientY - jc.y) / jc.r; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } joy = { x: dx, y: dy }; knob.style.transform = `translate(${dx * 34}px,${dy * 34}px)`; };
  joyEl.addEventListener('pointermove', e => { if (e.pointerId === jid) moveJoy(e); });
  const endJoy = (e) => { if (e.pointerId === jid) { jid = null; joy = { x: 0, y: 0 }; knob.style.transform = ''; } }; joyEl.addEventListener('pointerup', endJoy); joyEl.addEventListener('pointercancel', endJoy);
  canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || modal) return; lid = e.pointerId; lp = { x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (er) { } sfx.init(); });
  canvas.addEventListener('pointermove', e => { if (e.pointerId !== lid || !lp) return; player.yaw -= (e.clientX - lp.x) * 0.0055; player.pitch = clamp(player.pitch - (e.clientY - lp.y) * 0.0055, -1.45, 1.45); lp = { x: e.clientX, y: e.clientY }; });
  const endLook = (e) => { if (e.pointerId === lid) { lid = null; lp = null; } }; canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', endLook);
  const ub = $('#useBtn'); ub.addEventListener('pointerdown', e => { e.preventDefault(); ub.setPointerCapture(e.pointerId); useDown = true; sfx.init(); }); const eu = () => { useDown = false; }; ub.addEventListener('pointerup', eu); ub.addEventListener('pointercancel', eu);
  addEventListener('blur', () => { resetInput(); loopStopAll(); });
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function cycle(d) { const i = (selIndex() + d + slots.length) % slots.length; pickSlot(i); }

// ---------- animatsiya ----------
const anims = [];
function anim(dur, fn, done) { anims.push({ t: 0, dur, fn, done }); }

// ---------- asosiy tsikl ----------
let last = performance.now(), sndT = 0;
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 1 ? 82 : 72; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);
function movePlayer(dt) {
  const sp = (keys.has('shift') ? 3.4 : 2.1), fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
  let mx = 0, mz = 0; if (keys.has('w') || keys.has('arrowup')) { mx += fx; mz += fz; } if (keys.has('s') || keys.has('arrowdown')) { mx -= fx; mz -= fz; } if (keys.has('d')) { mx += rx; mz += rz; } if (keys.has('a')) { mx -= rx; mz -= rz; }
  if (keys.has('arrowleft')) player.yaw += dt * 1.8; if (keys.has('arrowright')) player.yaw -= dt * 1.8;
  mx += rx * joy.x - fx * joy.y; mz += rz * joy.x - fz * joy.y; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
  player.vx += (mx * sp - player.vx) * Math.min(1, dt * 12); player.vz += (mz * sp - player.vz) * Math.min(1, dt * 12);
  let nx = player.x + player.vx * dt, nz = player.z + player.vz * dt; const R = room.R; nx = clamp(nx, R.x0, R.x1); nz = clamp(nz, R.z0, R.z1);
  for (const c of room.colliders) { const cx = clamp(nx, c.x0, c.x1), cz = clamp(nz, c.z0, c.z1), dx = nx - cx, dz = nz - cz, d = Math.hypot(dx, dz); if (d < PR) { if (d > 1e-5) { nx = cx + dx / d * PR; nz = cz + dz / d * PR; } else { nx = c.x0 - PR; } } }
  player.x = nx; player.z = nz; player.moving = Math.hypot(player.vx, player.vz) > 0.25;
}
let lastKey = '';
function updateAim(dt) {
  camera.getWorldDirection(camDir); ray.setFromCamera(new THREE.Vector2(0, 0), camera); const hits = ray.intersectObjects(G.tgts, true); let act = null, hitObj = null, shown = false;
  if (P.ghost) P.ghost.visible = false;
  for (const h of hits) { const tg = tgtOf(h.object); if (!tg) continue; const a = actionFor(tg, h); if (a) { act = a; hitObj = h; act.tg = tg; act.key = tg.kind + ':' + (tg.p ? tg.p.def.id : tg.c ? tg.c.idx : tg.d ? tg.d.id : tg.which || '') + (tg.dev ? '@' + tg.dev.userData.s : '') + ':' + (tg.idx ?? '') + ':' + G.held; act.point = h.point; break; } }
  // ghost faqat panel orqali ko'rsatiladi
  if (act && act.tg.kind === 'panel' && P.ghost && /^(rcd|mcb|bars)/.test(G.held) && P.encInstalled) { P.ghost.visible = true; }
  const prevKey = G.act && G.act.key; G.act = act;
  if (!act) { cancelHold(); UI.setPrompt(''); UI.setRing(0); return; }
  if (act.warn) { cancelHold(); UI.setPrompt(act.label, { state: 'warn' }); UI.setRing(0); if (useDown && performance.now() - G.lastErr > 900) { G.lastErr = performance.now(); if (act.err) err(act.err); else { G.errors += 0; UI.toast(act.label, 'warn', 2500); } sfx.warn && sfx.warn(); useDown = false; } return; }
  UI.setPrompt(act.label + (act.hold ? '' : ''), { state: 'ok' });
  if (!act.hold) { UI.setRing(0); if (useDown) { useDown = false; act.run(); } return; }
  if (useDown) { if (G.hold.id !== act.key) { cancelHold(); G.hold.id = act.key; G.hold.p = 0; startFx(act); } G.hold.p = Math.min(1, G.hold.p + dt / act.hold); UI.setRing(G.hold.p); act.progress && act.progress(G.hold.p); fx(act, dt);
    if (G.hold.p >= 1) { const a = act; cancelHold(true); useDown = false; a.run(); } }
  else { if (G.hold.id) cancelHold(); UI.setRing(0); }
}
let holdAct = null, screwT = 0;
function startFx(a) { holdAct = a; if (a.sound && /^(chaser|drill|marker)$/.test(a.sound)) loopStart(a.sound); }
function fx(a, dt) {
  screwT += dt; if (a.sound === 'screw' && screwT > 0.38) { screwT = 0; sfx.screw(); } if (a.sound === 'screwloop' && screwT > 0.5) { screwT = 0; sfx.noise && sfx.noise(0.12, 1800, 2, 0.12); }
  if (a.dust && Math.random() < dt * 22) { const p = a.sound === 'chaser' && dustAt ? room.toWorld(dustAt.wall, dustAt.u, dustAt.v, 0.03) : (a.point || vm.tipWorld(new THREE.Vector3())); dust(p, 2); }
}
function cancelHold(done) { if (G.hold.id) { if (!done && holdAct && holdAct.cancel) holdAct.cancel(); } G.hold = { id: null, p: 0 }; loopStopAll(); holdAct = null; UI.setRing(0); }
function updateParticles(dt) { for (const q of parts) { if (q.life <= 0) { q.m.visible = false; continue; } q.life -= dt; q.v.y -= 1.6 * dt; q.p.addScaledVector(q.v, dt); q.m.lookAt(camera.position); q.m.material.opacity = Math.min(0.8, q.life * 1.4); } }

function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; requestAnimationFrame(loop); if (!started) { renderer.render(scene, camera); return; }
  for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t += dt; const k = Math.min(1, a.t / a.dur); a.fn(k * k * (3 - 2 * k)); if (k >= 1) { anims.splice(i, 1); a.done && a.done(); } }
  if (!modal) { movePlayer(dt); camera.position.set(player.x, EYE, player.z); camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ'); updateAim(dt); vm.update(dt, { moving: player.moving, using: useDown && !!(G.act && !G.act.warn) }); }
  else vm.update(dt, { moving: false, using: false });
  updateParticles(dt);
  G.guides.forEach(g => { if (g.material && g.material.opacity !== undefined && !g.ring) g.material.opacity = 0.55 + 0.25 * Math.sin(now / 280); });
  if (P.ring && P.ring.visible) P.ring.scale.setScalar(1 + 0.08 * Math.sin(now / 240)); points.forEach(p => { if (p.ring.visible) p.ring.scale.setScalar(1 + 0.12 * Math.sin(now / 240)); });
  if (G.benchRing && G.benchRing.visible) { G.benchRing.lookAt(camera.position); G.benchRing.scale.setScalar(1 + 0.1 * Math.sin(now / 240)); }
  if (bulbLight) bulbLight.rotation.z = Math.sin(now / 1700) * 0.006;
  if (shadowDirty > 0 || anims.length) { renderer.shadowMap.needsUpdate = true; shadowDirty = Math.max(0, shadowDirty - 1); }
  renderer.render(scene, camera);
}

// ---------- boshlash ----------
function langChange() { UI.applyStatic(); if (G) refresh(); if (UI.menuOpen()) openMenu(); else if (UI.shopOpen()) UI.renderShop(shopState()); else if (UI.planOpen()) openPlan(); }
UI.init({ onLang: langChange, onPlan: () => { if (!modal) openPlan(); }, onMenu: () => { if (!modal) openMenu(); }, onSound: () => { sfx.init(); sfx.setMuted(!sfx.muted); $('#btnSound').classList.toggle('off', sfx.muted); }, onShopClose: () => { UI.closeShop(); setModal(false); }, onShopCheck: () => { const b = bomCheck(); UI.toast(b.ok ? t('bom.ok') : b.issues.join('<br>'), b.ok ? 'ok' : 'warn', 7000); } });
$('#plan .x').addEventListener('click', () => { setModal(false); G.planSeen = true; refresh(); });
$('#shop .x').addEventListener('click', () => { refresh(); });
document.body.classList.toggle('touch', UI.isTouch); bindInput(); resize(); UI.applyStatic(); $('#btnSound').classList.toggle('off', sfx.muted);
requestAnimationFrame(loop);
window.__g = { get G() { return G; }, get P() { return P; }, get room() { return room; }, circuits: () => circuits, points: () => points, player, start: (i) => { startJob(i); setModal(false); }, THREE, camera, scene, refresh, openPlan, openMenu, PH, curPhase, shopState, buy, sell, selectTool, bomCheck, actionFor, vm, setModal, hotbar: () => slots };
openMenu();
