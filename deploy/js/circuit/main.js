// Sxema laboratoriyasi: sahifa — komponentlar paneli, muharrir, inspektor, kod oynasi, simulyatsiya.
import { el, toast, safetyAlert, $, muteButton } from '../common/ui.js';
import { cleanHtml } from '../common/clean.js';
import { sfx } from '../common/audio.js';
import { lint, explainError, Board, Runner } from '../car/arduino.js';
import { PARTS, CATS, fmtOhm, ART_DEFS } from './parts.js';
import { Editor, WIRE_COLORS } from './editor.js';
import { numField, slider, SLIDE } from './fields.js';
import { attach } from '../common/codehl.js';
import { infoOf } from './info-i18n.js';
import { tx, txLive } from './msg-i18n.js';
import { t as tr } from '../common/i18n.js';
import { CircuitSim } from './sim.js';
import { EXAMPLES } from './examples.js';
import { initSprites, warmup } from './sprites.js';
import { rotPt } from './engine.js';
import { parseSI, fmtSI } from './units.js';
import { mountAuth } from '../common/auth.js';
import { initRooms, colorOf } from '../common/rooms.js';

const KEY = 'circuitlab.project' + (new URLSearchParams(location.search).has('test') ? '.test' : ''); // ?test — sinovlar foydalanuvchi sxemasiga tegmaydi
let rooms = null;
const svg = $('#svg'), board = $('#board');
let project = loadProject();
const sim = new CircuitSim({
  onSerial: (s, warn) => serialOut(s, warn),
  onAlert: a => { safetyAlert({ title: tx(a.title), body: tx(a.body), fix: tx(a.fix), onFix: a.part ? () => { ed.select({ kind: 'part', id: a.part }); } : null, fixLabel: "Qismni ko'rsat" }); if (a.stop) stopSim(); },
  onError: msg => { msg = tx(msg); serialOut('✖ ' + tx('Dastur xatosi:') + ' ' + msg + '\n', true); toast(tx('Dastur xato bilan to\'xtadi:') + ' ' + msg, 'err', 6000); stopSim(); openCode(true); }
});

function loadProject() {
  try { const p = JSON.parse(localStorage.getItem(KEY)); if (p && p.circuit) return p; } catch {}
  const ex = EXAMPLES.find(e => e.id === 'blink');
  return { name: ex.title.replace(/^\S+\s/, ''), circuit: ex.build(), code: ex.code };
}
function save() { project.circuit = ed.c; localStorage.setItem(KEY, JSON.stringify(project)); }

// ---------- muharrir ----------
let v3 = null, mode3d = false, autoRot = true, rebuildT = 0;
const ed = new Editor(svg, {
  onChange: live => { save(); rooms && rooms.notify(); if (!live) { if (!ownEdit) refreshInspector(); if (mode3d) { clearTimeout(rebuildT); rebuildT = setTimeout(() => v3 && v3.build(ed.c), 150); } } updateToolbar(); },
  onSelect: () => refreshInspector(),
  onHover: h => hover(h),
  onPartPress: (id, down, wx, wy) => partPress(id, down, wx, wy),
  onPartDrag: (id, wx, wy, e) => partDrag(id, wx, wy, e),
  onWheelPart: (id, dy) => {
    const p = ed.part(id); if (!p) return false;
    const d = PARTS[p.type];
    if (d.wheel) { const np = d.wheel(p, dy); for (const k in np) ed.setProp(id, k, np[k], true); sfx.click(); refreshInspector(); return true; }
    if (p.type !== 'pot') return false;
    ed.setProp(id, 'pos', Math.max(0, Math.min(1, +(p.props.pos - Math.sign(dy) * 0.04).toFixed(2))), true); refreshInspector(); return true;
  },
  onWire: () => sfx.snap(),
  onPlug: () => sfx.place()
});
ed.load(project.circuit);
requestAnimationFrame(() => ed.fit());
// telefonda maydon o'lchami keyin aniqlanadi: foydalanuvchi tegmaguncha sxemani ekranga sig'dirib turamiz
{ let touched = false; svg.addEventListener('pointerdown', () => { touched = true; }, { once: true }); new ResizeObserver(() => { if (!touched) ed.fit(); }).observe(svg); }
document.addEventListener('circ-mode', e => { ed.mode = e.detail; if (e.detail !== 'wire') ed.cancelWire(); hint(e.detail === 'wire' ? tx('Sim ulash rejimi: bir pinni bosing, keyin ikkinchisini bosing (yoki barmoqni sudrang). Ikki barmoq — kattalashtirish.') : ''); });

