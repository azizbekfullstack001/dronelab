// Telefonda yuqori paneldagi hamma narsa bitta «hamburger» menyuga yig'iladi: hisob, til, tun rejimi, xona va sahifa tugmalari.
// Tugmalarning o'zi ko'chiriladi (nusxasi emas), shuning uchun ularning ishi o'zgarmaydi; keng ekranda joyiga qaytadi.
const $ = (s, r = document) => r.querySelector(s);
// asosiy sahifaning yuqori qatori uzunroq (bo'limlar, til, hisob, ovoz): u 1200px gacha menyuga yig'iladi
const MOB = matchMedia($('#top.top') && !document.body.classList.contains('has-3d') ? '(max-width: 1200px)' : '(max-width: 860px), (pointer: coarse) and (max-width: 1100px)');
const FS = '<path d="M8.500 3.500H5A1.500 1.500 0 0 0 3.500 5v3.500M15.500 3.500H19A1.500 1.500 0 0 1 20.500 5v3.500M8.500 20.500H5A1.500 1.500 0 0 1 3.500 19v-3.500M15.500 20.500H19a1.500 1.500 0 0 0 1.500-1.500v-3.500"/>';
// sahifa turi: nima ko'chadi, hamburger qayerda turadi
function plan() {
  if (document.body.classList.contains('has-3d') && $('.top')) return { kind: 'xr', host: document.body, pick: () => [...document.querySelectorAll('.top > .tb')] };
  if ($('#top.top')) return { kind: 'home', host: $('#top'), pick: () => [$('#nav')] };
  if ($('.ptop')) return { kind: 'play', host: $('.ptop'), pick: () => [$('#pnav')] };
  if ($('.capp .topbar')) return { kind: 'lab', host: $('.topbar'), pick: () => ['a.btn', '#btnEx', '#btnImport', '#btnExport', '#btnClear', '#muteSlot', '.projName', '#btnCode'].flatMap(s => [...document.querySelectorAll('.topbar ' + s)]) };
  if ($('.topbar')) return { kind: 'lab', host: $('.topbar'), pick: () => [...$('.topbar').children].filter(n => !n.matches('.labname, .title, .mob-btn, .spacer, #hint, .bgr-b, .muted, .auth-chip, .room-btn, .prefs')) };
  if ($('.pt-menu')) return { kind: 'net', host: $('.pt-menu'), pick: () => [$('#ptBack')] };
  return null;
}
export function mountBurger() {
  const P = plan(); if (!P || $('.bgr')) return;
  const btn = document.createElement('button'), root = document.createElement('div'), box = document.createElement('div'), back = new Map(); let on = false, was = null;
  btn.type = 'button'; btn.className = 'bgr-b ' + P.kind + (P.kind === 'xr' ? ' keepc' : ''); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Menyu'); btn.innerHTML = '<i></i><i></i><i></i>';
  root.className = 'bgr keepc ' + P.kind; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Menyu'); box.className = 'bgr-p'; root.append(box);
  const x = document.createElement('button'); x.type = 'button'; x.className = 'bgr-x'; x.setAttribute('aria-label', 'Yopish'); x.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'; box.append(x);
  // to'liq ekran: brauzer satri ham yashirinadi (iPhone brauzeri buni bilmaydi — u yerda tugma chiqmaydi)
  if (document.documentElement.requestFullscreen) { const f = document.createElement('button'); f.type = 'button'; f.className = 'tb bgr-fs'; const lab = () => { f.innerHTML = `<svg class="ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" aria-hidden="true">${FS}</svg><span>${document.fullscreenElement ? "To'liq ekrandan chiqish" : "To'liq ekran"}</span>`; }; lab(); f.onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => { }); }; document.addEventListener('fullscreenchange', lab); box.append(f); }
  document.body.append(root); P.host.append(btn);
  const show = v => { if (v === on) return; on = v; btn.setAttribute('aria-expanded', String(v)); document.body.classList.toggle('bgr-on', v); if (v) { gather(); was = document.activeElement; root.hidden = false; root.classList.remove('out'); x.focus({ preventScroll: true }); if (document.pointerLockElement) document.exitPointerLock(); } else { root.classList.add('out'); setTimeout(() => { if (!on) root.hidden = true; }, 200); was && was.focus && was.focus({ preventScroll: true }); } };
  btn.onclick = () => show(!on); x.onclick = () => show(false); root.onclick = e => { if (e.target === root) show(false); };
  // tanlangach menyu yopiladi (til va tun rejimi almashtirgichlari bundan mustasno)
  box.addEventListener('click', e => { const b = e.target.closest('a, button'); if (b && !b.closest('.prefs') && b !== x) setTimeout(() => show(false), 60); });
  addEventListener('keydown', e => { if (!on) return; if (e.key === 'Escape') show(false); else if (e.key === 'Tab') { const f = [...box.querySelectorAll('a, button')].filter(n => n.offsetWidth), a = document.activeElement; if (e.shiftKey ? a === f[0] : a === f.at(-1)) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); } } e.stopImmediatePropagation(); }, true);
  const take = n => { if (!n || back.has(n) || n.closest('.bgr')) return; const c = document.createComment('bgr'); n.before(c); back.set(n, c); n.classList.contains('float') && (n.dataset.fl = '1', n.classList.remove('float')); box.append(n); };
  const gather = () => { if (!MOB.matches) return; for (const n of P.pick()) take(n); const pf = $('.prefs'), ch = $('.auth-chip'), rm = $('.room-btn'); if (pf && pf.parentElement !== box) take(pf); if (ch && ch.parentElement !== box) take(ch); if (rm && rm.parentElement !== box) take(rm); };
  const restore = () => { for (const [n, c] of back) { if (n.dataset.fl) { n.classList.add('float'); delete n.dataset.fl; } c.replaceWith(n); } back.clear(); show(false); };
  const sync = () => { const m = MOB.matches; document.body.classList.toggle('bgr-m', m); btn.hidden = !m; m ? gather() : restore(); };
  sync(); MOB.addEventListener('change', sync); let left = 40; const iv = setInterval(() => { if (MOB.matches) gather(); if (!--left) clearInterval(iv); }, 300);      // hisob va xona tugmalari keyinroq paydo bo'ladi
  window.__burger = { show, get on() { return on; } };
}
