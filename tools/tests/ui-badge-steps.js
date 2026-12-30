// Pastki bosqichlar qatoridagi har bir tugma (surib ko'rilganda ham) Netlify belgisi ostida qolmasligini tekshiradi
export default async function () {
  let f = document.querySelector('#nl-badge-frame'); if (!f) { f = document.createElement('iframe'); f.id = 'nl-badge-frame'; f.style.cssText = 'position:fixed;right:0;bottom:0;width:197px;height:64px;border:0;z-index:2147483645;background:rgba(200,0,0,.3)'; document.body.append(f); }
  await new Promise(r => setTimeout(r, 300)); const n = document.querySelector('.stepper'), F = f.getBoundingClientRect(), B = { left: F.left + 3, top: F.top + 3 }, bad = []; if (!n) return { bad: ["qator yo'q"] };
  const over = n.scrollWidth - n.clientWidth; for (const t of n.querySelectorAll('.tab')) { t.scrollIntoView({ inline: 'start', block: 'nearest', behavior: 'instant' }); await new Promise(q => setTimeout(q, 30)); const r = t.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; if (r.right > B.left + 1 && r.bottom > B.top + 1) bad.push('belgi ostida: ' + t.textContent.trim()); const a = document.elementFromPoint(x, y); if (!a || !t.contains(a)) bad.push('bosilmaydi: ' + t.textContent.trim()); }
  f.style.pointerEvents = ''; n.scrollLeft = 0; return { ekran: innerWidth + 'x' + innerHeight, tugma: n.querySelectorAll('.tab').length, over, bad };
}
