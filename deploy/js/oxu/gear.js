// Shkafga kirmaydigan qurilmalar: noutbuk, telefon, printer, modem, aqlli uy buyumlari va boshqalar. Do'kondan olinadi, qo'lda olib
// boriladi va stol, devor yoki shiftning qaralgan joyiga qo'yiladi. Ro'yxat net.extra.build.free da turadi (saqlanadi, xonada umumiy).
// ctx: { scene, world, zones, net, items, units, lab, camera, hands() → qo'ldagi 3D model, P, isFP(), levels, walls() → devor qutilari,
//        pick(it), unpick(it), clearGrids(), act(f, it), toast, openPorts(it), dialog(it), openWin(d), closeWin(d), unplugAll(d), save(), shadow(), sound(k), busy() }
import * as THREE from 'three';
import { FH, levelOf } from './building.js';
import { zoneAt } from './zones.js';
import { buildGear, gearSize, mountsOf } from './gear3d.js';
import { mountUnit } from './devices.js';
import { boxCol, boxH } from './tools.js';
import { drawMonitor } from './term.js';
import { isOn, nic, iotSet, installModule, devConfig, applyConfig } from '../net/engine.js';
import { IOT, iotToggle, iotActive } from '../net/iot.js';
import { hqCanvas, ANISO } from './quality.js';
import { drawLines } from './textfit.js';
import { bakeStatic } from './bake.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), num = v => typeof v === 'number' && Number.isFinite(v), REACH = 3.1;
// qurilmalar stoli: har amaliy xonada bittadan [qavat, x, z, burchak, eni]
const TABLES = [[0, -2.55, 3.96, Math.PI, 2.3], [-1, -0.52, 2.95, -Math.PI / 2, 2.0], [1, -0.52, 2.95, -Math.PI / 2, 2.0]], TH = 0.76, TD = 0.62;

function gearTable(w, text) {
  const g = new THREE.Group(), M = (c, m, r) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r }), top = M(0xe9ecef, 0.02, 0.5), edge = M(0x8a5a33, 0, 0.6), st = M(0x39424e, 0.6, 0.42), box = (a, b, c, x, y, z, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); };
  box(w, 0.026, TD, 0, TH - 0.013, 0, top); box(w, 0.027, 0.006, 0, TH - 0.0135, TD / 2 + 0.003, edge);
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) { for (const z of [-TD / 2 + 0.05, TD / 2 - 0.05]) box(0.04, TH - 0.026, 0.04, x, (TH - 0.026) / 2, z, st); box(0.03, 0.03, TD - 0.14, x, 0.12, 0, st); box(0.03, 0.05, TD - 0.14, x, TH - 0.052, 0, st); }
  box(w - 0.16, 0.05, 0.03, 0, TH - 0.052, TD / 2 - 0.05, st); box(w - 0.16, 0.05, 0.03, 0, TH - 0.052, -TD / 2 + 0.05, st); box(w - 0.16, 0.02, TD - 0.16, 0, 0.145, 0, st);
  const { c, g: x } = hqCanvas(1024, 96); x.fillStyle = '#1b2750'; x.fillRect(0, 0, 1024, 96); x.fillStyle = '#fff'; drawLines(x, 1024, 96, [[text, 50, 700, 'Archivo, Segoe UI, Arial']]);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.062), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); p.position.set(0, TH - 0.07, TD / 2 - 0.033); g.add(p);
  bakeStatic(g); return g;
}

