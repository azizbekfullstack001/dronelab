// Brauzerda (network.html?test) ishlaydi: har bir model qo'yiladi, oynasidagi hamma vkladka, bo'lim, xizmat va ilova ochiladi.
// Konsol: const r = await (await import('/tools/tests/ui-devices.js')).default(); r
export default async function (i18n) {
  // DOM ga null yoki undefined matn bo'lib tushgan bo'lsa (masalan, append(null))
  const bareNull = root => { const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let x; while ((x = tw.nextNode())) if (/^(null|undefined)$/.test(x.textContent.trim())) return true; return false; };
  const miss = new Set(), grab = () => { if (i18n) for (const s of window.__i18n.collect()) miss.add(s); };
  const { SKUS } = await import('/js/net/catalog.js'), net = window.__net, L = window.__lab, bad = [], wait = ms => new Promise(r => setTimeout(r, ms)); let n = 0, opened = 0;
  const err = e => bad.push(cur + ': ' + (e.message || e.reason || e)); let cur = ''; addEventListener('error', err); addEventListener('unhandledrejection', err); const ce = console.error; console.error = (...a) => { bad.push(cur + ' console: ' + a.map(x => x && x.message || x).join(' ').slice(0, 160)); };
  net.load({ devices: [], links: [] });
  for (const k of SKUS) {
    if (k.on === false) { bad.push(k.id + ': katalogda o\'chiq'); continue; } cur = k.id; const d = net.add(k.type, 300 + (n % 8) * 90, 150 + Math.floor(n / 8) * 80, 'T' + n++, k.id);
    try {
      L.openWin(d); const win = [...document.querySelectorAll('.dwin')].pop(), tabs = () => [...win.querySelectorAll('.dwin-tabs button')]; if (!tabs().length) bad.push(k.id + ': vkladka yo\'q');
      for (let t = 0; t < tabs().length; t++) {
        const b = tabs()[t], nm = b.textContent; cur = k.id + ' / ' + nm; b.click(); opened++; grab(); const body = win.querySelector('.dwin-body'); if (!body.children.length) bad.push(cur + ': bo\'sh oyna'); if (/undefined|NaN|\[object/.test(body.textContent) || bareNull(body)) bad.push(cur + ': matnda ' + (body.textContent.match(/.{0,20}(undefined|NaN|\[object).{0,20}/) || ['alohida "null" matni'])[0]);
        const nav = () => [...win.querySelectorAll('.cfg-nav button')]; for (let i = 0; i < Math.min(nav().length, 14); i++) { cur = `${k.id} / ${nm} / ${nav()[i].textContent}`; nav()[i].click(); opened++; grab(); if (/undefined|NaN|\[object/.test(body.textContent) || bareNull(body)) bad.push(cur + ': matnda undefined/NaN/null'); }
        const sub = () => [...body.querySelectorAll(':scope > .gs-btns button')]; if (d.wlc || d.cloud) for (let i = 0; i < sub().length; i++) { cur = `${k.id} / ${nm} / ${sub()[i].textContent}`; sub()[i].click(); opened++; grab(); }
        if (nm === 'Desktop' || b.dataset.k === 'Desktop') { const apps = () => [...body.querySelectorAll('.desk2 button:not(.off)')]; const N = apps().length; for (let i = 0; i < N; i++) { const a = apps()[i]; cur = `${k.id} / ${a.textContent}`; a.click(); opened++; grab(); document.querySelectorAll('.pdumodal').forEach(m => m.remove()); if (/undefined|NaN|\[object/.test(body.textContent) || bareNull(body)) bad.push(cur + ': matnda undefined/NaN/null'); const bk = body.querySelector('.app-back'); if (bk) bk.click(); else { b.click(); } if (!apps().length) b.click(); } }
      }
      win.querySelector('.dwin-head .x').click();
    } catch (e) { bad.push(cur + ' XATO: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
    if (n % 12 === 0) await wait(0);
  }
  await wait(300); removeEventListener('error', err); removeEventListener('unhandledrejection', err); console.error = ce; net.load({ devices: [], links: [] });
  return { models: n, opened, bad: [...new Set(bad)], miss: [...miss] };
}
