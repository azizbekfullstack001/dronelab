// Brauzerda (classroom.html?test&demo=1): yig'ilgan server stoldan olinadi, shkafga yurib boriladi, o'rnatilib mahkamlanadi, yoqiladi; keyin yana stolga qaytarib ko'riladi.
// Konsol: await (await import('/tools/tests/ui-ownserver.js')).default()
export default async function () {
  const o = window.__oxu, L = o.lab215, bad = [], $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], wait = ms => new Promise(r => setTimeout(r, ms)), item = id => o.items.find(i => i.id === id); let ok = 0;
  const ck = (t, v) => { if (v) ok++; else bad.push(t); }, key = c => { for (const t of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true })); };
  const until = async (f, sec = 40) => { for (let k = 0; k < sec * 30; k++) { if (f()) return true; o.step(1 / 30); if (k % 10 === 0) await wait(0); } return !!f(); }, run = s => until(() => false, s);
  const go = async id => { const it = item(id); let d = null; o.walkTo(it.stand).then(r => { d = r; }); await until(() => d !== null, 60); ck(id + ' ga yurib borildi', d); const e = o.avatar.eyeWorld(); o.view(Math.atan2(-(it.center.x - e.x), -(it.center.z - e.z)), Math.atan2(it.center.y - e.y, Math.hypot(it.center.x - e.x, it.center.z - e.z))); await run(0.3); };
  const title = () => $('.bld-ov.on') ? $('.bld-h h3').textContent : '';
  if (!$('#bCam').textContent.includes('1-')) $('#bCam').click();
  await (await import('/tools/tests/ui-assemble.js')).default('post'); $('.asm-x').click(); for (const t of ['screwdriver', 'drill', 'pliers', 'clamp', 'crimper']) L.giveTool(t);
  o.tp(-1, 0, -5.6); await run(0.2); await go('bench'); ck('stol oldida E taklifi', o.near && o.near.id === 'bench' && $('#hint').innerText.trim()); const hint = $('#hint').innerText; key('KeyE'); await wait(300); ck('E yig\'ish oynasini ochdi', !!$('.asm-ov'));
  $('.asm-steps [data-k="test"]').click(); await wait(200); const big = $$('.asm-btn.big').at(-1), label = big.textContent; big.click(); await wait(300); ck('server qo\'lda: ' + label, L.carrying && L.carrying.own); const pid = L.carrying && L.carrying.id;
  await go('rack3'); ck('yashil joy', L.aimU() > 0); const s0 = L.st.slots.length; key('KeyE'); ck('shkafga kirdi', await until(() => L.st.slots.length === s0 + 1, 15)); await run(0.3);
  for (let k = 0; k < 40 && title().includes('mahkamlash'); k++) { const c = $('.bld-hole:not(:disabled)') || $('.bld-clamp'); if (!c) break; c.click(); } const s = L.st.slots.at(-1); ck('mahkamlandi', s && s.pid === pid && s.secured); if ($('.bld-ov.on')) $('.bld-x').click(); await run(0.5);
  const d = s && o.net.byName(s.name); ck('tarmoqda server bor va yoniq', d && d.type === 'server' && d.power !== false && /Silver/.test(d.ex.hw || '')); const e8 = o.LESSONS.find(l => l.id === 'L8'); ck('10-mashg\'ulot tugadi', e8.steps.every(x => x.ck(o.net)));
  return { bad, ok, hint, u: s && s.u, name: s && s.name };
}
