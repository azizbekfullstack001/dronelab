// HDMI: televizorni kompyuter, server yoki kameralarga ulash. Ekranda tanlangan manbaning tasviri jonli ko'rinadi:
// kod yozilayotgan bo'lsa harfma-harf, xonada boshqa odam ishlayotgan bo'lsa — uning ekrani ham.
import * as THREE from 'three';
import { ANISO } from './quality.js';
import { drawMonitor } from './term.js';
import { el } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { tile } from './icons.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), W = 1024, H = 576;
// ctx: { scene, levels, boards, items, net, FH, session() → { src, state } | null, screen(nom) → state, pcCanvas(it), shoot(cam, cv), cams(), rooms(), openModal, closeModal, act, toast, save, P, floorAt }
export function setupHDMI(ctx) {
  const X = () => (ctx.net.extra.hdmi ||= {}), tvs = ctx.boards.list.filter(s => s.kind !== 'white'), view = new Map(), far = new Map(); let tk = 0, turn = 0, sentAt = 0, sentSig = '';
  const pcs = s => ctx.items.filter(i => i.kind === 'pc' && (i.level || 0) === s.level && Math.hypot(i.center.x - s.pos.x, i.center.z - s.pos.z) < 7 && ctx.sameRoom(i, s)).sort((a, b) => a.center.distanceTo(s.pos) - b.center.distanceTo(s.pos));
  const sources = s => [...pcs(s).map(i => [i.dev.name, 'pc', i.label, "Shu kompyuterning ekrani: buyruqlar va dasturlar"]), ...(s.no === '215' ? [['Server0', 'server', 'Server0', 'Serverning KVM ekrani'], ['*konsol', 'terminal', 'Konsol noutbuki', "Kim qaysi qurilmani sozlayotgan bo'lsa, o'sha ekran"], ['*kamera', 'camera', 'Kuzatuv kameralari', 'Hamma kameraning jonli tasviri']] : [])];
  // televizor ostidan devor bo'ylab polga, so'ng manbaning orqasiga boradigan qora kabel
  function wire(s, src) {
    const n = V(Math.sin(s.ry), 0, Math.cos(s.ry)), fy = s.level * ctx.FH, a = s.pos.clone().addScaledVector(n, 0.012).setY(s.pos.y - s.h / 2 + 0.04), it = ctx.items.find(i => i.kind === 'pc' && i.dev.name === src) || ctx.items.find(i => i.id === 'rack2'), foot = a.clone().addScaledVector(n, 0.03).setY(fy + 0.012), pts = [a, a.clone().setY(fy + 0.09), foot];
    if (it.kind === 'pc') { const b = it.portWorld('FastEthernet0'), m = V(-Math.cos(it.group.rotation.y), 0, Math.sin(it.group.rotation.y)), q = b.clone().addScaledVector(m, 0.16).setY(fy + 0.012); pts.push(V(q.x, fy + 0.012, foot.z), q, b.clone().addScaledVector(m, 0.12).setY(b.y - 0.1), b.clone().setY(b.y + 0.05)); }
    else { const q = it.center.clone().addScaledVector(it.n, 0.52).setY(fy + 0.012); pts.push(V(q.x, fy + 0.012, foot.z), q, q.clone().setY(it.center.y)); }
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.2), g = new THREE.TubeGeometry(c, 120, 0.0052, 7), k = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.55 })); k.castShadow = true; k.userData.hand = 1; return k;
  }
  function screen(s) { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), n = V(Math.sin(s.ry), 0, Math.cos(s.ry)); m.position.copy(s.pos).addScaledVector(n, s.off - 0.0005); m.rotation.y = s.ry; m.name = 'hdmi-' + s.id; return { c, g: c.getContext('2d'), t, m, sig: '' }; }
  function sync() { for (const s of tvs) { const src = X()[s.id], v = view.get(s.id); if (v && v.src === src) continue; if (v) { for (const m of [v.scr.m, v.wire]) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } v.scr.t.dispose(); view.delete(s.id); } if (!src || !sources(s).some(q => q[0] === src)) continue; const scr = screen(s), w = wire(s, src); ctx.levels[s.level].add(scr.m, w); view.set(s.id, { src, scr, wire: w, s }); } }
  function plug(s, src) {
    ctx.closeModal(); if (!src) { delete X()[s.id]; sync(); ctx.save(); sfx.click(); return ctx.toast('HDMI kabel uzildi', 'info', 2200); }
    ctx.act(async ({ tween }) => { sfx.snap(); X()[s.id] = src; sync(); const v = view.get(s.id), g = v && v.wire.geometry, n = g ? g.index.count : 0; if (g) await tween(0.9, k => g.setDrawRange(0, Math.max(6, Math.floor(n * k / 6) * 6))); if (g) g.setDrawRange(0, Infinity); ctx.save(); ctx.toast(`Televizor ${src[0] === '*' ? (src === '*kamera' ? 'kameralarga' : 'konsolga') : src + ' ga'} ulandi`, 'ok', 3000); }, ctx.boards.items.find(i => i.surf === s));
  }
  function dialog(s) { const cur = X()[s.id]; ctx.openModal('HDMI kabel: televizorda nima ko\'rinsin', [...sources(s).map(([id, i, n, d]) => el('button', { type: 'button', class: 'cbtn' + (cur === id ? ' on' : ''), 'data-src': id, onclick: () => plug(s, id) }, tile(i, cur === id ? '#1f9d55' : '#1677ff'), el('div', {}, el('b', {}, n), el('small', {}, cur === id ? 'Hozir ulangan' : d)))), cur ? el('button', { type: 'button', class: 'btn ghost', onclick: () => plug(s, null) }, 'HDMI kabelni uzish') : null].filter(Boolean)); }
  // boshqa odamning ekrani (xonada)
  const fresh = k => { const q = far.get(k); return q && performance.now() - q.t < 9000 ? q.s : null; };
  function event(p, from) { if (!p || typeof p !== 'object') return; if (p.end) { far.delete(String(p.src)); return; } const src = String(p.src || '').slice(0, 40); if (!src) return; far.set(src, { t: performance.now(), s: { on: true, clock: '', blink: true, win: { kind: p.k === 'con' ? 'con' : 'cmd', title: `@${from}: ` + String(p.title || '').slice(0, 90), text: String(p.text || '').slice(-2400) } } }); if (p.con) far.set('*konsol', far.get(src)); }
  function share(now) { const r = ctx.rooms(), q = ctx.session(); if (!r || !r.inRoom) return; if (!q) { if (sentSig) { r.send('scr', { src: sentSig.split('|')[0], end: 1 }); sentSig = ''; } return; } const w = q.state.win, sg = [q.src, w.title, w.text.length, w.text.slice(-120)].join('|'); if (sg === sentSig && now - sentAt < 5000) return; if (now - sentAt < 320) return; sentAt = now; sentSig = sg; r.send('scr', { src: q.src, con: q.con ? 1 : 0, k: w.kind, title: w.title, text: w.text.slice(-1800) }); }
  function cams(v) { const g = v.scr.g, cs = ctx.cams().slice(0, 4); if (!cs.length) { g.fillStyle = '#0c1329'; g.fillRect(0, 0, W, H); g.fillStyle = '#cfd8f5'; g.font = '600 34px Archivo, Arial'; g.textAlign = 'center'; g.fillText(ctx.t('Kamera ulanmagan'), W / 2, H / 2); g.textAlign = 'left'; v.scr.t.needsUpdate = true; return; } const n = cs.length > 1 ? 2 : 1, i = turn++ % cs.length, c = v.tmp ||= Object.assign(document.createElement('canvas'), { width: 960, height: 540 }); ctx.shoot(cs[i], c); const w = W / n, h = H / n; if (n > 1 && v.pre !== cs.length) { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); v.pre = cs.length; } g.drawImage(c, (i % n) * w + (n > 1 ? 3 : 0), Math.floor(i / n) * h + (cs.length === 2 ? h / 2 : 0) + (n > 1 ? 3 : 0), w - (n > 1 ? 6 : 0), h - (n > 1 ? 6 : 0)); v.scr.t.needsUpdate = true; }
  function update(dt, level) {
    const now = performance.now(); share(now); if ((tk += dt) < 0.12) return; tk = 0; for (const v of view.values()) {
      if (v.s.level !== level || ctx.P.position.distanceTo(v.s.pos) > 13) continue; if (v.src === '*kamera') { if (!v.at || now - v.at > 420) { v.at = now; cams(v); } continue; }
      const q = ctx.session(), st = v.src === '*konsol' ? (q && q.con ? q.state : fresh('*konsol')) : q && q.src === v.src ? q.state : fresh(v.src) || ctx.screen(v.src); const s = st || { on: true, clock: '', win: { kind: 'con', title: 'Konsol', text: '\n  ' + ctx.t("Hozir hech kim qurilma sozlamayapti.") } }, sg = JSON.stringify([s.on, s.clock, s.blink, s.win && [s.win.title, s.win.text.length, s.win.text.slice(-200)]]); if (sg === v.scr.sig) continue; v.scr.sig = sg; drawMonitor(v.scr.c, s); v.scr.t.needsUpdate = true; }
  }
  return { dialog, plug, sources, sync, update, event, view, far };
}
