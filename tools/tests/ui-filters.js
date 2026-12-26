// Admin panel filtrlari, saralash va CSV (faqat ?demo=1, admin bilan kirilgan, seed-demo.js dan keyin):
// const m = await import('/tools/tests/ui-filters.js?' + Date.now()); await m.default()
import { sandbox, rpc } from '/js/common/supa.js'; import { auth } from '/js/common/auth.js';
const wait = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
export default async function run() {
  if (!sandbox) return 'faqat ?demo=1';
  const bad = []; let n = 0; const ck = (t, c, x) => { n++; if (!c) bad.push(t + (x !== undefined ? ': ' + JSON.stringify(x).slice(0, 200) : '')); };
  const all = []; for (let off = 0, total = 1; off < total; off += 200) { const r = await rpc('admin_users', { p_token: auth.token, p_q: null, p_filter: 'all', p_sort: 'nick', p_limit: 200, p_offset: off }); total = r.total; all.push(...r.rows); }
  const by = Object.fromEntries(all.map(u => [u.nick, u])), DAY = 864e5, age = v => v ? Date.now() - new Date(v) : Infinity;
  const btn = k => $(`[data-f="${CSS.escape(k)}"]`), count = k => +btn(k).querySelector('small').textContent.replace(/\D/g, ''), clear = () => { while ($('.fl-on .fc:not(.all)')) $('.fl-on .fc:not(.all)').click(); };
  // hamma sahifadagi qatorlar
  const rows = () => { const out = $$('.rt.ad tbody tr').map(r => r.dataset.n); let next; while ((next = $$('.pgr button')[1]) && !next.disabled) { next.click(); out.push(...$$('.rt.ad tbody tr').map(r => r.dataset.n)); } while ((next = $$('.pgr button')[0]) && !next.disabled) next.click(); return out; };
  const same = (t, f) => { const a = rows().sort().join(), b = all.filter(f).map(u => u.nick).sort().join(); ck(t, a === b, { bor: a.split(',').length, kerak: b.split(',').length }); };
  if (!$('.fl-p').classList.contains('on')) $('.fl-b').click(); clear();
  same('filtrsiz hamma', () => true);
  const ONE = { 'status:online': u => age(u.seen) < 18e4, 'status:blocked': u => u.blocked, 'status:limited': u => u.deny.length > 0, 'status:perk': u => u.mult > 1 || u.badge, 'role:user': u => u.role === 'user', 'role:teacher': u => u.role === 'teacher', 'role:admin': u => u.role === 'admin', 'grp:KT-21': u => u.grp === 'KT-21', 'grp:': u => !u.grp, 'act:d1': u => age(u.seen) < DAY, 'act:d7': u => age(u.seen) < 7 * DAY, 'act:old': u => age(u.seen) >= 30 * DAY, 'join:d7': u => age(u.created) < 7 * DAY, 'join:old': u => age(u.created) >= 30 * DAY };
  for (const [k, f] of Object.entries(ONE)) { if (!btn(k)) { ck(k + ' tugmasi yoq', false); continue; } const want = all.filter(f).length; ck(k + ' soni', count(k) === want, [count(k), want]); if (btn(k).disabled) continue; btn(k).click(); same(k, f); ck(k + ' belgilandi', btn(k).getAttribute('aria-pressed') === 'true' && $$('.fl-on .fc').length === 1); clear(); }
  // birga: bir bo'lim ichida "yoki", bo'limlar orasida "va"
  btn('grp:KT-21').click(); btn('grp:KT-22').click(); btn('act:d7').click(); same('ikki guruh va 7 kun', u => /^KT-2[12]$/.test(u.grp || '') && age(u.seen) < 7 * DAY);
  const c1 = count('role:user'); btn('role:user').click(); ck('tugmadagi son natijaga teng', rows().length === c1, [rows().length, c1]);
  // oraliqlar
  const put = async (k, v) => { const e = $(`[data-r=${k}]`); e.value = v; e.dispatchEvent(new Event('change')); await wait(10); }; clear(); await put('lv0', 3); await put('lv1', 6); await put('co0', 200); same('daraja va tanga', u => u.level >= 3 && u.level <= 6 && u.coins >= 200); ck('ikkita belgi', $$('.fl-on .fc:not(.all)').length === 2); $('.fc.all').click(); same('hammasini tozalash', () => true);
  // qidiruv: ism, guruh, @nick, ikki so'z
  const q = $('.ad-f input'), find = async v => { q.value = v; q.dispatchEvent(new Event('input')); await wait(200); }; const has = (u, ...w) => w.every(x => [u.nick, u.name, u.grp, u.badge].join(' ').toLowerCase().includes(x));
  await find('KARIMOVA'); same('ism boyicha', u => has(u, 'karimova')); await find('aliyev kt'); same("ikki so'z", u => has(u, 'aliyev', 'kt')); await find('@' + auth.user.nick); same('@nick', u => has(u, auth.user.nick)); await find('%_<img'); ck('topilmasa yol koʻrsatadi', !!$('.ad-l .empty .btn')); $('.ad-l .empty .btn').click(); same('bosh holatdan qaytish', () => true);
  // saralash: har ustun ikki tomonga
  const KEY = { level: u => u.level, coins: u => u.coins, seen: u => +new Date(u.seen || 0), nick: u => (u.name || u.nick).toLowerCase(), role: u => ['user', 'teacher', 'admin'].indexOf(u.role) };
  for (const [k, f] of Object.entries(KEY)) for (let i = 0; i < 2; i++) { $(`[data-s=${k}]`).click(); const d = $(`[data-s=${k}]`).closest('th').getAttribute('aria-sort') === 'ascending' ? 1 : -1, L = rows().map(x => f(by[x])); ck(`${k} ${d > 0 ? "o'sish" : 'kamayish'}`, L.length === all.length && L.every((v, j) => !j || (typeof v === 'string' ? L[j - 1].localeCompare(v) : L[j - 1] - v) * d <= 0)); }
  const s = $('.ad-f select'); s.value = 'new:1'; s.dispatchEvent(new Event('change')); { const L = rows().map(x => +new Date(by[x].created)); ck("birinchi qo'shilgan", L.every((v, i) => !i || L[i - 1] <= v)); } s.value = 'seen:-1'; s.dispatchEvent(new Event('change'));
  // CSV: formula bilan boshlangan katak zararsizlantiriladi
  { const d = JSON.parse(localStorage.getItem('demo.sandbox')), v = d.users[auth.user.nick], old = v.name; v.name = '=HYPERLINK("http://x","bos")'; localStorage.setItem('demo.sandbox', JSON.stringify(d)); $('.ad-t [data-k=labs]').click(); await wait(500); $('.ad-t [data-k=users]').click(); for (let i = 0; i < 40 && !$('.rt.ad tbody tr'); i++) await wait(100);
    let blob; const cu = URL.createObjectURL, cl = HTMLAnchorElement.prototype.click; URL.createObjectURL = b => { blob = b; return 'blob:x'; }; HTMLAnchorElement.prototype.click = function () { if (!this.download) cl.call(this); }; try { $('[data-x=csv]').click(); } finally { URL.createObjectURL = cu; HTMLAnchorElement.prototype.click = cl; }
    const T = await blob.text(); ck('CSV qatorlari', T.trim().split('\r\n').length === all.length + 1); ck('CSV formula zararsiz', T.includes(`"'=HYPERLINK(""http://x"",""bos"")"`) && !/(^|;)"=/m.test(T)); const e = JSON.parse(localStorage.getItem('demo.sandbox')); e.users[auth.user.nick].name = old; localStorage.setItem('demo.sandbox', JSON.stringify(e)); }
  // jurnal
  $('.ad-t [data-k=log]').click(); await wait(500); const J = await rpc('admin_journal', { p_token: auth.token, p_nick: null, p_limit: 500 }), sel = k => $(`[data-j=${k}]`), pick = (k, v) => { sel(k).value = v; sel(k).dispatchEvent(new Event('change')); };
  if (J.length) { ck('jurnal hammasi', $$('.jr li').length === J.length, [$$('.jr li').length, J.length]); for (const a of new Set(J.map(l => l.action))) { pick('act', a); ck('jurnal ' + a, $$('.jr li').length === J.filter(l => l.action === a).length); } pick('act', ''); pick('days', 1); ck('jurnal bugun', $$('.jr li').length === J.filter(l => Date.now() - new Date(l.at) < DAY).length); pick('days', 0); }
  $('.ad-t [data-k=users]').click(); await wait(400); return { jami: n, xato: bad };
}
