// Demo rejim (server ulanmagan): tanga, reyting, profil va admin funksiyalarining localStorage dagi nusxasi.
// Qoidalar supabase/tanga_reyting_admin.sql bilan bir xil.
import { LABS, taskOf, levelOf, finishOf } from './tasks.js';

export function gameDemo({ db, save, need, hash }) {
  const err = m => { throw new Error(m); }, low = s => String(s || '').toLowerCase().trim();
  const day = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fix = (d, n) => { const u = d.users[n]; if (u && !u.role) Object.assign(u, { role: n === 'uzb' ? 'admin' : 'user', deny: [], mult: 1, created: Date.now(), ...u }); d.awards = d.awards || {}; d.log = d.log || []; if (u) d.awards[n] = d.awards[n] || []; return u; };
  const blocked = u => !!u.blocked && (!u.until || Date.parse(u.until) > Date.now());
  const coins = (d, n) => (d.awards[n] || []).reduce((a, x) => a + x.c, 0);
  const all = d => Object.keys(d.users).map(n => [n, fix(d, n)]);
  const meOf = (d, n) => { const u = fix(d, n); return { nick: n, role: u.role, coins: coins(d, n), deny: u.deny, mult: u.mult, badge: u.badge || null, name: u.name || null, hue: u.hue ?? null }; };
  const staff = (d, t, admin) => { const n = need(d, t), u = fix(d, n); if (u.role === 'admin' || (!admin && u.role === 'teacher')) return n; err('forbidden'); };
  const target = (d, n) => { const k = low(n), u = d.users[k]; if (!u) err('no_such_user'); fix(d, k); return [k, u]; };
  const log = (d, admin, nick, action, detail) => d.log.unshift({ at: Date.now(), admin, nick, action, detail: detail || null });
  const medals = (d, n) => { const s = new Set((d.awards[n] || []).map(x => x.l + '/' + x.t)); return Object.keys(LABS).filter(l => finishOf(l).every(t => s.has(l + '/' + t))); };
  const shown = u => !blocked(u) && !u.deny.includes('rating');
  const F = {
    app_set_pass({ p_token, p_old, p_new }) { const d = db(), n = need(d, p_token); if ((p_new || '').length < 4) err('short_pass'); if (d.users[n].pass !== hash(p_old || '')) err('bad_pass'); d.users[n].pass = hash(p_new); save(d); },
    profile_save({ p_token, p_name, p_grp, p_bio, p_hue }) { const d = db(), u = fix(d, need(d, p_token)); Object.assign(u, { name: (p_name || '').trim().slice(0, 40) || null, grp: (p_grp || '').trim().slice(0, 30) || null, bio: (p_bio || '').trim().slice(0, 160) || null, hue: ((p_hue % 360) + 360) % 360 }); save(d); },
    award({ p_token, p_items }) {
      const d = db(), n = need(d, p_token), u = fix(d, n), A = d.awards[n], before = coins(d, n), got = []; let game = false;
      const put = (lab, task, kind, c) => { if (A.some(x => x.l === lab && x.t === task)) return; A.push({ l: lab, t: task, c, at: Date.now() }); got.push({ lab, task, kind, coins: c }); };
      for (const i of p_items) { const t = taskOf(i.lab, i.task); if (!t || u.deny.includes('lab:' + i.lab) || (i.lab === 'game' && u.deny.includes('games'))) continue; if (t.kind === 'game') game = true; put(i.lab, i.task, t.kind, Math.round(t.coins * u.mult)); }
      if (game) put('bonus', 'kun-' + day(Date.now()), 'daily', Math.round(10 * u.mult));
      save(d); return { got, before, coins: coins(d, n), limited: false };
    },
    rating({ p_token, p_lab, p_days, p_limit = 100 }) {
      const d = db(), me = need(d, p_token), from = p_days ? Date.now() - p_days * 864e5 : 0, R = [];
      for (const [n, u] of all(d)) { if (!shown(u)) continue; const a = d.awards[n].filter(x => (!p_lab || x.l === p_lab) && x.at > from), c = a.reduce((s, x) => s + x.c, 0); if (c <= 0) continue; const main = a.filter(x => { const t = taskOf(x.l, x.t); return t && t.kind !== 'step'; }), last = main[main.length - 1]; R.push({ nick: n, coins: c, done: main.length, level: levelOf(coins(d, n)), name: u.name || null, grp: u.grp || null, badge: u.badge || null, hue: u.hue ?? null, role: u.role, medals: medals(d, n), last: last ? { lab: last.l, task: last.t } : null }); }
      R.sort((a, b) => b.coins - a.coins); R.forEach((r, i) => { r.pos = i && R[i - 1].coins === r.coins ? R[i - 1].pos : i + 1; }); return { rows: R.slice(0, p_limit), me: R.find(r => r.nick === me) || null, total: R.length };
    },
    lab_board({ p_token, p_lab }) { const d = db(); need(d, p_token); const U = all(d).filter(([, u]) => shown(u)); return LABS[p_lab].tasks.filter(t => t.kind !== 'step').map(t => { const who = U.flatMap(([n, u]) => d.awards[n].filter(x => x.l === p_lab && x.t === t.id).map(x => ({ nick: n, hue: u.hue ?? null, at: new Date(x.at).toISOString() }))).sort((a, b) => a.at < b.at ? -1 : 1); return { task: t.id, n: who.length, who: who.slice(0, 40) }; }); },
    profile_get({ p_token, p_nick }) {
      const d = db(), me = need(d, p_token), [n, u] = target(d, p_nick || me), A = d.awards[n], c = coins(d, n), labs = {}, days = {}; for (const x of A) { labs[x.l] = (labs[x.l] || 0) + x.c; const k = day(x.at); days[k] = (days[k] || 0) + x.c; }
      return { nick: n, role: u.role, name: u.name || null, grp: u.grp || null, bio: u.bio || null, hue: u.hue ?? null, badge: u.badge || null, mult: u.mult, medals: medals(d, n), created: new Date(u.created).toISOString(), coins: c, level: levelOf(c), pos: 1 + all(d).filter(([k, v]) => shown(v) && coins(d, k) > c).length, users: Object.keys(d.users).length, labs, days, tasks: A.filter(x => x.l !== 'bonus').map(x => x.l + '/' + x.t), recent: A.slice(-15).reverse().map(x => ({ lab: x.l, task: x.t, coins: x.c, at: new Date(x.at).toISOString() })) };
    },
    admin_stats({ p_token }) {
      const d = db(); staff(d, p_token); const U = all(d), now = Date.now(), days = [], labs = {}; for (let i = 13; i >= 0; i--) { const k = day(now - i * 864e5); let c = 0, s = new Set(); for (const [n] of U) for (const x of d.awards[n]) if (day(x.at) === k) { c += x.c; s.add(n); } days.push({ d: k, coins: c, users: s.size }); }
      for (const [n] of U) for (const x of d.awards[n]) if (x.l !== 'bonus') { const L = labs[x.l] = labs[x.l] || { lab: x.l, coins: 0, s: new Set() }; L.coins += x.c; L.s.add(n); }
      return { users: U.length, online: U.filter(([, u]) => u.seen > now - 18e4).length, today: U.filter(([, u]) => u.seen > now - 864e5).length, new7: U.filter(([, u]) => u.created > now - 7 * 864e5).length, blocked: U.filter(([, u]) => blocked(u)).length, coins: U.reduce((a, [n]) => a + coins(d, n), 0), rooms: Object.keys(d.rooms).length, days, labs: Object.values(labs).map(l => ({ lab: l.lab, coins: l.coins, users: l.s.size })).sort((a, b) => b.coins - a.coins) };
    },
    admin_users({ p_token, p_q, p_filter = 'all', p_sort = 'seen', p_limit = 50, p_offset = 0 }) {
      const d = db(); staff(d, p_token); const q = low(p_q), iso = t => t ? new Date(t).toISOString() : null;
      let R = all(d).filter(([n, u]) => (n + '\n' + low(u.name) + '\n' + low(u.grp)).includes(q) && ({ blocked: () => blocked(u), staff: () => u.role !== 'user', online: () => u.seen > Date.now() - 18e4, perk: () => u.mult > 1 || !!u.badge, limited: () => u.deny.length > 0 }[p_filter] || (() => true))())
        .map(([n, u]) => { const c = coins(d, n); return { nick: n, name: u.name || null, grp: u.grp || null, role: u.role, coins: c, level: levelOf(c), blocked: blocked(u), until: u.until || null, reason: u.reason || null, deny: u.deny, mult: u.mult, badge: u.badge || null, hue: u.hue ?? null, seen: iso(u.seen), created: iso(u.created) }; });
      const by = { coins: (a, b) => b.coins - a.coins, nick: (a, b) => a.nick < b.nick ? -1 : 1, new: (a, b) => a.created < b.created ? 1 : -1, seen: (a, b) => (a.seen || '') < (b.seen || '') ? 1 : -1 }; R.sort(by[p_sort] || by.seen); return { total: R.length, rows: R.slice(p_offset, p_offset + p_limit) };
    },
    admin_set({ p_token, p_nick, p_patch: p }) {
      const d = db(), me = staff(d, p_token), adm = d.users[me].role === 'admin', [n, u] = target(d, p_nick); if (!adm && (u.role !== 'user' || 'role' in p || 'mult' in p)) err('forbidden'); if (n === me && (p.blocked || ('role' in p && p.role !== 'admin' && u.role === 'admin'))) err('self_admin');
      if ('blocked' in p) { u.blocked = !!p.blocked; u.until = p.until || null; u.reason = p.reason || null; log(d, me, n, p.blocked ? 'block' : 'unblock', [p.reason, p.until].filter(Boolean).join(' ')); } if ('role' in p && p.role !== u.role) { log(d, me, n, 'role', u.role + ' > ' + p.role); u.role = p.role; } if ('deny' in p) { u.deny = [...p.deny]; log(d, me, n, 'deny', p.deny.join(', ')); }
      if ('mult' in p && +p.mult !== u.mult) { u.mult = Math.min(3, Math.max(1, +p.mult)); log(d, me, n, 'mult', 'x' + u.mult); } if ('badge' in p && (p.badge || '') !== (u.badge || '')) { u.badge = (p.badge || '').trim().slice(0, 24) || null; log(d, me, n, 'badge', u.badge); } save(d);
    },
    admin_coins({ p_token, p_nick, p_coins, p_note }) { const d = db(), me = staff(d, p_token), [n] = target(d, p_nick); if (d.users[me].role !== 'admin' && (Math.abs(p_coins) > 100 || n === me)) err('coin_limit'); const c = coins(d, n), k = Math.max(-c, Math.min(p_coins, 10000)); if (k) { d.awards[n].push({ l: 'bonus', t: 'adm-' + Math.random().toString(36).slice(2, 10), c: k, at: Date.now() }); log(d, me, n, 'coins', [(k > 0 ? '+' : '') + k, p_note].filter(Boolean).join(' ')); } save(d); return { coins: c + k }; },
    admin_reset({ p_token, p_nick, p_lab }) { const d = db(), me = staff(d, p_token, true), [n] = target(d, p_nick); d.awards[n] = p_lab ? d.awards[n].filter(x => x.l !== p_lab) : []; log(d, me, n, 'reset', p_lab || 'all'); save(d); },
    admin_set_pass({ p_token, p_nick, p_pass }) { const d = db(), me = staff(d, p_token, true), [n, u] = target(d, p_nick); if ((p_pass || '').length < 4) err('short_pass'); u.pass = hash(p_pass); for (const t in d.sessions) if (d.sessions[t] === n && t !== p_token) delete d.sessions[t]; log(d, me, n, 'password'); save(d); },
    admin_logout({ p_token, p_nick }) { const d = db(), me = staff(d, p_token, true), [n] = target(d, p_nick); for (const t in d.sessions) if (d.sessions[t] === n && t !== p_token) delete d.sessions[t]; log(d, me, n, 'logout'); save(d); },
    admin_delete({ p_token, p_nick }) { const d = db(), me = staff(d, p_token, true), [n] = target(d, p_nick); if (n === me) err('self_admin'); delete d.users[n]; delete d.awards[n]; for (const t in d.sessions) if (d.sessions[t] === n) delete d.sessions[t]; log(d, me, n, 'delete'); save(d); },
    admin_journal({ p_token, p_nick, p_limit = 100 }) { const d = db(); staff(d, p_token); return (d.log || []).filter(x => !p_nick || x.nick === low(p_nick)).slice(0, p_limit).map(x => ({ ...x, at: new Date(x.at).toISOString() })); },
  };
  // jonli xarita (supabase/jonli_xarita.sql ning nusxasi): alohida kalitda, asosiy bazaga tegmaydi
  const LK = 'demo.live', lget = () => { try { return JSON.parse(localStorage.getItem(LK)) || { pos: {}, watch: 0 }; } catch { return { pos: {}, watch: 0 }; } }, lset = o => localStorage.setItem(LK, JSON.stringify(o));
  F.live_ping = ({ p_token, p_lab, p_data }) => { const n = need(db(), p_token), o = lget(), now = Date.now(), was = o.pos[n]; if (p_lab !== 'oxu' || JSON.stringify(p_data).length > 2000) err('bad_items'); if (!p_data) { delete o.pos[n]; lset(o); return false; } o.pos[n] = { since: was && now - was.at < 12e4 ? was.since : now, at: now, data: p_data }; lset(o); return o.watch > now; };
  F.live_list = ({ p_token, p_lab }) => { const d = db(); staff(d, p_token, true); if (p_lab !== 'oxu') err('bad_items'); const o = lget(), now = Date.now(); o.watch = now + 2e4; for (const k in o.pos) if (!d.users[k] || now - o.pos[k].at > 6e5) delete o.pos[k]; lset(o); return Object.entries(o.pos).filter(([, v]) => now - v.at < 9e4).map(([n, v]) => ({ nick: n, name: d.users[n].name || null, grp: d.users[n].grp || null, role: fix(d, n).role, ago: (now - v.at) / 1000, mins: Math.floor((now - v.since) / 6e4), data: v.data })); };
  return { F, fix, blocked, meOf };
}
