// 3D laboratoriyalarda (OXU xona, VR laboratoriya) boshqa ishtirokchilarni ko'rsatish: o'sha labdagi haqiqiy skeletli inson modeli,
// ism va nima qilayotgani yozuvi, yurish, o'tirish, qo'llar (kabel/detal/klaviatura) — hammasi real vaqtda uzatiladi.
// Pose: { x,y,z, ry (model burilishi), sp (yurish tezligi 0..1), sit, lean, hr:[x,y,z]|null, hl, gr (ushlash 0..1), txt (faoliyat), pr ('cable'|'item'), col }
import * as THREE from 'three';
import { AvatarStudent } from '../vrlab/avatar.js';

const hueOf = nick => { let h = 0; for (const c of nick) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ism yorlig'i: ism va (bo'lsa) faoliyat
function makeTag(nick) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 112; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(0.56, 0.196, 1); s.renderOrder = 20;
  s.userData = { c, t, nick, txt: null }; drawTag(s, ''); return s;
}
function drawTag(s, txt) {
  const u = s.userData; if (u.txt === txt) return; u.txt = txt;
  const x = u.c.getContext('2d'), hue = hueOf(u.nick); x.clearRect(0, 0, 320, 112);
  x.fillStyle = `hsl(${hue} 70% 36%)`; x.fillRect(20, 6, 280, 46); x.fillStyle = '#fff'; x.font = '700 30px Archivo, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('@' + u.nick, 160, 30);
  if (txt) { x.fillStyle = 'rgba(15,30,46,.92)'; x.fillRect(8, 56, 304, 44); x.fillStyle = '#ffd89a'; x.font = '600 23px Archivo, Arial, sans-serif'; x.fillText(txt.slice(0, 26), 160, 79); }
  u.t.needsUpdate = true;
}

