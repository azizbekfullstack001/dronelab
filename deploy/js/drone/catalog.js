// Dron qismlari katalogi: har bir toifada 3 ta variant. Moslik va hisob-kitob shu yerda.
export const CATS = [
  { key: 'frame', name: 'Rama', icon: '🔲', opts: [
    { id: 'x5', name: 'X5 Freestyle', short: 'X5 220mm', g: 118, L: 0.11, maxProp: 5.1, accent: 0x7c3aed, rec: true,
      specs: [['Diagonal', '220 mm'], ["Qo'l qalinligi", '5 mm'], ['Maks. propeller', '5.1"'], ['Vazn', '118 g']],
      about: "Haqiqiy X (true-X) shakl: barcha motorlar markazdan bir xil masofada. Freestyle uchun eng ko'p ishlatiladigan rama." },
    { id: 'race', name: 'Stretch-X Racer', short: 'Racer 215mm', g: 96, L: 0.107, maxProp: 5.1, accent: 0xe11d48,
      specs: [['Diagonal', '215 mm'], ["Qo'l qalinligi", '4 mm'], ['Maks. propeller', '5.1"'], ['Vazn', '96 g']],
      about: "Yengil poyga ramasi. Vazni kam — tezlanish yuqori, lekin urilishlarga chidamliligi pastroq." },
    { id: 'lr6', name: 'LR6 Long Range', short: 'LR6 270mm', g: 142, L: 0.134, maxProp: 6, accent: 0x0ea5e9,
      specs: [['Diagonal', '270 mm'], ["Qo'l qalinligi", '5 mm'], ['Maks. propeller', '6"'], ['Vazn', '142 g']],
      about: "Uzoq masofaga uchish uchun 6 dyuymli rama. Katta propeller — samaraliroq, ammo og'irroq." }
  ] },
  { key: 'motor', name: 'Motorlar', icon: '⚙', qty: 4, opts: [
    { id: '1950', name: '2207 1950KV', short: '1950KV', kv: 1950, g: 33, color: 0x2563eb, thrust: { 4: 950, 6: 1550 }, amp: { 4: 24, 6: 36 },
      specs: [['Stator', '22 × 7 mm'], ['KV', '1950'], ['Batareya', '6S'], ['Vazn', '33 g']],
      about: "Past KV — 6S (22.2 V) batareya uchun. Kuchlanish yuqori bo'lgani uchun bir xil quvvatda tok kamroq." },
    { id: '2450', name: '2207 2450KV', short: '2450KV', kv: 2450, g: 32, color: 0xd32f2f, thrust: { 4: 1450, 6: 2150 }, amp: { 4: 38, 6: 60 }, rec: true,
      specs: [['Stator', '22 × 7 mm'], ['KV', '2450'], ['Batareya', '4S'], ['Vazn', '32 g']],
      about: "4S batareya uchun klassik motor. 4S da ≈ 36 000 ayl/min." },
    { id: '2750', name: '2306 2750KV', short: '2750KV', kv: 2750, g: 30, color: 0xd4a640, thrust: { 4: 1500, 6: 2250 }, amp: { 4: 44, 6: 68 },
      specs: [['Stator', '23 × 6 mm'], ['KV', '2750'], ['Batareya', '4S'], ['Vazn', '30 g']],
      about: "Poyga motori: tez aylanadi, lekin ko'p tok tortadi — kuchli ESC kerak." }
  ] },
  { key: 'prop', name: 'Propellerlar', icon: '🌀', qty: 4, opts: [
    { id: '51x3', name: '5.1" 3 pallali', short: '5.1" ×3', inch: 5.1, blades: 3, g: 4.3, tf: 1, af: 1, rec: true,
      specs: [['Diametr', '5.1" (130 mm)'], ['Qadam', '4.6"'], ['Pallalar', '3'], ['Vazn', '4.3 g']],
      about: "Eng universal tanlov: yaxshi tortish va boshqaruv." },
    { id: '50x2', name: '5" 2 pallali', short: '5" ×2', inch: 5, blades: 2, g: 3.6, tf: 0.86, af: 0.82,
      specs: [['Diametr', '5" (127 mm)'], ['Qadam', '4.3"'], ['Pallalar', '2'], ['Vazn', '3.6 g']],
      about: "Kam tok tortadi, uzoqroq uchadi, lekin havoni kamroq \"ushlaydi\"." },
    { id: '60x3', name: '6" 3 pallali', short: '6" ×3', inch: 6, blades: 3, g: 6.2, tf: 1.22, af: 1.3,
      specs: [['Diametr', '6" (152 mm)'], ['Qadam', '4"'], ['Pallalar', '3'], ['Vazn', '6.2 g']],
      about: "Katta propeller ko'proq havo suradi, lekin faqat 6 dyuymli ramaga sig'adi." }
  ] },
  { key: 'esc', name: '4-in-1 ESC', icon: '⚡', opts: [
    { id: '35', name: 'ESC 35A 4-in-1', short: '35A', amps: 35, g: 9, color: 0x15171b,
      specs: [['Tok (har motor)', '35 A'], ['Batareya', '3–6S'], ['Protokol', 'DShot600'], ['Vazn', '9 g']],
      about: "Yengil, lekin kuchli motorlar uchun tok zaxirasi kam." },
    { id: '45', name: 'ESC 45A 4-in-1', short: '45A', amps: 45, g: 11, color: 0x1b2430, rec: true,
      specs: [['Tok (har motor)', '45 A'], ['Batareya', '3–6S'], ['Protokol', 'DShot600'], ['Vazn', '11 g']],
      about: "5 dyuymli dron uchun yetarli zaxira bilan." },
    { id: '55', name: 'ESC 55A 4-in-1', short: '55A', amps: 55, g: 14, color: 0x2a1f12,
      specs: [['Tok (har motor)', '55 A'], ['Batareya', '3–6S'], ['Protokol', 'DShot1200'], ['Vazn', '14 g']],
      about: "Katta zaxira — eng kuchli motorlarga ham bardosh beradi." }
  ] },
  { key: 'fc', name: 'Parvoz kontrolleri', icon: '🧠', opts: [
    { id: 'f405', name: 'F405 (MPU6000)', short: 'F405', g: 7, color: 0x0f3d2a, chip: 'F405',
      specs: [['Protsessor', 'STM32F405 168 MHz'], ['Giroskop', 'MPU6000'], ['UART', '5 ta'], ['Vazn', '7 g']],
      about: "Ishonchli va arzon. Ko'p yillar sinalgan giroskop." },
    { id: 'f722', name: 'F722 (BMI270)', short: 'F722', g: 7, color: 0x0b2447, chip: 'F722', rec: true,
      specs: [['Protsessor', 'STM32F722 216 MHz'], ['Giroskop', 'BMI270'], ['UART', '6 ta'], ['Vazn', '7 g']],
      about: "Tezroq protsessor — 8 kHz PID sikli bemalol ishlaydi." },
    { id: 'h743', name: 'H743 (ICM42688)', short: 'H743', g: 8, color: 0x2a0b3d, chip: 'H743',
      specs: [['Protsessor', 'STM32H743 480 MHz'], ['Giroskop', 'ICM42688-P'], ['UART', '8 ta'], ['Vazn', '8 g']],
      about: "Eng kuchli: ko'p qo'shimcha qurilma (GPS, LED) ulash mumkin." }
  ] },
  { key: 'cap', name: 'Kondensator', icon: '🔋', opts: [
    { id: '470-35', name: '470µF 35V', short: '470µF 35V', uf: 470, v: 35, g: 4, rec: true,
      specs: [['Sig\'im', '470 µF'], ['Kuchlanish', '35 V'], ['Turi', 'Low-ESR'], ['Vazn', '4 g']],
      about: "Motorlar keltirib chiqaradigan kuchlanish sakrashlarini so'ndiradi. 4S va 6S uchun mos." },
    { id: '1000-25', name: '1000µF 25V', short: '1000µF 25V', uf: 1000, v: 25, g: 6,
      specs: [['Sig\'im', '1000 µF'], ['Kuchlanish', '25 V'], ['Turi', 'Low-ESR'], ['Vazn', '6 g']],
      about: "Katta sig'im, lekin kuchlanishi faqat 25 V gacha." },
    { id: '220-16', name: '220µF 16V', short: '220µF 16V', uf: 220, v: 16, g: 2,
      specs: [['Sig\'im', '220 µF'], ['Kuchlanish', '16 V'], ['Turi', 'Oddiy'], ['Vazn', '2 g']],
      about: "Kichik va yengil — lekin uning kuchlanishiga e'tibor bering!" }
  ] },
  { key: 'rx', name: 'Qabul qilgich', icon: '📡', opts: [
    { id: 'elrs', name: 'ExpressLRS 2.4 GHz', short: 'ELRS', kind: 'elrs', g: 1.5, rec: true,
      specs: [['Chastota', '2.4 GHz'], ['Masofa', '≈ 10 km'], ['Kechikish', '≈ 4 ms'], ['Vazn', '1.5 g']],
      about: "Ochiq kodli, juda tez va uzoq masofali radio tizim." },
    { id: 'tbs', name: 'TBS Crossfire Nano', short: 'Crossfire', kind: 'tbs', g: 3,
      specs: [['Chastota', '915 MHz'], ['Masofa', '≈ 30 km'], ['Kechikish', '≈ 7 ms'], ['Vazn', '3 g']],
      about: "Past chastota to'siqlardan yaxshi o'tadi — uzoq masofa uchun." },
    { id: 'frsky', name: 'FrSky R-XSR', short: 'FrSky', kind: 'frsky', g: 1.5,
      specs: [['Chastota', '2.4 GHz'], ['Masofa', '≈ 1.5 km'], ['Kechikish', '≈ 9 ms'], ['Vazn', '1.5 g']],
      about: "Eski, lekin hali keng tarqalgan tizim." }
  ] },
  { key: 'cam', name: 'FPV kamera', icon: '📷', opts: [
    { id: 'a19', name: 'Analog 1200TVL', short: 'Analog 19mm', sys: 'analog', mm: 19, g: 7, rec: true,
      specs: [['Tizim', 'Analog'], ["O'lcham", '19 mm'], ['Kechikish', '< 1 ms'], ['Vazn', '7 g']],
      about: "Kechikishi deyarli yo'q, rasmi esa past sifatli." },
    { id: 'a14', name: 'Analog Nano', short: 'Nano 14mm', sys: 'analog', mm: 14, g: 4,
      specs: [['Tizim', 'Analog'], ["O'lcham", '14 mm'], ['Kechikish', '< 1 ms'], ['Vazn', '4 g']],
      about: "Kichik kamera — 19 mm o'rindiqqa adapter bilan qo'yiladi." },
    { id: 'hd', name: 'HD raqamli kamera', short: 'HD kamera', sys: 'hd', mm: 19, g: 9,
      specs: [['Tizim', 'Raqamli HD'], ["O'lcham", '19 mm'], ['Kechikish', '≈ 22 ms'], ['Vazn', '9 g']],
      about: "Tiniq 1080p rasm. Faqat raqamli VTX bilan ishlaydi." }
  ] },
  { key: 'vtx', name: 'Video uzatkich (VTX)', icon: '📺', opts: [
    { id: 'a400', name: 'Analog VTX 400mW', short: '400mW', sys: 'analog', mw: 400, g: 5, rec: true,
      specs: [['Tizim', 'Analog 5.8 GHz'], ['Quvvat', '25–400 mW'], ['Antenna', 'MMCX'], ['Vazn', '5 g']],
      about: "Tasvirni ko'zoynakka 5.8 GHz chastotada uzatadi." },
    { id: 'a1000', name: 'Analog VTX 1W', short: '1W', sys: 'analog', mw: 1000, g: 8,
      specs: [['Tizim', 'Analog 5.8 GHz'], ['Quvvat', '25–1000 mW'], ['Antenna', 'MMCX'], ['Vazn', '8 g']],
      about: "Kuchli, lekin juda qiziydi." },
    { id: 'hd', name: 'HD raqamli VTX', short: 'HD VTX', sys: 'hd', mw: 500, g: 28,
      specs: [['Tizim', 'Raqamli 5.8 GHz'], ['Quvvat', '25–500 mW'], ['Sovutish', 'Ventilyator'], ['Vazn', '28 g']],
      about: "Raqamli tasvir uzatadi. Og'irroq va sovutish kerak." }
  ] },
  { key: 'bat', name: 'Batareya', icon: '🔋', opts: [
    { id: '4s1300', name: '4S 1300 mAh', short: '4S 1300', cells: 4, mAh: 1300, g: 160,
      specs: [['Kuchlanish', '14.8 V (16.8 maks.)'], ["Sig'im", '1300 mAh'], ['Razryad', '120C'], ['Vazn', '160 g']],
      about: "Yengil — dron chaqqonroq, lekin parvoz qisqaroq." },
    { id: '4s1500', name: '4S 1500 mAh', short: '4S 1500', cells: 4, mAh: 1500, g: 185, rec: true,
      specs: [['Kuchlanish', '14.8 V (16.8 maks.)'], ["Sig'im", '1500 mAh'], ['Razryad', '120C'], ['Vazn', '185 g']],
      about: "4S uchun eng ommabop tanlov." },
    { id: '6s1100', name: '6S 1100 mAh', short: '6S 1100', cells: 6, mAh: 1100, g: 180,
      specs: [['Kuchlanish', '22.2 V (25.2 maks.)'], ["Sig'im", '1100 mAh'], ['Razryad', '120C'], ['Vazn', '180 g']],
      about: "Yuqori kuchlanish — faqat past KV motorlar bilan." }
  ] }
];

