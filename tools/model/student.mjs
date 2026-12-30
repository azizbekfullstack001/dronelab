// Talaba modeli noldan: tana, kiyim, soch va ryukzak matematik sirtlar (SDF) bilan chiziladi, to'rga aylantiriladi, skeletga bog'lanadi.
// Keyin yengil nusxa ham yangilanadi (models/talaba.glb.gz, tools/slim-glb.html + gzip -9).
// Ishga tushirish: node tools/model/student.mjs  →  models/talaba.glb   (tashqi model yoki kutubxona ishlatilmaydi)
import { writeFileSync } from 'node:fs';
const { sin, cos, abs, max, min, sqrt, hypot, PI, exp } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ---------- shakllar ----------
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; }, smax = (a, b, k) => -smin(-a, -b, k);
const ell = (p, c, r) => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], k0 = hypot(x / r[0], y / r[1], z / r[2]), k1 = hypot(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2])); return k1 < 1e-9 ? -min(...r) : k0 * (k0 - 1) / k1; };
const cap = (p, a, b, ra, rb = ra) => { const px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t); };
const rbox = (p, c, h, r) => { const x = abs(p[0] - c[0]) - h[0] + r, y = abs(p[1] - c[1]) - h[1] + r, z = abs(p[2] - c[2]) - h[2] + r; return hypot(max(x, 0), max(y, 0), max(z, 0)) + min(max(x, y, z), 0) - r; };
const mx = p => [abs(p[0]), p[1], p[2]];                                     // chap-o'ng simmetriya
const path = (p, pts, r) => { let d = 1e9; for (let i = 1; i < pts.length; i++) d = min(d, cap(p, pts[i - 1], pts[i], r(i - 1), r(i))); return d; };

// ---------- skelet (metr; yuz +z, chap qo'l +x; qo'llar 42° ochilgan) ----------
const AA = 42 * PI / 180, AD = [sin(AA), -cos(AA), 0], IN = [-cos(AA), -sin(AA), 0];       // qo'l yo'nalishi va kaft tomoni (chap)
const SH = [0.172, 1.415, -0.012], EL = add(SH, AD, 0.275), WR = add(EL, add(AD, [0, 0, 0.06]), 0.25);
const FD = norm(add(AD, [0, 0, 0.1]));
const J = {
  Hips: [0, 0.965, 0], Spine: [0, 1.06, -0.004], Spine1: [0, 1.17, -0.01], Spine2: [0, 1.29, -0.016], Neck: [0, 1.468, -0.022], Head: [0, 1.548, -0.006], HeadTop_End: [0, 1.76, 0],
  Shoulder: [0.035, 1.42, -0.012], Arm: SH, ForeArm: EL, Hand: WR, UpLeg: [0.094, 0.925, 0], Leg: [0.102, 0.505, 0.012], Foot: [0.104, 0.088, -0.022], ToeBase: [0.108, 0.028, 0.105], Toe_End: [0.11, 0, 0.19]
};
// barmoqlar: [nomi, kaftdagi boshlanishi (uzunlik, bosh barmoq tomonga), bo'g'im uzunliklari, qalinligi]
const FG = [['Index', 0.087, 0.027, [0.041, 0.025, 0.021], 0.0087], ['Middle', 0.091, 0.006, [0.046, 0.028, 0.022], 0.0089], ['Ring', 0.086, -0.0145, [0.042, 0.026, 0.021], 0.0084], ['Pinky', 0.077, -0.033, [0.033, 0.02, 0.018], 0.0074]];
const fingers = FG.map(([n, u, w, L, r]) => { let p = add(add(WR, FD, u), [0, 0, 1], w); const pts = [p]; let d = norm(add(FD, [0, 0, 1], w * 1.6)); L.forEach((l, i) => { d = norm(add(d, IN, 0.09 + i * 0.05)); p = add(p, d, l); pts.push(p); }); return { n, pts, r }; });
{ let p = add(add(add(WR, FD, 0.022), [0, 0, 1], 0.022), IN, 0.006); const pts = [p]; let d = norm(add(add(FD, [0, 0, 1], 0.95), IN, 0.35)); for (const l of [0.042, 0.032, 0.025]) { p = add(p, d, l); pts.push(p); d = norm(add(d, FD, 0.28)); } fingers.unshift({ n: 'Thumb', pts, r: 0.0105 }); }
for (const f of fingers) f.pts.forEach((p, i) => J[`Hand${f.n}${i + 1}`] = p);
const MID = new Set(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'HeadTop_End']);
const PAR = { Spine: 'Hips', Spine1: 'Spine', Spine2: 'Spine1', Neck: 'Spine2', Head: 'Neck', HeadTop_End: 'Head', Shoulder: 'Spine2', Arm: 'Shoulder', ForeArm: 'Arm', Hand: 'ForeArm', UpLeg: 'Hips', Leg: 'UpLeg', Foot: 'Leg', ToeBase: 'Foot', Toe_End: 'ToeBase' };
for (const f of fingers) f.pts.forEach((_, i) => PAR[`Hand${f.n}${i + 1}`] = i ? `Hand${f.n}${i}` : 'Hand');
const bones = [], bi = {}; const bone = (n, p, par) => { bi[n] = bones.length; bones.push({ n, p, par: par == null ? -1 : bi[par] }); };
for (const n of MID) bone(n, J[n], PAR[n]);
for (const [S, k] of [['Left', 1], ['Right', -1]]) for (const n of Object.keys(J)) if (!MID.has(n)) bone(S + n, [J[n][0] * k, J[n][1], J[n][2]], MID.has(PAR[n]) ? PAR[n] : S + PAR[n]);

