// Hamma sahifalarni iframe ichida ochib, ko'rinadigan matn va atributlarda null/undefined/NaN/[object yo'qligini, telefonda yon tomonga
// siljish yo'qligini tekshiradi (faqat ?demo=1). await (await import('/tools/tests/ui-null.js')).run([375])
import { sandbox } from '/js/common/supa.js';
const wait = ms => new Promise(r => setTimeout(r, ms)), RX = /(^|[^\p{L}\p{N}_])(null|undefined|NaN|Infinity)(?![\p{L}\p{N}_])|\[object /u;
export const PAGES = ['index.html', 'reyting.html', 'reyting.html?lab=circuit', 'reyting.html?lab=oxu', 'reyting.html?lab=net', 'reyting.html?lab=vr', 'reyting.html?lab=game', 'reyting.html?lab=drone', 'reyting.html?lab=car', 'reyting.html?lab=sort', 'reyting.html?lab=fire', 'profil.html', 'profil.html?u=nodira25', 'oyinlar.html', 'admin.html'];
export function scan(doc) {
  const bad = [], w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    if (n.nodeType === 3) { const p = n.parentElement; if (p && !p.closest('script,style,code,pre,textarea,.term') && RX.test(n.nodeValue)) bad.push(n.nodeValue.trim().slice(0, 80)); }
    else for (const a of ['title', 'alt', 'aria-label', 'placeholder', 'value', 'href', 'src']) { const v = n.getAttribute(a); if (v && RX.test(v)) bad.push(a + '=' + v.slice(0, 80)); }
  }
  return bad;
}
export async function run(widths = [1360, 375], pages = PAGES) {
  if (!sandbox) return 'faqat ?demo=1'; const out = []; let seen = 0;
  for (const W of widths) await Promise.all([0, 1, 2].map(async k => {
    const f = document.createElement('iframe'); f.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:800px;opacity:0;pointer-events:none;border:0`; document.body.append(f);
    for (let i = k; i < pages.length; i += 3) {
      const p = pages[i]; await new Promise(r => { f.onload = r; f.src = '/' + p + (p.includes('?') ? '&' : '?') + 'demo=1'; }); await wait(1800); const d = f.contentDocument; d.querySelectorAll('details').forEach(x => { x.open = true; }); await wait(250);
      const b = scan(d); if (b.length) out.push([W, p, ...b.slice(0, 5)]); const o = d.documentElement.scrollWidth - f.clientWidth; if (o > 1) out.push([W, p, 'siljish ' + o]); if (d.body.innerText.trim().length < 80) out.push([W, p, "bo'sh sahifa"]); seen++;
    }
    f.remove();
  }));
  return { seen, bad: out };
}