export class RemotePlayers {
  // factory: har bir ishtirokchi uchun yangi { root, byName } (labning o'z odam modeli) qaytaradi
  constructor(scene, factory, opts = {}) { this.scene = scene; this.factory = factory; this.map = new Map(); this.ik = !!opts.ik; this.terrain = opts.terrain || null; this.view = opts.view || null; this.arm = opts.arm || { one: { up: 0.62, fo: 0.95, in: 0.2 }, two: { up: 0.75, fo: 1.0, in: 0.1 } }; }
  ensure(nick) {
    let r = this.map.get(nick); if (r) return r;
    const holder = new THREE.Group(), tag = makeTag(nick); tag.position.y = 1.92; holder.add(tag); holder.visible = false; this.scene.add(holder);
    r = { nick, holder, tag, a: null, ready: false, seen: false, pos: V(), ry: 0, tgt: { x: 0, y: 0, z: 0, ry: 0, sp: 0, sit: 0, lean: 0, hr: null, hl: null, gr: 0.8, txt: '', pr: '', col: 0x2563eb }, absent: 0, tries: 0, prop: null, t: performance.now() };
    this.map.set(nick, r); this.load(r); return r;
  }
  load(r) {
    r.tries++;
    Promise.resolve().then(() => this.factory(r.nick)).then(m => {
      if (this.map.get(r.nick) !== r) return;
      const a = new AvatarStudent(this.scene); a.height = 1.76; a.loadFrom(m); a.sitDrop = 0.17; if (this.ik) a.armSwing = 0.5; else { a.keepArmRest = true; a.armSwing = 0.08; } a.root.visible = false; r.a = a; r.ready = true;
      if (this.terrain) { const T = this.terrain, p = a.root.position; a.groundAt = (x, z) => T.groundAt(x, z, p.y + 0.35, false); a.onStairs = () => T.onFlight(p.x, p.z); a.snapFoot = (x, z) => T.snapTread(x, z); }      // do'st ham pog'onalarga birma-bir qadam bosadi
    }).catch(e => { console.warn('remote avatar:', e); if (this.map.get(r.nick) === r && r.tries < 5) setTimeout(() => this.map.get(r.nick) === r && this.load(r), 2500 * r.tries); });
  }
  set(nick, p) {
    const r = this.ensure(nick), g = r.tgt;
    g.x = p.x; g.y = p.y || 0; g.z = p.z; g.ry = p.ry || 0; g.sp = p.sp || 0; g.sit = p.sit || 0; g.lean = p.lean || 0; g.hr = p.hr || null; g.hl = p.hl || null; g.gr = p.gr != null ? p.gr : 0.8; g.txt = p.txt || ''; g.pr = p.pr || ''; g.col = p.col != null ? p.col : 0x2563eb;
    if (!r.seen) { r.pos.set(g.x, g.y, g.z); r.ry = g.ry; r.seen = true; }
    r.t = performance.now(); r.absent = 0; r.clk ??= 0; const b = r.buf ||= [], l = b[b.length - 1], t = r.clk; if (l && Math.hypot(g.x - l.x, g.z - l.z) > 2.5) b.length = 0; if (l && t - l.t < 0.004) b.pop(); b.push({ t, x: g.x, y: g.y, z: g.z }); if (b.length > 12) b.shift();
  }
  // presence ro'yxati: ro'yxatdan chiqqan ishtirokchi 15 soniya kutiladi (tarmoq titrashida modelni yo'qotib qo'ymaslik uchun)
  prune(names) {
    const now = performance.now(); for (const n of names) { const r = this.ensure(n); r.absent = 0; }
    for (const [n, r] of this.map) if (!names.includes(n)) { if (!r.absent) r.absent = now; setTimeout(() => { const q = this.map.get(n); if (q && q.absent && performance.now() - q.absent > 14000) this.remove(n); }, 15000); }
  }
  remove(n) { const r = this.map.get(n); if (!r) return; this.scene.remove(r.holder); if (r.a) this.scene.remove(r.a.root); if (r.prop) this.scene.remove(r.prop); this.map.delete(n); }
  clear() { for (const n of [...this.map.keys()]) this.remove(n); }
  propFor(r, kind) {
    if (!kind) { if (r.prop) r.prop.visible = false; return null; }
    if (r.prop && r.prop.userData.kind === kind) { r.prop.visible = true; return r.prop; }
    if (r.prop) { this.scene.remove(r.prop); r.prop = null; }
    const geo = kind === 'cable' ? new THREE.TorusGeometry(0.06, 0.012, 8, 22) : new THREE.BoxGeometry(0.07, 0.025, 0.05);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: r.tgt.col, roughness: 0.55 })); m.userData.kind = kind; this.scene.add(m); r.prop = m; return m;
  }
  update(dt) {
    dt = Math.min(dt, 0.1);
    for (const r of this.map.values()) {
      if (!r.seen) continue;
      const look = this.view ? this.view(r.pos) : 1;       // 0 — ko'rinmaydi (boshqa qavat yoki yopiq xona), 1 — yaqin, 3 — uzoq: harakati kamroq hisoblanadi
      const g = r.tgt, px = r.pos.x, pz = r.pos.z;
      // joylashuv 0,16 s kechikish bilan ikki xabar orasida bir tekis siljiydi: tezlik sakramaydi, qadamlar tabiiy chiqadi
      r.clk = (r.clk || 0) + dt; const B = r.buf || [], gap = B.length > 1 ? (B[B.length - 1].t - B[0].t) / (B.length - 1) : 0.08, at = r.clk - Math.max(0.16, Math.min(0.6, gap * 1.7)); let i = B.length - 1; while (i > 0 && B[i].t > at) i--; const p = B[i], q = B[i + 1]; if (p) { const u = q && q.t > p.t ? Math.max(0, Math.min(1, (at - p.t) / Math.min(q.t - p.t, Math.max(0.25, gap * 1.4)))) : 0, e = Math.min(1, dt * 30); r.pos.x += ((q ? p.x + (q.x - p.x) * u : p.x) - r.pos.x) * e; r.pos.y += ((q ? p.y + (q.y - p.y) * u : p.y) - r.pos.y) * e; r.pos.z += ((q ? p.z + (q.z - p.z) * u : p.z) - r.pos.z) * e; }
      let d = g.ry - r.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); r.ry += d * Math.min(1, dt * 10);
      const moved = Math.hypot(r.pos.x - px, r.pos.z - pz);
      r.holder.visible = look > 0; if (r.a) r.a.root.visible = look > 0; if (!look) { if (r.prop) r.prop.visible = false; continue; } r.holder.position.copy(r.pos); drawTag(r.tag, g.txt);
      if (!r.ready || !r.a) continue;
      const a = r.a; a.root.visible = true; a.root.position.copy(r.pos); a.root.rotation.y = r.ry;
      const W = a.walk, sp = Math.min(1.15, g.sp || 0);
      r.sp = (r.sp || 0) + (sp - (r.sp || 0)) * Math.min(1, dt * 8);                       // yurish tezligi: egasidan kelgan qiymat (siljish kechiksa ham oyoqlar yuradi)
      W.speed = g.sit > 0.05 ? 0 : Math.max(r.sp, Math.min(1.15, moved / Math.max(dt, 1e-3) / 2.4));
      W.plant = true;
      a.sit += (g.sit - a.sit) * Math.min(1, dt * 6);
      r.idle = (r.idle || 0) + dt; a.lean = g.lean + (W.speed < 0.05 ? 0.012 * Math.sin(r.idle * 1.4) : 0);   // jim turganda nafas olgandek biroz chayqaladi
      const two = !!(g.hr && g.hl), one = !!g.hr && !two;
      if (this.ik) { a.reach('R', g.hr ? V(...g.hr) : null, g.gr || 0.8); a.reach('L', g.hl ? V(...g.hl) : null, g.gr || 0.8); }
      else { a.fk = two ? { R: this.arm.two, L: this.arm.two } : one ? { R: this.arm.one, L: null } : null; a.arms.R.grip = a.arms.L.grip = one || two ? Math.max(0.5, g.gr || 0) : 0; }
      const pr = this.propFor(r, g.pr);
      if (pr && one) { const h = a.handWorld('R'); pr.position.copy(h); pr.rotation.set(Math.PI / 2.2, r.ry, 0); pr.material.color.setHex(g.col); }
      r.ut = (r.ut || 0) + dt; if ((r.un = (r.un || 0) + 1) >= look) { a.update(r.ut); r.ut = 0; r.un = 0; }
    }
  }
}

// pozani 12 Hz da yuborish (o'zgarmasa ham har soniyada: ishtirokchi «qotib» qolmasligi uchun)
// Xonada odam ko'paysa, har kim kamroq yuboradi: xona bo'yicha jami sekundiga ~40 xabardan oshmaydi (bepul Supabase chegarasi — 100)
export function poseSender(rooms, getPose, max = 12) {
  let last = 0, lastJson = '';
  return now => {
    if (!rooms.inRoom) return; const hz = Math.max(2, Math.min(max, 40 / Math.max(1, (rooms.members || []).length))); if (now - last < 1000 / hz) return;
    const p = getPose(); if (!p) return;
    const j = JSON.stringify(p, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v);
    if (j === lastJson && now - last < 1000) return;
    last = now; lastJson = j; rooms.send('pose', JSON.parse(j));
  };
}
export const arr3 = v => v ? [v.x, v.y, v.z] : null;
