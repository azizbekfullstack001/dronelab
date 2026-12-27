// Jonli joylashuv: har bir foydalanuvchi laboratoriyadagi joyini serverga yuboradi, ro'yxatni faqat administrator o'qiy oladi (supabase/jonli_xarita.sql).
// Odatda 10 soniyada bir marta, administrator xaritani ochib turganda 1,2 soniyada bir marta yuboriladi; oradagi yo'l nuqtalari ham birga ketadi, shuning uchun odam devordan o'tib ketmaydi.
const SLOW = 10000, FAST = 1200, LATE = 2700, num = (v, a, b) => { v = +v; return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : 0; }, str = (s, n) => typeof s === 'string' ? s.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').slice(0, n) : '';
const at = p => [num(p[0], -40, 40), num(p[1], -5, 12), num(p[2], -40, 40), num(p[3], -20, 20)];
export const ACTS = { pc: 'Kompyuterda ishlayapti', carry: 'Qurilma olib ketyapti', cable: 'Kabel ulayapti', board: 'Doskada yozyapti', read: 'Doskani kuzatyapti', wall: "Devorga jihoz o'rnatyapti", rack: 'Jihozni sozlayapti', shop: "Do'konda tanlayapti", work: 'Ish bajaryapti', walk: 'Yuryapti', map: 'Xaritani ochgan', look: 'Turibdi', idle: 'Harakatsiz turibdi', away: "Boshqa oynaga o'tgan" };

// boshqa foydalanuvchidan kelgan ma'lumot: har bir maydon tekshirib olinadi
export function cleanRow(r) {
  if (!r || typeof r !== 'object' || !/^[a-z0-9_]{3,20}$/.test(r.nick) || !r.data || typeof r.data !== 'object') return null; const d = r.data, l = Array.isArray(d.l) ? d.l : null;
  return { nick: r.nick, name: str(r.name, 40), grp: str(r.grp, 30), role: ['admin', 'teacher'].includes(r.role) ? r.role : 'user', ago: num(r.ago, 0, 1e5), mins: Math.floor(num(r.mins, 0, 1e6)), n: num(d.n, 0, 1e12), p: at(Array.isArray(d.p) ? d.p : []), sit: num(d.s, 0, 1), act: Object.hasOwn(ACTS, d.a) ? d.a : 'look', what: str(d.w, 28), room: /^[A-Z0-9]{6}$/.test(d.c) ? d.c : '',
    les: l && /^L[A-Z0-9]{1,3}$/.test(l[0]) ? { id: l[0], k: Math.round(num(l[1], 0, 99)), n: Math.round(num(l[2], 0, 99)) } : null, tr: (Array.isArray(d.tr) ? d.tr : []).slice(-12).filter(Array.isArray).map(q => [num(q[0], 0, 20000), ...at(q.slice(1))]) };
}

// ctx: { lab, rpc, auth, state() → { p: [x, y, z, ry], s, a, w, l, c } }
export function createLive(ctx) {
  let watched = false, off = false, last = 0, n = Date.now() % 1e6, trail = [], busy = false, polling = 0, err = '', okAt = 0; const folk = new Map(), now = () => performance.now();
  async function ping() {
    if (off || busy || !ctx.auth.token) return; busy = true; last = now();
    try { const s = ctx.state(), t = now(); s.n = ++n; if (document.hidden) s.a = 'away'; if (watched) s.tr = trail.map(q => [Math.round(t - q[0]), ...q.slice(1)]); trail = []; watched = !!await ctx.rpc('live_ping', { p_token: ctx.auth.token, p_lab: ctx.lab, p_data: s }); } catch (e) { if (e.message === 'no_function') off = true; } finally { busy = false; }
  }
  const beat = setInterval(() => { if (off || !ctx.auth.token) return; if (watched) { trail.push([now(), ...ctx.state().p]); if (trail.length > 10) trail.shift(); } if (now() - last > (watched ? FAST : SLOW)) ping(); }, 200);
  addEventListener('pagehide', () => { if (!off && ctx.auth.token) ctx.rpc('live_ping', { p_token: ctx.auth.token, p_lab: ctx.lab, p_data: null }).catch(() => {}); });
  document.addEventListener('visibilitychange', () => ping());

  function take(rows) {
    const T = now(), seen = new Set(); for (const raw of Array.isArray(rows) ? rows.slice(0, 300) : []) {
      const r = cleanRow(raw); if (!r || ctx.auth.user && r.nick === ctx.auth.user.nick) continue; if (r.ago > 32 && r.act !== 'away') continue; seen.add(r.nick); let f = folk.get(r.nick); if (!f) folk.set(r.nick, f = { nick: r.nick, buf: [], n: -1 });
      if (r.n !== f.n) { const t0 = T - r.ago * 1000, B = f.buf, add = (t, p) => { if (!B.length || t > B[B.length - 1][0] + 20) B.push([t, ...p]); }; for (const q of r.tr) add(t0 - q[0], q.slice(1)); add(t0, r.p); while (B.length > 40) B.shift(); f.n = r.n; } f.rec = r;
    }
    for (const k of folk.keys()) if (!seen.has(k)) folk.delete(k);
  }
  async function poll() { if (!polling) return; const my = polling; try { take(await ctx.rpc('live_list', { p_token: ctx.auth.token, p_lab: ctx.lab })); err = ''; okAt = now(); } catch (e) { err = e.message === 'no_function' ? 'sql' : e.message === 'forbidden' ? 'forbidden' : 'net'; if (err !== 'net') { folk.clear(); if (my === polling) polling = 0; return; } } if (my === polling) setTimeout(() => my === polling && poll(), FAST); }
  // hozirgi (kechiktirilgan) joylar: yo'l nuqtalari orasida bir tekis siljiydi
  function people() {
    const t = now() - LATE; return [...folk.values()].map(f => { const B = f.buf; let i = B.length - 1; while (i > 0 && B[i][0] > t) i--; const a = B[i], b = B[i + 1]; let q = a.slice(1), sp = 0; if (b && t > a[0]) { const u = Math.min(1, (t - a[0]) / (b[0] - a[0])), dr = Math.atan2(Math.sin(b[4] - a[4]), Math.cos(b[4] - a[4])); q = [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u, a[4] + dr * u]; sp = Math.hypot(b[1] - a[1], b[3] - a[3]) / Math.max(0.05, (b[0] - a[0]) / 1000); }
      return { ...f.rec, x: q[0], y: q[1], z: q[2], ry: q[3], sp }; });
  }
  return { ping, people, take, watch(on) { if (on && !polling) { polling = now() + 1; poll(); } else if (!on) { polling = 0; folk.clear(); } }, stop() { clearInterval(beat); }, get watched() { return watched; }, get error() { return err; }, get loaded() { return okAt > 0; }, get off() { return off; } };
}
