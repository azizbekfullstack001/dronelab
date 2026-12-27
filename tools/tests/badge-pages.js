// Belgi sahifa ochilgandan keyin paydo bo'ladi: soxta ramkani qoldirib tekshiradi va 3D maydon o'lchami yangilanganini ko'radi
import run from './ui-badge.js';
export default async function () {
  await new Promise(r => setTimeout(r, 2200)); let f = document.querySelector('#nl-badge-frame');
  if (!f) { f = document.createElement('iframe'); f.id = 'nl-badge-frame'; f.style.cssText = 'position:fixed;right:0;bottom:0;width:197px;height:64px;border:0;z-index:2147483645;background:rgba(0,60,60,.8)'; document.body.append(f); }
  await new Promise(r => setTimeout(r, 600)); const r = await run(), c = [...document.querySelectorAll('canvas')].filter(e => e.offsetWidth > 200 && e.offsetHeight > 100)[0];
  if (c && c.parentElement) r.canvas = [c.offsetWidth, c.offsetHeight, c.parentElement.offsetWidth, c.parentElement.offsetHeight]; return r;
}
