// Telefon joystigi: ekranning pastki chap burchagida doim turadi (tik va yotiq holatda ham), yurish — analog.
// Joystikdan boshqa joyni surish — qarash. Ikki bosh barmoq bir vaqtda ishlaydi: chapda yurish, o'ngda qarash.
const CSS = `
.tj { --r: 58px; position: fixed; z-index: 25; width: calc(var(--r) * 2); height: calc(var(--r) * 2); left: calc(22px + env(safe-area-inset-left, 0px)); bottom: calc(26px + env(safe-area-inset-bottom, 0px)); border-radius: 50%; touch-action: none; user-select: none; -webkit-user-select: none; background: radial-gradient(circle, rgba(15,30,46,.18) 0 38%, rgba(15,30,46,.42) 100%); border: 2px solid rgba(255,255,255,.5); box-shadow: 0 4px 18px rgba(0,0,0,.28); opacity: .78; transition: opacity .15s; }
.tj.act { opacity: 1; border-color: #fff; } .tj[hidden] { display: none; }
.tj::before { content: ''; position: absolute; inset: 9px; border-radius: 50%; background: conic-gradient(from -8deg, rgba(255,255,255,.75) 0 16deg, transparent 16deg 90deg, rgba(255,255,255,.75) 90deg 106deg, transparent 106deg 180deg, rgba(255,255,255,.75) 180deg 196deg, transparent 196deg 270deg, rgba(255,255,255,.75) 270deg 286deg, transparent 286deg); -webkit-mask: radial-gradient(circle, transparent 0 calc(var(--r) - 15px), #000 calc(var(--r) - 14px)); mask: radial-gradient(circle, transparent 0 calc(var(--r) - 15px), #000 calc(var(--r) - 14px)); }
.tj i { position: absolute; left: 50%; top: 50%; width: calc(var(--r) * .86); height: calc(var(--r) * .86); margin: calc(var(--r) * -.43) 0 0 calc(var(--r) * -.43); border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, #cfd8e2); box-shadow: 0 2px 8px rgba(0,0,0,.4); }
@media (orientation: landscape) and (max-height: 520px) { .tj { --r: 52px; left: calc(30px + env(safe-area-inset-left, 0px)); bottom: calc(20px + env(safe-area-inset-bottom, 0px)); } }
body:has(.vapp) .tj { bottom: calc(66px + env(safe-area-inset-bottom, 0px)); }
`;
export function touchJoystick(canvas, { enabled = () => true } = {}) {
  const st = { x: 0, y: 0, id: null, owns: id => id === st.id, get active() { return st.id !== null; } };
  if (!matchMedia('(pointer: coarse)').matches && !matchMedia('(max-width: 860px)').matches) return st;      // sichqonchali kompyuterda kerak emas
  const css = document.createElement('style'); css.textContent = CSS; document.head.append(css);
  const ring = document.createElement('div'); ring.className = 'tj'; ring.setAttribute('role', 'application'); ring.setAttribute('aria-label', 'Yurish joystigi');
  const knob = document.createElement('i'); ring.append(knob); document.body.append(ring);
  const set = (dx, dy, R) => {
    const L = Math.hypot(dx, dy); if (L > R) { dx *= R / L; dy *= R / L; }
    const k = Math.min(1, L / R); st.x = k < 0.16 ? 0 : dx / R; st.y = k < 0.16 ? 0 : dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`;
  };
  const at = e => { const b = ring.getBoundingClientRect(); set(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2), b.width / 2 * 0.82); };
  const stop = e => { if (e && e.pointerId !== st.id) return; st.id = null; st.x = st.y = 0; knob.style.transform = ''; ring.classList.remove('act'); };
  ring.addEventListener('pointerdown', e => { if (st.id !== null || !enabled()) return; e.preventDefault(); st.id = e.pointerId; try { ring.setPointerCapture(e.pointerId); } catch { } ring.classList.add('act'); at(e); });
  ring.addEventListener('pointermove', e => { if (e.pointerId === st.id) at(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) ring.addEventListener(t, stop);
  addEventListener('blur', () => stop()); ring.addEventListener('contextmenu', e => e.preventDefault());
  // oyna (modal, kompyuter ekrani) ochilganda joystik yashirinadi
  setInterval(() => { const on = enabled(); if (ring.hidden === on) { ring.hidden = !on; if (!on) stop(); } }, 200);
  return st;
}
