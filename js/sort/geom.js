// Saralash laboratoriyasi: stansiya geometriyasi, robot qo'l kinematikasi, buyumlar va rang sensori modeli (o'lchamlar metrda)

export const G = {
  BELT_Y: 0.09,          // lenta ustki yuzasi balandligi
  BELT_Z: 0.05,          // lenta markazi (z)
  BELT_W: 0.09,          // lenta kengligi
  BELT_X0: -0.42, BELT_X1: 0.36,
  PICK_X: 0.0,           // olish nuqtasi (rang sensori ro'parasida)
  IR_X: 0.012,           // IR sensor nuri
  BASE_X: 0.0, BASE_Z: -0.1683,
  H0: 0.09, L1: 0.12, L2: 0.12, GRIP: 0.05,
  BIN_R: 0.169, BIN_HALF: 0.035, BIN_H: 0.05,
  REJECT_X: 0.392,
  VBELT: 0.085           // lenta maksimal tezligi, m/s
};

export const COLORS = {
  qizil:  { name: 'Qizil',  hex: 0xd62828, css: '#e23b3b', refl: [0.90, 0.12, 0.12] },
  yashil: { name: 'Yashil', hex: 0x2a9d47, css: '#34c759', refl: [0.15, 0.70, 0.22] },
  kok:    { name: "Ko'k",   hex: 0x1f5fd1, css: '#3b82f6', refl: [0.10, 0.28, 0.85] },
  sariq:  { name: 'Sariq',  hex: 0xf2c014, css: '#facc15', refl: [0.92, 0.80, 0.12] },
  oq:     { name: 'Oq',     hex: 0xf2f2f2, css: '#e5e7eb', refl: [0.92, 0.92, 0.92] }
};
export const COLOR_KEYS = ['qizil', 'yashil', 'kok', 'sariq', 'oq'];
// qutilar: 0..3 — tartib dasturdagi qutiBurchak[] bilan bir xil
export const BINS = [
  { color: 'qizil', angle: 165 }, { color: 'yashil', angle: 135 },
  { color: 'kok', angle: 45 }, { color: 'sariq', angle: 15 }
];

export const SHAPES = {
  kub: { name: 'Kub' }, silindr: { name: 'Silindr' }, shar: { name: 'Shar' },
  piramida: { name: 'Piramida' }, prizma: { name: 'Prizma' }
};
export const SHAPE_KEYS = Object.keys(SHAPES);

const rad = d => d * Math.PI / 180;

// To'g'ri kinematika: servo burchaklari (gradus) → ushlagich uchi koordinatasi
// asos: 90° = lentaga qarab (+z), yelka: bo'g'imning gorizontdan balandligi, tirsak: ikki bo'g'im orasidagi ichki burchak
export function fk(b, s, e) {
  const p1 = rad(s), p2 = rad(s - (180 - e));
  const r = G.L1 * Math.cos(p1) + G.L2 * Math.cos(p2);
  const wy = G.H0 + G.L1 * Math.sin(p1) + G.L2 * Math.sin(p2);
  const th = rad(b);
  return { x: G.BASE_X + Math.cos(th) * r, z: G.BASE_Z + Math.sin(th) * r, y: wy - G.GRIP, r, elbowR: G.L1 * Math.cos(p1), elbowY: G.H0 + G.L1 * Math.sin(p1) };
}

// Teskari kinematika (kosinuslar teoremasi): nuqta → burchaklar
export function ik(x, y, z) {
  const dx = x - G.BASE_X, dz = z - G.BASE_Z;
  const r = Math.hypot(dx, dz), wy = y + G.GRIP - G.H0;
  const d = Math.hypot(r, wy);
  if (d > G.L1 + G.L2 - 1e-4 || d < Math.abs(G.L1 - G.L2) + 0.01) return null;
  const e = Math.acos((G.L1 ** 2 + G.L2 ** 2 - d * d) / (2 * G.L1 * G.L2));
  const a = Math.acos((G.L1 ** 2 + d * d - G.L2 ** 2) / (2 * G.L1 * d));
  const s = Math.atan2(wy, r) + a;
  let b = Math.atan2(dz, dx) * 180 / Math.PI; if (b < 0) b += 360;
  return { b, s: s * 180 / Math.PI, e: e * 180 / Math.PI };
}

export function binPos(i) {
  const th = rad(BINS[i].angle);
  return { x: G.BASE_X + Math.cos(th) * G.BIN_R, z: G.BASE_Z + Math.sin(th) * G.BIN_R };
}

// Ushlagich jag'lari orasidagi masofa (servo burchagiga bog'liq)
export const jawGap = gAng => 0.012 + Math.max(0, Math.min(180, gAng)) / 180 * 0.06;

// TCS3200 modeli: filtr orqali tushgan yorug'lik qancha ko'p bo'lsa, impuls shuncha qisqa (mks)
export function tcsPulse(refl, light = 1) {
  const I = light * (0.05 + 0.95 * refl);
  return Math.max(4, Math.round(15 / Math.max(0.02, I) + (Math.random() - 0.5) * 4));
}
export const BELT_REFL = [0.10, 0.10, 0.10];

export const DEFAULT_CALIB = { pick: { b: 90, s: 35, e: 145 }, carry: { s: 65, e: 125 }, bins: [165, 135, 45, 15], open: 120, close: 40 };
export const DEFAULT_PINS = { BELT: 5, IR: 2, S2: 7, S3: 8, OUT: 4, ASOS: 9, YELKA: 10, TIRSAK: 11, QISQICH: 6, BUZZER: 12 };
export const PIN_INFO = {
  BELT: { name: 'Konveyer motori (MOSFET SIG)', need: 'pwm', define: 'BELT' },
  IR: { name: 'IR sensor OUT', define: 'IR' },
  S2: { name: 'TCS3200 S2', define: 'S2' },
  S3: { name: 'TCS3200 S3', define: 'S3' },
  OUT: { name: 'TCS3200 OUT', define: 'OUT' },
  ASOS: { name: 'Asos servosi', define: 'ASOS_PIN' },
  YELKA: { name: 'Yelka servosi', define: 'YELKA_PIN' },
  TIRSAK: { name: 'Tirsak servosi', define: 'TIRSAK_PIN' },
  QISQICH: { name: 'Qisqich servosi', define: 'QISQICH_PIN' },
  BUZZER: { name: 'Buzzer', define: 'BUZZER' }
};
