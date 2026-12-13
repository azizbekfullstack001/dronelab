// Saralash stansiyasi 3D modeli: konveyer, robot qo'l, sensorlar, Arduino, LCD, qutilar
import * as THREE from 'three';
import { textTexture } from '../common/scene3d.js';
import { G, BINS, COLORS, binPos, jawGap } from './geom.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o });
const M = {
  alu: std(0xb8c0ca, { metalness: 0.8, roughness: 0.35 }), dark: std(0x2b3038), black: std(0x16181c, { roughness: 0.8 }),
  belt: std(0x22262b, { roughness: 0.95 }), steel: std(0xd5dae0, { metalness: 0.9, roughness: 0.25 }),
  orange: std(0xff8a1f, { roughness: 0.45 }), servoBlue: std(0x1d4ed8), servoBlack: std(0x1a1a1a), pcbBlue: std(0x1565c0),
  pcbGreen: std(0x1b5e20), pcbPurple: std(0x283593), white: std(0xf5f5f5), gold: std(0xd4a640, { metalness: 1, roughness: 0.3 }),
  gray: std(0x8a929c), copper: std(0xb87333, { metalness: 0.8, roughness: 0.35 })
};
const sh = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r, h, m, seg = 24) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

export const STEP_ORDER = ['konveyer', 'qol', 'elektronika', 'ulash', 'kalibr', 'kod', 'ishga'];
export const HOME = { b: 90, s: 90, e: 90, g: 120 };

function beltTexture() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
  const g = cv.getContext('2d');
  g.fillStyle = '#25292e'; g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#1b1e22'; for (let i = 0; i < 256; i += 16) g.fillRect(i, 0, 6, 64);
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 400; i++) g.fillRect(Math.random() * 256, Math.random() * 64, 1, 1);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((G.BELT_X1 - G.BELT_X0) / 0.06, 1);
  return t;
}

function servoBody(mat = M.servoBlue, w = 0.04, h = 0.02, d = 0.036) {
  const g = new THREE.Group();
  g.add(box(w, h, d, mat));
  const ear = box(w + 0.014, 0.003, d * 0.5, mat); ear.position.y = h * 0.25; g.add(ear);
  return g;
}

function openBin(color, w, h, d, t = 0.003) {
  const g = new THREE.Group(); const m = std(color, { roughness: 0.6 });
  g.add(at(box(w, t, d, m), 0, t / 2, 0));
  g.add(at(box(w, h, t, m), 0, h / 2, d / 2 - t / 2)); g.add(at(box(w, h, t, m), 0, h / 2, -d / 2 + t / 2));
  g.add(at(box(t, h, d, m), w / 2 - t / 2, h / 2, 0)); g.add(at(box(t, h, d, m), -w / 2 + t / 2, h / 2, 0));
  return sh(g);
}

function lcdScreen() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 140;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const draw = (lines = ['', ''], bl = true) => {
    const g = cv.getContext('2d');
    g.fillStyle = bl ? '#2f6fe0' : '#13284f'; g.fillRect(0, 0, 512, 140);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 16; c++) { g.fillStyle = bl ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.03)'; g.fillRect(14 + c * 30.5, 14 + r * 60, 27, 52); }
    g.fillStyle = bl ? '#eaf2ff' : '#6b84b5'; g.font = 'bold 44px Consolas, monospace'; g.textBaseline = 'top';
    lines.forEach((l, r) => { for (let c = 0; c < 16; c++) g.fillText((l || '')[c] || ' ', 16 + c * 30.5, 18 + r * 60); });
    tex.needsUpdate = true;
  };
  draw(['', ''], false);
  return { tex, draw, canvas: cv };
}

// part(): yig'iladigan qism. parent — ierarxiyadagi ota obyekt (null = stansiya ildizi)
function part(obj, { step, label, info, parent = null, pos = [0, 0, 0], rot = [0, 0, 0] }) {
  obj.userData = { ...obj.userData, step, label, info, parentObj: parent, final: { pos: new THREE.Vector3(...pos), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)) } };
  return sh(obj);
}

