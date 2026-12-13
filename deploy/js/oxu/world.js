// OXU (Osiyo Xalqaro Universiteti) binosi: 214-xona — Kompyuter tarmoqlari laboratoriyasi, yo'lak,
// 215-xona — Server xonasi. Hamma tekstura kod bilan chiziladi, logo — img/oxu-logo.webp.
import * as THREE from 'three';

export const H = 3.2;                                      // shift balandligi
export const R1 = { x0: -12, x1: 0, z0: -4.5, z1: 4.5 };    // laboratoriya
export const COR = { x0: 0, x1: 3, z0: -4.5, z1: 4.5 };     // yo'lak
export const R2 = { x0: 3, x1: 9, z0: -4.5, z1: 4.5 };      // server xonasi
export const DOORS = [{ x: 0, z: 2.9, w: 1.2 }, { x: 3, z: 2.9, w: 1.2 }];
export const NAVY = '#2b365e';

const tex = (w, h, draw, rep) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};
const noise = (g, w, h, a, n = 9000) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } };

export function buildWorld(scene) {
  const colliders = [], walls = new THREE.Group(), anchors = {}; scene.add(walls);
  const box = (w, h, d, mat, x, y, z, coll = true, parent = scene) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m);
    if (coll) colliders.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
    return m;
  };
  // ---- materiallar ----
  const wallTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#eef0f3'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.05); }, [4, 1]);
  const wallM = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.92 });
  const paneM = new THREE.MeshStandardMaterial({ color: NAVY, roughness: 0.7 });           // pastki panel (OXU ko'k)
  const floorTex = tex(1024, 1024, (g, w, h) => {
    const n = 8, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 214 + Math.random() * 14; g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; g.fillRect(i * s, j * s, s, s); }
    noise(g, w, h, 0.08, 40000); g.strokeStyle = 'rgba(90,90,90,.35)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  }, [6, 4.5]);
  const floorM = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55, metalness: 0.05 });
  const raisedTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#c9ced6'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.07, 15000); g.strokeStyle = '#7b8494'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { g.fillStyle = 'rgba(60,70,90,.25)'; g.beginPath(); g.arc(40 + i * 40, 40 + j * 40, 5, 0, 7); g.fill(); } }, [10, 15]);
  const ceilTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#f7f7f5'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.06, 20000); g.strokeStyle = '#c9c9c4'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); }, [20, 9]);
  const doorM = new THREE.MeshStandardMaterial({ map: tex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#8a5a35'); gr.addColorStop(1, '#a06b42'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(60,30,10,${Math.random() * 0.25})`; g.beginPath(); g.moveTo(Math.random() * w, 0); g.bezierCurveTo(Math.random() * w, h / 3, Math.random() * w, h * 2 / 3, Math.random() * w, h); g.stroke(); } g.strokeStyle = 'rgba(50,25,10,.5)'; g.lineWidth = 4; g.strokeRect(24, 24, w - 48, h * 0.42); g.strokeRect(24, h * 0.5, w - 48, h * 0.45); }), roughness: 0.6 });
  const metalM = new THREE.MeshStandardMaterial({ color: 0xb8bec7, metalness: 0.7, roughness: 0.35 });

  // ---- pol va shift ----
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(R1.x1 - R1.x0 + COR.x1 - COR.x0, 9), floorM); floor.rotation.x = -Math.PI / 2; floor.position.set((R1.x0 + COR.x1) / 2, 0, 0); floor.receiveShadow = true; scene.add(floor);
  const rf = new THREE.Mesh(new THREE.PlaneGeometry(R2.x1 - R2.x0, 9), new THREE.MeshStandardMaterial({ map: raisedTex, roughness: 0.6, metalness: 0.2 })); rf.rotation.x = -Math.PI / 2; rf.position.set((R2.x0 + R2.x1) / 2, 0.002, 0); rf.receiveShadow = true; scene.add(rf);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(21, 9), new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(-1.5, H, 0); scene.add(ceil);

  // ---- devorlar (eshik o'rinlari bilan) ----
  const T = 0.2;
  const wallSeg = (x0, z0, x1, z1) => { const w = Math.abs(x1 - x0) || T, d = Math.abs(z1 - z0) || T; box(w, H, d, wallM, (x0 + x1) / 2, H / 2, (z0 + z1) / 2, true, walls); };
  const wallZ = (z, x0, x1) => wallSeg(x0, z, x1, z);                 // z = const
  const wallX = (x, z0, z1, door) => {                               // x = const, eshik bilan
    if (!door) return wallSeg(x, z0, x, z1);
    const a = door.z - door.w / 2, b = door.z + door.w / 2;
    wallSeg(x, z0, x, a); wallSeg(x, b, x, z1); box(T, H - 2.2, door.w, wallM, x, 2.2 + (H - 2.2) / 2, door.z, false, walls);
    // eshik romi va ochiq eshik tabaqasi
    const fr = new THREE.MeshStandardMaterial({ color: 0x5b3b22, roughness: 0.5 });
    box(0.26, 0.08, door.w + 0.16, fr, x, 2.24, door.z, false); box(0.26, 2.24, 0.08, fr, x, 1.12, a - 0.04, false); box(0.26, 2.24, 0.08, fr, x, 1.12, b + 0.04, false);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.15, door.w - 0.04), doorM); leaf.castShadow = true;
    const hinge = new THREE.Group(); hinge.position.set(x + 0.1, 0, a); hinge.rotation.y = Math.PI * 0.5; leaf.position.set(0, 1.08, (door.w - 0.04) / 2); hinge.add(leaf); scene.add(hinge);
    colliders.push({ x0: x + 0.08, x1: x + 0.12 + door.w, z0: a - 0.06, z1: a + 0.06 });
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), metalM); knob.position.set(0.05, 1.0, door.w - 0.12); hinge.add(knob);
  };
  wallZ(-4.5 - T / 2, -12.2, 9.2); wallZ(4.5 + T / 2, -12.2, 9.2);
  wallX(-12 - T / 2, -4.5, 4.5); wallX(9 + T / 2, -4.5, 4.5);
  wallX(0, -4.5, 4.5, DOORS[0]); wallX(3, -4.5, 4.5, DOORS[1]);
  // pastki panellar (OXU ko'k rangi) va plintus
  const dado = (x0, z0, x1, z1, nx, nz) => { const L = Math.hypot(x1 - x0, z1 - z0), m = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.9), paneM); m.position.set((x0 + x1) / 2 + nx * 0.105, 0.45, (z0 + z1) / 2 + nz * 0.105); m.rotation.y = Math.atan2(nx, nz); scene.add(m);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff })); s.position.set(m.position.x + nx * 0.002, 0.92, m.position.z + nz * 0.002); s.rotation.y = m.rotation.y; scene.add(s); };
  dado(-12, -4.5, 0, -4.5, 0, 1); dado(-12, 4.5, 0, 4.5, 0, -1); dado(-12, -4.5, -12, 4.5, 1, 0); dado(0, -4.5, 0, 2.3, -1, 0); dado(0, 3.5, 0, 4.5, -1, 0);
  dado(0, -4.5, 3, -4.5, 0, 1); dado(0, 4.5, 3, 4.5, 0, -1);

  // ---- logo va yozuvlar ----
  const logoTex = new THREE.TextureLoader().load('img/oxu-logo.webp'); logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 8;
  const plane = (w, h, mat, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const logoMat = new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, alphaTest: 0.05, roughness: 0.5 });
  const logo = (h, x, y, z, ry) => plane(h * 0.77, h, logoMat, x, y, z, ry);
  const sign = (lines, w, h, opt = {}) => tex(Math.round(w * 400), Math.round(h * 400), (g, W, Hh) => {
    g.fillStyle = opt.bg || NAVY; g.fillRect(0, 0, W, Hh);
    if (opt.border !== false) { g.strokeStyle = opt.fg || '#fff'; g.lineWidth = 6; g.strokeRect(12, 12, W - 24, Hh - 24); }
    g.fillStyle = opt.fg || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach(([t, sz, wt = 700, fam = 'Segoe UI, Arial'], i) => { g.font = `${wt} ${sz}px ${fam}`; g.fillText(t, W / 2, Hh * (i + 1) / (lines.length + 1)); });
  });
  const signM = (lines, w, h, opt) => new THREE.MeshStandardMaterial({ map: sign(lines, w, h, opt), roughness: 0.55 });
  // 214-xona: old devor — katta logo va universitet nomi
  logo(1.35, -12 + 0.11, 2.2, 3.0, Math.PI / 2);
  plane(3.2, 0.5, signM([['OSIYO XALQARO UNIVERSITETI', 74, 800, 'Georgia, serif'], ['ASIA INTERNATIONAL UNIVERSITY', 40, 600]], 3.2, 0.5, { border: false }), -12 + 0.11, 2.75, -0.6, Math.PI / 2);
  // yon devorlarda logolar
  logo(0.95, -6, 2.3, 4.5 - 0.11, Math.PI); logo(0.95, -6, 2.3, -4.5 + 0.11, 0);
  // yo'lak: katta logo, xona lavhalari
  logo(1.6, 1.5, 1.85, -4.5 + 0.11, 0);
  plane(2.4, 0.34, signM([['OSIYO XALQARO UNIVERSITETI', 62, 800, 'Georgia, serif']], 2.4, 0.34, { border: false }), 1.5, 2.95, -4.5 + 0.11, 0);
  plane(0.5, 0.3, signM([['214', 70], ['Kompyuter tarmoqlari lab.', 26, 600]], 0.5, 0.3), 0.11, 1.75, 1.95, Math.PI / 2);
  plane(0.5, 0.3, signM([['215', 70], ['Server xonasi', 30, 600]], 0.5, 0.3), 3 - 0.11, 1.75, 1.95, -Math.PI / 2);
  plane(0.5, 0.3, signM([['215', 70], ['Server xonasi', 30, 600]], 0.5, 0.3), 3 + 0.11, 1.75, 3.85, Math.PI / 2); // ichkaridan
  // 215-xona: logo va ogohlantirish
  logo(1.1, 9 - 0.11, 2.1, -2.6, -Math.PI / 2);
  plane(0.7, 0.42, signM([['DIQQAT!', 60, 800], ['Faqat ruxsat etilgan xodimlar', 26, 600]], 0.7, 0.42, { bg: '#f6c343', fg: '#1f2937' }), 9 - 0.11, 1.6, 2.6, -Math.PI / 2);

  // ---- derazalar (tashqarida — Buxoro osmoni) ----
  const skyTex = tex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fa7dc'); gr.addColorStop(0.7, '#cfe3f3'); gr.addColorStop(1, '#e9dcc0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#c7a77a'; for (let i = 0; i < 9; i++) { const x = i * 60 + Math.random() * 20, bh = 60 + Math.random() * 90; g.fillRect(x, h - bh, 50, bh); } g.fillStyle = '#4c8b3f'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(Math.random() * w, h - 20 - Math.random() * 30, 18 + Math.random() * 16, 0, 7); g.fill(); } });
  const skyM = new THREE.MeshBasicMaterial({ map: skyTex });
  const frameM = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.4 });
  for (const x of [-10, -6.5, -3]) {
    plane(1.8, 1.5, skyM, x, 1.85, 4.5 - 0.09, Math.PI);
    box(1.9, 0.07, 0.06, frameM, x, 1.1, 4.5 - 0.12, false); box(1.9, 0.07, 0.06, frameM, x, 2.6, 4.5 - 0.12, false); box(0.06, 1.55, 0.06, frameM, x, 1.85, 4.5 - 0.12, false);
    box(0.07, 1.55, 0.06, frameM, x - 0.93, 1.85, 4.5 - 0.12, false); box(0.07, 1.55, 0.06, frameM, x + 0.93, 1.85, 4.5 - 0.12, false);
    box(2.0, 0.04, 0.22, frameM, x, 1.06, 4.5 - 0.15, false);
  }

  // ---- shiftdagi chiroqlar (LED panellar) ----
  const lampM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const [x, z] of [[-10, -2], [-10, 2], [-6.5, -2], [-6.5, 2], [-3, -2], [-3, 2], [1.5, -2], [1.5, 2], [6, -2], [6, 2]]) {
    const p = plane(1.1, 0.6, lampM, x, H - 0.01, z, 0); p.rotation.x = Math.PI / 2;
  }
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa0aa, 2.1));
  const sun = new THREE.DirectionalLight(0xfff2dd, 1.4); sun.position.set(-4, 7, 9); sun.target.position.set(-4, 0, 0); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 8, bottom: -8, near: 1, far: 25 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;

  // ---- 214-xona: doska, o'qituvchi joyi, stullar ----
  const boardTex = tex(1600, 700, (g, w, h) => {
    g.fillStyle = '#fbfbfb'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.03, 8000);
    g.strokeStyle = '#1d4ed8'; g.fillStyle = '#1d4ed8'; g.lineWidth = 4; g.font = '600 44px Segoe Print, Comic Sans MS, cursive';
    g.fillText('Mavzu: LAN va server bilan ulanish', 60, 80);
    g.font = '32px Segoe Print, Comic Sans MS, cursive'; g.fillStyle = '#111827';
    ['1) PC ↔ Server: kesishgan (cross-over) kabel', '2) IP: 192.168.10.0 /24', '   Server 192.168.10.10   PC1 192.168.10.11', '3) netsh interface ip set address ...', '4) ping 192.168.10.10', '5) R1: interface fa0/0 → ip address → no shutdown'].forEach((t, i) => g.fillText(t, 60, 150 + i * 52));
    const nd = (x, y, t) => { g.strokeStyle = '#b91c1c'; g.strokeRect(x - 70, y - 30, 140, 60); g.fillStyle = '#b91c1c'; g.font = '30px Segoe Print, cursive'; g.fillText(t, x - 52, y + 10); };
    nd(1100, 200, 'Server'); nd(1100, 420, 'PC1'); nd(1400, 420, 'R1'); g.strokeStyle = '#b91c1c'; g.beginPath(); g.moveTo(1100, 230); g.lineTo(1100, 390); g.stroke(); g.setLineDash([10, 8]); g.beginPath(); g.moveTo(1170, 420); g.lineTo(1330, 420); g.stroke();
    g.fillStyle = '#111827'; g.font = '26px Segoe Print, cursive'; g.fillText('cross-over', 1115, 320); g.fillText('konsol', 1210, 400);
  });
  plane(3.6, 1.5, new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.25 }), -12 + 0.12, 1.65, -2.4, Math.PI / 2);
  box(0.05, 1.6, 3.7, metalM, -12 + 0.09, 1.65, -2.4, false);
  // o'qituvchi podiumi
  const podM = new THREE.MeshStandardMaterial({ color: 0x9c7a55, roughness: 0.7 });
  box(2.4, 0.12, 8.6, podM, -10.8, 0.06, 0, false);
  // stullar
  anchors.chair = (x, z, ry) => {
    const g = new THREE.Group(), blk = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.7 }), fab = new THREE.MeshStandardMaterial({ color: 0x23305a, roughness: 0.9 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.46), fab); seat.position.y = 0.4; const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.55, 0.06), fab); back.position.set(0, 0.74, -0.22);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.32), blk); pole.position.y = 0.2;
    g.add(seat, back, pole); for (let i = 0; i < 5; i++) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.3), blk); leg.position.set(Math.sin(i * 1.2566) * 0.15, 0.05, Math.cos(i * 1.2566) * 0.15); leg.rotation.y = i * 1.2566; g.add(leg); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g;
  };

  // ---- yo'lak: o'rindiq va gul ----
  const bench = new THREE.MeshStandardMaterial({ color: 0x7c5a3c, roughness: 0.6 });
  box(1.6, 0.06, 0.4, bench, 1.5, 0.45, 4.15, true); box(0.06, 0.45, 0.4, metalM, 0.8, 0.22, 4.15, false); box(0.06, 0.45, 0.4, metalM, 2.2, 0.22, 4.15, false);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 20), new THREE.MeshStandardMaterial({ color: 0xe7e5e4 })); pot.position.set(2.6, 0.2, -4.1); scene.add(pot);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), new THREE.MeshStandardMaterial({ color: 0x3f7d3a, flatShading: true })); leaves.position.set(2.6, 0.85, -4.1); leaves.scale.y = 1.4; scene.add(leaves);
  colliders.push({ x0: 2.35, x1: 2.85, z0: -4.4, z1: -3.85 });

  // ---- 215-xona: konditsioner, o't o'chirgich, kabel lotogi ----
  box(1.0, 0.32, 0.24, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }), 6, 2.6, -4.5 + 0.14, false);
  const ext = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 16), new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.4 })); ext.position.set(8.8, 0.3, 3.9); scene.add(ext);
  box(0.32, 0.06, 5.4, metalM, 7.8, 2.75, 1.0, false);
  // ---- bannerlar (foydalanuvchi rasmlari) ----
  const imgTex = url => { const t = new THREE.TextureLoader().load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const posters = [];
  const banner = (url, w, h, x, y, z, ry) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); posters.push({ g, w: w + 0.1, h: h + 0.1, url, label: 'Banner', html: '' });
    const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.03), new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.4, roughness: 0.4 })); fr.position.z = 0.01; g.add(fr);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: imgTex(url), toneMapped: false })); p.position.z = 0.03; g.add(p);
  };
  banner('img/banner-network.png', 2.4, 1.2, -0.12, 2.38, -1.0, -Math.PI / 2);     // 214-xona, sharqiy devor
  banner('img/banner-tech.webp', 2.5, 1.0, 1.5, 2.25, 4.5 - 0.12, Math.PI);          // yo'lak
  // ---- portretlar: fotodan qalam bilan chizilgan uslub (devorga chizilgandek) va yonida so'zlari ----
  const sketch = url => {
    const c = document.createElement('canvas'); c.width = 600; c.height = 720; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const g = c.getContext('2d'); g.fillStyle = '#f3efe6'; g.fillRect(0, 0, 600, 720);
    const im = new Image(); im.onload = () => {
      const s = Math.max(560 / im.width, 680 / im.height), w = im.width * s, h = im.height * s, x = (600 - w) / 2, y = (720 - h) / 2 + 10;
      const a = document.createElement('canvas'); a.width = 600; a.height = 720; const ga = a.getContext('2d');
      ga.filter = 'grayscale(1) contrast(1.15)'; ga.drawImage(im, x, y, w, h);
      const b = document.createElement('canvas'); b.width = 600; b.height = 720; const gb = b.getContext('2d');
      gb.filter = 'grayscale(1) invert(1) blur(5px)'; gb.drawImage(im, x, y, w, h);
      ga.filter = 'none'; ga.globalCompositeOperation = 'color-dodge'; ga.drawImage(b, 0, 0);          // qalam chizig'i effekti
      g.fillStyle = '#f3efe6'; g.fillRect(0, 0, 600, 720); g.globalAlpha = 0.92; g.drawImage(a, 0, 0); g.globalAlpha = 1;
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 600, 720); g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(80,70,60,${Math.random() * 0.05})`; g.fillRect(Math.random() * 600, Math.random() * 720, 1.5, 1.5); }
      t.needsUpdate = true;
    };
    im.src = url; return t;
  };
  const quote = (lines, w, h) => tex(Math.round(w * 700), Math.round(h * 700), (g, W, Hh) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, Hh); g.fillStyle = NAVY; g.fillRect(0, 0, 10, Hh);
    let y = 80; for (const [t, sz, wt, col, fam] of lines) {
      g.font = `${wt || 400} ${sz}px ${fam || 'Georgia, serif'}`; g.fillStyle = col || '#1f2937';
      const words = t.split(' '); let line = '';
      for (const wd of words) { const tst = line ? line + ' ' + wd : wd; if (g.measureText(tst).width > W - 90) { g.fillText(line, 50, y); y += sz * 1.28; line = wd; } else line = tst; }
      g.fillText(line, 50, y); y += sz * 1.28 + 18;
    }
  });
  const portrait = (url, name, x, z, ry, lines) => {
    const g = new THREE.Group(); g.position.set(x, 1.75, z); g.rotation.y = ry; scene.add(g);
    posters.push({ g: g, w: 3.2, h: 1.5, url, label: name, html: lines.map(([t, sz]) => sz >= 40 ? `<h3>${t}</h3>` : `<p>${t}</p>`).join(''), dx: 0.9 });
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.0, 0.05), new THREE.MeshStandardMaterial({ color: 0x5b3b22, roughness: 0.5 })); fr.position.z = 0.02; g.add(fr);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.86), new THREE.MeshBasicMaterial({ map: sketch(url) })); pic.position.z = 0.05; g.add(pic);
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.12), new THREE.MeshStandardMaterial({ map: sign([[name, 23, 700, 'Georgia, serif']], 0.84, 0.12, { border: false }) })); nm.position.set(0, -0.58, 0.02); g.add(nm);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), new THREE.MeshBasicMaterial({ map: quote(lines, 1.9, 1.3), toneMapped: false })); q.position.set(1.45, -0.1, 0.02); g.add(q);
  };
  portrait('img/portrait-jobs.png', 'Stiv Jobs (1955–2011)', -11.0, -4.5 + 0.12, 0, [
    ['«Innovatsiya yetakchini ergashuvchidan ajratib turadi.»', 74, 700, '#111827'],
    ['«Och qoling, telba qoling.» — Stay hungry, stay foolish', 58, 400, '#1f2937'],
    ['Apple asoschilaridan biri: Macintosh, iPod, iPhone va iPad — kompyuter va mobil qurilmalarni hamma uchun qulay qildi.', 48, 400, '#1f2937', 'Segoe UI, Arial']
  ]);
  portrait('img/portrait-bemer.png', 'Bob Bemer (1920–2004)', -3.6, -4.5 + 0.12, 0, [
    ['«ASCII ning otasi»', 76, 700, '#111827'],
    ['Kompyuterlar matn almashadigan ASCII kodlash standartini yaratishda bosh rol o\'ynagan; ESC (Escape) belgisi va teskari chiziq ( \\ ) ni taklif qilgan.', 48, 400, '#1f2937', 'Segoe UI, Arial'],
    ['1971-yildayoq «2000-yil muammosi» (Y2K) haqida birinchilardan bo\'lib ogohlantirgan.', 48, 400, '#1f2937', 'Segoe UI, Arial']
  ]);
  return { colliders, walls, anchors, signM, logo, box, plane, tex, posters };
}
