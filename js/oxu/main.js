// OXU 3D laboratoriyasi: talaba (inson modeli) xonalar bo'ylab yuradi, kabel qutisidan kabel olib,
// kompyuter/rack portlariga ulaydi, ikkinchi xonaga olib borib serverga ulaydi va kompyuterda
// (to'liq ekran) IP manzil, FastEthernet portlarni buyruqlar bilan sozlaydi. Tarmoq — js/net/engine.js.
import { cleanHtml } from '../common/clean.js';
import { isTouch } from '../common/vpad.js';
import { createTouchUI } from './touchui.js';
import { setupInternet, webApp, WAN } from './internet.js';
import { setupHDMI } from './hdmi.js';
import { touchJoystick } from '../common/touchjoy.js';
import * as THREE from 'three';
import { buildWorld, H as CEIL } from './world.js';
import { sfx } from '../common/audio.js';
import { createAutoLay } from './autolay.js';
import { loadPCModel, pcLod } from './pcmodel.js';
import { createNet, saveNet, resetNet, buildDevices, mountUnit } from './devices.js';
import { buildBuilding, levelOf, FH, loading, backDoors } from './building.js';
import { buildDoors } from './doors.js';
import { buildZones, zoneAt } from './zones.js';
import { buildOccluders } from './camera.js';
import { buildFloorPCs, CABINETS } from './floors.js';
import { buildDecor } from './decor.js';
import { inSeason } from '../common/season.js';
import { setupServerLab, CATALOG } from './build.js';
import { setupWall, LM } from './wall.js';
import { setupCCTV } from './cctv.js';
import { CmdShell, ConShell, consolePeer, drawMonitor } from './term.js';
import { AvatarStudent } from '../vrlab/avatar.js';
import { loadHuman, tintOf } from '../common/human3d.js';
import { openCrimp3D } from './crimp3d.js';
import { Hand } from '../vrlab/hands.js';
import { openPortPanel } from './portpanel.js';
import { makeRJ45, makePlug } from './rj45.js';
import { ipConfigApp, typeIpConfig, messengerApp, fileApp } from './apps.js';
import { wifiApp, webManage, isWlanDev } from './wlan.js';
import { nicMesh, productImage } from './tools.js';
import { shortIf, portKind, CABLE_NAME, isOn, nic, sameNet, protoOf, applyConfig, port, installModule, removeModule, CABLE_KIND } from '../net/engine.js';
import { createWindows } from '../net/windows.js';
import '../net/i18n.js';
import { setupGear } from './gear.js';
import { mountAuth, auth, denied } from '../common/auth.js';
import { sandbox } from '../common/supa.js';
import { LANG, t, addRaw, addRx } from '../common/i18n.js';
import * as WALLTXT from '../common/i18n-wall.js';
import * as OXUI from '../common/i18n-oxui.js';
import * as LESTXT from '../common/i18n-lessons.js';
import * as GEARTXT from '../common/i18n-gear.js';
import * as INETTXT from '../common/i18n-inet.js';
addRaw(WALLTXT.DATA); addRx(WALLTXT.RXS); addRaw(OXUI.DATA); addRx(OXUI.RXS); addRaw(LESTXT.DATA); addRx(LESTXT.RXS); addRaw(GEARTXT.DATA); addRaw(GEARTXT.PARTS); addRaw(GEARTXT.MORE); addRx(GEARTXT.RXS); addRaw(INETTXT.DATA); addRx(INETTXT.RXS);
import { createBonus } from './bonus.js';
import { createRadar, ROOMS } from './radar.js';
import { setupBoards } from './boards.js';
import { createMap3D } from './map3d.js';
import { createLive } from './live.js';
import { rpc } from '../common/supa.js';
import { createWaypoint, myCamW } from './waypoint.js';
import { createLessonPanel, askBox } from './lessonpanel.js';
import { wantCat } from './microsteps.js';
import { buys } from './devinfo.js';
import { need as cableFor, cableName, fixLink, wantType, T as TT } from './cabling.js';
import { ic, svg, tile } from './icons.js';
import { setupHudFit } from './hudfit.js';
import { COARSE, warmUp, warmRest, LITE, GFX, setGFX } from './quality.js';
import { initRooms } from '../common/rooms.js';
import { RemotePlayers, poseSender, arr3 } from '../common/remote3d.js';
import { LESSONS, lessonById, lessonState, numberOf, setupR2, cmdOf as stepCmd } from './lessons.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [x, v] of Object.entries(a)) { if (v == null) continue; if (x.startsWith('on')) e[x] = v; else if (x === 'html') e.innerHTML = v; else e.setAttribute(x, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
// qadam matni bo'laklari bilan chiqadi: har bo'lak alohida tarjima qilinadi (matn faqat lessons.js dan)
// xabarlar ekran o'rtasini to'smasin: bir vaqtda ko'pi bilan 3 ta (kichik ekranda 2 ta), bir xil matn takrorlanmaydi
function trimToasts(box) { const n = innerHeight < 420 ? 1 : innerHeight < 520 || innerWidth < 600 ? 2 : 3, last = box.lastElementChild; for (const e of [...box.children]) if (e !== last && last.textContent && e.textContent === last.textContent) e.remove(); while (box.children.length > n) box.firstElementChild.remove(); }
const toastHtml = (h, c, ms) => { toast('', c, ms); $('#toast').lastElementChild.append(el('span', { html: h })); };
const toast = (m, c = '', ms = 2600) => { const d = el('div', { class: 'toast ' + (c || 'info') }, m); $('#toast').append(d); trimToasts($('#toast')); setTimeout(() => d.classList.add('out'), Math.max(0, ms - 210)); setTimeout(() => d.remove(), ms); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const loadTxt = t => { performance.mark('oxu: ' + t); $('#loadTxt').textContent = t; }, loadBar = k => { $('#loadBar').style.width = Math.round(k * 100) + '%'; };

// ---------------- sahna ----------------
const canvas = $('#c3d');
// ekranning haqiqiy piksellarida chiziladi (ilgari 1× chizilib cho'zilardi — hamma narsa xira ko'rinardi)
const BASE_PR = Math.min(devicePixelRatio || 1, COARSE ? 1.5 : LITE ? 1 : 2);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.debug.checkShaderErrors = location.hostname === 'localhost'; renderer.setPixelRatio(BASE_PR); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0e1424);
{ const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(); es.background = new THREE.Color(0xd5dbe4); scene.environment = pm.fromScene(es, 0.04).texture; scene.environmentIntensity = 0.35; }
const camera = new THREE.PerspectiveCamera(60, 1, 0.03, 80);
const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();

// ikkala og'ir model darhol ochila boshlaydi: xonalar qurilguncha yordamchi oqimlar bo'sh turmaydi
let pcK = 0, manK = 0; const pcReady = loadPCModel(k => { pcK = k; }), manReady = loadHuman({ onProgress: k => { manK = k; } }); pcReady.catch(() => {}); manReady.catch(() => {});
const until = async (p, get, a, b) => { const iv = setInterval(() => loadBar(a + b * get()), 120); try { return await p; } finally { clearInterval(iv); } };
loadTxt('Xonalar qurilmoqda…'); loadBar(0.08); await new Promise(r => setTimeout(r, 0));
let qish = null; const world = buildWorld(scene); for (const o of scene.children) if (!o.isLight) o.userData.st = 1;       // st — qo'zg'almas bezak (keyin birlashtiriladi)
const bld = buildBuilding(scene, world); for (const g of [bld.levels[-1], bld.levels[0], bld.levels[1], bld.stairG]) for (const o of g.children) o.userData.st = 1;            // xonalar orqasidagi yo'lak, zinapoya, 1 va 3-qavat
loadTxt('Kompyuter modeli (models/komputer_desktop.glb)…'); loadBar(0.15);
await until(pcReady, () => pcK, 0.15, 0.45);
loadBar(0.6); loadTxt('Tarmoq qurilmalari…');
const net = createNet();
const { items, units } = buildDevices(scene, world, net);
items.push(...buildFloorPCs(bld, world, net));
const boards0 = [...world.boards, ...bld.boards], before = new Set([-1, 0, 1].flatMap(k => bld.levels[k].children));
const decor = buildDecor(scene, bld, world, net); for (const k of [-1, 0, 1]) for (const o of bld.levels[k].children) if (!before.has(o)) o.userData.st = 1;       // smart TV, aqlli doskalar, bannerlar, vitrina
let gps = null, map3 = null;
const lab215 = setupServerLab({ scene, world, net, items, units, mountUnit, useComputer, camera, get avatar() { return avatar; }, get hands() { return hands; }, isFP: () => fp, guideOn: () => { const L = lessonById(LS().id); return !!L && L.id === 'L7'; }, gps: () => !!(gps && gps.on && gps.target), wantCat: () => wantCat(LS().id, LS().done.length, net), ports: it => openPorts(it), info: it => portsDialog(it), lessonNeed: () => ({ id: LS().id, cats: buys(LS().id, LS().done.length) }), save: () => save(), player: () => P.position, holding: () => !!H, handsBusy: () => wall && wall.inHand() >= 0, freeCable: () => { if (H && !H.A) dropCable(); }, act: (f, it) => actAt(f, it), levels: bld.levels, unplug: l => unplug(l, true), cabinets: CABINETS.map(c => ({ ...c, parent: bld.levels[c.level] })) });
// ekranda oyna ochiqmi (do'kon, shkaf, kabel siqish, ma'lumot): ochiq paytda yurish va tugmalar ishlamaydi
const modal0 = () => $('#mod').classList.contains('on') || !!(map3 && map3.isOpen) || !!document.querySelector('.bnx') || lab215.modal || !!document.querySelector('.cr3-ov, .cm-ov, .cv-ov, .ask-ov, .bd-ov:not(.out), #gwin.on');
let inStep = false, stepModal = false; const modal = () => inStep ? stepModal : modal0();        // bir kadr ichida bir marta tekshiriladi
const teacher = items.find(i => i.id === 'Oqituvchi-PC'); teacher.chair.position.y = 0.12; teacher.chairHome.y = 0.12;
{ const keep = new Set([bld.levels[-1], bld.levels[0], bld.levels[1], bld.stairG]); for (const o of [...scene.children]) { if (keep.has(o) || o.isLight || o.userData.hand || scene.children.some(l => l.isLight && l.target === o)) continue; bld.levels[0].add(o); } }
// ilgari ichidan o'tib ketiladigan narsalar: stullar, karton qutilar, polda turgan o't o'chirgich va guldonlar
{ const solid = (x, z, hx, hz, y) => world.colliders.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y0: y - 1, y1: y + 2.6 });
  for (const it of items) if (it.kind === 'pc') solid(it.chairHome.x, it.chairHome.z, 0.2, 0.2, (it.level || 0) * FH);
  solid(3.6, 3.98, 0.28, 0.32, 0); solid(8.8, 3.9, 0.1, 0.1, 0); }
const doors = buildDoors(bld, world); doors.load(net.extra.doors);
// devordagi jihozlar: rozetkalar, kameralar, narvon, kabel-kanal (wall.js)
let ready = false, climbing = false; const wall = setupWall({ anchor: p => anchorOf(p), scene, world, net, items, bld, lab: lab215, camera, get P() { return P; }, get cables() { return cables; }, openPorts: it => openPorts(it), openModal: (t, b) => openModal(t, b), closeModal: () => closeModal(),
  held: () => H, using: () => !!using, goTo: it => goTo(it), face: it => { faceItem(it); const e = avatar.eyeWorld(), c = it.center; yaw = Math.atan2(e.x - c.x, e.z - c.z); pitch = Math.atan2(c.y - 0.04 - e.y, Math.max(0.2, Math.hypot(c.x - e.x, c.z - e.z))); }, act: (f, it) => actAt(f, it), hold: (r, l) => { handR = r; handL = l; }, setAir: on => { climbing = on; if (!on) { baseY = P.position.y; jumpY = 0; vy = 0; } }, plugAt: p => { plugPort(p); plugSound('in'); }, camSetup: s => cctv.setup(s),
  unplug: l => unplug(l, true), unplugToHand: (l, q) => unplugToHand(l, q), link: (a, b, type, cat) => { const l = net.connect(a, b, type); if (l) { (net.extra.cats ||= {})[trailKey(l)] = cat; drawLink(l); } return l; }, cat: l => (net.extra.cats || {})[trailKey(l)] || 'cat6',
  clearGrids: () => { if (ready) for (const k in grids) delete grids[k]; }, pick: it => { if (ready) addPick(it); }, unpick: it => { if (it.pickM) { it.pickM.removeFromParent(); pickMeshes.splice(pickMeshes.indexOf(it.pickM), 1); it.pickM = null; } }, lead: A => lead(A), floorRoute: (a, b) => floorRoute(a, b), toFloor: A => toFloor(A), save: () => saveSoon() });
// provayder terminali va internet yo'li (internet.js)
const inet = setupInternet({ net, items, levels: bld.levels, face: wall.face, openModal: (t, b) => openModal(t, b), closeModal: () => closeModal(), toast: (...a) => toast(...a), configure: () => { setupR2(net); net.emit('topo'); saveSoon(); mark(); } });
const zones = buildZones(scene, bld, doors, renderer); const baked = Promise.all(loading).then(() => zones.bake());
loadBar(0.7); loadTxt('Talaba modeli yuklanmoqda…');
const avatar = new AvatarStudent(scene);
avatar.height = 1.76; avatar.loadFrom(await until(manReady, () => manK, 0.7, 0.2)); avatar.sitDrop = 0.17; avatar.armSwing = 0.62; avatar.walk.plant = true;
avatar.groundAt = (x, z) => climbing || wall.perch ? P.position.y : bld.groundAt(x, z, P.position.y - jumpY + 0.35, false) + jumpY;     // oyoqlar zinapoya pog'onalariga tushadi
// oyoq kafti devor yoki mebel ichiga tushmaydi
avatar.clearFoot = (x, z) => { const y = P.position.y - jumpY; let m = false; if (avatar.onStairs()) { const e = x > 11.25, q = Math.max((e ? 11.31 : 9.38) + 0.12, Math.min((e ? 13.2 : 11.19) - 0.12, x)); return q === x ? null : [q, z]; } for (const c of world.colliders) { if (y < (c.y0 ?? -1) || y > (c.y1 ?? 2.6)) continue; const r = 0.07, p = P.position, I = 1e9; if (!(p.x > c.x1 || x > c.x0 - r) || !(p.x < c.x0 || x < c.x1 + r) || !(p.z > c.z1 || z > c.z0 - r) || !(p.z < c.z0 || z < c.z1 + r)) continue; if (p.x > c.x1 && x >= c.x1 + r || p.x < c.x0 && x <= c.x0 - r || p.z > c.z1 && z >= c.z1 + r || p.z < c.z0 && z <= c.z0 - r) continue;      // yupqa devorning narigi yuzi ham hisobga olinadi      // oyoq odam turgan tomonga qaytariladi (buyumning narigi tomoniga emas)
    let a = p.x <= c.x0 ? x - c.x0 + r : I, b = p.x >= c.x1 ? c.x1 + r - x : I, e = p.z <= c.z0 ? z - c.z0 + r : I, f = p.z >= c.z1 ? c.z1 + r - z : I, q = Math.min(a, b, e, f); if (q === I) { a = x - c.x0 + r; b = c.x1 + r - x; e = z - c.z0 + r; f = c.z1 + r - z; q = Math.min(a, b, e, f); } if (q === a) x = c.x0 - r; else if (q === b) x = c.x1 + r; else if (q === e) z = c.z0 - r; else z = c.z1 + r; m = true; } return m ? [x, z] : null; };
avatar.onStairs = () => bld.onFlight(P.position.x, P.position.z); avatar.snapFoot = (x, z) => bld.snapTread(x, z);
loadTxt("Qo'lqopli qo'llar…");
const hands = { R: new Hand('R'), L: new Hand('L') };
await Promise.all([hands.R.load('models/hands/right.glb', 0x1d2025, 0x10141c), hands.L.load('models/hands/left.glb', 0x1d2025, 0x10141c)]);
scene.add(hands.R.root, hands.L.root);
loadBar(1);
const P = avatar.root; P.position.set(-1.7, 0, 2.9); P.rotation.y = -Math.PI / 2;

