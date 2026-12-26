// Xonalardagi qurilmalar: tarmoq dvigateli (js/net/engine.js) bilan bog'langan 3D obyektlar.
// Old panellar Physical bo'limidagi real tasvirdan (devart.js) olinadi — port chiroqlari jonli.
import * as THREE from 'three';
import { hqCanvas, HQ, ANISO } from './quality.js';
import { Network, port, isOn } from '../net/engine.js';
import { deviceArt } from '../net/devart.js';
import { panelOf, panelSrc, faceSize, loadPanel, PANELS } from '../net/panels.js';
import { makePCBatch, PC_LOCAL } from './pcmodel.js';
import { makeRJ45 } from './rj45.js';
import { FLOOR_PCS } from './floors.js';
import { bakeStatic } from './bake.js';

const SAVE = typeof location !== 'undefined' && /[?&]test\b/.test(location.search) ? 'netlab.oxu.test' : 'netlab.oxu', VER = 3;   // ?test — sinov xotirasi, talabaning ishiga tegmaydi
// qurilmalar ro'yxati: nom, katalog SKU, mantiqiy (Logical) koordinata
const DEVS = [
  ['PC1', 'pc', 'PC', 120, 320], ['PC2', 'pc', 'PC', 220, 320], ['PC3', 'pc', 'PC', 320, 320], ['PC4', 'pc', 'PC', 420, 320], ['Oqituvchi-PC', 'pc', 'PC', 60, 160],
  ['SW1', 'switch', '2960', 270, 200], ['Hub1', 'hub', 'PT-Hub', 470, 200], ['R1', 'router', '2951', 270, 80],
  ['SW2', 'switch', '2960', 700, 200], ['R2', 'router', '4321', 700, 80], ['Server0', 'server', 'Server', 860, 200], ['Admin-PC', 'pc', 'PC', 860, 320]
];
// eski saqlangan xonalar: R1/R2 chizilgan modellardan haqiqiy panelli modellarga o'tkaziladi (sozlamalar saqlanadi)
const NEWR = { R1: ['2811', '2951', { 'FastEthernet0/0': 'GigabitEthernet0/0', 'FastEthernet0/1': 'GigabitEthernet0/1' }], R2: ['1841', '4321', { 'FastEthernet0/0': 'GigabitEthernet0/0/0', 'FastEthernet0/1': 'GigabitEthernet0/0/1' }] };
function migrate(j) {
  for (const [n, [old, sku, M]] of Object.entries(NEWR)) {
    const d = (j.devices || []).find(x => x.name === n); if (!d || d.sku !== old) continue;
    const s = JSON.stringify(d).replace(/FastEthernet0\/([01])(?!\d)/g, (m, k) => M['FastEthernet0/' + k]); Object.assign(d, JSON.parse(s), { sku, mods: undefined });
    for (const l of j.links || []) for (const e of [l.a, l.b]) if (e[0] === n && M[e[1]]) e[1] = M[e[1]];
  }
}
export function createNet() {
  const net = new Network();
  let saved = null; try { saved = JSON.parse(localStorage.getItem(SAVE)); } catch { }
  if (saved && saved.net) migrate(saved.net);
  // saqlangan ish: 2-qavatdagi asosiy qurilmalar bo'lsa yuklanadi (keyin qo'shilgan qavatlar qurilmalari yetishmasa — pastda qo'shiladi)
  if (saved && saved.v === VER && saved.net && saved.net.devices && DEVS.every(([n]) => saved.net.devices.some(d => d.name === n))) { try { net.load(saved.net); } catch { net.devices = []; net.links = []; } }
  if (!DEVS.every(([n]) => net.byName(n))) {
    net.devices = []; net.links = [];
    for (const [n, t, sku, x, y] of DEVS) net.add(t, x, y, n, sku);
    // shkaf ichidagi tayyor patch-kabel: SW2 Gig0/1 ↔ R2 Gig0/0/0
    net.connect(port(net.byName('SW2'), 'GigabitEthernet0/1'), port(net.byName('R2'), 'GigabitEthernet0/0/0'), 'straight');
    // 214-xona LAN: PC2–PC4 va o'qituvchi kompyuteri SW1 ga; SW1 ↔ SW2 (uplink, yo'lak orqali); Admin-PC ↔ SW2
    const L = (a, pa, b, pb, c) => net.connect(port(net.byName(a), pa), port(net.byName(b), pb), c);
    L('PC2', 'FastEthernet0', 'SW1', 'FastEthernet0/2', 'straight'); L('PC3', 'FastEthernet0', 'SW1', 'FastEthernet0/3', 'straight');
    L('PC4', 'FastEthernet0', 'SW1', 'FastEthernet0/4', 'straight'); L('Oqituvchi-PC', 'FastEthernet0', 'SW1', 'FastEthernet0/5', 'straight');
    L('SW1', 'GigabitEthernet0/1', 'SW2', 'GigabitEthernet0/2', 'cross'); L('Admin-PC', 'FastEthernet0', 'SW2', 'FastEthernet0/3', 'straight');
    for (const [n, ip] of [['PC2', '192.168.10.12'], ['PC3', '192.168.10.13'], ['PC4', '192.168.10.14'], ['Oqituvchi-PC', '192.168.10.100']]) { const d = net.byName(n), i = d.ifaces.get('FastEthernet0'); Object.assign(i, { ip, mask: '255.255.255.0' }); d.gateway = '192.168.10.1'; }
  }
  // 1 va 3-qavat xonalari: kompyuterlar ulanmagan va IP siz (talaba o'zi quradi)
  if (!net.byName('PP215')) net.add('hub', 780, -160, 'PP215', 'Wall Patch');       // rozetkalar liniyalari keladigan patch-panel
  FLOOR_PCS.forEach(([n, L], i) => { if (!net.byName(n)) net.add('pc', 120 + (i % 9) * 95, L < 0 ? 470 : L > 0 ? -60 : 400, n, 'PC'); });
  for (const d of net.devices) { d.hostname = d.type === 'router' || d.type === 'switch' ? d.hostname : d.name; }
  net.extra = saved && saved.extra || {};
  return net;
}
export function saveNet(net, extra) { try { localStorage.setItem(SAVE, JSON.stringify({ v: VER, net: net.toJSON(), extra })); } catch { } }
export function resetNet() { try { localStorage.removeItem(SAVE); } catch { } }