// ---------- bosh ----------
const EYE = [0.0318, 1.6445, 0.0732], ER = 0.0156;
function headBase(p) {
  const q = mx(p); let d = ell(p, [0, 1.668, -0.012], [0.0775, 0.088, 0.097]);
  d = smin(d, ell(p, [0, 1.63, 0.026], [0.0655, 0.084, 0.069]), 0.03); d = smin(d, ell(p, [0, 1.584, 0.034], [0.047, 0.037, 0.05]), 0.03);
  d = smin(d, cap(q, [0.014, 1.558, 0.066], [0.041, 1.588, 0.02], 0.0135, 0.0165), 0.026);                // jag' chizig'i
  d = smin(d, ell(p, [0, 1.5545, 0.07], [0.018, 0.0145, 0.0145]), 0.02);                                    // iyak
  d = smin(d, ell(q, [0.04, 1.618, 0.063], [0.021, 0.015, 0.018]), 0.024);                                 // yonoq
  return smin(d, cap(p, [0, 1.40, -0.034], [0, 1.575, -0.022], 0.054, 0.0475), 0.026);                      // bo'yin
}
function head(p) {
  const q = mx(p); let d = headBase(p);
  d = smax(d, -ell(q, [EYE[0], EYE[1], 0.106], [0.0205, 0.0125, 0.0205]), 0.013);                          // ko'z chuqurligi
  d = smin(d, cap(q, [0.014, 1.663, 0.0885], [0.044, 1.6655, 0.074], 0.0055, 0.0045), 0.014);              // qosh suyagi
  // burun
  d = smin(d, cap(p, [0, 1.6535, 0.0885], [0, 1.6185, 0.1075], 0.0062, 0.0098), 0.013); d = smin(d, ell(q, [0.0088, 1.6125, 0.099], [0.0072, 0.0062, 0.0085]), 0.007); d = smax(d, -ell(q, [0.0062, 1.6072, 0.1005], [0.0032, 0.0028, 0.0048]), 0.003);
  // lablar
  d = smin(d, ell(q, [0.0065, 1.5895, 0.0895], [0.013, 0.0042, 0.0068]), 0.006); d = smin(d, ell(p, [0, 1.5795, 0.0885], [0.0155, 0.0052, 0.0072]), 0.006);
  { const yl = 1.585 + 2.6 * q[0] * q[0] * 3.2; d = smax(d, -(hypot(p[1] - yl, max(0, 0.0935 - p[2] - q[0] * q[0] * 9) * 0.55) + max(0, q[0] - 0.0215) * 2 - 0.0011), 0.0028); }      // og'iz chizig'i: chetlari ko'tarilgan (jilmayish)
  // quloq
  { const e = sub(q, [0.0775, 1.633, -0.008]), y = e[1] * cos(0.18) - e[2] * sin(0.18), z = e[1] * sin(0.18) + e[2] * cos(0.18), t = e[0] * 0.92 + z * 0.38; let u = ell([t, y, z], [0, 0, 0], [0.0072, 0.031, 0.0185]); u = smax(u, -ell([t, y, z], [0.0085, 0.004, 0.002], [0.0062, 0.0185, 0.0098]), 0.004); d = smin(d, u, 0.006); }
  // qovoqlar: ko'z soqqasi ustidagi yupqa qobiq, oldida bodomsimon teshik
  { const e = sub(q, EYE), L = len(e) - ER - 0.0021, u = e[0] * 0.995 - e[1] * 0.08, v = e[1] - e[0] * 0.10, w = u / 0.0152, op = 1 - w * w, hu = 0.0068 * max(0, op) - 0.0002, hl = 0.0058 * max(0, op) - 0.0002, hole = e[2] > 0 ? max(v - hu, -v - hl, abs(u) - 0.0152) : 1; d = smax(smin(d, L, 0.0055), -hole, 0.0012); }
  return d;
}
// ---------- soch: yon tomoni kalta, tepasi hajmli va yonga taralgan ----------
const locks = []; { const R = (i => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 34; i++) { const u = i / 33, x0 = mix(0.052, -0.054, u) + (R() - 0.5) * 0.006, back = -0.02 - R() * 0.03, k = 1 - Math.pow(abs(x0 - 0.004) / 0.075, 2) * 0.62;
    const a = [x0 * 0.9, 1.742 + 0.012 * k, back], b = [x0 - 0.007, 1.751 + 0.011 * k + R() * 0.004, 0.024 + R() * 0.01], c = [x0 - 0.016, 1.733 + 0.016 * k + R() * 0.006, 0.062 + R() * 0.009 - abs(x0) * 0.22], e = [x0 - 0.026 - R() * 0.006, 1.707 + 0.014 * k + R() * 0.009, 0.08 + R() * 0.006 - abs(x0 - 0.02) * 0.46]; locks.push([a, b, c, e]); }
  for (let i = 0; i < 16; i++) { const a = -PI * 0.95 + i / 15 * PI * 0.9, r = 0.068 + R() * 0.006; locks.push([[cos(a) * r * 0.5, 1.752 - R() * 0.004, -0.02 + sin(a) * r * 0.5], [cos(a) * r * 0.98, 1.732, -0.016 + sin(a) * r * 1.12], [cos(a) * (r + 0.011), 1.703 - R() * 0.006, -0.014 + sin(a) * (r + 0.011) * 1.18]]); } }
const hairLine = p => { const z = p[2], x = abs(p[0]); return z > 0.052 ? 1.703 + (0.092 - z) * 0.15 - x * 0.08 : z > 0.012 ? mix(1.646, 1.701, ss(0.012, 0.05, z)) : z > -0.02 ? mix(1.622, 1.646, ss(-0.02, 0.012, z)) : mix(1.557, 1.622, ss(-0.085, -0.02, z)); };
function hair(p) {
  const top = ss(1.665, 1.735, p[1]), off = mix(0.0035, 0.0125, top); let d = smax(headBase(p) - off, (hairLine(p) - p[1]) * 0.8, 0.006); const g = sin((p[0] * 0.8 + p[2] * 0.15) * 420) * 0.0004;
  let l = 1e9; if (p[1] > 1.68) for (const k of locks) l = smin(l, path(p, k, i => [0.0078, 0.0092, 0.0078, 0.0024][i + (k.length === 3 ? 1 : 0)]), 0.0035);
  return smin(d, l, 0.007) + g;
}
const brow = p => { const q = mx(p), a = [0.0155, 1.6685, 0.0962], b = [0.0325, 1.6715, 0.0905], c = [0.0495, 1.6655, 0.0755]; const d = min(cap(q, a, b, 0.0024, 0.0028), cap(q, b, c, 0.0028, 0.0012)); return d + sin((q[0] + q[1] * 0.7) * 2600) * 0.0003; };