export function setupGear(ctx) {
  const { net, items, units, lab, zones, camera, P } = ctx, st = lab.st, on = new Map(), ray = new THREE.Raycaster();
  for (const [L, x, z, ry, w] of TABLES) {
    const g = gearTable(w, ctx.t('Qurilmalar stoli')), side = Math.abs(Math.sin(ry)) > 0.5, hx = (side ? TD : w) / 2, hz = (side ? w : TD) / 2; g.position.set(x, L * FH, z); g.rotation.y = ry; zones.G[L][zoneAt(x, z, L)].add(g);
    ctx.world.colliders.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y0: L * FH - 1, y1: L * FH + 2.6 });
  }
  const parentAt = e => (zones.G[e.L] || {})[zoneAt(e.x, e.z, e.L)] || null;
  // saqlangan yoki xonadan kelgan yozuv: faqat to'g'ri shakldagilari olinadi
  const clean = a => { const seen = new Set(); return (Array.isArray(a) ? a : []).filter(e => { if (!e || !num(e.id) || typeof e.name !== 'string' || !/^[\w-]{1,24}$/.test(e.name) || seen.has(e.name)) return false; const p = lab.prod(e.pid); if (!p || p.fit !== 'free' || !mountsOf(p).includes(e.m) || ![-1, 0, 1].includes(e.L) || ![e.x, e.y, e.z, e.ry, e.sx, e.sz].every(num) || !parentAt(e)) return false; seen.add(e.name); return true; }).slice(0, 120); };

  // ---- modelni yig'ish ----
  function make(e, dev) {
    const p = lab.prod(e.pid); if (p.g !== 'box') return buildGear(p.g, e.m);
    const g = new THREE.Group(), u = mountUnit(g, dev, net, p.w, p.depth, boxCol(p)); u.group.position.set(0, u.h / 2, p.depth / 2); g.updateMatrixWorld(true);
    return { group: g, unit: u, box: new THREE.Box3(V(-p.w / 2, 0, -p.depth / 2), V(p.w / 2, u.h, p.depth / 2)), port: n => [u.portLocal(n).add(u.group.position), V(0, 0, 1)], update() { }, free() { g.removeFromParent(); g.traverse(o => o.geometry && o.geometry.dispose()); } };
  }
  const boxes = new Map(), sizeOf = (p, m) => { if (p.g !== 'box') return gearSize(p, m); if (!boxes.has(p.id)) { const h = boxH(p); boxes.set(p.id, new THREE.Box3(V(-p.w / 2, 0, -p.depth / 2), V(p.w / 2, h, p.depth / 2))); } return boxes.get(p.id); };
  function mount(e, isNew) {
    if (on.has(e.name)) return on.get(e.name); const p = lab.prod(e.pid); let dev = net.byName(e.name);
    if (dev && dev.sku !== p.sku) { net.remove(dev); dev = null; }
    if (!dev) { dev = net.add(p.type, 140 + (e.id % 12) * 70, 620 + ((e.id / 12 | 0) % 6) * 80, e.name, p.sku); if (isNew && e.cfg) restore(dev, e.cfg); dev.hostname = e.name; }
    const b = make(e, dev), G = parentAt(e); b.group.position.set(e.x, e.y, e.z); b.group.rotation.y = e.ry; b.group.userData.gear = e.name; G.add(b.group); b.group.updateMatrixWorld(true);
    const wb = b.box.clone().applyMatrix4(b.group.matrixWorld), c = wb.getCenter(V()), s = wb.getSize(V()), stand = V(e.sx, e.L * FH, e.sz), n = V(Math.sin(e.ry), 0, Math.cos(e.ry));
    const world = name => { const [q, d] = b.port(name); return [b.group.localToWorld(q.clone()), d.clone().transformDirection(b.group.matrixWorld)]; };
    const it = { id: 'g-' + e.name, kind: 'gear', dev, entry: e, prod: p, label: `${e.name} — ${p.name}`, level: e.L, stand, center: c, n, built: b, pickBox: { p: c, s: s.clone().addScalar(0.02).max(V(0.09, 0.09, 0.09)) }, wb,
      portWorld: name => world(name)[0], hint: held => hint(it, held), onInteract: (k, held) => use(it, k, held) };
    // Wi-Fi signali va yorliqlar uchun «unit» ko'rinishi
    it.unit = b.unit || { dev, group: b.group, h: s.y, refresh() { }, portWorld: it.portWorld }; units.push(it.unit); items.push(it); ctx.pick(it); on.set(e.name, it); ctx.shadow(); return it;
  }
  const restore = (d, c) => { try { for (const m of c.mods || []) installModule(d, m, true); if (c.hostNic) installModule(d, c.hostNic, true); applyConfig(d, c.cfg); } catch (x) { console.warn('gear', x); } };
  function drop(it, keepDev) {
    ctx.closeWin(it.dev); ctx.unplugAll(it.dev); ctx.unpick(it); items.splice(items.indexOf(it), 1); const u = units.indexOf(it.unit); if (u >= 0) units.splice(u, 1);
    it.built.free(); on.delete(it.entry.name); if (!keepDev) net.remove(it.dev); ctx.shadow();
  }

  // ---- ishlatish ----
  const acts = it => it.dev.iot && !IOT[it.dev.iot.kind].sensor;
  const hint = (it, held) => held ? `<b>${it.label}</b> &nbsp; <kbd>E</kbd> Kabel ulash` : `<b>${it.label}</b> &nbsp; <kbd>E</kbd> ${acts(it) ? (iotActive(it.dev.iot.kind, it.dev.iot.state) ? "O'chirish" : 'Yoqish') : 'Ishlatish'} &nbsp;|&nbsp; <kbd>C</kbd> Sozlash oynasi &nbsp;|&nbsp; <kbd>B</kbd> Portlar va olib ketish`;
  function use(it, key, held) {
    if (lab.carrying) return true;
    if (key === 'B') { ctx.dialog(it); return true; }
    if (key === 'E' && held) { ctx.openPorts(it); return true; }
    if (key === 'E' && acts(it)) {
      if (!isOn(it.dev)) { ctx.toast(`${it.dev.name} o'chiq: sozlash oynasidagi quvvat tugmasini bosing`, 'warn'); return true; }
      ctx.act(async ({ tween }) => { ctx.reach(it.center); await tween(0.35, () => { }); iotSet(it.dev, iotToggle(it.dev.iot.kind, { ...it.dev.iot.state })); ctx.sound('grab'); ctx.save(); await tween(0.25, () => { }); ctx.reach(null); }, null); return true;
    }
    ctx.openWin(it.dev); return true;
  }
  // olib ketish: sozlamalari qutida saqlanadi, boshqa joyga qo'yilganda qaytadi
  function take(it) {
    const d = it.dev, more = { name: it.entry.name, cfg: { mods: d.mods ? [...d.mods] : [], hostNic: d.hostNic, cfg: devConfig(d) } }, pid = it.entry.pid; st.free = st.free.filter(e => e !== it.entry); drop(it); net.emit('topo');
    ctx.toast(lab.give(pid, true, more) ? `${more.name} qo'lingizda: boshqa joyga qo'ying yoki Q bilan do'konga qaytaring` : `${more.name} do'kon stoliga qaytdi`, 'info', 3200); ctx.save();
  }

  // ---- qo'yiladigan joyni topish ----
  const ghost = new THREE.Group(), gm = new THREE.MeshBasicMaterial({ color: 0x34d27b, transparent: true, opacity: 0.3, depthWrite: false }), gl = new THREE.LineBasicMaterial({ color: 0x1fe08a }), gb = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), gm), ge = new THREE.LineSegments(new THREE.EdgesGeometry(gb.geometry), gl); ghost.add(gb, ge); ghost.visible = false; ghost.name = 'gearGhost'; ctx.scene.add(ghost);
  let spot = null, turn = 0, tick = 0, why = '';
  // nur: oddiy buyumlar uchburchaklari bo'yicha, juda mayda modellar (kompyuter, klaviatura: o'n minglab uchburchak) esa qutisi bo'yicha tekshiriladi
  const IM = new THREE.Matrix4(), IV = new THREE.Matrix4(), LR = new THREE.Ray(), hitP = V(), hits = [], HEAVY = 2500;
  const tris = g => (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3;
  function boxHit(m, w, far, best) {
    const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; LR.copy(ray.ray).applyMatrix4(IV.copy(w).invert()); if (b.containsPoint(LR.origin) || !LR.intersectBox(b, hitP)) return best;
    const q = hitP.clone(), p = q.clone().applyMatrix4(w), d = p.distanceTo(ray.ray.origin); if (d > far || (best && d >= best.distance)) return best;
    let k = 0, mn = 1e9; for (let a = 0; a < 3; a++) for (const [u, sg] of [[b.min, -1], [b.max, 1]]) { const e = Math.abs(q.getComponent(a) - u.getComponent(a)) / Math.max(1e-6, b.max.getComponent(a) - b.min.getComponent(a)); if (e < mn) { mn = e; k = a * 2 + (sg > 0 ? 1 : 0); } }
    return { distance: d, point: p, normal: V().setComponent(k >> 1, k & 1 ? 1 : -1).transformDirection(w), object: m };
  }
  function cast(o, d, far, L, all) {        // all: uzoqdagi (hozir yashirilgan) xonalar ham hisobga olinadi
    ray.set(o, d); ray.near = 0; ray.far = far; ray.camera = camera; let best = null;
    const walk = q => {
      if (!all && !q.visible) return;
      if (q.isMesh && !q.isSkinnedMesh && !(q.material && q.material.visible === false)) {
        if (tris(q.geometry) > HEAVY) { if (q.isInstancedMesh) for (let i = 0; i < q.count; i++) { q.getMatrixAt(i, IM); best = boxHit(q, IM.premultiply(q.matrixWorld), far, best); } else best = boxHit(q, q.matrixWorld, far, best); }
        else { hits.length = 0; q.raycast(ray, hits); for (const h of hits) if (h.face && (!best || h.distance < best.distance)) { const n = h.face.normal.clone(); if (q.isInstancedMesh) { q.getMatrixAt(h.instanceId, IM); n.transformDirection(IM); } best = { distance: h.distance, point: h.point, normal: n.transformDirection(q.matrixWorld), object: q }; } }
      }
      for (const c of q.children) walk(c);
    };
    walk(ctx.levels[L ?? levelOf(P.position.y + 0.05)]); if (best && best.normal.dot(d) > 0) best.normal.negate(); return best;
  }
  const nearWall = q => ctx.walls().some(w => q.x > w.x0 - 0.05 && q.x < w.x1 + 0.05 && q.y > w.y0 - 0.05 && q.y < w.y1 + 0.05 && q.z > w.z0 - 0.05 && q.z < w.z1 + 0.05);
  const clash = b => { for (const it of on.values()) if (it.wb.intersectsBox(b)) return true; return false; };
  function find(p) {
    const cq = camera.getWorldDirection(V()), o = camera.getWorldPosition(V()), fp = ctx.isFP(), ms = mountsOf(p), L = levelOf(P.position.y + 0.05), fy = L * FH, h = cast(o, cq, fp ? REACH : REACH + 3.4);
    if (!h || Math.hypot(h.point.x - P.position.x, h.point.z - P.position.z) > 2.4) return why = 'far', null;
    const n = h.normal, m = n.y > 0.85 ? 't' : n.y < -0.85 ? 'c' : Math.abs(n.y) < 0.25 ? 'w' : ''; if (!m || !ms.includes(m)) return why = 'kind', null;
    const q = h.point, step = Math.PI / 4, face = Math.atan2(P.position.x - q.x, P.position.z - q.z); let ry = m === 'w' ? Math.atan2(n.x, n.z) : Math.round(face / (Math.PI / 2)) * Math.PI / 2 + turn * step; ry = Math.atan2(Math.sin(ry), Math.cos(ry));
    if (m === 't' && (q.y - fy < 0.35 || q.y - fy > 1.9)) return why = q.y - fy < 0.35 ? 'floor' : 'high', null; if (m === 'c' && q.y - fy < 2.3) return why = 'kind', null; if (m === 'w' && (q.y - fy < 0.25 || q.y - fy > 2.5 || !nearWall(q))) return why = 'wall', null;
    // aynan qaralgan nuqta band yoki chetda bo'lsa, atrofidagi 20 sm ichidan bo'sh joy olinadi
    const R = new THREE.Quaternion().setFromAxisAngle(UP, ry), A = m === 'w' ? V(1, 0, 0).applyQuaternion(R) : V(Math.sin(face), 0, Math.cos(face)), B = m === 'w' ? UP : V(-A.z, 0, A.x); let first = '';
    for (const [a, d] of TRY) { const r = fits(p, m, q.clone().addScaledVector(A, a).addScaledVector(B, d), ry, R, L, n); if (r) { why = ''; return r; } first ||= why; }
    return why = first, null;
  }
  const TRY = [[0, 0], [0.07, 0], [0, 0.08], [0, -0.08], [-0.07, 0], [0.14, 0], [0, 0.16], [0, -0.16], [0.1, 0.12], [0.1, -0.12], [0.2, 0], [-0.14, 0]];
  function fits(p, m, pos, ry, R, L, n) {
    const b = sizeOf(p, m), c = b.getCenter(V()), s = b.getSize(V());
    const e = { L, x: pos.x, y: pos.y, z: pos.z, ry, m }; if (!parentAt(e) || !zones.on(L, zoneAt(e.x, e.z, L))) return why = 'kind', null;
    const wb = b.clone().applyMatrix4(new THREE.Matrix4().compose(pos, R, V(1, 1, 1))); if (clash(wb)) return why = 'busy', null;
    // tayanch: jihoz ostidagi (orqasidagi) yuza tekis va bo'shmi
    const up = m === 'w' ? n : m === 't' ? UP : UP.clone().negate(), lift = m === 't' ? s.y + 0.03 : 0.1, k = 0.42, pts = m === 'w' ? [[0, 0], [-k, -k], [k, -k], [-k, k], [k, k]].map(([a, d]) => V(c.x + a * s.x, c.y + d * s.y, 0)) : [[0, 0], [-k, -k], [k, -k], [-k, k], [k, k], [0, k], [0, -k]].map(([a, d]) => V(c.x + a * s.x, 0, c.z + d * s.z));
    for (const v of pts) { const w = v.applyQuaternion(R).add(pos).addScaledVector(up, lift), r = cast(w, up.clone().negate(), lift + 0.06); if (!r) return why = 'edge', null; if (Math.abs(r.distance - lift) > 0.03) return why = r.distance < lift ? 'busy' : 'edge', null; }
    why = ''; return { e, b, R, pos, c, s };
  }
  const WHY = { far: 'Yaqinroq boring va joyga qarang', floor: "Polga qo'yilmaydi: stol yoki tokchaga qarang", high: 'Bu joy juda baland', wall: "Devorning bo'sh joyiga qarang", busy: 'Bu joy band', edge: "Chetga yaqin: o'rtaroqqa qarang" };
  const PLACE = { t: 'stolga', w: 'devorga', c: 'shiftga' };
  const pseudo = { id: 'gearSpot', kind: 'gearspot', stand: V(), center: V(), level: 0, label: '', hint: () => { const p = lab.carrying; if (!p) return ''; const tail = " &nbsp;|&nbsp; <kbd>Q</kbd> Do'konga qaytarish"; return spot ? `<b>${p.name}</b> &nbsp; <kbd>E</kbd> Shu yerga qo'yish${spot.e.m === 'w' ? '' : ' &nbsp;|&nbsp; <kbd>B</kbd> Burish'}${tail}` : `<b>${p.name}</b> &nbsp; ${WHY[why] || `Qo'yiladigan joy: ${lab.putOf(p)}`}${tail}`; },
    onInteract(key) { if (key === 'B') { turn = (turn + 1) % 8; tick = 1; } else if (key === 'E') { if (spot) place(); else ctx.toast(WHY[why] || `Qo'yiladigan joy: ${lab.putOf(lab.carrying)}`, 'info', 2400); } return true; } };
  function place() {
    const inv = lab.carry, p = lab.carrying, S = spot; if (!inv || !S || p.fit !== 'free' || ctx.busy()) return;
    const from = ctx.held() ? ctx.held().position.clone() : S.pos.clone(), q0 = ctx.held() ? ctx.held().quaternion.clone() : S.R.clone(); let name = inv.name; if (!name || net.byName(name)) { let n = 1; do { name = p.pre + n++; } while (net.byName(name) || on.has(name)); }
    const e = { id: ++st.seq, pid: p.id, name, ...S.e, sx: P.position.x, sz: P.position.z }; for (const k of ['x', 'y', 'z', 'ry', 'sx', 'sz']) e[k] = +e[k].toFixed(4);
    ctx.act(async ({ tween, ease }) => {
      lab.consume(); ghost.visible = false; spot = null; const it = mount(inv.cfg ? { ...e, cfg: inv.cfg } : e, true); it.entry = e; (st.free ||= []).push(e); const g = it.built.group, end = g.position.clone(), qe = g.quaternion.clone(), c = S.c.clone(), par = g.parent, a = V(), qa = new THREE.Quaternion();
      await tween(0.55, k => { const t = ease(k); qa.slerpQuaternions(q0, qe, t); a.copy(c).applyQuaternion(qa).negate().add(from); g.position.lerpVectors(par.worldToLocal(a), end, t); g.quaternion.copy(qa); }); g.position.copy(end); g.quaternion.copy(qe); g.updateMatrixWorld(true);
      ctx.sound('place'); ctx.shadow(); net.emit('topo'); ctx.save(); ctx.placed(it); ctx.toast(`${name} ${PLACE[e.m]} qo'yildi`, 'ok', 2600);
    }, null);
  }

  // ---- har kadrda ----
  let T = 0, wake = 0; const clock = () => new Date().toTimeString().slice(0, 5);
  function update(dt, floor) {
    T += dt; const p = lab.carrying, act = p && p.fit === 'free' && !ctx.busy() && !lab.modal;
    if (act) {
      if ((tick += dt) > 0.1) { tick = 0; spot = find(p); if (spot) { gb.scale.copy(spot.s).addScalar(0.004); ge.scale.copy(gb.scale); gb.position.copy(spot.c); ge.position.copy(spot.c); ghost.position.copy(spot.pos); ghost.quaternion.copy(spot.R); } } ghost.visible = !!spot;
      pseudo.stand.copy(P.position); pseudo.center.copy(spot ? spot.pos : P.position); pseudo.level = levelOf(P.position.y);
    } else { ghost.visible = false; spot = null; }
    let draw = 1; wake += dt;
    for (const it of on.values()) {
      if (it.level !== floor || !zones.on(it.level, zoneAt(it.entry.x, it.entry.z, it.level))) continue; it.built.update(it.dev, T, dt);
      const d = it.dev, s = it.built.screen; if (s && draw) { const o = isOn(d), i = nic(d) || {}, key = [o, (d.cmdLog || '').length, i.ip, clock()].join('|'); if (key !== it.skey) { it.skey = key; draw = 0; drawMonitor(s.canvas, { on: o, clock: clock(), win: { kind: 'cmd', title: 'Command Prompt', text: (d.cmdLog || '\nMicrosoft Windows [Version 10.0]\n') + `\n   IPv4 Address. . . : ${i.ip || '0.0.0.0'}\n   Subnet Mask . . . : ${i.mask || '0.0.0.0'}\n\nC:\\>` } }); s.tex.needsUpdate = true; } }
      // harakat datchigi oldidan o'tgan odamni haqiqatan sezadi
      if (d.iot && d.iot.kind === 'motion' && wake > 0.4) { const q = P.position, hit = ctx.moving() && Math.hypot(q.x - it.entry.x, q.z - it.entry.z) < 3; it.hot = hit ? 5 : Math.max(0, (it.hot || 0) - wake); const want = isOn(d) && it.hot > 0; if (!!d.iot.state.on !== want && (want || it.auto)) { it.auto = want; iotSet(d, { on: want }); } }
    }
    if (wake > 0.4) wake = 0;
  }
  function anchor(p) { const it = on.get(p.dev.name); if (!it || it.dev !== p.dev) return null; const [q, d] = it.built.port(p.name); return { pos: it.built.group.localToWorld(q.clone()), n: d.clone().transformDirection(it.built.group.matrixWorld), item: it }; }
  // ---- kabel yo'li: stolda yuza bo'ylab, chetidan pastga; devorda va shiftda yuzaga yopishib ----
  const DOWN = V(0, -1, 0), DUST = 0.008, W3 = (it, x, y, z) => it.built.group.localToWorld(V(x, y, z));
  const support = (it, x, z) => { const h = cast(W3(it, x, 0.06, z), DOWN, 0.09, it.level, true); return !!h; };
  // stol cheti qurilma markazidan qancha narida: orqa tomon devorga taqalgan bo'lsa, old tomondan tushiriladi
  function edgeOf(it) {
    if (it.edge) return it.edge; const b = it.built.box; let r = null;
    for (const s of [-1, 1]) { let z = s < 0 ? b.min.z : b.max.z, k = 0; for (; k < 32 && support(it, 0, z); k++) z += s * 0.04; if (k >= 32) continue; for (let j = 0; j < 4; j++) { const m = z - s * 0.01; if (!support(it, 0, m)) z = m; else break; } const o = W3(it, 0, -0.05, z), d = V(0, 0, s).transformDirection(it.built.group.matrixWorld); if (cast(o, d, 0.045, it.level, true)) continue; r = { s, z }; break; }
    return it.edge = r || { s: 1, z: b.max.z + 0.05 };
  }
  function top(it, q, d, s) {             // portdan chiqib, stol yuzasida s tomonga (orqa/old) burilguncha: mahalliy nuqtalar
    const b = it.built.box, p = [q.clone()], back = s < 0 ? b.min.z - 0.045 : b.max.z + 0.045;
    if (d.y > 0.5) { p.push(V(q.x, q.y + 0.035, q.z), V(q.x, Math.max(0.03, q.y * 0.6 + 0.02), back + s * -0.012), V(q.x, DUST, back + s * 0.02)); return p; }
    p.push(q.clone().addScaledVector(d, 0.05)); const o = q.clone().addScaledVector(d, 0.1); o.y = DUST; p.push(o); if (d.z * s > 0.5) return p;
    if (Math.abs(d.x) > 0.5) { p.push(V(o.x, DUST, back)); return p; } const x = q.x > (b.min.x + b.max.x) / 2 ? b.max.x + 0.04 : b.min.x - 0.04; p.push(V(x, DUST, o.z), V(x, DUST, back)); return p;
  }
  const local = A => { const g = A.item.built.group; return [g.worldToLocal(A.pos.clone()), A.n.clone().applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()).invert())]; };
  function lead(A) {
    const it = A.item, fy = it.level * FH + 0.012, [q, d] = local(A), g = it.built.group, m = it.entry.m, w = p => g.localToWorld(p.clone()), foot = p => p.clone().setY(fy);
    if (m === 't') { const e = edgeOf(it), p = top(it, q, d, e.s), x = p[p.length - 1].x, out = p.map(w); out.push(W3(it, x, DUST + 0.004, e.z + e.s * 0.006), W3(it, x, -0.06, e.z + e.s * 0.028)); out.push(foot(W3(it, x, 0, e.z + e.s * 0.03))); return out; }
    const a = q.clone().addScaledVector(d, 0.045);
    if (m === 'w') { a.z = Math.max(a.z, 0.036); const x = a.x, y = Math.min(a.y - 0.03, it.built.box.min.y - 0.05), b = W3(it, x, y, 0.036); return [A.pos.clone(), w(a), b, b.clone().setY(fy + 0.08), foot(W3(it, x, 0, 0.05))]; }
    // shift: eng yaqin yaxlit devorgacha shift bo'ylab, so'ng devordan pastga
    a.y = Math.min(a.y, -0.022); const o = w(a), cy = g.getWorldPosition(V()).y - 0.022; let best = null;
    for (const k of ctx.walls()) { if (k.y0 > fy + 0.3 || k.y1 < cy - 0.3 || k.y0 > cy || k.y1 < fy) continue; for (const [ax, lo, hi, u0, u1] of [['x', k.x0, k.x1, k.z0, k.z1], ['z', k.z0, k.z1, k.x0, k.x1]]) { const u = ax === 'x' ? o.z : o.x, v = o[ax]; if (u < u0 + 0.05 || u > u1 - 0.05) continue; const t = v < lo ? lo - v : v > hi ? hi - v : 0; if (t && (!best || Math.abs(t) < Math.abs(best.t))) best = { ax, t }; } }
    if (!best || Math.abs(best.t) > 9) return [A.pos.clone(), o, foot(o)]; const s = Math.sign(best.t), e = o.clone().setY(cy); e[best.ax] += best.t - s * 0.036; const f = foot(e); f[best.ax] -= s * 0.04; return [A.pos.clone(), o, o.clone().setY(cy), e, e.clone().setY(fy + 0.08), f];
  }
  // ikkalasi bitta stolda: kabel polga tushmaydi, qurilmalar orqasidan yuza bo'ylab yotadi
  function direct(A, B) {
    const a = A.item, b = B.item; if (!a || !b || a === b || a.kind !== 'gear' || b.kind !== 'gear' || a.entry.m !== 't' || b.entry.m !== 't' || a.level !== b.level || Math.abs(a.entry.y - b.entry.y) > 0.03 || Math.hypot(a.entry.x - b.entry.x, a.entry.z - b.entry.z) > 2.6) return null;
    const g = a.built.group, loc = p => g.worldToLocal(p.clone()), [qa, da] = local(A), [qb, db] = local(B), pa = top(a, qa, da, -1).map(p => g.localToWorld(p)), same = Math.cos(a.entry.ry - b.entry.ry) > -0.5, pb = top(b, qb, db, same ? -1 : 1).map(p => b.built.group.localToWorld(p));
    const xa = loc(pa[pa.length - 1]).x, xb = loc(pb[pb.length - 1]).x, x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), ea = edgeOf(a), lim = ea.s < 0 ? ea.z + 0.02 : a.built.box.min.z - 0.12; let z = 0;
    for (const it of on.values()) { if (it.level !== a.level || Math.abs(it.entry.y - a.entry.y) > 0.03) continue; const w = it.wb.clone().applyMatrix4(new THREE.Matrix4().copy(g.matrixWorld).invert()); if (w.max.x < x0 - 0.02 || w.min.x > x1 + 0.02 || w.min.z < -1.2) continue; z = Math.min(z, w.min.z - 0.045); }
    z = Math.max(z, lim); for (const k of [0, 0.25, 0.5, 0.75, 1]) if (!support(a, xa + (xb - xa) * k, z)) return null;
    return [...pa, W3(a, xa, DUST, z), W3(a, (xa + xb) / 2, DUST, z), W3(a, xb, DUST, z), ...pb.reverse()];
  }
  // xonadagi do'st qo'ygan, ko'chirgan yoki olib ketgan qurilmalar
  function sync(a) {
    const next = clean(a), sig = e => [e.name, e.pid, e.x, e.y, e.z, e.ry, e.m, e.L].join('|'), want = new Map(next.map(e => [e.name, e]));
    for (const it of [...on.values()]) { const w = want.get(it.entry.name); if (!w || sig(w) !== sig(it.entry)) drop(it); else it.entry = w; } for (const e of next) mount(e); return next;
  }
  const reset = () => { for (const it of [...on.values()]) drop(it); };
  st.free = clean(st.free); for (const e of st.free) mount(e);
  lab.setFree({ sync, reset });
  return { update, anchor, lead, direct, take, place, on, spot: pseudo, get aim() { return spot; }, get why() { return why; }, find, tables: TABLES };
}