// ---------------- yordamchilar ----------------
const groundY = (x, z, y = baseY) => bld.groundAt(x, z, y, true);        // zinapoyada ham: oyoq yetadigan eng yaqin yuza
const floorOf = y => levelOf(y) * FH;                                       // qavat poli balandligi
const pcIp = { PC1: '192.168.10.11', PC2: '192.168.10.12', PC3: '192.168.10.13', PC4: '192.168.10.14', 'Oqituvchi-PC': '192.168.10.100', 'Admin-PC': '192.168.10.50', Server0: '192.168.10.10' };
// stulga yondan yondashish nuqtasi (o'tirish animatsiyasi shu yerdan boshlanadi)
for (const it of items) if (it.kind === 'pc') { it.lat = V().crossVectors(V(0, 1, 0), it.screenN).normalize(); it.chairRot = it.chair.rotation.y; it.stand = it.chairHome.clone().addScaledVector(it.lat, 0.6).addScaledVector(it.screenN, 0.22).setY(it.chairHome.y); }
// bosish uchun ko'rinmas qutilar
const pickMeshes = [];
let gear = null;                      // stol, devor va shiftga qo'yiladigan qurilmalar (gear.js)
const devsOf = it => it.kind === 'pc' || it.kind === 'gear' ? [it.dev] : it.devs.map(n => net.byName(n));
function addPick(it) {
  if (it.kind === 'wall' || it.kind === 'board' || it.kind === 'gear') { const b = it.pickBox || { s: it.sub === 'cam' ? V(0.55, 0.5, 0.55) : V(0.34, 0.34, 0.34), p: it.center }, m = new THREE.Mesh(new THREE.BoxGeometry(b.s.x, b.s.y, b.s.z), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(b.p); m.userData.item = it; it.pickM = m; scene.add(m); m.updateMatrixWorld(); pickMeshes.push(m); return; }
  const s = it.kind === 'pc' ? V(1.0, 1.3, 1.0) : it.kind === 'rack' ? V(0.9, 2.0, 0.9) : V(0.8, 1.0, 1.3);
  const m = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z), new THREE.MeshBasicMaterial({ visible: false }));
  m.position.copy(it.center).setY(floorOf(it.center.y) + s.y / 2 + (it.kind === 'pc' && it.id === 'Oqituvchi-PC' ? 0.12 : 0)); m.userData.item = it; scene.add(m); pickMeshes.push(m);
}
// smart TV, aqlli doska va marker doskalari: yozish, chizish, jamoaviy ekran (boards.js)
const boards = setupBoards({ levels: bld.levels, surfaces: [...boards0, ...decor.surfaces], items, FH, rooms: () => window.__rooms, me: () => auth.user && auth.user.nick, extra: () => net.extra, hdmi: s => hdmi.dialog(s), save: () => saveSoon(), toast, act: (f, it) => actAt(f, it), busy: () => !!using || busy || modal(), openRoom: () => { const b = document.querySelector('.room-btn'), p = document.querySelector('.room-pop'); if (b && !(p && p.classList.contains('on'))) b.click(); } });
for (const it of items) addPick(it);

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
const CABLE_COL = { straight: 0x2563eb, cross: 0xf97316, console: 0x38bdf8, fiber: 0xf2c230, phone: 0xa3abb6, coax: 0x2b3038, dce: 0xdc2626, dte: 0x9f1239, octal: 0x0d9488, iot: 0x7c3aed, usb: 0x64748b };
// rulondagi kabel turlari (kategoriya): rang va bitta gap bilan vazifasi
const CATS = {
  cat6: { n: 'CAT6', col: 0x2563eb, fq: '250 MHz', sp: '1 Gbit/s', sp2: '10 Gbit/s (55 m gacha)', dist: '100 m', use: "Narx va tezlik nisbati eng yaxshi", ic: 'check', d: "Ofis va uy tarmoqlarida eng ko'p ishlatiladigan kabel: kompyuterni switchga ulaydi." },
  cat6e: { n: 'CAT6e', col: 0xcbd5e1, fq: '≈500 MHz', sp: '10 Gbit/s', dist: '100 m', use: "Rasmiy standart emas (aslida CAT6A)", ic: 'warn', d: "CAT6 ning ishlab chiqaruvchilar «kuchaytirilgan» deb ataydigan turi; rasmiy muqobili CAT6A." },
  cat7: { n: 'CAT7', col: 0xf97316, fq: '600 MHz', sp: '10 Gbit/s', dist: '100 m', use: "Shovqinli joylar, server xonasi", ic: 'shield', d: "Har bir juft sim alohida ekranlangan, shuning uchun elektr shovqini kuchli joyda ham barqaror ishlaydi." },
  cat8: { n: 'CAT8', col: 0x16a34a, fq: '2000 MHz', sp: '25 / 40 Gbit/s', dist: '30 m', short: true, use: "Ma'lumotlar markazlari", ic: 'server', d: "Eng tez mis kabel: server va switchlarni yonma-yon, qisqa masofada ulaydi." }
};
const ETH = t => t === 'straight' || t === 'cross';
const catCol = (type, cat) => !ETH(type) ? CABLE_COL[type] : (CATS[cat] || CATS.cat6).col;
const hex = c => '#' + c.toString(16).padStart(6, '0');
const CABLE_UZ = { straight: "To'g'ri (straight-through)", cross: 'Kesishgan (cross-over)', console: 'Konsol (rollover)', fiber: 'Optik tola (LC–LC)', phone: 'Telefon (RJ11)', coax: 'Koaksial (F)', dce: 'Serial DCE', dte: 'Serial DTE', octal: 'Oktal (8 × konsol)', iot: 'IoT simlari', usb: 'USB' };
const kindOfCable = (type, cat) => type === 'console' ? 'Konsol' : type === 'fiber' ? 'Optik tola' : !ETH(type) ? CABLE_UZ[type] : `${CATS[cat].n} · ${CABLE_UZ[type]}`;
const plugGeo = new THREE.BoxGeometry(0.018, 0.015, 0.032), bootGeo = new THREE.BoxGeometry(0.017, 0.015, 0.034);
const plugMat = new THREE.MeshStandardMaterial({ color: 0xe8f0f8, transparent: true, opacity: 0.75, roughness: 0.15 });
class Cable3D {
  constructor(type, cat) { this.type = type; this.cat = cat; this.col = catCol(type, cat); this.mat = new THREE.MeshStandardMaterial({ color: this.col, roughness: 0.45, emissive: this.col, emissiveIntensity: 0.12 }); this.mesh = null; this.ends = []; }
  plug(pos, n) {
    const g = makePlug(this.type, this.col); g.scale.setScalar(1.25); g.position.copy(pos); g.lookAt(pos.clone().add(n)); scene.add(g); this.ends.push(g); return g;
  }
  // devor bo'ylab, kabel-kanal ichida: burchaklar o'tkir qoladi
  buildWall(r) {
    const src = r.pts.filter((p, i) => i === 0 || p.distanceTo(r.pts[i - 1]) > 0.012), pts = [src[0]]; for (let i = 1; i < src.length; i++) { const a = src[i - 1], b = src[i], L = a.distanceTo(b), e = Math.min(0.03, L / 3); if (L > 0.05) { const n = Math.max(1, Math.ceil((L - 2 * e) / 0.5)); for (let k = 0; k <= n; k++) pts.push(a.clone().lerp(b, (e + (L - 2 * e) * k / n) / L)); } pts.push(b); }
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); curve.arcLengthDivisions = Math.max(400, pts.length * 8); this.curve = curve; this.len = curve.getLength(); this.segs = r.segs;
    const geo = new THREE.TubeGeometry(curve, Math.min(1400, Math.round(this.len * 26) + 24), 0.0045, 6, false); if (!this.mesh) { this.mesh = new THREE.Mesh(geo, this.mat); scene.add(this.mesh); } else { this.mesh.geometry.dispose(); this.mesh.geometry = geo; }
    this.trunk = wall.trunkMesh(r.segs); scene.add(this.trunk);
  }
  // yangi ulangan kabel devor bo'ylab ko'z oldida yotqiziladi, keyin ustidan kanal yopiladi
  reveal() { if (!this.trunk || !this.mesh || calm.matches) return; const g = this.mesh.geometry, n = g.index.count, t = this.trunk, dur = Math.min(2.6, 0.7 + this.len * 0.09); t.visible = false; tween(dur, k => { if (this.mesh && this.mesh.geometry === g) g.setDrawRange(0, Math.max(6, Math.floor(n * ease(k) / 6) * 6)); }).then(() => { if (this.trunk === t) { g.setDrawRange(0, Infinity); t.visible = true; noiseHit(0.05, 1500, 2, 0.25, 'bandpass'); } }); }
  build(pts) {
    pts = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 0.015); if (pts.length < 2) return;
    const c0 = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n0 = Math.max(8, Math.round(c0.getLength() * 12));
    // burilishlarda egri chiziq polga botib ketmasin: zich nuqtalar, y ≥ pol
    const curve = new THREE.CatmullRomCurve3(c0.getSpacedPoints(n0).map(q => { q.y = Math.max(q.y, bld.groundAt(q.x, q.z, q.y + 0.25, false) + 0.009); return q; }), false, 'centripetal'), len = curve.getLength(); this.curve = curve; this.len = len;
    const geo = new THREE.TubeGeometry(curve, Math.min(600, Math.max(16, Math.round(len * 40))), 0.0062, 8, false);
    if (!this.mesh) { this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.castShadow = true; scene.add(this.mesh); } else { this.mesh.geometry.dispose(); this.mesh.geometry = geo; }
  }
  dispose() { if (this.mesh) { scene.remove(this.mesh); this.mesh.geometry.dispose(); } for (const e of this.ends) scene.remove(e); if (this.trunk) { this.trunk.removeFromParent(); this.trunk.traverse(o => o.geometry && o.geometry.dispose()); this.trunk = null; } }
}
function anchorOf(p) {
  const w = wall.anchor(p) || inet.anchor(p) || (gear && gear.anchor(p)); if (w) return w;
  const it = items.find(i => i.kind === 'pc' && i.dev === p.dev);
  if (it) { const n = V(-Math.cos(it.group.rotation.y), 0, Math.sin(it.group.rotation.y)); return { pos: it.portWorld(p.name), n, item: it }; }
  const u = units.find(u => u.dev === p.dev), rk = items.find(i => i.kind === 'rack' && i.devs.includes(p.dev.name));
  return u ? { pos: u.portWorld(p.name), n: (rk && rk.n || V(-1, 0, 0)).clone(), item: rk } : null;      // shkafga hali mahkamlanmagan qurilma
}
function floorRoute(a, b) {            // a, b — poldagi nuqtalar; mebelni aylanib, eshiklar orqali (A*); boshqa qavat — kabel lotogi orqali
  const La = levelOf(a.y), Lb = levelOf(b.y);
  if (La !== Lb) {                      // tik kabel lotogi: yo'lak oxiri, zinapoya eshigi yonida
    const ra = V(bld.RISER.x, La * FH + 0.012, bld.RISER.z - 0.24), rb = V(bld.RISER.x, Lb * FH + 0.012, bld.RISER.z - 0.24);
    return [...floorRoute(a, ra), V(bld.RISER.x, La * FH + 0.3, bld.RISER.z), V(bld.RISER.x, Lb * FH + (Lb > La ? -0.25 : 0.3), bld.RISER.z), ...floorRoute(rb, b).slice(1)];
  }
  const y = La * FH + 0.012, fp = findPath(a, b); if (fp) return [a, ...fp.map(q => q.setY(y))];
  // to'r yo'l topa olmasa: xona eshigidan yo'lakka chiqib, boshqa xona eshigidan kiriladi
  const pts = [a], doorOf = p => { const k = zoneAt(p.x, p.z, La); return backDoors(La).find(d => d.k === k); }, da = doorOf(a), db = doorOf(b);
  if (da !== db) { if (da) pts.push(V(da.x, y, -4.2), V(da.x, y, -5.1)); if (db) pts.push(V(db.x, y, -5.1), V(db.x, y, -4.2)); }
  pts.push(b); return pts;
}
// portdan polga tushish: qurilma qaysi qavatda bo'lsa, o'sha pol
const floorAt = A => A.item && A.item.stand ? A.item.kind === 'wall' ? A.item.stand.y : floorOf(A.item.stand.y) : floorOf(A.pos.y);      // baland osilgan jihoz ham o'z qavatining polidan hisoblanadi
const drop = (A, k) => { const fy = floorAt(A); return A.pos.clone().addScaledVector(A.n, 0.14).setY(Math.max(fy + 0.1, fy + (A.pos.y - fy) * 0.4)); };
const isGear = A => A.item && A.item.kind === 'gear';
const toFloor = (A, d = 0.16) => isGear(A) ? gear.lead(A).pop() : A.pos.clone().addScaledVector(A.n, d).setY(floorAt(A) + 0.012);
const lead = A => isGear(A) ? gear.lead(A) : [A.pos, A.pos.clone().addScaledVector(A.n, 0.09), drop(A), toFloor(A)];      // portdan polgacha
function cablePts(A, B) {               // A, B: { pos, n, item? }
  if (A.item && B.item && A.item === B.item && A.item.kind === 'rack') {
    const mid = A.pos.clone().add(B.pos).multiplyScalar(0.5).add(A.n.clone().multiplyScalar(0.14)); mid.y -= 0.06;
    return [A.pos, A.pos.clone().add(A.n.clone().multiplyScalar(0.07)), mid, B.pos.clone().add(B.n.clone().multiplyScalar(0.07)), B.pos];
  }
  const la = lead(A), lb = lead(B).reverse(); return [...la, ...floorRoute(la[la.length - 1], lb[0]), ...lb];
}
const cables = new Map();               // link → Cable3D
function trailKey(l) { return [`${l.a.dev.name}|${l.a.name}`, `${l.b.dev.name}|${l.b.name}`].sort().join('~'); }
function trailPts(A, B, trail) {        // talaba yurgan iz bo'ylab yotgan kabel
  return [...lead(A), ...trail.map(trailV), ...lead(B).reverse()];
}
// eski saqlangan iz hozirgi devordan o'tib qolsa (bino rejasi o'zgargan), kabel eshiklar orqali qayta yo'naltiriladi
let wallBx = null;
function trailClear(t) {
  wallBx = wallBx || [...bld.walls, ...world.wallList].map(w => new THREE.Box3().setFromObject(w));
  const p = V(); for (let i = 1; i < t.length; i++) { const a = trailV(t[i - 1]), b = trailV(t[i]), n = Math.max(1, Math.ceil(a.distanceTo(b) / 0.08)); for (let k = 0; k <= n; k++) { p.lerpVectors(a, b, k / n); p.y += 0.3; if (wallBx.some(q => q.containsPoint(p))) return false; } } return true;
}
function drawLink(l) {
  if (l.cable === 'wireless' || WAN.includes(l.a.dev.name) && WAN.includes(l.b.dev.name)) return;                                   // Wi-Fi: kabel yo'q; provayder ichidagi aloqa xonada ko'rinmaydi
  if (!anchorOf(l.a) || !anchorOf(l.b)) { net.unlink(l); return; }      // yaroqsiz kabel butun binoni to'xtatib qo'ymasin
  const c = new Cable3D(l.cable in CABLE_COL ? l.cable : 'straight', (net.extra.cats || {})[trailKey(l)] || 'cat6'), A = anchorOf(l.a), B = anchorOf(l.b), tr = (net.extra.trails || {})[trailKey(l)];
  const rev = tr && tr.a !== `${l.a.dev.name}|${l.a.name}`, ok = tr && tr.p && trailClear(tr.p); c.startPort = rev ? l.b : l.a;
  let dt = gear && gear.direct(A, B); const back = tr && tr.w && rev, wr = dt ? null : back ? wall.route(B, A, tr.w) : wall.route(A, B, tr && tr.w || (A.item === inet.it || B.item === inet.it ? [] : undefined)); if (wr || dt) c.startPort = back ? l.b : l.a;
  c.plug(A.pos, A.n); c.plug(B.pos, B.n); if (wr) c.buildWall(wr); else if (dt) c.build(dt); else c.build(ok ? (rev ? trailPts(B, A, tr.p) : trailPts(A, B, tr.p)) : cablePts(A, B)); l.m = c.len * LM; cables.set(l, c);
}
let H = null, heldPlug = null;
// tidy: ulangan kabel devor bo'ylab kanalga yopiladi (odatdagisi); aks holda polda, yurilgan iz bo'ylab yotadi
let tidy = true; try { tidy = localStorage.getItem('oxu.tidy') !== '0'; } catch { }
function setTidy(v) { tidy = v; try { localStorage.setItem('oxu.tidy', v ? '1' : '0'); } catch { } holdUI(); }
// devorga chizish: tugagach kabel o'zi tortiladi (autolay.js)
function drawWay() {
  if (!H || H.type === 'iot' || H.type === 'usb') return; if (wall.path.on) return laying.finish(); if (!fp) toggleCam(); laying.hide(); wall.path.toggle(true); holdUI();
  if (!localStorage.getItem('oxu.pen2')) { try { localStorage.setItem('oxu.pen2', '1'); } catch { } toast("Devorga nuqtalar qo'ying. Ikkinchi qurilma yoniga yetganda «Tortish»ni bosing: kabel o'zi ulanadi", 'info', 5600); }
}
const holdCable = o => { H = { type: o.type, cat: o.cat, A: o.A, B: o.B || null, old: o.old || null, anchor: o.A ? anchorOf(o.A) : null, trail: [], way: o.way || [], c3d: new Cable3D(o.type, o.cat) }; if (H.A) H.c3d.plug(H.anchor.pos, H.anchor.n); holdUI(); };
const laying = createAutoLay({ items, devsOf: it => devsOf(it), anchorOf: p => anchorOf(p), shortIf, held: () => H, holdUI: () => holdUI(), hold: holdCable, toast: (...a) => toast(...a), openModal: (...a) => openModal(...a), closeModal: () => closeModal(), busy: () => busy || !!using, path: wall.path, where: a => wall.path.where(a), zoneOf: q => { const k = zoneAt(q[1] + q[4] * 0.3, q[3] + q[5] * 0.3, q[0]); return k; },
  fits: p => portKind(p) === CABLE_KIND[H.type], goal: () => { const t = gps && gps.target; return t && t.it && t.it.id; }, start: p => plugPort(p), plug: p => { const n = new Set(net.links); plugPort(p); return net.links.find(l => !n.has(l)) || null; }, unplug: l => unplug(l, true), live: l => net.links.includes(l), catOf: l => (net.extra.cats || {})[trailKey(l)] || 'cat6',
  wayOf: l => { const t = (net.extra.trails || {})[trailKey(l)]; return t && t.w ? (t.a === `${l.a.dev.name}|${l.a.name}` ? t.w : t.w.slice().reverse()) : []; } });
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
// iz nuqtasi: [x, z] (eski, 2-qavat) yoki [x, z, y] (zinapoya va boshqa qavatlar)
const trailV = ([x, z, y = 0]) => V(x, y + 0.012, z);
function simplifyTrail(t) {             // izdagi deyarli to'g'ri chiziqdagi nuqtalarni olib tashlash (balandlik o'zgarsa — qoladi)
  const out = [];
  for (const q of t) { if (out.length >= 2) { const a = out[out.length - 2], b = out[out.length - 1]; const cr = Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])); if (cr < 0.02 && Math.abs((q[2] || 0) - (b[2] || 0)) < 0.01 && Math.abs((a[2] || 0) - (b[2] || 0)) < 0.01) out.pop(); } out.push(q); }
  return out.map(([x, z, y]) => y ? [+x.toFixed(2), +z.toFixed(2), +y.toFixed(2)] : [+x.toFixed(2), +z.toFixed(2)]);
}
function holdUI() {
  const h = $('#hold'); h.classList.toggle('on', !!H); document.body.classList.toggle('drawing', !!H && wall.path.on); if (!H) return;
  h.replaceChildren(el('div', { class: 'hi' }, el('b', {}, el('i', { style: `background:${hex(catCol(H.type, H.cat))}` }), H.type === 'console' ? CABLE_UZ.console : kindOfCable(H.type, H.cat), H.A ? el('em', { id: 'holdM', class: 'notr' }) : ''),
    el('span', {}, wall.path.on ? "Devorga nuqtalar qo'ying. «Tortish» bosilsa, kabel o'zi ulanadi." : H.A ? `1-uchi: ${H.A.dev.name} · ${H.A.name}. Ikkinchi qurilmaga olib boring.` : "Uchlari bo'sh — birinchi qurilma portiga ulang.")),
    H.type === 'iot' || H.type === 'usb' ? '' : el('button', { type: 'button', class: 'hw', 'aria-pressed': String(tidy), title: "Kabel yo'li: devor bo'ylab kanalda yoki polda", onclick: () => setTidy(!tidy) }, ic(tidy ? 'wall' : 'floor', 19), el('span', {}, tidy ? "Devor bo'ylab" : 'Polda')),
    H.type !== 'iot' && H.type !== 'usb' ? el('button', { type: 'button', class: 'hw' + (wall.path.on ? ' on' : ''), title: "Kabel yo'lini devorga chizish (L)", onclick: () => drawWay() }, ic(wall.path.on ? 'check' : 'pen', 19), el('span', {}, wall.path.on ? 'Tortish' : 'Chizish')) : '',
    el('button', { type: 'button', class: 'hq', onclick: () => { if (!laying.cancel()) dropCable(); } }, el('span', {}, wall.path.on ? 'Bekor qilish' : H.A ? "Uzib, qaytarish" : "Kabelni qaytarish"), el('kbd', {}, 'Q')));
}
function takeCable(type, cat = 'cat6') { if (H) dropCable(true); H = { type, cat, A: null, c3d: new Cable3D(type, cat) }; holdUI(); closeModal(); toast(type === 'iot' ? 'IoT simlari olindi' : `${kindOfCable(type, cat)} kabel olindi`, 'ok'); mark(); }
// kabelni qaytarish: qayerda turganidan qat'i nazar stendga qaytadi; bir uchi ulangan bo'lsa u ham uziladi
function dropCable(silent) { if (!H) return; const A = H.A; H.c3d.dispose(); H = null; holdUI(); if (!silent) { noiseHit(0.05, 900, 1, 0.12); toast(A ? `Kabel ${A.dev.name} dan uzildi va joyiga qaytarildi` : 'Kabel joyiga qaytarildi', 'info', 2200); } }
function plugPort(p) {
  if (!H) return;
  if (p.link) return toast('Bu port band — avval uzing', 'warn');
  if (!anchorOf(p)) return toast('Avval qurilmani shkafga mahkamlang', 'warn');
  if (!H.A) { H.A = p; H.anchor = anchorOf(p); H.trail = []; H.c3d.plug(H.anchor.pos, H.anchor.n); holdUI(); closeModal(); toast(`Kabel ${p.dev.name} · ${p.name} ga ulandi. Endi ikkinchi uchini olib boring.`, 'ok', 3200); return; }
  if (p.dev === H.A.dev) return toast("Kabelning ikkala uchi bitta qurilmaga ulanmaydi", 'warn');
  const l = net.connect(H.A, p, H.type); if (!l) return toast("Ulab bo'lmadi", 'warn');
  const B = anchorOf(p); H.c3d.ends.forEach(e => scene.remove(e)); H.c3d.ends = []; H.c3d.plug(H.anchor.pos, H.anchor.n); H.c3d.plug(B.pos, B.n);
  const dt = gear.direct(H.anchor, B), w = dt || H.type === 'iot' || H.type === 'usb' ? null : H.way && H.way.length ? H.way : tidy && wall.path.wanted(H.anchor, B) ? [] : null, wr = dt ? null : wall.route(H.anchor, B, w), tr = wr || dt || tidy ? [] : simplifyTrail(H.trail || []); if (wr) { H.c3d.buildWall(wr); H.c3d.reveal(); } else H.c3d.build(dt ? dt : tr.length && (H.anchor.item !== B.item || H.anchor.item.kind !== 'rack') ? trailPts(H.anchor, B, tr) : cablePts(H.anchor, B)); l.m = H.c3d.len * LM; cables.set(l, H.c3d);
  if (w) (net.extra.trails ||= {})[trailKey(l)] = { a: `${H.A.dev.name}|${H.A.name}`, w }; else if (tr.length) (net.extra.trails ||= {})[trailKey(l)] = { a: `${H.A.dev.name}|${H.A.name}`, p: tr };
  (net.extra.cats ||= {})[trailKey(l)] = H.cat;
  const ok = net.cableOk(l), need = net.correctCable(l.a, l.b);
  H = null; holdUI(); closeModal(); bonus.linked(l); if (wr) wall.count(); save(); net.emit('topo');
  if (ok) { toast(`Ulandi: ${l.a.dev.name} ${shortIf(l.a.name)} ↔ ${l.b.dev.name} ${shortIf(l.b.name)} (${CABLE_UZ[l.cable]}, ${Math.round(l.m)} m)`, 'ok', 3400); wall.checkLen(l); }
  else if (ETH(l.cable) && (need === 'straight' || need === 'cross')) { const a = l.a.dev.name, b = l.b.dev.name; toast(TT(`Aloqa yo'q: bu yerga ${cableName(need)} kabel kerak. ${cableFor(net, a, b, l.a.name, l.b.name).why}. Portni bosib kabelni uzing va stenddan boshqasini oling.`, `No link: this needs a ${cableName(need)} cable. ${cableFor(net, a, b, l.a.name, l.b.name).why}. Click the port to unplug the cable and take the other one from the stand.`, `Связи нет: здесь нужен ${cableName(need)} кабель. ${cableFor(net, a, b, l.a.name, l.b.name).why}. Нажмите на порт, отключите кабель и возьмите другой на стенде.`), 'warn', 9000); }
  else toast(`Kabel ulandi, lekin aloqa yo'q: bu ikki port uchun ${CABLE_UZ[need] || CABLE_NAME[need] || need} kabel kerak. Port chirog'i qizil.`, 'warn', 5200);
}
// qurilma paneliga yaqinlashib, port panelini ochish (kabel uchi sichqoncha bilan sudrab ulanadi)
let ppOpen = false;
async function openPorts(it) {
  if (busy || ppOpen) return;
  if (!fp && !wall.perch && Math.hypot(it.stand.x - P.position.x, it.stand.z - P.position.z) > 1.4) { const ok = await walkTo(it.stand); if (!ok) return; faceItem(it); }
  const devs = devsOf(it), wired = d => [...d.ifaces.values(), d.console, d.rs232].filter(p => p && !['wireless', 'radio'].includes(p.kind)); if (it.kind === 'gear' && !wired(it.dev).length) return toast(`${it.dev.name} simsiz ishlaydi: kabel porti yo'q`, 'info');
  // kamera qurilma paneliga yaqinlashadi
  const gn = it.kind === 'gear' ? camera.position.clone().sub(it.center).normalize() : null, look = gn ? it.center.clone() : it.kind === 'pc' ? it.portWorld('FastEthernet0') : anchorOf([...devs[0].ifaces.values()][0]).pos, n = gn || (it.kind === 'pc' ? anchorOf(nic(it.dev)).n : it.n.clone());
  if (it.kind === 'rack' && it.id !== 'swtable') look.y = it.center.y; ppOpen = true; busy = true; if (document.pointerLockElement) document.exitPointerLock();
  await new Promise(r => { camTw = { t: 0, dur: 0.55, p0: camera.position.clone(), p1: look.clone().addScaledVector(n, it.kind === 'rack' ? (it.id === 'swtable' ? 0.7 : 1.0) : 0.55).add(V(0, it.id === 'swtable' ? 0.35 : 0.08, 0)), l0: camT.clone(), l1: look, hold: true, done: r }; });
  const back = () => { const tp = fp ? { pos: avatar.eyeWorld(), tgt: avatar.eyeWorld().add(V(-Math.sin(yaw), Math.sin(pitch), -Math.cos(yaw))) } : tpPose(); camTw = { t: 0, dur: 0.45, p0: camera.position.clone(), p1: tp.pos, l0: camT.clone(), l1: tp.tgt, hold: false, done: () => { busy = false; ppOpen = false; } }; };
  openPortPanel({
    title: it.kind === 'wall' || it.kind === 'gear' ? it.label : `${it.label} — ${it.kind === 'pc' ? 'tizim blokining orqa paneli' : 'old panel'}`, devs, net,
    held: H ? { type: H.type, label: kindOfCable(H.type, H.cat), color: hex(catCol(H.type, H.cat)) } : null,
    ok: q => { const k = portKind(q); if (k !== CABLE_KIND[H.type]) return 'bu kabel uchun mos emas'; if (H.A && q.dev === H.A.dev) return 'kabelning ikkinchi uchi boshqa qurilmaga'; return ''; },
    bad: p => !!p.link && p.link.cable !== 'wireless' && (!net.cableOk(p.link) || p.link === fixLink(net)),
    onPlug: q => { plugPort(q); back(); }, onUnplug: (l, q) => { unplugToHand(l, q); back(); }, onClose: back, sound: k => plugSound(k)
  });
}
// talaba portga borib, qo'li bilan ulagichni portga kiritadi
async function plugWithHands(p) {
  if (!H || busy) return; if (p.link) return toast('Bu port band — avval uzing', 'warn');
  if (H.A && p.dev === H.A.dev) return toast("Kabelning ikkala uchi bitta qurilmaga ulanmaydi", 'warn');
  closeModal(); busy = true;
  const A = anchorOf(p), stand = A.item && A.item.kind === 'gear' ? A.item.stand.clone() : A.pos.clone().addScaledVector(A.n, 0.55).setY(floorAt(A)); collide(stand);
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
  const way = tr && tr.w ? (tr.a === `${other.dev.name}|${other.name}` ? tr.w.slice() : tr.w.slice().reverse()) : [];
  let trail = tr && tr.p ? (tr.a === `${other.dev.name}|${other.name}` ? tr.p.slice() : tr.p.slice().reverse()) : [];
  unplug(l, true);
  H = { type, cat, A: other, anchor: anchorOf(other), trail, way, c3d: new Cable3D(type, cat) }; H.c3d.plug(H.anchor.pos, H.anchor.n); holdUI();
  toast(`Kabel ${q.dev.name} · ${shortIf(q.name)} dan sug'urildi va qo'lingizda. Ikkinchi uchi ${other.dev.name} · ${shortIf(other.name)} da ulanganicha qoldi.`, 'ok', 4200);
}
function unplug(l, quiet) { if (net.extra.trails) delete net.extra.trails[trailKey(l)]; net.unlink(l); const c = cables.get(l); if (c) c.dispose(); cables.delete(l); save(); if (!quiet) toast('Kabel uzildi'); }

