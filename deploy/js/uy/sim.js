// Aqlli uyning miyasi: o'rnatish, ulash, boshqarish, iqlim, elektr, voqealar va avtomatika. 3D va oynasiz — node da ham sinaladi.
import { wireOf } from './guide.js';
import { KINDS, SLOTS, slotOf, STAGES, RULES, TESTS, ROOMS, T, N, tri } from './data.js';
const cp = o => JSON.parse(JSON.stringify(o)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DUSK = 0.12;
export const sunAt = m => { const h = m / 60; return clamp(Math.sin((h - 6) / 13 * Math.PI) * (h > 6 && h < 19 ? 1 : 0), 0, 1); };
export class Home {
  constructor(saved) {
    this.on = new Set(); this.hold = {}; this.alarm = null; this.grid = true; this.t = 0; this.pw = { use: 0, solar: 0, wind: 0, bat: 0, grid: 0 }; this.ev = null; this.wasDark = null; this.hallT = 0; this.motion = false; this.lastH = -1;
    this.st = { v: 1, inst: {}, inv: [], spent: 0, rules: {}, own: [], tests: {}, m: 18 * 60 + 20, speed: 2, real: false, winter: false, armed: false, temps: Object.fromEntries(ROOMS.map(r => [r.id, 24])), hum: 38, soc: 40, kwh: Array(24).fill(0), gen: Array(24).fill(0), log: [], car: 42, bin: 35, scene: '', wired: {}, code: '', codeOn: false, fin: 0 };
    if (saved && saved.v === 1) { const s = saved; for (const k of Object.keys(this.st)) if (s[k] !== undefined && typeof s[k] === typeof this.st[k]) this.st[k] = cp(s[k]); for (const id of Object.keys(this.st.inst)) if (!slotOf(id)) delete this.st.inst[id]; this.st.inv = this.st.inv.filter(k => KINDS[k]); }
  }
  emit(t, d) { for (const f of this.on) f(t, d); }
  listen(f) { this.on.add(f); return () => this.on.delete(f); }
  toJSON() { return this.st; }
  // ---- xarid va o'rnatish ----
  has(id) { const q = this.st.inst[id]; return !!q && q.p === 1; }          // o'rnatilgan va telefonga ulangan
  put(id) { return !!this.st.inst[id]; }                                     // devorda turibdi (ulanmagan bo'lishi mumkin)
  buy(k, n = 1) { if (!KINDS[k]) return false; for (let i = 0; i < n; i++) this.st.inv.push(k); this.st.spent += KINDS[k].p * n; this.emit('inv'); return true; }
  left(k) { return SLOTS.filter(s => s.k === k && !this.put(s.id)).length - this.st.inv.filter(x => x === k).length; }      // yana nechta kerak
  install(id) { const s = slotOf(id), i = this.st.inv.indexOf(s.k); if (this.put(id) || i < 0) return false; this.st.inv.splice(i, 1); this.st.inst[id] = { ...cp(KINDS[s.k].s), p: 0, w: this.st.wired[s.k] ? 1 : 0 }; this.emit('inst', id); this.emit('inv'); return true; }
  remove(id) { const s = slotOf(id); if (!this.put(id)) return false; delete this.st.inst[id]; this.st.inv.push(s.k); this.emit('inst', id); this.emit('inv'); return true; }
  // kabel: har bir turdagi qurilmani talaba birinchi marta o'zi ulaydi, keyingilari shu bilim bilan o'zi ulanadi
  wired(id) { const q = this.st.inst[id]; return !!q && (q.w === 1 || q.p === 1 || !wireOf(slotOf(id).k)); }
  wire(id) { const q = this.st.inst[id]; if (!q) return false; q.w = 1; this.st.wired[slotOf(id).k] = 1; this.emit('wire', id); return true; }
  canPair(id) { const k = slotOf(id).k; if (!this.wired(id)) return T('Avval kabelini ulang', 'Connect its cable first', 'Сначала подключите кабель'); if (k === 'router') return ''; if (!this.has('router')) return T("Avval routerni o'rnating va ulang", 'Install and connect the router first', 'Сначала установите и подключите роутер'); if (k === 'hub' || k === 'ups') return ''; return this.has('hub') ? '' : T("Avval aqlli uy markazini ulang", 'Connect the smart home hub first', 'Сначала подключите центр умного дома'); }
  pair(id) { const q = this.st.inst[id]; if (!q || q.p) return false; if (this.canPair(id)) return false; q.p = 1; this.emit('pair', id); return true; }
  waiting() { return SLOTS.filter(s => this.put(s.id) && !this.has(s.id)); }
  // ---- quvvat ----
  powered(id) { const q = this.st.inst[id]; if (!q) return false; const K = KINDS[slotOf(id).k]; if (this.grid) return true; if (this.has('battery') && this.st.soc > 2) return true; if (K.bat) return K.g !== 'hub' || this.has('ups'); return false; }
  online() { return this.has('router') && this.has('hub') && this.powered('router') && this.powered('hub'); }
  live(id) { return this.has(id) && this.powered(id); }
  s(id) { return this.st.inst[id] || {}; }
  // ---- boshqarish ----
  set(id, p, by) { if (slotOf(id).k === 'street' && 'on' in p && !('auto' in p) && ['phone', 'hand', 'code'].includes(by)) p = { ...p, auto: false }; const q = this.st.inst[id]; if (!q || !q.p) return false; if (by !== 'hand' && by !== 'self' && !this.online()) { this.emit('offline'); return false; } if (!this.powered(id) && by !== 'self') { this.emit('nopower', id); return false; } let ch = false; for (const [k, v] of Object.entries(p)) if (q[k] !== v) { q[k] = v; ch = true; } if (ch) this.emit('set', { id, p, by }); return ch; }
  all(kinds, p) { let n = 0; for (const s of SLOTS) if (kinds.includes(s.k) && this.has(s.id) && this.set(s.id, p, 'scene')) n++; return n; }
  scene(id) {
    if (!this.online()) { this.emit('offline'); return false; } const L = ['light', 'lamp', 'led', 'yard'];
    if (id === 'leave') { this.all(L, { on: false }); this.all(['tv', 'speaker', 'coffee', 'ac', 'humidifier'], { on: false }); this.all(['fan'], { speed: 0 }); this.all(['window', 'garage'], { open: false }); this.all(['lock'], { locked: true }); this.all(['vacuum'], { on: true }); this.arm(true); }
    if (id === 'back') { this.arm(false); this.all(['lock'], { locked: false }); for (const r of ['hall', 'living', 'kitchen']) this.set('l-' + r, { on: true, lvl: 90, warm: 1 }, 'scene'); this.all(['curtain'], { v: this.dark() ? 100 : 0 }); this.all(['vacuum'], { on: false }); this.all(['speaker'], { on: true }); }
    if (id === 'movie') { this.set('l-living', { on: true, lvl: 10, warm: 0 }, 'scene'); this.set('c-living', { v: 100 }, 'scene'); this.all(['tv'], { on: true }); this.all(['led'], { on: true, col: 4 }); this.all(['vacuum'], { on: false }); this.all(['speaker'], { on: true, vol: 6 }); }
    if (id === 'night') { this.all(['light', 'led', 'yard'], { on: false }); this.all(['tv', 'speaker', 'coffee'], { on: false }); this.all(['lamp'], { on: true }); this.all(['curtain'], { v: 100 }); this.all(['lock'], { locked: true }); this.all(['garage'], { open: false }); }
    if (id === 'morning') { this.all(['curtain'], { v: 0 }); this.all(['coffee', 'speaker'], { on: true }); this.all(['lamp'], { on: false }); this.set('l-kitchen', { on: true, lvl: 80, warm: 2 }, 'scene'); this.set('l-bath', { on: true, lvl: 80, warm: 2 }, 'scene'); this.all(['window'], { open: true }); this.all(['sprinkler'], { on: true }); }
    if (id === 'party') { this.set('l-living', { on: true, lvl: 60, warm: 0 }, 'scene'); this.all(['led', 'yard'], { on: true, col: 5 }); this.all(['speaker'], { on: true, vol: 9 }); this.all(['tv'], { on: true }); }
    this.st.scene = id; this.emit('scene', id); return true;
  }
  arm(v) { if (this.st.armed === v) return; this.st.armed = v; this.emit('arm', v); }
  // ---- qoidalar ----
  lacks(need) { return need.filter(id => !this.has(id)); }
  rule(id, v) { const r = RULES.find(x => x.id === id); if (!r || (v && this.lacks(r.need).length)) return false; if (v) this.st.rules[id] = 1; else delete this.st.rules[id]; this.emit('rule', id); return true; }
  r(id) { return !!this.st.rules[id] && !this.lacks(RULES.find(x => x.id === id).need).length; }
  addOwn(tr, id, on) { if (!slotOf(id) || !this.has(id)) return false; this.st.own.push({ tr, id, on: !!on }); if (this.st.own.length > 12) this.st.own.shift(); this.emit('rule'); return true; }
  act(id, v) { const k = slotOf(id).k, q = this.s(id); const p = 'on' in q ? { on: v } : 'v' in q ? { v: v ? 0 : 100 } : 'open' in q ? { open: v } : 'locked' in q ? { locked: v } : 'speed' in q ? { speed: v ? 1 : 0 } : null; return p && k ? this.set(id, p, 'rule') : false; }
  fire(tr) { if (!this.online()) return; for (const o of this.st.own) if (o.tr === tr) this.act(o.id, o.on); }
  log(i, t, c = '') { this.st.log.unshift({ i, t: tri(t), c, m: Math.round(this.st.m) }); this.st.log.length = Math.min(this.st.log.length, 40); this.emit('log', { i, t, c }); }
  // ---- voqealar ----
  test(id) {
    if (this.ev) return false; const d = TESTS.find(x => x.id === id); if (!d) return false; this.ev = { id, t: 0, lvl: 0, seen: false, fixed: false }; this.emit('event', this.ev); if (id === 'outage') { this.grid = false; if (this.has('battery') && this.st.soc < 25) this.st.soc = 60; this.log('bolt', T("Shahar elektri o'chdi", 'The city power is out', 'Городское электричество отключилось'), 'bad'); }
    for (const [t, v] of [['fire', 'gas'], ['leak', 'valve']]) if (id === t && this.has(v) && !this.s(v).open) this.set(v, { open: true }, 'self');          // jo'mrak yopiq qolgan bo'lsa sinov boshlanmay qolardi
    if (id === 'thief') { this.st.armed = true; } return true;
  }
  endEvent(ok) { const e = this.ev; if (!e) return; this.ev = null; if (e.id === 'outage') this.grid = true; this.all(['siren', 'spr'], { on: false }); if (ok && !this.st.tests[e.id]) this.st.tests[e.id] = 1; this.emit('eventEnd', { id: e.id, ok }); }
  runEvent(dt) {
    const e = this.ev; if (!e) return; e.t += dt; const seen = (id, t) => { if (!e.seen && this.live(id)) { e.seen = true; this.log(t[0], t[1], 'bad'); this.emit('alert', { id: e.id, t: t[1] }); } };
    if (e.id === 'fire') { const wet = this.live('spr') && this.s('spr').on, shut = this.has('gas') && !this.s('gas').open; e.lvl = clamp(e.lvl + dt * (shut || wet ? -0.22 : 0.14), 0, 1); if (e.lvl > 0.35) { seen('smoke', ['warn', T('Oshxonada tutun!', 'Smoke in the kitchen!', 'Дым на кухне!')]); if (e.seen && this.r('r5') && !e.did) { e.did = 1; this.set('gas', { open: false }, 'self'); this.set('siren', { on: true }, 'self'); this.set('lock', { locked: false }, 'self'); this.set('spr', { on: true }, 'self'); this.log('shield', T("Uy o'zi himoyalandi: gaz yopildi, eshik ochildi", 'The house protected itself: gas shut, door unlocked', 'Дом защитился сам: газ закрыт, дверь открыта'), 'ok'); this.fire('smoke'); } } if (e.t > 4 && e.lvl <= 0) this.endEvent(true); else if (e.t > 45) this.endEvent(false); }
    if (e.id === 'leak') { const shut = this.has('valve') && !this.s('valve').open; e.lvl = clamp(e.lvl + dt * (shut ? -0.2 : 0.12), 0, 1); if (e.lvl > 0.3) { seen('leak', ['wave', T('Hammomda suv oqyapti!', 'Water is leaking in the bathroom!', 'В ванной течёт вода!')]); if (e.seen && this.r('r6') && !e.did) { e.did = 1; this.set('valve', { open: false }, 'self'); this.log('shield', T("Suv jo'mragi o'zi yopildi", 'The water valve closed by itself', 'Водяной клапан закрылся сам'), 'ok'); } } if (e.t > 4 && e.lvl <= 0) this.endEvent(true); else if (e.t > 45) this.endEvent(false); }
    if (e.id === 'thief') { e.lvl = clamp(e.t / 9, 0, 1); if (e.t > 2.5) { seen('cam', ['shield', T('Hovlida begona odam!', 'A stranger in the yard!', 'Во дворе чужой!')]); if (e.seen && this.r('r9') && !e.did) { e.did = 1; this.set('siren', { on: true }, 'self'); this.set('yard', { on: true }, 'self'); this.set('lock', { locked: true }, 'self'); this.log('shield', T("Sirena chalindi, hovli yoritildi, eshik qulflandi", 'Siren on, yard lit, door locked', 'Сирена, свет во дворе, дверь заперта'), 'ok'); } } if (e.seen && this.live('siren') && this.s('siren').on) { e.scared = (e.scared || 0) + dt; if (e.scared > 5) this.endEvent(true); } else if (e.t > 40) this.endEvent(false); }
    if (e.id === 'outage') { if (!e.seen && e.t > 1.5) { e.seen = true; const ok = this.has('battery') && this.st.soc > 2; this.log('bolt', ok ? T("Uy akkumulyatorga o'tdi", 'The house switched to its battery', 'Дом перешёл на аккумулятор') : T("Uy qorong'i: akkumulyator yo'q", 'The house is dark: no battery', 'В доме темно: нет аккумулятора'), ok ? 'ok' : 'bad'); this.emit('alert', { id: e.id, t: T("Elektr o'chdi", 'Power is out', 'Нет света') }); } if (e.t > 16) this.endEvent(this.has('battery') && this.has('ups')); }
  }
  goTime(m) { this.goal = (m + 1440) % 1440; this.st.real = false; }
  phase() { const h = this.st.m / 60; return h < 5 || h >= 20.5 ? 'night' : h < 9 ? 'dawn' : h < 17 ? 'day' : 'dusk'; }
  dark() { return sunAt(this.st.m) < DUSK; }
  outT() { const h = this.st.m / 60, c = Math.cos((h - 15) / 24 * 2 * Math.PI); return this.st.winter ? -2 + 5 * c : 29 + 7 * c; }
  wind() { const m = this.st.m / 60; return clamp(0.45 + 0.3 * Math.sin(m * 1.7) + 0.2 * Math.sin(m * 4.1 + 1), 0.05, 1); }
  // dt — haqiqiy soniya; ctx: { room } — odam turgan joy
  step(dt, ctx = {}) {
    const S = this.st; this.t += dt; let dm = dt * S.speed;
    // vaqt: tanlangan paytgacha tez aylanadi, haqiqiy soat bilan yuradi yoki o'zi aylanadi (tun kunduzdan tezroq o'tadi)
    if (this.goal != null) { const left = (this.goal - S.m + 1440) % 1440, go = Math.min(left, dt * Math.max(120, left * 1.6)); dm = go; if (left - go < 0.5) { dm = left; this.goal = null; } } else if (S.real) { const d = new Date(), n = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; dm = 0; S.m = n; dm = dt / 60; } else if (S.speed > 0 && S.speed < 5 && (S.m > 1290 || S.m < 330)) dm *= 2;
    const dh = dm / 60; S.m = (S.m + dm) % 1440; const sun = sunAt(S.m), h = Math.floor(S.m / 60), out = this.outT();
    // iqlim
    const boil = this.live('boiler') && this.s('boiler').on && !(this.has('gas') && !this.s('gas').open); for (const r of ROOMS) { let q = S.temps[r.id] ?? 24, tau = r.id === 'garage' ? 3 : 7; if (r.id === 'kids' && this.has('window') && this.s('window').open) tau = 1.6; q += (out + (sun > 0.3 ? 1.5 * r.sun : 0) - q) * (1 - Math.exp(-dh / tau)); if (boil && q < this.s('boiler').t) q += Math.min(this.s('boiler').t - q, dh * 9); const ac = { living: 'ac-living', bed: 'ac-bed' }[r.id]; if (ac && this.live(ac) && this.s(ac).on && q > this.s(ac).t) q -= Math.min(q - this.s(ac).t, dh * 14); S.temps[r.id] = +q.toFixed(3); }
    S.hum = clamp(S.hum + ((this.live('humidifier') && this.s('humidifier').on ? 55 : S.winter ? 28 : 40) - S.hum) * (1 - Math.exp(-dh / 2)), 15, 80);
    // elektr
    let use = 90; this.by = {}; for (const s of SLOTS) { if (!this.has(s.id) || s.room === 'city') continue; const K = KINDS[s.k], q = this.s(s.id); let w = K.w; if (!w || !this.powered(s.id)) continue; if ('on' in q && !q.on || q.speed === 0 || ('v' in q || 'open' in q)) w = 0; if (s.k === 'light') w *= (q.lvl || 100) / 100; if (s.k === 'fan') w *= q.speed; if (s.k === 'ac' && q.on && S.temps[s.room] <= q.t + 0.15) w *= 0.25; if (s.k === 'ev' && S.car >= 100) w = 0; if (w) this.by[s.id] = Math.round(w); use += w; }
    const solar = this.has('solar') ? 5000 * sun * (S.winter ? 0.55 : 0.95) : 0, wnd = this.has('wind') ? 1200 * this.wind() : 0; let net = solar + wnd - use, bat = 0; if (this.has('battery')) { const cap = 10000; if (net > 0 && S.soc < 100) { bat = Math.min(net, 4000); S.soc = Math.min(100, S.soc + bat * dh / cap * 100); } else if (net < 0 && S.soc > 5 && (!this.grid || this.dark())) { bat = Math.max(net, -5000); S.soc = Math.max(0, S.soc + bat * dh / cap * 100); } } this.pw = { use, solar, wind: wnd, bat, grid: this.grid ? bat - net : 0 };
    if (h !== this.lastH) { if (this.lastH >= 0) { S.kwh[h] = 0; S.gen[h] = 0; if (h === 7) this.fire('h7'); if (h === 22) this.fire('h22'); } this.lastH = h; } S.kwh[h] += use * dh / 1000; S.gen[h] += (solar + wnd) * dh / 1000; if (this.live('ev') && this.s('ev').on) S.car = Math.min(100, S.car + dh * 9); S.bin = Math.min(100, S.bin + dh * 1.6); if (S.bin >= 100 && this.has('bin')) { S.bin = 4; this.log('trash', T("Chiqindi idishi to'ldi, mashina kelib olib ketdi", 'The bin was full, the truck has emptied it', 'Урна заполнилась, её вывезли'), 'ok'); }
    if (this.live('traffic') && this.s('traffic').on) { const c = this.t % 16; this.s('traffic').col = h >= 23 || h < 6 ? this.t % 1.2 < 0.6 ? 1 : 3 : c < 7 ? 2 : c < 8.5 ? 1 : c < 14.5 ? 0 : 1; }          // tunda sariq miltillaydi
    { const nt = this.dark(); let n = 0; for (const s of SLOTS) if (s.k === 'street' && this.live(s.id)) { const q = this.s(s.id); if (q.auto === undefined) q.auto = true; if (q.auto && q.on !== nt && this.set(s.id, { on: nt }, 'self')) n++; } if (n) this.log(nt ? 'moon' : 'sun', nt ? T("Shahar: qorong'i tushdi, ko'cha chiroqlari o'zi yondi", 'City: it got dark, street lamps came on', 'Город: стемнело, фонари включились сами') : T("Shahar: tong otdi, ko'cha chiroqlari o'chdi", 'City: sunrise, street lamps are off', 'Город: рассвело, фонари погасли')); }
    // qoidalar
    const dk = this.dark(), on = this.online(), move = ctx.room === 'hall' && ctx.moving; if (this.live('motion')) { this.motion = move; if (move && on) { if (!this.hallT) this.fire('move'); if (this.r('r1') && (dk || sun < 0.4) && !this.s('l-hall').on) { this.set('l-hall', { on: true }, 'rule'); this.auto = 1; } this.hallT = 12; } } if (this.hallT > 0 && !move) { this.hallT = Math.max(0, this.hallT - dt); if (!this.hallT && this.auto && this.r('r1')) { this.auto = 0; this.set('l-hall', { on: false }, 'rule'); } }
    if (this.wasDark !== null && dk !== this.wasDark && on) { this.fire(dk ? 'dark' : 'light'); if (this.r('r2')) { this.all(['yard'], { on: dk }); if (dk) this.all(['curtain'], { v: 100 }); this.log('clock', dk ? T("Qorong'i tushdi: chiroqlar yondi, pardalar yopildi", 'It got dark: lights on, curtains closed', 'Стемнело: свет включён, шторы закрыты') : T("Tong otdi: ko'cha chiroqlari o'chdi", 'Sunrise: street lights off', 'Рассвет: уличный свет выключен')); } } this.wasDark = dk;
    if (on && this.has('temp')) { const q = S.temps.living, a = this.s('ac-living'); if (this.r('r3') && q > 26 && !a.on) { this.set('ac-living', { on: true, t: 23 }, 'rule'); this.log('gauge', T('Issiq: konditsioner yoqildi', 'Hot: the air conditioner is on', 'Жарко: кондиционер включён')); this.cool = 1; } if (this.r('r3') && this.cool && q < 23.2 && a.on) { this.cool = 0; this.set('ac-living', { on: false }, 'rule'); } if (this.r('r4') && q < 20 && !this.s('boiler').on) { this.set('boiler', { on: true, t: 22 }, 'rule'); this.log('home', T('Sovuq: qozon yoqildi', 'Cold: the boiler is on', 'Холодно: котёл включён')); this.heat = 1; } if (this.r('r4') && this.heat && q > 21.8 && this.s('boiler').on) { this.heat = 0; this.set('boiler', { on: false }, 'rule'); } const z = q > 26 ? 'hot' : q < 20 ? 'cold' : ''; if (z !== this.zone) { if (this.zone !== undefined && z) this.fire(z); this.zone = z; } }
    if (on && this.r('r8')) { const spare = solar + wnd - use + (this.s('ev').on ? 3600 : 0); if (spare > 1500 && !this.s('ev').on && S.car < 100) { this.set('ev', { on: true }, 'rule'); this.log('bolt', T("Quyosh kuchli: elektromobil quvvatlanyapti", 'Plenty of sun: the car is charging', 'Солнечно: электромобиль заряжается')); } else if ((spare < 800 || S.car >= 100) && this.s('ev').on) this.set('ev', { on: false }, 'rule'); }
    if (ctx.room) { const inn = !['yard', 'city', 'roof'].includes(ctx.room); if (this.inside && !inn && ctx.room !== 'roof' && on && this.r('r7')) { this.scene('leave'); this.log('door', T("Uydan chiqdingiz: hammasi o'chdi, eshik qulflandi", 'You left: everything is off, the door is locked', 'Вы ушли: всё выключено, дверь заперта')); } this.inside = inn; }
    this.runEvent(dt);
  }
  // ---- natija ----
  score() { const a = SLOTS.filter(s => this.has(s.id)).length, b = RULES.filter(r => this.st.rules[r.id]).length, c = TESTS.filter(t => this.st.tests[t.id]).length, tot = SLOTS.length + RULES.length + TESTS.length * 2; return { dev: a, rules: b, tests: c, pct: Math.floor((a + b + c * 2) / tot * 100) }; }
  stage(g) { return { n: g.s.length, k: g.s.filter(id => this.has(id)).length }; }
  // navbatdagi ish: { slot, do: 'buy' | 'install' | 'pair' } yoki { rule } yoki { test } yoki null
  next() { const u = this.waiting().find(s => !this.wired(s.id)); if (u) return { slot: u, do: 'wire' }; const w = this.waiting().find(s => !this.canPair(s.id)); if (w) return { slot: w, do: 'pair' }; for (const g of STAGES) for (const id of g.s) if (!this.put(id)) { const s = slotOf(id); return { slot: s, stage: g, do: this.st.inv.includes(s.k) ? 'install' : 'buy' }; } const r = RULES.find(x => !this.st.rules[x.id]); if (r) return { rule: r, do: 'rule' }; const t = TESTS.find(x => !this.st.tests[x.id]); return t ? { test: t, do: 'test' } : null; }
  name(id) { const s = slotOf(id), same = SLOTS.filter(x => x.k === s.k).length > 1; const r = ROOMS.find(q => q.id === s.room); return same && r ? `${N(KINDS[s.k].n)}, ${N(r.n).toLowerCase()}` : same ? `${N(KINDS[s.k].n)} ${id.replace(/\D/g, '')}` : N(KINDS[s.k].n); }
}
