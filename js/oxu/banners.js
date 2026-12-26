// Devordagi ikki katta banner: yuqori aniqlikda chiziladi (tarmoq sxemasi va shaharlar chirog'i xaritasi ustidagi aloqa yo'llari).
// Belgilar: Phosphor Icons (MIT). Xarita: NASA Earth Observatory, jamoat mulki.
import * as THREE from 'three';
import { hqCanvas, ANISO } from './quality.js';
const IC = {
  'cloud': 'M160,40A88.09,88.09,0,0,0,81.29,88.67,64,64,0,1,0,72,216h88a88,88,0,0,0,0-176Zm0,160H72a48,48,0,0,1,0-96c1.1,0,2.2,0,3.29.11A88,88,0,0,0,72,128a8,8,0,0,0,16,0,72,72,0,1,1,72,72Z',
  'wifi-high': 'M140,204a12,12,0,1,1-12-12A12,12,0,0,1,140,204ZM237.08,87A172,172,0,0,0,18.92,87,8,8,0,0,0,29.08,99.37a156,156,0,0,1,197.84,0A8,8,0,0,0,237.08,87ZM205,122.77a124,124,0,0,0-153.94,0A8,8,0,0,0,61,135.31a108,108,0,0,1,134.06,0,8,8,0,0,0,11.24-1.3A8,8,0,0,0,205,122.77Zm-32.26,35.76a76.05,76.05,0,0,0-89.42,0,8,8,0,0,0,9.42,12.94,60,60,0,0,1,70.58,0,8,8,0,1,0,9.42-12.94Z',
  'user': 'M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z',
  'hard-drives': 'M208,136H48a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V152A16,16,0,0,0,208,136Zm0,64H48V152H208v48Zm0-160H48A16,16,0,0,0,32,56v48a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V56A16,16,0,0,0,208,40Zm0,64H48V56H208v48ZM192,80a12,12,0,1,1-12-12A12,12,0,0,1,192,80Zm0,96a12,12,0,1,1-12-12A12,12,0,0,1,192,176Z',
  'arrows-clockwise': 'M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z',
  'globe-hemisphere-west': 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.62,87.62,0,0,1-6.4,32.94l-44.7-27.49a15.92,15.92,0,0,0-6.24-2.23l-22.82-3.08a16.11,16.11,0,0,0-16,7.86h-8.72l-3.8-7.86a15.91,15.91,0,0,0-11-8.67l-8-1.73L96.14,104h16.71a16.06,16.06,0,0,0,7.73-2l12.25-6.76a16.62,16.62,0,0,0,3-2.14l26.91-24.34A15.93,15.93,0,0,0,166,49.1l-.36-.65A88.11,88.11,0,0,1,216,128ZM143.31,41.34,152,56.9,125.09,81.24,112.85,88H96.14a16,16,0,0,0-13.88,8l-8.73,15.23L63.38,84.19,74.32,58.32a87.87,87.87,0,0,1,69-17ZM40,128a87.53,87.53,0,0,1,8.54-37.8l11.34,30.27a16,16,0,0,0,11.62,10l21.43,4.61L96.74,143a16.09,16.09,0,0,0,14.4,9h1.48l-7.23,16.23a16,16,0,0,0,2.86,17.37l.14.14L128,205.94l-1.94,10A88.11,88.11,0,0,1,40,128Zm102.58,86.78,1.13-5.81a16.09,16.09,0,0,0-4-13.9,1.85,1.85,0,0,1-.14-.14L120,174.74,133.7,144l22.82,3.08,45.72,28.12A88.18,88.18,0,0,1,142.58,214.78Z',
  'monitor': 'M208,40H48A24,24,0,0,0,24,64V176a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V64A24,24,0,0,0,208,40Zm8,136a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V64a8,8,0,0,1,8-8H208a8,8,0,0,1,8,8Zm-48,48a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,224Z',
  'lock': 'M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Zm-68-56a12,12,0,1,1-12-12A12,12,0,0,1,140,152Z',
  'device-mobile': 'M176,16H80A24,24,0,0,0,56,40V216a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V40A24,24,0,0,0,176,16ZM72,64H184V192H72Zm8-32h96a8,8,0,0,1,8,8v8H72V40A8,8,0,0,1,80,32Zm96,192H80a8,8,0,0,1-8-8v-8H184v8A8,8,0,0,1,176,224Z'
};
const texOf = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t; };
function icon(g, n, x, y, s) { g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 256, s / 256); g.fill(new Path2D(IC[n])); g.restore(); }

