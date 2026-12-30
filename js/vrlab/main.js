// VR laboratoriya. Ikki rejim:
//  • «O'zim» — birinchi shaxs: WASD bilan yurasiz, sichqoncha bilan qaraysiz, o'z qo'llaringiz (skinli model,
//    barmoqlar suyaklar bilan bukiladi) bilan qismlarni olib breadboardga qo'yasiz, simlarni ulaysiz,
//    klaviaturada kod yozib yuklaysiz va har bir komponentni (joystik, potensiometr, tugma, sensorlar) hamda
//    stoldagi asboblarni (quvvat bloki, kavsharlagich, lampa, ventilyator, multimetr...) ishlatasiz.
//  • «Talaba» — talaba modeli (avto-skelet) hammasini o'zi bajaradi.
// VR ko'zoynakda — kontrollerlar bilan ushlanadi.
import { mountPad, isTouch } from '../common/vpad.js';
const TOUCH = isTouch();
import * as THREE from 'three';
import { OrbitControls } from '../../vendor/three/addons/OrbitControls.js';
import { el, toast, $, muteButton } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { CircuitModel } from '../circuit/models3d.js';
import { CircuitSim } from '../circuit/sim.js';
import { EXAMPLES } from '../circuit/examples.js';
import { PARTS } from '../circuit/parts.js';
import { buildRoom, drawScreen, drawLaptop, drawOsc, ROOM } from './room.js';
import { buildBench, BENCH_DIM } from './bench.js';
import { AvatarStudent } from './avatar.js';
import { Workshop } from './workshop.js';
import { Hand } from './hands.js';
import { buildPC, usbCable, whiteboardPainter } from './extras.js';
import { mountAuth } from '../common/auth.js';
import { touchJoystick } from '../common/touchjoy.js';
import { initRooms } from '../common/rooms.js';
import { RemotePlayers, poseSender, arr3 } from '../common/remote3d.js';
import { loadHuman, tintOf } from '../common/human3d.js';

const PX0 = 0.000254 * 2; let PX = PX0;           // sxemaning 1 pikseli = 0.254 mm; maket ko'rinarli bo'lishi uchun 2× kattalashtirilgan
const canvas = $('#canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor');
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xdfe6ea);
const camera = new THREE.PerspectiveCamera(50, 1, 0.01, 60);
const rig = new THREE.Group(); rig.add(camera); scene.add(rig);
const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08;
const room = buildRoom(scene);
const BZ = 0.2, bench = buildBench(scene, 0, BZ);
// kompyuter va USB kabel, doska
const pc = buildPC(scene, 1.45, 0.05);
const painter = whiteboardPainter(room.wbMesh);
let usb = null;
// ta'mirlash ish joyi (xonaning o'ng-orqa burchagida): buyurtmalar, multimetr, otvertka, kavsharlagich
const shop = new Workshop({ scene, camera, canvas, stage: $('#stage'), at: new THREE.Vector3(3.45, 0, -3.55) });
$('#muteSlot').append(muteButton());
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- talaba (avtomatik rejim uchun) ----------
const student = new AvatarStudent(scene);
const loading = el('div', { class: 'loading' }, el('div', { class: 'box' }, el('h3', {}, 'Talaba modeli yuklanmoqda…'), el('div', { class: 'bar' }, el('i', { id: 'ldBar', style: 'width:0%' }))));
const START = V(-3.4, 0, 3.3), STAND = bench.standAt.clone();

// ---------- birinchi shaxs qo'llari ----------
const hands = { R: new Hand('R'), L: new Hand('L') };
scene.add(hands.R.root, hands.L.root);

// ---------- loyiha (Sxema laboratoriyasi dan) ----------
function projectList() {
  const L = [];
  try { const p = JSON.parse(localStorage.getItem('circuitlab.project')); if (p && p.circuit && p.circuit.parts.length) L.push({ id: 'mine', title: '⭐ Mening sxemam: ' + (p.name || 'Sxema'), circuit: p.circuit, code: p.code }); } catch {}
  for (const e of EXAMPLES) if (e.id !== 'bosh' && e.id !== 'om') L.push({ id: e.id, title: e.title, circuit: e.build(), code: e.code });
  return L;
}
const projects = projectList();
let proj = projects.some(p => p.id === 'mine') ? projects[0] : (projects.find(p => p.id === 'joystik') || projects[0]);

// ---------- maket: sxema stol ustida ----------
const board = new THREE.Group(); board.scale.setScalar(PX); scene.add(board);
const cm = new CircuitModel(); board.add(cm.group);
let items = [], wires = [], steps = [], state = { mode: 'fps', step: 0 };
let serial = [], simOn = false, mineN = 0, got = {};      // mineN — o'z qo'li bilan o'rnatilgan qismlar soni (tanga uchun)
const sim = new CircuitSim({ onSerial: s => { serial.push(...s.split('\n').filter(x => x)); if (serial.length > 40) serial.splice(0, serial.length - 40); }, onAlert: a => toast(a.title, 'warn', 4000), onError: m => toast('Dastur xatosi: ' + m, 'err') });
const toWorld = v => board.localToWorld(v.clone());
const toLocal = w => board.worldToLocal(w.clone());
const small = () => items.filter(i => !['uno', 'breadboard'].includes(i.p.type));
const allPlaced = () => items.every(i => i.placed);
const wiresLeft = () => wires.filter(w => !w.done).length;

let epoch = Date.now(), mp = null;
async function loadProject(p) {
  proj = p; epoch = Date.now(); stopSim(); serial = []; runId++; tweens.length = 0; held = null; using = null; busy = false; typing = null; codeN = 0; mineN = 0; got = {};
  await cm.build(p.circuit);
  const b = cm.bounds;
  // maket stolga sig'adigan eng katta o'lchamda — mayda komponentlar yaxshi ko'rinsin (2× … 3×)
  PX = Math.max(PX0, Math.min(PX0 * 1.5, 0.46 / b.r)); board.scale.setScalar(PX);
  board.position.set(bench.circuitAt.x - b.x * PX, bench.circuitAt.y, bench.circuitAt.z - b.z * PX);
  board.updateMatrixWorld(true);
  items = cm.items.map(it => ({ ...it, final: { pos: it.holder.position.clone(), quat: it.holder.quaternion.clone() }, placed: ['uno', 'breadboard'].includes(it.p.type) }));
  items.forEach(it => { it.holder.userData.item = it; });
  wires = cm.group.children.filter(o => o.userData.wire).map(m => ({ mesh: m, ends: cm.group.children.filter(o => o.userData.wireEnd === m.userData.wire), done: false }));
  // qismlar tovoqchada: har birining haqiqiy o'lchamiga qarab qatorma-qator joylanadi (bir-birining ustiga tushmaydi)
  const sm = small(), TW = 0.27, GAP = 0.012;
  const info = sm.map(it => { it.holder.quaternion.identity(); it.holder.updateMatrixWorld(true); const bx = new THREE.Box3().setFromObject(it.holder), c = bx.getCenter(V(0, 0, 0)), sz = bx.getSize(V(0, 0, 0)), o = it.holder.getWorldPosition(V(0, 0, 0)); const ok = sz.x > 0 && sz.x < 0.2 && sz.z < 0.2 && Math.abs(c.x - o.x) < 0.2 && Math.abs(c.z - o.z) < 0.2;   // 3D model hali yuklanmagan bo'lsa — taxminiy o'lcham
    return ok ? { it, w: sz.x, d: sz.z, ox: c.x - o.x, oz: c.z - o.z } : { it, w: 0.06, d: 0.06, ox: 0, oz: 0 }; });
  const rowsL = []; let cur = { f: [], w: 0, d: 0 };
  for (const f of info) { if (cur.f.length && cur.w + GAP + f.w > TW) { rowsL.push(cur); cur = { f: [], w: 0, d: 0 }; } cur.w += (cur.f.length ? GAP : 0) + f.w; cur.d = Math.max(cur.d, f.d); cur.f.push(f); }
  if (cur.f.length) rowsL.push(cur);
  let tz = bench.trayAt.z - (rowsL.reduce((a, r) => a + r.d, 0) + GAP * (rowsL.length - 1)) / 2;
  for (const r of rowsL) { let tx = bench.trayAt.x - r.w / 2; for (const f of r.f) { f.it.tray = toLocal(V(tx + f.w / 2 - f.ox, bench.trayAt.y, tz + r.d / 2 - f.oz)); f.it.holder.position.copy(f.it.tray); tx += f.w + GAP; } tz += r.d + GAP; }
  wires.forEach(w => { w.mesh.visible = false; w.ends.forEach(e => e.visible = false); });
  buildUsb();
  steps = [{ text: 'Laboratoriyaga kirib, ish stoliga borish', walk: true }, ...small().map(it => ({ text: `${PARTS[it.p.type].name} o'rnatiladi`, it })), ...(wires.length ? [{ text: `${wires.length} ta sim ulanadi`, wires: true }] : []), { text: 'USB kabel bilan Arduinoni kompyuterga ulash', usb: true }, { text: 'Klaviaturada kodni yozib, Arduinoga yuklash', upload: true }, { text: 'Komponentlarni ishlatib sinash', use: true }];
  state.step = 0; renderLeft(); renderSteps();
  drawLaptop(bench.scrTex, '', 'Kod yozilmagan · klaviaturaga yaqinlashing');
  if (state.mode === 'auto') { if (student.ready) autoRun(); }
  else startFps();
}

// ---------- vaqt yordamchilari ----------
const tweens = [];
const wait = s => new Promise(r => tweens.push({ t: 0, d: s, f() {}, done: r }));
const tween = (d, f) => new Promise(r => tweens.push({ t: 0, d, f, done: r }));
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
let runId = 0;

