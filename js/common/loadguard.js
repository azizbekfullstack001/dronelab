// 3D sahifa yuklanayotganda internet uzilsa: xabar va "Qayta urinish" tugmasi chiqadi, sahifa yuklanish ekranida qotib qolmaydi.
// Oddiy (modul emas) skript: modullar yuklanmay qolsa ham ishlaydi, shuning uchun matnlari ham o'zida.
// <script src="js/common/loadguard.js" data-main="js/oxu/main.js"></script>
(function () {
  var T = {
    uz: { fail: "Yuklash to'xtab qoldi", failT: "Internet aloqasini tekshirib, qayta urinib ko'ring.", slow: 'Internet sekin ishlayapti', slowT: "Yuklash davom etyapti. Uzoq kutsangiz, qayta urinib ko'ring.", btn: 'Qayta urinish' },
    en: { fail: 'Loading stopped', failT: 'Check your internet connection and try again.', slow: 'The connection is slow', slowT: 'Still loading. If it takes too long, try again.', btn: 'Try again' },
    ru: { fail: 'Загрузка остановилась', failT: 'Проверьте интернет и попробуйте ещё раз.', slow: 'Медленный интернет', slowT: 'Загрузка продолжается. Если ждёте слишком долго, попробуйте ещё раз.', btn: 'Попробовать ещё раз' }
  };
  var SLOW = 20000, main = new URL(document.currentScript.dataset.main, document.baseURI).href;
  var kind = '', shown = '', box = null, last = Date.now(), finished = false, timer = 0;
  function lang() { try { return T[localStorage.getItem('lab.lang') || localStorage.getItem('netlab.lang')] ? localStorage.getItem('lab.lang') || localStorage.getItem('netlab.lang') : 'uz'; } catch (e) { return 'uz'; } }
  function render() {
    var l = lang(), key = kind && kind + l; if (key === shown) return; shown = key;
    if (box) { box.remove(); box = null; }
    if (!kind) return;
    var t = T[l], h = document.createElement('strong'), p = document.createElement('p'), b = document.createElement('button'), host = document.querySelector('#load > div');
    box = document.createElement('div'); box.className = 'load-guard' + (host ? '' : ' own') + ' ' + kind; box.setAttribute('role', kind === 'fail' ? 'alert' : 'status');
    h.textContent = t[kind]; p.textContent = t[kind + 'T']; b.type = 'button'; b.textContent = t.btn; b.onclick = function () { location.reload(); };
    box.append(h, p, b); (host || document.body).append(box);
    var L = document.getElementById('load'); if (L) L.classList.toggle('stopped', kind === 'fail');
  }
  function done() { finished = true; clearInterval(timer); if (kind === 'slow') { kind = ''; render(); } }
  var G = window.loadGuard = {
    beat: function () { last = Date.now(); if (kind === 'slow') { kind = ''; render(); } },      // yangi baytlar keldi
    fail: function (e) { if (kind === 'fail') return; if (e) console.error(e); kind = 'fail'; render(); },
    done: done
  };
  // aloqa qaytsa, yuklanish ekranida turgan sahifa o'zi qayta yuklanadi. Xona ochilib bo'lgan bo'lsa, faqat tugma: ish yo'qolmasin
  addEventListener('online', function () { if (kind === 'fail' && document.getElementById('load')) location.reload(); });
  addEventListener('DOMContentLoaded', function () {
    timer = setInterval(function () { if (!finished && !kind && Date.now() - last > SLOW) kind = 'slow'; render(); }, 1000);
    // <script type="module"> bilan bir xil modul: fayl kelmasa ham, ichida xato bo'lsa ham shu yerda bilinadi
    import(main).then(done, G.fail);
  });
})();