// ---------------- modal oynalar ----------------
function openModal(title, body) { $('#modT').textContent = title; const b = $('#modB'); b.innerHTML = ''; b.append(...[body].flat()); $('#mod .dlg').classList.remove('wide', 'cat'); $('#mod').classList.add('on'); }
function closeModal() { $('#mod').classList.remove('on'); }
for (const b of document.querySelectorAll('[data-ic]')) b.prepend(ic(b.dataset.ic, +b.dataset.s || 18));      // yuqori panel va oyna tugmalari belgilari
$('#modX').onclick = closeModal; $('#mod').onclick = e => { if (e.target.id === 'mod') closeModal(); };
// kabelni o'zi tayyorlash: avval qaysi tur kerakligi tanlanadi
function makeCable(cat) {
  const go = want => { closeModal(); lab215.giveTool('crimper'); openCrimp3D({ color: CATS[cat].col, name: CATS[cat].n, want, onDone: type => { dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'oxu', ids: ['crimp-' + type] } })); takeCable(type, cat); } }); };
  openModal("Qanday kabel tayyorlaysiz?", [el('button', { class: 'cbtn', onclick: () => go('straight') }, tile('cable', hex(CATS[cat].col)), el('div', {}, el('b', {}, "To'g'ri (straight-through) — T568B ↔ T568B"), el('small', {}, 'Turli qurilmalar: kompyuter ↔ switch, switch ↔ router'))), el('button', { class: 'cbtn', onclick: () => go('cross') }, tile('wave', '#f97316'), el('div', {}, el('b', {}, 'Kesishgan (cross-over) — T568A ↔ T568B'), el('small', {}, "Bir xil turdagilar: kompyuter ↔ kompyuter, switch ↔ switch")))]);
}
const MORE = [['phone', 'cable', "Oddiy telefon, DSL modem va bulutning Modem portlari"], ['coax', 'cable', 'Televizor, kabel modem, splitter va bulutning Coaxial porti'], ['dce', 'network', 'Ikki router orasida: soat signalini beradigan tomon (clock rate)'], ['dte', 'network', 'Ikki router orasida: soat signalini oladigan tomon'], ['octal', 'terminal', "Terminal server routeridan 8 ta qurilmaning konsoliga"], ['iot', 'chip', 'MCU yoki SBC platasi bilan datchik va mexanizmlar orasida'], ['usb', 'pc', 'MCU platasini noutbukka ulash va dasturlash uchun']];
function cableChooser() {
  let pick = null;
  const render = () => { openModal('Kabel stendi — rulondan kabel tanlang', [
    el('table', { class: 'ctab' },
      el('thead', {}, el('tr', {}, ...[['cable', 'Kategoriya'], ['wave', 'Chastota'], ['gauge', 'Maks. tezlik'], ['ruler', 'Maks. masofa'], ['home', 'Qayerda ishlatiladi']].map(([i, t]) => el('th', {}, ic(i, 17), el('b', {}, t))))),
      el('tbody', {}, ...Object.entries(CATS).map(([k, c]) => el('tr', { class: pick === k ? 'on' : '', onclick: () => { pick = k; render(); } },
        el('td', { class: 'ct-n' }, el('span', { class: 'reel-ic', style: `--c:${hex(c.col)}` }), el('b', { style: `color:${k === 'cat6e' ? '#64748b' : hex(c.col)}` }, c.n)),
        el('td', {}, c.fq), el('td', {}, el('b', {}, c.sp), c.sp2 ? el('small', {}, c.sp2) : ''),
        el('td', { class: c.short ? 'ct-red' : '' }, c.dist), el('td', { class: 'ct-use' }, ic(c.ic, 18), el('span', {}, c.use)))))),
    pick ? el('div', { class: 'reel-wire' }, el('div', { class: 'reel-d' }, el('b', {}, CATS[pick].n + ': '), CATS[pick].d), el('div', { class: 'reel-q' }, `${CATS[pick].n} kabelining uchlariga RJ45 qanday siqilgan bo'lsin?`),
      el('button', { class: 'cbtn' + (wantType() === 'straight' ? ' want' : ''), onclick: () => takeCable('straight', pick) }, tile('cable', hex(CATS[pick].col)), el('div', {}, el('b', {}, "To'g'ri (straight-through) — T568B ↔ T568B"), el('small', {}, 'Turli qurilmalar: kompyuter ↔ switch, switch ↔ router'))),
      el('button', { class: 'cbtn' + (wantType() === 'cross' ? ' want' : ''), onclick: () => takeCable('cross', pick) }, tile('wave', '#f97316'), el('div', {}, el('b', {}, 'Kesishgan (cross-over) — T568A ↔ T568B'), el('small', {}, "Bir xil turdagilar: kompyuter ↔ kompyuter, switch ↔ switch")))) : el('div', { class: 'reel-q' }, "Avval rulonni tanlang."),
    wantType() ? el('p', { class: 'cb-need notr' }, TT(`Hozirgi qadam uchun ${cableName(wantType())} kabel kerak.`, `This step needs a ${cableName(wantType())} cable.`, `Для этого шага нужен ${cableName(wantType())} кабель.`), wantType() === 'console' || pick ? '' : TT(' Xona ichida CAT6 yetadi: shu qatorni bosing.', ' CAT6 is enough indoors: click that row.', ' В помещении достаточно CAT6: нажмите на эту строку.')) : '',
    el('button', { class: 'cbtn' + (wantType() === 'console' ? ' want' : ''), onclick: () => takeCable('console') }, tile('terminal', '#0284c7'), el('div', {}, el('b', {}, 'Konsol kabeli (rollover, havorang)'), el('small', {}, "Kompyuterning RS 232 porti ↔ switch/routerning Console porti — qurilmani sozlash uchun"))),
    el('button', { class: 'cbtn', onclick: () => takeCable('fiber') }, tile('wave', '#c99700'), el('div', {}, el('b', {}, 'Optik tola (LC–LC, sariq)'), el('small', {}, "2 km gacha, tezlik pasaymaydi. SFP portlar yoki ikkita mediakonverter orasida: 100 m dan ancha uzoq masofa uchun"))),
    el('div', { class: 'reel-q' }, 'Boshqa qurilmalar uchun kabellar'),
    el('div', { class: 'cb-more' }, ...MORE.map(([k, i, d]) => el('button', { class: 'cbtn', type: 'button', 'data-c': k, onclick: () => takeCable(k) }, tile(i, hex(CABLE_COL[k])), el('div', {}, el('b', {}, CABLE_UZ[k]), el('small', {}, d))))),
    pick ? el('button', { class: 'cbtn', onclick: () => makeCable(pick) }, el('img', { src: 'img/panels/tool-crimper.png', alt: '', style: 'width:64px;height:40px;object-fit:contain' }), el('div', {}, el('b', {}, "O'zim tayyorlayman: RJ45 ni qisqich bilan siqish"), el('small', {}, "Qobiqni kesish, 8 simni terish, siqish va testerda tekshirish"))) : '',
    H ? el('button', { class: 'btn ghost', onclick: () => { dropCable(); closeModal(); } }, "Qo'limdagi kabelni qaytarish") : ''
  ]); $('#mod .dlg').classList.add('wide'); };
  render();
}
function portsDialog(it) {
  const devs = devsOf(it);
  const body = [];
  if (H) body.push(el('p', { style: 'margin:0 0 8px;color:#475569;font-size:13px' }, `Qo'lingizda: ${CABLE_UZ[H.type]} kabel${H.A ? ` (1-uchi ${H.A.dev.name} · ${H.A.name})` : ''}. Ulash uchun bo'sh portni bosing.`));
  else body.push(el('p', { style: 'margin:0 0 8px;color:#475569;font-size:13px' }, "Kabel ulash uchun avval kabel qutisidan kabel oling. Band portni bosib kabelni uzish mumkin."));
  if (it.kind === 'pc') body.push(el('div', { style: 'margin-bottom:10px;display:flex;gap:8px' }, el('button', { class: 'btn', onclick: () => { closeModal(); useComputer(it); } }, 'Kompyuterda ishlash'), el('button', { class: 'btn ghost', onclick: () => { closeModal(); openPorts(it); } }, 'Orqa panel (kabel)')), el('div', { style: 'font-size:13px;color:#334155;margin-bottom:8px' }, `IP: ${nic(it.dev).ip || '—'} / ${nic(it.dev).mask || '—'} · shlyuz: ${it.dev.gateway || '—'}`));
  if (it.kind === 'gear') body.push(el('div', { style: 'margin-bottom:10px;display:flex;flex-wrap:wrap;gap:8px' }, el('button', { class: 'btn', onclick: () => { closeModal(); openWin(it.dev); } }, 'Sozlash oynasi'), el('button', { class: 'btn ghost', onclick: () => { closeModal(); if (H && H.A && H.A.dev === it.dev) dropCable(true); gear.take(it); } }, 'Olib ketish')));
  if (it.console) body.push(el('div', { style: 'margin-bottom:10px' }, el('button', { class: 'btn', onclick: () => { closeModal(); useComputer(serverItem()); } }, 'Server0 konsoli (KVM) — buyruqlar yozish')));
  for (const d of devs) {
    const ps = [...d.ifaces.values(), d.console, d.rs232].filter(p => p && p.kind !== 'radio');
    body.push(el('div', { class: 'dev-h' }, d.name, el('small', {}, `${d.model}${isOn(d) ? '' : " · o'chiq"}`), it.kind === 'gear' || it.kind === 'wall' ? null : el('button', { class: 'btn ghost dev-w', type: 'button', title: 'Modullar, quvvat, sozlash, dasturlar va qo\'llanma', onclick: () => { closeModal(); openWin(d); } }, 'Qurilma oynasi')));
    body.push(el('div', { class: 'ports' }, ...ps.map(p => {
      const l = p.link, q = l && (l.a === p ? l.b : l.a), k = portKind(p);
      if (p.kind === 'wireless' && it.kind !== 'pc') return el('button', { class: 'pbtn' + (l ? ' used' : ''), type: 'button', onclick: () => { closeModal(); openWin(d); } }, el('b', {}, 'Wi-Fi'), el('small', {}, l ? `→ ${q.dev.name} · ${(d.wifi || {}).ssid}` : 'ulanmagan'));
      if (p.kind === 'wireless') return el('div', { class: 'pwrap' }, el('button', { class: 'pbtn' + (l ? ' used' : ''), type: 'button', onclick: () => { closeModal(); useComputer(it, 'wifi'); } }, el('b', {}, 'Wi-Fi adapter'), el('small', {}, l ? `→ ${q.dev.name} · ${(d.wifi || {}).ssid}` : 'ulanmagan')), el('button', { class: 'btn ghost', type: 'button', onclick: () => { lab215.pullNic(d); syncNics(); closeModal(); portsDialog(it); } }, 'Adapterni yechish'));
      const can = H ? (!l && k === CABLE_KIND[H.type]) : !!l;
      const pb = el('button', { class: 'pbtn' + (l ? ' used' : ''), disabled: can ? null : '', title: l ? 'Bosing — kabelni uzib qo\'lga olish' : '', onclick: () => { if (H) { closeModal(); openPorts(it); return; } else if (l) { closeModal(); unplugToHand(l, p); } } },
        el('b', {}, p.name), el('small', {}, l ? `→ ${q.dev.name} ${shortIf(q.name)} · ${CABLE_UZ[l.cable] || l.cable}${net.cableOk(l) ? '' : ' ✗'}` : k === 'console' ? 'konsol porti · bo\'sh' : "bo'sh"));
      return l && !H ? el('div', { class: 'pwrap' }, pb, el('button', { class: 'pdel', type: 'button', title: "Kabelni butunlay o'chirish", 'aria-label': "Kabelni butunlay o'chirish", onclick: () => { unplug(l); closeModal(); portsDialog(it); } }, '✕')) : pb;
    })));
  }
  openModal(it.label, body);
}
// barcha tortilgan kabellar ro'yxati: noto'g'ri ulangan yoki keraksiz kabelni o'chirish
// uzunlik, tezlik va kerak bo'lsa kuchaytirgich tugmasi
function lenRow(l, render) {
  if ((!ETH(l.cable) && l.cable !== 'fiber') || l.m == null) return null; const z = wall.spanOf(l), over = z.m > 100 && l.cable !== 'fiber', o = over && wall.boosterFor(l);
  return el('small', { class: 'cblen' + (over ? ' over' : '') }, `${Math.round(z.m)} m, ${z.sp}`, over ? el('button', { class: 'btn', type: 'button', onclick: () => { const c = net.channel(l); wall.boost(c ? c.links.reduce((a, x) => (x.m || 0) > (a.m || 0) ? x : a, l) : l); render(); } }, `O'rtasiga qo'yish: ${lab215.prod(o.pid).name}`) : null);
}
function cableManager() {
  const desc = l => `${l.a.dev.name} · ${shortIf(l.a.name)}  ↔  ${l.b.dev.name} · ${shortIf(l.b.name)}`;
  const render = () => {
    const wired = net.links.filter(l => l.cable !== 'wireless'), bad = wired.filter(l => !net.cableOk(l));
    openModal("Tortilgan kabellar", [
      el('p', { style: 'margin:0 0 10px;color:#475569;font-size:13px;line-height:1.5' }, "Noto'g'ri turdagi yoki keraksiz kabelni o'chiring. ✗ belgisi — kabel turi bu ikki qurilma uchun mos emas (masalan, ikki kompyuter orasida to'g'ri kabel)."),
      H ? el('button', { class: 'btn ghost', style: 'margin-bottom:10px', onclick: () => { dropCable(); render(); } }, "Qo'ldagi kabelni tashlash") : null,
      bad.length ? el('button', { class: 'btn', style: 'margin-bottom:10px', onclick: () => { for (const l of bad) unplug(l, true); toast("Noto'g'ri kabellar o'chirildi", 'ok'); render(); } }, `Noto'g'ri kabellarni o'chirish (${bad.length})`) : null,
      wired.length ? el('div', { class: 'cblist' }, ...wired.map(l => el('div', { class: 'cbrow' + (net.cableOk(l) ? '' : ' bad') }, el('i', { style: `background:${hex(catCol(l.cable, l.cat))}` }), el('div', {}, el('b', {}, desc(l)), el('small', {}, `${CABLE_UZ[l.cable] || l.cable}${net.cableOk(l) ? '' : " · ✗ mos emas"}`), lenRow(l, render)), l.cable in CABLE_COL && !['iot', 'usb'].includes(l.cable) ? el('button', { class: 'pdel ped', type: 'button', title: "Yo'lini tahrirlash", onclick: () => { if (!fp) toggleCam(); laying.edit(l); } }, ic('pen', 17)) : null, el('button', { class: 'pdel', type: 'button', title: "O'chirish", onclick: () => { unplug(l); render(); } }, '✕')))) : el('p', { style: 'color:#64748b' }, "Hali kabel tortilmagan.")
    ].filter(Boolean));
  };
  render();
}
{ const b = el('button', { class: 'tb', id: 'bCables', title: "Tortilgan kabellar: ko'rish va o'chirish (K)", onclick: () => cableManager() }, ic('cable', 18), el('span', {}, 'Kabellar')); $('#bCam').after(b); }
{ const b = el('button', { class: 'tb', id: 'bMap', title: 'Bino xaritasi (M)', onclick: () => { if (!using && !busy && !modal()) map3.open(); } }, ic('building', 18), el('span', {}, 'Bino xaritasi')); $('#bCam').after(b); }
// erkin amaliy ish uchun bonuslar (bonus.js): kabel, ping, server xonasi, sozlash
const levelOfDev = d => { const it = items.find(i => i.dev === d || (i.devs && i.devs.includes(d.name))); return it ? it.level || 0 : null; };
const bonus = createBonus({ net, items, units, levelOfDev, openModal, toast, changed: () => saveSoon() });
{ const b = el('button', { class: 'tb', id: 'bBonus', title: 'Amaliy ishlar uchun tangalar', onclick: () => bonus.open() }, ic('coin', 18), el('span', {}, 'Bonuslar')); $('#bCam').after(b); }
if (/[?&]bonus\b/.test(location.search)) setTimeout(() => bonus.open(), 900);
addEventListener('keydown', e => { if (e.code === 'KeyK' && !e.repeat && !using && !busy && !modal() && !/INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) cableManager(); });
// texnik o'z noutbukini konsol kabeli bilan qurilmaning Console portiga ulaydi (real amaliyotdagidek)
function consoleChooser(it) {
  const all = it.devs.map(n => net.byName(n)).filter(Boolean), devs = all.filter(d => d.console), web = all.filter(isWlanDev);
  if (web.length === 1 && !devs.length) return openWeb(web[0]);
  const go = d => { closeModal(); useComputer(lapItem(it, d)); };
  if (devs.length === 1 && !it.console && !web.length) return go(devs[0]);
  openModal(`${it.label} — boshqaruv`, [
    el('p', { style: 'margin:0 0 10px;color:#475569;font-size:13px;line-height:1.5' }, "Switch va router ekransiz qurilmalar — ular konsol porti orqali boshqariladi. Konsol noutbuki havorang konsol kabeli bilan qurilmaning Console portiga ulanadi va PuTTY da Cisco IOS buyruqlari yoziladi."),
    ...devs.map(d => el('button', { class: 'cbtn', onclick: () => go(d) }, tile('terminal', '#0284c7'), el('div', {}, el('b', {}, `${d.name} — konsol (CLI)`), el('small', {}, `${d.model} · Console port · 9600 bit/s`)))),
    ...web.map(d => el('button', { class: 'cbtn', onclick: () => openWeb(d) }, tile('wifi', '#2f9e6a'), el('div', {}, el('b', {}, `${d.name} — Wi-Fi sozlamasi`), el('small', {}, `${d.model} · veb-boshqaruv`)))),
    ...(all.some(d => d.type === 'server') ? all.filter(d => d.type === 'server').map(d => el('button', { class: 'cbtn', 'data-act': 'cctv', onclick: () => { closeModal(); cctv.open(d); } }, tile('camera', '#c4342b'), el('div', {}, el('b', {}, `${d.name} — videokuzatuv`), el('small', {}, 'Jonli tasvir, arxiv, yozuv va disk')))) : []),
    ...(it.extraConsole ? it.extraConsole().map(x => el('button', { class: 'cbtn', onclick: () => { closeModal(); x.run(); } }, tile('monitor', '#64748b'), el('div', {}, el('b', {}, x.label), el('small', {}, x.sub)))) : []),
    ...all.filter(d => d.name !== 'PP215').map(d => el('button', { class: 'cbtn', onclick: () => { closeModal(); openWin(d); } }, tile('network', '#4338ca'), el('div', {}, el('b', {}, `${d.name} — qurilma oynasi`), el('small', {}, "Modullar, quvvat, sozlash va qo'llanma")))),
    it.console ? el('button', { class: 'cbtn', onclick: () => { closeModal(); useComputer(serverItem()); } }, tile('monitor', '#64748b'), el('div', {}, el('b', {}, 'Server0 — KVM konsol'), el('small', {}, 'Serverning klaviatura/monitor konsoli (Windows Server)'))) : ''
  ]);
}
// adapterli kompyuterning orqasida karta va ikkita antenna ko'rinadi
function syncNics() {
  for (const it of items) if (it.kind === 'pc') {
    const on = (nic(it.dev) || {}).kind === 'wireless';
    if (on && !it.nicM) { const m = it.nicM = nicMesh(), n = V(-Math.cos(it.group.rotation.y), 0, Math.sin(it.group.rotation.y)); m.position.copy(it.portWorld('FastEthernet0')).addScaledVector(n, 0.004); m.position.y -= 0.17; m.rotation.y = it.group.rotation.y; it.group.attach ? it.group.attach((scene.add(m), m)) : scene.add(m); }
    else if (!on && it.nicM) { it.nicM.removeFromParent(); it.nicM = null; }
  }
}
// Wi-Fi qurilmasining veb-boshqaruv sahifasi
function openWeb(d) { openModal(`${d.name} — veb-boshqaruv`, [webManage(d, { net, changed: () => { saveSoon(); mark(); } })]); }
function lapItem(rk, d) { const u = units.find(x => x.dev === d); return { id: 'lap-' + d.name, kind: 'laptop', dev: d, peer: d, label: `${d.name} (konsol noutbuki)`, unit: u, n: rk.n }; }
const serverItem = () => { const r = items.find(i => i.id === 'rack2'); return r.srv || (r.srv = { id: 'Server0', kind: 'server', dev: net.byName('Server0'), label: 'Server0 (KVM konsol)', unit: units.find(u => u.dev.name === 'Server0'), rack: r }); };

