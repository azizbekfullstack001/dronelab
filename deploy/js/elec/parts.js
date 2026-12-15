// Elektr detallari: avtomat, UZO, DIN reyka, shchit, rozetka, vyklyuchatel, chiroq, quti, sim.
import { THREE, M, rbox, mesh, cyl, labelTex, cv, tex, wireMat, CORE, stripeTex } from './gfx.js';

export const MODW = 0.018, DH = 0.09, DD = 0.045;
const lbl = new Map();
function cached(key, w, h, fn) { if (!lbl.has(key)) lbl.set(key, labelTex(w, h, fn)); return lbl.get(key); }
const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.4 });
const termMat = new THREE.MeshStandardMaterial({ color: 0x70747a, roughness: 0.5, metalness: 0.4 });
const screwMat = new THREE.MeshStandardMaterial({ color: 0xcfd3d6, roughness: 0.3, metalness: 0.95 });
const slotMat = new THREE.MeshBasicMaterial({ color: 0x0a0a0a });

function terminal(x, y, dirY) { // vint kallagi old tomonda, sim kirish teshigi yuqori/pastdan
  const g = new THREE.Group();
  g.add(mesh(rbox(0.0145, 0.016, 0.014, 0.002, 0.0008), termMat, 0, 0, 0));
  const sc = cyl(0.0052, 0.003, screwMat, 0, 0, 0.0085, 'z', 18); g.add(sc); g.userData.screw = sc;
  g.add(mesh(new THREE.BoxGeometry(0.0075, 0.0011, 0.0012), slotMat, 0, 0, 0.0102, false)); g.add(mesh(new THREE.BoxGeometry(0.0011, 0.0075, 0.0012), slotMat, 0, 0, 0.0102, false));
  const hole = mesh(new THREE.BoxGeometry(0.009, 0.0016, 0.008), slotMat, 0, dirY * 0.0085, 0.001, false); g.add(hole);
  g.position.set(x, y, 0); return g;
}

