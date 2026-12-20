// OXU 3D laboratoriyasi: talaba (inson modeli) xonalar bo'ylab yuradi, kabel qutisidan kabel olib,
// kompyuter/rack portlariga ulaydi, ikkinchi xonaga olib borib serverga ulaydi va kompyuterda
// (to'liq ekran) IP manzil, FastEthernet portlarni buyruqlar bilan sozlaydi. Tarmoq — js/net/engine.js.
import { mountPad, isTouch } from '../common/vpad.js';
import { touchJoystick } from '../common/touchjoy.js';
import * as THREE from 'three';
import { buildWorld, H as CEIL, DOORS } from './world.js';
import { loadPCModel } from './pcmodel.js';
import { createNet, saveNet, resetNet, buildDevices, mountUnit } from './devices.js';
import { setupServerLab } from './build.js';
import { CmdShell, ConShell, consolePeer, drawMonitor } from './term.js';
import { AvatarStudent } from '../vrlab/avatar.js';
import { loadHuman } from '../common/human3d.js';
import { openCrimp3D } from './crimp3d.js';
import { Hand } from '../vrlab/hands.js';
import { openPortPanel } from './portpanel.js';
import { makeRJ45 } from './rj45.js';
import { ipConfigApp, typeIpConfig, messengerApp, fileApp } from './apps.js';
import { shortIf, portKind, CABLE_NAME, isOn, nic, sameNet, protoOf, applyConfig, port } from '../net/engine.js';
import { mountAuth, auth } from '../common/auth.js';
import { initRooms } from '../common/rooms.js';
import { RemotePlayers, poseSender, arr3 } from '../common/remote3d.js';
import { LESSONS } from './lessons.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [x, v] of Object.entries(a)) { if (v == null) continue; if (x.startsWith('on')) e[x] = v; else if (x === 'html') e.innerHTML = v; else e.setAttribute(x, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
const toast = (m, c = '', ms = 2600) => { const d = el('div', { class: c }, m); $('#toast').append(d); setTimeout(() => d.remove(), ms); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const loadTxt = t => { $('#loadTxt').textContent = t; }, loadBar = k => { $('#loadBar').style.width = Math.round(k * 100) + '%'; };

// ---------------- sahna ----------------
const canvas = $('#c3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0e1424);
{ const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(); es.background = new THREE.Color(0xd5dbe4); scene.environment = pm.fromScene(es, 0.04).texture; scene.environmentIntensity = 0.35; }
const camera = new THREE.PerspectiveCamera(60, 1, 0.03, 80);
const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();

loadTxt('Xonalar qurilmoqda…'); loadBar(0.08);
const world = buildWorld(scene);
loadTxt('Kompyuter modeli (models/komputer_desktop.glb)…'); loadBar(0.15);
await loadPCModel();
loadBar(0.6); loadTxt('Tarmoq qurilmalari…');
const net = createNet();
const { items, units } = buildDevices(scene, world, net);
const lab215 = setupServerLab({ scene, world, net, items, units, mountUnit, useComputer, camera, get avatar() { return avatar; }, get hands() { return hands; }, isFP: () => fp, save: () => save(), player: () => P.position, holding: () => !!H, act: (f, it) => actAt(f, it) });
// ekranda oyna ochiqmi (do'kon, shkaf, kabel siqish, ma'lumot): ochiq paytda yurish va tugmalar ishlamaydi
const modal = () => $('#mod').classList.contains('on') || lab215.modal || !!document.querySelector('.cr3-ov');
const teacher = items.find(i => i.id === 'Oqituvchi-PC'); teacher.chair.position.y = 0.12; teacher.chairHome.y = 0.12;
loadBar(0.7); loadTxt('Inson modeli (models/human3D.glb) — skelet qo\'yilmoqda…');
const avatar = new AvatarStudent(scene);
avatar.height = 1.76; avatar.loadFrom(await loadHuman()); avatar.sitDrop = 0.17; avatar.armSwing = 0.5; avatar.walk.plant = true;
loadTxt("Qo'lqopli qo'llar…");
const hands = { R: new Hand('R'), L: new Hand('L') };
await Promise.all([hands.R.load('models/hands/right.glb', 0x1d2025, 0x10141c), hands.L.load('models/hands/left.glb', 0x1d2025, 0x10141c)]);
scene.add(hands.R.root, hands.L.root);
loadBar(1);
const P = avatar.root; P.position.set(-1.7, 0, 2.9); P.rotation.y = -Math.PI / 2;

// ---------------- yordamchilar ----------------
const groundY = (x, z) => x < -9.6 && Math.abs(z) < 4.3 ? 0.12 : 0;
const region = x => x < 0 ? 0 : x < 3 ? 1 : 2;
const pcIp = { PC1: '192.168.10.11', PC2: '192.168.10.12', PC3: '192.168.10.13', PC4: '192.168.10.14', 'Oqituvchi-PC': '192.168.10.100', 'Admin-PC': '192.168.10.50', Server0: '192.168.10.10' };
// stulga yondan yondashish nuqtasi (o'tirish animatsiyasi shu yerdan boshlanadi)
for (const it of items) if (it.kind === 'pc') { it.lat = V().crossVectors(V(0, 1, 0), it.screenN).normalize(); it.chairRot = it.chair.rotation.y; it.stand = it.chairHome.clone().addScaledVector(it.lat, 0.6).addScaledVector(it.screenN, 0.22).setY(it.chairHome.y); }
// bosish uchun ko'rinmas qutilar
const pickMeshes = [];
for (const it of items) {
  const s = it.kind === 'pc' ? V(1.0, 1.3, 1.0) : it.kind === 'rack' ? V(0.9, 2.0, 0.9) : V(0.8, 1.0, 1.3);
  const m = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z), new THREE.MeshBasicMaterial({ visible: false }));
  m.position.copy(it.center).setY(s.y / 2 + (it.kind === 'pc' && it.id === 'Oqituvchi-PC' ? 0.12 : 0)); m.userData.item = it; scene.add(m); pickMeshes.push(m);
}