// ---------- komponentlar paneli ----------
// eskizlar uchun gradientlar: «glow» filtri ham kerak
let _td = null; const thumbDefs = () => _td || (_td = ART_DEFS + '<filter id="glow"><feGaussianBlur stdDeviation="3"/></filter><pattern id="mesh" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".7" fill="#555"/></pattern>');
function thumb(type) {
  const d = PARTS[type], [x0, y0, x1, y1] = d.box, pad = 6;
  const p = { id: 't', type, x: 0, y: 0, rot: 0, props: d.propDefaults() };
  return `<svg viewBox="${x0 - pad} ${y0 - pad} ${x1 - x0 + pad * 2} ${y1 - y0 + pad * 2}" preserveAspectRatio="xMidYMid meet"><defs>${thumbDefs()}</defs>${d.body(p)}${d.dyn ? d.dyn(p, { b: 0.6, ang: 90, lines: ['', ''] }) : ''}</svg>`;
}
function buildPalette() {
  const pal = $('#palette'); pal.innerHTML = '';
  const q = el('input', { type: 'text', placeholder: '🔍 Qidirish: LED, servo…', class: 'pal-search' });
  const list = el('div', { class: 'pal-list' });
  const draw = () => {
    list.innerHTML = '';
    const f = q.value.trim().toLowerCase();
    for (const cat of CATS) {
      const items = Object.entries(PARTS).filter(([k, d]) => d.cat === cat && (!f || (d.name + ' ' + k).toLowerCase().includes(f)));
      if (!items.length) continue;
      list.append(el('div', { class: 'pal-cat' }, cat));
      const grid = el('div', { class: 'pal-grid' });
      for (const [k, d] of items) {
        const it = el('div', { class: 'pal-item', title: d.name + ' — sudrab sxemaga tashlang yoki bosing', html: thumb(k) + `<span>${d.name}</span>` });
        it.addEventListener('pointerdown', e => startPaletteDrag(e, k, it));
        grid.append(it);
      }
      list.append(grid);
    }
  };
  q.oninput = draw; draw();
  pal.append(el('div', { class: 'pal-head' }, el('b', {}, 'Komponentlar'), el('span', { class: 'muted small' }, `${Object.keys(PARTS).length} ta`)), q, list);
}
function startPaletteDrag(e, type, item) {
  if (sim.running) { toast(tx("Simulyatsiya paytida sxemani o'zgartirib bo'lmaydi — avval ■ To'xtating."), 'warn'); return; }
  e.preventDefault();
  const ghost = el('div', { class: 'pal-ghost', html: thumb(type) }); document.body.append(ghost);
  const sx = e.clientX, sy = e.clientY; let moved = false;
  const mv = ev => { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 5) moved = true; ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; ghost.style.opacity = moved ? 1 : 0; };
  const up = ev => {
    document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); ghost.remove();
    const r = svg.getBoundingClientRect();
    let wx, wy;
    if (moved && ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) [wx, wy] = ed.toWorld(ev);
    else if (!moved) { [wx, wy] = ed.toWorld({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); }
    else return;
    ed.addPart(type, wx, wy); sfx.place();
    hint(tx(`«${tr(PARTS[type].name)}» qo'shildi. Oyoqlarini breadboard teshiklariga qo'ying yoki pindan pinga sim torting.`));
  };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
  mv(e);
}

