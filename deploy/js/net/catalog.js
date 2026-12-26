import { IOT } from './iot.js';
// Qurilmalar katalogi (Packet Tracer pastki panelidagi kabi): kategoriya → kichik guruh → modellar.
// Har bir model: engine turi, haqiqiy port ro'yxati va ikonka turi (js/net/icons.js da kod bilan chiziladi).
const R = (n, f, s = 0) => Array.from({ length: n }, (_, i) => f(i + s));
const fa24 = R(24, i => `FastEthernet0/${i}`, 1), gi2 = ['GigabitEthernet0/1', 'GigabitEthernet0/2'];

// on: false — panelda ko'rinadi, lekin bu simulyatorda hali ishlamaydi (dasturlanadigan IoT va WLC kontrollerlari)
export const SKUS = [
  // ---- Routers ----
  { id: '4331', sub: 'routers', type: 'router', model: 'ISR4331', ports: R(3, i => `GigabitEthernet0/0/${i}`), console: true, ios: 'ISR4300' },
  { id: '4321', sub: 'routers', type: 'router', model: 'ISR4321', ports: R(2, i => `GigabitEthernet0/0/${i}`), console: true, ios: 'ISR4300' },
  { id: '1941', sub: 'routers', type: 'router', model: '1941', ports: ['GigabitEthernet0/0', 'GigabitEthernet0/1'], console: true, ios: 'C1900' },
  { id: '2901', sub: 'routers', type: 'router', model: '2901', ports: ['GigabitEthernet0/0', 'GigabitEthernet0/1'], console: true, ios: 'C2900' },
  { id: '2911', sub: 'routers', type: 'router', model: '2911', ports: R(3, i => `GigabitEthernet0/${i}`), console: true, ios: 'C2900' },
  { id: '2951', sub: 'routers', type: 'router', model: '2951', ports: R(3, i => `GigabitEthernet0/${i}`), console: true, ios: 'C2900' },
  { id: '819IOX', sub: 'routers', type: 'router', model: '819IOX', ports: ['GigabitEthernet0', 'GigabitEthernet1'], console: true, ios: 'C800' },
  { id: '819HGW', sub: 'routers', type: 'router', model: '819HGW', ports: ['GigabitEthernet0', ...R(4, i => `FastEthernet${i}`)], console: true, ios: 'C800' },
  { id: '829', sub: 'routers', type: 'router', model: '829', ports: R(4, i => `GigabitEthernet${i}`), console: true, ios: 'C800' },
  { id: '1240', sub: 'routers', type: 'router', model: 'CGR1240', ports: ['GigabitEthernet2/1', 'GigabitEthernet2/2', ...R(4, i => `FastEthernet2/${i}`, 3)], console: true, ios: 'CGR1000' },
  { id: 'PT-Router', sub: 'routers', type: 'router', model: 'Router-PT', ports: ['FastEthernet0/0', 'FastEthernet1/0'], console: true, ios: 'C2800' },
  { id: 'PT-Empty', sub: 'routers', type: 'router', model: 'Router-PT-Empty', ports: [], console: true, ios: 'C2800' },
  { id: '1841', sub: 'routers', type: 'router', model: '1841', ports: ['FastEthernet0/0', 'FastEthernet0/1'], console: true, ios: 'C1841' },
  { id: '2620XM', sub: 'routers', type: 'router', model: '2620XM', ports: ['FastEthernet0/0'], console: true, ios: 'C2600' },
  { id: '2621XM', sub: 'routers', type: 'router', model: '2621XM', ports: ['FastEthernet0/0', 'FastEthernet0/1'], console: true, ios: 'C2600' },
  { id: '2811', sub: 'routers', type: 'router', model: '2811', ports: ['FastEthernet0/0', 'FastEthernet0/1'], console: true, ios: 'C2800' },
  // ---- Switches ----
  { id: '2960', sub: 'switches', type: 'switch', model: '2960-24TT', ports: [...fa24, ...gi2], console: true, ios: 'C2960' },
  { id: 'PT-Switch', sub: 'switches', type: 'switch', model: 'Switch-PT', ports: R(6, i => `FastEthernet${i}/1`), console: true, ios: 'C2950' },
  { id: 'PT-Empty-S', label: 'PT-Empty', sub: 'switches', type: 'switch', model: 'Switch-PT-Empty', ports: [], console: true, ios: 'C2950' },
  { id: '3560', label: '3560 24PS', sub: 'switches', type: 'switch', model: '3560-24PS', ports: [...fa24, ...gi2], console: true, ios: 'C3560', l3: true, isl: true, poe: true },
  { id: 'C9300-24P', label: '9300 24P', sub: 'switches', type: 'switch', model: 'C9300-24P', ports: [...R(24, i => `GigabitEthernet1/0/${i}`, 1), ...R(2, i => `FortyGigabitEthernet1/1/${i}`, 1)], kinds: Object.fromEntries(R(2, i => [`FortyGigabitEthernet1/1/${i}`, 'fiber'], 1)), console: true, ios: 'C9300', l3: true, poe: true },
  { id: 'C1000-8T', label: '1000 8T', sub: 'switches', type: 'switch', model: 'C1000-8T-2G-L', ports: R(10, i => `GigabitEthernet1/0/${i}`, 1), console: true, ios: 'C1000' },
  { id: '3650', label: '3650 24PS', sub: 'switches', type: 'switch', model: '3650-24PS', ports: [...R(24, i => `GigabitEthernet1/0/${i}`, 1), ...R(4, i => `GigabitEthernet1/1/${i}`, 1)], console: true, ios: 'C3650', l3: true, poe: true },
  { id: '9200L', label: '9200L 24P', sub: 'switches', type: 'switch', model: 'C9200L-24P-4G', ports: [...R(24, i => `GigabitEthernet1/0/${i}`, 1), ...R(4, i => `GigabitEthernet1/1/${i}`, 1)], kinds: Object.fromEntries(R(4, i => [`GigabitEthernet1/1/${i}`, 'fiber'], 1)), console: true, ios: 'C3650', l3: true, poe: true },
  { id: 'IE2000', label: 'IE 2000', sub: 'switches', type: 'switch', model: 'IE-2000', ports: [...R(8, i => `FastEthernet1/${i}`, 1), 'GigabitEthernet1/1', 'GigabitEthernet1/2'], console: true, ios: 'IE2000' },
  { id: 'PT-Bridge', sub: 'switches', type: 'hub', base: 'Bridge', model: 'Bridge-PT', ports: ['Ethernet0', 'Ethernet1'], bridge: true },
  { id: '2950-24', sub: 'switches', type: 'switch', model: '2950-24', ports: fa24, console: true, ios: 'C2950' },
  { id: '2950T', sub: 'switches', type: 'switch', model: '2950T-24', ports: [...fa24, ...gi2], console: true, ios: 'C2950' },
  // ---- Hubs ----
  { id: 'PT-Hub', sub: 'hubs', type: 'hub', model: 'Hub-PT', ports: R(6, i => `Port ${i}`) },
  { id: 'Hub8', label: 'Hub 8', sub: 'hubs', type: 'hub', model: 'Hub-8', ports: R(8, i => `Port ${i}`) },
  { id: 'PT-Repeater', sub: 'hubs', type: 'hub', base: 'Repeater', model: 'Repeater-PT', ports: ['Port 0', 'Port 1'] },
  { id: 'Coaxial Splitter', sub: 'hubs', type: 'hub', base: 'Splitter', model: 'CoAxialSplitter-PT', ports: ['Coaxial0', 'Coaxial1', 'Coaxial2'] },
  // ---- Wireless ----
  { id: 'Meraki', sub: 'wireless', type: 'ap', model: 'Meraki-MR', ports: ['Port 0'], mer: true },
  { id: 'LAP-PT', sub: 'wireless', type: 'ap', model: 'LAP-PT', ports: ['Port 0'], lap: true },
  { id: '3702i', sub: 'wireless', type: 'ap', model: 'AIR-CAP3702I', ports: ['GigabitEthernet0'], lap: true },
  { id: 'WLC', sub: 'wireless', type: 'ap', model: 'WLC-PT', base: 'WLC', wlc: true, ports: R(4, i => `GigabitEthernet${i}`, 1) }, { id: '3504', sub: 'wireless', type: 'ap', model: 'WLC-3504', base: 'WLC', wlc: true, ports: R(4, i => `GigabitEthernet${i}`, 1) }, { id: '2504', sub: 'wireless', type: 'ap', model: 'WLC-2504', base: 'WLC', wlc: true, ports: R(4, i => `GigabitEthernet${i}`, 1) },
  { id: 'Home Router', sub: 'wireless', type: 'switch', home: true, base: 'Home Router', model: 'HomeRouter-PT-AC', ports: ['Internet', 'Ethernet 1', 'Ethernet 2', 'Ethernet 3', 'Ethernet 4'] },
  ...['AP-PT', 'AP-PT-A', 'AP-PT-AC', 'AP-PT-N'].map(id => ({ id, sub: 'wireless', type: 'ap', model: id, ports: ['Port 0'] })),
  { id: 'WRT300N', sub: 'wireless', type: 'switch', home: true, base: 'Wireless Router', model: 'Linksys-WRT300N', ports: ['Internet', 'Ethernet 1', 'Ethernet 2', 'Ethernet 3', 'Ethernet 4'] },
  { id: 'Home Gateway', sub: 'wireless', type: 'switch', home: true, iotgw: true, lan: '192.168.25', base: 'Home Gateway', model: 'DLC100', ports: ['Internet', 'Ethernet 1', 'Ethernet 2', 'Ethernet 3', 'Ethernet 4'], ssid: 'HomeGateway' },
  // ---- Security ----
  { id: '5506', sub: 'security', type: 'router', fw: true, base: 'ASA', model: 'ASA 5506-X', ports: R(8, i => `GigabitEthernet1/${i}`, 1), console: true, ios: 'ASA' },
  { id: '5505', sub: 'security', type: 'switch', fw: true, base: 'ASA', model: 'ASA 5505', ports: R(8, i => `Ethernet0/${i}`), console: true, ios: 'ASA' },
  // ---- WAN Emulation ----
  { id: 'PT-Cloud', sub: 'wan', type: 'hub', base: 'Cloud', model: 'Cloud-PT', ports: ['Serial0', 'Serial1', 'Serial2', 'Serial3', 'Modem4', 'Modem5', 'Ethernet6', 'Coaxial7'], cloud: true },
  { id: 'PT-Empty-C', label: 'PT-Empty', sub: 'wan', type: 'hub', base: 'Cloud', model: 'Cloud-PT-Empty', ports: ['Ethernet6', 'Coaxial7'], cloud: true },
  { id: 'DSL Modem', sub: 'wan', type: 'hub', base: 'DSL Modem', model: 'DSL-Modem-PT', ports: ['Port 0', 'Port 1'], kinds: { 'Port 0': 'phone' } },
  { id: 'Cable Modem', sub: 'wan', type: 'hub', base: 'Cable Modem', model: 'Cable-Modem-PT', ports: ['Port 0', 'Port 1'], kinds: { 'Port 0': 'coax' } },
  // ---- End Devices ----
  { id: 'PC', sub: 'end', type: 'pc', model: 'PC-PT', ports: ['FastEthernet0', 'USB0'], rs232: true },
  { id: 'Laptop', sub: 'end', type: 'laptop', model: 'Laptop-PT', ports: ['FastEthernet0', 'USB0'], rs232: true },
  { id: 'Server', sub: 'end', type: 'server', model: 'Server-PT', ports: ['FastEthernet0'] },
  { id: 'Printer', sub: 'end', type: 'pc', model: 'Printer-PT', ports: ['FastEthernet0'], noDesktop: true, base: 'Printer' },
  { id: 'IP Phone', sub: 'end', type: 'ipphone', model: '7960', ports: ['Switch', 'PC'], base: 'IP Phone' },
  { id: 'Meraki Server', sub: 'end', type: 'server', model: 'Meraki-Server', ports: ['FastEthernet0'], msrv: true, base: 'Meraki Server' },
  { id: 'VoIP Device', sub: 'end', type: 'ipphone', model: 'Home-VoIP-PT', ports: ['Ethernet', 'Phone'], kinds: { Phone: 'phone' }, adapter: true, base: 'Home VoIP' },
  { id: 'Phone', sub: 'end', type: 'hub', model: 'Analog-Phone-PT', ports: ['Port 0'], kinds: { 'Port 0': 'phone' }, base: 'Analog Phone' },
  { id: 'TV', sub: 'end', type: 'hub', model: 'TV-PT', ports: ['Coaxial0'], base: 'TV' },
  { id: 'Wireless Tablet', sub: 'end', type: 'laptop', model: 'TabletPC-PT', ports: ['Wireless0'], base: 'Tablet' },
  { id: 'Smart Device', sub: 'end', type: 'pc', model: 'SMARTPHONE-PT', ports: ['Wireless0'], base: 'Smartphone' },
  { id: 'Generic Wireless', sub: 'end', type: 'pc', model: 'Wireless End Device', ports: ['Wireless0'], base: 'Wireless End Device' },
  { id: 'Generic Wired', sub: 'end', type: 'pc', model: 'Wired End Device', ports: ['FastEthernet0'], base: 'Wired End Device' },
  { id: 'Sniffer', sub: 'end', type: 'sniffer', model: 'Sniffer', ports: ['FastEthernet0', 'FastEthernet1'] },
  // ---- Home / Smart City / Industrial / Power Grid (IoT) ----
  ...Object.entries(IOT).map(([k, v]) => ({ id: 'iot:' + k, label: v.n, sub: 'iot-' + v.g, type: 'iot', iot: k, model: v.n, base: v.n.replace(/\s+/g, ''), ports: ['Wireless0'] })),
  // ---- Components / IoT ----
  { id: 'MCU Board', sub: 'components', type: 'mcu', model: 'MCU-PT', base: 'MCU', ports: [...R(10, i => `D${i}`), ...R(4, i => `A${i}`), 'USB0'] }, { id: 'SBC Board', sub: 'components', type: 'pc', model: 'SBC-PT', ports: ['FastEthernet0', ...R(10, i => `D${i}`)], base: 'SBC', sbc: true },
  { id: 'Thing', sub: 'components', type: 'thing', model: 'Thing', base: 'Thing', ports: ['D0', 'A0'] }
];