const posterMeshes = [];
for (const pz of world.posters) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(pz.w, pz.h), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(pz.dx || 0, 0, 0.08); pz.g.add(m); m.userData.poster = pz; posterMeshes.push(m);
}
function openPoster(pz) {
  if (document.pointerLockElement) document.exitPointerLock();
  openModal(pz.label, el('div', { class: 'poster-v' }, el('img', { src: pz.url, alt: pz.label }), pz.html ? el('div', { class: 'poster-t', html: pz.html }) : ''));
  $('#mod .dlg').classList.add('wide');
}
// ---------------- kabellar ----------------
const CABLE_COL = { straight: 0x2563eb, cross: 0xf97316, console: 0x38bdf8 };
// rulondagi kabel turlari (kategoriya): rang va bitta gap bilan vazifasi
const CATS = {
  cat6: { n: 'CAT6', col: 0x2563eb, fq: '250 MHz', sp: '1 Gbit/s', sp2: '10 Gbit/s (55 m gacha)', dist: '100 m', use: "Narx va tezlik nisbati eng yaxshi", ic: '👍', d: "Ofis va uy tarmoqlarida eng ko'p ishlatiladigan kabel: kompyuterni switchga ulaydi." },
  cat6e: { n: 'CAT6e', col: 0xcbd5e1, fq: '≈500 MHz', sp: '10 Gbit/s', dist: '100 m', use: "Rasmiy standart emas (aslida CAT6A)", ic: '⚠️', d: "CAT6 ning ishlab chiqaruvchilar «kuchaytirilgan» deb ataydigan turi; rasmiy muqobili CAT6A." },
  cat7: { n: 'CAT7', col: 0xf97316, fq: '600 MHz', sp: '10 Gbit/s', dist: '100 m', use: "Shovqinli joylar, server xonasi", ic: '🛡️', d: "Har bir juft sim alohida ekranlangan, shuning uchun elektr shovqini kuchli joyda ham barqaror ishlaydi." },
  cat8: { n: 'CAT8', col: 0x16a34a, fq: '2000 MHz', sp: '25 / 40 Gbit/s', dist: '30 m', short: true, use: "Ma'lumotlar markazlari", ic: '🗄️', d: "Eng tez mis kabel: server va switchlarni yonma-yon, qisqa masofada ulaydi." }
};
const catCol = (type, cat) => type === 'console' ? CABLE_COL.console : (CATS[cat] || CATS.cat6).col;
const hex = c => '#' + c.toString(16).padStart(6, '0');
const CABLE_UZ = { straight: "To'g'ri (straight-through)", cross: 'Kesishgan (cross-over)', console: 'Konsol (rollover)' };
const plugGeo = new THREE.BoxGeometry(0.018, 0.015, 0.032), bootGeo = new THREE.BoxGeometry(0.017, 0.015, 0.034);
const plugMat = new THREE.MeshStandardMaterial({ color: 0xe8f0f8, transparent: true, opacity: 0.75, roughness: 0.15 });
class Cable3D {
  constructor(type, cat) { this.type = type; this.cat = cat; this.col = catCol(type, cat); this.mat = new THREE.MeshStandardMaterial({ color: this.col, roughness: 0.45, emissive: this.col, emissiveIntensity: 0.12 }); this.mesh = null; this.ends = []; }
  plug(pos, n) {
    const g = makeRJ45(this.col, this.type === 'console'); g.scale.setScalar(1.25); g.position.copy(pos); g.lookAt(pos.clone().add(n)); scene.add(g); this.ends.push(g); return g;
  }
  build(pts) {
    pts = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 0.015); if (pts.length < 2) return;
    const c0 = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n0 = Math.max(8, Math.round(c0.getLength() * 12));
    // burilishlarda egri chiziq polga botib ketmasin: zich nuqtalar, y ≥ pol
    const curve = new THREE.CatmullRomCurve3(c0.getSpacedPoints(n0).map(q => { q.y = Math.max(q.y, 0.009); return q; }), false, 'centripetal'), len = curve.getLength(); this.curve = curve; this.len = len;
    const geo = new THREE.TubeGeometry(curve, Math.min(600, Math.max(16, Math.round(len * 40))), 0.0062, 8, false);
    if (!this.mesh) { this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.castShadow = true; scene.add(this.mesh); } else { this.mesh.geometry.dispose(); this.mesh.geometry = geo; }
  }
  dispose() { if (this.mesh) { scene.remove(this.mesh); this.mesh.geometry.dispose(); } for (const e of this.ends) scene.remove(e); }
}
function anchorOf(p) {
  const it = items.find(i => i.kind === 'pc' && i.dev === p.dev);
  if (it) { const n = V(-Math.cos(it.group.rotation.y), 0, Math.sin(it.group.rotation.y)); return { pos: it.portWorld(p.name), n, item: it }; }
  const u = units.find(u => u.dev === p.dev), rk = items.find(i => i.kind === 'rack' && i.devs.includes(p.dev.name));
  return { pos: u.portWorld(p.name), n: (rk && rk.n || V(-1, 0, 0)).clone(), item: rk };
}
function floorRoute(a, b) {            // a, b — poldagi nuqtalar; mebelni aylanib, eshiklar orqali (A*)
  const fp = findPath(a, b); if (fp) return [a, ...fp.map(q => q.setY(0.012))];
  const pts = [a], ra = region(a.x), rb = region(b.x);
  if (ra !== rb) { const step = rb > ra ? 1 : -1; for (let r = ra; r !== rb; r += step) { const D = DOORS[step > 0 ? r : r - 1]; pts.push(V(D.x - 0.25 * step, 0.012, D.z + 0.45), V(D.x + 0.25 * step, 0.012, D.z + 0.45)); } }
  pts.push(b); return pts;
}
function cablePts(A, B) {               // A, B: { pos, n, item? }
  if (A.item && B.item && A.item === B.item && A.item.kind === 'rack') {
    const mid = A.pos.clone().add(B.pos).multiplyScalar(0.5).add(A.n.clone().multiplyScalar(0.14)); mid.y -= 0.06;
    return [A.pos, A.pos.clone().add(A.n.clone().multiplyScalar(0.07)), mid, B.pos.clone().add(B.n.clone().multiplyScalar(0.07)), B.pos];
  }
  const fa = A.pos.clone().add(A.n.clone().multiplyScalar(0.16)).setY(0.012), fb = B.pos.clone().add(B.n.clone().multiplyScalar(0.16)).setY(0.012);
  return [A.pos, A.pos.clone().add(A.n.clone().multiplyScalar(0.09)), A.pos.clone().add(A.n.clone().multiplyScalar(0.14)).setY(Math.max(0.1, A.pos.y * 0.4)), ...floorRoute(fa, fb), B.pos.clone().add(B.n.clone().multiplyScalar(0.14)).setY(Math.max(0.1, B.pos.y * 0.4)), B.pos.clone().add(B.n.clone().multiplyScalar(0.09)), B.pos];
}
const cables = new Map();               // link → Cable3D
const trailKey = l => [`${l.a.dev.name}|${l.a.name}`, `${l.b.dev.name}|${l.b.name}`].sort().join('~');
function trailPts(A, B, trail) {        // talaba yurgan iz bo'ylab yotgan kabel
  const fa = A.pos.clone().addScaledVector(A.n, 0.16).setY(0.012), fb = B.pos.clone().addScaledVector(B.n, 0.16).setY(0.012);
  return [A.pos, A.pos.clone().addScaledVector(A.n, 0.09), A.pos.clone().addScaledVector(A.n, 0.14).setY(Math.max(0.1, A.pos.y * 0.4)), fa, ...trail.map(([x, z]) => V(x, 0.012, z)), fb, B.pos.clone().addScaledVector(B.n, 0.14).setY(Math.max(0.1, B.pos.y * 0.4)), B.pos.clone().addScaledVector(B.n, 0.09), B.pos];
}
function drawLink(l) {
  const c = new Cable3D(l.cable in CABLE_COL ? l.cable : 'straight', (net.extra.cats || {})[trailKey(l)] || 'cat6'), A = anchorOf(l.a), B = anchorOf(l.b), tr = (net.extra.trails || {})[trailKey(l)];
  const rev = tr && tr.a !== `${l.a.dev.name}|${l.a.name}`; c.startPort = rev ? l.b : l.a;
  c.plug(A.pos, A.n); c.plug(B.pos, B.n); c.build(tr ? (rev ? trailPts(B, A, tr.p) : trailPts(A, B, tr.p)) : cablePts(A, B)); cables.set(l, c);
}
let H = null, heldPlug = null;
// har bir uzatilgan kadr kabel bo'ylab yorug' nuqta bo'lib yuradi: ARP — sariq, ICMP (ping) — yashil, DHCP — binafsha, boshqa — oq
const pulses = [], pulseGeo = new THREE.SphereGeometry(0.02, 12, 8), glowGeo = new THREE.SphereGeometry(0.06, 12, 8);
const txOrig = net.transmit.bind(net);
net.transmit = (port, frame) => { try { spawnPulse(port, frame); } catch { } return txOrig(port, frame); };
function spawnPulse(port, frame) {
  const l = port.link; if (!l || l.cable === 'console' || pulses.length > 80) return;
  const c = cables.get(l); if (!c || !c.curve) return;
  const pr = String(protoOf(frame) || ''); if (/STP|CDP|DTP|RIP|OSPF|EIGRP|VTP|LLDP/i.test(pr)) return;
  const col = /ARP/i.test(pr) ? 0xfacc15 : /ICMP/i.test(pr) ? 0x22c55e : /DHCP/i.test(pr) ? 0xa855f7 : 0xe0f2fe;
  const m = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: col, toneMapped: false }));
  const g = new THREE.Mesh(glowGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false })); m.add(g);
  scene.add(m); pulses.push({ m, c, t: 0, fwd: (c.startPort || l.a) === port, dur: Math.min(2.4, Math.max(0.7, c.len / 6)) });
}
function updatePulses(dt) {
  for (let i = pulses.length - 1; i >= 0; i--) {
    const q = pulses[i]; q.t += dt / q.dur;
    if (q.t >= 1 || !q.c.curve) { scene.remove(q.m); q.m.material.dispose(); pulses.splice(i, 1); continue; }
    q.m.position.copy(q.c.curve.getPointAt(q.fwd ? q.t : 1 - q.t)); q.m.children[0].scale.setScalar(1 + Math.sin(q.t * 40) * 0.25);
  }
}                           // qo'ldagi kabel: { type, A: port, anchor, c3d }
function simplifyTrail(t) {             // izdagi deyarli to'g'ri chiziqdagi nuqtalarni olib tashlash
  const out = [];
  for (const q of t) { if (out.length >= 2) { const a = out[out.length - 2], b = out[out.length - 1]; const cr = Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])); if (cr < 0.02) out.pop(); } out.push(q); }
  return out.map(([x, z]) => [+x.toFixed(2), +z.toFixed(2)]);
}
function holdUI() {
  const h = $('#hold'); h.classList.toggle('on', !!H); if (!H) return;
  h.innerHTML = ''; h.append(el('b', {}, el('i', { style: `background:${hex(catCol(H.type, H.cat))}` }), H.type === 'console' ? CABLE_UZ.console : `${CATS[H.cat].n} · ${CABLE_UZ[H.type]}`),
    el('div', { style: 'margin-top:4px;color:#475569' }, H.A ? `1-uchi: ${H.A.dev.name} · ${H.A.name}. Ikkinchi qurilmaga olib boring.` : "Uchlari bo'sh — birinchi qurilma portiga ulang."),
    el('div', { style: 'margin-top:6px;font-size:12px;color:#64748b', html: '<kbd>E</kbd> qurilma yonida — portga ulash · <kbd>Q</kbd> — kabelni qo\'yish' }));
}
function takeCable(type, cat = 'cat6') { if (H) dropCable(true); H = { type, cat, A: null, c3d: new Cable3D(type, cat) }; holdUI(); closeModal(); toast(`${type === 'console' ? 'Konsol' : CATS[cat].n + ' · ' + CABLE_UZ[type]} kabel olindi`, 'ok'); mark(); }
function dropCable(silent) { if (!H) return; H.c3d.dispose(); H = null; holdUI(); if (!silent) toast("Kabel qo'yildi"); }
function plugPort(p) {
  if (!H) return;
  if (p.link) return toast('Bu port band — avval uzing', 'warn');
  if (!H.A) { H.A = p; H.anchor = anchorOf(p); H.trail = []; H.c3d.plug(H.anchor.pos, H.anchor.n); holdUI(); closeModal(); toast(`Kabel ${p.dev.name} · ${p.name} ga ulandi. Endi ikkinchi uchini olib boring.`, 'ok', 3200); return; }
  if (p.dev === H.A.dev) return toast("Kabelning ikkala uchi bitta qurilmaga ulanmaydi", 'warn');
  const l = net.connect(H.A, p, H.type); if (!l) return toast("Ulab bo'lmadi", 'warn');
  const B = anchorOf(p); H.c3d.ends.forEach(e => scene.remove(e)); H.c3d.ends = []; H.c3d.plug(H.anchor.pos, H.anchor.n); H.c3d.plug(B.pos, B.n);
  const tr = simplifyTrail(H.trail || []); H.c3d.build(tr.length && (H.anchor.item !== B.item || H.anchor.item.kind !== 'rack') ? trailPts(H.anchor, B, tr) : cablePts(H.anchor, B)); cables.set(l, H.c3d);
  if (tr.length) (net.extra.trails ||= {})[trailKey(l)] = { a: `${H.A.dev.name}|${H.A.name}`, p: tr };
  (net.extra.cats ||= {})[trailKey(l)] = H.cat;
  const ok = net.cableOk(l), need = net.correctCable(l.a, l.b);
  H = null; holdUI(); closeModal(); save();
  if (ok) toast(`Ulandi: ${l.a.dev.name} ${shortIf(l.a.name)} ↔ ${l.b.dev.name} ${shortIf(l.b.name)} (${CABLE_UZ[l.cable]})`, 'ok', 3400);
  else toast(`Kabel ulandi, lekin aloqa yo'q: bu ikki port uchun ${CABLE_UZ[need] || CABLE_NAME[need] || need} kabel kerak. Port chirog'i qizil.`, 'warn', 5200);
}
// qurilma paneliga yaqinlashib, port panelini ochish (kabel uchi sichqoncha bilan sudrab ulanadi)
let ppOpen = false;
async function openPorts(it) {
  if (busy || ppOpen) return;
  if (!fp && Math.hypot(it.stand.x - P.position.x, it.stand.z - P.position.z) > 1.4) { const ok = await walkTo(it.stand); if (!ok) return; faceItem(it); }
  const devs = it.kind === 'pc' ? [it.dev] : it.devs.map(n => net.byName(n));
  // kamera qurilma paneliga yaqinlashadi
  const look = it.kind === 'pc' ? it.portWorld('FastEthernet0') : anchorOf([...devs[0].ifaces.values()][0]).pos, n = it.kind === 'pc' ? anchorOf(it.dev.ifaces.get('FastEthernet0')).n : it.n.clone();
  if (it.kind === 'rack' && it.id !== 'swtable') look.y = it.center.y; ppOpen = true; busy = true; if (document.pointerLockElement) document.exitPointerLock();
  await new Promise(r => { camTw = { t: 0, dur: 0.55, p0: camera.position.clone(), p1: look.clone().addScaledVector(n, it.kind === 'rack' ? (it.id === 'swtable' ? 0.7 : 1.0) : 0.55).add(V(0, it.id === 'swtable' ? 0.35 : 0.08, 0)), l0: camT.clone(), l1: look, hold: true, done: r }; });
  const back = () => { const tp = fp ? { pos: avatar.eyeWorld(), tgt: avatar.eyeWorld().add(V(-Math.sin(yaw), Math.sin(pitch), -Math.cos(yaw))) } : tpPose(); camTw = { t: 0, dur: 0.45, p0: camera.position.clone(), p1: tp.pos, l0: camT.clone(), l1: tp.tgt, hold: false, done: () => { busy = false; ppOpen = false; } }; };
  openPortPanel({
    title: `${it.label} — ${it.kind === 'pc' ? 'tizim blokining orqa paneli' : 'old panel'}`, devs, net,
    held: H ? { type: H.type, label: CABLE_UZ[H.type], color: hex(catCol(H.type, H.cat)) } : null,
    ok: q => { const k = portKind(q); if (H.type === 'console' ? k !== 'console' : k !== 'eth') return 'bu kabel uchun mos emas'; if (H.A && q.dev === H.A.dev) return 'kabelning ikkinchi uchi boshqa qurilmaga'; return ''; },
    onPlug: q => { plugPort(q); back(); }, onUnplug: (l, q) => { unplugToHand(l, q); back(); }, onClose: back, sound: k => plugSound(k)
  });
}
// talaba portga borib, qo'li bilan ulagichni portga kiritadi
async function plugWithHands(p) {
  if (!H || busy) return; if (p.link) return toast('Bu port band — avval uzing', 'warn');
  if (H.A && p.dev === H.A.dev) return toast("Kabelning ikkala uchi bitta qurilmaga ulanmaydi", 'warn');
  closeModal(); busy = true;
  const A = anchorOf(p), stand = A.pos.clone().addScaledVector(A.n, 0.55).setY(0); collide(stand);
  const ok = await walkTo(stand);
  if (!ok) { busy = false; toast("Portga yetib bo'lmadi — yaqinroq boring va qayta urinib ko'ring", 'warn'); return; }
  P.rotation.y = Math.atan2(A.pos.x - P.position.x, A.pos.z - P.position.z);
  const lean = Math.max(0, Math.min(0.5, (1.25 - A.pos.y) * 0.6)), h0 = avatar.handWorld('R'), pre = A.pos.clone().addScaledVector(A.n, 0.16), ins = A.pos.clone().addScaledVector(A.n, 0.035);
  avatar.lookAt(A.pos);
  await tween(0.6, k => { const e = ease(k); avatar.lean = lean * e; handR = h0.clone().lerp(pre, e); });
  await tween(0.45, k => { handR = pre.clone().lerp(ins, ease(k)); });
  plugPort(p);
  await tween(0.4, k => { avatar.lean = lean * (1 - ease(k)); handR = ins.clone().lerp(pre, ease(k)); });
  handR = null; avatar.lookAt(null); avatar.lean = 0; busy = false;
}
function unplugToHand(l, q) {
  if (H) { toast("Qo'lingizda boshqa kabel bor — avval uni ulang yoki Q bilan qo'ying", 'warn'); return; }
  const other = l.a === q ? l.b : l.a, tr = (net.extra.trails || {})[trailKey(l)], type = l.cable in CABLE_COL ? l.cable : 'straight', cat = (net.extra.cats || {})[trailKey(l)] || 'cat6';
  let trail = tr ? (tr.a === `${other.dev.name}|${other.name}` ? tr.p.slice() : tr.p.slice().reverse()) : [];
  unplug(l, true);
  H = { type, cat, A: other, anchor: anchorOf(other), trail, c3d: new Cable3D(type, cat) }; H.c3d.plug(H.anchor.pos, H.anchor.n); holdUI();
  toast(`Kabel ${q.dev.name} · ${shortIf(q.name)} dan sug'urildi va qo'lingizda. Ikkinchi uchi ${other.dev.name} · ${shortIf(other.name)} da ulanganicha qoldi.`, 'ok', 4200);
}
function unplug(l, quiet) { if (net.extra.trails) delete net.extra.trails[trailKey(l)]; net.unlink(l); const c = cables.get(l); if (c) c.dispose(); cables.delete(l); save(); if (!quiet) toast('Kabel uzildi'); }