// ---------- inspektor ----------
let liveTimer = 0;
// parametr panelning o'zidan o'zgarganda panel qayta chizilmaydi: surgich va yozish joyi qo'ldan chiqib ketmasin
var ownEdit = false; const own = f => { ownEdit = true; try { f(); } finally { ownEdit = false; } };
function refreshInspector() {
  const I = $('#inspector'); I.innerHTML = '';
  const add = I.append.bind(I); I.append = (...k) => add(...k.filter(x => x != null));
  const s = ed.sel;
  if (!s) {
    const n = ed.c.parts.length;
    I.append(
      el('h3', {}, n ? '🧭 Sxema' : '👋 Boshlash'),
      el('p', { class: 'muted small' }, n ? `${n} ta qism, ${ed.c.wires.length} ta sim. Qismni bosib, xususiyatlarini o'zgartiring.` : "Chap paneldan Arduino UNO va breadboardni sudrab tashlang yoki tayyor misolni oching."),
      n ? null : el('button', { class: 'btn', style: 'width:100%;margin:6px 0', onclick: openExamples }, '📚 Misollarni ochish'),
      el('div', { class: 'info-box', html: "<b>Qanday ishlaydi?</b><br>1. Qismlarni joylang (breadboard teshigiga tushgan oyoq yashil ramkada ko'rinadi).<br>2. Pin ustidan bosib, boshqa pinga sim torting. Bo'sh joyni bossangiz — sim egiladi.<br>3. 💻 Kod oynasida dastur yozing.<br>4. ▶ Simulyatsiyani boshlang." }),
      el('h4', {}, 'Klaviatura'),
      el('div', { class: 'keys' }, ...[['R', 'burish'], ['Del', "o'chirish"], ['Ctrl+Z / Y', 'bekor / qaytarish'], ['Ctrl+D', 'nusxa'], ['F', 'hammasini ko\'rsatish'], ['Esc', 'simni bekor qilish'], ['G\'ildirak', 'kattalashtirish'], ['Sudrash (bo\'sh joy)', 'surish'], ['Ikki marta (sim)', 'egilish nuqtasi']].map(([k, t]) => el('div', {}, el('kbd', {}, k), ' ', t)))
    );
    return;
  }
  if (s.kind === 'wire') {
    const w = ed.c.wires.find(x => x.id === s.id); if (!w) return;
    const nm = e => `${tr(partName(e.p))} · ${tr(pinLabel(e.p, e.n))}`;
    I.append(el('h3', {}, '〰 Sim'), el('p', { class: 'small' }, nm(w.a), el('br'), '↓', el('br'), nm(w.b)),
      el('h4', {}, 'Rangi'), el('div', { class: 'swatches' }, ...WIRE_COLORS.map(c => el('button', { class: 'sw' + (c === w.color ? ' on' : ''), style: `background:${c}`, onclick: () => { ed.setWireColor(w.id, c); refreshInspector(); } }))),
      el('p', { class: 'muted small' }, "Odatda: qizil — plyus (5V), qora — GND, boshqa ranglar — signallar. Ikki marta bosib egilish nuqtasi qo'shing, nuqtani sudrang yoki ikki marta bosib o'chiring."),
      el('button', { class: 'btn danger sm', onclick: () => ed.deleteSel() }, "🗑 Simni o'chirish"));
    return;
  }
  const p = ed.part(s.id); if (!p) return;
  const d = PARTS[p.type];
  I.append(el('div', { class: 'insp-thumb', html: thumb(p.type) }), el('h3', {}, d.name), el('p', { class: 'small insp-info notr', html: infoOf(p.type, d.info) }));
  for (const [k, pd] of Object.entries(d.props || {})) {
    if (pd.type === 'select') {
      const sel = el('select', {}, ...pd.options.map(([v, t]) => el('option', { value: v, ...(String(p.props[k]) === String(v) ? { selected: '' } : {}) }, t)));
      sel.disabled = sim.running && !pd.live && k !== 'on' && k !== 'mode';
      sel.onchange = () => { const raw = sel.value; const v = isNaN(+raw) ? raw : +raw; ed.setProp(p.id, k, v); sfx.click(); };
      I.append(el('label', { class: 'field' }, el('span', {}, pd.label), sel));
    } else {
      // surgichli va surgichsiz raqamlar (fields.js): qaysi biri ekanini SLIDE jadvali va qismning o'zi belgilaydi
      const range = pd.type === 'range', sl = range ? ['lin', pd.step] : (SLIDE[p.type] || {})[k], show = v => pd.fmt ? pd.fmt(v) : fmtSI(v, pd.unit || '');
      // foiz bo'lib ko'rinadigan 0–1 qiymatlar foizda yoziladi
      const pct = range && pd.max === 1 && /%/.test(show(1)) ? 100 : 1, unit = range ? String(show(pd.max)).replace(/^[-+0-9.,]+\s*/, '') : pd.unit || '', val = sl ? el('b', {}, show(p.props[k])) : null;
      const set = v => { own(() => ed.setProp(p.id, k, v, range || sim.running)); if (val) val.textContent = show(v); }, end = () => { if (range || sim.running) own(() => ed.hooks.onChange()); };
      let S = null; const F = numField({ value: +(p.props[k] * pct).toPrecision(10), min: pd.min == null ? -Infinity : pd.min * pct, max: pd.max == null ? Infinity : pd.max * pct, step: sl && sl[0] === 'lin' ? sl[1] * pct : 0, int: !!pd.int, unit, label: pd.label, small: !!sl, live: sl && range ? v => { set(v / pct); S.set(v / pct); } : null, commit: v => { set(v / pct); S && S.set(v / pct); end(); sfx.click(); } });
      if (sl) S = slider({ value: p.props[k], min: pd.min, max: pd.max, step: sl[1], log: sl[0] === 'log', label: pd.label, onmove: v => { if (range || sim.running) set(v); else val.textContent = show(v); F.set(+(v * pct).toPrecision(10)); }, onend: v => { set(v); end(); } });
      const chips = pd.presets ? el('div', { class: 'chips' }, ...pd.presets.map(v => el('button', { class: 'chip notr', type: 'button', onclick: () => F.done(v) }, fmtSI(v, pd.unit || '').replace(' ', '')))) : null, lim = pd.min != null ? `${fmtSI(pd.min * pct, range ? '' : unit)} … ${fmtSI(pd.max * pct, unit)}`.replace(/\s+/g, ' ') : '';
      I.append(el('div', { class: 'field' + (pd.live && sim.running ? ' live' : ''), role: 'group', 'aria-label': pd.label }, el('span', {}, pd.label, val), sl ? el('div', { class: 'prange' }, S.r, F.box) : F.box, F.msg), chips || '', lim || pd.hint ? el('div', { class: 'hint' }, el('span', {}, lim), lim && pd.hint ? ' · ' : null, pd.hint ? el('span', {}, pd.hint) : null) : '');
    }
  }
  if (d.interact === 'press') I.append(el('div', { class: 'info-box' }, sim.running ? '👆 Tugmani sxemada sichqoncha bilan bosib turing.' : '▶ Simulyatsiya paytida tugmani bosib turing.'));
  if (d.interact === 'pir') I.append(el('button', { class: 'btn sm', disabled: sim.running ? false : '', onclick: () => { sim.st[p.id].until = sim.t + 3; } }, '🚶 Harakat qilish'));
  if (d.interact === 'encoder') I.append(el('div', { style: 'display:flex;gap:6px;margin:6px 0' }, el('button', { class: 'btn ghost sm', onclick: () => { ed.setProp(p.id, 'pos', p.props.pos - 1, true); refreshInspector(); } }, '◀ Chapga'), el('button', { class: 'btn ghost sm', onclick: () => { ed.setProp(p.id, 'pos', p.props.pos + 1, true); refreshInspector(); } }, "O'ngga ▶")));
  const live = el('div', { class: 'live-box' }); I.append(live);
  const pins = d.pinList(p);
  if (p.type !== 'breadboard') I.append(el('details', { class: 'small' }, el('summary', {}, `Pinlar (${pins.length})`), el('div', { class: 'pin-list' }, ...pins.slice(0, 40).map(q => el('div', {}, el('code', {}, q.n), ' ', q.label || '')))));
  I.append(el('div', { style: 'display:flex;gap:6px;margin-top:10px' },
    el('button', { class: 'btn ghost sm', onclick: () => ed.rotateSel(), disabled: sim.running ? '' : false }, '⟳ Burish (R)'),
    el('button', { class: 'btn ghost sm', onclick: () => ed.duplicateSel(), disabled: sim.running ? '' : false }, '⧉ Nusxa'),
    el('button', { class: 'btn danger sm', onclick: () => ed.deleteSel(), disabled: sim.running ? '' : false }, '🗑')));
  updateLive();
}
function updateLive() {
  const box = $('#inspector .live-box'); if (!box) return;
  const s = ed.sel; if (!s || s.kind !== 'part') return;
  const p = ed.part(s.id), d = PARTS[p.type];
  if (!sim.running) { box.innerHTML = d.live ? '<span class="muted">O\'lchovlar simulyatsiya paytida ko\'rinadi.</span>' : ''; return; }
  if (!sim.st[p.id]) { box.innerHTML = '<span class="muted">Bu qism simulyatsiya boshlangandan keyin qo\'shilgan.</span>'; return; }
  const A = sim.api(p);
  box.replaceChildren(d.live ? cleanHtml('📟 ' + txLive(d.live(A, p, sim.st[p.id])), { cls: true }) : '');
}
const partName = id => { const p = ed.part(id); return p ? PARTS[p.type].name : id; };
const pinLabel = (id, n) => { const p = ed.part(id); if (!p) return n; const q = PARTS[p.type].pinList(p).find(x => x.n === n); return q ? (q.label || q.n) : n; };

