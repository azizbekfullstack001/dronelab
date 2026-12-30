// Devorga chizilgan yo'l bo'yicha kabelni o'zi tortish: «Tugatish» bosilganda oxirgi nuqta yonidagi mos port tanlanadi va kabel ulanadi.
// Tortilgan kabelni bekor qilish (chizish davom etadi) va tayyor kabel yo'lini tahrirlash ham shu yerda.
import { el } from '../common/ui.js';
import { ic } from './icons.js';

const css = `#lay { position: fixed; left: 50%; bottom: 136px; translate: -50% 0; z-index: 25; display: none; align-items: center; gap: 8px; max-width: calc(100vw - 24px); padding: 8px 8px 8px 16px; border-radius: 12px; background: rgba(18,28,62,.95); color: #fff; font: 500 14px/1.35 Archivo, system-ui, sans-serif; box-shadow: 0 10px 30px rgba(10,16,40,.35); }
#lay.on { display: flex; } #lay .t { min-width: 0; margin-right: 8px; } #lay .t b { display: block; font-weight: 700; } #lay .t span { color: #c3cdf0; font-size: 13px; }
#lay button { flex: none; display: flex; align-items: center; gap: 7px; min-height: 44px; padding: 8px 13px; border: 0; border-radius: 9px; background: rgba(255,255,255,.14); color: #fff; font: 650 14px Archivo, system-ui, sans-serif; cursor: pointer; } #lay button:hover { background: rgba(255,255,255,.24); } #lay button:focus-visible { outline: 3px solid #6d8bff; outline-offset: 2px; } #lay .x { padding: 8px 11px; background: none; }
@media (max-width: 860px), (max-height: 520px) { #lay { bottom: calc(14px + env(safe-area-inset-bottom, 0px)); left: 42%; padding: 6px 6px 6px 12px; gap: 5px; } body:has(#nl-badge-frame) #lay { bottom: calc(66px + env(safe-area-inset-bottom, 0px)); } #lay .t span { display: none; } #lay button { padding: 8px 10px; } }`;