// ---------------- modal oynalar ----------------
function openModal(title, body) { $('#modT').textContent = title; const b = $('#modB'); b.innerHTML = ''; b.append(...[body].flat()); $('#mod .dlg').classList.remove('wide'); $('#mod').classList.add('on'); }
function closeModal() { $('#mod').classList.remove('on'); }
$('#modX').onclick = closeModal; $('#mod').onclick = e => { if (e.target.id === 'mod') closeModal(); };
// kabelni o'zi tayyorlash: avval qaysi tur kerakligi tanlanadi
function makeCable(cat) {
  const go = want => { closeModal(); lab215.giveTool('crimper'); openCrimp3D({ color: CATS[cat].col, name: CATS[cat].n, want, onDone: type => takeCable(type, cat) }); };
  openModal("Qanday kabel tayyorlaysiz?", [el('button', { class: 'cbtn', onclick: () => go('straight') }, el('i', { style: `background:${hex(CATS[cat].col)}` }), el('div', {}, el('b', {}, "To'g'ri (straight-through) — T568B ↔ T568B"), el('small', {}, 'Turli qurilmalar: kompyuter ↔ switch, switch ↔ router'))), el('button', { class: 'cbtn', onclick: () => go('cross') }, el('i', { style: `background:${hex(CATS[cat].col)};outline:2px dashed #f97316` }), el('div', {}, el('b', {}, 'Kesishgan (cross-over) — T568A ↔ T568B'), el('small', {}, "Bir xil turdagilar: kompyuter ↔ kompyuter, switch ↔ switch")))]);
}
function cableChooser() {
  let pick = null;
  const render = () => { openModal('Kabel stendi — rulondan kabel tanlang', [
    el('table', { class: 'ctab' },
      el('thead', {}, el('tr', {}, ...[['🔌', 'Kategoriya'], ['〰️', 'Chastota'], ['⏱️', 'Maks. tezlik'], ['📏', 'Maks. masofa'], ['🏠', 'Qayerda ishlatiladi']].map(([i, t]) => el('th', {}, el('span', {}, i), t)))),
      el('tbody', {}, ...Object.entries(CATS).map(([k, c]) => el('tr', { class: pick === k ? 'on' : '', onclick: () => { pick = k; render(); } },
        el('td', { class: 'ct-n' }, el('span', { class: 'reel-ic', style: `--c:${hex(c.col)}` }), el('b', { style: `color:${k === 'cat6e' ? '#64748b' : hex(c.col)}` }, c.n)),
        el('td', {}, c.fq), el('td', {}, el('b', {}, c.sp), c.sp2 ? el('small', {}, c.sp2) : ''),
        el('td', { class: c.short ? 'ct-red' : '' }, c.dist), el('td', { class: 'ct-use' }, el('span', {}, c.ic), c.use))))),
    pick ? el('div', { class: 'reel-wire' }, el('div', { class: 'reel-d' }, el('b', {}, CATS[pick].n + ': '), CATS[pick].d), el('div', { class: 'reel-q' }, `${CATS[pick].n} kabelining uchlariga RJ45 qanday siqilgan bo'lsin?`),
      el('button', { class: 'cbtn', onclick: () => takeCable('straight', pick) }, el('i', { style: `background:${hex(CATS[pick].col)}` }), el('div', {}, el('b', {}, "To'g'ri (straight-through) — T568B ↔ T568B"), el('small', {}, 'Turli qurilmalar: kompyuter ↔ switch, switch ↔ router'))),
      el('button', { class: 'cbtn', onclick: () => takeCable('cross', pick) }, el('i', { style: `background:${hex(CATS[pick].col)};outline:2px dashed #f97316` }), el('div', {}, el('b', {}, 'Kesishgan (cross-over) — T568A ↔ T568B'), el('small', {}, "Bir xil turdagilar: kompyuter ↔ kompyuter, switch ↔ switch")))) : el('div', { class: 'reel-q' }, "Avval rulonni tanlang."),
    el('button', { class: 'cbtn', onclick: () => takeCable('console') }, el('i', { style: 'background:#38bdf8' }), el('div', {}, el('b', {}, 'Konsol kabeli (rollover, havorang)'), el('small', {}, "Kompyuterning RS 232 porti ↔ switch/routerning Console porti — qurilmani sozlash uchun"))),
    pick ? el('button', { class: 'cbtn', onclick: () => makeCable(pick) }, el('img', { src: 'img/panels/tool-crimper.png', alt: '', style: 'width:64px;height:40px;object-fit:contain' }), el('div', {}, el('b', {}, "O'zim tayyorlayman: RJ45 ni qisqich bilan siqish"), el('small', {}, "Qobiqni kesish, 8 simni terish, siqish va testerda tekshirish"))) : '',
    H ? el('button', { class: 'btn ghost', onclick: () => { dropCable(); closeModal(); } }, "Qo'limdagi kabelni qaytarish") : ''
  ]); $('#mod .dlg').classList.add('wide'); };
  render();
}
function portsDialog(it) {
  const devs = it.kind === 'pc' ? [it.dev] : it.devs.map(n => net.byName(n));
  const body = [];
  if (H) body.push(el('p', { style: 'margin:0 0 8px;color:#475569;font-size:13px' }, `Qo'lingizda: ${CABLE_UZ[H.type]} kabel${H.A ? ` (1-uchi ${H.A.dev.name} · ${H.A.name})` : ''}. Ulash uchun bo'sh portni bosing.`));
  else body.push(el('p', { style: 'margin:0 0 8px;color:#475569;font-size:13px' }, "Kabel ulash uchun avval kabel qutisidan kabel oling. Band portni bosib kabelni uzish mumkin."));
  if (it.kind === 'pc') body.push(el('div', { style: 'margin-bottom:10px;display:flex;gap:8px' }, el('button', { class: 'btn', onclick: () => { closeModal(); useComputer(it); } }, 'Kompyuterda ishlash'), el('button', { class: 'btn ghost', onclick: () => { closeModal(); openPorts(it); } }, 'Orqa panel (kabel)')), el('div', { style: 'font-size:13px;color:#334155;margin-bottom:8px' }, `IP: ${nic(it.dev).ip || '—'} / ${nic(it.dev).mask || '—'} · shlyuz: ${it.dev.gateway || '—'}`));
  if (it.console) body.push(el('div', { style: 'margin-bottom:10px' }, el('button', { class: 'btn', onclick: () => { closeModal(); useComputer(serverItem()); } }, 'Server0 konsoli (KVM) — buyruqlar yozish')));
  for (const d of devs) {
    const ps = [...d.ifaces.values(), d.console, d.rs232].filter(Boolean);
    body.push(el('div', { class: 'dev-h' }, d.name, el('small', {}, `${d.model}${isOn(d) ? '' : " · o'chiq"}`)));
    body.push(el('div', { class: 'ports' }, ...ps.map(p => {
      const l = p.link, q = l && (l.a === p ? l.b : l.a), k = portKind(p);
      const can = H ? (!l && (H.type === 'console' ? k === 'console' : k === 'eth')) : !!l;
      const pb = el('button', { class: 'pbtn' + (l ? ' used' : ''), disabled: can ? null : '', title: l ? 'Bosing — kabelni uzib qo\'lga olish' : '', onclick: () => { if (H) { closeModal(); openPorts(it); return; } else if (l) { closeModal(); unplugToHand(l, p); } } },
        el('b', {}, p.name), el('small', {}, l ? `→ ${q.dev.name} ${shortIf(q.name)} · ${CABLE_UZ[l.cable] || l.cable}${net.cableOk(l) ? '' : ' ✗'}` : k === 'console' ? 'konsol porti · bo\'sh' : "bo'sh"));
      return l && !H ? el('div', { class: 'pwrap' }, pb, el('button', { class: 'pdel', type: 'button', title: "Kabelni butunlay o'chirish", 'aria-label': "Kabelni butunlay o'chirish", onclick: () => { unplug(l); closeModal(); portsDialog(it); } }, '✕')) : pb;
    })));
  }
  openModal(it.label, body);
}
// barcha tortilgan kabellar ro'yxati: noto'g'ri ulangan yoki keraksiz kabelni o'chirish
function cableManager() {
  const desc = l => `${l.a.dev.name} · ${shortIf(l.a.name)}  ↔  ${l.b.dev.name} · ${shortIf(l.b.name)}`;
  const render = () => {
    const bad = net.links.filter(l => !net.cableOk(l));
    openModal("Tortilgan kabellar", [
      el('p', { style: 'margin:0 0 10px;color:#475569;font-size:13px;line-height:1.5' }, "Noto'g'ri turdagi yoki keraksiz kabelni o'chiring. ✗ belgisi — kabel turi bu ikki qurilma uchun mos emas (masalan, ikki kompyuter orasida to'g'ri kabel)."),
      H ? el('button', { class: 'btn ghost', style: 'margin-bottom:10px', onclick: () => { dropCable(); render(); } }, "Qo'ldagi kabelni tashlash") : null,
      bad.length ? el('button', { class: 'btn', style: 'margin-bottom:10px', onclick: () => { for (const l of bad) unplug(l, true); toast("Noto'g'ri kabellar o'chirildi", 'ok'); render(); } }, `Noto'g'ri kabellarni o'chirish (${bad.length})`) : null,
      net.links.length ? el('div', { class: 'cblist' }, ...net.links.map(l => el('div', { class: 'cbrow' + (net.cableOk(l) ? '' : ' bad') }, el('i', { style: `background:${hex(catCol(l.cable, l.cat))}` }), el('div', {}, el('b', {}, desc(l)), el('small', {}, `${CABLE_UZ[l.cable] || l.cable}${net.cableOk(l) ? '' : " · ✗ mos emas"}`)), el('button', { class: 'pdel', type: 'button', title: "O'chirish", onclick: () => { unplug(l); render(); } }, '✕')))) : el('p', { style: 'color:#64748b' }, "Hali kabel tortilmagan.")
    ].filter(Boolean));
  };
  render();
}
{ const b = el('button', { class: 'tb', id: 'bCables', title: "Tortilgan kabellar: ko'rish va o'chirish (K)", onclick: () => cableManager() }, 'Kabellar'); $('#bCam').after(b); }
addEventListener('keydown', e => { if (e.code === 'KeyK' && !e.repeat && !using && !busy && !$('#mod').classList.contains('on') && !/INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) cableManager(); });
// texnik o'z noutbukini konsol kabeli bilan qurilmaning Console portiga ulaydi (real amaliyotdagidek)
function consoleChooser(it) {
  const devs = it.devs.map(n => net.byName(n)).filter(d => d.console);
  const go = d => { closeModal(); useComputer(lapItem(it, d)); };
  if (devs.length === 1 && !it.console) return go(devs[0]);
  openModal(`${it.label} — boshqaruv`, [
    el('p', { style: 'margin:0 0 10px;color:#475569;font-size:13px;line-height:1.5' }, "Switch va router ekransiz qurilmalar — ular konsol porti orqali boshqariladi. Konsol noutbuki havorang konsol kabeli bilan qurilmaning Console portiga ulanadi va PuTTY da Cisco IOS buyruqlari yoziladi."),
    ...devs.map(d => el('button', { class: 'cbtn', onclick: () => go(d) }, el('i', { style: 'background:#38bdf8' }), el('div', {}, el('b', {}, `${d.name} — konsol (CLI)`), el('small', {}, `${d.model} · Console port · 9600 bit/s`)))),
    ...(it.extraConsole ? it.extraConsole().map(x => el('button', { class: 'cbtn', onclick: () => { closeModal(); x.run(); } }, el('i', { style: 'background:#64748b' }), el('div', {}, el('b', {}, x.label), el('small', {}, x.sub)))) : []),
    it.console ? el('button', { class: 'cbtn', onclick: () => { closeModal(); useComputer(serverItem()); } }, el('i', { style: 'background:#64748b' }), el('div', {}, el('b', {}, 'Server0 — KVM konsol'), el('small', {}, 'Serverning klaviatura/monitor konsoli (Windows Server)'))) : ''
  ]);
}
function lapItem(rk, d) { const u = units.find(x => x.dev === d); return { id: 'lap-' + d.name, kind: 'laptop', dev: d, peer: d, label: `${d.name} (konsol noutbuki)`, unit: u, n: rk.n }; }
const serverItem = () => { const r = items.find(i => i.id === 'rack2'); return r.srv || (r.srv = { id: 'Server0', kind: 'server', dev: net.byName('Server0'), label: 'Server0 (KVM konsol)', unit: units.find(u => u.dev.name === 'Server0'), rack: r }); };