// model → ikonka turi (icons.js)
const ICO = {
  '4331': 'router-isr4k', '4321': 'router-isr4k', '1941': 'router-isr', '2901': 'router-isr', '2911': 'router-isr', '2951': 'router-isr', '819IOX': 'router', '819HGW': 'router', '829': 'router',
  '1240': 'router-cg', 'PT-Router': 'router-pt', 'PT-Empty': 'router-empty', '1841': 'router-old', '2620XM': 'router-old', '2621XM': 'router-old', '2811': 'router-old',
  '2960': 'switch', 'PT-Switch': 'switch-pt', 'PT-Empty-S': 'switch-pt', '3560': 'switch-l3', '3650': 'switch-l3', '9200L': 'switch-l3', 'C9300-24P': 'switch-l3', 'C1000-8T': 'switch', 'IE2000': 'switch-ie', 'PT-Bridge': 'bridge', '2950-24': 'switch-old', '2950T': 'switch-old',
  'PT-Hub': 'hub', 'Hub8': 'hub', 'PT-Repeater': 'repeater', 'Coaxial Splitter': 'splitter',
  'Meraki': 'meraki', 'LAP-PT': 'lap', '3702i': 'ap', 'WLC': 'wlc', '3504': 'wlc', '2504': 'wlc', 'Home Router': 'home-router', 'AP-PT': 'ap', 'AP-PT-A': 'ap-a', 'AP-PT-AC': 'ap-ac', 'AP-PT-N': 'ap-n', 'WRT300N': 'wrt', 'Home Gateway': 'gateway',
  '5506': 'asa', '5505': 'asa', 'PT-Cloud': 'cloud-pt', 'PT-Empty-C': 'cloud', 'DSL Modem': 'dsl', 'Cable Modem': 'cable',
  'PC': 'pc', 'Laptop': 'laptop', 'Server': 'server', 'Printer': 'printer', 'IP Phone': 'ipphone', 'Meraki Server': 'meraki_srv', 'VoIP Device': 'voip', 'Phone': 'phone', 'TV': 'tv',
  'Wireless Tablet': 'tablet', 'Smart Device': 'smart', 'Generic Wireless': 'wireless', 'Generic Wired': 'pc', 'Sniffer': 'sniffer', 'MCU Board': 'mcu', 'SBC Board': 'sbc', 'Thing': 'thing'
};
for (const s of SKUS) s.ico = s.iot ? 'iot-' + s.iot : ICO[s.id] || 'pc';
// Faqat 3D laboratoriyada (classroom.html) uchraydigan jihozlar: 2D labning pastki panelida ko'rinmaydi.
// pass — passiv liniya (rozetka, patch-panel): signal devor ichidagi kabel orqali ikkinchi uchiga o'tadi; needPoe — quvvatni kabeldan oladi.
export const LAB_SKUS = [
  { id: 'Wall Outlet', type: 'hub', model: 'SNR-SMB-2109A', base: 'ROZ', ports: ['Port 1', 'Port 2'], pass: true, ico: 'hub' },
  { id: 'Wall Patch', type: 'hub', model: 'Patch panel, 48 port', base: 'PP', pass: true, ico: 'hub',
    ports: ['114-1', '114-2', '114-3', '114-4', '114-5', '114-6', '115-1', '115-2', '115-3', '115-4', '214-1', '214-2', '214-3', '214-4', '214-5', '214-6', '215-1', '215-2', '215-3', '215-4', '216-1', '216-2', '216-3', '216-4', '314-1', '314-2', '314-3', '314-4', '314-5', '314-6', '315-1', '315-2', '315-3', '315-4', 'Y1-1', 'Y1-2', 'Y2-1', 'Y2-2', 'Y3-1', 'Y3-2'] },
  { id: 'PoE Extender', type: 'hub', model: 'PFT1300', base: 'EXT', ports: ['PoE IN', 'PoE OUT 1', 'PoE OUT 2'], needPoe: 'PoE IN', ico: 'repeater' },
  { id: 'PoE Injector', type: 'hub', model: 'TL-POE150S', base: 'INJ', ports: ['LAN IN', 'PoE OUT'], ico: 'repeater' },
  { id: 'Media Converter', type: 'hub', model: 'SNR-CVT-1000B', base: 'MC', ports: ['RJ45', 'Fiber'], kinds: { Fiber: 'fiber' }, ico: 'repeater' },
  { id: 'SG105E', type: 'switch', model: 'TL-SG105E', ports: R(5, i => `GigabitEthernet0/${i}`, 1), console: false, ios: 'C2960', ico: 'switch' },
  { id: 'SG105PP', type: 'switch', model: 'TL-SG105PP-M2', ports: R(5, i => `GigabitEthernet0/${i}`, 1), console: false, ios: 'C2960', poe: true, ico: 'switch' },
  { id: 'IP Camera', type: 'pc', model: 'IP Camera', base: 'CAM', ports: ['FastEthernet0'], rs232: false, noDesktop: true, needPoe: 'FastEthernet0', ico: 'pc' },
  { id: 'NVR', type: 'server', model: 'DS-7608NI-Q2', base: 'NVR', ports: ['GigabitEthernet0'], noDesktop: true, ico: 'server' }
];
export const SKU = Object.fromEntries([...SKUS, ...LAB_SKUS].map(s => [s.id, s]));
// eski saqlangan ishlar uchun: tur → standart model
export const DEFAULT_SKU = { router: '2911', switch: '2960', pc: 'PC', laptop: 'Laptop', server: 'Server', hub: 'PT-Hub', ipphone: 'IP Phone', ap: 'AP-PT', sniffer: 'Sniffer', iot: 'iot:lamp' };

