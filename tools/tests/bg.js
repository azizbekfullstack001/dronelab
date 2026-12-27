// Sinovlarni orqadagi oynada ham to'liq tezlikda yurgizish: brauzer yashirin oynada setTimeout ni sekinlashtiradi, Worker dagi taymer esa sekinlashmaydi.
// Ishlatish: await (await import('/tools/tests/bg.js')).start({ rack: () => import('/tools/tests/ui-rack.js').then(m => m.default()) }) → natijalar window.__R da
export function fastTimers() {
  if (window.__fastT) return; window.__fastT = 1;
  const w = new Worker(URL.createObjectURL(new Blob(['const m=new Map();onmessage=e=>{const[k,id,ms]=e.data;if(k==="c"){clearTimeout(m.get(id));m.delete(id)}else m.set(id,setTimeout(()=>{m.delete(id);postMessage(id)},ms))}'], { type: 'text/javascript' })));
  const cb = new Map(), ct = window.clearTimeout.bind(window); let n = 1e9;
  w.onmessage = e => { const f = cb.get(e.data); cb.delete(e.data); if (f) f(); };
  window.setTimeout = (f, ms = 0, ...a) => { const id = ++n; cb.set(id, () => f(...a)); w.postMessage(['s', id, ms]); return id; };
  window.clearTimeout = id => { if (cb.delete(id)) w.postMessage(['c', id]); else ct(id); };
}
export function start(jobs) {
  fastTimers(); const R = window.__R = {};
  return (async () => { for (const [n, f] of Object.entries(jobs)) { const t = performance.now(); try { R[n] = await f(); } catch (e) { R[n] = 'ERR ' + e.message; } R[n + '_s'] = Math.round((performance.now() - t) / 1000); } R.done = 1; })();
}
// 3D sahna to'liq yuklangunicha kutadi
export async function ready() { for (let k = 0; k < 400 && !window.__oxu; k++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 1200)); }
