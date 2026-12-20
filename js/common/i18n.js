// Interfeys tili: o'zbek (asl), ingliz, rus. Matnlar kod ichida o'zbekcha yozilgan — bu modul DOM dagi matn va
// title/placeholder/aria-label larni lug'at bo'yicha almashtiradi (asl nusxa eslab qolinadi), keyin qo'shilgan elementlarni ham.
// Lug'at qatori: uz|en|ru. uz bo'sh bo'lsa — bu inglizcha (Packet Tracer) atama, faqat ruschaga o'giriladi.
const D = { en: new Map(), ru: new Map() }, RX = [];
export function addRaw(raw) {
  for (const line of raw.split('\n')) { const p = line.split('|'); if (p.length !== 3 || !p[0]) continue; D.en.set(p[0], p[1]); D.ru.set(p[0], p[2]); if (p[1] !== p[0] && !D.ru.has(p[1])) D.ru.set(p[1], p[2]); }
}
export function addRx(list) { RX.push(...list); }
export const LANGS = [['uz', "O'zbekcha"], ['en', 'English'], ['ru', 'Русский']];
const KEY = 'lab.lang';
export let LANG = (() => { try { return localStorage.getItem(KEY) || localStorage.getItem('netlab.lang') || 'uz'; } catch { return 'uz'; } })();
export const missing = new Set();
const COLLECT = /[?&]i18n=collect/.test(location.search);
export function t(s) {
  if (LANG === 'uz' || !s) return s;
  const k = s.trim(); if (!k) return s;
  let r = D[LANG].get(k);
  if (r == null) for (const [re, o] of RX) { const m = re.exec(k); if (m) { r = o[LANG].replace(/\$(\d)/g, (_, i) => { const g = m[+i] || ''; return D[LANG].get(g) ?? g; }); break; } }
  if (r == null) { const m = k.match(/^(\S{1,2} )(.+)$/); if (m && D[LANG].has(m[2])) r = m[1] + D[LANG].get(m[2]); }
  if (r == null && COLLECT && /[A-Za-z]{2}/.test(k)) missing.add(k);
  return r == null ? s : s.replace(k, r);
}
const SKIP = '.term, textarea, script, style, pre, #canvas, canvas, .notr, [contenteditable], .os-out, #osOut, #serial, .serial, .cm-editor, #code, code.keep';
const orig = new WeakMap(), mine = new WeakMap(), aorig = new WeakMap();
const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
function trText(n) {
  const cur = n.nodeValue; let o = orig.get(n);
  if (o === undefined || cur !== mine.get(n)) { o = cur; orig.set(n, o); }
  const v = t(o); mine.set(n, v); if (v !== cur) n.nodeValue = v;
}
function trAttr(e, a) {
  const cur = e.getAttribute(a); if (cur == null) return;
  let m = aorig.get(e); if (!m) aorig.set(e, m = {});
  if (!m[a] || cur !== m[a][1]) m[a] = [cur, cur];
  const v = t(m[a][0]); m[a][1] = v; if (v !== cur) e.setAttribute(a, v);
}
function walk(root) {
  if (root.nodeType === 3) { if (!root.parentElement || !root.parentElement.closest(SKIP)) trText(root); return; }
  if (root.nodeType !== 1 || root.closest(SKIP)) return;
  for (const a of ATTRS) if (root.hasAttribute(a)) trAttr(root, a);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: x => x.nodeType === 1 && x.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  let x; while ((x = w.nextNode())) { if (x.nodeType === 3) trText(x); else for (const a of ATTRS) if (x.hasAttribute(a)) trAttr(x, a); }
}
let mo = null, started = false;
const titleOrig = document.title;
const trTitle = () => { document.title = t(titleOrig); };
export function setLang(l) {
  LANG = l; try { localStorage.setItem(KEY, l); localStorage.setItem('netlab.lang', l); } catch { }
  document.documentElement.lang = l; walk(document.body); trTitle();
  document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
}
export function refresh() { if (started && LANG !== 'uz') { walk(document.body); trTitle(); } }
export function initI18n() {
  if (started) return; started = true;
  document.documentElement.lang = LANG;
  if (LANG !== 'uz') { walk(document.body); trTitle(); }
  mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') { const p = m.target.parentElement; if (p && !p.closest(SKIP) && (LANG !== 'uz' || orig.has(m.target))) trText(m.target); }
      else if (m.type === 'attributes' && !m.target.closest(SKIP)) trAttr(m.target, m.attributeName);
    }
  });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
if (typeof window !== 'undefined') window.__i18n = { t, missing, get lang() { return LANG; }, setLang, collect() { const out = new Set(); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) { if (x.parentElement && x.parentElement.closest(SKIP)) continue; const s = (orig.get(x) ?? x.nodeValue).replace(/\s+/g, ' ').trim(); if (s.length > 1 && /[A-Za-z]{2}/.test(s) && !D.en.has(s) && !RX.some(([re]) => re.test(s))) out.add(s); } for (const e of document.body.querySelectorAll('[title],[placeholder],[aria-label]')) for (const a of ATTRS) { const v = e.getAttribute(a); const s = ((aorig.get(e) || {})[a] || [v])[0]; if (s && /[A-Za-z]{2}/.test(s) && !D.en.has(s.trim()) && !RX.some(([re]) => re.test(s.trim()))) out.add(s.trim()); } return [...out]; } };
