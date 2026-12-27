// 3D bino xaritasi: uch qavat maketi. Devor, eshik, mebel, kabel va qurilmalar haqiqiy sahnaning o'zidan olinadi, shuning uchun xarita doim to'g'ri.
// Qavatlar bir-biridan ajralib ochiladi; xona yoki qurilma tanlansa ma'lumoti chiqadi, marshrut qo'yiladi yoki o'sha yerga yurib boriladi.
import * as THREE from 'three';
import { FH, LEVELS, LEVEL_NAME, SW, LAND, MID, LANE, RISER, HALL, levelOf } from './building.js';
import { PC_LOCAL } from './pcmodel.js';
import { nic, isOn } from '../net/engine.js';
import { t } from '../common/i18n.js';
import { createPeople } from './mappeople.js';
import { ACTS } from './live.js';
import { lessonById } from './lessons.js';
import { tintOf } from '../common/human3d.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const el = (n, a = {}, ...k) => { const e = document.createElement(n); for (const [x, v] of Object.entries(a)) { if (v == null || v === false) continue; if (x.startsWith('on')) e[x] = v; else if (x === 'html') e.innerHTML = v; else e.setAttribute(x, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c); return e; };
const ic = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// qurilma turlari: belgi, rang, nom
export const KIND = {
  pc: ['Kompyuterlar', '#2f5bea', ic('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>')],
  rack: ['Tarmoq shkaflari', '#0f8a7e', ic('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 9h14M5 15h14M8.500 6h.01M8.500 12h.01M8.500 18h.01"/>')],
  gear: ['Boshqa qurilmalar', '#4338ca', ic('<rect x="3" y="5" width="18" height="11" rx="2"/><path d="M2 19.500h20M9 9h6M9 12h3"/>')],
  wifi: ['Wi-Fi joylari', '#7a4fd0', ic('<path d="M4 9.500a12 12 0 0 1 16 0M7 13a7.500 7.500 0 0 1 10 0M10 16.500a3 3 0 0 1 4 0M12 20h.01"/>')],
  cable: ['Kabel stendlari', '#d9480f', ic('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M20 12h-5"/>')],
  shop: ["Do'kon va asboblar", '#c27803', ic('<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>')],
  cam: ['Kameralar', '#be185d', ic('<rect x="3" y="8" width="12" height="8" rx="2"/><path d="M15 11l6-3v8l-6-3"/>')],
  out: ['Devor rozetkalari', '#475569', ic('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M7.500 10h3.500v4H7.500zM13 10h3.500v4H13z"/>')],
  lad: ['Narvonlar', '#8a5a0b', ic('<path d="M9 3 6 21M15 3l3 18M8.300 8h7.400M7.600 12.500h8.800M6.900 17h10.200"/>')],
  board: ['Doska va ekranlar', '#0e7490', ic('<rect x="2.500" y="4" width="19" height="12.500" rx="1.800"/><path d="M6 12.500c1.500-4 3-4 4.200-1s2.300 2.500 3.800-1.500M8.500 20h7M12 16.500V20"/>')],
  riser: ['Kabel lotogi', '#64748b', ic('<path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8"/>')]
};
export const kindOf = it => it.kind === 'board' ? 'board' : it.kind === 'gear' ? 'gear' : it.kind === 'wall' ? (it.sub === 'lad' ? 'lad' : !it.dev ? null : it.sub === 'cam' ? 'cam' : it.sub === 'out' ? 'out' : 'rack') : it.kind === 'pc' ? 'pc' : it.kind === 'cablebox' ? 'cable' : it.kind === 'shop' || it.kind === 'toolbox' || it.kind === 'bench' ? 'shop' : it.kind === 'rack' ? (/^ap\d/.test(it.id) ? 'wifi' : 'rack') : null;
const FLOOR = { class: [0xc9dbf6, 0x35558c], office: [0xecd9bd, 0x7d6248], server: [0xbfe5dd, 0x1f6d66], hall: [0xe3e7ee, 0x3b4763], stair: [0xd5dae4, 0x46506a] };
const WALL = 1.1, WALK = 1.75;
const PIN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.200 7 13 7 13s7-7.800 7-13a7 7 0 0 0-7-7Zm0 9.600A2.600 2.600 0 1 1 12 6.400a2.600 2.600 0 0 1 0 5.200Z"/></svg>';
const ARROW = ic('<path d="M19 12H5M11 6l-6 6 6 6"/>'), CROSS = ic('<path d="M6 6l12 12M18 6 6 18"/>'), GO = ic('<path d="M13 4.500a1.500 1.500 0 1 1-.01 0M9 21l3-6-3-3 1-5 4 2 2 3M10 7l-3 2v3M12 15l3 2 1 4"/>');