// 1) tarmoq daraxti: qurilmalar bitta magistralga ulanadi
export function networkBanner() {
  const W = 1536, H = 768, { c, g } = hqCanvas(W, H, 2.6); const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#0a1a38'); bg.addColorStop(0.55, '#12356b'); bg.addColorStop(1, '#0b1f45'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const r = 26, hx = r * Math.sqrt(3); g.lineWidth = 1; for (let j = -1; j < H / (r * 1.5) + 1; j++) for (let i = -1; i < W / hx + 1; i++) { const x = i * hx + (j % 2 ? hx / 2 : 0), y = j * r * 1.5, a = 0.02 + 0.07 * Math.max(0, 1 - Math.hypot(x - W * 0.5, y - H * 0.35) / 760); g.strokeStyle = `rgba(150,195,255,${a})`; g.beginPath(); for (let k = 0; k <= 6; k++) { const q = Math.PI / 3 * k + Math.PI / 6; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(q) * (r - 2), y + Math.sin(q) * (r - 2)); } g.stroke(); }
  const N = [['device-mobile', 190, 440, 52], ['wifi-high', 330, 270, 50], ['cloud', 505, 165, 70], ['user', 610, 330, 46], ['hard-drives', 768, 150, 76], ['arrows-clockwise', 926, 330, 46], ['globe-hemisphere-west', 1031, 165, 70], ['monitor', 1206, 270, 50], ['lock', 1346, 440, 52]];
  g.lineJoin = g.lineCap = 'round'; N.forEach(([n, x, y, R], i) => { const bx = 768 + (i - 4) * 22, by = 560 + Math.abs(i - 4) * 14, col = i % 2 ? '#7fd4ff' : '#ffffff', ex = x + Math.sign(bx - x) * 0; g.strokeStyle = col; g.lineWidth = i === 4 ? 7 : 5; const my = by - Math.abs(bx - ex) * 0.62; g.beginPath(); g.moveTo(ex, y + R); g.lineTo(ex, Math.max(y + R + 14, my - 30)); const y1 = Math.max(y + R + 14, my - 30), k = Math.min(Math.abs(bx - ex), by - y1); g.lineTo(ex + Math.sign(bx - ex) * (Math.abs(bx - ex) - k), y1); g.lineTo(bx, y1 + k); g.lineTo(bx, H); g.stroke();
    g.fillStyle = '#0d2750'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = col; icon(g, n, x, y, R * 1.15); });
  return texOf(c);
}

// 2) butun dunyo — bitta tarmoq: shaharlar orasidagi aloqa yo'llari
const CITY = { T: [69.24, 41.3], L: [-0.1, 51.5], N: [-74, 40.7], S: [-122.4, 37.8], D: [77.2, 28.6], K: [139.7, 35.7], P: [-46.6, -23.5], J: [28, -26.2], F: [8.7, 50.1], G: [103.8, 1.35], A: [151.2, -33.9], M: [37.6, 55.75], U: [55.3, 25.2], I: [29, 41] };
export function worldBanner(onReady) {
  const W = 1920, H = 768, { c, g } = hqCanvas(W, H, 2.1), t = texOf(c); g.fillStyle = '#050a24'; g.fillRect(0, 0, W, H);
  const im = new Image(); im.onload = () => {
    const s = W / im.naturalWidth, h = im.naturalHeight * s, y0 = -h * 0.105; g.drawImage(im, 0, y0, W, h); const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(4,8,30,.55)'); v.addColorStop(0.3, 'rgba(4,8,30,0)'); v.addColorStop(0.8, 'rgba(4,8,30,0)'); v.addColorStop(1, 'rgba(4,8,30,.7)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    const P = k => [(CITY[k][0] + 180) / 360 * W, y0 + (90 - CITY[k][1]) / 180 * h]; g.lineCap = 'round';
    for (const [a, b] of ['TL', 'TM', 'TD', 'TU', 'TI', 'TK', 'TG', 'LN', 'NS', 'NP', 'LF', 'FM', 'UJ', 'GA', 'DG', 'KS', 'IF', 'KA', 'PJ']) { const p = P(a), q = P(b); if (a === 'K' && b === 'S') continue; const m = [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - Math.hypot(p[0] - q[0], p[1] - q[1]) * 0.22], tk = a === 'T'; for (const [w, o] of [[7, 0.12], [2.2, 0.95]]) { g.strokeStyle = tk ? `rgba(255,196,64,${o})` : `rgba(110,200,255,${o})`; g.lineWidth = w; g.beginPath(); g.moveTo(...p); g.quadraticCurveTo(...m, ...q); g.stroke(); } }
    for (const k in CITY) { const [x, y] = P(k), T = k === 'T'; g.fillStyle = T ? 'rgba(255,196,64,.3)' : 'rgba(110,200,255,.25)'; g.beginPath(); g.arc(x, y, T ? 15 : 9, 0, 7); g.fill(); g.fillStyle = T ? '#ffc440' : '#dff4ff'; g.beginPath(); g.arc(x, y, T ? 6 : 3.6, 0, 7); g.fill(); }
    t.needsUpdate = true; onReady && onReady();
  }; im.src = 'img/banners/earth-night.webp'; return t;
}
