// 215-xona: server xonasini noldan qurish. Bo'sh 42U shkaf, do'kon (router, switch, server, xavfsizlik devori, UPS, patch panel…),
// yetkazib berilgan qutilarni shkafga o'rnatish, vint bilan mahkamlash, kabel tortish (kabel stendidan) va konsol orqali sozlash.
import * as THREE from 'three';
import { hqCanvas, HQ, ANISO } from './quality.js';
import { drawLines } from './textfit.js';
import { el, toast } from '../common/ui.js';
import { sfx } from '../common/audio.js';
import { about, fitness } from './devinfo.js';
import { TOOLS, toolById, toolMesh, productImage, carriedMesh, boxH } from './tools.js';
import { decorPanel } from './devices.js';
import { dressServerRoom, rackLights, shopScreen, place as putModel, Guide, STATIONS } from './serverroom.js';
import { frontOf } from '../net/panels.js';
import { installModule, nic } from '../net/engine.js';
import { auth } from '../common/auth.js';
import { ic, tile, slideInk } from './icons.js';
import { T, PARTS, part, specOf, newBuild, clean, isEmpty, summary, titleOf, shortSpec, hwLines } from './serverparts.js';
import { buildModel, panelFor, shotOf, partShots } from './server3d.js';
import { openAssemble, specTable, billTable, money as cashText } from './assemble.js';
import { bakeStatic } from './bake.js';
import { shopDesk, shopMonitor, toolCabinet } from './workstation.js';
import { GEAR, GEAR_CATS, GEAR_TXT } from './gearcat.js';
import { mountsOf, gearSize } from './gear3d.js';
import { addRaw } from '../common/i18n.js';
addRaw(GEAR_TXT);

const U = 0.04445, BASE = 0.09, NU = 42;           // 1U balandligi (m), shkaf tubi, jami U
const V = (x, y, z) => new THREE.Vector3(x, y, z), FH = 3.6;
// Wi-Fi kronshteynlari: [xona] devordagi joy va xonaga qaragan burchak
const AP_SPOTS = [
  { id: 'ap214', room: '214', level: 0, x: -0.15, z: 1.35, ry: -Math.PI / 2 }, { id: 'ap215', room: '215', level: 0, x: 3.15, z: 0.6, ry: Math.PI / 2 },
  { id: 'ap114', room: '114', level: -1, x: -0.15, z: 1.2, ry: -Math.PI / 2 }, { id: 'ap115', room: '115', level: -1, x: 0.15, z: -3.2, ry: Math.PI / 2 },
  { id: 'ap314', room: '314', level: 1, x: -0.15, z: 1.2, ry: -Math.PI / 2 }, { id: 'ap315', room: '315', level: 1, x: 0.15, z: -3.2, ry: Math.PI / 2 }
];

// ---- do'kon katalogi ----
// price — O'zbekiston bozoridagi narx (so'm), 2026-yil dekabr. src — narx olingan do'kon; est — aynan shu model topilmagan,
// yaqin model yoki xorijdagi narx Markaziy bank kursida (23.12.2026: 1 USD = 12 058,04 so'm) hisoblangan; old — ishlatilgan holati.
export const CATALOG = [
  { id: 'r4321', panel: 'r4321', cat: 'router', name: 'Cisco ISR 4321', spec: '2 × GigabitEthernet · IOS XE · 2 NIM slot', price: 23720000, est: 1, u: 1, type: 'router', sku: '4321', depth: 0.3, pre: 'RTR', w: 0.369 },
  { id: 'r4331', panel: 'r4331', cat: 'router', name: 'Cisco ISR 4331', spec: '3 × GigabitEthernet · IOS XE · 2 NIM + SM slot', price: 22696314, src: 'shop.nag.uz', u: 1, type: 'router', sku: '4331', depth: 0.42, pre: 'RTR' },
  { id: 'r2951', panel: 'r2951', cat: 'router', name: 'Cisco 2951 ISR G2', spec: '3 × GigabitEthernet · 4 EHWIC slot', price: 11274827, src: 'glotr.uz', old: 1, u: 2, type: 'router', sku: '2951', depth: 0.46, pre: 'RTR' },
  { id: 'r2911', cat: 'router', name: 'Cisco 2911 ISR G2', spec: '3 × GigabitEthernet · 4 EHWIC slot', price: 1135000, est: 1, old: 1, u: 3, type: 'router', sku: '2911', depth: 0.3, pre: 'RTR' },
  { id: 'r2901', cat: 'router', name: 'Cisco 2901 ISR G2', spec: '2 × GigabitEthernet · 4 EHWIC slot', price: 1133000, est: 1, old: 1, u: 1, type: 'router', sku: '2901', depth: 0.42, pre: 'RTR' },
  { id: 'r1941', cat: 'router', name: 'Cisco 1941 ISR G2', spec: '2 × GigabitEthernet · 2 EHWIC slot · kichik ofis uchun · tokchada', price: 543000, est: 1, old: 1, u: 2, type: 'router', sku: '1941', depth: 0.29, pre: 'RTR', w: 0.343 },
  { id: 'r2811', cat: 'router', name: 'Cisco 2811', spec: '2 × FastEthernet · 4 HWIC slot · eski avlod', price: 543000, est: 1, old: 1, u: 1, type: 'router', sku: '2811', depth: 0.42, pre: 'RTR' },
  { id: 'hapac2', panel: 'hapac2', cat: 'wifi', name: 'MikroTik hAP ac²', spec: 'Wi-Fi router · 1 WAN + 4 LAN · DHCP va NAT tayyor · tokchada', price: 1141000, src: 'itmarket.uz', u: 1, type: 'switch', sku: 'Home Router', depth: 0.098, pre: 'WR', w: 0.119 },
  { id: 'wrt300n', cat: 'wifi', name: 'Linksys WRT300N', spec: 'Wi-Fi router · 1 WAN + 4 LAN · DHCP va NAT tayyor · tokchada', price: 168000, est: 1, old: 1, u: 1, type: 'switch', sku: 'WRT300N', depth: 0.176, pre: 'WR', w: 0.188 },
  { id: 'capax', panel: 'capax', pic: 'capax-photo', cat: 'wifi', name: 'MikroTik cAP ax', spec: "Mustaqil Wi-Fi nuqtasi · switchga 1 kabel · devorga o'rnatiladi", price: 1502932, src: 'shop.nag.uz', u: 1, ap: 1, type: 'ap', sku: 'AP-PT-AC', depth: 0.043, pre: 'AP', w: 0.191 },
  { id: 'ap3702', panel: 'air3702', cat: 'wifi', name: 'Cisco Aironet 3702i', spec: "Yengil nuqta: WLC 3504 boshqaradi · devorga o'rnatiladi", price: 2719763, src: 'shop.nag.uz', u: 1, ap: 1, type: 'ap', sku: '3702i', depth: 0.054, pre: 'LAP', w: 0.2208 },
  { id: 'wlc3504', panel: 'wlc3504', cat: 'wifi', name: 'Cisco 3504 Wireless Controller', spec: 'Aironet nuqtalarini boshqaradi · 4 × Gigabit · tokchada', price: 4520000, est: 1, old: 1, u: 1, type: 'ap', sku: '3504', depth: 0.24, pre: 'WLC', w: 0.2167 },
  { id: 'pcen15', panel: 'pcen15', cat: 'wifi', name: 'ASUS PCE-N15 Wi-Fi adapteri', spec: "PCI Express karta · kompyuterga o'rnatiladi, tarmoq kabeli o'rniga", price: 181000, est: 1, u: 0, nic: 'WMP300N', depth: 0.02, pre: 'NIC', w: 0.2 },
  { id: 's2960', panel: 'c2960', cat: 'switch', name: 'Cisco Catalyst 2960-Plus 24TC-L', spec: '24 × FastEthernet + 2 × Gigabit uplink · L2', price: 500000, src: 'olx.uz', old: 1, u: 1, type: 'switch', sku: '2960', depth: 0.24, pre: 'SW' },
  { id: 's1000', panel: 'c1000', cat: 'switch', name: 'Cisco Catalyst 1000-8T-2G-L', spec: "10 × Gigabit · L2 · kichik xona uchun · tokchada", price: 3834000, est: 1, u: 1, type: 'switch', sku: 'C1000-8T', depth: 0.21, pre: 'SW', w: 0.268 },
  { id: 's3560', panel: 'c3560', cat: 'switch', name: 'Cisco Catalyst 3560-24PS', spec: '24 × FastEthernet PoE + 2 × SFP · L3 marshrutlash', price: 1205660, est: 1, old: 1, u: 1, type: 'switch', sku: '3560', depth: 0.38, pre: 'SW' },
  { id: 's9200', panel: 'c9200l', cat: 'switch', name: 'Cisco Catalyst 9200L-24P-4G', spec: '24 × Gigabit PoE+ · 4 × SFP · IOS XE, L3', price: 24400000, est: 1, u: 1, type: 'switch', sku: '9200L', depth: 0.29, pre: 'SW' },
  { id: 's9300', panel: 'c9300', cat: 'switch', name: 'Cisco Catalyst 9300-24P', spec: '24 × Gigabit PoE+ · 2 × 40G QSFP · IOS XE, L3', price: 18000000, est: 1, old: 1, u: 1, type: 'switch', sku: 'C9300-24P', depth: 0.42, pre: 'SW' },
  { id: 's3650', cat: 'switch', name: 'Cisco Catalyst 3650-24PS', spec: '24 × Gigabit PoE+ · 4 × SFP · L3 marshrutlash', price: 3038000, est: 1, old: 1, u: 1, type: 'switch', sku: '3650', depth: 0.42, pre: 'SW' },
  { id: 's2950', cat: 'switch', name: 'Cisco Catalyst 2950T-24', spec: '24 × FastEthernet + 2 × Gigabit · L2 · eski avlod', price: 591000, est: 1, old: 1, u: 1, type: 'switch', sku: '2950T', depth: 0.24, pre: 'SW' },
  { id: 'sie2000', cat: 'switch', name: 'Cisco IE-2000-8TC-G-L', spec: 'Sanoat kommutatori · 8 × FastEthernet + 2 × Gigabit · issiq va changga chidamli · tokchada', price: 1809000, est: 1, old: 1, u: 3, type: 'switch', sku: 'IE2000', depth: 0.11, pre: 'SW', w: 0.127 },
  { id: 'sg105e', cat: 'switch', name: 'TP-Link TL-SG105E', spec: "5 × Gigabit · bitta xona yoki uzun kabel o'rtasi uchun · tokchada", price: 445500, src: 'glotr.uz', u: 1, type: 'switch', sku: 'SG105E', depth: 0.098, pre: 'SW', w: 0.158 },
  { id: 'sg105pp', cat: 'switch', name: 'TP-Link TL-SG105PP-M2', spec: "5 port · 4 tasi PoE+ · kameralarga quvvat beradi · tokchada", price: 1193100, src: 'glotr.uz', u: 1, type: 'switch', sku: 'SG105PP', depth: 0.101, pre: 'SW', w: 0.209 },
  { id: 'fw5505', panel: 'asa5505', cat: 'sec', name: 'Cisco ASA 5505', spec: 'Xavfsizlik devori · 8 port · tokchada', price: 2411320, est: 1, old: 1, u: 1, type: 'switch', sku: '5505', depth: 0.17, pre: 'FW', w: 0.2 },
  { id: 'fw5506', cat: 'sec', name: 'Cisco ASA 5506-X', spec: 'Xavfsizlik devori · 8 × Gigabit · FirePOWER · tokchada', price: 1278000, est: 1, old: 1, u: 1, type: 'router', sku: '5506', depth: 0.23, pre: 'FW', w: 0.2 },
  { id: 'hub8c', panel: 'hub8', cat: 'sec', name: 'CNet CNFH-608S hub', spec: '8 port · 10/100 Ethernet hub · tokchada', price: 115000, est: 1, u: 1, type: 'hub', sku: 'Hub8', depth: 0.16, pre: 'HUB', w: 0.27 },
  { id: 'srv640', panel: 'r640', cat: 'server', name: 'Dell PowerEdge R640', spec: "Windows Server · 10 disk o'rni · 4 × Gigabit (orqada)", price: 15152000, src: 'servix.uz', old: 1, u: 1, type: 'server', sku: 'Server', depth: 0.72, pre: 'SRV' },
  { id: 'srv380', panel: 'dl380', cat: 'server', name: 'HPE ProLiant DL380 Gen10', spec: "Windows Server · 8 disk o'rni · 4 × Gigabit (orqada)", price: 24912420, src: 'servermall.uz', old: 1, u: 2, type: 'server', sku: 'Server', depth: 0.72, pre: 'SRV' },
  { id: 'ups15', panel: 'ups1500', cat: 'infra', name: 'APC Smart-UPS 1500', spec: "Uzluksiz quvvat manbai · 1500 VA · shkafning pastiga", price: 26705369, src: 'olx.uz', u: 2, decor: 'ups', depth: 0.5, pre: 'UPS' },
  { id: 'ups30', panel: 'ups3000', cat: 'infra', name: 'APC Smart-UPS 3000', spec: "Uzluksiz quvvat manbai · 3000 VA · bir nechta server uchun", price: 38319420, src: 'itmir.uz', u: 2, decor: 'ups', depth: 0.6, pre: 'UPS' },
  { id: 'pdu8', panel: 'pdu8', cat: 'infra', name: 'Cabeus PDU, 8 rozetka', spec: "Shkaf ichidagi quvvat taqsimlagich · o'chirgichli", price: 250000, src: 'itmarket.uz', u: 1, decor: 'pdu', depth: 0.05, pre: 'PDU' },
  { id: 'pp24', panel: 'patch24', cat: 'infra', name: 'Panduit patch panel, 24 port', spec: 'Xonalardan kelgan kabellar shu yerda tugaydi · Cat 6', price: 311850, est: 1, u: 1, decor: 'patch', depth: 0.08, pre: 'PP' },
  { id: 'cm1', panel: 'cable1u', cat: 'infra', name: 'Kabel organayzeri', spec: 'Patch-kabellarni tartibga soladi', price: 111300, src: 'itmag.uz', u: 1, decor: 'manager', depth: 0.06, pre: 'CM' },
  { id: 'bl1', panel: 'blank1u', cat: 'infra', name: 'Yopqich panel', spec: "Bo'sh U ni yopadi, sovuq havo yo'lini to'g'rilaydi", price: 43050, src: 'itmag.uz', u: 1, decor: 'blank', depth: 0.03, pre: 'BL' },
  // kabel tizimi: rozetka va kuchaytirgich devorga, injektor va mediakonverter shkaf tokchasiga; metr — uzunligi bilan sotiladi
  { id: 'roz2', cat: 'cable', fit: 'out', name: 'Devor rozetkasi, 2 × RJ45', spec: "Xona devoridagi bo'sh qutiga o'rnatiladi · kabeli devor ichidan server xonasidagi patch-panelga boradi", price: 25620, src: 'prom.uz', u: 0, type: 'hub', sku: 'Wall Outlet', depth: 0.03, pre: 'ROZ', w: 0.082 },
  { id: 'kanal', cat: 'cable', fit: 'metr', name: 'Kabel-kanal 25 × 16 mm, 10 m', spec: "Plastik himoya: kamera kabeli devor bo'ylab shuning ichida yotadi · yetmasa keraklicha o'zi qo'shiladi", price: 27500, src: 'glotr.uz', u: 0, metr: 10, depth: 0.02, pre: 'KK' },
  { id: 'poeinj', cat: 'cable', name: 'TP-Link TL-POE150S injektor', spec: "Oddiy kommutatordan kelgan kabelga quvvat qo'shadi: bitta kamera yoki Wi-Fi nuqta uchun · tokchada", price: 216000, src: 'glotr.uz', u: 1, type: 'hub', sku: 'PoE Injector', depth: 0.053, pre: 'INJ', w: 0.081 },
  { id: 'poeext', cat: 'cable', fit: 'ext', name: 'Dahua PFT1300 PoE uzaytirgich', spec: "100 m dan uzun kabel o'rtasiga: signal va quvvatni yana 100 m ga uzatadi · 1 kirish, 2 chiqish · devorga", price: 525000, est: 1, u: 0, type: 'hub', sku: 'PoE Extender', depth: 0.03, pre: 'EXT', w: 0.1 },
  { id: 'mc1000', cat: 'cable', name: 'SNR-CVT-1000B mediakonverter', spec: "Mis kabelni optik tolaga o'tkazadi, 100 m dan ancha uzoq masofa uchun; ikki uchiga bittadan kerak · tokchada", price: 339000, est: 1, u: 1, type: 'hub', sku: 'Media Converter', depth: 0.07, pre: 'MC', w: 0.094 },
  // videokuzatuv
  { id: 'camdome', cat: 'cam', fit: 'cam', cam: 'dome', name: 'Hikvision DS-2CD1143G2-I', spec: "Gumbaz kamera · 4 MP · 2,8 mm, 97° · xona va yo'lak uchun · PoE", price: 500200, src: 'glotr.uz', u: 0, type: 'pc', sku: 'IP Camera', depth: 0.1, pre: 'CAM', w: 0.11, fov: 62, mbit: 4 },
  { id: 'cambullet', cat: 'cam', fit: 'cam', cam: 'bullet', name: 'Hikvision DS-2CD1043G2-I', spec: "Silindr kamera · 4 MP · tungi yoritgich 30 m · uzun yo'lak va zinapoya uchun · PoE", price: 507000, src: 'glotr.uz', u: 0, type: 'pc', sku: 'IP Camera', depth: 0.17, pre: 'CAM', w: 0.07, fov: 56, mbit: 4 },
  { id: 'camptz', cat: 'cam', fit: 'cam', cam: 'ptz', name: 'Hikvision DS-2DE2A404IW-DE3', spec: "Buriladigan PTZ kamera · 4 MP · 4× zum · masofadan buriladi · PoE+", price: 1388860, src: 'glotr.uz', u: 0, type: 'pc', sku: 'IP Camera', depth: 0.16, pre: 'CAM', w: 0.13, fov: 66, mbit: 6 },
  { id: 'nvr8', cat: 'cam', name: 'Hikvision DS-7608NI-Q2 va 4 TB WD Purple', spec: "Tarmoq videoregistratori · 8 kamera · disk ichida · shkafga", price: 2054130, src: 'glotr.uz', u: 1, type: 'server', sku: 'NVR', depth: 0.32, pre: 'NVR', w: 0.385, tb: 4 },
  ...GEAR
];
const KIT = ['r4321', 's2960', 'srv640'];      // boshlang'ich to'plam
const CATS = [['router', 'Routerlar', 'router'], ['switch', 'Kommutatorlar', 'switch'], ['wifi', 'Simsiz tarmoq', 'wifi'], ['server', 'Serverlar', 'server'], ['parts', 'Server qismlari', 'cpu'], ['sec', 'Xavfsizlik devori va hub', 'shield'], ['cable', 'Kabel va rozetka', 'outlet'], ['cam', 'Videokuzatuv', 'camera'], ['infra', 'Shkaf jihozlari', 'rack'], ...GEAR_CATS];
const PUT = { t: 'stol', w: 'devor', c: 'shift' }, putOf = p => ['t', 'w', 'c'].filter(k => mountsOf(p).includes(k)).map(k => PUT[k]).join(', ');
const som = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const money = n => el('span', { class: 'som' }, el('span', { translate: 'no' }, som(n)), el('i', {}, "so'm"));
// o'zi yig'ilgan serverlar: pid → katalogdagidek yozuv (narxi va tavsifi qismlaridan hisoblanadi)
const OWN = new Map(), OWN_ID = /^own[a-z0-9]{1,24}$/;
export function ownProduct(pid, raw) { const b = clean(raw); if (!OWN_ID.test(pid) || !b.ok) return null; const S = summary(b), p = { id: pid, own: b, cat: 'server', price: S.cost, est: S.est ? 1 : 0, u: S.u, type: 'server', sku: 'Server', depth: 0.66, pre: 'SRV', panel: panelFor(b), get name() { return titleOf(b); }, get spec() { return shortSpec(b); } }; OWN.set(pid, p); return p; }
export const prod = id => CATALOG.find(p => p.id === id) || OWN.get(id);

