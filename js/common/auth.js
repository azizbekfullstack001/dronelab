// Hisob: nickname + parol bilan ro'yxatdan o'tish va kirish, brauzerda eslab qolish, do'stlar va takliflar.
import { rpc, configured, sandbox } from './supa.js';
import { LABS as CAT, levelOf, levelAt, rankName } from './tasks.js';
import { LANG } from './i18n.js';

const LS = sandbox ? 'lab.token.demo' : 'lab.token', NICK_RE = /^[a-z0-9_]{3,20}$/;
const listeners = new Set();
let chip = null, modal = null;
export const auth = { user: null, token: null, ready: null, friends: [] };
export const onAuth = cb => { listeners.add(cb); cb(auth.user); return () => listeners.delete(cb); };
const emit = () => listeners.forEach(f => f(auth.user));

const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in attrs) { const v = attrs[k]; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
};
export const toast = (msg, kind = 'info', ms = 3000, action) => {
  let box = document.getElementById('socialToast'); if (!box) { box = el('div', { id: 'socialToast' }); document.body.append(box); }
  for (const o of [...box.children]) if (o.dataset.m === msg) o.remove();          // bir xil xabar takrorlanmaydi
  while (box.children.length >= 3) box.firstChild.remove();
  const t = el('div', { class: 'st ' + kind, 'data-m': msg }, el('span', {}, msg), action ? el('button', { class: 'stbtn', onclick: () => { action.run(); t.remove(); } }, action.label) : null, el('button', { class: 'stx', 'aria-label': 'Yopish', onclick: () => t.remove() }, '×'));
  box.append(t); setTimeout(() => t.remove(), Math.min(ms || 3000, 9000));
};

const ERR = { bad_nick: "Nickname 3–20 ta belgi: kichik lotin harflar, raqamlar va _", short_pass: "Parol kamida 4 ta belgidan iborat bo'lsin", nick_taken: "Bu nickname band. Boshqasini tanlang", bad_login: "Nickname yoki parol noto'g'ri", not_logged_in: 'Avval tizimga kiring', no_such_user: "Bunday foydalanuvchi topilmadi", no_room: 'Xona topilmadi', self: "O'zingizni qo'sha olmaysiz", blocked: "Hisobingiz administrator tomonidan bloklangan", too_many: "Juda ko'p noto'g'ri urinish. 15 daqiqadan keyin qayta urinib ko'ring", forbidden: "Bu amal uchun huquqingiz yetarli emas", no_perm: "Administrator bu imkoniyatni siz uchun yopgan", bad_pass: "Joriy parol noto'g'ri", self_admin: "O'z hisobingizda bu amalni bajarib bo'lmaydi", coin_limit: "O'qituvchi bir martada 100 tangagacha beradi va o'ziga bera olmaydi", bad_items: "Noto'g'ri qiymat yuborildi", no_function: "Serverda bu bo'lim hali yoqilmagan: tanga_reyting_admin.sql ishga tushirilishi kerak", kicked: 'Siz bu xonadan chiqarilgansiz', realtime_timeout: 'Real vaqt serveriga ulanib bo\'lmadi', realtime_error: 'Real vaqt serveriga ulanib bo\'lmadi' };
// Foydalanuvchiga faqat tushunarli matn ko'rsatiladi; texnik xabar (JS/SQL/tarmoq) faqat konsolga yoziladi
export const errText = e => {
  const m = String(e && e.message || e).trim();
  if (ERR[m]) return ERR[m];
  console.error('[lab]', e);
  if (/fetch|network|timeout|websocket|realtime|channel|abort|offline|load failed/i.test(m)) return "Serverga ulanib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring";
  return "Kutilmagan xatolik. Sahifani yangilab, qayta urinib ko'ring";
};

function saveToken(token, remember) { localStorage.removeItem(LS); sessionStorage.removeItem(LS); (remember ? localStorage : sessionStorage).setItem(LS, token); }
function setUser(u, token, remember) { auth.user = u; auth.token = token; if (u) saveToken(token, remember); emit(); renderChip(); if (u) { refreshFriends(); startPoll(); } }

auth.ready = (async () => {
  const token = localStorage.getItem(LS) || sessionStorage.getItem(LS);
  if (token) { try { const me = await rpc('app_me', { p_token: token }); if (me && me.blocked) blockScreen(me); else if (me) { auth.user = me; auth.token = token; } else { localStorage.removeItem(LS); sessionStorage.removeItem(LS); } } catch { /* tarmoq yo'q — keyin qayta uriniladi */ } }
  emit(); renderChip(); if (auth.user) { refreshFriends(); startPoll(); }
  return auth.user;
})();