// SVG → canvas (Physical tasviri)
function svgToCanvas(svg, scale = 2) {
  const vb = svg.getAttribute('viewBox').split(' ').map(Number), W = vb[2], H = vb[3];
  svg.setAttribute('width', W); svg.setAttribute('height', H);
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  return new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c); }; im.onerror = () => res(null); im.src = url; });
}
function portMap(svg) {
  const vb = svg.getAttribute('viewBox').split(' ').map(Number), map = new Map();
  for (const g of svg.querySelectorAll('g.dport')) {
    const t = g.querySelector('title'); if (!t) continue; const name = t.textContent.split(' — ')[0];
    const s = [...g.children].find(c => c.tagName !== 'title'); if (!s) continue;
    let x, y;
    if (s.tagName === 'rect') { x = +s.getAttribute('x') + (+s.getAttribute('width') || 22) / 2; y = +s.getAttribute('y') + (+s.getAttribute('height') || 18) / 2; }
    else if (s.tagName === 'circle') { x = +s.getAttribute('cx'); y = +s.getAttribute('cy'); }
    else { const m = (s.getAttribute('d') || '').match(/M\s*([\d.]+)\s+([\d.]+)/); if (!m) continue; x = +m[1] + 17; y = +m[2] + 8; }
    map.set(name, [x / vb[2], y / vb[3]]);
  }
  return map;
}
const sigOf = (d, net) => [isOn(d), d.console && !!d.console.link, ...[...d.ifaces.values()].map(p => p.link ? net.portLed(p) : '-')].join('|');