export function makeStation() {
  const root = new THREE.Group();
  const parts = [];
  const add = (o, opt) => { parts.push(part(o, opt)); return o; };
  const zf = G.BELT_Z + G.BELT_W / 2 + 0.006, zn = G.BELT_Z - G.BELT_W / 2 - 0.006; // uzoq / yaqin relslar
  const xc = (G.BELT_X0 + G.BELT_X1) / 2, len = G.BELT_X1 - G.BELT_X0 + 0.03;

  // ---------- 1. Konveyer ----------
  const frame = new THREE.Group();
  [zf, zn].forEach(z => {
    frame.add(at(box(len, 0.026, 0.008, M.alu), xc, G.BELT_Y - 0.016, z));
    [G.BELT_X0 + 0.02, G.BELT_X1 - 0.02, xc].forEach(x => frame.add(at(box(0.016, G.BELT_Y - 0.03, 0.016, M.alu), x, (G.BELT_Y - 0.03) / 2, z)));
  });
  [G.BELT_X0 + 0.02, G.BELT_X1 - 0.02].forEach(x => frame.add(at(box(0.012, 0.012, zf - zn, M.alu), x, 0.012, G.BELT_Z)));
  add(frame, { step: 'konveyer', label: 'Alyumin rama', info: "20×20 mm alyumin profildan yig'ilgan rama. Lenta, roliklar va sensorlar shunga mahkamlanadi. Rama tekis va qattiq bo'lishi kerak — aks holda lenta bir tomonga sirg'anadi." });

  const rollers = [];
  [G.BELT_X0, G.BELT_X1].forEach((x, i) => {
    const r = new THREE.Group();
    const c = cyl(0.012, G.BELT_W + 0.004, M.steel); c.rotation.x = Math.PI / 2; r.add(c);
    const ax = cyl(0.003, zf - zn + 0.02, M.steel, 10); ax.rotation.x = Math.PI / 2; r.add(ax);
    for (let k = 0; k < 6; k++) { const s = box(0.002, 0.024, G.BELT_W, M.gray); s.rotation.z = k * Math.PI / 6; r.add(s); }
    add(r, { step: 'konveyer', label: i ? 'Yetaklovchi rolik' : 'Taranglovchi rolik', pos: [x, G.BELT_Y - 0.013, G.BELT_Z], info: i ? "Motor o'qiga ulangan rolik — lentani tortadi. Diametri 24 mm: bir aylanishda lenta π·24 ≈ 75 mm yuradi." : "Erkin aylanadigan rolik. Vint bilan surib, lentaning tarangligi sozlanadi." });
    rollers.push(r);
  });

  const beltTex = beltTexture();
  const belt = new THREE.Group();
  const top = box(G.BELT_X1 - G.BELT_X0, 0.002, G.BELT_W, new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.95 })); top.position.y = -0.001; belt.add(top);
  belt.add(at(box(G.BELT_X1 - G.BELT_X0, 0.002, G.BELT_W, M.belt), 0, -0.025, 0));
  [G.BELT_X0 - xc, G.BELT_X1 - xc].forEach(x => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.0135, G.BELT_W, 24, 1, true), M.belt); c.rotation.x = Math.PI / 2; c.position.set(x, -0.013, 0); belt.add(c); });
  add(belt, { step: 'konveyer', label: 'Rezina lenta', pos: [xc, G.BELT_Y, G.BELT_Z], info: "Ishqalanishi yuqori rezina lenta. Buyumlar lenta bilan birga harakatlanadi. Lenta tezligi = rolik aylanish tezligi × π × diametr." });

  const motor = new THREE.Group();
  const mb = cyl(0.016, 0.045, M.steel); mb.rotation.x = Math.PI / 2; mb.position.z = 0.032; motor.add(mb);
  const gb = cyl(0.017, 0.022, M.gold); gb.rotation.x = Math.PI / 2; gb.position.z = 0.0; motor.add(gb);
  [-1, 1].forEach(s => motor.add(at(box(0.003, 0.004, 0.004, M.copper), s * 0.006, 0.006, 0.056)));
  add(motor, { step: 'konveyer', label: 'DC motor (12 V, reduktorli)', pos: [G.BELT_X1, G.BELT_Y - 0.013, zf + 0.016], info: "JGA25-370 reduktorli motor: 12 V, ≈100 ayl/min. Reduktor tezlikni kamaytirib, aylantirish kuchini (moment) oshiradi. Tezlik PWM orqali boshqariladi." });

  const mos = new THREE.Group();
  mos.add(box(0.033, 0.0016, 0.024, M.pcbBlue));
  mos.add(at(box(0.01, 0.014, 0.005, M.black), 0, 0.008, -0.006)); mos.add(at(box(0.012, 0.008, 0.01, std(0x2e7d32)), 0.008, 0.005, 0.006));
  add(mos, { step: 'konveyer', label: 'MOSFET moduli (IRF520)', pos: [0.28, 0.0016, 0.17], info: "Arduino pini atigi 20–40 mA beradi, motor esa 300–1000 mA tortadi. MOSFET — elektron kalit: Arduinoning kichik signali (SIG) katta tokni ulaydi. PWM bilan motor tezligi boshqariladi." });

  const reject = openBin(0x6b7280, 0.075, 0.06, 0.11);
  add(reject, { step: 'konveyer', label: 'Chiqindi qutisi', pos: [G.REJECT_X, 0, G.BELT_Z], info: "Lenta oxiriga yetib kelgan buyumlar shu yerga tushadi: rangi noma'lum (masalan, oq) buyumlar yoki robot ulgurmagan buyumlar." });

  // ---------- 2. Robot qo'l ----------
  const base = new THREE.Group();
  base.add(at(cyl(0.05, 0.008, M.dark, 32), 0, 0.004, 0));
  base.add(at(box(0.05, 0.03, 0.03, M.servoBlack), 0, 0.023, 0));
  base.add(at(cyl(0.042, 0.004, M.orange, 32), 0, 0.038, 0));
  add(base, { step: 'qol', label: 'Asos + MG996R servo', pos: [G.BASE_X, 0, G.BASE_Z], info: "Asos stolga mahkamlanadi. Ichidagi MG996R servo (11 kg·sm) butun qo'lni gorizontal aylantiradi: 0°…180°. 90° — lentaga qarab." });

  const yaw = new THREE.Group();
  yaw.add(at(cyl(0.038, 0.006, M.orange, 32), 0, 0.003, 0));
  [-1, 1].forEach(s => yaw.add(at(box(0.03, 0.055, 0.004, M.orange), 0, 0.03, s * 0.026)));
  add(yaw, { step: 'qol', label: 'Aylanma disk', parent: base, pos: [0, 0.04, 0], rot: [0, -Math.PI / 2, 0], info: "Asos servosining shlitsli o'qiga (horn) burab qo'yiladigan disk. Yelka servosi uchun ikki tirgak ham shu yerda." });

  const shoulder = new THREE.Group();
  const ss = servoBody(M.servoBlue); ss.rotation.x = Math.PI / 2; ss.position.z = -0.032; shoulder.add(ss);
  const l1 = box(G.L1, 0.018, 0.006, M.orange); l1.position.set(G.L1 / 2, 0, 0.014); shoulder.add(l1);
  const l1b = box(G.L1, 0.012, 0.006, M.orange); l1b.position.set(G.L1 / 2, 0, -0.014); shoulder.add(l1b);
  const shub = cyl(0.01, 0.036, M.white); shub.rotation.x = Math.PI / 2; shoulder.add(shub);
  add(shoulder, { step: 'qol', label: "Yelka servosi + 1-bo'g'in", parent: yaw, pos: [0, G.H0 - 0.04, 0], rot: [0, 0, Math.PI / 2], info: "MG996R servo 1-bo'g'inni (120 mm) yuqori-pastga ko'taradi. Yelka eng ko'p yuk ko'taradi — shuning uchun kuchli servo kerak." });

  const elbow = new THREE.Group();
  const es = servoBody(M.servoBlue, 0.034, 0.018, 0.03); es.rotation.x = Math.PI / 2; es.position.z = -0.03; elbow.add(es);
  const l2 = box(G.L2, 0.014, 0.006, M.orange); l2.position.set(G.L2 / 2, 0, 0); elbow.add(l2);
  const hub = cyl(0.009, 0.034, M.white); hub.rotation.x = Math.PI / 2; elbow.add(hub);
  add(elbow, { step: 'qol', label: "Tirsak servosi + 2-bo'g'in", parent: shoulder, pos: [G.L1, 0, 0], rot: [0, 0, -Math.PI / 2], info: "MG90S servo 2-bo'g'inni (120 mm) buradi. Yelka va tirsak burchaklari birga qisqich qayerda bo'lishini belgilaydi (kinematika)." });

  const wrist = new THREE.Group();
  wrist.add(at(box(0.012, G.GRIP - 0.012, 0.012, M.orange), 0, -(G.GRIP - 0.012) / 2, 0));
  wrist.add(at(box(0.023, 0.012, 0.024, M.servoBlue), 0.012, -0.012, 0));
  wrist.add(at(box(0.016, 0.004, 0.06, M.orange), 0, -G.GRIP + 0.016, 0));
  const jaws = [-1, 1].map(s => { const j = box(0.014, 0.026, 0.004, M.orange); j.position.set(0, -G.GRIP + 0.002, s * 0.03); wrist.add(j); return j; });
  add(wrist, { step: 'qol', label: 'Qisqich (SG90 servo)', parent: elbow, pos: [G.L2, 0, 0], rot: [0, 0, 0], info: "SG90 mikro servo ikki jag'ni ochib-yopadi. Qisqich doim pastga qaraydi (parallel tortqi mexanizmi). Ochiq ≈120°, yopiq ≈40°." });

  // ---------- 3. Sensorlar va elektronika ----------
  const post = (h) => at(box(0.008, h, 0.008, M.alu), 0, h / 2, 0.012);
  const ir = new THREE.Group();
  ir.add(post(G.BELT_Y + 0.012));
  const irb = new THREE.Group(); irb.position.set(0, G.BELT_Y + 0.012, 0);
  irb.add(box(0.014, 0.032, 0.0016, M.pcbBlue));
  [-1, 1].forEach((s, i) => { const l = cyl(0.0025, 0.006, i ? M.black : std(0xe0f2ff, { roughness: 0.1 }), 12); l.rotation.x = Math.PI / 2; l.position.set(s * 0.0035, -0.006, -0.004); irb.add(l); });
  ir.add(irb);
  add(ir, { step: 'elektronika', label: "IR to'siq sensori (FC-51)", pos: [G.IR_X, 0, zf + 0.012], info: "Infraqizil nur chiqaradi va qaytganini qabul qiladi. Ro'parada buyum bo'lsa OUT = LOW (0), bo'lmasa HIGH (1). Robotga «buyum keldi» deb xabar beradi." });

  const tcs = new THREE.Group();
  tcs.add(post(G.BELT_Y + 0.016));
  const tb = new THREE.Group(); tb.position.set(0, G.BELT_Y + 0.016, 0);
  tb.add(box(0.028, 0.028, 0.0016, M.pcbPurple));
  tb.add(at(box(0.006, 0.006, 0.002, M.black), 0, 0, -0.0016));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.8 })); l.position.set(a * 0.008, b * 0.008, -0.002); tb.add(l); });
  tcs.add(tb);
  add(tcs, { step: 'elektronika', label: 'Rang sensori TCS3200', pos: [G.PICK_X, 0, zf + 0.012], info: "8×8 fotodiod: qizil, yashil, ko'k filtrli va filtrsiz. S2/S3 pinlari filtrni tanlaydi, OUT pinidan esa chastota chiqadi: yorug'lik ko'p → impuls qisqa. 4 ta oq LED buyumni yoritadi." });

  const ard = new THREE.Group();
  ard.add(box(0.069, 0.0016, 0.053, M.pcbBlue));
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.012), new THREE.MeshBasicMaterial({ map: textTexture(['UNO'], { w: 128, h: 48, bg: '#1565c0', fg: '#fff', font: 'bold 30px Segoe UI' }) }));
  lbl.rotation.x = -Math.PI / 2; lbl.position.set(0.008, 0.0012, 0.006); ard.add(lbl);
  ard.add(at(box(0.012, 0.011, 0.016, M.steel), -0.03, 0.006, -0.012)); ard.add(at(box(0.013, 0.011, 0.009, M.black), -0.03, 0.006, 0.016));
  ard.add(at(box(0.045, 0.008, 0.0025, M.black), 0.008, 0.005, -0.024)); ard.add(at(box(0.035, 0.008, 0.0025, M.black), 0.012, 0.005, 0.024));
  ard.add(at(box(0.025, 0.003, 0.007, M.black), 0.0, 0.002, 0.006));
  add(ard, { step: 'elektronika', label: 'Arduino UNO', pos: [-0.3, 0.0016, -0.2], rot: [0, 0.2, 0], info: "Stansiyaning «miyasi»: ATmega328P, 16 MHz. Sensorlarni o'qiydi, rangni aniqlaydi, servolar va konveyerni boshqaradi, natijani LCD ga chiqaradi." });

  const lcd = new THREE.Group();
  const screen = lcdScreen();
  const lb = new THREE.Group(); lb.position.y = 0.035; lb.rotation.x = -0.35;
  lb.add(box(0.08, 0.036, 0.004, M.pcbGreen));
  lb.add(at(box(0.072, 0.025, 0.006, M.black), 0, 0, 0.002));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.0175), new THREE.MeshBasicMaterial({ map: screen.tex })); scr.position.z = 0.0052; lb.add(scr);
  lcd.add(lb);
  lcd.add(at(box(0.006, 0.034, 0.006, M.alu), 0, 0.017, -0.004)); lcd.add(at(box(0.05, 0.004, 0.03, M.alu), 0, 0.002, 0));
  lcd.userData.lcd = screen;
  add(lcd, { step: 'elektronika', label: 'LCD 1602 (I2C)', pos: [-0.17, 0, -0.27], rot: [0, 0.35, 0], info: "16 belgi × 2 qatorli ekran. I2C moduli tufayli faqat 2 ta sim kerak: SDA (A4) va SCL (A5). Robot statistikani shu ekranda ko'rsatadi." });

  const buz = new THREE.Group();
  buz.add(at(cyl(0.006, 0.009, M.black, 20), 0, 0.0045, 0));
  add(buz, { step: 'elektronika', label: 'Buzzer', pos: [-0.235, 0, -0.17], info: "Har bir buyum saralanganda signal beradi. tone(pin, chastota, ms) bilan har rang uchun boshqa ovoz chiqarish mumkin." });

  const psu = new THREE.Group();
  psu.add(at(box(0.11, 0.035, 0.06, M.steel), 0, 0.0175, 0));
  for (let i = 0; i < 6; i++) psu.add(at(box(0.004, 0.02, 0.06, M.gray), -0.045 + i * 0.008, 0.036, 0));
  add(psu, { step: 'elektronika', label: 'Quvvat bloki 5 V 3 A', pos: [-0.4, 0, -0.27], info: "Servolar uchun alohida 5 V manba. 4 ta servo harakatda 2–3 A tok tortadi, Arduinoning 5V chiqishi esa ≈0.5 A. Servolarni Arduino'dan quvvatlansa, kuchlanish tushib, Arduino qayta yuklanib qoladi!" });

  const bins = BINS.map((b, i) => {
    const c = COLORS[b.color];
    const g = openBin(c.hex, G.BIN_HALF * 2, G.BIN_H, G.BIN_HALF * 2);
    const p = binPos(i);
    add(g, { step: 'elektronika', label: `${c.name} quti`, pos: [p.x, 0, p.z], info: `${c.name} rangdagi buyumlar uchun quti. Asos servosi ${b.angle}° ga burilganda qisqich aynan shu quti ustida bo'ladi.` });
    return g;
  });

  // simlar (elektronika yig'ilgandan keyin ko'rinadi)
  const wires = new THREE.Group();
  const wire = (pts, color) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.0012, 6), std(color, { roughness: 0.6 }));
    m.castShadow = true; wires.add(m);
  };
  wire([[-0.29, 0.004, -0.18], [-0.2, 0.004, -0.1], [-0.05, 0.003, 0.0], [G.PICK_X, 0.003, 0.12]], 0xfacc15);
  wire([[-0.285, 0.004, -0.18], [-0.18, 0.004, -0.09], [0.0, 0.003, 0.02], [G.IR_X, 0.003, 0.12]], 0x22c55e);
  wire([[-0.28, 0.004, -0.21], [-0.12, 0.004, -0.2], [G.BASE_X - 0.03, 0.004, G.BASE_Z]], 0xf97316);
  wire([[-0.3, 0.004, -0.225], [-0.22, 0.01, -0.26], [-0.17, 0.004, -0.26]], 0x60a5fa);
  wire([[-0.275, 0.004, -0.19], [0.0, 0.003, 0.15], [0.27, 0.003, 0.17]], 0xa855f7);
  wire([[0.29, 0.003, 0.17], [0.33, 0.01, 0.15], [G.BELT_X1, 0.03, zf + 0.04]], 0xef4444);
  wire([[-0.36, 0.01, -0.25], [-0.2, 0.004, -0.23], [G.BASE_X - 0.04, 0.004, G.BASE_Z - 0.01]], 0xdc2626);
  wires.visible = false;
  root.add(wires);

  parts.forEach(p => root.add(p));
  root.userData = { parts, beltTex, rollers, belt, yaw, shoulder, elbow, wrist, jaws, lcd: screen, bins, reject, wires, tcsBoard: tb, irBoard: irb };
  return root;
}