// ---------------- boshqaruv ----------------
const keys = {}; let yaw = Math.PI / 2, pitch = -0.05, dist = 3.2, fp = true, auto = null, using = null, camTw = null;
const moveDir = V(), lastDir = V();
let vy = 0, jumpY = 0, baseY = 0, lastStep = 0;
addEventListener('keydown', e => {
  if ($('#os').classList.contains('on')) return;
  if (e.target.closest && e.target.closest('input, textarea')) return;
  if (lab215.modal || document.querySelector('.cr3-ov, .cm-ov, .cv-ov, .bd-ov, #gwin.on')) return;
  keys[e.code] = true;
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) { if (auto && !busy) { auto.res && auto.res(false); auto = null; } e.preventDefault(); }
  if (e.code === 'KeyE') { if ($('#mod').classList.contains('on')) closeModal(); else if (e.repeat) { /* bosib turish — bitta amal */ } else if (nearDoor && !busy) useDoor(nearDoor); else if (near && !busy) interact(near); else if (nearPoster) openPoster(nearPoster); }
  if ((e.code === 'KeyC' || e.code === 'KeyB') && near && !busy && !$('#mod').classList.contains('on')) interact(near, e.code === 'KeyC' ? 'C' : 'B');
  if (e.code === 'KeyL' && !e.repeat && !busy && !using && !modal() && H) drawWay();
  if (e.code === 'KeyX' && !e.repeat && !busy && wall.path.on) wall.path.undo();
  if (e.code === 'KeyQ' && !busy && !laying.cancel() && !lab215.putBack() && !wall.putBack()) dropCable();
  if (e.code === 'Space' && !using && wall.perch && !busy) return void wall.climbDown();
  if (e.code === 'Space' && !using && !wall.perch && !busy && jumpY === 0 && vy === 0) { vy = 2.9; noiseHit(0.05, 900, 1, 0.12); }
  if (e.code === 'KeyV') toggleCam();
  if (e.code === 'Escape') { closeModal(); $('#help').classList.remove('on'); }
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
function toggleCam() { fp = !fp; $('#bCam').lastChild.textContent = 'Kamera: ' + (fp ? '1-shaxs' : '3-shaxs'); pitch = fp ? -0.05 : 0.32; document.body.classList.toggle('fp', fp); if (!fp && document.pointerLockElement) document.exitPointerLock(); }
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
    if (isTouch() && !using && !busy && !modal()) { const it = pick(e); drag = null; if (nearDoor) useDoor(nearDoor); else if (near && (!it || it === near)) interact(near); else if (it) goTo(it); else if (nearPoster) openPoster(nearPoster); return; }      // telefonda narsaga teginish — yaqinda bo'lsa ishlatish, uzoqda bo'lsa yurib borish
    if (fp && !using && !busy && !document.pointerLockElement && !modal()) { lockPointer(); drag = null; return; }
    if (document.pointerLockElement) { if (nearDoor && !busy) useDoor(nearDoor); else if (near && !busy) interact(near); else if (nearPoster) openPoster(nearPoster); }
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
function pick(e) { if (using) return null; mouse.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(mouse, camera); const h = ray.intersectObjects(pickMeshes).find(x => sameFloor(x.object.userData.item) && avail(x.object.userData.item)); return h ? h.object.userData.item : null; }
// animatsiyalar (tween) — har kadrda step() ichida yangilanadi
const anims = [], ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const tween = (dur, f) => new Promise(res => anims.push({ t: 0, dur, f, res }));
let busy = false, handR = null, handL = null;      // busy — qo'l harakati/o'tirish davom etmoqda
// avtomatik yurish (obyektni bosganda)
// qo'l ishi: odam joyiga boradi, jihozga yuzlanadi va animatsiya tugaguncha boshqaruv to'xtaydi
async function actAt(f, it) { if (busy || using) return; if (it && Math.hypot(it.stand.x - P.position.x, it.stand.z - P.position.z) > 0.35) await walkTo(it.stand); if (busy || using) return; busy = true; if (it) faceItem(it); try { await f({ tween, ease }); } finally { busy = false; } }
function goTo(it) { if (busy || using) return; if (wall.perch) { if (it === wall.perch.s.it) interact(it); else toast('Avval narvondan tushing', 'info'); return; } walkTo(it.stand).then(ok => { if (ok) { faceItem(it); setTimeout(() => interact(it), 200); } }); }
function walkTo(target) { return new Promise(res => routeTo(target, res)); }
// yo'l topish: 20 sm to'rda A* (devorlar, eshiklar, mebel hisobga olinadi). Devor yoniga yaqin kataklar "qimmatroq", shuning uchun yo'l
// yo'lak va eshiklarning o'rtasidan o'tadi; so'ng to'g'ri chiziqlar bilan silliqlanadi.
const GS = 0.2, GX0 = -12.2, GZ0 = -7.8, GW = Math.round(25.6 / GS) + 1, GH = Math.round(12.4 / GS) + 1, NEAR_W = [1, 2.6, 1.5, 0.6];
const grids = {}; let grid = null; ready = true;
function buildGrid(L) {
  const g = new Uint8Array(GW * GH), m = RAD + 0.03, y = L * FH + 0.5, w = new Float32Array(GW * GH).fill(1), far = new Uint8Array(GW * GH).fill(9);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (!bld.walkable(L, GX0 + i * GS, GZ0 + j * GS)) g[j * GW + i] = 1;
  for (const c of world.colliders) {
    if ((c.door && !doors.still(c.door)) || y < (c.y0 ?? -1) || y > (c.y1 ?? 2.6)) continue; const lim = (v, n) => Math.max(0, Math.min(n, v));
    for (let j = lim(Math.floor((c.z0 - m - GZ0) / GS) + 1, GH); j < lim(Math.ceil((c.z1 + m - GZ0) / GS), GH); j++) for (let i = lim(Math.floor((c.x0 - m - GX0) / GS) + 1, GW); i < lim(Math.ceil((c.x1 + m - GX0) / GS), GW); i++) g[j * GW + i] = 1;
  }
  let q = []; for (let c = 0; c < g.length; c++) if (g[c]) { far[c] = 0; q.push(c); }
  for (let d = 1; d <= 3; d++) { const n = []; for (const c of q) { const ci = c % GW, cj = (c / GW) | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const i = ci + di, j = cj + dj, k = j * GW + i; if (i >= 0 && j >= 0 && i < GW && j < GH && far[k] > d) { far[k] = d; w[k] = 1 + NEAR_W[d]; n.push(k); } } } q = n; }
  g.w = w; return g;
}
const useGrid = L => (grid = grids[L] || (grids[L] = buildGrid(L)));
const cellOf = p => [Math.max(0, Math.min(GW - 1, Math.round((p.x - GX0) / GS))), Math.max(0, Math.min(GH - 1, Math.round((p.z - GZ0) / GS)))];
const free = (i, j) => i >= 0 && j >= 0 && i < GW && j < GH && !grid[j * GW + i];
// p → q kesma (tizza balandligida) devorni kesib o'tadimi; eshik o'rni devorda bo'sh joy
let wallBoxes = null; function throughWall(p, q) {
  wallBoxes ||= occ.fix.filter(b => b.kind === 'wall'); const o = [p.x, p.y + 0.5, p.z], d = [q.x - p.x, q.y - p.y, q.z - p.z];
  for (const b of wallBoxes) { const lo = [b.x0, b.y0, b.z0], hi = [b.x1, b.y1, b.z1]; let t0 = 0, t1 = 1; for (let k = 0; k < 3 && t0 <= t1; k++) { if (Math.abs(d[k]) < 1e-9) { if (o[k] <= lo[k] || o[k] >= hi[k]) t1 = -1; continue; } const u = (lo[k] - o[k]) / d[k], v = (hi[k] - o[k]) / d[k]; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t0 < t1) return true; } return false;
}
// odam turgan joyga eng yaqin bo'sh katak — devorning narigi tomonidagisi emas
function nearestFree(p) { const [i, j] = cellOf(p); if (free(i, j)) return [i, j]; const c = []; for (let dj = -8; dj <= 8; dj++) for (let di = -8; di <= 8; di++) if (free(i + di, j + dj)) c.push([Math.hypot(GX0 + (i + di) * GS - p.x, GZ0 + (j + dj) * GS - p.z), i + di, j + dj]); c.sort((a, b) => a[0] - b[0]); const y = Math.round(p.y / FH) * FH; for (const [, a, b] of c) if (!throughWall(V(p.x, y, p.z), V(GX0 + a * GS, y, GZ0 + b * GS))) return [a, b]; return [i, j]; }
// a → b to'g'ri kesmaning "narxi" (katak birligida); to'siqqa tegsa — Infinity
function lineCost(a, b) { const d = Math.hypot(a.x - b.x, a.z - b.z), n = Math.max(1, Math.ceil(d / 0.08)); let s = 0; for (let k = 0; k <= n; k++) { const u = k / n, i = Math.round((a.x + (b.x - a.x) * u - GX0) / GS), j = Math.round((a.z + (b.z - a.z) * u - GZ0) / GS); if (!free(i, j)) { if (k === 0 || k === n) continue; return Infinity; } s += grid.w[j * GW + i]; } return s / (n + 1) * d / GS; }
// zinapoya xonasi: odam marshda yoki o'rta maydonchada bo'lsa, yo'l boshidan emas, turgan joyidan davom etadi
const inStair = p => p.x > 9.25 && p.z < -1.6, midStair = p => p.x > 9.25 && p.z > -6.2 && p.z < -1.6;
function offStairs(S, Lb) {
  const lo = Math.max(-1, Math.min(0, Math.floor(S.y / FH + 0.004))), up = Lb > lo, way = up ? bld.stairWay(lo, lo + 1) : bld.stairWay(lo + 1, lo); let best = 0, bd = 1e9; const a = V(), q = V();
  for (let i = 1; i < way.length; i++) { a.subVectors(way[i], way[i - 1]); const u = Math.max(0, Math.min(1, q.subVectors(S, way[i - 1]).dot(a) / a.lengthSq())), d = q.copy(way[i - 1]).addScaledVector(a, u).distanceTo(S); if (d < bd - 1e-4) { bd = d; best = i; } }
  return { pts: way.slice(best), L: up ? lo + 1 : lo };
}
// S va T boshqa qavatlarda bo'lsa: S → zinapoya eshigi → marshlar → T qavatidagi eshik → T. Yo'l bo'lmasa null (devordan to'g'ri chiziq chizilmaydi)
// zinapoya maydonchasi (ikki qavat orasi): pastdagi qavat raqami yoki null
const landingOf = p => { if (!inStair(p)) return null; const k = Math.round((p.y - FH / 2) / FH); return Math.abs(p.y - (k * FH + FH / 2)) < 0.25 ? k : null; };
function findPath(S, T) {
  const mid = landingOf(T); if (mid !== null) { if (landingOf(S) === mid) return [T]; const up = (midStair(S) ? S.y < T.y : levelOf(S.y) <= mid), a = up ? mid : mid + 1, D = bld.STAIR_DOOR(a), q = findPath(S, D); return q && [...q, ...bld.stairWay(a, up ? mid + 1 : mid).slice(0, 2), T]; }      // zinapoyadagi kamera joyi
  let La = levelOf(S.y); const Lb = levelOf(T.y), out = [];
  if (midStair(S)) { const o = offStairs(S, Lb); out.push(...o.pts); La = o.L; S = out[out.length - 1]; }
  if (La !== Lb) { if (!inStair(S)) { const a = findPath1(La, S, bld.STAIR_DOOR(La)); if (!a) return null; out.push(...a); } out.push(...bld.stairWay(La, Lb)); S = bld.STAIR_DOOR(Lb); if (inStair(T)) return [...out, T]; }
  const b = findPath1(Lb, S, T); return b && [...out, ...b];
}
function findPath1(L, S, T) {
  useGrid(L); const y = L * FH, [si, sj] = nearestFree(S), [ti, tj] = nearestFree(T), N = GW * GH, W = grid.w, start = sj * GW + si, goal = tj * GW + ti;
  const g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), hk = [], hc = [], h = c => Math.hypot(c % GW - ti, ((c / GW) | 0) - tj);
  const push = (k, c) => { let i = hk.length; hk.push(k); hc.push(c); while (i) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hc[i] = hc[p]; i = p; } hk[i] = k; hc[i] = c; };
  const pop = () => { const c = hc[0], k = hk.pop(), v = hc.pop(), n = hk.length; if (n) { let i = 0; for (;;) { let q = 2 * i + 1; if (q >= n) break; if (q + 1 < n && hk[q + 1] < hk[q]) q++; if (hk[q] >= k) break; hk[i] = hk[q]; hc[i] = hc[q]; i = q; } hk[i] = k; hc[i] = v; } return c; };
  g[start] = 0; push(h(start), start);
  while (hk.length) {
    const c = pop(); if (done[c]) continue; done[c] = 1; if (c === goal) break; const ci = c % GW, cj = (c / GW) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const ni = ci + di, nj = cj + dj; if (!free(ni, nj) || (di && dj && (!free(ci + di, cj) || !free(ci, cj + dj)))) continue;
      const nc = nj * GW + ni, ng = g[c] + (di && dj ? 1.414 : 1) * (W[c] + W[nc]) / 2; if (ng < g[nc]) { g[nc] = ng; from[nc] = c; push(ng + h(nc), nc); }
    }
  }
  if (from[goal] < 0 && goal !== start) return null;
  const cells = []; for (let c = goal; c >= 0; c = from[c]) { cells.push(c); if (c === start) break; }
  cells.reverse(); const at = c => V(GX0 + (c % GW) * GS, y, GZ0 + ((c / GW) | 0) * GS), raw = [S.clone().setY(y), ...cells.slice(1, -1).map(at), T.clone().setY(y)], cost = [0, ...cells.slice(1, -1).map(c => g[c]), g[goal]], out = []; let a = 0;
  // to'siqdan uzoqroq yurilgan joyni to'g'rilash uni devorga yaqinlashtirmasin: faqat arzonroq bo'lgan to'g'ri kesma olinadi
  for (let k = 1; k < raw.length; k++) if (k === raw.length - 1 || lineCost(raw[a], raw[k + 1]) > cost[k + 1] - cost[a] + 0.6) { out.push(raw[k]); a = k; }
  return out;
}
// odamdan q nuqtagacha to'g'ri yurib bo'ladimi (yo'l ko'rsatkich har kadrda shuni tekshiradi)
function clearWay(p, q) { if (throughWall(p, q)) return false; const L = levelOf(p.y); if (Math.abs(p.y - L * FH) > 0.05 || Math.abs(q.y - L * FH) > 0.05 || midStair(p)) return true; useGrid(L); return !free(...cellOf(p)) || lineCost(p, q) < Infinity; }
function routeTo(target, res) {
  if (auto && auto.res) auto.res(false);
  if (wall.perch) { auto = null; toast('Avval narvondan tushing', 'info'); res && res(false); return; }
  const S = P.position.clone(), T = target.clone(); if (!midStair(S)) S.y = floorOf(S.y);
  const pts = findPath(S, T) || (throughWall(S, T) ? null : [T]);
  if (!pts) { auto = null; res && res(false); toast("Yo'l to'silgan: yo'ldagi eshikni oching", 'warn'); return; }
  auto = { pts, i: 0, res, stuck: 0, last: P.position.clone(), T };
}
let near = null, nearPoster = null, nearDoor = null;
// ---- eshiklar: E — ochish/yopish; holati saqlanadi va xonadagi do'stlarga ham ko'rinadi ----
let doorQuiet = false, doorHand = 0;
const armFree = () => !H && !lab215.carrying && !lab215.tool && !using && !handR;
function useDoor(D) { if (armFree()) { handR = doors.handle(D); doorHand = 0.42; } doors.toggle(D, P.position); }
doors.onChange = (D, instant) => { for (const k in grids) delete grids[k]; if (instant || doorQuiet) return; net.extra.doors = doors.state(); saveSoon(); if (window.__rooms && window.__rooms.inRoom) window.__rooms.send('door', { id: D.id, to: D.to }); };
doors.onSound = (D, k) => { const d = Math.hypot(D.x - P.position.x, D.z - P.position.z), v = D.L === levelOf(P.position.y) ? Math.max(0, 1 - d / 9) : 0; if (!v) return; if (k === 'open') { noiseHit(0.035, 2300, 3, 0.3 * v, 'bandpass'); noiseHit(0.4, 420, 0.8, 0.09 * v, 'lowpass', 0.12); } else if (k === 'swing') noiseHit(0.4, 380, 0.8, 0.09 * v, 'lowpass'); else { thump(95, 0.16, 0.4 * v); noiseHit(0.04, 1900, 2, 0.32 * v, 'bandpass', 0.02); } };
// jihozga devor yoki yopiq eshik orqali qo'l yetmaydi
const reach = it => { const Lv = levelOf(P.position.y), a = zoneAt(P.position.x, P.position.z, Lv), b = zoneAt(it.stand.x, it.stand.z, Lv); return a === b || a === 'S' || doors.list.some(D => D.L === levelOf(P.position.y) && D.to && Math.hypot(D.x - P.position.x, D.z - P.position.z) < 2.2); };
function interact(it, key = 'E') {
  if (using || busy) return;
  if (it.kind === 'pc' && lab215.carrying && lab215.carrying.nic) { if (key === 'E' && lab215.fitNic(it)) { syncNics(); mark(); } return; }
  if (it.onInteract && it.onInteract(key, !!H)) return;
  if (key === 'B') return it.kind === 'cablebox' ? cableChooser() : portsDialog(it);
  if (key === 'C') { if (it.kind === 'pc') return useComputer(it, 'con'); if (it.kind === 'rack') return consoleChooser(it); return; }
  if (it.kind === 'cablebox') { if (!H) return cableChooser(); const t = gps && gps.resolve(), other = !!t && t.it.kind === 'cablebox'; dropCable(); if (other) cableChooser(); return; }        // qadamga boshqa kabel kerak bo'lsa, stend darhol ochiladi
  if (it.kind === 'pc') return H || mustUnplug(it) ? openPorts(it) : useComputer(it);
  if (it.kind === 'rack') return openPorts(it);
}
// mashg'ulot shu kompyuterdagi noto'g'ri kabelni uzishni so'rayapti: E o'tirishni emas, portni ochadi
const mustUnplug = it => { const l = fixLink(net); return !!l && (l.a.dev === it.dev || l.b.dev === it.dev); };
const hintOf = it => it.hint ? it.hint(!!H) : it.kind === 'cablebox' ? `<kbd>E</kbd> ${H ? 'Kabelni qutiga qaytarish' : 'Kabel olish'}` :
  it.kind === 'pc' && lab215.carrying ? `<b>${it.label}</b> &nbsp; <kbd>E</kbd> Wi-Fi adapterni o'rnatish &nbsp;|&nbsp; <kbd>Q</kbd> Stolga qaytarish` :
  it.kind === 'pc' ? `<b>${it.label}</b> &nbsp; <kbd>E</kbd> ${H ? 'Kabel ulash' : mustUnplug(it) ? 'Portlar (kabel uzish)' : "O'tirish va ishlash"} &nbsp;|&nbsp; <kbd>C</kbd> Konsol CLI &nbsp;|&nbsp; <kbd>B</kbd> Qurilma ma'lumoti` :
  `<b>${it.label}</b> &nbsp; <kbd>E</kbd> ${H ? 'Kabel ulash' : 'Portlar (kabel uzish)'} &nbsp;|&nbsp; <kbd>C</kbd> ${it.console ? 'Konsol: SW2 / R2 / Server0' : 'Konsol (CLI) — buyruq yozish'} &nbsp;|&nbsp; <kbd>B</kbd> Qurilma ma'lumoti`;