// ---------- hover: pin nomi va kuchlanish ----------
const tip = el('div', { class: 'tip' }); document.body.append(tip);
function hover(h) {
  if (!h || !h.pin) { tip.style.display = 'none'; if (h && h.wire && sim.running) { const w = ed.c.wires.find(x => x.id === h.wire); if (w) showTip(h, `${tx('Sim')} · ${fmtV(w.a.p + ':' + w.a.n)}`); } else if (!h) hint(''); return; }
  let txt = `<b>${tr(partName(h.pin.p))}</b> · ${tr(pinLabel(h.pin.p, h.pin.n))}`;
  if (sim.running) txt += ` · <span style="color:var(--c-ok)">${fmtV(h.key)}</span>`;
  else if (!ed.wiring) txt += ' <span class="muted">' + tx('— bosib sim torting') + '</span>';
  showTip(h, txt);
}
function fmtV(key) { const n = sim.nl ? sim.nl.netOf(key) : -1; if (n < 0) return '—'; const v = n === 0 ? 0 : sim.avgV[n]; return isFinite(v) && sim.solver.used.has(n) || n === 0 ? v.toFixed(2) + ' V' : tx('ulanmagan'); }
function showTip(h, html) { tip.replaceChildren(cleanHtml(html, { cls: true })); tip.style.display = 'block'; tip.style.left = h.x + 14 + 'px'; tip.style.top = h.y + 14 + 'px'; }
const hint = t => { $('#status').innerHTML = t || (sim.running ? '▶ Simulyatsiya ishlayapti · pin ustiga olib boring — kuchlanishni ko\'rasiz' : "Komponentni sudrab tashlang · pindan pinga sim torting · <kbd>R</kbd> burish · <kbd>Del</kbd> o'chirish"); };