// ---------- qo'l panjasi ----------
const loc = p => { const e = sub(p, WR); return [dot(e, FD), e[2] - FD[2] * dot(e, FD), dot(e, IN)]; };       // uzunlik, bosh barmoq tomon, kaft tomon
function hand(p0) {
  const p = mx(p0), [u, w, n] = loc(p); let d = rbox([u, w, n], [0.047, -0.002, 0.001], [0.045, 0.039 - 0.0045 * ss(0.05, 0, u), 0.0135], 0.0125);
  d = smin(d, cap(p, add(WR, FD, -0.06), add(WR, FD, 0.012), 0.0265, 0.0235), 0.018); d = smin(d, ell([u, w, n], [0.034, 0.024, 0.011], [0.027, 0.014, 0.0125]), 0.014); d = smin(d, ell([u, w, n], [0.036, -0.022, 0.009], [0.03, 0.013, 0.01]), 0.012);
  for (const f of fingers) { let q = 1e9; for (let i = 0; i < 3; i++) { const r = f.r * [1, 0.95, 0.87][i]; q = smin(q, cap(p, f.pts[i], f.pts[i + 1], r, r * 0.93), 0.004); } d = smin(d, q, f.n === 'Thumb' ? 0.012 : 0.0065); }
  return d;
}
// ---------- kiyim ----------
const fold = (t, k) => sin(t * k) * 0.5 + sin(t * k * 1.7 + 1.3) * 0.5;
function torso(p) {
  const y = p[1], q = mx(p); let d = ell(p, [0, 1.285, -0.008], [0.168, 0.2, 0.118]); d = smin(d, ell(p, [0, 1.10, 0.0], [0.15, 0.19, 0.114]), 0.08); d = smin(d, ell(p, [0, 0.985, 0.0], [0.166, 0.105, 0.122]), 0.06);
  d = smin(d, cap(q, [0.02, 1.425, -0.022], [0.15, 1.408, -0.014], 0.062, 0.06), 0.06);                      // yelka
  return smax(smax(d, y - 1.478, 0.03), 0.905 - y, 0.012);
}
function hoodie(p) {
  const q = mx(p), y = p[1]; let d = torso(p) - 0.006;
  { const t = clamp(dot(sub(q, SH), AD) / 0.525), a = dot(sub(q, SH), AD), nearE = exp(-Math.pow((a - 0.275) / 0.05, 2)), nearW = ss(0.36, 0.47, a) * (1 - ss(0.478, 0.488, a)); let s = min(cap(q, SH, EL, 0.064, 0.053), cap(q, EL, WR, 0.053, 0.044)); s = smin(s, cap(q, SH, EL, 0.064, 0.053), 0.02); s += (nearE * 0.0042 * fold(a + p[2] * 0.35, 120) + nearW * 0.0045 * fold(a - p[2] * 0.25, 170)) * ss(0.03, 0.12, a) - 0.004 * nearW; s = smax(s, dot(sub(q, WR), FD) - 0.012, 0.006); const cuff = smax(cap(q, add(WR, FD, -0.06), add(WR, FD, 0.012), 0.0365, 0.0345), abs(dot(sub(q, WR), FD) + 0.018) - 0.028, 0.006) + 0.0006 * sin(Math.atan2(loc(q)[2], loc(q)[1]) * 26); s = min(smax(s, dot(sub(q, WR), FD) + 0.042, 0.012), cuff); d = smin(d, s, 0.05); void t; }
  { const k = ss(0.965, 1.02, y) * (1 - ss(1.12, 1.2, y)); d += k * 0.0034 * fold(y + abs(p[0]) * 0.55 + p[2] * 0.2, 95) * ss(0.02, 0.1, abs(p[0])); d -= 0.006 * ss(1.03, 0.985, y) * ss(0.955, 0.975, y); }         // beldagi burmalar
  if (y < 0.96) d += 0.0035 + 0.0008 * sin(Math.atan2(p[2], p[0]) * 90);                                     // tasma
  // cho'ntak (kenguru) va kapyushon
  { const w = 0.098 - 0.045 * ss(1.02, 1.105, y), e = smax(smax(abs(p[0]) - w, abs(y - 1.045) - 0.066, 0.01), -p[2], 0.01); d = smin(d, smax(torso(p) - 0.0125, e, 0.006), 0.003); }
  { let h = 1e9; const N = 14; for (let i = 0; i < N; i++) { const f = t => { const a = -PI * 0.08 + t * PI * 1.16, s = sin(a); return [cos(a) * 0.083, 1.468 + 0.014 * s, -0.028 - s * 0.072]; }; const s0 = i / N, s1 = (i + 1) / N, r = t => 0.0185 + 0.013 * sin(t * PI); h = min(h, cap(p, f(s0), f(s1), r(s0), r(s1))); } h = smin(h, ell(p, [0, 1.405, -0.128], [0.098, 0.075, 0.036]), 0.03); h = smin(h, cap(q, [0.083, 1.462, -0.012], [0.012, 1.408, 0.092], 0.0195, 0.0125), 0.014); d = smin(d, h, 0.012); }
  return smax(d, -smax(cap(p, [0, 1.44, -0.02], [0, 1.6, 0.0], 0.0635, 0.078), 1.445 - y, 0.01), 0.008);
}
const cords = p => { const q = mx(p); let d = path(q, [[0.021, 1.413, 0.1055], [0.0235, 1.375, 0.1155], [0.026, 1.325, 0.1235], [0.0265, 1.295, 0.1245]], () => 0.0027); return min(d, cap(q, [0.0265, 1.295, 0.1245], [0.0268, 1.278, 0.1243], 0.0036)); };
function pants(p) {
  const q = mx(p), H = J.UpLeg, K = J.Leg, F = J.Foot, y = p[1]; let d = ell(p, [0, 0.945, -0.004], [0.158, 0.1, 0.116]); d = smin(d, ell(q, [0.075, 0.905, -0.046], [0.082, 0.085, 0.078]), 0.04);
  let l = cap(q, add(H, [0.004, -0.03, 0]), add(K, [0, 0, 0.0]), 0.09, 0.062); l = smin(l, cap(q, K, add(F, [0, -0.02, 0.012]), 0.062, 0.0545), 0.03); l = smin(l, ell(q, [0.102, 0.39, -0.02], [0.054, 0.1, 0.057]), 0.03);
  const kn = exp(-Math.pow((y - 0.505) / 0.055, 2)), an = ss(0.27, 0.15, y); l += kn * 0.0008 * fold(y + p[2] * 0.4, 95) + an * 0.0046 * fold(y + (q[0] - 0.1) * 0.35 + p[2] * 0.12, 120); d = smin(d, l, 0.03);
  d = smax(d, y - 0.985, 0.01); return smax(d, 0.068 - y + (p[2] < 0 ? 0.0 : p[2] * 0.12), 0.007);
}
const shoeO = (z, side) => { const t = clamp((z + 0.085) / 0.27); return (0.0375 + 0.0125 * sin(t * PI * 0.95 + 0.12) + (side > 0 ? 0.0035 : -0.001) * ss(0.4, 0.8, t)) * sqrt(max(0.02, 1 - Math.pow(max(0, (t - 0.8) / 0.2), 2.6))) * sqrt(max(0.05, 1 - Math.pow(max(0, (0.13 - t) / 0.15), 2))); };
const shoeC = z => 0.106 + 0.006 * ss(0.02, 0.15, z);
function sole(p) { const q = mx(p), z = q[2], x = q[0] - shoeC(z), up = 0.026 + 0.004 * ss(0.12, 0.19, z), lo = 0.006 * ss(0.15, 0.195, z); let d = smax(abs(x) - shoeO(z, x) - 0.0035, smax(z - 0.1885, -0.0905 - z, 0.01), 0.012); d = smax(d, smax(q[1] - up, lo - q[1], 0.004), 0.005); return d * 0.85 + (q[1] < 0.006 ? 0.0012 * max(0, sin(z * 420)) : 0) + 0.0008 * (abs(q[1] - 0.019) < 0.0018 ? 1 : 0); }
function shoe(p) {
  const q = mx(p), z = q[2], x = q[0] - shoeC(z), hgt = z < 0.0 ? 0.108 : mix(0.108, 0.05, ss(0.0, 0.115, z)) - 0.012 * ss(0.14, 0.19, z), w = shoeO(z, x) - 0.0012, yy = clamp((q[1] - 0.02) / (hgt - 0.02), 0, 1.4), wall = abs(x) - w * sqrt(max(0.03, 1 - Math.pow(yy, 2.6) * 0.92)); let d = smax(wall, smax(z - 0.184, -0.0855 - z, 0.012), 0.018); d = smax(d, q[1] - hgt, 0.014); d = smax(d, 0.018 - q[1], 0.003);
  d = smin(d * 0.8, cap(q, [0.105, 0.07, -0.018], [0.105, 0.112, -0.022], 0.043, 0.0465), 0.02); return smax(d, q[1] - 0.116, 0.006);
}
const laces = p => { const q = mx(p); let d = 1e9; for (let i = 0; i < 5; i++) { const z = 0.038 + i * 0.0165, y = 0.0985 - i * 0.0102, w = 0.0225 - i * 0.0012; d = min(d, path(q, [[0.107 - w, y - 0.008, z], [0.107 - w * 0.45, y + 0.0015, z + 0.001], [0.107 + w * 0.45, y + 0.0015, z + 0.001], [0.107 + w, y - 0.008, z]], () => 0.0031)); } return d; };
// ---------- ryukzak ----------
const BC = [0, 1.215, -0.198];
function bag(p) { let d = rbox([p[0], p[1], p[2] + 0.05 * ss(1.33, 1.42, p[1]) * -0.4], BC, [0.138, 0.19, 0.068], 0.052); d = smin(d, rbox(p, [0, 1.135, -0.272], [0.105, 0.088, 0.03], 0.026), 0.008); d = smin(d, ell(mx(p), [0.142, 1.12, -0.19], [0.022, 0.062, 0.042]), 0.008); d = max(d, -(abs(hypot(max(0, abs(p[0]) - 0.075), max(0, abs(p[1] - 1.225) - 0.115)) - 0.052) + max(0, abs(p[2] + 0.222) - 0.0012) - 0.0016)); return min(d, path(p, [[-0.028, 1.4, -0.182], [-0.022, 1.432, -0.186], [0.022, 1.432, -0.186], [0.028, 1.4, -0.182]], () => 0.0058)); }
function strap(p) { const q = mx(p), y = p[1], x = 0.116 + 0.008 * ss(1.38, 1.2, y) + (p[2] < 0 ? -0.01 : 0), t = hoodie(p); let d = smax(t - 0.0115, abs(q[0] - x) - 0.0205, 0.006); d = smax(d, 1.165 - y, 0.006); d = max(d, -(t + 0.004)); if (p[2] < -0.05) d = max(d, 1.3 - y); return min(d, smax(smax(hoodie(p) - 0.009, abs(q[0] - (0.128 + 0.045 * ss(1.17, 1.06, y))) - 0.008, 0.003), smax(smax(y - 1.185, 1.07 - y, 0.004), -0.02 - p[2] - 0.11, 0.004), 0.004)); }

