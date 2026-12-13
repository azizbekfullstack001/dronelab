// Yong'in o'chiruvchi robot 3D modeli (o'lchamlar metrda). Robot oldi — +x, o'ng tomoni — +z.
import * as THREE from 'three';
import { textTexture } from '../common/scene3d.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o });
const M = {
  acrylic: new THREE.MeshPhysicalMaterial({ color: 0xff6b3d, roughness: 0.15, transmission: 0.35, thickness: 0.003, transparent: true, opacity: 0.8 }),
  acrylic2: new THREE.MeshPhysicalMaterial({ color: 0x222831, roughness: 0.2, metalness: 0.1 }),
  ttYellow: std(0xf5b800), ttWhite: std(0xf2f2f2), tire: std(0x161616, { roughness: 0.9 }), rim: std(0xe11d48),
  brass: std(0xc9a227, { metalness: 0.9, roughness: 0.3 }), black: std(0x151515), blue: std(0x1d4ed8), pcbBlue: std(0x1565c0),
  red: std(0xdc2626), teal: std(0x00838f), silver: std(0xd7dbe0, { metalness: 0.8, roughness: 0.25 }), gold: std(0xd4a640, { metalness: 1, roughness: 0.3 }),
  tank: new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.05, transmission: 0.8, thickness: 0.004, transparent: true, opacity: 0.45 }),
  water: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, transparent: true, opacity: 0.75 }),
  hose: std(0xe5f3ff, { roughness: 0.3, transparent: true, opacity: 0.85 }), cell: std(0x2a6cd6), white: std(0xf5f5f5), green: std(0x15803d)
};
const sh = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r, h, m, seg = 20) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

export const STEP_ORDER = ['shassi', 'suv', 'sensor', 'ulash', 'kod', 'ishga'];
export const DECK1 = 0.045, DECK2 = 0.105;

function plate(L, W, mat, holes = true) {
  const s = new THREE.Shape(), r = 0.018;
  s.moveTo(-L / 2 + r, -W / 2); s.lineTo(L / 2 - r, -W / 2); s.quadraticCurveTo(L / 2, -W / 2, L / 2, -W / 2 + r);
  s.lineTo(L / 2, W / 2 - r); s.quadraticCurveTo(L / 2, W / 2, L / 2 - r, W / 2); s.lineTo(-L / 2 + r, W / 2);
  s.quadraticCurveTo(-L / 2, W / 2, -L / 2, W / 2 - r); s.lineTo(-L / 2, -W / 2 + r); s.quadraticCurveTo(-L / 2, -W / 2, -L / 2 + r, -W / 2);
  if (holes) for (const [x, z] of [[-0.1, -0.065], [0.1, -0.065], [-0.1, 0.065], [0.1, 0.065]]) { const h = new THREE.Path(); h.absarc(x, z, 0.003, 0, Math.PI * 2); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false }); g.rotateX(Math.PI / 2);
  return new THREE.Mesh(g, mat);
}
function ttMotor() {
  const g = new THREE.Group();
  g.add(box(0.064, 0.019, 0.022, M.ttYellow));
  const m = at(cyl(0.01, 0.026, M.ttWhite), -0.044, 0, 0); m.rotation.z = Math.PI / 2; g.add(m);
  return sh(g);
}
function wheel() {
  const g = new THREE.Group();
  const t = cyl(0.033, 0.026, M.tire, 32); t.rotation.x = Math.PI / 2; g.add(t);
  const r = cyl(0.023, 0.028, M.rim, 24); r.rotation.x = Math.PI / 2; g.add(r);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, tr = box(0.006, 0.003, 0.027, M.black); tr.position.set(Math.cos(a) * 0.033, Math.sin(a) * 0.033, 0); tr.rotation.z = a + Math.PI / 2; g.add(tr); }
  return sh(g);
}
function servo() {
  const g = new THREE.Group();
  g.add(box(0.023, 0.022, 0.012, M.blue));
  g.add(at(box(0.032, 0.0025, 0.012, M.blue), 0, 0.006, 0));
  g.add(at(cyl(0.0035, 0.006, M.white), 0.006, 0.014, 0));
  return sh(g);
}
function flameSensor() {
  const g = new THREE.Group();
  g.add(box(0.032, 0.0016, 0.014, M.pcbBlue));
  g.add(at(box(0.008, 0.006, 0.008, M.cell), -0.004, 0.003, 0));
  const ir = at(new THREE.Mesh(new THREE.SphereGeometry(0.0028, 12, 8), M.black), 0.019, 0.003, 0); g.add(ir);
  g.add(at(box(0.006, 0.0008, 0.0008, M.silver), 0.0155, 0.003, 0));
  return sh(g);
}
function arduino() {
  const g = new THREE.Group();
  const tex = textTexture(['ARDUINO', 'UNO'], { w: 256, h: 200, bg: '#00838f', fg: '#e0f7fa', font: 'bold 36px Segoe UI' });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.069, 0.0016, 0.053), [M.teal, M.teal, std(0xffffff, { map: tex }), M.teal, M.teal, M.teal]));
  g.add(at(box(0.035, 0.003, 0.008, M.black), 0.012, 0.0025, 0.012));
  g.add(at(box(0.016, 0.011, 0.012, M.silver), -0.03, 0.006, -0.015));
  g.add(at(box(0.05, 0.008, 0.0025, M.black), 0.005, 0.005, -0.024), at(box(0.05, 0.008, 0.0025, M.black), 0.005, 0.005, 0.024));
  return sh(g);
}

