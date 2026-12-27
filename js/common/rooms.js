// Xonalar: do'st bilan bitta laboratoriyada birga ishlash. Holat serverga saqlanadi, o'zgarishlar real vaqtda uzatiladi.
// Xona egasi (yaratgan kishi) hamma narsani boshqaradi: kim tahrirlay oladi, kim faqat kuzatadi, kursorlar, chiqarib yuborish, qulflash.
import { auth, requireLogin, toast, errText, labPage, labName, onAuth } from './auth.js';
import { rpc, join, configured } from './supa.js';

const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in attrs) { const v = attrs[k]; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
};
function setParam(code) { const u = new URL(location.href); if (code) u.searchParams.set('room', code); else u.searchParams.delete('room'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); }
export const colorOf = nick => { let h = 0; for (const c of nick) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 75% 45%)`; };
const newCtl = () => ({ open: false, locked: false, editors: [], hideCur: [], kicked: [] });
const HIDE_KEY = 'lab.hideCursors';

export function initRooms(cfg0) {
  const cfg = { ...cfg0, getState: () => JSON.parse(JSON.stringify(cfg0.getState())) };
  const S = { pending: null, lastJson: '', ch: null, code: null, owner: null, ctl: newCtl(), authState: null, members: [], applying: false, lastTs: 0, tSend: 0, tSave: 0, chat: [], busy: false, reqs: [], sid: Math.random().toString(36).slice(2, 9), seq: 0, seen: {}, tab: 'people', unread: 0, lastReq: 0, hideAll: localStorage.getItem(HIDE_KEY) === '1', lastCan: true, lastDeny: 0 };
  const me = () => auth.user && auth.user.nick;
  const link = () => `${location.origin}${location.pathname.replace(/[^/]*$/, '')}${labPage(cfg.lab)}?room=${S.code}`;
  const isOwner = n => !!n && n === S.owner;
  const canEditNick = n => isOwner(n) || (!S.ctl.locked && (S.ctl.open || S.ctl.editors.includes(n)));
  const roleOf = n => isOwner(n) ? 'owner' : canEditNick(n) ? 'editor' : 'viewer';
  const ROLE = { owner: 'Egasi', editor: 'Tahrirchi', viewer: 'Kuzatuvchi' };
  const clean = st => { if (st && typeof st === 'object' && '_ctl' in st) { const c = { ...st }; delete c._ctl; return c; } return st; };

  const ctrl = {
    get inRoom() { return !!S.ch; }, get code() { return S.code; }, get members() { return S.members; }, get owner() { return S.owner; },
    get isOwner() { return !!S.ch && isOwner(me()); },
    get canEdit() { return !S.ch || canEditNick(me()); }, mayEdit: n => canEditNick(n),
    get role() { return S.ch ? roleOf(me()) : 'owner'; },
    cursorVisible(nick) { return !S.hideAll && !S.ctl.hideCur.includes(nick) && !S.ctl.kicked.includes(nick); },
    // tahrirlash ruxsati yo'q bo'lsa — ogohlantiradi (labdagi harakatlar shu orqali to'xtatiladi)
    deny(msg) { const n = Date.now(); if (n - S.lastDeny > 2500) { S.lastDeny = n; toast(msg || "Ruxsat yo'q: xona egasi sizga tahrirlashga ruxsat bermagan. «Xona» → «Ruxsat so'rash».", 'warn', 4200); } return false; },
    guard(msg) { return ctrl.canEdit ? true : ctrl.deny(msg); },
    notify() {
      if (!S.ch || S.applying) return;
      if (!ctrl.canEdit) { revert(); return; }
      clearTimeout(S.tSend);
      S.tSend = setTimeout(() => {
        const state = cfg.getState(), js = JSON.stringify(state); if (js === S.lastJson) return; S.lastJson = js; S.authState = state;
        const ts = Date.now(); S.lastTs = ts; S.ch.send('state', { ts, sid: S.sid, n: ++S.seq, state: cfg.slim ? cfg.slim(state) : state }); saveSoon(state);      // slim — alohida kanal xabarlari bilan yuriladigan og'ir qismlarsiz
      }, 250);
    },
    persist() { if (!S.ch || !ctrl.canEdit) return; S.authState = cfg.getState(); saveSoon(S.authState); },
    send(ev, payload = {}) { S.ch && S.ch.send(ev, payload); },
    track(meta) { S.ch && S.ch.track(meta); },
    async create() {
      const u = await requireLogin(); if (!u) return; S.busy = true; draw();
      try { const code = await rpc('room_create', { p_token: auth.token, p_lab: cfg.lab, p_title: cfg.title || labName(cfg.lab), p_state: { ...cfg.getState(), _ctl: newCtl() } }); await open(code); }
      catch (e) { toast(errText(e), 'err'); } finally { S.busy = false; draw(); }
    },
    async join(code) { const u = await requireLogin(); if (!u) return; S.busy = true; draw(); try { await open(String(code).trim().toUpperCase()); } catch (e) { toast(errText(e), 'err'); } finally { S.busy = false; draw(); } },
    leave(silent) { if (!S.ch) return; S.ch.leave(); S.ch = null; S.code = null; S.owner = null; S.ctl = newCtl(); S.members = []; S.chat = []; S.reqs = []; S.unread = 0; S.tab = 'people'; S.authState = null; setParam(null); cfg.onPeers && cfg.onPeers([]); cfg.onLeave && cfg.onLeave(); roleChanged(); draw(); if (!silent) toast('Xonadan chiqdingiz', 'info', 2200); },
    setHideCursors(v) { S.hideAll = !!v; localStorage.setItem(HIDE_KEY, v ? '1' : '0'); cfg.onCtl && cfg.onCtl(); draw(); },
    requestEdit() { if (!S.ch || isOwner(me())) return; if (Date.now() - S.lastReq < 8000) { toast("So'rov yuborilgan, egasining javobini kuting", 'info', 2500); return; } S.lastReq = Date.now(); S.ch.send('req', {}); toast("So'rov xona egasiga yuborildi", 'info', 2500); }
  };

  // ---------- egalik: ruxsatlar ----------
  function pushCtl(extra) { // faqat xona egasi
    if (!isOwner(me()) || !S.ch) return; if (extra) Object.assign(S.ctl, extra);
    S.ctl.editors = [...new Set(S.ctl.editors)]; S.ctl.hideCur = [...new Set(S.ctl.hideCur)]; S.ctl.kicked = [...new Set(S.ctl.kicked)];
    S.ch.send('ctl', { ctl: S.ctl }); saveSoon(cfg.getState(), true); roleChanged(); draw();
  }
  const grant = n => { S.reqs = S.reqs.filter(x => x !== n); pushCtl({ editors: [...S.ctl.editors, n] }); };
  function roleChanged() {
    const can = ctrl.canEdit; if (can) clearTimeout(S.tRev); document.body.classList.toggle('room-ro', !!S.ch && !can); btn.dataset.role = S.ch ? roleOf(me()) : '';
    bar.classList.toggle('on', !!S.ch && !can);
    if (can !== S.lastCan) { S.lastCan = can; if (S.ch) toast(can ? 'Sizga tahrirlash ruxsati berildi' : "Tahrirlash ruxsati olindi: endi faqat kuzatasiz", can ? 'ok' : 'warn', 3500); }
    cfg.onRole && cfg.onRole(can, S.ch ? roleOf(me()) : 'owner'); cfg.onCtl && cfg.onCtl();
  }
  function applyCtl(c) {
    S.ctl = Object.assign(newCtl(), c || {});
    if (S.ctl.kicked.includes(me())) { ctrl.leave(true); toast("Siz xona egasi tomonidan xonadan chiqarildingiz", 'err', 6000); return; }
    roleChanged(); draw();
  }
  function revert() { // ruxsati yo'q foydalanuvchining o'zgartirishlari bekor qilinadi: oxirgi tasdiqlangan holat qaytariladi
    clearTimeout(S.tRev);
    S.tRev = setTimeout(function again() {
      if (ctrl.canEdit) return;                                   // ruxsat berilib bo'ldi — o'zgarishlar saqlanadi
      if (cfg.busy && cfg.busy()) { S.tRev = setTimeout(again, 250); return; }
      if (S.authState) { S.applying = true; try { cfg.applyState(clean(S.authState)); S.lastJson = JSON.stringify(cfg.getState()); } catch (e) { console.error('[lab] holatni qaytarish:', e); } finally { setTimeout(() => { S.applying = false; }, 80); } }
      ctrl.deny();
    }, 300);
  }
  const saveSoon = (state, now) => { clearTimeout(S.tSave); const go = () => rpc('room_save', { p_token: auth.token, p_code: S.code, p_state: { ...state, _ctl: S.ctl } }).catch(() => { }); if (now) go(); else S.tSave = setTimeout(go, 3000); };

  function flushPending() {
    if (S.pending == null) return;
    if (cfg.busy && cfg.busy()) { clearTimeout(S.tPend); S.tPend = setTimeout(flushPending, 200); return; }   // foydalanuvchi sudrayotgan paytda sxemani almashtirmaymiz
    const st = S.pending; S.pending = null; S.applying = true; try { cfg.applyState(clean(st)); S.lastJson = JSON.stringify(cfg.getState()); } catch (e) { console.error('[lab] holatni qo\'llash:', e); } finally { setTimeout(() => { S.applying = false; }, 80); }
  }
  async function open(code) {
    const r = await rpc('room_get', { p_token: auth.token, p_code: code });
    if (!r) throw new Error('no_room');
    if (r.lab !== cfg.lab) { location.href = `${labPage(r.lab)}?room=${code}`; return; }
    const ctl = Object.assign(newCtl(), (r.state && r.state._ctl) || {});
    if (ctl.kicked.includes(me())) throw new Error('kicked');
    if (S.ch) { S.ch.leave(); S.ch = null; }
    S.owner = r.owner; S.ctl = ctl; S.code = code; S.chat = []; S.seen = {}; S.authState = r.state ? clean(r.state) : null; S.lastCan = true;
    const own = isOwner(me());
    if (r.state && !own) { S.applying = true; try { cfg.applyState(clean(r.state)); } catch (e) { console.error('[lab] holatni qo\'llash:', e); } finally { setTimeout(() => { S.applying = false; }, 80); } }
    S.ch = await join(`room:${cfg.lab}:${code}`, {
      nick: me(), meta: cfg.meta ? cfg.meta() : {},
      onPresence: list => { S.members = list; cfg.onPeers && cfg.onPeers(list.filter(m => m.nick !== me())); draw(); },
      onEvent: (ev, p, from) => {
        if (from === me()) return;
        if (ev === 'ctl') { if (isOwner(from)) applyCtl(p.ctl); }
        else if (ev === 'state') { if (!canEditNick(from)) return; const k = S.seen[from]; if (k && k.sid === p.sid && p.n <= k.n) return; S.seen[from] = { sid: p.sid, n: p.n }; S.authState = p.state; S.pending = p.state; flushPending(); }
        else if (ev === 'hello') { if (isOwner(me())) S.ch.send('ctl', { ctl: S.ctl }); if (ctrl.canEdit) S.ch.send('state', { ts: Date.now(), sid: S.sid, n: ++S.seq, state: cfg.getState() }); }
        else if (ev === 'req') { if (isOwner(me()) && !S.ctl.editors.includes(from)) { if (!S.reqs.includes(from)) S.reqs.push(from); toast(`@${from} tahrirlashga ruxsat so'rayapti`, 'warn', 3000, { label: 'Ruxsat berish', run: () => grant(from) }); draw(); } }
        else if (ev === 'close') { if (isOwner(from)) { ctrl.leave(true); toast('Xona egasi xonani yopdi', 'warn', 5000); } }
        else if (ev === 'chat') { S.chat.push({ nick: from, text: p.text }); if (S.chat.length > 80) S.chat.shift(); drawChat(true); if (!pop.classList.contains('on') || S.tab !== 'chat') { S.unread++; draw(); } if (!pop.classList.contains('on')) toast(`@${from}: ${p.text}`, 'info', 3000); }
        else cfg.onEvent && cfg.onEvent(ev, p, from);
      }
    });
    setParam(code); roleChanged();
    S.ch.send('hello', {});
    toast(own ? `Xonangiz tayyor: ${code}. Boshqalar dastlab faqat kuzatadi, ruxsatni siz berasiz.` : `Xonaga ulandingiz: ${code}`, 'ok', own ? 5000 : 3000); cfg.onJoin && cfg.onJoin(code); draw();
  }

  // ---------- UI ----------
  const ICON = {
    users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.6 20c.6-3.5 3.1-5.4 6.4-5.4s5.8 1.9 6.4 5.4M16.2 5a3.4 3.4 0 0 1 0 6.2M18.6 14.9c1.7.8 2.8 2.4 3 5.1"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18M10.6 6.2A10 10 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.5 7.6C3.9 9.3 2 12 2 12s3.6 6 10 6c1.5 0 2.8-.3 4-.8M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    userX: '<circle cx="9" cy="8" r="3.4"/><path d="M2.6 20c.6-3.5 3.1-5.4 6.4-5.4 1.2 0 2.4.3 3.4.9M16.5 15.5l5 5M21.5 15.5l-5 5"/>',
    send: '<path d="M3 11.5 21 3l-8.5 18-2.2-7.3L3 11.5z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    out: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h10"/>'
  };
  const svg = (n, sz = 16) => el('span', { class: 'i', html: `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>` });
  const ibtn = (icon, title, fn, cls = '') => el('button', { class: 'ib ' + cls, type: 'button', title, 'aria-label': title, onclick: fn }, svg(icon, 16));
  const avatar = (nick, sz = 30) => el('span', { class: 'av2', style: `--c:${colorOf(nick)};width:${sz}px;height:${sz}px` }, nick[0].toUpperCase());
  const tog = (label, note, on, fn) => el('label', { class: 'tg' }, el('span', { class: 'tt' }, label, note ? el('small', {}, note) : null), el('input', { type: 'checkbox', checked: on, onchange: e => fn(e.target.checked) }), el('i', { class: 'sl' }));
  const copyText = async (txt, ok) => { try { await navigator.clipboard.writeText(txt); toast(ok, 'ok', 2000); } catch { prompt('Nusxalang:', txt); } };
  const share = async () => { const url = link(); try { if (navigator.share) await navigator.share({ title: labName(cfg.lab), text: 'Birga ishlaymiz!', url }); else await copyText(url, 'Havola nusxalandi'); } catch { await copyText(url, 'Havola nusxalandi'); } };

  const btn = el('button', { class: 'room-btn', type: 'button', onclick: () => { pop.classList.toggle('on'); if (pop.classList.contains('on')) draw(); } }, svg('users', 16), el('span', { class: 'tx' }, 'Xona'), el('b', { class: 'cnt' }));
  const pop = el('div', { class: 'room-pop', role: 'dialog', 'aria-label': 'Xona' });
  const bar = el('div', { class: 'ro-bar' }, el('span', {}, "Kuzatuvchi rejimi: tahrirlash uchun xona egasining ruxsati kerak"), el('button', { type: 'button', onclick: () => ctrl.requestEdit() }, "Ruxsat so'rash"));
  const slot = document.querySelector('#roomSlot') || document.querySelector('.auth-chip');
  if (slot && slot.classList.contains('auth-chip')) { slot.after(btn); if (slot.classList.contains('float')) btn.classList.add('float'); } else if (slot) slot.append(btn); else { btn.classList.add('float'); document.body.append(btn); }
  document.body.append(pop, bar);
  document.addEventListener('pointerdown', e => { if (pop.classList.contains('on') && !pop.contains(e.target) && !btn.contains(e.target)) pop.classList.remove('on'); });
  // matn maydonlari qayta chizilganda yo'qolmasligi uchun bir marta yaratiladi
  const code = el('input', { type: 'text', placeholder: 'XONA KODI', maxlength: 6, autocapitalize: 'characters', class: 'rp-in codein', onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') ctrl.join(code.value); } });
  const inv = el('input', { type: 'text', class: 'rp-in', placeholder: 'nickname', autocapitalize: 'none', autocomplete: 'off', maxlength: 20, onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') doInvite(inv.value.toLowerCase().trim()); } });
  const msg = el('input', { type: 'text', class: 'rp-in', placeholder: 'Xabar yozing', maxlength: 200, onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') sendMsg(); } });
  const chatBox = el('div', { class: 'rp-chat' });
  let asEditor = false;
  const doInvite = async n => { if (!n) return; try { await rpc('invite_send', { p_token: auth.token, p_to: n, p_code: S.code }); if (ctrl.isOwner && asEditor) pushCtl({ editors: [...S.ctl.editors, n] }); toast(`@${n} ga taklif yuborildi`, 'ok', 2500); inv.value = ''; } catch (e) { toast(errText(e), 'err'); } };
  const sendMsg = () => { const t = msg.value.trim(); if (!t || !S.ch) return; S.chat.push({ nick: me(), text: t }); S.ch.send('chat', { text: t }); msg.value = ''; drawChat(true); };
  function drawChat(scroll) {
    chatBox.replaceChildren(...(S.chat.length ? S.chat.map(m => el('div', { class: 'cm' + (m.nick === me() ? ' me' : '') }, el('b', { style: `color:${colorOf(m.nick)}` }, '@' + m.nick), el('span', {}, m.text))) : [el('div', { class: 'rp-empty' }, "Hozircha xabar yo'q")]));
    if (scroll) chatBox.scrollTop = chatBox.scrollHeight;
  }
  const rolePill = n => el('em', { class: 'role ' + roleOf(n) }, ROLE[roleOf(n)]);

  function memberRow(m) {
    const n = m.nick, own = ctrl.isOwner, ed = S.ctl.editors.includes(n), hid = S.ctl.hideCur.includes(n);
    return el('div', { class: 'rp-row' }, avatar(n),
      el('div', { class: 'who' }, el('b', {}, '@' + n + (n === me() ? ' (siz)' : '')), rolePill(n)),
      own && !isOwner(n) ? el('div', { class: 'acts' },
        ibtn('edit', ed ? 'Tahrirlash ruxsatini olish' : 'Tahrirlashga ruxsat berish', () => pushCtl({ editors: ed ? S.ctl.editors.filter(x => x !== n) : [...S.ctl.editors, n] }), ed ? 'on' : ''),
        ibtn(hid ? 'eyeOff' : 'eye', hid ? "Kursori yashirilgan: ko'rsatish" : 'Kursorini hammada yashirish', () => pushCtl({ hideCur: hid ? S.ctl.hideCur.filter(x => x !== n) : [...S.ctl.hideCur, n] }), hid ? 'on' : ''),
        ibtn('userX', 'Xonadan chiqarish', () => { if (confirm(`@${n} ni xonadan chiqarasizmi?`)) pushCtl({ kicked: [...S.ctl.kicked, n], editors: S.ctl.editors.filter(x => x !== n) }); }, 'danger')) : null);
  }
  function tabPeople(pend) {
    const own = ctrl.isOwner;
    return [
      pend.length ? el('div', { class: 'rp-h' }, "Ruxsat so'rovlari") : null,
      ...pend.map(n => el('div', { class: 'rp-req' }, avatar(n, 26), el('span', { class: 'tx' }, el('b', {}, '@' + n), ' tahrirlashga ruxsat so\'ramoqda'), ibtn('check', 'Ruxsat berish', () => grant(n), 'ok'), ibtn('x', 'Rad etish', () => { S.reqs = S.reqs.filter(x => x !== n); draw(); }))),
      el('div', { class: 'rp-h' }, `Ishtirokchilar · ${S.members.length}`),
      el('div', { class: 'rp-list' }, ...S.members.map(memberRow)),
      el('div', { class: 'rp-h' }, own ? "Foydalanuvchi qo'shish" : "Do'stni taklif qilish"),
      el('div', { class: 'rp-inrow' }, inv, el('button', { class: 'pb', type: 'button', onclick: () => doInvite(inv.value.toLowerCase().trim()) }, 'Taklif')),
      own ? el('label', { class: 'ck' }, el('input', { type: 'checkbox', checked: asEditor, onchange: e => { asEditor = e.target.checked; } }), el('span', {}, 'Tahrirlash ruxsati bilan')) : null,
      auth.friends.length ? el('div', { class: 'rp-fr' }, ...auth.friends.map(f => el('button', { class: 'fchip', type: 'button', onclick: () => doInvite(f) }, '@' + f))) : null
    ];
  }
  const tabChat = () => [chatBox, el('div', { class: 'rp-inrow' }, msg, ibtn('send', 'Yuborish', sendMsg, 'pri'))];
  function tabSettings() {
    const own = ctrl.isOwner;
    return [
      own ? el('div', { class: 'rp-h' }, 'Xona sozlamalari') : null,
      own ? tog('Hamma tahrirlay oladi', "O'chiq bo'lsa, faqat siz ruxsat berganlar", S.ctl.open, v => pushCtl({ open: v })) : null,
      own ? tog('Xonani qulflash', 'Faqat siz tahrirlaysiz, boshqalar kuzatadi', S.ctl.locked, v => pushCtl({ locked: v })) : null,
      el('div', { class: 'rp-h' }, "Ko'rinish (faqat sizda)"),
      tog("Boshqalarning kursorlarini yashirish", null, S.hideAll, v => ctrl.setHideCursors(v)),
      own && S.ctl.kicked.length ? el('div', { class: 'rp-h' }, 'Chiqarilganlar') : null,
      own && S.ctl.kicked.length ? el('div', { class: 'rp-fr' }, ...S.ctl.kicked.map(k => el('button', { class: 'fchip', type: 'button', title: 'Qaytarish', onclick: () => pushCtl({ kicked: S.ctl.kicked.filter(x => x !== k) }) }, '@' + k + '  ×'))) : null,
      el('div', { class: 'rp-foot' },
        own ? el('button', { class: 'pb danger', type: 'button', onclick: () => { if (confirm('Xonani hamma uchun yopasizmi?')) { S.ch.send('close', {}); ctrl.leave(true); toast('Xona yopildi', 'info', 2500); } } }, 'Xonani yopish') : null,
        el('button', { class: 'pb sec', type: 'button', onclick: () => ctrl.leave() }, svg('out', 15), 'Xonadan chiqish'))
    ];
  }
  function draw() {
    const pend = ctrl.isOwner ? S.reqs.filter(n => !S.ctl.editors.includes(n) && S.members.some(m => m.nick === n)) : [];
    btn.classList.toggle('on', !!S.ch); btn.classList.toggle('has-req', pend.length > 0); btn.querySelector('.cnt').textContent = S.ch ? S.members.length : '';
    if (!pop.classList.contains('on')) return;
    const keep = pop.querySelector('.rp-body'), top = keep ? keep.scrollTop : 0;
    if (!S.ch) {
      pop.replaceChildren(el('div', { class: 'rp-body' },
        el('div', { class: 'rp-title' }, svg('users', 18), 'Birgalikda ishlash'),
        el('p', { class: 'rp-p' }, `Do'stlaringiz bilan «${labName(cfg.lab)}»da bitta xonada ishlang. Xonani yaratgan siz boshqarasiz: kim tahrirlay oladi, kim faqat kuzatadi.`),
        el('button', { class: 'pb wide', type: 'button', disabled: S.busy, onclick: () => ctrl.create() }, S.busy ? 'Yaratilmoqda…' : 'Yangi xona yaratish'),
        el('div', { class: 'rp-or' }, el('span', {}, 'yoki kod bilan kiring')),
        el('div', { class: 'rp-inrow' }, code, el('button', { class: 'pb sec', type: 'button', onclick: () => ctrl.join(code.value) }, 'Xonaga kirish')),
        auth.user ? null : el('p', { class: 'rp-note' }, "Kirish uchun avval tizimga kirishingiz so'raladi.")));
      return;
    }
    const own = ctrl.isOwner, tabs = [['people', `Odamlar`, 0], ['chat', 'Chat', S.unread], ['set', 'Sozlamalar', 0]];
    const body = S.tab === 'chat' ? tabChat() : S.tab === 'set' ? tabSettings() : tabPeople(pend);
    pop.replaceChildren(...[
      el('div', { class: 'rp-head' }, el('div', {}, el('div', { class: 'rp-lab' }, 'Xona kodi'), el('div', { class: 'rp-code' }, S.code)),
        el('div', { class: 'acts' }, ibtn('copy', 'Kodni nusxalash', () => copyText(S.code, 'Kod nusxalandi')), el('button', { class: 'pb sm', type: 'button', onclick: share }, svg('link', 15), 'Ulashish'))),
      el('div', { class: 'rp-me' }, avatar(me(), 22), el('span', {}, '@' + me()), rolePill(me()), !own && S.owner ? el('small', {}, `egasi @${S.owner}`) : null),
      !own && !ctrl.canEdit ? el('button', { class: 'rp-ask', type: 'button', onclick: () => ctrl.requestEdit() }, "Tahrirlash uchun ruxsat so'rash") : null,
      el('div', { class: 'rp-tabs' }, ...tabs.map(([k, t, n]) => el('button', { class: S.tab === k ? 'on' : '', type: 'button', onclick: () => { S.tab = k; if (k === 'chat') S.unread = 0; draw(); if (k === 'chat') drawChat(true); } }, t, n || (k === 'people' && pend.length) ? el('i', { class: 'bdg' }, n || pend.length) : null))),
      el('div', { class: 'rp-body' }, ...body.filter(Boolean))].filter(Boolean));
    const nb = pop.querySelector('.rp-body'); if (nb) nb.scrollTop = top;
    if (S.tab === 'chat') drawChat(true);
  }
  onAuth(() => { if (pop.classList.contains('on')) draw(); });
  // havola orqali kirish
  const want = new URLSearchParams(location.search).get('room');
  if (want) requireLogin().then(u => { if (u) ctrl.join(want); else toast('Xonaga kirish uchun tizimga kiring', 'warn', 4000); });
  if (!configured) btn.title = 'Demo rejim: faqat shu brauzerning boshqa tablari bilan ishlaydi';
  return ctrl;
}