// ---------- rang ----------
const hex = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => Math.pow(v / 255, 2.2)), lc = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const SK = hex(0xe3ad86), SKR = hex(0xd8856b), LIP = hex(0xb9675a), HR = hex(0x2a1b14), HR2 = hex(0x4a3122), JN = hex(0x26344f), JN2 = hex(0x3c5178), WH = hex(0xf1f0ec), GR = hex(0x9ea4ad), BG = hex(0x1f2b4d), BG2 = hex(0x151d36), CR = hex(0xf3ead6);
const cSkin = p => { const x = abs(p[0]), g = (c, r) => exp(-(((x - c[0]) / r[0]) ** 2 + ((p[1] - c[1]) / r[1]) ** 2 + ((p[2] - c[2]) / r[2]) ** 2)); let c = SK; c = lc(c, SKR, 0.32 * g([0.043, 1.613, 0.075], [0.018, 0.014, 0.03]) + 0.25 * g([0, 1.614, 0.108], [0.012, 0.009, 0.012]) + 0.3 * g([0.08, 1.633, -0.01], [0.01, 0.03, 0.02])); { const yl = 1.585 + 8.3 * x * x, up = p[1] > yl ? (0.0066 - 7 * x * x - 0.0012 * exp(-((x / 0.004) ** 2))) : 0.0088 - 12 * x * x, m = ss(0.0014, -0.0006, abs(p[1] - yl) - up) * ss(0.024, 0.0205, x) * (p[2] > 0.07 ? 1 : 0); c = lc(c, LIP, 0.72 * m); c = lc(c, hex(0x6b2f2a), 0.75 * ss(0.0019, 0.0006, abs(p[1] - yl)) * ss(0.0235, 0.021, x) * (p[2] > 0.07 ? 1 : 0)); }
  { const e = sub([x, p[1], p[2]], EYE), v = e[1] - e[0] * 0.1, w = 1 - (e[0] / 0.0165) ** 2; if (e[2] > 0.004 && w > 0) c = lc(c, hex(0x2b1a14), 0.9 * ss(0.0024, 0.0006, abs(v - 0.0074 * w))); }                          // yuqori kiprik
  if (p[1] > 1.6) c = lc(c, HR, 0.72 * ss(0.012, -0.002, hairLine(p) - p[1]) * ss(0.05, 0.02, p[2])); return c; };