function part(obj, { step, label, info, parent = null, pos = [0, 0, 0], rot = [0, 0, 0] }) {
  obj.userData = { ...obj.userData, step, label, info, parentObj: parent, final: { pos: new THREE.Vector3(...pos), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)) } };
  return obj;
}

export function makeRobot() {
  const robot = new THREE.Group(); robot.name = 'robot';
  const parts = [], U = {};
  const add = (o, opt) => { parts.push(part(o, opt)); return o; };

  // ---- 1. Shassi ----
  const base = add(sh(plate(0.25, 0.16, M.acrylic)), { step: 'shassi', label: 'Pastki rama (akril)', info: "Robotning «skeleti». Barcha qismlar unga burab mahkamlanadi. Akril yengil, elektr o'tkazmaydi va suvdan qo'rqmaydi.", pos: [0, DECK1, 0] });
  const motL = new THREE.Group(); [0.075, -0.075].forEach(x => motL.add(at(ttMotor(), x, 0, 0)));
  add(motL, { step: 'shassi', label: 'Chap motorlar (2 × TT)', info: "Reduktorli TT motorlar: 3–6 V, ≈ 200 ayl/min. Chap tomondagi ikkala motor L298N ning A kanaliga parallel ulanadi — bir xil aylanadi.", parent: base, pos: [0, -0.014, -0.058] });
  const motR = new THREE.Group(); [0.075, -0.075].forEach(x => { const m = at(ttMotor(), x, 0, 0); motR.add(m); });
  add(motR, { step: 'shassi', label: "O'ng motorlar (2 × TT)", info: "O'ng tomondagi motorlar B kanalga ulanadi. Chap va o'ng tomon har xil tezlikda aylansa, robot buriladi (differensial boshqaruv).", parent: base, pos: [0, -0.014, 0.058] });
  const wheels = new THREE.Group(); U.wheels = [];
  for (const [x, z] of [[0.075, -0.096], [-0.075, -0.096], [0.075, 0.096], [-0.075, 0.096]]) { const w = at(wheel(), x, 0, z); wheels.add(w); U.wheels.push(w); }
  add(wheels, { step: 'shassi', label: "G'ildiraklar (4 ta)", info: "Rezina g'ildiraklar: diametri 66 mm. Bir aylanishda robot π·d ≈ 21 sm yuradi.", parent: base, pos: [0, -0.012, 0] });
  const drv = new THREE.Group(); drv.add(box(0.043, 0.0016, 0.043, M.red)); drv.add(at(box(0.016, 0.022, 0.024, M.black), -0.008, 0.012, 0)); for (let i = 0; i < 6; i++) drv.add(at(box(0.0015, 0.016, 0.022, M.black), -0.016 + i * 0.003, 0.03, 0));
  drv.add(at(box(0.008, 0.009, 0.03, M.blue), 0.018, 0.005, 0));
  add(sh(drv), { step: 'shassi', label: 'L298N motor drayveri', info: "Ikki kanalli H-ko'prik: Arduino signallari (IN1–IN4, ENA/ENB) bo'yicha batareyadan motorlarga 2 A gacha tok uzatadi. IN1/IN2 — yo'nalish, ENA (PWM) — tezlik.", parent: base, pos: [-0.06, 0.003, 0] });
  const bat = new THREE.Group(); bat.add(box(0.077, 0.02, 0.042, M.black)); [-0.01, 0.01].forEach(z => { const c = at(cyl(0.009, 0.066, M.cell), 0, 0.006, z); c.rotation.z = Math.PI / 2; bat.add(c); });
  add(sh(bat), { step: 'shassi', label: 'Batareya 2 × 18650 (7.4 V)', info: "Ikki litiy-ion element ketma-ket: 2 × 3.7 = 7.4 V, 2500 mAh. Motorlar, nasos va (L298N stabilizatori orqali) Arduino shu batareyadan quvvatlanadi.", parent: base, pos: [0.045, 0.013, 0] });
  const deck = new THREE.Group(); deck.add(plate(0.25, 0.16, M.acrylic2));
  for (const [x, z] of [[-0.1, -0.065], [0.1, -0.065], [-0.1, 0.065], [0.1, 0.065]]) deck.add(at(cyl(0.003, DECK2 - DECK1, M.brass, 8), x, -(DECK2 - DECK1) / 2, z));
  add(sh(deck), { step: 'shassi', label: 'Ustki qavat + ustunchalar', info: "Ikkinchi qavat: elektronika va suv tizimi ustida turadi, motorlar va batareya pastda qoladi. Mis ustunchalar (stoyka) 60 mm.", parent: base, pos: [0, DECK2 - DECK1, 0] });

  // ---- 2. O't o'chirish tizimi ----
  const tank = new THREE.Group(); tank.add(at(box(0.075, 0.075, 0.11, M.tank), 0, 0.0375, 0));
  const water = at(box(0.069, 0.07, 0.104, M.water), 0, 0.036, 0); tank.add(water); U.water = water;
  tank.add(at(cyl(0.012, 0.008, M.red), 0, 0.079, 0.03));
  add(sh(tank), { step: 'suv', label: 'Suv idishi (500 ml)', info: "Shaffof idish — suv sathi ko'rinib turadi. Og'ir (≈ 0.5 kg), shuning uchun orqa g'ildiraklar ustiga, markazga yaqin qo'yiladi — robot ag'darilmaydi.", parent: deck, pos: [-0.075, 0.003, 0] });
  const pump = new THREE.Group(); const pb = cyl(0.012, 0.038, M.black); pb.rotation.z = Math.PI / 2; pump.add(pb); pump.add(at(cyl(0.003, 0.012, M.white), 0.022, 0.006, 0));
  add(sh(pump), { step: 'suv', label: 'Mini suv nasosi (5 V)', info: "Membranali/markazdan qochma nasos: 5 V da ≈ 1.5 l/min (25 ml/s), tok 0.3–0.5 A. Arduino pini bunday tokni bera olmaydi — rele yoki MOSFET orqali ulanadi.", parent: deck, pos: [-0.015, 0.015, 0.055] });
  const relay = new THREE.Group(); relay.add(box(0.05, 0.0016, 0.026, M.pcbBlue)); relay.add(at(box(0.019, 0.015, 0.015, M.blue), -0.005, 0.008, 0)); relay.add(at(box(0.01, 0.009, 0.02, M.green), 0.018, 0.005, 0));
  add(sh(relay), { step: 'suv', label: 'Rele moduli (nasos uchun)', info: "Arduino IN piniga HIGH bersa, rele kontakti batareyadan nasosga zanjirni ulaydi. Rele — elektr bilan boshqariladigan mexanik kalit (chiq-chiq ovozi).", parent: deck, pos: [-0.012, 0.004, -0.055] });
  const sv = servo(); U.servo = sv;
  add(sv, { step: 'suv', label: 'Soplo servosi (SG90)', info: "Soploni chapga-o'ngga buradi: suv olovni «supurib» o'chiradi. 90° — to'g'ri oldinga, 60°/120° — o'ng/chap.", parent: deck, pos: [0.085, 0.013, 0] });
  const nozzle = new THREE.Group(); U.nozzle = nozzle;
  const tube = cyl(0.0035, 0.07, M.brass); tube.rotation.z = Math.PI / 2; tube.position.x = 0.03; nozzle.add(tube);
  nozzle.add(at(cyl(0.006, 0.008, M.red), 0, 0, 0)); nozzle.add(at(cyl(0.0045, 0.006, M.brass), 0.066, 0, 0)).rotation.z = Math.PI / 2;
  add(sh(nozzle), { step: 'suv', label: 'Soplo (purkagich)', info: "Mis trubka: suvni ingichka oqim qilib 50–60 sm ga otadi. Servo yelkasiga mahkamlanadi va u bilan birga buriladi.", parent: sv, pos: [0.006, 0.02, 0] });
  const hoseCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.015, DECK2 + 0.03, 0.055), new THREE.Vector3(0.02, DECK2 + 0.05, 0.04), new THREE.Vector3(0.07, DECK2 + 0.045, 0.012), new THREE.Vector3(0.09, DECK2 + 0.036, 0)]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 24, 0.0028, 8), M.hose);
  add(sh(hose), { step: 'suv', label: 'Silikon shlang', info: "Nasosdan soploga suv olib boradi. Elektronika ustidan o'tmasligi va ulanish joylari mahkam bo'lishi kerak — suv tomchilari platani tutashtirib yuborishi mumkin!", pos: [0, 0, 0] });

  // ---- 3. Sensorlar va boshqaruv ----
  const ard = arduino();
  add(ard, { step: 'sensor', label: 'Arduino UNO', info: "Robotning «miyasi»: sensorlarni o'qiydi, qaror qabul qiladi, motorlar, nasos va servoni boshqaradi. Suvdan uzoqroq — o'rtada joylashgan.", parent: deck, pos: [0.03, 0.004, 0] });
  const fsGroup = new THREE.Group(); U.flame = [];
  const bracket = box(0.012, 0.03, 0.12, M.black); bracket.position.set(-0.006, 0.012, 0); fsGroup.add(bracket);
  [-1, 0, 1].forEach(k => { const f = flameSensor(); const g = new THREE.Group(); g.add(f); f.position.x = 0.018; g.rotation.y = -k * 0.7; g.position.set(0, 0.022, k * 0.045); fsGroup.add(g); U.flame.push(g); });
  add(sh(fsGroup), { step: 'sensor', label: '3 ta olov sensori', info: "Har biri 60° atrofida «ko'radi». Chap, markaz va o'ng sensorlar ±40° ga burilgan: qaysi biri olovni kuchliroq sezsa, robot o'sha tomonga buriladi.", parent: deck, pos: [0.125, 0, 0] });
  const sonar = new THREE.Group(); sonar.add(box(0.002, 0.02, 0.045, M.pcbBlue)); [-0.013, 0.013].forEach(z => { const c = at(cyl(0.008, 0.012, M.silver), 0.007, 0, z); c.rotation.z = Math.PI / 2; sonar.add(c); });
  add(sh(sonar), { step: 'sensor', label: 'HC-SR04 ultratovush sensori', info: "Oldidagi to'siqni (mebel, devor) sezadi — robot qidirish paytida urilib ketmasligi uchun.", parent: base, pos: [0.128, 0.014, 0] });
  const bz = new THREE.Group(); bz.add(cyl(0.006, 0.009, M.black)); const led = at(new THREE.Mesh(new THREE.SphereGeometry(0.0032, 12, 8), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0x000000 })), 0.016, 0.003, 0); bz.add(led); U.led = led;
  add(sh(bz), { step: 'sensor', label: 'Buzzer va LED', info: "Olov topilganda ovozli va yorug'lik signali beradi — atrofdagilarni ogohlantiradi.", parent: deck, pos: [-0.02, 0.008, 0.0] });
  const sw = new THREE.Group(); sw.add(box(0.012, 0.008, 0.02, M.black)); sw.add(at(box(0.004, 0.006, 0.006, M.red), 0, 0.006, 0.003));
  add(sh(sw), { step: 'sensor', label: 'Quvvat kaliti', info: "Batareyani uzib-ulaydi. Kod yuklashda va suv quyishda robot o'chiq bo'lishi kerak!", parent: deck, pos: [-0.105, 0.007, -0.068] });

  // simlar (elektronika bosqichi tugagach ko'rinadi)
  const wires = new THREE.Group(); wires.visible = false;
  const W = (pts, col) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.0012, 6), std(col)); wires.add(m); };
  W([[0.05, DECK2 + 0.01, 0.02], [0.09, DECK2 + 0.03, 0.03], [0.12, DECK2 + 0.025, 0.04]], 0xf97316);
  W([[0.05, DECK2 + 0.01, 0], [0.1, DECK2 + 0.02, 0], [0.12, DECK2 + 0.025, 0]], 0x22c55e);
  W([[0.05, DECK2 + 0.01, -0.02], [0.09, DECK2 + 0.03, -0.03], [0.12, DECK2 + 0.025, -0.04]], 0x3b82f6);
  W([[0.0, DECK2 + 0.008, -0.02], [-0.01, DECK2 + 0.012, -0.045]], 0xa855f7);
  W([[0.01, DECK2 + 0.006, 0.02], [0.0, DECK1 + 0.03, 0.03], [-0.05, DECK1 + 0.01, 0.01]], 0xeab308);
  W([[0.06, DECK2 + 0.008, 0.01], [0.09, DECK2 + 0.012, 0.005]], 0xf97316);
  W([[0.04, DECK2, -0.026], [0.11, DECK1 + 0.03, -0.02], [0.128, DECK1 + 0.015, -0.01]], 0x06b6d4);
  robot.add(wires);

  robot.userData = { parts, wires, ...U };
  return robot;
}

