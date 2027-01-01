// "Serverni 0 dan yig'ish" mashg'uloti: do'kondagi qismlarning HAR BIR mos kombinatsiyasi bilan oxirigacha yetib bo'ladimi, qadam o'tmasa panel sababini aytadimi.
// node tools/tests/net-assemble.mjs
globalThis.location ||= { search: '' }; globalThis.document ||= { title: '' };
const { PARTS, newBuild, install, why, raidWhy, freeSlots, summary, issues, CABLES, FANS, lessonRows } = await import('../../js/oxu/serverparts.js');
const of = k => PARTS.filter(p => p.k === k), P = id => PARTS.find(p => p.id === id); let n = 0; const dead = new Map(), quiet = new Map(), add = (m, k, w) => m.set(k, { n: (m.get(k)?.n || 0) + 1, w: m.get(k)?.w || w });
const fill = (b, p, c) => { for (let i = 0; i < c; i++) if (install(b, p)) return false; return true; };
for (const ch of of('ch')) for (const mb of of('mb')) for (const cpu of of('cpu')) for (const two of [1, 2]) for (const ram of of('ram')) for (const rc of [1, 2, 16]) {
  const a = newBuild(); install(a, ch); install(a, mb); if (why(a, cpu) || two > mb.n) continue; fill(a, cpu, two); if (why(a, ram)) continue; fill(a, P('mx4'), two);
  const cool = of('cool').find(c => !why(a, c)); if (!cool) { add(dead, 'sovutgich yo\'q', `${ch.id} ${mb.id} ${cpu.id}`); continue; } fill(a, cool, two); fill(a, ram, Math.min(rc, freeSlots(a, 'ram').length));
  const fan = of('fan').find(f => !why(a, f)); fill(a, fan, FANS);
  for (const disk of of('disk')) { if (why(a, disk)) continue; for (const dc of [1, 2, 3, 4, 8]) for (const ctl of [null, 'r9341', 'r9361']) for (const psu of of('psu')) for (const lv of ['jbod', '0', '1', '5', '6', '10']) {
    const b = JSON.parse(JSON.stringify(a)); fill(b, disk, dc); if (ctl) install(b, P(ctl)); if (raidWhy(b, lv)) continue; b.raid = lv; fill(b, psu, 2); for (const c of CABLES) if (c.need(b)) b.cab[c.k] = 1; n++;
    const S = summary(b), I = issues(b), id = [ch.id, mb.id, two + 'x' + cpu.id, rc + 'x' + ram.id, dc + 'x' + disk.id, ctl, 'RAID' + lv, '2x' + psu.id, S.load + 'W'].join(' ');
    const s3 = S.ram >= 32, s4 = S.lose > 0, s5 = S.fans === FANS && S.redundant, s6 = !I.some(x => x.err);
    // panel qatorlari va qadam tekshiruvi bir xil javob berishi kerak: qadam o'tmasa bajarilmagan qator bor, hamma qator bajarilsa qadam o'tadi
    const left = q => lessonRows(q, b).filter(x => !x.ok), noC = I.some(x => x.err && x.k === 'card'); [[2, s3], [3, s4 && !noC], [4, s5]].forEach(([q, ok]) => { if (ok === left(q).length > 0) add(quiet, `${q + 1}-qadam ${ok ? "o'tdi, panel esa ish qoldi deydi" : "o'tmadi, panel jim"}`, id); });
    if (left(0).length || left(1).length) add(quiet, '1-2 qadam qatorlari', id); if (!s6 && !left(5).some(x => x.bad)) add(quiet, "POST xatosi panelda yo'q", id); if (!s5 && S.load > 800) add(dead, '800 W ham yetmaydi', id);
    if (s3 && s4 && s5 && !s6 && I.some(x => x.err && x.k !== 'card')) add(dead, '3-5 o\'tdi, POST kutilmagan xato: ' + I.find(x => x.err).t, id);
  } }
}
console.log(n, 'kombinatsiya'); for (const [k, v] of dead) console.log('TUZOQ', k, v.n, '·', v.w); for (const [k, v] of quiet) console.log('XATO', k, v.n, '·', v.w);
if (!dead.size && !quiet.size) console.log('hammasi joyida'); process.exit(dead.size || quiet.size ? 1 : 0);
