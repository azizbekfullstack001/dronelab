// Netlify belgisi: do'kon, kuzatuv markazi, kabel oynalari, port paneli va kompyuter ekrani tugmalarini yopmasin
import run from './ui-badge.js';
const wait = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s);
export default async function () {
  const o = window.__oxu, bad = [], seen = []; if (innerWidth <= 860 || innerHeight <= 520) document.body.classList.add('touch'); $('#help')?.classList.remove('on');
  const f = document.createElement('iframe'); f.id = 'nl-badge-frame'; f.style.cssText = 'position:fixed;right:0;bottom:0;width:197px;height:64px;border:0;z-index:2147483645'; document.body.append(f);
  const shut = async () => { for (const s of ['.bld-x', '.cv-x', '.asm-x', '.pp-x', '#modX']) { const e = [...document.querySelectorAll(s)].find(x => x.offsetWidth); if (e) { e.click(); await wait(250); } } };
  const see = async (n, open, sel, close = shut) => { try { await open(); await wait(700); for (const e of document.querySelectorAll('#mod *, .bld *, .cv *')) if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = 1e6; await wait(120); const e = sel && [...document.querySelectorAll(sel)].find(x => x.offsetWidth); if (sel && !e) bad.push(n + ': ochilmadi'); else seen.push(n); bad.push(...(await run()).bad.map(x => n + ': ' + x)); } catch (e) { bad.push(n + ': XATO ' + e.message); } try { await close(); } catch (e) { bad.push(n + ' yopish: ' + e.message); } await wait(250); };
  o.lessons.close(); const srv = o.net.byName('Server0'), pc = o.items.find(i => i.dev && i.dev.name === 'PC1');
  await see('dokon', () => o.lab215.openShop(), '.bld');
  await see('kuzatuv', () => o.cctv.open(srv), '.cv');
  await see('kabel tanlash', () => o.cableChooser(), '#mod .dlg');
  await see('kabellar', () => o.cableManager(), '#mod .dlg');
  await see('port paneli', () => o.openPorts(pc), null);
  await see('kompyuter', () => { o.useComputer(pc); return (async () => { for (let k = 0; k < 90 && !$('#osExit')?.offsetWidth; k++) await wait(100); await wait(800); })(); }, '#os', () => { o.closeComputer(); return (async () => { for (let k = 0; k < 60 && ($('#osExit')?.offsetWidth || o.busy); k++) await wait(100); })(); });
  f.remove(); return { ekran: `${innerWidth}x${innerHeight}`, seen, bad };
}
