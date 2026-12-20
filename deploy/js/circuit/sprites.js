// Sxema laboratoriyasi: komponent rasmlarini haqiqiy 3D modellardan render qilish (Tinkercad dagi kabi).
// Har bir qism turi (va uning ko'rinishiga ta'sir qiluvchi xususiyatlari) uchun bir marta render qilinadi va keshlanadi.
// Yotgan qismlar — ustidan, tik turganlar — oldidan ortografik kamera bilan; piksellar sxema koordinatalariga aniq mos.
import * as THREE from 'three';
import { buildPart, FRONT } from './models3d.js';

const S = 4, PAD = 6, MAXPX = 1500;
let R = null, scene, hemi, sun;
const cache = new Map(), pending = new Map();
let onReady = () => {};

function init() {
  if (R) return;
  const cv = document.createElement('canvas');
  R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  hemi = new THREE.HemisphereLight(0xffffff, 0xb8c0c8, 1.35); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
}
// ko'rinishga ta'sir qiluvchi xususiyatlar (jonli slayderlar emas)
function keyOf(p, piece = '') {
  const def = p.__def;
  const props = Object.entries(p.props || {}).filter(([k]) => { const d = def.props && def.props[k]; return d && !d.live && k !== 'on' && k !== 'th'; }).map(([k, v]) => k + '=' + v).join(',');
  return p.type + '|' + props + '|' + piece;
}
async function render(p, piece) {
  init();
  const def = p.__def, front = FRONT.has(p.type);
  const g = buildPart(p, { noMoving: !piece });
  if (piece) { const mv = g.userData.moving || {}, keep = mv[piece]; if (!keep) return null; g.children.forEach(c => { if (c !== keep) c.visible = false; }); keep.visible = true; }
  await g.userData.ready;
  scene.add(g);
  const [x0, y0, x1, y1] = def.box, bx0 = x0 - PAD, by0 = y0 - PAD, w = x1 - x0 + PAD * 2, h = y1 - y0 + PAD * 2;
  const k = Math.min(S, MAXPX / Math.max(w, h));
  const cam = new THREE.OrthographicCamera(bx0, bx0 + w, -by0, -(by0 + h), 1, 4000);
  if (front) { cam.position.set(0, 0, 1500); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0); sun.position.set(-500, 700, 1100); }
  else { cam.position.set(0, 1500, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); sun.position.set(-450, 1000, -380); }
  sun.target.position.set((x0 + x1) / 2, 0, front ? 0 : (y0 + y1) / 2);
  const sc = sun.shadow.camera, rr = Math.max(w, h) * 0.8; Object.assign(sc, { left: -rr, right: rr, top: rr, bottom: -rr, near: 10, far: 4000 }); sc.updateProjectionMatrix();
  R.setSize(Math.round(w * k), Math.round(h * k), false);
  R.render(scene, cam);
  scene.remove(g);
  g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  const blob = await new Promise(res => R.domElement.toBlob(res, 'image/png'));
  return { url: URL.createObjectURL(blob), x: bx0, y: by0, w, h };
}
function request(p, piece) {
  const key = keyOf(p, piece);
  if (cache.has(key)) return cache.get(key);
  if (!pending.has(key)) {
    const job = render(p, piece).then(r => { cache.set(key, r); pending.delete(key); onReady(); }).catch(e => { console.warn('sprite', key, e); cache.set(key, null); pending.delete(key); });
    pending.set(key, job);
  }
  return undefined;
}
const img = (r, ex = '') => `<image href="${r.url}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" ${ex}/>`;

// Qismlar kutubxonasini 3D rasmlarga o'tkazish
export function initSprites(PARTS, ready) {
  onReady = (() => { let t = 0; return () => { clearTimeout(t); t = setTimeout(ready, 60); }; })();
  for (const [type, def] of Object.entries(PARTS)) {
    if (def.artBody || def.svgOnly) continue;
    def.artBody = def.body;
    def.body = p => { p.__def = def; const r = request(p); return r ? img(r) : def.artBody(p); };
  }
  const piece = (type, name, wrap, fallback) => {
    const def = PARTS[type], old = def.dyn;
    def.dyn = (p, st) => { p.__def = def; const r = request(p, name); return r ? wrap(img(r), p, st) : (fallback ? fallback(p, st) : old(p, st)); };
  };
  const srvOld = PARTS.servo.dyn;
  piece('servo', 'horn', (im, p, st) => `<g transform="rotate(${((st.ang ?? 90) - 90).toFixed(1)} 10 -88)">${im}</g>` + `<text x="10" y="-62" font-size="8" fill="#fff" text-anchor="middle" font-weight="700" style="paint-order:stroke" stroke="#1d4ed8" stroke-width="2">${Math.round(st.ang ?? 90)}°</text>`, srvOld);
  piece('pot', 'knob', (im, p) => `<g transform="rotate(${(-135 + 270 * p.props.pos).toFixed(1)} 10 -17)">${im}</g>`);
  piece('joystick', 'stick', (im, p, st) => { const dx = (p.props.x - 0.5) * 16, dy = (0.5 - p.props.y) * 16; return `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${st.pressed ? `<g transform="translate(20 -44) scale(.9) translate(-20 44)">${im}</g>` : im}</g>`; });
  piece('fan', 'rotor', (im, p, st) => `<g transform="rotate(${((st.ang || 0) * 57.3).toFixed(1)} 10 -46)">${im}</g>`);
  piece('button', 'cap', (im, p, st) => st.pressed ? `<g transform="translate(10 15) scale(.86) translate(-10 -15)" opacity=".85">${im}</g>` : im);
}
// barcha turlarni oldindan tayyorlash (palitra uchun)
export function warmup(PARTS) { for (const [type, def] of Object.entries(PARTS)) { const p = { id: 'w', type, x: 0, y: 0, rot: 0, props: def.propDefaults() }; def.body(p); if (def.dyn) try { def.dyn(p, {}); } catch {} } }
