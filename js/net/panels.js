// Haqiqiy qurilma panellari (NetBox device type library, CC0). Koordinatalar rasmning ulushida (0…1) o'lchangan,
// shuning uchun port chirog'i va kabel aynan haqiqiy port ustiga tushadi.
// faces: tomonlar ro'yxati; rack — shkafda qaysi tomoni old tarafga qaragan. w — haqiqiy kengligi (m), ears — 19" quloqli.
const R = 'img/panels/';
const F = (n, i) => `FastEthernet0/${n + i}`;
// switch portlari: ustun-ustun (tepada toq, pastda juft), 12 tadan ikki guruh
function grid({ x1, x2, dx, y1, y2, w, h, led, ly, name }) {
  const P = {};
  for (let n = 1; n <= 24; n++) { const g = n > 12 ? 1 : 0, col = Math.floor((n - 1 - g * 12) / 2), odd = n % 2 === 1, cx = (g ? x2 : x1) + col * dx; P[name(n)] = { x: cx, y: odd ? y1 : y2, w, h, led: [[cx + (odd ? -led : led), ly]] }; }
  return P;
}
const FA = n => 'FastEthernet0/' + n;
export const PANELS = {
  c2960: {
    title: 'Cisco Catalyst 2960-Plus 24TC-L', w: 0.4826, ears: true, rack: 0, size: [2600, 239],
    faces: [{ img: 'c2960-front.webp', cap: 'Old panel', sys: [[0.0623, 0.29]], ls: [0.0062, 0.05], ports: { ...grid({ x1: 0.49026, x2: 0.67964, dx: 0.02897, y1: 0.395, y2: 0.71, w: 0.0285, h: 0.24, led: 0.0063, ly: 0.185, name: FA }), 'GigabitEthernet0/1': { x: 0.87786, y: 0.745, w: 0.0286, h: 0.24, led: [[0.901, 0.69]] }, 'GigabitEthernet0/2': { x: 0.92546, y: 0.745, w: 0.0286, h: 0.24, led: [[0.901, 0.805]] } } }]
  },
  c3560: {
    title: 'Cisco Catalyst 3560-24PS', w: 0.4826, ears: true, rack: 0, size: [2600, 258],
    faces: [{ img: 'c3560-front.webp', cap: 'Old panel', ls: [0.009, 0.055], ports: { ...grid({ x1: 0.3478, x2: 0.6049, dx: 0.02913, y1: 0.47, y2: 0.7, w: 0.0245, h: 0.2, led: 0.0059, ly: 0.3, name: FA }), 'GigabitEthernet0/1': { x: 0.8266, y: 0.705, w: 0.028, h: 0.21, led: [[0.85, 0.72]] }, 'GigabitEthernet0/2': { x: 0.8766, y: 0.705, w: 0.028, h: 0.21, led: [[0.9007, 0.72]] } } }]
  },
  c9200l: {
    title: 'Cisco Catalyst 9200L-24P-4G', w: 0.4826, ears: true, rack: 0, size: [2600, 240],
    faces: [{ img: 'c9200l-front.webp', cap: 'Old panel', ls: [0.005, 0.045], ports: { ...grid({ x1: 0.44155, x2: 0.62705, dx: 0.02862, y1: 0.385, y2: 0.69, w: 0.0265, h: 0.22, led: 0.0053, ly: 0.922, name: n => 'GigabitEthernet1/0/' + n }), ...Object.fromEntries([1, 2, 3, 4].map((k, i) => ['GigabitEthernet1/1/' + k, { x: 0.8267 + i * 0.02992, y: 0.7, w: 0.0285, h: 0.22, led: [[0.8267 + i * 0.0298, 0.932]] }])) } }]
  },
  r2951: {
    title: 'Cisco 2951 ISR G2', w: 0.4826, ears: true, rack: 0, size: [2600, 481],
    faces: [{ img: 'r2951-rear.webp', cap: 'Portlar tomoni', ls: [0.007, 0.018], ports: {
      'GigabitEthernet0/0': { x: 0.8889, y: 0.127, w: 0.029, h: 0.11, led: [[0.8773, 0.073], [0.9005, 0.073]] }, 'GigabitEthernet0/1': { x: 0.8369, y: 0.316, w: 0.027, h: 0.11, led: [[0.8267, 0.359], [0.847, 0.359]] }, 'GigabitEthernet0/2': { x: 0.8369, y: 0.163, w: 0.027, h: 0.11, led: [[0.8267, 0.121], [0.847, 0.121]] }, Console: { x: 0.7409, y: 0.316, w: 0.027, h: 0.11 } } }, { img: 'r2951-front.webp', cap: 'Old tomoni', size: [2600, 484], pwr: [0.2558, 0.77, 0.018, 0.23] }]
  },
  r4321: {
    title: 'Cisco ISR 4321', w: 0.369, ears: false, rack: 0, size: [2400, 298],
    faces: [{ img: 'r4321-rear.webp', cap: 'Portlar tomoni', ls: [0.0095, 0.038], pwr: [0.0823, 0.434, 0.026, 0.44], ports: { 'GigabitEthernet0/0/0': { x: 0.361, y: 0.655, w: 0.0327, h: 0.2, led: [[0.348, 0.73], [0.374, 0.73]] }, 'GigabitEthernet0/0/1': { x: 0.361, y: 0.325, w: 0.0327, h: 0.2, led: [[0.348, 0.25], [0.374, 0.25]] }, Console: { x: 0.2993, y: 0.63, w: 0.033, h: 0.21 } } }, { img: 'r4321-front.webp', cap: 'Old tomoni', size: [2400, 298], sys: [[0.1975, 0.41], [0.1975, 0.59]] }]
  },
  r4331: {
    title: 'Cisco ISR 4331', w: 0.4826, ears: true, rack: 0, size: [2600, 240],
    faces: [{ img: 'r4331-rear.webp', cap: 'Portlar tomoni', ls: [0.0064, 0.036], ports: { 'GigabitEthernet0/0/0': { x: 0.06955, y: 0.345, w: 0.0245, h: 0.2, led: [[0.0596, 0.26], [0.0797, 0.26]] }, 'GigabitEthernet0/0/1': { x: 0.06955, y: 0.697, w: 0.0245, h: 0.2, led: [[0.0596, 0.752], [0.0797, 0.752]] }, 'GigabitEthernet0/0/2': { x: 0.1107, y: 0.703, w: 0.029, h: 0.2, led: [[0.1002, 0.571], [0.1212, 0.571]] } } }, { img: 'r4331-front.webp', cap: 'Old tomoni', size: [2600, 240], pwr: [0.9355, 0.49, 0.02, 0.46], sys: [[0.5945, 0.2], [0.5945, 0.4]], ports: { Console: { x: 0.1329, y: 0.59, w: 0.0253, h: 0.2 } } }]
  },
  asa5505: {
    title: 'Cisco ASA 5505', w: 0.2, ears: false, rack: 0, size: [2000, 470],
    faces: [{ img: 'asa5505-rear.webp', cap: 'Portlar tomoni', ls: [0.016, 0.036], ports: { ...Object.fromEntries(Array.from({ length: 8 }, (_, k) => { const x = 0.14 + (1025 - k * 129) * 0.00054; return ['Ethernet0/' + k, { x, y: 0.648, w: 0.06, h: 0.18, led: [[x - 0.0255, 0.5725], [x + 0.0255, 0.5725]] }]; })), Console: { x: 0.8115, y: 0.34, w: 0.065, h: 0.18 } } }, { img: 'asa5505-front.webp', cap: 'Old tomoni', size: [2000, 482], sys: [[0.7185, 0.323], [0.775, 0.323], [0.8315, 0.323]] }]
  },
  r640: {
    title: 'Dell PowerEdge R640', w: 0.4826, ears: true, rack: 0, size: [2130, 193], deep: 0.72,
    faces: [{ img: 'r640-front.webp', cap: 'Old panel' }, { img: 'r640-rear.webp', cap: 'Orqa panel', size: [2130, 221], ls: [0.005, 0.05], nic: { x: 0.345, y: 0.78, w: 0.034, h: 0.3, led: [[0.3345, 0.655], [0.355, 0.655]] } }]
  },
  dl380: {
    title: 'HPE ProLiant DL380 Gen10', w: 0.4826, ears: true, rack: 0, size: [2600, 462], deep: 0.72,
    faces: [{ img: 'dl380-front.webp', cap: 'Old panel', pwr: [0.9315, 0.113, 0.012, 0.07], sys: [[0.9315, 0.21], [0.9315, 0.265]] }, { img: 'dl380-rear.webp', cap: 'Orqa panel', size: [2600, 467], ls: [0.0055, 0.018], nic: { x: 0.44, y: 0.862, w: 0.027, h: 0.12, led: [[0.4305, 0.812], [0.449, 0.812]] } }]
  },
  hub8: {
    title: 'CNet CNFH-608S hub', w: 0.27, ears: false, rack: 0, size: [1600, 236], deep: 0.16,
    faces: [{ img: 'hub8-front.webp', cap: 'Old panel', ls: [0.012, 0.045], sys: [[0.2515, 0.705]], ports: Object.fromEntries(Array.from({ length: 8 }, (_, k) => ['Port ' + k, { x: 0.6455 + (k % 4) * 0.0508, y: k < 4 ? 0.29 : 0.635, w: 0.046, h: 0.27, led: [[0.4185 + k * 0.0191, 0.715]] }])) }]
  },
  c9300: {
    title: 'Cisco Catalyst 9300-24P', w: 0.4826, ears: true, rack: 0, size: [2289, 219],
    faces: [{ img: 'c9300-front.webp', cap: 'Old panel', ls: [0.005, 0.045], ports: { ...grid({ x1: 0.4416, x2: 0.6268, dx: 0.02925, y1: 0.363, y2: 0.637, w: 0.0265, h: 0.2, led: 0.0055, ly: 0.9, name: n => 'GigabitEthernet1/0/' + n }), 'FortyGigabitEthernet1/1/1': { x: 0.842, y: 0.665, w: 0.041, h: 0.2, led: [[0.842, 0.9]] }, 'FortyGigabitEthernet1/1/2': { x: 0.9005, y: 0.665, w: 0.041, h: 0.2, led: [[0.9005, 0.9]] } } }]
  },
  c1000: {
    title: 'Cisco Catalyst 1000-8T-2G-L', w: 0.268, ears: false, rack: 0, size: [1060, 174],
    faces: [{ img: 'c1000-front.webp', cap: 'Old panel', ls: [0.009, 0.05], sys: [[0.057, 0.735]], ports: { ...Object.fromEntries([0.2274, 0.2858, 0.3447, 0.4037, 0.4742, 0.5332, 0.5916, 0.65, 0.7253, 0.7995].map((x, i) => ['GigabitEthernet1/0/' + (i + 1), { x, y: 0.657, w: 0.046, h: 0.24, led: [[x, 0.923]] }])), Console: { x: 0.1505, y: 0.692, w: 0.052, h: 0.25 } } }]
  },
  wlc3504: {
    title: 'Cisco 3504 Wireless Controller', w: 0.2167, ears: false, rack: 0, size: [2000, 365], deep: 0.24,
    faces: [{ img: 'wlc3504-front.webp', cap: 'Old panel', ls: [0.012, 0.045], sys: [[0.8845, 0.892], [0.9145, 0.892], [0.944, 0.892]], ports: Object.fromEntries([0.582, 0.6463, 0.7107, 0.7752].map((x, i) => ['GigabitEthernet' + (i + 1), { x, y: 0.665, w: 0.053, h: 0.23, led: [[x, 0.89]] }])) }]
  },
  hapac2: {
    title: 'MikroTik hAP ac²', w: 0.119, ears: false, rack: 0, size: [1256, 357], deep: 0.098,
    faces: [{ img: 'hapac2-rear.webp', cap: 'Portlar tomoni', ls: [0.016, 0.034], sys: [[0.24, 0.3]], ports: Object.fromEntries([['Internet', 0.3926], ['Ethernet 1', 0.5084], ['Ethernet 2', 0.6247], ['Ethernet 3', 0.741], ['Ethernet 4', 0.857]].map(([n, x]) => [n, { x, y: 0.482, w: 0.105, h: 0.33, led: [[x + 0.035, 0.225]] }])) }]
  },
  // devorga osiladigan Wi-Fi nuqtalari: kabel pastki chetidan kiradi. ap — shkafga emas, kronshteynga
  capax: { title: 'MikroTik cAP ax', w: 0.191, ears: false, ap: 'round', rack: 0, size: [640, 640], deep: 0.043, faces: [{ img: 'capax-front.webp', cap: 'Old tomoni', ls: [0.05, 0.05], sys: [[0.5, 0.5]], ports: { 'Port 0': { x: 0.5, y: 0.965, w: 0.075, h: 0.05 } } }] },
  air3702: { title: 'Cisco Aironet 3702i', w: 0.2208, ears: false, ap: 'square', rack: 0, size: [640, 640], deep: 0.054, faces: [{ img: 'air3702-front.webp', cap: 'Old tomoni', ls: [0.07, 0.013], sys: [[0.5, 0.7675]], ports: { GigabitEthernet0: { x: 0.5, y: 0.965, w: 0.07, h: 0.05 } } }] },
  pcen15: { title: 'ASUS PCE-N15 Wi-Fi adapteri', w: 0.2, ears: false, nic: true, rack: 0, size: [1200, 771], deep: 0.02, faces: [{ img: 'pcen15.webp', cap: 'Karta' }] },
  ups3000: { title: 'APC Smart-UPS 3000', w: 0.4826, ears: true, rack: 0, size: [877, 165], deep: 0.6, faces: [{ img: 'ups3000.webp', cap: 'Old panel' }] },
  pdu8: { title: 'Cabeus PDU, 8 rozetka', w: 0.4826, ears: true, rack: 0, size: [1176, 108], faces: [{ img: 'pdu8.webp', cap: 'Old panel' }] },
  patch24: { title: 'Patch panel 24 port', w: 0.4826, ears: true, rack: 0, size: [2194, 203], faces: [{ img: 'patch24.webp', cap: 'Old panel' }] },
  ups1500: { title: 'APC Smart-UPS 1500', w: 0.4826, ears: true, rack: 0, size: [1698, 340], deep: 0.5, faces: [{ img: 'ups1500.webp', cap: 'Old panel' }] },
  cable1u: { title: 'Kabel organayzeri 1U', w: 0.4826, ears: true, rack: 0, size: [1483, 130], faces: [{ img: 'cable1u.webp', cap: 'Old panel' }] },
  blank1u: { title: "Yopqich panel 1U", w: 0.4826, ears: true, rack: 0, size: [1109, 100], faces: [{ img: 'blank1u.webp', cap: 'Old panel' }] }
};
const BY_SKU = { 2960: 'c2960', 3560: 'c3560', '9200L': 'c9200l', 2951: 'r2951', 4321: 'r4321', 4331: 'r4331', 5505: 'asa5505', Server: 'r640', Hub8: 'hub8', 'PT-Hub': 'hub8', 'C9300-24P': 'c9300', 'C1000-8T': 'c1000', 3504: 'wlc3504', '3702i': 'air3702' };
export const panelOf = d => PANELS[d.ex && d.ex.panel] || PANELS[BY_SKU[d.sku]] || null;
export const panelSrc = f => f.src || R + f.img;      // src — o'zi yig'ilgan server paneli (js/oxu/server3d.js chizadi)
export const faceSize = (p, f) => f.size || p.size;
export const frontOf = id => panelSrc(PANELS[id].faces[PANELS[id].rack]);
// yuzadagi port: { x, y, w, h, led } yoki null
export const facePort = (f, name, isNic) => (f.ports && f.ports[name]) || (isNic && f.nic) || null;

const cache = new Map();
export function loadPanel(src) { if (!cache.has(src)) cache.set(src, new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; })); return cache.get(src); }