export function makeMCB(rating = 16) {
  const g = new THREE.Group(), w = MODW - 0.0004;
  g.add(mesh(rbox(w, DH, DD, 0.002, 0.001), bodyMat, 0, 0, 0));
  g.add(mesh(rbox(w - 0.0016, 0.054, 0.006, 0.002, 0.0008), bodyMat, 0, 0, DD / 2 + 0.002));
  const lab = cached('mcb' + rating, 128, 220, (c, W, H) => { c.fillStyle = '#ecebe3'; c.fillRect(0, 0, W, H); c.fillStyle = '#151515'; c.textAlign = 'center'; c.font = '800 44px Archivo, Arial'; c.fillText('C' + rating, W / 2, 62); c.font = '600 20px Arial'; c.fillText('6000', W / 2, 98); c.fillRect(14, 112, W - 28, 2); c.font = '500 17px Arial'; c.fillText('230/400V~', W / 2, 140); c.fillText('IEC 60898', W / 2, 168); c.fillText('1P', W / 2, 198); });
  const face = mesh(new THREE.PlaneGeometry(w - 0.0028, 0.05), new THREE.MeshStandardMaterial({ map: lab, roughness: 0.5 }), 0, -0.002, DD / 2 + 0.0053, false); g.add(face);
  // dasta
  const lev = new THREE.Group(), lb = mesh(rbox(0.0105, 0.021, 0.013, 0.0018, 0.0008), new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.5 }), 0, 0, 0.004); lev.add(lb);
  lev.position.set(0, 0.0165, DD / 2 + 0.004); g.add(lev); g.userData.lever = lev;
  const ind = mesh(new THREE.PlaneGeometry(0.006, 0.0042), new THREE.MeshStandardMaterial({ color: 0x1fa447, emissive: 0x0a5a22, roughness: 0.4 }), 0, 0.034, DD / 2 + 0.0053, false); g.add(ind); g.userData.ind = ind;
  const tt = terminal(0, DH / 2 - 0.006, +1), tb = terminal(0, -DH / 2 + 0.006, -1); tt.position.z = DD / 2 - 0.012; tb.position.z = DD / 2 - 0.012; g.add(tt, tb);
  g.userData.terms = { top: tt, bot: tb }; g.userData.kind = 'mcb'; g.userData.rating = rating; g.userData.modules = 1; g.userData.on = false;
  g.userData.setOn = (on) => { g.userData.on = on; lev.rotation.x = on ? -0.42 : 0.42; lev.position.y = on ? 0.0185 : 0.0145; ind.material.color.set(on ? 0xd8281c : 0x1fa447); ind.material.emissive.set(on ? 0x6a0f0a : 0x0a5a22); };
  g.userData.setOn(false); return g;
}
export function makeRCD(rating = 40) {
  const g = new THREE.Group(), w = MODW * 2 - 0.0004;
  g.add(mesh(rbox(w, DH, DD, 0.002, 0.001), bodyMat, 0, 0, 0));
  g.add(mesh(rbox(w - 0.002, 0.058, 0.006, 0.002, 0.0008), bodyMat, 0, 0, DD / 2 + 0.002));
  const lab = cached('rcd' + rating, 256, 230, (c, W, H) => { c.fillStyle = '#ecebe3'; c.fillRect(0, 0, W, H); c.fillStyle = '#151515'; c.textAlign = 'center'; c.font = '800 36px Archivo, Arial'; c.fillText('2P  ' + rating + ' A', W * 0.5, 44); c.font = '700 26px Arial'; c.fillText('30 mA  AC', W * 0.5, 82); c.font = '500 18px Arial'; c.fillText('230V~   IEC 61008', W * 0.5, 112); c.fillStyle = '#1f5fd0'; c.fillRect(20, 128, W - 40, 3); c.fillStyle = '#151515'; c.fillText('1   N        2   N', W * 0.5, 160); c.font = '700 20px Arial'; c.fillText('UZO / RCD', W * 0.5, 200); });
  g.add(mesh(new THREE.PlaneGeometry(w - 0.003, 0.056), new THREE.MeshStandardMaterial({ map: lab, roughness: 0.5 }), 0, -0.0015, DD / 2 + 0.0053, false));
  const lev = new THREE.Group(); lev.add(mesh(rbox(0.012, 0.021, 0.013, 0.0018, 0.0008), new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.5 }), 0, 0, 0.004)); lev.position.set(-0.0085, 0.0215, DD / 2 + 0.004); g.add(lev); g.userData.lever = lev;
  const test = mesh(cyl(0.0042, 0.004, new THREE.MeshStandardMaterial({ color: 0xf0c000, roughness: 0.4 }), 0, 0, 0, 'z', 16).geometry, new THREE.MeshStandardMaterial({ color: 0xf0c000, roughness: 0.4 }), 0.0105, 0.0185, DD / 2 + 0.0065); test.rotation.x = Math.PI / 2; g.add(test); g.userData.test = test;
  const ind = mesh(new THREE.PlaneGeometry(0.006, 0.0042), new THREE.MeshStandardMaterial({ color: 0x1fa447, emissive: 0x0a5a22 }), 0.0105, 0.0335, DD / 2 + 0.0053, false); g.add(ind); g.userData.ind = ind;
  const t = { tl: terminal(-0.0088, DH / 2 - 0.006, +1), tr: terminal(0.0088, DH / 2 - 0.006, +1), bl: terminal(-0.0088, -DH / 2 + 0.006, -1), br: terminal(0.0088, -DH / 2 + 0.006, -1) };
  for (const k in t) { t[k].position.z = DD / 2 - 0.012; g.add(t[k]); }
  g.userData.terms = t; g.userData.kind = 'rcd'; g.userData.rating = rating; g.userData.modules = 2; g.userData.on = false;
  g.userData.setOn = (on) => { g.userData.on = on; lev.rotation.x = on ? -0.42 : 0.42; lev.position.y = on ? 0.0235 : 0.0195; ind.material.color.set(on ? 0xd8281c : 0x1fa447); ind.material.emissive.set(on ? 0x6a0f0a : 0x0a5a22); };
  g.userData.setOn(false); return g;
}
// N yoki PE shinasi (3 modul, 6 vint)
export function makeBar(kind) {
  const g = new THREE.Group(), w = MODW * 3 - 0.0004;
  g.add(mesh(rbox(w, 0.034, 0.03, 0.002, 0.0008), new THREE.MeshStandardMaterial({ color: kind === 'N' ? 0x3c78e8 : 0x32a83c, roughness: 0.45 }), 0, 0, 0));
  g.add(mesh(rbox(w - 0.004, 0.012, 0.031, 0.0015, 0.0006), M.brass, 0, 0, 0.0));
  const ts = [];
  for (let i = 0; i < 6; i++) { const x = -w / 2 + 0.0053 + i * (w - 0.0106) / 5; g.add(cyl(0.0031, 0.003, screwMat, x, 0, 0.016, 'z', 14)); g.add(mesh(new THREE.BoxGeometry(0.0045, 0.0008, 0.001), slotMat, x, 0, 0.0176, false)); ts.push(x); }
  const tx = labelTex(64, 32, (c, W, H) => { c.fillStyle = kind === 'N' ? '#2a62d8' : '#e8d000'; c.fillRect(0, 0, W, H); c.fillStyle = kind === 'N' ? '#fff' : '#117a2a'; c.font = '800 26px Arial'; c.textAlign = 'center'; c.fillText(kind, W / 2, 25); });
  g.add(mesh(new THREE.PlaneGeometry(0.016, 0.008), new THREE.MeshBasicMaterial({ map: tx }), 0, 0.0125, 0.0155, false));
  g.userData.kind = kind === 'N' ? 'nbar' : 'pebar'; g.userData.modules = 3; g.userData.termX = ts; g.userData.pos = ts.map(x => new THREE.Vector3(x, 0, 0.0185)); return g;
}
export function makeRail(len) {
  const g = new THREE.Group(), t = tex(cv(512, 64, (c, W, H) => { c.fillStyle = '#b6bcc2'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a3d40'; for (let i = 0; i < 20; i++) { c.beginPath(); c.roundRect(14 + i * 25, 25, 17, 14, 7); c.fill(); } c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, W, 5); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, H - 6, W, 6); }), { rep: [len / 0.5, 1] });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.38, metalness: 0.7 });
  g.add(mesh(new THREE.BoxGeometry(len, 0.035, 0.0012), m, 0, 0, 0.0006)); g.add(mesh(new THREE.BoxGeometry(len, 0.0012, 0.007), M.zinc, 0, 0.0171, 0.0035)); g.add(mesh(new THREE.BoxGeometry(len, 0.0012, 0.007), M.zinc, 0, -0.0171, 0.0035)); return g;
}
export const ENC = { enc6: 6, enc8: 8, enc12: 12, enc18: 18 };
export function encSize(mods) { return { w: mods * MODW + 0.07, h: 0.2 }; }
// Gorizontal yo'naltirilgan "ichkariga o'rnatiladigan" quti: old tomoni +z, devor yuzasida; orqa tomoni devorga kiradi (z<0)
export function makeEnclosure(mods) {
  const { w, h } = encSize(mods), dep = 0.055, g = new THREE.Group(), org = new THREE.MeshStandardMaterial({ color: 0xcf611d, roughness: 0.58 });
  g.add(mesh(rbox(w, h, 0.004, 0.004, 0.001), org, 0, 0, -dep));
  for (const [bw, bh, x, y] of [[w, 0.004, 0, h / 2 - 0.002], [w, 0.004, 0, -h / 2 + 0.002], [0.004, h, -w / 2 + 0.002, 0], [0.004, h, w / 2 - 0.002, 0]]) g.add(mesh(new THREE.BoxGeometry(bw, bh, dep), org, x, y, -dep / 2));
  const rimM = new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.45 });
  for (const [bw, bh, x, y] of [[w + 0.01, 0.007, 0, h / 2 + 0.0035], [w + 0.01, 0.007, 0, -h / 2 - 0.0035], [0.007, h + 0.014, -w / 2 - 0.0035, 0], [0.007, h + 0.014, w / 2 + 0.0035, 0]]) g.add(mesh(rbox(bw, bh, 0.004, 0.001, 0.0006), rimM, x, y, 0.001));
  const rail = makeRail(w - 0.016); rail.position.set(0, 0, -dep + 0.0042); g.add(rail);
  const label = labelTex(256, 64, (c, W, H) => { c.fillStyle = '#f2efe8'; c.fillRect(0, 0, W, H); c.fillStyle = '#222'; c.font = '700 20px Arial'; c.fillText('FLUSH-MOUNTED ENCLOSURE', 10, 26); c.font = '500 16px Arial'; c.fillText(mods + ' MODULES  IP40', 10, 50); for (let i = 0; i < 40; i++) c.fillRect(150 + i * 2.5, 34, i % 3 ? 1 : 2, 24); });
  const lp = mesh(new THREE.PlaneGeometry(0.06, 0.015), new THREE.MeshBasicMaterial({ map: label }), -w / 2 + 0.05, h / 2 - 0.02, -dep + 0.005, false); g.add(lp);
  g.userData = { w, h, dep, mods, railZ: -dep + 0.0042 + 0.0006, x0: -(mods * MODW) / 2 }; return g;
}

export function makeFlushBox() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x8b8f95, roughness: 0.55 }), s = 0.071, d = 0.045, t = 0.003;
  g.add(mesh(new THREE.BoxGeometry(s, s, t), m, 0, 0, -d)); for (const [bw, bh, x, y] of [[s, t, 0, s / 2 - t / 2], [s, t, 0, -s / 2 + t / 2], [t, s, -s / 2 + t / 2, 0], [t, s, s / 2 - t / 2, 0]]) g.add(mesh(new THREE.BoxGeometry(bw, bh, d), m, x, y, -d / 2));
  g.add(mesh(rbox(s + 0.008, 0.005, 0.004, 0.001, 0.0006), m, 0, s / 2 + 0.002, -0.001));
  for (const x of [-0.0285, 0.0285]) { g.add(mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.03, 10).rotateX(Math.PI / 2), M.grey, x, 0, -0.02)); g.add(mesh(new THREE.CircleGeometry(0.0026, 10), slotMat, x, 0, -0.005, false)); }
  g.userData.s = s; return g;
}