// panel fotosurati + jonli qatlam (chiroqlar, ulangan portlar) → canvas
async function panelCanvas(svg, src, W = HQ > 1 ? 3072 : 2048) {
  const [im, ov] = await Promise.all([loadPanel(src), svgToCanvas((() => { const s = svg.cloneNode(true); s.querySelectorAll('image').forEach(n => n.remove()); return s; })(), W / 1000)]);
  const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * im.height / im.width); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); if (ov) g.drawImage(ov, 0, 0, c.width, c.height); return c;
}
const texOf = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t; };
let ventT = null;
function ventTex() { if (ventT) return ventT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#4a4f55'; for (let y = 8; y < 128; y += 16) for (let x = 8 + ((y / 16 | 0) % 2) * 8; x < 136; x += 16) { g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); } ventT = new THREE.CanvasTexture(c); ventT.wrapS = ventT.wrapT = THREE.RepeatWrapping; ventT.repeat.set(14, 10); ventT.colorSpace = THREE.SRGBColorSpace; return ventT; }
// haqiqiy o'lchamli korpus: 19" quloqli jihozda korpus torroq (444 mm), quloqsizida shkaf tokchasi qo'shiladi
export function chassis(g, P, h, depth, tray = true) {
  const M = (c, mt, r) => new THREE.MeshStandardMaterial({ color: c, metalness: mt, roughness: r }), bw = P.ears ? 0.444 : P.w * 0.985, bh = h * 0.965;
  const side = M(0x23272c, 0.55, 0.45), top = new THREE.MeshStandardMaterial({ color: 0x5b6066, metalness: 0.5, roughness: 0.5, map: ventTex() });
  const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, depth), [side, side, top, side, side, side]); body.position.z = -depth / 2 - 0.001; body.castShadow = body.receiveShadow = true; g.add(body);
  if (!P.ears && tray) {
    const m = M(0x1a1e24, 0.6, 0.4), t = new THREE.Mesh(new THREE.BoxGeometry(0.444, 0.002, Math.max(0.3, depth + 0.04)), m); t.position.set(0, -h / 2 - 0.0012, -Math.max(0.3, depth + 0.04) / 2); g.add(t);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.02, h, 0.002), m); e.position.set(s * 0.2313, 0, -0.001); g.add(e); const w = new THREE.Mesh(new THREE.BoxGeometry(0.002, h * 0.6, 0.28), m); w.position.set(s * 0.221, -h * 0.2, -0.14); g.add(w); }
  }
}
// devordagi Wi-Fi nuqtasining oq korpusi: dumaloq (cAP ax) yoki burchagi yumaloq kvadrat (Aironet)
export function apBody(g, P, h) {
  const m = new THREE.MeshStandardMaterial({ color: 0xe9ebee, roughness: 0.55, metalness: 0.02 }), r = P.w / 2, D = P.deep; let geo;
  if (P.ap === 'round') { geo = new THREE.CylinderGeometry(r * 0.985, r * 0.93, D, 48); geo.rotateX(Math.PI / 2); }
  else { const s = new THREE.Shape(), k = r * 0.985, c = r * 0.29; s.moveTo(-k + c, -k); s.lineTo(k - c, -k); s.quadraticCurveTo(k, -k, k, -k + c); s.lineTo(k, k - c); s.quadraticCurveTo(k, k, k - c, k); s.lineTo(-k + c, k); s.quadraticCurveTo(-k, k, -k, k - c); s.lineTo(-k, -k + c); s.quadraticCurveTo(-k, -k, -k + c, -k); geo = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 8 }); geo.translate(0, 0, -D / 2); }
  const b = new THREE.Mesh(geo, m); b.position.z = -D / 2 - 0.0005; b.castShadow = true; g.add(b);
}
// rackka o'rnatiladigan qurilma: haqiqiy paneli bor modellar fotosurat bilan, qolganlari chizilgan tasvir bilan
function mountUnit(parent, dev, net, width, depth, bodyColor) {
  const P = panelOf(dev), g = new THREE.Group(); parent.add(g);
  const svg = P ? deviceArt(dev, net, P.rack) : deviceArt(dev, net), vb = svg.getAttribute('viewBox').split(' ').map(Number);
  if (P) { width = P.w; depth = P.deep || depth; }
  const h = width * vb[3] / vb[2];
  if (P && P.ap) apBody(g, P, h); else if (P) chassis(g, P, h, depth); else { const body = new THREE.Mesh(new THREE.BoxGeometry(width, h, depth), new THREE.MeshStandardMaterial({ color: bodyColor, metalness: 0.5, roughness: 0.45 })); body.position.z = -depth / 2; body.castShadow = true; g.add(body); }
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.1, transparent: true });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, h), mat); face.position.z = 0.002; g.add(face); if (P) face.visible = false;
  const u = { dev, group: g, h, width, map: portMap(svg), sig: '', busy: false };
  u.refresh = async () => {
    const s = sigOf(dev, net); if (s === u.sig || u.busy) return; u.busy = true; u.sig = s;
    const svg2 = P ? deviceArt(dev, net, P.rack) : deviceArt(dev, net); u.map = portMap(svg2);
    let c = null; try { c = P ? await panelCanvas(svg2, panelSrc(P.faces[P.rack])) : await svgToCanvas(svg2); } catch { /* rasm yuklanmadi — keyingi safar */ } u.busy = false; if (!c) return;
    if (mat.map) mat.map.dispose(); mat.map = texOf(c); if (P) { mat.emissive.set(0xffffff); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0.32; } mat.needsUpdate = true; face.visible = true;
  };
  // old tomonda bo'lmagan portlar (server NIC, switch konsoli) — kabel shkaf yonidan orqaga o'tadi
  u.portLocal = name => { const p = u.map.get(name); if (!p && P) { const k = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 3; return new THREE.Vector3(0.236, (k - 1) * h * 0.2, 0.004); } const q = p || [0.5, 0.5]; return new THREE.Vector3((q[0] - 0.5) * width, (0.5 - q[1]) * h, 0.012); };
  u.portWorld = name => g.localToWorld(u.portLocal(name));
  u.refresh();
  return u;
}
// qurilma bo'lmagan shkaf jihozi (patch panel, UPS, organayzer, yopqich)
export function decorPanel(parent, id, depth) {
  const P = PANELS[id], s = faceSize(P, P.faces[0]), h = P.w * s[1] / s[0], g = new THREE.Group(); parent.add(g); const d = P.deep || depth || 0.08;
  if (id !== 'cable1u' && id !== 'blank1u') chassis(g, P, h, d, false);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.15, transparent: true }), f = new THREE.Mesh(new THREE.PlaneGeometry(P.w, h), mat); f.position.z = 0.002; f.visible = false; g.add(f);
  loadPanel(panelSrc(P.faces[0])).then(im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); mat.map = texOf(c); mat.emissive.set(0xffffff); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0.28; mat.needsUpdate = true; f.visible = true; }).catch(() => {});
  return { group: g, h };
}

