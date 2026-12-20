// Qurilma oynasi ma'lumotlari: Desktop plitkalari ikonkalari, Physical bo'limidagi modullar, Attributes jadvali.
const enc = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48">${s}</svg>`);
// umumiy monitor (Desktop plitkalari uchun)
const mon = (inner = '', scr = '#dfe7ef') => `<path d="M10 8h42l4-3v30l-4 3H10z" fill="#c7ccd3" stroke="#5b6573"/><rect x="13" y="11" width="36" height="23" fill="${scr}" stroke="#3b4450"/>${inner}<path d="M26 38h12l3 6H23z" fill="#8a929c"/>`;
const tag = (t, x = 34, y = 6, w = 24) => `<rect x="${x}" y="${y}" width="${w}" height="11" fill="#fff" stroke="#334155"/><text x="${x + w / 2}" y="${y + 8.5}" font-family="Arial" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#111">${t}</text>`;
const brick = `<g fill="#b91c1c" stroke="#7f1d1d" stroke-width=".5"><rect x="40" y="30" width="10" height="5"/><rect x="51" y="30" width="10" height="5"/><rect x="45" y="36" width="10" height="5"/><rect x="34" y="36" width="10" height="5"/><rect x="56" y="36" width="6" height="5"/></g>`;
const ICONS = {
  ip: `<path d="M6 10l6-6h46v30l-6 6H6z" fill="#d5d9de" stroke="#5b6573"/><rect x="8" y="14" width="10" height="16" fill="#fff" stroke="#5b6573"/><text x="13" y="25" font-family="Arial" font-size="7" text-anchor="middle">106</text>${[22, 32, 42].map(x => `<rect x="${x}" y="12" width="8" height="20" fill="#eef1f4" stroke="#5b6573"/>`).join('')}`,
  dialup: `<path d="M6 22l8-8h44l-8 8z" fill="#eef1f4" stroke="#5b6573"/><path d="M6 22h44v10H6z" fill="#d5d9de" stroke="#5b6573"/><path d="M50 22l8-8v10l-8 8z" fill="#aab1ba" stroke="#5b6573"/>`,
  term: mon('<path d="M18 16l6 5-6 5" fill="none" stroke="#fff" stroke-width="2"/>', '#3b4450'),
  cmd: mon('', '#3b4450') + tag('run'),
  web: `<circle cx="30" cy="26" r="16" fill="#5aa9e6" stroke="#1e40af"/><path d="M16 22c8 6 20 6 28 0M16 30c8-6 20-6 28 0M30 10v32" stroke="#dbeafe" fill="none"/>` + tag('http:', 32, 14, 28),
  wifi: `<path d="M30 14l-9 30h4l5-17 5 17h4z" fill="#d1d5db" stroke="#111"/><circle cx="30" cy="12" r="3" fill="#111"/>${[8, 14].map(r => `<path d="M${30 - r} 12a${r} ${r} 0 0 1 0-1M${30 + r} 12a${r} ${r} 0 0 0 0-1" fill="none"/><path d="M${30 - r} ${16 - r / 2}a${r} ${r} 0 0 1 0 ${r}M${30 + r} ${16 - r / 2}a${r} ${r} 0 0 0 0 ${r}" fill="none" stroke="#111" stroke-width="2"/>`).join('')}`,
  vpn: mon('', '#3b4450') + `<rect x="38" y="26" width="14" height="11" rx="2" fill="#111"/><path d="M41 26v-4a4 4 0 0 1 8 0v4" fill="none" stroke="#111" stroke-width="2"/>`,
  traffic: [0, 4, 8].map(k => `<rect x="${20 + k}" y="${8 + k}" width="26" height="18" fill="#e5e7eb" stroke="#5b6573"/>`).join('') + `<path d="M28 16l13 9 13-9" fill="none" stroke="#5b6573"/><path d="M8 28h10v-6h6v6h10" fill="none"/><text x="14" y="40" font-family="Arial" font-size="16" font-weight="bold" fill="#475569">+</text>`,
  mib: `<circle cx="30" cy="24" r="17" fill="#2e8bd6" stroke="#1e40af"/><path d="M14 20c8 6 24 6 32 0M14 28c8-6 24-6 32 0" stroke="#bfdbfe" fill="none"/>` + tag('M I B', 16, 18, 28),
  phone: mon('', '#dfe7ef') + `<path d="M40 24a9 9 0 0 1 18 0v6" fill="none" stroke="#111" stroke-width="2.4"/><rect x="38" y="26" width="5" height="8" rx="2" fill="#16a34a"/><rect x="55" y="26" width="5" height="8" rx="2" fill="#16a34a"/>`,
  mail: `<rect x="8" y="12" width="40" height="26" fill="#fff7d6" stroke="#5b6573"/><path d="M8 12l20 14 20-14" fill="none" stroke="#5b6573"/><rect x="34" y="24" width="22" height="18" fill="#fff" stroke="#5b6573"/><path d="M38 30h14M38 34h14M38 38h10" stroke="#94a3b8"/>`,
  pppoe: `<path d="M8 20l8-8h40l-8 8z" fill="#eef1f4" stroke="#5b6573"/><path d="M8 20h40v12H8z" fill="#d5d9de" stroke="#5b6573"/><path d="M48 20l8-8v12l-8 8z" fill="#aab1ba" stroke="#5b6573"/>${[14, 19, 24].map(x => `<circle cx="${x}" cy="26" r="1.4" fill="#dc2626"/>`).join('')}`,
  text: `<path d="M14 6h26l8 8v30H14z" fill="#fff" stroke="#5b6573"/><path d="M19 16h22M19 21h22M19 26h22M19 31h14" stroke="#94a3b8"/><path d="M36 42l16-20 4 3-16 20-6 2z" fill="#facc15" stroke="#854d0e"/>`,
  fw4: mon('', '#3b4450') + `<text x="20" y="27" font-family="Arial" font-size="10" font-weight="bold" fill="#fff">IPv4</text>` + brick,
  fw6: mon('', '#3b4450') + `<text x="20" y="27" font-family="Arial" font-size="10" font-weight="bold" fill="#fff">IPv6</text>` + brick,
  netflow: mon('<path d="M16 30l7-8 6 5 8-11 9 6" fill="none" stroke="#16a34a" stroke-width="2"/>'),
  iot: mon('<circle cx="31" cy="22" r="6" fill="none" stroke="#0ea5e9" stroke-width="2"/><path d="M22 17a12 12 0 0 1 18 0" fill="none" stroke="#0ea5e9" stroke-width="2"/>'),
  bt: mon('<path d="M27 14l8 6-8 6 8 6-8 6V14z" fill="none" stroke="#2563eb" stroke-width="2"/>')
};
const cache = {};
export const deskIcon = k => cache[k] || (cache[k] = enc(ICONS[k] || ICONS.term));
// Packet Tracer PC Desktop ilovalari (on — bu simulyatorda ishlaydi)
export const DESK_APPS = [
  ['ip', 'IP Configuration', true], ['dialup', 'Dial-up', true], ['term', 'Terminal', true], ['cmd', 'Command Prompt', true], ['web', 'Web Browser', true],
  ['wifi', 'PC Wireless', true], ['vpn', 'VPN', true], ['traffic', 'Traffic Generator', true], ['mib', 'MIB Browser', true], ['phone', 'Cisco IP Communicator', true],
  ['mail', 'Email', true], ['pppoe', 'PPPoE Dialer', true], ['text', 'Text Editor', true], ['fw4', 'Firewall', true], ['fw6', 'IPv6 Firewall', true], ['netflow', 'Netflow Collector', true], ['iot', 'IoT Monitor', true], ['bt', 'Bluetooth', true]
];
// Physical bo'limidagi modullar (PT dagi nomlar) — tavsif bilan
const M = (n, t) => [n, t];
export const MOD_DESC = {
  'GLC-LH-SMD': 'Gigabit optik SFP modul (1000BASE-LX): uplink portni optik (fiber) qiladi.', 'GLC-T': 'Gigabit mis SFP modul (1000BASE-T): uplink portni mis (RJ45) qiladi.',
  'NM-1FE-TX': '1 ta mis FastEthernet portli tarmoq moduli (2620XM, 2621XM, 2811).',
  'HWIC-2T': "2 portli Serial WAN moduli (Serial0/x/0-1). Routerlarni serial kabel (DCE/DTE) bilan ulash uchun.", 'WIC-2T': '2 portli Serial WAN kartasi (1841/2811/2620).', 'NIM-2T': 'ISR 4000 uchun 2 portli Serial moduli.',
  'HWIC-1GE-SFP': '1 ta Gigabit SFP (optik) port — fiber kabel uchun.', 'PT-ROUTER-NM-1CFE': "Router-PT uchun mis FastEthernet porti.", 'PT-ROUTER-NM-1FFE': 'Router-PT uchun optik FastEthernet porti.', 'PT-ROUTER-NM-1S': 'Router-PT uchun Serial porti.',
  'PT-SWITCH-NM-1CFE': "Switch-PT uchun mis FastEthernet porti.", 'PT-SWITCH-NM-1FFE': 'Switch-PT uchun optik FastEthernet porti.',
  'WMP300N': "2.4 GHz simsiz tarmoq kartasi (Wi-Fi). O'rnatilgach FastEthernet0 o'rniga Wireless0 bo'ladi.", 'WPC300N': "Noutbuk uchun simsiz karta (Wi-Fi) — Wireless0.", 'PT-LAPTOP-NM-1CFE': 'Noutbuk uchun mis FastEthernet karta.',
  'PT-HOST-NM-1CFE': 'Mis FastEthernet (100 Mbit/s) karta — standart.', 'PT-HOST-NM-1CGE': 'Mis GigabitEthernet karta.', 'PT-HOST-NM-1FFE': 'Optik FastEthernet karta.', 'PT-HOST-NM-1FGE': 'Optik GigabitEthernet karta.', 'PT-HOST-NM-1W': 'Simsiz (802.11b/g) karta.'
};
export function modulesOf(d) {
  if (d.type === 'pc' || d.type === 'laptop' || d.type === 'server') return [
    M('WMP300N', "2.4 GHz simsiz tarmoq kartasi (Wi-Fi). Simsiz ulanish uchun."), M('PT-HOST-NM-1AM', 'Analog modem moduli — telefon liniyasi orqali ulanish.'),
    M('PT-HOST-NM-1CE', 'Mis Ethernet (10 Mbit/s) port.'), M('PT-HOST-NM-1CFE', 'Mis FastEthernet (100 Mbit/s) port — standart tarmoq kartasi.'), M('PT-HOST-NM-1CGE', 'Mis GigabitEthernet (1 Gbit/s) port.'),
    M('PT-HOST-NM-1FFE', 'Optik FastEthernet port.'), M('PT-HOST-NM-1FGE', 'Optik GigabitEthernet port.'), M('PT-HOST-NM-1W', 'Simsiz (802.11b/g) karta.'), M('PT-HOST-NM-1W-A', 'Simsiz (802.11a) karta.'),
    M('PT-HOST-NM-1W-AC', 'Simsiz (802.11ac) karta.'), M('PT-HEADPHONE', 'Quloqchin.'), M('PT-MICROPHONE', 'Mikrofon.')];
  if (d.type === 'router') return [
    M('HWIC-2T', "2 ta Serial port (WAN) — routerlarni serial kabel bilan ulash."), M('HWIC-4ESW', '4 portli Ethernet switch moduli: routerda VLAN, trunk va interface vlan.'), M('HWIC-8A', '8 ta asinxron port — konsol-server: Octal kabel bilan qurilmalarning Console portiga ulanadi (telnet IP 2002…).'), M('WIC-1AM', 'Analog modem (Modem0/x/0) — telefon liniyasi orqali Dial-up qabul qilish.'),
    M('HWIC-AP-AG-B', 'Ichki simsiz access point moduli (Dot11Radio0/x/0): dot11 ssid, ssid, no shutdown.'), M('HWIC-1GE-SFP', '1 ta Gigabit SFP (optik) port.'), M('GLC-LH-SMD', 'Gigabit optik SFP modul (1000BASE-LX).'), M('GLC-T', 'Gigabit mis SFP modul (1000BASE-T).'), M('PVDM3-16', 'Ovoz (DSP) moduli.')];
  if (d.type === 'switch') return d.l3cap ? [M('GLC-LH-SMD', 'Gigabit optik SFP modul (1000BASE-LX).'), M('GLC-T', 'Gigabit mis SFP modul (1000BASE-T).')] : [];
  return [];
}
export function attrsOf(d, net) {
  const ports = [...d.ifaces.values()], up = ports.filter(p => p.link && net.linkUp(p.link)).length;
  const vendor = /PT|Printer/.test(d.model) ? 'Generic' : 'Cisco';
  const A = [['Model', d.model], ['Ishlab chiqaruvchi', vendor], ['Turi', { router: 'Router', switch: d.l3cap ? 'Multilayer Switch' : 'Switch', hub: 'Hub', pc: 'End Device', laptop: 'End Device', server: 'Server', mcu: 'Mikrokontroller (MCU)', thing: 'Komponent', ap: d.wlc ? 'Wireless LAN Controller' : 'Access Point' }[d.type] || d.type],
    ['Portlar', `${ports.length}${d.console ? ' + Console' : ''}${d.rs232 ? ' + RS 232' : ''}`], ...(d.ios ? [['IOS', d.ios]] : [])];
  const P = [['Display Name', d.name], ...(d.hostname ? [['Hostname', d.hostname]] : []), ['Ulangan portlar', `${up} / ${ports.length}`],
    ['IP manzillar', d.l3().map(i => `${i.ip}/${i.mask ? i.mask.split('.').map(Number).reduce((a, b) => a + (b >>> 0).toString(2).split('1').length - 1, 0) : ''}`).join(', ') || '—'],
    ...(d.gateway ? [['Gateway', d.gateway]] : []), ...(d.type === 'switch' && d.vlans ? [['VLAN lar', [...d.vlans.keys()].filter(v => v < 1002).join(', ')]] : []), ...(d.ipRouting ? [['IP routing', 'yoqilgan']] : [])];
  return { A, P };
}