export async function register(nick, pass, remember) { const r = await rpc('app_register', { p_nick: nick, p_pass: pass }); setUser(r, r.token, remember); return r; }
export async function login(nick, pass, remember) { const r = await rpc('app_login', { p_nick: nick, p_pass: pass }); setUser(r, r.token, remember); return r; }
export async function logout() { const t = auth.token; auth.user = null; auth.token = null; auth.friends = []; localStorage.removeItem(LS); sessionStorage.removeItem(LS); stopPoll(); emit(); renderChip(); try { t && await rpc('app_logout', { p_token: t }); } catch { } }
export async function refreshFriends() { try { auth.friends = await rpc('friends_list', { p_token: auth.token }) || []; } catch { auth.friends = []; } return auth.friends; }
export const addFriend = async nick => { await rpc('friend_add', { p_token: auth.token, p_nick: nick }); return refreshFriends(); };
export const removeFriend = async nick => { await rpc('friend_remove', { p_token: auth.token, p_nick: nick }); return refreshFriends(); };

// ---------- takliflar (har 8 soniyada tekshiriladi) ----------
const LABS = { circuit: ['Sxema laboratoriyasi', 'circuit.html'], net: ['Tarmoq laboratoriyasi', 'network.html'], oxu: ['VR tarmoq laboratoriyasi', 'classroom.html'], vr: ['VR sxema laboratoriyasi', 'vrlab.html'] };
export const labPage = lab => (LABS[lab] || LABS.circuit)[1];
export const labName = lab => (LABS[lab] || LABS.circuit)[0];
let poll = 0, seenInv = new Set();
const startPoll = () => { stopPoll(); const tick = async () => { if (!auth.token || document.hidden) return; try { const list = await rpc('invites_poll', { p_token: auth.token }); for (const i of list || []) { const k = i.from + i.room; if (seenInv.has(k)) continue; seenInv.add(k); toast(`@${i.from} sizni «${labName(i.lab)}» xonasiga taklif qildi`, 'ok', 9000, { label: "Qo'shilish", run: () => { location.href = `${labPage(i.lab)}?room=${i.room}`; } }); } } catch (e) { if (e.message === 'not_logged_in') { stopPoll(); refreshMe(); } } }; tick(); poll = setInterval(tick, 13000 + Math.random() * 4000); };
const stopPoll = () => clearInterval(poll);

// hisob holatini yangilash: tanga, rol, ruxsatlar; bloklangan bo'lsa — xabar oynasi
export async function refreshMe() { if (!auth.token) return null; try { const me = await rpc('app_me', { p_token: auth.token }); if (!me || me.blocked) { const b = me; await logout(); if (b) blockScreen(b); return null; } auth.user = me; emit(); renderChip(); return me; } catch { return auth.user; } }
export const isStaff = u => !!u && (u.role === 'admin' || u.role === 'teacher');
export const denied = what => !!auth.user && (auth.user.deny || []).includes(what);
const gate = (title, ...body) => { document.getElementById('labGate')?.remove(); document.body.append(el('div', { class: 'amodal', id: 'labGate' }, el('div', { class: 'abox' }, el('h2', {}, title), ...body))); };
function blockScreen(b) { gate('Hisobingiz bloklangan', el('p', { class: 'asub' }, 'Administrator bu hisobga kirishni to\'xtatgan.'), b.reason ? el('p', { class: 'ademo' }, el('b', {}, 'Sabab: '), el('span', { class: 'notr' }, b.reason)) : null, b.until ? el('p', { class: 'muted' }, 'Blok tugash vaqti: ', el('b', { class: 'notr' }, new Date(b.until).toLocaleString())) : null, el('div', { class: 'arow' }, el('button', { class: 'abtn', type: 'button', onclick: () => { localStorage.removeItem(LS); sessionStorage.removeItem(LS); document.getElementById('labGate').remove(); } }, 'Hisobdan chiqish'))); }
// administrator shu laboratoriyani yopgan bo'lsa
const LAB_HERE = Object.keys(CAT).find(k => location.pathname.endsWith(CAT[k].page) || location.pathname.endsWith('/' + CAT[k].page.replace('.html', '')));
onAuth(u => { const g = document.getElementById('labGate'); if (u && LAB_HERE && (u.deny || []).includes('lab:' + LAB_HERE)) { if (!g) gate('Bu laboratoriya siz uchun yopiq', el('p', { class: 'asub' }, 'Administrator bu laboratoriyaga kirishni cheklagan. Savol bo\'lsa, o\'qituvchingizga murojaat qiling.'), el('div', { class: 'arow' }, el('a', { class: 'abtn', href: 'index.html' }, 'Bosh sahifa'), el('a', { class: 'abtn ghost', href: 'profil.html' }, 'Profil'))); } else if (g && u) g.remove(); });