// ---------------- harakat va to'qnashuv ----------------
const RAD = 0.3;
function collide(p) {
  for (const c of world.colliders) {
    if (p.y < (c.y0 ?? -1) || p.y > (c.y1 ?? 2.6)) continue;            // boshqa qavat to'sig'i
    const cx = Math.max(c.x0, Math.min(p.x, c.x1)), cz = Math.max(c.z0, Math.min(p.z, c.z1)), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 < RAD * RAD) {
      if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (RAD - d) / d; p.x += dx * k; p.z += dz * k; }
      else { const l = p.x - c.x0, r = c.x1 - p.x, b = p.z - c.z0, t = c.z1 - p.z, m = Math.min(l, r, b, t); if (m === l) p.x = c.x0 - RAD; else if (m === r) p.x = c.x1 + RAD; else if (m === b) p.z = c.z0 - RAD; else p.z = c.z1 + RAD; }
    }
  }
  if (bld.onFlight(p.x, p.z)) p.x = p.x > 11.25 ? Math.max(11.68, Math.min(12.82, p.x)) : Math.max(9.76, Math.min(10.82, p.x));       // marshda tizza va tirsak devorga tegmaydi
  p.x = Math.max(-11.85, Math.min(13.05, p.x)); p.z = Math.max(-7.55, Math.min(4.35, p.z));
}
let spd = 0;
const onStep = (x, z) => bld.onFlight(x, z);       // zinaga yaqinlashganda ham qadam sekinlashadi
const WALK_V = 2.2, RUN_V = 4.8;            // m/s: tez qadam va yugurish (2,3 dan yuqorida odam yurmaydi, yuguradi — oraliq tezlik g'ayritabiiy ko'rinadi)
let frontRoom = 9;
function updateMove(dt) {
  if (using || modal() || (busy && !auto)) { spd = 0; lastDir.set(0, 0, 0); avatar.walk.speed += (0 - avatar.walk.speed) * Math.min(1, dt * 10); return; }
  // narvon ustida: faqat qarash; orqaga (S yoki joystik pastga) — tushish
  if (wall.perch) {
    if (auto) { const a = auto; auto = null; a.res && a.res(false); } spd = 0; lastDir.set(0, 0, 0); avatar.walk.speed += (0 - avatar.walk.speed) * Math.min(1, dt * 10); avatar.lean = 0; P.position.copy(wall.perch.pos); baseY = P.position.y; jumpY = 0;
    const ty = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0), tp = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0); if (!busy && (ty || tp)) { yaw += ty * 1.9 * sens * dt; pitch = Math.max(-1.3, Math.min(1.3, pitch + tp * 1.3 * sens * dt)); }
    if (!busy && (keys.KeyS || joy.y > 0.6)) wall.climbDown(); return;
  }
  // strelkalar — qarash (chap/o'ng burilish, yuqori/past), WASD — yurish
  if (!using && !busy) { const ty = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0), tp = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0); if (ty || tp) { yaw += ty * 1.9 * sens * dt; pitch = Math.max(-1.3, Math.min(1.3, pitch + tp * 1.3 * sens * dt)); } }
  let f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - joy.y, r = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + joy.x;
  const fw = V(-Math.sin(yaw), 0, -Math.cos(yaw)), rt = V(-fw.z, 0, fw.x);
  moveDir.set(0, 0, 0).addScaledVector(fw, f).addScaledVector(rt, r);
  let target = 0, run = keys.ShiftLeft || keys.ShiftRight || Math.hypot(joy.x, joy.y) > 0.92;
  // avtomatik yurishda yo'ldagi yopiq eshik o'zi ochiladi: odam to'xtab kutadi, so'ng yo'l ochiq tabaqani hisobga olib qayta topiladi
  if (auto) { const D = doors.across(P.position, auto.pts[auto.i], levelOf(P.position.y)); if (D) { if (!D.to) useDoor(D); auto.wait = D; } if (auto.wait) { if (doors.ready(auto.wait)) { const a = auto; auto = null; routeTo(a.T, a.res); if (auto) auto.n = a.n; } else auto.stuck = 0; } }
  if (auto && !auto.wait) {
    const tp = auto.pts[auto.i], d = V(tp.x - P.position.x, 0, tp.z - P.position.z), L = d.length();
    if (L < (auto.i === auto.pts.length - 1 ? 0.14 : 0.4)) { auto.i++; if (auto.i >= auto.pts.length) { const a = auto; auto = null; spd = 0; a.res && a.res(true); } }
    else { moveDir.copy(d.normalize()); run = L > 4.5; if (auto.i === auto.pts.length - 1 && L < 0.8) auto.slow = Math.max(0.35, L / 0.8); else auto.slow = 1; }
    if (auto) { auto.stuck = P.position.distanceTo(auto.last) < 0.004 ? auto.stuck + dt : 0; auto.last.copy(P.position); if (auto.stuck > 0.8) { const a = auto; auto = null; if ((a.n || 0) < 2) { routeTo(a.T, a.res); if (auto) { auto.n = (a.n || 0) + 1; P.position.addScaledVector(d, -0.12); collide(P.position); } } else { a.res && a.res(false); toast("Yo'l to'silgan — qo'lda yaqinlashing (WASD)", 'warn'); } } }
  }
  if (moveDir.lengthSq() > 0.01) { moveDir.normalize(); target = (run ? RUN_V : WALK_V) * (auto ? auto.slow || 1 : 1) * (onStep(P.position.x, P.position.z) || onStep(P.position.x + moveDir.x * 0.45, P.position.z + moveDir.z * 0.45) ? (run ? 0.36 : 0.42) : 1) * (auto || !fp ? 1 : f < -0.1 ? 0.6 : Math.abs(f) < 0.1 && Math.abs(r) > 0.1 ? 0.8 : 1); }     // orqaga va yonga odam sekinroq yuradi     // zinapoyada 0,92 m/s — har pog'onaga bittadan qadam, yugurganda 1,7 m/s — ikki pog'onadan
  // tezlanish odamniki kabi: turgan joydan yurishga ~0.2 s; tana: avto-yurishda — yo'nalishga, qo'lda — kamera oldiga (yon/orqaga yurganda ham)
  spd += (target - spd) * Math.min(1, dt * (target > spd ? 9 : 11));
  if (moveDir.lengthSq() > 0.01) {
    let want;
    want = fp && !auto ? yaw + Math.PI : Math.atan2(moveDir.x, moveDir.z);          // 1-shaxsda tana kamera bilan bir tomonga qaraydi; 3-shaxsda odam yurayotgan tomoniga qaraydi: yonlama yoki orqalab yurmaydi, oyoqlari chalishmaydi
    let dy = want - P.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); P.rotation.y += dy * (fp && !auto ? 1 : Math.min(1, dt * 11));
  }
  frontRoom = 9; if (spd > 0.02 && lastDir.lengthSq() > 0.01) {
    const p = P.position, x0 = p.x, z0 = p.z, mv = lastDir.clone().multiplyScalar(spd), stop = auto ? 0.3 : lab215.carrying ? 0.6 : 0.4;
    // odam devorga urilmaydi: oldidagi to'siqqa yaqinlashganda sekinlashib, oyoq uchi yetmasdan to'xtaydi; qiya kelganda devor bo'ylab yuradi
    for (const c of world.colliders) {
      if (p.y < (c.y0 ?? -1) || p.y > (c.y1 ?? 2.6)) continue; const ux = Math.max(c.x0, Math.min(p.x, c.x1)) - p.x, uz = Math.max(c.z0, Math.min(p.z, c.z1)) - p.z, d = Math.hypot(ux, uz); if (d > 1.1 || d < 1e-4) continue;
      const vn = (mv.x * ux + mv.z * uz) / d; if (vn <= 0) continue; const front = (lastDir.x * ux + lastDir.z * uz) / d; if (front > 0.8) frontRoom = Math.min(frontRoom, d); const cap = Math.max(0, d - (front > 0.8 ? stop : RAD)) * 6; if (vn > cap) { mv.x -= ux / d * (vn - cap); mv.z -= uz / d * (vn - cap); }
    }
    p.x += mv.x * dt; p.z += mv.z * dt; collide(p); spd = Math.min(spd, Math.hypot(p.x - x0, p.z - z0) / dt + 0.35);
  }
  if (moveDir.lengthSq() > 0.01) lastDir.copy(moveDir);
  else if (!auto || auto.wait) { const b = doors.stepBack(P.position); if (b) { P.position.addScaledVector(b, 1.5 * dt); collide(P.position); } }       // yopilayotgan eshikdan bir qadam chekinadi
  // zinapoyada tana pog'onalar qiyaligi bo'ylab silliq ko'tariladi, oyoqlar esa har pog'onaning o'z balandligiga tushadi (gait.js)
  const gY = groundY(P.position.x, P.position.z);
  baseY += (gY - baseY) * Math.min(1, dt * 22);
  if (vy !== 0 || jumpY > 0) { vy -= 9.8 * dt; jumpY += vy * dt; if (jumpY <= 0) { jumpY = 0; vy = 0; stepSound(onRaised()); stepSound(onRaised()); } }
  P.position.y = baseY + jumpY; avatar.air = Math.min(1, jumpY / 0.25);
  avatar.walk.speed = Math.min(1.15, spd / 2.4);
  avatar.lean = busy ? avatar.lean : 0;
}
const onRaised = () => P.position.x > 3 && P.position.x < 9.1 && P.position.z > -4.5 && Math.abs(P.position.y) < 0.5;     // server xonasining ko'tarma poli
function faceItem(it) { const c = it.kind === 'pc' ? it.screenW : it.center; P.rotation.y = Math.atan2(c.x - P.position.x, c.z - P.position.z); }

