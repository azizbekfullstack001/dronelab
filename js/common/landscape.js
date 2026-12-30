// Telefonda laboratoriyalar gorizontal ekranda ishlaydi: tik ushlanganda butun ekranga ko'rsatma chiqadi.
// Android: tugma bosilganda to'liq ekran va gorizontal holat o'zi yoqiladi. iPhone brauzeri buni ruxsat etmaydi: telefonni burish kerak.
import { el } from './ui.js';
const phone = () => Math.min(innerWidth, innerHeight) < 600 && Math.max(innerWidth, innerHeight) < 1000 && (matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 1 && /Android|iPhone|Mobile/.test(navigator.userAgent)));
const css = `.lsc { position: fixed; inset: 0; z-index: 2000; display: grid; place-content: center; justify-items: center; gap: 14px; padding: 28px 26px calc(92px + env(safe-area-inset-bottom, 0px)); background: #0e1733; color: #eef2fc; text-align: center; font: 500 16px/1.5 Archivo, system-ui, sans-serif; } .lsc[hidden] { display: none; }
.lsc i { width: 62px; height: 108px; margin-bottom: 20px; border: 3px solid #9db4ff; border-radius: 13px; position: relative; animation: lsc 2.6s ease-in-out infinite; } .lsc i::after { content: ""; position: absolute; left: 50%; bottom: 6px; width: 18px; height: 3px; margin-left: -9px; border-radius: 2px; background: #9db4ff; }
.lsc b { font-size: 23px; line-height: 1.25; font-weight: 750; text-wrap: balance; } .lsc p { margin: 0; max-width: 34ch; color: #b9c6ea; } .lsc small { max-width: 34ch; font-size: 14px; color: #93a3cf; }
.lsc button { min-height: 50px; padding: 0 24px; border: 0; border-radius: 13px; background: #2f6bff; color: #fff; font: 700 16.5px Archivo, system-ui, sans-serif; } .lsc .no { min-height: 44px; background: none; color: #b9c6ea; font-size: 14.5px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; } .lsc button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
@keyframes lsc { 0%, 22% { transform: rotate(0); } 55%, 100% { transform: rotate(-90deg); } } @media (prefers-reduced-motion: reduce) { .lsc i { animation: none; transform: rotate(-90deg); } }`;
export async function goLandscape() {
  try { if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { }
  try { await screen.orientation.lock('landscape'); return true; } catch { return false; }
}
export function mountLandscape() {
  if (!phone() || document.querySelector('.lsc')) return; { const s = document.createElement('style'); s.textContent = css; document.head.append(s); }
  const mq = matchMedia('(orientation: portrait)'); let skip = false; const can = !!(screen.orientation && screen.orientation.lock && document.documentElement.requestFullscreen);
  const box = el('div', { class: 'lsc keepc', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Telefonni yotiq holatda tuting' }, el('i', { 'aria-hidden': 'true' }), el('b', {}, 'Telefonni yotiq holatda tuting'), el('p', {}, "Laboratoriya keng ekranda ishlaydi: menyu, konsol va tugmalar shunda to'liq sig'adi."),
    can ? el('button', { type: 'button', onclick: () => goLandscape() }, "Gorizontal ekranga o'tish") : null, el('small', {}, 'Ekran burilmasa, telefon sozlamalarida avtomatik burilishni yoqing.'), el('button', { type: 'button', class: 'no', onclick: () => { skip = true; sync(); } }, 'Hozircha vertikal davom etish'));
  const sync = () => { const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName || ''); box.hidden = !mq.matches || skip || typing; }; document.body.append(box); sync(); mq.addEventListener('change', () => { if (!mq.matches) skip = false; sync(); }); window.__landscape = { sync, box };
}
