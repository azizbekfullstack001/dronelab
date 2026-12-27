// Suzuvchi qatorlar mashg'ulot paneli, radar va bir-birining ustiga chiqmasin (kompyuter ko'rinishi).
// classroom.html?test&demo=1 da: (await import('/tools/tests/ui-hudfit.js')).run()
const $ = s => document.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms));
const box = s => { const e = $(s); if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(); return { s, l: r.left, t: r.top, r: r.right, b: r.bottom }; };
const hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
export async function run(lesson, at) {
  const o = window.__oxu, bad = [], info = [], belt = $('.bld-belt'), hold = $('#hold'), hint = $('#hint'), mis = $('#mis');
  if (lesson) { o.startLesson(lesson, false); if (at) o.tp(...at); for (let i = 0; i < 12; i++) o.step(0.1); }      // yo'l ko'rsatkich yoki qurilish yo'riqnomasi ham ko'rinsin
  const keep = { belt: [...belt.childNodes], on: belt.classList.contains('on'), hold: hold.innerHTML, mis: mis.style.display };
  const R = o.renderer, ro = R.render; R.render = () => { };      // 3D chizilmasa sinov tez tugaydi
  try { for (const panel of [true, false]) for (const carry of [false, true]) for (const held of [false, true]) {
    panel ? o.lessons.open() : o.lessons.close();
    belt.classList.add('on'); belt.replaceChildren(...keep.belt.map(n => n.cloneNode(true)));
    if (carry) { const c = document.createElement('div'); c.className = 'carry'; c.innerHTML = '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt=""><span>TP-Link TL-SG105PP-M2 PoE kommutator: shkafga olib boring</span>'; belt.append(c); }
    hold.classList.toggle('on', held); if (held) hold.innerHTML = '<div class="hi"><b><i style="background:#2563eb"></i>To\'g\'ri kabel (Cat6)</b><span>Ikkinchi uchini portga ulang</span></div><button class="hq">Qaytarish <kbd>Q</kbd></button>';
    await wait(420); for (let i = 0; i < 4; i++) await new Promise(r => requestAnimationFrame(r));      // panel animatsiyasi tugab, joylashuv qayta hisoblanguncha
    await Promise.all(mis.getAnimations().map(a => a.finished.catch(() => 0)));
    const name = `${innerWidth}x${innerHeight} panel=${+panel} carry=${+carry} kabel=${+held}`, b = ['#mis', '#misOpen', '#radar', '.bld-belt', '#hold', '#hint', '#lock', '#gps', '.bg-hud', '.prefs.float', '.room-btn.float', '.auth-chip.float', '.top'].map(box).filter(Boolean);
    for (let i = 0; i < b.length; i++) { if (b[i].l < -1 || b[i].r > innerWidth + 1) bad.push(`${name}: ${b[i].s} ekrandan chiqdi`); for (let j = i + 1; j < b.length; j++) if (hit(b[i], b[j])) bad.push(`${name}: ${b[i].s} × ${b[j].s}`); }
    info.push(`${name}: ${belt.className} ${Math.round(belt.offsetLeft - belt.offsetWidth / 2)}..${Math.round(belt.offsetLeft + belt.offsetWidth / 2)}`);
  }
  } finally { R.render = ro; } belt.replaceChildren(...keep.belt); belt.classList.toggle('on', keep.on); hold.innerHTML = keep.hold; hold.classList.remove('on'); keep.mis === 'none' ? o.lessons.close() : o.lessons.open();
  return { bad, info, gps: $('#gps').className, qur: $('.bg-hud') && $('.bg-hud').className };
}