// =====================================================================
//  AVTOMATIK REJIM: talaba o'zi yig'adi
// =====================================================================
async function walkTo(path, my) {
  const R = student.root;
  for (const P of path) {
    const from = R.position.clone(), d = from.distanceTo(P); if (d < 0.02) continue;
    const yaw0 = R.rotation.y, yaw1 = Math.atan2(P.x - from.x, P.z - from.z);
    const dy = Math.atan2(Math.sin(yaw1 - yaw0), Math.cos(yaw1 - yaw0));
    await tween(Math.abs(dy) / 3 + 0.05, k => { R.rotation.y = yaw0 + dy * ease(k); student.walk.speed = Math.max(student.walk.speed, 0.35); });
    if (my !== runId) return;
    await tween(d / 1.05, k => { R.position.lerpVectors(from, P, k); student.walk.speed = Math.min(1, Math.min(k, 1 - k) * 8 + 0.25); });
    if (my !== runId) return;
  }
  student.walk.speed = 0;
}
async function faceBench() { const R = student.root, y0 = R.rotation.y, dy = Math.atan2(Math.sin(Math.PI - y0), Math.cos(Math.PI - y0)); await tween(Math.abs(dy) / 2.5 + 0.1, k => { R.rotation.y = y0 + dy * ease(k); student.walk.speed = 0.3 * (1 - k); }); student.walk.speed = 0; }
const wristFor = p => p.clone().add(V(0, 0.05, 0.075));
async function stepTo(x, fn) {
  const R = student.root, x0 = R.position.x, dx = x - x0; if (Math.abs(dx) < 0.03) return;
  if (Math.abs(dx) > 0.75 && !fn) {           // uzoq — burilib yurib boradi, keyin yana stolga qaraydi
    await walkTo([V(x, 0, R.position.z)], runId); await faceBench(); return;
  }
  // yaqin — stolga qaragan holda yon tomonga qadam tashlaydi (oyoqlar yonga ochilib-yopiladi)
  await tween(Math.abs(dx) / 0.5 + 0.25, k => { R.position.x = x0 + dx * ease(k); student.walk.lat = Math.sign(dx) * Math.sin(k * Math.PI); student.walk.speed = 0.08 * Math.sin(k * Math.PI); fn && fn(ease(k)); });
  student.walk.lat = 0;
  student.walk.speed = 0;
}
const standFor = p => Math.max(-1.1, Math.min(1.1, p.x - 0.16));      // o'ng qo'l yelkasi tanadan ~16 sm o'ngda
async function pickAndPlace(it, my) {
  const from = toWorld(it.holder.position), to = toWorld(it.final.pos);
  student.lookAt(from); await stepTo(standFor(from)); if (my !== runId) return; student.reach('R', wristFor(from).add(V(0, 0.06, 0)), 0); await wait(0.7);
  student.reach('R', wristFor(from), 0.2); await wait(0.45);
  student.reach('R', wristFor(from), 1); sfx.click(); await wait(0.25);
  if (my !== runId) return;
  const q0 = it.holder.quaternion.clone();
  it.carried = true; student.lookAt(to);
  await stepTo(standFor(to), k => student.reach('R', wristFor(from.clone().lerp(to, k)).add(V(0, 0.08 * Math.sin(k * Math.PI) + 0.02, 0)), 1)); if (my !== runId) return;
  await tween(1.1, k => { const e = ease(k), p = from.clone().lerp(to, e); p.y += Math.sin(k * Math.PI) * 0.07 + 0.012 * e; student.reach('R', wristFor(p), 1); it.holder.quaternion.slerpQuaternions(q0, it.final.quat, e); });
  await tween(0.4, k => { const p = to.clone().add(V(0, 0.012 * (1 - k), 0)); student.reach('R', wristFor(p), 1); });
  it.carried = false; it.holder.position.copy(it.final.pos); it.holder.quaternion.copy(it.final.quat); it.placed = true;
  sfx.snap(); student.reach('R', wristFor(to), 0.1); renderSteps();
  await wait(0.2); student.reach('R', wristFor(to).add(V(0, 0.08, 0.04)), 0); await wait(0.3);
}
async function layWiresAuto(my) {
  for (const w of wires) {
    if (my !== runId) return;
    await stepTo(standFor(toWorld(w.mesh.userData.curve.getPoint(0.5))));
    const curve = w.mesh.userData.curve, geo = w.mesh.geometry, n = geo.index ? geo.index.count : geo.attributes.position.count;
    w.mesh.visible = true; if (w.ends[0]) w.ends[0].visible = true;
    await tween(Math.min(1.8, 0.7 + curve.getLength() / 500), k => { geo.setDrawRange(0, Math.floor(n * k / 6) * 6); const p = toWorld(curve.getPoint(k)); student.reach('R', wristFor(p), 0.8); student.lookAt(p); });
    geo.setDrawRange(0, Infinity); w.ends.forEach(e => e.visible = true); w.done = true; sfx.snap();
  }
}
async function typeCodeAuto(my) {
  const kb = bench.keyboardAt;
  await stepTo(Math.min(STAND.x + 0.45, kb.x - 0.05));
  student.lookAt(V(1.0, bench.top + 0.33, 0.0));
  for (let i = 0; i < 14 && my === runId; i++) {
    student.reach('R', wristFor(kb.clone().add(V(0.05 + Math.random() * 0.08, 0, 0))), 0.3); student.reach('L', wristFor(kb.clone().add(V(-0.12 + Math.random() * 0.08, 0, 0))), 0.3);
    if (i % 2) sfx.tone(1700 + Math.random() * 500, 0.02, 'square', 0.04);
    drawLaptop(bench.scrTex, proj.code.slice(0, Math.round(proj.code.length * (i + 1) / 14)), 'Yozilmoqda…');
    await wait(0.14);
  }
}
async function useAuto(my) {
  const uses = items.filter(i => ['joystick', 'pot', 'button', 'switch', 'tilt', 'reed', 'irobs', 'ldr'].includes(i.p.type));
  if (!uses.length) { student.reach('R', null); student.lookAt(toWorld(V(cm.bounds.x, 0, cm.bounds.z))); return; }
  while (my === runId) {
    for (const it of uses) {
      if (my !== runId) return;
      const st = sim.st[it.p.id] || {}, P = it.p, base = toWorld(it.final.pos);
      const at = (lx, lz, ly = 30) => toWorld(it.final.pos.clone().add(V(lx, ly, lz)));
      student.lookAt(base); await stepTo(standFor(base));
      if (P.type === 'joystick') {
        const c = at(20, -44, 40);
        student.reach('R', wristFor(c).add(V(0, 0.05, 0)), 0.4); await wait(0.6); student.reach('R', wristFor(c), 1); await wait(0.3);
        await tween(5, k => { const a = k * Math.PI * 4; P.props.x = 0.5 + Math.cos(a) * 0.48; P.props.y = 0.5 + Math.sin(a) * 0.48; student.reach('R', wristFor(at(20 + (P.props.x - 0.5) * 16, -44 + (0.5 - P.props.y) * 16, 40)), 1); });
        P.props.x = P.props.y = 0.5; st.pressed = true; await wait(0.25); st.pressed = false;
      } else if (P.type === 'pot') {
        student.reach('R', wristFor(at(10, -17, 22)), 1); await wait(0.7);
        await tween(4, k => { P.props.pos = 0.5 + Math.sin(k * Math.PI * 2) * 0.48; const a = (-135 + 270 * P.props.pos) * Math.PI / 180; student.reach('R', wristFor(at(10 + Math.sin(a) * 6, -17 - Math.cos(a) * 6, 22)), 1); });
      } else if (P.type === 'button') {
        const c = at(10, 15, 18);
        for (let i = 0; i < 3 && my === runId; i++) { student.reach('R', wristFor(c).add(V(0, 0.04, 0)), 0.2); await wait(0.45); student.reach('R', wristFor(c), 0.2); await wait(0.15); st.pressed = true; sfx.click(); await wait(0.6); st.pressed = false; }
      } else if (P.type === 'ldr') {
        const c = at(10, 0, 40), lux0 = P.props.lux;
        student.reach('L', wristFor(c).add(V(0, 0.05, 0)), 0); await wait(0.8);
        await tween(1, k => { P.props.lux = lux0 + (5 - lux0) * k; }); await wait(1.5); await tween(1, k => { P.props.lux = 5 + (lux0 - 5) * k; }); student.reach('L', null);
      } else { student.reach('R', wristFor(at(10, 0, 20)), 0.6); await wait(0.7); P.props.on = P.props.on ? 0 : 1; sfx.snap(); await wait(1.2); }
      student.reach('R', null); await wait(1.2);
    }
  }
}
async function autoRun() {
  const my = ++runId; tweens.length = 0;
  student.root.visible = true; hands.R.root.visible = hands.L.root.visible = false;
  const R = student.root; R.position.copy(START); R.rotation.y = Math.PI * 0.8;
  student.reach('R', null); student.reach('L', null); student.lean = 0; student.lookAt(null);
  state.step = 0; renderSteps();
  await walkTo([V(-2.2, 0, 3.4), V(-1.2, 0, 1.5), STAND], my); if (my !== runId) return;
  await faceBench(); if (my !== runId) return;
  student.lean = 0.42;
  for (let i = 1; i < steps.length; i++) {
    if (my !== runId) return;
    const s = steps[i]; state.step = i; renderSteps();
    if (s.it && !s.it.placed) await pickAndPlace(s.it, my);
    else if (s.wires) await layWiresAuto(my);
    else if (s.upload) { student.lean = 0.25; await typeCodeAuto(my); student.reach('L', null); startSim(); student.lean = 0.42; }
    else if (s.use) await useAuto(my);
  }
}

// ---------- simulyatsiya ----------
const coin = (...ids) => dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'vr', ids } }));
function startSim() {
  const r = sim.start(JSON.parse(JSON.stringify(proj.circuit)), proj.code || 'void setup(){} void loop(){}');
  if (r.error) { toast('Kod xatosi: ' + r.error, 'err'); return; }
  sim.circuit.parts.forEach(sp => { const it = items.find(i => i.p.id === sp.id); if (it) sp.props = it.p.props; });
  simOn = true; sfx.arm(); drawLaptop(bench.scrTex, proj.code, '✔ Yuklandi · dastur ishlayapti'); toast('⬆ Kod Arduinoga yuklandi — sxema ishlayapti', 'ok'); renderLeft();
}
function stopSim() { if (simOn) sim.stop(); simOn = false; }

// =====================================================================
//  «O'ZIM» REJIMI: birinchi shaxs — yurish, qarash, qo'llar bilan ishlash
// =====================================================================
const EYE = 1.55, REACH = 1.25;
const P = { pos: START.clone(), vel: V(0, 0, 0), yaw: -0.83, pitch: -0.18, bob: 0, locked: false, menu: TOUCH, started: TOUCH };
const keys = {};
let held = null, using = null, busy = false, typing = null, codeN = 0, aim = null;
const ray = new THREE.Raycaster(), CENTER = new THREE.Vector2(0, 0);
const plane = new THREE.Plane(V(0, 1, 0), -(bench.top + 0.004));
const camQuat = () => new THREE.Quaternion().setFromEuler(new THREE.Euler(P.pitch, P.yaw, 0, 'YXZ'));
// qo'l yo'nalishi: barmoqlar oldinga-pastga, kaft pastga
const handQuat = (side, pitch = -0.55, yawAdd = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, P.yaw + yawAdd + (side === 'R' ? 0.25 : -0.25), side === 'R' ? -0.25 : 0.25, 'YXZ'));
const REST = { R: [V(0.15, -0.16, -0.33), new THREE.Euler(0.1, 0.28, -0.45, 'YXZ')], L: [V(-0.15, -0.16, -0.33), new THREE.Euler(0.1, -0.28, 0.45, 'YXZ')] };

