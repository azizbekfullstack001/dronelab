// Qish bezagi (hamma sahifada): yengil qor, sarlavha ostida osilgan LED girlyanda, yangi yil tuni mushak.
// Tezlik: bitta canvas, sekundiga 30 kadr, tayyor rasmchalar. Kompyuter ulgurmasa parchalar soni o'zi kamayadi.
// 3D xonalarda (classroom, vrlab) bu qatlam yo'q: u yerda qor deraza ortida, archa esa xonada turadi (archa.js).
import { inSeason, snow, fest, enabled, setWinter, onWinter, nowMs, newYear, calm, LEDS, lit } from './season.js';

const HEAVY = !!document.querySelector('script[data-main]'), HOME = !!document.querySelector('#hero'), PLAY = !!document.querySelector('.ptop');
const LAB = !HOME && !PLAY, HOST = '#top, .ptop, .topbar, .pt-bar', NS = 'http://www.w3.org/2000/svg';
const dark = () => document.documentElement.classList.contains('dark'), rnd = (a, b) => a + Math.random() * (b - a);

// ---------------- rasmchalar ----------------
const pic = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
const softFlake = c => pic(16, 16, g => { const r = g.createRadialGradient(8, 8, 0, 8, 8, 8); r.addColorStop(0, c); r.addColorStop(.45, c); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 16, 16); });
// olti qirrali kristall: har biri tasodifiy shoxlangan
const crystal = c => pic(48, 48, g => {
  g.translate(24, 24); g.strokeStyle = c; g.lineCap = 'round'; const br = [rnd(6, 9), rnd(11, 14), rnd(16, 18)], ln = [rnd(3, 6), rnd(4, 7), rnd(2, 4)];
  for (let i = 0; i < 6; i++) { g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -21); g.stroke(); g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { g.moveTo(0, -br[k]); g.lineTo(s * ln[k], -br[k] - ln[k] * .8); } g.stroke(); g.rotate(Math.PI / 3); }
});
// 5 mm LED: yorug'lik halqasi, gumbaz va ikki oyoq
const led = (c, on) => pic(56, 56, g => {
  g.translate(28, 22);
  if (on) { const r = g.createRadialGradient(0, 5, 1, 0, 5, 22); r.addColorStop(0, c + 'cc'); r.addColorStop(.35, c + '55'); r.addColorStop(1, c + '00'); g.fillStyle = r; g.fillRect(-28, -22, 56, 56); }
  g.strokeStyle = dark() ? '#8b98a6' : '#5a6672'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-1.8, -7); g.lineTo(-1.8, 0); g.moveTo(1.8, -7); g.lineTo(1.8, 0); g.stroke();
  g.globalAlpha = on ? 1 : .62; g.fillStyle = c; g.beginPath(); g.moveTo(-4.4, 0); g.lineTo(-4.4, 5); g.arc(0, 5, 4.4, Math.PI, 0, true); g.lineTo(4.4, 0); g.closePath(); g.fill(); g.fillRect(-5.4, -1.4, 10.8, 2.4);
  g.fillStyle = on ? 'rgba(255,255,255,.92)' : 'rgba(255,255,255,.4)'; g.beginPath(); on ? g.ellipse(0, 4.6, 2, 2.8, 0, 0, 7) : g.ellipse(-1.6, 3.6, .9, 2.2, 0, 0, 7); g.fill();
});
let A = null; const art = () => { const c = dark() ? '#ffffff' : '#8fabc9'; A = { soft: softFlake(c), cry: [crystal(c), crystal(c), crystal(c)], on: LEDS.map(x => led(x, true)), off: LEDS.map(x => led(x, false)) }; };

