// O'yinlar sahifasini boshdan oxir o'ynaydi (faqat ?demo=1 da): const m = await import('/tools/tests/ui-games.js?' + Date.now()); m.all().then(r => window.__r = r)
import { WIRES, T568A, T568B, PAIRS, NETS, bestRoute, BANDS, bandsOf, toN, toIp, netOf, castOf, maskOf, size, ohm } from '/js/games/data.js';
import { sandbox } from '/js/common/supa.js';
const wait = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const until = async (f, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { const r = f(); if (r) return r; await wait(40); } return null; };
const fin = () => $('.fin'), won = () => !!$('.fin .coin');
const go = async h => { location.hash = ''; await until(() => $('.gm-l')); location.hash = h; await until(() => $('.play') && !fin()); await wait(80); };
const solve = {
  async kabel(l) { for (const std of l === 1 ? [T568B] : l === 2 ? [T568B, T568A] : [T568A, T568B]) { for (const k of std) (await until(() => $(`.w-b[data-k="${k}"]:not(:disabled)`))).click(); await wait(1000); } },
  async paket(l) { const N = NETS[l]; for (let g = 0; g < 60 && !fin(); g++) { const m = await until(() => fin() || /(R\d).*?(\d+\.\d+\.\d+\.\d+)/.exec($('.rtb caption')?.textContent || ''), 3000); if (!m || fin()) break; const at = m[1], b = $(`.rtb [data-i="${bestRoute(N.rt[at], m[2])}"]`), t = $('.rtb caption'); b.click(); await until(() => fin() || $('.rtb caption') !== t, 2500); } },
  async subnet() { for (let g = 0; g < 14 && !fin(); g++) { const big = $('.big-ip'), q = $('.ask').textContent, [ip, p0] = big.textContent.split('/'), p = +p0, n = ip ? toN(ip) : 0, o = $$('.opt').map(b => b.dataset.a); const a = /Tarmoq manzili/.test(q) ? toIp(netOf(n, p)) : /Broadcast/.test(q) ? toIp(castOf(n, p)) : /shu tarmoqda/.test(q) ? o.find(x => netOf(toN(x), p) === netOf(n, p)) : /Nechta/.test(q) ? String(size(p) - 2) : maskOf(p); $$('.opt').find(b => b.dataset.a === a).click(); await until(() => fin() || $('.big-ip') !== big, 3000); } },
  async port() { for (const a of $$('.mt[data-s="0"]')) { a.click(); $(`.mt[data-s="1"][data-i="${a.dataset.i}"]`).click(); await wait(30); } await until(fin, 2000); },
  async rezistor() { for (let g = 0; g < 8 && !fin(); g++) { const ask = $('.ask'); if ($('.bands')) { const [d, u] = $('.big-ip').textContent.split(' '), v = Math.round(+d * { 'Ω': 1, 'kΩ': 1e3, 'MΩ': 1e6 }[u]); for (const b of bandsOf(v, $$('.res rect').length === 5)) $(`.bands [data-b="${b}"]`).click(); } else { const c = $$('.res rect').map(r => r.getAttribute('fill')).slice(0, -1).map(f => BANDS.findIndex(b => b[3] === f)); $$('.opt').find(b => b.dataset.a === ohm(+c.slice(0, -1).join('') * 10 ** c.at(-1))).click(); } await until(() => fin() || $('.ask') !== ask, 3000); } },
};
export async function all(ids = Object.keys(solve)) {
  if (!sandbox) return 'faqat ?demo=1'; const out = {};
  for (const id of ids) for (const l of [1, 2, 3]) { try { await go(`${id}-${l}`); const w = document.documentElement.scrollWidth - innerWidth; await solve[id](l); await until(fin, 4000); out[`${id}-${l}`] = (won() ? 'yutdi' : 'YUTMADI') + (w > 1 ? ' KENG+' + w : ''); } catch (e) { out[`${id}-${l}`] = 'XATO ' + e.message; } }
  return out;
}
// uch marta xato — yutqazish
export async function lose() { const r = {}; for (const [id, bad] of [['kabel-1', () => $('.w-b[data-k="n"]').click()], ['port-1', () => { const a = $('.mt[data-s="0"]:not(:disabled)'); a.click(); $$('.mt[data-s="1"]').find(b => b.dataset.i !== a.dataset.i).click(); }]]) { await go(id); for (let i = 0; i < 3; i++) { bad(); await wait(150); } await until(fin); r[id] = !!fin() && !won(); } location.hash = ''; return r; }
