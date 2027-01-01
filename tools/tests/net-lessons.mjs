// 3D xona mashg'ulotlari: «itoatkor talaba» har bir mashg'ulotni FAQAT chap panel aytgan kabel, port va buyruqlar bilan o'tadi.
// Do'kondan sotib olinadigan har bir mos qurilma alohida sinaladi, kabel uch xil portga ulab ko'riladi. node tools/tests/net-lessons.mjs [-v]
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
const three = pathToFileURL('vendor/three/three.module.js').href;
registerHooks({ resolve: (s, c, n) => s === 'three' ? { url: three, shortCircuit: true } : n(s, c) });
const mem = new Map(); globalThis.localStorage = { getItem: k => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const stub = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : stub, apply: () => stub, construct: () => ({}), set: () => true });
globalThis.location ??= { search: '', pathname: '/', hostname: 'x', href: '' }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() { } }); globalThis.screen ??= { width: 1920, height: 1080 }; globalThis.devicePixelRatio ??= 1;
globalThis.document ??= { createElement: () => ({ getContext: () => stub, style: {}, setAttribute() { }, append() { }, classList: { add() { }, toggle() { } } }), createElementNS: () => ({ setAttribute() { }, append() { } }), addEventListener() { }, head: { append() { } }, body: { append() { }, classList: { contains: () => false } }, documentElement: { classList: { contains: () => false } }, querySelector: () => null, getElementById: () => null, querySelectorAll: () => [] };
globalThis.window ??= globalThis; globalThis.sessionStorage ??= globalThis.localStorage; process.on('uncaughtException', () => { }); globalThis.addEventListener ??= () => { }; globalThis.Image ??= class { };
const { createNet } = await import('../../js/oxu/devices.js'), { ensureWan } = await import('../../js/oxu/wan.js'), { LESSONS, cmdOf } = await import('../../js/oxu/lessons.js'), { fitness, about } = await import('../../js/oxu/devinfo.js'), { micro } = await import('../../js/oxu/microsteps.js'), { CATALOG } = await import('../../js/oxu/build.js');
const { nic, port, ping, dhcpRequest } = await import('../../js/net/engine.js'), { portKind, CABLE_KIND } = await import('../../js/net/engine.js'), { IOS } = await import('../../js/net/ios.js');
const V = process.argv.includes('-v'), fails = new Map(); let runs = 0, steps = 0;
const bad = (k, who) => { if (!fails.has(k)) fails.set(k, new Set()); fails.get(k).add(who); };
const C0 = { carrying: null, page: '', perch: null, setup: false, ipTyped: false, rec: false, center: false, dlg: false };
const TYPE = [[/To'g'ri \(ko'k\)/, 'straight'], [/Kesishgan \(to'q sariq\)/, 'cross'], [/Konsol \(havorang\)/, 'console']];