// ---------------- qatlam ----------------
let cv = null, g = null, W = 0, H = 0, D = 1, flakes = [], strands = [], raf = 0, last = 0, slow = 0, keep = 1, dim = 1, party = 0, rockets = [], hostEl = null, hostT = 0;
const ptr = { x: -999, y: -999, vx: 0, t: 0 };
const cap = () => (HOME ? Math.min(110, W * H / 11000) : PLAY ? Math.min(60, W * H / 20000) : Math.min(26, W * H / 34000)) * keep * (W < 700 ? .7 : 1);
function mk(top) { const z = Math.random(), big = z > .86; return { x: rnd(0, W), y: top ? rnd(-40, -6) : rnd(0, H), z, r: big ? rnd(5, 8.5) : 1.1 + z * 2.3, v: 16 + z * 34, a: (big ? .75 : .45 + z * .45) * (LAB ? .7 : 1), p: rnd(0, 6.3), s: rnd(.3, .9), q: big ? A.cry[Math.random() * 3 | 0] : null, rot: rnd(0, 6), w: 0 }; }
function size() { D = Math.min((navigator.hardwareConcurrency || 8) <= 4 ? 1 : 1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); flakes = snow() && !calm() ? Array.from({ length: Math.round(cap()) }, () => mk(false)) : []; hang(); }
// girlyanda: sarlavhaning pastki chetiga ilingan yoylar, har birida bir nechta LED
function hang() {
  strands = []; if (!fest()) return; const n = Math.max(2, Math.round(W / (HOME ? 210 : 170))), sag = LAB ? 4 : W < 700 ? 9 : HOME ? 20 : 11, k = W / n; let id = 0;
  for (let i = 0; i < n; i++) { const m = Math.max(3, Math.round(k / (LAB ? 26 : W < 700 ? 30 : 38))), b = []; for (let j = 0; j < m; j++) b.push({ u: (j + .5) / m, i: id++, a: 0, w: 0 }); strands.push({ x: i * k, k, sag: sag * (.85 + .3 * ((i * 7) % 5) / 5), b }); }
}
const hostY = now => { if (now - hostT > 1200 || (hostEl && !hostEl.isConnected)) { hostT = now; hostEl = [...document.querySelectorAll(HOST)].find(e => e.offsetWidth > 100) || null; } return hostEl ? hostEl.getBoundingClientRect().bottom : -99; };

