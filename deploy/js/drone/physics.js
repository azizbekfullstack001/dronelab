// Dron loyihasi hisob-kitoblari (propeller nazariyasi: T = Ct·ρ·n²·D⁴, P = Cp·ρ·n³·D⁵)
export const RHO = 1.225; // havo zichligi, kg/m³
export const G = 9.81;

export const MOTORS = [
  { id: 'm1404', name: '1404 — 3800KV', kv: 3800, mass: 9, imax: 12, note: '3" mikro dronlar uchun' },
  { id: 'm2207a', name: '2207 — 2450KV', kv: 2450, mass: 33, imax: 40, note: '5" freestyle, 4S batareya' },
  { id: 'm2207b', name: '2207 — 1950KV', kv: 1950, mass: 33, imax: 40, note: '5" freestyle, 6S batareya' },
  { id: 'm2806', name: '2806.5 — 1300KV', kv: 1300, mass: 52, imax: 45, note: '7" uzoq masofa' },
  { id: 'm3115', name: '3115 — 900KV', kv: 900, mass: 78, imax: 50, note: '9–10" kino dronlar' },
  { id: 'm4114', name: '4114 — 400KV', kv: 400, mass: 125, imax: 30, note: '13–15" yuk tashuvchi' }
];

export const DEFAULT_DESIGN = { arms: 4, frameInch: 5, motor: 'm2207a', propInch: 5.1, pitch: 4.3, blades: 3, cells: 4, mAh: 1500, payload: 0 };

export function loadDesign() {
  try { return { ...DEFAULT_DESIGN, ...JSON.parse(localStorage.getItem('dronelab.design') || '{}') }; }
  catch { return { ...DEFAULT_DESIGN }; }
}
export function saveDesign(d) { localStorage.setItem('dronelab.design', JSON.stringify(d)); }

export function armLength(arms, frameInch) { return frameInch * 0.0254 * 0.6 / Math.sin(Math.PI / arms); }