// ---------------- boshqaruv ----------------
const keys = {}; let yaw = Math.PI / 2, pitch = -0.05, dist = 3.2, fp = true, auto = null, using = null, camTw = null;
const moveDir = V(), lastDir = V();
let vy = 0, jumpY = 0, baseY = 0, lastStep = 0;
addEventListener('keydown', e => {
  if ($('#os').classList.contains('on')) return;
  if (e.target.closest && e.target.closest('input, textarea')) return;
  if (lab215.modal || document.querySelector('.cr3-ov')) return;
  keys[e.code] = true;
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) { if (auto && !busy) { auto.res && auto.res(false); auto = null; } e.preventDefault(); }
  if (e.code === 'KeyE') { if ($('#mod').classList.contains('on')) closeModal(); else if (near && !busy) interact(near); else if (nearPoster) openPoster(nearPoster); }
  if ((e.code === 'KeyC' || e.code === 'KeyB') && near && !busy && !$('#mod').classList.contains('on')) interact(near, e.code === 'KeyC' ? 'C' : 'B');
  if (e.code === 'KeyQ' && !busy && !lab215.putBack()) dropCable();
  if (e.code === 'Space' && !using && !busy && jumpY === 0 && vy === 0) { vy = 2.9; noiseHit(0.05, 900, 1, 0.12); }
  if (e.code === 'KeyV') toggleCam();
  if (e.code === 'Escape') { closeModal(); $('#help').classList.remove('on'); }
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
function toggleCam() { fp = !fp; $('#bCam').textContent = 'Kamera: ' + (fp ? '1-shaxs' : '3-shaxs'); pitch = fp ? -0.05 : 0.32; document.body.classList.toggle('fp', fp); if (!fp && document.pointerLockElement) document.exitPointerLock(); }
document.body.classList.add('fp', 'unlocked');
document.addEventListener('pointerlockchange', () => document.body.classList.toggle('unlocked', !document.pointerLockElement));
let sens = +(localStorage.getItem('netlab.oxu.sens') || 1), invY = localStorage.getItem('netlab.oxu.inv') === '1';
const look = (dx, dy) => { yaw -= dx * sens; pitch = Math.max(-1.3, Math.min(1.3, pitch - dy * sens * (invY ? -1 : 1))); };
addEventListener('mousemove', e => { if (document.pointerLockElement !== canvas || using || busy) return; look(e.movementX * 0.0022, e.movementY * 0.0022); });
$('#bCam').onclick = toggleCam;
const lockPointer = () => { try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch { } };
let drag = null; const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
const joy = touchJoystick(canvas, { enabled: () => !using && !busy && !modal() && !$('#os').classList.contains('on') });
canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId }; try { canvas.setPointerCapture(e.pointerId); } catch { } canvas.focus(); });
canvas.addEventListener('pointermove', e => {
  if (drag && e.pointerId === drag.id && e.buttons) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; yaw -= dx * 0.0055; pitch = Math.max(fp ? -1.2 : -0.25, Math.min(fp ? 1.2 : 1.25, pitch + dy * (fp ? -0.004 : 0.004))); return; }
  const it = pick(e); document.body.classList.toggle('hover', !!it); hoverItem = it;
});
canvas.addEventListener('pointerup', e => {
  if (drag && drag.id !== e.pointerId) return;
  if (drag && drag.moved < 6) {
    if (isTouch() && !using && !busy && !modal()) { const it = pick(e); drag = null; if (near && (!it || it === near)) interact(near); else if (it) goTo(it); else if (nearPoster) openPoster(nearPoster); return; }      // telefonda narsaga teginish — yaqinda bo'lsa ishlatish, uzoqda bo'lsa yurib borish
    if (fp && !using && !busy && !document.pointerLockElement && !modal()) { lockPointer(); drag = null; return; }
    if (document.pointerLockElement) { if (near && !busy) interact(near); else if (nearPoster) openPoster(nearPoster); }
    else { const it = pick(e); if (it) goTo(it); }
  }
  drag = null;
});
// 1-shaxsda: touchpadda ikki barmoq bilan surish yoki g'ildirak — atrofga qarash; 3-shaxsda — masofa
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (fp && !e.ctrlKey) { if (!using && !busy) { const k = e.deltaMode === 1 ? 16 : 1; look(e.deltaX * k * 0.0028, e.deltaY * k * 0.0028); } return; }
  dist = Math.max(1.2, Math.min(6, dist * (e.deltaY > 0 ? 1.1 : 0.9)));
}, { passive: false });
let hoverItem = null;
function pick(e) { if (using) return null; mouse.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(mouse, camera); const h = ray.intersectObjects(pickMeshes)[0]; return h ? h.object.userData.item : null; }
// animatsiyalar (tween) — har kadrda step() ichida yangilanadi
const anims = [], ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const tween = (dur, f) => new Promise(res => anims.push({ t: 0, dur, f, res }));
let busy = false, handR = null, handL = null;      // busy — qo'l harakati/o'tirish davom etmoqda
// avtomatik yurish (obyektni bosganda)
// qo'l ishi: odam joyiga boradi, jihozga yuzlanadi va animatsiya tugaguncha boshqaruv to'xtaydi
async function actAt(f, it) { if (busy || using) return; if (it && Math.hypot(it.stand.x - P.position.x, it.stand.z - P.position.z) > 0.35) await walkTo(it.stand); if (busy || using) return; busy = true; if (it) faceItem(it); try { await f({ tween, ease }); } finally { busy = false; } }
function goTo(it) { if (busy || using) return; walkTo(it.stand).then(ok => { if (ok) { faceItem(it); setTimeout(() => interact(it), 200); } }); }
function walkTo(target) { return new Promise(res => routeTo(target, res)); }
// yo'l topish: 20 sm to'rda A* (devorlar, eshiklar, mebel hisobga olinadi), so'ng to'g'ri chiziqlar bilan silliqlash
const GS = 0.2, GX0 = -12, GZ0 = -4.5, GW = Math.round(21 / GS) + 1, GH = Math.round(9 / GS) + 1;
let grid = null;
function buildGrid() {
  grid = new Uint8Array(GW * GH); const m = RAD + 0.03;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = GX0 + i * GS, z = GZ0 + j * GS;
    let b = x < -11.8 || x > 8.8 || z < -4.3 || z > 4.3;
    for (const c of world.colliders) if (!b && x > c.x0 - m && x < c.x1 + m && z > c.z0 - m && z < c.z1 + m) b = true;
    grid[j * GW + i] = b ? 1 : 0;
  }
}
const cellOf = p => [Math.max(0, Math.min(GW - 1, Math.round((p.x - GX0) / GS))), Math.max(0, Math.min(GH - 1, Math.round((p.z - GZ0) / GS)))];
const free = (i, j) => i >= 0 && j >= 0 && i < GW && j < GH && !grid[j * GW + i];
function nearestFree([i, j]) { if (free(i, j)) return [i, j]; for (let r = 1; r < 8; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) if (free(i + di, j + dj)) return [i + di, j + dj]; return [i, j]; }
function los(a, b) { const d = a.distanceTo(b), n = Math.ceil(d / 0.08); for (let k = 1; k < n; k++) { const p = a.clone().lerp(b, k / n), [i, j] = cellOf(p); if (!free(i, j)) return false; } return true; }
function findPath(S, T) {
  if (!grid) buildGrid();
  const [si, sj] = nearestFree(cellOf(S)), [ti, tj] = nearestFree(cellOf(T)), N = GW * GH;
  const g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), open = [[0, sj * GW + si]], done = new Uint8Array(N);
  g[sj * GW + si] = 0; const goal = tj * GW + ti, h = c => Math.hypot(c % GW - ti, Math.floor(c / GW) - tj);
  while (open.length) {
    let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
    const [, c] = open.splice(bi, 1)[0]; if (done[c]) continue; done[c] = 1; if (c === goal) break;
    const ci = c % GW, cj = Math.floor(c / GW);
    for (const [di, dj, w] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]) {
      const ni = ci + di, nj = cj + dj; if (!free(ni, nj) || (di && dj && (!free(ci + di, cj) || !free(ci, cj + dj)))) continue;
      const nc = nj * GW + ni, ng = g[c] + w; if (ng < g[nc]) { g[nc] = ng; from[nc] = c; open.push([ng + h(nc), nc]); }
    }
  }
  if (from[goal] < 0 && goal !== sj * GW + si) return null;
  const cells = []; for (let c = goal; c >= 0; c = from[c]) { cells.push(V(GX0 + (c % GW) * GS, 0, GZ0 + Math.floor(c / GW) * GS)); if (c === sj * GW + si) break; }
  cells.reverse(); const raw = [S.clone(), ...cells.slice(1), T.clone()], out = [raw[0]];
  for (let k = 1; k < raw.length; k++) if (k === raw.length - 1 || !los(out[out.length - 1], raw[k + 1])) out.push(raw[k]);
  return out.slice(1);
}
function routeTo(target, res) {
  if (auto && auto.res) auto.res(false);
  const S = P.position.clone().setY(0), T = target.clone().setY(0);
  const pts = findPath(S, T) || [T];
  auto = { pts, i: 0, res, stuck: 0, last: P.position.clone() };
}
let near = null, nearPoster = null;
function interact(it, key = 'E') {
  if (using || busy) return;
  if (it.onInteract && it.onInteract(key, !!H)) return;
  if (key === 'B') return it.kind === 'cablebox' ? cableChooser() : portsDialog(it);
  if (key === 'C') { if (it.kind === 'pc') return useComputer(it, 'con'); if (it.kind === 'rack') return consoleChooser(it); return; }
  if (it.kind === 'cablebox') return H ? (dropCable(), toast('Kabel qutiga qaytarildi')) : cableChooser();
  if (it.kind === 'pc') return H ? openPorts(it) : useComputer(it);
  if (it.kind === 'rack') return openPorts(it);
}
const hintOf = it => it.hint ? it.hint(!!H) : it.kind === 'cablebox' ? `<kbd>E</kbd> ${H ? 'Kabelni qutiga qaytarish' : 'Kabel olish'}` :
  it.kind === 'pc' ? `<b>${it.label}</b> &nbsp; <kbd>E</kbd> ${H ? 'Kabel ulash' : "O'tirish va ishlash"} &nbsp;|&nbsp; <kbd>C</kbd> Konsol CLI &nbsp;|&nbsp; <kbd>B</kbd> Qurilma ma'lumoti` :
  `<b>${it.label}</b> &nbsp; <kbd>E</kbd> ${H ? 'Kabel ulash' : 'Portlar (kabel uzish)'} &nbsp;|&nbsp; <kbd>C</kbd> ${it.console ? 'Konsol: SW2 / R2 / Server0' : 'Konsol (CLI) — buyruq yozish'} &nbsp;|&nbsp; <kbd>B</kbd> Qurilma ma'lumoti`;

// ---------------- harakat va to'qnashuv ----------------
const RAD = 0.26;
function collide(p) {
  for (const c of world.colliders) {
    const cx = Math.max(c.x0, Math.min(p.x, c.x1)), cz = Math.max(c.z0, Math.min(p.z, c.z1)), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 < RAD * RAD) {
      if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (RAD - d) / d; p.x += dx * k; p.z += dz * k; }
      else { const l = p.x - c.x0, r = c.x1 - p.x, b = p.z - c.z0, t = c.z1 - p.z, m = Math.min(l, r, b, t); if (m === l) p.x = c.x0 - RAD; else if (m === r) p.x = c.x1 + RAD; else if (m === b) p.z = c.z0 - RAD; else p.z = c.z1 + RAD; }
    }
  }
  p.x = Math.max(-11.85, Math.min(8.85, p.x)); p.z = Math.max(-4.35, Math.min(4.35, p.z));
}
let spd = 0;
function updateMove(dt) {
  if (using || modal() || (busy && !auto)) { spd = 0; lastDir.set(0, 0, 0); avatar.walk.speed += (0 - avatar.walk.speed) * Math.min(1, dt * 10); return; }
  // strelkalar — qarash (chap/o'ng burilish, yuqori/past), WASD — yurish
  if (!using && !busy) { const ty = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0), tp = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0); if (ty || tp) { yaw += ty * 1.9 * sens * dt; pitch = Math.max(-1.3, Math.min(1.3, pitch + tp * 1.3 * sens * dt)); } }
  let f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - joy.y, r = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + joy.x;
  const fw = V(-Math.sin(yaw), 0, -Math.cos(yaw)), rt = V(-fw.z, 0, fw.x);
  moveDir.set(0, 0, 0).addScaledVector(fw, f).addScaledVector(rt, r);
  let target = 0, run = keys.ShiftLeft || keys.ShiftRight || Math.hypot(joy.x, joy.y) > 0.92;
  if (auto) {
    const tp = auto.pts[auto.i], d = V(tp.x - P.position.x, 0, tp.z - P.position.z), L = d.length();
    if (L < (auto.i === auto.pts.length - 1 ? 0.14 : 0.4)) { auto.i++; if (auto.i >= auto.pts.length) { const a = auto; auto = null; spd = 0; a.res && a.res(true); } }
    else { moveDir.copy(d.normalize()); run = L > 4.5; if (auto.i === auto.pts.length - 1 && L < 0.8) auto.slow = Math.max(0.35, L / 0.8); else auto.slow = 1; }
    if (auto) { auto.stuck = P.position.distanceTo(auto.last) < 0.004 ? auto.stuck + dt : 0; auto.last.copy(P.position); if (auto.stuck > 0.8) { const a = auto; auto = null; a.res && a.res(false); toast("Yo'l to'silgan — qo'lda yaqinlashing (WASD)", 'warn'); } }
  }
  if (moveDir.lengthSq() > 0.01) { moveDir.normalize(); target = (run ? 3.5 : 1.85) * (auto ? auto.slow || 1 : 1); }
  // tezlanish odamniki kabi: turgan joydan yurishga ~0.2 s; tana: avto-yurishda — yo'nalishga, qo'lda — kamera oldiga (yon/orqaga yurganda ham)
  spd += (target - spd) * Math.min(1, dt * (target > spd ? 9 : 11));
  if (moveDir.lengthSq() > 0.01) {
    let want;
    if (auto || fp) want = Math.atan2(moveDir.x, moveDir.z);
    else { const body = fw.clone().multiplyScalar(f > 0 ? 1 : f < 0 ? 1 : 0.55).addScaledVector(rt, (f < 0 ? -r : r) * (f === 0 ? 0.85 : 0.45)); want = Math.atan2(body.x, body.z); }
    let dy = want - P.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); P.rotation.y += dy * Math.min(1, dt * 8);
  }
  if (spd > 0.02 && lastDir.lengthSq() > 0.01) { P.position.addScaledVector(lastDir, spd * dt); collide(P.position); }
  if (moveDir.lengthSq() > 0.01) lastDir.copy(moveDir);
  baseY += (groundY(P.position.x, P.position.z) - baseY) * Math.min(1, dt * 12);
  if (vy !== 0 || jumpY > 0) { vy -= 9.8 * dt; jumpY += vy * dt; if (jumpY <= 0) { jumpY = 0; vy = 0; stepSound(P.position.x > 3); stepSound(P.position.x > 3); } }
  P.position.y = baseY + jumpY; avatar.air = Math.min(1, jumpY / 0.25);
  avatar.walk.speed = Math.min(1.15, spd / 2.4);
  avatar.lean = busy ? avatar.lean : (keys.KeyS || keys.ArrowDown) && !auto ? -0.05 : 0;
}
function faceItem(it) { const c = it.kind === 'pc' ? it.screenW : it.center; P.rotation.y = Math.atan2(c.x - P.position.x, c.z - P.position.z); }

