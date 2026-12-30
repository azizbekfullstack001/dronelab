// Doska va ekranlar: smart TV, aqlli doska va marker doskalariga yozish-chizish. Yozuv 3D ekranning o'zida ko'rinadi, saqlanadi va
// xonadagi hammaga jonli uzatiladi. Xona egasi (o'qituvchi) shu yerdan vazifa beradi, talabalar bajarganini belgilaydi.
import * as THREE from 'three';
import { COARSE, ANISO } from './quality.js';
import { BW, MAXTOTAL, applyOp, background, clean, cleanBoard, drawObj, isDark } from './boardcore.js';
import { levelOf } from './building.js';
import { openBoard } from './boardui.js';
import { ic } from './icons.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const el = (n, a = {}, ...k) => { const e = document.createElement(n); for (const [x, v] of Object.entries(a)) { if (v == null || v === false) continue; if (x.startsWith('on')) e[x] = v; else e.setAttribute(x, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c); return e; };
const DEF = { tv: 'dark', smart: 'white', white: 'base' }, NO = { 'tv-h1': '1-qavat', 'tv-h2': '2-qavat', 'tv-h3': '3-qavat', 'tv-noc': '215', 'tv-215': '215' };

// ctx: { levels, surfaces, items, rooms(), me(), extra() → net.extra, save(), toast, act(f, it), busy(), route(it), openRoom() }
export function setupBoards(ctx) {
  const list = ctx.surfaces.map(s => ({ ...s, no: NO[s.id] || s.id.slice(-3), H: Math.round(BW * s.h / s.w), level: levelOf(s.pos.y - 1), b: { v: 0, bg: null, o: [] }, live: new Map(), dirty: true, lay: null }));
  const byId = Object.assign(Object.create(null), Object.fromEntries(list.map(s => [s.id, s]))), subs = new Set(); let ui = null, tick = 0, task = null, chipT = 0, chipFor = '', seq = 0;
  const bgOf = s => s.b.bg || DEF[s.kind], shown = s => s.b.o.length > 0 || s.live.size > 0 || (s.kind === 'white' && bgOf(s) !== 'base');
  const newId = () => Date.now().toString(36) + (seq++ % 1296).toString(36) + Math.random().toString(36).slice(2, 6);
  const changed = s => { s.dirty = true; for (const f of subs) f(s); };
  const pack = () => Object.fromEntries(list.filter(s => s.b.v > 0).map(s => [s.id, s.b]));
  const keep = () => { const x = ctx.extra(); x.boards = pack(); if (task) x.task = task; else delete x.task; ctx.save(); const r = ctx.rooms(); r && r.persist && r.persist(); };

  // ---------- 3D dagi ko'rinish ----------
  function layer(s) {
    const K = COARSE ? 0.8 : s.w > 2 ? 1.5 : 1, mk = () => { const c = document.createElement('canvas'); c.width = BW * K; c.height = Math.round(s.H * K); const g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); return { c, g }; }, ink = mk(), out = mk(), t = new THREE.CanvasTexture(out.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), s.kind === 'white' ? new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.25 }) : new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    m.position.copy(s.pos).addScaledVector(V(Math.sin(s.ry), 0, Math.cos(s.ry)), s.off); m.rotation.y = s.ry; m.name = 'doska-' + s.id; ctx.levels[s.level].add(m); return { ink, out, t, m, K };
  }
  function paint(s) {
    if (!shown(s)) { if (s.lay) { s.lay.t.dispose(); s.lay.m.geometry.dispose(); s.lay.m.material.dispose(); s.lay.m.removeFromParent(); s.lay = null; } s.dirty = s.liveDirty = false; return; }
    const L = s.lay ||= layer(s), dk = isDark(bgOf(s)); if (s.dirty) { L.ink.g.clearRect(0, 0, BW, s.H); for (const o of s.b.o) drawObj(L.ink.g, o, dk); }
    const g = L.out.g; g.clearRect(0, 0, BW, s.H); background(g, bgOf(s), BW, s.H); g.drawImage(L.ink.c, 0, 0, BW, s.H); for (const l of s.live.values()) drawObj(g, l.o.t === 'er' ? { ...l.o, t: 'hl', c: '#94a3b8' } : l.o, dk); L.t.needsUpdate = true; s.dirty = s.liveDirty = false;
  }
  // ---------- o'zgartirish ----------
  // bajaradi, boshqalarga yuboradi va teskari amalni qaytaradi (bekor qilish uchun)
  function op(id, q) {
    const s = byId[id], r = ctx.rooms(); if (!s) return null; if (r && !r.canEdit) { r.deny(); return null; }
    const old = s.b.o, bg = s.b.bg; let inv = null;
    if (q.k === 'add') { if (JSON.stringify(pack()).length + JSON.stringify(q.o).length > MAXTOTAL) { ctx.toast("Doskalar to'lib qoldi: keraksiz yozuvlarni tozalang", 'warn', 4500); return null; } inv = [{ k: 'del', i: q.o.map(o => o.i) }]; }
    else if (q.k === 'del') inv = [{ k: 'add', o: old.filter(o => q.i.includes(o.i)) }]; else if (q.k === 'set') inv = [{ k: 'set', o: old.filter(o => q.o.some(n => n.i === o.i)) }];
    else if (q.k === 'clr') inv = [{ k: 'clr', bg }, ...(old.length ? [{ k: 'add', o: old.slice() }] : [])]; else if (q.k === 'bg') inv = [{ k: 'bg', b: bg || DEF[s.kind] }];
    if (!applyOp(s.b, q)) return null; if (r && r.inRoom) r.send('bd', { s: id, op: { ...q, v: s.b.v } }); changed(s); keep(); return inv;
  }
  const undoable = (id, inv) => { let back = []; for (const q of inv) { const r = op(id, q); if (r) back = [...r, ...back]; } return back; };
  function sendLive(id, m) { const r = ctx.rooms(); if (r && r.inRoom && r.canEdit) r.send('bdl', { s: id, ...m }); }

  // ---------- xonadan kelgan xabarlar ----------
  function event(ev, p, from) {
    const r = ctx.rooms(); if (!r || !p) return false;
    if (ev === 'bd') { const s = byId[p.s]; if (!s || !r.mayEdit(from)) return true; s.live.delete(from); if (applyOp(s.b, p.op)) { changed(s); keep(); if (p.op.k === 'add') chip(s, from); } return true; }
    if (ev === 'bdl') { const s = byId[p.s]; if (!s || !r.mayEdit(from)) return true; const old = s.live.get(from), now = performance.now();
      if (p.o) { const o = clean(p.o); if (o) s.live.set(from, { o, t: now }); } else if (p.end) s.live.delete(from); else if (old && old.o.i === p.i && Array.isArray(p.p) && p.p.length < 400) { for (const v of p.p) if (Number.isFinite(v) && old.o.p.length < 4000) old.o.p.push(v); old.t = now; }
      s.liveDirty = true; for (const f of subs) f(s, true); chip(s, from); return true; }
    if (ev === 'bdp') { const s = byId[p.s]; if (s && from === r.owner) { if (ui && ui.id === s.id) return true; if (ui || ctx.busy()) chip(s, from, true); else open(s.id); } return true; }
    if (ev === 'task') { if (from === r.owner) setTask(cleanTask(p.t), true); return true; }
    if (ev === 'tdone') { if (r.isOwner && task && p.id === task.id && !task.done.includes(from)) { task = { ...task, done: [...task.done, from] }; keep(); r.send('task', { t: task }); hud(); ctx.toast(`@${from} vazifani bajardi`, 'ok', 3200); } return true; }
    return false;
  }
  // kimdir yozayotgani haqida kichik xabar: bosilsa o'sha ekran ochiladi
  function chip(s, from, force) {
    if (ui && ui.id === s.id) return; const k = s.id + from, now = performance.now(); if (!force && chipFor === k && now - chipT < 25000) return; chipFor = k; chipT = now; document.querySelector('.bd-chip')?.remove();
    const c = el('div', { class: 'bd-chip', role: 'status' }, ic('board', 20), el('div', {}, el('b', { class: 'notr' }, '@' + from), el('span', {}, el('span', { class: 'notr' }, s.no + ' '), el('span', {}, s.label), ' ', el('span', {}, 'ekranida yozmoqda'))), el('button', { type: 'button', class: 'ab pri sm', onclick: () => { c.remove(); if (!ctx.busy()) open(s.id); } }, "Ko'rish"), el('button', { type: 'button', class: 'bd-cx', 'aria-label': 'Yopish', onclick: () => c.remove() }, ic('close', 16)));
    document.body.append(c); setTimeout(() => c.remove(), 9000);
  }

  // ---------- vazifa ----------
  const cleanTask = t => !t || typeof t !== 'object' || !String(t.text || '').trim() ? null : { id: String(t.id || '').slice(0, 24), text: String(t.text).slice(0, 400), s: byId[t.s] ? t.s : null, by: String(t.by || '').slice(0, 20), done: (Array.isArray(t.done) ? t.done : []).map(String).filter(n => /^[a-z0-9_]{3,20}$/.test(n)).slice(0, 200) };
  function setTask(t, news) { const same = task && t && task.id === t.id; task = t; keep(); hud(); if (news && t && !same) ctx.toast("O'qituvchi yangi vazifa berdi", 'info', 4000); }
  function giveTask(text, sid) { const r = ctx.rooms(); if (!r || !r.isOwner) return false; const t = text ? cleanTask({ id: newId(), text, s: sid, by: r.owner, done: [] }) : null; setTask(t); r.send('task', { t }); return true; }
  const card = el('section', { class: 'bd-task', 'aria-label': "O'qituvchi vazifasi" }); document.body.append(card); let fold = false;
  function hud() {
    const r = ctx.rooms(), on = !!task && !!r && r.inRoom; card.classList.toggle('on', on); if (!on) return; const own = r.isOwner, me = ctx.me(), mine = task.done.includes(me), s = task.s && byId[task.s], tot = Math.max(task.done.length, r.members.filter(m => m.nick !== r.owner).length);
    card.classList.toggle('fold', fold); card.classList.toggle('done', !own && mine);
    card.replaceChildren(el('header', { class: 'keepc' }, ic(!own && mine ? 'check' : 'flag', 18), el('b', {}, own ? 'Siz bergan vazifa' : "O'qituvchi vazifasi"), own ? el('em', { class: 'notr' }, `${task.done.length} / ${tot}`) : null, el('button', { type: 'button', class: 'bd-cx', 'aria-label': fold ? 'Ochish' : "Yig'ish", 'aria-expanded': String(!fold), onclick: () => { fold = !fold; hud(); } }, ic('down', 16))),
      fold ? null : el('p', { class: 'notr' }, task.text), fold ? null : el('footer', {}, s ? el('button', { type: 'button', class: 'ab sm', onclick: () => { if (!ctx.busy()) open(s.id); } }, ic('board', 17), el('span', {}, "Ekranni ko'rish")) : null, own ? el('button', { type: 'button', class: 'ab sm', onclick: () => giveTask(null) }, el('span', {}, 'Yakunlash')) : mine ? el('span', { class: 'bd-ok' }, 'Bajarildi') : el('button', { type: 'button', class: 'ab pri sm', onclick: () => { task = { ...task, done: [...task.done, me] }; r.send('tdone', { id: task.id }); hud(); } }, ic('check', 17), el('span', {}, 'Bajardim'))));
  }

  // ---------- 3D dagi jihoz sifatida ----------
  const items = list.map(s => {
    const n = V(Math.sin(s.ry), 0, Math.cos(s.ry)), fy = s.level * ctx.FH, c = s.pos.clone(), ax = Math.abs(n.x) > 0.5, it = { id: 'bd-' + s.id, kind: 'board', surf: s, label: s.label, level: s.level, center: c, n, stand: s.pos.clone().addScaledVector(n, ctx.standOff ? ctx.standOff(s) : 0.95).setY(fy), pickBox: { s: V(ax ? 0.08 : s.w, s.h, ax ? s.w : 0.08), p: c } };
    const tv = s.kind !== 'white' && ctx.hdmi; it.hint = () => `<b>${s.label}</b> &nbsp; <kbd>E</kbd> Yozish va chizish${tv ? ' &nbsp;|&nbsp; <kbd>C</kbd> HDMI ulash' : ''}`; it.onInteract = key => { if (key === 'C' && tv) ctx.hdmi(s); if (key === 'E') ctx.act(async () => { open(s.id); }, it); return true; }; return it;
  });
  ctx.items.push(...items);

  const api = {
    list, byId, items, bgOf, newId, op, undoable, sendLive, event, giveTask, DEF, get task() { return task; }, get ui() { return ui; }, room: () => ctx.rooms(), me: () => ctx.me(), openRoom: () => ctx.openRoom(), toast: ctx.toast,
    on(f) { subs.add(f); return () => subs.delete(f); },
    // saqlangan holat: replace — boshqa xonaga kirildi; aks holda faqat yangirog'i olinadi
    load(saved, replace, t) { for (const s of list) { const b = cleanBoard(saved && saved[s.id]); if (replace ? true : b && b.v > s.b.v) { s.b = b || { v: 0, bg: null, o: [] }; s.live.clear(); changed(s); } } if (t !== undefined || replace) { task = cleanTask(t); } const x = ctx.extra(); x.boards = pack(); if (task) x.task = task; else delete x.task; hud(); },
    left() { task = null; delete ctx.extra().task; for (const s of list) { if (s.live.size) { s.live.clear(); s.dirty = true; } } hud(); document.querySelector('.bd-chip')?.remove(); if (ui) ui.role(); },
    refresh() { hud(); if (ui) ui.role(); },
    // xonadagilar: o'ng qo'l markerni ushlab, yozilayotgan nuqtaga cho'ziladi
    pose(P) { if (!ui) return null; const s = byId[ui.id], [x, y] = ui.pen, r = V(Math.cos(s.ry), 0, -Math.sin(s.ry)), q = s.pos.clone().addScaledVector(r, (x / BW - 0.5) * s.w).add(V(0, (0.5 - y / s.H) * s.h, 0)), sh = P.clone().add(V(0, 1.36, 0)), d = q.sub(sh), L = d.length(); if (L > 0.6) d.multiplyScalar(0.6 / L); const h = sh.add(d); return ui.ro ? { txt: 'Doskani kuzatmoqda' } : { txt: ui.busy ? 'Doskada yozmoqda' : 'Doska oldida', hr: [h.x, h.y, h.z], gr: 0.9, pr: 'item', col: ui.color }; },
    update(dt, level) { if ((tick += dt) < 0.12) return; tick = 0; const now = performance.now(); for (const s of list) { for (const [n, l] of s.live) if (now - l.t > 5000) { s.live.delete(n); s.liveDirty = true; for (const f of subs) f(s, true); } if ((s.dirty || s.liveDirty) && s.level === level) paint(s); } },
    paint, open, close: () => ui && ui.close()
  };
  function open(id) { const s = byId[id]; if (!s) return; if (ui) ui.close(); document.querySelector('.bd-chip')?.remove(); if (document.pointerLockElement) document.exitPointerLock(); ui = openBoard(api, s, () => { ui = null; changed(s); }); return ui; }
  api.load(ctx.extra().boards, true, null); return api;
}