export function buildDevices(scene, world, net) {
  const items = [], units = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // ---- 214-xona: o'quvchi kompyuterlari va o'qituvchi kompyuteri ----
  const pcSpots = [['PC1', -4, -2.6, 0], ['PC2', -4, 0.4, 0], ['PC3', -7, -2.6, 0], ['PC4', -7, 0.4, 0], ['Oqituvchi-PC', -10.35, 0.8, Math.PI], ['Admin-PC', 5.5, -3.0, -Math.PI / 2]];
  // bir xil stollar bitta chizishda (InstancedMesh): har bir kompyuterning o'z guruhi va ekrani saqlanadi
  const scr = pcSpots.map(() => { const { c: real, g: rg } = hqCanvas(1024, 576, 1.5), canvas = { width: 1024, height: 576, getContext: () => rg }, stex = new THREE.CanvasTexture(real); stex.flipY = false; stex.colorSpace = THREE.SRGBColorSpace; stex.anisotropy = ANISO; return { canvas, stex }; });
  const pcG = makePCBatch(scene, pcSpots.map(([name, x, z, ry], i) => ({ x, y: name === 'Oqituvchi-PC' ? 0.12 : 0, z, ry, tex: scr[i].stex })), { shadow: true });
  for (const [i, [name, x, z, ry]] of pcSpots.entries()) {
    const dev = net.byName(name), { canvas, stex } = scr[i];
    const lift = name === 'Oqituvchi-PC' ? 0.12 : 0, g = pcG[i]; g.updateMatrixWorld(true);
    const B = PC_LOCAL.box, c = Math.cos(ry), s = Math.sin(ry);
    const corners = [[B.x0, B.z0], [B.x1, B.z0], [B.x0, B.z1], [B.x1, B.z1]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]);
    world.colliders.push({ x0: Math.min(...corners.map(p => p[0])), x1: Math.max(...corners.map(p => p[0])), z0: Math.min(...corners.map(p => p[1])), z1: Math.max(...corners.map(p => p[1])) });
    const toW = v => g.localToWorld(v.clone());
    const chair = world.anchors.chair(...(() => { const p = toW(V(0.62, 0, PC_LOCAL.screen.z)); return [p.x, p.z, ry - Math.PI / 2]; })());
    const stand = toW(V(0.62, 0, PC_LOCAL.screen.z));
    items.push({
      id: name, kind: 'pc', dev, group: g, chair, chairHome: chair.position.clone(), screen: { canvas, tex: stex },
      label: name === 'Oqituvchi-PC' ? "O'qituvchi kompyuteri" : name === 'Admin-PC' ? 'Server xonasi kompyuteri (Admin-PC)' : name, stand: stand.setY(lift), face: ry + Math.PI / 2 + Math.PI,
      center: toW(V(0, 0.95, 0.1)), screenW: toW(PC_LOCAL.screen.clone()), screenN: V(1, 0, 0).applyAxisAngle(V(0, 1, 0), ry),
      keyboard: toW(PC_LOCAL.keyboard.clone()),
      portWorld: n => toW((n === 'RS 232' ? PC_LOCAL.rs232 : PC_LOCAL.nic).clone()), ports: () => [dev.ifaces.get('FastEthernet0'), dev.rs232].filter(Boolean)
    });
  }
  // ---- 214-xona: devordagi ochiq rack (R1, SW1, Hub1) ----
  const rack1 = new THREE.Group(); rack1.position.set(-0.42, 0, -2.6); rack1.rotation.y = -Math.PI / 2; scene.add(rack1);
  const postM = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.6, roughness: 0.4 });
  for (const sx of [-0.26, 0.26]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.9, 0.06), postM); p.position.set(sx, 0.95, -0.05); p.castShadow = true; rack1.add(p); }
  for (const yy of [0.04, 1.88]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.4), postM); p.position.set(0, yy, -0.2); rack1.add(p); }
  world.colliders.push({ x0: -0.85, x1: -0.1, z0: -2.95, z1: -2.25 });
  const r1u = [['R1', 1.5, 0x2b333e, 0.34], ['Hub1', 1.15, 0x9ca3af, 0.22]];
  for (const [n, y, col, dep] of r1u) { const u = mountUnit(rack1, net.byName(n), net, 0.46, dep, col); u.group.position.y = y; units.push(u); }
  const rackItem = (id, label, devs, stand, center, n = V(-1, 0, 0)) => items.push({ id, kind: 'rack', label, devs, stand, center, n, units: units.filter(u => devs.includes(u.dev.name)) });
  rackItem('rack1', "Devordagi rack (R1, Hub1)", ['R1', 'Hub1'], V(-1.35, 0, -2.6), V(-0.42, 1.3, -2.6));
  // ---- 214-xona kommutatori: alohida stol ustida (orqa devor yonida, xona markazida) ----
  const st = new THREE.Group(); st.position.set(-6, 0, -4.05); scene.add(st);
  const tw = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.6 }), tl = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.5, roughness: 0.4 });
  const top2 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, 0.6), tw); top2.position.y = 0.76; top2.castShadow = top2.receiveShadow = true; st.add(top2);
  for (const [x, z] of [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.74, 0.04), tl); l.position.set(x, 0.37, z); st.add(l); }
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 0.5), tw); shelf.position.y = 0.2; st.add(shelf);
  world.colliders.push({ x0: -6.68, x1: -5.32, z0: -4.4, z1: -3.73 });
  const swu = mountUnit(st, net.byName('SW1'), net, 0.5, 0.3, 0x2c3b4e); swu.group.position.set(0, 0.78 + swu.h / 2, 0.22); units.push(swu);
  const plq = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.16), world.signM([['SW1 · 214-xona switchi', 40, 700]], 0.9, 0.16)); plq.position.set(0, 0.62, 0.305); st.add(plq);
  rackItem('swtable', 'SW1 — 214-xona kommutatori', ['SW1'], V(-6, 0, -3.15), V(-6, 0.85, -3.85), V(0, 0, 1));
  // konsol noutbuki (havorang konsol kabeli SW1 Console portiga ulangan)
  const lap = new THREE.Group(); lap.position.set(0.38, 0.78, 0.02); lap.rotation.y = -0.35; st.add(lap);
  const lbM = new THREE.MeshStandardMaterial({ color: 0x2a2f37, metalness: 0.5, roughness: 0.35 });
  const lb = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.018, 0.24), lbM); lb.position.y = 0.009; lap.add(lb);
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), new THREE.MeshStandardMaterial({ color: 0x111318 })); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.019, 0.02); lap.add(kb);
  const lid = new THREE.Group(); lid.position.set(0, 0.018, -0.12); lid.rotation.x = -0.32; lap.add(lid);
  const lc = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.012), lbM); lc.position.y = 0.11; lid.add(lc);
  const { c: lcv, g: lg0 } = hqCanvas(320, 200, 4); { const g = lg0; g.fillStyle = '#0c0c0c'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#fff'; g.fillRect(0, 0, 320, 18); g.fillStyle = '#111'; g.font = '11px Segoe UI'; g.fillText('COM1 - PuTTY', 6, 13); g.fillStyle = '#d1d5db'; g.font = '13px Consolas'; ['Switch>enable', 'Switch#show vlan brief', '', 'VLAN Name     Status', '1    default  active', '', 'Switch#_'].forEach((t, i) => g.fillText(t, 8, 38 + i * 20)); }
  const lt = new THREE.CanvasTexture(lcv); lt.colorSpace = THREE.SRGBColorSpace; const ls = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.19), new THREE.MeshBasicMaterial({ map: lt, toneMapped: false })); ls.position.set(0, 0.11, 0.007); lid.add(ls);
  { const p0 = swu.portWorld('Console'), p1 = lap.localToWorld(V(-0.17, 0.01, -0.05)), mid = p0.clone().lerp(p1, 0.5); mid.y = 0.79; mid.z += 0.12;
    const cc = new THREE.CatmullRomCurve3([p0, p0.clone().add(V(0, 0, 0.06)), mid, p1]); const cm = new THREE.Mesh(new THREE.TubeGeometry(cc, 40, 0.004, 6), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 })); scene.add(cm); }
  // ---- 214-xona: kabel qutisi ----
  const cab = new THREE.Group(); cab.position.set(-0.55, 0, -0.7); scene.add(cab);
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.7 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 1.2), wood); top.position.y = 0.4; top.castShadow = top.receiveShadow = true; cab.add(top);
  world.colliders.push({ x0: -0.85, x1: -0.25, z0: -1.3, z1: -0.1 });
  // kabel rulonlari (barabanlar): CAT6 · CAT6e · CAT7 · CAT8 — o'qi xona tomonga qaragan, uchida RJ45
  const REELS = [['CAT6', 0x2563eb, -0.42], ['CAT6e', 0xcbd5e1, -0.14], ['CAT7', 0xf97316, 0.14], ['CAT8', 0x16a34a, 0.42]];
  const flangeM = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6 });
  for (const [nm, col, z] of REELS) {
    const reel = new THREE.Group(); reel.position.set(0, 0.8 + 0.115, z); reel.rotation.z = Math.PI / 2; cab.add(reel);   // o'q: x (xona tomonga)
    const { c: wc, g: wg } = hqCanvas(256, 128, 4); const cc = '#' + col.toString(16).padStart(6, '0');
    wg.fillStyle = cc; wg.fillRect(0, 0, 256, 128); for (let i = 0; i < 128; i += 6) { wg.fillStyle = 'rgba(0,0,0,.22)'; wg.fillRect(0, i + 4, 256, 2); wg.fillStyle = 'rgba(255,255,255,.18)'; wg.fillRect(0, i, 256, 1.5); }
    const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 1);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.13, 32), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.5 })); reel.add(core);
    for (const y of [-0.07, 0.07]) { const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.012, 32), flangeM); fl.position.y = y; fl.castShadow = true; reel.add(fl); }
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.145, 16), new THREE.MeshStandardMaterial({ color: 0x0b0f14 })); reel.add(hole);
    // yorliq (baraban yonida)
    const { c: lc, g: lg } = hqCanvas(256, 256, 4); lg.fillStyle = '#f8fafc'; lg.beginPath(); lg.arc(128, 128, 126, 0, 7); lg.fill(); lg.fillStyle = cc; lg.beginPath(); lg.arc(128, 128, 126, 0, 7); lg.arc(128, 128, 104, 0, 7, true); lg.fill();
    lg.fillStyle = '#111827'; lg.font = '800 64px Segoe UI, Arial'; lg.textAlign = 'center'; lg.fillText(nm, 128, 110); lg.font = '600 26px Segoe UI, Arial'; lg.fillText('U/UTP · 305 m', 128, 158); lg.fillStyle = '#6b7280'; lg.fillText('RJ45 · 8P8C', 128, 192);
    const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace;
    const lb = new THREE.Mesh(new THREE.CircleGeometry(0.1, 32), new THREE.MeshBasicMaterial({ map: lt, toneMapped: false })); lb.position.y = 0.0765; lb.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); reel.add(lb);
    // rulondan chiqib osilib turgan uchi + RJ45
    const end = V(-0.2, 0.84, z + 0.06), pts = [V(-0.02, 0.83, z + 0.07), V(-0.18, 0.8, z + 0.08), V(-0.29, 0.66, z + 0.07), end.clone().setY(0.56)];
    const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0055, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })); cab.add(tail);
    const rj = makeRJ45(col); rj.scale.setScalar(1.25); rj.position.copy(pts[3]).add(V(0, -0.025, 0)); rj.lookAt(rj.position.clone().add(V(0, 1, 0))); cab.add(rj);
  }
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.2), world.signM([['KABEL STENDI — E: kabel olish', 30, 700]], 1.1, 0.2, { bg: '#f8fafc', fg: '#1f2937' })); lbl.position.set(-0.31, 0.64, 0); lbl.rotation.y = -Math.PI / 2; cab.add(lbl);
  bakeStatic(cab);                // 118 bo'lak → material soniga qadar (tezlik)
  items.push({ id: 'cablebox', kind: 'cablebox', label: 'Kabel stendi (CAT6 · CAT6e · CAT7 · CAT8)', stand: V(-1.35, 0, -0.7), center: V(-0.55, 0.85, -0.7) });
  const cab2 = cab.clone(true); cab2.position.set(3.45, 0, -1.5); cab2.rotation.y = Math.PI; scene.add(cab2);
  world.colliders.push({ x0: 3.1, x1: 3.78, z0: -2.1, z1: -0.9 });
  items.push({ id: 'cablebox2', kind: 'cablebox', label: 'Kabel stendi (server xonasi)', stand: V(4.3, 0, -1.5), center: V(3.45, 0.85, -1.5) });
  // ---- 215-xona: 42U server shkafi ----
  const rack2 = new THREE.Group(); rack2.position.set(7.85, 0, 0.2); rack2.rotation.y = -Math.PI / 2; scene.add(rack2);
  const cabM = new THREE.MeshStandardMaterial({ color: 0x1b2028, metalness: 0.55, roughness: 0.4 });
  const W2 = 0.62, D2 = 1.0, H2 = 2.05;
  for (const [w, h, d, x, y, z] of [[0.03, H2, D2, -W2 / 2, H2 / 2, -D2 / 2], [0.03, H2, D2, W2 / 2, H2 / 2, -D2 / 2], [W2, 0.04, D2, 0, H2, -D2 / 2], [W2, 0.08, D2, 0, 0.04, -D2 / 2], [W2, H2, 0.02, 0, H2 / 2, -D2]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cabM); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; rack2.add(m);
  }
  // shishali eshik (ochiq)
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.012, H2 - 0.1, W2 - 0.04), new THREE.MeshStandardMaterial({ color: 0x9fb6cc, transparent: true, opacity: 0.22, metalness: 0.3, roughness: 0.05 }));
  const hinge = new THREE.Group(); hinge.position.set(W2 / 2, 0, 0.02); hinge.rotation.y = -Math.PI * 0.62; glass.position.set(0, H2 / 2, (W2 - 0.04) / 2); hinge.add(glass); rack2.add(hinge);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.03, H2 - 0.08, 0.03), cabM); doorFrame.position.set(0, H2 / 2, W2 - 0.05); hinge.add(doorFrame);
  world.colliders.push({ x0: 7.8, x1: 8.88, z0: -0.15, z1: 0.55 });
  const U1 = 0.04445, u0 = 1.66, at = k => u0 - k * U1;                 // k — yuqoridan nechanchi U
  for (const [n, k, dep] of [['R2', 2, 0.3], ['SW2', 4, 0.26], ['Server0', 9, 0.72], ['PP215', 6.5, 0.1]]) { const u = mountUnit(rack2, net.byName(n), net, 0.48, dep, 0x2b333e); u.group.position.y = at(k); units.push(u); }
  for (const [id, k] of [['patch24', 0], ['cable1u', 1], ['cable1u', 3], ['blank1u', 5], ['blank1u', 8], ['blank1u', 10], ['blank1u', 11]]) decorPanel(rack2, id, 0.06).group.position.y = at(k);
  decorPanel(rack2, 'ups1500').group.position.y = 0.2;
  rackItem('rack2', 'Server shkafi (R2, SW2, Server0)', ['R2', 'SW2', 'PP215', 'Server0'], V(6.85, 0, 0.2), V(7.85, 1.35, 0.2));
  const sItem = items.find(i => i.id === 'rack2'); sItem.console = 'Server0';
  return { items, units };
}
export { mountUnit };
