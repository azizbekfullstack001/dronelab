// RJ45 qisqichi (krimper): haqiqiy asbob suratidan yasalgan 3D model va kabel uchini tayyorlash jarayoni —
// qobiqni kesish → 8 simni tartib bilan terish → ulagichni kiydirish → qisqich bilan siqish → testerda tekshirish.
import * as THREE from 'three';
import { hqCanvas, HQ, ANISO } from './quality.js';
import { el, toast } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { WIRES, T568A, T568B, analyse } from '../net/crimp.js';

export const CRIMP_IMG = 'img/panels/tool-crimper.png';
// suratdagi kontur (piksel, 750×450) — sharnir atrofida buriladigan ikki yarim
const POLY = { pivot: [62, 200],
  up: [[699,20],[710,22],[715,27],[719,39],[725,68],[725,78],[722,88],[715,92],[688,98],[553,114],[419,133],[411,133],[408,125],[386,128],[370,133],[356,141],[343,153],[328,175],[320,176],[316,171],[314,178],[310,180],[266,185],[266,179],[261,174],[236,177],[226,175],[225,183],[205,188],[195,188],[191,180],[180,185],[164,187],[158,195],[135,198],[78,198],[78,126],[110,123],[143,108],[154,106],[168,101],[236,93],[240,100],[248,93],[396,74],[400,72],[401,58],[405,57],[543,40],[590,32]],
  lo: [[91,124],[99,124],[99,198],[111,199],[103,205],[116,214],[135,217],[139,207],[156,210],[157,206],[167,199],[189,203],[190,213],[187,234],[183,238],[195,247],[207,250],[209,245],[223,246],[224,238],[225,221],[226,210],[243,213],[253,225],[254,243],[320,256],[333,275],[343,285],[358,295],[371,300],[409,307],[413,298],[436,301],[574,327],[692,345],[727,353],[732,357],[734,365],[724,417],[721,422],[715,426],[682,424],[400,376],[400,361],[398,359],[345,351],[180,320],[163,314],[137,297],[64,280],[48,271],[37,260],[28,245],[21,219],[21,183],[30,160],[45,142],[67,129]] };
const PX = 0.205 / 750, GRIP = [585, 205], DIE = [212, 205];      // asbob uzunligi 20,5 sm; ushlash nuqtasi; ulagich qo'yiladigan uya
let tex = null;
const photo = () => { if (!tex) { tex = new THREE.TextureLoader().load(CRIMP_IMG); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = ANISO; } return tex; };
// XY tekisligida, kallagi −X tomonda; origin — at nuqtasi. userData.squeeze(0…1) — dastalarni qisish
function build(at) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ map: photo(), roughness: 0.45, metalness: 0.15 }), px = (x, y) => [(x - at[0]) * PX, (at[1] - y) * PX], uv = (x, y) => new THREE.Vector2(x / 750, 1 - y / 450), arms = {};
  for (const [k, z, d] of [['up', 0.0008, 0.0125], ['lo', -0.0008, 0.0125]]) {
    const P = POLY[k], [cx, cy] = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]), piv = px(...POLY.pivot), s = new THREE.Shape(P.map(p => { const q = px(...p); return new THREE.Vector2(q[0] - piv[0], q[1] - piv[1]); }));
    const back = (gx, gy) => { let x = (gx + piv[0]) / PX + at[0], y = at[1] - (gy + piv[1]) / PX; const L = Math.hypot(cx - x, cy - y) || 1; x += (cx - x) / L * 3; y += (cy - y) / L * 3; return uv(x, y); };       // chetidagi oq hoshiya yon devorga tushmasin
    const top = (gx, gy) => uv((gx + piv[0]) / PX + at[0], at[1] - (gy + piv[1]) / PX);
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0006, bevelSegments: 2, UVGenerator: { generateTopUV: (_, v, a, b, c) => [a, b, c].map(i => top(v[i * 3], v[i * 3 + 1])), generateSideWallUV: (_, v, a, b, c, e) => [a, b, c, e].map(i => back(v[i * 3], v[i * 3 + 1])) } });
    const m = new THREE.Mesh(geo, mat), h = new THREE.Group(); m.position.z = z - d / 2; m.castShadow = true; h.position.set(piv[0], piv[1], 0); h.add(m); g.add(h); arms[k] = h;
  }
  g.userData.squeeze = k => { arms.up.rotation.z = -0.15 * k; arms.lo.rotation.z = 0.15 * k; }; return g;
}
// qo'lda ushlash uchun: −Z — kallagi mushtdan chiqadigan tomon, +Y — barmoqlar tomon (tools.js dagi qoida)
export function crimperHeld() { const o = new THREE.Group(), r = new THREE.Group(), g = build(GRIP); g.userData.squeeze(0.75); g.rotation.y = -Math.PI / 2; r.rotation.z = -0.45; r.add(g); o.add(r); return o; }

