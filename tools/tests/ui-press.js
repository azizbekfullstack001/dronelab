// Bosilganda tugma sichqoncha ostidan sakrab ketmasligi: `:active`/`:hover` qoidasi `transform` ni almashtirsa va elementning o'z
// `transform`i joylashuv uchun (translate) ishlatilgan bo'lsa, haqiqiy bosish yo'qoladi (`.click()` bilan yozilgan testlar buni ko'rmaydi).
// Konsol: (await import('/tools/tests/ui-press.js')).default() → xato elementlar ro'yxati (bo'sh bo'lishi kerak)
export default function (root = document) {
  const bad = [], rules = [];
  const walk = l => { for (const r of l) { if (r.cssRules && !r.selectorText) { walk(r.cssRules); continue; } if (r.selectorText && /:(active|hover)/.test(r.selectorText) && r.style.transform) rules.push(r); } };
  for (const s of root.styleSheets) { try { walk(s.cssRules); } catch { /* boshqa domen */ } }
  for (const r of rules) for (const sel of r.selectorText.split(',')) {
    if (!/:(active|hover)/.test(sel) || /::/.test(sel)) continue; let els = []; try { els = root.querySelectorAll(sel.replace(/:(active|hover)/g, '')); } catch { continue; }
    for (const e of els) { const m = getComputedStyle(e).transform.match(/matrix\(([^)]+)\)/); if (!m) continue; const t = m[1].split(',').map(Number); if (Math.abs(t[4]) > 3 || Math.abs(t[5]) > 3) bad.push(`${sel.trim()} → ${(e.textContent || e.id).trim().slice(0, 30)}`); }
  }
  return bad;
}
