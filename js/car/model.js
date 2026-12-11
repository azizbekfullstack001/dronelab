// Robot-avtomobil 3D modeli (o'lchamlar metrda)
import * as THREE from 'three';
import { textTexture } from '../common/scene3d.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o });
const M = {
  acrylic: new THREE.MeshPhysicalMaterial({ color: 0xdff3ff, roughness: 0.08, transmission: 0.6, thickness: 0.003, transparent: true, opacity: 0.55 }),
  ttYellow: std(0xf5b800), ttWhite: std(0xf2f2f2), steel: std(0xc9ced6, { metalness: 0.9, roughness: 0.3 }),
  rim: std(0xffc21a), tire: std(0x151515, { roughness: 0.9 }), brass: std(0xc9a227, { metalness: 0.9, roughness: 0.3 }),
  red: std(0xc62828), black: std(0x151515), blue: std(0x1565c0), teal: std(0x00838f), green: std(0x2e7d32),
  silver: std(0xd7dbe0, { metalness: 0.8, roughness: 0.25 }), cell: std(0x2a6cd6), gold: std(0xd4a640, { metalness: 1, roughness: 0.3 })
};
const sh = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r, h, m, seg = 20) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);

export const DECK_Y = 0.045, MID_Y = 0.085;

function deck(name) {
  const g = new THREE.Group(); g.name = name;
  const s = new THREE.Shape();
  const W = 0.13, L = 0.24, r = 0.02;
  s.moveTo(-W / 2 + r, -L / 2); s.lineTo(W / 2 - r, -L / 2); s.quadraticCurveTo(W / 2, -L / 2, W / 2, -L / 2 + r);
  s.lineTo(W / 2, L / 2 - r); s.quadraticCurveTo(W / 2, L / 2, W / 2 - r, L / 2); s.lineTo(-W / 2 + r, L / 2);
  s.quadraticCurveTo(-W / 2, L / 2, -W / 2, L / 2 - r); s.lineTo(-W / 2, -L / 2 + r); s.quadraticCurveTo(-W / 2, -L / 2, -W / 2 + r, -L / 2);
  for (const [x, z] of [[-0.045, -0.1], [0.045, -0.1], [-0.045, 0.1], [0.045, 0.1], [0, 0]]) { const h = new THREE.Path(); h.absarc(x, z, 0.004, 0, Math.PI * 2); s.holes.push(h); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(geo, M.acrylic); m.position.y = 0.003; g.add(m);
  return sh(g);
}

function ttMotor(side) {
  const g = new THREE.Group(); g.name = 'motor';
  const gb = box(0.022, 0.019, 0.064, M.ttYellow); g.add(gb);
  const mot = cyl(0.01, 0.026, M.ttWhite); mot.rotation.x = Math.PI / 2; mot.position.set(0, -0.001, 0.044); g.add(mot);
  const axle = cyl(0.0027, 0.02, M.ttYellow); axle.rotation.z = Math.PI / 2; axle.position.set(side * 0.014, 0, -0.012); g.add(axle);
  [-1, 1].forEach(s => { const t = box(0.003, 0.004, 0.002, M.gold); t.position.set(0.006 * s, 0.006, 0.058); g.add(t); });
  return sh(g);
}

export function wheel() {
  const g = new THREE.Group(); g.name = 'wheel';
  const t = cyl(0.033, 0.026, M.tire, 32); t.rotation.z = Math.PI / 2; g.add(t);
  const r = cyl(0.024, 0.028, M.rim, 24); r.rotation.z = Math.PI / 2; g.add(r);
  for (let i = 0; i < 6; i++) { const sp = box(0.03, 0.004, 0.006, M.black); sp.rotation.x = i * Math.PI / 3; sp.position.x = 0.0; g.add(sp); }
  // tishlar
  for (let i = 0; i < 18; i++) { const tr = box(0.026, 0.003, 0.006, M.black); const a = i / 18 * Math.PI * 2; tr.position.set(0, Math.cos(a) * 0.033, Math.sin(a) * 0.033); tr.rotation.x = -a; g.add(tr); }
  return sh(g);
}

function arduino() {
  const g = new THREE.Group(); g.name = 'arduino';
  const tex = textTexture(['ARDUINO', 'UNO'], { w: 256, h: 200, bg: '#00838f', fg: '#e0f7fa', font: 'bold 36px Segoe UI' });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.053, 0.0016, 0.069), [M.teal, M.teal, std(0xffffff, { map: tex }), M.teal, M.teal, M.teal]);
  g.add(pcb);
  const chip = box(0.008, 0.003, 0.035, M.black); chip.position.set(0.012, 0.0025, 0.012); g.add(chip);
  const usb = box(0.012, 0.011, 0.016, M.silver); usb.position.set(-0.015, 0.006, -0.03); g.add(usb);
  const jack = box(0.009, 0.011, 0.014, M.black); jack.position.set(0.016, 0.006, -0.031); g.add(jack);
  const h1 = box(0.0025, 0.008, 0.05, M.black); h1.position.set(0.024, 0.005, 0.005); g.add(h1);
  const h2 = box(0.0025, 0.008, 0.042, M.black); h2.position.set(-0.024, 0.005, 0.012); g.add(h2);
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.001, 0.003), new THREE.MeshBasicMaterial({ color: 0x00ff55 })); led.position.set(0.004, 0.0015, -0.018); g.add(led);
  return sh(g);
}