function startFps() {
  runId++; tweens.length = 0; student.root.visible = false;
  P.pos.copy(START); P.yaw = -0.83; P.pitch = -0.18; P.vel.set(0, 0, 0);
  for (const h of Object.values(hands)) { h.goal = null; h.setPose('relax'); h.snap = true; h.root.visible = h.ready; }
  controls.enabled = false; camera.fov = 70; camera.updateProjectionMatrix(); updateFpsCamera(0);
}
let joyV = { x: 0, y: 0, owns: () => false };
function updateFpsCamera(dt) {
  const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joyV.y, r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joyV.x;
  const want = V(r, 0, -f); if (want.lengthSq()) want.normalize().multiplyScalar(keys.ShiftLeft ? 2.4 : 1.4).applyAxisAngle(V(0, 1, 0), P.yaw);
  if (typing || using || !(P.locked || P.menu)) want.set(0, 0, 0);
  P.vel.lerp(want, 1 - Math.exp(-dt * 10));
  P.pos.addScaledVector(P.vel, dt); collide(P.pos);
  const sp = P.vel.length(), ob = P.bob; P.bob += sp * dt * 6.5;
  if (Math.floor(ob / Math.PI) !== Math.floor(P.bob / Math.PI)) sfx.tone(70 + Math.random() * 20, 0.06, 'sine', 0.06);
  camera.position.set(P.pos.x, EYE + Math.sin(P.bob * 2) * 0.012 * Math.min(1, sp), P.pos.z);
  camera.quaternion.copy(camQuat());
}
function pushBox(p, x0, x1, z0, z1) {
  if (p.x < x0 || p.x > x1 || p.z < z0 || p.z > z1) return;
  const d = [p.x - x0, x1 - p.x, p.z - z0, z1 - p.z], m = Math.min(...d), i = d.indexOf(m);
  if (i === 0) p.x = x0; else if (i === 1) p.x = x1; else if (i === 2) p.z = z0; else p.z = z1;
}
function collide(p) {
  const hw = ROOM.W / 2 - 0.4, hd = ROOM.D / 2 - 0.4; p.x = clamp(p.x, -hw, hw); p.z = clamp(p.z, -hd, hd);
  const { w, d } = BENCH_DIM; pushBox(p, -w / 2 - 0.25, w / 2 + 0.25, BZ - d / 2 - 0.25, BZ + d / 2 + 0.25);
  pushBox(p, 2.35, 4.55, -4.0, -2.9);
}

// --- nishon: kamera markazidagi narsa ---
const ownerOf = o => { while (o) { if (o.userData.workshop) return { shop: true }; if (o === bench.iron) return { iron: true }; if (o === pc.group) return { pc: true }; if (usb && o === usb.plug) return { plug: true }; if (o === room.wbMesh) return { wb: true }; if (o === room.scrMesh) return { scr: true }; if (o.userData.item) return { item: o.userData.item }; if (o.userData.dev) return { dev: o.userData.dev }; if (o === bench.keyboard) return { kbd: true }; if (o === bench.mat) return { mat: true }; o = o.parent; } return null; };
const topOf = it => { const b = new THREE.Box3().setFromObject(it.holder), c = b.getCenter(V(0, 0, 0)); return V(c.x, b.max.y, c.z); };
const liveProp = d => Object.entries(d.props || {}).find(([, v]) => v.live && v.type === 'range');
const nm = it => PARTS[it.p.type].name;
const K = t => `<kbd>${t}</kbd>`;
let hudHtml = '';
function hud(h) { if (h !== hudHtml) { hudHtml = h; $('#aimHint').innerHTML = h; $('#aimHint').style.opacity = h ? 1 : 0; } $('#cross').classList.toggle('on', !!aim); }
function useKind(it) { const d = PARTS[it.p.type]; return d.interact || (liveProp(d) ? 'level' : null); }

