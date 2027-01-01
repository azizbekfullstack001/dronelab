// classroom.html?test&demo=1: qolgan kabel va o'rnatish mashg'ulotlari 3D xonada, FAQAT panel aytgani bilan. Yurish — «Olib borish» tugmasi, kabel turi va porti — paneldagi qatordan.
// await (await import('/tools/tests/ui-lessons-walk.js')).default({ L9: ['sg105e'], L7: ['r2911', 's2960', 'srv640'] })
export default async function (jobs = { L1: [], L2: [], L4: [], L9: ['s2960'], L7: ['r2911', 's3560', 'srv640'] }) {
  const o = window.__oxu, L = o.lab215, n = o.net, { port, portKind, nic, ping, CABLE_KIND } = await import('/js/net/engine.js'), { micro } = await import('/js/oxu/microsteps.js'), { cmdOf } = await import('/js/oxu/lessons.js'), { IOS } = await import('/js/net/ios.js');
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], tick = () => new Promise(r => setTimeout(r, 0)), D = x => n.byName(x), out = {};
  $('#help').classList.remove('on'); if ($('#mis').style.display === 'none') o.lessons.open(); if (!$('#bCam').textContent.includes('1-')) $('#bCam').click();
  const until = async (f, sec = 30) => { for (let k = 0; k < sec * 30; k++) { if (f()) return true; o.step(1 / 30); if (k % 10 === 0) await tick(); } return !!f(); }, run = s => until(() => false, s), key = c => { for (const t of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true })); };
  const LS = () => n.extra.lesson, cur = () => { const e = $('#misList .mc li.cur > span:last-child > span'); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, full = () => { const e = $('#misList .mc li.cur > span:last-child'); return LS().done.length + '|' + (e ? e.textContent : ''); }, shut = () => { const x = $('.bld-ov.on .bld-x'); if (x) x.click(); const p = $('.pp-x'); if (p) p.click(); $('#mod').classList.remove('on'); }, btn = re => $$('button').find(b => re.test(b.textContent) && b.offsetParent !== null && !b.disabled);
  // qurilmani shkafga qo'yish (o'rnatish oynasining o'zi ui-lesson.js da sinaladi)
  const put = (slot, box) => { const b = JSON.parse(JSON.stringify(L.st)); if (slot) b.slots.push(slot); if (box) b.inv = b.inv.filter(x => x.id !== box.id); L.sync(b); L.save(); n.emit('topo'); };
  for (const [id, picks] of Object.entries(jobs)) {
    const bad = [], log = []; shut(); o.dropCable && o.dropCable(true); L.reset(); L.st.inv.length = 0; await until(() => !o.busy, 5); const les = o.LESSONS.find(l => l.id === id); o.lessons.catalog(id); await run(0.2); btn(/^Boshidan boshlash$|^Boshlash$/).click(); o.tp(-1.7, 0, 2.9); await run(1);
    const lead = async () => { shut(); await until(() => !o.busy, 5); await run(0.6); const b = $('.wh-b .ab'); if (!b || b.disabled) return; const t = o.gps.resolve(); if (!t) return bad.push('yo\'l yo\'q — ' + cur()); b.click(); await until(() => { const s = t.it.stand, p = o.P.position; return Math.hypot(p.x - s.x, p.z - s.z) < 0.4 && Math.abs(p.y - s.y) < 0.6; }, 90); await run(0.6); if (o.P.position.distanceTo(t.it.stand) > 1) bad.push(`yetib bormadi (${t.it.id}) — ` + cur()); };
    let stuck = 0;
    for (let g = 0; g < 90 && LS().done.length < les.steps.length; g++) {
      await run(0.7); const k = LS().done.length, S = les.steps[k], q = cur(), st = full(), tx = S.t.replace(/<[^>]+>/g, ''); log.push(`${k + 1}: ${q || tx.slice(0, 50)}`);
      try {
        if (/kabelni oling|^Kabel qutisidan/.test(q || tx)) { const ty = /esishgan/.test(q || tx) ? 'cross' : 'straight'; await lead(); key('KeyE'); await run(0.4); if (!$('#mod').classList.contains('on')) bad.push('kabel stendi ochilmadi — ' + q); shut(); o.takeCable(ty, 'cat6'); }
        else if (/uchini|↔/.test(q) || (id === 'L1' && k < 3)) { await lead(); const near = o.near, d = /uchini (\S+)/.exec(q), names = d ? [d[1]] : null, dv = names ? D(names[0]) : near.dev || D((near.devs || [])[0]); if (names && !(near && (near.dev === dv || (near.devs || []).includes(names[0])))) bad.push(`yo'l boshqa joyga olib bordi: ${near && near.id} — ${q}`); const P = [...dv.ifaces.values()].filter(p => !p.link && portKind(p) === 'eth'), p = P.find(x => q.includes(x.name)) || P[0]; o.plugPort(p); await run(1); await until(() => !o.busy, 4); }
        else if (/sotib oling/.test(q || tx)) { await lead(); key('KeyE'); await run(0.4); for (const pid of picks) { const pr = L.prod(pid), c = { router: /^Routerlar/, switch: /^Kommutatorlar/, server: /^Serverlar/ }[pr.cat]; $$('.bld-cats button').find(b => c.test(b.textContent.trim())).click(); $$('.bld-item').find(e => e.querySelector('.row b').textContent === pr.name).querySelector('.row button').click(); await run(0.2); } }
        else if (id === 'L9' && k === 0) { if (/stoliga/.test(q)) { await lead(); key('KeyE'); await run(0.4); } else $$('.bld-cats button').find(b => /Kommutatorlar/.test(b.textContent)).click(); }
        else if (/asboblarni oling/.test(q)) { await lead(); key('KeyE'); await run(0.4); btn(/Hammasini sumkaga/).click(); await run(0.4); shut(); }
        else if (/mahkamla|qutidan|Qutilarni|shkafidagi yashil/.test(q)) {
          if (!L.st.belt.length) { L.st.belt.push('pliers', 'screwdriver', 'drill', 'cage', 'crimper'); } const un = L.st.slots.find(s => !s.secured);
          if (un) { if (!$('.bld-hole')) { L.openRack && L.openRack(un.r ? L.racks.find(r => r.it.id === un.r) || undefined : undefined); await run(0.4); } un.secured = true; put(); n.emit('topo'); shut(); }
          else if (L.st.inv.length || L.carrying) { const it = L.st.inv.find(i => true); shut(); const pr = L.carrying || L.prod(it.pid), i = 1 + Math.max(0, ...L.st.slots.map(s => s.id)), R = id === 'L9' ? 'cab114' : undefined; let j = 1; while (D(pr.pre + j)) j++; const u = 1 + L.st.slots.filter(s => (s.r || '') === (R || '')).reduce((a, s) => Math.max(a, s.u + L.prod(s.pid).u - 1), 0); put({ id: 100 + i, u, pid: pr.id, name: pr.pre + j, secured: true, ...(R ? { r: R } : {}) }, it); await run(0.5); if (!D(pr.pre + j)) { bad.push('o\'rnatilmadi: ' + pr.name); break; } }
        } else {
          const cmds = cmdOf(S, n) || [], ios = cmds.some(c => /^(enable|configure)/.test(c)); await lead();
          if (ios) { const r = L.st.slots.find(s => s.name.startsWith('RTR')).name, d = D(r); d.cli ||= new IOS(d, () => { }); (n.extra.lap ||= {})[r] = 1; for (const c of cmds) { d.cli.line ? d.cli.line(c) : d.cli.exec(c); await run(0.1); } }
          else if (/ping/.test(tx)) { const a = id === 'L7' ? L.st.slots.find(s => s.name.startsWith('SRV')).name : (/^(PC\d+)/.exec(tx) || [])[1]; for (const m of tx.matchAll(/(\d+\.\d+\.\d+\.\d+)/g)) { let R; ping(D(a), m[1], { count: 2, onDone: x => { R = x; } }); await until(() => R, 20); (n.extra.pings ||= {})[`${a}>${m[1]}`] = R && R.some(x => x.type === 'reply') ? 1 : 0; } }
          else if (/fayl/i.test(tx)) (n.extra.sent ||= {})['file:PC1>Server0'] = 1;
          else { const set = (x, ip, gw) => { Object.assign(nic(D(x)), { ip, mask: '255.255.255.0' }); if (gw) D(x).gateway = gw; }; if (id === 'L7') set(L.st.slots.find(s => s.name.startsWith('SRV')).name, '192.168.50.10', '192.168.50.1'); else for (const m of tx.matchAll(/(PC\d+|Server0)[^.\d]*?(192\.168\.10\.\d+|\.\d+)/g)) set(m[1], m[2].startsWith('.') ? '192.168.10' + m[2] : m[2]); n.emit('topo'); }
          await run(0.5); n.emit('topo');
        }
      } catch (e) { bad.push(`${q || tx.slice(0, 50)} — ${e.message}`); }
      await until(() => full() !== st, 8); if (full() === st) { bad.push('oldinga siljimadi — ' + st); if (++stuck > 1) break; } else stuck = 0;
    }
    out[id] = { qadam: `${LS().done.length}/${les.steps.length}`, bad, ...(bad.length ? { log } : {}) };
  }
  shut(); return out;
}