// ---------- interaktiv qismlar (simulyatsiya paytida) ----------
let hand = null;   // qo'l bilan boshqarish holati
const local = (p, wx, wy) => rotPt(wx - p.x, wy - p.y, -(p.rot || 0));
const liveProp = d => Object.entries(d.props || {}).find(([k, v]) => v.live && v.type === 'range');
function partPress(id, down, wx, wy) {
  if (!sim.running) return;
  const p = ed.part(id), st = sim.st[id]; if (!p || !st) return;
  const d = PARTS[p.type];
  if (down) {
    const [lx, ly] = local(p, wx, wy);
    if (d.interact === 'joy') { hand = { id, mode: 'joy', t0: performance.now(), moved: false }; return; }
    if (d.interact === 'pot') { hand = { id, mode: 'pot' }; partDrag(id, wx, wy); return; }
    if (d.interact === 'press') { st.pressed = true; sfx.snap(); ed.renderDyn(sim.st); return; }
    if (d.interact === 'toggle') { ed.setProp(id, 'on', p.props.on ? 0 : 1, true); sfx.snap(); return; }
    if (d.interact === 'pir') { st.until = sim.t + 3; return; }
    if (d.interact === 'dip') { const i = Math.floor((lx + 5) / 10) + 1; if (i >= 1 && i <= 4 && ly > -30 && ly < 0) { ed.setProp(id, 's' + i, p.props['s' + i] ? 0 : 1, true); sfx.snap(); } return; }
    if (d.interact === 'keypad') { const k = d.hit(lx, ly); if (k >= 0) { st.key = k; sfx.snap(); hand = { id, mode: 'key' }; ed.renderDyn(sim.st); } return; }
    if (d.interact === 'encoder') { st.pressed = true; sfx.snap(); hand = { id, mode: 'enc', a0: Math.atan2(ly + 62, lx - 20), acc: 0 }; ed.renderDyn(sim.st); return; }
    const lp = liveProp(d);
    if (lp) hand = { id, mode: 'level', key: lp[0], pd: lp[1], y0: wy, v0: p.props[lp[0]] };
    return;
  }
  // qo'yib yuborish
  if (hand && hand.mode === 'joy') {
    if (!hand.moved && performance.now() - hand.t0 < 350) { st.pressed = true; sfx.snap(); setTimeout(() => { st.pressed = false; }, 250); }
    ed.setProp(id, 'x', 0.5, true); ed.setProp(id, 'y', 0.5, true);   // dasta markazga qaytadi (prujina)
  }
  if (d.interact === 'press') { st.pressed = false; ed.renderDyn(sim.st); }
  if (hand && hand.mode === 'key') { st.key = -1; ed.renderDyn(sim.st); }
  if (hand && hand.mode === 'enc') { st.pressed = false; ed.renderDyn(sim.st); }
  if (hand) { hand = null; tip.style.display = 'none'; refreshInspector(); }
}
function partDrag(id, wx, wy, e) {
  if (!hand || hand.id !== id || !sim.running) return;
  const p = ed.part(id); if (!p) return;
  const [lx, ly] = local(p, wx, wy);
  let txt = '';
  if (hand.mode === 'joy') {
    const x = Math.max(0, Math.min(1, 0.5 + (lx - 20) / 32)), y = Math.max(0, Math.min(1, 0.5 - (ly + 44) / 32));
    if (Math.abs(x - 0.5) + Math.abs(y - 0.5) > 0.04) hand.moved = true;
    ed.setProp(id, 'x', +x.toFixed(2), true); ed.setProp(id, 'y', +y.toFixed(2), true);
    txt = `X ${Math.round(x * 1023)} · Y ${Math.round(y * 1023)}`;
  } else if (hand.mode === 'pot') {
    let a = Math.atan2(lx - 10, -(ly + 17)) * 180 / Math.PI;           // 0° — tepaga, soat mili bo'yicha
    const pos = Math.max(0, Math.min(1, (a + 135) / 270));
    ed.setProp(id, 'pos', +pos.toFixed(2), true); txt = `${Math.round(pos * 100)} %`;
  } else if (hand.mode === 'enc') {
    const a = Math.atan2(ly + 62, lx - 20); let d2 = a - hand.a0; while (d2 > Math.PI) d2 -= 2 * Math.PI; while (d2 < -Math.PI) d2 += 2 * Math.PI; hand.a0 = a; hand.acc += d2 * 180 / Math.PI;
    while (Math.abs(hand.acc) >= 18) { const sgn = Math.sign(hand.acc); hand.acc -= sgn * 18; sim.st[id].pressed = false; ed.setProp(id, 'pos', Math.max(-999, Math.min(999, p.props.pos + sgn)), true); }
    txt = txLive(`Qadam: ${p.props.pos}`);
  } else if (hand.mode === 'level') {
    const { pd } = hand, span = pd.max - pd.min;
    let v = hand.v0 + (hand.y0 - wy) * span / 140;
    v = Math.max(pd.min, Math.min(pd.max, Math.round(v / pd.step) * pd.step));
    ed.setProp(id, hand.key, +v.toFixed(3), true); txt = `${tr(pd.label)}: ${tr(String(pd.fmt ? pd.fmt(v) : v))}`;
  }
  if (e && txt) showTip({ x: e.clientX, y: e.clientY }, '✋ ' + txt);
}

