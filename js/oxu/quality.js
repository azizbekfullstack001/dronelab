// Tasvir tiniqligi: chizilgan (canvas) teksturalar kompyuterda ikki baravar zichlikda, telefonda (xotirasi kam) oddiy zichlikda tayyorlanadi.
import * as THREE from 'three';
export const COARSE = typeof matchMedia === 'function' && (matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600);
// Kuchsiz videokarta (noutbukdagi o'rnatilgan Intel, eski telefon) o'zi aniqlanadi; Boshqaruv oynasida qo'lda ham tanlanadi: auto | lite | high
export const GFX = (() => { try { return localStorage.getItem('lab.gfx') || 'auto'; } catch { return 'auto'; } })();
export const setGFX = v => { try { v === 'auto' ? localStorage.removeItem('lab.gfx') : localStorage.setItem('lab.gfx', v); } catch { } location.reload(); };
const weak = () => { try { if ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4) return true; const c = document.createElement('canvas').getContext('webgl2'); if (!c) return true; const x = c.getExtension('WEBGL_debug_renderer_info'), n = x ? c.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; c.getExtension('WEBGL_lose_context')?.loseContext(); return /Intel(?!.*Arc)|SwiftShader|llvmpipe|Basic Render|Mali-[TG][3-7]\d\b|Adreno \(TM\) [1-6]\d\d|PowerVR/i.test(n); } catch { return false; } };
export const LITE = GFX === 'lite' || (GFX !== 'high' && typeof document !== 'undefined' && (COARSE || weak()));
export const HQ = COARSE ? 1 : LITE ? 1.25 : 2, ANISO = LITE ? 4 : 16, MAXTEX = LITE ? 2048 : 4096;
// w × h — chizuvchi kod ishlatadigan o'lcham; haqiqiy canvas K marta zichroq bo'ladi, chizish kodi o'zgarmaydi
export function hqCanvas(w, h, k = HQ, opt) {
  const c = document.createElement('canvas'), K = Math.max(0.5, Math.min(COARSE ? Math.min(k, 1) : k, MAXTEX / Math.max(w, h))); c.width = Math.round(w * K); c.height = Math.round(h * K);
  const g = c.getContext('2d', opt); g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0); g.imageSmoothingQuality = 'high'; return { c, g, K };
}
// Rasmli tekstura: fayl yordamchi oqimda ochiladi (asosiy oqim qotmaydi), bir xil rasm esa videokartaga bir marta yuklanadi
const files = new Map(), waiting = new Set();
export function texLoad(url) {
  const t = new THREE.Texture(); let f = files.get(url);
  if (!f) {
    files.set(url, f = { source: t.source, users: [], ok: false }); const F = f, put = d => { F.source.data = d; F.ok = true; for (const u of F.users) u.needsUpdate = true; F.users.length = 0; };
    const img = () => new Promise(r => { const i = new Image(); i.onload = () => { put(i); r(); }; i.onerror = () => r(); i.src = url; });
    const job = (async () => { try { const r = await fetch(url); if (!r.ok) throw 0; put(await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); } catch { await img(); } })(); waiting.add(job); job.finally(() => waiting.delete(job));
  }
  t.source = f.source; if (f.ok) t.needsUpdate = true; else f.users.push(t); return t;
}
// mayda donador naqsh (devor, pol): n ta nuqta birma-bir emas, bitta rasm bo'lib chiziladi (480 ming chizish o'rniga 9 ta)
export function grain(g, w, h, a, n) {
  const W = g.canvas.width, H = g.canvas.height, c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), im = q.createImageData(W, H), u = new Uint32Array(im.data.buffer); n *= HQ * HQ;
  for (let i = 0; i < n; i++) { const k = Math.random() * H * W | 0, v = Math.random() < 0.5 ? 0 : 0xffffff, m = Math.random() * a * 255; u[k] = m << 24 | v; if ((k + 1) % W) u[k + 1] = m * 0.5 << 24 | v; if (k + W < u.length) u[k + W] = m * 0.5 << 24 | v; }
  q.putImageData(im, 0, 0); g.drawImage(c, 0, 0, w, h);
}
// Birinchi kadr qotmasin: shaderlar yonma-yon tayyorlanadi, ko'rinadigan teksturalar esa yuklash oynasi ortida bittalab uzatiladi
export async function warmUp(renderer, scene, camera, onProgress = () => {}, floor = null) {
  await Promise.race([Promise.all([...waiting]), new Promise(r => setTimeout(r, 6000))]);
  const back = floor ? floor() : null;       // shu qavatning hamma xonalari: eshikdan kirganda qotmaydi
  const T = new Set(), K = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'aoMap', 'bumpMap', 'lightMap'], nap = () => new Promise(r => setTimeout(r, 0));
  scene.traverseVisible(o => { if (o.isMesh) for (const m of [].concat(o.material)) for (const k of K) if (m[k] && m[k].image) T.add(m[k]); });
  // avval faqat ko'rinib turgan narsalarning shaderlari; qolgan xona va qavatlarniki keyin, talaba ishlayotganda
  const see = []; scene.traverseVisible(o => { if (o.material) see.push(o); });
  const prog = renderer.compileAsync({ traverse: f => see.forEach(f), traverseVisible: () => {} }, camera, scene), list = [...T]; let t = performance.now(), done = 0, q = 0; onProgress(0); prog.catch(() => {});
  const put = async () => {
    while (q < list.length) {
      const x = list[q++], im = x.image;
      if (im.complete !== false && (x.image.width || 0)) renderer.initTexture(x);
      done++; if (performance.now() - t > 24) { onProgress(done / list.length); globalThis.loadGuard?.beat(); await nap(); t = performance.now(); }
    }
  };
  const mk = n => performance.mark('oxu- ' + n); prog.then(() => mk('shader'), () => {}); await Promise.all([put(), put(), put(), put()]); mk('tekstura');
  await Promise.race([prog, new Promise(r => setTimeout(r, 15000))]); await nap(); const cul = []; scene.traverseVisible(o => { if (o.frustumCulled && (o.isMesh || o.isLine || o.isSprite)) { cul.push(o); o.frustumCulled = false; } }); renderer.render(scene, camera); for (const o of cul) o.frustumCulled = true; back && back(); await nap(); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); mk('chizish'); await nap(); onProgress(1);
}
// Boshqa qavatlarning shader va rasmlari: talaba to'xtab turganda bittalab tayyorlanadi, o'yinni qotirmaydi
export function warmRest(renderer, scene, camera, calm = () => true) {
  const K = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap'], seen = new Set(), rest = [], tex = new Set(), jobs = []; scene.traverseVisible(o => { for (const m of [].concat(o.material || [])) seen.add(m); });
  scene.traverse(o => { const ms = [].concat(o.material || []); if (ms.some(m => !seen.has(m))) { rest.push(o); for (const m of ms) { seen.add(m); for (const k of K) if (m[k]) tex.add(m[k]); } } });
  for (let i = 0; i < rest.length; i += 3) { const q = rest.slice(i, i + 3); jobs.push(() => renderer.compile({ traverse: f => q.forEach(f), traverseVisible: () => {} }, camera, scene)); } if (!COARSE) for (const x of tex) jobs.push(() => { const im = x.image; if (im && im.complete !== false && im.width) renderer.initTexture(x); });
  let wait = 0; const step = () => { if (!jobs.length) return; if (!calm() && wait < 12) { wait++; return setTimeout(step, 250); } wait = 0; const t = performance.now(); while (jobs.length && performance.now() - t < 6) try { jobs.shift()(); } catch { } setTimeout(step, 90); }; setTimeout(step, 2500);
}