function drawGarland(t, dt) {
  const y0 = hostY(performance.now()); if (y0 < 0 || y0 > H * .6) return; const wire = dark() ? '#4d6a58' : '#2f5a43', still = calm();
  g.strokeStyle = wire; g.lineWidth = 1.4; g.beginPath();
  for (const s of strands) { g.moveTo(s.x, y0); g.quadraticCurveTo(s.x + s.k / 2, y0 + s.sag * 2, s.x + s.k, y0); } g.stroke();
  for (const s of strands) for (const b of s.b) {
    const x = s.x + b.u * s.k, y = y0 + s.sag * 4 * b.u * (1 - b.u);
    if (!still) { const d = Math.hypot(ptr.x - x, ptr.y - y - 8), push = d < 46 ? ptr.vx * (1 - d / 46) * .02 : 0; b.w += (-b.a * 60 - b.w * 2.2 + Math.sin(t * .9 + x * .013) * .9) * dt - push; b.w = Math.max(-9, Math.min(9, b.w)); b.a = Math.max(-1.2, Math.min(1.2, b.a + b.w * dt)); }
    const c = b.i % LEDS.length, k = still ? 1 : lit(b.i, t), cs = Math.cos(b.a) * D, sn = Math.sin(b.a) * D, z = LAB ? .56 : W < 700 ? .82 : 1;
    g.setTransform(cs * z, sn * z, -sn * z, cs * z, x * D, y * D);
    g.drawImage(A.off[c], -14, -4, 28, 28); if (k > .2) { g.globalAlpha = k; g.drawImage(A.on[c], -28, -15, 56, 56); g.drawImage(A.on[c], -14, -4, 28, 28); g.globalAlpha = 1; }
  }
  g.setTransform(D, 0, 0, D, 0, 0);
}
function drawSnow(t, dt) {
  const want = Math.round(cap()); if (flakes.length < want) flakes.push(mk(true)); else if (flakes.length > want + 2) flakes.length = want;
  const wind = Math.sin(t * .13) * 14 + Math.sin(t * .37) * 7;
  for (const f of flakes) {
    const dx = f.x - ptr.x, dy = f.y - ptr.y, d2 = dx * dx + dy * dy; if (d2 < 8100) f.w += ptr.vx * .06 * (1 - d2 / 8100); f.w *= 1 - 1.6 * dt;
    f.y += f.v * dt; f.x += (wind * (.4 + f.z) + Math.sin(t * f.s + f.p) * 12 + f.w) * dt;
    if (f.y > H + 12) { Object.assign(f, mk(true)); continue; } if (f.x < -14) f.x = W + 12; else if (f.x > W + 14) f.x = -12;
    g.globalAlpha = f.a * dim;
    if (f.q) { const r = f.rot + t * f.s * .5, c = Math.cos(r) * D, s = Math.sin(r) * D; g.setTransform(c, s, -s, c, f.x * D, f.y * D); g.drawImage(f.q, -f.r, -f.r, f.r * 2, f.r * 2); g.setTransform(D, 0, 0, D, 0, 0); }
    else g.drawImage(A.soft, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
  }
  g.globalAlpha = 1;
}
// ---------------- mushak ----------------
export function fireworks(sec = 9) { if (calm() || !cv) return; party = Math.max(party, performance.now() + sec * 1000); go(); }
let nextR = 0;
function drawParty(now, dt) {
  if (now < party && now > nextR) { nextR = now + rnd(260, 720); rockets.push({ x: rnd(W * .12, W * .88), y: H, ty: rnd(H * .14, H * .46), c: LEDS[Math.random() * LEDS.length | 0], p: null }); }
  for (const r of rockets) {
    if (!r.p) { r.y += (r.ty - r.y) * Math.min(1, dt * 3.2) - 40 * dt; g.fillStyle = r.c; g.globalAlpha = .9; g.fillRect(r.x - 1.2, r.y, 2.4, 12); if (r.y <= r.ty + 6) { const n = W < 700 ? 34 : 56, v = rnd(120, 210); r.p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = v * (i % 3 ? 1 : .55) * rnd(.9, 1.08); return [r.x, r.y, Math.cos(a) * q, Math.sin(a) * q]; }); r.l = 1.7; } continue; }
    r.l -= dt; g.strokeStyle = r.c; g.lineWidth = 2; g.lineCap = 'round'; g.globalAlpha = Math.max(0, Math.min(1, r.l)); g.beginPath();
    for (const p of r.p) { const k = 1 - 1.5 * dt; p[2] *= k; p[3] = p[3] * k + 70 * dt; const x = p[0], y = p[1]; p[0] += p[2] * dt; p[1] += p[3] * dt; g.moveTo(x - p[2] * .05, y - p[3] * .05); g.lineTo(p[0], p[1]); } g.stroke();
  }
  g.globalAlpha = 1; rockets = rockets.filter(r => !r.p || r.l > 0);
}
// ---------------- sikl ----------------
const typing = () => { const e = document.activeElement; return LAB && e && e.matches('textarea, input:not([type=range]):not([type=checkbox])'); };
function frame(now) {
  raf = requestAnimationFrame(frame); const gap = now - last; if (gap < 30) return; last = now; const dt = Math.min(.06, gap / 1000), t = nowMs() / 1000 % 86400;
  // ulgurmayapti: avval qor siyraklashadi, keyin faqat girlyanda qoladi
  slow += gap > 58 && gap < 400 ? 1 : slow > 0 ? -.5 : 0; if (slow > 26) { slow = 0; keep = keep > .5 ? .5 : keep > .25 ? .25 : 0; }
  dim += ((typing() ? .25 : 1) - dim) * Math.min(1, dt * 3); ptr.vx *= .86;
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
  if (snow() && keep) drawSnow(t, dt); if (strands.length) drawGarland(t, dt); if (party || rockets.length) { drawParty(now, dt); if (now > party && !rockets.length) party = 0; }
}
function go() { if (cv && !raf && !document.hidden && enabled() && !calm()) { last = performance.now(); raf = requestAnimationFrame(frame); } }
const stop = () => { cancelAnimationFrame(raf); raf = 0; };
function once() { if (!cv) return; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); if (strands.length) drawGarland(0, 0); }   // «kam harakat» rejimi: qimirlamaydigan girlyanda

