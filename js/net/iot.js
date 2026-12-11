// IoT qurilmalari (Packet Tracer: End Devices → Home, Smart City, Industrial, Power Grid).
// Har bir tur: atributlar (bool / enum / num), asosiy atribut (Alt+bosish bilan o'zgaradi), sensor yoki aktuator, guruh.
const B = (k, n, ro) => ({ k, n, t: 'bool', ro: !!ro }), En = (k, n, o, ro) => ({ k, n, t: 'enum', o, ro: !!ro }), Nm = (k, n, min, max, u, ro) => ({ k, n, t: 'num', min, max, u, ro: !!ro });
export const IOT = {
  // ---- Home ----
  lamp: { n: 'Lamp', g: 'home', a: [En('state', 'Holat', ['Off', 'Dim', 'On'])] },
  light: { n: 'Light', g: 'home', a: [B('on', 'Yoqilgan')] },
  fan: { n: 'Fan', g: 'home', a: [En('speed', 'Tezlik', ['Off', 'Low', 'High'])] },
  ceilingfan: { n: 'Ceiling Fan', g: 'home', a: [En('speed', 'Tezlik', ['Off', 'Low', 'High'])] },
  door: { n: 'Door', g: 'home', a: [B('open', 'Ochiq'), B('lock', 'Qulflangan')] },
  window: { n: 'Window', g: 'home', a: [B('open', 'Ochiq')] },
  garage: { n: 'Garage Door', g: 'home', a: [B('open', 'Ochiq')] },
  coffee: { n: 'Coffee Maker', g: 'home', a: [B('on', 'Qaynatmoqda')] },
  ac: { n: 'Air Conditioner', g: 'home', a: [B('on', 'Yoqilgan'), Nm('temp', "O'rnatilgan harorat", 16, 30, '°C')] },
  furnace: { n: 'Furnace', g: 'home', a: [B('on', 'Yoqilgan')] },
  humidifier: { n: 'Humidifier', g: 'home', a: [B('on', 'Yoqilgan')] },
  speaker: { n: 'Home Speaker', g: 'home', a: [B('on', 'Ijro'), Nm('vol', 'Ovoz', 0, 10, '')] },
  sprinkler: { n: 'Lawn Sprinkler', g: 'home', a: [B('on', 'Suv sepmoqda')] },
  firesprinkler: { n: 'Fire Sprinkler', g: 'home', a: [B('on', 'Ishlamoqda')] },
  siren: { n: 'Siren', g: 'home', a: [B('on', 'Chalinmoqda')] },
  webcam: { n: 'Webcam', g: 'home', a: [B('on', 'Yozmoqda')] },
  smoke: { n: 'Smoke Detector', g: 'home', sensor: true, a: [B('alarm', 'Tutun aniqlandi', true), Nm('level', 'Tutun darajasi', 0, 100, '%', true)] },
  motion: { n: 'Motion Detector', g: 'home', sensor: true, a: [B('on', 'Harakat aniqlandi', true)] },
  temp: { n: 'Temperature Monitor', g: 'home', sensor: true, a: [Nm('value', 'Harorat', -20, 50, '°C', true)] },
  water: { n: 'Water Level Monitor', g: 'home', sensor: true, a: [Nm('value', 'Suv sathi', 0, 100, 'cm', true)] },
  // ---- Smart City ----
  streetlamp: { n: 'Street Lamp', g: 'city', a: [B('on', 'Yoqilgan')] },
  traffic: { n: 'Traffic Light', g: 'city', a: [En('color', 'Signal', ['Red', 'Yellow', 'Green'])] },
  parking: { n: 'Parking Sensor', g: 'city', sensor: true, a: [B('on', 'Joy band', true)] },
  car: { n: 'Car', g: 'city', a: [B('on', 'Dvigatel ishlayapti')] },
  citycam: { n: 'City Camera', g: 'city', a: [B('on', 'Yozmoqda')] },
  airq: { n: 'Air Quality Monitor', g: 'city', sensor: true, a: [Nm('value', 'AQI', 0, 300, '', true)] },
  smartled: { n: 'Smart LED', g: 'city', a: [B('on', 'Yoqilgan'), En('color', 'Rang', ['White', 'Red', 'Green', 'Blue'])] },
  // ---- Industrial ----
  pump: { n: 'Pump', g: 'industrial', a: [B('on', 'Ishlamoqda')] },
  valve: { n: 'Valve', g: 'industrial', a: [B('open', 'Ochiq')] },
  level: { n: 'Level Sensor', g: 'industrial', sensor: true, a: [Nm('value', 'Sath', 0, 100, '%', true)] },
  conveyor: { n: 'Conveyor', g: 'industrial', a: [B('on', 'Harakatda')] },
  robot: { n: 'Robot Arm', g: 'industrial', a: [B('on', 'Ishlamoqda')] },
  alarm: { n: 'Alarm Light', g: 'industrial', a: [B('on', 'Yonmoqda')] },
  // ---- Power Grid ----
  solar: { n: 'Solar Panel', g: 'grid', sensor: true, a: [Nm('value', 'Quvvat', 0, 400, 'W', true)] },
  wind: { n: 'Wind Turbine', g: 'grid', a: [B('on', 'Aylanmoqda'), Nm('value', 'Quvvat', 0, 2000, 'W', true)] },
  battery: { n: 'Battery', g: 'grid', sensor: true, a: [Nm('value', 'Zaryad', 0, 100, '%', true)] },
  meter: { n: 'Power Meter', g: 'grid', sensor: true, a: [Nm('value', 'Iste\'mol', 0, 5000, 'W', true)] },
  generator: { n: 'Generator', g: 'grid', a: [B('on', 'Ishlamoqda')] }
};
// boshlang'ich holat
export function iotInit(kind) {
  const K = IOT[kind], s = {};
  for (const a of K.a) s[a.k] = a.t === 'bool' ? false : a.t === 'enum' ? a.o[0] : a.k === 'temp' ? 22 : a.k === 'vol' ? 5 : kind === 'battery' ? 80 : kind === 'temp' ? 22 : kind === 'solar' ? 250 : 0;
  return s;
}
// "faol" holat (ikonka va rang uchun)
export function iotActive(kind, s) {
  if (!s) return false;
  const v = s.state ?? s.speed ?? s.color ?? null;
  if (kind === 'traffic') return s.color === 'Green';
  if (v != null && typeof v === 'string') return v !== 'Off';
  if (kind === 'temp' || kind === 'level' || kind === 'water' || kind === 'airq' || kind === 'battery' || kind === 'meter' || kind === 'solar') return false;
  return !!(s.on || s.open || s.alarm);
}
// Alt+bosish: asosiy atributni almashtirish (sensorlarda — aniqlanishni taqlid qilish)
export function iotToggle(kind, s) {
  const K = IOT[kind], a = K.a[0];
  if (kind === 'smoke') { s.alarm = !s.alarm; s.level = s.alarm ? 70 : 0; return s; }
  if (kind === 'temp') { s.value = s.value >= 30 ? 18 : s.value + 6; return s; }
  if (kind === 'water' || kind === 'level') { s.value = s.value >= 80 ? 10 : s.value + 30; return s; }
  if (kind === 'airq') { s.value = s.value >= 150 ? 30 : s.value + 60; return s; }
  if (kind === 'solar') { s.value = s.value > 0 ? 0 : 250; return s; }
  if (kind === 'battery') { s.value = s.value <= 20 ? 100 : s.value - 30; return s; }
  if (kind === 'meter') { s.value = s.value >= 3000 ? 400 : s.value + 1200; return s; }
  if (a.t === 'bool') s[a.k] = !s[a.k];
  else if (a.t === 'enum') s[a.k] = a.o[(a.o.indexOf(s[a.k]) + 1) % a.o.length];
  return s;
}
// shart (qoida) taqqoslash
export function iotCmp(v, op, w) {
  const n = x => (x === true || x === 'true') ? 1 : (x === false || x === 'false') ? 0 : isNaN(+x) ? String(x) : +x;
  const a = n(v), b = n(w);
  return op === '=' ? a == b : op === '!=' ? a != b : op === '>' ? a > b : op === '<' ? a < b : op === '>=' ? a >= b : a <= b;
}
export const IOT_GROUPS = [['home', 'Home'], ['city', 'Smart City'], ['industrial', 'Industrial'], ['grid', 'Power Grid']];
