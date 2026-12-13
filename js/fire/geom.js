// Yong'in laboratoriyasi: xona, robot o'lchamlari, olov va sensorlar modeli (metr, radian)
// Robot: oldinga yo'nalish (cos a, sin a) — (x, z) tekisligida. Chap tomon = a − 90°.

export const R = {
  TRACK: 0.17, RADIUS: 0.14, VMAX: 0.34, DEAD: 60,     // g'ildiraklar orasi, gabarit radiusi, maks. tezlik, PWM o'lik zona
  SENSOR_FWD: 0.13, SENSOR_ANG: 40 * Math.PI / 180, SENSOR_FOV: 65 * Math.PI / 180,
  NOZZLE_FWD: 0.12, NOZZLE_H: 0.13, JET_V: 2.6, JET_ELEV: 0,
  TANK_ML: 500, PUMP_MLS: 25, DROPS_PER_S: 60
};
export const ROOM = { X: 2.0, Z: 1.5, WALL_H: 0.32 };   // xona 4 × 3 m

// mebel (to'siqlar): box — markaz, o'lcham, burilish; balandlik — ko'rinish uchun
export const FURNITURE = [
  { t: 'box', name: 'Divan', x: -1.25, z: -1.18, w: 1.1, d: 0.48, h: 0.42, r: 0, color: 0x6b7fa8 },
  { t: 'box', name: 'Stol', x: -0.75, z: 0.15, w: 0.7, d: 0.45, h: 0.38, r: 0, color: 0xa47148 },
  { t: 'box', name: 'Shkaf', x: 1.68, z: -1.25, w: 0.6, d: 0.42, h: 0.6, r: 0, color: 0xc8a97e },
  { t: 'box', name: 'Karavot', x: 1.45, z: 0.95, w: 0.9, d: 0.95, h: 0.3, r: 0, color: 0xd9dde4 },
  { t: 'cyl', name: 'Gul tuvak', x: -1.8, z: 0.45, r: 0.12, h: 0.35, color: 0x8b5e3c },
  { t: 'box', name: 'Devor (xonalar orasida)', x: 0.55, z: -0.55, w: 0.08, d: 1.9, h: 0.32, r: 0, color: 0xf3f4f6, wall: true }
];
export const START = { x: -1.65, z: 1.15, a: 0 };
export const WINDOW = { x: -0.4, z: -1.5, I: 0.8 };      // deraza: quyosh nuri — «yolg'on olov»

export const SCENARIOS = {
  bitta: { name: '1 ta olov', fires: [[0.0, 1.0, 0.6]] },
  uchta: { name: '3 ta olov', fires: [[-0.2, 1.05, 0.5], [-1.5, -0.55, 0.55], [0.15, -0.95, 0.5]] },
  ikki: { name: 'Ikki xona (devor orqasida)', fires: [[-1.2, 0.85, 0.5], [1.2, -0.45, 0.6], [1.0, 0.2, 0.45]] },
  tasodif: { name: 'Tasodifiy 4 ta', random: 4 },
  quyosh: { name: "Quyosh nuri tuzog'i", fires: [[0.1, 0.9, 0.5], [-1.4, -0.5, 0.5]], sun: true }
};

export const DEFAULT_PINS = { ENA: 5, IN1: 7, IN2: 8, ENB: 6, IN3: 12, IN4: 13, TRIG: 2, ECHO: 3, SERVO: 10, NASOS: 4, BUZZER: 11, LED: 9, OLOV_CHAP: 14, OLOV_MARKAZ: 15, OLOV_ONG: 16 };
export const PIN_INFO = {
  ENA: { name: 'L298N ENA (chap motorlar tezligi)', need: 'pwm', define: 'ENA' },
  IN1: { name: 'L298N IN1 (chap, yo\'nalish)', define: 'IN1' },
  IN2: { name: 'L298N IN2 (chap, yo\'nalish)', define: 'IN2' },
  ENB: { name: 'L298N ENB (o\'ng motorlar tezligi)', need: 'pwm', define: 'ENB' },
  IN3: { name: 'L298N IN3 (o\'ng, yo\'nalish)', define: 'IN3' },
  IN4: { name: 'L298N IN4 (o\'ng, yo\'nalish)', define: 'IN4' },
  TRIG: { name: 'HC-SR04 TRIG', define: 'TRIG' },
  ECHO: { name: 'HC-SR04 ECHO', define: 'ECHO' },
  SERVO: { name: 'Soplo servosi (signal)', define: 'SERVO_PIN' },
  NASOS: { name: 'Nasos relesi IN', define: 'NASOS' },
  BUZZER: { name: 'Buzzer', define: 'BUZZER' },
  LED: { name: 'Ogohlantirish LED', define: 'LED' },
  OLOV_CHAP: { name: 'Chap olov sensori AO', need: 'analog', define: 'OLOV_CHAP' },
  OLOV_MARKAZ: { name: 'Markaziy olov sensori AO', need: 'analog', define: 'OLOV_MARKAZ' },
  OLOV_ONG: { name: "O'ng olov sensori AO", need: 'analog', define: 'OLOV_ONG' }
};
export const pinName = p => p >= 14 ? 'A' + (p - 14) : String(p);

