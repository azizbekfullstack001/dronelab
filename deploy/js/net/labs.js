// Laboratoriya ishlari: boshlang'ich topologiya + avtomatik tekshiruvlar (Packet Tracer "Activity" kabi)
import { port } from './engine.js';

const D = (net, n) => net.byName(n);
const F = (net, n, p = 'FastEthernet0') => { const d = D(net, n); return d && port(d, p); };
const peerOf = p => p && p.link ? (p.link.a === p ? p.link.b : p.link.a) : null;
const wiredTo = (net, a, ap, b) => { const p = F(net, a, ap), q = peerOf(p); return !!(q && q.dev.name === b && net.cableOk(p.link)); };
const ipIs = (net, n, ip, mask, p = 'FastEthernet0') => { const i = F(net, n, p); return !!(i && i.ip === ip && (!mask || i.mask === mask)); };
const sub = (net, n, s) => { const d = D(net, n); return d && d.subifs && d.subifs.get(s); };
const wire = (net, a, ap, b, bp) => net.connect(port(D(net, a), ap), port(D(net, b), bp), net.correctCable(port(D(net, a), ap), port(D(net, b), bp)));
const host = (net, n, ip, gw, mask = '255.255.255.0') => { const d = D(net, n); Object.assign(d.ifaces.get('FastEthernet0'), { ip, mask }); d.gateway = gw || ''; };
const pinged = (st, a, b) => st.pings.has(a + '>' + b);
const R = (net, n) => D(net, n);
const up = (net, n, p) => { const i = F(net, n, p); return !!(i && i.adminUp && net.linkUp(i.link)); };