// Rozetka (Schuko). origin: devorning old yuzasi, +z old tomon. state: pressed (qutiga o'rnatilgan) yoki hang (simlarda osilgan)
export function makeSocket() {
  const g = new THREE.Group(), body = new THREE.Group(), plate = new THREE.Group();
  body.add(mesh(rbox(0.058, 0.058, 0.03, 0.004, 0.0015), new THREE.MeshStandardMaterial({ color: 0xd9d6cb, roughness: 0.45 }), 0, 0, -0.015));
  for (let i = 0; i < 3; i++) body.add(cyl(0.0035, 0.004, screwMat, -0.016 + i * 0.016, -0.026, -0.006, 'y', 10));
  plate.add(mesh(rbox(0.081, 0.081, 0.011, 0.007, 0.0018), M.white, 0, 0, 0.0));
  plate.add(mesh(new THREE.CylinderGeometry(0.0285, 0.0285, 0.012, 32).rotateX(Math.PI / 2), M.white, 0, 0, 0.001));
  const rim = mesh(new THREE.RingGeometry(0.0235, 0.0285, 32), new THREE.MeshStandardMaterial({ color: 0xdcd9d0, roughness: 0.5 }), 0, 0, 0.0071, false); plate.add(rim);
  plate.add(mesh(new THREE.CircleGeometry(0.0235, 32), M.white, 0, 0, 0.0033, false));
  for (const x of [-0.0095, 0.0095]) { plate.add(mesh(new THREE.CircleGeometry(0.0028, 12), slotMat, x, 0, 0.0036, false)); const ring = mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.0032, 14).rotateX(Math.PI / 2), M.white, x, 0, 0.0052); plate.add(ring); plate.add(mesh(new THREE.CircleGeometry(0.0027, 12), slotMat, x, 0, 0.0069, false)); }
  for (const y of [-0.0225, 0.0225]) plate.add(mesh(new THREE.BoxGeometry(0.0095, 0.0016, 0.005), M.steel, 0, y, 0.0045));
  const cap = (x, y) => plate.add(mesh(new THREE.CircleGeometry(0.0022, 10), M.zinc, x, y, 0.0059, false)); cap(-0.0345, 0.0345); cap(0.0345, -0.0345);
  g.add(body, plate); g.userData = { body, plate, kind: 'socket' }; return g;
}
export function makeSwitch() {
  const g = new THREE.Group(), body = new THREE.Group(), plate = new THREE.Group();
  body.add(mesh(rbox(0.058, 0.058, 0.03, 0.004, 0.0015), new THREE.MeshStandardMaterial({ color: 0xd9d6cb, roughness: 0.45 }), 0, 0, -0.015));
  for (let i = 0; i < 3; i++) body.add(cyl(0.0035, 0.004, screwMat, -0.016 + i * 0.016, -0.026, -0.006, 'y', 10));
  plate.add(mesh(rbox(0.081, 0.081, 0.011, 0.007, 0.0018), M.white, 0, 0, 0));
  const rock = mesh(rbox(0.044, 0.044, 0.008, 0.004, 0.0015), new THREE.MeshStandardMaterial({ color: 0xf6f5f1, roughness: 0.35 }), 0, 0, 0.0088); plate.add(rock); g.userData.rock = rock;
  plate.add(mesh(new THREE.BoxGeometry(0.036, 0.0012, 0.001), slotMat, 0, 0, 0.0132, false)); rock.rotation.x = 0.12;
  g.add(body, plate); g.userData = { body, plate, rock, kind: 'switch', setOn: (on) => { rock.rotation.x = on ? -0.12 : 0.12; } }; return g;
}
export function makeLamp() { // devorga o'rnatiladigan chiroq (bra)
  const g = new THREE.Group(), body = new THREE.Group(), plate = new THREE.Group();
  body.add(mesh(rbox(0.058, 0.058, 0.03, 0.004, 0.0015), new THREE.MeshStandardMaterial({ color: 0xd9d6cb, roughness: 0.45 }), 0, 0, -0.015));
  plate.add(cyl(0.056, 0.012, M.white, 0, 0, 0.004, 'z', 40));
  plate.add(cyl(0.026, 0.05, M.steel, 0, 0, 0.032, 'z', 24));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.029, 24, 16), new THREE.MeshStandardMaterial({ color: 0xf3f0e8, emissive: 0xffc982, emissiveIntensity: 0, roughness: 0.25, transparent: true, opacity: 0.95 })); bulb.position.z = 0.078; plate.add(bulb);
  const light = new THREE.PointLight(0xffcf8f, 0, 6, 1.6); light.position.z = 0.1; plate.add(light);
  g.add(body, plate); g.userData = { body, plate, bulb, light, kind: 'lamp', setOn: (on) => { bulb.material.emissiveIntensity = on ? 3.2 : 0; light.intensity = on ? 3.5 : 0; } }; return g;
}