const CSS = `
.bld-ov { position: fixed; inset: 0; z-index: 300; display: none; align-items: center; justify-content: center; padding: 16px; background: rgba(13,20,46,.62); font-family: Archivo, system-ui, sans-serif; color: #16224a; }
.bld-ov.on { display: flex; }
.bld:has(.bld-shop) { height: min(720px, 100%); } .bld { width: min(1060px, 100%); max-height: min(740px, 100%); display: flex; flex-direction: column; background: #fff; border-radius: 14px; box-shadow: 0 28px 80px rgba(8,12,34,.5); overflow: hidden; }
.bld-h { display: flex; align-items: center; gap: 14px; padding: 14px 20px; background: #16224a; color: #fff; }
.bld-h h3 { margin: 0; font-size: 19px; font-weight: 800; flex: 1; letter-spacing: -.01em; } .bld-h .cash { font: 700 15px Archivo, system-ui; font-variant-numeric: tabular-nums; } .bld-h .cash small { font-weight: 500; color: #a9b8ea; margin-right: 6px; }
.bld-x { width: 36px; height: 36px; border: 0; background: rgba(255,255,255,.12); color: #fff; border-radius: 9px; font-size: 20px; line-height: 1; cursor: pointer; } .bld-x:hover { background: rgba(255,255,255,.22); }
.bld-b { overflow: auto; padding: 18px 20px 22px; flex: 1; min-height: 0; }
.bld p { line-height: 1.5; }
.bld-btn { padding: 10px 16px; border: 1px solid #16224a; background: #16224a; color: #fff; border-radius: 9px; font: 700 14px Archivo, system-ui; cursor: pointer; white-space: nowrap; } .bld-btn:hover { background: #24357a; } .bld-btn:disabled { opacity: .4; cursor: default; } .bld-btn.sec { background: #fff; color: #16224a; border-color: #bcc6e0; } .bld-btn.sec:hover { background: #f0f3fb; } .bld-btn.danger { background: #fff; color: #b3261e; border-color: #e6b8b4; } .bld-btn.go { background: #f5b71f; border-color: #f5b71f; color: #16224a; } .bld-btn.go:hover { background: #ffc93f; }
.bld button:focus-visible, .bld-belt button:focus-visible { outline: 3px solid #6d8bff; outline-offset: 2px; }
/* do'kon: chapda bo'limlar, o'ngda to'liq kenglikdagi haqiqiy panellar */
.bld-shop { display: grid; grid-template-columns: 210px 1fr; flex: 1; min-height: 0; } .bld-cats { background: #f0f3fb; padding: 14px 10px; display: flex; flex-direction: column; gap: 3px; overflow: auto; }
.bld-cats button { text-align: left; padding: 11px 13px; border: 0; background: none; border-radius: 9px; font: 600 14.5px Archivo, system-ui; color: #33406b; cursor: pointer; } .bld-cats button:hover { background: #e1e7f7; } .bld-cats button.on { background: #16224a; color: #fff; }
.bld-list { overflow: auto; padding: 16px 20px 24px; display: grid; gap: 16px; align-content: start; grid-auto-rows: max-content; }
.bld-kit { display: flex; align-items: center; gap: 16px; padding: 12px 16px; background: #fff6dc; border-radius: 11px; } .bld-kit div { flex: 1; font-size: 13.5px; line-height: 1.4; } .bld-kit b { display: block; font-size: 15px; }
.bld-item { border: 1px solid #dbe1f0; border-radius: 12px; overflow: hidden; background: #fff; } .bld-item:hover { border-color: #9fb0e0; } .bld-item.best { border: 2px solid #1c8a4c; } .bld-item.unfit .pic { opacity: .5; }
.bld-fit { display: flex; gap: 10px; align-items: flex-start; padding: 10px 16px; font-size: 13.5px; line-height: 1.45; } .bld-fit b { display: block; font-size: 14px; } .bld-fit.yes { background: #e3f5ea; color: #0c5a2e; } .bld-fit.ok { background: #f1f4fb; color: #3d4a75; } .bld-fit.no { background: #fdecea; color: #8a1f14; } .bld-fit .ic { flex: none; margin-top: 1px; }
.bld-use { border-top: 1px solid #e6eaf5; font-size: 14px; line-height: 1.5; } .bld-use summary { display: flex; align-items: center; gap: 8px; min-height: 42px; padding: 0 16px; color: #0958d9; font-weight: 650; cursor: pointer; list-style: none; } .bld-use summary::-webkit-details-marker { display: none; } .bld-use summary:hover { background: #f3f6fd; } .bld-use summary:focus-visible { outline: 3px solid #6d8bff; outline-offset: -3px; } .bld-use p { margin: 0; padding: 0 16px 10px; color: #2d3a63; max-width: 78ch; }
.bld-item .pic { padding: 22px 18px; background: linear-gradient(#e8ecf4, #d3d9e6); display: grid; place-items: center; } .bld-item .pic img { width: 100%; max-height: 132px; object-fit: contain; filter: drop-shadow(0 5px 6px rgba(10,16,40,.35)); }
.bld-item .row { display: flex; align-items: center; gap: 16px; padding: 12px 16px; } .bld-item .row > div { flex: 1; min-width: 0; } .bld-item b { font-size: 16px; display: block; } .bld-item small { color: #55618a; font-size: 13px; } .bld-item .price { font: 800 17px Archivo, system-ui; font-variant-numeric: tabular-nums; } .bld-item .price small { display: block; font: 500 12px Archivo, system-ui; color: #55618a; } .som i { font-style: normal; font-weight: 600; font-size: .78em; margin-left: 4px; } .bld-btn .som { margin-left: 8px; } .bld-note { margin: 0; font-size: 13px; color: #55618a; } .bld-item .u { font: 700 12px Archivo, system-ui; color: #33406b; background: #eef1fa; padding: 3px 8px; border-radius: 6px; }
.bld-parts { display: grid; gap: 0; } .bld-part { display: grid; grid-template-columns: 132px minmax(0, 1fr) auto auto; gap: 6px 16px; align-items: center; padding: 12px 0; border-bottom: 1px solid #e0e6f3; } .bld-part img { width: 132px; height: 84px; object-fit: contain; } .bld-part b { font-size: 15.5px; display: block; } .bld-part small { display: block; font-size: 13px; line-height: 1.4; color: #55618a; } .bld-part .has { color: #1b6b45; font-weight: 700; } .bld-part .price { font: 800 16px Archivo, system-ui; font-variant-numeric: tabular-nums; text-align: right; } @media (max-width: 760px) { .bld-part { grid-template-columns: 96px minmax(0, 1fr) auto; } .bld-part img { width: 96px; height: 62px; grid-row: span 2; } .bld-part > div { grid-column: 2 / -1; } .bld-part .price { text-align: left; } }
.bld-split { display: grid; grid-template-columns: 1fr 1.15fr; gap: 22px; } .bld-h4 { margin: 0 0 10px; font-size: 15px; font-weight: 800; }
.bld-front { display: block; width: 100%; max-height: 150px; object-fit: contain; background: linear-gradient(#e8ecf4, #d3d9e6); border-radius: 10px; padding: 16px 12px; margin: 6px 0 12px; box-sizing: border-box; }
.bld-rack { display: grid; background: #0f131a; border: 10px solid #1d232d; border-radius: 6px; max-height: min(570px, 70vh); overflow: auto; }
.bld-u { display: flex; align-items: center; gap: 8px; height: 26px; padding: 0 8px 0 30px; position: relative; background: #161b23; font: 600 12px Archivo, system-ui; color: #7a879c; border: 0; border-bottom: 1px solid #0b0e13; text-align: left; width: 100%; overflow: hidden; } .bld-u > s { position: absolute; left: 0; width: 24px; text-align: right; text-decoration: none; font-size: 11px; color: #64728a; z-index: 1; }
.bld-u em { font-style: normal; flex: 1; } .bld-u.ok { background: #123a2a; color: #9be3be; cursor: pointer; } .bld-u.ok:hover { background: #1b5a40; color: #fff; } .bld-u.bad { color: #454f60; } .bld-u.full { padding: 0 0 0 30px; } .bld-u.full img { width: 100%; height: 100%; object-fit: contain; object-position: left; } .bld-u.full.open { outline: 2px solid #f5b71f; outline-offset: -2px; }
.bld-mini { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 4px 10px; padding: 10px 0; border-bottom: 1px solid #e6eaf4; } .bld-mini img { grid-column: 1 / -1; width: 100%; max-height: 46px; object-fit: contain; object-position: left; } .bld-mini b { font-size: 14px; } .bld-mini small { display: block; font-weight: 500; color: #55618a; font-size: 12.5px; }
.bld-tools { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; } .bld-tool { display: flex; flex-direction: column; gap: 6px; padding: 14px; border: 1px solid #dbe1f0; border-radius: 12px; } .bld-tool.on { border-color: #f5b71f; box-shadow: 0 0 0 3px rgba(245,183,31,.25); } .bld-tool img { height: 130px; object-fit: contain; } .bld-tool b { font-size: 15px; } .bld-tool small { color: #55618a; font-size: 13px; line-height: 1.4; flex: 1; }
.bld-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.bld-pick { display: flex; flex-wrap: wrap; gap: 6px; } .bld-pick button { display: flex; align-items: center; gap: 8px; padding: 5px 12px 5px 6px; border: 1px solid #d0d8ec; background: #fff; border-radius: 9px; font: 600 13px Archivo, system-ui; color: #16224a; cursor: pointer; } .bld-pick img { width: 34px; height: 34px; object-fit: contain; } .bld-pick button.on { border-color: #f5b71f; background: #fff6dc; } .bld-pick button.off { opacity: .42; cursor: default; }
/* o'rnatish: shkafning yaqin ko'rinishi */
.bld-stage { position: relative; margin: 4px 0 16px; background: #0b0e13; border-radius: 10px; padding: 46px 0; overflow: hidden; } .bld-stage .rail { position: absolute; top: 0; bottom: 0; width: 4.2%; background: linear-gradient(90deg, #8b939e, #c6ccd4 45%, #7d858f); } .bld-stage .rail::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(#0000 0 9px, #14181f 9px 23px, #0000 23px 32px); left: 28%; right: 28%; }
.bld-stage .rail.l { left: 1%; } .bld-stage .rail.r { right: 1%; } .bld-stage .dev { position: relative; width: 98%; margin: 0 auto; display: block; filter: drop-shadow(0 8px 10px rgba(0,0,0,.6)); transition: transform .4s ease, opacity .3s; } .bld-stage .dev.out { transform: translateY(6px) scale(.985); opacity: .5; }
.bld-stage .tray { width: 95%; height: 7px; margin: 0 auto; background: linear-gradient(#59626d, #2a3038); border-radius: 0 0 3px 3px; }
.bld-hole { position: absolute; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; border: 0; background: rgba(245,183,31,.28); display: grid; place-items: center; cursor: pointer; padding: 0; z-index: 2; } .bld-hole:not(:disabled) { animation: bldp 1.4s ease-in-out infinite; } .bld-hole svg { width: 30px; height: 30px; transition: transform .35s ease; } .bld-hole:disabled { background: none; cursor: default; }
@keyframes bldp { 50% { box-shadow: 0 0 0 9px rgba(245,183,31,.14); } } @media (prefers-reduced-motion: reduce) { .bld-hole:not(:disabled) { animation: none; } }
.bld-clamp { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 2; }
.bld-prog { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 14px; } .bld-prog div { border-top: 4px solid #d0d8ec; padding-top: 8px; font-size: 13px; color: #55618a; line-height: 1.4; } .bld-prog b { display: block; font-size: 15px; color: #16224a; } .bld-prog .ok { border-color: #2f9e6a; } .bld-prog .cur { border-color: #f5b71f; }
.bld-belt { position: fixed; z-index: 24; left: 50%; bottom: 70px; transform: translateX(-50%); display: none; gap: 6px; padding: 6px; background: rgba(18,28,62,.93); border-radius: 12px; font-family: Archivo, system-ui, sans-serif; }
.bld-belt.on { display: flex; } .bld-belt button { display: flex; align-items: center; gap: 7px; padding: 4px 10px 4px 4px; border: 2px solid transparent; background: rgba(255,255,255,.09); color: #e8edfb; border-radius: 9px; font: 600 12.5px Archivo, system-ui; cursor: pointer; } .bld-belt button img { width: 36px; height: 36px; object-fit: contain; background: #e8ecf4; border-radius: 6px; } .bld-belt button kbd { font: 700 11px Archivo, system-ui; color: #16224a; } .bld-belt button.on { border-color: #f5b71f; } .bld-belt .bag { min-height: 44px; padding: 4px 11px; } .bld-belt .bag b { min-width: 21px; padding: 1px 6px; border-radius: 9px; background: #f5b71f; color: #16224a; font-size: 12px; text-align: center; }
.bld-belt .carry { display: flex; align-items: center; gap: 10px; padding: 2px 10px 2px 4px; color: #ffd975; font: 700 13px Archivo, system-ui; max-width: 330px; line-height: 1.2; } .bld-belt .carry small { display: block; font-size: 11.5px; font-weight: 600; color: #c3cdf0; } .bld-belt .carry img { width: 150px; height: 30px; object-fit: contain; }
@media (max-width: 760px) { .bld-ov { padding: 0; } .bld, .bld:has(.bld-shop) { height: 100%; max-height: 100%; border-radius: 0; } .bld-b { padding: 14px; } .bld-shop { grid-template-columns: 1fr; grid-template-rows: auto 1fr; } .bld-cats { flex-direction: row; padding: 8px; } .bld-cats button { white-space: nowrap; padding: 9px 12px; font-size: 13.5px; } .bld-list { padding: 12px; } .bld-kit { flex-wrap: wrap; } .bld-split { grid-template-columns: 1fr; } .bld-item .row { flex-wrap: wrap; gap: 10px; } .bld-item .row > div { flex-basis: 100%; } .bld-item .price { flex: 1; } .bld-item .pic { padding: 14px 8px; } .bld-prog div { font-size: 0; } .bld-prog b { font-size: 12.5px; } .bld-hole { width: 40px; height: 40px; margin: -20px 0 0 -20px; } .bld-hole svg { width: 22px; height: 22px; } }
@media (max-height: 520px) and (orientation: landscape) { .bld-ov { padding: 0; } .bld, .bld:has(.bld-shop) { width: 100%; height: 100%; max-height: 100%; border-radius: 0; } .bld-h { padding: 7px 14px; } .bld-h h3 { font-size: 16px; } .bld-cats { padding: 6px; } .bld-cats button { padding: 8px 11px; } .bld-stage { padding: 34px 0; } }
@media (max-width: 860px), (pointer: coarse) { .bld-belt { bottom: calc(284px + env(safe-area-inset-bottom, 0px)); max-width: calc(100vw - 16px); } .bld-belt button span, .bld-belt button kbd { display: none; } .bld-belt button { padding: 3px; } .bld-belt .carry img { width: 72px; } .bld-belt .carry { font-size: 11px; max-width: 150px; gap: 6px; } .bld-belt { flex-wrap: wrap; justify-content: center; } .bld-belt .carry { flex-basis: 100%; max-width: none; justify-content: center; } }
@media (max-height: 520px) and (orientation: landscape) { .bld-belt { bottom: 10px; } }
`;

