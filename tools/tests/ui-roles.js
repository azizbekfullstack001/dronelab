// O'qituvchi roli, profil tahriri, parol almashtirish va talabaga yopiq panel (faqat ?demo=1).
// admin.html:  const m = await import('/tools/tests/ui-roles.js?' + Date.now()); await m.teacher()
// profil.html: await m.profile()
import { sandbox, rpc } from '/js/common/supa.js';
import { auth, login, register, logout } from '/js/common/auth.js';
const wait = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const DB = () => JSON.parse(localStorage.getItem('demo.sandbox')), id = p => p + '_' + Math.random().toString(36).slice(2, 7);
const put = fn => { const d = DB(); fn(d); localStorage.setItem('demo.sandbox', JSON.stringify(d)); };
const box = () => {
  const R = {}, bad = [];
  return { ck: (n, c, x) => { R[n] = !!c; if (!c) bad.push(n + (x !== undefined ? ': ' + JSON.stringify(x) : '')); }, end: () => ({ jami: Object.keys(R).length, xato: bad }) };
};
const code = p => p.then(() => 'otdi', e => e.message);

export async function teacher() {
  if (!sandbox) return 'faqat ?demo=1';
  const { ck, end } = box(), S = id('talaba'), U = id('ustoz'), A = Object.entries(DB().users).find(([, u]) => u.role === 'admin')[0];
  await rpc('app_register', { p_nick: S, p_pass: '1234' });
  if (auth.user) await logout();
  await register(U, '1234', false); put(d => { d.users[U].role = 'teacher'; }); await login(U, '1234', false); await wait(700);
  ck('panel ochiladi', $$('.rt.ad tbody tr').length > 5);
  const q = $('.ad-f input'), D = () => $('.drw-b'), has = x => !!D().querySelector(x);
  const open = async n => { q.value = n; q.dispatchEvent(new Event('input')); const row = () => $$('.rt.ad tbody tr').find(r => r.dataset.n === n); for (let i = 0; i < 80 && !(row() && $$('.rt.ad tbody tr').length < 6); i++) await wait(50); row().click(); for (let i = 0; i < 80 && !(D() && has('.drw-h')); i++) await wait(50); await wait(100); };
  await open(S);
  ck('bloklay oladi', has('[data-x=block]')); ck('ruxsatlar bor', has('[data-p=rooms]'));
  ck('rol va hisob amallari yoq', !['pass', 'logout', 'reset', 'delete'].some(x => has('[data-x=' + x + ']')) && !has('.sgm'));
  const n = () => D().querySelector('input[type=number]'), give = async v => { n().value = v; D().querySelector('[data-x=coins]').click(); await wait(300); };
  ck('chegara 100', n().max === '100');
  await give(100); ck('100 tanga berdi', DB().awards[S].some(a => a.c === 100));
  await give(101); ck('101 tanga rad', !DB().awards[S].some(a => a.c === 101) && D().querySelector('.err').textContent.length > 5, D().querySelector('.err').textContent);
  $('.drw .btn').click(); await open(A); ck('adminga tegolmaydi', !has('[data-x=block]') && !has('[data-p=rooms]')); $('.drw .btn').click();
  const t = { p_token: auth.token, p_nick: S };
  for (const [name, f, a] of [['rol', 'admin_set', { p_patch: { role: 'admin' } }], ['hisobni yoq qilish', 'admin_delete', {}], ['parol', 'admin_set_pass', { p_pass: 'xxxx' }], ['adminni bloklash', 'admin_set', { p_nick: A, p_patch: { blocked: true } }]]) {
    const r = await code(rpc(f, { ...t, ...a })); ck('server rad etadi, ' + name, r === 'forbidden', r);
  }
  await logout(); await login(S, '1234', false); await wait(600);
  ck('talabaga panel yopiq', !$('.rt.ad') && $('main').textContent.trim().length > 20, $('main').textContent.slice(0, 90));
  const r = await code(rpc('admin_stats', { p_token: auth.token })); ck('talabaga statistika yopiq', r === 'forbidden', r);
  await logout(); return end();
}

export async function profile() {
  if (!sandbox) return 'faqat ?demo=1';
  const { ck, end } = box(), N = id('profil'); if (auth.user) await logout(); await wait(300);
  ck('mehmonga kirish taklifi', $$('main button').length > 0, $('main').textContent.slice(0, 80));
  await register(N, '1234', false); await wait(700);
  const btn = t => $$('main .btn, .dlg .btn').find(b => b.textContent.trim() === t), main = () => $('main').textContent, go = () => $$('.dlg .btn').find(b => !b.classList.contains('line'));
  btn('Profilni tahrirlash').click(); await wait(200);
  const i = $$('.dlg input[type=text], .dlg input:not([type]), .dlg textarea'); i[0].value = 'Aziza Karimova'; i[1].value = 'KT-24'; i[2].value = '<b>Tarmoq</b> muhandisi';
  btn('Saqlash').click(); await wait(500);
  const u = DB().users[N]; ck('saqlandi', u.name === 'Aziza Karimova' && u.grp === 'KT-24', u);
  ck('HTML matn bolib chiqadi', main().includes('Aziza Karimova') && main().includes('<b>Tarmoq</b>')); ck('oyna yopildi', !$('.dlg'));
  btn("Parolni o'zgartirish").click(); await wait(200);
  const p = $$('.dlg input'); p[0].value = 'xato1'; p[1].value = 'yangi123'; if (p[2]) p[2].value = 'yangi123';
  go().click(); await wait(300); ck('eski parol xato: rad', !!$('.dlg') && $('.dlg .err').textContent.length > 5);
  p[0].value = '1234'; go().click(); await wait(400);
  ck('parol almashdi', !$('.dlg') && (await code(rpc('app_login', { p_nick: N, p_pass: 'yangi123' }))) === 'otdi');
  ck('shu qurilmada qoldi', !!(await rpc('app_me', { p_token: auth.token }))); await logout(); return end();
}