// Pastki panel: yuqori qator — asosiy kategoriyalar, pastki qator — kichik guruhlar
export const GROUPS = [
  { k: 'net', t: 'Network Devices', ico: 'router', subs: [['routers', 'Routers', 'router'], ['switches', 'Switches', 'switch'], ['hubs', 'Hubs', 'hub'], ['wireless', 'Wireless Devices', 'ap'], ['security', 'Security', 'asa'], ['wan', 'WAN Emulation', 'cloud']] },
  { k: 'endg', t: 'End Devices', ico: 'pc', subs: [['end', 'End Devices', 'pc'], ['iot-home', 'Home', 'iot-lamp-on'], ['iot-city', 'Smart City', 'iot-streetlamp-on'], ['iot-industrial', 'Industrial', 'iot-robot'], ['iot-grid', 'Power Grid', 'iot-solar']] },
  { k: 'comp', t: 'Components', ico: 'mcu', subs: [['components', 'Components', 'mcu']] },
  { k: 'conn', t: 'Connections', ico: 'bolt', subs: [['cables', 'Connections', 'bolt']] }
];
// Kabellar (PT dagi tartibda)
export const CABLES = [
  { id: 'auto', t: 'Automatically Choose Connection Type', sym: 'cb-auto' },
  { id: 'console', t: 'Console', sym: 'cb-console' },
  { id: 'straight', t: 'Copper Straight-Through', sym: 'cb-straight' },
  { id: 'cross', t: 'Copper Cross-Over', sym: 'cb-cross' },
  { id: 'fiber', t: 'Fiber', sym: 'cb-fiber' },
  { id: 'phone', t: 'Phone', sym: 'cb-phone' },
  { id: 'coax', t: 'Coaxial', sym: 'cb-coax' },
  { id: 'dce', t: 'Serial DCE', sym: 'cb-dce' },
  { id: 'dte', t: 'Serial DTE', sym: 'cb-dte' },
  { id: 'octal', t: 'Octal', sym: 'cb-octal' },
  { id: 'iot', t: 'IoT Custom Cable', sym: 'cb-iot' },
  { id: 'usb', t: 'USB', sym: 'cb-usb' }
];