function updateAim() { updateAim0(); if (tool && !scope && !aim && !hudHtml && P.locked && !typing && !using && !busy) hud(`🔥 Kavsharlagich qo'lingizda · stansiyaga qarab ${K('LMB')} yoki ${K('Q')} — joyiga qo'yish · ${K('F')} mikroskop oldida kavsharlash`); }
function updateAim0() {
  if (scope) return;
  aim = null; shop.setHover(false);
  if (!(P.locked || P.menu) || typing) { hud(typing ? typingHud() : ''); return; }
  if (using) { hud(usingHud()); return; }
  if (busy) { hud(''); return; }
  ray.setFromCamera(CENTER, camera); ray.far = REACH;
  if (!held) showInfo(null);
  if (held) {
    const p = V(0, 0, 0), ok = ray.ray.intersectPlane(plane, p) && p.distanceTo(camera.position) < REACH + 0.2 && Math.abs(p.x) < BENCH_DIM.w / 2 - 0.05 && Math.abs(p.z - BZ) < BENCH_DIM.d / 2 - 0.03;
    const near = ok && p.distanceTo(toWorld(held.final.pos)) < 0.04;
    highlight(held, near);
    if (ok) aim = { kind: 'place', p, near };
    hud(ok ? `${K('LMB')} ${near ? `Joyiga o'rnatish — ${nm(held)}` : "Stolga qo'yish"} · ${K('Q')} tovoqchaga qaytarish` : `${nm(held)} qo'lingizda · stolga qarang · ${K('Q')} qaytarish`);
    return;
  }
  ghost.visible = false;
  ray.far = 3.5;
  // payalnik juda ingichka — uni olish va stansiyadagi joyiga qaytarish uchun qulay (kengaytirilgan) zonalar
  if (!scope) {
    if (tool === 'iron') {
      const hc = bench.ironHome.pos.clone().add(V(0, 0.07, 0)), hs = new THREE.Sphere(hc, 0.2);
      if (camera.position.distanceTo(hc) < REACH + 0.4 && ray.ray.intersectsSphere(hs)) { aim = { kind: 'ironback' }; hud(`${K('LMB')} Kavsharlagichni stansiyadagi joyiga qo'yish`); return; }
    } else if (!tool) {
      const ic = bench.iron.localToWorld(V(0, 0, 0.1)), is = new THREE.Sphere(ic, 0.06);
      if (camera.position.distanceTo(ic) < REACH && ray.ray.intersectsSphere(is)) { aim = { kind: 'iron' }; hud(`${K('LMB')} Kavsharlagichni (payalnikni) olish · harorat ${Math.round(bench.solder.temp)}°C`); return; }
    }
  }
  const targets = [shop.hit, bench.iron, ...items.map(i => i.holder), ...bench.devices.map(d => d.hit), bench.keyboard, bench.mat, pc.group, room.wbMesh, room.scrMesh, ...(usb ? [usb.plug] : [])];
  const hit = ray.intersectObjects(targets, true)[0]; let o = hit && ownerOf(hit.object), dist = hit ? hit.distance : 9;
  // stol shaffof emas: nigoh stolga tushsa orqadagi doska tanlanmaydi, mayda qism esa yoniga qaralganda ham tanlanadi
  const bp = V(0, 0, 0);
  if (ray.ray.intersectPlane(plane, bp) && Math.abs(bp.x) < BENCH_DIM.w / 2 && Math.abs(bp.z - BZ) < BENCH_DIM.d / 2 && !(o && o.item && !o.item.placed)) {
    const bd = bp.distanceTo(camera.position), behind = !o || dist > bd + 0.02; let best = null, bestD = 0.035;
    if (bd < REACH && (behind || o.mat)) for (const it of items) { if (it.placed || toWorld(it.holder.position).distanceTo(bp) > 0.15) continue; const c = topOf(it), q = Math.hypot(c.x - bp.x, c.z - bp.z); if (q < bestD) { bestD = q; best = it; } }
    if (best) { o = { item: best }; dist = bd; } else if (behind) { hud(''); return; }
  }
  // yaqin turgan vitrina komponenti — nishonga olinmasa ham ma'lumot chiqadi
  if (!o) { hud(''); return; }
  if (o.shop && dist < 2.4) { aim = { kind: 'shop' }; shop.setHover(true); hud(`${K('LMB')} Kavsharlash ish joyi — ta'mirlash buyurtmalari (multimetr, otvertka, kavsharlagich)`); return; }
  if (o.scr && dist < 3.5) { aim = { kind: 'menu' }; hud(`${K('LMB')} Menyu: laboratoriya ishini tanlash`); return; }
  if (o.wb && dist < 2.0) { aim = { kind: 'draw' }; hud(`${K('LMB')} bosib turing — marker bilan yozish · ${K('1')}${K('2')}${K('3')} rang · ${K('4')} o'chirg'ich · ${K('X')} doskani tozalash`); return; }
  if (dist > REACH) { hud(''); return; }
  if ((o.pc || o.plug || (o.item && o.item.p.type === 'uno' && !(allPlaced() && wiresLeft()))) && usb && !usb.on) { aim = { kind: 'usb' }; hud(`${K('LMB')} USB kabelni Arduinoga ulash`); return; }
  if (o.pc) { hud('💻 Kompyuter · Arduino ' + (usb && usb.on ? 'COM3 da ulangan' : 'ulanmagan')); return; }
  const wireNext = allPlaced() && wiresLeft() > 0;
  if (o.item && !o.item.placed) { aim = { kind: 'pick', it: o.item }; hud(`${K('LMB')} Olish — ${nm(o.item)}`); return; }
  if ((o.item || o.mat) && wireNext) { aim = { kind: 'wire' }; hud(`${K('LMB')} Simni ulash (${wires.length - wiresLeft() + 1}/${wires.length})`); return; }
  if (o.item) {
    const k = useKind(o.item);
    if (k && simOn) { aim = { kind: 'use', it: o.item, k }; hud(`${K('LMB')} ${{ joy: "Dastani ushlab qimirlatish (qisqa bosish — SW tugma)", pot: 'Ushlab, sichqoncha bilan burash', press: 'Tugmani bosib turish', toggle: 'Almashtirish', pir: "Qo'l silkitish (harakat)", level: "Ushlab, sichqoncha bilan qiymatni o'zgartirish" }[k]} — ${nm(o.item)}`); return; }
    hud(k && !simOn ? `${nm(o.item)} · kod yuklangach ishlatiladi` : nm(o.item)); return;
  }
  if (o.iron && !tool && dist < REACH) { aim = { kind: 'iron' }; hud(`${K('LMB')} Kavsharlagichni (payalnikni) olish · harorat ${Math.round(bench.solder.temp)}°C`); return; }
  if (o.dev && o.dev.name === 'Mikroskop') { aim = { kind: 'dev', dev: o.dev, scope: true }; hud(`${K('F')} Mikroskopga qarab kavsharlash · ${K('LMB')} yoritgichni ${o.dev.on ? "o'chirish" : 'yoqish'}${tool ? '' : ' · avval kavsharlagichni oling'}`); return; }
  if (o.dev) { aim = { kind: 'dev', dev: o.dev }; hud(`${K('LMB')} ${o.dev.on ? "O'chirish" : 'Yoqish'} — ${o.dev.name}`); return; }
  if (o.kbd) { aim = { kind: 'kbd' }; hud(`${K('LMB')} Klaviaturada kod yozish`); return; }
  hud('');
}

// --- harakatlar ---
async function act(down) {
  if (!down) { if (scope) scope.solder = false; if (using) endUse(); return; }
  if (scope) { scope.solder = true; return; }
  if (!aim || busy || using) return;
  const a = aim;
  if (a.kind === 'iron') return pickIron();
  if (a.kind === 'ironback') return returnIron();
  if (tool && ['pick', 'wire', 'usb', 'use', 'draw', 'kbd'].includes(a.kind)) { toast("Qo'lingizda kavsharlagich bor — avval uni joyiga qo'ying (Q).", 'warn', 2200); return; }
  if (a.kind === 'pick') return pick(a.it);
  if (a.kind === 'place') return place(held, a.p, a.near);
  if (a.kind === 'wire') return layWire(wires.find(w => !w.done));
  if (a.kind === 'dev') return tapDev(a.dev);
  if (a.kind === 'kbd') return enterTyping();
  if (a.kind === 'use') return startUse(a.it, a.k);
  if (a.kind === 'usb') return plugUsb();
  if (a.kind === 'shop') return enterShop();
  if (a.kind === 'menu') return openMenu();
  if (a.kind === 'draw') { using = { k: 'draw' }; R().setPose('pinch'); marker.visible = true; return; }
}
const R = () => hands.R;
async function pick(it) {
  busy = true; const my = runId, top = topOf(it), q = handQuat('R', -0.95);
  it.topOff = top.clone().sub(toWorld(it.holder.position));
  R().setPose('flat'); R().goal = { pt: top.clone().add(V(0, 0.06, 0)), key: 'grip', quat: q }; await wait(0.28);
  R().goal.pt = top.clone().add(V(0, -0.004, 0)); await wait(0.18); R().setPose('grip'); sfx.click(); await wait(0.15);
  if (my !== runId) return;
  held = it; R().goal = { pt: top.clone().add(V(0, 0.08, 0)), key: 'grip', quat: q }; await wait(0.18);
  R().goal = null; busy = false;
}
async function place(it, p, near) {
  busy = true; const my = runId;
  const dest = near ? toWorld(it.final.pos) : p.clone().sub(V(it.topOff.x, 0, it.topOff.z)).setY(bench.top + 0.003);
  const top = dest.clone().add(it.topOff), q = handQuat('R', -0.95);
  R().goal = { pt: top.clone().add(V(0, 0.05, 0)), key: 'grip', quat: q }; await wait(0.3);
  if (near) { const q0 = it.holder.quaternion.clone(); tween(0.25, k => it.holder.quaternion.slerpQuaternions(q0, it.final.quat, k)); }
  R().goal.pt = top.clone(); await wait(0.25);
  if (my !== runId) return;
  held = null; ghost.visible = false;
  if (near) { it.holder.position.copy(it.final.pos); it.holder.quaternion.copy(it.final.quat); it.placed = true; mineN++; sfx.snap(); toast(`✔ ${nm(it)} joyiga o'rnatildi`, 'ok', 1400); }
  else { it.holder.position.copy(toLocal(dest)); sfx.place(); }
  R().setPose('flat'); R().goal.pt = top.clone().add(V(0, 0.07, 0)); await wait(0.2);
  R().setPose('relax'); R().goal = null; busy = false;
  if (near && allPlaced()) toast(wires.length ? '🔌 Hamma qism joyida. Endi sxemaga qarab simlarni ulang.' : '⌨ Hamma qism joyida. Endi klaviaturada kodni yozing.', 'ok', 3500);
}
function dropBack() {
  if (scope) { exitScope(); return; }
  if (tool) { returnIron(); return; }
  if (!held || busy) return; const it = held; held = null; ghost.visible = false;
  it.holder.position.copy(it.tray); it.holder.quaternion.identity(); sfx.place();
}
async function layWire(w) {
  if (!w) return; busy = true; const my = runId;
  const curve = w.mesh.userData.curve, geo = w.mesh.geometry, n = geo.index ? geo.index.count : geo.attributes.position.count, q = handQuat('R', -0.8);
  R().setPose('pinch'); R().goal = { pt: toWorld(curve.getPoint(0)).add(V(0, 0.03, 0)), key: 'pinch', quat: q }; await wait(0.25);
  w.mesh.visible = true; if (w.ends[0]) w.ends[0].visible = true; sfx.click();
  await tween(Math.min(1.6, 0.6 + curve.getLength() / 600), k => { geo.setDrawRange(0, Math.floor(n * k / 6) * 6); R().goal.pt = toWorld(curve.getPoint(k)).add(V(0, 0.006 + Math.sin(k * Math.PI) * 0.01, 0)); });
  if (my !== runId) return;
  geo.setDrawRange(0, Infinity); w.ends.forEach(e => e.visible = true); w.done = true; sfx.snap();
  R().setPose('relax'); R().goal = null; busy = false;
  if (!wiresLeft()) toast("⌨ Simlar ulandi. Endi klaviaturaga borib kodni yozing va yuklang.", 'ok', 3500);
}
async function tapDev(d) {
  busy = true; R().setPose('point');
  R().goal = { pt: d.btn.clone().add(V(0, 0.03, 0.03)), key: 'tip', quat: handQuat('R', -0.7) }; await wait(0.25);
  R().goal.pt = d.btn.clone(); await wait(0.12); d.toggle(); sfx.click(); await wait(0.12);
  R().goal.pt = d.btn.clone().add(V(0, 0.04, 0.04)); await wait(0.12);
  R().setPose('relax'); R().goal = null; busy = false;
}

// --- komponentlarni ishlatish (sichqonchani bosib turib) ---
const at = (it, lx, lz, ly) => toWorld(it.final.pos.clone().add(V(lx, ly, lz)));
function startUse(it, k) {
  const st = sim.st[it.p.id] || {}, props = it.p.props;
  if (k === 'toggle') { tapItem(it, () => { props.on = props.on ? 0 : 1; sfx.snap(); }); return; }
  if (k === 'pir') { wave(it, st); return; }
  using = { it, k, st, t0: performance.now(), moved: false };
  if (k === 'joy') R().setPose('grip');
  if (k === 'pot') R().setPose('pinch');
  if (k === 'press') { R().setPose('point'); setTimeout(() => { if (using && using.it === it) { st.pressed = true; sfx.snap(); } }, 120); }
  if (k === 'level') { const [key, pd] = liveProp(PARTS[it.p.type]); using.key = key; using.pd = pd; R().setPose('flat'); }
}
function useMove(dx, dy) {
  const u = using, p = u.it ? u.it.p.props : {};
  if (u.k === 'joy') { p.x = +clamp(p.x + dx * 0.004, 0, 1).toFixed(3); p.y = +clamp(p.y - dy * 0.004, 0, 1).toFixed(3); if (Math.abs(p.x - 0.5) + Math.abs(p.y - 0.5) > 0.05) u.moved = true; }
  if (u.k === 'pot') p.pos = +clamp(p.pos + dx * 0.003, 0, 1).toFixed(3);
  if (u.k === 'level') { const { min, max } = u.pd; p[u.key] = clamp(p[u.key] - dy * (max - min) / 350, min, max); }
}
function useHand() {
  const u = using, it = u.it, p = it.p.props, top = topOf(it);
  if (u.k === 'joy') { R().goal = { pt: at(it, 20 + (p.x - 0.5) * 16, -44 + (0.5 - p.y) * 16, 40).add(V(0, 0.012, 0)), key: 'grip', quat: handQuat('R', -1.0) }; return; }
  if (u.k === 'pot') { const a = (-135 + 270 * p.pos) * Math.PI / 180; R().goal = { pt: at(it, 10 + Math.sin(a) * 5, -17 - Math.cos(a) * 5, 26), key: 'pinch', quat: handQuat('R', -1.0, -a * 0.35) }; return; }
  if (u.k === 'press') { const c = it.p.type === 'button' ? at(it, 10, 15, 20) : top; R().goal = { pt: c.add(V(0, u.st.pressed ? -0.002 : 0.004, 0)), key: 'tip', quat: handQuat('R', -1.0) }; return; }
  if (u.k === 'level') { const { min, max } = u.pd, f = (p[u.key] - min) / (max - min); R().goal = { pt: top.add(V(0, 0.015 + f * 0.12, 0.01)), key: 'palm', quat: handQuat('R', -0.15) }; }
}
function endUse() {
  const u = using; using = null;
  if (u.k === 'draw') { painter.lift(); marker.visible = false; R().setPose('relax'); R().goal = null; return; } const p = u.it.p.props;
  if (u.k === 'joy') { if (!u.moved && performance.now() - u.t0 < 350) { u.st.pressed = true; sfx.snap(); setTimeout(() => { u.st.pressed = false; }, 250); } p.x = p.y = 0.5; }
  if (u.k === 'press') u.st.pressed = false;
  R().setPose('relax'); R().goal = null;
}
function usingHud() {
  const u = using, p = u.it ? u.it.p.props : {};
  if (u.k === 'joy') return `🕹 X ${Math.round(p.x * 1023)} · Y ${Math.round(p.y * 1023)} — sichqonchani suring, qo'yib yuborsangiz markazga qaytadi`;
  if (u.k === 'pot') return `🎛 ${Math.round(p.pos * 100)} % — sichqonchani chapga/o'ngga suring`;
  if (u.k === 'draw') return `✍ Yozilmoqda · <kbd>1</kbd> ko'k <kbd>2</kbd> qizil <kbd>3</kbd> qora <kbd>4</kbd> o'chirg'ich`;
  if (u.k === 'press') return '👆 Tugma bosilgan';
  if (u.k === 'level') return `${u.pd.label}: ${u.pd.fmt ? u.pd.fmt(p[u.key]) : (+p[u.key]).toFixed(1)} — sichqonchani yuqoriga/pastga suring`;
  return '';
}
async function tapItem(it, fn) { busy = true; R().setPose('point'); const c = topOf(it); R().goal = { pt: c.clone().add(V(0, 0.03, 0)), key: 'tip', quat: handQuat('R', -0.9) }; await wait(0.22); R().goal.pt = c.clone(); await wait(0.1); fn(); await wait(0.15); R().setPose('relax'); R().goal = null; busy = false; }
async function wave(it, st) { busy = true; R().setPose('flat'); const c = topOf(it); st.until = sim.t + 3; await tween(1.2, k => { R().goal = { pt: c.clone().add(V(Math.sin(k * Math.PI * 4) * 0.07, 0.12, 0.02)), key: 'palm', quat: handQuat('R', -0.1) }; }); R().setPose('relax'); R().goal = null; busy = false; }

// --- klaviatura: haqiqiy tugmalarni bosib kod yozish ---
const KB = () => bench.keyboardAt;
function enterTyping() {
  if (simOn) { toast('Dastur allaqachon yuklangan va ishlayapti. Qayta yuklash uchun «↺ Qaytadan».', 'info', 2500); return; }
  typing = { side: 0 };
  const kb = KB(), from = P.pos.clone(), to = V(kb.x + 0.04, 0, BZ + BENCH_DIM.d / 2 + 0.36), y0 = P.yaw, p0 = P.pitch;
  const look = V(kb.x + 0.12, bench.top + 0.24, kb.z - 0.3), eye = V(to.x, EYE, to.z), dir = look.clone().sub(eye).normalize();
  const y1 = Math.atan2(-dir.x, -dir.z), p1 = Math.asin(dir.y), dy = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0));
  tween(0.5, k => { const e = ease(k); P.pos.lerpVectors(from, to, e); P.yaw = y0 + dy * e; P.pitch = p0 + (p1 - p0) * e; });
  for (const s of ['L', 'R']) { hands[s].setPose('type'); hands[s].goal = { pt: kb.clone().add(V(s === 'L' ? -0.09 : 0.09, 0.03, 0.01)), key: 'tip', quat: handQuat(s, -0.45) }; }
  drawCode();
}
function exitTyping() { if (!typing) return; typing = null; for (const h of Object.values(hands)) { h.goal = null; h.setPose('relax'); } }
function drawCode() {
  const code = proj.code || '', done = codeN >= code.length, lines = code.slice(0, codeN).split('\n');
  drawLaptop(bench.scrTex, lines.slice(-21).join('\n') + (done ? '' : '█'), done ? (usb && usb.on ? '✔ Kod tayyor · Arduino UNO (COM3) · Enter — yuklash' : '⚠ Kod tayyor, lekin Arduino ulanmagan — USB kabelni ulang') : `Yozilmoqda… ${Math.round(codeN / Math.max(1, code.length) * 100)} %`);
}
function typingHud() { const done = codeN >= (proj.code || '').length; return done ? `${K('Enter')} Arduinoga yuklash · ${K('Esc')} chiqish` : `⌨ Istalgan tugmalarni bosing — kod yoziladi · ${K('Esc')} chiqish`; }
function typeKey(e) {
  const code = proj.code || '';
  if (e.code === 'Enter' && codeN >= code.length) { upload(); return; }
  if (e.repeat || e.key.length > 1 && e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'Tab' && e.code !== 'Backspace') return;
  if (codeN >= code.length) return;
  codeN = Math.min(code.length, codeN + 3 + Math.floor(Math.random() * 4)); drawCode();
  const s = (typing.side ^= 1) ? 'R' : 'L', h = hands[s], kb = KB();
  const pt = kb.clone().add(V((s === 'L' ? -1 : 1) * (0.03 + Math.random() * 0.14), 0.003, -0.05 + Math.random() * 0.1));
  h.goal = { pt: pt.clone().add(V(0, 0.012, 0)), key: 'tip', quat: handQuat(s, -0.6) }; h.setPose('point');
  setTimeout(() => { if (typing) { h.goal.pt = pt; sfx.tone(1500 + Math.random() * 600, 0.02, 'square', 0.05); } }, 40);
  setTimeout(() => { if (typing) { h.goal.pt = pt.clone().add(V(0, 0.02, 0)); h.setPose('type'); } }, 110);
}
function upload() {
  const ps = small().filter(i => !i.placed).length, ws = wiresLeft();
  if (!usb || !usb.on) { toast('Arduino kompyuterga ulanmagan: avval USB kabelni Arduino portiga ulang.', 'warn', 3500); return; }
  if (ps || ws) { toast(`Avval sxemani yig'ing: ${ps ? ps + ' ta qism' : ''}${ps && ws ? ', ' : ''}${ws ? ws + ' ta sim' : ''} qoldi.`, 'warn', 3500); return; }
  exitTyping(); startSim(); if (simOn) coinProject();
}