// ---------- UI ----------
export const COIN = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#b87503"/><circle cx="12" cy="11.4" r="10.4" fill="#f5b81c"/><circle cx="12" cy="11.4" r="8" fill="none" stroke="#c98a06" stroke-width="1.1"/><path d="M8 7.6h8v6.8h-2v1.7h-4v-1.7H8z" fill="#8a5a00"/><path d="M9.4 7.6v2.6M11.1 7.6v2.6M12.9 7.6v2.6M14.6 7.6v2.6" stroke="#f5b81c" stroke-width=".8"/></svg>';
export const colorOf = u => u && u.hue != null ? `hsl(${u.hue} 62% 40%)` : (() => { let h = 0; for (const c of (u && u.nick) || '?') h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 62% 40%)`; })();
function renderChip() {
  if (!chip) {
    chip = el('button', { class: 'auth-chip', type: 'button', onclick: () => auth.user ? openMenu() : openModal('login') });
    const slot = document.querySelector('#authSlot') || document.querySelector('.topbar .spacer') || null;
    if (slot && slot.classList.contains('spacer')) slot.after(chip); else if (slot) slot.append(chip); else { chip.classList.add('float'); document.body.append(chip); }
  }
  chip.replaceChildren(...[el('span', { class: 'av', style: auth.user ? 'background:' + colorOf(auth.user) : null }, auth.user ? auth.user.nick[0].toUpperCase() : el('span', { html: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><circle cx="12" cy="8" r="4.4"/><path d="M3.5 21a8.5 8.5 0 0 1 17 0z"/></svg>' })), el('span', { class: 'nm' }, auth.user ? '@' + auth.user.nick : 'Kirish'), auth.user && auth.user.coins != null ? el('span', { class: 'cn notr', html: COIN + '<b>' + auth.user.coins + '</b>' }) : null].filter(Boolean));
  chip.classList.toggle('in', !!auth.user);
  if (chip.classList.contains('float')) requestAnimationFrame(() => document.documentElement.style.setProperty('--chipw', chip.offsetWidth + 'px'));
}
export function mountAuth() { renderChip(); }

const close = () => { modal && modal.remove(); modal = null; };
export function openModal(mode = 'login', resolve) {
  close();
  let remember = true, timer = 0;
  const nick = el('input', { type: 'text', name: 'username', id: 'authNick', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: 20, placeholder: 'nickname (masalan: azizbek_01)', required: true });
  const pass = el('input', { type: 'password', name: 'password', id: 'authPass', autocomplete: mode === 'login' ? 'current-password' : 'new-password', placeholder: 'parol', required: true });
  const pass2 = el('input', { type: 'password', name: 'password2', autocomplete: 'new-password', placeholder: 'parolni takrorlang' });
  const msg = el('div', { class: 'amsg' }), hint = el('div', { class: 'ahint' });
  const rem = el('input', { type: 'checkbox', checked: true, onchange: e => { remember = e.target.checked; } });
  const submit = el('button', { class: 'abtn', type: 'submit' }, mode === 'login' ? 'Kirish' : "Ro'yxatdan o'tish");
  nick.addEventListener('input', () => {
    nick.value = nick.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (mode !== 'register') return; clearTimeout(timer); hint.textContent = ''; hint.className = 'ahint';
    if (nick.value.length < 3) return; timer = setTimeout(async () => { try { const ok = await rpc('nick_available', { p_nick: nick.value }); hint.textContent = ok ? '✔ Bu nickname bo\'sh' : '✖ Bu nickname band'; hint.className = 'ahint ' + (ok ? 'ok' : 'bad'); } catch { } }, 350);
  });
  const form = el('form', { class: 'aform', onsubmit: async e => {
    e.preventDefault(); msg.textContent = '';
    try {
      if (!NICK_RE.test(nick.value)) throw new Error('bad_nick');
      if (mode === 'register' && pass.value !== pass2.value) { msg.textContent = 'Parollar bir xil emas'; return; }
      submit.disabled = true; submit.textContent = '…';
      const r = mode === 'login' ? await login(nick.value, pass.value, remember) : await register(nick.value, pass.value, remember);
      close(); toast(`Xush kelibsiz, @${r.nick}!`, 'ok', 2500); resolve && resolve(auth.user);
    } catch (er) { msg.textContent = errText(er); submit.disabled = false; submit.textContent = mode === 'login' ? 'Kirish' : "Ro'yxatdan o'tish"; }
  } },
    el('label', {}, el('span', {}, 'Nickname'), nick), hint, el('label', {}, el('span', {}, 'Parol'), pass), mode === 'register' ? el('label', {}, el('span', {}, 'Parolni takrorlang'), pass2) : null,
    el('label', { class: 'arem' }, rem, el('span', {}, 'Meni eslab qol (bu brauzerda)')), msg, submit);
  const tabs = el('div', { class: 'atabs' }, ['login', 'register'].map(m => el('button', { type: 'button', class: m === mode ? 'on' : '', onclick: () => openModal(m, resolve) }, m === 'login' ? 'Kirish' : "Ro'yxatdan o'tish")));
  modal = el('div', { class: 'amodal', onclick: e => { if (e.target === modal) { close(); resolve && resolve(null); } } }, el('div', { class: 'abox' },
    el('button', { class: 'ax', type: 'button', 'aria-label': 'Yopish', onclick: () => { close(); resolve && resolve(null); } }, '×'),
    el('h2', {}, mode === 'login' ? 'Tizimga kirish' : "Yangi hisob"), el('p', { class: 'asub' }, 'Do\'stlar bilan birga xonada ishlash uchun hisob kerak. Har bir nickname faqat bitta kishiga beriladi.'),
    configured ? null : el('p', { class: 'ademo', html: '<b>Demo rejim:</b> server ulanmagan, hisoblar faqat shu brauzerda saqlanadi. Supabase sozlangach (config.js) hamma qurilmalarda ishlaydi.' }), tabs, form));
  document.body.append(modal); setTimeout(() => nick.focus(), 30);
}
export function requireLogin() { return auth.ready.then(() => auth.user || new Promise(res => openModal('login', res))); }

// profil oynasi: tasmada osilgan guvohnoma (daraja halqasi, tanga), bo'limlar va do'stlar
const ico = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MI = { me: '<circle cx="12" cy="8" r="4"/><path d="M4 20.500c1.200-4 4.300-6 8-6s6.800 2 8 6"/>', top: '<path d="M8 21V11H3v10zM15.500 21V5h-7M21 21v-7h-5.500v7M8 21h8M8.500 5v6"/>', play: '<path d="M7 8h10a4 4 0 0 1 4 4.500l-.6 4a2.500 2.500 0 0 1-4.400 1L14.500 16h-5L8 17.500a2.500 2.500 0 0 1-4.400-1l-.6-4A4 4 0 0 1 7 8ZM8 11v3M6.500 12.500h3M15.500 11.500h.01M17.500 13.500h.01"/>', adm: '<path d="M12 3 5 6v5c0 4.500 2.800 8 7 10 4.200-2 7-5.500 7-10V6zM9.500 12l2 2 3.500-4"/>', x: '<path d="M7 7l10 10M17 7 7 17"/>' };
function countUp(e, to) { if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) { e.textContent = to; return; } const t0 = performance.now(), f = n => { const k = Math.min(1, (n - t0) / 1000); e.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && e.isConnected) requestAnimationFrame(f); }; e.textContent = 0; requestAnimationFrame(f); }
function card() {
  const u = auth.user, c = u.coins, l = c == null ? 0 : levelOf(c), a = levelAt(l), b = levelAt(l + 1), n = el('b', {}, '0'), R = { admin: 'Administrator', teacher: "O'qituvchi" };
  const e = el('a', { class: 'idc keepc', href: 'profil.html', style: `--h:${colorOf(u)}` }, el('span', { class: 'ph notr', 'aria-hidden': 'true' }, (u.name || u.nick)[0].toUpperCase()), el('span', { class: 'nm2' }, el('b', { class: 'notr' }, '@' + u.nick), el('span', {}, el('span', { class: 'notr', style: 'display:inline;margin:0' }, c == null ? '' : rankName(l, LANG)), R[u.role] ? el('span', { style: 'display:inline;margin:0' }, c == null ? '' : ', ', el('span', { style: 'display:inline;margin:0' }, R[u.role])) : null), c == null ? null : el('span', { class: 'cn2 notr' }, el('span', { html: COIN, style: 'display:grid;margin:0' }), n)),
    c == null ? null : el('span', { class: 'rng', html: `<svg viewBox="0 0 40 40" style="overflow:visible"><circle cx="20" cy="20" r="15.915" pathLength="100"/><circle cx="20" cy="20" r="15.915" pathLength="100" style="--p:${Math.max(2, Math.round((c - a) / (b - a) * 100))}"/></svg><b class="notr">${l}</b>` }), c == null ? null : el('span', { class: 'nx' }, `${l}-daraja, keyingisiga ${b - c} tanga qoldi`));
  if (c != null) countUp(n, c);
  // guvohnoma sichqoncha tomonga biroz og'adi
  if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) { e.addEventListener('animationend', x => { if (x.target === e) { e.style.animation = 'none'; e.style.transition = 'transform .25s cubic-bezier(.22, 1, .36, 1)'; } }); e.addEventListener('pointermove', x => { const r = e.getBoundingClientRect(); e.style.transform = `rotateY(${((x.clientX - r.left) / r.width - 0.5) * 9}deg) rotateX(${(0.5 - (x.clientY - r.top) / r.height) * 7}deg)`; }); e.addEventListener('pointerleave', () => { e.style.transform = ''; }); }
  return el('div', { class: 'idw' }, e);
}
function openMenu() {
  refreshMe();
  close();
  const list = el('div', { class: 'flist' }), from = document.activeElement;
  const draw = () => { list.replaceChildren(...(auth.friends.length ? auth.friends.map((f, i) => el('div', { class: 'frow', style: `--i:${Math.min(i, 8)};--h:${colorOf({ nick: f })}` }, el('a', { class: 'notr', href: 'profil.html?u=' + encodeURIComponent(f) }, el('span', { class: 'av' }, f[0].toUpperCase()), el('b', {}, '@' + f)), el('button', { class: 'rm', type: 'button', title: "Do'stlardan o'chirish", 'aria-label': "Do'stlardan o'chirish", html: ico(MI.x), onclick: async () => { await removeFriend(f); draw(); } }))) : [el('p', { class: 'muted' }, "Hozircha do'stlar yo'q. Nickname bo'yicha qo'shing.")])); };
  const add = el('input', { type: 'text', placeholder: "do'stingizning nickname i", 'aria-label': "do'stingizning nickname i", autocapitalize: 'none', maxlength: 20, onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') addBtn.click(); else if (e.key === 'Escape') shut(); } });
  const addBtn = el('button', { class: 'abtn', type: 'button', onclick: async () => { try { await addFriend(add.value.toLowerCase().trim()); add.value = ''; draw(); toast("Do'st qo'shildi", 'ok', 2000); } catch (e) { toast(errText(e), 'err'); } } }, "Qo'shish");
  const shut = () => { removeEventListener('keydown', esc, true); close(); from && from.focus && from.focus({ preventScroll: true }); }, esc = e => { if (!modal || !modal.isConnected) { removeEventListener('keydown', esc, true); return; } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); } }; addEventListener('keydown', esc, true);
  draw(); const link = (h, i, t) => el('a', { href: h }, el('span', { html: ico(MI[i]), style: 'display:grid' }), el('span', {}, t));
  modal = el('div', { class: 'amodal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '@' + auth.user.nick, onclick: e => { if (e.target === modal) shut(); } }, el('div', { class: 'abox pf-m' },
    el('button', { class: 'ax', type: 'button', 'aria-label': 'Yopish', onclick: shut }, '×'), card(),
    el('nav', { class: 'amenu' }, link('profil.html', 'me', 'Profilim'), link('reyting.html', 'top', 'Reyting'), link('oyinlar.html', 'play', "O'yinlar"), isStaff(auth.user) ? link('admin.html', 'adm', 'Boshqaruv') : null),
    el('h3', {}, "Do'stlar"), list,
    el('div', { class: 'addrow' }, add, addBtn),
    el('div', { class: 'arow' }, el('a', { class: 'abtn ghost', href: 'index.html' }, 'Bosh sahifa'), el('button', { class: 'abtn danger', type: 'button', onclick: async () => { shut(); await logout(); toast('Tizimdan chiqdingiz', 'info', 2500); } }, 'Chiqish'))));
  document.body.append(modal);
}