// ---------------- kamera ----------------
const camT = V(), camP = V();
function updateCamera(dt) {
  if (camTw) {
    camTw.t = Math.min(1, camTw.t + dt / camTw.dur); const k = camTw.t < 0.5 ? 2 * camTw.t * camTw.t : 1 - Math.pow(-2 * camTw.t + 2, 2) / 2;
    camera.position.lerpVectors(camTw.p0, camTw.p1, k); camT.lerpVectors(camTw.l0, camTw.l1, k); camera.lookAt(camT);
    if (camTw.t >= 1) { const f = camTw.done; if (!camTw.hold) camTw = null; else camTw.done = null; f && f(); }
    return;
  }
  if (fp) {
    const e = avatar.eyeWorld(); camera.position.copy(e); camera.position.y += Math.sin(avatar.walk.phase * 2) * 0.018 * Math.min(1, avatar.walk.speed);   // qadam tebranishi
    if (using || busy) { let dy = P.rotation.y + Math.PI - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw += dy * Math.min(1, dt * 8); pitch += ((avatar.sit > 0.5 ? -0.32 : -0.42) - pitch) * Math.min(1, dt * 4); }
    else P.rotation.y = yaw + Math.PI;
    camT.set(e.x - Math.sin(yaw) * Math.cos(pitch), e.y + Math.sin(pitch), e.z - Math.cos(yaw) * Math.cos(pitch)); camera.lookAt(camT); avatar.model.visible = false; return;
  }
  avatar.model.visible = true;
  const { pos, tgt } = tpPose(); camP.copy(pos);
  camera.position.lerp(camP, Math.min(1, dt * 10)); camT.lerp(tgt, Math.min(1, dt * 12)); camera.lookAt(camT);
}
// 3-shaxs kamera holati (devorga to'qnashmasdan)
function tpPose() {
  const tgt = P.position.clone().add(V(0, 1.45, 0));
  const dir = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  let d = dist; ray.set(tgt, dir); ray.far = dist; const hit = ray.intersectObjects(world.walls.children)[0]; ray.far = Infinity;
  if (hit) d = Math.max(0.35, hit.distance - 0.18);
  const pos = tgt.clone().addScaledVector(dir, d); pos.y = Math.min(CEIL - 0.12, Math.max(0.3, pos.y));
  return { pos, tgt };
}

