// Laboratoriya sahifalari uchun umumiy interfeys qatlami (Dron, Avto, Saralash, Sxema, Yong'in):
//  1) sarlavha va tugmalar boshidagi rangli emoji belgilarni olib tashlaydi (toza, bir xil ko'rinish);
//  2) telefonda pastki varaq (panel) ni yig'ish/ochish tutqichi;
//  3) telefonda ekrandagi boshqaruv tugmalari (uchish va haydash) — klaviatura tugmalarini yuboradi;
//  4) Sxema laboratoriyasida «Qismlar» va «Xususiyat» siljuvchi panellari.
const $ = (s, r = document) => r.querySelector(s);
const MOB = matchMedia('(max-width: 860px), (pointer: coarse) and (max-width: 1100px)');
const LAB = ['drone', 'car', 'sort', 'circ', 'fire'].find(c => document.body.classList.contains(c));

/* ---------- 1) emoji ---------- */
const EMO = /^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️)[\p{Emoji_Presentation}\p{Extended_Pictographic}️‍]*\s*/u;
const SEL = 'h1,h2,h3,h4,b,strong,button,.btn,.toast,.title,summary,.chip,.pal-cat,.info-box,.step-head,.cp-head,.panel p,.panel li,.tab span,.ex-title,.fire-done *,.safety *,.modal-box h3,.warn-list li,a.btn';
function stripEl(el) {
  if (el.closest('textarea, pre, code, .editor, .serial, canvas, svg')) return;
  if (!el.textContent.trim().replace(EMO, '').trim()) return;   // faqat emojidan iborat tugma (masalan ovoz) — tegmaymiz
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    if (!n.nodeValue.trim()) continue;
    if (EMO.test(n.nodeValue.trimStart())) { const v = n.nodeValue.replace(/^\s*/, '').replace(EMO, ''); if (v !== n.nodeValue) n.nodeValue = v; }
    break;
  }
}
const pend = new Set(); let raf = 0;
const flush = () => { raf = 0; for (const n0 of pend) { if (!n0.isConnected) continue; const n = n0.nodeType === 3 ? n0.parentElement : n0; if (!n) continue; if (n.matches && n.matches(SEL)) stripEl(n); n.querySelectorAll && n.querySelectorAll(SEL).forEach(stripEl); } pend.clear(); };
const queue = n => { pend.add(n); if (!raf) raf = requestAnimationFrame(flush); };

/* ---------- 2) telefonda: barcha panellar bitta pastki varaqda ---------- */
function dock() {
  const stage = $('#stage'); let d = $('.sheet-dock', stage);
  if (!d) {
    d = document.createElement('div'); d.className = 'sheet-dock';
    const tg = document.createElement('button'); tg.type = 'button'; tg.className = 'sheet-tg'; tg.setAttribute('aria-label', "Panelni yig'ish yoki ochish");
    tg.onclick = () => d.classList.toggle('min'); d.append(tg); stage.append(d);
    if (matchMedia('(max-height: 520px) and (orientation: landscape)').matches) d.classList.add('min');   // gorizontal telefonda sahna katta bo'lsin
    // varaq balandligi: 3D sahna va chizmalar varaqdan yuqoridagi ko'rinadigan qismga sig'adi
    const flat = matchMedia('(max-height: 520px) and (orientation: landscape)'), sync = () => stage.style.setProperty('--dock-h', (!flat.matches && d.offsetParent && d.querySelector('.panel') ? d.offsetHeight : 0) + 'px'); flat.addEventListener('change', () => { d.classList.toggle('min', flat.matches); sync(); });        // yotiq telefonda panel yonda ochiladi
    new ResizeObserver(sync).observe(d); new MutationObserver(sync).observe(d, { childList: true }); sync();
  }
  return d;
}
function adopt(p) { const stage = $('#stage'); if (MOB.matches && stage && p.parentElement === stage) dock().append(p); }
function release() { const stage = $('#stage'), d = stage && $('.sheet-dock', stage); if (d) [...d.querySelectorAll('.panel')].forEach(p => stage.append(p)); }
if (MOB.addEventListener) MOB.addEventListener('change', () => { if (MOB.matches) document.querySelectorAll('#stage > .panel').forEach(adopt); else release(); });

