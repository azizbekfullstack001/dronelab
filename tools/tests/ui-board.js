// Doska sinovi (classroom.html?demo=1&test): const m = await import('/tools/tests/ui-board.js'); await m.run()
export async function run() {
  const o = window.__oxu, B = o.boards, R = [], T = (n, c, x = '') => R.push((c ? 'ok   ' : 'XATO ') + n + (c ? '' : ' ' + x)), W = ms => new Promise(r => setTimeout(r, ms)), $ = q => document.querySelector(q), draw3 = o.renderer.render; o.renderer.render = () => { };
  const f = () => $('.bd-face'), H = () => B.byId[B.ui.id].H, ev = (t, [x, y], id = 1, x2 = {}) => { const r = f().getBoundingClientRect(); $('.bd-stage').dispatchEvent(new PointerEvent(t, { clientX: r.left + x / 1600 * r.width, clientY: r.top + y / H() * r.height, pointerId: id, button: 0, bubbles: true, ...x2 })); }, drag = (p, x2) => { ev('pointerdown', p[0], 1, x2); for (const q of p.slice(1)) ev('pointermove', q, 1, x2); ev('pointerup', p[p.length - 1], 1, x2); }, tool = t => { $(`.bd-dock [data-t=${t}]`).click(); }, key = (code, k, x = {}) => window.dispatchEvent(new KeyboardEvent('keydown', { code, key: k, bubbles: true, cancelable: true, ...x })), pick = k => $(`.bd-pop [data-s=${k}]`).click();
  const px = (s, x, y) => { const L = s.lay; return L ? [...L.out.g.getImageData(Math.round(x * L.K), Math.round(y * L.K), 1, 1).data] : null; };
  try {
    for (const s of B.list) B.op(s.id, { k: 'clr', bg: null }); const id = 'sb-214', s = B.byId[id];
    // E tugmasi bilan yurib borib ochish
    o.tp(-9.5, 0, 1.15); const it = B.items.find(i => i.surf.id === id); o.interact(it, 'E'); for (let i = 0; i < 60 && !$('.bd-ov'); i++) { o.step(0.1); await W(40); } T("E: oldiga borib ochiladi", !!$('.bd-ov')); if (!$('.bd-ov')) B.open(id);
    if ($('.bd-dock [data-t=smart]').getAttribute('aria-checked') === 'true') tool('smart'); if ($('.bd-dock [data-t=snap]').getAttribute('aria-checked') === 'true') tool('snap');
    tool('pen'); drag([[100, 100], [200, 160], [300, 100], [420, 180]]); T('marker', s.b.o.length === 1 && s.b.o[0].t === 'pen');
    B.paint(s); T('3D ekranda chiziq', px(s, 200, 130 + 15) !== null && s.lay.m.parent === o.bld.levels[0]); const w0 = px(s, 1000, 800); T('oq fon', w0 && w0[0] > 240 && w0[3] === 255, JSON.stringify(w0));
    tool('shape'); pick('rect'); drag([[500, 200], [700, 300]]); T("to'rtburchak", s.b.o[1]?.t === 'rect' && Math.abs(s.b.o[1].p[2] - 700) < 3); drag([[800, 200], [900, 260]], { shiftKey: true }); { const p = s.b.o[2].p; T('Shift: kvadrat', Math.abs((p[2] - p[0]) - (p[3] - p[1])) < 0.5); }
    ev('pointerdown', [1200, 200]); ev('pointerup', [1200, 200]); T('bir bosishda shakl', s.b.o[3]?.p[2] - s.b.o[3]?.p[0] === 200);
    for (const k of ['line', 'arrow', 'arrow2', 'ell', 'tri', 'rtri', 'dia', 'hex', 'star', 'cube', 'cyl']) { const n = s.b.o.length; tool('shape'); pick(k); drag([[300, 500], [420, 600]]); if (s.b.o.length !== n + 1 || s.b.o[n].t !== k) T('shakl ' + k, false); } T('12 xil shakl', s.b.o.length === 15);
    for (const k of ['pc', 'switch', 'router', 'server', 'ap', 'cloud', 'phone', 'cam']) { tool('dev'); pick(k); drag([[900, 500], [1040, 620]]); } T('8 tarmoq belgisi', s.b.o.filter(q => q.t === 'dev').length === 8);
    const n = s.b.o.length; key('KeyZ', 'z', { ctrlKey: true }); T('Ctrl+Z', s.b.o.length === n - 1); key('KeyY', 'y', { ctrlKey: true }); T('Ctrl+Y', s.b.o.length === n);
    tool('text'); ev('pointerdown', [150, 700]); ev('pointerup', [150, 700]); await W(30); const a = $('.bd-text'); a.value = 'VLAN 10 — talabalar'; a.dispatchEvent(new Event('input')); a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); const tx = s.b.o.find(q => q.t === 'text'); T('matn', tx?.s === 'VLAN 10 — talabalar');
    tool('sel'); ev('pointerdown', [200, 700]); ev('pointermove', [300, 760]); ev('pointerup', [300, 760]); const t2 = s.b.o.find(q => q.t === 'text'); T('siljitish', Math.abs(t2.p[0] - tx.p[0] - 100) < 3, JSON.stringify([tx.p, t2.p])); T('tanlov tugmalari', $('.bd-sel').style.display !== 'none'); key('Delete', 'Delete'); T('Delete', !s.b.o.some(q => q.t === 'text'));
    tool('er'); drag([[250, 130], [260, 135], [600, 200]]); B.paint(s); T("o'chirgich 3D da", s.b.o.some(q => q.t === 'er') && (p => p && p[0] > 230)(px(s, 600, 201)));
    tool('smart'); { const c = []; for (let i = 0; i <= 50; i++) c.push([1300 + 100 * Math.cos(i / 8) + 3 * Math.sin(i), 650 + 98 * Math.sin(i / 8)]); drag(c); } T('aqlli qalam: doira', s.b.o[s.b.o.length - 1].t === 'ell'); tool('smart');
    const k0 = s.b.o.length; ev('pointerdown', [400, 400], 1); ev('pointerdown', [800, 400], 2); ev('pointermove', [300, 400], 1); ev('pointermove', [1000, 400], 2); T('ikki barmoq: kattalashadi', /scale\((1\.[1-9]|[2-6])/.test($('.bd-frame').style.transform), $('.bd-frame').style.transform); ev('pointerup', [300, 400], 1); ev('pointerup', [1000, 400], 2); T("ikki barmoq chizib qo'ymaydi", s.b.o.length === k0);
    T('saqlandi', JSON.stringify(o.net.extra.boards[id].o.length) === String(k0)); key('Escape', 'Escape'); await W(250); T('Esc yopadi', !$('.bd-ov'));
    const saved = JSON.parse(JSON.stringify(o.net.extra.boards)); B.load(null, true, null); T("almashtirish: bo'sh", !s.b.o.length); B.load(saved, true); T('qayta yuklash', s.b.o.length === k0); B.load({ [id]: { v: 1, o: [] } }, false); T("eski holat yangisini o'chirmaydi", s.b.o.length === k0);
    B.op(id, { k: 'clr', bg: null }); B.paint(s); T("tozalansa asl tasvir qaytadi", !s.lay);
    // marker doskasi
    const wb = B.byId['wb-214']; B.open('wb-214'); tool('pen'); drag([[1200, 500], [1400, 560]]); B.paint(wb); { const p = px(wb, 1000, 600); T('marker doskasi: eski yozuv ustida', wb.b.o.length === 1 && p && p[3] === 0); } $('.bd-hist button:nth-child(3)').click(); B.paint(wb); T('tozalansa toza oq doska', !wb.b.o.length && px(wb, 200, 100)?.[0] > 240); B.close(); B.op('wb-214', { k: 'clr', bg: null });
  } catch (e) { R.push('XATO istisno ' + e.stack); } finally { B.close(); o.renderer.render = draw3; }
  return R;
}
