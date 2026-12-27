// Interfeys belgilari: bitta uslubdagi chiziqli vektorlar (24×24, qalinligi 1,8). Vektor bo'lgani uchun 4K ekranda ham tiniq.
// ic(nom, o'lcham) → <svg> elementi; svg(nom) → matn.
const P = {
  camera: '<path d="M3.5 7.2 15.8 4l1.6 5.9L5.1 13.2Z"/><path d="m17 6.6 3.4-.9 1 3.7-3.4.900"/><path d="M8.3 12.4 9.6 17H4"/><path d="M4 14.5v5"/>',
  person: '<circle cx="12" cy="7.5" r="3.7"/><path d="M4.8 20.5c.5-4.2 3.4-6.5 7.2-6.5s6.7 2.3 7.2 6.5"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="m12 7.6 1.4 2.9 3.1.400-2.3 2.2.600 3.1-2.8-1.5-2.8 1.5.600-3.1-2.3-2.2 3.1-.4Z"/>',
  cable: '<path d="M8 3v3.5M12 3v3.5"/><path d="M6 6.5h8v4.3a4 4 0 0 1-8 0Z"/><path d="M10 14.8V17a4 4 0 0 0 8 0v-2.5"/><path d="M15.5 14.5h5v-4h-5Z"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10.2 10h.01M13.8 10h.01M17.5 10h.01M8 14h8"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4.5v4.3h4.3"/>',
  network: '<rect x="9" y="3" width="6" height="5" rx="1.3"/><rect x="3" y="16" width="6" height="5" rx="1.3"/><rect x="15" y="16" width="6" height="5" rx="1.3"/><path d="M12 8v4M6 16v-4h12v4"/>',
  game: '<path d="M7.5 7h9a5 5 0 0 1 4.9 4.1l.7 4a2.6 2.6 0 0 1-4.6 2L15.5 15h-7l-2 2.1a2.6 2.6 0 0 1-4.6-2l.7-4A5 5 0 0 1 7.5 7Z"/><path d="M8 9.5v3M6.5 11h3M15.5 10h.01M17.5 12h.01"/>',
  home: '<path d="M4 11 12 4l8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  pin: '<path d="M12 21s7-6.7 7-12a7 7 0 1 0-14 0c0 5.3 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  walk: '<circle cx="13" cy="4.3" r="1.8"/><path d="M7.5 11.5 10 8.3l3.3-.3 2 3.5 3 1.2"/><path d="m11.5 8.3-1 5 3.2 3 .8 4.7M10.3 14.5 9 18l-3 3"/>',
  right: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
  down: '<path d="m5.5 9 6.5 6.5L18.5 9"/>',
  book: '<path d="M4 5.2C6.5 4 9.5 4 12 5.6 14.5 4 17.5 4 20 5.2v13.3c-2.5-1.2-5.5-1.2-8 .4-2.5-1.6-5.5-1.6-8-.4Z"/><path d="M12 5.6v13.3"/>',
  terminal: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m7 9.5 3 2.7-3 2.7M12.5 15H17"/>',
  play: '<path d="M7.5 5v14l11-7Z"/>',
  ladder: '<path d="M7.5 3 5 21M16.5 3 19 21M7.2 7h9.6M6.6 11.5h10.8M6 16h12"/>',
  tools: '<path d="M14.5 6.5a4 4 0 0 1 5.3-2.3l-2.5 2.5.300 1.8 1.8.300 1.9-1.9a4 4 0 0 1-5.3 4.5l-7.3 7.3a2 2 0 0 1-2.9-2.9l7.3-7.3a4 4 0 0 1 1.4-2Z"/>',
  cart: '<path d="M3 4.5h2.5l2.2 10.5h9.8l2-7.5H6.3"/><circle cx="9" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/>',
  box: '<path d="m12 3 8 4.3v9.4L12 21l-8-4.3V7.3Z"/><path d="m4.3 7.5 7.7 4 7.7-4M12 11.5V21"/>',
  drill: '<path d="M3 6h9.5v5.5H3Z"/><path d="M12.5 7.3h3.5v3h-3.5M16 8.8h5M5 11.5 6.3 20h4l-1-8.5"/>',
  router: '<rect x="3" y="13" width="18" height="6.5" rx="2"/><path d="M7 16.3h.01M10.5 16.3h.01M16.5 13V9.5"/><path d="M13.6 7.3a4 4 0 0 1 5.8 0M11.5 5a7 7 0 0 1 10 0"/>',
  switch: '<rect x="2.5" y="7.5" width="19" height="9" rx="2"/><path d="M6 13v-2h2v2ZM11 13v-2h2v2ZM16 13v-2h2v2Z"/>',
  wifi: '<path d="M3 9.5a13 13 0 0 1 18 0M6.2 13a8.3 8.3 0 0 1 11.6 0M9.3 16.3a4 4 0 0 1 5.4 0"/><path d="M12 19.5h.01"/>',
  server: '<rect x="3.5" y="4" width="17" height="6.5" rx="1.8"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="1.8"/><path d="M7 7.3h.01M7 16.8h.01M11 7.3h6M11 16.8h6"/>',
  cpu: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/><path d="M10 10h4v4h-4ZM9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3"/>',
  shield: '<path d="M12 3.2 19.5 6v5.5c0 4.5-3 7.7-7.5 9.3-4.5-1.6-7.5-4.8-7.5-9.3V6Z"/><path d="m8.7 12 2.3 2.3 4.3-4.3"/>',
  outlet: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 15.5v-5h2V8.5h4v2h2v5Z"/>',
  rack: '<rect x="5" y="2.8" width="14" height="18.4" rx="1.8"/><path d="M8 7h8M8 10.5h8M8 14h8M8 17.5h4"/>',
  video: '<rect x="3" y="6" width="12.5" height="12" rx="2.5"/><path d="m15.5 10.5 5.5-3v9l-5.5-3"/>',
  archive: '<rect x="3.5" y="4" width="17" height="4.5" rx="1.3"/><path d="M5 8.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5M10 12.5h4"/>',
  disk: '<ellipse cx="12" cy="6.3" rx="7.5" ry="2.8"/><path d="M4.5 6.3v11.4c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8V6.3M4.5 12c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.8h.01"/>',
  warn: '<path d="M12 4 2.8 19.5h18.4Z"/><path d="M12 10v4.3M12 16.9h.01"/>',
  monitor: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20h6M12 16.5V20"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.9 5.2 3.9 8.5s-1.3 6.1-3.9 8.5c-2.6-2.4-3.9-5.2-3.9-8.5s1.3-6.1 3.9-8.5Z"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2L17.5 7M10.2 11v5M13.8 11v5"/>',
  wave: '<path d="M2.5 12c1.6-6 3.2-6 4.8 0s3.2 6 4.7 0 3.2-6 4.8 0 3.1 6 4.7 0"/>',
  gauge: '<path d="M4.5 18a9 9 0 1 1 15 0"/><path d="m12 13.5 4-4.5"/><path d="M12 13.5h.01"/>',
  ruler: '<path d="m3 15.5 12.5-12.5 5.5 5.5L8.5 21Z"/><path d="m6.5 12 2 2M9.5 9l2.7 2.7M12.5 6l2 2"/>',
  flag: '<path d="M5.5 21V4M5.5 5c4-2 7 2 12.5 0v8.5c-5.5 2-8.5-2-12.5 0"/>',
  building: '<path d="M5 21V4.5h9V21M14 9.5h5V21M3 21h18"/><path d="M8 8.5h.01M11 8.5h.01M8 12.5h.01M11 12.5h.01M8 16.5h.01M11 16.5h.01M16.5 13h.01M16.5 17h.01"/>',
  lens: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.7"/><path d="M16.5 7.5h.01"/>',
  board: '<rect x="2.5" y="4" width="19" height="12.5" rx="1.8"/><path d="M6 12.5c1.500-4 3-4 4.200-1s2.300 2.500 3.800-1.500M8.500 20h7M12 16.500V20"/>',
  cursor: '<path d="M5.500 3.500 19 11l-5.900 1.600L10 18.500Z"/><path d="m13 13 4.500 5.500"/>',
  pen: '<path d="m4 20 1.200-4.700L16 4.500a2.100 2.100 0 0 1 3 0l.500.500a2.100 2.100 0 0 1 0 3L8.700 18.800Z"/><path d="m14 6.500 3.500 3.500"/>',
  highlight: '<path d="m8.500 14.500 7-10 4 2.800-7 10Z"/><path d="m8.500 14.500-1.500 3 2.500 1.500 3-1.700M3.500 21h8"/>',
  eraser: '<path d="m4 15 9.500-9.500a2 2 0 0 1 2.800 0l3.200 3.200a2 2 0 0 1 0 2.800L12 19H8Z"/><path d="m9 10 6 6M7 21h13"/>',
  text: '<path d="M5 7V4.500h14V7M12 4.500v15M9 19.500h6"/>',
  magic: '<path d="M4 20 14.500 9.500"/><path d="M17 3v4M15 5h4M19.500 11v3M18 12.500h3M9 3.500v3M7.500 5h3"/>',
  grid: '<path d="M4 4h16v16H4ZM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16"/>',
  undo: '<path d="M8.500 5 4 9.500 8.500 14"/><path d="M4 9.500h10a5.500 5.500 0 0 1 0 11h-3"/>',
  redo: '<path d="M15.500 5 20 9.500 15.500 14"/><path d="M20 9.500H10a5.500 5.500 0 0 0 0 11h3"/>',
  copy: '<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2"/><path d="M15.500 5.500V5a1.500 1.500 0 0 0-1.500-1.500H5.500A1.500 1.500 0 0 0 4 5v8.500A1.500 1.500 0 0 0 5.500 15"/>',
  cast: '<path d="M3 9V6.500A2 2 0 0 1 5 4.500h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-5"/><path d="M3 12.500a7 7 0 0 1 7 7M3 16a3.500 3.500 0 0 1 3.500 3.500"/>',
  send: '<path d="M3.500 11.500 20.500 4l-7 17-2.700-6.800Z"/><path d="m10.800 14.200 4-4.200"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/>',
  pc: '<rect x="2.5" y="4.5" width="13" height="10" rx="1.6"/><path d="M6 18.5h6M9 14.500v4"/><rect x="18" y="4.500" width="4" height="14" rx="1.200"/><path d="M20 8h.01"/>',
  cloud: '<path d="M7 18.500a4.500 4.500 0 0 1-.6-8.960A6 6 0 0 1 18 8.800a4.900 4.900 0 0 1-.8 9.700Z"/>',
  factory: '<path d="M3 20.500V9.500l5.500 3.500V9.500L14 13V4.500h5.500v16Z"/><path d="M7 16.800h.01M11.500 16.800h.01M16 16.800h.01"/>',
  phone: '<path d="M7 3.500h3l1.500 4-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2 4 1.500v3a2.500 2.500 0 0 1-2.700 2.500C10.500 19 5 13.500 4.500 6.200A2.500 2.500 0 0 1 7 3.500Z"/>',
  chip: '<rect x="3" y="6" width="18" height="12" rx="1.800"/><rect x="9" y="9.500" width="6" height="5" rx=".8"/><path d="M6 9h.01M6 12h.01M6 15h.01M18 9h.01M18 12h.01M18 15h.01"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.3l3.5 2"/>'
};
export const svg = (n, s = 20) => `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.info}</svg>`;
export const ic = (n, s = 20) => { const d = document.createElement('div'); d.innerHTML = svg(n, s); return d.firstChild; };
// ro'yxatdagi rangli belgi: och fonli kvadrat ichida
export const tile = (n, c = '#1677ff') => { const i = document.createElement('i'); i.className = 'tl'; i.style.setProperty('--c', c); i.innerHTML = svg(n, 22); return i; };
export const NAMES = Object.keys(P);
// tanlangan bo'lim ortidagi fon bir bo'limdan ikkinchisiga sirg'anib o'tadi (ro'yxat qayta chizilsa ham avvalgi joyidan boshlanadi)
const last = new Map();
export function slideInk(box, on = '.on') {
  const a = box && box.querySelector(on); if (!a) return; const k = box.className, now = { x: a.offsetLeft, y: a.offsetTop, w: a.offsetWidth, h: a.offsetHeight }, was = last.get(k), i = document.createElement('i'); i.className = 'ink'; i.setAttribute('aria-hidden', 'true');
  const css = r => ({ transform: `translate(${r.x}px, ${r.y}px)`, width: r.w + 'px', height: r.h + 'px' }); Object.assign(i.style, css(now)); box.prepend(i); last.set(k, now);
  if (was && (was.x !== now.x || was.y !== now.y) && i.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) i.animate([css(was), css(now)], { duration: 320, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  if (box.scrollWidth > box.clientWidth) box.scrollLeft = a.offsetLeft - (box.clientWidth - a.offsetWidth) / 2;
}