const cHair = p => lc(HR, HR2, 0.35 + 0.35 * sin((p[0] * 0.9 + p[2] * 0.2) * 300) * 0.5 + 0.35 * ss(1.72, 1.78, p[1]));
const cHood = p => { const y = p[1], w = 0.098 - 0.045 * ss(1.02, 1.105, y), seam = p[2] > 0 ? max(ss(0.0032, 0.001, abs(abs(p[0]) - w + 0.004)) * (abs(y - 1.045) < 0.064 ? 1 : 0), ss(0.003, 0.001, abs(y - 1.107)) * (abs(p[0]) < 0.054 ? 1 : 0)) : 0; const rib = y < 0.958 || dot(sub(mx(p), WR), FD) > -0.047 && abs(p[0]) > 0.4 ? 0.88 : 1, v = (1 - 0.3 * seam) * rib; return [v, v, v]; };
const cJean = p => { const x = abs(p[0]) - 0.1, y = p[1], w = 0.35 * exp(-(((y - 0.72) / 0.14) ** 2)) * ss(0.02, 0.09, p[2]) + 0.1 * exp(-(((y - 0.5) / 0.09) ** 2)) * ss(0, 0.05, p[2]); let c = lc(JN, JN2, 0.12 + w); const side = ss(0.0032, 0.0012, abs(p[2] + 0.004)) * (x > 0.02 ? 1 : 0); c = lc(c, hex(0x131b2c), 0.5 * side); return y < 0.085 ? lc(c, JN2, 0.5) : c; };
const cShoe = p => { const z = p[2], y = p[1], x = abs(p[0]) - shoeC(z); let c = WH; if (z < -0.052 && y > 0.05) c = lc(c, hex(0x2b4a8f), 0.95); if (y > 0.104) c = hex(0xdfe2e8); if (z > 0.13 && y < 0.05) c = lc(c, hex(0xd9dade), 0.7); return c; };
const cBag = p => { let c = BG; const z = hypot(max(0, abs(p[0]) - 0.075), max(0, abs(p[1] - 1.225) - 0.115)); if (abs(z - 0.052) < 0.0045 && abs(p[2] + 0.222) < 0.005) c = hex(0xe0a030); if (p[1] < 1.05 && p[2] < -0.05) c = BG2; if (abs(p[1] - 1.196) < 0.0032 && p[2] < -0.27) c = hex(0xe0a030); if (p[1] > 1.405) c = BG2; return c; };

