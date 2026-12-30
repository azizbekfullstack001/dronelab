// Ekrandagi suzuvchi qatorlar (asboblar, qo'ldagi kabel, maslahat, yo'l ko'rsatkich) mashg'ulot paneli va
// radar ustiga chiqmaydi: joy bo'lsa ekran o'rtasida turadi, bo'lmasa bo'sh joyga suriladi va ixchamlashadi.
// Telefon va past ekran o'z CSS qoidalari bilan ishlaydi — bu yerda faqat kompyuter ko'rinishi.
const GAP = 14, WIDE = '(min-width: 861px) and (min-height: 521px)';
const CSS = `
.bld-belt.fit { width: max-content; } .bld-belt.fit.mini { gap: 4px; } .bld-belt.fit.mini button { padding: 3px; gap: 4px; } .bld-belt.fit.mini button span { display: none; } .bld-belt.fit.mini button kbd { min-width: 18px; margin: 0; padding: 1px 3px; }
.bld-belt.fit.two { flex-wrap: wrap; justify-content: center; } .bld-belt.fit.two .carry { flex: 1 0 100%; max-width: none; justify-content: center; }
#lock { width: max-content; text-align: center; }
#hint.fit { width: max-content; white-space: normal; text-align: center; line-height: 1.7; }
`;

export function setupHudFit() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const $ = s => document.querySelector(s), mq = matchMedia(WIDE), seen = new Set(); let raf = 0;
  const shown = e => !!e && e.offsetWidth > 0;
  // bo'sh oraliq [a, b] ichida: avval ekran o'rtasi, sig'masa — chetga suriladi
  const place = (e, a, b) => { const w = e.offsetWidth; e.style.left = Math.round(Math.max(a + w / 2, Math.min(b - w / 2, innerWidth / 2))) + 'px'; };
  const clear = e => { e.classList.remove('fit', 'mini', 'two'); for (const k of ['left', 'top', 'bottom', 'maxWidth']) e.style[k] = ''; };

  function fit() {
    raf = 0;
    const mis = $('#mis'), open = $('#misOpen'), radar = $('#radar'), belt = $('.bld-belt'), hold = $('#hold'), hint = $('#hint'), lock = $('#lock');
    const tops = [$('#gps'), $('.bg-hud'), $('#toast'), ...document.querySelectorAll('.toasts')].filter(Boolean), all = [belt, hold, hint, lock, ...tops].filter(Boolean);
    for (const e of [mis, open, radar, ...all]) if (e && !seen.has(e)) { seen.add(e); ro.observe(e); }
    if (!mq.matches || document.body.classList.contains('touch')) { all.forEach(clear); return; }
    const L = shown(mis) ? mis.offsetLeft + mis.offsetWidth + GAP : GAP, R = shown(radar) ? radar.offsetLeft - GAP : innerWidth - GAP, free = R - L;
    let up = 70;                                          // pastdagi tugmalar qatoridan yuqorida
    if (shown(belt)) {
      belt.classList.remove('mini', 'two'); belt.classList.add('fit'); belt.style.maxWidth = 'none';
      if (belt.offsetWidth > free) belt.classList.add('mini');
      if (belt.offsetWidth > free) { belt.classList.add('two'); belt.style.maxWidth = free + 'px'; }
      place(belt, L, R); up += belt.offsetHeight + 8;
    }
    if (shown(hold)) { hold.style.maxWidth = Math.min(820, free) + 'px'; hold.style.bottom = Math.max(up, 76) + 'px'; place(hold, L, R); up = Math.max(up, 76) + hold.offsetHeight + 8; }
    if (hint) { hint.classList.add('fit'); hint.style.maxWidth = free + 'px'; hint.style.bottom = Math.max(up, 76) + 'px'; place(hint, L, R); up = Math.max(up, 76) + hint.offsetHeight + 8; }
    if (shown(lock)) { lock.style.maxWidth = free + 'px'; lock.style.top = Math.round(Math.min(innerHeight * .58, innerHeight - up - lock.offsetHeight)) + 'px'; place(lock, L, R); }
    const TL = shown(mis) ? L : shown(open) ? open.offsetLeft + open.offsetWidth + GAP : GAP, TR = innerWidth - GAP;
    for (const e of tops) if (shown(e)) { e.style.maxWidth = Math.min(e.id === 'gps' ? 480 : 560, TR - TL) + 'px'; place(e, TL, TR); }
  }
  const ask = () => { raf ||= requestAnimationFrame(fit); }, ro = new ResizeObserver(ask);
  addEventListener('resize', ask); mq.addEventListener('change', ask);
  new MutationObserver(ask).observe(document.body, { childList: true });
  new MutationObserver(ask).observe($('#mis'), { attributes: true, attributeFilter: ['style'] });
  fit(); return { fit };
}
