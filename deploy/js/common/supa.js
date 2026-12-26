// Server bilan aloqa: Supabase (RPC + Realtime). Sozlanmagan bo'lsa — demo rejim: ma'lumotlar localStorage da, real vaqt — BroadcastChannel orqali (bir brauzerdagi tablar o'rtasida).
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { gameDemo } from './demo-game.js';

// Kompyuterda sinash uchun: localhost da ?demo=1 — shu tab haqiqiy serverga tegmaydi, alohida demo baza bilan ishlaydi (?demo=0 — o'chirish)
export const sandbox = (() => { try { if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return false; const m = /[?&]demo=([01])/.exec(location.search); if (m) sessionStorage.setItem('lab.demo', m[1]); return sessionStorage.getItem('lab.demo') === '1'; } catch { return false; } })();
export const configured = !!(SUPABASE_URL && SUPABASE_ANON_KEY) && !sandbox;
let sb = null;
async function client() {
  if (!configured) return null;
  if (!sb) { const { createClient } = await import('../../vendor/supabase/supabase.js'); sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, realtime: { params: { eventsPerSecond: 30 } } }); }
  return sb;
}

// ---------- RPC ----------
export async function rpc(name, args = {}) {
  if (!configured) return demo[name](args);
  const c = await client(), { data, error } = await c.rpc(name, args);
  if (error && (error.code === 'PGRST202' || /could not find the function/i.test(error.message || ''))) throw new Error('no_function');      // SQL hali ishga tushirilmagan
  if (error) throw new Error((error.message || 'server_error').replace(/^.*?\b(bad_nick|short_pass|nick_taken|bad_login|not_logged_in|no_such_user|no_room|self_admin|self|blocked|too_many|forbidden|no_perm|bad_pass|bad_items|coin_limit)\b.*$/, '$1'));
  if (data && data.failed) throw new Error(data.message);
  return data;
}

// ---------- demo backend ----------
const DB = sandbox ? 'demo.sandbox' : 'demo.db';
const load = () => { try { return JSON.parse(localStorage.getItem(DB)) || {}; } catch { return {}; } };
const db = () => { const d = load(); return Object.assign({ users: {}, sessions: {}, rooms: {}, friends: {}, invites: [] }, d); };
const save = d => localStorage.setItem(DB, JSON.stringify(d));
const nickOf = (d, t) => d.sessions[t];
const rnd = (n, al) => Array.from({ length: n }, () => al[Math.floor(Math.random() * al.length)]).join('');
const hash = s => { let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return String(h); };
const need = (d, t) => { const n = nickOf(d, t); if (!n || !d.users[n] || G.blocked(d.users[n])) throw new Error('not_logged_in'); return n; };
const demo = {
  nick_available: ({ p_nick }) => !db().users[String(p_nick).toLowerCase().trim()],
  app_register({ p_nick, p_pass }) {
    const d = db(), n = String(p_nick).toLowerCase().trim();
    if (!/^[a-z0-9_]{3,20}$/.test(n)) throw new Error('bad_nick'); if ((p_pass || '').length < 4) throw new Error('short_pass'); if (d.users[n]) throw new Error('nick_taken');
    d.users[n] = { pass: hash(p_pass), seen: Date.now() }; const token = rnd(32, 'abcdef0123456789'); d.sessions[token] = n; const me = G.meOf(d, n); save(d); return { ...me, token };
  },
  app_login({ p_nick, p_pass }) {
    const d = db(), n = String(p_nick).toLowerCase().trim(); if (!d.users[n] || d.users[n].pass !== hash(p_pass)) throw new Error('bad_login'); if (G.blocked(d.users[n])) throw new Error('blocked');
    const token = rnd(32, 'abcdef0123456789'); d.sessions[token] = n; d.users[n].seen = Date.now(); const me = G.meOf(d, n); save(d); return { ...me, token };
  },
  app_me({ p_token }) { const d = db(), n = nickOf(d, p_token), u = n && d.users[n]; if (!u) return null; if (G.blocked(u)) return { nick: n, blocked: true, reason: u.reason, until: u.until }; u.seen = Date.now(); const me = G.meOf(d, n); save(d); return me; },
  app_logout({ p_token }) { const d = db(); delete d.sessions[p_token]; save(d); },
  room_create({ p_token, p_lab, p_title, p_state }) {
    const d = db(), n = need(d, p_token); if (['rooms', 'lab:' + p_lab].some(x => (d.users[n].deny || []).includes(x))) throw new Error('no_perm'); let c; do c = rnd(6, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); while (d.rooms[c]);
    d.rooms[c] = { code: c, lab: p_lab, owner: n, title: p_title, state: p_state }; save(d); return c;
  },
  room_get({ p_token, p_code }) { const d = db(); need(d, p_token); const r = d.rooms[String(p_code).toUpperCase().trim()]; return r || null; },
  room_save({ p_token, p_code, p_state }) { const d = db(), n = need(d, p_token); const r = d.rooms[String(p_code).toUpperCase().trim()]; if (!r) return; const c = (r.state && r.state._ctl) || {}; if (n === r.owner) r.state = p_state; else if (!c.locked && (c.open || (c.editors || []).includes(n))) r.state = { ...p_state, _ctl: c }; save(d); },
  friend_add({ p_token, p_nick }) { const d = db(), me = need(d, p_token), f = String(p_nick).toLowerCase().trim(); if (f === me) throw new Error('self'); if (!d.users[f]) throw new Error('no_such_user'); if ([me, f].some(x => (d.users[x].deny || []).includes('friends'))) throw new Error('no_perm'); (d.friends[me] = d.friends[me] || []); (d.friends[f] = d.friends[f] || []); if (!d.friends[me].includes(f)) d.friends[me].push(f); if (!d.friends[f].includes(me)) d.friends[f].push(me); save(d); },
  friend_remove({ p_token, p_nick }) { const d = db(), me = need(d, p_token), f = String(p_nick).toLowerCase().trim(); d.friends[me] = (d.friends[me] || []).filter(x => x !== f); d.friends[f] = (d.friends[f] || []).filter(x => x !== me); save(d); },
  friends_list({ p_token }) { const d = db(), me = need(d, p_token); return (d.friends[me] || []).slice().sort(); },
  invite_send({ p_token, p_to, p_code }) { const d = db(), me = need(d, p_token), t = String(p_to).toLowerCase().trim(), r = d.rooms[String(p_code).toUpperCase().trim()]; if (!r) throw new Error('no_room'); if (!d.users[t]) throw new Error('no_such_user'); d.invites.push({ to: t, from: me, room: r.code, lab: r.lab, seen: false }); save(d); },
  invites_poll({ p_token }) { const d = db(), me = need(d, p_token); const mine = d.invites.filter(i => i.to === me && !i.seen); mine.forEach(i => { i.seen = true; }); save(d); return mine.map(i => ({ from: i.from, room: i.room, lab: i.lab })); }
};
const G = gameDemo({ db, save, need, hash }); Object.assign(demo, G.F);