// ---- simlar ----
const R = { 1.5: 0.0021, 2.5: 0.0025, 4: 0.0030, 6: 0.0036 };
export function tubeWire(pts, hex, sec = 2.5, striped = false) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), r = R[sec] || 0.004, g = new THREE.TubeGeometry(c, Math.max(8, pts.length * 8), r, 8, false);
  let m; if (striped) { const t = stripeTex('#1f9d3b', '#e8d000', 20, 8); t.rotation = Math.PI / 2; t.center.set(0.5, 0.5); m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.45 }); } else m = wireMat(hex);
  const w = mesh(g, m, 0, 0, 0); w.userData.curve = c; return w;
}
export const roleHex = (role) => role === 'L' ? CORE.L : role === 'N' ? CORE.N : CORE.PE;
// Qutidan chiqib turgan 3 tomirli kabel uchi. +z old tomonga chiqadi.
export function makeStub(sec = 2.5) {
  const g = new THREE.Group(), r = R[sec] * 2.3;
  const sheath = mesh(new THREE.CylinderGeometry(r, r, 0.09, 14).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe9e7e1, roughness: 0.5 }), 0, 0, 0.045); g.add(sheath);
  const cores = {}, defs = [['L', -0.011, 0.007], ['N', 0.011, 0.007], ['PE', 0, -0.012]];
  for (const [role, dx, dy] of defs) {
    const pts = [new THREE.Vector3(0, 0, 0.09), new THREE.Vector3(dx * 0.4, dy * 0.4, 0.105), new THREE.Vector3(dx, dy, 0.13)];
    const w = tubeWire(pts, roleHex(role), 1.5, role === 'PE'); g.add(w); cores[role] = { mesh: w, end: pts[2].clone() };
    const tip = mesh(new THREE.CylinderGeometry(0.0007, 0.0007, 0.008, 8).rotateX(Math.PI / 2), M.copper, dx, dy, 0.1345); tip.visible = false; g.add(tip); cores[role].tip = tip;
  }
  g.userData = { sheath, cores, stripped: false, strip() { this.stripped = true; for (const k in cores) cores[k].tip.visible = true; sheath.scale.z = 0.8; sheath.position.z = 0.036; } };
  return g;
}

