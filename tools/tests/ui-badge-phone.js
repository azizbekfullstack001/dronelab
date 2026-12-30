// 3D xonaning har bir to'liq ekranli oynasi Netlify belgisi ostida tugma qoldirmasligini tekshiradi (ui-badge.js ustiga)
import run from './ui-badge.js';
const wait = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s);
export default async function () {
  const o = window.__oxu, out = {}; if (innerWidth <= 860 || innerHeight <= 520) document.body.classList.add('touch'); $('#help')?.classList.remove('on');
  const f = document.createElement('iframe'); f.id = 'nl-badge-frame'; f.style.cssText = 'position:fixed;right:0;bottom:0;width:197px;height:64px;border:0;z-index:2147483645'; document.body.append(f);
  const see = async (n, open, close) => { try { await open(); await wait(700); for (const e of document.querySelectorAll('#mis *, #mod *, #map3 *')) if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = 1e6; await wait(150); out[n] = (await run()).bad; } catch (e) { out[n] = ['XATO ' + e.message]; } try { await close?.(); } catch (e) { out[n].push('yopish: ' + e.message); } await wait(300); };
  await see('xona', () => o.lessons.close());
  await see('mashgulot', () => o.lessons.open(), () => o.lessons.close());
  await see('cli', () => o.openWin(o.net.byName('SW1')), () => o.DW.closeWin([...o.DW.wins.values()][0]));
  await see('doska', () => o.boards.open('sb-214'), () => o.boards.close());
  await see('xarita', () => o.map3.open(), () => o.map3.close());
  await see('katalog', () => $('#misAll')?.click(), () => $('#modX')?.click());
  await see('mashgulot sahifasi', () => { $('#misAll')?.click(); $('#mod .ct-i')?.click(); }, () => $('#modX')?.click());
  o.lessons.close(); const g = $('#gps'), keep = [...g.querySelectorAll('.gp-t > *')].map(e => [e, e.textContent]);
  const gc = g.className; g.className = 'notr on'; g.style.setProperty('display', 'flex', 'important'); keep.forEach(([e], i) => { if (i < 2) e.textContent = ['1/6 · Kabel stendi: Kesishgan (to\'q sariq) kabelni oling', '2-qavat, 214 Kompyuter tarmoqlari laboratoriyasi · 4 m'][i]; }); await wait(60);
  const q = s => { const e = $(s), r = e && e.getBoundingClientRect(); return r && r.width ? r : null; }, G = q('#gps'); out.marshrut = [];
  if (!G) out.marshrut.push('korinmadi'); else for (const s of ['.prefs.float', '.room-btn.float', '.auth-chip.float', '#radar', '#misOpen']) { const r = q(s); if (r && r.left < G.right && r.right > G.left && r.top < G.bottom && r.bottom > G.top) out.marshrut.push('#gps × ' + s); }
  const C = ['#radar', '.prefs.float', '.room-btn.float', '.auth-chip.float', '.bld-belt', '#hint', '#mis', '.vpad .act'].map(s => [s, q(s)]).filter(x => x[1]); out.ustma = [];
  C.forEach(([a, x], i) => C.slice(i + 1).forEach(([b, y]) => { if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) out.ustma.push(a + ' × ' + b); }));
  g.className = gc; g.style.display = ''; keep.forEach(([e, t]) => { e.textContent = t; }); f.remove(); return { ekran: `${innerWidth}x${innerHeight}`, bad: Object.entries(out).flatMap(([k, v]) => v.map(x => k + ': ' + x)), oynalar: Object.keys(out).length };
}