// --- USB kabel: kompyuterdan Arduino portigacha ---
function buildUsb() {
  if (usb) { scene.remove(usb.mesh, usb.plug); usb.mesh.geometry.dispose(); }
  const uno = items.find(i => i.p.type === 'uno'); if (!uno) { usb = null; return; }
  const port = toWorld(uno.final.pos.clone().add(V(-36, 17, 55))), top = bench.top;
  const pts = [pc.port.clone(), pc.port.clone().add(V(-0.08, 0.05, 0.05)), V(1.36, top + 0.04, 0.56), V(1.2, top + 0.006, 0.55), V(0.7, top + 0.006, 0.56), V(port.x - 0.05, top + 0.006, 0.56), V(port.x - 0.07, top + 0.008, port.z + 0.04), V(port.x - 0.035, port.y, port.z), port];
  usb = usbCable(pts); usb.on = false; usb.k0 = 0.42; usb.port = port;
  scene.add(usb.mesh, usb.plug); setUsb(usb.k0);
}
function setUsb(k) {
  usb.mesh.geometry.setDrawRange(0, Math.floor(usb.n * k / 6) * 6);
  const p = usb.curve.getPointAt(k), t = usb.curve.getTangentAt(Math.min(0.999, k));
  usb.plug.position.copy(p); usb.plug.lookAt(p.clone().sub(t));
}
async function plugUsb() {
  busy = true; const my = runId, q = handQuat('R', -0.7);
  R().setPose('pinch'); R().goal = { pt: usb.plug.position.clone().add(V(0, 0.03, 0)), key: 'pinch', quat: q }; await wait(0.3);
  R().goal.pt = usb.plug.position.clone(); await wait(0.15); sfx.click();
  await tween(1.3, k => { const kk = usb.k0 + (1 - usb.k0) * ease(k); setUsb(kk); R().goal.pt = usb.plug.position.clone().add(V(0, 0.008 + Math.sin(k * Math.PI) * 0.02, 0)); });
  if (my !== runId) return;
  usb.on = true; sfx.snap(); setTimeout(() => sfx.tone(880, 0.08, 'sine', 0.12), 150); setTimeout(() => sfx.tone(1320, 0.1, 'sine', 0.12), 260);
  toast("🔌 Kompyuter Arduino UNO ni topdi (COM3). Endi klaviaturada kodni yozing.", 'ok', 3500);
  drawLaptop(bench.scrTex, (proj.code || '').slice(0, codeN), 'Arduino UNO · COM3 ulandi');
  R().setPose('relax'); R().goal = null; busy = false;
}
// --- doska: qarash nuqtasida marker bilan chizish ---
const marker = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 12), new THREE.MeshStandardMaterial({ color: '#1f3f9a', roughness: 0.4 }));
marker.visible = false; scene.add(marker);
function drawStep() {
  ray.setFromCamera(CENTER, camera); ray.far = 2.2;
  const h = ray.intersectObject(room.wbMesh)[0];
  if (!h) { painter.lift(); return; }
  painter.stroke(h.uv);
  R().goal = { pt: h.point.clone().add(V(0, 0, 0.012)), key: 'pinch', quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15, 0.1, -0.6, 'YXZ')) };
  marker.position.copy(h.point).add(V(0, 0, 0.06)); marker.rotation.set(Math.PI / 2, 0, 0);
  hud(`✍ Yozilmoqda · ${K('1')} ko'k ${K('2')} qizil ${K('3')} qora ${K('4')} o'chirg'ich`);
}
// --- onlayn ekran menyusi: laboratoriya ishini tanlash ---
function openMenu() {
  if (document.pointerLockElement) document.exitPointerLock();
  const card = $('#menuCard'), list = card.querySelector('.list'); list.innerHTML = '';
  for (const p of projects) list.append(el('button', { class: 'mitem' + (p === proj ? ' on' : ''), onclick: () => { card.style.display = 'none'; loadProject(p).then(() => { P.pos.set(STAND.x, 0, STAND.z + 0.25); P.yaw = 0; P.pitch = -0.6; }); toast(`📋 «${p.title}» tanlandi. Qismlar tovoqchada — stolga borib ketma-ket yig'ing.`, 'ok', 4000); } }, p.title));
  card.style.display = ''; $('#lockCard').style.display = 'none';
}
$('#menuClose').onclick = () => { $('#menuCard').style.display = 'none'; $('#lockCard').style.display = state.mode === 'fps' && !P.locked && !P.menu ? '' : 'none'; };
// --- o'ng panel: komponent haqida batafsil ---
let infoCur = null;
function showInfo(x) {
  if (x === infoCur) return; infoCur = x; const box = $('#partInfo');
  if (!x) { box.classList.remove('on'); return; }
  const d = x.def, pins = (Array.isArray(d.pins) ? d.pins : []).map(q => q.n).filter(Boolean);
  const props = Object.values(d.props || {}).map(v => v.label).filter(Boolean);
  box.innerHTML = `<div class="pi-cat">${d.cat || ''}</div><h3>${d.name}</h3><div class="pi-text">${d.info || ''}</div>` +
    (pins.length ? `<h4>Oyoqlari (${pins.length})</h4><div class="pi-pins">${pins.slice(0, 40).map(n => `<span>${n}</span>`).join('')}${pins.length > 40 ? ' …' : ''}</div>` : '') +
    (props.length ? `<h4>Sozlanadigan qiymatlar</h4><p>${props.join(', ')}</p>` : '') +
    `<p class="muted small">Sxema laboratoriyasida shu komponentni sxemaga qo'shib sinashingiz mumkin.</p>`;
  box.classList.add('on');
}