function play(L, pick, mode, who) {
  const net = createNet(); ensureWan(net); let H = null; net.extra.lesson = { id: L.id, done: [] }; L.setup(net); const B = net.extra.build ||= { slots: [], inv: [], belt: [] }; for (const k of ['slots', 'inv', 'belt']) B[k] ||= []; net.extra.wall ||= { items: [], lad: [] };
  for (const k of ['pings', 'fails', 'sent', 'lap', 'web']) net.extra[k] ||= {};
  const run = (s = 1) => { for (let i = 0; i < s * 50; i++) net.tick(0.02); }, D = n => net.byName(n), lvl = {}; run(3);
  const mount = (p, r) => { let i = 0; while (net.byName(p.pre + ++i)) { } const name = p.pre + i, d = net.add(p.type, 0, 0, name, p.sku); d.hostname = name; B.slots.push({ id: i, u: 5, pid: p.id, name, secured: true, ...(r ? { r } : {}) }); return name; };
  // portlar: panel aniq port aytsa — o'sha, aks holda mode bo'yicha birinchi, oxirgi yoki o'rtadagi bo'sh port
  const free = (n, type, txt) => { const d = D(n); if (!d) return null; const all = [...d.ifaces.values(), d.console, d.rs232].filter(p => p && !p.link && portKind(p) === CABLE_KIND[type]), named = all.filter(p => txt && new RegExp('(^|[^\\w/])' + p.name.replace(/[/ ]/g, '.') + '($|[^\\w/])').test(txt)); const q = named.length ? named : all; return q[mode === 'first' ? 0 : mode === 'last' ? q.length - 1 : q.length >> 1]; };
  const ck = k => { try { return !!L.steps[k].ck(net, H); } catch (e) { return false; } };
  const pinger = (a, ip) => { let R = null; ping(D(a), ip, { count: 2, onDone: r => { R = r; } }); for (let i = 0; i < 700 && !R; i++) net.tick(0.02); const ok = R && R.some(x => x.type === 'reply'); (ok ? net.extra.pings : net.extra.fails)[`${a}>${ip}`] = 1; return ok; };
  const con = (sw, cmds) => { const d = D(sw); if (!d.cli) { d.cli = new IOS(d, () => { }); } net.extra.lap[sw] = 1; for (const c of cmds) { d.cli.line ? d.cli.line(c) : d.cli.exec(c); run(0.2); } };
  let lastSw = null;
  for (let k = 0; k < L.steps.length; k++) {
    steps++; const S = L.steps[k], t = S.t.replace(/<[^>]+>/g, ''), tag = `${L.id}.${k + 1} «${t.slice(0, 64)}»`; if (ck(k)) continue;
    // 1) do'kon va o'rnatish
    if (/sotib oling|do'kondan .*oling/i.test(t)) { const ps = pick.filter(p => ({ L7: k === 0, L9: k === 0, L10: k === 0, L11: k === 0 })[L.id] && (L.id !== 'L10' || p.cat === 'cam')); for (const p of ps) B.inv.push({ id: B.inv.length + 1, pid: p.id }); }
    else if (/o'rnat|montaj|mahkamlang/i.test(t) && ['L7', 'L9', 'L10', 'L11'].includes(L.id)) {
      if (L.id === 'L11') net.extra.wall.items.push(((d) => { d.hostname = 'ROZ-214-3'; d.ex.line = '214-3'; return { id: '214-3', pid: 'roz2', name: 'ROZ-214-3' }; })(net.add('hub', 0, 0, 'ROZ-214-3', 'Wall Outlet')));
      else if (L.id === 'L10' && k === 1) { net.add('pc', 0, 0, 'CAM1', 'IP Camera'); net.extra.wall.items.push({ id: 'h2b', pid: 'cambullet', name: 'CAM1' }); net.extra.wall.lad = ['h2b']; }
      else for (const p of pick) if (p.cat !== 'cam') mount(p, L.id === 'L9' ? 'cab114' : undefined); B.inv.length = 0; run(1);
    }
    // 2) kabel: turi va qurilmasi paneldagi qatorlardan olinadi
    for (let g = 0; g < 14 && !ck(k); g++) {
      const m = micro(L.id, k, net, H, C0), cur = m.find(x => !x.ok); if (!cur) break; const q = cur.t.replace(/<[^>]+>/g, ''); if (V) console.log('   ', tag, '|', q);
      const ty = TYPE.find(x => x[0].test(q)); if (ty) { H = { type: ty[1], A: null }; continue; }
      const u = /(?:Bir|Ikkinchi) uchini (\S+)/.exec(q), pr = /^(\S+) ↔ (\S+)/.exec(q);
      if (u) { const n = u[1].replace(/[.,]$/, ''), p = free(n, H.type, q); if (!p) { bad(`${tag}: ${q} — mos bo'sh port yo'q`, who); break; } if (!H.A) H.A = p; else { const l = net.connect(H.A, p, H.type); H = null; run(3); if (l && !net.cableOk(l)) bad(`${tag}: panel aytgan kabel ISHLAMAYDI (${l.cable}, kerak ${net.correctCable(l.a, l.b)})`, who); } continue; }
      if (pr && /^PC/.test(pr[1])) { const ty2 = H ? H.type : 'straight', a = nic(D(pr[1])), b = free(pr[2], ty2, q); if (a.link) net.unlink(a.link); const l = b && net.connect(a, b, ty2); H = null; run(3); if (!l || !net.cableOk(l)) { bad(`${tag}: ${q} — ulanmadi`, who); break; } continue; }
      if (/IP|:\s*192/.test(q) || /Kamera yondi/.test(q)) break; if (/Narvon|narvon/.test(q)) { const c2 = { ...C0, perch: { id: 'h2b' } }, m2 = micro(L.id, k, net, H, c2), r2 = m2.find(x => !x.ok && !/arvon/.test(x.t)); const n = r2 && /uchini (\S+)/.exec(r2.t); if (n && H && H.A) { const l = net.connect(H.A, nic(D(n[1])), H.type); H = null; run(3); if (!l || !net.cableOk(l)) bad(`${tag}: kamera kabeli mos emas`, who); continue; } break; }
      break;
    }
    if (ck(k)) continue;
    // panelda mayda ish bo'lmasa: matndagi kabel (faqat L1, L7 va konsol qadamlari)
    const ty = /konsol/i.test(t) && /RS 232/.test(t) ? 'console' : null;
    if (ty) { const a = /Admin-PC/.test(t) ? 'Admin-PC' : 'Oqituvchi-PC', b = /SW2/.test(t) ? 'SW2' : 'SW1'; if (!D(a).rs232.link) net.connect(D(a).rs232, D(b).console, 'console'); }
    if (L.id === 'L1' && k === 0) H = { type: 'cross', A: null };
    // 3) buyruqlar va IP
    const cmds = cmdOf(S, net) || [], ns = cmds.filter(c => /^netsh/.test(c)), pg = cmds.filter(c => /^ping/.test(c)), ios = cmds.filter(c => !/^(netsh|ping|tracert|arp|ipconfig|systeminfo)/.test(c));
    if (ios.length) { const sw = /SW2/.test(t) ? 'SW2' : L.id === 'L7' ? B.slots.find(s => s.name.startsWith('RTR')).name : 'SW1'; con(sw, cmds); lastSw = sw; }
    else if (pg.length && /^Switchdan/.test(t)) con('SW1', cmds);
    const ips = [...t.matchAll(/(PC\d+|Server0|Admin-PC)[^.\d]*?(192\.168\.10\.\d+|\.\d+)/g)].map(x => [x[1], x[2].startsWith('.') ? '192.168.10' + x[2] : x[2]]);
    if ((ns.length || /^IP/.test(t)) && !pg.length) { if (L.id === 'L7') { const s = B.slots.find(x => x.name.startsWith('SRV')).name; Object.assign(nic(D(s)), { ip: '192.168.50.10', mask: '255.255.255.0' }); D(s).gateway = '192.168.50.1'; } else for (const [n, a] of ips) Object.assign(nic(D(n)), { ip: a, mask: '255.255.255.0' }); run(1); }
    if (/ping/.test(t) && !/^Switchdan/.test(t)) { const a = L.id === 'L7' ? B.slots.find(x => x.name.startsWith('SRV')).name : (/^(PC\d+|Admin-PC)/.exec(t) || ['', 'PC1'])[1]; for (const x of t.matchAll(/(\d+\.\d+\.\d+\.\d+)/g)) pinger(a, x[1]); }
    if (/xabar/i.test(t) && /Xabarlar|javob/.test(t)) for (const x of ['PC1>PC2', 'PC2>PC1', 'Admin-PC>PC1']) net.extra.sent['msg:' + x] = 1; if (/fayl/i.test(t)) for (const x of ['PC3>PC1', 'PC1>Server0']) net.extra.sent['file:' + x] = 1;
    if (L.id === 'L11') { if (k === 4) net.extra.lineOk = 'ROZ-214-3'; if (k === 5) { D('PC1').dhcp = true; dhcpRequest(D('PC1')); run(6); } if (k === 6) pinger('PC1', '8.8.8.8'); if (k === 7) net.extra.web['PC1>oxu.uz'] = 1; }
    if (L.id === 'L10') { const w = net.extra.wall.items.find(x => x.name === 'CAM1'); if (k === 4) Object.assign(nic(D('CAM1')), { ip: '192.168.10.60', mask: '255.255.255.0' }); if (k === 5) { w.rec = 'Server0'; w.rn = pinger('CAM1', '192.168.10.10') ? 1 : 0; } if (k === 6) (net.extra.cctv ||= {}).arx = 1; }
    if (/Konsoliga|konsoliga ulaning/.test(t)) net.extra.lap.SW1 = 1; run(1);
    if (!ck(k)) { const m = micro(L.id, k, net, H, C0), all = m.length && m.every(x => x.ok); bad(`${tag}: TO'XTAB QOLDI${all ? ' (paneldagi hamma belgi yashil!)' : m.length ? ' — panel: ' + (m.find(x => !x.ok) || {}).t.replace(/<[^>]+>/g, '') : ''}`, who); return; }
  }
}
// do'kon «mos» deb ko'rsatgan hamma model sinaladi
const cat = (c, id) => CATALOG.filter(p => p.cat === c && p.type && (!id || fitness(id, p).rank > 0)), SW = cat('switch', 'L9'), RT = cat('router', 'L7'), SRV = cat('server', 'L7'), CAM = cat('cam').filter(p => p.fit === 'cam');
const by = id => CATALOG.find(p => p.id === id), POE = [...cat('switch', 'L10'), by('poeinj')]; for (const p of CATALOG) if (!about(p)) bad(`tushuntirish yo'q: ${p.id}`, '-');
for (const mode of ['first', 'mid', 'last']) for (const L of LESSONS) {
  const go = (pick, who) => { runs++; try { play(L, pick, mode, who); } catch (e) { bad(`${L.id}: XATO ${e.stack.split('\n').slice(0, 3).join(' | ')}`, who); } };
  if (L.id === 'L9') for (const p of SW) go([p], p.name); else if (L.id === 'L10') for (const p of POE) go([CAM[1], p], p.name);
  else if (L.id === 'L7') { for (const r of RT) go([r, by('s2960'), by('srv640')], r.name); for (const s of SW) go([by('r4321'), s, by('srv640')], s.name); for (const v of SRV) go([by('r4321'), by('s2960'), v], v.name); }
  else if (L.id === 'L8') continue; else if (L.id === 'L11') go([by('roz2')], '-'); else go([], '-');
}
for (const [k, w] of fails) console.log('XATO', k, [...w].join('') === '-' ? '' : `\n       qurilmalar (${w.size}): ${[...w].join(', ')}`);
console.log(`${runs} marta o'tildi, ${steps} qadam, ${fails.size} xil xato`); process.exitCode = fails.size ? 1 : 0;
