// Mashg'ulot yo'l ko'rsatkichi (GPS): navbatdagi qismning joyi — 3D belgi, poldagi yo'nalish chizig'i, ekran yuqorisidagi yozuv va radardagi nuqta.
// Manzil har safar tarmoqning haqiqiy holatidan hisoblanadi, shuning uchun jamoada do'st bajargan qism ham darhol hisobga olinadi.
import * as THREE from 'three';
import { FH, levelOf, LEVEL_NAME, SW, LAND } from './building.js';
import { roomAt } from './radar.js';
import { nic } from '../net/engine.js';
import { wireState, l3eth } from './cabling.js';
import { t } from '../common/i18n.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const el = (n, a = {}, ...k) => { const e = document.createElement(n); for (const [x, v] of Object.entries(a)) { if (v == null || v === false) continue; if (x.startsWith('on')) e[x] = v; else e.setAttribute(x, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c); return e; };
const PIN = 0xe5352b, WAY = 0x2f7bff;

// ---------- qaysi qism qayerda bajariladi ----------
// Natija: [{ dev | item, act }] — bir nechta bo'lsa, ularni istalgan tartibda (jamoada — bo'lishib) bajarish mumkin
const dev = (n, act) => ({ dev: n, act });
export const wired = (n, a) => { const d = n.byName(a), l = d && nic(d) && nic(d).link; return !!(l && n.cableOk(l)); };
export const hasIp = (n, a, ip) => { const i = nic(n.byName(a)); return !!i && i.ip === ip && i.mask === '255.255.255.0'; };
// kabel: avval stend, so'ng birinchi, so'ng ikkinchi qurilma
const TAKE_ACT = { straight: "To'g'ri (ko'k) kabelni oling", cross: "Kesishgan (to'q sariq) kabelni oling", console: 'Konsol (havorang) kabelni oling' }, UNPLUG = "Noto'g'ri kabelni uzing";
// type faqat konsol uchun aytiladi; oddiy tarmoq kabelining turi qurilmalarning o'zidan aniqlanadi (cabling.js)
const cable = (type, a, b, o = {}) => Object.assign((n, H) => {
  const w = wireState(n, H, { a, b, ...o, type: type === 'console' ? type : null }); if (w.fix && !w.hold) return [dev(a, UNPLUG)];
  if (!w.hold) return [{ item: 'box', near: a, act: TAKE_ACT[w.type] }];
  return w.end === a ? [dev(b, 'Kabelning ikkinchi uchini ulang')] : w.end === b ? [dev(a, 'Kabelning ikkinchi uchini ulang')] : [dev(a, 'Kabelning bir uchini ulang')];
}, { m: { kind: 'cable', type: type === 'console' ? type : null, a, b, ...o } });            // m — mashg'ulot panelidagi mayda qadamlar uchun (microsteps.js)
const many = (list, done, act, ip) => Object.assign(n => { const r = list.filter(x => !done(n, x)); return (r.length ? r : list).map(x => dev(x, act)); }, { m: { kind: 'ip', list, ip } });
const both = (type, pcs, sw) => Object.assign((n, H) => { const r = pcs.filter(p => !wired(n, p)); if (!r.length) return [dev(sw, 'Kabel portini tekshiring')]; const w = wireState(n, H, { a: r[0], b: sw }); if (w.fix && !w.hold) return [dev(r[0], UNPLUG)]; if (!w.hold || !H.A) return !w.hold ? cable(null, r[0], sw)(n, H) : r.map(p => dev(p, 'Kabelning bir uchini ulang')); return H.A.dev.name === sw ? r.map(p => dev(p, 'Kabelning ikkinchi uchini ulang')) : [dev(sw, 'Kabelning ikkinchi uchini ulang')]; }, { m: { kind: 'both', pcs, sw } });
const con = (pc, sw) => n => { const p = n.byName(pc).rs232, l = p && p.link, q = l && (l.a === p ? l.b : l.a); return [q && q.dev.name === sw && n.cableOk(l) ? dev(pc, 'PuTTY da buyruqlarni yozing') : dev(sw, 'Konsolni oching')]; };
export const slots = (n, pre) => ((n.extra.build || {}).slots || []).filter(x => !pre || x.name.startsWith(pre)), inv = n => ((n.extra.build || {}).inv || []);
export const wl = n => n.extra.wall || {}, myCamW = n => (wl(n).items || []).find(x => /^cam/.test(x.pid) && !x.s && n.byName(x.name)), myCam = n => { const w = myCamW(n); return w && w.name; };
// quvvat beradigan qurilma: PoE kommutator, u bo'lmasa injektor
export const poeSw = n => { const L = slots(n).map(x => [x, n.byName(x.name)]).filter(([x, d]) => d && x.secured !== false), s = L.find(([, d]) => d.poe && d.type === 'switch') || L.find(([, d]) => d.sku === 'PoE Injector'); return s && s[0].name; };
export const POE = /^(sg105pp|s3560|s3650|s9200|s9300|poeinj)$/, needTools = (n, ids) => ids.some(t => !((n.extra.build || {}).belt || []).includes(t)), rackTools = n => needTools(n, ['pliers', 'clamp']) || needTools(n, ['screwdriver']) && needTools(n, ['drill']);
// bo'sh kamera joyi: zinapoyaga yaqini birinchi (narvon va 215-xona yonida)
export const freeSpot = n => ['h2b', 'h2a', 'c214a', 'c214b'].find(id => !(wl(n).items || []).some(w => w.id === id)) || 'h2b';
// narvon qayerda: 'home' — joyida, 'hand' — qo'lda, aks holda kamera joyi (id)
export const ladAt = n => (wl(n).lad || []).find(x => x && x !== 'home' && x !== 'hand' && !(wl(n).items || []).some(w => w.id === x)), ladHand = n => (wl(n).lad || []).includes('hand');
const TOOLBOX = [{ item: 'toolbox', act: 'Ombur va shurupovyortni oling' }], lvOf = id => ({ 1: 'narvon1', 2: 'narvon2', 3: 'narvon3' }[(/\d/.exec(id || '') || ['2'])[0]] || 'narvon2');
// kamera oldida narvon turibdimi: kabel va burchak uchun kerak
const ladToCam = n => { const w = myCamW(n), lad = wl(n).lad || []; if (!w || lad.includes(w.id)) return null; return ladHand(n) ? [{ item: 'w-' + w.id, act: "Narvonni kamera ostiga qo'ying" }] : [{ item: w.at ? 'narvon' + (w.at[0] + 2) : lvOf(w.id), act: 'Narvonni oling' }]; };
// mashg'ulotga mos kommutatorlar (portsiz bo'sh korpusdan tashqari hammasi)
export const SWS = /^(s\d|sg|sie|spt$)/, RTRS = /^(r\d|rpt$)/, SRVS = /^(srv(?!mer)|own)/;
// PoE manbasining portlari: injektorda ular aniq, kommutatorda istalgani
export const poePorts = (n, name) => { const d = n.byName(name); return d && d.sku === 'PoE Injector' ? { up: 'LAN IN', out: 'PoE OUT' } : {}; };
// 42U shkafdagi o'z qurilmangiz (devor shkafidagisi emas)
export const mine = (n, pre) => { const L = slots(n, pre).filter(x => !x.r || x.r === 'rack3'); return L.find(x => x.secured) || L[0] || slots(n, pre)[0] || null; };
export const rtrPort = (n, r, s) => { const d = n.byName(r); if (!d) return null; const L = l3eth(d); return L.find(p => p.link && [p.link.a, p.link.b].some(q => q.dev.name === s)) || L.find(p => !p.link) || L[0] || null; };
export const cabSw = n => { const s = slots(n, 'SW').find(x => x.r === 'cab114' && x.secured); return s && s.name; };
const IP = "IP manzilni kiriting", PING = 'Ping yuboring', RACK = [{ item: 'rack3', act: 'Shkafda ishlang' }], SHOP = [{ item: 'shop', act: "Do'kondan tanlang" }], BENCH = [{ item: 'bench', act: "Serverni yig'ing" }];
const own = { build: true };         // server xonasini qurish: joyni qurish yo'riqnomasining o'zi aytadi
export const ROUTE = {
  L1: [cable(null, 'PC1', 'PC2'), cable(null, 'PC1', 'PC2'), cable(null, 'PC2', 'PC1'), [dev('PC1', IP)], [dev('PC2', IP)], [dev('PC1', PING)]],
  L2: [cable(null, 'PC1', 'SW1'), cable(null, 'PC2', 'SW1'), both(null, ['PC3', 'PC4'], 'SW1'), many(['PC1', 'PC2', 'PC3', 'PC4'], (n, p) => hasIp(n, p, '192.168.10.1' + p[2]), IP, p => '192.168.10.1' + p[2]), [dev('PC1', PING)], [dev('PC4', PING)]],
  LSW: [[dev('PC1', PING)], [dev('SW1', 'Konsolni oching')], ...Array(6).fill(con('Oqituvchi-PC', 'SW1')), [dev('PC1', PING)], con('Oqituvchi-PC', 'SW1')],
  L3: [[dev('PC1', 'Xabar yuboring')], [dev('PC2', 'Xabarga javob yozing')], [dev('PC3', 'Fayl yuboring')]],
  L4: [cable(null, 'SW1', 'SW2'), cable(null, 'Server0', 'SW2'), [dev('Server0', IP)], [dev('PC1', PING)], [dev('PC1', 'Fayl yuboring')]],
  L5: [cable('console', 'Oqituvchi-PC', 'SW1'), ...Array(4).fill(con('Oqituvchi-PC', 'SW1')), [dev('PC1', PING)], [dev('PC1', PING)]],
  L6: [con('Oqituvchi-PC', 'SW1'), cable('console', 'Admin-PC', 'SW2'), con('Admin-PC', 'SW2'), [dev('Admin-PC', IP)], [dev('Admin-PC', PING)], [dev('Admin-PC', 'Xabar yuboring')]],
  L7: [SHOP, own, (n, H) => { const r = mine(n, 'RTR'), s = mine(n, 'SW'), p = r && s && rtrPort(n, r.name, s.name); return r && s ? cable(null, r.name, s.name, p ? { pa: p.name } : {})(n, H) : RACK; }, (n, H) => { const s = mine(n, 'SW'), v = mine(n, 'SRV'); return s && v ? cable(null, s.name, v.name)(n, H) : RACK; }, RACK, RACK, RACK],
  L9: [SHOP, (n, H, c) => c.carrying || slots(n, 'SW').some(x => x.r === 'cab114') ? [{ item: 'cab114', act: 'Kommutatorni shkafga mahkamlang' }] : inv(n).some(i => SWS.test(i.pid || '')) ? [{ item: 'shop', act: 'Stoldagi qutidan kommutatorni oling' }] : SHOP,
    (n, H) => both(null, ['PC11', 'PC12'], cabSw(n) || 'SW1')(n, H), (n, H) => cable(null, cabSw(n) || 'SW1', 'SW2')(n, H), many(['PC11', 'PC12'], (n, p) => hasIp(n, p, '192.168.10.1' + p.slice(2)), IP, p => '192.168.10.1' + p.slice(2)), [dev('PC11', PING)]],
  L8: [...Array(6).fill(n => { const B = n.extra.build || {}, id = Object.keys(B.own || {}).at(-1); return !(B.bench && B.bench.ch) && id && slots(n).some(x => x.pid === id) ? [{ item: 'rack3', act: "Serverni shkafdan oling" }] : BENCH; }), (n, H, c) => !c.carrying && slots(n).some(x => /^own/.test(x.pid || '') && !x.secured) && rackTools(n) ? [{ item: 'toolbox', act: 'Asboblarni oling' }] : c.carrying || slots(n).some(x => /^own/.test(x.pid || '')) ? [{ item: 'rack3', act: 'Serverni shkafga mahkamlang' }] : inv(n).some(i => /^own/.test(i.pid || '')) ? [{ item: 'shop', act: 'Stoldan serverni oling' }] : BENCH],
  L10: [SHOP, (n, H, c) => { const at = ladAt(n); return ladHand(n) ? [{ item: 'w-' + freeSpot(n), act: "Narvonni kamera ostiga qo'ying" }] : c.carrying ? [at ? { item: 'w-' + at, act: "Narvonga chiqib, kamerani o'rnating" } : { item: 'narvon2', act: 'Narvonni oling' }] : needTools(n, ['pliers', 'drill']) ? TOOLBOX : at ? [{ item: 'shop', act: 'Stoldan kamerani oling' }] : [{ item: 'narvon2', act: 'Narvonni oling' }]; },
    (n, H, c) => c.carrying ? [{ item: 'rack3', act: 'Kommutatorni shkafga mahkamlang' }] : poeSw(n) ? cable(null, poeSw(n), 'SW2', { pa: poePorts(n, poeSw(n)).up })(n, H) : inv(n).some(i => POE.test(i.pid || '')) ? [{ item: 'shop', act: 'Stoldagi qutidan kommutatorni oling' }] : SHOP,
    (n, H, c) => !H && !c.carrying && ladToCam(n) || cable(null, poeSw(n) || 'SW2', myCam(n) || 'CAM215', { pa: poePorts(n, poeSw(n)).out })(n, H), (n) => [dev(myCam(n) || 'CAM215', 'Kamerani sozlang')], (n) => [dev(myCam(n) || 'CAM215', 'Yozuv qurilmasini tanlang')], [{ item: 'rack2', act: 'Serverda arxivni oching' }]]
};
const outOwn = n => (wl(n).items || []).find(w => w.pid === 'roz2' && !w.s && /^214/.test(w.id) && n.byName(w.name)), outFree = n => ['214-3', '214-5'].find(id => !(wl(n).items || []).some(w => w.id === id)) || '214-3';
// rozetkaning PP215 dagi porti va undan ulangan uyachasi (ikkinchi port ulangan bo'lsa — o'sha)
export const outPort = n => { const w = outOwn(n); if (!w) return undefined; const [r, k] = w.id.split('-'), pp = n.byName('PP215'), two = `${r}-${+k + 1}`, q = pp && pp.ifaces.get(two); return q && q.link && [q.link.a, q.link.b].some(x => x.dev.name === 'SW2') && n.cableOk(q.link) ? two : w.id; };
export const outJack = n => { const w = outOwn(n); return !w ? undefined : outPort(n) === w.id ? 'Port 1' : 'Port 2'; };
{ const OUT = n => (outOwn(n) || {}).name || 'ROZ-214', at = (n, act) => [{ item: 'w-' + ((outOwn(n) || {}).id || outFree(n)), act }];
  ROUTE.L11 = [SHOP, (n, H, c) => c.carrying ? at(n, "Rozetkani o'rnating") : needTools(n, ['pliers', 'screwdriver']) ? [{ item: 'toolbox', act: 'Ombur va otvertkani oling' }] : inv(n).some(i => i.pid === 'roz2') ? [{ item: 'shop', act: 'Stoldan rozetkani oling' }] : SHOP, (n, H) => cable(null, 'PP215', 'SW2', { pa: outPort(n) })(n, H), (n, H) => cable(null, 'PC1', OUT(n), { pb: outJack(n) })(n, H), n => at(n, 'Liniyani tekshiring'), [dev('PC1', "IP ni avtomatik oling")], [dev('PC1', PING)], [dev('PC1', 'Saytni oching')]]; }