// --- kavsharlash: kavsharlagich (payalnik) qo'lda, mikroskop ostida plata ---
let tool = null, scope = null, soldered = 0;
const ironTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.55, 0, 0));
function pickIron() {
  tool = 'iron'; R().setPose('pinch'); sfx.click();
  toast(bench.solder.temp < 250 ? "🔥 Kavsharlagich qo'lingizda, lekin sovuq. Stansiyani yoqing, 350 °C gacha qizisin." : "🔥 Kavsharlagich qo'lingizda. Mikroskopga borib F — plata ustida kavsharlash.", 'info', 4000);
}
function returnIron() { if (!tool) return; toast('Kavsharlagich stansiyadagi joyiga qo\'yildi.', 'info', 1400); tool = null; bench.iron.position.copy(bench.ironHome.pos); bench.iron.quaternion.copy(bench.ironHome.quat); bench.updateCable(); R().setPose('relax'); sfx.place(); }
function holdIron() {
  // qalamdek ushlanadi: uchi barmoqlardan oldinga-pastga, dastasi qo'l ustidan orqaga
  const q = hands.R.root.quaternion.clone().multiply(ironTilt), at = hands.R.world('pinch');
  bench.iron.quaternion.copy(q); bench.iron.position.copy(at.sub(V(0, 0, 0.085).applyQuaternion(q))); bench.updateCable();
}
function enterScope() {
  if (!tool) { toast("Avval kavsharlagichni stansiya ushlagichidan oling.", 'warn', 2500); return; }
  scope = { mx: 0, mz: 0.02, solder: false, snd: 0 }; camera.fov = 13; camera.near = 0.2; camera.updateProjectionMatrix(); $('#cross').style.display = 'none';
  $('#scopeView').classList.add('on'); hands.L.root.visible = false;
  const dev = bench.devices.find(d => d.name === 'Mikroskop'); if (dev && !dev.on) dev.toggle(true);
}
function exitScope() {
  if (!scope) return; scope = null; camera.fov = 70; camera.near = 0.01; camera.updateProjectionMatrix(); $('#cross').style.display = '';
  $('#scopeView').classList.remove('on'); hands.L.root.visible = true; solderWire.visible = false; R().goal = null;
}
const solderWire = new THREE.Mesh(new THREE.CylinderGeometry(0.0005, 0.0005, 0.04, 8), new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 1, roughness: 0.2 }));
solderWire.visible = false; scene.add(solderWire);
const smoke = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.004, 0.004), new THREE.MeshBasicMaterial({ color: 0xeeeeee, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); return { m, life: 0 }; });
function puff(p) { const s = smoke.find(x => x.life <= 0); if (!s) return; s.life = 1; s.m.visible = true; s.m.position.copy(p); s.v = V((Math.random() - 0.5) * 0.004, 0.012 + Math.random() * 0.01, (Math.random() - 0.5) * 0.004); s.m.scale.setScalar(1); }
function updateSmoke(dt) { for (const s of smoke) { if (s.life <= 0) continue; s.life -= dt * 0.9; s.m.position.addScaledVector(s.v, dt); s.m.scale.setScalar(1 + (1 - s.life) * 3); s.m.material.opacity = Math.max(0, s.life) * 0.45; s.m.quaternion.copy(camera.quaternion); if (s.life <= 0) s.m.visible = false; } }
function scopeFrame(dt) {
  const S = bench.scope, eye = S.eye;
  camera.position.copy(eye); camera.lookAt(S.center.clone().add(V(0, 0, -0.004)));
  const T = bench.solder.temp, tipP = S.center.clone().add(V(scope.mx, scope.solder ? 0.0021 : 0.0045, scope.mz));
  const dir = V(0.75, 0.55, -0.35).normalize();
  bench.iron.position.copy(tipP); bench.iron.lookAt(tipP.clone().add(dir)); bench.updateCable();
  R().setPose('pinch'); R().goal = { pt: bench.iron.localToWorld(V(0, 0, 0.11)), key: 'pinch', quat: handQuat('R', -0.6) };
  // eng yaqin kontakt maydonchasi (pad)
  let pad = null, bd = 0.0028;
  for (const q of S.pads) { const d = Math.hypot(q.pos.x - tipP.x, q.pos.z - tipP.z); if (d < bd) { bd = d; pad = q; } }
  let msg = `🔬 Mikroskop · sichqoncha — uchini surish · ${K('LMB')} bosib turing — kavsharlash · ${K('F')} chiqish · ${soldered}/${S.pads.length} · ${Math.round(T)}°C`;
  solderWire.visible = scope.solder;
  if (scope.solder) {
    solderWire.position.copy(tipP).add(V(-0.012, 0.004, -0.008)); solderWire.lookAt(tipP); solderWire.rotateX(Math.PI / 2);
    if (T < 250) msg = `❄ Kavsharlagich sovuq (${Math.round(T)}°C) — qalay erimayapti. Stansiyani yoqib, qizishini kuting.`;
    else if (!pad) msg = "Uchni oyoq (pad) ustiga olib boring — u yerda qalay erib, payvand hosil bo'ladi.";
    else if (pad.p < 1) {
      pad.p = Math.min(1, pad.p + dt / 1.1); const e = 1 - Math.pow(1 - pad.p, 2); pad.joint.scale.set(e, e * (0.7 + 0.3 * e), e);
      if (Math.random() < dt * 14) puff(tipP.clone().add(V(0, 0.002, 0)));
      if ((scope.snd -= dt) <= 0) { scope.snd = 0.22; sfx.noise(0.2, 5000, 0.6, 0.05, 0, 'highpass'); }
      msg = `🔥 Qalay eriyapti… ${Math.round(pad.p * 100)} %`;
      if (pad.p >= 1) { soldered = S.pads.filter(q => q.p >= 1).length; sfx.snap(); if (soldered === S.pads.length) { sfx.success(); coin('solder'); toast("🎉 Plata to'liq kavsharlandi: barcha 7 ta payvand yaltiroq va konus shaklida.", 'ok', 4500); } }
    } else msg = "✔ Bu payvand tayyor — uchni keyingi oyoqqa o'tkazing (ortiqcha qizdirmang).";
    if (pad && T >= 250 && Math.random() < dt * 4) puff(tipP);
  }
  hud(msg);
}

// --- ta'mirlash ish joyi: yuqoridan ko'rinish, kursor bilan ishlash ---
function enterShop() {
  if (held) dropBack(); if (tool) returnIron();
  if (document.pointerLockElement) document.exitPointerLock();
  hands.R.root.visible = hands.L.root.visible = false; showInfo(null); hud('');
  $('#cross').style.display = 'none'; left.style.display = 'none';
  shop.enter(() => {
    hands.R.root.visible = hands.L.root.visible = hands.R.ready;
    $('#cross').style.display = ''; left.style.display = '';
    P.pos.set(3.45, 0, -2.55); P.yaw = 0; P.pitch = -0.45; P.vel.set(0, 0, 0); updateFpsCamera(0);
    $('#lockCard').style.display = state.mode === 'fps' ? '' : 'none';
  });
}

// --- bosqichlar (o'zim rejimida) ---
function fpsStep() {
  const arrived = P.pos.z < BZ + 1.6 && Math.abs(P.pos.x) < 1.6;
  let i = 0;
  if (arrived || items.some(it => it.placed && !['uno', 'breadboard'].includes(it.p.type))) {
    i = steps.findIndex((s, k) => k > 0 && !(s.it ? s.it.placed : s.wires ? !wiresLeft() : s.usb ? usb && usb.on : s.upload ? simOn : false));
    if (i < 0) i = steps.length - 1;
  }
  if (i !== state.step) { state.step = i; renderSteps(); }
  if (state.mode === 'fps' && mineN) { if (allPlaced()) { if (!got.place) { got.place = 1; coin('place'); } if (!wiresLeft() && !got.wire && wires.length) { got.wire = 1; coin('wire'); } } if (usb && usb.on && !got.usb) { got.usb = 1; coin('usb'); } }
}
// tanga: faqat o'z qo'li bilan yig'ilganda (avtomatik rejimdagi yig'ish hisoblanmaydi)
function coinProject() { if (!mineN) return; let s; try { s = new Set(JSON.parse(localStorage.getItem('vrlab.built') || '[]')); } catch { s = new Set(); } s.add(proj.id); localStorage.setItem('vrlab.built', JSON.stringify([...s])); coin('run', ...[1, 3, 5, 10, 20].filter(k => s.size >= k).map(k => 'proj-' + k)); }

// --- kiritish ---
canvas.addEventListener('click', () => { if (state.mode === 'fps' && !P.locked && !renderer.xr.isPresenting && !shop.active) canvas.requestPointerLock(); });
document.addEventListener('pointerlockchange', () => {
  P.locked = document.pointerLockElement === canvas;
  // bir marta kirgach, sichqoncha bo'shatilsa ham o'yin to'xtamaydi: chap menyudan foydalanish, yurish va E bilan ishlash mumkin
  if (P.locked) { P.menu = false; P.started = true; } else if (P.started && state.mode === 'fps' && !shop.active) P.menu = true; else P.menu = false;
  $('#lockCard').style.display = state.mode === 'fps' && !P.locked && !P.menu && !shop.active ? '' : 'none';
  $('#menuHint').style.display = P.menu ? '' : 'none';
  if (!P.locked) { exitTyping(); exitScope(); if (using) endUse(); for (const k in keys) keys[k] = false; }
});
document.addEventListener('mousemove', e => {
  if (!P.locked) return;
  if (scope) { scope.mx = clamp(scope.mx + e.movementX * 0.000045, -0.033, 0.033); scope.mz = clamp(scope.mz + e.movementY * 0.000045, -0.023, 0.023); return; }
  if (using && using.k !== 'draw') { useMove(e.movementX, e.movementY); return; }
  P.yaw -= e.movementX * 0.0022; P.pitch = clamp(P.pitch - e.movementY * 0.0022, -1.45, 1.3);
});
canvas.addEventListener('mousedown', e => { if (P.locked && e.button === 0) act(true); });
window.addEventListener('mouseup', e => { if (P.locked && e.button === 0) act(false); });
canvas.addEventListener('wheel', e => { if (P.locked && !(aim && aim.kind === 'use')) { $('#left').scrollTop += e.deltaY; return; } if (!P.locked || !aim || aim.kind !== 'use' || !['pot', 'level'].includes(aim.k)) return; using = { it: aim.it, k: aim.k, st: {} }; if (aim.k === 'level') [using.key, using.pd] = liveProp(PARTS[aim.it.p.type]); useMove(-e.deltaY * 0.2, e.deltaY * 0.2); using = null; }, { passive: true });
window.addEventListener('keydown', e => {
  if (shop.active) { if (e.code !== 'F5' && e.code !== 'F12') e.preventDefault(); shop.key(e); return; }
  if (state.mode !== 'fps' || !(P.locked || P.menu)) return;
  if (!P.locked && e.target.closest && e.target.closest('#left, select, input, textarea')) return;      // menyuda yozayotganda o'yin tugmalari ishlamasin
  if (e.code === 'Tab' && !typing) { e.preventDefault(); if (P.locked) document.exitPointerLock(); else canvas.requestPointerLock(); return; }   // Tab: sichqonchani chiqarish / qaytarish
  if (typing) { e.preventDefault(); typeKey(e); return; }
  keys[e.code] = true;
  if (e.code === 'KeyE' && !e.repeat) act(true);
  if (e.code === 'KeyQ') dropBack();
  if (e.code === 'KeyF') { if (scope) exitScope(); else if (aim && aim.scope) enterScope(); }
  const col = { Digit1: '#1f3f9a', Digit2: '#b91c1c', Digit3: '#111111', Digit4: '#fbfbf9' }[e.code];
  if (col) { painter.color = col; toast(col === '#fbfbf9' ? "O'chirg'ich" : 'Marker rangi tanlandi', 'info', 900); marker.material.color.set(col === '#fbfbf9' ? '#e5e7eb' : col); }
  if (e.code === 'KeyX' && aim && aim.kind === 'draw') { painter.clear(); sfx.place(); }
});
window.addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyE' && (P.locked || P.menu) && !typing) act(false); });