// ---------------- 3D: shkaf va do'kon stoli ----------------
// shkaf ramkasi: oldi mahalliy +z tomonda (ry burchak), orqasi −D da. o: { NU, base, W, D, H, ry, wall, yr }
function buildFrame(scene, world, pos, o = {}) {
  const NUo = o.NU || NU, B0 = o.base ?? BASE, W = o.W || 0.62, D = o.D || 1.0, H = o.H || 2.05, ry = o.ry ?? -Math.PI / 2;
  const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = ry; (o.parent || scene).add(g);
  const steel = new THREE.MeshStandardMaterial({ color: 0x1b2028, metalness: 0.55, roughness: 0.42 });
  for (const [w, h, d, x, y, z] of [[0.03, H, D, -W / 2, H / 2, -D / 2], [0.03, H, D, W / 2, H / 2, -D / 2], [W, 0.04, D, 0, H, -D / 2], [W, o.wall ? 0.03 : 0.08, D, 0, o.wall ? 0.015 : 0.04, -D / 2], [W, H, 0.02, 0, H / 2, -D]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), steel); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !o.wall; g.add(m);
  }
  // old rels: 1U teshiklari va raqamlari
  const CH = Math.round(2048 * H / 2.05), { c, g: x } = hqCanvas(64, CH); x.fillStyle = '#10141a'; x.fillRect(0, 0, 64, CH);
  const px = CH / H; for (let i = 0; i < NUo; i++) { const y = CH - B0 * px - (i + 1) * U * px; x.fillStyle = '#5b6674'; for (const dy of [0.2, 0.5, 0.8]) x.fillRect(40, y + dy * U * px - 3, 8, 6); if ((i + 1) % 2 === 1 || i === NUo - 1) { x.fillStyle = '#8b96a5'; x.font = '700 18px Consolas, monospace'; x.fillText(String(i + 1), 6, y + 0.65 * U * px); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
  for (const sx of [-0.255, 0.255]) { const rail = new THREE.Mesh(new THREE.PlaneGeometry(0.035, H), new THREE.MeshBasicMaterial({ map: t })); rail.position.set(sx, H / 2, 0.004); g.add(rail); }
  if (o.wall) {        // devor shkafi: ochiq shisha eshik va qulf
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.012, H - 0.04, W - 0.03), new THREE.MeshStandardMaterial({ color: 0x9fb6cc, transparent: true, opacity: 0.22, metalness: 0.3, roughness: 0.05 }));
    const hinge = new THREE.Group(); hinge.position.set(W / 2, 0, 0.02); hinge.rotation.y = -Math.PI * 0.62; gl.position.set(0, H / 2, (W - 0.03) / 2); hinge.add(gl); g.add(hinge);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.03, H - 0.02, 0.03), steel); fr.position.set(0, H / 2, W - 0.05); hinge.add(fr);
  } else rackLights(g, H);
  // to'siq: shkaf egallagan joy (oldidagi eshik ochilish joyi bilan)
  const pts = [[-W / 2 - 0.06, 0.1], [W / 2 + 0.06, 0.1], [-W / 2 - 0.06, -D - 0.02], [W / 2 + 0.06, -D - 0.02]].map(([a, b]) => new THREE.Vector3(a, 0, b).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(pos));
  world.colliders.push({ x0: Math.min(...pts.map(p => p.x)), x1: Math.max(...pts.map(p => p.x)), z0: Math.min(...pts.map(p => p.z)), z1: Math.max(...pts.map(p => p.z)), ...(o.yr || {}) });
  g.updateMatrixWorld(true);
  return g;
}
function sign(text, w, h, bg = '#0f1e2e', fg = '#fff') {
  const W = 1024, Hh = Math.round(1024 * h / w), { c, g } = hqCanvas(W, Hh); g.fillStyle = bg; g.fillRect(0, 0, W, Hh); g.fillStyle = fg; drawLines(g, W, Hh, [[text, Math.round(Hh * 0.42), 800, 'Archivo, Segoe UI, Arial']]);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return new THREE.MeshBasicMaterial({ map: t });
}
// Wi-Fi nuqtasi osiladigan kronshteyn: po'lat plastina, pastida RJ45 rozetka
function apBracket(parent, pos, ry) {
  const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = ry; parent.add(g); const M = (c, m, r) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r }), st = M(0xb9c0c9, 0.7, 0.35), dk = M(0x2a3038, 0.3, 0.6), wh = M(0xeef0f3, 0.05, 0.6);
  for (const [w, h, d, x, y, z, m] of [[0.15, 0.15, 0.004, 0, 0, -0.045, st], [0.018, 0.11, 0.012, -0.055, 0, -0.04, st], [0.018, 0.11, 0.012, 0.055, 0, -0.04, st], [0.05, 0.05, 0.006, 0, 0, -0.041, dk], [0.086, 0.086, 0.012, 0, -0.27, -0.044, wh], [0.018, 0.015, 0.002, 0, -0.27, -0.037, dk], [0.02, 0.13, 0.012, 0, -0.165, -0.044, wh]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); g.add(q); }
  g.updateMatrixWorld(true); return g;
}
function decorUnit(p, parent) { return decorPanel(parent, p.panel, p.depth); }

