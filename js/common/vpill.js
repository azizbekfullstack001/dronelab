// 3D sahnalar uchun suzuvchi boshqaruv tayoqchasi: yaqinlashtirish, uzoqlashtirish, boshlang'ich ko'rinish, avto-aylanish.
import { el } from './ui.js';

export function viewPill(stage) {
  let mode = null;
  const dolly = f => {
    const c = mode && mode.controls; if (!c || !c.enabled) return;
    const cam = mode.camera, t = c.target, d = cam.position.clone().sub(t);
    const len = Math.min(c.maxDistance || 1e9, Math.max(c.minDistance || 0, d.length() * f));
    const from = cam.position.clone(), to = t.clone().add(d.setLength(len));
    const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 260), e = 1 - Math.pow(1 - k, 3); cam.position.lerpVectors(from, to, e); c.update(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const rot = el('button', { class: 'icon-btn', title: 'Avtomatik aylantirish' }, '⟳');
  const box = el('div', { class: 'vpill' },
    el('button', { class: 'icon-btn', title: 'Yaqinlashtirish', onclick: () => dolly(0.8) }, '＋'),
    el('button', { class: 'icon-btn', title: 'Uzoqlashtirish', onclick: () => dolly(1.25) }, '－'),
    el('button', { class: 'icon-btn', title: "Boshlang'ich ko'rinish", onclick: () => {
      const h = mode && mode._home; if (!h || !mode.controls) return;
      const cam = mode.camera, c = mode.controls, fp = cam.position.clone(), ft = c.target.clone(), t0 = performance.now();
      const step = now => { const k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3); cam.position.lerpVectors(fp, h.pos, e); c.target.lerpVectors(ft, h.target, e); c.update(); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    } }, '⌂'),
    rot);
  rot.onclick = () => { const c = mode && mode.controls; if (!c) return; c.autoRotate = !c.autoRotate; c.autoRotateSpeed = 1.4; rot.classList.toggle('on', c.autoRotate); };
  stage.append(box);
  return {
    sync(m, canvasVisible) {
      const show = !!(m && m.controls && m.controls.enabled && canvasVisible);
      box.style.display = show ? '' : 'none';
      if (m !== mode) { mode = m; rot.classList.toggle('on', !!(m && m.controls && m.controls.autoRotate)); }
      if (show && !m._home) m._home = { pos: m.camera.position.clone(), target: m.controls.target.clone() };
    }
  };
}
