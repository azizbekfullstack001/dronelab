// Asosiy sahifa, yangi yil: qahramon bo'limida chiroqli qorli archa va telemetriya qatorida yangi yilgacha sanoq.
// Archa — tayyor rasm (img/archa.webp, tools/archa-rasm.js yasagan), ustida faqat LED lar miltillaydi (sekundiga 10 marta).
import { fest, onWinter, newYear, nowMs, calm, LEDS, lit } from './common/season.js';
import { LANG } from './common/i18n.js';

const TX = {
  uz: { t: y => `${y}-yilgacha`, d: 'kun', hi: y => `Yangi ${y}-yilingiz muborak!`, tip: 'Mushak otish' },
  en: { t: y => `Until ${y}`, d: 'd', hi: y => `Happy New Year ${y}!`, tip: 'Launch fireworks' },
  ru: { t: y => `До ${y} года`, d: 'д', hi: y => `С Новым ${y} годом!`, tip: 'Запустить салют' }
};
const p2 = n => String(n).padStart(2, '0');
export function mount(fireworks) {
  const hero = document.querySelector('#hero'), telem = hero && hero.querySelector('.telem'); if (!hero) return;
  // sanoq
  const b = document.createElement('button'); b.type = 'button'; b.className = 'qsanoq notr'; b.innerHTML = '<span></span><b></b>'; b.onclick = () => fireworks(6); hero.append(b); const [lab, val] = b.children;
  const text = () => { if (b.hidden) return; const { year, left } = newYear(), X = TX[LANG] || TX.uz, s = Math.ceil(left / 1000), d = Math.floor(s / 86400), v = left ? `${d ? d + ' ' + X.d + ' ' : ''}${p2(Math.floor(s / 3600) % 24)}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}` : ''; b.classList.toggle('hi', !left); const a = left ? X.t(year) : X.hi(year); if (lab.textContent !== a) lab.textContent = a; if (val.textContent !== v) val.textContent = v; b.title = X.tip; };
  text(); setInterval(() => { if (!document.hidden) text(); }, 1000); document.addEventListener('langchange', text); addEventListener('yangi-yil', text);
  // archa
  const box = document.createElement('div'); box.className = 'qarcha'; box.setAttribute('aria-hidden', 'true'); const base = new Image(), li = document.createElement('canvas'); base.alt = ''; base.decoding = 'async'; li.className = 'keepc'; box.append(base, li); hero.prepend(box);
  let R = null, vis = true, dot = [], loading = false; const g = li.getContext('2d');
  const load = () => {
    if (loading || !fest()) return; loading = true; const u = n => new URL('../img/' + n, import.meta.url).href; base.src = u('archa.webp');
    Promise.all([fetch(u('archa.json')).then(r => r.json()), base.decode()]).then(([d]) => {
      R = d; li.width = Math.round(d.w * .6); li.height = Math.round(d.h * .6); const q = Math.round(li.height * .05);
      dot = LEDS.map(c => { const k = document.createElement('canvas'); k.width = k.height = q; const e = k.getContext('2d'), r = e.createRadialGradient(q / 2, q / 2, 0, q / 2, q / 2, q / 2); r.addColorStop(0, '#fff'); r.addColorStop(.12, c); r.addColorStop(.3, c + '77'); r.addColorStop(1, c + '00'); e.fillStyle = r; e.fillRect(0, 0, q, q); return k; });
      box.classList.add('on'); paint();
    }).catch(e => { loading = false; console.warn('archa', e); });
  };
  const paint = () => { if (!R || !vis || document.hidden || !fest()) return; const t = calm() ? 21 : nowMs() / 1000 % 86400, w = li.width, h = li.height; g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; for (const [x, y, i] of R.led) { const v = lit(i, t), k = dot[i % LEDS.length], s = k.width * (.45 + .55 * v); g.globalAlpha = .35 + .65 * v; g.drawImage(k, x * w - s / 2, y * h - s / 2, s, s); } const s = dot[4].width * (3.4 + .5 * Math.sin(t * 1.7)); g.globalAlpha = .6; g.drawImage(dot[1], R.star[0] * w - s / 2, R.star[1] * h - s / 2, s, s); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(hero); if (!calm()) setInterval(paint, 100);
  const sync = () => { box.hidden = b.hidden = !fest(); hero.classList.toggle('yil', fest()); if (fest()) { text(); load(); paint(); } }; onWinter(sync);
  // dron va matn avval: archa sahifa tinchigandan keyin yuklanadi
  box.hidden = b.hidden = !fest(); hero.classList.toggle('yil', fest()); (window.requestIdleCallback || (f => setTimeout(f, 400)))(load, { timeout: 1800 });
}