// Qo'l burchaklarini qo'llash (gradus)
export function setArm(st, b, s, e, g) {
  const u = st.userData, r = d => d * Math.PI / 180;
  u.yaw.rotation.set(0, -r(b), 0);
  u.shoulder.rotation.set(0, 0, r(s));
  u.elbow.rotation.set(0, 0, -r(180 - e));
  u.wrist.rotation.set(0, 0, -r(s - (180 - e)));
  const gap = jawGap(g) / 2;
  u.jaws[0].position.z = -gap - 0.002; u.jaws[1].position.z = gap + 0.002;
}

// Bosqichga qarab qismlarni joylash: oldingilar — o'rnida, joriy — gilamchada, keyingilar — yashirin
export function placeStation(st, stepKey, done = {}) {
  const u = st.userData;
  const idx = stepKey === 'all' ? 99 : STEP_ORDER.indexOf(stepKey);
  u.parts.forEach(p => st.add(p));
  const layList = [];
  for (const p of u.parts) {
    const pi = STEP_ORDER.indexOf(p.userData.step);
    const assembled = pi < idx || (pi === idx && done[stepKey]);
    p.visible = pi <= idx;
    p.userData.assembled = assembled;
    if (assembled) { (p.userData.parentObj || st).add(p); p.position.copy(p.userData.final.pos); p.quaternion.copy(p.userData.final.quat); }
    else if (pi === idx) layList.push(p);
  }
  // gilamchaga terish
  let x = -0.44, row = 0;
  layList.forEach(p => {
    p.position.set(0, 0, 0); p.quaternion.identity(); p.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(p);
    const w = bb.max.x - bb.min.x;
    if (x + w > 0.46) { x = -0.44; row++; }
    p.position.set(x - bb.min.x, -bb.min.y + 0.001, 0.2 + row * 0.1 - (bb.min.z + bb.max.z) / 2);
    p.userData.lay = { pos: p.position.clone(), quat: p.quaternion.clone() };
    x += w + 0.025;
  });
  u.wires.visible = idx > STEP_ORDER.indexOf('elektronika') || (idx === STEP_ORDER.indexOf('elektronika') && !!done.elektronika);
  return layList;
}