// ---------------- kompyuter (to'liq ekran) ----------------
const OS = { it: null, app: 'cmd', sh: null, input: '', cur: 0, hi: -1, typing: null, dirty: true };
const shellHooks = it => ({ change: () => { OS.dirty = true; it.mdirty = true; saveSoon(); }, config: () => { saveSoon(); mark(); }, exit: () => closeComputer(), ping: (d, ip) => { (net.extra.pings ||= {})[d.name + '>' + ip] = true; saveSoon(); mark(); }, pingFail: (d, ip) => { (net.extra.fails ||= {})[d.name + '>' + ip] = true; saveSoon(); mark(); } });
function cmdOf(it) { return it.cmd || (it.cmd = new CmdShell(it.dev, net, shellHooks(it))); }
for (const it of items) if (it.kind === 'pc') { cmdOf(it); it.app = 'cmd'; it.mdirty = true; }
function screenRect(it) {
  let pts;
  if (it.unit) { const u = it.unit; pts = [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([a, b]) => u.group.localToWorld(V(a * u.width, b * u.h, 0))); }
  else { const n = it.screenN, up = V(0, 1, 0), rt = V().crossVectors(up, n).normalize(), w = 0.69 / 2, h = 0.38 / 2; pts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => it.screenW.clone().addScaledVector(rt, a * w).addScaledVector(up, b * h)); }
  const s = pts.map(p => p.project(camera)).map(p => [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]);
  const x0 = Math.min(...s.map(p => p[0])), x1 = Math.max(...s.map(p => p[0])), y0 = Math.min(...s.map(p => p[1])), y1 = Math.max(...s.map(p => p[1]));
  return { x: x0, y: y0, w: Math.max(40, x1 - x0), h: Math.max(30, y1 - y0) };
}
const chairBack = (it, at) => at.clone().addScaledVector(it.screenN, 0.22).setY(it.chairHome.y + 0.98);
async function sitDown(it) {
  const n = it.screenN, lat = it.lat, home = it.chairHome.clone(), out = home.clone().addScaledVector(n, 0.42), fin = home.clone().addScaledVector(n, 0.06), ch = it.chair;
  // 1) stul yonida turib, ikki qo'l bilan suyanchig'idan ushlaydi
  const side = it.stand.clone(); P.position.copy(side);
  const back0 = chairBack(it, home); P.rotation.y = Math.atan2(back0.x - P.position.x, back0.z - P.position.z); avatar.lookAt(back0);
  const hR0 = avatar.handWorld('R'), hL0 = avatar.handWorld('L');
  await tween(0.5, k => { const e = ease(k); avatar.lean = 0.3 * e; handR = hR0.clone().lerp(back0.clone().addScaledVector(lat, 0.12), e); handL = hL0.clone().lerp(back0.clone().addScaledVector(lat, -0.12), e); });
  // 2) stulni orqaga tortadi
  await tween(0.75, k => { const e = ease(k); ch.position.lerpVectors(home, out, e); ch.rotation.y = it.chairRot + 0.35 * Math.sin(k * Math.PI); const b = chairBack(it, ch.position); handR = b.clone().addScaledVector(lat, 0.12); handL = b.clone().addScaledVector(lat, -0.12); P.position.copy(side).addScaledVector(n, 0.12 * e); });
  // 3) qo'yib yuborib, stul oldiga o'tadi va stolga qaraydi
  const p0 = P.position.clone(), r0 = P.rotation.y; let dr = it.face - r0; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
  await tween(0.65, k => { const e = ease(k); handR = handL = null; avatar.lean = 0.3 * (1 - e); P.position.lerpVectors(p0, out, e); P.rotation.y = r0 + dr * e; avatar.walk.speed = 0.45 * Math.sin(k * Math.PI); });
  avatar.walk.speed = 0; avatar.lookAt(it.screenW);
  // 4) o'tiradi
  await tween(0.8, k => { avatar.sit = ease(k); });
  // 5) stul bilan birga stolga suriladi
  await tween(0.6, k => { const e = ease(k); P.position.lerpVectors(out, fin, e); ch.position.lerpVectors(out, fin, e); });
  // 6) qo'llar klaviaturaga
  seatedAt = it;
  await tween(0.35, () => { });
}
async function standUp(it) {
  seatedAt = null;
  const n = it.screenN, lat = it.lat, home = it.chairHome.clone(), out = home.clone().addScaledVector(n, 0.42), fin = P.position.clone(), ch = it.chair;
  avatar.reach('R', null); avatar.reach('L', null);
  await tween(0.55, k => { const e = ease(k); P.position.lerpVectors(fin, out, e); ch.position.lerpVectors(fin, out, e); });
  await tween(0.7, k => { avatar.sit = 1 - ease(k); });
  avatar.lookAt(null);
  const p0 = P.position.clone(), side = it.stand.clone().addScaledVector(n, 0.12);
  await tween(0.55, k => { const e = ease(k); P.position.lerpVectors(p0, side, e); avatar.walk.speed = 0.45 * Math.sin(k * Math.PI); });
  const b = chairBack(it, out); P.rotation.y = Math.atan2(b.x - P.position.x, b.z - P.position.z);
  const hR0 = avatar.handWorld('R'), hL0 = avatar.handWorld('L');
  await tween(0.4, k => { const e = ease(k); avatar.lean = 0.3 * e; handR = hR0.clone().lerp(b.clone().addScaledVector(lat, 0.12), e); handL = hL0.clone().lerp(b.clone().addScaledVector(lat, -0.12), e); });
  await tween(0.65, k => { const e = ease(k); ch.position.lerpVectors(out, home, e); const bb = chairBack(it, ch.position); handR = bb.clone().addScaledVector(lat, 0.12); handL = bb.clone().addScaledVector(lat, -0.12); P.position.copy(side).addScaledVector(n, -0.12 * e); });
  await tween(0.35, k => { avatar.lean = 0.3 * (1 - ease(k)); handR = handL = null; });
  ch.rotation.y = it.chairRot; avatar.lean = 0; avatar.walk.speed = 0;
}
async function useComputer(it, app0) {
  if (using || busy) return; using = it; auto = null; busy = true; $('#hint').classList.remove('on');
  if (document.pointerLockElement) document.exitPointerLock();
  if (app0 && it.kind === 'pc') it.app = app0;
  if (it.kind === 'pc') await sitDown(it);
  busy = false;
  const look = it.kind === 'pc' ? it.screenW.clone() : it.unit.group.localToWorld(V(0, 0, 0));
  const n = it.kind === 'pc' ? it.screenN : (it.n || V(-1, 0, 0)).clone();
  if (it.kind === 'laptop') (net.extra.lap ||= {})[it.peer.name] = true;
  camTw = { t: 0, dur: 0.85, p0: camera.position.clone(), p1: look.clone().addScaledVector(n, it.kind === 'pc' ? 0.4 : 0.55), l0: camT.clone(), l1: look, hold: true,
    done: () => openOS(it) };
}
function openOS(it) {
  OS.it = it; const r = screenRect(it), os = $('#os');
  os.classList.remove('anim'); os.classList.add('on'); os.style.opacity = '0.6';
  os.style.transform = `translate(${r.x}px,${r.y}px) scale(${r.w / innerWidth},${r.h / innerHeight})`;
  os.offsetWidth; os.classList.add('anim'); os.style.transform = 'none'; os.style.opacity = '1';
  setApp(it.kind === 'server' ? 'cmd' : it.kind === 'laptop' ? 'con' : it.app || 'cmd');
  setTimeout(() => $('#osTerm').focus(), 50);
}
function closeComputer() {
  const it = OS.it; if (!it) return; stopTyping();
  const r = screenRect(it), os = $('#os');
  os.style.transform = `translate(${r.x}px,${r.y}px) scale(${r.w / innerWidth},${r.h / innerHeight})`; os.style.opacity = '0';
  setTimeout(() => { os.classList.remove('on', 'anim'); os.style.transform = ''; }, 520);
  OS.it = null; saveSoon();
  // kamera talabaning orqasiga qaytadi
  yaw = P.rotation.y + Math.PI + 0.5; const tp = tpPose();
  camTw = { t: 0, dur: 0.8, p0: camera.position.clone(), p1: tp.pos, l0: camT.clone(), l1: tp.tgt, hold: false,
    done: () => { const w = () => { if (busy) return setTimeout(w, 100); using = null; }; w(); } };
  if (it.kind === 'pc') { busy = true; standUp(it).then(() => { busy = false; }); }
  else { avatar.reach('R', null); avatar.reach('L', null); avatar.lookAt(null); }
}
const GUI = { ipcfg: [ipConfigApp, 'Internet Protocol Version 4 (TCP/IPv4) Properties', 'IP'], msg: [messengerApp, 'Xabarlar', '✉'], file: [fileApp, 'Fayl almashish', '⇄'] };
function guiCtx(it, app) {
  const st = ((it.appState ||= {})[app] ||= {});
  return { dev: it.dev, net, state: st, toast, rerender: () => renderGUI(), changed: () => { saveSoon(); mark(); it.mdirty = true; }, stopped: () => !OS.typing || OS.typing.stop };
}
function renderGUI() { const it = OS.it; if (!it || !OS.gui) return; const box = $('#osApp'), sc = box.scrollTop; box.innerHTML = ''; GUI[OS.gui][0](box, guiCtx(it, OS.gui)); box.scrollTop = sc; it.mdirty = true; }
$('#osApp').addEventListener('keydown', e => { if (e.key.length === 1 || e.key === 'Backspace') keySound(e.key === ' '); });
function setApp(app) {
  const it = OS.it, dev = it.dev; $('#osErr').innerHTML = '';
  const win0 = $('#osWin');
  if (it.kind === 'laptop' && app !== 'con') return toast('Konsol noutbukida faqat PuTTY (konsol) ochiq', 'info');
  if (GUI[app]) {
    stopTyping(); OS.sh = null; OS.gui = app; OS.app = app; if (it.kind === 'pc') it.app = app;
    win0.classList.remove('con'); win0.classList.add('gui');
    $('#osTitle').textContent = GUI[app][1] + ` — ${dev.name}`; $('#osIc').textContent = GUI[app][2];
    $$('.os-task .app').forEach(a => a.classList.toggle('on', a.dataset.app === app));
    renderGUI(); fillSamples(); return;
  }
  OS.gui = null; win0.classList.remove('gui');
  if (app === 'con') {
    if (it.kind === 'server') return toast("Serverda konsol kabeli porti yo'q", 'warn');
    const peer = it.kind === 'laptop' ? it.peer : consolePeer(dev, net);
    if (!peer) {
      $('#osErr').append(el('div', { class: 'os-err' }, el('div', { class: 'h' }, 'PuTTY Fatal Error'), el('div', { class: 'b' }, el('i', {}, '×'), el('div', {}, 'Unable to open connection to COM1:', el('br'), 'Unable to open serial port', el('div', { style: 'margin-top:8px;color:#555;font-size:12px' }, "Konsol kabeli bilan bu kompyuterning RS 232 portini router yoki kommutatorning Console portiga ulang (kabel qutisidagi havorang kabel)."))), el('div', { class: 'f' }, el('button', { onclick: () => { $('#osErr').innerHTML = ''; } }, 'OK'))));
      return;
    }
    if (!it.con || it.con.dev !== peer || it.con.cli !== peer.cli) it.con = new ConShell(peer, shellHooks(it));
    OS.sh = it.con;
  } else OS.sh = cmdOf(it);
  OS.app = app; if (it.kind === 'pc') it.app = app; OS.input = ''; OS.cur = 0; OS.hi = -1;
  const win = $('#osWin'); win.classList.toggle('con', app === 'con');
  $('#osTitle').textContent = it.kind === 'laptop' ? `COM1 - PuTTY → ${it.peer.name} (konsol noutbuki)` : it.kind === 'server' ? `Administrator: Command Prompt — ${it.dev.name} (Windows Server 2019)` : OS.sh.title() + (app === 'con' ? ` → ${OS.sh.dev.name}` : '');
  $('#osIc').textContent = app === 'con' ? 'P' : 'C:\\';
  $$('.os-task .app').forEach(a => a.classList.toggle('on', a.dataset.app === app));
  fillSamples(); OS.dirty = true; renderOS();
}
$$('#os [data-app]').forEach(b => b.onclick = () => setApp(b.dataset.app));
$('#osClose').onclick = $('#osExit').onclick = () => closeComputer();
$('#osMax').onclick = () => $('#osWin').classList.toggle('full');
$('#osSideX').onclick = () => { $('#osSide').style.display = 'none'; $('#osSideOpen').style.display = 'block'; $('#osWin').classList.add('full'); };
$('#osSideOpen').onclick = () => { $('#osSide').style.display = ''; $('#osSideOpen').style.display = 'none'; $('#osWin').classList.remove('full'); };
function renderOS() {
  if (!OS.it || !OS.sh) return; OS.dirty = false;
  const t = $('#osTerm'), sh = OS.sh, pw = sh.password && sh.password(), inp = pw ? '' : OS.input, c = pw ? 0 : OS.cur;
  t.textContent = ''; t.append(sh.log + sh.prompt() + inp.slice(0, c), el('span', { class: 'cur' + (OS.app === 'cmd' ? ' ul' : '') }, inp[c] || ' '), inp.slice(c + 1));
  t.scrollTop = t.scrollHeight;
}
// klaviatura tovushi (haqiqiy mexanik klaviatura kabi qisqa «chiq»)
let actx = null;
function noiseHit(dur, f0, q, gain, type = 'lowpass', t = 0) {
  try {
    actx ||= new AudioContext(); const t0 = actx.currentTime + t, n = Math.floor(actx.sampleRate * dur), buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = buf; f.type = type; f.frequency.value = f0; f.Q.value = q; g.gain.value = gain;
    s.connect(f).connect(g).connect(actx.destination); s.start(t0);
  } catch { }
}
function thump(freq, dur, gain, t = 0) {
  try { actx ||= new AudioContext(); const t0 = actx.currentTime + t, o = actx.createOscillator(), g = actx.createGain(); o.frequency.setValueAtTime(freq, t0); o.frequency.exponentialRampToValueAtTime(freq * 0.5, t0 + dur); g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dur); } catch { }
}
function plugSound(k) {
  if (k === 'in') { noiseHit(0.03, 2600, 3, 0.35, 'bandpass'); noiseHit(0.025, 4200, 4, 0.3, 'bandpass', 0.05); }     // ulagich kirdi + qulf «klik»
  else if (k === 'out') { noiseHit(0.03, 3600, 4, 0.3, 'bandpass'); noiseHit(0.05, 1200, 1, 0.2, 'bandpass', 0.06); }
  else if (k === 'bad') thump(160, 0.12, 0.25);
  else noiseHit(0.02, 1800, 2, 0.12, 'bandpass');
}
function stepSound(raised) {
  noiseHit(0.07 + Math.random() * 0.02, raised ? 1700 : 650 + Math.random() * 250, raised ? 2.5 : 0.9, raised ? 0.16 : 0.28, raised ? 'bandpass' : 'lowpass');
  thump(raised ? 120 : 85, 0.08, raised ? 0.12 : 0.22);
}
function keySound(big) {
  try {
    actx ||= new AudioContext(); const t = actx.currentTime, n = actx.sampleRate * 0.03, buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6);
    const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = (big ? 1400 : 2400) + Math.random() * 900; f.Q.value = 1.2; g.gain.value = big ? 0.22 : 0.14;
    s.connect(f).connect(g).connect(actx.destination); s.start(t);
  } catch { }
}
function enter() {
  const sh = OS.sh, v = OS.input; OS.input = ''; OS.cur = 0; OS.hi = -1; keySound(true);
  sh.exec(v); OS.dirty = true; OS.it.mdirty = true; renderOS();
}
addEventListener('keydown', e => {
  if (!$('#os').classList.contains('on')) return;
  if (e.key === 'Escape') { e.preventDefault(); closeComputer(); return; }
  if (!OS.sh) return;
  if (OS.typing) { e.preventDefault(); return; }
  const sh = OS.sh, k = e.key;
  if (e.ctrlKey && k.toLowerCase() === 'v') return;                          // paste hodisasi
  e.preventDefault();
  if (e.ctrlKey && k.toLowerCase() === 'c') { sh.log += sh.prompt() + OS.input + '^C\n'; OS.input = ''; OS.cur = 0; }
  else if (e.ctrlKey && k.toLowerCase() === 'z' && sh.ctrlZ) sh.ctrlZ();
  else if (e.ctrlKey && k.toLowerCase() === 'l' && sh.kind === 'cmd') sh.log = '';
  else if (sh.busy) return;
  else if (k === 'Enter') return enter();
  else if (k === 'Backspace') { if (OS.cur > 0) { OS.input = OS.input.slice(0, OS.cur - 1) + OS.input.slice(OS.cur); OS.cur--; } }
  else if (k === 'Delete') OS.input = OS.input.slice(0, OS.cur) + OS.input.slice(OS.cur + 1);
  else if (k === 'ArrowLeft') OS.cur = Math.max(0, OS.cur - 1);
  else if (k === 'ArrowRight') OS.cur = Math.min(OS.input.length, OS.cur + 1);
  else if (k === 'Home') OS.cur = 0; else if (k === 'End') OS.cur = OS.input.length;
  else if (k === 'ArrowUp' || k === 'ArrowDown') { const h = sh.hist || []; if (!h.length) return; OS.hi = OS.hi < 0 ? (k === 'ArrowUp' ? h.length - 1 : -1) : OS.hi + (k === 'ArrowUp' ? -1 : 1); OS.hi = Math.max(-1, Math.min(h.length - 1, OS.hi)); OS.input = OS.hi < 0 ? '' : h[OS.hi]; OS.cur = OS.input.length; }
  else if (k === 'Tab') { OS.input = sh.complete(OS.input); OS.cur = OS.input.length; }
  else if (k.length === 1 && !e.ctrlKey && !e.metaKey) { OS.input = OS.input.slice(0, OS.cur) + k + OS.input.slice(OS.cur); OS.cur++; }
  else return;
  keySound(k === ' ' || k === 'Backspace'); OS.dirty = true; OS.it.mdirty = true; renderOS();
}, true);
addEventListener('paste', async e => {
  if (!$('#os').classList.contains('on') || !OS.sh) return; e.preventDefault();
  const txt = (e.clipboardData.getData('text') || '').replace(/\r/g, ''); const ls = txt.split('\n');
  for (let i = 0; i < ls.length; i++) { OS.input = OS.input.slice(0, OS.cur) + ls[i] + OS.input.slice(OS.cur); OS.cur += ls[i].length; if (i < ls.length - 1) { enter(); await sleep(60); while (OS.sh.busy) await sleep(100); } }
  renderOS();
});
// --- namuna buyruqlar va avto-yozish (inson yozgandek) ---
function samples() {
  const it = OS.it, sh = OS.sh;
  if (OS.app === 'con') {
    const d = sh.dev, L = [];
    if (sh.cli.dialog) L.push(['note', 'Boshlang\'ich dialogga javob']), L.push('no'), L.push('');
    if (d.type === 'router') {
      const [pA, pB] = [...d.ifaces.keys()], two = d.name === 'R1' ? ['192.168.10.1', '192.168.20.1'] : ['10.0.0.1', '192.168.30.1'];
      L.push(['note', '1) Imtiyozli va konfiguratsiya rejimi'], 'enable', 'configure terminal', `hostname ${d.name}`,
        ['note', `2) ${pA} — IP manzil va yoqish`], 'interface ' + pA, `ip address ${two[0]} 255.255.255.0`, 'no shutdown', 'exit',
        ['note', `3) ${pB}`], 'interface ' + pB, `ip address ${two[1]} 255.255.255.0`, 'no shutdown', 'end',
        ['note', '4) Tekshirish va saqlash'], 'show ip interface brief', 'copy running-config startup-config', '');
    } else {
      const sw1 = d.name === 'SW1', acc = sw1 ? 'FastEthernet0/2 - 5' : 'FastEthernet0/1 - 3', up = sw1 ? 'GigabitEthernet0/1' : 'GigabitEthernet0/2';
      L.push(['note', '1) Nom va VLAN lar (LAB — 10, MEHMON — 20)'], 'enable', 'configure terminal', `hostname ${d.name}`, 'vlan 10', 'name LAB', 'exit', 'vlan 20', 'name MEHMON', 'exit',
        ['note', `2) ${sw1 ? 'PC2–PC4 va o\'qituvchi (Fa0/2–5)' : 'PC1, Server0, Admin-PC (Fa0/1–3)'} — VLAN 10`], `interface range ${acc}`, 'switchport mode access', 'switchport access vlan 10', 'no shutdown', 'exit',
        ['note', `3) ${up} — ${sw1 ? 'SW2' : 'SW1'} ga uplink: trunk (VLAN lar ikki xona orasida o'tadi)`], `interface ${up}`, 'switchport mode trunk', 'no shutdown', 'exit',
        ['note', '4) Boshqaruv IP (VLAN 10)'], 'interface vlan 10', `ip address 192.168.10.${sw1 ? 2 : 3} 255.255.255.0`, 'no shutdown', 'end',
        ['note', '5) Tekshirish va saqlash'], 'show vlan brief', 'show interfaces trunk', 'copy running-config startup-config', '');
    }
    return L;
  }
  const me = pcIp[it.dev.name] || '192.168.10.50', other = it.dev.name === 'Server0' ? pcIp.PC1 : it.dev.name === 'Admin-PC' ? pcIp.PC2 : pcIp.Server0;
  return [['note', "1) Hozirgi sozlamalar (adapter nomi — «Ethernet»)"], 'ipconfig',
    ['note', '2) Statik IP manzil, maska va shlyuz berish'], `netsh interface ip set address "Ethernet" static ${me} 255.255.255.0 192.168.10.1`, 'ipconfig /all',
    ['note', `3) ${it.dev.name === 'Server0' ? 'PC1' : it.dev.name === 'Admin-PC' ? '214-xonadagi PC2' : 'Server0'} bilan aloqa`], `ping ${other}`, ...(it.dev.name === 'Admin-PC' ? [`ping ${pcIp.PC3}`, `ping ${pcIp.PC4}`, `ping ${pcIp['Oqituvchi-PC']}`] : []), 'arp -a', `tracert ${other}`];
}
function fillSamples() {
  const L = $('#osList'); L.innerHTML = '';
  if (OS.gui) {
    const it = OS.it, me = pcIp[it.dev.name] || '192.168.10.50', srv = it.dev.name === 'Server0' ? pcIp.PC1 : it.dev.name === 'Admin-PC' ? pcIp.PC2 : pcIp.Server0;
    if (OS.gui === 'ipcfg') L.append(el('div', { class: 'note' }, "Statik manzil: «Use the following IP address» → IP, maska, shlyuz → OK"), el('button', { onclick: () => autoGui(box => typeIpConfig(box, guiCtx(it, 'ipcfg'), { ip: me, mask: '255.255.255.0', gw: '192.168.10.1' }, keySound)) }, `IP: ${me}\nMask: 255.255.255.0\nGateway: 192.168.10.1`));
    if (OS.gui === 'msg' || OS.gui === 'file') L.append(el('div', { class: 'note' }, `Qabul qiluvchi IP manzili: ${srv} (${it.dev.name === 'Server0' ? 'PC1' : it.dev.name === 'Admin-PC' ? 'PC2' : 'Server0'}). Xabar/fayl yuborishdan oldin tarmoq ping bilan tekshiriladi.`),
      el('button', { onclick: () => autoGui(async box => { const st = guiCtx(it, OS.gui).state; st.to = srv; if (OS.gui === 'msg') { renderGUI(); const t = $('#osApp textarea'); const msg = `Salom! ${it.dev.name} dan ulanishni tekshiryapman.`; t.focus(); t.value = ''; for (const ch of msg) { if (!OS.typing || OS.typing.stop) return; t.value += ch; st.text = t.value; keySound(ch === ' '); await sleep(40 + Math.random() * 80); } await sleep(300); } else renderGUI(); $('#osApp .m-row .w-btn').click(); }) }, OS.gui === 'msg' ? `Kimga: ${srv}\n«Salom! … ulanishni tekshiryapman.» → Yuborish` : `Kimga: ${srv} → tanlangan faylni yuborish`));
    $('#osAll').style.display = 'none'; return;
  }
  $('#osAll').style.display = '';
  const st = LS(), cs = LESSONS[st.i] && LESSONS[st.i].steps[st.done.length];
  if (cs && cs.cmd) { L.append(el('div', { class: 'note', style: 'color:#065f46;font-weight:600' }, 'Joriy topshiriq buyruqlari:')); for (const c of cs.cmd) L.append(el('button', { style: 'border-color:#34d399', onclick: () => typeLines([c]) }, c || '↵ (Enter)')); L.append(el('div', { class: 'note' }, 'Boshqa namunalar:')); }
  for (const s of samples()) L.append(Array.isArray(s) ? el('div', { class: 'note' }, s[1]) : el('button', { onclick: () => typeLines([s]) }, s || '↵ (Enter)'));
}
async function typeLines(lines) {
  if (OS.typing) return; const tk = OS.typing = { stop: false };
  for (const line of lines) {
    while (OS.sh && OS.sh.busy && !tk.stop) await sleep(120);
    if (tk.stop || !OS.it) break;
    for (const ch of line) {
      if (tk.stop || !OS.it) break;
      OS.input = OS.input.slice(0, OS.cur) + ch + OS.input.slice(OS.cur); OS.cur++; keySound(ch === ' '); OS.dirty = true; OS.it.mdirty = true; renderOS();
      await sleep(ch === ' ' ? 90 + Math.random() * 140 : 38 + Math.random() * 95 + (Math.random() < 0.06 ? 220 : 0));
    }
    if (tk.stop || !OS.it) break;
    await sleep(220 + Math.random() * 200); enter(); await sleep(380);
  }
  OS.typing = null;
}
function stopTyping() { if (OS.typing) OS.typing.stop = true; }
async function autoGui(f) { if (OS.typing) return; OS.typing = { stop: false }; try { await f($('#osApp')); } finally { OS.typing = null; } }
$('#osAll').onclick = () => typeLines(samples().filter(s => !Array.isArray(s)));
$('#osStop').onclick = stopTyping;

