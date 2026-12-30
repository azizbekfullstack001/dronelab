// Devordagi jihozlar: RJ45 rozetkalar, IP kameralar, narvon, kabel-kanal va uzun kabel uchun kuchaytirgich.
// Rozetka — passiv liniya: har porti devor ichidagi doimiy kabel bilan 215-xonadagi PP215 patch-panelning shu nomli portiga ulangan (js/net/engine.js, passPeer).
// Holat net.extra.wall da: { items: [{ id: joy, pid, name, s, ad, aim, zoom }], lad: [joy | 'home' | 'hand'], seq }.
import * as THREE from 'three';
import { FH, CEIL, backDoors, levelOf } from './building.js';
import { zoneAt } from './zones.js';
import { bakeStatic } from './bake.js';
import { outletMesh, emptyBox, cameraMesh, camBase, boosterMesh, ladderMesh, EXT_PORT, OUT_PORT, LADDER, rung } from './wallart.js';
import { nic, isOn, poeFeed, passPeer, port as portOf, shortIf } from '../net/engine.js';
import { openCamMount } from './cammount3d.js';
import { createWallPath } from './wallpath.js';
import { el, toast } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { svg as svgIc } from './icons.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const LM = 2;                 // o'quv masshtabi: xonadagi 1 m — haqiqiy binodagi 2 m (chegaralarni kichik binoda ham sinash uchun)
const TY = 3.06;                     // kabel-kanal yo'lagi: poldan balandligi
const ACE = "Kabel-kanal";
// [id, xona, qavat, x, z, normal x, z, liniya] — rozetka o'rinlari; birinchisi har xonada tayyor o'rnatilgan
const CLASS = (r, L) => [[`${r}-1`, r, L, -0.1, 0.3, -1, 0], [`${r}-3`, r, L, -5.1, 4.4, 0, -1], [`${r}-5`, r, L, -5.1, -4.4, 0, 1]], DEPT = (r, L) => [[`${r}-1`, r, L, 0.1, 0.6, 1, 0], [`${r}-3`, r, L, 5.1, 4.4, 0, -1]];
export const OUTS = [...CLASS('114', -1), ...DEPT('115', -1), ['214-1', '214', 0, -0.1, 0.6, -1, 0], ['214-3', '214', 0, -5.1, 4.4, 0, -1], ['214-5', '214', 0, -4.2, -4.4, 0, 1], ['215-1', '215', 0, 3.1, 0.3, 1, 0], ['215-3', '215', 0, 3.1, 2.1, 1, 0], ['216-1', '216', 0, 0.1, 0.3, 1, 0], ['216-3', '216', 0, 2.9, 3.3, -1, 0], ...CLASS('314', 1), ...DEPT('315', 1), ['Y1-1', 'Y1', -1, -11.9, -5.7, 1, 0], ['Y2-1', 'Y2', 0, -11.9, -5.7, 1, 0], ['Y3-1', 'Y3', 1, -11.9, -5.7, 1, 0]];
// kamera o'rinlari: [id, yorliq, qavat, x, z, normal x, z, qaraydigan nuqta x, z, pol balandligi (zinapoya maydonchasi)]
export const CAMS = [
  ['c114a', '114-xona, eshik tomoni', -1, -0.1, -3.6, -1, 0, -7, 0.5], ['c114b', '114-xona, deraza tomoni', -1, -0.1, 3.6, -1, 0, -7, -0.5], ['c115', '115-xona', -1, 0.1, 3.6, 1, 0, 6, -0.5],
  ['c214a', '214-xona, eshik tomoni', 0, -0.1, -3.6, -1, 0, -7, 0.5], ['c214b', '214-xona, deraza tomoni', 0, -0.1, 3.6, -1, 0, -7, -0.5], ['c215', '215-xona, eshik tomoni', 0, 3.1, 2.7, 1, 0, 7.4, 0], ['c216', '216-xona', 0, 0.1, 3.3, 1, 0, 2, -1.5],
  ['c314a', '314-xona, eshik tomoni', 1, -0.1, -3.6, -1, 0, -7, 0.5], ['c314b', '314-xona, deraza tomoni', 1, -0.1, 3.6, -1, 0, -7, -0.5], ['c315', '315-xona', 1, 0.1, 3.6, 1, 0, 6, -0.5],
  ...[-1, 0, 1].flatMap(L => [[`h${L + 2}a`, `${L + 2}-qavat yo'lagi, chap tomoni`, L, -11, -4.7, 0, -1, -4, -6.4], [`h${L + 2}b`, `${L + 2}-qavat yo'lagi, zinapoya tomoni`, L, 7.2, -4.7, 0, -1, 0, -6.4]]),
  ['z1', '1–2-qavat zinapoyasi', -1, 9.65, -1.7, 0, -1, 11.6, -5.2, -1.8], ['z2', '2–3-qavat zinapoyasi', 0, 9.65, -1.7, 0, -1, 11.6, -5.2, 1.8],
  ['c215f', "215-xona, yig'ish stoli ustida", 0, 8.75, -4.5, 0, 1, 5.4, 1.6]
];
const CAM_H = 2.74, STAND = 1.5;     // kamera balandligi; narvonga chiqish joyining devordan uzoqligi

const CSS = `
.wz { position: relative; margin: 4px 0 14px; border-radius: 12px; overflow: hidden; background: #dfe3ea radial-gradient(#ced4de 1px, transparent 1.4px) 0 0 / 13px 11px; } .wz > svg { display: block; width: 100%; height: auto; max-height: 46vh; }
.wz .bld-hole { width: 52px; height: 52px; margin: -26px 0 0 -26px; background: rgba(245,183,31,.45); font: 800 17px Archivo, system-ui; color: #16224a; } .wz .bld-hole:disabled { background: none; color: transparent; }
.wz-prog { display: flex; gap: 10px; margin-bottom: 14px; } .wz-prog div { flex: 1; border-top: 4px solid #d0d8ec; padding-top: 7px; font: 600 13px Archivo, system-ui; color: #55618a; } .wz-prog .ok { border-color: #2f9e6a; } .wz-prog .cur { border-color: #f5b71f; color: #16224a; }
.wz-say { margin: 0 0 12px; font-size: 16px; font-weight: 700; }
.wz-mod { display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; max-width: 560px; margin: 0 0 18px; padding: 14px 12px 8px; border-radius: 12px; background: #dfe4ec; } .wz-mod span { display: grid; justify-items: center; gap: 6px; } .wz-mod i { width: 100%; height: 46px; border-radius: 6px; opacity: .22; border: 1px solid #8e98a7; box-sizing: border-box; } .wz-mod .in i { opacity: 1; } .wz-mod .now i { opacity: .5; outline: 3px solid #f5b71f; outline-offset: 2px; } .wz-mod b { font: 700 14px Archivo, system-ui; }
.wz-pile { display: grid; grid-template-columns: repeat(auto-fill, minmax(158px, 1fr)); gap: 8px; max-width: 700px; margin-bottom: 14px; } .wz-pile button { display: flex; align-items: center; gap: 11px; min-height: 48px; padding: 6px 12px; border: 1px solid #c9d2e4; border-radius: 10px; background: #fff; color: #16224a; font: 650 14.5px Archivo, system-ui; text-align: left; cursor: pointer; } .wz-pile button:hover { border-color: #4096ff; } .wz-pile i { flex: none; width: 34px; height: 12px; border-radius: 6px; border: 1px solid #8e98a7; } .wz-pile.bad { animation: wz-sh .32s; } @keyframes wz-sh { 25% { translate: -7px 0; } 75% { translate: 7px 0; } } .wz-no { margin: 0 0 12px; color: #a32a20; font-weight: 600; }
.wz-tst { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-bottom: 16px; } .wz-tst > div { padding: 14px; border-radius: 12px; background: #1b2750; color: #fff; } .wz-tst b { display: block; margin-bottom: 10px; font: 650 14.5px Archivo, system-ui; } .wz-tst span { display: flex; gap: 6px; } .wz-tst i { display: grid; place-items: center; flex: 1; height: 30px; border-radius: 7px; background: #33427a; color: #a9b7e2; font: 700 13px Archivo, system-ui; font-style: normal; } .wz-tst i.on { background: #2fe08a; color: #06270f; }
.wl { display: grid; gap: 10px; } .wl-r { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: 1px solid #d5dcec; border-radius: 10px; } .wl-r > div { flex: 1; min-width: 0; } .wl-r b { display: block; font-size: 15px; } .wl-r small { color: #55618a; font-size: 13px; line-height: 1.45; } .wl-r i { flex: none; width: 12px; height: 12px; border-radius: 50%; background: #aab4c8; } .wl-r i.g { background: #1fa35c; } .wl-r i.r { background: #d63b30; }
`;

