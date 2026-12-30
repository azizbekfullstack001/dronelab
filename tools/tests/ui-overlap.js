// Sahifadagi tugmalar va suzuvchi panellar bir-birini yopib qo'ymaganini tekshiradi. (await import('/tools/tests/ui-overlap.js')).scan()
export function scan(doc = document) {
  const W = doc.defaultView, w = W.innerWidth, h = W.innerHeight, bad = [], vis = e => { const s = W.getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && s.pointerEvents !== 'none' && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); }, nm = e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')) + ' «' + (e.textContent || e.title || '').trim().replace(/\s+/g, ' ').slice(0, 22) + '»';
  const clip = (e, r) => { let { left: l, top: t, right: R, bottom: b } = r; for (let p = e.parentElement; p && p !== doc.body; p = p.parentElement) { const s = W.getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(s.overflow + s.overflowX + s.overflowY)) { const q = p.getBoundingClientRect(); l = Math.max(l, q.left); t = Math.max(t, q.top); R = Math.min(R, q.right); b = Math.min(b, q.bottom); } if (s.position === 'fixed') break; } return { l: Math.max(l, 0), t: Math.max(t, 0), r: Math.min(R, w), b: Math.min(b, h) }; };
  for (const e of doc.querySelectorAll('button, a[href], input, select, textarea, [role=button]')) {
    if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6) continue; const c = clip(e, r), cw = c.r - c.l, ch = c.b - c.t;
    if (cw < 4 || ch < 4) { let scr = false; for (let p = e.parentElement; p; p = p.parentElement) { const s = W.getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX + s.overflowY)) { scr = true; break; } } if (!scr) bad.push('ekrandan tashqarida: ' + nm(e)); continue; }
    let cov = 0, by = null, n = 0; for (const fx of [0.12, 0.5, 0.88]) for (const fy of [0.2, 0.5, 0.8]) { n++; const x = c.l + cw * fx, y = c.t + ch * fy, a = doc.elementFromPoint(x, y); if (!a || a === e || e.contains(a) || a.contains(e) || (a.closest && a.closest('label') && a.closest('label').contains(e))) continue; cov++; by = a; }
    if (cov / n >= 0.22) bad.push(`${nm(e)} ustida ${nm(by.closest('button, a, aside, header, nav, section, div[id], div[class]') || by)} (${Math.round(cov / n * 100)}%)`);
  }
  return bad;
}
// bir nechta sahifa va o'lchamni ketma-ket iframe da tekshiradi
export async function pages(list, sizes, badge = true) {
  const out = {}, nap = ms => new Promise(r => setTimeout(r, ms));
  for (const p of list) {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;border:0;z-index:99999;background:#fff;width:' + sizes[0][0] + 'px;height:' + sizes[0][1] + 'px'; f.src = '/' + p; document.body.append(f); await new Promise(r => { f.onload = r; }); await nap(4500);
    if (badge) { const b = f.contentDocument.createElement('iframe'); b.id = 'nl-badge-frame'; b.style.cssText = 'position:fixed;right:0;bottom:0;width:197px;height:64px;border:0;z-index:2147483645'; f.contentDocument.body.append(b); }
    for (const [w, h] of sizes) { f.style.width = w + 'px'; f.style.height = h + 'px'; await nap(700); const r = scan(f.contentDocument); if (r.length) out[`${p} ${w}x${h}`] = r.slice(0, 14); }
    f.remove();
  }
  return out;
}
