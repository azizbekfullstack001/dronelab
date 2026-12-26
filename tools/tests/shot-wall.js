// Ko'z bilan tekshirish uchun: videokuzatuv, do'kon va kabel oynalarini navbat bilan ochadi. window.shot(n)
window.shot = async n => {
  const o = window.__oxu, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], w = ms => new Promise(r => setTimeout(r, ms)); $('#help').classList.remove('on'); $('#mod').classList.remove('on'); for (const x of $$('.cv-x, .bld-ov.on .bld-x')) x.click(); await w(250);
  const tab = async k => { o.cctv.open(o.net.byName('Server0')); await w(200); $$('.cv-t button')[k].click(); };
  if (n < 4) await tab(n); if (n === 4) { o.lab215.openShop(); await w(200); $$('.bld-cats button').find(b => /Video|Камер|Видео/.test(b.textContent)).click(); } if (n === 5) o.cableManager(); if (n === 6) o.wall.checkLen({ ...o.net.links[0], cable: 'straight', m: 124 });
  if (n === 7) o.cctv.setup(o.wall.sp.get('c215f')); await w(900); const s = document.scrollingElement; return [innerWidth, s.scrollWidth, document.documentElement.className];
};
