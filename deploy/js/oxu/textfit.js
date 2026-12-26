// Lavha va yozuvlar: matn kanvasga to'liq sig'adi — uzun qator kichraytiriladi yoki ikki qatorga bo'linadi,
// qatorlar balandlikka sig'masa hammasi birga kichrayadi. Hech qachon kesilib qolmaydi.
// lines: [[matn, o'lcham(px), qalinlik=700, shrift='Segoe UI, Arial'], ...]
export function drawLines(g, W, H, lines, { pad = 0.07, gap = 0.22, py = 0 } = {}) {
  const maxW = W * (1 - pad * 2), maxH = H - 2 * Math.max(H * pad, py), rows = [];      // py — ramkadan bo'sh joy (px)
  const font = (sz, wt, fam) => `${wt} ${sz}px ${fam}`;
  for (const [t0, sz0, wt = 700, fam = 'Segoe UI, Arial'] of lines) {
    const t = String(t0); g.font = font(sz0, wt, fam); const w = g.measureText(t).width;
    if (w <= maxW) { rows.push([t, sz0, wt, fam]); continue; }
    const k = maxW / w, words = t.split(' ');
    if (k >= 0.72 || words.length < 2) { rows.push([t, sz0 * k, wt, fam]); continue; }
    // ikki qatorga: eng teng bo'linish nuqtasi
    let best = null; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '); const m = Math.max(g.measureText(a).width, g.measureText(b).width); if (!best || m < best[0]) best = [m, a, b]; }
    const s = sz0 * Math.min(1, maxW / best[0]); if (lines.length === 1 && Math.min(sz0 * k, maxH) >= Math.min(s, maxH / (2 + gap))) { rows.push([t, sz0 * k, wt, fam]); continue; }      // past va keng taxtada bir qator yirikroq chiqadi
    rows.push([best[1], s, wt, fam], [best[2], s, wt, fam]);
  }
  const total = rows.reduce((a, r) => a + r[1], 0) * (1 + gap) - rows[rows.length - 1][1] * gap, kH = Math.min(1, maxH / total);
  let y = (H - total * kH) / 2; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [t, sz, wt, fam] of rows) { const s = sz * kH; g.font = font(s, wt, fam); g.fillText(t, W / 2, y + s / 2); y += s * (1 + gap); }
}