// ---------------- monitorlar ----------------
let blink = 0;
function updateMonitors(dt) {
  blink += dt;
  const b = Math.floor(blink * 2) % 2 === 0, clock = new Date().toTimeString().slice(0, 5);
  for (const it of items) {
    if (it.kind !== 'pc') continue;
    const sh = it.app === 'con' && it.con ? it.con : it.cmd, active = OS.it === it, g = GUI[it.app];
    const un = ((net.extra.inbox || {})[it.dev.name] || []).filter(m => !m.out && !m.read), last = un[un.length - 1];
    const notif = last ? [`✉ ${last.file ? 'Yangi fayl' : 'Yangi xabar'} — ${last.peer}`, last.file || last.text] : null;
    const key = [isOn(it.dev), sh.log.length, it.app, active ? OS.input : '', active && b, clock, nic(it.dev).ip, it.mdirty, un.length].join('|'); it.mdirty = false;
    if (key === it.mkey) continue; it.mkey = key;
    const i0 = nic(it.dev), gtxt = g ? `\n  ${g[1]}\n\n  IP address . . . : ${i0.ip || '-'}\n  Subnet mask  . . : ${i0.mask || '-'}\n  Default gateway  : ${it.dev.gateway || '-'}\n` : '';
    drawMonitor(it.screen.canvas, { notif, on: isOn(it.dev), clock, blink: active && b && !g, win: { kind: it.app === 'con' && it.con ? 'con' : 'cmd', title: g ? g[1] : sh.title(), text: g ? gtxt : sh.log + sh.prompt() + (active ? OS.input : '') } });
    it.screen.tex.needsUpdate = true;
  }
}

// ---------------- topshiriqlar ----------------
const lk = (a, b) => net.links.find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a));
const pcd = n => net.byName(n);
const sw2 = () => pcd('SW2'), fa = (d, n) => d.ifaces.get(n);
const linkedTo = (a, dev) => { const l = a.link; if (!l || !net.cableOk(l)) return null; const q = l.a === a ? l.b : l.a; return q.dev === dev ? q : null; };
// ---- amaliy mashg'ulotlar: ketma-ket, har qadam tushuntirish bilan; bajarilgani saqlanadi ----
const LS = () => net.extra.lesson || (net.extra.lesson = { i: 0, done: [] });
let lessonSig = '', hintOpen = false;
function startLesson(i, ask) {
  const L = LESSONS[i]; if (!L) return;
  if (ask && !confirm(`«${L.title}» mashg'uloti boshlansinmi? Xonadagi kabellar va sozlamalar shu mashg'ulot uchun tayyorlanadi.`)) { renderLesson(); return; }
  if (H) dropCable(true);
  L.setup(net); net.extra.lesson = { i, done: [] };
  for (const c of cables.values()) c.dispose(); cables.clear(); for (const l of net.links) drawLink(l);
  for (const it of items) { if (it.kind === 'pc') { it.con = null; it.appState = {}; it.mdirty = true; } }
  net.emit('topo'); save(); lessonSig = ''; hintOpen = false; renderLesson();
  toast(`${i + 1}-mashg'ulot: ${L.title}`, 'ok', 3000);
}
function mark() {
  const st = LS(), L = LESSONS[st.i]; if (!L) return;
  // faqat navbatdagi qadam tekshiriladi; bajarilgan qadam bajarilganligicha qoladi
  let k = st.done.length, changed = false;
  while (k < L.steps.length) { let ok = false; try { ok = !!L.steps[k].ck(net, H); } catch { } if (!ok) break; st.done.push(true); changed = true; toast('✔ ' + L.steps[k].t.replace(/<[^>]+>/g, ''), 'ok', 3200); k++; hintOpen = false; }
  if (changed) { saveSoon(); if (k >= L.steps.length) toast(`🎉 «${L.title}» mashg'uloti bajarildi!`, 'ok', 5000); if (OS.it && !OS.gui) fillSamples(); }
  const sig = [st.i, k, hintOpen].join('|'); if (sig !== lessonSig) { lessonSig = sig; renderLesson(); }
}
function renderLesson() {
  const st = LS(), L = LESSONS[st.i], k = st.done.length, box = $('#misList'); if (!L) return;
  $('#misCnt').textContent = `${st.i + 1}/${LESSONS.length} · ${Math.min(k, L.steps.length)}/${L.steps.length}`; $('#misBar').style.width = (k / L.steps.length * 100) + '%';
  box.innerHTML = '';
  const sel = el('select', { class: 'ls-sel', onchange: e => startLesson(+e.target.value, true) }, ...LESSONS.map((x, j) => { const o = el('option', { value: j }, `${j + 1}. ${x.title}`); if (j === st.i) o.selected = true; return o; }));
  box.append(el('div', { class: 'ls-head' }, sel), el('details', { class: 'ls-intro', open: k === 0 ? '' : null }, el('summary', {}, 'Nazariya'), el('div', { html: L.intro })));
  L.steps.forEach((x, j) => {
    const cur = j === k, li = el('li', { class: j < k ? 'ok' : cur ? 'cur' : 'next' }, el('div', { html: x.t }));
    if (cur) {
      li.append(el('div', { class: 'ls-ex', html: x.ex }));
      if (x.cmd) li.append(el('button', { class: 'ls-hint', onclick: () => { hintOpen = !hintOpen; lessonSig = ''; mark(); } }, hintOpen ? 'Buyruqlarni yashirish' : "Ko'rsatma: aniq buyruqlar"), hintOpen ? el('pre', { class: 'ls-cmd' }, x.cmd.map(c => c || '↵ (Enter)').join('\n')) : '');
    }
    box.append(li);
  });
  if (k >= L.steps.length) box.append(el('div', { class: 'ls-done' }, '🎉 Mashg\'ulot bajarildi!', st.i + 1 < LESSONS.length ? el('button', { class: 'btn', onclick: () => startLesson(st.i + 1) }, `Keyingi: ${st.i + 2}. ${LESSONS[st.i + 1].title} ▶`) : el('div', {}, "Barcha mashg'ulotlar tugadi.")));
  box.append(el('div', { class: 'ls-foot' }, el('button', { class: 'btn ghost', onclick: () => startLesson(st.i, true) }, "Mashg'ulotni qaytadan boshlash")));
}
$('#misX').onclick = () => { $('#mis').style.display = 'none'; $('#misOpen').classList.add('on'); };
$('#misOpen').onclick = () => { $('#mis').style.display = ''; $('#misOpen').classList.remove('on'); };

// ---------------- saqlash ----------------
let saveT = 0;
const save = () => saveNet(net, net.extra);
function saveSoon() { clearTimeout(saveT); saveT = setTimeout(save, 1200); }
net.on(t => { if (t === 'topo') { for (const [l, c] of cables) if (!net.links.includes(l)) { c.dispose(); cables.delete(l); } if (H && H.A && !net.devices.includes(H.A.dev)) dropCable(true); saveSoon(); mark(); } });      // qurilma olib tashlansa uning kabeli ham ketadi
addEventListener('beforeunload', save);
$('#bReset').onclick = () => { if (confirm("Barcha kabellar, IP sozlamalar va terminal yozuvlari boshlang'ich holatga qaytarilsinmi?")) { removeEventListener('beforeunload', save); resetNet(); location.reload(); } };
$('#bHelp').onclick = () => $('#help').classList.add('on');
{ const sl = $('#sens'), sv = $('#sensV'), iv = $('#invY'); sl.value = sens; sv.textContent = sens.toFixed(1); iv.checked = invY;
  sl.oninput = () => { sens = +sl.value; sv.textContent = sens.toFixed(1); localStorage.setItem('netlab.oxu.sens', sens); }; iv.onchange = () => { invY = iv.checked; localStorage.setItem('netlab.oxu.inv', invY ? '1' : '0'); }; }
$('#helpX').onclick = $('#helpOk').onclick = () => { $('#help').classList.remove('on'); canvas.focus(); };

