// Zamonaviy bino bezaklari: smart TV (slaydlar), server xonasidagi NOC monitoringi, sinflardagi aqlli doskalar
// (bino tarmog'ining jonli sxemasi), AI va IT tarixi bannerlari (jamoat mulki fotosuratlari).
// Ekranlar faqat turgan qavatda va sekundiga ~4 marta yangilanadi; bir qavatdagi bir xil ekranlar bitta teksturani bo'lishadi.
import * as THREE from 'three';
import { hqCanvas, HQ, ANISO } from './quality.js';
import { drawLines } from './textfit.js';
import { FH } from './building.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), BASE = L => L * FH;
const lang = () => (document.documentElement.lang || 'uz').slice(0, 2);
const L3 = o => o[lang()] || o.uz;
const imgs = {}; const img = n => { if (!imgs[n]) { const i = new Image(); i.src = `img/banners/${n}.webp`; imgs[n] = i; } return imgs[n]; };
const logo = (() => { const i = new Image(); i.src = 'img/oxu-logo.webp'; return i; })();
// rasmni ramkaga "cover" qilib chizish
function cover(g, im, x, y, w, h) { if (!im.complete || !im.naturalWidth) { g.fillStyle = '#1b2440'; g.fillRect(x, y, w, h); return; } const s = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * s, ih = im.naturalHeight * s; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); g.restore(); }
function wrap(g, t, x, y, maxW, lh) { const ws = t.split(' '); let line = ''; for (const w of ws) { const s = line ? line + ' ' + w : w; if (g.measureText(s).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = s; } if (line) g.fillText(line, x, y); return y + lh; }
const canvasTex = (w, h, k = 1.5) => { const { c, g } = hqCanvas(w, h, k, { willReadFrequently: true }), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return { c, g, t }; };       // dasturiy canvas: teksturaga nusxalash videokartani kutdirmaydi

// ---------------- slaydlar (uz / en / ru) ----------------
const SLIDES = [
  { img: 'turing', k: { uz: "SUN'IY INTELLEKT", en: 'ARTIFICIAL INTELLIGENCE', ru: 'ИСКУССТВЕННЫЙ ИНТЕЛЛЕКТ' }, t: { uz: "Mashinalar o'rganadi", en: 'Machines that learn', ru: 'Машины, которые учатся' },
    b: { uz: ["Neyron tarmoqlar millionlab misoldan o'rganib, matn, rasm va nutqni tushunadi", "1950-yil: Alan Tyuring «Mashina fikrlay oladimi?» degan savolni o'rtaga tashladi", 'Bugun AI tibbiyot, transport va ta\'limda ishlatilmoqda'], en: ['Neural networks learn from millions of examples to understand text, images and speech', "1950: Alan Turing asked “Can machines think?”", 'Today AI works in medicine, transport and education'], ru: ['Нейросети учатся на миллионах примеров и понимают текст, изображения и речь', '1950: Алан Тьюринг задал вопрос «Может ли машина мыслить?»', 'Сегодня ИИ работает в медицине, транспорте и образовании'] } },
  { img: 'earth-night', k: { uz: 'BULUTLI HISOBLASH', en: 'CLOUD COMPUTING', ru: 'ОБЛАЧНЫЕ ВЫЧИСЛЕНИЯ' }, t: { uz: 'Butun dunyo — bitta tarmoq', en: 'One world, one network', ru: 'Весь мир — одна сеть' },
    b: { uz: ["Ma'lumot va dasturlar internetdagi ma'lumotlar markazlarida ishlaydi", 'Bitta markazda o\'n minglab server, minglab switch va router', "215-xonadagi server shkafi — kichik ma'lumotlar markazi"], en: ['Data and programs run in data centres on the internet', 'One data centre holds tens of thousands of servers, thousands of switches', 'The rack in room 215 is a small data centre'], ru: ['Данные и программы работают в дата-центрах в интернете', 'В одном дата-центре десятки тысяч серверов и тысячи коммутаторов', 'Серверный шкаф в кабинете 215 — маленький дата-центр'] } },
  { img: 'eniac', k: { uz: 'KOMPYUTERLAR TARIXI', en: 'HISTORY OF COMPUTING', ru: 'ИСТОРИЯ КОМПЬЮТЕРОВ' }, t: { uz: '1945-yil: ENIAC', en: '1945: ENIAC', ru: '1945 год: ENIAC' },
    b: { uz: ['30 tonna, 18 000 lampa, bir butun xona', 'Sekundiga 5 000 ta qo\'shish amali', "Bugungi smartfon undan millionlab marta tezroq"], en: ['30 tonnes, 18,000 vacuum tubes, a whole room', '5,000 additions per second', 'A modern smartphone is millions of times faster'], ru: ['30 тонн, 18 000 ламп, целая комната', '5 000 сложений в секунду', 'Современный смартфон в миллионы раз быстрее'] } },
  { img: 'hopper', k: { uz: 'DASTURLASH', en: 'PROGRAMMING', ru: 'ПРОГРАММИРОВАНИЕ' }, t: { uz: 'Grace Hopper va kompilyator', en: 'Grace Hopper and the compiler', ru: 'Грейс Хоппер и компилятор' },
    b: { uz: ["1952-yil: inson tilidagi buyruqni mashina kodiga aylantiruvchi birinchi kompilyator", 'COBOL tilining asoschilaridan biri', '«Bug» (xato) so\'zi kompyuterda u bilan mashhur bo\'ldi'], en: ['1952: the first compiler turning human-like commands into machine code', 'One of the creators of COBOL', 'Made the word “bug” famous in computing'], ru: ['1952: первый компилятор, переводящий команды в машинный код', 'Одна из создателей языка COBOL', 'С ней в информатике прижилось слово «баг»'] } },
  { img: 'lovelace', k: { uz: 'BIRINCHI DASTURCHI', en: 'THE FIRST PROGRAMMER', ru: 'ПЕРВЫЙ ПРОГРАММИСТ' }, t: { uz: 'Ada Lavleys', en: 'Ada Lovelace', ru: 'Ада Лавлейс' },
    b: { uz: ['1843-yil: Bernulli sonlarini hisoblash algoritmini yozdi', "Mashina sonlardan tashqari musiqa ham yarata olishini oldindan aytdi", "Har yili oktyabrda «Ada Lavleys kuni» nishonlanadi"], en: ['1843: wrote an algorithm for Bernoulli numbers', 'Predicted machines could create music, not only numbers', 'Ada Lovelace Day is celebrated every October'], ru: ['1843: написала алгоритм вычисления чисел Бернулли', 'Предсказала, что машины смогут создавать музыку', 'Каждый октябрь отмечается День Ады Лавлейс'] } },
  { img: null, k: { uz: 'KIBERXAVFSIZLIK', en: 'CYBERSECURITY', ru: 'КИБЕРБЕЗОПАСНОСТЬ' }, t: { uz: 'Tarmog\'ingizni himoya qiling', en: 'Protect your network', ru: 'Защитите свою сеть' },
    b: { uz: ['Xavfsizlik devori, ACL va VPN — tarmoq qalqoni', 'Kuchli parol va ikki bosqichli tasdiqlash', 'Laboratoriyada: IPsec, port security, SSH'], en: ['Firewall, ACLs and VPN shield the network', 'Strong passwords and two-factor sign-in', 'In the lab: IPsec, port security, SSH'], ru: ['Межсетевой экран, ACL и VPN — щит сети', 'Надёжный пароль и двухфакторный вход', 'В лаборатории: IPsec, port security, SSH'] } },
  { img: null, k: { uz: 'NARSALAR INTERNETI', en: 'INTERNET OF THINGS', ru: 'ИНТЕРНЕТ ВЕЩЕЙ' }, t: { uz: 'Aqlli bino, aqlli shahar', en: 'Smart building, smart city', ru: 'Умное здание, умный город' },
    b: { uz: ['Sensorlar, kameralar, chiroqlar — hammasi tarmoqda', 'Har bir qurilmaning o\'z IP manzili bor', 'IPv6: 340 undetsillion manzil — hammaga yetadi'], en: ['Sensors, cameras and lights are all on the network', 'Every device has its own IP address', 'IPv6: 340 undecillion addresses — enough for all'], ru: ['Датчики, камеры, свет — всё в сети', 'У каждого устройства свой IP-адрес', 'IPv6: 340 ундециллионов адресов — хватит всем'] } }
];
const TICK = { uz: "OXU — raqamli universitet · Smart doskalar · Server xonasi · 3 qavatli tarmoq laboratoriyasi · Ro'yxatdan o'ting va do'stlaringiz bilan bitta xonada ishlang", en: 'OXU — a digital university · Smart boards · Server room · 3-floor network lab · Sign up and work with friends in one room', ru: 'ОХУ — цифровой университет · Умные доски · Серверная · Сетевая лаборатория на 3 этажа · Регистрируйтесь и работайте с друзьями в одной комнате' };
function drawSlide(g, W, H, s, k) {
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0b1733'); gr.addColorStop(1, '#16224a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const im = s.img && img(s.img), split = im ? Math.round(W * 0.42) : 0;
  if (im) { cover(g, im, 0, 0, split, H - 56); const sh = g.createLinearGradient(split - 120, 0, split, 0); sh.addColorStop(0, 'rgba(11,23,51,0)'); sh.addColorStop(1, 'rgba(11,23,51,1)'); g.fillStyle = sh; g.fillRect(split - 120, 0, 120, H - 56); }
  else { g.strokeStyle = 'rgba(80,160,255,.18)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = 60 + (i * 97) % 420, y = 80 + (i * 137) % 480; g.beginPath(); g.arc(x, y, 6, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(60 + ((i + 3) * 97) % 420, 80 + ((i + 3) * 137) % 480); g.stroke(); } }
  const x = split + 60, w = W - x - 60; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#f5b71f'; g.font = '700 26px Segoe UI, Arial'; g.fillText(L3(s.k), x, 110);
  g.fillStyle = '#ffffff'; g.font = '800 56px Segoe UI, Arial'; let y = wrap(g, L3(s.t), x, 182, w, 62);
  g.font = '500 30px Segoe UI, Arial'; g.fillStyle = '#d7e1ff'; y += 16; for (const b of L3(s.b)) { g.fillStyle = '#f5b71f'; g.fillRect(x, y - 22, 10, 10); g.fillStyle = '#d7e1ff'; y = wrap(g, b, x + 26, y, w - 26, 40) + 12; }
  // pastki satr foni va logo; yugurik matnning o'zi — shaderda (rasm qayta yuklanmaydi)
  g.fillStyle = '#050a18'; g.fillRect(0, H - 56, W, 56); if (logo.complete && logo.naturalWidth) g.drawImage(logo, 14, H - 50, 34, 44);
  for (let i = 0; i < SLIDES.length; i++) { g.fillStyle = i === k ? '#f5b71f' : 'rgba(255,255,255,.3)'; g.fillRect(W - 60 - (SLIDES.length - i) * 26, 30, 18, 6); }
}

// ---------------- NOC: tarmoq monitoringi (server xonasi) ----------------
function drawNOC(g, W, H, net, fps) {
  g.fillStyle = '#07101f'; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  g.fillStyle = '#e6edff'; g.font = '800 40px Segoe UI, Arial'; g.textAlign = 'left'; g.fillText(L3({ uz: 'NOC — tarmoq monitoringi', en: 'NOC — network monitoring', ru: 'NOC — мониторинг сети' }), 34, 60);
  g.textAlign = 'right'; g.font = '700 30px Consolas, monospace'; g.fillStyle = '#7dd3fc'; g.fillText(new Date().toTimeString().slice(0, 8), W - 30, 58);
  const devs = net.devices.filter(d => ['router', 'switch', 'server', 'hub'].includes(d.type)), on = d => d.power !== false;
  const up = d => [...d.ifaces.values()].filter(p => p.link && net.cableOk(p.link)).length, links = net.links.filter(l => l.cable !== 'console');
  const card = (x, t, v, c) => { g.fillStyle = '#0f1d38'; g.fillRect(x, 86, 250, 96); g.fillStyle = '#93a3d6'; g.font = '600 22px Segoe UI, Arial'; g.textAlign = 'left'; g.fillText(t, x + 16, 118); g.fillStyle = c; g.font = '800 44px Segoe UI, Arial'; g.fillText(String(v), x + 16, 168); };
  card(34, L3({ uz: 'Qurilmalar', en: 'Devices', ru: 'Устройства' }), `${devs.filter(on).length}/${devs.length}`, '#4ade80');
  card(300, L3({ uz: 'Kabellar', en: 'Links', ru: 'Кабели' }), links.length, '#7dd3fc');
  card(566, L3({ uz: 'Xato kabel', en: 'Bad cables', ru: 'Ошибки кабелей' }), links.filter(l => !net.cableOk(l)).length, links.some(l => !net.cableOk(l)) ? '#f87171' : '#4ade80');
  card(832, L3({ uz: 'Kadr/sek', en: 'Frames/s', ru: 'Кадров/с' }), Math.round(fps), '#fbbf24');
  g.font = '600 22px Segoe UI, Arial'; g.fillStyle = '#93a3d6'; g.textAlign = 'left'; const cols = [34, 230, 420, 610, 800];
  [['Nomi', 'Name', 'Имя'], ['Turi', 'Type', 'Тип'], ['Portlar', 'Ports', 'Порты'], ['IP', 'IP', 'IP'], ['Holat', 'State', 'Состояние']].forEach((h, i) => g.fillText(h[['uz', 'en', 'ru'].indexOf(lang())] || h[0], cols[i], 222));
  devs.slice(0, 11).forEach((d, i) => { const y = 260 + i * 38, ok = on(d); g.fillStyle = i % 2 ? '#0b172e' : '#0d1b36'; g.fillRect(24, y - 27, W - 48, 36); g.font = '600 24px Consolas, monospace'; g.fillStyle = '#e6edff'; g.fillText(d.name, cols[0], y); g.fillStyle = '#9fb0d8'; g.fillText(d.type, cols[1], y); g.fillText(`${up(d)}/${d.ifaces.size}`, cols[2], y); g.fillText((d.l3 && d.l3()[0] && d.l3()[0].ip) || '—', cols[3], y); g.fillStyle = ok ? '#4ade80' : '#f87171'; g.beginPath(); g.arc(cols[4] + 10, y - 8, 9, 0, 7); g.fill(); g.fillStyle = '#e6edff'; g.fillText(ok ? 'UP' : 'DOWN', cols[4] + 30, y); });
}

// ---------------- aqlli doska: bino tarmog'i (jonli) ----------------
function drawBoard(g, W, H, net, title) {
  const live = [];           // ulangan yo'llar: ularda paket nuqtalari yuradi
  g.fillStyle = '#fbfdff'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(15,40,90,.06)'; g.lineWidth = 1; for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = '#1d4ed8'; g.font = '800 52px Segoe UI, Arial'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(title, 50, 76);
  g.fillStyle = '#475569'; g.font = '500 28px Segoe UI, Arial'; g.fillText(L3({ uz: "Yashil chiziq — kabel ulangan, nuqtalar — yurayotgan paketlar", en: 'Green line — cable connected, dots — packets on the move', ru: 'Зелёная линия — кабель подключён, точки — пакеты в пути' }), 50, 112);
  const slots = ((net.extra.build || {}).slots || []), inCab = id => slots.filter(s => s.r === id && s.secured).map(s => net.byName(s.name)).filter(Boolean);
  const linked = (A, B) => A.some(a => B.some(b => net.links.some(l => net.cableOk(l) && ((l.a.dev === a && l.b.dev === b) || (l.a.dev === b && l.b.dev === a)))));
  const N = (n, x, y, lab, devs) => ({ n, x, y, lab, devs: devs.filter(Boolean) });
  // qavatlar bo'yicha uch qator: tepada 3-qavat, o'rtada 2-qavat (server xonasi), pastda 1-qavat
  const core = N('SW2', 860, 470, '215 · SW2', [net.byName('SW2')]), r2 = N('R2', 860, 250, '215 · R2', [net.byName('R2')]);
  const nodes = [N('SW1', 420, 470, '214 · SW1', [net.byName('SW1')]), N('114', 640, 740, '114', inCab('cab114')), N('115', 1080, 740, '115', inCab('cab115')), N('314', 1170, 250, '314', inCab('cab314')), N('315', 1450, 250, '315', inCab('cab315'))];
  g.fillStyle = 'rgba(29,78,216,.05)'; for (const yy of [250, 470, 740]) g.fillRect(30, yy - 75, W - 60, 150);
  g.fillStyle = '#1e3a8a'; g.font = '800 30px Segoe UI, Arial'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  [[250, { uz: '3-qavat', en: '3rd floor', ru: '3-й этаж' }], [470, { uz: '2-qavat', en: '2nd floor', ru: '2-й этаж' }], [740, { uz: '1-qavat', en: '1st floor', ru: '1-й этаж' }]].forEach(([yy, t]) => g.fillText(L3(t), 50, yy + 10));
  const edge = (a, b, ok) => { g.strokeStyle = ok ? '#16a34a' : '#cbd5e1'; g.lineWidth = ok ? 8 : 5; g.setLineDash(ok ? [] : [16, 12]); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.setLineDash([]);
    if (ok) live.push([a.x, a.y, b.x, b.y]); };
  edge(r2, core, linked(r2.devs, core.devs)); for (const n of nodes) edge(core, n, n.devs.length > 0 && linked(core.devs, n.devs));
  // xonadan xonaga va qavatdan qavatga to'g'ridan-to'g'ri kabellar (faqat ulangan bo'lsa chiziladi)
  const by = id => nodes.find(n => n.n === id); for (const [a, b] of [['115', '114'], ['315', '314'], ['114', '314'], ['115', '315'], ['SW1', '114'], ['SW1', '314']]) { const A = by(a), Bn = by(b); if (A.devs.length && Bn.devs.length && linked(A.devs, Bn.devs)) edge(A, Bn, true); }
  const box = (n, main) => { const ok = n.devs.length > 0, w = 250, h = 96; g.fillStyle = ok ? (main ? '#1e3a8a' : '#0f766e') : '#e2e8f0'; g.beginPath(); g.roundRect(n.x - w / 2, n.y - h / 2, w, h, 14); g.fill(); g.fillStyle = ok ? '#fff' : '#64748b'; g.textAlign = 'center'; g.font = '800 34px Segoe UI, Arial'; g.fillText(n.lab, n.x, n.y - 4); g.font = '600 24px Segoe UI, Arial'; g.fillText(ok ? n.devs.map(d => d.name).join(', ') : L3({ uz: "switch o'rnatilmagan", en: 'no switch yet', ru: 'нет коммутатора' }), n.x, n.y + 30); };
  box(r2, true); box(core, true); nodes.forEach(n => box(n));
  g.textAlign = 'right'; g.fillStyle = '#94a3b8'; g.font = '600 22px Segoe UI, Arial'; g.fillText('OXU Smart Board', W - 30, H - 24);
  return live;
}

export function buildDecor(scene, bld, world, net) {
  const screens = [];                 // { level, draw(now), tex }
  const black = new THREE.MeshStandardMaterial({ color: 0x0b0d10, metalness: 0.6, roughness: 0.35 }), alu = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.85, roughness: 0.3 });
  const add = (parent, m, x, y, z) => { m.position.set(x, y, z); parent.add(m); return m; };
  // ekran: ingichka ramka, ekran (o'z nuri bilan), devor ushlagichi; ry — ekran qaragan tomon
  const surfaces = [];                // yozib-chizsa bo'ladigan ekranlar (boards.js): src() — hozir ko'rinib turgan tasvir
  function display(parent, tex, w, h, pos, ry, { board = false, id, label, src } = {}) {
    if (id) surfaces.push({ id, label, kind: board ? 'smart' : 'tv', w, h, pos, ry, off: 0.0386, src: src || (() => tex.isMaterial ? tex.uniforms.a.value && tex.uniforms.a.value.image : tex.image) });
    const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = ry; parent.add(g);
    add(g, new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.035), board ? new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.5, roughness: 0.4 }) : black), 0, 0, 0.018);
    add(g, new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex.isMaterial ? tex : new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })), 0, 0, 0.0362);
    add(g, new THREE.Mesh(new THREE.BoxGeometry(w * 0.3, h * 0.3, 0.02), alu), 0, 0, 0.005);
    if (board) { add(g, new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.035, 0.07), alu), 0, -h / 2 - 0.04, 0.05); add(g, new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.04), black), 0, h / 2 + 0.035, 0.03); }
    else { const led = add(g, new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), new THREE.MeshBasicMaterial({ color: 0x22c55e })), w / 2 - 0.03, -h / 2 - 0.007, 0.037); void led; }
    return g;
  }
  // ---- slaydlar: har biri bir marta chiziladi va yuklanadi; almashish va yugurik satr videokartada silliq bajariladi ----
  const cards = SLIDES.map(() => null), DUR = 9, SWAP = 0.9, uTime = { value: 0 }, uStrip = { value: null }, uLen = { value: 1 };
  const card = k => { if (!cards[k]) { const S = cards[k] = canvasTex(1280, 720), s = SLIDES[k], go = () => { drawSlide(S.g, 1280, 720, s, k); S.t.needsUpdate = true; }; S.go = go; go(); const im = s.img && img(s.img); if (im && !im.complete) im.addEventListener('load', go, { once: true }); if (!logo.complete) logo.addEventListener('load', go, { once: true }); } return cards[k].t; };
  const strip = canvasTex(4096, 56, 1); strip.t.wrapS = THREE.RepeatWrapping; strip.t.generateMipmaps = false; strip.t.minFilter = THREE.LinearFilter; uStrip.value = strip.t;
  const drawStrip = () => { const g = strip.g; g.fillStyle = '#050a18'; g.fillRect(0, 0, 4096, 56); g.font = '500 24px Segoe UI, Arial'; g.fillStyle = '#c9d6ff'; g.textBaseline = 'alphabetic'; const t = L3(TICK) + '   ·   ', w = Math.min(4096, g.measureText(t).width); g.fillText(t, 0, 36); uLen.value = w / 4096; strip.t.needsUpdate = true; }; drawStrip();
  const players = [];
  function slidePlayer(level, off) {
    const m = new THREE.ShaderMaterial({ toneMapped: false, uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 }, time: uTime, strip: uStrip, len: uLen },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vUv; uniform sampler2D a, b, strip; uniform float k, time, len;
        void main(){ float x = vUv.x + k; vec4 A = texture2D(a, vec2(min(x, 1.0), vUv.y)), B = texture2D(b, vec2(max(x - 1.0, 0.0), vUv.y)); vec4 c = x < 1.0 ? A * (1.0 - 0.45 * k) : B; c.a = 1.0;
          if (vUv.y < 0.0778 && vUv.x > 0.05 && vUv.x < 0.98) { float px = (vUv.x * 1280.0 + time * 46.0) / 4096.0; c.rgb = texture2D(strip, vec2(mod(px, len), vUv.y / 0.0778)).rgb; }
          gl_FragColor = c; #include <colorspace_fragment>
        }`.replace('; #include', ';\n#include') });
    const pl = { level, off, m, i: -1, t: off * 1.7 % DUR, set(i) { this.i = i; m.uniforms.a.value = card(i); m.uniforms.b.value = null; m.uniforms.k.value = 0; } }; pl.set(off % SLIDES.length); m.uniforms.b.value = m.uniforms.a.value; players.push(pl); return m;
  }
  for (const L of [-1, 0, 1]) {
    const m = slidePlayer(L, (L + 1) * 2), lv = bld.levels[L], y = BASE(L);
    // yo'lak: xonalar orqa devoridagi TV
    display(lv, m, 1.3, 0.73, V(-4.3, y + 1.62, -4.72), Math.PI, { id: `tv-h${L + 2}`, label: "Yo'lakdagi smart TV" });
    if (L !== 0) display(lv, m, 1.1, 0.62, V(8.88, y + 1.85, -1.2), -Math.PI / 2, { id: `tv-${L < 0 ? 115 : 315}`, label: 'Smart TV' });             // 115/315 ofis
  }
  // ---- 215: NOC monitoringi (ikki ekran) ----
  { const S = canvasTex(1280, 720); let fr = 0, fps = 0, t0 = performance.now(); const tx = net.transmit.bind(net); net.transmit = (p, f) => { fr++; return tx(p, f); };
    screens.push({ level: 0, z: 'B', every: 1, tex: S.t, draw: now => { const dt = (now - t0) / 1000; if (dt > 1) { fps = fps * 0.5 + (fr / dt) * 0.5; fr = 0; t0 = now; } drawNOC(S.g, 1280, 720, net, fps); } });
    display(bld.levels[0], S.t, 1.25, 0.7, V(5.55, 1.75, -4.47), 0, { id: 'tv-noc', label: 'Monitoring ekrani' }); }
  display(bld.levels[0], slidePlayer(0, 1), 1.25, 0.7, V(6.9, 1.75, -4.47), 0, { id: 'tv-215', label: 'Smart TV' });
  // ---- aqlli doskalar: 214, 114, 314. Sxema faqat tarmoq o'zgarganda chiziladi, yurayotgan paketlar — alohida nuqtalar ----
  const boards = [], dotG = new THREE.CircleGeometry(0.013, 14), dotM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), mtx = new THREE.Matrix4(), C1 = new THREE.Color(0x22c55e), C2 = new THREE.Color(0xf59e0b);
  for (const [L, pos] of [[0, V(-11.86, 1.55, 1.15)], [-1, V(-11.86, 1.55 - FH, 2.3)], [1, V(-11.86, 1.55 + FH, 2.3)]]) {
    const S = canvasTex(1600, 900), g = display(bld.levels[L], S.t, 2.4, 1.35, pos, Math.PI / 2, { board: true, id: `sb-${[114, 214, 314][L + 1]}`, label: 'Aqlli doska' }), dots = new THREE.InstancedMesh(dotG, dotM, 60); dots.count = 0; dots.frustumCulled = false; dots.position.z = 0.038; g.add(dots); g.userData.st = 0;
    boards.push({ level: L, S, dots, edges: [], sig: '' });
  }
  const boardSig = () => net.links.map(l => `${l.a.dev.name}${l.a.name}${l.b.dev.name}${l.b.name}${net.cableOk(l) ? 1 : 0}`).join() + JSON.stringify((net.extra.build || {}).slots || []) + lang();
  const paintBoard = B => { B.edges = drawBoard(B.S.g, 1600, 900, net, L3({ uz: "Bino tarmog'i: qavatlar va uplink", en: 'Building network: floors and uplinks', ru: 'Сеть здания: этажи и аплинки' })); B.S.t.needsUpdate = true; };
  // ---- bannerlar: rasm + sarlavha + faktlar (uch tilda, til almashganda qayta chiziladi) ----
  const banners = [() => { for (const c of cards) if (c) c.go(); drawStrip(); }];
  const posterOf = new Map();
  function banner(L, s, x, z, ry, w = 0.95, h = 1.3) {
    const old = posterOf.get(s), S = old || canvasTex(760, 1040, 2), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: S.t, toneMapped: false })), fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.025), new THREE.MeshStandardMaterial({ color: 0x1b2440, metalness: 0.4, roughness: 0.5 }));
    const g = new THREE.Group(); g.position.set(x, BASE(L) + 1.6, z); g.rotation.y = ry; fr.position.z = 0.012; m.position.z = 0.026; g.add(fr, m); bld.levels[L].add(g);
    const draw = () => { const c = S.g, W = 760, H = 1040; c.fillStyle = '#0b1733'; c.fillRect(0, 0, W, H); const im = s.img && img(s.img); if (im) cover(c, im, 0, 0, W, 560); const sh = c.createLinearGradient(0, 400, 0, 560); sh.addColorStop(0, 'rgba(11,23,51,0)'); sh.addColorStop(1, '#0b1733'); c.fillStyle = sh; c.fillRect(0, 400, W, 160);
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#f5b71f'; c.font = '700 26px Segoe UI, Arial'; c.fillText(L3(s.k), 44, 610); c.fillStyle = '#fff'; c.font = '800 46px Segoe UI, Arial'; let y = wrap(c, L3(s.t), 44, 668, W - 88, 52);
      c.font = '500 27px Segoe UI, Arial'; y += 8; for (const b of L3(s.b)) { c.fillStyle = '#f5b71f'; c.fillRect(44, y - 18, 9, 9); c.fillStyle = '#d7e1ff'; y = wrap(c, b, 66, y, W - 110, 36) + 8; if (y > H - 70) break; }
      c.fillStyle = 'rgba(255,255,255,.45)'; c.font = '500 18px Segoe UI, Arial'; c.fillText(s.img === 'earth-night' ? 'Foto: NASA (public domain)' : s.img ? 'Foto: Wikimedia Commons (public domain)' : 'OXU', 44, H - 28); S.t.needsUpdate = true; };
    if (old) return; posterOf.set(s, S); if (s.img) img(s.img).addEventListener('load', draw); draw(); banners.push(draw);      // bir xil mavzuli bannerlar bitta teksturani bo'lishadi
  }
  // yo'laklarda: har qavatda boshqa mavzular
  const B = SLIDES; const plan = { 0: [B[0], B[5]], 1: [B[4], B[6]], '-1': [B[3], B[2]] };
  for (const L of [-1, 0, 1]) { const [a, b] = plan[L]; banner(L, a, -1.4, -4.72, Math.PI); banner(L, b, 6.2, -4.72, Math.PI); }
  // 114 va 314 sinflari: yon devorda AI va dasturlash bannerlari
  banner(1, B[0], -8.2, 4.38, Math.PI); banner(1, B[4], -4.8, 4.38, Math.PI); banner(-1, B[3], -8.2, 4.38, Math.PI); banner(-1, B[1], -4.8, 4.38, Math.PI);
  new MutationObserver(() => { banners.forEach(d => d()); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // ---- har kadrda: faqat ko'rinib turgan bo'lakdagi ekranlar. vis(qavat, bo'lak) — zones.js ----
  let slow = 0, ahead = 0;
  return {
    surfaces,
    update(dt, level, vis = () => true) {
      uTime.value += dt;
      for (const p of players) {
        if (p.level !== level || (p.off === 1 && p.level === 0 ? !vis(0, 'B') : !(vis(level, 'H') || vis(level, 'B')))) continue;
        p.t += dt; const n = (p.i + 1) % SLIDES.length; if (p.t > DUR * 0.4 && p.m.uniforms.b.value !== cards[n]?.t) { p.m.uniforms.b.value = card(n); continue; }        // keyingi slayd oldindan tayyorlanadi
        if (p.t > DUR) { const u = Math.min(1, (p.t - DUR) / SWAP); p.m.uniforms.k.value = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (u >= 1) { p.i = n; p.t = 0; p.m.uniforms.a.value = card(n); p.m.uniforms.k.value = 0; } }
      }
      for (const B of boards) if (B.level === level && vis(level, 'A')) { let i = 0; for (const [x0, y0, x1, y1] of B.edges) for (let k = 0; k < 3 && i < 60; k++, i++) { const u = (uTime.value * 0.45 + k / 3) % 1; mtx.makeTranslation(((x0 + (x1 - x0) * u) / 1600 - 0.5) * 2.4, (0.5 - (y0 + (y1 - y0) * u) / 900) * 1.35, 0); B.dots.setMatrixAt(i, mtx); B.dots.setColorAt(i, k % 2 ? C2 : C1); } if (B.dots.count !== i) B.dots.count = i; B.dots.instanceMatrix.needsUpdate = true; if (B.dots.instanceColor) B.dots.instanceColor.needsUpdate = true; }
      if ((slow += dt) < 0.5) return; slow = 0; const now = performance.now(); ahead ^= 1;
      if (ahead) { for (const s of screens) if (s.level === level && vis(level, s.z)) { s.draw(now); s.tex.needsUpdate = true; } }
      else { const sg = boardSig(); for (const B of boards) if (B.level === level && B.sig !== sg && vis(level, 'A')) { B.sig = sg; paintBoard(B); } }
    }
  };
}