export function setupWall(ctx) {
  const { scene, world, net, items, bld, lab } = ctx, st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  if (!net.extra.wall || !Array.isArray(net.extra.wall.items)) net.extra.wall = { items: [], lad: [], seq: 0 };
  let W = net.extra.wall; const sp = new Map(), prod = lab.prod;
  const parentOf = s => s.fy != null && s.mid ? bld.stairG : bld.levels[s.L];

  // ---- devor yuzasi: nuqta aynan yuzaga (panel ustiga ham) tushishi uchun nur bilan o'lchanadi ----
  scene.updateMatrixWorld(true); const ray = new THREE.Raycaster(), shell = [];
  for (const r of [bld.levels[-1], bld.levels[0], bld.levels[1], bld.stairG, ...world.wallList]) r.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.material && o.material.visible !== false && !o.material.transparent) shell.push(o); });
  const face = (p, n) => { ray.set(p.clone().addScaledVector(n, 0.5), n.clone().negate()); ray.far = 0.75; const h = ray.intersectObjects(shell, false)[0]; return h && h.distance > 0.3 ? h.point.addScaledVector(n, 0.0006) : p; };

  const spot = (o) => {
    const n = V(o.nx, 0, o.nz), g = new THREE.Group(), s = { ...o, n, g, ry: Math.atan2(o.nx, o.nz) }; s.p = face(V(o.x, o.y, o.z), n); g.position.copy(s.p); g.rotation.y = s.ry; g.userData.at = 1; g.name = 'wall-' + o.id; parentOf(s).add(g); sp.set(o.id, s);
    const it = s.it = { id: 'w-' + o.id, kind: 'wall', sub: o.sub, level: o.L, mid: o.mid, label: o.label, n, stand: V(s.p.x + n.x * o.out, o.fy, s.p.z + n.z * o.out), center: s.p.clone(), devs: [], dev: null, spot: s, ports: () => it.dev ? [...it.dev.ifaces.values()] : [], fits: p => !s.w && p.fit === o.sub, on: () => o.on(s), hint: held => o.hint(s, held), onInteract: (k, held) => { o.act(s, k, held); return true; } }; items.push(it); return s;
  };
  // ================= rozetkalar =================
  const T2 = r => /^Y/.test(r) ? `${r[1]}-qavat yo'lagi` : `${r}-xona`;
  for (const [id, room, L, x, z, nx, nz] of OUTS) spot({ id, sub: 'out', room, L, x, z, nx, nz, y: L * FH + 0.4, fy: L * FH, out: 0.78, label: `${T2(room)} rozetkasi`,
    on: s => !!s.w || !!(lab.carrying && lab.carrying.fit === 'out'),
    hint: (s, held) => s.w ? `<b>${s.w.name}</b> · ${line(s, 0)}, ${line(s, 1)} &nbsp; <kbd>E</kbd> ${held ? 'Kabel ulash' : 'Portlar'} &nbsp;|&nbsp; <kbd>B</kbd> Liniyani tekshirish` : `<b>Bo'sh quti</b> · ${T2(room)} &nbsp; <kbd>E</kbd> Rozetkani o'rnatish &nbsp;|&nbsp; <kbd>Q</kbd> Stolga qaytarish`,
    act: (s, k, held) => { if (!s.w) { if (k === 'E') mountOut(s); return; } if (k === 'B' || k === 'C') return outInfo(s); ctx.openPorts(s.it); } });
  const line = (s, i) => { const [r, n] = s.id.split('-'); return `${r}-${+n + i}`; };
  // ================= kameralar =================
  for (const [id, label, L, x, z, nx, nz, tx, tz, fy] of CAMS) { const mid = fy != null, f = mid ? fy : L * FH; spot({ id, sub: 'cam', L, x, z, nx, nz, y: f + CAM_H, fy: f, mid, out: STAND, label, tx, tz, fixed: id === 'c215f',
    on: s => !!s.w || !!(lab.carrying && lab.carrying.fit === 'cam') || inHand() >= 0 || ladAt(s) >= 0,
    hint: (s, held) => camHint(s, held), act: (s, k, held) => camAct(s, k, held) }); }

  // istalgan devordagi kamera joyi: montajchi o'zi belgilaydi. w: { id, at: [qavat, x, y, z, normal x, z] }
  const ROOM = (L, k) => k === 'H' ? `${L + 2}-qavat yo'lagi` : k === 'A' ? `${L + 2}14-xona` : k === 'M' ? '216-xona' : `${L + 2}15-xona`;
  const okAt = a => Array.isArray(a) && a.length === 6 && a.every(v => typeof v === 'number' && Number.isFinite(v)) && [-1, 0, 1].includes(a[0]) && Math.abs(Math.abs(a[4]) + Math.abs(a[5]) - 1) < 1e-6 && Math.abs(a[2] - a[0] * FH - CAM_H) < 0.05 && near(RECT(zoneAt(a[1] + a[4] * 0.3, a[3] + a[5] * 0.3, a[0]), a[0]), { x: a[1], z: a[3] }).d < 0.2;
  function camAny(w) {
    if (sp.has(w.id)) return sp.get(w.id); const [L, x, y, z, nx, nz] = w.at;
    const s = spot({ id: w.id, sub: 'cam', any: 1, at: w.at, L, x, z, nx, nz, y, fy: L * FH, out: STAND, label: `${ROOM(L, zoneAt(x + nx * 0.3, z + nz * 0.3, L))} devori`, tx: x + nx * 5, tz: z + nz * 5, on: s => !!s.w || !!(lab.carrying && lab.carrying.fit === 'cam') || inHand() >= 0 || ladAt(s) >= 0, hint: (s, held) => camHint(s, held), act: (s, k, held) => camAct(s, k, held) }); return s;
  }
  const mine = new Set(), begun = s => !!s.m && (s.m.k > 0 || (s.m.c || []).length > 0);      // mine — shu odam belgilagan, hali bo'sh joylar
  function unmark(s) { W.marks = (W.marks || []).filter(m => m.id !== s.id); mine.delete(s.id); dropSpot(s); }

  // ================= qurilmalar bilan bog'lash =================
  const dev = w => net.byName(w.name);
  function ensure(w, s) {
    const p = prod(w.pid); let d = dev(w); if (!d) { d = net.add(p.type, 300, -160, w.name, p.sku); d.hostname = w.name; }
    if (s.sub === 'out') d.ex.line = s.id; if (w.ad) d.adapter = true; return d;
  }
  function draw(s) {
    s.g.clear(); s.cam = s.led = null; const w = s.w, d = w && ensure(w, s); s.it.dev = d || null; s.it.devs = w ? [w.name] : []; s.it.label = w ? `${w.name}, ${s.label}` : s.label;
    if (s.sub === 'out') { const m = w ? outletMesh([line(s, 0), line(s, 1)]) : emptyBox(); s.g.add(m); bakeStatic(m); }
    else if (s.sub === 'cam') { const b = camBase(); s.g.add(b); bakeStatic(b); if (w) { s.cam = cameraMesh(prod(w.pid).cam); s.cam.group.position.z = 0.0185; s.g.add(s.cam.group); aim(s); } }
    else { const m = boosterMesh(prod(w.pid).sku); s.g.add(m.group); s.led = m.led; }
  }
  const camOf = d => [...sp.values()].find(s => s.sub === 'cam' && s.w && s.w.name === d.name);
  const defAim = s => { const dx = s.tx - s.p.x, dz = s.tz - s.p.z, a = Math.atan2(dx, dz) - s.ry; return [Math.atan2(Math.sin(a), Math.cos(a)), -Math.atan2(s.mid ? 2.6 : 1.75, Math.hypot(dx, dz))]; };
  function aim(s) { const [y, p] = s.w.aim || (s.w.aim = defAim(s).map(v => +v.toFixed(3))); s.cam && s.cam.aim(y, p); }

  // ---- kuchaytirgichlar: kabel o'rtasida, devorda ----
  function boosterSpot(w) {
    const [L, x, y, z, nx, nz] = w.at; if (sp.has(w.id)) return sp.get(w.id);
    return spot({ id: w.id, sub: 'ext', L, x, z, nx, nz, y, fy: L * FH, out: 0.8, label: 'Kabel kuchaytirgichi', hi: y > L * FH + 2, on: s => !!s.w, hint: (s, held) => `<b>${s.w.name}</b> · ${prod(s.w.pid).name} &nbsp; <kbd>E</kbd> ${held ? 'Kabel ulash' : 'Portlar'} &nbsp;|&nbsp; <kbd>B</kbd> Ma'lumot`, act: (s, k) => k === 'E' ? ctx.openPorts(s.it) : boosterInfo(s) });
  }
  const dropSpot = s => { s.g.removeFromParent(); sp.delete(s.id); const i = items.indexOf(s.it); if (i >= 0) items.splice(i, 1); ctx.unpick(s.it); };

  // ================= holat =================
  function load() {
    W = net.extra.wall; W.items = (W.items || []).filter(w => { const p = prod(w.pid), d = p && net.byName(w.name); return p && p.fit && (!d || d.sku === p.sku); }); const isCam = w => /^cam/.test(w.pid), free = w => !(w.at && isCam(w)) || okAt(w.at); W.items = W.items.filter(free); W.marks = (Array.isArray(W.marks) ? W.marks : []).filter(m => m && typeof m.id === 'string' && /^u\d+$/.test(m.id) && okAt(m.at) && !W.items.some(w => w.id === m.id)).slice(0, 20); if (perch && perch.s.any && ![...W.items, ...W.marks].some(w => w.id === perch.s.id)) W.marks.push({ id: perch.s.id, at: perch.s.at }); W.lad = [0, 1, 2].map(i => (W.lad || [])[i] || 'home'); W.seq ||= 0;
    if (!W.seed) { W.seed = 1; for (const [id, room] of OUTS) if (/^[1-3]\d\d-1$/.test(id)) W.items.push({ id, pid: 'roz2', name: 'ROZ-' + room, s: 1 }); W.items.push({ id: 'c215f', pid: 'camdome', name: 'CAM215', s: 1, ad: 1, rec: 'Server0' }); W.fresh = 1; }
    for (const w of W.items) if (w.s && w.id === 'c215f' && w.rec === undefined) w.rec = 'Server0';
    if (!net.byName('PP215')) { const d = net.add('hub', 780, -160, 'PP215', 'Wall Patch'); d.hostname = 'PP215'; }
    for (const s of [...sp.values()]) if ((s.sub === 'ext' || s.any) && ![...W.items, ...W.marks].some(w => w.id === s.id)) dropSpot(s); for (const m of W.marks) { const s = camAny(m); if (!s.it.pickM) ctx.pick(s.it); }
    for (const s of sp.values()) s.w = null; for (const w of W.items) { const s = w.at ? isCam(w) ? camAny(w) : boosterSpot(w) : sp.get(w.id); if (s) { s.w = w; if (w.at && !s.it.pickM) ctx.pick(s.it); } }
    for (const s of sp.values()) draw(s);
    if (W.fresh) { delete W.fresh; const c = net.byName('CAM215'), i = nic(c), sw = net.byName('SW2'), q = sw && portOf(sw, 'FastEthernet0/20'); Object.assign(i, { ip: '192.168.10.215', mask: '255.255.255.0' }); c.gateway = '192.168.10.1'; if (q && !q.link && !i.link) net.connect(i, q, 'straight'); }
    for (const [i, a] of W.lad.entries()) if (a !== 'home' && a !== 'hand' && !sp.has(a)) W.lad[i] = 'home';
    placeLadders();
  }
  const fresh = pre => { let n = 1; while (net.byName(pre + n) || W.items.some(w => w.name === pre + n)) n++; return pre + n; };
  const save = () => { net.emit('topo'); ctx.save(); };
  function put(s, w) { W.items.push(w); s.w = w; draw(s); save(); dispatchEvent(new CustomEvent('oxu:act', { detail: { t: 'wall', sub: s.sub } })); }
  function take(s) {        // devordan yechish: kabellar uziladi, jihoz do'kon stoliga qaytadi
    const w = s.w, d = dev(w); if (d) { for (const p of d.ifaces.values()) if (p.link) ctx.unplug(p.link); net.remove(d); } W.items = W.items.filter(x => x !== w); s.w = null; if (s.any) { (W.marks ||= []).push({ id: s.id, at: s.at }); mine.add(s.id); draw(s); } else if (w.at) dropSpot(s); else draw(s); lab.give(w.pid); save(); toast(`${w.name} yechildi va do'kon stoliga qaytdi`, 'info', 2800);
  }

  // ================= rozetkani o'rnatish =================
  const UI = lab.ui;
  // steps: [{ b, say, tool: [..] | null, n, pos: [[x%, y%]] , hits }]; m — bajarilgani (yopib, keyin davom ettirsa bo'ladi)
  function wizard(title, steps, m, pic, done) {
    m.k ||= 0; m.c ||= [];
    const render = () => {
      UI.setAgain(render); const S = steps[m.k]; if (S.custom) { UI.show(UI.head(title, false), el('div', { class: 'bld-b' }, el('div', { class: 'wz-prog' }, ...steps.map((q, i) => el('div', { class: i < m.k ? 'ok' : i === m.k ? 'cur' : '' }, q.b))), S.custom(m, () => { m.k++; m.c = []; m.w = null; if (m.k >= steps.length) { sfx.success(); UI.close(); return done(); } render(); }), el('div', { class: 'bld-row', style: 'margin-top:16px' }, el('button', { class: 'bld-btn sec', type: 'button', onclick: () => UI.close() }, 'Keyinroq')))); return; } const fit = S.tool, have = !fit || UI.need(fit, S.b), left = S.n - S.pos.slice(0, S.n).filter((_, i) => (m.c[i] || 0) >= 1).length;
      const hit = i => { if (fit && !UI.need(fit, S.b)) return; const slow = S.turn && lab.tool === 'screwdriver'; m.c[i] = (m.c[i] || 0) + (slow ? 0.34 : 1); if (S.snd === 'drill') sfx.servo(0.35); else if (slow || S.snd === 'click') sfx.click(); else if (S.turn) sfx.servo(0.25); else sfx.snap(); if (S.pos.slice(0, S.n).every((_, j) => m.c[j] >= 1)) { m.k++; m.c = []; if (m.k >= steps.length) { sfx.success(); UI.close(); return done(); } } render(); };
      UI.show(UI.head(title, false), el('div', { class: 'bld-b' }, el('div', { class: 'wz-prog' }, ...steps.map((q, i) => el('div', { class: i < m.k ? 'ok' : i === m.k ? 'cur' : '' }, q.b))),
        el('div', { class: 'wz' }, svg(pic(m.k, m.c)), ...S.pos.slice(0, S.n).map(([x, y], i) => el('button', { type: 'button', class: 'bld-hole', style: `left:${x}%;top:${y}%`, 'aria-label': `${S.b} ${i + 1}`, disabled: (m.c[i] || 0) >= 1 || !have, onclick: () => hit(i) }, String(i + 1)))),
        el('p', { class: 'wz-say' }, S.say + (S.n > 1 ? ` Qoldi: ${left}` : '')), fit ? (have ? UI.toolSwitch(fit) : el('button', { type: 'button', class: 'bld-btn go', onclick: () => { lab.giveTool(fit[0]); render(); } }, 'Asboblar qutisidan olish')) : null,
        el('div', { class: 'bld-row', style: 'margin-top:16px' }, el('button', { class: 'bld-btn sec', type: 'button', onclick: () => UI.close() }, 'Keyinroq'))));
    };
    render();
  }
  const svg = s => { const d = document.createElement('div'); d.innerHTML = s; return d.firstElementChild; };
  const SCR = (x, y, k) => k ? `<g transform="translate(${x} ${y}) rotate(${Math.round(k * 160)})"><circle r="9" fill="#c6ccd5" stroke="#6b7684" stroke-width="2"/><path d="M-5.5 0h11M0-5.5v11" stroke="#59636f" stroke-width="2.6"/></g>` : '';
  const WIRES = ['#f4b98a', '#f97316', '#b9e6b4', '#2563eb', '#b8cdfb', '#16a34a', '#d9b79b', '#7c4a1e'];
  // devor ichidan chiqqan ikki kabel: qobig'i olinadi, simlar ochiladi
  function stripPic(c) { let o = '<svg viewBox="0 0 640 330" role="img"><circle cx="320" cy="165" r="128" fill="#2a2f37" stroke="#d8792b" stroke-width="8"/>'; [250, 390].forEach((x, j) => { const cut = c[j] >= 1; o += `<path d="M${x + (j ? -46 : 46)} 262C${x + (j ? -20 : 20)} 250 ${x} 236 ${x} ${cut ? 200 : 120}" fill="none" stroke="#8fa3bd" stroke-width="30" stroke-linecap="round"/>`; if (cut) for (let i = 0; i < 8; i++) o += `<path d="M${x - 9 + i * 2.6} 196Q${x - 34 + i * 10} 160 ${x - 38 + i * 11} 112" fill="none" stroke="${WIRES[i]}" stroke-width="6" stroke-linecap="round"/>`; else o += `<path d="M${x - 17} 158h34" stroke="#ffb82e" stroke-width="4" stroke-dasharray="6 4"/>`; }); return o + '</svg>'; }
  const WNAME = ['Oq-to\'q sariq', 'To\'q sariq', 'Oq-yashil', 'Ko\'k', 'Oq-ko\'k', 'Yashil', 'Oq-jigarrang', 'Jigarrang'], chip8 = i => `background:${i % 2 === 0 && i !== 4 || i === 4 ? `repeating-linear-gradient(135deg, #fff 0 5px, ${['#f97316', '', '#16a34a', '', '#2563eb', '', '#7c4a1e'][i]} 5px 9px)` : ['', '#f97316', '', '#2563eb', '', '#16a34a', '', '#7c4a1e'][i]}`;
  // T568B tartibida simlarni modulga terish
  function wires(m, next) {
    m.w ||= { at: 0, pile: [3, 0, 6, 5, 1, 7, 4, 2] }; const box = el('div', { class: 'wz-w' }); const draw = bad => { const w = m.w; box.replaceChildren(el('p', { class: 'wz-say' }, w.at < 8 ? `${w.at + 1}-kontaktga: ${WNAME[w.at]} sim` : 'Hamma sim joyida'), el('div', { class: 'wz-mod' }, ...WNAME.map((n, i) => el('span', { class: i < w.at ? 'in' : i === w.at ? 'now' : '' }, el('i', { style: chip8(i) }), el('b', { class: 'notr' }, String(i + 1))))),
      el('div', { class: 'wz-pile' + (bad ? ' bad' : '') }, ...w.pile.filter(i => i >= w.at).map(i => el('button', { type: 'button', onclick: () => { if (i !== w.at) { sfx.error(); return draw(1); } w.at++; sfx.snap(); draw(); } }, el('i', { style: chip8(i) }), el('span', {}, WNAME[i])))), bad ? el('p', { class: 'wz-no' }, "Bu simning kontakti boshqa. Moduldagi rangli belgiga qarang") : null, w.at >= 8 ? el('button', { type: 'button', class: 'bld-btn go', onclick: next }, 'Zarbli asbob bilan qisish') : null); }; draw(); return box;
  }
  // kabel tester: 1 dan 8 gacha chiroqlar ketma-ket yonadi
  function tester(m, next) { const leds = [0, 1].map(() => WNAME.map((_, i) => el('i', { class: 'notr' }, String(i + 1)))), say = el('p', { class: 'wz-say' }, 'Tester ulandi: simlar tekshirilmoqda'), go = el('button', { type: 'button', class: 'bld-btn go', disabled: '', onclick: next }, 'Tayyor'); let k = 0; const t = setInterval(() => { if (!go.isConnected && k) return clearInterval(t); if (k < 8) { for (const r of leds) r[k].className = 'on notr'; sfx.click(); k++; } else { clearInterval(t); say.textContent = "8 ta simning hammasi to'g'ri ulangan"; go.disabled = false; sfx.success(); } }, 170); return el('div', { class: 'wz-w' }, say, el('div', { class: 'wz-tst' }, el('div', {}, el('b', {}, 'Rozetka tomoni'), el('span', {}, ...leds[0])), el('div', {}, el('b', {}, 'Patch-panel tomoni'), el('span', {}, ...leds[1]))), go); }
  function outPic(k, c) {
    const on = i => k > 0 || c[i] >= 1; let o = `<svg viewBox="0 0 640 330" role="img"><circle cx="320" cy="165" r="104" fill="#2a2f37" stroke="#d8792b" stroke-width="7"/>`;
    for (const j of [0, 1]) { const x = j ? 382 : 258; o += `<rect x="${x - 46}" y="112" width="92" height="106" rx="7" fill="${on(j) ? '#f1f3f6' : '#aeb7c4'}" stroke="#8e98a7" stroke-width="2"/><path d="M${x - 24} 138h48v44h-14v8h-20v-8h-14z" fill="#0d1116"/>`; for (let i = 0; i < 8; i++) o += `<path d="M${x - 38 + i * 11} ${on(j) ? 214 : 262}V${on(j) ? 200 : 236}" stroke="${WIRES[i]}" stroke-width="6" stroke-linecap="round"/>`; }
    if (k >= 1) o += `<rect x="196" y="98" width="248" height="16" fill="#cfd6df"/><rect x="196" y="216" width="248" height="16" fill="#cfd6df"/>` + SCR(214, 165, k > 1 ? 1 : c[0]) + SCR(426, 165, k > 1 ? 1 : c[1]);
    if (k >= 2) o += `<rect x="170" y="15" width="300" height="300" rx="28" fill="none" stroke="#fff" stroke-width="46" opacity=".96"/><rect x="147" y="-8" width="346" height="346" rx="44" fill="none" stroke="#b9c1cd" stroke-width="2"/>`; return o + '</svg>';
  }
  function mountOut(s) {
    const p = lab.carrying; if (!p || p.fit !== 'out') return toast("Bu quti bo'sh: do'kondan devor rozetkasini oling", 'info');
    s.m ||= {}; wizard(`Rozetkani o'rnatish: ${T2(s.room)}`, [{ b: 'Qobiq', say: "Ikkala kabelning tashqi qobig'ini 3 sm kesib oling.", tool: ['pliers', 'crimper'], n: 2, pos: [[39, 47], [61, 47]] }, { b: 'Simlar', custom: wires }, { b: 'Mexanizm', say: "Mexanizmni ikkita vint bilan qutiga torting.", tool: ['screwdriver', 'drill'], turn: 1, n: 2, pos: [[33.4, 50], [66.6, 50]] }, { b: 'Ramka', say: "Oq ramkani bosib joylashtiring.", tool: null, n: 1, pos: [[50, 50]] }, { b: 'Sinov', custom: tester }], s.m, (k, c) => k === 0 ? stripPic(c) : outPic(k - 1, c), () => {
      if (!lab.consume('roz2')) return; delete s.m; put(s, { id: s.id, pid: 'roz2', name: 'ROZ-' + s.room + '-' + s.id.split('-')[1] }); toast(`Rozetka tayyor. Uning portlari server xonasidagi PP215 panelda ${line(s, 0)} va ${line(s, 1)} deb yozilgan`, 'ok', 5200); });
  }
  // liniya sinovi: qaysi port qayerga tushadi va kanal ishlayaptimi
  function chan(p) { const l = p.link, c = l && net.channel(l); return { l, c, up: !!(l && net.linkUp(l)), m: c ? Math.round(c.links.reduce((a, x) => a + (x.m || 0), 0)) : 0 }; }
  function outInfo(s) {
    const d = s.it.dev, rows = [...d.ifaces.values()].map((p, i) => { const q = passPeer(p), a = p.link || q && q.link, l = p.link ? chan(p) : q && q.link ? chan(q) : null, far = q && q.link && (q.link.a === q ? q.link.b : q.link.a), near = p.link && (p.link.a === p ? p.link.b : p.link.a);
      return el('div', { class: 'wl-r' }, el('i', { class: l && l.up ? 'g' : a ? 'r' : '' }), el('div', {}, el('b', {}, `Liniya ${line(s, i)}`), el('small', {}, el('span', {}, `Xonada: ${near ? near.dev.name + ' ' + shortIf(near.name) : "bo'sh"}.`), ' ', el('span', {}, `PP215 panelda: ${far ? far.dev.name + ' ' + shortIf(far.name) : "bo'sh"}.`), ' ', el('span', {}, l && l.c ? `Umumiy uzunligi ${l.m} m, aloqa ${l.up ? 'bor' : "yo'q"}.` : far ? '' : `Ishlashi uchun 215-xonada PP215 ning ${line(s, i)} portini kommutatorga ulang.`)))); });
    if ([...d.ifaces.values()].some(p => { const q = passPeer(p); return p.link && q && q.link && chan(p).up; })) { net.extra.lineOk = s.w.name; ctx.save(); }
    const any2 = [...d.ifaces.values()].find(p => p.link) || [...d.ifaces.values()][0], q0 = passPeer(any2), far0 = q0 && q0.link && (q0.link.a === q0 ? q0.link.b : q0.link.a), near0 = any2.link && (any2.link.a === any2 ? any2.link.b : any2.link.a), L0 = line(s, [...d.ifaces.values()].indexOf(any2));
    const way = [['pc', near0 ? near0.dev.name : 'Kompyuter', !!near0], ['outlet', L0, true], ['rack', 'PP215 ' + L0, true], ['switch', far0 ? far0.dev.name : 'SW2', !!far0]];
    ctx.openModal(`${s.w.name}: liniyalar sinovi`, [el('div', { class: 'ch', style: 'margin:4px 0 18px' }, ...way.flatMap(([i, n, ok], j) => [j ? el('span', { class: 'ch-l' + (ok && way[j - 1][2] ? ' ok' : '') }) : null, el('span', { class: 'ch-n' + (ok ? ' ok' : ''), style: 'width:84px' }, el('i', { html: svgIc(i, 20) }), el('b', { class: 'notr' }, n))]).filter(Boolean)), el('div', { class: 'wl' }, ...rows), el('div', { style: 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap' }, el('button', { class: 'btn', onclick: () => { ctx.closeModal(); ctx.openPorts(s.it); } }, 'Portlarni ochish'), el('button', { class: 'btn ghost', onclick: () => { ctx.closeModal(); if (UI.need(['screwdriver', 'drill'], 'Rozetkani yechish')) take(s); } }, 'Rozetkani yechish'))]);
  }

  // ================= narvon =================
  const LHOME = [], lads = [0, 1, 2].map(() => { const g = new THREE.Group(), open = ladderMesh(true), shut = ladderMesh(false); bakeStatic(open); bakeStatic(shut); g.add(open, shut); g.userData.hand = 1; scene.add(g); return { g, open, shut, col: null }; });
  const inHand = () => W.lad.indexOf('hand'), ladAt = s => W.lad.indexOf(s.id);
  // yo'lakda bo'sh devor bo'lagini topish: rasm, eshik va o'rindiqlar oldida turmasin
  const hit = (p, d, far) => { ray.set(p, d); ray.far = far; const h = ray.intersectObjects(shell, false)[0]; return h ? h.distance : 9; };
  for (const L of [-1, 0, 1]) {
    let best = null; for (let x = 8.3; x > -11 && !best; x -= 0.3) { if (backDoors(L).some(d => Math.abs(d.x - x) < 1.15)) continue; const y = L * FH, ok = [-0.3, 0, 0.3].every(q => { const a = [0.5, 1.15, 1.6].map(h => hit(V(x + q, y + h, -5.3), V(0, 0, 1), 1)); return a.every(v => v > 0.44 && v < 0.64); }) && !world.colliders.some(c => !c.door && x + 0.6 > c.x0 && x - 0.6 < c.x1 && c.z1 > -5.6 && c.z0 < -4.85 && (c.y0 ?? -1) < y + 1 && (c.y1 ?? 2.6) > y + 1); if (ok) best = x; }
    LHOME[L + 1] = V(best ?? 8.3, L * FH, -4.92);
  }
  function ladderSpot(i) {
    const L = i - 1, h = LHOME[i], it = { id: 'narvon' + (i + 1), kind: 'wall', sub: 'lad', level: L, label: 'Narvon', stand: V(h.x, h.y, h.z - 0.75), center: V(h.x, h.y + 0.95, h.z), devs: [], n: V(0, 0, -1), pickBox: { s: V(0.7, 1.8, 0.5), p: V(h.x, h.y + 0.9, h.z - 0.05) }, fits: () => false,
      on: () => W.lad[i] === 'home' && inHand() < 0 && canLad(), hint: () => "<b>Narvon</b> &nbsp; <kbd>E</kbd> Olib ketish", onInteract: k => { if (k === 'E') grab(i); return true; } }; items.push(it);
  }
  // qo'lda kamera bo'lsa, narvonni baribir olsa bo'ladi: kamera yelkadagi sumkaga solinadi
  const canLad = () => !ctx.held() && (!lab.carrying || lab.carrying.fit === 'cam');
  [0, 1, 2].forEach(ladderSpot);
  const clearCol = q => { if (q.col) { const k = world.colliders.indexOf(q.col); if (k >= 0) world.colliders.splice(k, 1); q.col = null; } };
  function placeLadders() {
    let ch = false; lads.forEach((q, i) => { const a = W.lad[i], had = !!q.col; clearCol(q); q.open.visible = a !== 'home' && a !== 'hand'; q.shut.visible = !q.open.visible; q.g.rotation.set(0, 0, 0);
      if (a === 'home') { q.g.position.copy(LHOME[i]); q.g.rotation.set(-0.06, Math.PI, 0); q.col = { x0: LHOME[i].x - 0.25, x1: LHOME[i].x + 0.25, z0: -5.02, z1: -4.8, y0: LHOME[i].y - 1, y1: LHOME[i].y + 2.6 }; q.L = i - 1; }
      else if (a !== 'hand') { const s = sp.get(a), c = s.p.clone().addScaledVector(s.n, 0.66).setY(s.it.stand.y); q.g.position.copy(c); q.g.rotation.y = s.ry; const e = s.n.x ? [0.54, 0.26] : [0.26, 0.54]; q.col = { x0: c.x - e[0], x1: c.x + e[0], z0: c.z - e[1], z1: c.z + e[1], y0: c.y - (s.mid ? 0.4 : 1), y1: c.y + (s.mid ? 1.4 : 2.6) }; q.L = s.mid ? null : s.L; q.fy = c.y; }
      if (q.col) world.colliders.push(q.col); if (had || q.col) ch = true; });
    if (ch) ctx.clearGrids();
  }
  function grab(i) { if (!canLad()) return toast("Qo'lingiz band: avval qo'ldagi narsani qo'ying (Q)", 'warn'); const cam = lab.stash(), was = sp.get(W.lad[i]); if (was && was.any && !was.w && !begun(was)) unmark(was); W.lad[i] = 'hand'; W.mine = undefined; placeLadders(); sfx.click(); toast(cam ? "Kamera sumkaga solindi, narvon qo'lingizda. Devordagi sariq belgi ostiga olib boring" : "Narvon qo'lingizda. Kamera joyiga olib boring: devordagi sariq belgi", 'info', 3600); save(); }
  function putBack() { const i = inHand(); if (i < 0) return false; W.lad[i] = 'home'; placeLadders(); lab.unstash(); toast("Narvon joyiga qaytarildi", 'info', 2200); save(); return true; }
  function setLadder(s) { const i = inHand(); if (i < 0) return; W.lad[i] = s.id; placeLadders(); lab.unstash(); sfx.place(); toast(lab.carrying ? 'Narvon turdi. Endi chiqing' : "Narvon o'rnatildi", 'ok', 2400); save(); }
  let perch = null;           // { s, pos } — narvonda turgan odam
  function climb(s) {
    return ctx.act(async ({ tween, ease }) => {
      const c = s.p.clone().addScaledVector(s.n, 0.66), at = i => { const [h, z] = rung(i); return V(c.x + s.n.x * (z + 0.05), s.it.stand.y + h, c.z + s.n.z * (z + 0.05)); }, side = V(s.n.z, 0, -s.n.x); let a = ctx.P.position.clone(); ctx.setAir(true);
      for (let i = 1; i <= 4; i++) { const b = at(i); await tween(0.42, k => { const e = ease(k); ctx.P.position.lerpVectors(a, b, e); const r = i % 2 ? 1 : -1, y = b.y + 1.02; ctx.hold(c.clone().addScaledVector(side, 0.23).addScaledVector(s.n, 0.16).setY(y + 0.1 * r * e), c.clone().addScaledVector(side, -0.23).addScaledVector(s.n, 0.16).setY(y - 0.1 * r * e)); }); sfx.click(); a = b; }
      ctx.hold(null, null); perch = { s, pos: a.clone() }; ctx.setAir(false); ctx.face(s.it);
    }, s.it);
  }
  function climbDown() {
    if (!perch) return; const s = perch.s, a = perch.pos.clone(); perch = null; ctx.setAir(true);
    return ctx.act(async ({ tween, ease }) => { const b = s.it.stand.clone(); await tween(0.95, k => { const e = ease(k); ctx.P.position.set(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e, a.z + (b.z - a.z) * e); }); ctx.setAir(false); });
  }

  // ================= kamera =================
  const cable = d => { const i = nic(d); return i && i.link; };
  const camState = d => isOn(d) ? cable(d) && net.linkUp(cable(d)) ? 'ok' : 'nolink' : cable(d) ? 'nopoe' : 'nocable';
  const STATE = { ok: 'ishlayapti', nolink: "quvvat bor, aloqa yo'q", nopoe: "kabel ulangan, PoE quvvati yo'q", nocable: 'kabel ulanmagan' };
  function camHint(s, held) {
    const up = perch && perch.s === s, k = (a, b) => `<kbd>${a}</kbd> ${b}`, nm = `<b>${s.w ? s.w.name : 'Kamera joyi'}</b> · ${s.w ? STATE[camState(s.it.dev)] : s.label}`, j = ' &nbsp;|&nbsp; ';
    if (up) return nm + ' &nbsp; ' + (!s.w ? (lab.carrying ? k('E', "Kamerani o'rnatish") : "Kamera qo'lingizda emas") : held ? k('E', 'Kabelni ulash') : k('E', 'Burchak va sozlash') + j + k('B', 'Kabel va yechish')) + j + k('S', 'Tushish');
    if (s.fixed) return nm + ' &nbsp; ' + k('E', "Tasvir va sozlash");
    if (inHand() >= 0) return nm + ' &nbsp; ' + k('E', "Narvonni qo'yish") + j + k('Q', 'Joyiga qaytarish');
    if (ladAt(s) >= 0) return nm + ' &nbsp; ' + k('E', 'Narvonga chiqish') + (canLad() ? j + k('B', 'Narvonni olish') : '');
    return nm + ' &nbsp; ' + (s.w && !held && !lab.carrying ? k('E', 'Tasvir va sozlash') : k('E', 'Narvon keltirish') + (s.any && !s.w ? j + k('B', "Belgini o'chirish") : ''));
  }
  function camAct(s, k, held) {
    if (perch && perch.s === s) {
      if (!s.w) return k === 'E' ? mountCam(s) : null;
      if (held && k === 'E') return ctx.plugAt(nic(s.it.dev)); if (k === 'E' || k === 'C') return ctx.camSetup(s); return camMenu(s);
    }
    if (s.fixed) return ctx.camSetup(s);
    if (inHand() >= 0) return k === 'E' ? setLadder(s) : null; if (ladAt(s) >= 0) { if (k === 'B' && canLad()) return grab(ladAt(s)); return k === 'E' ? climb(s) : null; }
    if (s.w && !lab.carrying && !held) return ctx.camSetup(s); if (k === 'B' && s.any && !s.w) { unmark(s); save(); return; } if (k === 'E') askLadder(s);
  }
  // narvon uzoqda: olib kelib qo'yish yoki yo'lini ko'rsatish
  function askLadder(s) {
    const free = [s.L + 1, 0, 1, 2].find(i => W.lad[i] === 'home') ?? [0, 1, 2].find(i => W.lad[i] !== 'hand' && !(sp.get(W.lad[i]) || {}).m), at = free == null ? null : items.find(i => i.id === 'narvon' + (free + 1));
    if (free == null) return toast('Hamma narvonlar band', 'warn');
    ctx.openModal('Narvon kerak', [el('p', { style: 'margin:0 0 12px;font-size:15px;line-height:1.55' }, "Kamera 2,7 m balandlikda turadi, yerdan qo'l yetmaydi."), el('div', { class: 'wl' },
      el('button', { class: 'cbtn', type: 'button', 'data-k': 'here', onclick: () => { ctx.closeModal(); W.lad[free] = s.id; placeLadders(); sfx.place(); save(); toast("Narvon shu yerga qo'yildi. Endi E bilan yuqoriga chiqing", 'ok', 3400); } }, el('div', {}, el('b', {}, "Narvonni shu yerga keltirish"), el('small', {}, "Narvon darhol kamera joyi ostida paydo bo'ladi"))),
      el('button', { class: 'cbtn', type: 'button', 'data-k': 'go', onclick: () => { ctx.closeModal(); ctx.goTo(at); } }, el('div', {}, el('b', {}, "Narvonni o'zim olib kelaman"), el('small', {}, "Talaba yo'lakdagi narvon oldiga boradi va uni oladi, kamera sumkaga solinadi"))))]);
  }
  function mountCam(s) {
    const p = lab.carrying; if (!p || p.fit !== 'cam') return toast("Kamera qo'lingizda emas: tushib, uni do'kon stolidan oling", 'warn');
    s.m ||= {}; openCamMount({ title: `${p.name} ni devorga o'rnatish`, kind: p.cam, m: s.m, lab, onDone: () => {
      if (!lab.consume(p.id)) return; delete s.m; W.marks = (W.marks || []).filter(m => m.id !== s.id); mine.delete(s.id); put(s, { id: s.id, pid: p.id, name: fresh('CAM'), ...(s.any ? { at: s.at } : {}) }); toast(`${s.w.name} o'rnatildi. Endi kabel ulang: PoE kommutator yoki injektordan keladi`, 'ok', 5000); } });
  }
  function camMenu(s) {
    const d = s.it.dev, l = cable(d), q = l && (l.a.dev === d ? l.b : l.a);
    ctx.openModal(`${s.w.name}: ${s.label}`, [el('div', { class: 'wl' }, el('div', { class: 'wl-r' }, el('i', { class: camState(d) === 'ok' ? 'g' : l ? 'r' : '' }), el('div', {}, el('b', {}, STATE[camState(d)][0].toUpperCase() + STATE[camState(d)].slice(1)), el('small', {}, l ? `Kabel: ${q.dev.name} ${shortIf(q.name)}, ${Math.round(l.m || 0)} m.` : "Kabel stendidan kabel olib, bir uchini PoE portga, ikkinchisini shu kameraga ulang.")))),
      el('div', { style: 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap' }, el('button', { class: 'btn', onclick: () => { ctx.closeModal(); ctx.camSetup(s); } }, 'Burchak va sozlash'), l ? el('button', { class: 'btn ghost', onclick: () => { ctx.closeModal(); ctx.unplugToHand(l, nic(d)); } }, 'Kabelni chiqarish') : null, el('button', { class: 'btn ghost', onclick: () => { ctx.closeModal(); if (UI.need(['screwdriver', 'drill'], 'Kamerani yechish')) take(s); } }, 'Kamerani yechish'))].filter(Boolean));
  }

  // ================= kabel-kanal: kamera kabeli devor bo'ylab =================
  const RECT = (z, L) => z === 'A' ? [-12, -0.1, -4.5, 4.5] : z === 'M' ? [0.1, 2.9, -4.5, 4.5] : z === 'B' ? [L === 0 ? 3.1 : 0.1, 9, -4.5, 4.5] : [-12, 8.85, -7.7, -4.7];
  const EDGE = [[0, 1], [-1, 0], [0, -1], [1, 0]];            // S, E, N, W devorlarining ichkariga normali
  // xona perimetri bo'ylab a → b ({x, z}) eng qisqa yo'l: [{ p, n }] — n shu nuqtaga kelgan bo'lak yotgan devor
  function around(R, L, a, b, flip = false) {
    const [x0, x1, z0, z1] = R, w = x1 - x0, h = z1 - z0, P = 2 * (w + h), y = L * FH + TY, C = [0, w, w + h, 2 * w + h], at = s => { s = (s % P + P) % P; const e = s < C[1] ? 0 : s < C[2] ? 1 : s < C[3] ? 2 : 3; return { e, p: e === 0 ? V(x0 + s, y, z0) : e === 1 ? V(x1, y, z0 + s - C[1]) : e === 2 ? V(x1 - (s - C[2]), y, z1) : V(x0, y, z1 - (s - C[3])) }; };
    const par = q => { const d = [Math.abs(q.z - z0), Math.abs(q.x - x1), Math.abs(q.z - z1), Math.abs(q.x - x0)], e = d.indexOf(Math.min(...d)), x = Math.max(x0, Math.min(x1, q.x)), z = Math.max(z0, Math.min(z1, q.z)); return e === 0 ? x - x0 : e === 1 ? C[1] + z - z0 : e === 2 ? C[2] + x1 - x : C[3] + z1 - z; };
    const sa = par(a), sb = par(b), f = (sb - sa + P) % P, fwd = (f <= P / 2) !== flip, out = [{ p: at(sa).p, n: null }], cs = (fwd ? C.map(c => (c - sa + P) % P).filter(v => v > 1e-4 && v < f - 1e-4).sort((p, q) => p - q).map(v => sa + v) : C.map(c => (sa - c + P) % P).filter(v => v > 1e-4 && v < P - f - 1e-4).sort((p, q) => p - q).map(v => sa - v));
    let s = sa; for (const c of [...cs, fwd ? sa + f : sa - (P - f)]) { const e = at((s + c) / 2).e; out.push({ p: at(c).p, n: V(EDGE[e][0], 0, EDGE[e][1]) }); s = c; } return out;
  }
  const near = (R, q) => { const [x0, x1, z0, z1] = R, d = [Math.abs(q.z - z0), Math.abs(q.x - x1), Math.abs(q.z - z1), Math.abs(q.x - x0)], e = d.indexOf(Math.min(...d)); return { e, d: d[e], p: e === 0 ? V(q.x, 0, z0) : e === 1 ? V(x1, 0, q.z) : e === 2 ? V(q.x, 0, z1) : V(x0, 0, q.z), n: V(EDGE[e][0], 0, EDGE[e][1]) }; };
  // bir uchdan yo'lakchaga chiqish: { z: zona, L, x, z: devordagi nuqta, pts: portdan devor yo'lagigacha, segs }
  function rise(A, h = TY) {
    const it = A.item, s = it && it.spot, q = A.pos, pts = [q.clone()], segs = [];
    if (s && s.mid) {          // zinapoya maydonchasi: g'arbiy devor bo'ylab yuqori qavat yo'lagiga
      const L = s.L + 1, y = s.p.y + 0.24, a = V(s.p.x, y, -1.7), b = V(9.2, y, -1.7), c = V(9.2, y, -4.7), d = V(8.8, y, -4.7), e = V(8.8, L * FH + TY, -4.7); pts.push(a, b, c, d, e); segs.push([s.p.clone().setY(s.p.y + 0.045), a, s.n], [a, b, V(0, 0, -1)], [b, c, V(1, 0, 0)], [d, V(9.2, y, -4.7), V(0, 0, -1)], [d, e, V(0, 0, -1)]); return { L, k: 'H', w: e, pts, segs };
    }
    const L = s ? s.L : levelOf(it ? it.stand.y : q.y), k = zoneAt(q.x, q.z, L), kk = k === 'S' ? 'H' : k, R = RECT(kk, L), y = L * FH + h, w = near(R, q), top = w.p.clone().setY(y);
    if (s && w.d < 0.4) { const f = V(s.sub === 'out' ? q.x : s.p.x, 0, s.sub === 'out' ? q.z : s.p.z), wall = near(R, f), t = wall.p.clone().setY(y), dn = q.y < y; const b = wall.p.clone().setY(s.p.y + (s.sub === 'out' ? 0.055 : s.sub === 'ext' ? 0.055 : 0.045)); if (s.sub === 'out') { pts.push(q.clone().addScaledVector(A.n, 0.05).add(V(0, -0.012, 0)), q.clone().addScaledVector(A.n, 0.045).add(V(0, 0.05, 0))); b.y = s.p.y + 0.11; } pts.push(b.clone().addScaledVector(wall.n, 0.008), t); segs.push([b, t, wall.n]); return { L, k: kk, w: t, pts, segs, n: wall.n, dn }; }
    // shkaf: kanal devordan shkaf tepasigacha tushadi, kabel oldidan portga keladi; boshqa qurilma: devordan polga
    if (it && it.kind === 'rack' && w.d < 1.5 && Math.abs(w.n.x * A.n.x + w.n.z * A.n.z) > 0.7) { const big = it.pos ? false : w.d > 0.7, yt = Math.min(L * FH + TY - 0.1, L * FH + (big ? 2.12 : it.id === 'swtable' ? q.y - L * FH + 0.16 : Math.max(1.62, q.y - L * FH + 0.12))), b = w.p.clone().setY(yt); segs.push([b, top, w.n]); const fr = q.clone().addScaledVector(A.n, 0.09); pts.push(fr, fr.clone().setY(yt - 0.03), q.clone().addScaledVector(A.n, -0.12).setY(yt + 0.012), b.clone().addScaledVector(w.n, 0.02), top); return { L, k: kk, w: top, pts, segs }; }
    const b = w.p.clone().setY(L * FH + 0.12), fl = b.clone().addScaledVector(w.n, 0.12).setY(L * FH + 0.012); segs.push([b, top, w.n]); pts.push(...ctx.lead(A).slice(1), ...ctx.floorRoute(ctx.toFloor(A), fl), b.clone().addScaledVector(w.n, 0.01), top); return { L, k: kk, w: top, pts, segs };
  }
  function run(L, k, a, L2, k2, b) {            // yo'lakchalar: xona → eshik usti → yo'lak → (tik lotok) → xona
    const pts = [], segs = [], walk = (R, l, p, q) => { const r = around(R, l, p, q); r.forEach((c, i) => { pts.push(c.p); if (i) segs.push([r[i - 1].p, c.p, c.n]); }); }, over = (kk, l) => { const d = backDoors(l).find(x => x.k === kk); return d ? d.x : 0; };
    if (L === L2 && k === k2) { walk(RECT(k, L), L, a, b); return { pts, segs }; }
    let p = a, l = L; if (k !== 'H') { const x = over(k, l); walk(RECT(k, l), l, p, V(x, 0, -4.5)); p = V(x, 0, -4.7); }
    if (l !== L2) { const x = bld.RISER.x - 0.08; walk(RECT('H', l), l, p, V(x, 0, -7.7)); pts.push(V(x, l * FH + TY, bld.RISER.z), V(x, L2 * FH + TY, bld.RISER.z)); p = V(x, 0, -7.7); l = L2; }
    if (k2 !== 'H') { const x = over(k2, l); walk(RECT('H', l), l, p, V(x, 0, -4.7)); walk(RECT(k2, l), l, V(x, 0, -4.5), b); } else walk(RECT('H', l), l, p, b); return { pts, segs };
  }
  const white = new THREE.MeshStandardMaterial({ color: 0xf3f4f6, roughness: 0.45, metalness: 0.02 }), lid = new THREE.MeshStandardMaterial({ color: 0xdfe3e9, roughness: 0.5 });
  const rimM = new THREE.MeshStandardMaterial({ color: 0x858d98, roughness: 0.9 });
  function trunkMesh(segs) {
    const g = new THREE.Group(), mt = new THREE.Matrix4(), Y = V(0, 1, 0); for (const [a, b, n] of segs) { const d = b.clone().sub(a), len = d.length(); if (len < 0.02) continue; d.normalize(); const up = V().crossVectors(n, d).normalize(), q = new THREE.Quaternion().setFromRotationMatrix(mt.makeBasis(d, up, n)); if (Math.abs(up.lengthSq() - 1) > 0.01) continue; const c = a.clone().lerp(b, 0.5);
      for (const [w, t, z, m] of [[0.034, 0.001, 0.0008, rimM], [0.026, 0.017, 0.0085, white], [0.0008, 0.0174, 0.0088, lid]]) { const q1 = new THREE.Mesh(new THREE.BoxGeometry(len + 0.024, w, t), m); q1.position.copy(c).addScaledVector(n, z).addScaledVector(up, m === lid ? 0.0095 : 0); q1.quaternion.copy(q); q1.receiveShadow = true; g.add(q1); } } bakeStatic(g); g.userData.hand = 1; return g;
  }
  const onWall = A => { const s = A.item && A.item.spot; return !!s && (s.sub === 'cam' || (s.sub === 'ext' && s.hi)); };
  // kamera (yoki uning kuchaytirgichi) kabeli uchun yo'l; boshqa kabellarga null
  function route(A, B, way) {
    if (way) return path.route(A, B, way); if (!onWall(A) && !onWall(B)) return null; const a = rise(A), b = rise(B), r = run(a.L, a.k, a.w, b.L, b.k, b.w);
    return { pts: [...a.pts, ...r.pts.slice(1, -1), ...b.pts.slice().reverse()], segs: [...a.segs, ...r.segs, ...b.segs] };
  }
  const path = createWallPath({ scene, shell, face, RECT, around, run, rise, near, ctx, LM, trunkMesh });
  // ishlatilgan kabel-kanal: bir yo'ldan o'tgan kabellar bitta kanalda yotadi, shuning uchun 10 sm li kataklar bo'yicha sanaladi
  let used = 0; function count() {
    const c = new Set(); for (const [l, cb] of ctx.cables) { if (!cb.segs) continue; const s = camOf(l.a.dev) || camOf(l.b.dev); if (s && s.w.s) continue; for (const [a, b] of cb.segs) { const n = Math.ceil(a.distanceTo(b) / 0.1); for (let i = 0; i < n; i++) { const p = a.clone().lerp(b, (i + 0.5) / n); c.add(p.toArray().map(v => Math.round(v * 10)).join()); } } }
    used = Math.ceil(c.size * 0.1 * LM); const B = lab.st; if (used > (B.trunk || 0)) { const add = used - (B.trunk || 0); B.trunk = used; toast(`${ACE}: ${add} m xarid qilindi, kabel devor bo'ylab yopildi`, 'info', 3200); } return used;
  }

  // ================= uzunlik =================
  const LIM = { cat6: 100, cat6e: 100, cat7: 100, cat8: 100 };
  const catOf = l => l.cable === 'fiber' ? 'fiber' : ctx.cat(l);
  // butun kanal (rozetka orqali o'tgan bo'lsa — hamma bo'laklari) bo'yicha: { m, up, loss, sp }
  function span(links) {
    let m = 0, c8 = false, c6 = false, fib = 0; for (const l of links) { if (l.cable === 'fiber') { fib += l.m || 0; continue; } m += l.m || 0; const c = catOf(l); if (c === 'cat8') c8 = true; if (c === 'cat6' || !c) c6 = true; }
    if (fib > 2000) return { m: fib, up: false, loss: 1, sp: "aloqa yo'q" }; if (!m) return { m: fib, up: true, loss: 0, sp: fib ? '10 Gbit/s gacha, optik' : '' };
    if (m > 130) return { m, up: false, loss: 1, sp: "aloqa yo'q" }; if (m > 100) return { m, up: true, loss: m > 115 ? 0.55 : 0.25, sp: m > 115 ? "10 Mbit/s, paketlar yo'qoladi" : "100 Mbit/s, paketlar yo'qoladi" };
    return { m, up: true, loss: 0, sp: c8 && !c6 && m <= 30 ? '40 Gbit/s gacha' : c6 && m > 55 ? '1 Gbit/s gacha' : '10 Gbit/s gacha' };
  }
  net.span = links => { let q = links; if (links.length === 1 && (links[0].a.dev.pass || links[0].b.dev.pass)) { const c = net.channel(links[0]); if (c) q = c.links; } return span(q); };
  const spanOf = l => net.span([l]);
  // qaysi kuchaytirgich to'g'ri keladi: kabelda PoE bo'lsa — uzaytirgich (tarmoqdan quvvat olmaydi), bo'lmasa — kichik kommutator (signalni qaytadan yaratadi)
  function boosterFor(l) { const fa = poeFeed(l.b) && !camLike(l.a.dev) ? 'a' : poeFeed(l.a) && !camLike(l.b.dev) ? 'b' : ''; return { pid: fa ? 'poeext' : 'sg105e', src: fa }; }
  const camLike = d => d.sku === 'IP Camera';
  function midSpot(l) {          // kabel o'rtasiga yaqin bo'sh devor joyi
    const c = ctx.cables.get(l); if (!c || !c.curve) return null; const wallRun = !!c.segs, N = 40, lv = q => Math.max(-1, Math.min(1, Math.floor((q.y + 0.04) / FH)));
    for (let k = 0; k <= N * 0.7; k++) for (const sg of k ? [1, -1] : [1]) {
      const u = 0.5 + sg * k / N / 2; if (u < 0.12 || u > 0.88) continue; const q = c.curve.getPointAt(u), L = wallRun ? lv(q) : levelOf(q.y + 0.02), qh = q.y - L * FH, k2 = zoneAt(q.x, q.z, L); if (k2 === 'S' || !wallRun && Math.abs(qh) > 0.2) continue;
      const w = near(RECT(k2, L), q); if (w.d > (wallRun ? 0.2 : 2.4) || (k2 === 'H' && w.e === 1) || (w.n.z && backDoors(L).some(d => Math.abs(d.x - w.p.x) < 0.75) && w.e !== (k2 === 'H' ? 0 : 2))) continue;
      const y = L * FH + (wallRun ? (qh > 1.6 ? qh - 0.13 : qh + 0.24) : 1.25), side = V(w.n.z, 0, -w.n.x), hs = [-0.09, 0, 0.09].map(o => [-0.05, 0.05].map(v => hit(w.p.clone().setY(y + v).addScaledVector(side, o).addScaledVector(w.n, 0.5), w.n.clone().negate(), 0.8))).flat(); if (Math.max(...hs) - Math.min(...hs) > 0.012 || hs[0] > 0.62 || hs[0] < 0.36) continue;
      const p = w.p.clone().setY(y).addScaledVector(w.n, 0.5 - hs[0] + 0.0006); if ([...sp.values()].some(s => (s.w || s.sub !== 'out') && s.p.distanceTo(p) < 0.35)) continue; if (!wallRun && world.colliders.some(c2 => !c2.door && y > (c2.y0 ?? -1) && y - 1 < (c2.y1 ?? 2.6) && p.x + w.n.x * 0.8 > c2.x0 - 0.2 && p.x + w.n.x * 0.8 < c2.x1 + 0.2 && p.z + w.n.z * 0.8 > c2.z0 - 0.2 && p.z + w.n.z * 0.8 < c2.z1 + 0.2)) continue;
      return { L, p, n: w.n };
    }
    return null;
  }
  function boost(l) {
    const o = boosterFor(l), M = midSpot(l), P = prod(o.pid); if (!M) { toast("Kabel o'rtasida bo'sh devor topilmadi: kabelni boshqa yo'ldan torting", 'warn', 4200); return null; }
    if (!lab.consume(o.pid)) toast(`${P.name} do'kondan xarid qilindi`, 'info', 3000);
    const id = 'b' + ++W.seq, w = { id, pid: o.pid, name: fresh(o.pid === 'poeext' ? 'EXT' : 'KSW'), at: [M.L, +M.p.x.toFixed(3), +M.p.y.toFixed(3), +M.p.z.toFixed(3), M.n.x, M.n.z] }, a = l.a, b = l.b, type = l.cable, cat = ctx.cat(l); ctx.unplug(l); const s = boosterSpot(w); W.items.push(w); s.w = w; draw(s); ctx.pick(s.it);
    const d = s.it.dev, [i, q] = o.pid === 'poeext' ? ['PoE IN', 'PoE OUT 1'] : ['GigabitEthernet0/1', 'GigabitEthernet0/2'], [x, y] = o.src === 'b' ? [b, a] : [a, b]; const l1 = ctx.link(x, d.ifaces.get(i), type === 'cross' ? 'straight' : type, cat), l2 = ctx.link(d.ifaces.get(q), y, 'straight', cat); save(); sfx.success();
    toast(`${w.name} kabel o'rtasiga o'rnatildi: ${Math.round(l1.m)} m va ${Math.round(l2.m)} m. Har bir bo'lak uchun 100 m qaytadan boshlanadi`, 'ok', 5200); return s;
  }
  function boosterInfo(s) {
    const d = s.it.dev, on = isOn(d); ctx.openModal(`${s.w.name}: ${prod(s.w.pid).name}`, [el('div', { class: 'wl' }, el('div', { class: 'wl-r' }, el('i', { class: on ? 'g' : 'r' }), el('div', {}, el('b', {}, on ? 'Ishlayapti' : "Quvvat yo'q"), el('small', {}, s.w.pid === 'poeext' ? "Quvvatni kabelning o'zidan oladi (PoE): kirishi PoE kommutator yoki injektor tomonda bo'lishi kerak." : "Signalni qabul qilib, yangidan uzatadi. Shuning uchun undan keyin yana 100 m kabel tortish mumkin."))), ...[...d.ifaces.values()].filter(p => p.link).map(p => { const q = p.link.a === p ? p.link.b : p.link.a, z = spanOf(p.link); return el('div', { class: 'wl-r' }, el('i', { class: net.linkUp(p.link) ? 'g' : 'r' }), el('div', {}, el('b', {}, `${shortIf(p.name)}: ${q.dev.name} ${shortIf(q.name)}`), el('small', {}, `${Math.round(z.m)} m, ${z.sp}`))); })), el('button', { class: 'btn ghost', style: 'margin-top:14px', onclick: () => { ctx.closeModal(); take(s); } }, 'Yechib olish')]);
  }
  // kabel ulangach: juda uzun bo'lsa nima qilish kerakligi so'raladi
  function checkLen(l) {
    const c = net.channel(l) || { links: [l] }, z = span(c.links); if (l.cable === 'console' || l.cable === 'fiber' || z.m <= 100) return z; const o = boosterFor(l), big = c.links.reduce((a, x) => (x.m || 0) > (a.m || 0) ? x : a, l);
    ctx.openModal(`Kabel juda uzun: ${Math.round(z.m)} m`, [el('p', { style: 'margin:0 0 12px;font-size:15px;line-height:1.55' }, `Mis kabel (CAT6, CAT7, CAT8) uchun chegara 100 m. Hozir: ${z.sp}.`), el('div', { class: 'wl' },
      el('button', { class: 'cbtn', onclick: () => { ctx.closeModal(); boost(big); } }, el('i', { style: 'background:#1fa35c' }), el('div', {}, el('b', {}, `O'rtasiga qo'yish: ${prod(o.pid).name}`), el('small', {}, o.pid === 'poeext' ? "Kabelda PoE bor: uzaytirgich signalni ham, quvvatni ham yana 100 m ga uzatadi" : "Kichik kommutator signalni qaytadan yaratadi, tezlik pasaymaydi"))),
      el('button', { class: 'cbtn', onclick: () => ctx.closeModal() }, el('i', { style: 'background:#8a94a8' }), el('div', {}, el('b', {}, 'Shunday qoldirish'), el('small', {}, "Keyin «Kabellar» oynasidan ham qo'ysa bo'ladi. 100 m dan ancha uzoq masofaga optik tola va ikkita mediakonverter ishlatiladi"))))]); return z;
  }

  // ================= port joylari (kabel uchi) =================
  function anchor(p) {
    const s = [...sp.values()].find(x => x.it.dev === p.dev); if (!s) return null; const g = s.g; g.updateWorldMatrix(true, false); let q;
    if (s.sub === 'out') { const o = OUT_PORT[p.name === 'Port 2' ? 1 : 0]; q = V(o[0], o[1] - 0.001, 0.0165); } else if (s.sub === 'cam') q = V(0, 0.045, 0.012); else { const x = (EXT_PORT[s.it.dev.sku] || {})[p.name] || 0; return { pos: g.localToWorld(V(x, -(s.it.dev.sku === 'SG105E' ? 0.052 : 0.04), 0.015)), n: s.n.clone(), item: s.it, down: true }; }
    return { pos: g.localToWorld(q), n: s.n.clone(), item: s.it };
  }

  // ================= belgilar: kamera yoki narvon qo'lda bo'lsa, bo'sh joylar ko'rinadi =================
  const ringG = new THREE.RingGeometry(0.075, 0.098, 40), marks = new THREE.InstancedMesh(ringG, new THREE.MeshBasicMaterial({ color: 0xffb82e, transparent: true, opacity: 0.95, side: THREE.DoubleSide, toneMapped: false }), 40); marks.count = 0; marks.frustumCulled = false; marks.userData.hand = 1; marks.name = 'wallMarks'; scene.add(marks);
  const M4 = new THREE.Matrix4(), one = V(1, 1, 1); let t = 0;
  // ---- qaralgan devorda yangi joy: yashil halqa va kameraning shaffof nusxasi ----
  const anyG = new THREE.Group(), gMat = new THREE.MeshBasicMaterial({ color: 0x3ddc84, transparent: true, opacity: 0.42, depthWrite: false, toneMapped: false }), ring2 = new THREE.Mesh(new THREE.RingGeometry(0.09, 0.105, 48), new THREE.MeshBasicMaterial({ color: 0x1fe08a, side: THREE.DoubleSide, toneMapped: false })), gLine = new THREE.Mesh(new THREE.BoxGeometry(0.012, 1, 0.004), gMat), foot = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.0), gMat); ring2.position.z = 0.02; foot.rotation.x = -Math.PI / 2; anyG.add(ring2, gLine, foot); anyG.visible = false; anyG.userData.hand = 1; anyG.name = 'camGhost'; scene.add(anyG);
  let anyAt = null, anyWhy = '', anyT = 0, gKind = '', gCam = null;
  const wantCam = () => !perch && !ctx.using() && !ctx.held() && ((lab.carrying && lab.carrying.fit === 'cam') || inHand() >= 0);
  function findAny() {
    anyWhy = ''; const P = ctx.P.position, L = levelOf(P.y + 0.05), k = zoneAt(P.x, P.z, L); if (k === 'S') return null; const R = RECT(k, L), d = ctx.camera.getWorldDirection(V()), h = Math.hypot(d.x, d.z); if (h < 0.05) return null; d.x /= h; d.z /= h;
    const tx = Math.abs(d.x) < 1e-4 ? 99 : ((d.x > 0 ? R[1] : R[0]) - P.x) / d.x, tz = Math.abs(d.z) < 1e-4 ? 99 : ((d.z > 0 ? R[3] : R[2]) - P.z) / d.z, t = Math.min(tx, tz); if (!(t > 0.2 && t < 4.2)) return null;
    const n = tx < tz ? V(-Math.sign(d.x), 0, 0) : V(0, 0, -Math.sign(d.z)), q = V(P.x + d.x * t, L * FH + CAM_H, P.z + d.z * t), side = V(n.z, 0, -n.x), o = q.clone().addScaledVector(n, 0.5), back = n.clone().negate();
    if ([...sp.values()].some(s => s.sub === 'cam' && Math.abs(s.p.y - q.y) < 1 && s.p.distanceTo(q) < 0.55)) return null;
    const hs = [[0, 0], [-0.07, 0.07], [0.07, 0.07], [-0.07, -0.07], [0.07, -0.07]].map(([a, b]) => hit(o.clone().addScaledVector(side, a).setY(q.y + b), back, 0.9)); if (Math.max(...hs) - Math.min(...hs) > 0.012 || hs[0] > 0.68 || hs[0] < 0.32) return anyWhy = "Bu yerga bo'lmaydi: devorning tekis va bo'sh joyiga qarang", null;
    if (n.z && backDoors(L).some(d => Math.abs(d.x - q.x) < 0.85) && (k === 'H' ? n.z < 0 : n.z > 0)) return anyWhy = "Eshik ustiga bo'lmaydi: narvon yo'lni to'sadi", null;
    const y = L * FH, busy = (c, r) => world.colliders.some(b => !b.door && y + 1 > (b.y0 ?? -1) && y + 0.4 < (b.y1 ?? 2.6) && c.x + r > b.x0 && c.x - r < b.x1 && c.z + r > b.z0 && c.z - r < b.z1); if (busy(q.clone().addScaledVector(n, 0.72), 0.3) || busy(q.clone().addScaledVector(n, STAND), 0.24)) return anyWhy = "Narvon sig'maydi: pastda mebel yoki jihoz turibdi", null;
    const p = q.addScaledVector(n, 0.5 - hs[0] + 0.0006); return { L, k, p, n };
  }
  const any = { id: 'camAny', kind: 'wall', sub: 'cam', level: 0, label: '', devs: [], dev: null, n: V(0, 0, 1), stand: V(), center: V(), ports: () => [], fits: p => p.fit === 'cam', on: () => true, get ready() { return wantCam() && !!(anyAt || anyWhy); }, get at() { return anyAt; },
    hint: () => { const q = ` &nbsp;|&nbsp; <kbd>Q</kbd> ${inHand() >= 0 ? 'Joyiga qaytarish' : "Do'konga qaytarish"}`; return anyAt ? `<b>Yangi kamera joyi</b> · ${ROOM(anyAt.L, anyAt.k)} &nbsp; <kbd>E</kbd> ${inHand() >= 0 ? "Narvonni qo'yish" : "Shu yerga o'rnatish"}${q}` : `<b>Kamera joyi</b> &nbsp; ${anyWhy}${q}`; },
    onInteract: k => { if (k !== 'E') return true; if (!anyAt) { toast(anyWhy, 'info', 2600); return true; } const { L, p, n } = anyAt, m = { id: 'u' + ++W.seq, at: [L, +p.x.toFixed(3), +(L * FH + CAM_H).toFixed(3), +p.z.toFixed(3), n.x, n.z] }; (W.marks ||= []).push(m); const s = camAny(m); draw(s); ctx.pick(s.it); mine.add(m.id); anyAt = null; if (inHand() >= 0) setLadder(s); else { save(); askLadder(s); } return true; } };
  function updateAny(dt) {
    if (!wantCam()) { anyG.visible = false; anyAt = null; anyWhy = ''; if (!perch && mine.size && !lab.bagged) for (const id of [...mine]) { const s = sp.get(id); if (!s || s.w) mine.delete(id); else if (ladAt(s) < 0 && !begun(s) && !document.querySelector('#mod.on')) { unmark(s); ctx.save(); } } return; }
    if ((anyT += dt) > 0.12) { anyT = 0; anyAt = findAny(); }
    any.stand.copy(ctx.P.position); any.level = levelOf(ctx.P.position.y + 0.05); any.center.copy(anyAt ? anyAt.p : ctx.P.position); anyG.visible = !!anyAt; if (!anyAt) return;
    const kd = (lab.carrying || lab.bagged || {}).cam || 'bullet'; if (kd !== gKind) { gKind = kd; if (gCam) gCam.removeFromParent(); gCam = cameraMesh(kd).group; gCam.position.z = 0.0185; gCam.traverse(o => { if (o.isMesh) { o.material = gMat; o.castShadow = false; } }); anyG.add(gCam); }
    anyG.position.copy(anyAt.p); anyG.rotation.y = Math.atan2(anyAt.n.x, anyAt.n.z); gLine.scale.y = CAM_H - 0.12; gLine.position.set(0, -CAM_H / 2 - 0.05, 0.03); foot.position.set(0, -CAM_H + 0.015, 0.68);
  }
  function update(dt) {
    t += dt; updateAny(dt); path.update(dt); const c = lab.carrying, want = c && c.fit === 'cam' ? 'cam' : c && c.fit === 'out' ? 'out' : inHand() >= 0 ? 'cam' : ''; let n = 0;
    if (want) { const k = 1 + 0.12 * Math.sin(t * 4), py = ctx.P.position.y; for (const s of sp.values()) if (s.sub === want && !s.w && Math.abs(s.it.stand.y - py) < 1.6 && n < 40) { M4.compose(V().copy(s.p).addScaledVector(s.n, 0.022), s.g.quaternion, one.setScalar(k)); marks.setMatrixAt(n++, M4); } marks.instanceMatrix.needsUpdate = true; } marks.count = n;
    // narvonlar: qavat ko'rinayotgan bo'lsa; qo'ldagisi yonboshda, uzunasiga
    lads.forEach((q, i) => { if (W.lad[i] === 'hand') { const P = ctx.P, f = V(Math.sin(P.rotation.y), 0, Math.cos(P.rotation.y)), r = V(-f.z, 0, f.x); q.g.visible = !ctx.using(); q.g.position.copy(P.position).add(V(0, 0.78, 0)).addScaledVector(r, 0.36).addScaledVector(f, -0.72); q.g.quaternion.setFromRotationMatrix(M4.makeBasis(V(0, 1, 0), f, r)); } else q.g.visible = q.L == null ? Math.abs(ctx.P.position.y - q.fy) < 2.6 && bld.stairG.visible : bld.levels[q.L].visible; });
    if ((update.k = (update.k || 0) + dt) > 0.4) { update.k = 0; for (const s of sp.values()) if (s.w && (s.cam || s.led)) (s.cam ? s.cam.led : s.led).color.setHex(isOn(s.it.dev) ? 0x1fe08a : 0x3b434e); }
  }
  lab.setWallCost(() => W.items.filter(w => !w.s).reduce((a, w) => a + (prod(w.pid) || { price: 0 }).price, 0) + Math.round((lab.st.trunk || 0) * 2750));
  load();
  return { any, path, face, sp, load, anchor, route, trunkMesh, count, span, spanOf, checkLen, boost, boosterFor, update, climb, climbDown, setLadder, grab, putBack, inHand, take, aim, defAim, camOf, camState, STATE, chan, mountCam, mountOut, put, prod, lads, LHOME, get perch() { return perch; }, get used() { return used; }, get W() { return W; }, get cams() { return [...sp.values()].filter(s => s.sub === 'cam' && s.w); }, names: () => W.items.filter(w => w.pid !== 'roz2').map(w => w.name),
    // qo'lda narvon turganda birinchi shaxs qo'llari uni ushlaydi
    grip() { const i = inHand(); if (i < 0) return null; const g = lads[i].g; g.updateMatrixWorld(); return { R: g.localToWorld(V(0.23, 0.98, 0)), L: g.localToWorld(V(0.23, 1.28, 0)) }; } };
}