export function compute(d) {
  const motor = MOTORS.find(m => m.id === d.motor) || MOTORS[1];
  const D = d.propInch * 0.0254;
  const pd = d.pitch / d.propInch;
  const bladeK = d.blades === 2 ? 1 : d.blades === 3 ? 1.18 : 1.3;
  const Ct = 0.105 * (1 + (pd - 0.6) * 0.5) * bladeK;
  const Cp = 0.055 * (pd + 0.25) / 1.11 * (d.blades === 2 ? 1 : d.blades === 3 ? 1.35 : 1.55);
  const Vnom = d.cells * 3.7;
  const Vfull = d.cells * 4.2;
  let n = motor.kv * Vnom * 0.85 / 60; // ayl/s
  let P = Cp * RHO * n ** 3 * D ** 5;
  let I = P / (Vnom * 0.85);
  let currentLimited = false;
  if (I > motor.imax) { currentLimited = true; n *= Math.cbrt(motor.imax / I); P = Cp * RHO * n ** 3 * D ** 5; I = P / (Vnom * 0.85); }
  const Tmax = Ct * RHO * n * n * D ** 4; // N, bitta motor

  const L = armLength(d.arms, d.frameInch);
  const m = {
    frame: 6 * d.frameInch ** 1.6 * (d.arms / 4) ** 0.85,
    motors: motor.mass * d.arms,
    props: 0.5 * d.propInch ** 1.7 * (d.blades / 3 + 0.4) / 1.4 * d.arms,
    battery: 0.03 * d.cells * d.mAh + 8,
    electronics: 35 + d.arms * 4,
    payload: d.payload
  };
  const massG = Object.values(m).reduce((a, b) => a + b, 0);
  const mass = massG / 1000;
  const W = mass * G;
  const Ttot = Tmax * d.arms;
  const tw = Ttot / W;
  const hoverThr = Math.sqrt(Math.min(1, W / Ttot));
  const nh = n * hoverThr;
  const Ph = Cp * RHO * nh ** 3 * D ** 5;
  // qisman yuklamada motor+ESC samaradorligi pasayadi (empirik koeffitsient)
  const loss = 1 + (1 - Math.min(1, W / Ttot)) * 1.1;
  const Ih = d.arms * Ph * loss / (Vnom * 0.8) + 0.6;
  const usable = d.mAh / 1000 * 0.8;
  const hoverMin = tw > 1 ? usable / Ih * 60 : 0;
  const mixedMin = hoverMin * 0.62;
  const CdA = 0.04 * (L / 0.108) ** 2 + (d.payload > 0 ? 0.01 : 0);
  const Fh = tw > 1 ? Math.sqrt(Ttot ** 2 - W ** 2) : 0;
  const vmax = Math.sqrt(2 * Fh / (RHO * CdA));
  const Imax = I * d.arms + 0.6;
  const cNeeded = Imax / (d.mAh / 1000);
  const adj = 2 * L * Math.sin(Math.PI / d.arms);
  const kYaw = (Cp / (2 * Math.PI)) / Ct * D; // moment / tortish nisbati, m
  const warnings = [];
  if (tw < 1) warnings.push(['bad', `Tortish kuchi og'irlikdan kam (T/W = ${tw.toFixed(2)}). Dron yerdan umuman ko'tarila olmaydi!`]);
  else if (tw < 1.6) warnings.push(['bad', `T/W = ${tw.toFixed(2)} — juda zaif. Shamolda yoki manyovrda boshqaruv yetmaydi. Kamida 2 bo'lishi kerak.`]);
  else if (tw < 2.5) warnings.push(['', `T/W = ${tw.toFixed(1)} — kino va yuk tashish uchun yetarli, lekin chaqqon emas.`]);
  else if (tw < 6) warnings.push(['ok', `T/W = ${tw.toFixed(1)} — yaxshi muvozanat: chaqqon va barqaror.`]);
  else warnings.push(['ok', `T/W = ${tw.toFixed(1)} — poyga (racing) darajasi! Juda tez, lekin batareya tez tugaydi.`]);
  if (adj < D * 1.02) warnings.push(['bad', `Propellerlar bir-biriga tegadi! Qo'shni motorlar oralig'i ${(adj * 1000).toFixed(0)} mm, propeller diametri ${(D * 1000).toFixed(0)} mm. Kichikroq propeller yoki kattaroq rama tanlang.`]);
  if (d.propInch < d.frameInch * 0.65) warnings.push(['', 'Propeller rama uchun juda kichik — samaradorlik past.']);
  if (currentLimited) warnings.push(['bad', `Motor ${motor.imax} A dan ortiq tok talab qilmoqda — qiziydi va to'liq aylana olmaydi. Kichikroq propeller, past KV yoki kamroq S tanlang.`]);
  if (hoverThr > 0.7 && tw >= 1) warnings.push(['bad', `Muallaq turish uchun gaz ${(hoverThr * 100).toFixed(0)}% — zaxira kuch juda kam.`]);
  if (hoverMin > 0 && hoverMin < 3) warnings.push(['', `Parvoz vaqti juda qisqa (${hoverMin.toFixed(1)} min). Sig'imi kattaroq batareya oling yoki og'irlikni kamaytiring.`]);
  if (motor.kv * d.cells * 3.7 > 60000 && d.propInch > 5.5) warnings.push(['bad', 'Yuqori KV + katta propeller + ko\'p S — motor kuyishi mumkin.']);
  if (cNeeded > 120) warnings.push(['', `Batareya ${cNeeded.toFixed(0)}C tok berishi kerak — bunday LiPo kam uchraydi.`]);
  return {
    motor, D, Ct, Cp, n, rpm: n * 60, Tmax, Ttot, P, I, Imax, L, m, massG, mass, W, tw, hoverThr, Ih, hoverMin, mixedMin, vmax, CdA, cNeeded, kYaw,
    Vnom, Vfull, adj, warnings, design: d
  };
}

// Parvoz simulyatori uchun parametrlar
export function flightParams(d) {
  const r = compute(d);
  const Iz = r.mass * r.L * r.L * 0.5 + 0.0004;
  return {
    mass: r.mass, Tmax: r.Tmax, arms: d.arms, L: r.L, kYaw: r.kYaw, CdA: r.CdA,
    inertia: [Iz * 0.55, Iz, Iz * 0.55],
    cells: d.cells, mAh: d.mAh, Imax: r.I, Pmax: r.P, propInch: d.propInch, payload: d.payload, result: r
  };
}