// ---------- kod oynasi ----------
const ta = $('#code'), gutter = $('#gutter'), errBox = $('#errs'), serialBox = $('#serial');
ta.value = project.code || ''; const hl = attach(ta);
function renderGutter(errLines = []) {
  const n = ta.value.split('\n').length;
  gutter.innerHTML = Array.from({ length: n }, (_, i) => errLines.includes(i + 1) ? `<span class="err">${i + 1}</span>` : i + 1).join('\n');
  gutter.scrollTop = ta.scrollTop;
}
function compile(silent) {
  const src = ta.value, errs = lint(src);
  let ok = !errs.some(e => !e.warn);
  if (ok) { try { new Runner(new Board({ onSerial() {}, trigPin: () => -1, pulseIn: () => ({ value: 0, wait: 0 }) })).load(src); } catch (e) { errs.push({ line: 0, msg: explainError(e) }); ok = false; } }
  errBox.innerHTML = '';
  if (ok) errBox.append(el('div', { style: 'color:var(--c-ok)' }, `✔ Kompilyatsiya muvaffaqiyatli · ${src.split('\n').length} qator`));
  errs.forEach(e => errBox.append(el('div', { style: `color:${e.warn ? 'var(--c-warn)' : 'var(--c-err)'};cursor:pointer`, onclick: () => gotoLine(e.line) }, `${e.warn ? '⚠' : '✖'} ${e.line ? tx(e.line + '-qator:') + ' ' : ''}${tx(e.msg)}`)));
  renderGutter(errs.map(e => e.line));
  if (!silent) ok ? sfx.success() : sfx.error();
  return ok;
}
function gotoLine(n) { if (!n) return; const L = ta.value.split('\n'); const pos = L.slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0); ta.focus(); ta.setSelectionRange(pos, pos + L[n - 1].length); ta.scrollTop = (n - 5) * 20; }
ta.addEventListener('input', () => { project.code = ta.value; save(); renderGutter(); clearTimeout(ta._t); ta._t = setTimeout(() => compile(true), 600); });
ta.addEventListener('scroll', () => gutter.scrollTop = ta.scrollTop);
ta.addEventListener('keydown', e => {
  if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('  ', s, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }
  if (e.key === 'Enter') { const s = ta.selectionStart, line = ta.value.slice(0, s).split('\n').pop(); const ind = line.match(/^\s*/)[0] + (/\{\s*$/.test(line) ? '  ' : ''); e.preventDefault(); ta.setRangeText('\n' + ind, s, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }
  if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); compile(); }
});
function openCode(force) { const c = $('#codepane'); const open = force === true ? true : !c.classList.contains('open'); c.classList.toggle('open', open); $('#btnCode').classList.toggle('on', open); if (open) { renderGutter(); compile(true); hl.draw(); } }
let serialText = '';
function serialOut(s, warn) {
  serialText += s; if (serialText.length > 20000) serialText = serialText.slice(-15000);
  if (warn) { const d = el('div', { class: 'ser-warn' }, tx(s.trim())); serialBox.append(d); }
  else { let last = serialBox.lastChild; if (!last || last.className) { last = el('div'); serialBox.append(last); } last.textContent += s; if (last.textContent.length > 4000) { last.textContent = last.textContent.slice(-3000); } }
  while (serialBox.childNodes.length > 60) serialBox.firstChild.remove();
  if ($('#autoscroll').checked) serialBox.scrollTop = serialBox.scrollHeight;
}

// ---------- simulyatsiya ----------
function startSim() {
  const uno = ed.c.parts.some(p => p.type === 'uno' || p.type === 'nano');
  if (uno && !compile(true)) { openCode(true); toast(tx('Kodda xato bor — avval tuzating (qizil qatorlar).'), 'err', 4500); return; }
  if (!ed.c.parts.length) { toast(tx('Sxema bo\'sh. Komponent qo\'shing yoki misol oching.'), 'warn'); return; }
  serialBox.innerHTML = ''; serialText = '';
  ed.cancelWire();
  const r = sim.start(JSON.parse(JSON.stringify(ed.c)), ta.value);
  if (r.error) { toast(tx('Dastur yuklanmadi:') + ' ' + tx(r.error), 'err', 6000); openCode(true); return; }
  (r.warnings || []).forEach(w => toast(tx(w), 'warn'));
  // simulyatsiya qismlarning «tirik» nusxasida ishlaydi — slayderlar ikkalasini ham yangilaydi
  sim.circuit.parts.forEach(sp => { const p = ed.part(sp.id); if (p) sp.props = p.props; });
  ed.locked = true; ed.select(null); document.body.classList.add('running');
  sfx.arm(); updateToolbar(); hint();
  if (uno) toast(tx('⬆ Kod Arduinoga yuklandi — simulyatsiya boshlandi'), 'ok', 2200);
  clearTimeout(coinT); coinT = setTimeout(coinSim, 6000);
}
function stopSim() {
  sim.stop(); ed.locked = false; document.body.classList.remove('running');
  ed.renderDyn({}); updateToolbar(); refreshInspector(); hint();
}
function updateToolbar() {
  const b = $('#btnSim');
  b.innerHTML = sim.running ? '■ To\'xtatish' : '▶ Simulyatsiya';
  b.classList.toggle('stop', sim.running);
  $('#btnUndo').disabled = sim.running || !ed.undoStack.length;
  $('#btnRedo').disabled = sim.running || !ed.redoStack.length;
}

