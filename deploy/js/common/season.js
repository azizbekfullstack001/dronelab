// Fasl: qachon qor yog'adi va qachon yangi yil bezagi turadi. Bezak o'zi yoqiladi va o'zi yig'ishtiriladi.
//   qor — 1-dekabrdan fevral oxirigacha; yangi yil bezagi (girlyanda, archa, sanoq) — 15-dekabrdan 14-yanvargacha.
// Foydalanuvchi qor parchasi tugmasi bilan o'chirishi mumkin (lab.qish = off).
// Sinash uchun: ?qish=yoq | qor | yil va ?hozir=2026-12-31T23:59:50
const Q = new URLSearchParams(location.search), KEY = 'lab.qish', subs = new Set();
const shift = (() => { const d = Q.get('hozir') ? Date.parse(Q.get('hozir')) : NaN; return isNaN(d) ? 0 : d - Date.now(); })();
export const nowMs = () => Date.now() + shift;
const forced = Q.get('qish');
function season() {
  if (forced) return { snow: forced !== 'yoq', fest: forced === 'yil' };
  const d = new Date(nowMs()), m = d.getMonth(), k = d.getDate();
  return { snow: m === 11 || m < 2, fest: (m === 11 && k >= 15) || (m === 0 && k <= 14) };
}
const S = season(); let on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch { }
export const inSeason = S.snow || S.fest;                 // hozir umuman bezak vaqtimi (tugma shunda ko'rinadi)
export const snow = () => on && S.snow, fest = () => on && S.fest, enabled = () => on;
export function setWinter(v) { on = v; try { v ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, 'off'); } catch { } for (const f of subs) f(); }
export function onWinter(f) { subs.add(f); return () => subs.delete(f); }
// kelayotgan (yoki endi kelgan) yil va unga qancha qolgani
export const newYear = () => { const d = new Date(nowMs()); return d.getMonth() === 0 ? { year: d.getFullYear(), left: 0 } : { year: d.getFullYear() + 1, left: new Date(d.getFullYear() + 1, 0, 1) - d }; };
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// girlyanda chiroqlari: iliq yozgi LED ranglari emas, archa shishasi ranglari
export const LEDS = ['#ff3b30', '#ffb020', '#2fd16b', '#3d8bff', '#fff1d0'];
// i-chiroqning t soniyadagi yorqinligi (0.12…1): navbat bilan yuguradi, vaqti-vaqti bilan hammasi birga yonadi
export const lit = (i, t) => { const p = t % 24; if (p > 20) return 0.55 + 0.45 * Math.sin((p - 20) * Math.PI * 1.5) ** 2; return p < 10 ? (((i - Math.floor(t * 2.5)) % 3 + 3) % 3 === 0 ? 1 : 0.16) : 0.14 + 0.86 * Math.max(0, Math.sin(t * 1.5 + i * 2.4)) ** 1.5; };