export function placeRobot(robot, stepKey, done = {}) {
  const u = robot.userData;
  const idx = stepKey === 'all' ? 99 : STEP_ORDER.indexOf(stepKey);
  u.parts.forEach(p => robot.add(p));
  const layList = [];
  for (const p of u.parts) {
    const pi = STEP_ORDER.indexOf(p.userData.step);
    const assembled = pi < idx || (pi === idx && done[stepKey]);
    p.visible = pi <= idx; p.userData.assembled = assembled;
    if (assembled) { (p.userData.parentObj || robot).add(p); p.position.copy(p.userData.final.pos); p.quaternion.copy(p.userData.final.quat); }
    else if (pi === idx) layList.push(p);
  }
  let x = -0.44, row = 0;
  layList.forEach(p => {
    p.position.set(0, 0, 0); p.quaternion.identity(); p.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(p), w = bb.max.x - bb.min.x;
    if (x + w > 0.46) { x = -0.44; row++; }
    p.position.set(x - bb.min.x, -bb.min.y + 0.001, 0.2 + row * 0.11 - (bb.min.z + bb.max.z) / 2);
    x += w + 0.03;
  });
  u.wires.visible = idx > STEP_ORDER.indexOf('sensor') || (idx === STEP_ORDER.indexOf('sensor') && !!done.sensor);
  return layList;
}

// ishga tushirish holati: soplo burchagi, g'ildiraklar aylanishi, suv sathi, LED
export function setNozzle(robot, ang) { const u = robot.userData; if (u.servo) u.servo.children[2].rotation.y = 0; if (u.nozzle) u.nozzle.rotation.y = (ang - 90) * Math.PI / 180; }
export function setWater(robot, k) { const w = robot.userData.water; if (w) { w.scale.y = Math.max(0.001, k); w.position.y = 0.001 + 0.035 * k; w.visible = k > 0.005; } }
export function setLed(robot, on) { const l = robot.userData.led; if (l) l.material.emissive.setHex(on ? 0xff2222 : 0x000000); }