export function createAutoLay(ctx) {
  { const s = document.createElement('style'); s.textContent = css; document.head.append(s); }
  const bar = el('div', { id: 'lay', class: 'notr-x', role: 'status' }); document.body.append(bar); let last = null, timer = 0;
  const hide = () => { clearTimeout(timer); bar.classList.remove('on'); last = null; };
  // nuqta (chizilgan yo'lning uchi) yonidagi mos va bo'sh portlar: har qurilmadan bittadan, yaqinidan boshlab
  function near(q, not) {
    const h = ctx.held(), out = []; if (!h || !q) return out; const goal = ctx.goal();
    for (const it of ctx.items) {
      if (!['pc', 'rack', 'gear', 'wall'].includes(it.kind) || (it.on && !it.on()) || !(it.dev || it.devs)) continue; let devs; try { devs = ctx.devsOf(it).filter(Boolean); } catch { continue; }
      for (const d of devs) {
        if (!d || !d.ifaces || (not && d === not)) continue; const p = [...d.ifaces.values(), d.console, d.rs232].find(x => x && !x.link && ctx.fits(x)); if (!p || out.some(o => o.p.dev === d)) continue;
        const a = ctx.anchorOf(p); if (!a) continue; const w = ctx.where(a); if (w.L !== q[0] || w.k !== ctx.zoneOf(q)) continue;
        out.push({ p, it, d: Math.hypot(a.pos.x - q[1], a.pos.z - q[3]) + Math.abs(a.pos.y - q[2]) * 0.3, want: !!goal && (goal === it.id || goal === d.name) });
      }
    }
    return out.sort((a, b) => (b.want - a.want) || a.d - b.d);
  }
  const sure = c => c.length && (c.length === 1 || c[0].want || (c[0].d < 1.6 && c[1].d > c[0].d + 0.7));
  function choose(title, list, go) {
    ctx.openModal(title, [el('p', { style: 'margin:0 0 12px;line-height:1.5' }, "Yaqindan boshlab. Tanlaganingizdan keyin kabel chizilgan yo'l bo'ylab o'zi tortiladi."),
      ...list.slice(0, 8).map((c, i) => el('button', { type: 'button', class: 'cbtn', onclick: () => { ctx.closeModal(); go(c.p); } }, el('div', {}, el('b', { class: 'notr' }, `${c.p.dev.name} · ${ctx.shortIf(c.p.name)}`), el('small', {}, el('span', { class: 'notr' }, `${c.d.toFixed(1)} m`), i === 0 ? el('span', {}, ' · eng yaqini') : null)))),
      el('button', { type: 'button', class: 'btn ghost', style: 'margin-top:10px', onclick: () => ctx.closeModal() }, 'Chizishni davom ettirish')].filter(Boolean));
  }
  function finish() {
    const h = ctx.held(), way = h ? h.way || [] : []; if (!h) return; if (h.B) return lay(h.B);                       // tahrirlash: ikkinchi uchi ma'lum
    if (!way.length) { ctx.path.toggle(false); return ctx.holdUI(); }
    if (!h.A) { const c = near(way[0]); if (!c.length) return ctx.toast("Birinchi nuqta yonida bu kabelga mos bo'sh port yo'q. Nuqtani qurilma yoniga qo'ying", 'warn', 4200); const go = p => { ctx.start(p); second(); }; return sure(c) ? go(c[0].p) : choose("Kabel qayerdan boshlanadi?", c, go); }
    second();
  }
  function second() {
    const h = ctx.held(), way = h.way || [], c = near(way[way.length - 1], h.A.dev); if (!c.length) return ctx.toast("Oxirgi nuqta yonida bu kabelga mos bo'sh port yo'q. Chiziqni ikkinchi qurilma yonigacha davom ettiring", 'warn', 4600);
    sure(c) ? lay(c[0].p) : choose('Ikkinchi uchi qayerga ulanadi?', c, lay);
  }
  function lay(p) {
    const h = ctx.held(), snap = { type: h.type, cat: h.cat, A: h.A, way: (h.way || []).map(q => q.slice()), B: h.B || null, old: h.old || null }; ctx.path.toggle(false); const l = ctx.plug(p); if (!l) return ctx.holdUI(); show(l, snap);
  }
  function show(l, snap) {
    last = { l, snap }; clearTimeout(timer); timer = setTimeout(hide, 20000); const n = q => `${q.dev.name} ${ctx.shortIf(q.name)}`;
    bar.replaceChildren(el('div', { class: 't' }, el('b', {}, 'Kabel tortildi'), el('span', { class: 'notr' }, `${n(l.a)} ↔ ${n(l.b)} · ${Math.round(l.m || 0)} m`)),
      el('button', { type: 'button', title: "Yo'lini o'zgartirish", onclick: () => edit(l) }, ic('pen', 18), el('span', {}, 'Tahrirlash')), el('button', { type: 'button', title: 'Bekor qilish (Ctrl+Z)', onclick: undo }, ic('undo', 18), el('span', {}, 'Bekor qilish')), el('button', { type: 'button', class: 'x', 'aria-label': 'Yopish', onclick: hide }, ic('close', 18)));
    bar.classList.add('on');
  }
  // bekor qilish: yangi kabel uziladi va chizish o'sha joydan davom etadi; tahrirlangan kabel esa eski yo'liga qaytadi
  function undo() {
    if (!last || ctx.busy()) return false; const { l, snap } = last; hide(); if (!ctx.live(l)) return false; if (ctx.held()) { ctx.toast("Avval qo'lingizdagi kabelni qo'ying", 'warn'); return false; } ctx.unplug(l);
    if (snap.old) { ctx.hold({ ...snap, way: snap.old }); ctx.plug(snap.B); ctx.toast("Kabel avvalgi yo'liga qaytdi", 'ok', 2400); }
    else { ctx.hold(snap); ctx.path.toggle(true); ctx.holdUI(); ctx.toast('Kabel yechildi. Chizishni davom ettiring', 'info', 2800); }
    return true;
  }
  // tayyor kabelning yo'lini o'zgartirish: ikkala uchi eslab qolinadi
  function edit(l) {
    if (ctx.busy()) return; if (ctx.held()) return ctx.toast("Avval qo'lingizdagi kabelni qo'ying", 'warn'); hide(); ctx.closeModal(); const w = ctx.wayOf(l), A = l.a, B = l.b, type = l.cable, cat = ctx.catOf(l); ctx.unplug(l);
    ctx.hold({ type, cat, A, B, way: w.map(q => q.slice()), old: w }); ctx.path.toggle(true); ctx.holdUI(); ctx.toast(w.length ? "Nuqtaga qarab E bosing: ko'chiriladi. Chiziq ustida E: yangi nuqta. Tugagach — Tortish" : "Devorga nuqtalar qo'ying, keyin Tortish tugmasini bosing", 'info', 5200);
  }
  // chizishdan voz kechish: tahrirlanayotgan kabel eski holiga qaytadi, yangisida nuqtalar o'chadi
  function cancel() {
    const h = ctx.held(); if (!h || !ctx.path.on) return false; if (ctx.path.drop()) return true; ctx.path.toggle(false);
    if (h.B) { h.way = h.old || []; ctx.plug(h.B); ctx.toast("O'zgarishlar bekor qilindi", 'info', 2200); } else { h.way = []; ctx.toast('Chizish bekor qilindi', 'info', 2200); } ctx.holdUI(); return true;
  }
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) { if (ctx.path.on ? ctx.path.undo() : undo()) e.preventDefault(); } });
  return { finish, undo, edit, cancel, hide, near, get last() { return last; } };
}