// ---------- tanga: sxema 6 soniya xatosiz ishlasa hisoblanadi ----------
let coinT = 0;
const parts0 = c => c.parts.map(p => p.type).sort().join();
function coinSim() {
  if (!sim.running) return; const n = ed.c.parts.length, w = (ed.c.wires || []).length, ex = EXAMPLES.find(e => e.id !== 'bosh' && parts0(e.build()) === parts0(ed.c)), ids = [];
  if (ex) { let s; try { s = new Set(JSON.parse(localStorage.getItem('circuitlab.ran') || '[]')); } catch { s = new Set(); } s.add(ex.id); localStorage.setItem('circuitlab.ran', JSON.stringify([...s])); for (const k of [1, 3, 5, 10, 15, 20, 30]) if (s.size >= k) ids.push('sim-' + k); }
  else if (n >= 3 && w >= 3) { ids.push('own-1'); if (n >= 8 && w >= 8) ids.push('own-2'); }
  if (ids.length) dispatchEvent(new CustomEvent('lab:done', { detail: { lab: 'circuit', ids } }));
}
// ---------- misollar ----------
function openExamples() {
  const old = $('.modal'); if (old) old.remove();
  const m = el('div', { class: 'modal', onclick: e => { if (e.target === m) m.remove(); } },
    el('div', { class: 'modal-box' },
      el('div', { class: 'modal-head' }, el('h3', {}, '📚 Tayyor loyihalar'), el('button', { class: 'x', onclick: () => m.remove() }, '×')),
      el('p', { class: 'muted small' }, "Har bir misolda sxema va Arduino kodi bor. Ochilgandan keyin istalgan qismni o'zgartirishingiz mumkin. Joriy sxemaga qaytish: Ctrl+Z."),
      el('div', { class: 'ex-grid' }, ...EXAMPLES.map(ex => el('button', { class: 'ex-card', onclick: () => { loadExample(ex); m.remove(); } },
        el('div', { class: 'ex-title' }, ex.title), el('div', { class: 'ex-lvl' }, ex.level ? '★'.repeat(ex.level) + '☆'.repeat(3 - ex.level) : ''), el('div', { class: 'muted small' }, ex.desc))))));
  document.body.append(m);
}
function loadExample(ex) {
  if (sim.running) stopSim();
  const prev = ed.snapshot(), prevCode = ta.value;
  ed.load(ex.build(), true); ed.undoStack.push(prev); ed.redoStack = [];
  project.name = ex.title.replace(/^\S+\s/, ''); project.code = ex.code; ta.value = ex.code; $('#projName').textContent = project.name;
  save(); renderGutter(); compile(true); updateToolbar();
  requestAnimationFrame(() => ed.fit());
  if (mode3d && v3) { v3.viewSet = false; v3.build(ed.c); }
  toast(tx(`«${tr(ex.title)}» ochildi. Endi ▶ Simulyatsiyani bosing.`), 'ok');
  if (prevCode !== ex.code) project.prevCode = prevCode;
}

// ---------- fayl ----------
function exportJSON() {
  const blob = new Blob([JSON.stringify({ ...project, circuit: ed.c, code: ta.value }, null, 1)], { type: 'application/json' });
  const a = el('a', { href: URL.createObjectURL(blob), download: (project.name || 'sxema').replace(/[^\w\-]+/g, '_') + '.sxema.json' });
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function importJSON() {
  const inp = el('input', { type: 'file', accept: '.json' });
  inp.onchange = async () => {
    try { const p = JSON.parse(await inp.files[0].text()); if (!p.circuit || !Array.isArray(p.circuit.parts)) throw new Error('format');
      const bad = p.circuit.parts.find(q => !PARTS[q.type]); if (bad) throw new Error("noma'lum qism: " + bad.type);
      if (sim.running) stopSim();
      const prev = ed.snapshot(); ed.load(p.circuit, true); ed.undoStack.push(prev);
      project = { name: p.name || 'Sxema', circuit: ed.c, code: p.code || '' }; ta.value = project.code; $('#projName').textContent = project.name; save(); renderGutter(); compile(true); requestAnimationFrame(() => ed.fit()); toast(tx('Sxema yuklandi'), 'ok');
    } catch (e) { toast(tx('Faylni o\'qib bo\'lmadi:') + ' ' + tx(e.message), 'err'); }
  };
  inp.click();
}

// ---------- tugmalar ----------
$('#muteSlot').append(muteButton());
$('#projName').textContent = project.name || 'Sxema';
$('#projName').onclick = () => { const n = prompt('Loyiha nomi:', project.name || ''); if (n) { project.name = n; $('#projName').textContent = n; save(); } };
$('#btnSim').onclick = () => sim.running ? stopSim() : startSim();
$('#btnCode').onclick = () => openCode();
$('#btnEx').onclick = openExamples;
$('#btnUndo').onclick = () => { ed.undo() && sfx.click(); updateToolbar(); };
$('#btnRedo').onclick = () => { ed.redo() && sfx.click(); updateToolbar(); };
$('#btnRot').onclick = () => ed.rotateSel();
$('#btnDel').onclick = () => ed.deleteSel();
$('#btnClear').onclick = () => { if (sim.running) return; ed.clear(); toast(tx("Sxema tozalandi. Qaytarish: Ctrl+Z"), 'info'); };
$('#btnExport').onclick = exportJSON;
$('#btnImport').onclick = importJSON;
$('#zIn').onclick = () => ed.zoom(1.25); $('#zOut').onclick = () => ed.zoom(0.8); $('#zFit').onclick = () => ed.fit();
$('#btnCompile').onclick = () => compile();
$('#btnSerClear').onclick = () => { serialBox.innerHTML = ''; serialText = ''; };
$('#btnCodeClose').onclick = () => openCode(false);
document.addEventListener('keydown', e => {
  if (e.code === 'Space' && !e.target.closest('input, textarea, select')) { ed.spaceDown = true; }
  if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) { e.preventDefault(); sim.running ? stopSim() : startSim(); return; }
  if (sim.running && !e.target.closest('input, textarea, select') && ['Delete', 'Backspace', 'r', 'R'].includes(e.key)) { toast(tx("Simulyatsiya ishlayapti — o'zgartirish uchun avval ■ To'xtating."), 'warn'); return; }
  if (ed.key(e)) { e.preventDefault(); updateToolbar(); }
});
document.addEventListener('keyup', e => { if (e.code === 'Space') ed.spaceDown = false; });
window.addEventListener('beforeunload', save);