const CSS = `
.cr3-ov { position: fixed; inset: 0; z-index: 310; display: flex; align-items: center; justify-content: center; padding: 14px; background: rgba(13,20,46,.66); font-family: Archivo, system-ui, sans-serif; color: #16224a; }
.cr3 { width: min(980px, 100%); max-height: 100%; display: flex; flex-direction: column; background: #fff; border-radius: 14px; overflow: hidden; box-shadow: 0 28px 80px rgba(8,12,34,.5); }
.cr3-h { display: flex; align-items: center; gap: 12px; padding: 12px 18px; background: #16224a; color: #fff; } .cr3-h h3 { margin: 0; flex: 1; font-size: 18px; font-weight: 800; } .cr3-h button { width: 36px; height: 36px; border: 0; border-radius: 9px; background: rgba(255,255,255,.12); color: #fff; font-size: 20px; cursor: pointer; }
.cr3-b { overflow: auto; padding: 14px 18px 18px; } .cr3-view { position: relative; height: min(42vh, 330px); border-radius: 10px; overflow: hidden; background: linear-gradient(#e9edf5, #c9d1df); } .cr3-view canvas { display: block; width: 100%; height: 100%; }
.cr3-view .end { position: absolute; left: 12px; top: 10px; font: 800 15px Archivo, system-ui; background: #16224a; color: #fff; border-radius: 8px; padding: 6px 12px; }
.cr3-steps { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; margin: 12px 0; } .cr3-steps i { font-style: normal; font-size: 13px; font-weight: 600; color: #68749a; border-top: 4px solid #d0d8ec; padding-top: 6px; } .cr3-steps .ok { border-color: #2f9e6a; color: #1f7a4e; } .cr3-steps .cur { border-color: #f5b71f; color: #16224a; }
.cr3 p { margin: 0 0 10px; font-size: 15px; line-height: 1.45; font-weight: 600; } .cr3 p small { display: block; font-weight: 500; color: #55618a; font-size: 13.5px; }
.cr3-btn { padding: 12px 20px; border: 1px solid #f5b71f; background: #f5b71f; color: #16224a; border-radius: 10px; font: 700 15px Archivo, system-ui; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; } .cr3-btn.sec { background: #fff; border-color: #bcc6e0; } .cr3-btn:disabled { opacity: .45; } .cr3-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.cr3-hold { position: relative; overflow: hidden; min-width: 260px; } .cr3-hold::before { content: ''; position: absolute; inset: 0; background: #2f9e6a; transform-origin: left; transform: scaleX(var(--k, 0)); opacity: .55; } .cr3-hold span { position: relative; }
.cr3-pins { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px; margin-bottom: 12px; } .cr3-pins button { border: 2px dashed #b9c4de; background: #f4f6fb; border-radius: 9px; height: 54px; padding: 4px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; font: 700 12px Archivo, system-ui; color: #55618a; cursor: pointer; } .cr3-pins button.next { border-color: #f5b71f; background: #fff6dc; } .cr3-pins button.set { border-style: solid; background: #fff; } .cr3-pins i { width: 100%; height: 24px; border-radius: 5px; border: 1px solid rgba(0,0,0,.25); }
.cr3-wires { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; } .cr3-wires button { display: flex; align-items: center; gap: 8px; padding: 8px 12px 8px 8px; border: 1px solid #cdd6ea; background: #fff; border-radius: 9px; font: 600 13.5px Archivo, system-ui; color: #16224a; cursor: pointer; } .cr3-wires button:hover { border-color: #16224a; } .cr3-wires i { width: 34px; height: 18px; border-radius: 4px; border: 1px solid rgba(0,0,0,.25); }
.cr3-std { font-size: 13.5px; } .cr3-std summary { cursor: pointer; font-weight: 700; margin-bottom: 6px; } .cr3-std div { display: flex; gap: 4px; align-items: center; margin: 4px 0; } .cr3-std b { width: 62px; } .cr3-std i { flex: 1; max-width: 44px; height: 16px; border-radius: 3px; border: 1px solid rgba(0,0,0,.25); }
.cr3-test { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px; margin: 4px 0 12px; } .cr3-test div { text-align: center; font: 700 13px Archivo, system-ui; background: #141a26; color: #9aa7c4; border-radius: 8px; padding: 8px 2px; } .cr3-test s { display: block; text-decoration: none; width: 12px; height: 12px; border-radius: 50%; background: #333d52; margin: 0 auto 6px; } .cr3-test .on s { background: #34d27b; box-shadow: 0 0 10px #34d27b; } .cr3-test .x s { background: #f5b71f; box-shadow: 0 0 10px #f5b71f; }
@media (max-width: 760px), (max-height: 520px) { .cr3-ov { padding: 0; } .cr3 { width: 100%; height: 100%; border-radius: 0; } .cr3-view { height: min(34vh, 260px); } .cr3-b { padding: 10px 12px 16px; } .cr3-steps i { font-size: 11px; } .cr3-pins button { height: 48px; } }
@media (max-height: 520px) and (orientation: landscape) { .cr3-b { display: grid; grid-template-columns: 42% 1fr; gap: 14px; align-items: start; } .cr3-view { height: calc(100dvh - 84px); } .cr3-h { padding: 6px 14px; } }
`;
const WC = Object.fromEntries(WIRES.map(w => [w.id, w])), sw = w => w.stripe ? `repeating-linear-gradient(90deg, #fff 0 6px, ${w.c} 6px 12px)` : w.c, ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