// ctx: { player(), items, doors, cables, peers(), occ(), bld, world, rooms, findPath(S, T), route: { get(), set(d), clear() }, inside(it) → jihozlar, linksOf, walk(v), toast, me() → { nick, sp, sit }, admin() → bool, live (live.js) }
export function createMap3D(ctx) {
  let root = null, R = null, scene, cam, floors, link, raf = 0, sel = null, mode = 'all', hide = new Set(), q = '', last = 0, gap = FH, labels = [], hits = [], keepFocus = null, dirty = true, sheet = false, routeSig = '', cabSig = '', GAP = 7.4, adm = false, tab = 'rooms', folk = [], crew = null, follow = false, folkSig = '', folkT = 0, wide = false;
  const view = { th: -0.42, ph: 0.92, r: 34, at: V(0.5, 0, -1.6) }, goal = { th: -0.42, ph: 0.92, r: 34, at: V(0.5, 0, -1.6) }, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, small = () => innerWidth < 760;
  const dark = () => document.documentElement.classList.contains('dark');
  const mats = {}; const mat = (k, light, night, o = {}) => mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: dark() ? night : light, ...o }));
  const unit = new THREE.BoxGeometry(1, 1, 1), roomOf = it => { const p = it.stand, L = levelOf(p.y + 0.05), at = r => r.L === L && p.x >= r.r.x0 && p.x <= r.r.x1 && p.z >= r.r.z0 - 0.2 && p.z <= r.r.z1; return ctx.rooms.find(r => r.no && at(r)) || ctx.rooms.find(r => !r.no && at(r)); };      // xona, bo'lmasa yo'lak yoki zinapoya
  const nameOf = it => it.kind === 'pc' || (it.kind === 'wall' && it.dev) ? (it.dev ? it.dev.name : it.id) : it.label;

  // haqiqiy nuqta → maket: zinapoya va lotok qavatlar orasida cho'ziladi, qolgani o'z qavatida qoladi
  const tall = p => p.x > 9.22 || (Math.abs(p.x - RISER.x) < 0.12 && Math.abs(p.z - RISER.z) < 0.12), flr = y => clamp(Math.floor((y + 0.6) / FH), -1, 1);
  const place = (p, h = 0) => { if (tall(p)) return V(p.x, p.y / FH * gap + h, p.z); const f = flr(p.y); return V(p.x, f * gap + p.y - f * FH + h, p.z); };
  // chiziqni qavatlarga bo'lish: har bo'lak o'z qavati guruhida, qavatlararo bo'lak — link guruhida (y bo'yicha cho'ziladi)
  function split(pts) { const out = []; let c = null; for (const p of pts) { const k = tall(p) ? 'link' : flr(p.y); if (!c || c.k !== k) { const n = { k, p: [] }; if (c) { const a = c.p[c.p.length - 1]; if (k === 'link') n.p.push(a.clone()); else c.p.push(p.clone()); } out.push(c = n); } c.p.push(p.clone()); } return out.filter(s => s.p.length > 1); }
  function tube(pts, r, m, bag, h = 0.06) { let len = 0; for (const s of split(pts)) { const f = s.k === 'link' ? 0 : s.k, P = s.p.map(p => V(p.x, p.y - f * FH + h, p.z)).filter((p, i, a) => !i || p.distanceTo(a[i - 1]) > 0.02); if (P.length < 2) continue; const c = new THREE.CatmullRomCurve3(P, false, 'catmullrom', 0.05), L = c.getLength(), g = new THREE.TubeGeometry(c, Math.min(400, Math.max(4, Math.round(L * 5))), r, 6, false), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L + len); len += L; const o = new THREE.Mesh(g, m); o.renderOrder = r > 0.06 ? 3 : 1; (s.k === 'link' ? link : floors[s.k].g).add(o); bag.push(o); } return len; }
  const drop = bag => { for (const o of bag.splice(0)) { o.removeFromParent(); o.geometry.dispose(); } };

  // ---------- maket ----------
  function build() {
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(32, 1, 0.5, 320); floors = {}; link = new THREE.Group(); scene.add(link); for (const k in mats) delete mats[k]; hits = []; const n = dark();
    scene.add(new THREE.HemisphereLight(0xffffff, n ? 0x27324f : 0xb9c4d8, n ? 1.7 : 2.1)); const sun = new THREE.DirectionalLight(0xfff4e2, n ? 1.3 : 1.9); sun.position.set(-14, 30, 16); scene.add(sun);
    const wallM = mat('wall', 0xffffff, 0xaebbd8), capM = mat('cap', 0x24345f, 0xe6ecfb), furM = mat('fur', 0xc3a883, 0x8a7152), chairM = mat('chair', 0x3c5088, 0x5f78b8), rackM = mat('rack', 0x2a3346, 0x141b2c), deskM = mat('desk', 0xd9bd96, 0x9a7d5a), scrM = mat('scr', 0x1c2a4e, 0x0d1428), stepM = mat('step', 0xf2f4f8, 0x8d9bbd), M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion();
    const walls = [...ctx.bld.walls, ...ctx.world.wallList].map(w => new THREE.Box3().setFromObject(w)).filter(b => b.max.y - b.min.y > 2 && b.max.y - b.min.y < 5);
    const inst = (g, m, list) => { if (!list.length) return; const im = new THREE.InstancedMesh(unit, m, list.length); list.forEach(([x, y, z, w, h, d], i) => im.setMatrixAt(i, M4.compose(V(x, y, z), Q0, V(w, h, d)))); im.frustumCulled = false; g.add(im); return im; };
    for (const L of LEVELS) {
      const g = new THREE.Group(), y0 = L * FH, F = floors[L] = { g, off: 0, to: 0, rooms: [], doors: [] }; scene.add(g);
      for (const r of ctx.rooms) if (r.L === L) { const c = FLOOR[r.kind], w = r.r.x1 - r.r.x0, d = r.r.z1 - r.r.z0, m = new THREE.Mesh(unit, new THREE.MeshLambertMaterial({ color: c[n ? 1 : 0] })); if (r.kind === 'stair') { m.scale.set(w, 0.2, LAND - SW.z0); m.position.set((r.r.x0 + r.r.x1) / 2, -0.1, (SW.z0 + LAND) / 2); } else { m.scale.set(w, 0.2, d); m.position.set((r.r.x0 + r.r.x1) / 2, -0.1, (r.r.z0 + r.r.z1) / 2); } m.userData.room = r; m.userData.base = m.material.color.clone(); g.add(m); hits.push(m); F.rooms.push(m); }
      const W = walls.filter(b => Math.abs(b.min.y - y0) < 0.4).map(b => [(b.min.x + b.max.x) / 2, WALL / 2, (b.min.z + b.max.z) / 2, b.max.x - b.min.x, WALL, b.max.z - b.min.z]), sx = (SW.x0 + SW.x1) / 2;
      W.push([sx, WALL / 2, SW.z0 - 0.1, SW.x1 - SW.x0 + 0.4, WALL, 0.2], [SW.x1 + 0.1, WALL / 2, (SW.z0 + LAND) / 2, 0.2, WALL, LAND - SW.z0]);
      inst(g, wallM, W); inst(g, capM, W.map(([x, , z, w, , d]) => [x, WALL + 0.02, z, w + 0.01, 0.04, d + 0.01]));
      // eshiklar: ochiq-yopiqligi jonli
      for (const D of ctx.doors.list) if (D.L === L) for (const lf of D.leaves) { const h = new THREE.Group(), m = new THREE.Mesh(unit, new THREE.MeshLambertMaterial({ color: 0xa8683a })); h.position.set(D.x + lf.u, 0, D.z); m.scale.set(lf.w, WALL * 0.96, 0.08); m.position.set(-lf.s * lf.w / 2, WALL * 0.48, 0); h.add(m); g.add(h); F.doors.push({ D, lf, h, m }); }
      // mebel va jihozlar
      const items = ctx.items.filter(i => levelOf(i.stand.y + 0.05) === L), near = (b, i, r) => Math.abs((b.x0 + b.x1) / 2 - i.center.x) < r && Math.abs((b.z0 + b.z1) / 2 - i.center.z) < r, fur = [], ch = [], rk = [];
      for (const b of ctx.occ().furn) { if (Math.abs(b.y0 - y0) > 0.4) continue; const w = b.x1 - b.x0, d = b.z1 - b.z0, h = b.y1 - b.y0, one = [(b.x0 + b.x1) / 2, h / 2, (b.z0 + b.z1) / 2, w, h, d]; if (items.some(i => i.kind === 'pc' && near(b, i, 0.95) && w > 0.6)) continue; if (w < 0.5 && d < 0.5 && h < 1.15) { one[1] = 0.24; one[4] = 0.48; ch.push(one); } else (items.some(i => i.kind === 'rack' && near(b, i, 0.8)) ? rk : fur).push(one); }
      for (const i of items) if (i.kind === 'rack' && !rk.some(b => Math.hypot(b[0] - i.center.x, b[2] - i.center.z) < 0.8)) rk.push(/^ap\d/.test(i.id) ? [i.center.x, 0.95, i.center.z, 0.3, 0.3, 0.3] : [i.center.x, 0.62, i.center.z, 0.6, 0.7, 0.6]);
      for (const q of ctx.bld.tables || []) if (q.L === L) fur.push([q.x, 0.72, q.z, q.w, 0.08, q.len], [q.x, 0.34, q.z, 0.12, 0.68, q.len * 0.6]);
      inst(g, furM, fur); inst(g, chairM, ch); inst(g, rackM, rk);
      for (const i of items) if (i.kind === 'pc' && i.group) { const p = new THREE.Group(), B = PC_LOCAL.box, S = PC_LOCAL.screen, add = (m, x, y, z, w, h, d) => { const o = new THREE.Mesh(unit, m); o.scale.set(w, h, d); o.position.set(x, y, z); p.add(o); return o; }; i.group.getWorldQuaternion(p.quaternion); i.group.getWorldPosition(p.position); p.position.y = 0; add(deskM, (B.x0 + B.x1) / 2, 0.7, (B.z0 + B.z1) / 2, B.x1 - B.x0, 0.07, B.z1 - B.z0); for (const a of [B.z0 + 0.06, B.z1 - 0.06]) add(furM, (B.x0 + B.x1) / 2, 0.34, a, B.x1 - B.x0 - 0.1, 0.66, 0.05); add(scrM, S.x - 0.03, 0.74 + 0.3, S.z, 0.06, 0.4, 0.66); const s = add(new THREE.MeshBasicMaterial({ color: 0x5b8cff }), S.x + 0.005, 1.04, S.z, 0.012, 0.34, 0.6); add(rackM, PC_LOCAL.nic.x + 0.2, 0.95, PC_LOCAL.nic.z, 0.42, 0.44, 0.2); g.add(p); (F.scr ||= []).push([i, s]); }
      // bitta qavat ko'rinishida zinapoyaning boshlanishi ko'rinadi
      F.stub = new THREE.Group(); g.add(F.stub); if (L < 1) { const st = []; for (let k = 1; k < 7; k++) st.push([(LANE + SW.x1) / 2, k * 0.09, LAND + (k - 0.5) * 0.3, SW.x1 - LANE, k * 0.18, 0.3]); inst(F.stub, stepM, st); }
    }
    // qavatlarni bog'lovchi zinapoya
    const st = []; for (const L of [-1, 0]) { const b = L * FH; for (let k = 1; k < 10; k++) { st.push([(LANE + SW.x1) / 2, b + k * 0.18 - 0.06, LAND + (k - 0.5) * 0.3, SW.x1 - LANE - 0.1, 0.12, 0.3], [(SW.x0 + LANE) / 2, b + 1.8 + k * 0.18 - 0.06, MID - (k - 0.5) * 0.3, LANE - SW.x0 - 0.1, 0.12, 0.3]); } st.push([(SW.x0 + SW.x1) / 2, b + 1.74, (MID + SW.z1) / 2, SW.x1 - SW.x0, 0.12, SW.z1 - MID]); }
    inst(link, stepM, st); inst(link, mat('riser', 0x94a3b8, 0x7f90b5), [[RISER.x - 0.12, 0, RISER.z, 0.05, FH * 2, 0.05], [RISER.x + 0.12, 0, RISER.z, 0.05, FH * 2, 0.05]]);
    // o'quvchining o'zi
    crew = createPeople(scene);
    scene.background = new THREE.Color(n ? 0x141c33 : 0xe9eef7);
  }

  // ---------- kabellar va marshrut ----------
  const cabBag = [], wayBag = []; let wayTex = null, wayM = null, wayLen = 0, wayDest = null;
  function drawCables() { const s = [...ctx.cables.keys()].map(l => `${l.a.dev.name}${l.a.name}${l.b.dev.name}${l.b.name}`).join() + hide.has('cab'); if (s === cabSig) return; cabSig = s; drop(cabBag); if (hide.has('cab')) return; const seen = {}; for (const c of ctx.cables.values()) if (c.curve) tube(c.curve.getSpacedPoints(Math.min(160, Math.max(12, Math.round(c.len * 2)))), 0.035, seen[c.col] ||= new THREE.MeshBasicMaterial({ color: c.col }), cabBag, 0.03); }
  function drawWay() {
    const d = ctx.route.get(), p = ctx.player().position, s = d ? [d.id, levelOf(p.y + 0.05), Math.round(p.x), Math.round(p.z)].join() : ''; if (s === routeSig) return; routeSig = s; drop(wayBag); wayLen = 0; wayDest = d; if (!d) { paintWay(); return; }
    if (!wayTex) { const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d'); g.fillStyle = '#ff5a36'; g.fillRect(0, 0, 64, 8); g.fillStyle = '#ffd3c7'; g.fillRect(40, 0, 14, 8); wayTex = new THREE.CanvasTexture(c); wayTex.wrapS = THREE.RepeatWrapping; wayTex.colorSpace = THREE.SRGBColorSpace; wayTex.repeat.x = 1.2; wayM = new THREE.MeshBasicMaterial({ map: wayTex }); }
    const path = [p.clone(), ...(ctx.findPath(p.clone(), d.stand.clone()) || [])], den = []; path.forEach((v, i) => { if (i) { const a = path[i - 1], n = Math.max(1, Math.ceil(a.distanceTo(v) / 0.4)); for (let k = 1; k < n; k++) den.push(a.clone().lerp(v, k / n)); wayLen += Math.hypot(v.x - a.x, v.y - a.y, v.z - a.z); } den.push(v.clone()); }); if (den.length > 1) tube(den, 0.11, wayM, wayBag, 0.14); paintWay();
  }

  // ---------- odamlar: administratorga hamma, qolganlarga faqat xonadoshlari ----------
  const roomAt = p => { const L = levelOf(p.y + 0.3), hit = r => r.L === L && p.x >= r.r.x0 - 0.05 && p.x <= r.r.x1 + 0.05 && p.z >= r.r.z0 - 0.2 && p.z <= r.r.z1 + 0.05; return ctx.rooms.find(r => r.no && hit(r)) || ctx.rooms.find(r => !r.no && hit(r)) || null; };
  // xonaning qaysi qismida: eng yaqin jihoz
  const nearOf = p => { const r = roomAt(p), L = levelOf(p.y + 0.3); let b = null, bd = 2.4; for (const i of ctx.items) { if (!kindOf(i) || levelOf(i.stand.y + 0.05) !== L || roomOf(i) !== r) continue; const d = Math.min(Math.hypot(i.center.x - p.x, i.center.z - p.z), Math.hypot(i.stand.x - p.x, i.stand.z - p.z)); if (d < bd) { bd = d; b = i; } } return b; };
  const actOf = f => ['look', 'idle', 'work'].includes(f.act) && f.sp > 0.25 ? 'walk' : f.act;
  function readFolk() {
    const by = new Map(); if (adm) for (const f of ctx.live.people()) by.set(f.nick, f);
    for (const f of ctx.peers()) { const o = by.get(f.nick); by.set(f.nick, { act: 'look', what: '', ...o, nick: f.nick, x: f.x, y: f.y, z: f.z, ry: f.ry ?? (o ? o.ry : 0), sp: f.sp ?? 0, sit: f.sit ?? 0, mate: true }); }
    folk = [...by.values()].filter(f => adm || !q || f.nick.includes(q.toLowerCase())).sort((a, b) => a.nick < b.nick ? -1 : 1);
  }
  const folkHit = f => { if (!q || !adm) return true; const r = roomAt(f), s = `${f.nick} ${f.name || ''} ${f.grp || ''} ${r ? r.no + ' ' + r.name + ' ' + t(r.name) : ''} ${t(ACTS[actOf(f)] || '')}`.toLowerCase(); return q.toLowerCase().replace(/^@/, '').split(/\s+/).every(x => s.includes(x)); };
  const tint = n => '#' + tintOf(n).toString(16).padStart(6, '0');

  // ---------- belgilar va yozuvlar ----------
  const layer = el('div', { class: 'm3-l' });
  function makeLabels() {
    labels = []; layer.replaceChildren();
    for (const r of ctx.rooms) { if (!r.no && r.kind !== 'stair') continue; const b = el('button', { type: 'button', class: 'm3-r keepc' + (r.no ? '' : ' s'), onclick: () => pick({ room: r }) }, r.no ? el('b', {}, r.no) : null, el('span', {}, r.name), el('em', { class: 'm3-cn', hidden: '' })); layer.append(b); b.classList.toggle('sm', r.r.x1 - r.r.x0 < 7); labels.push({ e: b, room: r, L: r.L, p1: V((r.r.x0 + r.r.x1) / 2, 0, 5.7), p: V(r.kind === 'stair' ? 11.2 : (r.r.x0 + r.r.x1) / 2, r.no ? WALL + 0.5 : 0.7, r.kind === 'stair' ? -7 : (r.r.z0 + r.r.z1) / 2) }); }
    for (const it of ctx.items) { const k = kindOf(it); if (!k) continue; const L = levelOf(it.stand.y + 0.05), b = el('button', { type: 'button', class: 'm3-d keepc', style: `--c:${KIND[k][1]}`, title: t(nameOf(it)), 'aria-label': t(nameOf(it)), onclick: () => pick({ it }), html: KIND[k][2] }); layer.append(b); labels.push({ e: b, it, k, L, p: /^(cab|ap)\d/.test(it.id) ? V(it.center.x * 0.65 + it.stand.x * 0.35, 1.55, it.center.z) : V(it.center.x, 1.55, it.center.z) }); }
    for (const L of LEVELS) { const b = el('button', { type: 'button', class: 'm3-f keepc', onclick: () => setMode(L) }, el('b', {}, String(L + 2)), el('span', {}, 'qavat')); layer.append(b); labels.push({ e: b, floor: 1, L, p: V(-13.2, 0.4, 4.6) }); }
    const e = el('div', { class: 'm3-g keepc', html: PIN }); layer.append(e); labels.push({ e, pin: 1 });
  }
  const P0 = V(); let peerEl = new Map();
  function putLabels() {
    const w = R.domElement.clientWidth, h = R.domElement.clientHeight, put = (e, p, on, front = 0) => { P0.copy(p).project(cam); const x = (P0.x + 1) / 2 * w, y = (1 - P0.y) / 2 * h, v = on && P0.z < 1 && x > -80 && x < w + 80 && y > -60 && y < h + 60; if (e._v !== v) { e.style.display = v ? '' : 'none'; e._v = v; } if (v) { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; e.style.zIndex = front ? 900 : Math.round((1 - P0.z) * 20000) % 800; } };
    const tight = small() || innerHeight <= 520;          // kichik ekranda «Hammasi» ko'rinishida faqat xona raqamlari
    for (const l of labels) {
      if (l.pin) { const d = wayDest; put(l.e, d ? place(d.at || d.stand, d.at ? 0.8 : 1.4) : P0, !!d && (mode === 'all' || levelOf(d.stand.y + 0.05) === mode), 1); continue; }
      const F = floors[l.L], here = mode === 'all' || mode === l.L; let on = here && F.g.visible;
      if (l.it) on = on && (tab !== 'folk' || sel && (sel.it === l.it || sel.room && roomOf(l.it) === sel.room)) && !hide.has(l.k) && match(l.it) && (mode !== 'all' || !tight && l.k !== 'pc' && l.k !== 'wifi' || !!q || sel && sel.it === l.it || sel && sel.room && roomOf(l.it) === sel.room);
      if (l.floor) on = on && mode === 'all' && !small(); if (l.room && l.room.kind === 'stair' && mode === 'all') on = false;
      const s = sel && (l.it && sel.it === l.it || l.room && sel.room === l.room); if (l._s !== s) { l.e.classList.toggle('on', !!s); l._s = s; } const p = l.p1 && l.room.no && mode !== 'all' ? l.p1 : l.p; put(l.e, V(p.x, F.g.position.y + p.y, p.z), on, s);
    }
    const seen = new Set(); for (const f of folk) {
      let e = peerEl.get(f.nick); if (!e) { e = el(adm ? 'button' : 'div', { class: 'm3-u keepc', style: `--c:${tint(f.nick)}`, ...(adm ? { type: 'button', onclick: () => pick({ man: f.nick }) } : {}) }, el('b', { class: 'notr' }, '@' + f.nick), el('span', {})); peerEl.set(f.nick, e); layer.append(e); }
      const a = ACTS[actOf(f)]; if (adm && e._a !== a) { e._a = a; e.lastChild.textContent = a; } const s = !!sel && sel.man === f.nick; if (e._s !== s) { e._s = s; e.classList.toggle('on', s); }
      seen.add(f.nick); put(e, place(f, f.sit > 0.5 ? 2.2 : 2.65), (mode === 'all' || levelOf(f.y + 0.05) === mode) && folkHit(f), 1);
    } for (const [k, e] of peerEl) if (!seen.has(k)) { e.remove(); peerEl.delete(k); }
  }

  // ---------- tanlash ----------
  const match = it => { if (!q) return true; const r = roomOf(it), s = `${nameOf(it)} ${it.id} ${t(it.label)} ${r ? r.no + ' ' + r.name + ' ' + t(r.name) : ''} ${(ctx.inside(it) || []).map(d => d.name).join(' ')} ${it.dev && nic(it.dev) && nic(it.dev).ip || ''}`.toLowerCase(); return q.toLowerCase().split(/\s+/).every(x => s.includes(x)); };
  function setMode(m, fly = true) { mode = m; for (const L of LEVELS) floors[L].to = m === 'all' || L === m ? 0 : L > m ? 16 : -16; root.classList.toggle('all', m === 'all'); root.querySelectorAll('.m3-s button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === String(m)))); if (fly) home(); dirty = true; if (!sel) panel(); }
  const fit = (w, d) => { const a = R.domElement.clientWidth / Math.max(1, R.domElement.clientHeight), side = small() ? 0.98 : (1 - bar() / Math.max(700, R.domElement.clientWidth)) * 0.93; return Math.max(w / (0.574 * a * side), d / (0.574 * (small() ? (sheet ? 0.5 : 0.74) : 0.86))) * (adm && !small() ? 0.9 : 1); }, bar = () => wide ? 0 : 340;
  // tik ekranda bino uzunasiga buriladi: maket kattaroq ko'rinadi
  function home() { const tallS = small() && R.domElement.clientHeight > R.domElement.clientWidth; if (tallS) { Object.assign(goal, mode === 'all' ? { th: -0.95, ph: 0.95, r: fit(30.5, 33) } : { th: -1.42, ph: 0.5, r: fit(17, 28) }); goal.at.set(0.8, mode === 'all' ? 0 : mode * GAP, -1.4); return; } if (mode === 'all') Object.assign(goal, { th: -0.42, ph: 0.98, r: fit(33, 29) }), goal.at.set(0.6, 0, -1.6); else Object.assign(goal, { th: -0.1, ph: 0.62, r: fit(29.5, 18) }), goal.at.set(0.9, mode * GAP, -1.1); }
  function pick(s, fly = true) {
    follow = !!s.man; if (s.man) { const f = folk.find(x => x.nick === s.man); if (!f) return; sel = s; if (tab !== 'folk') { tab = 'folk'; pressTab(); } if (wide) setWide(false); setMode(levelOf(f.y + 0.05), false); goal.at.copy(place(f)); goal.r = fit(9.5, 8.5); goal.ph = 0.78; sheet = true; panel(); paint(); return; }
    if (tab === 'folk' && s.room) { sel = null; paint(); flyRoom(s.room); panel(); return; }
    sel = s; const L = s.room ? s.room.L : levelOf(s.it.stand.y + 0.05); if (mode !== 'all' && mode !== L) setMode(L, false); else if (mode === 'all' && s.it) setMode(L, false);
    if (fly) { const c = s.room ? [(s.room.r.x0 + s.room.r.x1) / 2, s.room.kind === 'stair' ? -6 : (s.room.r.z0 + s.room.r.z1) / 2] : [s.it.center.x, s.it.center.z]; goal.at.set(c[0], (mode === 'all' ? L : mode) * GAP, c[1]); goal.r = Math.min(goal.r, s.room ? fit(15, 13) : fit(9, 8)); goal.ph = 0.72; }
    sheet = true; panel(); paint();
  }
  const paint = () => { for (const L of LEVELS) for (const m of floors[L].rooms) { m.material.color.copy(m.userData.base); if (sel && sel.room === m.userData.room) m.material.color.lerp(new THREE.Color(0xffc94a), 0.6); } };
  const distTo = st => { const p = ctx.player().position.clone(), path = ctx.findPath(p, st.clone()); if (!path) return null; let n = 0, a = p; for (const v of path) { n += Math.hypot(v.x - a.x, v.y - a.y, v.z - a.z); a = v; } return n; };
  const destOf = s => s.room ? { id: 'r' + s.room.L + (s.room.no || s.room.kind), stand: V(s.room.at[0], s.room.L * FH, s.room.at[1]), name: s.room.no ? `${s.room.no} — ${s.room.name}` : s.room.name } : { id: s.it.id, stand: s.it.stand.clone(), at: s.it.center.clone(), name: nameOf(s.it), it: s.it };

  // ---------- yon panel ----------
  const row = (icon, c, name, sub, on, key) => el('button', { type: 'button', class: 'm3-i', onclick: on, 'data-k': key }, el('i', { class: 'keepc', style: `--c:${c}`, html: icon }), el('span', {}, el('b', {}, name), sub ? el('small', {}, ...[].concat(sub)) : null));
  const devSub = it => { if (it.kind === 'pc') { const i = nic(it.dev); return [i && i.ip ? el('span', { class: 'notr' }, i.ip) : 'IP manzil berilmagan', ' · ', i && i.link ? 'tarmoqqa ulangan' : 'kabel ulanmagan'].map(x => typeof x === 'string' && x !== ' · ' ? el('span', {}, x) : x); } const n = (ctx.inside(it) || []).length; return it.kind === 'rack' ? [el('span', {}, n ? `${n} ta qurilma` : "Bo'sh")] : null; };
  function panel() {
    const box = root.querySelector('.m3-b'); root.classList.toggle('open', sheet); root.classList.toggle('det', !!sel);  box.classList.remove('in'); void box.offsetWidth; box.classList.add('in'); box.scrollTop = 0; folkSig = ''; root.classList.toggle('fk', tab === 'folk');
    if (tab === 'folk' && (!sel || sel.man)) { folkPanel(box); return; }
    if (sel) { box.replaceChildren(details()); return; }
    const L = mode, out = []; for (const r of ctx.rooms) { if (L !== 'all' && r.L !== L) continue; const its = ctx.items.filter(i => roomOf(i) === r && kindOf(i) && !hide.has(kindOf(i)) && match(i)), nm = `${r.no} ${r.name} ${t(r.name)}`.toLowerCase().includes(q.toLowerCase()); if ((q && !nm || !r.no) && !its.length) continue; out.push(el('section', {}, el('button', { type: 'button', class: 'm3-h', onclick: () => pick({ room: r }) }, el('b', {}, r.no || `${r.L + 2}-qavat`), el('span', {}, r.name), el('small', { class: 'notr' }, String(its.length))), q || L !== 'all' ? its.map(i => row(KIND[kindOf(i)][2], KIND[kindOf(i)][1], el('span', { class: i.kind === 'pc' ? 'notr' : null }, nameOf(i)), devSub(i), () => pick({ it: i }), i.id)) : null)); }
    box.replaceChildren(...(out.length ? out : [el('p', { class: 'm3-e' }, 'Hech narsa topilmadi. Boshqa nom yozing yoki filtrni yoqing.')]));
  }
  // odamlar ro'yxati va bitta odam haqida: ma'lumot o'zgargandagina qayta chiziladi, o'qiyotgan joyingiz siljimaydi
  const lesOf = f => { const L = f.les && lessonById(f.les.id); return L ? { t: L.title, k: Math.min(f.les.k, L.steps.length), n: L.steps.length } : null; };
  const placeOf = f => { const r = roomAt(f), i = nearOf(f); return [r ? (r.no ? [el('span', { class: 'notr' }, r.no + ' '), el('span', {}, r.name)] : [el('span', {}, `${r.L + 2}-qavat`), ' ', el('span', {}, r.name)]) : [el('span', {}, "Yo'lak")], i]; };
  const face = f => el('i', { class: 'm3-av keepc notr', style: `--c:${tint(f.nick)}` }, (f.name || f.nick)[0].toUpperCase());
  function folkPanel(box) {
    const man = sel && sel.man && folk.find(f => f.nick === sel.man), err = ctx.live.error, sig = man ? JSON.stringify([man.nick, actOf(man), man.what, man.les, man.mins, (roomAt(man) || {}).no, (nearOf(man) || {}).id, follow, man.ago > 15]) : sel ? 'gone' + sel.man : err + ctx.live.loaded + q + mode + JSON.stringify(folk.map(f => [f.nick, actOf(f), f.what, f.les, (roomAt(f) || {}).no, levelOf(f.y + 0.05), (nearOf(f) || {}).id]));
    if (sig === folkSig) return; folkSig = sig; const top = box.scrollTop, fk = document.activeElement && box.contains(document.activeElement) && document.activeElement.dataset.k;
    if (sel) {
      const back = el('button', { type: 'button', class: 'm3-bk', 'data-k': 'back', onclick: () => { sel = null; follow = false; paint(); setMode('all'); panel(); }, html: ARROW }, el('span', {}, 'Hamma odamlar'));
      if (!man) box.replaceChildren(el('div', { class: 'm3-det' }, back, el('p', { class: 'm3-e' }, el('b', { class: 'notr' }, '@' + sel.man), ' ', el('span', {}, 'laboratoriyadan chiqdi.')))); else {
        const [pl, it] = placeOf(man), L = lesOf(man), a = actOf(man);
        box.replaceChildren(el('div', { class: 'm3-det' }, back, el('div', { class: 'm3-who' }, face(man), el('div', {}, el('h2', { class: 'notr' }, man.name || '@' + man.nick), el('small', { class: 'notr' }, [man.name ? '@' + man.nick : '', man.grp].filter(Boolean).join(', ')))),
          el('p', { class: 'm3-act a-' + a }, el('span', {}, ACTS[a]), man.what && a !== 'walk' ? el('b', { class: 'notr' }, man.what) : null),
          el('div', { class: 'm3-a' }, el('button', { type: 'button', 'data-k': 'fol', class: 'm3-go' + (follow ? ' off' : ''), 'aria-pressed': String(follow), onclick: () => { follow = !follow; if (follow) goal.r = fit(9.5, 8.5); folkPanel(box); } }, el('i', { html: ic('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/>') }), el('span', {}, follow ? "Kuzatishni to'xtatish" : 'Kuzatish')), el('button', { type: 'button', class: 'm3-w', 'data-k': 'go', onclick: () => { const v = V(man.x, levelOf(man.y + 0.05) * FH, man.z); close(); ctx.walk(v); } }, el('i', { html: GO }), el('span', {}, 'Yoniga borish'))),
          el('dl', {}, line('Xona', el('span', {}, ...pl)), it ? line('Yonida', el('span', { class: it.kind === 'pc' ? 'notr' : null }, nameOf(it))) : null, L ? line("Mashg'ulot", el('span', {}, L.t)) : null, L ? line('Bajarilgan qadam', el('span', { class: 'notr' }, `${L.k} / ${L.n}`), L.k >= L.n ? 'ok' : '') : null, man.room ? line('Jamoaviy xona', el('span', { class: 'notr' }, man.room)) : null, man.mins != null ? line('Laboratoriyada', el('span', {}, man.mins < 1 ? 'hozir kirdi' : `${man.mins} daqiqa`)) : null),
          man.ago > 15 ? el('p', { class: 'm3-e' }, 'Aloqa sust: oxirgi joyi ko\'rsatilmoqda.') : null, L ? el('div', { class: 'm3-bar', role: 'img', 'aria-label': `${L.k} / ${L.n}` }, el('i', { style: `width:${L.n ? L.k / L.n * 100 : 0}%` })) : null, el('a', { class: 'm3-pr', 'data-k': 'prof', href: 'profil.html?u=' + encodeURIComponent(man.nick), target: '_blank', rel: 'noopener' }, 'Profilini ochish')));
      }
    } else {
      const F = folk.filter(f => folkHit(f) && (mode === 'all' || levelOf(f.y + 0.05) === mode)), out = [], groups = new Map(); for (const f of F) { const r = roomAt(f), k = r || 'hall'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(f); }
      for (const [r, list] of [...groups].sort((a, b) => ctx.rooms.indexOf(a[0]) - ctx.rooms.indexOf(b[0]))) out.push(el('section', {}, el('button', { type: 'button', class: 'm3-h', 'data-k': 'r' + (r.no || r.kind) + r.L, onclick: () => r !== 'hall' && flyRoom(r) }, el('b', {}, r === 'hall' ? '' : r.no || `${r.L + 2}-qavat`), el('span', {}, r === 'hall' ? "Yo'lak" : r.name), el('small', { class: 'notr' }, String(list.length))), ...list.map(f => { const L = lesOf(f), a = actOf(f), i = nearOf(f); return el('button', { type: 'button', class: 'm3-i m3-fi', 'data-k': 'f' + f.nick, onclick: () => pick({ man: f.nick }) }, face(f), el('span', {}, el('b', { class: 'notr' }, f.name || '@' + f.nick), el('small', {}, el('span', {}, ACTS[a]), f.what && a !== 'walk' ? el('span', { class: 'notr' }, ' ' + f.what) : i && a !== 'walk' ? [', ', el('span', { class: i.kind === 'pc' ? 'notr' : null }, nameOf(i))] : null), L ? el('span', { class: 'm3-bar', role: 'img', 'aria-label': `${L.k} / ${L.n}` }, el('i', { style: `width:${L.n ? L.k / L.n * 100 : 0}%` })) : null)); })));
      if (!out.length) out.push(err === 'sql' ? el('div', { class: 'm3-e' }, el('p', {}, "Jonli kuzatuv hali yoqilmagan. Supabase SQL Editor'da shu faylni ishga tushiring:"), el('p', {}, el('b', { class: 'notr' }, 'supabase/jonli_xarita.sql'))) : el('p', { class: 'm3-e' }, err === 'net' ? "Serverga ulanib bo'lmadi. Internetni tekshiring: ro'yxat o'zi yangilanadi." : !ctx.live.loaded ? 'Yuklanmoqda…' : q || mode !== 'all' ? "Bu yerda hozir hech kim yo'q." : "Laboratoriyada hozir sizdan boshqa hech kim yo'q. Kimdir kirsa, shu yerda va xaritada darhol ko'rinadi."));
      box.replaceChildren(...out);
    }
    box.scrollTop = top; if (fk) { const e = [...box.querySelectorAll('[data-k]')].find(x => x.dataset.k === fk); if (e) e.focus({ preventScroll: true }); }
  }
  const flyRoom = r => { setMode(r.L, false); goal.at.set((r.r.x0 + r.r.x1) / 2, r.L * GAP, r.kind === 'stair' ? -6 : (r.r.z0 + r.r.z1) / 2); goal.r = fit(15, 13); goal.ph = 0.72; };
  function setTab(k) { tab = k; sel = null; follow = false; paint(); pressTab(); panel(); home(); }
  const pressTab = () => root.querySelectorAll('.m3-tb button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === tab)));
  function setWide(v) { wide = v; root.classList.toggle('wide', v); const b = root.querySelector('.m3-fo'); if (b) { b.setAttribute('aria-expanded', String(!v)); b.setAttribute('aria-label', t(v ? "Ro'yxatni ko'rsatish" : "Ro'yxatni yashirish")); } if (!sel) home(); }
  function folkTick(dt) {
    readFolk(); const p = ctx.player(), m = ctx.me(), L = levelOf(p.position.y + 0.05), pulse = calm() ? 0.2 : (last / 1600) % 1;
    crew.update([{ key: '@me', me: true, at: place(p.position), ry: p.rotation.y, sp: 0, sit: m.sit, act: m.act, show: mode === 'all' || mode === L }, ...folk.map(f => ({ key: f.nick, at: place(f), ry: f.ry, sp: f.sp, sit: f.sit, act: actOf(f), on: !!sel && sel.man === f.nick, show: (mode === 'all' || levelOf(f.y + 0.05) === mode) && folkHit(f) }))], dt, pulse);
    if (sel && sel.man && follow) { const f = folk.find(x => x.nick === sel.man); if (f) { const l = levelOf(f.y + 0.05); if (mode !== 'all' && mode !== l) setMode(l, false); goal.at.copy(place(f)); } }
    if ((folkT -= dt) > 0) return; folkT = 0.4; if (!adm) return; const n = root.querySelector('.m3-tb small'); if (n.textContent !== String(folk.length)) n.textContent = String(folk.length); if (tab === 'folk' && (!sel || sel.man)) folkPanel(root.querySelector('.m3-b'));
    for (const l of labels) if (l.room) { const c = folk.filter(f => roomAt(f) === l.room).length, e = l.e.querySelector('.m3-cn'); if (l._c !== c) { l._c = c; e.hidden = !c; e.textContent = `${c} kishi`; } }
  }
  const line = (k, v, c) => el('div', { class: 'm3-v' + (c ? ' ' + c : '') }, el('dt', {}, k), el('dd', {}, v));
  function details() {
    const d = destOf(sel), n = distTo(d.stand), L = levelOf(d.stand.y + 0.05), cur = ctx.route.get(), same = cur && cur.id === d.id, dl = el('dl', {}), more = [], r = sel.room || roomOf(sel.it);
    if (sel.room) { const its = ctx.items.filter(i => roomOf(i) === r && kindOf(i)), D = ctx.doors.list.find(x => x.L === r.L && r.door && x.id === r.L + r.door.id), w = r.r.x1 - r.r.x0, h = r.r.z1 - r.r.z0; dl.append(line('Qavat', LEVEL_NAME[r.L])); if (r.no) dl.append(line('Maydon', el('span', { class: 'notr' }, `${w} × ${h} m`)), line('Eshik', D ? (D.to ? 'Ochiq' : 'Yopiq') : '—', D && D.to ? 'ok' : ''), line('Kompyuterlar', String(its.filter(i => i.kind === 'pc').length)), line('Tarmoqda', el('span', { class: 'notr' }, `${its.filter(i => i.kind === 'pc' && nic(i.dev) && nic(i.dev).link).length} / ${its.filter(i => i.kind === 'pc').length}`)));
      if (its.length) more.push(el('h3', {}, r.no ? 'Xonadagi jihozlar' : 'Shu yerdagi jihozlar'), ...its.map(i => row(KIND[kindOf(i)][2], KIND[kindOf(i)][1], el('span', { class: i.kind === 'pc' ? 'notr' : null }, nameOf(i)), devSub(i), () => pick({ it: i }), i.id))); }
    else { const it = sel.it, k = kindOf(it); dl.append(line('Qavat', LEVEL_NAME[L]), line('Xona', r ? el('span', {}, el('span', { class: 'notr' }, r.no + ' '), el('span', {}, r.name)) : "Yo'lak"), line('Turi', KIND[k][0]));
      if (it.kind === 'pc') { const i = nic(it.dev), o = i && i.link && (i.link.a === i ? i.link.b : i.link.a), pw = isOn(it.dev); dl.append(line('Holati', pw ? 'Yoqilgan' : "O'chiq", pw ? 'ok' : 'bad'), line('IP manzil', i && i.ip ? el('span', { class: 'notr' }, i.ip) : 'Berilmagan'), line('Ulangan', o ? el('span', { class: 'notr' }, `${o.dev.name} ${o.name}`) : "Hech qayerga", o ? 'ok' : 'bad')); }
      if (it.kind === 'rack') { const ds = ctx.inside(it) || []; dl.append(line('Qurilmalar', String(ds.length))); if (ds.length) more.push(el('h3', {}, 'Ichidagi qurilmalar'), ...ds.map(x => { const pr = [...x.ifaces.values()], up = pr.filter(p => p.link).length; return el('div', { class: 'm3-x notr' }, el('i', { class: isOn(x) ? 'on' : '' }), el('b', {}, x.name), el('small', {}, `${up} / ${pr.length} port`)); })); else more.push(el('p', { class: 'm3-e' }, "Bu yer bo'sh. Do'kondan qurilma olib, shu yerga o'rnating.")); }
      if (it.kind === 'cablebox') more.push(el('p', { class: 'm3-e' }, "Bu yerdan kabel olinadi: to'g'ri, kesishgan va konsol.")); if (it.kind === 'shop') more.push(el('p', { class: 'm3-e' }, 'Router, kommutator, server va boshqa jihozlar shu yerda sotib olinadi.')); }
    if (n != null) dl.append(line('Masofa', el('span', { class: 'notr' }, `${Math.max(1, Math.round(n))} m`)), line('Yurish vaqti', el('span', {}, `${Math.max(1, Math.round(n / WALK))} soniya`)));
    const set = el('button', { type: 'button', class: 'm3-go' + (same ? ' off' : ''), disabled: n == null, onclick: () => { if (same) ctx.route.clear(); else { ctx.route.set(d); if (small()) sheet = false; setMode(levelOf(ctx.player().position.y + 0.05) === L ? L : 'all'); } routeSig = '?'; drawWay(); panel(); } }, el('i', { html: same ? CROSS : PIN }), el('span', {}, same ? 'Bekor qilish' : "Marshrut qo'yish")), go = el('button', { type: 'button', class: 'm3-w', disabled: n == null, onclick: () => { close(); ctx.walk(d.stand.clone()); } }, el('i', { html: GO }), el('span', {}, 'Yurib borish'));
    return el('div', { class: 'm3-det' }, el('button', { type: 'button', class: 'm3-bk', onclick: () => { sel = null; paint(); home(); panel(); }, html: ARROW }, el('span', {}, 'Hamma xonalar')), el('h2', {}, sel.room && r.no ? el('b', { class: 'notr' }, r.no) : null, el('span', { class: sel.it && sel.it.kind === 'pc' ? 'notr' : null }, sel.room ? r.name : nameOf(sel.it))), el('div', { class: 'm3-a' }, set, go), n == null ? el('p', { class: 'm3-e' }, "Yo'l topilmadi: oradagi eshik yoki jihoz to'sib turibdi.") : null, dl, ...more);
  }
  function paintWay() { const b = root && root.querySelector('.m3-y'); if (!b) return; b.classList.toggle('on', !!wayDest); if (wayDest) b.replaceChildren(el('i', { html: PIN }), el('span', {}, el('b', {}, wayDest.name), el('small', { class: 'notr' }, `${Math.round(wayLen)} m`)), el('button', { type: 'button', 'aria-label': t('Marshrutni bekor qilish'), onclick: () => { ctx.route.clear(); routeSig = '?'; drawWay(); if (sel) panel(); }, html: CROSS })); }

  // ---------- boshqarish: sudrash, aylantirish, yaqinlashtirish ----------
  function controls(c) {
    const pt = new Map(); let moved = 0, pinch = 0, mid = null; const pan = (dx, dy) => { const k = goal.r / R.domElement.clientHeight * 0.6, s = Math.sin(goal.th), n = Math.cos(goal.th); goal.at.x += (-dx * n - dy * s) * k; goal.at.z += (dx * s - dy * n) * k; goal.at.x = clamp(goal.at.x, -13, 14); goal.at.z = clamp(goal.at.z, -9, 6); }, zoom = f => { goal.r = clamp(goal.r * f, 7, 130); };
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; mid = null; };
    c.onpointermove = e => { const p = pt.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pt.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pinch) zoom(pinch / Math.max(1, d)); if (mid) pan(m[0] - mid[0], m[1] - mid[1]); pinch = d; mid = m; }
      else if (e.buttons & 2 || e.shiftKey) pan(dx, dy); else { goal.th -= dx * 0.006; goal.ph = clamp(goal.ph - dy * 0.005, 0.08, 1.38); } };
    c.onpointerup = c.onpointercancel = e => { const had = pt.delete(e.pointerId); pinch = 0; mid = null; if (!had || moved > 6 || e.type === 'pointercancel' || pt.size) return; const r = c.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const h = ray.intersectObjects(hits.filter(m => m.parent.visible && (mode === 'all' || m.userData.room.L === mode)), false)[0]; if (h) pick({ room: h.object.userData.room }, true); };
    c.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.0011)); }, { passive: false }); c.oncontextmenu = e => e.preventDefault(); return zoom;
  }
  function frame(now) {
    if (!root) return; raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; tick(dt); }
  function tick(dt) {
    const c = R.domElement, w = c.clientWidth, h = c.clientHeight, k = calm() ? 1 : 1 - Math.exp(-dt * 7), slow = calm() ? 1 : 1 - Math.exp(-dt * 4.2); if (!w || !h) return; const pr = Math.min(2, devicePixelRatio || 1); if (c._w !== w || c._h !== h || c._p !== pr) { c._w = w; c._h = h; c._p = pr; R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; if (!sel) home(); }
    gap += (GAP - gap) * slow; for (const L of LEVELS) { const F = floors[L]; F.off += (F.to - F.off) * k; F.g.position.y = L * gap + F.off; F.g.visible = Math.abs(F.off) < 11; F.stub.visible = mode !== 'all'; for (const d of F.doors) { d.h.rotation.y = d.lf.a; d.m.material.color.set(d.D.to ? 0x27a567 : 0xa8683a); } for (const [i, s] of F.scr || []) s.material.color.set(!isOn(i.dev) ? 0x39435e : nic(i.dev) && nic(i.dev).link ? 0x5be08f : 0x6f9bff); }
    link.scale.y = gap / FH; link.visible = mode === 'all' && Math.abs(floors[1].off) + Math.abs(floors[-1].off) < 1.5;
    view.th += (goal.th - view.th) * k; view.ph += (goal.ph - view.ph) * k; view.r += (goal.r - view.r) * k; root.classList.toggle('far', view.r > (small() ? 52 : 60)); view.at.lerp(goal.at, k); cam.position.set(view.at.x + view.r * Math.sin(view.ph) * Math.sin(view.th), view.at.y + view.r * Math.cos(view.ph), view.at.z + view.r * Math.sin(view.ph) * Math.cos(view.th)); cam.lookAt(view.at);
    // panel yopib turgan joy hisobga olinadi: maket bo'sh joyning o'rtasida turadi
    const bx = small() ? 0 : bar(), by = small() ? (sheet ? h * 0.36 : 96) : 0; cam.setViewOffset(w, h, -bx / 2, by / 2, w, h); cam.updateMatrixWorld();
    folkTick(dt);
    drawCables(); drawWay(); if (wayTex && !calm()) wayTex.offset.x -= dt * 0.9; putLabels(); R.render(scene, cam);
  }

  // ---------- ochish va yopish ----------
  function open(L) {
    if (root) return; adm = !!ctx.admin(); GAP = adm ? 8.6 : 7.4; tab = adm ? 'folk' : 'rooms'; wide = follow = false; folk = []; folkSig = ''; folkT = 0; if (adm) ctx.live.watch(true); if (document.pointerLockElement) document.exitPointerLock(); keepFocus = document.activeElement; sel = null; q = ''; sheet = !small(); cabSig = routeSig = '?'; gap = calm() ? GAP : FH; ctx.occ().furn.length || ctx.occ().measure();
    const cv = el('canvas', { class: 'm3-c', 'aria-label': t('Bino xaritasi'), role: 'img' });
    try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { ctx.toast('3D xarita bu qurilmada ochilmadi', 'warn'); ctx.live.watch(false); return; }
    const inp = el('input', { type: 'search', placeholder: t(adm ? 'Odam, xona yoki qurilma' : 'Xona, qurilma yoki IP'), 'aria-label': t('Qidirish'), oninput: () => { q = inp.value.trim(); sel = null; paint(); panel(); }, onfocus: () => { if (small() && !sheet) { sheet = true; panel(); } } });
    const cnt = k => ctx.items.filter(i => kindOf(i) === k).length, chip = (k, name, c, n) => { const b = el('button', { type: 'button', 'aria-pressed': String(!hide.has(k)), style: `--c:${c}`, onclick: () => { hide.has(k) ? hide.delete(k) : hide.add(k); b.setAttribute('aria-pressed', String(!hide.has(k))); if (!sel) panel(); } }, el('i', { class: 'keepc' }), el('span', {}, name), n == null ? null : el('small', { class: 'notr' }, String(n))); return b; };
    const zoomBtn = {}, seg = el('div', { class: 'm3-s', role: 'group', 'aria-label': t('Qavat') }, ...[['all', 'Hammasi'], [1, '3'], [0, '2'], [-1, '1']].map(([m, n]) => el('button', { type: 'button', 'data-m': String(m), 'aria-pressed': 'false', title: m === 'all' ? null : t(LEVEL_NAME[m]), 'aria-label': m === 'all' ? null : t(LEVEL_NAME[m]), onclick: () => { sel = null; paint(); setMode(m); panel(); } }, n)));
    root = el('div', { id: 'map3', class: adm ? 'adm' : null, role: 'dialog', 'aria-modal': 'true', 'aria-label': t('Bino xaritasi') }, cv, layer,
      el('div', { class: 'm3-t' }, el('h1', {}, 'Bino xaritasi'), seg, el('button', { type: 'button', class: 'm3-q', 'aria-label': t('Yopish'), onclick: () => close(), html: CROSS })),
      el('aside', { class: 'm3-p' }, el('button', { type: 'button', class: 'm3-hd', 'aria-label': t("Ro'yxatni ochish yoki yopish"), onclick: () => { sheet = !sheet; root.classList.toggle('open', sheet); if (!sel) home(); } }), el('div', { class: 'm3-n' }, adm ? el('div', { class: 'm3-tb', role: 'group', 'aria-label': t("Ro'yxat turi") }, ...[['folk', 'Odamlar'], ['rooms', 'Xonalar']].map(([k, n]) => el('button', { type: 'button', 'data-t': k, 'aria-pressed': String(k === tab), onclick: () => setTab(k) }, el('span', {}, n), k === 'folk' ? el('small', { class: 'notr' }, '0') : null))) : null, inp, el('div', { class: 'm3-k', role: 'group', 'aria-label': t("Xaritada ko'rsatish") }, ...Object.entries(KIND).filter(([k]) => k !== 'riser').map(([k, [n, c]]) => chip(k, n, c, cnt(k))), chip('cab', 'Kabellar', '#2563eb', ctx.cables.size))), el('div', { class: 'm3-b' })),
      adm ? el('button', { type: 'button', class: 'm3-fo', 'aria-expanded': 'true', 'aria-label': t("Ro'yxatni yashirish"), onclick: () => setWide(!wide), html: ic('<path d="M15 5l-7 7 7 7"/>') }) : el('p', { class: 'm3-pv' }, "Laboratoriyadagi joyingiz administratorga ko'rinadi"),
      el('div', { class: 'm3-y' }),
      el('div', { class: 'm3-z' }, el('button', { type: 'button', 'aria-label': t('Yaqinlashtirish'), onclick: () => zoomBtn.f(0.8), html: ic('<path d="M12 5v14M5 12h14"/>') }), el('button', { type: 'button', 'aria-label': t('Uzoqlashtirish'), onclick: () => zoomBtn.f(1.25), html: ic('<path d="M5 12h14"/>') }), el('button', { type: 'button', 'aria-label': t('Men turgan joy'), title: t('Men turgan joy'), onclick: () => { const p = ctx.player().position, l = levelOf(p.y + 0.05); sel = null; paint(); setMode(l, false); goal.at.set(p.x, l * GAP, p.z); goal.r = fit(11, 9); goal.ph = 0.7; panel(); }, html: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>') })));
    document.body.append(root); document.body.classList.add('map3-on'); build(); makeLabels(); zoomBtn.f = controls(cv); setMode(L === undefined ? 'all' : L); Object.assign(view, { th: goal.th - (calm() ? 0 : 0.5), ph: goal.ph, r: goal.r * (calm() ? 1 : 1.18) }); view.at.copy(goal.at); panel(); drawWay(); last = performance.now(); raf = requestAnimationFrame(frame); addEventListener('keydown', keys, true); if (!small()) root.querySelector('.m3-q').focus({ preventScroll: true });
  }
  const keys = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (sel) { sel = null; follow = false; paint(); home(); panel(); } else close(); return; } if (/INPUT/.test(e.target.tagName)) { e.stopPropagation(); return; } if (e.code === 'KeyM') { e.preventDefault(); close(); } else if (/^Arrow/.test(e.code)) { e.preventDefault(); const k = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.code]; goal.th += k[0]; goal.ph = clamp(goal.ph + k[1], 0.08, 1.38); } if (e.key !== 'Tab' && e.key !== 'Enter' && e.key !== ' ') e.stopPropagation(); if (e.key === 'Tab') { const f = [...root.querySelectorAll('.m3-t button, .m3-p input, .m3-p button, .m3-y button, .m3-z button')].filter(x => x.offsetParent), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } };
  function close() { if (!root) return; cancelAnimationFrame(raf); ctx.live.watch(false); crew.dispose(); crew = null; removeEventListener('keydown', keys, true); drop(cabBag); drop(wayBag); scene.traverse(o => { if (o.isMesh && o.geometry !== unit) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material) o.material.dispose(); }); R.dispose(); R.forceContextLoss(); R = null; wayTex && wayTex.dispose(); wayTex = null; for (const e of peerEl.values()) e.remove(); peerEl.clear(); root.remove(); root = null; document.body.classList.remove('map3-on'); keepFocus && keepFocus.focus && keepFocus.focus({ preventScroll: true }); }
  return { open, close, get isOpen() { return !!root; }, pick, setMode, setTab, setWide, tick, place, roomOf, get folk() { return folk; }, get crew() { return crew; }, get view() { return { ...view, at: view.at.clone() }; }, get tab() { return tab; }, get follow() { return follow; }, get sel() { return sel; }, get mode() { return mode; }, get wayLen() { return wayLen; }, get labels() { return labels; }, get info() { return R && R.info.render; }, split };
}