// ---------------- asosiy sikl ----------------
const clock = new THREE.Clock(); let unitT = 0, misT = 0, shT = 1, updateCameraLater = false;
function frame() { step(Math.min(0.05, clock.getDelta())); requestAnimationFrame(frame); }
const REST = { R: [V(0.17, -0.2, -0.36), new THREE.Euler(0.15, 0.3, -0.45, 'YXZ')], L: [V(-0.17, -0.2, -0.36), new THREE.Euler(0.15, -0.3, 0.45, 'YXZ')] };
const handQuat = (side, pitchA = -0.6) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitchA, yaw + (side === 'R' ? 0.2 : -0.2), side === 'R' ? -0.3 : 0.3, 'YXZ'));
let seatedAt = null;
function updateHands(dt) {
  const show = fp && hands.R.ready; hands.R.root.visible = hands.L.root.visible = show; if (!show) return;
  camera.updateMatrixWorld(); const cq = camera.quaternion, cp = camera.position;
  for (const s of ['R', 'L']) {
    const h = hands[s], tgt = s === 'R' ? handR : handL;
    const car = lab215.carryHands();
    if (car) { h.setPose('grip'); h.goal = { pt: car[s], key: 'palm', quat: car.quat.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15, 0, s === 'R' ? 1.45 : -1.45))) }; }
    else if (tgt) { h.setPose('grip'); h.goal = { pt: tgt, key: 'grip', quat: handQuat(s, -1.0) }; }
    else if (seatedAt) { const kb = seatedAt.keyboard.clone().addScaledVector(seatedAt.lat, s === 'R' ? 0.1 : -0.1).add(V(0, 0.02 + (OS.typing || OS.dirty ? Math.random() * 0.006 : 0), 0)); h.setPose('type'); h.goal = { pt: kb, key: 'tip', quat: handQuat(s, -1.1) }; }
    else { h.goal = null; h.setPose(s === 'R' && H ? 'pinch' : s === 'R' && lab215.tool ? 'grip' : 'relax'); }
    const [p0, e] = REST[s], p = s === 'R' && H ? V(0.12, -0.13, -0.3) : s === 'R' && lab215.tool ? V(0.14, -0.15, -0.33) : p0;
    h.update(dt, p.clone().applyQuaternion(cq).add(cp), cq.clone().multiply(new THREE.Quaternion().setFromEuler(e)), V(s === 'R' ? 0.2 : -0.2, -0.32, 0.12).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0))).add(cp));
  }  lab215.update();
}
// 1-shaxs: nishon aynan jihoz ustida bo'lmasa ham, oldida turgan va unga yuzlangan odam uni ishlata oladi
function lookNear() {
  let best = 9, r = null; for (const it of items) { const dx = it.center.x - P.position.x, dz = it.center.z - P.position.z, d = Math.hypot(dx, dz), s = Math.hypot(it.stand.x - P.position.x, it.stand.z - P.position.z); if (d > 2.1 && s > 0.9) continue; let a = Math.atan2(-dx, -dz) - yaw; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > 0.7) continue; const q = d + a * 1.6; if (q < best) { best = q; r = it; } } return r;
}
let mp = null;
function step(dt) {
  net.tick(dt);
  updateMove(dt);
  // kabel izi: talaba yurgan yo'l polda qoladi
  if (H && H.A) { const t = H.trail, q = [P.position.x, P.position.z], last = t[t.length - 1]; if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > 0.28) t.push(q); }
  // qo'ldagi kabel: bir uchi portda, ikkinchisi qo'lda
  if (handR) avatar.reach('R', handR, 0.9);
  else if (H) { const f = V(Math.sin(P.rotation.y), 0, Math.cos(P.rotation.y)), rt = V(-f.z, 0, f.x); avatar.reach('R', P.position.clone().add(V(0, 1.0, 0)).addScaledVector(f, 0.32).addScaledVector(rt, 0.18), 0.85); }
  else if (lab215.carrying && !using) { const c = lab215.carryHands(); avatar.reach('R', c.R, 0.9); avatar.reach('L', c.L, 0.9); }
  else if (lab215.tool && !using) { const f = V(Math.sin(P.rotation.y), 0, Math.cos(P.rotation.y)), rt = V(-f.z, 0, f.x); avatar.reach('R', P.position.clone().add(V(0, 0.9, 0)).addScaledVector(f, 0.2).addScaledVector(rt, 0.27), 1); }   // tirsak biroz bukilgan, musht sondan ajralgan — asbob oyoqqa kirib ketmaydi
  else if (!using) avatar.reach('R', null);
  if (handL) avatar.reach('L', handL, 0.9); else if (!using && !lab215.carrying) avatar.reach('L', null);
  avatar.update(dt); lab215.update();
  { const si = Math.floor(avatar.walk.phase / Math.PI); if (si !== lastStep) { if (spd > 0.35 && jumpY === 0 && !using) stepSound(P.position.x > 3); lastStep = si; } }
  updateCameraLater = true;
  for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t = Math.min(1, a.t + dt / a.dur); a.f(a.t); if (a.t >= 1) { anims.splice(i, 1); a.res(); } }
  updateCamera(dt); updateHands(dt); updatePulses(dt);
  // qo'ldagi kabel: RJ45 ulagich barmoqlar orasida, kabel uning orqasidan pastga osilib, polda yurilgan iz bo'ylab
  if (H) {
    if (!heldPlug || heldPlug.userData.col !== catCol(H.type, H.cat)) { if (heldPlug) scene.remove(heldPlug); heldPlug = makeRJ45(catCol(H.type, H.cat), H.type === 'console'); heldPlug.userData.col = catCol(H.type, H.cat); heldPlug.scale.setScalar(1.25); scene.add(heldPlug); }
    const f = V(Math.sin(P.rotation.y), 0, Math.cos(P.rotation.y));
    if (fp && hands.R.ready) { heldPlug.visible = true; heldPlug.scale.setScalar(1.7); heldPlug.quaternion.copy(camera.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.45, -0.35, 0.15))); heldPlug.position.copy(hands.R.world('pinch')).add(V(0, 0, -0.034).applyQuaternion(heldPlug.quaternion)).add(V(0, 0.008, 0).applyQuaternion(camera.quaternion)); }
    else { heldPlug.visible = true; heldPlug.scale.setScalar(1.25); heldPlug.position.copy(P.position).add(V(0, 0.8, 0)).addScaledVector(V(-f.z, 0, f.x), 0.22).addScaledVector(f, 0.08); heldPlug.lookAt(heldPlug.position.clone().add(V(0, -1, 0))); }
    heldPlug.updateMatrixWorld(); const hand = heldPlug.localToWorld(V(0, 0, heldPlug.userData.tail || 0.037)), hdir = hand.clone().sub(heldPlug.position).normalize();
    const back = P.position.clone().addScaledVector(f, -0.18).setY(0.012);
    const drop = [hand.clone().addScaledVector(hdir, 0.03).add(V(0, -0.06, 0)), hand.clone().add(V(0, -0.35, 0)).addScaledVector(f, 0.05)];
    if (H.A) { const A = H.anchor, fa = A.pos.clone().addScaledVector(A.n, 0.16).setY(0.012), tr = simplifyTrail(H.trail).map(([x, z]) => V(x, 0.012, z));
      H.c3d.build([A.pos, A.pos.clone().addScaledVector(A.n, 0.09), A.pos.clone().addScaledVector(A.n, 0.14).setY(Math.max(0.1, A.pos.y * 0.4)), fa, ...tr, back, ...drop.reverse(), hand]); }
    else H.c3d.build([hand.clone().add(V(0, -0.85, 0)).addScaledVector(f, 0.12), hand.clone().add(V(0, -0.5, 0)).addScaledVector(f, 0.06), ...drop.reverse(), hand]);
  } else if (heldPlug) { scene.remove(heldPlug); heldPlug = null; }
  // yaqindagi obyekt
  if (!using && !ppOpen) {
    near = null;
    nearPoster = null;
    if (fp) { ray.setFromCamera(new THREE.Vector2(0, 0), camera); ray.far = 2.6; const h = ray.intersectObjects(pickMeshes)[0]; near = h ? h.object.userData.item : lookNear(); if (!near || (!h && Math.hypot(near.stand.x - P.position.x, near.stand.z - P.position.z) > 0.9)) { ray.far = 4.5; const hp = ray.intersectObjects(posterMeshes)[0]; nearPoster = hp ? hp.object.userData.poster : null; if (nearPoster) near = null; } ray.far = Infinity; }
    else { let best = 1.25; for (const it of items) { const d = Math.hypot(it.stand.x - P.position.x, it.stand.z - P.position.z); if (d < best) { best = d; near = it; } } }
    $('#cross').classList.toggle('on', !!near);
    const hint = $('#hint'); hint.classList.add('fpk');
    if (lab215.carrying && near && near.id !== 'rack3') near = null;
    if (near && !modal()) { hint.innerHTML = hintOf(near); hint.classList.add('on'); }
    else if (nearPoster && !$('#mod').classList.contains('on')) { hint.innerHTML = `<b>${nearPoster.label}</b> &nbsp; <kbd>E</kbd> Yaqindan ko'rish va o'qish`; hint.classList.add('on'); }
    else if (hoverItem && !fp) { hint.innerHTML = `Bosing — ${hintOf(hoverItem)}`; hint.classList.add('on'); }
    else hint.classList.remove('on');
  }
  if ((unitT += dt) > 0.4) { unitT = 0; for (const u of units) u.refresh(); }
  if ((misT += dt) > 0.6) { misT = 0; mark(); $('#osClk').innerHTML = new Date().toTimeString().slice(0, 5) + '<br>' + new Date().toLocaleDateString('uz-UZ'); }
  if (OS.dirty) renderOS();
  updateMonitors(dt);
  if ((shT += dt) > 0.12 || spd > 0.05) { shT = 0; renderer.shadowMap.needsUpdate = true; }
  mp && mp(dt);
  renderer.render(scene, camera);
}
if (!net.extra.lesson) { LESSONS[0].setup(net); net.extra.lesson = { i: 0, done: [] }; }
for (const l of net.links) drawLink(l);
camera.position.set(-0.5, 2.2, 4.2); camT.copy(P.position).add(V(0, 1.45, 0));
mark(); holdUI();
$('#load').style.transition = 'opacity .5s'; $('#load').style.opacity = '0'; setTimeout(() => $('#load').remove(), 520);
if (!localStorage.getItem('netlab.oxu.help') && !isTouch()) { $('#help').classList.add('on'); localStorage.setItem('netlab.oxu.help', '1'); }
// ---- telefon: ekrandagi boshqaruv (yurish, sakrash, ishlatish) va ixcham dars paneli ----
if (isTouch()) {
  const padc = mountPad(document.body, { actions: [['Ishlatish', 'E', true], ['Sakrash', 'Space'], ['Kabel', 'Q'], ['Konsol', 'C'], ['Ma\'lumot', 'B']] });      // yurish — joystikda, strelka tugmalari yo'q
  padc.el.classList.add('oxu-pad'); padc.el.style.zIndex = '20'; padc.show(true);
  document.body.classList.add('touch');
  $('#misX').click();          // dars paneli yopiq: «Mashg'ulot» tugmasi bilan ochiladi
  const sync = () => padc.el.style.display = $('#mis').style.display === 'none' && !$('#mod').classList.contains('on') && !$('#os').classList.contains('on') ? '' : 'none';
  new MutationObserver(sync).observe($('#mis'), { attributes: true, attributeFilter: ['style'] });
  new MutationObserver(sync).observe($('#mod'), { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(sync).observe($('#os'), { attributes: true, attributeFilter: ['class'] });
  sync();
}
// ---- xona: do'st bilan bitta tarmoq laboratoriyasida (ikkala avatar xonada ko'rinadi, kabellar umumiy) ----
mountAuth();
{
  const remote = new RemotePlayers(scene, () => loadHuman(), { ik: true }); let lastSig = '', sendPose = null;   // bu modelning yelka terisi qattiq: yelkani deyarli qo'zg'atmay, faqat tirsakdan buklaymiz; let lastSig = '', sendPose = null;
  const netState = () => ({ net: net.toJSON(), extra: net.extra });
  const linkKey = l => [`${l.a.dev.name}|${l.a.name}`, `${l.b.dev.name}|${l.b.name}`].sort().join('~');
  function applyNet(st) {
    if (!st || !st.net) return;
    if (H) dropCable(true);
    lab215.sync((st.extra || {}).build);          // do'st o'rnatgan shkaf jihozlari — kabellardan oldin
    const want = new Map(st.net.links.map(l => [[l.a.join('|'), l.b.join('|')].sort().join('~'), l]));
    for (const l of [...net.links]) { const k = linkKey(l); if (!want.has(k)) { net.unlink(l); const c = cables.get(l); if (c) { c.dispose(); cables.delete(l); } } else want.delete(k); }
    for (const l of want.values()) { const A = net.byName(l.a[0]), B = net.byName(l.b[0]); if (!A || !B) continue; const pa = port(A, l.a[1]), pb = port(B, l.b[1]); if (pa && pb && !pa.link && !pb.link) net.connect(pa, pb, l.cable); }
    for (const o of st.net.devices) { const d = net.byName(o.name); if (d) { applyConfig(d, o); if (o.saved) d.saved = o.saved; } }
    net.extra = { ...(st.extra || {}), build: lab215.st };
    for (const c of cables.values()) c.dispose(); cables.clear(); for (const l of net.links) drawLink(l);
    for (const it of items) if (it.kind === 'pc') { it.mdirty = true; }
    net.emit('topo'); save(); lessonSig = ''; renderLesson(); lastSig = JSON.stringify(netState());
  }
  const rooms = initRooms({
    lab: 'oxu', title: 'VR tarmoq laboratoriyasi', getState: netState, applyState: applyNet,
    onEvent: (ev, p, from) => { if (ev === 'pose') remote.set(from, p); },
    onPeers: list => remote.prune(list.map(m => m.nick)), onLeave: () => remote.clear(),
    onJoin: () => { let h = 0; for (const ch of rooms.owner === auth.user.nick ? '' : auth.user.nick) h = (h * 31 + ch.charCodeAt(0)) >>> 0; if (h) { P.position.x += ((h % 5) - 2) * 0.4; P.position.z += (((h / 5 | 0) % 3) - 1) * 0.4; collide(P.position); } }
  });
  window.__rooms = rooms;
  sendPose = poseSender(rooms, () => {
    const ry = P.rotation.y, f = V(Math.sin(ry), 0, Math.cos(ry)), rt = V(-Math.cos(ry), 0, Math.sin(ry)), at = (fw, sd, y) => arr3(P.position.clone().addScaledVector(f, fw).addScaledVector(rt, sd).add(V(0, y, 0)));
    const o = { x: P.position.x, y: P.position.y, z: P.position.z, ry, sp: avatar.walk.speed, sit: avatar.sit, lean: avatar.lean, txt: '' };
    if (using || (OS.it && $('#os').classList.contains('on'))) { o.txt = 'Kompyuterda ishlamoqda'; o.hr = at(0.36, 0.13, 0.82); o.hl = at(0.36, -0.13, 0.82); o.gr = 0.2; }
    else if (lab215.carrying) { o.txt = "Qurilmani olib ketmoqda"; o.hr = at(0.36, 0.21, 1.02); o.hl = at(0.36, -0.21, 1.02); o.gr = 0.9; }
    else if (H) { o.txt = 'Kabel ulamoqda'; o.hr = at(0.4, 0.16, 1.08); o.gr = 0.9; o.pr = 'cable'; o.col = H.cat === 'cat6' ? 0x2f6fdd : 0xe0a020; }
    else if (busy) o.txt = 'Ish bajarmoqda';
    return o;
  });
  setInterval(() => { if (!rooms.inRoom) return; const sg = JSON.stringify(netState()); if (sg !== lastSig) { lastSig = sg; rooms.notify(); } }, 600);
  mp = dt => { remote.update(dt); sendPose(performance.now()); };
}
requestAnimationFrame(frame);
window.__oxu = { view(y, p) { yaw = y; pitch = p; }, lab215, startLesson, openPoster, openPorts, interact, makeCable, cableChooser, get near() { return near; }, hands, step, renderer, scene, net, items, units, P, avatar, OS, useComputer, closeComputer, takeCable, plugPort, plugWithHands, setApp, walkTo, goTo, get busy() { return busy; }, get using() { return using; }, cables, camera, get H() { return H; } };