// ---------------- kamera ----------------
const camT = V();
// 1-shaxsda qadam seziladi: har qadamda bosh pastga-yuqoriga, tayanch oyoq tomonga yengil og'adi (oyoqlar fazasidan); yugurganda ko'rish maydoni silliq kengayadi
const calm = matchMedia('(prefers-reduced-motion: reduce)'); let bobK = 0, landK = 0, wasAir = false;
function headBob(dt) {
  const k = calm.matches ? 0 : Math.min(1, spd / WALK_V), g = avatar.gait, ph = g ? g.ph * 2 * Math.PI : 0, run = Math.max(0, (spd - WALK_V) / (RUN_V - WALK_V)); bobK += (k - bobK) * Math.min(1, dt * 8);
  if (jumpY > 0.02) wasAir = true; else if (wasAir) { wasAir = false; landK = 1; } landK *= Math.exp(-dt * 9);
  const side = Math.sin(ph) * (0.014 + 0.008 * run) * bobK; camera.position.x += Math.cos(yaw) * side; camera.position.z -= Math.sin(yaw) * side; camera.position.y += -Math.abs(Math.cos(ph)) * (0.03 + 0.02 * run) * bobK + 0.015 * bobK - landK * 0.05;
}
function fovTo(dt) { const want = 60 + (fp && !using && !calm.matches ? 5 * Math.max(0, Math.min(1, (spd - WALK_V) / (RUN_V - WALK_V))) : 0); if (Math.abs(camera.fov - want) > 0.02) { camera.fov += (want - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); } }
let eyeL = null;
function updateCamera(dt) {
  if (camTw) {
    camTw.t = Math.min(1, camTw.t + dt / camTw.dur); const k = camTw.t < 0.5 ? 2 * camTw.t * camTw.t : 1 - Math.pow(-2 * camTw.t + 2, 2) / 2;
    camera.position.lerpVectors(camTw.p0, camTw.p1, k); camT.lerpVectors(camTw.l0, camTw.l1, k); camera.lookAt(camT);
    if (camTw.t >= 1) { const f = camTw.done; if (!camTw.hold) camTw = null; else camTw.done = null; f && f(); }
    return;
  }
  if (fp) {
    const e = avatar.eyeWorld(), iq = P.quaternion.clone().invert(), lo = e.clone().sub(P.position).applyQuaternion(iq); if (!eyeL || using || busy || eyeL.distanceToSquared(lo) > 0.02) eyeL = lo; else eyeL.lerp(lo, Math.min(1, dt * 14)); e.copy(eyeL).applyQuaternion(P.quaternion).add(P.position); camera.position.copy(e); headBob(dt);
    if (using || busy) { let dy = P.rotation.y + Math.PI - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw += dy * Math.min(1, dt * 8); pitch += ((avatar.sit > 0.5 ? -0.32 : -0.42) - pitch) * Math.min(1, dt * 4); }
    else P.rotation.y = yaw + Math.PI;
    camT.set(e.x - Math.sin(yaw) * Math.cos(pitch), e.y + Math.sin(pitch), e.z - Math.cos(yaw) * Math.cos(pitch)); camera.lookAt(camT); avatar.model.visible = false; tpOn = false; return;
  }
  // bosh ortidan silliq ergashadi; to'siqqa yetganda esa darhol oldinga keladi (kechikib devor ichidan o'tmaydi), bo'shaganda sekin uzoqlashadi
  const head = tpHead(); if (!tpOn || camF.distanceTo(head) > 1.5) { camF.copy(head); camD = Math.min(dist, camera.position.distanceTo(head)); tpOn = true; }
  camF.lerp(head, Math.min(1, dt * 16)); { const s = camF.clone().sub(head), l = s.length(); if (l > 1e-4) { s.divideScalar(l); camF.copy(head).addScaledVector(s, occ.sweep(head, s, l)); } }
  tpUp += (tpLift(camF) - tpUp) * Math.min(1, dt * 5); const dir = tpDir(), free = occ.sweep(camF, dir, dist); camD = free < camD ? free : camD + (free - camD) * Math.min(1, dt * 5);
  camera.position.copy(camF).addScaledVector(dir, camD); camT.copy(camF); camera.lookAt(camF.clone().addScaledVector(dir, -1)); fadeAvatar(camD);
}
// 3-shaxs kamera holati (devorga to'qnashmasdan)
const occ = buildOccluders(scene, bld, world, doors); Promise.allSettled(loading).then(() => setTimeout(occ.measure, 300));
const camF = V(); let camD = 3.2, tpOn = false;
const tpHead = () => { const up = using ? 1.15 : 1.5; return P.position.clone().add(V(0, up, 0)); };
const tpDir = (up = tpUp) => { const a = Math.min(1.35, pitch + up); return V(Math.sin(yaw) * Math.cos(a), Math.sin(a), Math.cos(yaw) * Math.cos(a)); };
// orqada devor yaqin bo'lsa kamera yuqoriroqdan qaraydi: odam ko'rinib turadi, kamera uning ichiga kirib qolmaydi
let tpUp = 0; const tpLift = from => { let b = 0, bd = -1; for (const u of [0, 0.25, 0.5, 0.75, 1]) { const d = occ.sweep(from, tpDir(u), dist); if (d >= Math.min(dist, 1.35)) return u; if (d > bd + 0.1) { bd = d; b = u; } } return b; };
function tpPose() { const tgt = tpHead(), dir = tpDir(), d = occ.sweep(tgt, dir, dist); return { pos: tgt.clone().addScaledVector(dir, d), tgt }; }
// orqada joy qolmasa kamera odamning ustiga keladi: shunda model mayin yo'qoladi va ko'rinishni to'smaydi
let fadeK = 1; const fadeMats = () => { const l = []; avatar.model.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) l.push(m); }); return l; };
function fadeAvatar(d) { const k = Math.max(0, Math.min(1, (d - 0.42) / 0.4)); avatar.model.visible = k > 0.02; if (Math.abs(k - fadeK) < 0.02 && !(k === 1 && fadeK !== 1)) return; fadeK = k; for (const m of fadeMats()) { const h = k < 1; if (m.alphaHash !== h) { m.alphaHash = h; m.needsUpdate = true; } m.opacity = k; } }

// ---------------- kompyuter (to'liq ekran) ----------------
const OS = { it: null, app: 'cmd', sh: null, input: '', cur: 0, hi: -1, typing: null, dirty: true };
const shellHooks = it => ({ change: () => { OS.dirty = true; it.mdirty = true; saveSoon(); }, config: () => { saveSoon(); mark(); }, exit: () => closeComputer(), ping: (d, ip) => { (net.extra.pings ||= {})[d.name + '>' + ip] = true; bonus.pinged(d, ip); saveSoon(); mark(); }, pingFail: (d, ip) => { (net.extra.fails ||= {})[d.name + '>' + ip] = true; saveSoon(); mark(); } });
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
const GUI = { web: [webApp, 'Internet', 'www'], ipcfg: [ipConfigApp, 'Internet Protocol Version 4 (TCP/IPv4) Properties', 'IP'], msg: [messengerApp, 'Xabarlar', '✉'], file: [fileApp, 'Fayl almashish', '⇄'], wifi: [wifiApp, 'Wi-Fi', 'Wi'], cctv: [(box, c) => { box.append(el('div', { class: 'w-dlg' }, el('div', { class: 'w-cap' }, 'Kameralar'), el('div', { class: 'w-body' }, el('p', {}, "Dastur tarmoqdagi videoregistrator yoki serverga ulanadi: jonli tasvir, arxiv va kameralar holati."), el('button', { class: 'w-btn pri', onclick: () => cctv.open(null, c.dev) }, 'Videokuzatuvni ochish')))); }, 'Kameralar', 'CAM'] };
function guiCtx(it, app) {
  const st = ((it.appState ||= {})[app] ||= {});
  const signal = a => { const u = units.find(x => x.dev === a); if (!u) return 2; const q = u.group.getWorldPosition(V(0, 0, 0)), s = it.stand, dy = Math.abs(levelOf(q.y) - (it.level || 0)); return Math.max(1, 4 - Math.floor(Math.hypot(q.x - s.x, q.z - s.z) / 6) - dy); };      // masofa va qavat bo'yicha signal
  const speed = () => { const l = nic(it.dev).link; if (!l || l.cable === 'wireless') return { n: '54', u: 'Mbit/s', t: 'Wi-Fi orqali' }; const z = wall.spanOf(l), k = z.m > 115 ? 9 : z.m > 100 ? 86 : 940; return { n: String(k), u: 'Mbit/s', t: `${Math.round(z.m)} m kabel, ${kindOfCable(l.cable in CABLE_COL ? l.cable : 'straight', l.cable === 'straight' || l.cable === 'cross' ? (net.extra.cats || {})[trailKey(l)] || 'cat6' : 'cat6')}` }; };
  return { dev: it.dev, net, state: st, signal, speed, toast, rerender: () => renderGUI(), changed: () => { saveSoon(); mark(); it.mdirty = true; }, stopped: () => !OS.typing || OS.typing.stop };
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
  t.scrollTop = t.scrollHeight; osLine.sync();
}
// klaviatura tovushi (haqiqiy mexanik klaviatura kabi qisqa «chiq»)
let actx = null; const ax = () => { if (!actx) { sfx.init(); actx = sfx.ctx || new AudioContext(); } return actx; }, hits = new Map();      // bitta umumiy audio qurilma: ikkinchisini ochish 0.4 soniya qotirardi
function noiseHit(dur, f0, q, gain, type = 'lowpass', t = 0) {
  try {
    ax(); const t0 = actx.currentTime + t, n = Math.floor(actx.sampleRate * dur), hk = Math.round(dur * 100); let buf = hits.get(hk);
    if (!buf) { buf = actx.createBuffer(1, n, actx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); hits.set(hk, buf); }
    const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = buf; f.type = type; f.frequency.value = f0; f.Q.value = q; g.gain.value = gain;
    s.connect(f).connect(g).connect(actx.destination); s.start(t0);
  } catch { }
}
function tone(freq, dur, gain) { try { ax(); const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dur + 0.02); } catch { } }
function thump(freq, dur, gain, t = 0) {
  try { ax(); const t0 = actx.currentTime + t, o = actx.createOscillator(), g = actx.createGain(); o.frequency.setValueAtTime(freq, t0); o.frequency.exponentialRampToValueAtTime(freq * 0.5, t0 + dur); g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dur); } catch { }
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
    ax(); const t = actx.currentTime, n = actx.sampleRate * 0.03, buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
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
  if (!$('#os').classList.contains('on') || $('#gwin').classList.contains('on')) return;
  if (e.key === 'Escape') { e.preventDefault(); closeComputer(); return; }
  if (!OS.sh) return;
  if (e.target && e.target.id === 'osLine' && !e.isSim) { if (e.key === 'Enter') { e.preventDefault(); osLine.go(); } return; }        // telefon: yozish qatori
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
// telefonda konsolga yozish: ekran klaviaturasi faqat haqiqiy maydon uchun chiqadi. Tez tugmalar: Tab, oldingi buyruq, Ctrl+Z, ?
const osLine = (() => {
  const inp = el('input', { id: 'osLine', type: 'text', class: 'notr', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'send', 'aria-label': 'Buyruq yozish', placeholder: 'Buyruq yozing' });
  const push = () => { OS.input = inp.value; OS.cur = inp.value.length; OS.dirty = true; if (OS.it) OS.it.mdirty = true; renderOS(); }, pull = () => { inp.value = OS.input; };
  const go = () => { if (OS.typing || !OS.sh || OS.sh.busy) return; push(); enter(); inp.value = ''; }, sim = (key, o = {}) => { const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...o }); document.body.dispatchEvent(e); pull(); inp.focus({ preventScroll: true }); };
  const k = (t, l, f) => el('button', { type: 'button', class: 'notr', 'aria-label': l, onpointerdown: e => e.preventDefault(), onclick: f }, t);
  const row = el('div', { class: 'os-line' }, el('div', { class: 'ks' }, k('Tab', 'Tab', () => sim('Tab')), k('↑', 'Oldingi buyruq', () => sim('ArrowUp')), k('↓', 'Keyingi buyruq', () => sim('ArrowDown')), k('?', '?', () => { inp.value += '?'; go(); }), k('Ctrl+Z', 'Ctrl+Z', () => sim('z', { ctrlKey: true })), k('Ctrl+C', 'Ctrl+C', () => sim('c', { ctrlKey: true }))), inp, k('↵', 'Yuborish', () => { go(); inp.focus({ preventScroll: true }); }));
  $('#osTerm').after(row); inp.addEventListener('input', push); inp.addEventListener('focus', () => { inp.value = OS.input; });
  // klaviatura ochilganda faqat konsol qoladi va ko'rinadigan joyga moslashadi
  const vv = window.visualViewport, fit = () => { const on = document.activeElement === inp && (!vv || vv.height < 330 || vv.height < innerHeight - 90), os = $('#os'); os.classList.toggle('kb', on); os.style.height = on && vv ? vv.height + 'px' : ''; os.style.top = on && vv ? vv.offsetTop + 'px' : ''; const t = $('#osTerm'); t.scrollTop = t.scrollHeight; };
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); } inp.addEventListener('focus', () => setTimeout(fit, 60)); inp.addEventListener('blur', () => setTimeout(fit, 60));
  $('#osTerm').addEventListener('click', () => { if (document.body.classList.contains('touch')) inp.focus({ preventScroll: true }); });
  return { go, inp, fit, sync: () => { inp.type = OS.sh && OS.sh.password && OS.sh.password() ? 'password' : 'text'; if (document.activeElement !== inp || OS.typing) inp.value = OS.typing ? '' : OS.input; } };
})();
addEventListener('paste', async e => {
  if (e.target && e.target.id === 'osLine') return;
  if (!$('#os').classList.contains('on') || !OS.sh || $('#gwin').classList.contains('on')) return; e.preventDefault();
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
  const st = LS(), cs = lessonById(st.id).steps[st.done.length];
  if (cs && cs.cmd) { const cmd = stepCmd(cs, net); L.append(el('div', { class: 'note', style: 'color:#065f46;font-weight:600' }, 'Joriy topshiriq buyruqlari:')); for (const c of cmd) L.append(el('button', { style: 'border-color:#34d399', onclick: () => typeLines([c]) }, c || '↵ (Enter)')); L.append(el('div', { class: 'note' }, 'Boshqa namunalar:')); }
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
const monState = (it, sh, text) => ({ on: isOn(it.dev), clock: new Date().toTimeString().slice(0, 5), blink: Math.floor(performance.now() / 500) % 2 === 0, win: { kind: sh && sh === it.con ? 'con' : 'cmd', title: sh ? sh.title() : '', text } });
// HDMI: hozir ochiq ekran (shu odamniki) va tinch turgan qurilma ekrani
const hdmi = setupHDMI({ scene, levels: bld.levels, boards, items, net, FH, P, t, toast, save: () => saveSoon(), openModal: (a, b) => openModal(a, b), closeModal: () => closeModal(), act: (f, it) => actAt(f, it), rooms: () => window.__rooms, sameRoom: (i, s) => zoneAt(i.center.x, i.center.z, s.level) === zoneAt(s.pos.x, s.pos.z + Math.cos(s.ry) * 0.4, s.level),
  session: () => { const it = OS.it; if (!it || !$('#os').classList.contains('on')) return null; const con = it.kind === 'laptop' || OS.app === 'con', src = it.kind === 'laptop' ? '*konsol' : it.dev.name, sh = OS.sh; if (!sh) { const i0 = nic(it.dev), g = GUI[OS.gui]; return { src, con: false, state: { ...monState(it, null, ''), win: { kind: 'cmd', title: g ? g[1] : '', text: `\n  ${g ? g[1] : ''}\n\n  IP address . . . : ${i0.ip || '-'}\n  Default gateway  : ${it.dev.gateway || '-'}\n` } } }; } return { src, con, state: { ...monState(it, sh, sh.log.slice(-4000) + sh.prompt() + (sh.password && sh.password() ? '' : OS.input)), win: { kind: con ? 'con' : 'cmd', title: it.kind === 'laptop' ? `PuTTY: ${it.peer.name}` : it.kind === 'server' ? `Administrator: ${it.dev.name}` : sh.title(), text: sh.log.slice(-4000) + sh.prompt() + (sh.password && sh.password() ? '' : OS.input) } } }; },
  screen: n => { const it = n === 'Server0' ? serverItem() : items.find(i => i.kind === 'pc' && i.dev.name === n); if (!it) return null; const sh = it.app === 'con' && it.con ? it.con : cmdOf(it); return monState(it, sh, sh.log.slice(-4000) + sh.prompt()); },
  shoot: (s, cv) => cctv.shoot(s, cv), cams: () => cctv ? wall.cams.filter(s => isOn(s.it.dev)) : [] });
function updateMonitors(dt) {
  blink += dt;
  const b = Math.floor(blink * 2) % 2 === 0, clock = new Date().toTimeString().slice(0, 5);
  const myL = levelOf(P.position.y);
  let left = 1;                    // bir kadrda bitta ekran yangilanadi: hammasi birdan yangilansa kadr qotadi
  for (const it of items) {
    if (it.kind !== 'pc' || ((it.level || 0) !== myL && OS.it !== it)) continue;
    const sh = it.app === 'con' && it.con ? it.con : it.cmd, active = OS.it === it, g = GUI[it.app];
    const rf = !active && hdmi.far.get(it.dev.name); if (rf && performance.now() - rf.t < 9000) { const k = 'r' + rf.s.win.title + rf.s.win.text.length + rf.s.win.text.slice(-60); if (k !== it.mkey) { it.mkey = k; drawMonitor(it.screen.canvas, { ...rf.s, clock }); it.screen.tex.needsUpdate = true; } continue; }      // xonadagi boshqa odam shu kompyuterda ishlayapti
    const un = ((net.extra.inbox || {})[it.dev.name] || []).filter(m => !m.out && !m.read), last = un[un.length - 1];
    const notif = last ? [`✉ ${last.file ? 'Yangi fayl' : 'Yangi xabar'} — ${last.peer}`, last.file || last.text] : null;
    const key = [isOn(it.dev), sh.log.length, it.app, active ? OS.input : '', active && b, clock, nic(it.dev).ip, un.length].join('|'), dirty = it.mdirty;
    if ((key === it.mkey && !dirty) || (!active && --left < 0)) continue; it.mkey = key; it.mdirty = false;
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
// ---- amaliy mashg'ulotlar: ketma-ket, har qadam tushuntirish bilan; bajarilgani saqlanadi. Ko'rinishi — lessonpanel.js ----
const LS = () => lessonState(net.extra);
// o'zingiz o'rnatgan kameralarni devordan yechib, do'kon stoliga qaytarish: kamera o'rnatishni boshidan mashq qilish uchun
const ownCams = () => wall.cams.filter(s => !s.w.s && !s.fixed);
const lessons = createLessonPanel({ net, prod: id => lab215.prod(id), pic: id => productImage(lab215.prod(id)), catalog: () => CATALOG, held: () => H, state: LS, start: (id, o) => startLesson(id, false, o), gps: () => gps, openModal: (a, b) => openModal(a, b), closeModal: () => closeModal(), ownCams: () => ownCams().length, touch: () => document.body.classList.contains('touch') || isTouch(),
  near: tg => { const p = P.position, s = tg.it.stand; return Math.abs(p.y - s.y) < 1.4 && Math.hypot(p.x - s.x, p.z - s.z) < 1.1; },
  facing: tg => tg.it.own || !fp || near === tg.it,
  // hozirgi qadam joyiga o'zi yurib boradi va o'sha narsaga qaraydi
  async lead() {
    const tg = gps.resolve(); if (!tg || using || busy || modal()) return;
    if (wall.perch) { if (tg.it === wall.perch.s.it) return toast('Siz kamera oldida turibsiz', 'info', 2200); await wall.climbDown(); }
    const ok = await walkTo(tg.it.stand); if (ok) lookAt(tg.it); else if (Math.hypot(P.position.x - tg.it.stand.x, P.position.z - tg.it.stand.z) > 1.2 && !Object.values(keys).some(Boolean)) toast("U yerga yetib bo'lmadi: yo'ldagi eshikni oching", 'warn');
  },
  live() {
    const u = cctv.ui, w = myCamW(net), dl = $('#mod').classList.contains('on'), q = u && u.root.querySelector('.cv-f input[placeholder="192.168.10.211"]');
    return { carrying: lab215.carrying || lab215.bagged, page: lab215.page, perch: wall.perch && wall.perch.s, setup: !!q, ipTyped: !!(q && q.value.trim()), rec: !!(w && cctv.live.get(w.name) && cctv.live.get(w.name).ok), center: !!(u && u.root.querySelector('.cv-t')), dlg: dl && !!$('#modB [data-act="cctv"]') };
  } });
const lookAt = it => { faceItem(it); const e = avatar.eyeWorld(), c = it.center; yaw = Math.atan2(e.x - c.x, e.z - c.z); pitch = Math.max(-1.1, Math.min(1.1, Math.atan2(c.y - 0.04 - e.y, Math.max(0.2, Math.hypot(c.x - e.x, c.z - e.z))))); };
// i — tartib raqami yoki id; ask — avval ro'yxatda ko'rsatib, tasdiq so'raladi
function startLesson(i, ask, o = {}) {
  const L = typeof i === 'string' ? lessonById(i) : LESSONS[i]; if (!L) return; if (ask) return lessons.catalog(L.id);
  if (H) dropCable(true); if (wall.perch) wall.climbDown();
  if (o.fresh) { for (const s of ownCams()) wall.take(s); wall.W.lad = wall.W.lad.map(() => 'home'); wall.load(); }
  L.setup(net); net.extra.lesson = { id: L.id, done: [] }; syncNics();
  for (const c of cables.values()) c.dispose(); cables.clear(); for (const l of net.links) drawLink(l);
  for (const it of items) { if (it.kind === 'pc') { it.con = null; it.appState = {}; it.mdirty = true; } }
  net.emit('topo'); save(); lessons.draw();
  toast(`${numberOf(L.id)}. ${L.title}`, 'ok', 3000);
}
function mark() {
  if (!gps) return; const st = LS(), L = lessonById(st.id);
  // faqat navbatdagi qadam tekshiriladi; bajarilgan qadam bajarilganligicha qoladi
  let k = st.done.length, changed = false;
  while (k < L.steps.length) { let ok = false; try { ok = !!L.steps[k].ck(net, H); } catch { } if (!ok) break; st.done.push(true); changed = true; toastHtml(L.steps[k].t, 'ok', 3200); k++; }
  if (changed) { dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'oxu', ids: [...st.done.map((_, i) => `${L.id}.${i + 1}`), ...(k >= L.steps.length ? [L.id] : [])] } })); saveSoon(); if (k >= L.steps.length) toast(`«${L.title}» mashg'uloti bajarildi!`, 'ok', 5000); if (OS.it && !OS.gui) fillSamples(); }
  lessons.update();
}
const renderLesson = () => lessons.draw();