const ghost = new THREE.Mesh(new THREE.RingGeometry(0.012, 0.016, 32), new THREE.MeshBasicMaterial({ color: 0xf2b705, transparent: true, opacity: 0.9, depthTest: false })); ghost.rotation.x = -Math.PI / 2; ghost.visible = false; ghost.renderOrder = 5; scene.add(ghost);
function highlight(it, on) { ghost.visible = true; ghost.position.copy(toWorld(it.final.pos)); ghost.position.y += 0.002; ghost.material.color.setHex(on ? 0x52c41a : 0xf2b705); }

// ---------- VR (WebXR) ----------
const controllers = [], vheld = [null, null];
function vrRelease(it, near) {
  ghost.visible = false;
  if (near) { it.holder.position.copy(it.final.pos); it.holder.quaternion.copy(it.final.quat); it.placed = true; mineN++; sfx.snap(); }
  else { const p = toWorld(it.holder.position); p.y = bench.top + 0.006; it.holder.position.copy(toLocal(p)); sfx.place(); }
  if (allPlaced()) { wires.forEach(w => { w.mesh.visible = true; w.ends.forEach(e => e.visible = true); w.done = true; }); }
}
function setupVR() {
  for (let i = 0; i < 2; i++) {
    const c = renderer.xr.getController(i); rig.add(c);
    const grip = renderer.xr.getControllerGrip(i); rig.add(grip);
    const h = new Hand(i ? 'R' : 'L'); h.load(`models/hands/${i ? 'right' : 'left'}.glb`).then(() => { h.root.visible = true; h.root.rotation.x = -0.4; grip.add(h.root); });
    c.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, -0.3)]), new THREE.LineBasicMaterial({ color: 0xf2b705 })));
    c.addEventListener('selectstart', () => { h.setPose('grip'); const p = new THREE.Vector3(); c.getWorldPosition(p); let best = null, bd = 0.08; for (const it of items) { if (it.placed) continue; const d = toWorld(it.holder.position).distanceTo(p); if (d < bd) { bd = d; best = it; } } if (best) { vheld[i] = { it: best, c }; sfx.click(); } });
    c.addEventListener('selectend', () => { h.setPose('relax'); const v = vheld[i]; if (!v) return; vheld[i] = null; vrRelease(v.it, toWorld(v.it.holder.position).distanceTo(toWorld(v.it.final.pos)) < 0.025); });
    c.userData.hand = h; controllers.push(c);
  }
}
async function enterVR() {
  if (!navigator.xr) { toast("Bu brauzer WebXR ni qo'llab-quvvatlamaydi. Sahifani VR ko'zoynak (masalan, Meta Quest) brauzerida oching.", 'warn', 5000); return; }
  const ok = await navigator.xr.isSessionSupported('immersive-vr').catch(() => false);
  if (!ok) { toast("VR qurilma topilmadi. VR ko'zoynakni ulang yoki sahifani Meta Quest brauzerida oching.", 'warn', 5000); return; }
  const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] });
  if (!controllers.length) setupVR();
  state.mode = 'fps'; student.root.visible = false;
  rig.position.set(STAND.x, 0, STAND.z + 0.05);
  session.addEventListener('end', () => { rig.position.set(0, 0, 0); startFps(); });
  await renderer.xr.setSession(session);
}

// ---------- kamera (talaba rejimi) ----------
let camMode = 'over';
function setCam(m) {
  camMode = m; controls.enabled = m !== 'eyes' && state.mode === 'auto';
  if (student.headset) student.headset.visible = m !== 'eyes';
  const c = bench.circuitAt;
  if (m === 'room') { camera.position.set(3.6, 2.4, 4.6); controls.target.set(-0.6, 1.0, 1.2); }
  if (m === 'over') { camera.position.set(c.x + 1.05, c.y + 1.25, c.z + 1.15); controls.target.set(c.x + 0.12, c.y + 0.08, c.z + 0.02); }
  if (m === 'bench') { camera.position.set(c.x - 1.05, c.y + 0.62, c.z - 0.2); controls.target.set(c.x + 0.1, c.y + 0.25, c.z + 0.3); }
  renderLeft();
}

// ---------- panel ----------
const left = $('#left');
function setMode(m) {
  state.mode = m;
  if (document.pointerLockElement) document.exitPointerLock();
  const fps = m === 'fps'; P.menu = TOUCH && fps; P.started = TOUCH; $('#menuHint').style.display = 'none';
  $('#lockCard').style.display = fps && !P.locked ? '' : 'none';
  document.body.classList.toggle('fps', fps);
  hands.R.root.visible = hands.L.root.visible = fps && hands.R.ready;
  if (!fps) {
    controls.enabled = true; camera.fov = 50; camera.updateProjectionMatrix(); setCam(camMode);
    if (!student.ready && !loading.isConnected) $('#stage').append(loading);
  }
  loadProject(proj);
}
function renderLeft() {
  left.innerHTML = '';
  const add = (...k) => left.append(...k.filter(x => x != null));
  const seg = (opts, cur, fn) => el('div', { class: 'seg' }, ...opts.map(([v, t]) => el('button', { class: cur === v ? 'on' : '', onclick: () => fn(v) }, t)));
  const sel = el('select', {}, ...projects.map(p => el('option', { value: p.id, ...(p === proj ? { selected: '' } : {}) }, p.title)));
  sel.onchange = () => loadProject(projects.find(p => p.id === sel.value));
  const fps = state.mode === 'fps';
  add(
    el('div', { class: 'step-head' }, el('span', { class: 'num' }, 'VR'), el('h3', { style: 'margin:0' }, '🥽 Virtual laboratoriya')),
    el('p', { class: 'small' }, fps ? "Siz laboratoriyadasiz. Ish stoliga boring, qismlarni o'z qo'llaringiz bilan yig'ing, kodni klaviaturada yozing va har bir komponentni ishlatib ko'ring." : "Talaba VR ko'zoynakda xonaga kiradi va Sxema laboratoriyasidagi ishni o'zi yig'adi."),
    el('label', { class: 'field' }, el('span', {}, 'Laboratoriya ishi'), sel),
    el('label', { class: 'field' }, el('span', {}, "Kim ishlaydi?"), seg([['fps', "🎮 O'zim"], ['auto', '🧑‍🎓 Talaba']], state.mode, setMode)),
    fps ? el('div', { class: 'keys-box', html: `<div>${K('W')}${K('A')}${K('S')}${K('D')} yurish · ${K('Shift')} tez</div><div>🖱 sichqoncha — qarash</div><div>${K('LMB')} yoki ${K('E')} — olish, qo'yish, bosish, ushlab turish</div><div>${K('Q')} — qismni tovoqchaga / kavsharlagichni joyiga qaytarish</div><div>🔥 kavsharlagichni olib, mikroskop oldida ${K('F')} — plata kavsharlash</div><div>🛠 o'ng-orqa burchakdagi <b>ta'mirlash ish joyi</b> — buyurtmalar: qurilmani ochish, multimetr bilan o'lchash, nosoz detalni almashtirish</div><div>🖱 g'ildirak — shu menyuni aylantirish</div><div>⌨ klaviatura oldida — har qanday tugma kod yozadi, ${K('Enter')} yuklaydi</div><div>${K('Tab')} yoki ${K('Esc')} — sichqonchani bo'shatish: chap menyuni bosish mumkin, <b>o'yin to'xtamaydi</b> (yurish va ${K('E')} ishlaydi). Qaytish: ekranni bosing yoki ${K('Tab')}</div>` }) : null,
    !fps ? el('label', { class: 'field' }, el('span', {}, 'Kamera'), seg([['over', 'Yelka ortidan'], ['bench', 'Stol'], ['eyes', "Ko'zi"], ['room', 'Xona']], camMode, setCam)) : null,
    el('div', { style: 'display:flex;gap:6px;margin:8px 0' },
      el('button', { class: 'btn', style: 'flex:1', onclick: () => loadProject(proj) }, '↺ Qaytadan'),
      !fps ? el('button', { class: 'btn ghost', onclick: () => { simOn ? stopSim() : startSim(); renderLeft(); } }, simOn ? "⏹ To'xtatish" : '▶ Sinash') : null),
    el('h4', {}, 'Bosqichlar'), stepsEl);
}
const stepsEl = el('ol', { class: 'task-list' });
function renderSteps() { stepsEl.innerHTML = ''; steps.forEach((s, i) => stepsEl.append(el('li', { class: i < state.step || (s.it && s.it.placed) ? 'done' : i === state.step ? 'now' : '' }, s.text))); }
$('#btnVR').onclick = enterVR;
if (navigator.xr) navigator.xr.isSessionSupported('immersive-vr').then(ok => { if (ok) $('#btnVR').classList.add('ready'); }).catch(() => {});
$('#lockCard').onclick = () => canvas.requestPointerLock();