// ---------- suyak vaznlari ----------
const chain = (y, list) => { const w = {}; let rest = 1; for (let i = list.length - 1; i > 0; i--) { const [n, at, r] = list[i], k = ss(at - r, at + r, y) * rest; w[n] = k; rest -= k; } w[list[0][0]] = rest; return w; };
const trunk = y => chain(y, [['Hips'], ['Spine', 1.05, 0.05], ['Spine1', 1.165, 0.055], ['Spine2', 1.285, 0.06]]);
const scale = (w, k, out) => { for (const n in w) if (w[n] * k > 1e-4) out[n] = (out[n] || 0) + w[n] * k; return out; };
function armW(p, S) { const q = mx(p), a = dot(sub(q, SH), AD), hnd = dot(sub(q, WR), FD), f = ss(0.275 - 0.045, 0.275 + 0.045, a), h = ss(-0.032, 0.02, hnd); return { [S + 'Arm']: (1 - f), [S + 'ForeArm']: f * (1 - h), [S + 'Hand']: f * h }; }
function wBody(p) {
  const S = p[0] >= 0 ? 'Left' : 'Right', q = mx(p), T = {}; scale(trunk(p[1]), 1, T);
  const a = dot(sub(q, SH), AD), arm = min(cap(q, SH, EL, 0.064, 0.053), cap(q, EL, WR, 0.053, 0.044)), k = ss(-0.055, 0.075, a) * ss(-0.022, 0.034, torso(p) - arm), out = {}; scale(T, 1 - k, out); scale(armW(p, S), k, out);
  const s = ss(0.05, 0.13, q[0]) * ss(1.33, 1.41, p[1]) * (1 - k) * 0.6; if (s > 0) { for (const m in out) if (!m.includes('Arm') && !m.includes('Hand')) out[m] *= 1 - s / max(1e-6, 1 - k); out[S + 'Shoulder'] = s; }      // yelka kamari
  const hem = ss(0.985, 0.915, p[1]) * 0.45 * ss(0.02, 0.09, q[0]); if (hem > 0) { const h = out.Hips || 0; out.Hips = h * (1 - hem); out[S + 'UpLeg'] = (out[S + 'UpLeg'] || 0) + h * hem; } return out;
}
function wLegs(p) { const S = p[0] >= 0 ? 'Left' : 'Right', O = S === 'Left' ? 'Right' : 'Left', q = mx(p), side = ss(-0.022, 0.022, q[0]), th = ss(0.985, 0.845, p[1] + max(0, p[2]) * -0.15), sh = ss(0.505 + 0.05, 0.505 - 0.05, p[1]), out = { Hips: 1 - th }; for (const [s, k] of [[S, side], [O, 1 - side]]) { if (k < 0.01) continue; out[s + 'UpLeg'] = th * (1 - sh) * k; const ft = ss(0.1, 0.055, p[1]) * 0.35; out[s + 'Leg'] = th * sh * k * (1 - ft); out[s + 'Foot'] = th * sh * k * ft; } return out; }
function wFoot(p) { const S = p[0] >= 0 ? 'Left' : 'Right', t = ss(0.082, 0.128, p[2]), l = ss(0.085, 0.125, p[1]) * 0.4; return { [S + 'ToeBase']: t, [S + 'Foot']: (1 - t) * (1 - l), [S + 'Leg']: (1 - t) * l }; }
const wHead = p => { const t = ss(1.505, 1.575, p[1] + p[2] * 0.35), n = ss(1.43, 1.475, p[1]); return { Head: t, Neck: (1 - t) * n, Spine2: (1 - t) * (1 - n) }; };
function wHand(p0) { const S = p0[0] >= 0 ? 'Left' : 'Right', p = mx(p0), out = {}; let best = 1e9, bf = null; for (const f of fingers) for (let i = 0; i < 3; i++) { const d = cap(p, f.pts[i], f.pts[i + 1], f.r); if (d < best) { best = d; bf = f; } } const e = sub(p, bf.pts[0]), d0 = norm(sub(bf.pts[1], bf.pts[0])), on = ss(-0.012, 0.011, dot(e, d0)) * ss(0.011, 0.003, best); let rest = on; const js = []; for (let i = 2; i > 0; i--) { const d = norm(sub(bf.pts[i + 1], bf.pts[i - 1])), k = ss(-0.0065, 0.0065, dot(sub(p, bf.pts[i]), d)) * rest; js[i] = k; rest -= k; } js[0] = rest; js.forEach((k, i) => { if (k > 1e-3) out[`${S}Hand${bf.n}${i + 1}`] = k; }); const w = ss(-0.03, 0.012, dot(sub(p, WR), FD)); out[S + 'Hand'] = (1 - on) * w; out[S + 'ForeArm'] = (1 - on) * (1 - w); return out; }

// ---------- SDF → to'r (surface nets), nuqtalar sirtga tortiladi, normal — gradiyentdan ----------
const occ = [];                    // soyalanish (AO) uchun yirik shakllar
const all = p => { let d = 1e9; for (const f of occ) d = min(d, f(p)); return d; };
function net(name, f, lo, hi, h, color, weight, keep) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), id = (i, j, k) => i + n[0] * (j + n[1] * k), V = new Float32Array(n[0] * n[1] * n[2]).fill(9), B = 6, R = B * h * 0.95;
  for (let k = 0; k < n[2]; k += B) for (let j = 0; j < n[1]; j += B) for (let i = 0; i < n[0]; i += B) { const c = f([lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h]); const far = abs(c) > R * 1.9; for (let z = k; z < min(n[2], k + B); z++) for (let y = j; y < min(n[1], j + B); y++) for (let x = i; x < min(n[0], i + B); x++) V[id(x, y, z)] = far ? c : f([lo[0] + x * h, lo[1] + y * h, lo[2] + z * h]); }
  const vi = new Int32Array(V.length).fill(-1), P = [], q = [];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    let m = 0, c = [0, 0, 0], e = 0; const v = []; for (let a = 0; a < 8; a++) { const t = V[id(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2))]; v.push(t); if (t < 0) m |= 1 << a; } if (m === 0 || m === 255) continue;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) { const u = v[a], w = v[a | b]; if (u < 0 !== w < 0) { const t = u / (u - w); c[0] += (a & 1) + (b === 1 ? t : 0); c[1] += (a >> 1 & 1) + (b === 2 ? t : 0); c[2] += (a >> 2) + (b === 4 ? t : 0); e++; } }
    vi[id(i, j, k)] = P.length; P.push([lo[0] + (i + c[0] / e) * h, lo[1] + (j + c[1] / e) * h, lo[2] + (k + c[2] / e) * h]);
  }
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const a = V[id(i, j, k)] < 0; for (const [d, u, w] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) { const b = V[id(i + d[0], j + d[1], k + d[2])] < 0; if (a === b) continue; const g = (s, t) => vi[id(i - u[0] * s - w[0] * t, j - u[1] * s - w[1] * t, k - u[2] * s - w[2] * t)], Q = [g(0, 0), g(1, 0), g(1, 1), g(0, 1)]; if (Q.some(x => x < 0)) continue; q.push(a ? Q : Q.reverse()); } }
  const grad = (p, e) => norm([f([p[0] + e, p[1], p[2]]) - f([p[0] - e, p[1], p[2]]), f([p[0], p[1] + e, p[2]]) - f([p[0], p[1] - e, p[2]]), f([p[0], p[1], p[2] + e]) - f([p[0], p[1], p[2] - e])]);
  const N = P.map(p => { for (let s = 0; s < 2; s++) { const d = f(p), g = grad(p, h * 0.25); const m = clamp(d, -h * 0.5, h * 0.5) * 0.8; p[0] -= g[0] * m; p[1] -= g[1] * m; p[2] -= g[2] * m; } return grad(p, h * 0.45); });
  const T = []; for (const [a, b, c, d] of q) { const s = len(sub(P[a], P[c])) < len(sub(P[b], P[d])); for (const t of s ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) if (!keep || t.some(x => keep(P[x]))) T.push(t); }
  const map = new Map(), out = { name, P: [], N: [], C: [], W: [], T: [] }; for (const t of T) out.T.push(t.map(x => { if (!map.has(x)) { map.set(x, out.P.length); out.P.push(P[x]); out.N.push(N[x]); } return map.get(x); }));
  // yo'nalish tashqariga qaragani tekshiriladi
  { let s = 0; for (const [a, b, c] of out.T.slice(0, 400)) { const u = sub(out.P[b], out.P[a]), v = sub(out.P[c], out.P[a]), g = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; s += dot(g, out.N[a]) > 0 ? 1 : -1; } if (s < 0) out.T.forEach(t => t.reverse()); }
  finish(out, color, weight); console.log(name, out.P.length, 'nuqta', out.T.length, 'uchburchak'); return out;
}
function finish(o, color, weight) { o.P.forEach((p, i) => { const n = o.N[i]; let ao = 0, s = 0; for (const [d, w] of [[0.012, 1], [0.03, 0.8], [0.065, 0.6]]) { ao += w * clamp(all(add(p, n, d)) / d); s += w; } ao = mix(0.5, 1, Math.pow(ao / s, 0.8)); o.C.push(color(p).map(v => v * ao)); o.W.push(weight(p)); }); }