// ---------------- saqlash ----------------
let saveT = 0;
const save = () => saveNet(net, net.extra);
function saveSoon() { clearTimeout(saveT); saveT = setTimeout(save, 1200); }
net.on(t => { if (t === 'topo') { for (const [l, c] of cables) if (!net.links.includes(l)) { c.dispose(); cables.delete(l); } if (H && H.A && !net.devices.includes(H.A.dev)) dropCable(true); saveSoon(); mark(); } });      // qurilma olib tashlansa uning kabeli ham ketadi
addEventListener('beforeunload', save);
$('#bReset').onclick = async () => { if (await askBox({ title: "Hammasi boshidan boshlansinmi?", text: "Barcha kabellar, IP sozlamalar, terminal yozuvlari va o'rnatilgan jihozlar boshlang'ich holatga qaytadi. Buni ortga qaytarib bo'lmaydi.", ok: "Boshidan boshlash", danger: true, icon: 'reset' })) { removeEventListener('beforeunload', save); resetNet(); location.reload(); } };
$('#gfx').value = GFX; $('#gfx').onchange = e => setGFX(e.target.value);
$('#bHelp').onclick = () => $('#help').classList.add('on');
{ const sl = $('#sens'), sv = $('#sensV'), iv = $('#invY'); sl.value = sens; sv.textContent = sens.toFixed(1); iv.checked = invY;
  sl.oninput = () => { sens = +sl.value; sv.textContent = sens.toFixed(1); localStorage.setItem('netlab.oxu.sens', sens); }; iv.onchange = () => { invY = iv.checked; localStorage.setItem('netlab.oxu.inv', invY ? '1' : '0'); }; }
$('#helpX').onclick = $('#helpOk').onclick = () => { $('#help').classList.remove('on'); canvas.focus(); };

// ---------------- asosiy sikl ----------------
let tui = null; const clock = new THREE.Clock(); let unitT = 0, misT = 0, shT = 1, plT = 1, lodT = 1, avT = 0, avN = 0, updateCameraLater = false;
// haqiqiy o'tgan vaqt hisoblanadi: sekin kompyuterda ham odam o'z tezligida yuradi (ilgari 20 kadr/s dan pastda hamma narsa sekinlashardi)
function frame() { const dt = clock.getDelta(); fitQuality(dt); step(Math.min(0.25, dt)); requestAnimationFrame(frame); }
// sifatni kompyuterga moslash: kadr sekinlashsa aniqlik bir pog'ona tushadi, bemalol ulgursa qaytadi (matnlar o'qiladigan darajadan pastga tushmaydi)
// Qarash qimirlamay turganda kadr yanada zichroq chiziladi (SSAA): yozuv, port va panellar 4K dagidek tiniq ko'rinadi.
let qWas = 0, qLock = false; const LV = [1, 0.85, 0.7, 0.58], BEST = Math.min(COARSE ? 2 : 2.5, Math.max(BASE_PR * 1.5, COARSE ? 1.5 : 2)); let qi = 0, qAvg = 16, qT = 0, qUps = 0, still = 0, fine = false, slowFine = false; const seen = new THREE.Matrix4();
function fitQuality(dt) {
  if (document.hidden) return; const ms = Math.min(dt, 0.25) * 1000;
  // to'xtaganda tiniqlashtirish faqat kuchli videokartada: buferni qayta yaratish kuchsizida 100–170 ms qotiradi
  if (!LITE) { const a = camera.matrixWorld.elements, b = seen.elements; let d = 0; for (let i = 0; i < 16; i++) d = Math.max(d, Math.abs(a[i] - b[i])); seen.copy(camera.matrixWorld); still = d > 6e-4 ? 0 : still + dt; const want = still > 0.6 && !slowFine && qi === 0 && (fine || qAvg < 12); if (want !== fine) { fine = want; setPR(); qT = 0; return; } if (fine) { if (still > 0.9) { qAvg += (ms - qAvg) * 0.05; if (qAvg > 24) slowFine = true; } return; } }
  qAvg += (ms - qAvg) * 0.08; qT += dt; if (qT < 1.6 || qLock) return; qT = 0;
  if (qWas) { const w = qWas; qWas = 0; if (qAvg > w * 0.93) { qi--; qLock = true; setPR(); return; } }       // tiniqlikni pasaytirish foyda bermadi: orqaga qaytariladi
  if (qAvg > 25 && qi < LV.length - 1) { qWas = qAvg; qi++; setPR(); } else if (qAvg < 13 && qi > 0 && qUps < 1) { qi--; qUps++; setPR(); }
}
function setPR() { const v = fine ? BEST : BASE_PR * LV[qi]; if (Math.abs(renderer.getPixelRatio() - v) > 0.01) renderer.setPixelRatio(v); }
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
const devsOf0 = it => it.kind === 'pc' || it.kind === 'gear' ? [it.dev] : it.devs || [];
const avail = it => !it.on || it.on();                  // bo'sh kamera joyi yoki rozetka qutisi faqat kerak paytda tanlanadi
const sameFloor = it => Math.abs(floorOf(it.stand.y) - floorOf(P.position.y)) < 0.5;
function lookNear() {
  let best = 9, r = null; for (const it of items) { if (!sameFloor(it) || !avail(it) || !reach(it)) continue; const dx = it.center.x - P.position.x, dz = it.center.z - P.position.z, d = Math.hypot(dx, dz), s = Math.hypot(it.stand.x - P.position.x, it.stand.z - P.position.z); if (d > 2.1 && s > 0.9) continue; let a = Math.atan2(-dx, -dz) - yaw; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > 0.7) continue; const q = d + a * 1.6; if (q < best) { best = q; r = it; } } return r;
}
let mp = null;
// qavatlar: faqat turgan qavat chiziladi (zinapoyada — qo'shni qavatlar ham); sarlavhada qavat va xonalar
const FLOOR_T2 = { '-1': '1-qavat · 114 — Dasturlash xonasi · 115 — Raqamli texnologiyalar kafedrasi', 0: '2-qavat · 214 — Kompyuter tarmoqlari laboratoriyasi · 216 — Kafedra · 215 — Server xonasi', 1: '3-qavat · 314 — Informatika xonasi · 315 — Axborot texnologiyalari kafedrasi' };
let curFloor = null, peers = () => [];
const walkGo = v => { if (using || busy) return; walkTo(v).then(ok => { if (!ok && Math.hypot(P.position.x - v.x, P.position.z - v.z) > 1) toast("U yerga yetib bo'lmadi: yo'ldagi eshikni oching", 'warn'); }); };
const radar = createRadar({ player: () => P, camera, items, doors, cables, peers: () => peers(), goal: () => gps && gps.target ? { at: gps.target.it.stand, path: gps.path } : null, modal, open: L => { if (!using && !busy && !modal()) map3.open(L); } });
// jonli joylashuv: administrator xaritada kim qayerda ekanini ko'radi (live.js)
let stillAt = performance.now(), lastSpot = ''; const cut = s => String(s || '').slice(0, 28);
function liveState() {
  const p = P.position, s = LS(), L = lessonById(s.id), k = [p.x.toFixed(1), p.z.toFixed(1), yaw.toFixed(1)].join(), over = document.querySelector('#mod.on'); if (k !== lastSpot) { lastSpot = k; stillAt = performance.now(); }
  const bp = boards.pose(p), c = lab215.carrying, [a, w] = bp ? [bp.hr ? 'board' : 'read'] : using ? [using.kind === 'pc' ? 'pc' : 'rack', using.dev ? using.dev.name : using.id] : wall.perch ? ['wall'] : lab215.modal ? ['shop'] : over ? ['work'] : c ? ['carry', typeof c === 'object' ? c.name : ''] : H ? ['cable'] : busy ? ['work'] : map3 && map3.isOpen ? ['map'] : [performance.now() - stillAt > 60000 ? 'idle' : 'look'];
  return { p: [p.x, p.y, p.z, P.rotation.y].map(v => +v.toFixed(2)), s: +(avatar.sit || 0).toFixed(1), a, w: cut(w), l: L ? [L.id, s.done.length, L.steps.length] : null, c: window.__rooms && window.__rooms.inRoom ? cut(window.__rooms.code) : '' };
}
const live = createLive({ lab: 'oxu', rpc, auth, state: liveState });
map3 = createMap3D({ me: () => ({ sit: avatar.sit || 0, act: 'look' }), admin: () => !!auth.user && auth.user.role === 'admin', live, player: () => P, items, doors, cables, peers: () => peers(), occ: () => occ, bld, world, rooms: ROOMS, findPath, walk: walkGo, toast, route: { get: () => gps.route.get(), set: d => gps.route.set(d), clear: () => gps.route.clear() },
  inside: it => it.kind !== 'rack' ? [] : [...new Set([...(it.devs || []), ...(lab215.st.slots || []).filter(s => s.r === it.id).map(s => s.name)])].map(n => net.byName(n)).filter(Boolean) });
if (location.hash === '#xarita') auth.ready.then(() => setTimeout(() => { if (!map3.isOpen && !modal()) map3.open(); }, 1200));      // boshqaruv panelidagi «Jonli xarita» havolasi
addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat && !using && !busy && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName) && !modal()) map3.open(); });
// yo'l ko'rsatkich: mashg'ulotning navbatdagi qismi qayerda ekanini 3D belgi, poldagi chiziq, yozuv va radarda ko'rsatadi
gps = createWaypoint({ scene, net, items, bld, camera, player: () => P, held: () => H, lab215, path: findPath, clear: clearWay, peers: () => peers(), busy: () => !!using || busy || modal() || ppOpen, doorsSig: () => doors.list.map(d => d.to).join(''), sound: () => { tone(880, 0.09, 0.12); setTimeout(() => tone(1318, 0.16, 0.12), 110); }, arrived: n => { toast('Manzilga yetib keldingiz', 'ok', 2600); tone(1318, 0.2, 0.12); },
  lesson: () => { const s = LS(), L = lessonById(s.id); return L ? { id: L.id, k: s.done.length, total: L.steps.length, done: s.done.length >= L.steps.length } : null; } });
// videokuzatuv: jonli tasvir, yozuv va arxiv (cctv.js)
const cctv = setupCCTV({ renderer, scene, camera, zones, bld, net, wall, lab: lab215, avatar, P, t, peers: () => peers(), save: () => saveSoon(), mark: () => mark(), placed: d => units.some(u => u.dev === d), disk: d => (d.ex && d.ex.hdd) || 2,
  hide: () => [hands.R.root, hands.L.root, heldPlug, scene.getObjectByName('gearGhost'), scene.getObjectByName('camGhost'), scene.getObjectByName('wallPen'), scene.getObjectByName('gps'), scene.getObjectByName('gpsTrail'), scene.getObjectByName('wallMarks'), fp ? lab215.held : null] });
function updateFloors() {
  const y = P.position.y - jumpY, L = levelOf(y), fl = bld.onFlight(P.position.x, P.position.z) || (P.position.x > 9.15 && P.position.z > -3.45 && P.position.z < -1.55);       // marsh yoki o'rta maydoncha
  for (const k of [-1, 0, 1]) { const v = k === L || (fl && k * FH > y - FH && k * FH < y + FH); if (bld.levels[k].visible !== v) { bld.levels[k].visible = v; renderer.shadowMap.needsUpdate = true; } }
  if (L !== curFloor) { const first = curFloor === null; curFloor = L; const t2 = document.querySelector('.t2'); if (t2) t2.textContent = FLOOR_T2[L]; if (!first) toast(FLOOR_T2[L], 'ok', 2600); }      // telefonda sarlavha qisqa — qavat xabar bilan ko'rinadi
}
const TOOL_ARM = { R: { up: 0.06, fo: 0.5, in: 0.1, swing: 0.65 }, L: null };
function step(dt) { stepModal = modal0(); inStep = true; try { step1(dt); } finally { inStep = false; } }
function step1(dt) {
  net.tick(dt);
  for (let r = dt; r > 1e-5; r -= 1 / 50) updateMove(Math.min(r, 1 / 50));        // mayda qadamlar: tez yugurganda ham devor ichiga kirib ketmaydi
  if (doors.update(dt, [P.position])) { for (const k in grids) delete grids[k]; renderer.shadowMap.needsUpdate = true; }
  if (doorHand > 0 && (doorHand -= dt) <= 0) handR = null;
  updateFloors(); boards.update(dt, curFloor); gps.update(dt); radar.update(dt); decor.update(dt, curFloor, zones.on); bonus.update(dt); qish && qish.update(dt, curFloor);
  // kabel izi: talaba yurgan yo'l polda qoladi
  if (H && H.A) { const m = document.getElementById('holdM'); if (m) { const v = Math.round((H.c3d.len || 0) * LM), s = `${v} m`; if (m.textContent !== s) { m.textContent = s; m.className = 'notr' + (ETH(H.type) && v > 100 ? ' over' : ''); } } }
  if (H && H.A && !wall.perch) { const t = H.trail, gy = bld.groundAt(P.position.x, P.position.z, P.position.y - jumpY + 0.2, false), q = Math.abs(gy) > 0.005 ? [P.position.x, P.position.z, gy] : [P.position.x, P.position.z], last = t[t.length - 1]; if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > 0.28 || Math.abs((q[2] || 0) - (last[2] || 0)) > 0.15) t.push(q); }
  // qo'ldagi kabel: bir uchi portda, ikkinchisi qo'lda
  avatar.armRoom = Math.max(0.15, Math.min(1, (frontRoom - 0.32) / 0.4));
  avatar.fk = lab215.tool && !using && !handR && !H && !lab215.carrying ? TOOL_ARM : null;
  if (handR) avatar.reach('R', handR, 0.9);
  else if (H) { const f = V(Math.sin(P.rotation.y), 0, Math.cos(P.rotation.y)), rt = V(-f.z, 0, f.x); avatar.reach('R', P.position.clone().add(V(0, 1.0, 0)).addScaledVector(f, 0.32).addScaledVector(rt, 0.18), 0.85); }
  else if (lab215.carrying && !using) { const c = lab215.carryHands(); avatar.reach('R', c.R, 0.9); avatar.reach('L', c.L, 0.9); }
  else if (wall.inHand() >= 0 && !using) { const g = wall.grip(); avatar.reach('R', g.R, 0.9); }
  else if (lab215.tool && !using) avatar.reach('R', null, 1);       // asbob mushtda: qo'l yurishda tabiiy tebranadi, tirsak biroz bukilgan (fk)
  else if (!using) avatar.reach('R', null);
  if (handL) avatar.reach('L', handL, 0.9); else if (!using && !lab215.carrying) avatar.reach('L', null);
  { const slow = fp && !using && !busy && !wall.perch && jumpY === 0; avT += dt; if (!slow || ++avN >= 3) { avatar.update(avT); avT = 0; avN = 0; } zones.hot = busy || !!using || anims.length > 0 || !fp; }        // 1-shaxsda tana ko'rinmaydi: har uchinchi kadrda hisoblanadi
  lab215.update(); wall.update(dt);
  { const si = Math.floor(avatar.walk.phase / Math.PI); if (si !== lastStep) { if (spd > 0.35 && jumpY === 0 && !using) stepSound(onRaised()); lastStep = si; } }
  updateCameraLater = true;
  for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t = Math.min(1, a.t + dt / a.dur); a.f(a.t); if (a.t >= 1) { anims.splice(i, 1); a.res(); } }
  updateCamera(dt); fovTo(dt); updateHands(dt); updatePulses(dt);
  // qo'ldagi kabel: RJ45 ulagich barmoqlar orasida, kabel uning orqasidan pastga osilib, polda yurilgan iz bo'ylab
  if (H) {
    if (!heldPlug || heldPlug.userData.col !== catCol(H.type, H.cat) || heldPlug.userData.tp !== H.type) { if (heldPlug) scene.remove(heldPlug); heldPlug = makePlug(H.type, catCol(H.type, H.cat)); heldPlug.userData.col = catCol(H.type, H.cat); heldPlug.userData.tp = H.type; heldPlug.scale.setScalar(1.25); scene.add(heldPlug); }
    const f = V(Math.sin(P.rotation.y), 0, Math.cos(P.rotation.y));
    if (fp && hands.R.ready) { heldPlug.visible = true; heldPlug.scale.setScalar(1.7); heldPlug.quaternion.copy(camera.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.45, -0.35, 0.15))); heldPlug.position.copy(hands.R.world('pinch')).add(V(0, 0, -0.034).applyQuaternion(heldPlug.quaternion)).add(V(0, 0.008, 0).applyQuaternion(camera.quaternion)); }
    else { heldPlug.visible = true; heldPlug.scale.setScalar(1.25); heldPlug.position.copy(P.position).add(V(0, 0.8, 0)).addScaledVector(V(-f.z, 0, f.x), 0.22).addScaledVector(f, 0.08); heldPlug.lookAt(heldPlug.position.clone().add(V(0, -1, 0))); }
    heldPlug.updateMatrixWorld(); const hand = heldPlug.localToWorld(V(0, 0, heldPlug.userData.tail || 0.037)), hdir = hand.clone().sub(heldPlug.position).normalize();
    const back = P.position.clone().addScaledVector(f, -0.18); back.y = bld.groundAt(back.x, back.z, P.position.y - jumpY + 0.2, false) + 0.012;
    const hang = [hand.clone().addScaledVector(hdir, 0.03).add(V(0, -0.06, 0)), hand.clone().add(V(0, -0.35, 0)).addScaledVector(f, 0.05)];
    if (H.A) { const A = H.anchor, ld = H.lead ||= lead(A), tr = simplifyTrail(H.trail).map(trailV);
      H.c3d.build([...ld, ...tr, back, ...hang.reverse(), hand]); }
    else H.c3d.build([hand.clone().add(V(0, -0.85, 0)).addScaledVector(f, 0.12), hand.clone().add(V(0, -0.5, 0)).addScaledVector(f, 0.06), ...hang.reverse(), hand]);
  } else if (heldPlug) { scene.remove(heldPlug); heldPlug = null; }
  // yaqindagi obyekt
  if (!using && !ppOpen) {
    near = null;
    nearPoster = null; nearDoor = null; let aimed = 0;
    if (fp) { ray.setFromCamera(new THREE.Vector2(0, 0), camera); ray.far = 2.6; const h = ray.intersectObjects(pickMeshes).find(x => sameFloor(x.object.userData.item) && avail(x.object.userData.item) && reach(x.object.userData.item)); near = h ? h.object.userData.item : lookNear(); aimed = h ? h.distance : 0; if (!near || (!h && Math.hypot(near.stand.x - P.position.x, near.stand.z - P.position.z) > 0.9)) { ray.far = 4.5; const hp = ray.intersectObjects(posterMeshes)[0]; nearPoster = hp ? hp.object.userData.poster : null; if (nearPoster) near = null; } ray.far = Infinity; }
    else { let best = 1.25; for (const it of items) { if (!sameFloor(it) || !avail(it) || !reach(it)) continue; const d = Math.hypot(it.stand.x - P.position.x, it.stand.z - P.position.z); if (d < best) { const q = it.kind === 'gear' ? Math.hypot(it.center.x - P.position.x - Math.sin(P.rotation.y) * 0.6, it.center.z - P.position.z - Math.cos(P.rotation.y) * 0.6) : d; if (q < best) { best = q; near = it; } } } }
    {       // eshik va jihoz yonma-yon bo'lsa: nishon tekkan narsa, bo'lmasa — qaysi biriga to'g'riroq qaralgan bo'lsa, o'sha
      const LV = levelOf(P.position.y), body = P.rotation.y + Math.PI, face = fp || doors.facing(P.position, yaw, LV) ? yaw : body, D = doors.facing(P.position, face, LV),       // 3-shaxsda kamera qaragan yoki tana qaragan eshik
        off = (x, z) => { const a = Math.atan2(P.position.x - x, P.position.z - z) - face; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
      let win = !!D && (!near || (!aimed && off(D.x, D.z) < off(near.center.x, near.center.z)));
      if (D && aimed && !D.to) { ray.setFromCamera(new THREE.Vector2(0, 0), camera); ray.far = 2.6; const q = ray.intersectObject(D.hit)[0]; if (q && q.distance < aimed) win = true; }
      if (win) { nearDoor = D; near = null; nearPoster = null; }
    }
    if (lab215.carrying && lab215.carrying.fit === 'free' && !nearDoor) { near = gear.spot; nearPoster = null; }
    if (!wall.perch && !nearDoor && !(near && near.kind === 'wall') && !(near && lab215.carrying == null && near.kind === 'pc' && !fp) && wall.any.ready) { near = wall.any; nearPoster = null; }
    if (wall.path.on && !(nearDoor && aimed === 0 && wall.path.at == null)) { near = wall.path.item; nearPoster = null; nearDoor = null; }        // chizayotganda E faqat nuqta qo'yadi; eshik esa devorga qaralmaganda ochiladi
    if (wall.perch) { near = wall.perch.s.it; nearDoor = null; nearPoster = null; }
    $('#cross').classList.toggle('on', !!near || !!nearDoor);
    const hint = $('#hint'); hint.classList.add('fpk');
    if (lab215.carrying && near && near !== gear.spot && !lab215.isRack(near.id) && !(near.kind === 'pc' && lab215.carrying.nic) && !(near.kind === 'wall' && (near.fits(lab215.carrying) || (/^(cam|lad)$/.test(near.sub) && lab215.carrying.fit === 'cam')))) near = null;
    const say = h => { if (hint._h !== h) { hint._h = h; hint.replaceChildren(cleanHtml(h)); } hint.classList.add('on'); tui && tui.set(h); };
    if (nearDoor && !modal()) say(`<kbd>E</kbd> ${nearDoor.to ? 'Eshikni yopish' : 'Eshikni ochish'}`);
    else if (near && !modal()) say(hintOf(near));
    else if (nearPoster && !$('#mod').classList.contains('on')) say(`<b>${nearPoster.label}</b> &nbsp; <kbd>E</kbd> Yaqindan ko'rish va o'qish`);
    else if (hoverItem && !fp) say(`Bosing — ${hintOf(hoverItem)}`);
    else { hint.classList.remove('on'); tui && tui.set(''); }
  }
  if ((unitT += dt) > 0.4) { unitT = 0; for (const u of units) u.refresh(); }
  if ((misT += dt) > 0.6) { misT = 0; mark(); $('#osClk').innerHTML = new Date().toTimeString().slice(0, 5) + '<br>' + new Date().toLocaleDateString('uz-UZ'); }
  if (OS.dirty) renderOS();
  updateMonitors(dt); gear.update(dt, curFloor); if (DW.wins.size && (winT += dt) > 0.8) { winT = 0; DW.refreshWins(); }
  if ((plT += dt) > 0.2) { plT = 0; for (const c of cables.values()) for (const e of c.ends) e.visible = e.position.distanceToSquared(camera.position) < 81; }        // bir santimetrli ulagich 9 metrdan ko'rinmaydi
  if ((lodT += dt) > 0.25) { lodT = 0; pcLod(camera.position, LITE ? 1.9 : 3); }
  shT += dt; if (zones.update(camera, P.position) || (shT > (fp ? (LITE ? 3 : 0.5) : LITE ? 0.16 : 0.08) && (spd > 0.05 || busy || !fp))) { shT = 0; renderer.shadowMap.needsUpdate = true; }        // soya faqat biror narsa qimirlaganda qayta chiziladi
  mp && mp(dt); inet.update(dt); if (!map3.isOpen) { hdmi.update(dt, curFloor); cctv.tick(dt); }
  if (!map3.isOpen && !document.querySelector('.cm-ov, .bd-ov')) renderer.render(scene, camera);        // xarita ochiq paytda videokarta faqat xarita uchun ishlaydi
}
// ---- qurilma oynasi: Fizik (modullar), Konfiguratsiya, CLI, Desktop, GUI, dasturlash — 2D laboratoriyadagi bilan bir xil (js/net/windows.js) ----
let winT = 0; const gwin = el('div', { id: 'gwin' }); document.body.append(gwin);
const WI = { router: 'router', switch: 'switch', hub: 'network', ap: 'wifi', server: 'server', ipphone: 'phone', sniffer: 'eye', mcu: 'chip', thing: 'chip', iot: 'home' };
const DW = createWindows({ net, toast, PCOL: { ARP: '#facc15', ICMP: '#22c55e', DHCP: '#a855f7', DNS: '#06b6d4', HTTP: '#3b82f6', TELNET: '#f97316', SSH: '#ea580c' }, icon: d => ic(d.cloud ? 'cloud' : WI[d.type] || 'pc', 20), host: () => gwin,
  opened: () => { gwin.classList.add('on'); if (document.pointerLockElement) document.exitPointerLock(); for (const k in keys) keys[k] = false; }, closed: () => { if (!DW.wins.size) { gwin.classList.remove('on'); canvas.focus(); } saveSoon(); mark(); }, cliOut: () => { OS.dirty = true; } });