// ---------- Realtime kanal ----------
// join(name, { nick, onEvent(event, payload, from), onPresence(list) }) → { send(event, payload), track(meta), leave() }
export async function join(name, o) {
  if (!configured) return demoChannel(name, o);
  const c = await client();
  const ch = c.channel(name, { config: { broadcast: { self: false }, presence: { key: o.nick } } });
  ch.on('broadcast', { event: '*' }, m => o.onEvent && o.onEvent(m.event, m.payload, m.payload && m.payload._from));
  const sync = () => { const st = ch.presenceState(); o.onPresence && o.onPresence(Object.entries(st).map(([k, v]) => ({ nick: k, ...(v[0] || {}) }))); };
  ch.on('presence', { event: 'sync' }, sync);
  await new Promise((res, rej) => { const to = setTimeout(() => rej(new Error('realtime_timeout')), 12000); ch.subscribe(s => { if (s === 'SUBSCRIBED') { clearTimeout(to); res(); } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') { clearTimeout(to); rej(new Error('realtime_error')); } }); });
  await ch.track({ nick: o.nick, t: Date.now(), ...(o.meta || {}) });
  return { send: (event, payload) => ch.send({ type: 'broadcast', event, payload: { ...payload, _from: o.nick } }), track: meta => ch.track({ nick: o.nick, t: Date.now(), ...meta }), leave: () => c.removeChannel(ch) };
}
function demoChannel(name, o) {
  const bc = new BroadcastChannel('demo:' + name), id = rnd(8, 'abcdef0123456789'); let meta = o.meta || {}; const peers = new Map();
  const beat = () => bc.postMessage({ k: 'hb', id, nick: o.nick, meta });
  const emit = () => o.onPresence && o.onPresence([{ nick: o.nick, ...meta }, ...[...peers.values()].map(p => ({ nick: p.nick, ...p.meta }))]);
  bc.onmessage = e => {
    const m = e.data;
    if (m.k === 'hb') { const isNew = !peers.has(m.id); peers.set(m.id, { nick: m.nick, meta: m.meta, t: Date.now() }); if (isNew) { beat(); emit(); } else emit(); }
    else if (m.k === 'bye') { peers.delete(m.id); emit(); }
    else if (m.k === 'ev' && o.onEvent) o.onEvent(m.event, m.payload, m.payload && m.payload._from);
  };
  const iv = setInterval(() => { beat(); for (const [k, p] of peers) if (Date.now() - p.t > 6000) { peers.delete(k); emit(); } }, 2000);
  beat(); setTimeout(emit, 50);
  return Promise.resolve({ send: (event, payload) => bc.postMessage({ k: 'ev', event, payload: { ...payload, _from: o.nick } }), track: m => { meta = m; beat(); emit(); }, leave: () => { bc.postMessage({ k: 'bye', id }); clearInterval(iv); bc.close(); } });
}