// want: 'straight' | 'cross' — talaba tanlagan tur; onDone(type) — tester tasdiqlagan kabel turi
export function openCrimp3D({ color, name, want = 'straight', onDone }) {
  if (!document.getElementById('cr3-css')) { const s = el('style', { id: 'cr3-css' }); s.textContent = CSS; document.head.append(s); }
  document.querySelector('.cr3-ov')?.close?.(); const std = { A: want === 'cross' ? T568A : T568B, B: T568B };
  const S = { end: 'A', st: 'strip', A: Array(8).fill(null), B: Array(8).fill(null), busy: false }, view = el('div', { class: 'cr3-view' }), side = el('div'), ov = el('div', { class: 'cr3-ov' }, el('div', { class: 'cr3', role: 'dialog', 'aria-label': 'Kabel tayyorlash' }, el('div', { class: 'cr3-h' }, el('h3', {}, `Kabel tayyorlash: ${name} + RJ45`), el('button', { type: 'button', 'aria-label': 'Yopish', onclick: () => close() }, '×')), el('div', { class: 'cr3-b' }, view, side)));
  document.body.append(ov); if (document.pointerLockElement) document.exitPointerLock();
  // ---- sahna: kabel pastdan chiqadi, kontaktlar biz tomonda, 1-pin chapda ----
  const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 2, 0.01, 2); ren.setPixelRatio(Math.min(2, devicePixelRatio)); view.append(ren.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8b95a8, 2.2)); const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(-0.2, 0.3, 0.5); scene.add(sun);
  const jac = new THREE.MeshStandardMaterial({ color, roughness: 0.5 }), gold = new THREE.MeshStandardMaterial({ color: 0xd4a72c, metalness: 0.85, roughness: 0.25 }), clear = new THREE.MeshStandardMaterial({ color: 0xdfeeff, transparent: true, opacity: 0.36, roughness: 0.06, depthWrite: false }), R = 0.0031;
  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.09, 24), jac), cuff = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.024, 24), jac); jacket.position.y = -0.045; scene.add(jacket, cuff);
  const stripeTex = c => { const q = document.createElement('canvas'); q.width = 8; q.height = 64; const x = q.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 8, 64); x.fillStyle = c; x.fillRect(0, 0, 8, 14); x.fillRect(0, 32, 8, 14); const t = new THREE.CanvasTexture(q); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return t; };
  const wires = WIRES.map((w, i) => ({ id: w.id, mat: new THREE.MeshStandardMaterial(w.stripe ? { map: stripeTex(w.c), roughness: 0.5 } : { color: w.c, roughness: 0.5 }), mesh: null, x: 0, tx: 0, tw: 1, i }));
  const plug = new THREE.Group(), box = new THREE.Mesh(new THREE.BoxGeometry(0.0117, 0.0215, 0.0083), clear); box.renderOrder = 3; plug.add(box); const latch = new THREE.Mesh(new THREE.BoxGeometry(0.0062, 0.013, 0.0011), clear); latch.position.set(0, -0.002, -0.0052); latch.rotation.x = -0.2; plug.add(latch); const pins = []; for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.0007, 0.0048, 0.0012), gold); p.position.set(-0.00445 + i * 0.00127, 0.0075, 0.0046); pins.push(p); plug.add(p); } scene.add(plug);
  const tool = build(DIE); tool.userData.squeeze(0); scene.add(tool);
  const pose = { cuff: 1, plug: 0, tool: 0, toolY: 0.002, sq: 0, press: 0 };        // cuff 1 — qobiq joyida; plug 1 — ulagich kiydirilgan; tool 1 — asbob joyida
  const slotX = k => -0.00445 + k * 0.00127;
  function draw() {
    for (const w of wires) {
      const k = S[S.end].indexOf(w.id); w.tx = k >= 0 ? slotX(k) : Math.cos(w.i * 2.4) * 0.0016; w.tw += ((k >= 0 ? 0 : 1) - w.tw) * 0.2; w.x += (w.tx - w.x) * 0.2; const pair = Math.floor(w.i / 2), fan = (pair - 1.5) * 0.0062 * w.tw, pts = []; for (let j = 0; j <= 12; j++) { const t = j / 12, a = t * 9 + (w.i % 2) * Math.PI; pts.push(new THREE.Vector3((w.x * (1 - w.tw) + fan) * Math.min(1, t * 2.4) + Math.cos(a) * 0.0007 * w.tw, -0.002 + t * 0.0235, Math.sin(a) * 0.0007 * w.tw + 0.0008)); }
      if (w.mesh) { w.mesh.geometry.dispose(); w.mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.00052, 7); } else { w.mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.00052, 7), w.mat); scene.add(w.mesh); } w.mesh.visible = pose.cuff < 0.98;
    }
    cuff.visible = pose.cuff > 0.02; cuff.position.set(0, 0.011 + (1 - pose.cuff) * 0.05, 0); cuff.rotation.z = (1 - pose.cuff) * 0.5; jac.opacity = 1;
    plug.visible = pose.plug > 0.001; plug.position.set(0, 0.0125 + (1 - pose.plug) * 0.05, 0.0008); pins.forEach(p => { p.position.z = 0.0046 - pose.press * 0.0008; });
    tool.visible = pose.tool > 0.001; tool.position.set((1 - pose.tool) * 0.24, pose.toolY + (1 - pose.tool) * 0.03, -0.013); tool.userData.squeeze(pose.sq);
    const w = view.clientWidth || 600, hh = view.clientHeight || 300; if (ren.domElement.width !== Math.round(w * ren.getPixelRatio()) || ren.domElement.height !== Math.round(hh * ren.getPixelRatio())) { ren.setSize(w, hh, false); cam.aspect = w / hh; }
    const z = 0.1 + pose.tool * 0.12, near = cam.aspect < 1.3 ? 1.35 : 1; cam.position.set(pose.tool * 0.045, 0.008, z * near); cam.lookAt(pose.tool * 0.045, 0.006, 0); cam.updateProjectionMatrix(); ren.render(scene, cam);
  }
  let alive = true; const loop = () => { if (!alive) return; draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  const anim = (dur, f) => new Promise(r => { const t0 = performance.now(), go = () => { if (!alive) return; const k = Math.min(1, (performance.now() - t0) / dur / 1000); f(ease(k)); if (k < 1) setTimeout(go, 16); else r(); }; go(); }), to = (dur, o) => { const a = { ...pose }; return anim(dur, k => { for (const n in o) pose[n] = a[n] + (o[n] - a[n]) * k; }); };
  function close() { if (!alive) return; alive = false; removeEventListener('keydown', esc, true); ren.dispose(); ren.forceContextLoss?.(); ov.remove(); }
  ov.close = close; const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }; addEventListener('keydown', esc, true);

  // ---- qadamlar ----
  const run = async f => { if (S.busy) return; S.busy = true; render(); try { await f(); } finally { S.busy = false; if (alive) render(); } };
  const strip = () => run(async () => { pose.toolY = 0.002; await to(0.5, { tool: 1 }); await to(0.3, { sq: 1 }); sfx.snap(); await to(0.25, { sq: 0 }); await to(0.45, { tool: 0, cuff: 0 }); S.st = 'order'; });
  const insert = () => run(async () => { await to(0.6, { plug: 1 }); sfx.place(); S.st = 'crimp'; await to(0.5, { tool: 1, toolY: 0.0125 }); });
  const crimped = () => run(async () => { pose.press = 1; sfx.snap(); await to(0.3, { sq: 0 }); await to(0.45, { tool: 0 }); if (S.end === 'A') { toast('A uchi tayyor. Endi kabelning ikkinchi uchi', 'ok', 2200); S.end = 'B'; S.st = 'strip'; Object.assign(pose, { cuff: 1, plug: 0, press: 0, sq: 0 }); } else { S.st = 'test'; S.led = 0; } });
  const hold = () => {
    let k = 0, on = false, done = false; const b = el('button', { type: 'button', class: 'cr3-btn cr3-hold' }, el('span', {}, 'Dastani bosib turing')), tick = () => { if (done || !alive || !b.isConnected) return; k = Math.max(0, Math.min(1, k + (on ? 0.028 : -0.05))); pose.sq = k; b.style.setProperty('--k', k); if (k >= 1) { done = true; return crimped(); } if (on || k > 0) setTimeout(tick, 16); };
    const start = e => { if (e.type === 'keydown' && !['Space', 'Enter'].includes(e.code) || on || S.busy) return; e.preventDefault(); on = true; tick(); }, stop = () => { on = false; }; b.addEventListener('pointerdown', start); b.addEventListener('keydown', start); for (const t of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) b.addEventListener(t, stop); b.addEventListener('contextmenu', e => e.preventDefault()); return b;
  };
  const restart = () => { Object.assign(S, { end: 'A', st: 'strip', A: Array(8).fill(null), B: Array(8).fill(null) }); Object.assign(pose, { cuff: 1, plug: 0, tool: 0, sq: 0, press: 0 }); render(); };
  function render() {
    const L = S[S.end], next = L.indexOf(null), t = std[S.end] === T568A ? 'T568A' : 'T568B', names = ['Qobiqni kesish', 'Simlarni terish', 'Ulagich', 'Siqish', 'Tester'], cur = ['strip', 'order', 'insert', 'crimp', 'test'].indexOf(S.st === 'order' && next < 0 ? 'insert' : S.st), kids = [];
    view.querySelector('.end')?.remove(); if (S.st !== 'test') view.append(el('div', { class: 'end' }, `${S.end} uchi · ${t}`)); kids.push(el('div', { class: 'cr3-steps' }, ...names.map((n, i) => el('i', { class: i < cur ? 'ok' : i === cur ? 'cur' : '' }, n)))); const dis = S.busy ? '' : null;
    if (S.st === 'strip') kids.push(el('p', {}, "Qisqich pichog'i bilan kabel qobig'ini 2,5 sm kesing.", el('small', {}, "Ichida to'rt juft o'ralgan sim bor: ular kesilmasligi kerak.")), el('button', { type: 'button', class: 'cr3-btn', disabled: dis, onclick: strip }, 'Qobiqni kesish'));
    if (S.st === 'order') {
      kids.push(el('p', {}, next < 0 ? 'Hamma simlar joyida. Ulagichni kiydiring.' : `${next + 1}-pinga qaysi sim kiradi?`, el('small', {}, `Kontaktlar sizga qaragan, qulf orqada: 1-pin chapda. Bu uch ${t} bo'yicha teriladi.`)),
        el('div', { class: 'cr3-pins' }, ...L.map((id, i) => el('button', { type: 'button', class: id ? 'set' : i === next ? 'next' : '', title: id ? 'Bosing: simni chiqarish' : `Pin ${i + 1}`, onclick: () => { if (id && !S.busy) { L[i] = null; sfx.click(); render(); } } }, id ? el('i', { style: `background:${sw(WC[id])}` }) : el('i', { style: 'visibility:hidden' }), String(i + 1)))),
        el('div', { class: 'cr3-wires' }, ...WIRES.filter(w => !L.includes(w.id)).map(w => el('button', { type: 'button', onclick: () => { const n = L.indexOf(null); if (n < 0) return; L[n] = w.id; sfx.click(); render(); } }, el('i', { style: `background:${sw(w)}` }), w.name))));
      if (next < 0) kids.push(el('button', { type: 'button', class: 'cr3-btn', disabled: dis, onclick: insert }, 'Ulagichni kiydirish'));
      kids.push(el('details', { class: 'cr3-std', ...(S.help ? { open: '' } : {}), ontoggle: e => { S.help = e.target.open; } }, el('summary', {}, 'Simlar tartibi (yordam)'), ...[['T568B', T568B], ['T568A', T568A]].map(([n, o]) => el('div', {}, el('b', {}, n), ...o.map(id => el('i', { style: `background:${sw(WC[id])}`, title: WC[id].name }))))));
    }
    if (S.st === 'crimp') kids.push(el('p', {}, 'Ulagich qisqich uyasida. Dastani oxirigacha qising.', el('small', {}, "Oltin kontaktlar simlarni teshib, kabelni ushlab qoladi.")), hold());
    if (S.st === 'test') {
      const r = analyse(S.A, S.B), n = S.led, full = n >= 8; kids.push(el('div', { class: 'cr3-test' }, ...r.map.map((v, i) => el('div', { class: i < n ? v === i + 1 ? 'on' : 'on x' : '' }, el('s', {}), i < n ? `${i + 1} → ${v}` : String(i + 1)))));
      if (!full) { kids.push(el('p', {}, 'Tester pinlarni birma-bir tekshiryapti…')); setTimeout(() => { if (alive && S.st === 'test' && S.led === n) { S.led++; sfx.click(); render(); } }, 220); }
      else if (r.type === 'bad') kids.push(el('p', {}, 'Kabel yaroqsiz: simlar tartibi standartga mos emas.', el('small', {}, "Uchini kesib, qaytadan siqish kerak. Tartibni «Simlar tartibi» dan qarab oling.")), el('button', { type: 'button', class: 'cr3-btn', onclick: restart }, 'Qaytadan boshlash'));
      else kids.push(el('p', {}, r.type === 'straight' ? "Tayyor: to'g'ri (straight-through) kabel." : 'Tayyor: kesishgan (crossover) kabel.', el('small', {}, r.type === 'straight' ? "Kompyuter ↔ switch, switch ↔ router uchun." : 'Kompyuter ↔ kompyuter, switch ↔ switch uchun.')), el('button', { type: 'button', class: 'cr3-btn', onclick: () => { close(); onDone && onDone(r.type); } }, "Kabelni qo'lga olish"));
    }
    side.replaceChildren(...kids);
  }
  render(); return { S, pose, close };
}