function openWin(d) { for (const w of [...DW.wins.values()]) if (w.dev !== d) DW.closeWin(w); DW.openWin(d); const b = DW.wins.get(d).el; if (!b.dataset.c) { b.dataset.c = 1; b.style.left = Math.max(8, (innerWidth - b.offsetWidth) / 2) + 'px'; b.style.top = Math.max(8, (innerHeight - b.offsetHeight) / 2) + 'px'; } }
gwin.addEventListener('pointerdown', e => { if (e.target === gwin) for (const w of [...DW.wins.values()]) DW.closeWin(w); });
addEventListener('keydown', e => { if (e.key === 'Escape' && DW.wins.size) { e.preventDefault(); e.stopImmediatePropagation(); DW.closeWin([...DW.wins.values()].pop()); } }, true);
gear = setupGear({ scene, world, zones, net, items, units, lab: lab215, camera, held: () => lab215.held, P, isFP: () => fp, levels: bld.levels, walls: () => (wallBoxes ||= occ.fix.filter(b => b.kind === 'wall')), t,
  pick: it => addPick(it), unpick: it => { if (it.pickM) { it.pickM.removeFromParent(); pickMeshes.splice(pickMeshes.indexOf(it.pickM), 1); it.pickM = null; } if (near === it) near = null; }, act: (f, it) => actAt(f, it), reach: q => { handR = q; }, toast, openPorts: it => openPorts(it), dialog: it => portsDialog(it), openWin, closeWin: d => { const w = DW.wins.get(d); if (w) DW.closeWin(w); },
  unplugAll: d => { for (const l of net.links.filter(l => l.a.dev === d || l.b.dev === d)) unplug(l, true); }, save: () => saveSoon(), shadow: () => { renderer.shadowMap.needsUpdate = true; }, moving: () => spd > 0.2, busy: () => !!busy || !!using || modal(), placed: () => mark(),
  sound: k => k === 'place' ? (thump(130, 0.1, 0.3), noiseHit(0.05, 900, 1, 0.16)) : plugSound(k) });
occ.measure();
if (!net.extra.lesson) { LESSONS[0].setup(net); LS(); }
for (const l of net.links) drawLink(l); wall.count(); hdmi.sync();
if (!calm.matches) { camera.fov = 78; camera.updateProjectionMatrix(); }       // kirishda ko'rinish kengdan silliq yaqinlashadi
camera.position.set(-0.5, 2.2, 4.2); camT.copy(P.position).add(V(0, 1.45, 0));
mark(); holdUI();
loadBar(0.9); loadTxt('Tasvir tayyorlanmoqda…');
if (!localStorage.getItem('netlab.oxu.help') && !isTouch()) { $('#help').classList.add('on'); localStorage.setItem('netlab.oxu.help', '1'); }
setupHudFit();
// ---- telefon: ekrandagi boshqaruv (yurish, sakrash, ishlatish) va ixcham dars paneli ----
if (isTouch()) {
  document.body.classList.add('touch'); $('#misX').click();          // dars paneli yopiq: yuqoridagi yozuv bosilganda ochiladi
  tui = createTouchUI({ enabled: () => !using && !busy && !modal() && !ppOpen && !$('#os').classList.contains('on') && $('#mis').style.display === 'none' && !document.body.classList.contains('bgr-on') });
}
// ---- xona: do'st bilan bitta tarmoq laboratoriyasida (ikkala avatar xonada ko'rinadi, kabellar umumiy) ----
mountAuth();
{
  const remote = new RemotePlayers(scene, nick => loadHuman({ tint: tintOf(nick), thinCell: LITE ? 0.017 : 0.011 }), { ik: true, terrain: bld, view: q => { const L = levelOf(q.y + 0.05), k = zoneAt(q.x, q.z, L); if (k === 'S' ? !bld.stairG.visible : !zones.on(L, k)) return 0; return q.distanceToSquared(camera.position) > 30 ? 3 : 1; } }); let lastSig = '', sendPose = null;   // bu modelning yelka terisi qattiq: yelkani deyarli qo'zg'atmay, faqat tirsakdan buklaymiz; let lastSig = '', sendPose = null;
  const netState = () => ({ net: net.toJSON(), extra: net.extra }), sigOf = () => { const { boards: _b, task: _t, ...x } = net.extra; return JSON.stringify({ net: net.toJSON(), x }); };        // doska yozuvlari alohida xabar bilan yuradi
  const linkKey = l => [`${l.a.dev.name}|${l.a.name}`, `${l.b.dev.name}|${l.b.name}`].sort().join('~');
  function applyNet(st) {
    if (!st || !st.net) return;
    if (H) dropCable(true);
    if (wall.perch) wall.climbDown();
    lab215.sync((st.extra || {}).build); net.extra.wall = (st.extra || {}).wall || net.extra.wall; wall.load(); setTimeout(() => hdmi.sync(), 0);          // do'st o'rnatgan shkaf jihozlari — kabellardan oldin
    for (const o of st.net.devices) { const d = net.byName(o.name); if (!d || d.type !== 'pc') continue; const w = (nic(d) || {}).kind === 'wireless', W = /^W/.test(o.hostNic || ''); if (w !== W) { for (const l of [nic(d).link].filter(Boolean)) { const c = cables.get(l); if (c) { c.dispose(); cables.delete(l); } } installModule(d, W ? o.hostNic : 'PT-HOST-NM-1CFE', true); if (!W) delete d.hostNic; } }      // do'st kompyuterga Wi-Fi adapter qo'ygan yoki yechgan
    for (const o of st.net.devices) { const d = net.byName(o.name); if (!d || !Array.isArray(o.mods) && !(d.mods || []).length) continue; const a = o.mods || []; if (JSON.stringify(a) !== JSON.stringify(d.mods || [])) { const pw = d.power; d.power = false; while ((d.mods || []).length && !removeModule(d)); for (const m of a.slice(0, 16)) installModule(d, m, true); d.power = pw; } }      // do'st qo'ygan modullar
    syncNics();
    const want = new Map(st.net.links.map(l => [[l.a.join('|'), l.b.join('|')].sort().join('~'), l]));
    for (const l of [...net.links]) { const k = linkKey(l); if (!want.has(k)) { net.unlink(l); const c = cables.get(l); if (c) { c.dispose(); cables.delete(l); } } else want.delete(k); }
    for (const l of want.values()) { const A = net.byName(l.a[0]), B = net.byName(l.b[0]); if (!A || !B) continue; const pa = port(A, l.a[1]), pb = port(B, l.b[1]); if (pa && pb && !pa.link && !pb.link) net.connect(pa, pb, l.cable); }
    for (const o of st.net.devices) { const d = net.byName(o.name); if (d) { applyConfig(d, o); if (o.saved) d.saved = o.saved; } }
    net.extra = { ...(st.extra || {}), build: lab215.st, wall: wall.W }; boards.load((st.extra || {}).boards, !rooms.inRoom, (st.extra || {}).task); doorQuiet = true; doors.load(net.extra.doors, false); doorQuiet = false;
    for (const c of cables.values()) c.dispose(); cables.clear(); for (const l of net.links) drawLink(l); wall.count();
    for (const it of items) if (it.kind === 'pc') { it.mdirty = true; }
    net.emit('topo'); save(); renderLesson(); lastSig = sigOf();
  }
  const rooms = initRooms({
    lab: 'oxu', title: 'VR tarmoq laboratoriyasi', getState: netState, applyState: applyNet, onCtl: () => boards.refresh(), slim: st => { const { boards: _b, ...x } = st.extra || {}; return { ...st, extra: x }; },
    onEvent: (ev, p, from) => { if (ev === 'pose') remote.set(from, p); else if (ev === 'scr') hdmi.event(p, from); else if (boards.event(ev, p, from)) return; else if (ev === 'door') { const D = doors.list.find(d => d.id === p.id); if (D && [-1, 0, 1].includes(p.to)) { doorQuiet = true; doors.set(D, p.to); doorQuiet = false; net.extra.doors = doors.state(); } } },
    onPeers: list => { remote.prune(list.map(m => m.nick)); boards.refresh(); }, onLeave: () => { remote.clear(); boards.left(); },
    onJoin: () => { let h = 0; for (const ch of rooms.owner === auth.user.nick ? '' : auth.user.nick) h = (h * 31 + ch.charCodeAt(0)) >>> 0; if (h) { P.position.x += ((h % 5) - 2) * 0.4; P.position.z += (((h / 5 | 0) % 3) - 1) * 0.4; collide(P.position); } }
  });
  window.__rooms = rooms;
  sendPose = poseSender(rooms, () => {
    const ry = P.rotation.y, f = V(Math.sin(ry), 0, Math.cos(ry)), rt = V(-Math.cos(ry), 0, Math.sin(ry)), at = (fw, sd, y) => arr3(P.position.clone().addScaledVector(f, fw).addScaledVector(rt, sd).add(V(0, y, 0)));
    const o = { x: P.position.x, y: P.position.y, z: P.position.z, ry, sp: avatar.walk.speed, sit: avatar.sit, lean: avatar.lean, txt: '' };
    const bp = boards.pose(P.position); if (bp) Object.assign(o, bp);
    else if (using || (OS.it && $('#os').classList.contains('on'))) { o.txt = 'Kompyuterda ishlamoqda'; o.hr = at(0.36, 0.13, 0.82); o.hl = at(0.36, -0.13, 0.82); o.gr = 0.2; }
    else if (lab215.carrying) { o.txt = "Qurilmani olib ketmoqda"; o.hr = at(0.36, 0.21, 1.02); o.hl = at(0.36, -0.21, 1.02); o.gr = 0.9; }
    else if (H) { o.txt = 'Kabel ulamoqda'; o.hr = at(0.4, 0.16, 1.08); o.gr = 0.9; o.pr = 'cable'; o.col = H.cat === 'cat6' ? 0x2f6fdd : 0xe0a020; }
    else if (busy) o.txt = 'Ish bajarmoqda';
    return o;
  });
  setInterval(() => { if (!rooms.inRoom) return; const sg = sigOf(); if (sg !== lastSig) { lastSig = sg; rooms.notify(); } }, 600);
  peers = () => [...remote.map.values()].filter(r => r.holder.visible).map(r => ({ nick: r.nick, x: r.pos.x, y: r.pos.y, z: r.pos.z, ry: r.ry, sp: (r.sp || 0) * 2.4, sit: r.tgt.sit }));
  mp = dt => { remote.update(dt); sendPose(performance.now()); };
}
// birinchi kadr holati hisoblanadi (chizilmaydi), videokarta hamma narsani oladi, shundan keyingina oyna ochiladi
{ const rr = renderer.render; renderer.render = () => {}; try { step(0.016); } finally { renderer.render = rr; } try { await Promise.race([baked, new Promise(r => setTimeout(r, 5000))]); await warmUp(renderer, scene, camera, k => loadBar(0.9 + 0.1 * k), () => zones.showAll(levelOf(P.position.y + 0.05))); } catch (e) { console.warn('[lab] warm', e); } clock.getDelta(); }
performance.mark('oxu: tayyor'); $('#load').style.transition = 'opacity .5s'; $('#load').style.opacity = '0'; setTimeout(() => $('#load').remove(), 520);
// qish bezagi: xona ochilib, tinchigandan keyin (qish.js)
if (inSeason) setTimeout(() => import('./qish.js').then(m => m.mountQish({ scene, camera, renderer, bld, colliders: world.colliders, FH, lite: LITE })).then(q => { qish = q; window.__qish3d = q; }).catch(e => console.warn('[lab] qish', e)), 1500);
requestAnimationFrame(frame); zones.prune(); warmRest(renderer, scene, camera, () => spd < 0.05);
syncNics();
window.__oxu = { inet, hdmi, gear, DW, openWin, portsDialog, consoleChooser, anchorOf, live, boards, lessons, cctv, wall, cableManager, get climbing() { return climbing; }, get handR() { return handR; }, dropCable, unplug, get quality() { return { pr: renderer.getPixelRatio(), BASE_PR, BEST, qi, qAvg, still, fine, slowFine }; }, gps, map3, LESSONS, occ, get camD() { return camD; }, setDist(d) { dist = d; }, openWeb, radar, bonus, doors, zones, world, useDoor, get nearDoor() { return nearDoor; }, get spd() { return spd; }, view(y, p) { yaw = y; pitch = p; }, tp(x, y, z) { P.position.set(x, y, z); baseY = y; jumpY = 0; vy = 0; }, bld, findPath, routeTo, get floor() { return curFloor; }, lab215, startLesson, openPoster, openPorts, interact, makeCable, cableChooser, get near() { return near; }, hands, step, renderer, scene, net, items, units, P, avatar, OS, useComputer, closeComputer, takeCable, plugPort, plugWithHands, setApp, walkTo, goTo, get busy() { return busy; }, get using() { return using; }, cables, camera, get H() { return H; } };