occ.push(headBase, hair, hoodie, pants, hand, shoe, bag);
const M = [], t0 = Date.now();
const HF = p => hair(p) > -0.0025;
M.push(net('teri', head, [-0.1, 1.415, -0.12], [0.1, 1.77, 0.125], 0.0036, cSkin, wHead, HF));
{ const a = net('teri', hand, [0.46, 0.8, -0.09], [0.76, 1.09, 0.13], 0.0046, () => SK, wHand, p => dot(sub(mx(p), WR), FD) > -0.012), b = { name: 'teri', P: a.P.map(p => [-p[0], p[1], p[2]]), N: a.N.map(p => [-p[0], p[1], p[2]]), C: a.C, W: a.W.map(w => Object.fromEntries(Object.entries(w).map(([k, v]) => [k.replace('Left', 'Right'), v]))), T: a.T.map(t => [...t].reverse()) }; M.push(a, b); }
M.push(net('soch', hair, [-0.12, 1.53, -0.14], [0.12, 1.8, 0.135], 0.0048, cHair, wHead), net('soch', brow, [-0.06, 1.65, 0.06], [0.06, 1.68, 0.112], 0.0014, () => HR, wHead));
M.push(net('kiyim', hoodie, [-0.62, 0.86, -0.22], [0.62, 1.54, 0.17], 0.0115, cHood, wBody));
M.push(net('shim', pants, [-0.24, 0.03, -0.17], [0.24, 1.0, 0.15], 0.0122, cJean, wLegs, p => p[1] < 0.965));
M.push(net('poyabzal', shoe, [0.03, -0.02, -0.12], [0.19, 0.14, 0.21], 0.0062, cShoe, wFoot), net('poyabzal', sole, [0.03, -0.02, -0.12], [0.19, 0.05, 0.21], 0.006, () => hex(0xe9e9e6), wFoot), net('poyabzal', laces, [0.06, 0.03, 0.01], [0.15, 0.12, 0.13], 0.0036, () => hex(0xffffff), wFoot));
for (const a of M.filter(m => m.name === 'poyabzal')) M.push({ name: a.name, P: a.P.map(p => [-p[0], p[1], p[2]]), N: a.N.map(p => [-p[0], p[1], p[2]]), C: a.C, W: a.W.map(w => Object.fromEntries(Object.entries(w).map(([k, v]) => [k.replace('Left', 'Right'), v]))), T: a.T.map(t => [...t].reverse()) });
M.push(net('ryukzak', bag, [-0.19, 0.99, -0.33], [0.19, 1.46, -0.1], 0.0105, cBag, p => trunk(max(1.29, p[1]))), net('ryukzak', strap, [-0.2, 1.05, -0.17], [0.2, 1.52, 0.18], 0.0088, () => BG2, wBody));
M.push(net('ip', cords, [-0.04, 1.26, 0.09], [0.04, 1.43, 0.14], 0.0026, () => CR, wBody));
// ko'zlar: halqalar old tomondan zichroq, qorachiq va rangdor parda bo'yaladi
for (const s of [1, -1]) { const o = { name: 'koz', P: [], N: [], C: [], W: [], T: [] }, rings = [0, 0.1, 0.19, 0.2, 0.3, 0.42, 0.45, 0.5, 0.7, 0.95, 1.2, 1.5], K = 28; rings.forEach(a => { for (let i = 0; i < K; i++) { const b = i / K * 2 * PI, n = [sin(a) * cos(b), sin(a) * sin(b), cos(a)], g = [n[0] + 0.0, n[1], n[2]]; o.P.push([EYE[0] * s + g[0] * ER, EYE[1] + g[1] * ER, EYE[2] + g[2] * ER]); o.N.push(n); const iris = hex(0x5a3a22), c = a < 0.195 ? [0.004, 0.004, 0.005] : a < 0.43 ? lc(iris, hex(0x8a5c34), (0.42 - a) < 0.13 && n[1] < 0 ? 0.6 : 0.1) : a < 0.46 ? hex(0x2b1b12) : hex(0xf4f1ec), sh = mix(0.55, 1, ss(0.0075, 0.001, g[1] * ER)); o.C.push(c.map(v => v * (a > 0.43 ? sh : 1))); o.W.push({ Head: 1 }); } }); for (let r = 1; r < rings.length; r++) for (let i = 0; i < K; i++) { const a = (r - 1) * K + i, b = (r - 1) * K + (i + 1) % K, c = r * K + i, d = r * K + (i + 1) % K; o.T.push([a, c, d], [a, d, b]); } M.push(o); }
// ko'krakdagi va ryukzakdagi universitet belgisi (rasm — yuklash paytida beriladi)
for (const [f, c, dir, w, h] of [[hoodie, [0.082, 1.312], 1, 0.05, 0.064], [bag, [0, 1.128], -1, 0.085, 0.108]]) { const o = { name: 'belgi', P: [], N: [], C: [], W: [], T: [], UV: [] }, K = 8; for (let j = 0; j <= K; j++) for (let i = 0; i <= K; i++) { const x = c[0] + (i / K - 0.5) * w * dir, y = c[1] + (0.5 - j / K) * h; let z = dir * 0.36; for (let s = 0; s < 60; s++) z -= dir * f([x, y, z]) * 0.8; const e = 0.004, n = norm([f([x + e, y, z]) - f([x - e, y, z]), f([x, y + e, z]) - f([x, y - e, z]), f([x, y, z + e]) - f([x, y, z - e])]); o.P.push(add([x, y, z], n, 0.0014)); o.N.push(n); o.C.push([1, 1, 1]); o.W.push(dir > 0 ? wBody([x, y, z]) : trunk(1.3)); o.UV.push([i / K, j / K]); if (i && j) { const a = j * (K + 1) + i; o.T.push([a - K - 2, a - 1, a], [a - K - 2, a, a - K - 1]); } } M.push(o); }

