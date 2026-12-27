// Netlify belgisi (pastki o'ng burchak, 197x64, ko'rinadigan qismi 3,3..184,51) tugmalarni yopib qo'ymasligini tekshiradi.
// Belgi faqat haqiqiy saytda chiqadi, shuning uchun shu o'lchamdagi soxta ramka qo'yiladi.
export default async function run() {
  let f = document.querySelector('#nl-badge-frame'); const own = !f;
  if (own) { f = document.createElement('iframe'); f.id = 'nl-badge-frame'; f.style.cssText = 'position:fixed;right:0;bottom:0;width:197px;height:64px;border:0;z-index:2147483645;background:rgba(200,0,0,.3)'; document.body.append(f); }
  await new Promise(r => setTimeout(r, 500));
  const r = f.getBoundingClientRect(), b = { l: r.left + 3, t: r.top + 3, r: r.left + 184, b: r.top + 51 }, bad = []; f.style.visibility = 'hidden';
  for (const e of document.querySelectorAll('button, a, input, select, [role=button]')) {
    const q = e.getBoundingClientRect(); if (!q.width || !q.height) continue;
    const l = Math.max(q.left, b.l), t = Math.max(q.top, b.t), R = Math.min(q.right, b.r), B = Math.min(q.bottom, b.b); if (R - l < 2 || B - t < 2) continue;
    const at = document.elementFromPoint((l + R) / 2, (t + B) / 2); if (!at || !(e === at || e.contains(at))) continue;      // ko'rinmaydigan yoki boshqa narsa ostidagi tugma hisobga olinmaydi
    bad.push(`${e.id || e.className || e.tagName}: ${(e.textContent || e.title).trim().slice(0, 24)}`);
  }
  f.style.visibility = ''; if (own) f.remove();
  return { sahifa: location.pathname, ekran: `${innerWidth}x${innerHeight}`, bad };
}