function l298n() {
  const g = new THREE.Group(); g.name = 'l298n';
  const pcb = box(0.043, 0.0016, 0.043, M.red); g.add(pcb);
  const hs = new THREE.Group();
  const base = box(0.023, 0.004, 0.016, M.black); hs.add(base);
  for (let i = 0; i < 7; i++) { const fin = box(0.0015, 0.022, 0.016, M.black); fin.position.set(-0.0105 + i * 0.0035, 0.012, 0); hs.add(fin); }
  hs.position.set(0, 0.003, -0.006); g.add(hs);
  [[-0.018, 0], [0.018, 0], [0, 0.018]].forEach(([x, z]) => { const t = box(z ? 0.016 : 0.008, 0.009, z ? 0.008 : 0.016, M.blue); t.position.set(x, 0.005, z); g.add(t); });
  return sh(g);
}

function battery() {
  const g = new THREE.Group(); g.name = 'battery';
  const holder = box(0.042, 0.012, 0.078, M.black); holder.position.y = 0.006; g.add(holder);
  [-0.0095, 0.0095].forEach(x => { const c = cyl(0.009, 0.065, M.cell); c.rotation.x = Math.PI / 2; c.position.set(x, 0.012, 0); g.add(c); });
  return sh(g);
}

function servoUnit() {
  const g = new THREE.Group(); g.name = 'servo';
  const b = box(0.023, 0.022, 0.0125, M.blue); b.position.y = 0.011; g.add(b);
  const tab = box(0.032, 0.0025, 0.0125, M.blue); tab.position.y = 0.016; g.add(tab);
  const top = cyl(0.006, 0.004, M.blue); top.position.set(0.006, 0.024, 0); g.add(top);
  return sh(g);
}

export function sonar() {
  const g = new THREE.Group(); g.name = 'sonar';
  const tex = textTexture('HC-SR04', { w: 256, h: 64, bg: '#1565c0', fg: '#fff', font: 'bold 30px Segoe UI' });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.02, 0.0016), [M.blue, M.blue, M.blue, M.blue, std(0xffffff, { map: tex }), M.blue]);
  g.add(pcb);
  [-0.013, 0.013].forEach(x => {
    const c = cyl(0.008, 0.012, M.silver, 24); c.rotation.x = Math.PI / 2; c.position.set(x, 0, -0.007); g.add(c);
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.0065, 20), std(0x333333, { roughness: 0.95 })); m.position.set(x, 0, -0.0131); m.rotation.y = Math.PI; g.add(m);
  });
  return sh(g);
}

function buzzer() {
  const g = new THREE.Group(); g.name = 'buzzer';
  const c = cyl(0.006, 0.009, M.black); c.position.y = 0.0045; g.add(c);
  const hole = cyl(0.0012, 0.0005, std(0x444444)); hole.position.y = 0.0092; g.add(hole);
  return sh(g);
}

function ledUnit() {
  const g = new THREE.Group(); g.name = 'led';
  const mat = new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: 0, transparent: true, opacity: 0.85, roughness: 0.2 });
  const b = cyl(0.0025, 0.005, mat, 16); b.position.y = 0.006; g.add(b);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.0025, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat); dome.position.y = 0.0085; g.add(dome);
  [-0.001, 0.001].forEach(x => { const l = cyl(0.0003, 0.006, M.silver, 6); l.position.set(x, 0.002, 0); g.add(l); });
  const light = new THREE.PointLight(0xff2222, 0, 0.25); light.position.y = 0.012; g.add(light);
  g.userData = { mat, light };
  return sh(g);
}

