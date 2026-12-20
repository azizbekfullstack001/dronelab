// Hisob: nickname + parol bilan ro'yxatdan o'tish va kirish, brauzerda eslab qolish, do'stlar va takliflar.
import { rpc, configured } from './supa.js';

const LS = 'lab.token', NICK_RE = /^[a-z0-9_]{3,20}$/;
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

const ERR = { bad_nick: "Nickname 3–20 ta belgi: kichik lotin harflar, raqamlar va _", short_pass: "Parol kamida 4 ta belgidan iborat bo'lsin", nick_taken: "Bu nickname band. Boshqasini tanlang", bad_login: "Nickname yoki parol noto'g'ri", not_logged_in: 'Avval tizimga kiring', no_such_user: "Bunday foydalanuvchi topilmadi", no_room: 'Xona topilmadi', self: "O'zingizni qo'sha olmaysiz", kicked: 'Siz bu xonadan chiqarilgansiz', realtime_timeout: 'Real vaqt serveriga ulanib bo\'lmadi', realtime_error: 'Real vaqt serveriga ulanib bo\'lmadi' };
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
  if (token) { try { const me = await rpc('app_me', { p_token: token }); if (me) { auth.user = { nick: me.nick }; auth.token = token; } else { localStorage.removeItem(LS); sessionStorage.removeItem(LS); } } catch { /* tarmoq yo'q — keyin qayta uriniladi */ } }
  emit(); renderChip(); if (auth.user) { refreshFriends(); startPoll(); }
  return auth.user;
})();

export async function register(nick, pass, remember) { const r = await rpc('app_register', { p_nick: nick, p_pass: pass }); setUser({ nick: r.nick }, r.token, remember); return r; }
export async function login(nick, pass, remember) { const r = await rpc('app_login', { p_nick: nick, p_pass: pass }); setUser({ nick: r.nick }, r.token, remember); return r; }
export async function logout() { const t = auth.token; auth.user = null; auth.token = null; auth.friends = []; localStorage.removeItem(LS); sessionStorage.removeItem(LS); stopPoll(); emit(); renderChip(); try { t && await rpc('app_logout', { p_token: t }); } catch { } }
export async function refreshFriends() { try { auth.friends = await rpc('friends_list', { p_token: auth.token }) || []; } catch { auth.friends = []; } return auth.friends; }
export const addFriend = async nick => { await rpc('friend_add', { p_token: auth.token, p_nick: nick }); return refreshFriends(); };
export const removeFriend = async nick => { await rpc('friend_remove', { p_token: auth.token, p_nick: nick }); return refreshFriends(); };

// ---------- takliflar (har 8 soniyada tekshiriladi) ----------
const LABS = { circuit: ['Sxema laboratoriyasi', 'circuit.html'], net: ['Tarmoq laboratoriyasi', 'network.html'], oxu: ['VR tarmoq laboratoriyasi', 'classroom.html'], vr: ['VR sxema laboratoriyasi', 'vrlab.html'] };
export const labPage = lab => (LABS[lab] || LABS.circuit)[1];
export const labName = lab => (LABS[lab] || LABS.circuit)[0];
let poll = 0, seenInv = new Set();
const startPoll = () => { stopPoll(); const tick = async () => { if (!auth.token) return; try { const list = await rpc('invites_poll', { p_token: auth.token }); for (const i of list || []) { const k = i.from + i.room; if (seenInv.has(k)) continue; seenInv.add(k); toast(`@${i.from} sizni «${labName(i.lab)}» xonasiga taklif qildi`, 'ok', 9000, { label: "Qo'shilish", run: () => { location.href = `${labPage(i.lab)}?room=${i.room}`; } }); } } catch { } }; tick(); poll = setInterval(tick, 8000); };
const stopPoll = () => clearInterval(poll);

// ---------- UI ----------
function renderChip() {
  if (!chip) {
    chip = el('button', { class: 'auth-chip', type: 'button', onclick: () => auth.user ? openMenu() : openModal('login') });
    const slot = document.querySelector('#authSlot') || document.querySelector('.topbar .spacer') || null;
    if (slot && slot.classList.contains('spacer')) slot.after(chip); else if (slot) slot.append(chip); else { chip.classList.add('float'); document.body.append(chip); }
  }
  chip.replaceChildren(el('span', { class: 'av' }, auth.user ? auth.user.nick[0].toUpperCase() : '👤'), el('span', { class: 'nm' }, auth.user ? '@' + auth.user.nick : 'Kirish'));
  chip.classList.toggle('in', !!auth.user);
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

function openMenu() {
  close();
  const list = el('div', { class: 'flist' });
  const draw = () => { list.replaceChildren(...(auth.friends.length ? auth.friends.map(f => el('div', { class: 'frow' }, el('span', { class: 'av' }, f[0].toUpperCase()), el('b', {}, '@' + f), el('button', { class: 'abtn sm ghost', onclick: async () => { await removeFriend(f); draw(); } }, "O'chirish"))) : [el('p', { class: 'muted' }, "Hozircha do'stlar yo'q. Nickname bo'yicha qo'shing.")])); };
  const add = el('input', { type: 'text', placeholder: "do'stingizning nickname i", autocapitalize: 'none', maxlength: 20 });
  const addBtn = el('button', { class: 'abtn sm', type: 'button', onclick: async () => { try { await addFriend(add.value.toLowerCase().trim()); add.value = ''; draw(); toast("Do'st qo'shildi", 'ok', 2000); } catch (e) { toast(errText(e), 'err'); } } }, "Qo'shish");
  draw();
  modal = el('div', { class: 'amodal', onclick: e => { if (e.target === modal) close(); } }, el('div', { class: 'abox' },
    el('button', { class: 'ax', type: 'button', onclick: close }, '×'), el('h2', {}, '@' + auth.user.nick), el('h3', {}, "Do'stlar"), list,
    el('div', { class: 'addrow' }, add, addBtn),
    el('div', { class: 'arow' }, el('a', { class: 'abtn ghost', href: 'index.html' }, 'Bosh sahifa'), el('button', { class: 'abtn danger', type: 'button', onclick: async () => { close(); await logout(); toast('Tizimdan chiqdingiz', 'info', 2500); } }, 'Chiqish'))));
  document.body.append(modal);
}
