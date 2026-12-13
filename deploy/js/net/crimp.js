// Kabel siqish (crimping) mashg'uloti: UTP kabelning 8 ta simini RJ45 ga T568A/T568B tartibida terish,
// krimper bilan siqish va kabel testerida tekshirish. Natija: to'g'ri yoki kesishgan kabel (yoki nosoz kabel).
import { el, toast } from '../common/ui.js';
import { sfx } from '../common/audio.js';

export const WIRES = [
  { id: 'wo', name: "oq-to'q sariq", c: '#f97316', stripe: true }, { id: 'o', name: "to'q sariq", c: '#f97316' },
  { id: 'wg', name: 'oq-yashil', c: '#16a34a', stripe: true }, { id: 'bl', name: "ko'k", c: '#2563eb' },
  { id: 'wb', name: "oq-ko'k", c: '#2563eb', stripe: true }, { id: 'g', name: 'yashil', c: '#16a34a' },
  { id: 'wbr', name: 'oq-jigarrang', c: '#7c4a1e', stripe: true }, { id: 'br', name: 'jigarrang', c: '#7c4a1e' }
];
export const T568B = ['wo', 'o', 'wg', 'bl', 'wb', 'g', 'wbr', 'br'];
export const T568A = ['wg', 'g', 'wo', 'bl', 'wb', 'o', 'wbr', 'br'];
const W = id => WIRES.find(w => w.id === id);
const swatch = w => w.stripe ? `repeating-linear-gradient(135deg, #fff 0 5px, ${w.c} 5px 10px)` : w.c;
const std = ends => ends.every(x => x) ? (ends.join() === T568B.join() ? 'B' : ends.join() === T568A.join() ? 'A' : null) : null;

// natija: tester xaritasi (A tomonning i-pini → B tomonning qaysi pini)
export function analyse(a, b) {
  const map = a.map(id => b.indexOf(id) + 1);
  const sa = std(a), sb = std(b);
  let type = 'bad';
  if (map.every((v, i) => v === i + 1) && sa) type = 'straight';
  else if (sa && sb && sa !== sb) type = 'cross';
  return { map, sa, sb, type };
}

export function openCrimp(onDone) {
  document.querySelector('.crimp')?.remove();
  const ends = { A: Array(8).fill(null), B: Array(8).fill(null) };
  let pick = null, stage = 'lay';
  const box = el('div', { class: 'crimp' });
  const close = () => box.remove();
  const render = () => {
    box.innerHTML = '';
    const head = el('div', { class: 'crimp-head' }, el('h3', { style: 'margin:0' }, 'Kabel tayyorlash (UTP Cat5e + RJ45)'), el('button', { class: 'xbtn', title: 'Yopish', onclick: close }, '✕'));
    const pal = el('div', { class: 'crimp-pal' }, el('div', { class: 'small muted' }, "1) Simni tanlang, 2) ulagichdagi pin ustiga bosing. Pin 1 — chapda (qulf pastga qaragan holda)."),
      el('div', { class: 'wires' }, ...WIRES.map(w => el('button', { class: 'wire-b' + (pick === w.id ? ' on' : ''), title: w.name, onclick: () => { pick = w.id; sfx.click(); render(); } }, el('i', { style: `background:${swatch(w)}` }), w.name))));
    const plug = side => {
      const s = std(ends[side]);
      return el('div', { class: 'plug' }, el('div', { class: 'plug-t' }, `${side}-uch ${s ? `· T568${s} ✓` : ''}`),
        el('div', { class: 'pins' }, ...ends[side].map((id, i) => el('button', { class: 'pin' + (id ? ' set' : ''), title: `Pin ${i + 1}`, onclick: () => { if (stage !== 'lay') return; if (pick) { const k = ends[side].indexOf(pick); if (k >= 0) ends[side][k] = null; ends[side][i] = pick; sfx.place(); } else ends[side][i] = null; render(); } },
          el('i', { style: id ? `background:${swatch(W(id))}` : '' }), el('b', {}, i + 1)))),
        el('div', { class: 'plug-acts' }, el('button', { class: 'btn ghost sm', onclick: () => { ends[side] = Array(8).fill(null); render(); } }, 'Tozalash')));
    };
    const ref = el('details', { class: 'small' }, el('summary', {}, 'Standartlar (yordam)'), el('div', { class: 'stdref' }, ...[['T568B', T568B], ['T568A', T568A]].map(([n, L]) => el('div', {}, el('b', {}, n + ': '), ...L.map((id, i) => el('span', { class: 'sw', title: `${i + 1}: ${W(id).name}`, style: `background:${swatch(W(id))}` }))))),
      el('p', { html: "Ikkala uchi bir xil standart (B–B) — <b>to'g'ri</b> kabel: kompyuter ↔ switch, switch ↔ router. Har xil (A–B) — <b>kesishgan</b>: kompyuter ↔ kompyuter, switch ↔ switch, kompyuter ↔ router." }));
    const res = el('div', { class: 'crimp-res' });
    if (stage === 'tested') {
      const r = analyse(ends.A, ends.B);
      const leds = el('div', { class: 'tester' }, el('div', { class: 'small muted' }, 'Kabel tester: A-tomon pinlari → B-tomonda yongan pin'), ...r.map.map((v, i) => el('div', { class: 'trow' }, el('span', { class: 'led on' }, i + 1), '→', el('span', { class: 'led ' + (v ? 'on' : 'off') + (v && v !== i + 1 ? ' x' : '') }, v || '–'))));
      const msg = r.type === 'straight' ? `To'g'ri (straight-through) kabel, T568${r.sa}–T568${r.sb}. Kompyuter ↔ switch uchun.` : r.type === 'cross' ? `Kesishgan (crossover) kabel: 1↔3, 2↔6. Kompyuter ↔ router, switch ↔ switch uchun.` : 'Nosoz kabel: pinlar standart tartibda emas. Juftliklar buzilgan — bunday kabel shovqin oladi yoki umuman ishlamaydi.';
      res.append(leds, el('p', { class: r.type === 'bad' ? 'bad' : 'ok' }, msg),
        el('div', { style: 'display:flex;gap:6px' }, r.type !== 'bad' ? el('button', { class: 'btn sm', onclick: () => { onDone && onDone(r.type, r); toast(`${r.type === 'straight' ? "To'g'ri" : 'Kesishgan'} kabel tayyor`, 'ok', 2000); close(); } }, "Kabelni olish") : null,
          el('button', { class: 'btn ghost sm', onclick: () => { stage = 'lay'; render(); } }, 'Qayta terish')));
    } else {
      const full = ends.A.every(Boolean) && ends.B.every(Boolean);
      res.append(el('button', { class: 'btn', disabled: full ? null : '', onclick: async () => { stage = 'crimping'; render(); sfx.screw(); await new Promise(r => setTimeout(r, 700)); sfx.snap(); stage = 'tested'; render(); } }, stage === 'crimping' ? '⏳ Siqilmoqda…' : 'Krimper bilan siqish va testerda tekshirish'),
        el('p', { class: 'small muted' }, full ? '' : "Ikkala ulagichning barcha 8 ta pinini to'ldiring."));
    }
    box.append(head, pal, el('div', { class: 'plugs' }, plug('A'), el('div', { class: 'cable-mid' }, el('div', {}, 'UTP Cat5e'), el('div', { class: 'cbl' })), plug('B')), ref, res);
  };
  render(); document.body.append(box);
}