export const LABS = [
  { id: 'lan', level: 1, title: 'LAN: 2 ta kompyuter va kommutator',
    goal: "Ikki kompyuterni kommutator orqali bitta lokal tarmoqqa ulang va ping bilan tekshiring.",
    steps: ["Pastdagi <b>Kabellar</b> bo'limidan <b>to'g'ri (straight-through)</b> kabelni tanlang.", "PC0 → Switch0 (masalan Fa0/1) va PC1 → Switch0 (Fa0/2) ni ulang. Port chiroqlari avval sariq, so'ng yashil bo'ladi.", "PC0 ni bosing → <b>Desktop → IP Configuration</b>: IP <code>192.168.1.10</code>, maska <code>255.255.255.0</code>.", "PC1: <code>192.168.1.11</code> / <code>255.255.255.0</code>.", "PC0 → <b>Command Prompt</b>: <code>ping 192.168.1.11</code>."],
    build(net) { net.add('pc', 180, 130, 'PC0'); net.add('pc', 560, 130, 'PC1'); net.add('switch', 370, 320, 'Switch0'); },
    checks: [["PC0 kommutatorga to'g'ri kabel bilan ulangan", n => { const q = peerOf(F(n, 'PC0')); return !!(q && q.dev.name === 'Switch0' && n.cableOk(q.link)); }],
      ["PC1 kommutatorga to'g'ri kabel bilan ulangan", n => { const q = peerOf(F(n, 'PC1')); return !!(q && q.dev.name === 'Switch0' && n.cableOk(q.link)); }],
      ['PC0: 192.168.1.10 / 255.255.255.0', n => ipIs(n, 'PC0', '192.168.1.10', '255.255.255.0')], ['PC1: 192.168.1.11 / 255.255.255.0', n => ipIs(n, 'PC1', '192.168.1.11', '255.255.255.0')],
      ['PC0 dan PC1 ga ping muvaffaqiyatli', (n, st) => pinged(st, 'PC0', 'PC1')]] },

  { id: 'router', level: 2, title: 'Router: ikki tarmoqni bog\'lash',
    goal: "Ikki xil tarmoqdagi kompyuterlarni router orqali bog'lang. Kompyuter routerga to'g'ridan-to'g'ri ulanganda qaysi kabel kerakligini o'ylang!",
    steps: ["PC0 → Router0 <code>Gig0/0</code>, PC1 → Router0 <code>Gig0/1</code>. Bir xil turdagi qurilmalar (PC va router) — <b>kesishgan (crossover)</b> kabel.", "Router0 → <b>CLI</b>: <code>enable</code>, <code>conf t</code>, <code>int g0/0</code>, <code>ip address 192.168.1.1 255.255.255.0</code>, <code>no shutdown</code>.", "<code>int g0/1</code>, <code>ip address 192.168.2.1 255.255.255.0</code>, <code>no shutdown</code>.", "PC0: <code>192.168.1.10</code>, shlyuz (gateway) <code>192.168.1.1</code>. PC1: <code>192.168.2.10</code>, shlyuz <code>192.168.2.1</code>.", "PC0 dan <code>ping 192.168.2.10</code>, so'ng <code>tracert 192.168.2.10</code>."],
    build(net) { net.add('pc', 150, 320, 'PC0'); net.add('router', 380, 150, 'Router0'); net.add('pc', 610, 320, 'PC1'); },
    checks: [['PC0 ↔ Router0 Gig0/0 (kesishgan kabel)', n => wiredTo(n, 'PC0', 'FastEthernet0', 'Router0') && F(n, 'Router0', 'GigabitEthernet0/0').link], ['PC1 ↔ Router0 Gig0/1 (kesishgan kabel)', n => wiredTo(n, 'PC1', 'FastEthernet0', 'Router0') && F(n, 'Router0', 'GigabitEthernet0/1').link],
      ['Gig0/0: 192.168.1.1/24 va yoqilgan', n => ipIs(n, 'Router0', '192.168.1.1', '255.255.255.0', 'GigabitEthernet0/0') && up(n, 'Router0', 'GigabitEthernet0/0')], ['Gig0/1: 192.168.2.1/24 va yoqilgan', n => ipIs(n, 'Router0', '192.168.2.1', '255.255.255.0', 'GigabitEthernet0/1') && up(n, 'Router0', 'GigabitEthernet0/1')],
      ['PC0 IP va shlyuz to\'g\'ri', n => ipIs(n, 'PC0', '192.168.1.10') && D(n, 'PC0').gateway === '192.168.1.1'], ['PC1 IP va shlyuz to\'g\'ri', n => ipIs(n, 'PC1', '192.168.2.10') && D(n, 'PC1').gateway === '192.168.2.1'],
      ['PC0 dan PC1 ga ping', (n, st) => pinged(st, 'PC0', 'PC1')]] },

  { id: 'vlan', level: 3, title: 'VLAN: tarmoqni bo\'laklarga ajratish',
    goal: "Bitta kommutatorda ikki virtual tarmoq yarating: ADMIN (VLAN 10) va TALABA (VLAN 20). Bir VLAN ichida ping o'tishi, VLANlar orasida o'tmasligi kerak.",
    steps: ["Switch0 → CLI: <code>en</code>, <code>conf t</code>, <code>vlan 10</code>, <code>name ADMIN</code>, <code>vlan 20</code>, <code>name TALABA</code>.", "<code>int range fa0/1-2</code>, <code>switchport mode access</code>, <code>switchport access vlan 10</code>.", "<code>int range fa0/3-4</code>, <code>switchport mode access</code>, <code>switchport access vlan 20</code>.", "<code>do show vlan brief</code> bilan tekshiring.", "PC0 → PC1 (<code>192.168.10.11</code>) va PC2 → PC3 (<code>192.168.20.11</code>) ga ping. PC0 → PC2 ga ping o'tmasligini ham ko'ring."],
    build(net) {
      net.add('switch', 380, 300, 'Switch0'); [['PC0', 120, 120], ['PC1', 300, 90], ['PC2', 470, 90], ['PC3', 650, 120]].forEach(([n, x, y], i) => { net.add('pc', x, y, n); wire(net, n, 'FastEthernet0', 'Switch0', 'FastEthernet0/' + (i + 1)); });
      host(net, 'PC0', '192.168.10.10'); host(net, 'PC1', '192.168.10.11'); host(net, 'PC2', '192.168.20.10'); host(net, 'PC3', '192.168.20.11');
    },
    checks: [['VLAN 10 nomi ADMIN', n => R(n, 'Switch0').vlans.get(10) === 'ADMIN'], ['VLAN 20 nomi TALABA', n => R(n, 'Switch0').vlans.get(20) === 'TALABA'],
      ['Fa0/1, Fa0/2 → VLAN 10', n => [1, 2].every(k => F(n, 'Switch0', 'FastEthernet0/' + k).accessVlan === 10)], ['Fa0/3, Fa0/4 → VLAN 20', n => [3, 4].every(k => F(n, 'Switch0', 'FastEthernet0/' + k).accessVlan === 20)],
      ['PC0 → PC1 ping (VLAN 10 ichida)', (n, st) => pinged(st, 'PC0', 'PC1')], ['PC2 → PC3 ping (VLAN 20 ichida)', (n, st) => pinged(st, 'PC2', 'PC3')]] },

  { id: 'portsec', level: 3, title: 'Port-security: har portga o\'z kompyuteri',
    goal: "Switch portlariga kompyuterlarning MAC manzillarini biriktiring: begona kompyuter ulansa port o'zi bloklansin.",
    steps: ["PC0 → Desktop → Command Prompt: <code>ipconfig /all</code> — Physical Address (MAC) ni yozib oling.", "Switch0 → CLI: <code>en</code>, <code>conf t</code>, <code>int fa0/1</code>, <code>switchport mode access</code> (busiz port-security yoqilmaydi), <code>switchport port-security</code>.", "<code>switchport port-security mac-address H.H.H</code> — PC0 ning MAC manzili, <code>switchport port-security violation shutdown</code>.", "Fa0/2 da MAC ni switchning o'zi eslab qolsin: <code>int fa0/2</code>, <code>switchport mode access</code>, <code>switchport port-security</code>, <code>switchport port-security mac-address sticky</code>. So'ng PC0 dan PC1 ga ping yuboring.", "Tekshirish: <code>show port-security address</code>, <code>show mac address-table</code>. Saqlash: <code>copy run start</code>.", "PC2 (begona) ni Fa0/1 ga ulab ping yuboring — port err-disabled bo'ladi. Tiklash: <code>shutdown</code>, <code>no shutdown</code>."],
    build(net) { net.add('switch', 380, 280, 'Switch0'); [['PC0', 170, 1], ['PC1', 590, 2]].forEach(([n, x, k]) => { net.add('pc', x, 110, n); wire(net, n, 'FastEthernet0', 'Switch0', 'FastEthernet0/' + k); }); net.add('pc', 170, 450, 'PC2'); host(net, 'PC0', '192.168.1.10'); host(net, 'PC1', '192.168.1.11'); host(net, 'PC2', '192.168.1.66'); },
    checks: [['Fa0/1 da port-security yoqilgan', n => { const q = F(n, 'Switch0', 'FastEthernet0/1').x.ps; return !!(q && q.on); }], ['Fa0/1 ga PC0 ning MAC manzili biriktirilgan', n => { const q = F(n, 'Switch0', 'FastEthernet0/1').x.ps; return !!(q && q.macs.includes(F(n, 'PC0').mac)); }],
      ['Fa0/2 PC1 ning MAC manzilini eslab qoldi (sticky)', n => { const q = F(n, 'Switch0', 'FastEthernet0/2').x.ps; return !!(q && q.on && q.sm.includes(F(n, 'PC1').mac)); }], ['PC0 → PC1 ping', (n, st) => pinged(st, 'PC0', 'PC1')],
      ['Konfiguratsiya saqlangan (startup-config)', n => { const s = R(n, 'Switch0').saved; return !!(s && s.ifs && s.ifs['FastEthernet0/1'].x.ps); }]] },

  { id: 'roas', level: 4, title: 'VLANlararo marshrutlash (router-on-a-stick)',
    goal: "VLAN 10 va VLAN 20 o'rtasida aloqa o'rnating: kommutator–router kanali trunk bo'ladi, routerda har VLAN uchun subinterfeys yaratiladi.",
    steps: ["Switch0: <code>int g0/1</code>, <code>switchport mode trunk</code>.", "Router0: <code>int g0/0</code>, <code>no shutdown</code>.", "<code>int g0/0.10</code>, <code>encapsulation dot1Q 10</code>, <code>ip address 192.168.10.1 255.255.255.0</code>.", "<code>int g0/0.20</code>, <code>encapsulation dot1Q 20</code>, <code>ip address 192.168.20.1 255.255.255.0</code>.", "PC0 dan <code>ping 192.168.20.10</code> (PC2). Simulyatsiya rejimida paketdagi VLAN tegini kuzating."],
    build(net) {
      LABS.find(l => l.id === 'vlan').build(net); const sw = R(net, 'Switch0'); sw.vlans.set(10, 'ADMIN'); sw.vlans.set(20, 'TALABA');
      [1, 2].forEach(k => Object.assign(F(net, 'Switch0', 'FastEthernet0/' + k), { accessVlan: 10 })); [3, 4].forEach(k => Object.assign(F(net, 'Switch0', 'FastEthernet0/' + k), { accessVlan: 20 }));
      ['PC0', 'PC1'].forEach(p => { D(net, p).gateway = '192.168.10.1'; }); ['PC2', 'PC3'].forEach(p => { D(net, p).gateway = '192.168.20.1'; });
      net.add('router', 380, 470, 'Router0'); wire(net, 'Switch0', 'GigabitEthernet0/1', 'Router0', 'GigabitEthernet0/0');
    },
    checks: [['Switch0 Gig0/1 — trunk', n => F(n, 'Switch0', 'GigabitEthernet0/1').mode === 'trunk'], ['Router0 Gig0/0 yoqilgan', n => up(n, 'Router0', 'GigabitEthernet0/0')],
      ['Gig0/0.10: dot1Q 10, 192.168.10.1/24', n => { const s = sub(n, 'Router0', 'GigabitEthernet0/0.10'); return !!(s && s.vid === 10 && s.ip === '192.168.10.1' && s.mask === '255.255.255.0'); }],
      ['Gig0/0.20: dot1Q 20, 192.168.20.1/24', n => { const s = sub(n, 'Router0', 'GigabitEthernet0/0.20'); return !!(s && s.vid === 20 && s.ip === '192.168.20.1' && s.mask === '255.255.255.0'); }],
      ['PC0 → PC2 ping (VLANlar orasida)', (n, st) => pinged(st, 'PC0', 'PC2')]] },

  { id: 'dhcp', level: 3, title: 'DHCP: manzillarni avtomatik tarqatish',
    goal: "Routerni DHCP server qilib sozlang: kompyuterlar IP manzil, maska, shlyuz va DNS ni o'zi olsin.",
    steps: ["Router0: <code>int g0/0</code>, <code>ip address 192.168.1.1 255.255.255.0</code>, <code>no shut</code>, <code>exit</code>.", "<code>ip dhcp excluded-address 192.168.1.1 192.168.1.10</code> — bu manzillar serverlar uchun band.", "<code>ip dhcp pool LAN</code>, <code>network 192.168.1.0 255.255.255.0</code>, <code>default-router 192.168.1.1</code>, <code>dns-server 8.8.8.8</code>.", "Har bir PC → IP Configuration → <b>DHCP</b>. (yoki Command Prompt: <code>ipconfig /renew</code>)", "Router: <code>show ip dhcp binding</code>. PC0 dan <code>ping 192.168.1.1</code>."],
    build(net) { net.add('router', 380, 120, 'Router0'); net.add('switch', 380, 280, 'Switch0'); wire(net, 'Router0', 'GigabitEthernet0/0', 'Switch0', 'GigabitEthernet0/1'); [['PC0', 170], ['PC1', 380], ['PC2', 590]].forEach(([n, x], i) => { net.add('pc', x, 450, n); wire(net, n, 'FastEthernet0', 'Switch0', 'FastEthernet0/' + (i + 1)); }); },
    checks: [['Gig0/0: 192.168.1.1/24 va yoqilgan', n => ipIs(n, 'Router0', '192.168.1.1', '255.255.255.0', 'GigabitEthernet0/0') && up(n, 'Router0', 'GigabitEthernet0/0')], ['192.168.1.1–10 band qilingan', n => R(n, 'Router0').excluded.some(([a, b]) => a === '192.168.1.1' && b === '192.168.1.10')],
      ['DHCP pool: tarmoq va default-router', n => [...R(n, 'Router0').pools.values()].some(p => p.network === '192.168.1.0' && p.gw === '192.168.1.1')],
      ['Barcha PC lar DHCP orqali manzil oldi', n => ['PC0', 'PC1', 'PC2'].every(p => D(n, p).dhcp && D(n, p).dhcpState === 'ok')], ['PC0 → router ping', (n, st) => pinged(st, 'PC0', 'Router0')]] },

  { id: 'static', level: 4, title: 'Statik marshrutlash: ikki router',
    goal: "Ikki filial tarmog'ini ikkita router orqali bog'lang. Har bir router ikkinchi tarmoqqa yo'lni bilishi uchun statik marshrut yozing.",
    steps: ["R1: <code>int g0/0</code> → <code>192.168.1.1/24</code>, <code>int g0/1</code> → <code>10.0.0.1 255.255.255.252</code>, ikkalasida <code>no shut</code>.", "R2: <code>int g0/0</code> → <code>192.168.2.1/24</code>, <code>int g0/1</code> → <code>10.0.0.2 255.255.255.252</code>, <code>no shut</code>.", "R1: <code>ip route 192.168.2.0 255.255.255.0 10.0.0.2</code>.", "R2: <code>ip route 192.168.1.0 255.255.255.0 10.0.0.1</code>.", "<code>show ip route</code> — <b>S</b> qatori paydo bo'ladi. PC0 dan <code>ping 192.168.2.10</code>, <code>tracert</code>."],
    build(net) {
      for (const [n, x] of [['R1', 250], ['R2', 520]]) { const r = net.add('router', x, 160, n); r.hostname = n; }
      wire(net, 'R1', 'GigabitEthernet0/1', 'R2', 'GigabitEthernet0/1');
      net.add('switch', 180, 330, 'Switch0'); net.add('switch', 590, 330, 'Switch1'); wire(net, 'R1', 'GigabitEthernet0/0', 'Switch0', 'GigabitEthernet0/1'); wire(net, 'R2', 'GigabitEthernet0/0', 'Switch1', 'GigabitEthernet0/1');
      net.add('pc', 110, 480, 'PC0'); net.add('pc', 660, 480, 'PC1'); wire(net, 'PC0', 'FastEthernet0', 'Switch0', 'FastEthernet0/1'); wire(net, 'PC1', 'FastEthernet0', 'Switch1', 'FastEthernet0/1');
      host(net, 'PC0', '192.168.1.10', '192.168.1.1'); host(net, 'PC1', '192.168.2.10', '192.168.2.1');
    },
    checks: [['R1 interfeyslari sozlangan va yoqilgan', n => ipIs(n, 'R1', '192.168.1.1', '255.255.255.0', 'GigabitEthernet0/0') && ipIs(n, 'R1', '10.0.0.1', '255.255.255.252', 'GigabitEthernet0/1') && up(n, 'R1', 'GigabitEthernet0/1')],
      ['R2 interfeyslari sozlangan va yoqilgan', n => ipIs(n, 'R2', '192.168.2.1', '255.255.255.0', 'GigabitEthernet0/0') && ipIs(n, 'R2', '10.0.0.2', '255.255.255.252', 'GigabitEthernet0/1') && up(n, 'R2', 'GigabitEthernet0/0')],
      ['R1: 192.168.2.0/24 ga statik marshrut', n => R(n, 'R1').routes.some(r => r.net === '192.168.2.0' && r.mask === '255.255.255.0' && r.nh === '10.0.0.2')], ['R2: 192.168.1.0/24 ga statik marshrut', n => R(n, 'R2').routes.some(r => r.net === '192.168.1.0' && r.mask === '255.255.255.0' && r.nh === '10.0.0.1')],
      ['PC0 → PC1 ping', (n, st) => pinged(st, 'PC0', 'PC1')]] },

  { id: 'console', level: 1, title: 'Konsol orqali routerni sozlash',
    goal: "Yangi routerni konsol kabeli orqali kompyuterdan sozlang: nom, parol, ogohlantirish banneri va konfiguratsiyani saqlash.",
    steps: ["Kabellar → <b>Konsol</b> (havorang): PC0 <code>RS 232</code> ↔ Router0 <code>Console</code>.", "PC0 → Desktop → <b>Terminal</b> → OK. Enter bosing.", "<code>enable</code>, <code>conf t</code>, <code>hostname R1</code>, <code>enable secret class</code>.", "<code>banner motd #Faqat ruxsat etilganlar uchun!#</code>", "<code>end</code>, <code>copy running-config startup-config</code> (Enter)."],
    build(net) { net.add('pc', 200, 300, 'PC0'); net.add('router', 520, 220, 'Router0'); },
    checks: [['PC0 RS 232 ↔ Router0 Console (konsol kabeli)', n => { const p = F(n, 'PC0', 'RS 232'), q = peerOf(p); return !!(q && q.dev.name === 'Router0' && q.name === 'Console' && n.cableOk(p.link)); }],
      ['hostname R1', n => R(n, 'Router0').hostname === 'R1'], ['enable secret o\'rnatilgan', n => !!R(n, 'Router0').enableSecret], ['banner motd yozilgan', n => !!R(n, 'Router0').banner],
      ['Konfiguratsiya saqlangan (startup-config)', n => { const s = R(n, 'Router0').saved; return !!(s && s.hostname === 'R1'); }]] },

  { id: 'cable', level: 1, title: 'Kabel tayyorlash va fizik ulash',
    goal: "UTP kabelning uchlariga RJ45 ni o'zingiz siqing: bitta to'g'ri (T568B–T568B) va bitta kesishgan (T568A–T568B) kabel tayyorlang, testerda tekshiring va «Fizik xona»da qurilmalarni ulang.",
    steps: ["Yuqoridagi <b>Kabel tayyorlash</b> tugmasi: simlarni T568B tartibida tering (oq-to'q sariq, to'q sariq, oq-yashil, ko'k, oq-ko'k, yashil, oq-jigarrang, jigarrang), ikkala uchini ham.", "<b>Siqish va tekshirish</b> — testerda 1→1 … 8→8 yonishi kerak. «Kabelni olish».", "Ikkinchi kabel: bir uchi T568A, ikkinchisi T568B. Testerda 1→3, 2→6, 3→1, 6→2.", "<b>Fizik xona</b> ga o'ting, Kabellar → «To'g'ri»: PC0 tarmoq kartasi (NIC) → Switch0 porti.", "«Kesishgan» kabel: Switch0 <code>Gig0/1</code> → Switch1 <code>Gig0/1</code>. Patch-panel va port chiroqlarini kuzating."],
    build(net) { net.add('pc', 380, 120, 'PC0'); net.add('switch', 250, 320, 'Switch0'); net.add('switch', 520, 320, 'Switch1'); },
    checks: [["To'g'ri kabel tayyorlandi (tester: 1→1 … 8→8)", (n, st) => st.crafted.has('straight')], ['Kesishgan kabel tayyorlandi (tester: 1→3, 2→6)', (n, st) => st.crafted.has('cross')],
      ["PC0 ↔ Switch0 to'g'ri kabel bilan ulangan", n => wiredTo(n, 'PC0', 'FastEthernet0', 'Switch0')], ['Switch0 ↔ Switch1 kesishgan kabel bilan ulangan', n => { const p = [...D(n, 'Switch0').ifaces.values()].find(i => i.link && peerOf(i).dev.name === 'Switch1'); return !!(p && n.cableOk(p.link)); }]] },

  { id: 'web', level: 2, title: 'DNS va Web-server',
    goal: "Server0 ni veb va DNS server qilib sozlang, kompyuter brauzeridan sayt nomini yozib oching.",
    steps: ["Server0 → Desktop → IP Configuration: <code>192.168.1.100</code> / <code>255.255.255.0</code>.", "Server0 → <b>Services → DNS</b>: yoqing, <code>www.tatu.uz</code> → <code>192.168.1.100</code> yozuvini qo'shing. <b>HTTP</b> yoqilgan bo'lsin.", "PC0: IP <code>192.168.1.10</code>, DNS server <code>192.168.1.100</code>.", "PC0 → Desktop → <b>Web Browser</b> → <code>www.tatu.uz</code> → Go.", "Simulyatsiya rejimida DNS va HTTP paketlarini kuzating."],
    build(net) { net.add('switch', 380, 250, 'Switch0'); net.add('server', 600, 120, 'Server0'); net.add('pc', 160, 120, 'PC0'); wire(net, 'Server0', 'FastEthernet0', 'Switch0', 'FastEthernet0/24'); wire(net, 'PC0', 'FastEthernet0', 'Switch0', 'FastEthernet0/1'); },
    checks: [['Server0: 192.168.1.100/24', n => ipIs(n, 'Server0', '192.168.1.100', '255.255.255.0')], ['DNS yozuvi www.tatu.uz → 192.168.1.100', n => { const s = D(n, 'Server0').services.dns; return s.on && s.records.some(r => r.name.toLowerCase() === 'www.tatu.uz' && r.ip === '192.168.1.100'); }],
      ['PC0: IP va DNS server', n => ipIs(n, 'PC0', '192.168.1.10') && D(n, 'PC0').dns === '192.168.1.100'], ['Brauzerda www.tatu.uz ochildi', (n, st) => st.web.has('PC0>www.tatu.uz')]] }
];