// ---------------- qor qalpoqchalari: tugma va kartalar ustida asta to'planadi ----------------
const CAPS = HOME ? '.cta .btn, .telem' : PLAY ? '.gcard' : '.topbar .sim-btn';
function capPath(w, h) { const n = Math.max(3, Math.round(w / 34)), k = w / n; let d = `M-2 ${h} C-3 ${h * .45} 2 ${h * .3} 7 ${h * .34}`, x = 7; for (let i = 0; i < n; i++) { const nx = i === n - 1 ? w - 6 : (i + 1) * k + rnd(-5, 5), y = h * (i === n - 1 ? .36 : rnd(.08, .4)); d += ` S${(x + nx) / 2} ${h * rnd(0, .16)} ${nx} ${y}`; x = nx; } d += ` C${w + 1} ${h * .4} ${w + 3} ${h * .7} ${w + 2} ${h}`; x = w; while (x > 26) { const s = rnd(16, 34), e = Math.max(0, x - s); d += ` Q${x - s / 2} ${h + rnd(1, 5)} ${e} ${h}`; x = e; } return d + ` L-2 ${h}Z`; }
function caps() {
  document.querySelectorAll('.qcap').forEach(n => n.remove()); if (HEAVY || !snow()) return;
  for (const e of [...document.querySelectorAll(CAPS)].slice(0, 14)) {
    const w = e.offsetWidth; if (w < 60) continue; const line = e.matches('.telem'), h = line ? 9 : 10, s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('class', 'qcap keepc' + (calm() ? ' full' : '')); s.setAttribute('aria-hidden', 'true'); s.setAttribute('width', w); s.setAttribute('height', h + 6); s.setAttribute('viewBox', `0 0 ${w} ${h + 6}`); p.setAttribute('d', capPath(w, h)); s.append(p); s.style.top = -h - (line ? 1 : 0) + 'px';
    if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; e.append(s);
  }
}

// ---------------- yoqish tugmasi ----------------
function button() {
  const box = document.querySelector('.prefs'); if (!box || box.querySelector('.pf-qish')) return !!box;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pf-theme pf-qish';
  b.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M12 2.500v19M3.800 7.250l16.400 9.500M3.800 16.750l16.400-9.500M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500M4.200 11.200l3.500-1-.9-3.500M19.800 12.800l-3.500 1 .9 3.500M4.200 12.800l3.500 1-.9 3.500M19.800 11.200l-3.500-1 .9-3.500"/></svg>';
  const paint = () => { b.classList.toggle('on', enabled()); b.setAttribute('aria-pressed', String(enabled())); b.title = enabled() ? 'Qish bezagini o\'chirish' : 'Qish bezagini yoqish'; b.setAttribute('aria-label', b.title); };
  b.onclick = () => setWinter(!enabled()); onWinter(paint); paint(); box.append(b); return true;
}

// ---------------- yangi yil kirishi ----------------
let hi = 0;
function greet() { const y = newYear(); if (y.left || hi) return; hi = 1; fireworks(14); dispatchEvent(new CustomEvent('yangi-yil', { detail: y.year })); }
function midnight() { const { left } = newYear(); if (left > 0 && left < 36e5 * 12) setTimeout(() => { if (newYear().left) midnight(); else greet(); }, Math.min(left + 60, 6e4)); }

function apply() {
  if (!HEAVY) {
    if ((snow() || fest()) && !cv) { cv = document.createElement('canvas'); cv.className = 'qish' + (LAB ? ' lab' : ''); cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); g = cv.getContext('2d'); }
    if (cv) { cv.hidden = !enabled(); art(); size(); stop(); if (enabled()) calm() ? once() : go(); }
    caps();
  }
  document.documentElement.classList.toggle('qishki', snow() || fest());
}
export function mountWinter() {
  if (!inSeason) return;
  let n = 0; const iv = setInterval(() => { if (button() || ++n > 40) clearInterval(iv); }, 120); button();
  apply(); onWinter(apply); if (fest()) midnight();
  if (HOME && fest()) import('../home-qish.js').then(m => m.mount(fireworks)).catch(e => console.warn('archa', e));
  if (HEAVY) return;
  let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (!cv) return; size(); caps(); if (calm()) once(); }, 160); });
  addEventListener('pointermove', e => { const now = performance.now(), dt = Math.max(8, now - ptr.t); ptr.vx = Math.max(-1600, Math.min(1600, (e.clientX - ptr.x) / dt * 1000 * (ptr.t ? 1 : 0))); ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = now; }, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : go());
  document.addEventListener('themechange', () => { art(); if (calm()) once(); });
  setTimeout(caps, 900); addEventListener('langchange', () => setTimeout(caps, 80)); document.addEventListener('langchange', () => setTimeout(caps, 80));
}
if (typeof window !== 'undefined') window.__qish = { get n() { return flakes.length; }, get keep() { return keep; }, get running() { return !!raf; }, fireworks, greet };