/* ---------- 3) ekrandagi boshqaruv ---------- */
import { mountPad } from './vpad.js';
const mk = (cls, txt) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = txt; return b; };
let pad = null, padBtn = null;
const PADS = {
  drone: { mid: [['Motor', 'Space'], ['Kamera', 'C'], ['Rejim', 'M'], ['Qayta', 'R']], left: ['W', 'A', 'S', 'D'], right: ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'] },
  car: { left: ['W', 'A', 'S', 'D'] },
  fire: { left: ['W', 'A', 'S', 'D'] }
};
function setPad(on) {
  const stage = $('#stage'); if (!stage || !MOB.matches && !matchMedia('(pointer: coarse)').matches) return;
  if (!pad) { pad = mountPad(stage, PADS[LAB]); }
  pad.show(on); if (padBtn) padBtn.classList.toggle('on', on);
  const d = $('#stage .sheet-dock'); if (d) d.classList.toggle('min', on);
}
function setupPad() {
  if (!['drone', 'car', 'fire'].includes(LAB)) return;
  const bar = $('.topbar'); padBtn = mk('btn ghost sm mob-btn', 'Boshqaruv'); padBtn.onclick = () => setPad(!(pad && pad.on));
  const mute = $('#muteSlot'); bar.insertBefore(padBtn, mute || null);
  if (LAB === 'drone') {      // uchish rejimi ochilganda tugmalar o'zi chiqadi
    const sync = () => { const fly = !!$('#stage .hud'), on = !!(pad && pad.on); if (fly !== on && (fly || on)) setPad(fly); };
    new MutationObserver(sync).observe($('#stage'), { childList: true }); setTimeout(sync, 600); addEventListener('hashchange', () => setTimeout(sync, 400));
  } else {
    document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (/Qo'lda/i.test(b.textContent)) setPad(true); else if (/^\s*Dastur\s*$/i.test(b.textContent)) setPad(false); });
  }
}

/* ---------- 4) Sxema laboratoriyasi: siljuvchi paneller ---------- */
function setupCircuit() {
  if (LAB !== 'circ') return;
  const bar = $('.topbar');
  // amallar tugmalari bitta siljuvchi qatorga yig'iladi (kompyuterda ko'rinish o'zgarmaydi: display: contents)
  const sc = document.createElement('div'); sc.className = 'tb-scroll';
  [...bar.children].filter(n => !n.matches('.logo, .labname, #btnSim, #muteSlot')).forEach(n => sc.append(n)); bar.insertBefore(sc, $('#btnSim', bar));
  const first = sc.firstElementChild;
  const fixTop = () => document.documentElement.style.setProperty('--capp-top', bar.getBoundingClientRect().bottom + 'px');
  fixTop(); new ResizeObserver(fixTop).observe(bar);
  const mkb = (id, txt, cls) => { const b = mk('btn ghost sm mob-btn', txt); b.id = id; b.onclick = () => { const on = !document.body.classList.contains(cls); document.body.classList.remove('show-pal', 'show-insp'); document.body.classList.toggle(cls, on); }; return b; };
  sc.insertBefore(mkb('btnPal', 'Qismlar', 'show-pal'), first); sc.insertBefore(mkb('btnInsp', 'Xususiyat', 'show-insp'), first);
  const close = () => document.body.classList.remove('show-pal', 'show-insp');
  $('#board').addEventListener('pointerdown', close);
  // pastki asboblar paneli (faqat telefonda): barmoq uchun katta tugmalar
  const bar2 = document.createElement('nav'); bar2.id = 'mbar'; bar2.setAttribute('aria-label', 'Asboblar');
  const mb = (txt, fn, id) => { const b = mk('mb', txt); if (id) b.id = id; b.onclick = fn; return b; };
  const bPal = mb('Qismlar', () => { const on = !document.body.classList.contains('show-pal'); close(); document.body.classList.toggle('show-pal', on); });
  const bInsp = mb('Xususiyat', () => { const on = !document.body.classList.contains('show-insp'); close(); document.body.classList.toggle('show-insp', on); });
  const bWire = mb('Sim ulash', () => { const on = !bWire.classList.contains('on'); bWire.classList.toggle('on', on); document.dispatchEvent(new CustomEvent('circ-mode', { detail: on ? 'wire' : 'move' })); close(); });
  const bCode = mb('Kod', () => { close(); const b = $('#btnCode'); b && b.click(); });
  bar2.append(bPal, bInsp, bWire, bCode);
  document.body.append(bar2);
  // hisob, xona, til: ish maydonining o'ng yuqori burchagida
  const acc = document.createElement('div'); acc.id = 'cAcc'; document.body.append(acc);
  const place = () => { for (const sel of ['.auth-chip', '.room-btn']) { const n = document.querySelector(sel); if (n && n.parentElement !== acc && !n.closest('.bgr')) acc.append(n); } };
  const fixAcc = () => { acc.style.right = Math.max(12, innerWidth - $('#board').getBoundingClientRect().right + 12) + 'px'; };
  place(); fixAcc(); addEventListener('resize', fixAcc); new ResizeObserver(fixAcc).observe($('#board'));
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
  $('#palette').addEventListener('pointerup', e => { if (MOB.matches && e.target.closest('.pal-item')) setTimeout(close, 120); });
}

/* ---------- ishga tushirish ---------- */
function boot() {
  const root = document.body;
  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') queue(m.target);
      else m.addedNodes.forEach(n => { if (n.nodeType === 1 || n.nodeType === 3) queue(n); });
      if (m.type === 'childList' && m.target.id === 'stage') m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('panel')) adopt(n); });
    }
  }).observe(root, { childList: true, subtree: true, characterData: true });
  queue(root); document.querySelectorAll('#stage > .panel').forEach(adopt);
  setupPad(); setupCircuit();
}
boot();
