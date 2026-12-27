// classroom.html?test&demo=1&i18n=collect: mashg'ulot paneli (hamma qadam), ro'yxat, tasdiq oynasi, do'kon va oynalar — tarjimasiz qolgan matnlar.
export default async function (lang = 'en') {
  const I = await import('/js/common/i18n.js'), { askBox } = await import('/js/oxu/lessonpanel.js'), o = window.__oxu, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], w = ms => new Promise(r => setTimeout(r, ms)), was = I.LANG, st = ['lab.lang', 'netlab.lang'].map(k => [k, localStorage.getItem(k)]), keep = JSON.stringify(o.net.extra.lesson);
  $('#help').classList.remove('on'); if ($('#mis').style.display === 'none') o.lessons.open(); I.setLang(lang); I.missing.clear(); let n = 0;
  try {
    for (const L of o.LESSONS) for (let k = 0; k <= L.steps.length; k++) { o.net.extra.lesson = { id: L.id, done: Array(k).fill(true) }; o.lessons.update(true); const h = $('.ls-hint'); if (h) h.click(); n++; await w(12); }
    for (const L of o.LESSONS) { o.net.extra.lesson = { id: L.id, done: [true] }; o.lessons.catalog(L.id); await w(25); } $('#modX').click();
    const p = askBox({ title: 'Hammasi boshidan boshlansinmi?', text: "Barcha kabellar, IP sozlamalar, terminal yozuvlari va o'rnatilgan jihozlar boshlang'ich holatga qaytadi. Buni ortga qaytarib bo'lmaydi.", ok: 'Boshidan boshlash', danger: true }); await w(40); $('.ask .ab').click(); await p;
    o.cableChooser(); await w(40); $('#modX').click(); o.cableManager(); await w(40); $('#modX').click(); $('#bHelp').click(); await w(60); $('#helpX').click(); o.lab215.openShop(); await w(40); for (const b of $$('.bld-cats button')) { b.click(); await w(30); } $('.bld-x').click(); await w(200);
    const uz = [...document.querySelectorAll('#mis, .top')].map(e => e.innerText).join('\n').match(/.*(?:qadam|mashg|kabel)[a-z']*.*/gi); return { lang, holat: n, tarjimasiz: [...I.missing], uz };
  } finally { o.net.extra.lesson = JSON.parse(keep); I.setLang(was); for (const [k, v] of st) v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); o.lessons.update(true); }
}
