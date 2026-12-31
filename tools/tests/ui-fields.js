// Sxema laboratoriyasi: HAR BIR qismning har bir parametri — surgich kengligi va ishlashi, maydonga begona belgi yozilmasligi, chegaralar. circuit.html?test&demo=1
export default async function () {
  const { ed } = window.__circ, { PARTS } = await import('/js/circuit/parts.js'), bad = [], nap = ms => new Promise(r => setTimeout(r, ms)), I = document.querySelector('#inspector'), fire = (e, t) => e.dispatchEvent(new Event(t, { bubbles: true })), type = (inp, s) => { inp.focus(); inp.value = ''; fire(inp, 'input'); for (const c of s) { inp.value += c; inp.setSelectionRange(inp.value.length, inp.value.length); fire(inp, 'input'); } return inp.value; };
  const keep = JSON.stringify(ed.c), out = { qism: 0, surgich: 0, raqam: 0, tanlov: 0 }; ed.load({ parts: [], wires: [] }, true);
  for (const [t, d] of Object.entries(PARTS)) {
    const props = Object.entries(d.props || {}); if (!props.length) continue; out.qism++; const p = ed.add ? ed.add(t, 200, 200) : ed.addPart(t, 200, 200), id = (p && p.id) || p; ed.select({ kind: 'part', id }); await nap(0);
    const F = [...I.querySelectorAll('div.field')]; let n = 0;
    for (const [k, pd] of props) {
      if (pd.type === 'select') { out.tanlov++; continue; } const f = F[n++], w = `${t}.${k}`, get = () => ed.part(id).props[k]; if (!f) { bad.push(w + ': maydon yo\'q'); continue; } const r = f.querySelector('input[type=range]'), inp = f.querySelector('.numin'); out.raqam++;
      if (pd.type === 'range' && !r) bad.push(w + ": surgich yo'q");
      if (r) { out.surgich++; const b = r.getBoundingClientRect(); if (b.width < 90) bad.push(`${w}: surgich tor ${Math.round(b.width)}px`); for (const [q, m] of [[r.min, pd.min], [r.max, pd.max]]) { r.value = q; fire(r, 'input'); fire(r, 'change'); if (Math.abs(get() - m) > Math.abs(m) * 0.02 + 1e-9) bad.push(`${w}: surgich chekkasi ${get()} ≠ ${m}`); } r.value = (+r.min + +r.max) / 2; fire(r, 'input'); fire(r, 'change'); const v = get(); if (!(v > pd.min && v < pd.max)) bad.push(`${w}: o'rtasi ${v}`); const s = f.querySelector('b').textContent; if (!s || /NaN|undefined/.test(s)) bad.push(w + ': yozuv ' + s); }
      if (!f.isConnected) bad.push(w + ': panel qayta chizildi, surgich qo\'ldan chiqadi'); const was = get(); for (const x of ['abc', '<b>', '!@#', 'салом', '--', '1x', '12abc']) { const g = type(inp, x); if (/[^\d.,+\-eEpnuµmkMG]/.test(g)) bad.push(`${w}: «${x}» → «${g}»`); }
      type(inp, ''); fire(inp, 'change'); if (get() !== was) bad.push(w + ": bo'sh maydon qiymatni o'zgartirdi"); const pc = pd.type === 'range' && pd.max === 1 ? 100 : 1;
      if (pd.max != null) { type(inp, '999999999999'); fire(inp, 'change'); if (get() > pd.max * 1.0001) bad.push(`${w}: chegaradan oshdi ${get()}`); type(inp, String(+(pd.min * pc).toFixed(12)).includes('e') ? '1' : String(+(pd.min * pc).toFixed(12))); fire(inp, 'change'); if (get() < pd.min - 1e-12) bad.push(`${w}: pastga oshdi ${get()}`); }
      if (/^(Ω|F)$/.test(pd.unit || '')) { const q = pd.unit === 'F' ? ['4.7u', 4.7e-6] : ['4.7k', 4700]; type(inp, q[0]); fire(inp, 'change'); const e = Math.max(pd.min, Math.min(pd.max, q[1])); if (Math.abs(get() - e) > e * 1e-6) bad.push(`${w}: ${q[0]} → ${get()}`); }
      if (inp.scrollWidth > inp.clientWidth + 1) bad.push(w + ': raqam sig\'madi ' + inp.value);
    }
    ed.deleteSel();
  }
  ed.load(JSON.parse(keep), true); return { bad, out };
}
