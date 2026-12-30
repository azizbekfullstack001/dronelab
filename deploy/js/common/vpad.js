// Ekrandagi boshqaruv tugmalari (telefon): klaviatura tugmalarini yuboradi, shuning uchun
// laboratoriya kodiga tegmasdan ishlaydi. Har bir tugma bosilganda keydown, qo'yib yuborilganda keyup.
const CSS = `
.vpad { --k: 52px; display: none; flex-wrap: wrap; position: absolute; left: 0; right: 0; bottom: 62px; z-index: 30; pointer-events: none; padding: 0 10px; justify-content: space-between; align-items: flex-end; user-select: none; -webkit-user-select: none; touch-action: none; font-family: Archivo, "Segoe UI", system-ui, sans-serif; }
.vpad.on { display: flex; }
.vpad .dp { display: grid; grid-template-columns: repeat(3, var(--k)); grid-template-rows: repeat(2, var(--k)); gap: 6px; pointer-events: auto; }
.vpad .dp .up { grid-column: 2; grid-row: 1; } .vpad .dp .lf { grid-column: 1; grid-row: 2; } .vpad .dp .dn { grid-column: 2; grid-row: 2; } .vpad .dp .rt { grid-column: 3; grid-row: 2; }
.vpad button { border: 1.5px solid #0f1e2e; background: rgba(255, 255, 255, .92); color: #0f1e2e; font: 800 15px/1 Archivo, "Segoe UI", sans-serif; border-radius: 4px; touch-action: none; padding: 0; cursor: pointer; }
.vpad button.down { background: #0f1e2e; color: #fff; }
.vpad .act { margin-left: auto; display: grid; grid-template-columns: repeat(2, 76px); gap: 6px; pointer-events: auto; }
.vpad .act button { height: 48px; font-size: 13px; }
.vpad .act button.main { background: #0b5fff; color: #fff; grid-column: 1 / -1; height: 54px; font-size: 15px; }
.vpad.oxu-pad { position: fixed; bottom: calc(62px + env(safe-area-inset-bottom, 0px)); padding: 0 calc(12px + env(safe-area-inset-right, 0px)) 0 0; }
.vpad.oxu-pad .act button { border-radius: 10px; border-width: 1px; box-shadow: 0 2px 8px rgba(0,0,0,.25); }
@media (orientation: landscape) and (max-height: 520px) { .vpad.oxu-pad { bottom: calc(52px + env(safe-area-inset-bottom, 0px)); } .vpad.oxu-pad .act { grid-template-columns: 92px 74px 74px; } .vpad.oxu-pad .act button { height: 44px; } .vpad.oxu-pad .act button.main { grid-column: 1; grid-row: 1 / span 2; height: auto; } }
.vpad .mid { display: grid; grid-auto-flow: column; gap: 6px; width: 100%; justify-content: center; order: -1; margin-bottom: 8px; pointer-events: auto; }
.vpad .mid button { height: 40px; padding: 0 12px; font: 700 12.5px Archivo, "Segoe UI", sans-serif; }
@media (orientation: landscape) and (max-height: 520px) { .vpad .mid { position: absolute; right: 168px; bottom: 0; width: auto; margin: 0 !important; order: 0; } .vpad .mid button { height: 44px !important; } }
`;
const KEYS = { Space: ['Space', ' '], ArrowUp: ['ArrowUp', 'ArrowUp'], ArrowDown: ['ArrowDown', 'ArrowDown'], ArrowLeft: ['ArrowLeft', 'ArrowLeft'], ArrowRight: ['ArrowRight', 'ArrowRight'] };
const keyOf = id => KEYS[id] || (/^[A-Z]$/.test(id) ? ['Key' + id, id.toLowerCase()] : [id, id]);
const send = (type, id) => { const [code, key] = keyOf(id); document.body.dispatchEvent(new KeyboardEvent(type, { code, key, bubbles: true, cancelable: true })); };
const buzz = () => { if (navigator.vibrate) navigator.vibrate(8); };
function bind(btn, id, holdMode) {
  const up = () => { if (!btn.classList.contains('down')) return; btn.classList.remove('down'); send('keyup', id); };
  btn.addEventListener('pointerdown', e => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (_) {} if (btn.classList.contains('down')) return; btn.classList.add('down'); send('keydown', id); buzz(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => btn.addEventListener(t, up));
}
const mk = (cls, txt, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = txt; if (label) b.setAttribute('aria-label', label); return b; };
const dpad = (keys, labels) => { const d = document.createElement('div'); d.className = 'dp'; [['up', '▲'], ['lf', '◀'], ['dn', '▼'], ['rt', '▶']].forEach(([c, t], i) => { const b = mk(c, t, labels[i]); bind(b, keys[i]); d.append(b); }); return d; };

// cfg: { left: ['W','A','S','D'] , right: ['U','L','B','R'] , mid: [[nom, tugma]], actions: [[nom, tugma, asosiy?]] }
export function mountPad(parent, cfg) {
  if (!document.getElementById('vpad-css')) { const s = document.createElement('style'); s.id = 'vpad-css'; s.textContent = CSS; document.head.append(s); }
  const pad = document.createElement('div'); pad.className = 'vpad'; pad.setAttribute('aria-label', 'Ekrandagi boshqaruv');
  if (cfg.mid) { const row = document.createElement('div'); row.className = 'mid'; cfg.mid.forEach(([t, k]) => { const b = mk('', t); bind(b, k); row.append(b); }); pad.append(row); }
  if (cfg.left) pad.append(dpad(cfg.left, ['Oldinga', 'Chapga', 'Orqaga', "O'ngga"]));
  if (cfg.actions) { const a = document.createElement('div'); a.className = 'act'; cfg.actions.forEach(([t, k, main]) => { const b = mk(main ? 'main' : '', t); bind(b, k); a.append(b); }); pad.append(a); }
  if (cfg.right) pad.append(dpad(cfg.right, ["Oldinga og'ish", "Chapga og'ish", "Orqaga og'ish", "O'ngga og'ish"]));
  parent.append(pad);
  return { el: pad, show(on) { pad.classList.toggle('on', on); }, get on() { return pad.classList.contains('on'); } };
}
export const isTouch = () => matchMedia('(pointer: coarse)').matches || matchMedia('(max-width: 860px)').matches;