// ---------- GLB yozish (siqilgan: joylashuv float, normal/rang bayt) ----------
const groups = {}; for (const m of M) (groups[m.name] ||= []).push(m);
const MAT = { teri: [0.62], soch: [0.5], kiyim: [0.9], shim: [0.85], poyabzal: [0.6], ryukzak: [0.75], ip: [0.8], koz: [0.12], belgi: [0.7] };
const bufs = [], views = [], accs = []; let off = 0; const view = (ta, target, stride) => { const b = Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength), pad = (4 - b.length % 4) % 4; views.push({ buffer: 0, byteOffset: off, byteLength: b.length, ...(target ? { target } : {}), ...(stride ? { byteStride: stride } : {}) }); bufs.push(b, Buffer.alloc(pad)); off += b.length + pad; return views.length - 1; };
const acc = (ta, type, ct, count, extra = {}, target = 34962, stride) => { accs.push({ bufferView: view(ta, target, stride), componentType: ct, count, type, ...extra }); return accs.length - 1; };
const nodes = [], meshes = [], materials = []; nodes.push({ name: 'Talaba', children: [] });
bones.forEach((b, i) => { const p = b.par < 0 ? b.p : sub(b.p, bones[b.par].p); nodes.push({ name: b.n, translation: p }); if (b.par < 0) nodes[0].children.push(i + 1); else (nodes[b.par + 1].children ||= []).push(i + 1); });
let tv = 0, tt = 0;
for (const [name, list] of Object.entries(groups)) {
  const n = list.reduce((a, m) => a + m.P.length, 0), P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint16Array(n * 4), JN_ = new Uint8Array(n * 4), W = new Uint8Array(n * 4), I = [], UV = name === 'belgi' ? new Float32Array(n * 2) : null; let o = 0;
  for (const m of list) { m.T.forEach(t => I.push(t[0] + o, t[1] + o, t[2] + o)); m.P.forEach((p, i) => { const k = o + i; P.set(p, k * 3); m.N[i].forEach((v, c) => N[k * 4 + c] = Math.round(v * 127)); m.C[i].forEach((v, c) => C[k * 4 + c] = Math.round(65535 * clamp(v))); C[k * 4 + 3] = 65535; if (UV) UV.set(m.UV[i], k * 2); let w = Object.entries(m.W[i]).filter(x => x[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4); const s = w.reduce((a, x) => a + x[1], 0); let left = 255; w.forEach(([b, v], c) => { const q = c === w.length - 1 ? left : Math.round(v / s * 255); left -= q; if (!(b in bi)) throw new Error('suyak yo\'q: ' + b); JN_[k * 4 + c] = bi[b]; W[k * 4 + c] = max(0, q); }); }); o += m.P.length; }
  const mn = [9, 9, 9], mxx = [-9, -9, -9]; for (let i = 0; i < n * 3; i++) { mn[i % 3] = min(mn[i % 3], P[i]); mxx[i % 3] = max(mxx[i % 3], P[i]); }
  const attributes = { POSITION: acc(P, 'VEC3', 5126, n, { min: mn, max: mxx }), NORMAL: acc(N, 'VEC3', 5120, n, { normalized: true }, 34962, 4), COLOR_0: acc(C, 'VEC4', 5123, n, { normalized: true }), JOINTS_0: acc(JN_, 'VEC4', 5121, n), WEIGHTS_0: acc(W, 'VEC4', 5121, n, { normalized: true }) }; if (UV) attributes.TEXCOORD_0 = acc(UV, 'VEC2', 5126, n);
  const idx = n > 65535 ? new Uint32Array(I) : new Uint16Array(I); materials.push({ name, pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: MAT[name][0] } }); meshes.push({ name, primitives: [{ attributes, indices: acc(idx, 'SCALAR', n > 65535 ? 5125 : 5123, I.length, {}, 34963), material: materials.length - 1 }] }); nodes.push({ name, mesh: meshes.length - 1, skin: 0 }); nodes[0].children.push(nodes.length - 1); tv += n; tt += I.length / 3;
}
const ibm = new Float32Array(bones.length * 16); bones.forEach((b, i) => { ibm.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -b.p[0], -b.p[1], -b.p[2], 1], i * 16); });
const json = { asset: { version: '2.0', generator: 'OXU talaba (tools/model/student.mjs)' }, scene: 0, scenes: [{ nodes: [0] }], nodes, meshes, materials, skins: [{ joints: bones.map((_, i) => i + 1), inverseBindMatrices: acc(ibm, 'MAT4', 5126, bones.length, {}, null) }], accessors: accs, bufferViews: views, buffers: [{ byteLength: off }] };
let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]); const bin = Buffer.concat(bufs), hd = Buffer.alloc(20), bh = Buffer.alloc(8); hd.writeUInt32LE(0x46546c67, 0); hd.writeUInt32LE(2, 4); hd.writeUInt32LE(28 + js.length + bin.length, 8); hd.writeUInt32LE(js.length, 12); hd.writeUInt32LE(0x4e4f534a, 16); bh.writeUInt32LE(bin.length, 0); bh.writeUInt32LE(0x004e4942, 4);
writeFileSync(new URL('../../models/talaba.glb', import.meta.url), Buffer.concat([hd, js, bh, bin])); console.log('jami', tv, 'nuqta', tt, 'uchburchak', ((28 + js.length + bin.length) / 1024 | 0) + ' KB', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