// ---------- 2D geometriya ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function rayBox(ox, oz, dx, dz, b) {
  const c = Math.cos(b.r || 0), s = Math.sin(b.r || 0);
  const lx = (ox - b.x) * c - (oz - b.z) * s, lz = (ox - b.x) * s + (oz - b.z) * c;
  const ldx = dx * c - dz * s, ldz = dx * s + dz * c;
  let tmin = -Infinity, tmax = Infinity;
  for (const [o, d, h] of [[lx, ldx, b.w / 2], [lz, ldz, b.d / 2]]) {
    if (Math.abs(d) < 1e-9) { if (Math.abs(o) > h) return Infinity; continue; }
    let t1 = (-h - o) / d, t2 = (h - o) / d; if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
  }
  return tmax >= Math.max(0, tmin) ? Math.max(0, tmin) : Infinity;
}
export function rayCyl(ox, oz, dx, dz, c) {
  const fx = ox - c.x, fz = oz - c.z;
  const b = fx * dx + fz * dz, cc = fx * fx + fz * fz - c.r * c.r;
  const disc = b * b - cc; if (disc < 0) return Infinity;
  const t = -b - Math.sqrt(disc); return t >= 0 ? t : (cc < 0 ? 0 : Infinity);
}
export const rayObs = (ox, oz, dx, dz, o) => o.t === 'cyl' ? rayCyl(ox, oz, dx, dz, o) : rayBox(ox, oz, dx, dz, o);
export function pushCircle(x, z, r, o) {
  if (o.t === 'cyl') {
    const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), m = r + o.r;
    return d < m && d > 1e-6 ? [dx / d * (m - d), dz / d * (m - d)] : null;
  }
  const c = Math.cos(o.r || 0), s = Math.sin(o.r || 0);
  const lx = (x - o.x) * c - (z - o.z) * s, lz = (x - o.x) * s + (z - o.z) * c;
  const qx = clamp(lx, -o.w / 2, o.w / 2), qz = clamp(lz, -o.d / 2, o.d / 2);
  const ddx = lx - qx, ddz = lz - qz, d = Math.hypot(ddx, ddz);
  if (d >= r) return null;
  let px, pz;
  if (d < 1e-6) { const ex = o.w / 2 - Math.abs(lx), ez = o.d / 2 - Math.abs(lz); if (ex < ez) { px = Math.sign(lx) * (ex + r); pz = 0; } else { px = 0; pz = Math.sign(lz) * (ez + r); } }
  else { px = ddx / d * (r - d); pz = ddz / d * (r - d); }
  return [px * c + pz * s, -px * s + pz * c];
}
export function walls() {
  const { X, Z } = ROOM, t = 0.06;
  return [{ t: 'box', x: 0, z: -Z - t / 2, w: 2 * X + 2 * t, d: t }, { t: 'box', x: 0, z: Z + t / 2, w: 2 * X + 2 * t, d: t }, { t: 'box', x: -X - t / 2, z: 0, w: t, d: 2 * Z }, { t: 'box', x: X + t / 2, z: 0, w: t, d: 2 * Z }];
}

// ---------- Olov sensori (IR fotodiod + LM393) ----------
// signal = Σ √I · javob(burchak) / (d² + 0.05),  AO = 1023 / (1 + K·signal)  → olov yaqin/kuchli bo'lsa qiymat kichik
export const FLAME_K = 0.74;
export function flameSignal(sx, sz, dirA, sources, blocked) {
  let S = 0;
  for (const f of sources) {
    if (f.I <= 0.02) continue;
    const dx = f.x - sx, dz = f.z - sz, d = Math.hypot(dx, dz);
    let da = Math.atan2(dz, dx) - dirA; da = Math.atan2(Math.sin(da), Math.cos(da));
    if (Math.abs(da) > R.SENSOR_FOV) continue;
    if (blocked(sx, sz, dx / d, dz / d, d)) continue;
    const resp = Math.pow(Math.cos(da / R.SENSOR_FOV * Math.PI / 2), 2);
    S += Math.sqrt(f.I) * resp / (d * d + 0.05);   // kichik olov ham yaqindan yorqin ko'rinadi
  }
  return S;
}
export const flameAO = S => 1023 / (1 + FLAME_K * S);