export function setupServerLab(ctx) {
  const { scene, world, net, items, units, mountUnit, useComputer } = ctx;
  if (!document.getElementById('bld-css')) { const s = document.createElement('style'); s.id = 'bld-css'; s.textContent = CSS; document.head.append(s); }
  const st = (net.extra.build ||= { inv: [], slots: [], seq: 0 });
  delete st.cash; st.inv ||= []; st.slots ||= [];
  const readOwn = o => { const r = {}; for (const [k, v] of Object.entries(o && typeof o === 'object' ? o : {})) { const p = ownProduct(k, v); if (p) r[k] = p.own; } return r; }, readStock = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, n]) => part(k) && n > 0).map(([k, n]) => [k, Math.min(999, n | 0)]));
  st.own = readOwn(st.own); st.parts = readStock(st.parts); st.bench = clean(st.bench);
  const save = () => { try { ctx.save && ctx.save(); } catch { /* boshlang'ich yuklanishda hali tayyor emas */ } };

  // ---- 3D ----
  const RACKS = [], RK = new Map();
  const rackOf = s => RK.get(s.r || 'rack3') || RK.get('rack3');
  function makeRack(o) {
    const R = { ...o, NU: o.NU || NU, base: o.base ?? BASE, ry: o.ry ?? -Math.PI / 2 };
    R.n = V(Math.sin(R.ry), 0, Math.cos(R.ry));                       // old tomon (mahalliy +z)
    R.frame = R.ap ? apBracket(R.parent || scene, R.pos, R.ry) : buildFrame(scene, world, R.pos, { NU: R.NU, base: R.base, ry: R.ry, wall: R.wall, W: R.wall ? 0.6 : 0.62, D: R.wall ? 0.45 : 1.0, H: R.wall ? R.base + R.NU * U + 0.05 : 2.05, yr: R.yr, parent: R.parent });
    const nm0 = R.ap ? R.label : R.wall ? R.label.split(' (')[0] : 'Yangi shkaf', nm = () => nm0 + (R.it && R.it.devs.length ? '</b> · ' + R.it.devs.join(', ') + '<b>' : '');     // yorliqda shkafdagi qurilmalar nomi ham
    R.it = {
      id: R.id, kind: 'rack', label: R.label, devs: [], units: [], level: R.level || 0, stand: R.stand, center: R.center, n: R.n.clone(),
      hint: held => R.ap ? `<b>${nm()}</b> &nbsp; <kbd>E</kbd> ${carry ? "Nuqtani o'rnatish" : held ? 'Kabel ulash' : R.it.devs.length ? 'Portlar (kabel uzish)' : "Bo'sh kronshteyn"}${R.it.devs.length && !carry ? ' &nbsp;|&nbsp; <kbd>C</kbd> Wi-Fi sozlamasi &nbsp;|&nbsp; <kbd>B</kbd> Nuqta: mahkamlash va olib tashlash' : ''}` : carry ? `<b>${nm()}</b> &nbsp; <kbd>E</kbd> Yashil joyga o'rnatish &nbsp;|&nbsp; <kbd>B</kbd> Joyni ro'yxatdan tanlash &nbsp;|&nbsp; <kbd>Q</kbd> Stolga qaytarish` : held ? `<b>${nm()}</b> &nbsp; <kbd>E</kbd> Kabel ulash &nbsp;|&nbsp; <kbd>C</kbd> Konsol` : R.it.devs.length ? `<b>${nm()}</b> &nbsp; <kbd>E</kbd> Portlar (kabel uzish) &nbsp;|&nbsp; <kbd>C</kbd> Konsol (CLI) &nbsp;|&nbsp; <kbd>B</kbd> Shkaf: o'rnatish va qurilmalar` : `<b>${nm()}</b> &nbsp; <kbd>E</kbd> Shkaf: o'rnatish va qurilmalar`,
      onInteract: (key, held) => { if (carry && !moving) { if (key === 'B') openPlace(R); else if (key === 'E') install(R, aimU(R, prod(carry.pid))); return true; } 
        // E — portlar (kabel ulash va uzish), B — jihozlar; bo'sh shkafda yoki mahkamlanmagan jihoz bo'lsa E ham jihozlar oynasini ochadi
        if (key === 'B') { openRack(R); return true; } if (key !== 'E') return false; if (R.it.devs.length && (held || !st.slots.some(s => rackOf(s) === R && !s.secured))) return false; openRack(R); return true; },
      extraConsole: () => R.it.devs.map(n => net.byName(n)).filter(d => d && d.type === 'server').map(d => ({ label: `${d.name} — KVM konsol`, sub: 'Serverning klaviatura-ekrani (Command Prompt)', run: () => useComputer(kvmItem(d)) }))
    };
    RACKS.push(R); RK.set(R.id, R); items.push(R.it); return R;
  }
  const rackPos = V(7.85, 0, 2.85);
  const R3 = makeRack({ id: 'rack3', pos: rackPos, label: 'Yangi server shkafi (42U)', stand: V(6.85, 0, 2.85), center: V(7.85, 1.3, 2.85) });
  const frame = R3.frame, rackIt = R3.it;
  dressServerRoom(scene, world, rackPos.x, rackPos.z);
  // 1 va 3-qavat xonalaridagi devor shkaflari (12U) — 1 m balandlikda osilgan
  for (const c of ctx.cabinets || []) {
    const fy = c.pos.y, p = c.pos.clone().setY(fy + 0.95), n = V(Math.sin(c.ry), 0, Math.cos(c.ry));
    makeRack({ id: c.id, pos: p, ry: c.ry, NU: 12, base: 0.03, wall: true, label: c.label, level: c.level, parent: c.parent, yr: { y0: fy - 1, y1: fy + 2.6 },
      stand: c.pos.clone().addScaledVector(n, 0.95).setY(fy), center: p.clone().addScaledVector(n, -0.2).setY(fy + 1.25) });
  }
  // har xonada Wi-Fi nuqtasi uchun devor kronshteyni (2,1 m balandlikda): shkaf mexanizmining bitta joyli turi
  for (const c of AP_SPOTS) { const n = V(Math.sin(c.ry), 0, Math.cos(c.ry)), p = V(c.x, c.level * FH + 2.12, c.z); makeRack({ id: c.id, pos: p, ry: c.ry, NU: 1, base: -U / 2, ap: true, label: `${c.room}-xona Wi-Fi kronshteyni`, level: c.level, parent: ctx.levels && ctx.levels[c.level], stand: V(c.x + n.x * 0.85, c.level * FH, c.z + n.z * 0.85), center: p.clone() }); }
  // do'kon: yetkazib berish stoli
  const desk = new THREE.Group(); desk.position.set(5.0, 0, 3.9); scene.add(desk); const dsk = shopDesk(); dsk.rotation.y = Math.PI; desk.add(dsk);
  // monitor: katalog ochiq turibdi
  const mon = shopMonitor(shopScreen(['r4331', 'c2960', 'r640', 'c9200l'].map(frontOf))); mon.position.set(0.42, 0.79, 0.08); mon.rotation.y = Math.PI + 0.1; desk.add(mon);
  // yetkazilgan qutilar (xarid qilinganda paydo bo'ladi)
  const boxes = new THREE.Group(); scene.add(boxes);
  [[4.42, 0.79, 3.92, 0.1], [4.36, 1.06, 3.94, -0.2], [3.6, 0, 3.95, 0.3], [3.62, 0.34, 3.93, 0]].forEach(([x, y, z, ry], i) => { const fb = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.34, 0.5), new THREE.MeshStandardMaterial({ color: 0xc8a26b, roughness: 0.8 })); fb.position.y = 0.17; const b = putModel(boxes, 'cardboard_box_01', { pos: V(x, y, z), ry, s: i < 2 ? 0.78 : 1, fallback: fb }); b.visible = false; });
  world.colliders.push({ x0: 4.0, x1: 6.0, z0: 3.45, z1: 4.4 });
  const shopIt = {
    id: 'shop', kind: 'shop', label: "Do'kon (server xonasi jihozlari)", stand: V(5.0, 0, 2.85), center: V(5.0, 0.95, 3.8),
    hint: () => st.inv.length ? `<b>Do'kon stoli</b> &nbsp; <kbd>E</kbd> Qutini ochish yoki xarid qilish` : "<b>Do'kon</b> &nbsp; <kbd>E</kbd> Qurilma sotib olish",
    onInteract: (key) => { if (key !== 'E') return true; if (st.inv.length) openDesk(); else openShop(); return true; }
  };
  items.push(shopIt);
  // asboblar qutisi (shkaf yonida, kichik stol ustida)
  const cab = toolCabinet(); cab.group.position.set(6.95, 0, 3.985); cab.group.rotation.y = Math.PI; scene.add(cab.group);
  world.colliders.push({ x0: 6.3, x1: 7.6, z0: 3.55, z1: 4.4 });
  const toolIt = { id: 'toolbox', kind: 'toolbox', label: 'Asboblar qutisi', stand: V(6.95, 0, 2.95), center: V(6.95, 1.05, 3.95), hint: () => "<b>Asboblar qutisi</b> &nbsp; <kbd>E</kbd> Otvertka, shurupovyort, ombur, qisqichlar", onInteract: key => { if (key === 'E') openToolbox(); return true; } };
  items.push(toolIt);
  // server yig'ish stoli: ustida hozirgi yig'ma turadi
  const bench = new THREE.Group(); bench.position.set(8.06, 0, -3.92); scene.add(bench);
  { const M = (c, m, r) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r }), st1 = M(0x39424e, 0.55, 0.45), top1 = M(0xb9c1cb, 0.35, 0.5), esd = M(0x3d6ea8, 0, 0.9), g = new THREE.Group();
    for (const [w, h, d, x, y, z, m] of [[1.5, 0.04, 0.78, 0, 0.86, 0, top1], [1.12, 0.004, 0.72, -0.12, 0.882, 0.01, esd], ...[-0.7, 0.7].flatMap(x => [-0.34, 0.34].map(z => [0.05, 0.84, 0.05, x, 0.42, z, st1])), [1.4, 0.03, 0.66, 0, 0.22, 0, st1], [1.5, 0.3, 0.03, 0, 1.03, -0.385, st1]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.2), sign(T("Server yig'ish stoli", 'Server assembly bench', 'Стол сборки серверов'), 1.2, 0.2, '#16224a')); sg.position.set(0, 1.05, -0.368); g.add(sg); bench.add(g); }
  world.colliders.push({ x0: 7.28, x1: 8.84, z0: -4.4, z1: -3.5 });
  let onBench = null; const syncBench = () => { if (onBench) { bench.remove(onBench); onBench.traverse(m => m.geometry && m.geometry.dispose()); onBench = null; } if (isEmpty(st.bench)) return; onBench = buildModel(st.bench, { on: !!st.bench.ok }).group; onBench.position.set(-0.12, 0.885, 0.01); bench.add(onBench); bakeStatic(onBench); };
  syncBench();
  items.push({ id: 'bench', kind: 'bench', label: "Server yig'ish stoli", stand: V(8.0, 0, -2.95), center: V(8.0, 0.98, -3.9), hint: () => isEmpty(st.bench) ? "<b>Server yig'ish stoli</b> &nbsp; <kbd>E</kbd> Serverni 0 dan yig'ish" : "<b>Server yig'ish stoli</b> &nbsp; <kbd>E</kbd> Yig'ishni davom ettirish", onInteract: key => { if (key === 'E') openBench(); return true; } });
  const syncBoxes = () => boxes.children.forEach((b, i) => { b.visible = i < st.inv.length; });

  // ---- shkafdagi birliklar ----
  const mounted = new Map();   // slot.id → { unit, group, h }
  const kvmItems = new Map();
  function kvmItem(d) { let k = kvmItems.get(d.name); if (!k) { const u = units.find(x => x.dev === d); k = { id: d.name, kind: 'server', dev: d, label: `${d.name} (KVM konsol)`, unit: u, n: V(-1, 0, 0) }; kvmItems.set(d.name, k); } return k; }
  const yOf = (u0, hU, R = R3) => R.base + (u0 - 1) * U + hU * U / 2;
  function mountSlot(s, animate) {
    const p = prod(s.pid); if (!p || mounted.has(s.id)) return;
    const R = rackOf(s), frame = R.frame; let grp, h, unit = null;
    if (p.decor) { const d = decorUnit(p, frame); grp = d.group; h = p.u * U - 0.003; grp.scale.y = h / d.h; }
    else {
      let dev = net.byName(s.name);
      if (!dev) { dev = net.add(p.type, 100 + s.id * 40, 520, s.name, p.sku); dev.hostname = s.name; }
      if (p.own) dev.ex.hw = hwLines(p.own);
      if (p.type === 'server' || p.id === 'hapac2' || p.id === 'capax') dev.ex.panel = p.panel; if (!p.panel && !p.own) dev.ex.rk = [p.u, p.w || 0.4826]; if (p.tb) { dev.ex.hdd = p.tb; delete dev.ex.panel; }      // bir xil SKU, lekin o'z surati
      if (!s.secured) dev.power = false; else dev.power = true;
      unit = mountUnit(frame, dev, net, p.panel || p.own ? 0.48 : p.w || 0.4826, p.depth, p.color); grp = unit.group; h = unit.h; if (!p.ap) { unit.group.scale.y = (p.u * U - 0.003) / unit.h; unit.h = p.u * U - 0.003; }
    }
    grp.position.set(0, yOf(s.u, p.u, R), animate ? 0.7 : 0.002); if (!p.decor) grp.position.z = animate ? 0.7 : 0;
    mounted.set(s.id, { unit, group: grp, slot: s });
    if (animate) slide(grp, 0.7, p.decor ? 0.002 : 0);
    if (unit && s.secured) register(s, unit);
  }
  function slide(g, from, to) { const t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / 700), e = 1 - Math.pow(1 - k, 3); g.position.z = from + (to - from) * e; if (k < 1) requestAnimationFrame(f); }; f(); }
  function register(s, unit) {
    const it = rackOf(s).it; if (!units.includes(unit)) units.push(unit); if (!it.units.includes(unit)) it.units.push(unit);
    if (!it.devs.includes(s.name)) it.devs.push(s.name);
    const dev = unit.dev; dev.power = true; unit.sig = ''; unit.refresh();
  }
  function unmountSlot(s) {
    const m = mounted.get(s.id); if (!m) return;
    const it = rackOf(s).it; if (m.unit) { const dev = m.unit.dev; net.remove(dev); const i = units.indexOf(m.unit); if (i >= 0) units.splice(i, 1); const j = it.units.indexOf(m.unit); if (j >= 0) it.units.splice(j, 1); const k = it.devs.indexOf(s.name); if (k >= 0) it.devs.splice(k, 1); }
    rackOf(s).frame.remove(m.group); mounted.delete(s.id);
  }
  // katalog yangilangan bo'lsa: endi sotilmaydigan eski jihozlar olib tashlanadi 
  for (const s of st.slots.filter(x => !prod(x.pid))) { const d = net.byName(s.name); if (d) net.remove(d); }
  st.slots = st.slots.filter(x => prod(x.pid)); st.inv = st.inv.filter(i => prod(i.pid));
  for (const s of st.slots) mountSlot(s, false);
  syncBoxes();

  // ---- UI ----
  const ov = el('div', { class: 'bld-ov' }); const box = el('div', { class: 'bld' }); ov.append(box); document.body.append(ov);
  const close = () => { ov.classList.remove('on'); };
  ov.addEventListener('pointerdown', e => { if (e.target === ov) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('on')) { close(); e.stopPropagation(); } }, true);
  let wallCost = () => 0;            // devordagi rozetka, kamera, kabel-kanal narxi (wall.js beradi)
  const spent = () => [...st.slots, ...st.inv, ...(st.nics || []), ...(st.free || [])].reduce((a, x) => a + (prod(x.pid) || { price: 0 }).price, 0) + Object.entries(st.parts).reduce((a, [k, n]) => a + part(k).price * n, 0) + summary(st.bench).cost + wallCost();
  const head = (title, withCash = true) => el('div', { class: 'bld-h' }, el('h3', {}, title), withCash && spent() ? el('span', { class: 'cash' }, el('small', {}, 'Jami xarid'), money(spent())) : null, el('button', { class: 'bld-x', type: 'button', 'aria-label': 'Yopish', onclick: close }, '×'));
  let page = '';                     // qaysi oyna ochiq: 'desk', 'shop:cam' va hokazo — mashg'ulot panelidagi mayda qadamlar uchun
  const show = (...kids) => { page = ''; box.replaceChildren(...kids); ov.classList.add('on'); if (document.pointerLockElement) document.exitPointerLock(); };
  const img = (src, cls) => { const i = el('img', { class: cls || '', alt: '' }); i.src = src; return i; };

  // ---- qo'l: asbob yoki qurilma ----
  st.belt = [...new Set(Array.isArray(st.belt) ? st.belt : [])].filter(toolById); if (st.tool && !st.belt.includes(st.tool)) st.tool = null;   // saqlangan holatda notanish asbob bo'lsa, xona ochilmay qolmasin
  // asboblar sumkada turadi: ish boshlanganda kerakligi o'zi qo'lga chiqadi, ish tugagach yana sumkaga qaytadi. pin — talaba o'zi tanlab ushlab turgan asbob
  let tool = null, pin = false, beltOpen = false, usedAt = 0, carry = null, bag = null, handObj = null; st.tool = null;
  const working = () => ov.classList.contains('on') || !!asm || !!document.querySelector('.cm-ov, .cr3-ov, .asm-ov, .cv-ov, .pp-ov');
  const holster = () => { if (!tool) return; const now = performance.now(); if (pin || carry || working()) { usedAt = now; return; } if (now - usedAt > 1200) { tool = st.tool = null; setHand(true); } };
  const belt = el('div', { class: 'bld-belt' }); document.body.append(belt);
  function setHand(quiet) {
    if (handObj) { handObj.removeFromParent(); handObj = null; }
    if (carry) handObj = carriedMesh(prod(carry.pid)); else if (tool) handObj = toolMesh(tool);
    if (handObj) { handObj.userData.hand = 1; scene.add(handObj); }         // hand — sahna guruhlarga ajratilganda qo'ldagi narsa ko'chirilmasin
    drawBelt(); if (!quiet) save();
  }
  function selectTool(id) { if (carry) return toast("Qo'lingiz band: avval qurilmani shkafga qo'ying", 'warn'); tool = tool === id ? null : id; st.tool = tool; pin = !!tool && !working(); beltOpen = false; usedAt = performance.now(); if (tool) sfx.click(); setHand(); }
  function drawBelt() {
    st.belt.sort((a, b) => toolById(a).key - toolById(b).key);       // kamarda 1, 2, 3, 4, 5 tartibida turadi
    const bagB = el('button', { type: 'button', class: 'bag', title: 'Asboblar sumkasi (T)', 'aria-expanded': String(beltOpen), onclick: () => { beltOpen = !beltOpen; drawBelt(); } }, ic(beltOpen ? 'close' : 'tools', 20), el('span', {}, 'Asboblar'), beltOpen ? null : el('b', { class: 'notr' }, st.belt.length), el('kbd', {}, 'T'));
    const kids = !st.belt.length ? [] : (beltOpen ? st.belt : tool ? [tool] : []).map(id => { const t = toolById(id); return el('button', { type: 'button', class: tool === id ? 'on' : '', title: t.name, onclick: () => selectTool(id) }, img(t.img), el('span', {}, t.name.split(' (')[0]), el('kbd', {}, t.key)); }); if (st.belt.length && !carry) kids.push(bagB);
    const c = carry || bag; if (c) kids.push(el('div', { class: 'carry' }, img(productImage(prod(c.pid))), el('div', {}, prod(c.pid).name, bag ? el('small', {}, 'Sumkada') : null)));
    belt.replaceChildren(...kids); belt.classList.toggle('on', kids.length > 0); belt.classList.toggle('all', beltOpen);
  }
  addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '') || document.querySelector('#mod.on, #os.on')) return;
    const t = TOOLS.find(x => 'Digit' + x.key === e.code); if (t && st.belt.includes(t.id)) { if (tool !== t.id) selectTool(t.id); if (ov.classList.contains('on') && again) again(); }
    if (e.code === 'Digit0' && tool) { tool = null; st.tool = null; pin = false; setHand(); }
    if (e.code === 'KeyT' && !e.repeat && st.belt.length && !working()) { beltOpen = !beltOpen; drawBelt(); }
  });
  const need = (ids, what) => { if (ids.includes(tool)) return true; const have = ids.find(i => st.belt.includes(i)); if (have) { tool = st.tool = have; usedAt = performance.now(); setHand(); return true; }      // kerakli asbob kamarda — o'zi qo'lga olinadi
    const names = ids.map(i => toolById(i).name.split(' (')[0]).join(' yoki '); toast(`${what}: qo'lingizda ${names} bo'lishi kerak. Uni asboblar qutisidan oling (do'kon stoli yonida).`, 'warn', 4200); return false; };
  const toolSwitch = (fit = null) => st.belt.length ? el('div', { class: 'bld-pick' }, ...st.belt.map(id => { const t = toolById(id); return el('button', { type: 'button', class: (tool === id ? 'on' : '') + (fit && !fit.includes(id) ? ' off' : ''), disabled: !!fit && !fit.includes(id), 'aria-pressed': String(tool === id), onclick: () => { if (tool !== id) selectTool(id); again && again(); } }, img(t.img), t.name.split(' (')[0]); })) : el('button', { type: 'button', class: 'bld-btn go', onclick: () => openToolbox() }, 'Avval asboblarni olish');
  let again = null;

  function openToolbox() {
    const render = () => { again = null; show(head('Asboblar qutisi', false), el('div', { class: 'bld-b' },
      el('p', { style: 'margin:0 0 12px;color:#5a6b7a;font-size:13px' }, "Qurilmani shkafga o'rnatish uchun asboblar. Olingan asbob sumkangizga tushadi va ish boshlanganda o'zi qo'lga chiqadi. O'zingiz olmoqchi bo'lsangiz: T — sumka, 1–5 — asbob, 0 — sumkaga solish."),
      el('div', { class: 'bld-tools' }, ...TOOLS.map(t => el('div', { class: 'bld-tool' + (tool === t.id ? ' on' : '') }, img(t.img), el('b', {}, t.name), el('small', {}, t.use),
        st.belt.includes(t.id) ? el('button', { class: 'bld-btn ' + (tool === t.id ? '' : 'sec'), type: 'button', onclick: () => { selectTool(t.id); render(); } }, tool === t.id ? "Qo'lda" : "Qo'lga olish") : el('button', { class: 'bld-btn', type: 'button', onclick: () => { st.belt.push(t.id); tool = t.id; st.tool = tool; sfx.click(); setHand(); render(); } }, 'Olish')))),
      el('div', { class: 'bld-row', style: 'margin-top:14px' }, el('button', { class: 'bld-btn', type: 'button', onclick: () => { for (const t of TOOLS) if (!st.belt.includes(t.id)) st.belt.push(t.id); setHand(); toast("Hamma asboblar sumkangizda", 'ok', 2200); render(); } }, "Hammasini sumkaga solish"), st.belt.length ? el('button', { class: 'bld-btn sec', type: 'button', onclick: () => { st.belt = []; tool = null; st.tool = null; setHand(); render(); } }, 'Asboblarni qutiga qaytarish') : null))); };
    render();
  }

  // 3D modeldan olinadigan rasmlar birma-bir chiziladi: bo'lim ochilganda oyna qotib qolmaydi
  const lazyQ = []; let lazyOn = false;
  const lazyRun = () => { const n = lazyQ.shift(); if (!n) { lazyOn = false; return; } if (n[0].isConnected) n[0].src = productImage(n[1]); setTimeout(lazyRun, 0); };
  function lazyImg(p) { if (p.fit !== 'free') return img(productImage(p)); const i = el('img', { alt: '', width: 420, height: 280 }); lazyQ.push([i, p]); if (!lazyOn) { lazyOn = true; requestAnimationFrame(lazyRun); } return i; }
  let shopCat = 'router';
  // hozirgi mashg'ulot qadamiga qaysi model mos: tavsiya etilgani birinchi, mos kelmaydigani sababi bilan oxirida turadi
  const need4 = p => { const L = ctx.lessonNeed && ctx.lessonNeed(); return L && L.cats.includes(p.cat) ? fitness(L.id, p) : null; }, rk = F => F ? F.rank : 1;
  const fitTag = F => !F ? null : F.rank === 2 ? el('div', { class: 'bld-fit yes notr' }, ic('check', 17), el('div', {}, el('b', {}, T("Shu mashg'ulot uchun tavsiya", 'Recommended for this lesson', 'Рекомендуется для этого занятия')), el('span', {}, F.why))) : F.rank === 1 ? el('div', { class: 'bld-fit ok notr' }, el('div', {}, el('span', {}, T("Bu mashg'ulotga ham mos", 'Also suits this lesson', 'Тоже подходит для занятия')))) : el('div', { class: 'bld-fit no notr' }, el('div', {}, el('b', {}, T("Bu mashg'ulotga mos emas", 'Does not suit this lesson', 'Не подходит для занятия')), el('span', {}, F.why)));
  const useBox = (p, open) => { const a = about(p); return a ? el('details', { class: 'bld-use notr', open: open ? '' : null }, el('summary', {}, ic('book', 16), el('span', {}, T('Bu nima va nima uchun kerak?', 'What is it and what is it for?', 'Что это и для чего нужно?'))), el('p', {}, a.what), el('p', {}, a.use)) : null; };
  function openShop() {
    const kitCost = KIT.reduce((a, id) => a + prod(id).price, 0), w = ctx.wantCat && ctx.wantCat(), hasKit = !!w || st.slots.length + st.inv.length > 0;
    const render = () => { const sc = box.querySelector('.bld-list'), y = sc && sc.dataset.c === shopCat ? sc.scrollTop : 0; show(head("Do'kon"), el('div', { class: 'bld-shop' },
      el('div', { class: 'bld-cats' }, ...CATS.map(([k, t, i]) => el('button', { type: 'button', class: shopCat === k ? 'on' : '', 'data-n': k === 'parts' ? PARTS.length : CATALOG.filter(p => p.cat === k).length, 'aria-pressed': String(shopCat === k), onclick: () => { shopCat = k; render(); } }, ic(i, 20), el('span', {}, t)))),
      el('div', { class: 'bld-list', 'data-c': shopCat },
        !hasKit ? el('div', { class: 'bld-kit' }, el('div', {}, el('b', {}, "Birinchi marta qurayapsizmi?"), "Boshlang'ich to'plam: router, kommutator va server"), el('button', { class: 'bld-btn go', type: 'button', onclick: () => { for (const id of KIT) buy(prod(id), null, true); toast("Uchta quti stolga keldi. Birinchisini oching", 'ok', 3200); close(); } }, "To'plamni olish", money(kitCost))) : null,
        st.inv.length ? el('div', { class: 'bld-kit bld-got' }, tile('box', '#0958d9'), el('div', {}, el('b', {}, `Stoldagi qutilar: ${st.inv.length}`), "Xarid qilingan qurilma qutida, do'kon stolida turibdi"), el('button', { class: 'bld-btn', type: 'button', onclick: () => openDesk() }, 'Qutilarni ochish')) : null,
        shopCat === 'parts' ? partList(render) : null,        shopCat === 'parts' ? null : el('p', { class: 'bld-note' }, "Narxlar O'zbekiston do'konlaridan, 2026-yil dekabr. Aynan shu model topilmaganda taxminiy narx yozilgan. Xaridga cheklov yo'q."),
        ...CATALOG.filter(p => p.cat === shopCat).map(p => [p, need4(p)]).sort((a, b) => rk(b[1]) - rk(a[1])).map(([p, F]) => el('div', { class: 'bld-item' + (F && F.rank === 2 ? ' best' : F && !F.rank ? ' unfit' : '') }, fitTag(F),
          el('div', { class: 'pic', style: p.w && !p.fit ? `padding:0 ${Math.round((1 - Math.max(0.24, p.w) / 0.4826) * 50)}%` : null }, lazyImg(p)),
          el('div', { class: 'row' }, el('div', {}, el('b', {}, p.name), el('small', {}, p.spec)), el('span', { class: 'u', title: p.nic ? 'Kompyuterga' : p.fit === 'free' ? "Qayerga qo'yiladi" : p.ap || p.fit ? 'Devorga' : "Shkafda egallaydigan balandlik" }, p.nic ? 'PCIe' : p.fit === 'free' ? putOf(p) : p.metr ? p.metr + ' m' : p.ap || p.fit ? 'devor' : p.u + 'U'), el('span', { class: 'price' }, money(p.price), el('small', {}, p.est ? 'taxminiy' : p.src, p.old ? ', ishlatilgan' : '')), el('button', { class: 'bld-btn', type: 'button', onclick: () => buy(p, render) }, 'Sotib olish')), useBox(p, F && F.rank === 2)))))); box.querySelector('.bld-list').scrollTop = y; page = 'shop:' + shopCat; slideInk(box.querySelector('.bld-cats')); };
    if (w) shopCat = w; render();
  }
  // server qismlari: xarid qilingani yig'ish stolining zaxirasiga tushadi
  const partList = render => { partShots(PARTS); return el('div', { class: 'bld-parts notr' }, el('div', { class: 'bld-kit' }, el('div', {}, el('b', {}, T("Serverni o'zingiz yig'ing", 'Build your own server', 'Соберите сервер сами')), T("Yig'ish stolida qismlarning mosligi tekshiriladi, narxi va parametrlari hisoblanadi", 'The bench checks that parts fit and works out the price and specifications', 'Стол проверяет совместимость и считает цену и параметры')), el('button', { class: 'bld-btn go', type: 'button', onclick: () => { close(); openBench(); } }, T("Yig'ish stolini ochish", 'Open the bench', 'Открыть стол сборки'))),
    ...PARTS.map(p => el('div', { class: 'bld-part' }, img(shotOf(p)), el('div', {}, el('b', {}, p.name), el('small', {}, specOf(p)), st.parts[p.id] ? el('small', { class: 'has' }, T(`Zaxirada ${st.parts[p.id]} ta`, `${st.parts[p.id]} in stock`, `В запасе: ${st.parts[p.id]}`)) : null), el('span', { class: 'price' }, cashText(p.price), el('small', {}, p.est ? T('taxminiy', 'estimate', 'примерно') : p.src)), el('button', { class: 'bld-btn', type: 'button', onclick: () => { st.parts[p.id] = (st.parts[p.id] || 0) + 1; sfx.click(); save(); render(); } }, T('Sotib olish', 'Buy', 'Купить'))))); };
  // yig'ish stoli oynasi
  let asm = null;
  const dropOwn = () => { for (const k of Object.keys(st.own)) if (![...st.slots, ...st.inv].some(x => x.pid === k)) delete st.own[k]; };
  function openBench() {
    if (document.pointerLockElement) document.exitPointerLock(); close();
    asm = openAssemble({ b: st.bench, stock: st.parts, lesson: () => (net.extra.lesson || {}).id === 'L8', save: () => { save(); }, closed: () => { asm = null; syncBench(); },
      own: () => st.inv.filter(i => i !== carry && prod(i.pid).own).map(i => ({ id: i.id, name: prod(i.pid).name, spec: prod(i.pid).spec })),
      open: id => { const i = st.inv.find(x => x.id === id); if (!i || !isEmpty(st.bench)) return; Object.assign(st.bench, clean(prod(i.pid).own)); st.inv = st.inv.filter(x => x !== i); dropOwn(); syncBoxes(); save(); },
      take: () => { const pid = 'own' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), p = ownProduct(pid, JSON.parse(JSON.stringify(st.bench))); if (!p) return; st.own[pid] = p.own; const i = { id: ++st.seq, pid, open: true }; st.inv.push(i); Object.assign(st.bench, newBuild()); syncBoxes(); save(); if (carry) toast("Server do'kon stoliga qo'yildi: qo'lingiz band", 'info', 3200); else takeBox(i); } });
    return asm;
  }
  const openSpec = (s, back) => { const p = prod(s.pid); show(el('div', { class: 'bld-h notr' }, el('h3', {}, `${s.name}: ${p.name}`), el('button', { class: 'bld-x', type: 'button', 'aria-label': 'Yopish', onclick: close }, '×')), el('div', { class: 'bld-b notr' }, el('div', { class: 'bld-split' }, specTable(p.own), el('div', {}, billTable(p.own))), el('button', { class: 'bld-btn sec', type: 'button', style: 'margin-top:16px', onclick: back }, T('Shkafga qaytish', 'Back to the rack', 'Назад к шкафу')))); };
  function buy(p, again2, quiet) {
    if (p.metr) { st.trunk = (st.trunk || 0) + p.metr; save(); sfx.click(); toast(`Kabel-kanal: zaxirada ${st.trunk} m`, 'ok', 2600); again2 && again2(); return; }
    st.inv.push({ id: ++st.seq, pid: p.id }); syncBoxes(); save(); if (quiet) return; sfx.click(); toast(`${p.name} xarid qilindi — quti stolga keldi`, 'ok', 2600); again2 && again2();
  }
  // stol: yetkazilgan qutilar — ombur bilan tasmani kesib ochiladi, qurilma qo'lga olinadi
  function openDesk() {
    const render = () => { again = render; show(head("Do'kon stoli"), el('div', { class: 'bld-b' },
      el('div', { class: 'bld-row', style: 'margin-bottom:14px;justify-content:space-between' }, toolSwitch(), el('button', { class: 'bld-btn sec', type: 'button', onclick: () => openShop() }, "Yana xarid qilish")),
      el('div', { class: 'bld-h4' }, `Yetkazilgan qutilar (${st.inv.length})`),
      el('div', { style: 'display:grid;gap:14px' }, ...st.inv.map(i => { const p = prod(i.pid); return el('div', { class: 'bld-item' }, el('div', { class: 'pic' }, img(productImage(p))),
        el('div', { class: 'row' }, el('div', {}, el('b', {}, p.name), el('small', {}, i.open ? "Quti ochilgan, olib ketsa bo'ladi" : "Plastik tasma bilan bog'langan, ombur kerak")), el('button', { class: 'bld-btn go', type: 'button', disabled: !!(carry || bag), onclick: () => takeBox(i, render) }, i.open ? "Qo'lga olish" : 'Ochish va olish'))); })))); page = 'desk'; };
    render();
  }
  function takeBox(i, render) {
    if (carry || bag) return toast("Qo'lingiz band", 'warn'); const lad = ctx.handsBusy && ctx.handsBusy(), keep = lad && prod(i.pid).fit === 'cam'; if (lad && !keep) return toast("Qo'lingizda narvon bor. Avval uni qo'ying (Q)", 'warn');
    if (!i.open) { if (!need(['pliers'], 'Tasmani kesish')) return; i.open = true; sfx.snap(); toast('Tasma kesildi, quti ochildi', 'ok', 1800); }
    ctx.freeCable && ctx.freeCable(); tool = null; if (keep) bag = i; else carry = i; setHand(); close(); const p = prod(i.pid); if (keep) return toast(`${p.name} sumkangizda. Narvonni kamera joyiga olib boring`, 'info', 3600); toast(p.nic ? `${p.name} qo'lingizda. Uni kompyuterga olib boring va E ni bosing` : p.fit ? { out: `${p.name} qo'lingizda. Uni xona devoridagi bo'sh qutiga olib boring`, cam: `${p.name} qo'lingizda. Kamera joyiga narvon qo'yib, uni devorga mahkamlang`, free: `${p.name} qo'lingizda. Qo'yiladigan joyga qarang, yashil belgi chiqqach E ni bosing: ${putOf(p)}`, ext: `${p.name} qo'lingizda. Uzun kabel uchun «Kabellar» oynasidagi «Kuchaytirgich» tugmasi uni o'zi joylashtiradi` }[p.fit] : p.ap ? `${p.name} qo'lingizda. Uni xona devoridagi Wi-Fi kronshteyniga olib boring` : `${p.name} qo'lingizda. Uni shkafga olib boring`, 'info', 3600);
  }

  const slotAt = (u0, R = R3) => st.slots.find(s => { const p = prod(s.pid); return rackOf(s) === R && u0 >= s.u && u0 < s.u + p.u; });
  // devor shkafiga og'ir va chuqur jihozlar sig'maydi
  const wallFit = (R, p) => p.nic || p.fit ? false : !!p.ap !== !!R.ap ? false : !R.wall || (p.cat !== 'server' && p.decor !== 'ups' && p.depth <= 0.42);
  function rackRows(sp, onPick, R = R3) {
    const rows = []; for (let u0 = R.NU; u0 >= 1; u0--) {
      const s = slotAt(u0, R), p = s && prod(s.pid);
      if (s) { if (u0 === s.u + p.u - 1) rows.push(el('div', { class: 'bld-u full' + (s.secured ? '' : ' open'), style: `height:${p.u * 26}px`, title: `${s.name} — ${p.name}${s.secured ? '' : ' (mahkamlanmagan)'}` }, el('s', {}, String(s.u)), img(productImage(p)))); continue; }
      const fits = sp && wallFit(R, sp) && u0 + sp.u - 1 <= R.NU && Array.from({ length: sp.u }, (_, k) => !slotAt(u0 + k, R)).every(Boolean);
      rows.push(el(fits ? 'button' : 'div', { type: fits ? 'button' : null, class: 'bld-u' + (sp ? (fits ? ' ok' : ' bad') : ''), onclick: fits ? () => onPick(u0) : null }, el('s', {}, String(u0)), el('em', {}, fits ? `Shu yerga (${sp.u}U)` : '')));
    }
    const r = el('div', { class: 'bld-rack' }, ...rows); requestAnimationFrame(() => { const tgt = r.querySelector('.full'); r.scrollTop = tgt ? Math.max(0, tgt.offsetTop - r.offsetTop - 120) : R.NU > 20 ? 14 * 26 : 0; }); return r;
  }
  const noFit = (R, p) => toast(p.fit === 'free' ? `${p.name} shkafga o'rnatilmaydi. Qo'yiladigan joy: ${putOf(p)}` : p.fit ? `${p.name} shkafga emas, devorga o'rnatiladi` : p.nic ? "Bu karta kompyuterga o'rnatiladi: kompyuter yoniga borib E ni bosing" : p.ap ? "Bu nuqta devorga o'rnatiladi: xona devoridagi Wi-Fi kronshteyniga olib boring" : R.ap ? "Kronshteynga faqat Wi-Fi nuqtasi o'rnatiladi" : `${p.name} devor shkafiga sig'maydi (og'ir yoki chuqur). Uni 215-xonadagi katta shkafga o'rnating.`, 'warn', 4200);
  function openPlace(R = R3) {
    const p = prod(carry.pid); if (!wallFit(R, p)) return noFit(R, p);
    const tip = { server: "Og'ir jihoz: shkafning pastki yarmiga qo'ying", infra: p.decor === 'ups' ? "Eng og'ir jihoz: shkafning eng pastiga qo'ying" : 'Kommutator yoniga qo\'ysangiz kabellar qisqa chiqadi' }[p.cat] || "Router va kommutatorlar odatda shkafning yuqori qismida, ko'z balandligida turadi";
    show(head("Shkafdan joy tanlang", false), el('div', { class: 'bld-b' }, el('div', { class: 'bld-split' },
      el('div', {}, el('div', { class: 'bld-h4' }, p.name), img(productImage(p), 'bld-front'), el('p', { style: 'font-size:14px;margin:0 0 14px' }, tip + `. U — shkaf balandligi birligi (4,45 sm), bu jihoz ${p.u}U joy oladi.`),
        el('button', { class: 'bld-btn sec', type: 'button', onclick: () => { close(); putBack(); } }, "Stolga qaytarish")),
      rackRows(p, u0 => { close(); install(R, u0); }, R))));
  }
  function openRack(R = R3) {
    const mine = () => st.slots.filter(s => rackOf(s) === R);
    const render = () => { again = render; show(head(R.wall || R.ap ? R.label : 'Server shkafi, 42U', false), el('div', { class: 'bld-b' }, R.it.devs.length ? el('div', { class: 'bld-row notr', style: 'margin-bottom:18px' }, el('button', { class: 'bld-btn go', type: 'button', onclick: () => { close(); ctx.ports(R.it); } }, T('Portlar va kabellar', 'Ports and cables', 'Порты и кабели')), el('button', { class: 'bld-btn sec', type: 'button', onclick: () => { close(); ctx.info(R.it); } }, T("Portlar ro'yxati va sozlash", 'Port list and settings', 'Список портов и настройка'))) : null, el('div', { class: 'bld-split' },
      el('div', {},
        el('div', { class: 'bld-h4' }, mine().length ? "O'rnatilgan jihozlar" : R.ap ? "Kronshteyn bo'sh" : "Shkaf hali bo'sh"),
        mine().length ? el('div', {}, ...[...mine()].sort((a, b) => b.u - a.u).map(s => { const p = prod(s.pid); return el('div', { class: 'bld-mini' }, img(productImage(p)), el('b', {}, s.name, el('small', {}, R.ap ? p.name : `${p.name}, U${s.u}`)), el('div', { class: 'bld-row' }, p.own ? el('button', { class: 'bld-btn sec', type: 'button', onclick: () => openSpec(s, render) }, 'Parametrlari') : null, !s.secured ? el('button', { class: 'bld-btn go', type: 'button', onclick: () => mountWizard(s) }, "Mahkamlash") : null, el('button', { class: 'bld-btn danger', type: 'button', onclick: () => remove(s, render) }, "Olib tashlash"))); }))
          : el('p', { style: 'font-size:14px;margin:0 0 14px' }, R.ap ? "Server xonasidagi (215) do'kondan Wi-Fi nuqtasini sotib oling va shu yerga olib keling. Keyin uni kabel bilan shu xonadagi switchga ulang." : st.inv.length ? "215-xonadagi stolda qutilar turibdi. Qurilmani qutidan olib, shu yerga keltiring." : R.wall ? "Server xonasidagi (215) do'kondan switch sotib oling, qutidan oling va zinapoya orqali shu xonaga olib keling." : "Do'kondan birinchi qurilmangizni tanlang."),
        mine().some(s => s.secured) ? el('p', { style: 'margin-top:14px;font-size:13.5px;color:#55618a' }, "Kabel stendidan (E) kabel olib keling va portlarga ulang. Sozlash uchun shkafga qarab C ni bosing.") : null),
      R.ap ? el('div') : rackRows(null, null, R)))); };
    render();
  }
  function place(inv, u0, shown, R = R3) {
    const p = prod(inv.pid);
    const used = new Set(st.slots.map(s => s.name)); let n = 1; let name; do { name = `${p.pre}${n++}`; } while (used.has(name) || net.byName(name));
    const s = { id: ++st.seq, pid: p.id, u: u0, name, secured: false, r: R.id, by: auth.user ? auth.user.nick : '-', m: { nuts: p.ap ? [1, 1, 1, 1] : [0, 0, 0, 0], clamp: !!p.ap, screws: [0, 0, 0, 0] } };
    st.slots.push(s); st.inv = st.inv.filter(i => i.id !== inv.id); carry = null; setHand(); syncBoxes();
    mountSlot(s, !shown); if (!shown) sfx.place(); save();
    mountWizard(s);
  }
  // o'rnatish: 1) ombur bilan 4 ta qafasli gayka, 2) qisqich bilan ushlab turish, 3) otvertka (3 burash) yoki shurupovyort (1 bosish) bilan 4 ta vint
  const NUT = '<svg viewBox="0 0 30 30"><rect x="5" y="5" width="20" height="20" rx="2" fill="#aeb6c0" stroke="#5b6470" stroke-width="1.5"/><circle cx="15" cy="15" r="6" fill="#1a1e24" stroke="#6b7480"/><path d="M2 11h4v8H2zM24 11h4v8h-4z" fill="#8d96a1"/></svg>';
  const SCREW = k => `<svg viewBox="0 0 30 30" style="transform:rotate(${k * 120}deg)"><circle cx="15" cy="15" r="13" fill="#c9d0d8" stroke="#59626d" stroke-width="1.5"/><circle cx="15" cy="15" r="10" fill="#dfe4ea"/><path d="M15 7.5v15M7.5 15h15" stroke="#39414b" stroke-width="3.6" stroke-linecap="round"/></svg>`;
  const HOLE = '<svg viewBox="0 0 30 30"><rect x="8" y="8" width="14" height="14" fill="#0b0e13" stroke="#f5b71f" stroke-width="2"/></svg>';
  // o'rnatish oynasi: shkaf relslari yaqindan, to'rtta burchakda ketma-ket ish bajariladi
  function mountWizard(s) {
    const p = prod(s.pid); s.m ||= { nuts: [0, 0, 0, 0], clamp: false, screws: [0, 0, 0, 0] };
    const m = s.m;
    const render = () => {
      again = render;
      const nOk = m.nuts.every(Boolean), sOk = m.screws.every(x => x >= 3), cur = !nOk ? 0 : !m.clamp ? 1 : !sOk ? 2 : 3, left = cur === 0 ? m.nuts.filter(x => !x).length : m.screws.filter(x => x < 3).length;
      const POS = p.ap ? [[50 - 11, 28], [50 - 11, 72], [50 + 11, 28], [50 + 11, 72]] : [[3.1, 24], [3.1, 76], [96.9, 24], [96.9, 76]], NAMES = ['Chap, yuqori', 'Chap, pastki', "O'ng, yuqori", "O'ng, pastki"];
      // har qadamga mos asbob o'zi qo'lga olinadi; kamarda bo'lmasa — shu oynaning o'zida qutidan olinadi
      const fit = cur === 0 ? ['pliers'] : cur === 1 ? ['clamp'] : ['screwdriver', 'drill'], have = fit.includes(tool) ? tool : fit.find(i => st.belt.includes(i)); if (have && have !== tool) { tool = st.tool = have; setHand(true); }
      const hole = (i) => {
        const done = cur === 0 ? m.nuts[i] : m.screws[i] >= 3, act = cur === 0 ? !done : cur === 2 && !done;
        return el('button', { type: 'button', class: 'bld-hole', style: `left:${POS[i][0]}%;top:${POS[i][1]}%`, 'aria-label': NAMES[i], title: NAMES[i], disabled: !act || !have, html: cur === 0 ? (m.nuts[i] ? NUT : HOLE) : m.screws[i] ? SCREW(m.screws[i]) : NUT, onclick: () => {
          if (cur === 0) { if (!need(['pliers'], 'Gayka kiritish')) return; m.nuts[i] = 1; sfx.snap(); }
          else { if (!need(['screwdriver', 'drill'], 'Vint burash')) return; if (tool === 'drill') { m.screws[i] = 3; sfx.servo(0.3); } else { m.screws[i]++; sfx.click(); } if (m.screws.every(x => x >= 3)) { save(); return finish(); } }
          save(); render(); } });
      };
      const full = !p.w, pic = img(productImage(p), 'dev' + (cur === 0 ? ' out' : '')); if (p.ap) Object.assign(pic.style, { width: 'auto', height: '210px' }); else if (!full) pic.style.width = (p.w / 0.4826 * 94) + '%';
      const steps = p.ap ? [['Kronshteyn', 'Devorga oldindan qotirilgan'], ['Nuqta', "Kronshteyn ilgagiga ilindi"], ['4 ta vint', "Otvertka bilan 3 marta, shurupovyort bilan 1 marta"]] : [['Qafasli gaykalar', "Relsdagi 4 ta teshikka ombur bilan kiritiladi"], ["Qisqich", "Og'ir jihozni vint burguncha ushlab turadi"], ['4 ta M6 vint', "Otvertka bilan 3 marta, shurupovyort bilan 1 marta"]];
      const now = cur === 0 ? ['pliers', `Ombur bilan belgilangan teshiklarni bosing. Qoldi: ${left}`] : cur === 1 ? ['clamp', "Jihozni qisqich bilan ushlatib qo'ying"] : ['screwdriver', `Vintlarni bosib burang. Qoldi: ${left}`];
      show(head(`${s.name} ni mahkamlash`, false), el('div', { class: 'bld-b' },
        el('div', { class: 'bld-prog' }, ...steps.map(([a, b], i) => el('div', { class: i < cur ? 'ok' : i === cur ? 'cur' : '' }, el('b', {}, a), b))),
        el('div', { class: 'bld-stage' }, p.ap ? null : el('div', { class: 'rail l' }), p.ap ? null : el('div', { class: 'rail r' }), pic, full || p.ap ? null : el('div', { class: 'tray' }), ...[0, 1, 2, 3].map(hole),
          cur === 1 && have ? el('button', { type: 'button', class: 'bld-btn go bld-clamp', onclick: () => { if (!need(['clamp'], 'Ushlab turish')) return; m.clamp = true; sfx.click(); save(); render(); } }, "Qisqichni qo'yish") : null),
        el('p', { style: 'margin:0 0 10px;font-size:15px;font-weight:700' }, now[1]), have ? toolSwitch(fit) : el('button', { type: 'button', class: 'bld-btn go', onclick: () => { st.belt.push(fit[0]); tool = st.tool = fit[0]; setHand(); sfx.click(); render(); } }, `Asboblar qutisidan olish: ${toolById(fit[0]).name}`),
        el('div', { class: 'bld-row', style: 'margin-top:18px' }, el('button', { class: 'bld-btn sec', type: 'button', onclick: () => close() }, 'Keyinroq'))));
    };
    const finish = () => {
      s.secured = true; m.clamp = false; const mm = mounted.get(s.id); if (mm && mm.unit) register(s, mm.unit); save(); sfx.success();
      toast(p.decor ? `${p.name} o'rnatildi` : `${s.name} mahkamlandi va yoqildi`, 'ok', 3000); close();
    };
    render();
  }
  function remove(s, again2) {
    if (s.secured && !need(['screwdriver', 'drill'], 'Vintlarni bo\'shatish')) return;
    unmountSlot(s); st.slots = st.slots.filter(x => x.id !== s.id); st.inv.push({ id: ++st.seq, pid: s.pid, open: true }); syncBoxes(); save(); toast(`${s.name} olib tashlandi — quti stolga qaytdi`, 'info', 2600); again2 && again2();
  }
  // har kadrda: asbob mushtga (qo'l suyagi asosida) bog'lanadi; qurilma ikki qo'l orasida, tana oldida
  const tmpQ = new THREE.Quaternion(), mtx = new THREE.Matrix4(), bx = new THREE.Vector3(), by = new THREE.Vector3(), bz = new THREE.Vector3();
  function orient(obj, f) {          // -Z → axis, +Y → finger
    bz.copy(f.axis).negate(); by.copy(f.finger).addScaledVector(bz, -f.finger.dot(bz)).normalize(); bx.crossVectors(by, bz);
    mtx.makeBasis(bx, by, bz); obj.quaternion.setFromRotationMatrix(mtx); obj.position.copy(f.pos);
  }
  let moving = null;                 // o'rnatish animatsiyasi: { pos, quat }
  // erkin qurilma ko'rish markazini to'smasligi uchun balandligiga qarab pastroqda ushlanadi
  const heldSize = () => { const p = carry && prod(carry.pid); if (!p || p.fit !== 'free') return null; if (p.g === 'box') return V(p.w, boxH(p), p.depth); return gearSize(p, mountsOf(p)[0]).getSize(V()); };
  function carryFrame() {            // qurilma markazi va yo'nalishi (tana yoki kamera oldida)
    if (moving) return { pos: moving.pos, quat: moving.quat, right: V(-1, 0, 0).applyQuaternion(moving.quat).negate(), front: V(0, 0, 1).applyQuaternion(moving.quat) };
    const cam = ctx.camera, av = ctx.avatar, fp = ctx.isFP ? ctx.isFP() : true;
    if (fp || !av || !av.ready) { const q = cam.quaternion, z = heldSize(); return { pos: (z ? V(0, -0.2 - z.y / 2, -0.52 - Math.max(0, z.z / 2 - 0.15)) : V(0, -0.185, -0.56)).applyQuaternion(q).add(cam.position), quat: q.clone(), right: V(1, 0, 0).applyQuaternion(q) }; }
    const ry = av.root.rotation.y, f = V(Math.sin(ry), 0, Math.cos(ry)), q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry + Math.PI);
    return { pos: av.root.position.clone().addScaledVector(f, 0.34).add(V(0, 1.02, 0)), quat: q, right: V(-f.z, 0, f.x) };
  }
  // keyingi qadam: holatdan kelib chiqadi, shuning uchun istalgan joyda to'xtab davom ettirsa bo'ladi
  const guide = new Guide(scene, ['Asboblar', 'Xarid', "O'rnatish", 'Kabel', 'Sozlash']);
  const top3 = (k, y) => ({ foot: STATIONS[k].p, at: V({ tools: 6.95, shop: 5.0, rack: rackPos.x - 0.12, cable: 3.5 }[k], y, { tools: 3.95, shop: 3.8, rack: rackPos.z, cable: -1.5 }[k]) });
  const linkedIn = () => net.links.filter(l => rackIt.devs.includes(l.a.dev.name) && rackIt.devs.includes(l.b.dev.name)).length;
  function nextStep() {
    const key = matchMedia('(pointer: coarse)').matches ? "«Ishlatish»ni bosing" : 'E ni bosing', un = st.slots.find(s => !s.secured), devs = st.slots.filter(s => s.secured && !prod(s.pid).decor);
    if (carry && prod(carry.pid).nic) return { i: 2, title: "Wi-Fi adapterni kompyuterga olib boring", sub: `Kompyuter yonida ${key}` };
    if (carry && prod(carry.pid).fit) return { i: 2, title: { free: `${prod(carry.pid).name}: qo'yiladigan joyga qarang va ${key}`, out: "Rozetkani devordagi bo'sh qutiga olib boring", cam: "Kamerani belgilangan joyga olib boring", ext: "Kuchaytirgich: K tugmasi bilan «Kabellar» oynasini oching" }[prod(carry.pid).fit], sub: "" };
    if (carry && prod(carry.pid).ap) { const b = RK.get('ap215'); return { i: 2, title: "Nuqtani devordagi kronshteynga olib boring", sub: key, foot: b.stand, at: b.center.clone().add(V(0, 0.3, 0)) }; }
    if (carry) return { i: 2, title: `${prod(carry.pid).name} ni shkafga olib boring`, sub: atRack(R3) ? `Qarab joyni tanlang, so'ng ${key}` : 'Sariq belgi turgan shkafga yuring', ...top3('rack', 2.22) };
    if (st.belt.length < 3) return { i: 0, title: "Asboblar shkafidan asboblarni oling", sub: key, ...top3('tools', 1.75) };
    if (un) return { i: 2, title: `${un.name} ni shkafga mahkamlang`, sub: key, ...top3('rack', 2.22) };
    if (st.inv.length) return { i: 2, title: "Stoldagi qutini oching va qurilmani oling", sub: key, ...top3('shop', 1.75) };
    if (!devs.length) return { i: 1, title: "Do'kondan birinchi qurilmalaringizni tanlang", sub: key, ...top3('shop', 1.75) };
    if (devs.length < 2) return { i: 1, title: "Yana bir qurilma tanlang, shunda ularni ulaysiz", sub: key, ...top3('shop', 1.75) };
    if (!linkedIn()) return { i: 3, title: ctx.holding && ctx.holding() ? "Kabelni shkafdagi portlarga ulang" : "Kabel stendidan kabel oling", sub: key, ...(ctx.holding && ctx.holding() ? top3('rack', 2.22) : top3('cable', 1.75)) };
    const conf = devs.some(s => { const d = net.byName(s.name); return d && d.l3().length; });
    if (!conf) return { i: 4, title: "Qurilmani sozlang: konsolni oching", sub: matchMedia('(pointer: coarse)').matches ? "Shkafga qarab «Konsol»ni bosing" : 'Shkafga qarab C ni bosing', ...top3('rack', 2.22) };
    return { i: 5, title: "Server xonangiz ishlayapti", sub: "Yangi qurilma qo'shing yoki mashg'ulotdagi topshiriqni bajaring" };
  }
  let gT = 0, gS = null;
  // ---- o'rnatish joyi: qaralgan U yashil ramka bilan ko'rinadi, E — qurilmani o'sha yerga kiritish ----
  const ghost = new THREE.Group(), gMat = new THREE.MeshBasicMaterial({ color: 0x34d27b, transparent: true, opacity: 0.32, depthWrite: false }), gBox = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), gMat), gEdge = new THREE.LineSegments(new THREE.EdgesGeometry(gBox.geometry), new THREE.LineBasicMaterial({ color: 0x1fe08a })), gCv = document.createElement('canvas'); gCv.width = 256; gCv.height = 96;
  const gTex = new THREE.CanvasTexture(gCv), gTag = new THREE.Sprite(new THREE.SpriteMaterial({ map: gTex, depthTest: false })); gTag.scale.set(0.16, 0.06, 1); gTag.renderOrder = 9; ghost.add(gBox, gEdge, gTag); ghost.visible = false; frame.add(ghost); let gU = 0, gR = null;
  const fitsAt = (R, p, u0) => wallFit(R, p) && u0 >= 1 && u0 + p.u - 1 <= R.NU && Array.from({ length: p.u }, (_, k) => !slotAt(u0 + k, R)).every(Boolean);
  // kamera qaragan nuqtaning shkaf old tekisligidagi balandligi → U
  function aimU(R, p) {
    const c = ctx.camera, d = V(0, 0, -1).applyQuaternion(c.quaternion), dn = d.dot(R.n); let y = R.pos.y + R.base + R.NU * U / 2;
    if (dn < -0.08) { const t = R.pos.clone().sub(c.position).dot(R.n) / dn; y = c.position.y + d.y * t; }
    const want = Math.max(1, Math.min(R.NU - p.u + 1, Math.round((y - R.pos.y - R.base) / U - p.u / 2) + 1));
    for (let k = 0; k < R.NU; k++) for (const u0 of [want - k, want + k]) if (fitsAt(R, p, u0)) return u0; return 0;
  }
  const atRack = R => { const q = ctx.player(); return Math.abs(q.y - R.stand.y) < 1.2 && Math.hypot(q.x - R.stand.x, q.z - R.stand.z) < 1.5 && q.clone().sub(R.pos).dot(R.n) > 0; };
  const rackHere = () => RACKS.find(atRack) || null;
  function showGhost() {
    const p = prod(carry.pid), R = !moving && !ov.classList.contains('on') ? rackHere() : null, u0 = R ? aimU(R, p) : 0; ghost.visible = u0 > 0; if (!u0) { gU = 0; return; } if (u0 === gU && R === gR) return; gU = u0; gR = R;
    if (ghost.parent !== R.frame) R.frame.add(ghost);
    const hU = p.u * U; if (R.ap) gBox.scale.set(p.w, p.w, p.depth); else gBox.scale.set(0.484, hU, Math.min(0.5, p.depth)); gEdge.scale.copy(gBox.scale); const y = yOf(u0, hU, R); gBox.position.set(0, y, -gBox.scale.z / 2 + 0.006); gEdge.position.copy(gBox.position); gTag.position.set(0.33, y, 0.05);
    const g = gCv.getContext('2d'); g.fillStyle = '#0f3d28'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#7dffc0'; g.font = '800 58px Archivo, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(R.ap ? 'Wi-Fi' : p.u > 1 ? `U${u0}–${u0 + p.u - 1}` : `U${u0}`, 128, 52); gTex.needsUpdate = true;
  }
  // qo'ldagi qurilma shkaf oldiga keltiriladi va relslar ichiga surib kiritiladi
  function install(R, u0) {
    const inv = carry, p = prod(inv.pid); if (!wallFit(R, p)) return noFit(R, p);
    if (!u0 || !fitsAt(R, p, u0)) return toast("Bu jihozga shkafda bo'sh joy yo'q", 'warn');
    return ctx.act(async ({ tween, ease }) => {
      const obj = handObj, d = Math.min(0.42, p.depth), y = R.pos.y + yOf(u0, p.u * U, R), q1 = R.frame.quaternion.clone(), p0 = obj.position.clone(), q0 = obj.quaternion.clone(), pre = R.pos.clone().setY(y).addScaledVector(R.n, 0.1 + d / 2), end = R.pos.clone().setY(y).addScaledVector(R.n, -d / 2); moving = { pos: p0.clone(), quat: q0.clone() };
      await tween(0.7, k => { moving.pos.lerpVectors(p0, pre, ease(k)); moving.quat.slerpQuaternions(q0, q1, ease(k)); }); sfx.click(); await tween(0.9, k => { moving.pos.lerpVectors(pre, end, ease(k)); }); sfx.place(); moving = null; place(inv, u0, true, R);
    }, R.it);
  }
  // Wi-Fi adapter: kompyuterning tarmoq kartasi o'rniga qo'yiladi; kabel ulangan bo'lsa avval uziladi
  function fitNic(it) {
    const p = carry && prod(carry.pid), d = it && it.dev; if (!p || !p.nic || !d || moving) return false;
    if ((nic(d) || {}).kind === 'wireless') { toast(`${d.name} da Wi-Fi adapter allaqachon bor`, 'warn'); return true; }
    const l = (nic(d) || {}).link; if (l && ctx.unplug) ctx.unplug(l);
    const err = installModule(d, p.nic, true); if (err) { toast(err, 'warn'); return true; }
    d.wifi = { ssid: '', auth: 'none', key: '' }; d.dhcp = true; Object.assign(nic(d), { ip: '', mask: '' });
    (st.nics ||= []).push({ pid: p.id, dev: d.name }); st.inv = st.inv.filter(i => i.id !== carry.id); carry = null; setHand(); syncBoxes(); sfx.place(); save();
    toast(`${d.name} ga Wi-Fi adapter o'rnatildi. Kompyuterga o'tirib, Wi-Fi ilovasidan tarmoqni tanlang`, 'ok', 4200); dispatchEvent(new CustomEvent('oxu:act', { detail: { t: 'nic', dev: d } })); return true;
  }
  function pullNic(d) {
    const l = nic(d).link; if (l) net.unlink(l); installModule(d, 'PT-HOST-NM-1CFE', true); delete d.hostNic; d.dhcp = false; Object.assign(nic(d), { ip: '', mask: '' });
    st.nics = (st.nics || []).filter(x => x.dev !== d.name); st.inv.push({ id: ++st.seq, pid: 'pcen15', open: true }); syncBoxes(); save(); toast(`${d.name}: adapter yechildi, u do'kon stolida`, 'info', 2800);
  }
  // yelkadagi sumka: narvon ko'tarilganda qo'ldagi kamera shu yerga solinadi, narvon qo'yilgach yana qo'lga chiqadi
  function stash() { if (!carry || moving || prod(carry.pid).fit !== 'cam') return false; bag = carry; carry = null; setHand(); return true; }
  function unstash() { if (!bag || carry) return false; carry = bag; bag = null; tool = null; setHand(); return true; }
  let freeHook = null;               // erkin qo'yilgan qurilmalar (gear.js)
  function putBack() { if (!carry || moving) return false; const i = carry; carry = null; setHand(); toast(`${prod(i.pid).name} stolga qaytarildi`, 'info', 2200); return true; }

  function update() { holster();
    for (const k in cab.tools) cab.tools[k].visible = !st.belt.includes(k);      // belbog'dagi asbob panelda ko'rinmaydi
    const pos = ctx.player && ctx.player(), inRoom = !!pos && pos.x > 3.05 && pos.x < 9.1 && Math.abs(pos.y) < 1 && pos.z > -4.6;
    if (performance.now() - gT > 250) { gT = performance.now(); gS = inRoom && (!ctx.guideOn || ctx.guideOn()) ? nextStep() : null; }
    guide.set(gS, inRoom && !ov.classList.contains('on') && !document.querySelector('#mod.on, #os.on, .pp-ov')); if (ctx.gps && ctx.gps()) guide.mark.visible = false;       // GPS belgisi yoqilgan bo'lsa ikkinchi belgi kerak emas
    if (!handObj) return;
    const av = ctx.avatar, fp = ctx.isFP ? ctx.isFP() : true, hands = ctx.hands;
    if (carry) { const c = carryFrame(); handObj.position.copy(c.pos); handObj.quaternion.copy(c.quat); showGhost(); return; } ghost.visible = false;
    if (fp) { if (hands && hands.R.ready && hands.R.root.visible) orient(handObj, hands.R.gripFrame()); else handObj.visible = false; handObj.visible = !!(hands && hands.R.root.visible); return; }
    handObj.visible = true; if (av && av.ready) orient(handObj, av.gripFrame('R'));
  }
  // birinchi shaxs qo'llari uchun: qurilma ikki yon tomonidan ushlanadi
  function carryHands() {
    if (!carry) return null; const c = carryFrame(), z = heldSize(), w = z ? Math.max(0.07, Math.min(0.3, z.x / 2 + 0.005)) : 0.235; if (c.front) c.pos = c.pos.clone().addScaledVector(c.front, Math.min(0.42, prod(carry.pid).depth) / 2 - 0.03);
    return { R: c.pos.clone().addScaledVector(c.right, w), L: c.pos.clone().addScaledVector(c.right, -w), quat: c.quat };
  }
  drawBelt(); if (tool) setHand(true);
  // xonadagi do'st o'rnatgan yoki olib tashlagan jihozlar shu yerda ham paydo bo'ladi (asboblar va qo'ldagi narsa — shaxsiy)
  function sync(b) {
    if (!b) return; st.own = { ...st.own, ...readOwn(b.own) }; const keep = new Set((b.slots || []).map(s => s.id + '|' + s.name)); for (const s of [...st.slots]) if (!keep.has(s.id + '|' + s.name)) unmountSlot(s);
    const was = new Map(st.slots.map(s => [s.id + '|' + s.name, s])); st.slots = (b.slots || []).filter(s => prod(s.pid)).map(s => { const o = was.get(s.id + '|' + s.name); if (!o) return s; const m = mounted.get(o.id), up = s.secured && !o.secured; Object.assign(o, s); if (up && m && m.unit) register(o, m.unit); return o; });
    st.parts = asm ? st.parts : readStock(b.parts); if (!asm) { const nb = clean(b.bench), diff = JSON.stringify(nb) !== JSON.stringify(st.bench); Object.assign(st.bench, nb); if (diff) syncBench(); }
    Object.assign(st, { trunk: +b.trunk || 0, nics: b.nics || st.nics || [], free: freeHook ? freeHook.sync(b.free) : b.free || [], inv: (b.inv || []).filter(i => prod(i.pid)), seq: Math.max(st.seq || 0, b.seq || 0) }); for (const s of st.slots) mountSlot(s, false); if (carry && !moving) { const i = st.inv.find(x => x.id === carry.id); if (i) carry = i; else { carry = null; setHand(true); } } if (bag) { bag = st.inv.find(x => x.id === bag.id) || null; drawBelt(); } syncBoxes(); if (ov.classList.contains('on') && again) again();
  }
  const giveTool = id => { if (!toolById(id)) return; if (!st.belt.includes(id)) st.belt.push(id); if (!carry) { tool = st.tool = id; pin = false; usedAt = performance.now(); setHand(); } else drawBelt(); };
  const api = { ui: { show, head, close, el, img, money, toolSwitch, need, setAgain: f => { again = f; }, get open() { return ov.classList.contains('on'); } }, setWallCost: f => { wallCost = f; },
    // devor montaji: qo'ldagi quti sarflanadi yoki yechilgan jihoz stolga qaytadi
    consume(pid) { const i = carry && (!pid || carry.pid === pid) ? carry : pid && st.inv.find(x => x.pid === pid); if (!i) return false; st.inv = st.inv.filter(x => x !== i); if (i === carry) { carry = null; setHand(); } syncBoxes(); save(); return true; },
    give(pid, hand, more) { const i = { id: ++st.seq, pid, open: true, ...more }; st.inv.push(i); syncBoxes(); save(); if (hand && !carry && !bag && !(ctx.handsBusy && ctx.handsBusy())) { tool = null; carry = i; setHand(); return true; } return false; },
    setFree(h) { freeHook = h; }, get carry() { return carry; }, putOf, get held() { return handObj; },
    st, step: nextStep, rackIt, racks: RACKS, isRack: id => RK.has(id), fitNic, pullNic, take: i => takeBox(i), shopIt, openShop, openRack, openToolbox, save, update, carryHands, sync, giveTool, putBack, stash, unstash, get bagged() { return bag ? prod(bag.pid) : null; }, openBench, prod, get asm() { return asm; }, aimU: () => carry ? aimU(rackHere() || R3, prod(carry.pid)) : 0, get page() { return ov.classList.contains('on') ? page : ''; }, get modal() { return ov.classList.contains('on') || !!asm; }, get moving() { return !!moving; }, get carrying() { return carry ? prod(carry.pid) : null; }, get tool() { return tool; }, reset() { st.trunk = 0; for (const s of [...st.slots]) unmountSlot(s); st.slots = []; st.inv = []; st.nics = []; freeHook && freeHook.reset(); st.free = []; st.belt = []; st.own = {}; for (const k in st.parts) delete st.parts[k]; Object.assign(st.bench, newBuild()); syncBench(); tool = null; carry = null; setHand(); syncBoxes(); save(); } };
  return api;
}