// sinov uchun (brauzer konsoli): sichqonchasiz boshqarish
const lookAtW = p => { const d = p.clone().sub(camera.position).normalize(); P.yaw = Math.atan2(-d.x, -d.z); P.pitch = Math.asin(d.y); camera.quaternion.copy(camQuat()); };
// ---- telefon: qarash (barmoq bilan surish) va ekrandagi boshqaruv ----
if (TOUCH) {
  document.body.classList.add('touch');
  const pd = mountPad($('#stage'), { mid: [['Kodni yuklash', 'Enter']], actions: [['Ishlatish', 'E', true], ['Qaytarish', 'Q'], ['Mikroskop', 'F']] });
  const upd = () => { pd.show(state.mode === 'fps' && !shop.active && $('#menuCard').style.display === 'none'); const dk = $('#stage .sheet-dock'); if (dk && !dk.dataset.init) { dk.dataset.init = '1'; dk.classList.add('min'); } }; setInterval(upd, 400); upd();
  let lk = null; joyV = touchJoystick(canvas, { enabled: () => state.mode === 'fps' && !shop.active && !typing && !using });
  canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && state.mode === 'fps' && !shop.active && !joyV.owns(e.pointerId)) lk = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  window.addEventListener('pointermove', e => { if (!lk || e.pointerId !== lk.id || joyV.owns(e.pointerId)) return; P.yaw -= (e.clientX - lk.x) * 0.0055; P.pitch = clamp(P.pitch - (e.clientY - lk.y) * 0.0055, -1.45, 1.3); lk.x = e.clientX; lk.y = e.clientY; });
  const lkEnd = e => { if (lk && e.pointerId === lk.id) lk = null; }; window.addEventListener('pointerup', lkEnd); window.addEventListener('pointercancel', lkEnd);
}
window.__vr = { shop, enterShop, get items() { return items; }, get wires() { return wires; }, board, toWorld, student, hands, bench, cm, sim, scene, camera, controls, setCam, setMode, P, act, lookAtW, keys, typeKey, get state() { return state; }, get aim() { return aim; }, get held() { return held; }, setLocked(v) { P.locked = v; $('#lockCard').style.display = v ? 'none' : ''; }, enterTyping, ff: (sec, draw) => { for (let i = 0; i < sec * 30; i++) frame(1 / 30, !draw); } };

// ---------- ishga tushirish ----------
document.body.classList.add('fps');
renderLeft();
Promise.all([hands.R.load('models/hands/right.glb'), hands.L.load('models/hands/left.glb')])
  .catch(e => loadGuard.fail(e))
  .then(() => loadProject(proj));
{ student.height = 1.76; student.armSwing = 0.5; }
loadHuman({ onProgress: k => { loading.querySelector('#ldBar').style.width = Math.round(k * 100) + '%'; } }).then(m => { student.loadFrom(m); student.walk.plant = true; return student; })
  .then(() => { loading.remove(); if (state.mode === 'auto') autoRun(); else student.root.visible = false; })
  .catch(e => { loading.remove(); loadGuard.fail(e); });

let last = performance.now(), scrT = 0, t = 0;
renderer.setAnimationLoop(now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; frame(dt); });
function frame(dt, noRender) {
  t += dt; mp && mp(dt);
  for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.d); w.f(k); if (k >= 1) { tweens.splice(i, 1); w.done(); } }
  const xr = renderer.xr.isPresenting, fps = state.mode === 'fps' && !xr;
  if (state.mode === 'auto') student.update(dt);
  if (fps && shop.active) { /* kamerani ish joyi boshqaradi */ }
  else if (fps) {
    if (scope) scopeFrame(dt); else updateFpsCamera(dt); camera.updateMatrixWorld();
    if (using && using.k === 'draw') drawStep(); else if (using) useHand();
    updateAim(); fpsStep();
    const cq = camera.quaternion;
    for (const s of ['R', 'L']) { const [p0, e] = REST[s], p = s === 'R' && held ? V(0.12, -0.09, -0.36) : p0; hands[s].update(dt, p.clone().applyQuaternion(cq).add(camera.position), cq.clone().multiply(new THREE.Quaternion().setFromEuler(e)), V(s === 'R' ? 0.2 : -0.2, -0.32, 0.12).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, P.yaw, 0))).add(camera.position)); }
    if (tool && !scope) holdIron();
    updateSmoke(dt);
    if (held) { const g = hands.R.world('grip').sub(held.topOff).add(V(0, -0.002, 0)); held.holder.position.copy(toLocal(g)); }
  }
  for (const it of items) if (it.carried) { const p = student.handWorld('R'); p.y -= 0.012; it.holder.position.copy(toLocal(p)); }
  for (const c of controllers) c.userData.hand && c.userData.hand.update(dt, c.userData.hand.root.position, c.userData.hand.root.quaternion);
  for (const h of vheld) if (h) { const p = new THREE.Vector3(); h.c.getWorldPosition(p); h.it.holder.position.copy(toLocal(p)); highlight(h.it, p.distanceTo(toWorld(h.it.final.pos)) < 0.025); }
  shop.update(dt);
  if (simOn) sim.step(dt);
  cm.update(simOn ? sim.st : null, dt, (scrT += dt) > 0.25);
  for (const d of bench.devices) d.update(dt, d.on, { simOn });
  if (scrT > 0.25) {
    scrT = 0;
    drawScreen(room.screen, { online: 24 + Math.round(Math.sin(t / 7) * 3), title: proj.title.replace(/^\S+\s/, ''), subtitle: state.mode === 'auto' ? "Talaba VR ko'zoynakda sxemani yig'moqda" : "Siz o'z qo'llaringiz bilan yig'moqdasiz", steps: steps.map((s, i) => ({ text: s.text, done: i < state.step || (s.it && s.it.placed), now: i === state.step })), cur: state.step, simOn, serial });
    drawOsc(bench.oscTex, t * 1.3);
  }
  { const own = state.mode === 'auto' && camMode === 'eyes' && !xr; if (student.ready && student._own !== own) { student._own = own; student.root.traverse(m => { if (m.isMesh && /^(soch|koz)$/.test(m.name)) m.visible = !own; }); } }      // o'z ko'zidan qaraganda soch, qosh va kiprik kameraga tushmaydi
  if (state.mode === 'auto' && camMode === 'eyes' && !xr && student.ready) { const hq = student.bones.head.getWorldQuaternion(new THREE.Quaternion()), e = student.bones.head.getWorldPosition(V()).add(V(0, 0.085, 0.12).applyQuaternion(hq)); camera.position.copy(e); camera.lookAt(e.add(V(0, 0, 1).applyQuaternion(hq))); }
  else if (state.mode === 'auto' && !xr) controls.update();
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!xr && w && (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || Math.abs(camera.aspect - w / h) > 1e-3)) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  if (!noRender) renderer.render(scene, camera);
}


// ---------- xona: do'st bilan bitta laboratoriyada (ikkala avatar ko'rinadi, maket umumiy) ----------
mountAuth();
{
  const remote = new RemotePlayers(scene, nick => loadHuman({ tint: tintOf(nick), thinCell: 0.011 }), { ik: true }); let lastSig = '';
  const vrState = () => ({ proj: { id: proj.id, title: proj.title, circuit: proj.circuit, code: proj.code }, epoch, placed: items.map(i => !!i.placed), wires: wires.map(w => !!w.done) });
  const sigOf = () => JSON.stringify([proj.id, epoch, items.map(i => i.placed ? 1 : 0).join(''), wires.map(w => w.done ? 1 : 0).join('')]);
  async function applyVr(st) {
    if (!st || !st.proj) return;
    if (st.proj.id !== proj.id || st.epoch !== epoch) {
      const p = projects.find(x => x.id === st.proj.id && st.proj.id !== 'mine') || { id: st.proj.id, title: st.proj.title, circuit: st.proj.circuit, code: st.proj.code };
      await loadProject(p); epoch = st.epoch;
    }
    items.forEach((it, i) => { if (st.placed[i] && !it.placed) { it.holder.position.copy(it.final.pos); it.holder.quaternion.copy(it.final.quat); it.placed = true; if (held === it) { held = null; ghost.visible = false; } } });
    wires.forEach((w, i) => { if (st.wires[i] && !w.done) { w.mesh.visible = true; w.ends.forEach(e => { e.visible = true; }); w.mesh.geometry.setDrawRange(0, Infinity); w.done = true; } });
    lastSig = sigOf(); renderLeft(); renderSteps();
  }
  const rooms = initRooms({
    lab: 'vr', title: 'VR sxema laboratoriyasi', getState: vrState, applyState: applyVr,
    onEvent: (ev, p, from) => { if (ev === 'pose') remote.set(from, p); },
    onPeers: list => remote.prune(list.map(m => m.nick)), onLeave: () => remote.clear()
  });
  window.__rooms = rooms; Object.defineProperty(window.__vr, 'proj', { get: () => proj }); window.__vr.renderer = renderer;
  const sendPose = poseSender(rooms, () => {
    if (state.mode !== 'fps') { // «Talaba» rejimi: avtomatik talaba modeli harakati
      if (!student.ready) return null; const R = student.root, a = student.arms;
      return { x: R.position.x, y: R.position.y, z: R.position.z, ry: R.rotation.y, sp: student.walk.speed, sit: student.sit, lean: student.lean, hr: arr3(a.R.cur || a.R.target), hl: arr3(a.L.cur || a.L.target), gr: a.R.grip, txt: 'Talaba sxemani yig\'moqda' };
    }
    const ry = P.yaw + Math.PI, f = V(Math.sin(ry), 0, Math.cos(ry)), rt = V(-Math.cos(ry), 0, Math.sin(ry)), at = (fw, sd, y) => arr3(V(P.pos.x, 0, P.pos.z).addScaledVector(f, fw).addScaledVector(rt, sd).add(V(0, y, 0)));
    const o = { x: P.pos.x, y: 0, z: P.pos.z, ry, sp: Math.min(1.15, P.vel.length() / 2.4), lean: 0, txt: '' };
    if (typing) { o.txt = "Kod yozmoqda"; o.hr = at(0.34, 0.13, 0.95); o.hl = at(0.34, -0.13, 0.95); o.gr = 0.2; }
    else if (held) { o.txt = "Detalni joylamoqda"; o.hr = at(0.4, 0.16, 1.15); o.gr = 0.9; o.pr = 'item'; o.col = 0x22a06b; }
    else if (using) { o.txt = 'Asbob bilan ishlamoqda'; o.hr = at(0.4, 0.12, 1.0); o.gr = 0.6; }
    return o;
  });
  setInterval(() => { if (!rooms.inRoom) return; const sg = sigOf(); if (sg !== lastSig) { lastSig = sg; rooms.notify(); } }, 500);
  mp = dt => { remote.update(dt); sendPose(performance.now()); };
}
