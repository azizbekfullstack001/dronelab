// Birliklar: "4.7k", "4k7", "100u", "2.2M", "1e3" kabi yozuvlarni songa aylantirish va chiroyli ko'rsatish.
const MULT = { p: 1e-12, n: 1e-9, u: 1e-6, 'µ': 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9 };
// parseSI('4k7') = 4700, parseSI('100 uF') = 1e-4, parseSI('220 Ω') = 220
export function parseSI(str) {
  let s = String(str).trim().replace(',', '.').replace(/\s+/g, '');
  if (!s) return NaN;
  s = s.replace(/(ohms?|om|Ω|ω)$/i, '').replace(/meg/i, 'M').replace(/[FHVAWS]$/, '');
  let m = s.match(/^(\d+)([pnuµmkKMG])(\d+)$/); // RKM yozuvi: 4k7
  if (m) return +(parseFloat(m[1] + "." + m[3]) * MULT[m[2]]).toPrecision(12);
  m = s.match(/^([+-]?\d*\.?\d+(?:e[+-]?\d+)?)([pnuµmkKMG])?$/i);
  if (!m) return NaN;
  return +(parseFloat(m[1]) * (m[2] ? MULT[m[2]] : 1)).toPrecision(12);
}
const PFX = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
export function fmtSI(v, unit = '') {
  if (!isFinite(v)) return '—';
  if (v === 0) return '0 ' + unit;
  const a = Math.abs(v);
  for (const [k, p] of PFX) if (a >= k * 0.9999) return +(v / k).toPrecision(4) + ' ' + p + unit;
  return +v.toPrecision(3) + ' ' + unit;
}