export const outOwned = outOwn;
export const itemOf = (items, name) => items.find(i => i.dev && i.dev.name === name) || items.find(i => i.kind === 'rack' && (i.devs || []).includes(name)) || null;

const CSS = `
#gps { position: fixed; z-index: 23; left: 50%; top: 66px; transform: translateX(-50%); display: none; align-items: center; gap: 12px; width: max-content; max-width: min(480px, calc(100vw - 32px)); padding: 9px 10px 9px 12px; border-radius: 12px; background: rgba(18,28,62,.93); color: #fff; font-family: Archivo, system-ui, sans-serif; box-shadow: 0 10px 30px rgba(10,16,40,.35); }
#gps.on { display: flex; } #gps .gp-d { flex: none; position: relative; width: 42px; height: 42px; } #gps .gp-d svg { display: block; width: 42px; height: 42px; }
#gps .gp-t { min-width: 0; } #gps b { display: block; font-size: 15px; line-height: 1.3; font-weight: 700; } #gps span { display: block; font-size: 13px; line-height: 1.35; color: #c3cdf0; font-weight: 500; } #gps .gp-w { color: #ffd98a; }
#gps button { flex: none; width: 34px; height: 34px; border: 0; border-radius: 8px; background: rgba(255,255,255,.12); color: #fff; cursor: pointer; display: grid; place-items: center; } #gps button:hover { background: rgba(255,255,255,.22); } #gps button:focus-visible { outline: 3px solid #6d8bff; outline-offset: 2px; }
#gps.new { animation: gp-in .55s cubic-bezier(.2,.8,.2,1); } @keyframes gp-in { 0% { transform: translate(-50%, -14px); opacity: 0; } 100% { transform: translate(-50%, 0); opacity: 1; } }
#gps.off { padding: 0; background: none; box-shadow: none; } #gps.off .gp-t, #gps.off .gp-d { display: none; } #gps.off button { width: 40px; height: 40px; border-radius: 50%; background: rgba(18,28,62,.93); }
body:has(.bg-hud.on) #gps { display: none; } body:has(#gps.on:not(.off)) :is(.toasts, #toast, .coinpops) { top: 150px; }
@media (max-width: 860px), (pointer: coarse) { #gps { top: 112px; left: calc(50% - 7px); max-width: min(440px, calc(100vw - 320px)); gap: 9px; padding: 7px 8px; } #gps b { font-size: 13.5px; } #gps span { font-size: 12px; } #gps .gp-d, #gps .gp-d svg { width: 34px; height: 34px; } }
@media (max-width: 620px) and (orientation: portrait) { #gps { top: 268px; left: 50%; width: calc(100vw - 20px); max-width: none; } #gps .gp-t { flex: 1; } body:has(#gps.on:not(.off)) :is(.toasts, #toast, .coinpops) { top: 344px; } #gps.off { top: 268px; left: 34px; width: auto; } }
@media (max-height: 520px) and (orientation: landscape) { body:has(#gps.on:not(.off)) :is(.toasts, #toast, .coinpops) { top: 124px; } #gps { top: 54px; left: 46%; max-width: min(380px, calc(100vw - 430px)); } }
@media (prefers-reduced-motion: reduce) { #gps.new { animation: none; } }`;
const pinSvg = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2Z"/></svg>';