export const CAT = Object.fromEntries(CATS.map(c => [c.key, c]));
export const opt = (cat, id) => CAT[cat].opts.find(o => o.id === id);
export const recommended = () => Object.fromEntries(CATS.map(c => [c.key, c.opts.find(o => o.rec).id]));

// Tanlangan to'plamni tahlil qilish: moslik + vazn, tortish, parvoz vaqti
export function analyze(sel) {
  const o = k => sel[k] ? opt(k, sel[k]) : null;
  const f = o('frame'), m = o('motor'), p = o('prop'), e = o('esc'), b = o('bat'), c = o('cap'), cam = o('cam'), v = o('vtx');
  const notes = [];
  const err = t => notes.push({ lvl: 'bad', t }), warn = t => notes.push({ lvl: 'warn', t });
  let auw = 22; // simlar, vintlar, remen
  CATS.forEach(cat => { const x = o(cat.key); if (x) auw += x.g * (cat.qty || 1); });

  if (f && p && p.inch > f.maxProp) err(`<b>${p.name}</b> propeller ${f.name} ramasiga sig'maydi: maksimum ${f.maxProp}". Pallalar ramaga va bir-biriga uriladi.`);
  if (f && p && f.maxProp >= 6 && p.inch < 5.5) warn(`6 dyuymli ramaga kichik propeller: rama og'ir, lekin tortish kam bo'ladi.`);
  let amp = null, thrust = null;
  if (m && b) {
    amp = Math.round(m.amp[b.cells] * (p ? p.af : 1));
    thrust = m.thrust[b.cells] * (p ? p.tf : 1);
    const rpm = Math.round(m.kv * b.cells * 3.7 / 1000) * 1000;
    if (b.cells === 6 && m.kv > 2100) err(`<b>${m.kv}KV</b> motor 6S da ≈ ${rpm.toLocaleString('ru')} ayl/min ga chiqadi va ${amp} A gacha tok tortadi. Chulg'am qizib kuyadi. 6S uchun ≈ 1700–1950KV motor oling.`);
    if (b.cells === 4 && m.kv < 2100) warn(`<b>${m.kv}KV</b> motor 4S da kuchsiz: bitta motor atigi ≈ ${Math.round(thrust)} g tortadi. Bu motor 6S uchun mo'ljallangan.`);
  }
  if (e && amp != null) {
    if (amp > e.amps * 1.12) err(`Har bir motor ${amp} A gacha tok tortadi, ESC esa atigi <b>${e.amps} A</b> ga mo'ljallangan. ESC qizib kuyadi.`);
    else if (amp > e.amps * 0.92) warn(`ESC chegarada ishlaydi: motor ${amp} A, ESC ${e.amps} A. Zaxira kam.`);
  }
  if (c && b) {
    const vmax = b.cells * 4.2;
    if (c.v < vmax) err(`<b>${c.v} V</b> kondensator ${b.cells}S batareyada (${vmax.toFixed(1)} V gacha) yorilib ketadi. Kondensator kuchlanishi batareyanikidan yuqori bo'lishi shart.`);
    else if (c.v < vmax * 1.25) warn(`Kondensator kuchlanish zaxirasi kam (${c.v} V / ${vmax.toFixed(1)} V). Motor tormozlanganda kuchlanish bir lahzaga sakraydi.`);
  }
  if (cam && v && cam.sys !== v.sys) err(`${cam.sys === 'hd' ? 'Raqamli (HD)' : 'Analog'} kamera ${v.sys === 'hd' ? 'raqamli' : 'analog'} VTX bilan ishlamaydi: signal turi har xil.`);
  if (v && v.mw >= 1000) warn(`1 W VTX juda qiziydi va ko'p davlatlarda ruxsat etilgan quvvatdan (25–200 mW) yuqori.`);

  let twr = null, flight = null;
  if (thrust) {
    const total = thrust * 4;
    twr = total / auw;
    const hoverI = 4 * amp * (auw / total);
    if (b) flight = b.mAh / 1000 * 0.8 / hoverI * 60;
    if (twr < 4) warn(`Tortish/vazn nisbati past (${twr.toFixed(1)}): dron sust, shamolga qarshi qiynaladi. 5" dron uchun 6–12 yaxshi.`);
  }
  const all = CATS.every(cat => sel[cat.key]);
  return { notes, auw, twr, flight, amp, all, ok: all && !notes.some(n => n.lvl === 'bad') };
}
