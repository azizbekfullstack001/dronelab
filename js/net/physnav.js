// Physical ko'rinish navigatsiyasi (Packet Tracer kabi): Intercity → Home City → Corporate Office → Main Wiring Closet.
// Oxirgi daraja — 3D rack xonasi (physical.js). Ikki marta bosish — ichkariga, yuqoridagi yo'l yoki ⌂ — tashqariga.
import { iconURL } from './icons.js';
import { nic } from './engine.js';
import { SKU, DEFAULT_SKU } from './catalog.js';

const NS = 'http://www.w3.org/2000/svg';
const S = (tag, a = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); kids.forEach(k => e.append(typeof k === 'string' ? document.createTextNode(k) : k)); return e; };
export const LEVELS = [['inter', 'Intercity'], ['city', 'Home City'], ['office', 'Corporate Office'], ['closet', 'Main Wiring Closet']];
const isHostT = t => ['pc', 'laptop', 'server'].includes(t);

export class PhysNav {
  constructor(ws, net, hooks) {
    Object.assign(this, { ws, net, hooks, level: 'inter', on: false });
    this.el = document.createElement('div'); this.el.className = 'physnav'; this.el.style.display = 'none';
    this.bar = document.createElement('div'); this.bar.className = 'pn-bar';
    this.svg = S('svg', { class: 'pn-svg', viewBox: '0 0 1000 620', preserveAspectRatio: 'xMidYMid meet' });
    this.el.append(this.bar, this.svg); ws.append(this.el);
    net.on(t => { if (t === 'topo' && this.on && this.level === 'office') this.render(); });
  }
  show(on) { this.on = on; this.el.style.display = on ? 'block' : 'none'; if (on) this.go(this.level); }
  go(level) {
    this.level = level; const closet = level === 'closet';
    this.svg.style.display = closet ? 'none' : ''; this.el.classList.toggle('closet', closet);
    this.render(); this.hooks.closet(closet && this.on);
  }
  crumbs() {
    this.bar.innerHTML = '';
    const idx = LEVELS.findIndex(l => l[0] === this.level);
    const home = document.createElement('button'); home.className = 'pn-home'; home.title = 'Intercity'; home.textContent = '⌂'; home.onclick = () => this.go('inter'); this.bar.append(home);
    LEVELS.slice(0, idx + 1).forEach(([k, t], i) => {
      if (i) this.bar.append(Object.assign(document.createElement('span'), { textContent: '›', className: 'pn-sep' }));
      const b = document.createElement('button'); b.textContent = t; b.className = i === idx ? 'on' : ''; b.onclick = () => this.go(k); this.bar.append(b);
    });
    if (idx > 0) { const up = document.createElement('button'); up.className = 'pn-up'; up.textContent = '↑ Yuqoriga'; up.onclick = () => this.go(LEVELS[idx - 1][0]); this.bar.append(up); }
    const tip = document.createElement('span'); tip.className = 'pn-tip'; tip.textContent = idx < 3 ? 'Ichkariga kirish uchun obyektni ikki marta bosing' : "3D: sichqoncha bilan aylantiring, g'ildirak — yaqinlashtirish"; this.bar.append(tip);
  }
  // ichkariga kiriladigan to'rtburchak (PT dagi qora ramkali blok)
  portal(x, y, w, h, label, next, inner) {
    const g = S('g', { class: 'pn-portal' });
    g.append(S('rect', { x, y, width: w, height: h, fill: '#fff', stroke: '#111', 'stroke-width': 6 }), inner, S('text', { x: x + w / 2, y: y + h + 22, 'text-anchor': 'middle', class: 'pn-lbl' }, label));
    g.addEventListener('dblclick', () => this.go(next));
    g.addEventListener('click', e => { if (e.detail === 1) this.hooks.toast && this.hooks.toast(`«${label}» — ichkariga kirish uchun ikki marta bosing`); });
    return g;
  }
  render() {
    this.crumbs(); const s = this.svg; s.innerHTML = '';
    if (this.level === 'closet') return;
    s.append(S('rect', { x: 0, y: 0, width: 1000, height: 620, fill: '#eceef0' }));
    if (this.level === 'inter') {
      // shaharlararo xarita: yo'llar va shahar bloki
      s.append(S('path', { d: 'M560 -10 C 580 200, 600 330, 760 470 S 900 600, 980 640', fill: 'none', stroke: '#fff', 'stroke-width': 34 }), S('path', { d: 'M-10 520 C 200 500, 420 560, 700 430', fill: 'none', stroke: '#fff', 'stroke-width': 26 }));
      const blocks = S('g'); [[0, 0, 60, 34], [64, 0, 46, 40], [114, 4, 58, 30], [0, 38, 52, 40], [56, 44, 40, 44], [100, 38, 34, 48], [138, 38, 34, 50], [6, 82, 46, 40], [56, 92, 52, 30], [112, 90, 60, 32]].forEach(([x, y, w, h]) => blocks.append(S('rect', { x: 110 + x, y: 120 + y, width: w, height: h, rx: 6, fill: '#c9ced4' })));
      s.append(this.portal(100, 110, 190, 140, 'Home City', 'city', blocks));
    } else if (this.level === 'city') {
      [[300, 140, 300, 330], [620, 130, 330, 360], [40, 400, 240, 220]].forEach(([x, y, w, h]) => s.append(S('rect', { x, y, width: w, height: h, fill: '#b9bec4', transform: `skewX(-8)` })));
      s.append(S('path', { d: 'M -10 380 L 1010 330', stroke: '#fff', 'stroke-width': 30 }), S('path', { d: 'M 600 -10 L 560 640', stroke: '#fff', 'stroke-width': 26 }));
      const plan = S('g'); [[0, 0, 70, 40], [70, 0, 50, 40], [120, 0, 40, 60], [0, 40, 40, 50], [40, 60, 80, 30], [120, 60, 40, 30]].forEach(([x, y, w, h]) => plan.append(S('rect', { x: 70 + x, y: 70 + y, width: w, height: h, fill: 'none', stroke: '#c9ced4', 'stroke-width': 3 })));
      s.append(this.portal(60, 60, 180, 120, 'Corporate Office', 'office', plan));
    } else {
      // bino rejasi: xonalar, kompyuterlar va kabel shkafi
      s.append(S('rect', { x: 60, y: 150, width: 900, height: 470, fill: '#f6f7f8' }), S('rect', { x: 60, y: 150, width: 900, height: 22, fill: '#cfd3d8' }));
      for (const x of [60, 380, 640, 820]) s.append(S('rect', { x, y: 150, width: 18, height: 470, fill: '#cfd3d8' }));
      const rack = S('g'); for (let i = 0; i < 5; i++) rack.append(S('rect', { x: 425, y: 225 + i * 34, width: 70, height: 26, fill: 'none', stroke: '#111', 'stroke-width': 7 }));
      rack.append(S('rect', { x: 505, y: 330, width: 70, height: 8, fill: '#111' }), S('rect', { x: 510, y: 330, width: 8, height: 60, fill: '#111' }), S('rect', { x: 562, y: 330, width: 8, height: 60, fill: '#111' }));
      const closet = this.portal(400, 200, 220, 210, 'Main Wiring Closet', 'closet', rack);
      closet.querySelector('rect').setAttribute('stroke', '#1d6fb8'); closet.querySelector('rect').setAttribute('stroke-width', 12);
      const hosts = this.net.devices.filter(d => isHostT(d.type));
      hosts.forEach((d, i) => {
        const x = 110 + (i % 8) * 70, y = 48 + Math.floor(i / 8) * 70, sk = SKU[d.sku] || SKU[DEFAULT_SKU[d.type]];
        s.append(S('line', { x1: x + 22, y1: y + 30, x2: 400, y2: 240 + (i % 6) * 12, stroke: '#111', 'stroke-width': 2 }), S('circle', { cx: x + 22, cy: y + 30, r: 4, fill: nic(d)?.link ? '#22c55e' : '#ef4444' }));
        const im = S('image', { href: iconURL(sk ? sk.ico : 'pc'), x, y: y - 10, width: 44, height: 33 }); im.style.cursor = 'pointer';
        im.addEventListener('dblclick', () => this.hooks.open && this.hooks.open(d));
        s.append(im, S('text', { x: x + 22, y: y + 36, 'text-anchor': 'middle', class: 'pn-dev' }, sk ? sk.model : ''), S('text', { x: x + 22, y: y + 48, 'text-anchor': 'middle', class: 'pn-dev b' }, d.name));
      });
      s.append(closet);
      if (!hosts.length) s.append(S('text', { x: 500, y: 110, 'text-anchor': 'middle', class: 'pn-lbl' }, "Bu binoda hali kompyuter yo'q — Logical ko'rinishda qo'shing"));
    }
  }
}
