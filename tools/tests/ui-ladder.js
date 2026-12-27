// classroom.html?test&demo=1: foydalanuvchi holati — kamera qo'lda turib narvonni olish. Kamera sumkaga tushishi, narvon qo'yilgach qo'lga qaytishi,
// Q bilan narvon qaytishi, teskari tartib (avval narvon, keyin kamera) va o'rnatishni yarmida to'xtatib davom ettirish.
export default async function () {
  for (let k = 0; k < 250 && !window.__oxu; k++) await new Promise(r => setTimeout(r, 100));
  const o = window.__oxu, L = o.lab215, W = o.wall, bad = []; let ok = 0; const $ = s => document.querySelector(s), ck = (t, v) => { if (v) ok++; else bad.push(t); }, tick = () => new Promise(r => setTimeout(r, 0)), wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, sec = 30) => { for (let k = 0; k < sec * 30; k++) { if (f()) return true; o.step(1 / 30); if (k % 10 === 0) await tick(); } return !!f(); }, run = s => until(() => false, s), key = c => { for (const t of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true })); };
  const item = id => o.items.find(i => i.id === id), go = async id => { const it = item(id); let d = null; o.walkTo(it.stand).then(r => { d = r; }); await until(() => d !== null, 60); const e = o.avatar.eyeWorld(), dx = it.center.x - e.x, dz = it.center.z - e.z; o.view(Math.atan2(-dx, -dz), Math.atan2(it.center.y - e.y, Math.hypot(dx, dz))); await run(0.3); ck(`${id} tanlandi (${o.near && o.near.id})`, o.near === it); };
  $('#help').classList.remove('on'); if (!$('#bCam').textContent.includes('1-')) $('#bCam').click(); if (W.perch) { W.climbDown(); await run(1.5); }
  const s = W.sp.get('h2a'); if (s.w) W.take(s); delete s.m; L.reset(); W.W.lad = W.W.lad.map(() => 'home'); W.load(); for (const t of ['pliers', 'drill', 'screwdriver']) L.giveTool(t); await run(0.5);
  const cam = pid => L.st.inv.find(x => x.pid === pid); L.give('cambullet'); L.take(cam('cambullet')); ck("kamera qo'lda", L.carrying && L.carrying.id === 'cambullet');
  // 1. rasmdagi holat: kamera bilan narvon oldiga borish
  await go('narvon2'); ck('taklif ko\'rindi: ' + $('#hint').textContent, /Narvon/.test($('#hint').textContent)); key('KeyE'); await run(0.3); ck("narvon qo'lda", W.inHand() === 1); ck('kamera sumkada', !L.carrying && L.bagged && L.bagged.id === 'cambullet'); ck('kamarda «Sumkada»', /Sumkada/.test($('.bld-belt').textContent));
  // 2. fikridan qaytdi: Q — narvon joyiga, kamera yana qo'lga
  key('KeyQ'); await run(0.3); ck('Q: narvon joyida', W.inHand() < 0 && W.W.lad[1] === 'home'); ck("Q: kamera qo'lda", L.carrying && !L.bagged);
  // 3. yana olib, kamera joyiga qo'yish va chiqish
  await go('narvon2'); key('KeyE'); await run(0.3); await go('w-h2a'); key('KeyE'); await run(0.3); ck("narvon qo'yildi", W.W.lad[1] === 'h2a'); ck("kamera qo'lga qaytdi", L.carrying && !L.bagged); key('KeyE'); ck('chiqdi', await until(() => W.perch, 12)); await run(0.3);
  // 4. yarmida to'xtatish va davom ettirish
  key('KeyE'); ck('3D sahna ochildi', !!$('.cm-ov')); const press = (t, b = $('.cm-hold')) => b && b.dispatchEvent(new PointerEvent(t, { bubbles: true })); await wait(1200); press('pointerdown'); for (let k = 0; k < 400 && !(s.m.k === 0 && s.m.c[0] >= 1); k++) await wait(20); press('pointerup'); await wait(300); ck('bitta teshik: ' + JSON.stringify(s.m), s.m.k === 0 && s.m.c[0] === 1 && !(s.m.c[1] >= 1)); const half = s.m.c[1] || 0; await wait(500); ck("qo'yib yuborilsa to'xtaydi", (s.m.c[1] || 0) - half < 0.05);
  document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true })); await wait(50); ck('Esc yopdi', !$('.cm-ov')); await run(0.3); ck('narvonda turibdi, kamera qo\'lda', W.perch && L.carrying); key('KeyE'); ck('davom ettirish', !!$('.cm-ov') && s.m.c[0] === 1);
  // 5. E tugmasi bilan (sichqonchasiz) oxirigacha
  await wait(900); const kd = () => document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true })); for (let k = 0; k < 900 && $('.cm-ov'); k++) { if (!$('.cm-ov').classList.contains('down')) kd(); await wait(25); } document.body.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', bubbles: true })); ck("kamera o'rnatildi", !!s.w && !L.carrying && !L.bagged && !s.m); ck('inventarda qolmadi', !cam('cambullet'));
  document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyS', bubbles: true })); await run(0.2); document.body.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyS', bubbles: true })); ck('tushdi', await until(() => !W.perch && !o.busy, 6)); await run(0.5);
  if (bad.length) return { ok, bad, m: s.m, perch: !!W.perch };
  // 6. teskari tartib: narvon qo'lda turib do'kondan kamera olish
  L.give('camdome'); await go('w-h2a'); key('KeyB'); await run(0.4); ck("narvon joyidan olindi", W.inHand() === 1); L.take(cam('camdome')); await run(0.2); ck('ikkinchi kamera sumkada', W.inHand() === 1 && L.bagged && L.bagged.id === 'camdome'); key('KeyQ'); await run(0.3); ck("Q dan keyin qo'lda", L.carrying && L.carrying.id === 'camdome'); L.putBack(); await run(0.2); ck('stolga qaytdi', !L.carrying && !!cam('camdome'));
  // 7. kabel ushlab turib narvon olinmaydi, sabab aytiladi
  o.takeCable('straight', 'cat6'); await run(0.2); o.interact(item('narvon2'), 'E'); ck('kabel bilan narvon olinmaydi', W.inHand() < 0); o.dropCable(true); if (s.w) W.take(s); L.reset(); return { ok, bad };
}
