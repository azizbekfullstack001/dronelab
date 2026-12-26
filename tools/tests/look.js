// Sinov yordamchisi: odamni berilgan nuqtaga qo'yib, berilgan nishonga qaratadi (skrinshot olish uchun)
export function look(px, py, pz, tx, ty, tz) { const Q = window.__oxu, e = 1.62; Q.tp(px, py, pz); const dx = tx - px, dz = tz - pz, dy = ty - (py + e); Q.view(Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))); }
window.look = look;