// ctx: { scene, net, items, bld, camera, player(), held(), lab215, lesson() → { id, k, total, done }, path(S, T) → nuqtalar yoki null, clear(p, q), peers(), busy(), sound() }
export function createWaypoint(ctx) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  let on = true; try { on = localStorage.getItem('oxu.gps') !== '0'; } catch { }
  const dial = el('div', { class: 'gp-d', 'aria-hidden': 'true' }), ttl = el('b', {}), sub = el('span', {}), who = el('span', { class: 'gp-w' }), btn = el('button', { type: 'button', onclick: () => { if (dest) { dest = null; key = ''; tick = 9; paint(); return; } on = !on; try { localStorage.setItem('oxu.gps', on ? '1' : '0'); } catch { } key = ''; tick = 9; paint(); } });
  dial.innerHTML = '<svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="19.5" fill="#1d2c5e" stroke="#7f91c4" stroke-width="1.5"/><g class="a"><path d="M21 6.5 30 29l-9-4.6L12 29Z" fill="#fff"/></g><g class="p" style="display:none"><path fill="#ff6a5e" d="M21 9a8.6 8.6 0 0 0-8.6 8.6C12.400 24 21 33.500 21 33.500S29.600 24 29.600 17.600A8.600 8.600 0 0 0 21 9Zm0 11.800a3.200 3.200 0 1 1 0-6.400 3.200 3.200 0 0 1 0 6.400Z"/></g></svg>';
  const root = el('div', { id: 'gps', class: 'notr', role: 'status', 'aria-live': 'polite' }, dial, el('div', { class: 'gp-t' }, ttl, sub, who), btn); document.body.append(root); const needle = dial.querySelector('.a'), here = dial.querySelector('.p');

  // ---- 3D belgi: tomchi shaklidagi GPS nishoni, polda to'lqin halqa ----
  const mark = new THREE.Group(), pin = new THREE.Group(); mark.visible = false; mark.name = 'gps'; ctx.scene.add(mark); mark.add(pin);
  { const pts = []; for (let i = 0; i <= 26; i++) { const a = -Math.PI / 2 + 0.62 + (Math.PI - 0.62) * i / 26; pts.push(new THREE.Vector2(Math.max(0, Math.cos(a) * 0.105), 0.255 + Math.sin(a) * 0.105)); } pts.unshift(new THREE.Vector2(0, 0)); const red = new THREE.MeshStandardMaterial({ color: PIN, emissive: PIN, emissiveIntensity: 0.45, roughness: 0.32 }), body = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), red); pin.add(body);
    const white = new THREE.MeshBasicMaterial({ color: 0xffffff }); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.05, 32), white); c.position.set(0, 0.255, s * 0.1055); if (s < 0) c.rotation.y = Math.PI; pin.add(c); } }
  const rings = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.27, 0.32, 56), new THREE.MeshBasicMaterial({ color: PIN, transparent: true, side: THREE.DoubleSide, depthWrite: false })); r.rotation.x = -Math.PI / 2; mark.add(r); return r; });
  // ---- poldagi yo'l: manzil tomonga siljib turgan strelkalar ----
  const MAX = 46, GAP = 0.5, sh = new THREE.Shape(); sh.moveTo(0, 0.12); sh.lineTo(0.13, -0.03); sh.lineTo(0.13, -0.11); sh.lineTo(0, 0.04); sh.lineTo(-0.13, -0.11); sh.lineTo(-0.13, -0.03); sh.closePath();
  const geo = new THREE.ShapeGeometry(sh); geo.rotateX(-Math.PI / 2); geo.rotateY(Math.PI); const trail = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: WAY, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 }), MAX); trail.frustumCulled = false; trail.count = 0; trail.renderOrder = 2; trail.name = 'gpsTrail'; ctx.scene.add(trail);

  let dest = null, key = '', tick = 9, tgt = null, pts = null, len = 0, time = 0, flow = 0, lastSaid = '', fresh = 0, doorsSig = '';
  const standOf = it => it.stand, topOf = it => { const c = it.center.clone(); if (it.kind === 'wall') { c.y += it.sub === 'lad' ? 0.9 : it.sub === 'out' ? 0.35 : 0.24; return c; } c.y = it.stand.y + (it.kind === 'pc' ? 1.62 : it.kind === 'cablebox' || it.id === 'swtable' ? 1.35 : it.kind === 'rack' ? 2.2 : 1.5); return c; };
  // bir nechta variantdan: do'st turgan joy oxiriga suriladi, qolganlardan eng yaqini
  function choose(list, me) {
    const pe = ctx.peers(), flat = p => p.x * 0 + Math.hypot(p.x - me.x, p.z - me.z) + Math.abs(levelOf(p.y) - levelOf(me.y)) * 14; let best = null, bs = 1e9;
    list.forEach((c, i) => { const s = standOf(c.it), other = pe.find(q => Math.abs(q.y - s.y) < 1.2 && Math.hypot(q.x - s.x, q.z - s.z) < 1.3 && Math.hypot(me.x - s.x, me.z - s.z) > Math.hypot(q.x - s.x, q.z - s.z)); const w = flat(s) + i * 0.4 + (other && list.length > 1 ? 60 : 0) - (tgt && tgt.it === c.it ? 1.5 : 0); c.other = other || null; if (w < bs) { bs = w; best = c; } }); return best;
  }
  // xaritada qo'yilgan marshrut mashg'ulot belgisidan ustun: yetib borilganda o'zi olinadi
  const destTgt = () => ({ it: { id: 'dest-' + dest.id, stand: dest.stand, center: dest.at || dest.stand.clone().setY(dest.stand.y + 1.1), kind: dest.it ? dest.it.kind : 'room', label: dest.name }, act: '', user: true, L: { id: 'dest', k: 0, total: 1 } });
  function resolve() {
    if (dest) return destTgt();
    const L = ctx.lesson(); if (!L || L.done) return null; const R = (ROUTE[L.id] || [])[L.k]; if (!R) return null; const me = ctx.player().position, H = ctx.held(), items = ctx.items;
    if (R.build) { const g = ctx.lab215.step(), i = g && g.at ? { stand: g.foot, center: g.at, own: true, id: 'build' } : items.find(x => x.id === 'rack3'); return i ? { it: i, act: g ? g.title : 'Shkafda ishlang', at: g && g.at, L } : null; }
    const raw = typeof R === 'function' ? R(ctx.net, H, { carrying: !!ctx.lab215.carrying }) : R, list = [];
    for (const c of raw) {
      let it = null; if (c.item === 'box') { const a = itemOf(items, c.near), bx = items.filter(x => x.kind === 'cablebox'), c0 = a ? a.stand : me; const d = p => Math.hypot(p.stand.x - me.x, p.stand.z - me.z) + Math.abs(levelOf(p.stand.y) - levelOf(me.y)) * 14 + Math.hypot(p.stand.x - c0.x, p.stand.z - c0.z); it = bx.sort((p, q) => d(p) - d(q))[0]; } else it = c.item ? items.find(x => x.id === c.item) : itemOf(items, c.dev);
      if (it) list.push({ it, act: c.act, dev: c.dev, L });
    }
    return list.length ? choose(list, me) : null;
  }
  const placeName = p => { const L = levelOf(p.y), r = roomAt(L, p.x, p.z); return `${t(LEVEL_NAME[L])}, ${r ? (r.no ? r.no + ' ' : '') + t(r.name) : ''}`; };
  function paint() {
    const L = ctx.lesson(), vis = on || !!dest, show = (dest ? !!tgt : !!(tgt || !on) && L && !L.done) && !ctx.busy(); root.classList.toggle('on', !!show); root.classList.toggle('off', !vis); btn.setAttribute('aria-label', t(dest ? 'Marshrutni bekor qilish' : on ? "Yo'l ko'rsatkichni yashirish" : "Yo'l ko'rsatkichni yoqish")); btn.title = btn.getAttribute('aria-label'); btn.innerHTML = vis ? '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/></svg>' : pinSvg;
  }
  // yo'l faqat undan chetga chiqilganda qayta hisoblanadi (yurish silliq qoladi)
  let line = null; function offRoute(p) { if (!line) return true; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1e-6, u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / L2)); if (Math.hypot(a.x + dx * u - p.x, a.z + dz * u - p.z) < 0.75 && Math.abs(a.y + (b.y - a.y) * u - p.y) < 1) return false; } return true; }
  // yo'l uzunligi va navbatdagi nuqtalar; yo'l topilmasa hech narsa chizilmaydi (devordan to'g'ri chiziq o'tkazilmaydi)
  const measure = () => { len = 0; if (pts) for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); };
  function route() { const p = ctx.player().position, S = V(p.x, p.x > SW.x0 && p.z > LAND - 0.2 ? p.y : levelOf(p.y) * FH, p.z), q = ctx.path(S, standOf(tgt.it).clone()); pts = q ? [V(p.x, p.y, p.z), ...q] : null; line = pts && pts.map(v => v.clone()); measure(); }
  // odam yurgan sari chiziq uning oyog'idan boshlanadi: o'tilgan burilish faqat keyingisi to'g'ridan-to'g'ri ko'ringanda olinadi, orqaga yoki devor ortiga o'tilsa — yo'l darhol qayta topiladi
  function follow(p) { pts[0].set(p.x, p.y, p.z); while (pts.length > 2 && Math.hypot(pts[1].x - p.x, pts[1].z - p.z) < 0.45 && Math.abs(pts[1].y - p.y) < 1 && ctx.clear(p, pts[2])) pts.splice(1, 1); if (!ctx.clear(p, pts[1])) route(); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = V(1, 1, 1), AY = V(0, 1, 0), P0 = V();
  function drawTrail(dt) {
    flow = (flow + dt * 1.15) % GAP; let n = 0, skip = 0.75 + flow, acc = 0; const lim = 13;
    if (pts) for (let i = 1; i < pts.length && n < MAX && acc < lim; i++) { const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < 1e-3) continue; const ry = Math.atan2(dx, dz); let u = skip; for (; u < d && n < MAX && acc + u < lim; u += GAP) { const x = a.x + dx * u / d, z = a.z + dz * u / d, y = a.y + (b.y - a.y) * u / d; if (acc + u > len - 0.35) break; const g = ctx.bld.groundAt(x, z, y + 0.25, false); Q.setFromAxisAngle(AY, ry); const k = Math.min(1, (lim - acc - u) / 2.5) * Math.min(1, (acc + u - 0.6) / 0.5); S1.setScalar(Math.max(0.05, k)); M.compose(P0.set(x, g + 0.014, z), Q, S1); trail.setMatrixAt(n++, M); } skip = u - d; acc += d; }
    trail.count = n; trail.instanceMatrix.needsUpdate = true; trail.visible = n > 0;
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function update(dt) {
    time += dt; tick += dt; const busy = ctx.busy();
    if (tick > 0.3) {
      tick = 0; const was = tgt; tgt = on || dest ? resolve() : null; const k = tgt ? [tgt.L.id, tgt.L.k, tgt.it.id, tgt.act].join('|') : '';
      if (k !== key) { key = k; pts = null; if (tgt) { root.classList.remove('new'); void root.offsetWidth; root.classList.add('new'); if (was) ctx.sound && ctx.sound(); } }
      const ds = ctx.doorsSig ? ctx.doorsSig() : ''; if (tgt && (!pts || offRoute(ctx.player().position) || ds !== doorsSig)) { doorsSig = ds; route(); } measure(); if (!tgt) pts = null; paint();
      if (tgt) {
        const p = ctx.player().position, s = standOf(tgt.it), La = levelOf(p.y), Lb = levelOf(s.y), near = La === Lb && Math.hypot(p.x - s.x, p.z - s.z) < 1.1, name = tgt.it.own ? '' : t(tgt.dev || (tgt.it.kind === 'cablebox' ? 'Kabel stendi' : tgt.it.label) || ''), T1 = tgt.user ? `${t('Marshrut')}: ${tgt.it.label.split(' — ').map(x => t(x)).join(' — ')}` : `${tgt.L.k + 1}/${tgt.L.total} · ${name ? name + ': ' : ''}${t(tgt.act)}`;
        const way = near ? t('Yetib keldingiz') : !pts ? t("Yo'l to'silgan") : La !== Lb ? `${t(Lb > La ? "Zinapoyadan yuqoriga chiqing" : 'Zinapoyadan pastga tushing')} · ${Math.round(len)} m` : `${Math.max(1, Math.round(len))} m`, T2 = `${placeName(s)} · ${way}`, T3 = tgt.other ? `@${tgt.other.nick} ${t('shu yerda ishlayapti')}` : '';
        if (ttl.textContent !== T1) ttl.textContent = T1; if (sub.textContent !== T2) sub.textContent = T2; if (who.textContent !== T3) who.textContent = T3; needle.style.display = near ? 'none' : ''; here.style.display = near ? '' : 'none';
        if (tgt.user && near) { const n = tgt.it.label; dest = null; key = ''; tick = 0.31; ctx.arrived && ctx.arrived(n); }
      }
    }
    mark.visible = !!tgt; if (!tgt) { trail.visible = false; return; }
    const s = standOf(tgt.it), top = tgt.at || topOf(tgt.it), m = calm.matches ? 0 : 1; pin.position.set(top.x, top.y + 0.05 * Math.sin(time * 2.6) * m, top.z); pin.rotation.y = Math.atan2(ctx.camera.position.x - top.x, ctx.camera.position.z - top.z) + Math.sin(time * 1.3) * 0.35 * m; const pd = Math.max(1, Math.min(2.4, ctx.camera.position.distanceTo(pin.position) / 5)); pin.scale.setScalar(pd * 0.9);
    rings.forEach((r, i) => { const q = (time * 0.55 * m + i * 0.5) % 1; r.position.set(s.x, s.y + 0.013 + (ctx.bld.groundAt(s.x, s.z, s.y + 0.3, false) - s.y), s.z); r.scale.setScalar(0.6 + q * 0.9); r.material.opacity = 0.9 * (1 - q); });
    const p = ctx.player().position, near = Math.abs(p.y - s.y) < 1 && Math.hypot(p.x - s.x, p.z - s.z) < 1.1; if (near || busy) trail.visible = false; else { if (pts) follow(p); drawTrail(dt); }
    // yozuvdagi strelka: yo'lning keyingi nuqtasiga, qarash yo'nalishiga nisbatan
    if (pts && !near) { let q = pts[pts.length - 1], a = 0; for (let i = 1; i < pts.length; i++) { a += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); if (a > 1.6) { q = pts[i]; break; } } const d = V(); ctx.camera.getWorldDirection(d); const ang = Math.atan2(q.x - p.x, -(q.z - p.z)) - Math.atan2(d.x, -d.z); needle.setAttribute('transform', `rotate(${(ang * 180 / Math.PI).toFixed(1)} 21 21)`); }
  }
  return { ctx, update, resolve, place: placeName, route: { get: () => dest, set(d) { dest = d; key = ''; tick = 9; }, clear() { dest = null; key = ''; tick = 9; } }, get target() { return tgt; }, get path() { return pts; }, get length() { return len; }, get on() { return on; }, set on(v) { on = v; tick = 9; }, mark, trail, root };
}