initSprites(PARTS, () => { ed.render(); if (sim.running) ed.renderDyn(sim.st); const q = document.querySelector('.pal-search'); const v = q ? q.value : ''; buildPalette(); if (v) { const nq = document.querySelector('.pal-search'); nq.value = v; nq.oninput(); } refreshInspector(); });
buildPalette(); refreshInspector(); updateToolbar(); hint(); renderGutter(); compile(true);
warmup(PARTS);
window.__circ = { ed, sim, startSim, stopSim, loadExample: id => loadExample(EXAMPLES.find(e => e.id === id)) };

// ---------- 3D ko'rinish ----------
async function set3d(on) {
  mode3d = on; document.body.classList.toggle('is3d', on);
  document.querySelectorAll('#viewSeg button').forEach(b => b.classList.toggle('on', (b.dataset.v === '3d') === on));
  if (!on) { hint(); return; }
  if (!v3) { const { View3D } = await import('./view3d.js'); v3 = new View3D($('#c3d')); }
  v3.build(ed.c); v3.controls.autoRotate = autoRot; $('#v3rot').classList.toggle('on', autoRot);
  $('#status').innerHTML = "3D ko'rinish: sichqoncha bilan aylantiring, g'ildirak — yaqinlashtirish, o'ng tugma — surish. Tahrirlash 2D rejimida.";
}
document.querySelectorAll('#viewSeg button').forEach(b => b.onclick = () => set3d(b.dataset.v === '3d'));
document.querySelectorAll('#v3pill [data-view]').forEach(b => b.onclick = () => { if (!v3) return; v3.setView(b.dataset.view); autoRot = false; $('#v3rot').classList.remove('on'); document.querySelectorAll('#v3pill [data-view]').forEach(x => x.classList.toggle('sel', x === b)); });
$('#v3rot').onclick = () => { if (!v3) return; autoRot = !autoRot; v3.controls.autoRotate = autoRot; $('#v3rot').classList.toggle('on', autoRot); };
window.__circ3d = () => v3;

// ---------- asosiy sikl ----------
let last = performance.now(), acc = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (sim.running) {
    sim.step(dt);
    ed.renderDyn(sim.st);
    acc += dt; if (acc > 0.2) { acc = 0; updateLive(); $('#simTime').textContent = sim.t.toFixed(1) + ' s'; }
  }
  if (mode3d && v3) v3.update(dt, sim.running ? sim.st : null);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);


// ---------- xona: do'st bilan birga ishlash ----------
mountAuth();
const remote = new Map(); let lastCur = 0, curRaf = 0;
function drawCursors() {
  const r = board.getBoundingClientRect(), sr = svg.getBoundingClientRect();
  for (const [nick, c] of remote) { c.el.style.left = (sr.left - r.left + ed.view.x + c.x * ed.view.k) + 'px'; c.el.style.top = (sr.top - r.top + ed.view.y + c.y * ed.view.k) + 'px'; c.el.style.display = performance.now() - c.t > 6000 || !rooms.cursorVisible(nick) ? 'none' : ''; }
  curRaf = remote.size ? requestAnimationFrame(drawCursors) : 0;
}
rooms = initRooms({
  lab: 'circuit', title: 'Sxema laboratoriyasi',
  busy: () => !!(ed.drag || ed.pan || ed.wiring || ed.bendDrag || ed.pinch || document.activeElement === ta),
  getState: () => ({ circuit: ed.c, code: ta.value, name: project.name }),
  applyState: st => {
    if (!st || !st.circuit) return;
    project.name = st.name || project.name; $('#projName').textContent = project.name; ed.load(st.circuit, true);
    if (typeof st.code === 'string' && st.code !== ta.value) { ta.value = st.code; project.code = st.code; renderGutter(); }
    save(); updateToolbar(); refreshInspector(); if (mode3d && v3) v3.build(ed.c);
  },
  onEvent: (ev, p, from) => {
    if (ev !== 'cur') return;
    let c = remote.get(from);
    if (!c) { const e = el('div', { class: 'remote-cursor', style: `--c:${colorOf(from)}` }, el('i'), el('span', {}, from)); board.append(e); c = { el: e, x: 0, y: 0, t: 0 }; remote.set(from, c); }
    c.x = p.x; c.y = p.y; c.t = performance.now(); if (!curRaf) curRaf = requestAnimationFrame(drawCursors);
  },
  onPeers: list => { const names = new Set(list.map(m => m.nick)); for (const [n, c] of remote) if (!names.has(n)) { c.el.remove(); remote.delete(n); } },
  onLeave: () => { for (const c of remote.values()) c.el.remove(); remote.clear(); }
});
window.__rooms = rooms;
document.addEventListener('langchange', () => { refreshInspector(); compile(true); }); // qism tavsifi butun matn bo'lib almashadi (info-i18n.js)
svg.addEventListener('pointermove', e => { if (!rooms.inRoom) return; const now = performance.now(); if (now - lastCur < 70) return; lastCur = now; const [x, y] = ed.toWorld(e); rooms.send('cur', { x, y }); });
ta.addEventListener('input', () => rooms.notify());