function switchUnit() {
  const g = new THREE.Group(); g.name = 'switch';
  const b = box(0.013, 0.008, 0.009, M.black); b.position.y = 0.004; g.add(b);
  const k = box(0.004, 0.006, 0.004, M.red); k.position.set(0.002, 0.009, 0); k.rotation.z = 0.3; g.add(k);
  return sh(g);
}

// Har bir qism: nomi, yig'ish bosqichi, yakuniy joyi, gilamchadagi joyi
export function makeCar() {
  const root = new THREE.Group();
  const parts = [];
  const add = (obj, step, label, pos, rot = [0, 0, 0], lay = null, info = '') => {
    obj.position.set(...pos); obj.rotation.set(...rot);
    obj.userData.final = { pos: obj.position.clone(), rot: obj.rotation.clone() };
    obj.userData.step = step; obj.userData.label = label; obj.userData.lay = lay; obj.userData.info = info;
    root.add(obj); parts.push(obj); return obj;
  };
  add(deck('bottomDeck'), 'motors', 'Pastki paluba', [0, DECK_Y, 0], [0, 0, 0], [-0.18, 0.003, -0.12], "Akril (pleksiglas) plastina — robotning asosi. Barcha qismlar unga vintlar bilan mahkamlanadi.");
  const wheelPos = [];
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => {
    add(ttMotor(sx), 'motors', 'TT motor', [sx * 0.045, DECK_Y - 0.012, sz * 0.062], [0, 0, 0], [0.03 + i * 0.035, 0.0095, -0.18], "TT motor — reduktorli DC motor (3–6 V, ≈200 ayl/min). Ichidagi plastik tishli g'ildiraklar aylanish tezligini kamaytirib, kuchini oshiradi.");
    const w = add(wheel(), 'motors', "G'ildirak", [sx * 0.072, 0.033, sz * 0.074], [0, 0, 0], [0.04 + i * 0.075, 0.013, -0.08], "65 mm rezina g'ildirak. Diametr × π = bir aylanishda bosib o'tiladigan yo'l (≈ 20 sm).");
    w.userData.side = sx; w.userData.layRot = [0, 0, Math.PI / 2]; wheelPos.push(w);
  });
  add(battery(), 'power', '2×18650 batareya', [0, DECK_Y + 0.0035, 0.0], [0, 0, 0], [-0.05, 0, 0.12], "Ikki dona 18650 Li-ion akkumulyator ketma-ket: 2 × 3.7 V = 7.4 V, 2500 mAh.");
  add(switchUnit(), 'power', 'Yoqish tugmasi', [0.05, DECK_Y + 0.0035, 0.1], [0, 0, 0], [0.02, 0, 0.12], "Quvvatni uzib-ulash tugmasi. Simlarni ulashdan oldin doim o'chiring!");
  [[-0.045, -0.1], [0.045, -0.1], [-0.045, 0.1], [0.045, 0.1]].forEach(([x, z], k) => { const so = add(cyl(0.0025, 0.037, M.brass, 6), 'decks', 'M3 tirgak', [x, DECK_Y + 0.022, z], [0, 0, 0], [0.05 + k * 0.02, 0.0025, 0.2], 'Latun tirgaklar (standoff) ikki palubani bir-biridan 35 mm masofada ushlaydi.'); so.userData.layRot = [Math.PI / 2, 0, 0]; });
  add(deck('midDeck'), 'decks', "O'rta paluba", [0, MID_Y, 0], [0, 0, 0], [-0.18, 0.003, 0.1], "Ikkinchi qavat: Arduino va sensorlar shu yerda joylashadi.");
  add(l298n(), 'decks', 'L298N drayver', [0, DECK_Y + 0.004, -0.075], [0, 0, 0], [0.12, 0.001, -0.02], "L298N — ikki kanalli motor drayveri (H-ko'prik). Arduino pinlari kuchsiz (20 mA), motorlar esa 1 A gacha tok talab qiladi. Drayver kichik signalni katta tokka aylantiradi.");
  add(arduino(), 'decks', 'Arduino UNO', [0, MID_Y + 0.005, 0.03], [0, Math.PI, 0], [0.2, 0.001, 0.04], "Arduino UNO — ATmega328P mikrokontrolleri, 16 MHz, 14 ta raqamli pin (6 tasi PWM), 6 ta analog kirish.");
  const servo = add(servoUnit(), 'decks', 'SG90 servo', [0, MID_Y + 0.004, -0.095], [0, 0, 0], [-0.06, 0, -0.02], "SG90 servo — 0° dan 180° gacha burila oladigan motor. Burchak PWM impuls kengligi bilan beriladi (1–2 ms).");
  const sn = add(sonar(), 'decks', 'HC-SR04 sensor', [0, MID_Y + 0.04, -0.1], [0, 0, 0], [-0.02, 0.0008, 0.03], "HC-SR04 ultratovush sensori: 40 kHz tovush yuborib, qaytgan aks-sadoga qadar vaqtni o'lchaydi. Masofa = vaqt × 343 m/s ÷ 2. Diapazon 2–400 sm.");
  sn.userData.layRot = [-Math.PI / 2, 0, 0];
  add(buzzer(), 'decks', 'Buzzer', [0.04, MID_Y + 0.004, -0.06], [0, 0, 0], [0.12, 0, 0.06], "Aktiv buzzer — tok berilsa ≈2.3 kHz chastotada chiyillaydi. tone() bilan boshqa chastotalar ham chalinadi.");
  const led = add(ledUnit(), 'decks', 'Qizil LED', [-0.04, MID_Y + 0.004, -0.06], [0, 0, 0], [0.16, 0, 0.06], "Yorug'lik diodi. To'g'ri kuchlanish ≈ 2 V, maksimal tok 20 mA. Albatta rezistor bilan ulanadi!");
  // simlar (ulash bosqichidan keyin ko'rinadi)
  const wires = new THREE.Group(); wires.name = 'wires'; wires.visible = false;
  const wcol = [0xff5722, 0x4caf50, 0x2196f3, 0xffeb3b, 0x9c27b0, 0xffffff, 0xe91e63, 0x00bcd4];
  const ends = [[[0, DECK_Y + 0.01, -0.06], [0.02, MID_Y + 0.008, 0.0]], [[0.01, DECK_Y + 0.01, -0.06], [0.015, MID_Y + 0.008, 0.01]], [[-0.01, DECK_Y + 0.01, -0.06], [0.01, MID_Y + 0.008, 0.02]],
    [[0, MID_Y + 0.03, -0.1], [-0.02, MID_Y + 0.008, 0.0]], [[0.04, MID_Y + 0.01, -0.06], [-0.015, MID_Y + 0.008, 0.01]], [[-0.04, MID_Y + 0.01, -0.06], [-0.02, MID_Y + 0.008, 0.03]],
    [[0, MID_Y + 0.01, -0.095], [0.02, MID_Y + 0.008, 0.04]], [[0.0, DECK_Y + 0.015, 0.02], [0.01, MID_Y + 0.008, 0.06]]];
  ends.forEach(([a, b], i) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const mid = A.clone().lerp(B, 0.5); mid.y += 0.03; mid.x += (i % 2 ? 0.02 : -0.02);
    const c = new THREE.QuadraticBezierCurve3(A, mid, B);
    wires.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.0009, 5), std(wcol[i])));
  });
  root.add(wires);
  root.userData = { parts, wheels: wheelPos, servo, sonar: sn, led, wires };
  return root;
}

// Bosqich bo'yicha ko'rinish: yig'ilgan / gilamchada yotgan
export const STEP_ORDER = ['parts', 'motors', 'decks', 'power', 'wiring', 'code', 'drive'];
export function placeForStep(car, stepKey, instant = true) {
  const idx = STEP_ORDER.indexOf(stepKey);
  const targets = [];
  for (const p of car.userData.parts) {
    const pidx = STEP_ORDER.indexOf(p.userData.step);
    const assembled = pidx <= idx && stepKey !== 'parts';
    const to = assembled ? p.userData.final : { pos: new THREE.Vector3(...p.userData.lay), rot: new THREE.Euler(...(p.userData.layRot || [0, 0, 0])) };
    targets.push({ p, to, assembled, current: pidx === idx });
  }
  car.userData.wires.visible = idx >= STEP_ORDER.indexOf('wiring') && stepKey !== 'wiring' ? true : stepKey === 'wiring';
  if (instant) targets.forEach(({ p, to }) => { p.position.copy(to.pos); p.rotation.copy(to.rot); });
  return targets;
}