// ---- ushlab turiladigan buyumlar (inventar) ----
export function makeItemModel(id) {
  const g = new THREE.Group();
  if (id.startsWith('mcb')) { const m = makeMCB(+id.slice(3)); m.rotation.set(0.15, 0.5, 0); m.scale.setScalar(2.2); g.add(m); }
  else if (id.startsWith('rcd')) { const m = makeRCD(+id.slice(3)); m.rotation.set(0.15, 0.5, 0); m.scale.setScalar(2.0); g.add(m); }
  else if (id.startsWith('enc')) { const m = makeEnclosure(ENC[id]); m.rotation.set(0.1, -0.5, 0); m.scale.setScalar(0.8); g.add(m); }
  else if (id.startsWith('cable')) { const sec = id.slice(5).replace('_', '.'); const sp = new THREE.Group(); sp.add(cyl(0.07, 0.09, new THREE.MeshStandardMaterial({ color: 0xece9e2, roughness: 0.45 }), 0, 0, 0, 'y', 28)); sp.add(cyl(0.085, 0.01, M.black, 0, 0.05, 0, 'y', 28)); sp.add(cyl(0.085, 0.01, M.black, 0, -0.05, 0, 'y', 28)); sp.rotation.set(0.5, 0, 0.3); g.add(sp); const tag = labelTex(64, 32, (c, W, H) => { c.fillStyle = '#f2b705'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; c.font = '800 18px Arial'; c.textAlign = 'center'; c.fillText('3x' + sec, W / 2, 22); }); const tg = mesh(new THREE.PlaneGeometry(0.06, 0.03), new THREE.MeshBasicMaterial({ map: tag }), 0, 0.0, 0.071, false); tg.rotation.x = 0; sp.add(tg); }
  else if (id === 'conduit') { const t = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 10, 32), new THREE.MeshStandardMaterial({ map: stripeTex('#2b2f34', '#14161a', 6, 32), roughness: 0.55 })); t.rotation.set(0.5, 0.3, 0); g.add(t); }
  else if (id === 'box') { const m = makeFlushBox(); m.rotation.set(0.5, -0.5, 0); m.scale.setScalar(1.7); m.position.z = 0.04; g.add(m); }
  else if (id === 'socket') { const m = makeSocket(); m.rotation.set(0.4, -0.5, 0); m.scale.setScalar(1.6); g.add(m); }
  else if (id === 'switch') { const m = makeSwitch(); m.rotation.set(0.4, -0.5, 0); m.scale.setScalar(1.6); g.add(m); }
  else if (id === 'lamp') { const m = makeLamp(); m.rotation.set(0.5, -0.6, 0); m.scale.setScalar(1.3); g.add(m); }
  else if (id === 'comb') { const c = new THREE.Group(); c.add(mesh(rbox(0.16, 0.012, 0.008, 0.002), M.copper, 0, 0, 0)); for (let i = 0; i < 8; i++) c.add(mesh(new THREE.BoxGeometry(0.008, 0.03, 0.004), M.copper, -0.07 + i * 0.02, -0.02, 0)); c.rotation.set(0.5, 0.4, 0); g.add(c); }
  else if (id === 'bars') { const a = makeBar('N'), b = makeBar('PE'); a.position.x = -0.04; b.position.x = 0.04; a.scale.setScalar(1.6); b.scale.setScalar(1.6); const w = new THREE.Group(); w.add(a, b); w.rotation.set(0.35, -0.4, 0); g.add(w); }
  return g;
}
