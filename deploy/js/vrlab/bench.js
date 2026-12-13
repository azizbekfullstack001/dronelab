// VR laboratoriya: elektronika ish stoli (havorang usti, 3 ta tortmali kulrang tumba, yuqori javon)
// va undagi asboblar: karnaylar, ossillograf, quvvat bloklari, mikroskop, kavsharlash stansiyasi, monitor, multimetr va h.k.
import * as THREE from 'three';
import { loadGLBScene } from './glb.js';
import { fluke } from './wsmodels.js';

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const add = (g, o, x, y, z) => { o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const box = (g, w, h, d, m, x, y, z) => add(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z);
const cyl = (g, r, h, m, x, y, z, seg = 24, r2 = r) => add(g, new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), m), x, y, z);
function tex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { cv }; return t; }
const faceBox = (g, w, h, d, m, front, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [m, m, m, m, front, m]); return add(g, o, x, y, z); };
function tube(g, pts, r, m) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); return add(g, new THREE.Mesh(new THREE.TubeGeometry(c, 40, r, 8), m), 0, 0, 0); }

export const BENCH_DIM = { w: 2.6, d: 0.78, h: 0.88, shelf: 1.33 };

export function buildBench(scene, x0, z0) {
  const g = new THREE.Group(); g.position.set(x0, 0, z0); scene.add(g);
  const { w, d, h, shelf } = BENCH_DIM;
  const blue = std(0x3e92cf, { roughness: 0.45 }), blueEdge = std(0x2f78ad), gray = std(0x9a9ea2, { roughness: 0.55 }), grayD = std(0x7d8186), handle = std(0x1c1d1f, { roughness: 0.4 });
  // ish yuzasi
  box(g, w, 0.04, d, blue, 0, h - 0.02, 0); box(g, w, 0.01, 0.006, blueEdge, 0, h - 0.035, d / 2);
  // 3 ta tortmali tumba
  for (const px of [-w / 2 + 0.33, 0, w / 2 - 0.33]) {
    const t = new THREE.Group(); t.position.set(px, 0, 0); g.add(t);
    box(t, 0.6, h - 0.04, d - 0.04, grayD, 0, (h - 0.04) / 2, -0.01);
    const n = 5, dh = (h - 0.12) / n;
    for (let i = 0; i < n; i++) {
      const y = 0.06 + dh / 2 + i * dh;
      box(t, 0.56, dh - 0.012, 0.02, gray, 0, y, d / 2 - 0.02);
      box(t, 0.2, 0.014, 0.025, handle, 0, y + dh * 0.22, d / 2 + 0.005);
    }
    box(t, 0.6, 0.05, d - 0.04, std(0x6c7075), 0, 0.025, -0.01);
  }
  // yuqori javon va ustunlar
  box(g, w - 0.1, 0.03, 0.32, blue, 0, shelf, -d / 2 + 0.17);
  for (const px of [-w / 2 + 0.1, 0, w / 2 - 0.1]) box(g, 0.035, shelf - h, 0.035, std(0x5c6268, { metalness: 0.6 }), px, h + (shelf - h) / 2, -d / 2 + 0.05);
  const sy = shelf + 0.015, sz = -d / 2 + 0.17, by = h;
  // --- javondagi asboblar ---
  const speaker = x => { const s = new THREE.Group(); s.position.set(x, sy, sz); g.add(s); box(s, 0.34, 0.24, 0.22, std(0x1e1f22), 0, 0.12, 0); const gr = tex(256, 180, (q) => { q.fillStyle = '#e9ebee'; q.fillRect(0, 0, 256, 180); q.fillStyle = '#c7cbd0'; for (let i = 0; i < 256; i += 6) for (let j = 0; j < 180; j += 6) q.fillRect(i, j, 3, 3); q.strokeStyle = '#9aa0a6'; q.lineWidth = 3; q.beginPath(); q.arc(80, 90, 52, 0, 7); q.stroke(); q.beginPath(); q.arc(176, 90, 52, 0, 7); q.stroke(); }); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.22), new THREE.MeshStandardMaterial({ map: gr })); f.position.set(0, 0.12, 0.111); s.add(f); };
  speaker(-1.1); speaker(1.1);
  // qattiq g'ilof (asboblar qutisi)
  box(g, 0.32, 0.07, 0.2, std(0x2c3035), -0.72, sy + 0.035, sz); box(g, 0.28, 0.05, 0.18, std(0xb9bdc2), -0.72, sy + 0.095, sz - 0.01); for (let i = 0; i < 4; i++) cyl(g, 0.012, 0.012, std(0x3a3d40), -0.83 + i * 0.07, sy + 0.125, sz + 0.02, 12);
  // karton quti
  const cb = std(0xb78a57, { roughness: 0.9 }); box(g, 0.28, 0.12, 0.2, cb, -0.38, sy + 0.06, sz); const flap = box(g, 0.28, 0.005, 0.09, cb, -0.38, sy + 0.15, sz + 0.12); flap.rotation.x = -0.9; box(g, 0.1, 0.03, 0.06, std(0xf2c94c), -0.4, sy + 0.135, sz + 0.02);
  // spray idishlar savatchasi
  box(g, 0.24, 0.07, 0.15, std(0xd9dde1, { transparent: true, opacity: 0.85 }), -0.06, sy + 0.035, sz);
  [0xef4444, 0x3b82f6, 0xf97316, 0x111111, 0xef4444, 0x3b82f6].forEach((c, i) => { cyl(g, 0.022, 0.15, std(0x24272b), -0.15 + (i % 3) * 0.07, sy + 0.075, sz - 0.03 + Math.floor(i / 3) * 0.06, 16); cyl(g, 0.018, 0.03, std(c), -0.15 + (i % 3) * 0.07, sy + 0.165, sz - 0.03 + Math.floor(i / 3) * 0.06, 16); });
  // kichik quvvat bloklari
  const lcdTex = (txt, col = '#7dd3fc') => tex(256, 96, (q) => { q.fillStyle = '#0a1f33'; q.fillRect(0, 0, 256, 96); q.fillStyle = col; q.font = 'bold 54px Consolas'; q.fillText(txt, 18, 66); });
  const psu = (x, wd, txt) => faceBox(g, wd, 0.13, 0.2, std(0xe8eaed), new THREE.MeshStandardMaterial({ map: tex(256, 140, (q) => { q.fillStyle = '#e8eaed'; q.fillRect(0, 0, 256, 140); q.fillStyle = '#0a1f33'; q.fillRect(20, 20, 140, 50); q.fillStyle = '#7dd3fc'; q.font = 'bold 36px Consolas'; q.fillText(txt, 30, 58); q.fillStyle = '#333'; for (let i = 0; i < 3; i++) { q.beginPath(); q.arc(60 + i * 60, 105, 14, 0, 7); q.fill(); } q.fillStyle = '#d22'; q.fillRect(200, 30, 30, 20); }) }), x, sy + 0.065, sz);
  psu(0.28, 0.16, '05.0'); psu(0.43, 0.12, '12.0');
  // ossillograf (yashil ekranli)
  const oscTex = tex(256, 192, () => {});
  const osc = new THREE.Group(); osc.position.set(0.68, sy, sz); g.add(osc);
  box(osc, 0.26, 0.19, 0.22, std(0xdfe2e5), 0, 0.095, 0);
  const os = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.1), new THREE.MeshBasicMaterial({ map: oscTex, toneMapped: false })); os.position.set(-0.04, 0.105, 0.111); osc.add(os);
  for (let i = 0; i < 4; i++) cyl(osc, 0.011, 0.01, std(0x333), 0.07 + (i % 2) * 0.04, 0.07 + Math.floor(i / 2) * 0.05, 0.112, 14).rotation.x = Math.PI / 2;
  box(osc, 0.03, 0.03, 0.01, std(0xf2b705), 0.07, 0.165, 0.112);
  // --- ish yuzasidagi asboblar ---
  // komponent javonchalari (qora quti)
  box(g, 0.2, 0.24, 0.16, std(0x1f2124), -1.02, by + 0.12, -0.18); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) box(g, 0.055, 0.045, 0.005, std(0x2c2f33), -1.08 + j * 0.06, by + 0.04 + i * 0.055, -0.098);
  // spray savatcha + sariq multimetr (chapda)
  box(g, 0.2, 0.06, 0.13, std(0xd9dde1, { transparent: true, opacity: 0.85 }), -1.18, by + 0.03, 0.08);
  [0xef4444, 0x3b82f6, 0xf97316].forEach((c, i) => { cyl(g, 0.02, 0.12, std(0x24272b), -1.24 + i * 0.06, by + 0.06, 0.08, 14); cyl(g, 0.016, 0.025, std(c), -1.24 + i * 0.06, by + 0.13, 0.08, 14); });
  const mm = (x, z, ry) => { const m = new THREE.Group(); m.position.set(x, by, z); m.rotation.set(-1.2, ry, 0); g.add(m); box(m, 0.08, 0.15, 0.035, std(0xf6b80a), 0, 0.075, 0); box(m, 0.06, 0.035, 0.002, std(0xb9c7a8), 0, 0.115, 0.018); cyl(m, 0.02, 0.006, std(0x2b2d30), 0, 0.06, 0.018, 20).rotation.x = Math.PI / 2; m.position.y = by + 0.02; return m; };
  const meter = mm(-1.02, 0.12, 0.3);
  // jigarrang flakonlar
  [[-1.18, 0.25, 0.035, 0.09], [-1.1, 0.25, 0.028, 0.07], [-1.03, 0.26, 0.016, 0.1], [-0.55, -0.02, 0.018, 0.08], [-0.5, -0.02, 0.018, 0.08]].forEach(([x, z, r, hh], i) => { const c = i > 2 ? 0x15171a : 0x4a2a18; cyl(g, r, hh, std(c, { roughness: 0.25 }), x, by + hh / 2, z, 20); cyl(g, r * 0.55, 0.02, std(c, { roughness: 0.25 }), x, by + hh + 0.01, z, 16); });
  // mikroskop (stereo)
  const mic = new THREE.Group(); mic.position.set(-0.78, by, -0.1); g.add(mic);
  box(mic, 0.2, 0.025, 0.14, std(0xd6d0b8), 0, 0.012, 0); cyl(mic, 0.012, 0.3, std(0x2b2d30), 0, 0.17, -0.05, 14);
  box(mic, 0.06, 0.07, 0.08, std(0x3a3d40), 0, 0.25, 0.0); cyl(mic, 0.026, 0.06, std(0x2b2d30), 0, 0.2, 0.02, 20);
  for (const s of [-1, 1]) { const e = cyl(mic, 0.012, 0.08, std(0x1c1d1f), s * 0.02, 0.32, -0.01, 14); e.rotation.x = -0.5; }
  // kattalashtiruvchi lampa (bukiladigan qo'l)
  const lamp = new THREE.Group(); lamp.position.set(-0.55, by, -0.3); g.add(lamp);
  cyl(lamp, 0.05, 0.02, std(0x2b2d30), 0, 0.01, 0, 20); tube(lamp, [[0, 0.02, 0], [0.02, 0.2, 0.05], [0.12, 0.33, 0.12], [0.2, 0.3, 0.2]], 0.008, std(0x8a9096, { metalness: 0.6 }));
  const lens = cyl(lamp, 0.06, 0.015, std(0xe5e7eb), 0.22, 0.29, 0.22, 28); lens.rotation.x = 0.4; const lg = new THREE.Mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshPhysicalMaterial({ transmission: 0.9, roughness: 0.02, transparent: true, opacity: 0.4 })); lg.rotation.x = -Math.PI / 2 + 0.4; lg.position.set(0.22, 0.282, 0.222); lamp.add(lg);
  // kavsharlash stansiyasi + kavsharlagich
  const ss = new THREE.Group(); ss.position.set(0.05, by, -0.18); g.add(ss);
  faceBox(ss, 0.12, 0.1, 0.16, std(0x1c1d1f), new THREE.MeshStandardMaterial({ map: tex(128, 110, (q) => { q.fillStyle = '#1c1d1f'; q.fillRect(0, 0, 128, 110); q.fillStyle = '#ff5a36'; q.font = 'bold 34px Consolas'; q.fillText('350°', 16, 46); q.fillStyle = '#555'; q.beginPath(); q.arc(64, 82, 14, 0, 7); q.fill(); }) }), 0, 0.05, 0);
  const coil = new THREE.Mesh(new THREE.TorusKnotGeometry(0.02, 0.003, 64, 6, 6, 1), std(0x9aa1a8, { metalness: 0.8 })); coil.position.set(0.13, 0.08, 0.02); coil.rotation.x = 0.8; ss.add(coil); cyl(ss, 0.035, 0.012, std(0x2b2d30), 0.13, 0.006, 0.02, 20);
  // ventilyator (issiq havo / tutun so'rgich)
  const fan = new THREE.Group(); fan.position.set(0.42, by, -0.2); g.add(fan); box(fan, 0.14, 0.16, 0.1, std(0xc8cdd3, { metalness: 0.5 }), 0, 0.08, 0); const fg = new THREE.Mesh(new THREE.CircleGeometry(0.055, 24), std(0x2b2d30)); fg.position.set(0, 0.085, 0.051); fan.add(fg);
  // laboratoriya quvvat bloki (banan simlari bilan)
  const pw = new THREE.Group(); pw.position.set(0.72, by, -0.12); g.add(pw);
  faceBox(pw, 0.2, 0.11, 0.2, std(0xe8eaed), new THREE.MeshStandardMaterial({ map: tex(256, 140, (q) => { q.fillStyle = '#e8eaed'; q.fillRect(0, 0, 256, 140); q.fillStyle = '#ff6a00'; q.fillRect(22, 30, 34, 34); q.fillStyle = '#333'; q.beginPath(); q.arc(190, 60, 30, 0, 7); q.fill(); q.fillStyle = '#d22'; q.beginPath(); q.arc(110, 108, 10, 0, 7); q.fill(); q.fillStyle = '#111'; q.beginPath(); q.arc(150, 108, 10, 0, 7); q.fill(); }) }), 0, 0.055, 0);
  tube(g, [[0.73, by + 0.03, -0.02], [0.68, by + 0.01, 0.1], [0.55, by + 0.004, 0.18]], 0.003, std(0xd22)); tube(g, [[0.76, by + 0.03, -0.02], [0.74, by + 0.01, 0.1], [0.62, by + 0.004, 0.2]], 0.003, std(0x111));
  // monitor (Arduino IDE ko'rsatadi)
  const scrTex = tex(1024, 640, () => {});
  const mon = new THREE.Group(); mon.position.set(1.0, by, -0.2); mon.rotation.y = -0.35; g.add(mon);
  box(mon, 0.2, 0.012, 0.14, std(0x1c1d1f), 0, 0.006, 0); box(mon, 0.035, 0.18, 0.025, std(0x1c1d1f), 0, 0.1, -0.03);
  box(mon, 0.56, 0.34, 0.025, std(0x111214, { roughness: 0.3 }), 0, 0.33, 0);
  const ms = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.32), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false })); ms.position.set(0, 0.33, 0.0135); mon.add(ms);
  // klaviatura va sichqoncha
  const kb = tex(512, 160, (q) => { q.fillStyle = '#2b2d30'; q.fillRect(0, 0, 512, 160); q.fillStyle = '#3d4044'; for (let r = 0; r < 5; r++) for (let c = 0; c < 16; c++) q.fillRect(8 + c * 31.5, 8 + r * 30, 27, 25); });
  const kbd = faceBox(g, 0.42, 0.018, 0.14, std(0x2b2d30), std(0x2b2d30), 0.82, by + 0.009, 0.16); kbd.material[2] = new THREE.MeshStandardMaterial({ map: kb, roughness: 0.6 });
  const mouse = box(g, 0.06, 0.025, 0.1, std(0x1c1d1f, { roughness: 0.3 }), 1.1, by + 0.012, 0.18);
  // kitob ustidagi plata
  box(g, 0.2, 0.025, 0.15, std(0x8a5a2b), 1.17, by + 0.012, 0.25); box(g, 0.12, 0.004, 0.09, std(0x1f7a3a), 1.17, by + 0.027, 0.25);
  // qo'l asboblari: pinset, qaychi, otvertka, ombir
  const tool = (x, z, ry, len, c) => { const t = new THREE.Group(); t.position.set(x, by + 0.006, z); t.rotation.y = ry; g.add(t); box(t, 0.008, 0.008, len * 0.55, std(0xc8cdd3, { metalness: 0.9, roughness: 0.25 }), 0, 0, -len * 0.25); box(t, 0.016, 0.014, len * 0.45, std(c), 0, 0.002, len * 0.27); };
  tool(-0.25, -0.05, 0.9, 0.16, 0xd22); tool(-0.16, -0.09, 0.6, 0.15, 0x1f6fd6); tool(-0.08, -0.07, 0.2, 0.14, 0xf2b705); tool(0.18, -0.02, -0.5, 0.17, 0x16a34a); tool(0.27, 0.03, -1.0, 0.18, 0x2b2d30);
  // kavsharlash simi g'altaklari (jigarrang)
  [[-0.38, -0.12], [-0.3, -0.12], [-0.22, -0.12], [-0.34, -0.04], [-0.26, -0.04]].forEach(([x, z]) => { cyl(g, 0.03, 0.035, std(0x5a3220, { roughness: 0.4 }), x, by + 0.018, z, 22); cyl(g, 0.012, 0.037, std(0xc0c6cc, { metalness: 0.9 }), x, by + 0.018, z, 16); });
  // ish maydoni: kesish gilamchasi va qismlar tovoqchasi
  const matT = tex(1024, 640, (q) => { q.fillStyle = '#2f7a55'; q.fillRect(0, 0, 1024, 640); for (let i = 0; i <= 1024; i += 32) { q.strokeStyle = i % 160 === 0 ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.15)'; q.beginPath(); q.moveTo(i, 0); q.lineTo(i, 640); q.stroke(); } for (let i = 0; i <= 640; i += 32) { q.beginPath(); q.moveTo(0, i); q.lineTo(1024, i); q.stroke(); } });
  const mat = box(g, 1.0, 0.003, 0.44, new THREE.MeshStandardMaterial({ map: matT, roughness: 0.85 }), -0.27, by + 0.0015, 0.17);
  const tray = new THREE.Group(); tray.position.set(0.42, by + 0.003, 0.22); g.add(tray);
  const tm = std(0x30353d); box(tray, 0.3, 0.004, 0.24, tm, 0, 0.002, 0);
  for (const [ww, dd, x, z] of [[0.3, 0.006, 0, -0.12], [0.3, 0.006, 0, 0.12], [0.006, 0.24, -0.15, 0], [0.006, 0.24, 0.15, 0]]) box(tray, ww, 0.018, dd, tm, x, 0.009, z);
  // --- ishlaydigan asboblar: tugmasini bossangiz yoqiladi ---
  g.updateMatrixWorld(true);
  const devices = [], W = (o, x, y, z) => o.localToWorld(new THREE.Vector3(x, y, z));
  const dev = (name, hit, btn, set, update) => { const d = { name, hit, btn, on: false, set, update: update || (() => {}), toggle(v = !d.on) { d.on = v; set(v); } }; hit.traverse(o => { o.userData.dev = d; }); devices.push(d); set(false); return d; };
  const redraw = (t, fn) => { const cv = t.userData.cv, q = cv.getContext('2d'); fn(q, cv.width, cv.height); t.needsUpdate = true; };
  // kavsharlash stansiyasi: harorat 25 → 350 °C, kavsharlagich uchi qizaradi
  const ssTex = tex(128, 110, () => {}); ss.children[0].material[4] = new THREE.MeshStandardMaterial({ map: ssTex, emissive: 0xffffff, emissiveMap: ssTex, emissiveIntensity: 0.5 });
  // kavsharlagich (payalnik): uchi koordinata boshida, dastasi +Z bo'ylab; stansiya ushlagichida turadi
  const iron = new THREE.Group(); scene.add(iron);
  const ironPart = (geo, m, z) => { const o = new THREE.Mesh(geo, m); o.rotation.x = Math.PI / 2; o.position.z = z; o.castShadow = true; iron.add(o); return o; };
  const tip = ironPart(new THREE.ConeGeometry(0.0022, 0.022, 14), new THREE.MeshStandardMaterial({ color: 0x8b8f94, metalness: 0.85, roughness: 0.3, emissive: 0xff3a00, emissiveIntensity: 0 }), 0.011); tip.rotation.x = -Math.PI / 2;
  ironPart(new THREE.CylinderGeometry(0.0035, 0.0035, 0.05, 14), std(0xc8cdd3, { metalness: 0.9, roughness: 0.25 }), 0.047);
  ironPart(new THREE.CylinderGeometry(0.0075, 0.0055, 0.012, 16), std(0x9aa1a8, { metalness: 0.7 }), 0.076);
  ironPart(new THREE.CylinderGeometry(0.0095, 0.0085, 0.09, 18), std(0x1f5fbf, { roughness: 0.75 }), 0.127);
  ironPart(new THREE.CylinderGeometry(0.006, 0.0085, 0.02, 14), std(0x1c1d1f), 0.182);
  g.updateMatrixWorld(true);
  const ironHome = { pos: ss.localToWorld(new THREE.Vector3(0.13, 0.045, 0.0)), quat: new THREE.Quaternion() };
  { const t = new THREE.Object3D(); t.position.copy(ironHome.pos); t.lookAt(ironHome.pos.clone().add(new THREE.Vector3(0.0, 0.75, -0.65))); ironHome.quat.copy(t.quaternion); }
  iron.position.copy(ironHome.pos); iron.quaternion.copy(ironHome.quat);
  // kabel: stansiyadan dastaning oxirigacha (har kadrda qayta quriladi)
  const cableMat = std(0x111214), cableStart = ss.localToWorld(new THREE.Vector3(-0.04, 0.05, -0.08));
  const cable = new THREE.Mesh(new THREE.BufferGeometry(), cableMat); cable.castShadow = true; scene.add(cable);
  const updateCable = () => {
    const end = iron.localToWorld(new THREE.Vector3(0, 0, 0.192)), back = iron.localToWorld(new THREE.Vector3(0, 0, 0.26));
    const mid = cableStart.clone().lerp(end, 0.5); mid.y = Math.min(cableStart.y, end.y) - 0.02 + Math.max(0, 0.12 - cableStart.distanceTo(end) * 0.3); mid.y = Math.max(mid.y, by + 0.005);
    const c = new THREE.CatmullRomCurve3([cableStart, cableStart.clone().add(new THREE.Vector3(0, 0.03, -0.03)), mid, back, end]);
    cable.geometry.dispose(); cable.geometry = new THREE.TubeGeometry(c, 36, 0.0028, 6);
  };
  updateCable();
  let temp = 25, ssT = 0;
  const solder = { get temp() { return temp; } };
  const drawSS = on => redraw(ssTex, q => { q.fillStyle = '#1c1d1f'; q.fillRect(0, 0, 128, 110); q.fillStyle = on ? '#ff5a36' : '#3a2a26'; q.font = 'bold 34px Consolas'; q.fillText(on ? Math.round(temp) + '°' : '---', 16, 46); q.fillStyle = on ? '#2ecc71' : '#555'; q.beginPath(); q.arc(64, 82, 14, 0, 7); q.fill(); });
  dev('Kavsharlash stansiyasi', ss, W(ss, 0, 0.03, 0.081), on => drawSS(on), (dt, on) => { const t0 = temp; temp += ((on ? 350 : 25) - temp) * (1 - Math.exp(-dt * (on ? 0.6 : 0.25))); tip.material.emissiveIntensity = Math.max(0, (temp - 160) / 190) * 2.2; if ((ssT += dt) > 0.15 && Math.abs(temp - t0) > 0.01) { ssT = 0; drawSS(on); } });
  // kattalashtiruvchi lampa: halqa yonadi va stolni yoritadi
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.006, 8, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1d0, emissiveIntensity: 0 })); ring.position.set(0.22, 0.282, 0.222); ring.rotation.x = -Math.PI / 2 + 0.4; lamp.add(ring);
  const spot = new THREE.SpotLight(0xfff1d6, 0, 1.4, 0.75, 0.6, 1.5); spot.position.set(0.22, 0.27, 0.22); spot.target.position.set(0.25, -0.3, 0.3); lamp.add(spot, spot.target);
  dev('Kattalashtiruvchi lampa', lamp, W(lamp, 0, 0.022, 0.04), on => { ring.material.emissiveIntensity = on ? 2.5 : 0; spot.intensity = on ? 2.5 : 0; });
  // ventilyator: parraklari aylanadi
  const blades = new THREE.Group(); blades.position.set(0, 0.085, 0.055); fan.add(blades);
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.048, 0.003), std(0x5b6168)); b.position.y = 0.026; const p = new THREE.Group(); p.rotation.z = i * Math.PI * 2 / 5; b.rotation.y = 0.5; p.add(b); blades.add(p); }
  const grill = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.003, 6, 32), std(0x9aa1a8, { metalness: 0.7 })); grill.position.set(0, 0.085, 0.058); fan.add(grill);
  let fanW = 0;
  dev('Ventilyator', fan, W(fan, 0.05, 0.15, 0.04), () => {}, (dt, on) => { fanW += ((on ? 28 : 0) - fanW) * (1 - Math.exp(-dt * 1.2)); blades.rotation.z -= fanW * dt; });
  // laboratoriya quvvat bloki: ekranida kuchlanish va tok
  const pwTex = tex(256, 140, () => {}); pw.children[0].material[4] = new THREE.MeshStandardMaterial({ map: pwTex, emissive: 0xffffff, emissiveMap: pwTex, emissiveIntensity: 0.25 });
  const drawPW = (on, amp = 0) => redraw(pwTex, q => { q.fillStyle = '#e8eaed'; q.fillRect(0, 0, 256, 140); q.fillStyle = on ? '#ff8c1a' : '#b85a00'; q.fillRect(16, 24, 32, 32); q.fillStyle = '#0a1f33'; q.fillRect(58, 12, 112, 70); q.font = 'bold 28px Consolas'; q.fillStyle = on ? '#7dd3fc' : '#12304a'; q.fillText(on ? '5.00V' : '', 66, 42); q.fillStyle = on ? '#fca5a5' : '#12304a'; q.fillText(on ? amp.toFixed(2) + 'A' : '', 66, 74); q.fillStyle = '#333'; q.beginPath(); q.arc(212, 48, 28, 0, 7); q.fill(); q.fillStyle = '#d22'; q.beginPath(); q.arc(110, 112, 10, 0, 7); q.fill(); q.fillStyle = '#111'; q.beginPath(); q.arc(150, 112, 10, 0, 7); q.fill(); });
  let pwT = 0;
  dev('Quvvat bloki', pw, W(pw, -0.075, 0.085, 0.101), on => drawPW(on), (dt, on, ctx) => { if (on && (pwT += dt) > 0.5) { pwT = 0; drawPW(true, ctx.simOn ? 0.08 + Math.random() * 0.03 : 0); } });
  // ossillograf: ekran yoqiladi
  dev('Ossillograf', osc, W(osc, 0.07, 0.165, 0.118), on => { os.material.color.setScalar(on ? 1 : 0.03); });
  // multimetr: Arduino 5V chiqishini o'lchaydi
  const mmTex = tex(320, 128, () => {}); meter.children[1].material = new THREE.MeshStandardMaterial({ map: mmTex, roughness: 0.4 });
  let mmTwin = null;      // asl Fluke modelining LCD si uchun (UV teskari) nusxa
  const drawMM = (on, v) => { redraw(mmTex, q => { q.fillStyle = on ? '#b9cfae' : '#8fa088'; q.fillRect(0, 0, 320, 128); q.fillStyle = '#1b2414'; if (on) { q.font = 'bold 76px Consolas'; q.textAlign = 'right'; q.fillText(v.toFixed(2), 300, 84); q.font = 'bold 28px Segoe UI'; q.textAlign = 'left'; q.fillText('V DC', 14, 34); } }); if (mmTwin) mmTwin.needsUpdate = true; };
  let mmT = 0;
  const mmDev = dev('Multimetr', meter, W(meter, 0, 0.06, 0.03), on => drawMM(on, 0), (dt, on, ctx) => { if (on && (mmT += dt) > 0.4) { mmT = 0; drawMM(true, ctx.simOn ? 4.98 + Math.random() * 0.03 : 0); } });
  // asl Fluke multimetr modeli (models/fluck__probs_multimetr.glb): stolda yotadi, bosganda yoqiladi va 5 V ni o'lchaydi
  fluke().then(F => {
    if (!F) return;
    meter.children.forEach(c => { c.visible = false; });
    meter.rotation.set(0, 0.35, 0); meter.position.y = by; meter.position.x = -1.0; meter.position.z = 0.1;
    F.meter.scale.multiplyScalar(0.85); F.meter.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; o.userData.dev = mmDev; });
    meter.add(F.meter); meter.updateMatrixWorld(true);
    if (F.lcdMesh) { mmTwin = new THREE.CanvasTexture(mmTex.image); mmTwin.flipY = false; mmTwin.colorSpace = THREE.SRGBColorSpace; F.lcdMesh.material = new THREE.MeshBasicMaterial({ map: mmTwin, toneMapped: false }); drawMM(mmDev.on, 0); }
  }).catch(e => console.warn('Multimetr modeli yuklanmadi', e));
  // mikroskop: LED halqa yoritgichi
  const led = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 8, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe8f4ff, emissiveIntensity: 0 })); led.rotation.x = Math.PI / 2; led.position.set(0, 0.165, 0.02); mic.add(led);
  const mspot = new THREE.SpotLight(0xe8f4ff, 0, 0.5, 0.6, 0.5, 1.5); mspot.position.set(0, 0.16, 0.02); mspot.target.position.set(0, 0, 0.02); mic.add(mspot, mspot.target);
  dev('Mikroskop', mic, W(mic, 0.08, 0.025, 0.06), on => { led.material.emissiveIntensity = on ? 2 : 0; mspot.intensity = on ? 0.18 : 0; });
  // --- mikroskop ostidagi kavsharlash mashqi platasi (R1 rezistor, D1 LED, J1 uch pinli ulagich) ---
  const pcbTex = tex(512, 368, (q) => { q.fillStyle = '#1f7a3a'; q.fillRect(0, 0, 512, 368); q.strokeStyle = '#e9f5ec'; q.lineWidth = 3; q.strokeRect(40, 60, 190, 70); q.strokeRect(300, 50, 110, 90); q.strokeRect(150, 230, 210, 70); q.fillStyle = '#e9f5ec'; q.font = 'bold 30px Consolas'; q.fillText('R1', 110, 50); q.fillText('D1', 335, 40); q.fillText('J1', 235, 340); q.font = '22px Consolas'; q.fillText('LAB-01', 400, 350); q.strokeStyle = '#c9963c'; q.lineWidth = 9; q.beginPath(); q.moveTo(205, 95); q.lineTo(340, 95); q.moveTo(380, 95); q.lineTo(380, 265); q.lineTo(328, 265); q.stroke(); });
  const pcb = new THREE.Group(); pcb.position.set(0, 0.026, 0.03); mic.add(pcb);
  const pcbM = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.0016, 0.05), [std(0x1a5c2e), std(0x1a5c2e), new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.5 }), std(0x1a5c2e), std(0x1a5c2e), std(0x1a5c2e)]); pcbM.position.y = 0.0008; pcbM.receiveShadow = true; pcb.add(pcbM);
  const gold = std(0xd8b25a, { metalness: 0.9, roughness: 0.3 }), lead = std(0xc8cdd3, { metalness: 0.9, roughness: 0.25 }), joint = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.12 });
  const padsL = [[-0.023, -0.009], [-0.007, -0.009], [0.0085, -0.009], [0.0185, -0.009], [-0.008, 0.012], [0.0, 0.012], [0.008, 0.012]];
  const pads = padsL.map(([x, z]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.0004, 18), gold); pad.position.set(x, 0.0018, z); pcb.add(pad);
    const ld = new THREE.Mesh(new THREE.CylinderGeometry(0.00028, 0.00028, 0.0035, 8), lead); ld.position.set(x, 0.0032, z); pcb.add(ld);
    const j = new THREE.Mesh(new THREE.ConeGeometry(0.0017, 0.0022, 20, 1, false), joint); j.position.set(x, 0.002, z); j.scale.setScalar(0.001); pcb.add(j);
    return { local: new THREE.Vector3(x, 0.002, z), joint: j, p: 0 };
  });
  // komponent korpuslari: rezistor (yotgan), LED (tik), ulagich
  const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.0013, 0.0013, 0.0065, 14), std(0xe2c896)); rb.rotation.z = Math.PI / 2; rb.position.set(-0.015, 0.0035, -0.009); pcb.add(rb);
  [[-0.0172, 0x7b3f00], [-0.0155, 0x111111], [-0.0138, 0xe01b1b], [-0.0115, 0xd4af37]].forEach(([x, c]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.00135, 0.00135, 0.0006, 14), std(c)); b.rotation.z = Math.PI / 2; b.position.set(x, 0.0035, -0.009); pcb.add(b); });
  const ledB = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.0045, 18), new THREE.MeshPhysicalMaterial({ color: 0xff3030, roughness: 0.15, transparent: true, opacity: 0.85 })); ledB.position.set(0.0135, 0.0042, -0.009); pcb.add(ledB);
  const ledT = new THREE.Mesh(new THREE.SphereGeometry(0.0025, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), ledB.material); ledT.position.set(0.0135, 0.0065, -0.009); pcb.add(ledT);
  const hdr = new THREE.Mesh(new THREE.BoxGeometry(0.0076, 0.0025, 0.0025), std(0x1c1d1f)); hdr.position.set(0, 0.003, 0.016); pcb.add(hdr);
  g.updateMatrixWorld(true);
  pads.forEach(q => { q.pos = pcb.localToWorld(q.local.clone()); });
  // --- Sketchfab modellari: ossillograf (javonda) va kavsharlash stansiyasi ---
  // fit: modelni berilgan kenglik/balandlikka keltirib, guruh markaziga, polga qo'yadi
  const fit = (root, { w, h }) => {
    const box = new THREE.Box3().setFromObject(root), sz = box.getSize(new THREE.Vector3());
    const k = w ? w / Math.max(sz.x, sz.z) : h / sz.y; root.scale.multiplyScalar(k); root.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(root), c = b2.getCenter(new THREE.Vector3());
    root.position.x -= c.x; root.position.z -= c.z; root.position.y -= b2.min.y;
    root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  };
  loadGLBScene('models/digital_storage_oscilloscope_akip_41251.glb').then(({ root, byName }) => {
    const hold = new THREE.Group(); hold.add(root); fit(root, { h: 0.2 });
    const mon = byName['Plane_monitor_0'];
    if (mon) mon.traverse(o => { if (o.isMesh) o.material = os.material; });   // ekranda jonli to'lqin
    osc.children.forEach(c => { c.visible = false; }); osc.add(hold);
  }).catch(() => {});
  // soldering_iron_station.glb ishlatilmadi: unda korpus, payalnik va sim bitta mesh ichida birlashgan — ajratib bo'lmaydi
  const scope = { pcb, pads, center: pcb.localToWorld(new THREE.Vector3(0, 0.002, 0)), eye: mic.localToWorld(new THREE.Vector3(0, 0.32, 0.03)) };
  return {
    group: g, top: by, oscTex, scrTex, devices, keyboard: kbd, mat, iron, ironHome, updateCable, solder, scope,
    circuitAt: new THREE.Vector3(x0 - 0.29, by + 0.003, z0 + 0.21), trayAt: new THREE.Vector3(x0 + 0.42, by + 0.006, z0 + 0.22),
    keyboardAt: new THREE.Vector3(x0 + 0.82, by + 0.02, z0 + 0.16), standAt: new THREE.Vector3(x0 + 0.02, 0, z0 + d / 2 + 0.13)
  };
}
