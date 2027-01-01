// Ketma-ket amaliy mashg'ulotlar: har biri — nazariya, qadamlar (tushuntirish + aniq buyruqlar), avtomatik tekshiruv.
// Qadamlar faqat tartib bilan tekshiriladi va bajarilgani bajarilganligicha qoladi (kabelni uzib-ulash jarayonni boshidan boshlamaydi).
import { nic, port, applyConfig, installModule, isOn, poeFeed, passPeer } from '../net/engine.js';
import { IOS, blank } from '../net/ios.js';
import { WAN, R2CMDS, isWan } from './wan.js';
import { clean as cleanBuild, summary, FANS } from './serverparts.js';
import { SWS, RTRS, SRVS, mine, rtrPort } from './waypoint.js';

const C = s => `<code>${s}</code>`;
// ---- tarmoq holatini tayyorlash ----
const KEEP = l => isWan(l) || (l.a.dev.name === 'SW2' && l.b.dev.name === 'R2') || (l.a.dev.name === 'R2' && l.b.dev.name === 'SW2');
function clean(net) {
  const bn = new Set([...((net.extra.build || {}).slots || []), ...((net.extra.wall || {}).items || []).filter(x => x.pid !== 'roz2')].map(x => x.name));      // o'zingiz qurgan server xonasi jihozlari mashg'ulot bilan o'chmaydi
  for (const l of net.links.slice()) if (!KEEP(l) && !bn.has(l.a.dev.name) && !bn.has(l.b.dev.name)) net.unlink(l);
  for (const d of net.devices) {
    if (bn.has(d.name) || WAN.includes(d.name)) continue;
    if (d.type === 'pc' && nic(d).kind === 'wireless') {        // mashg'ulotlar kabel bilan: Wi-Fi adapter yechilib, do'kon stoliga qaytadi
      installModule(d, 'PT-HOST-NM-1CFE', true); delete d.hostNic; const B = net.extra.build; if (B) { B.nics = (B.nics || []).filter(x => x.dev !== d.name); (B.inv ||= []).push({ id: B.seq = (B.seq || 0) + 1, pid: 'pcen15', open: true }); }
    }
    if (d.type === 'pc' || d.type === 'server') { const i = nic(d); Object.assign(i, { ip: '', mask: '' }); d.gateway = ''; d.dns = ''; d.dhcp = false; d.arp.clear(); }
    if (d.type === 'switch' || d.type === 'router') { applyConfig(d, blank(d)); d.saved = null; d.cli = null; d.cliLog = ''; d.arp && d.arp.clear(); if (d.macTable) d.macTable.length = 0; }
  }
  Object.assign(net.extra, { logs: {}, pings: {}, fails: {}, sent: {}, inbox: {}, trails: {} });
}
const wire = (net, a, pa, b, pb, c) => net.connect(port(net.byName(a), pa), port(net.byName(b), pb), c);
const ip = (net, n, a) => { const d = net.byName(n); Object.assign(nic(d), { ip: a, mask: '255.255.255.0' }); d.gateway = '192.168.10.1'; };
const ios = (net, n, cmds) => { const d = net.byName(n), c = new IOS(d, () => { }); c.booted = true; c.mode = 'priv'; for (const x of ['configure terminal', ...cmds, 'end']) c.exec(x); d.cli = null; d.cliLog = ''; };
export const setupR2 = net => ios(net, 'R2', R2CMDS);
const lan = net => { clean(net); ['PC1', 'PC2', 'PC3', 'PC4'].forEach((n, k) => { wire(net, n, 'FastEthernet0', 'SW1', `FastEthernet0/${k + 1}`, 'straight'); ip(net, n, `192.168.10.${11 + k}`); }); };
const rooms = net => { lan(net); wire(net, 'SW1', 'GigabitEthernet0/1', 'SW2', 'GigabitEthernet0/2', 'cross'); wire(net, 'Server0', 'FastEthernet0', 'SW2', 'FastEthernet0/2', 'straight'); wire(net, 'Admin-PC', 'FastEthernet0', 'SW2', 'FastEthernet0/3', 'straight'); ip(net, 'Server0', '192.168.10.10'); };
const vlans = net => { rooms(net); wire(net, 'Oqituvchi-PC', 'RS 232', 'SW1', 'Console', 'console'); ios(net, 'SW1', ['hostname SW1', 'vlan 10', 'name LAB', 'exit', 'vlan 20', 'name MEHMON', 'exit', 'interface range FastEthernet0/1 - 2', 'switchport mode access', 'switchport access vlan 10', 'exit', 'interface range FastEthernet0/3 - 4', 'switchport mode access', 'switchport access vlan 20', 'exit']); };

// ---- tekshiruv yordamchilari ----
const D = (net, n) => net.byName(n);
// ---- «Server xonasini noldan qurish» yordamchilari: o'zingiz o'rnatgan (do'kondan olingan) jihozlar ----
const built = (n, pre) => ((n.extra.build || {}).slots || []).filter(x => !pre || x.name.startsWith(pre));
const bdev = (n, pre) => built(n, pre).map(x => n.byName(x.name)).filter(Boolean);
const bLinked = (n, preA, preB) => n.links.some(l => { if (!n.cableOk(l)) return false; const a = l.a.dev.name, b = l.b.dev.name; return (a.startsWith(preA) && b.startsWith(preB) && built(n, preA).some(x => x.name === a) && built(n, preB).some(x => x.name === b)) || (a.startsWith(preB) && b.startsWith(preA) && built(n, preB).some(x => x.name === a) && built(n, preA).some(x => x.name === b)); });
// yig'ish stolidagi yoki allaqachon yig'ib bo'lingan serverlardan biri shartga mosmi
const anySrv = (n, ok) => { const b = n.extra.build || {}; return [b.bench, ...Object.values(b.own || {})].some(x => { const q = cleanBuild(x); return !!q.ch && ok(q, summary(q)); }); };
const ownedPre = (n, pre) => ((n.extra.build || {}).inv || []).some(i => (i.pid || '').length && ({ RTR: RTRS, SW: SWS, SRV: SRVS })[pre].test(i.pid)) || built(n, pre).length > 0;

const linked = (net, a, pa, b, pb) => { const p = port(D(net, a), pa), l = p && p.link; if (!l || !net.cableOk(l)) return false; const q = l.a === p ? l.b : l.a; return q.dev.name === b && q.name === pb; };
// port muhim emas: ikki qurilma ishlaydigan kabel bilan ulanganmi
const joined = (net, a, b) => net.links.some(l => net.cableOk(l) && l.cable !== 'console' && ((l.a.dev.name === a && l.b.dev.name === b) || (l.a.dev.name === b && l.b.dev.name === a)));
const ipIs = (net, n, a) => nic(D(net, n)).ip === a && nic(D(net, n)).mask === '255.255.255.0';
const pinged = (net, k) => !!(net.extra.pings || {})[k];
const cab = (n, id) => built(n).filter(x => x.r === id && x.secured).map(x => x.name);     // devor shkafiga o'rnatilgan jihozlar
const cams = n => ((n.extra.wall || {}).items || []).filter(w => /^cam/.test(w.pid) && !w.s && n.byName(w.name)), onCam = (n, f) => cams(n).some(w => f(n.byName(w.name), w));      // o'zingiz o'rnatgan kameralar
const poeDev = n => built(n).map(x => n.byName(x.name)).filter(d => d && (d.poe && d.type === 'switch' || d.sku === 'PoE Injector'));
const failed = (net, k) => !!(net.extra.fails || {})[k];
const sent = (net, k) => !!(net.extra.sent || {})[k];
const con = (net, pc, sw) => { const p = D(net, pc).rs232, l = p && p.link; if (!l || !net.cableOk(l)) return false; const q = l.a === p ? l.b : l.a; return q.dev.name === sw; };
const acc = (net, sw, ports, v) => ports.every(n => { const i = D(net, sw).ifaces.get(n); return i.mode !== 'trunk' && i.accessVlan === v; });
const trunk = (net, sw, n) => D(net, sw).ifaces.get(n).mode === 'trunk';
const lap = (net, sw) => !!(net.extra.lap || {})[sw];
const typed = (net, sw, re) => { const c = D(net, sw).cli; return !!c && (c.hist || []).some(h => re.test(h)); };

// routerning kommutatorga ulangan porti: buyruqlar shu nom bilan ko'rsatiladi
const rtrIf = n => { const r = mine(n, 'RTR'), s = mine(n, 'SW'), p = r && rtrPort(n, r.name, s && s.name); return p ? p.name : 'GigabitEthernet0/0/0'; };
// qadam buyruqlari: ba'zilari o'rnatilgan qurilmaga qarab tuziladi
export const cmdOf = (x, net) => typeof x.cmd === 'function' ? x.cmd(net) : x.cmd;

export const LESSONS = [
  {
    id: 'L1', title: "Ikki kompyuterni to'g'ridan-to'g'ri ulash",
    intro: `Tarmoqning eng oddiy ko'rinishi — ikki kompyuter bitta kabel bilan. <b>Bir xil turdagi</b> qurilmalar (kompyuter ↔ kompyuter) <b>kesishgan (cross-over)</b> kabel bilan ulanadi: bir tomonning uzatish (TX) simlari ikkinchi tomonning qabul (RX) simlariga to'g'ri keladi. So'ng har ikkalasiga <b>bitta tarmoqdan</b> IP manzil beriladi va ${C('ping')} bilan aloqa tekshiriladi.`,
    setup: clean,
    steps: [
      { t: "Kabel qutisidan <b>kesishgan</b> (to'q sariq) kabelni oling", ex: "Xona kirish eshigi yonidagi qutiga qarang va <kbd>E</kbd> ni bosing → «Kesishgan (cross-over)».", ck: (n, H) => (H && H.type === 'cross') || !!nic(D(n, 'PC1')).link },
      { t: `Bir uchini <b>PC1</b> tizim blokining orqasidagi ${C('FastEthernet0')} ga ulang`, ex: "PC1 stoliga boring, tizim blokiga qarab <kbd>E</kbd> bosing. Ochilgan orqa panelda kabel uchini sichqoncha bilan portga sudrab, qo'yib yuboring.", ck: (n, H) => !!nic(D(n, 'PC1')).link || (H && H.A === nic(D(n, 'PC1'))) },
      { t: `Ikkinchi uchini <b>PC2</b> ning ${C('FastEthernet0')} iga ulang`, ex: "Ulangach kabel o'zi tartib bilan yotqiziladi va port chirog'i yashil yonadi — fizik (1-qatlam) aloqa bor.", ck: n => linked(n, 'PC1', 'FastEthernet0', 'PC2', 'FastEthernet0') },
      { t: `PC1 ga IP manzil bering: ${C('192.168.10.11')} / ${C('255.255.255.0')}`, ex: "PC1 ga qarab <kbd>E</kbd> — stulni tortib o'tirasiz. Ekranda <b>IP Configuration</b> → «Use the following IP address». IP — kompyuterning tarmoqdagi «manzili», maska qaysi qismi tarmoq raqami ekanini bildiradi (192.168.10.x — bitta tarmoq).", cmd: ['netsh interface ip set address "Ethernet" static 192.168.10.11 255.255.255.0'], ck: n => ipIs(n, 'PC1', '192.168.10.11') },
      { t: `PC2 ga IP bering: ${C('192.168.10.12')} / ${C('255.255.255.0')}`, ex: "Ikkala kompyuter bir tarmoqda (192.168.10.0/24) bo'lishi shart — aks holda ular bir-birini «ko'rmaydi».", cmd: ['netsh interface ip set address "Ethernet" static 192.168.10.12 255.255.255.0'], ck: n => ipIs(n, 'PC2', '192.168.10.12') },
      { t: `PC1 dan ${C('ping 192.168.10.12')}`, ex: "Command Prompt da yozing. Kabel ichida signallarni kuzating: avval <span style='color:#ca8a04'>ARP</span> (sariq) PC2 ning MAC manzilini topadi, so'ng <span style='color:#16a34a'>ICMP</span> (yashil) so'rov boradi va javob qaytadi.", cmd: ['ping 192.168.10.12'], ck: n => pinged(n, 'PC1>192.168.10.12') }
    ]
  },
  {
    id: 'L2', title: 'Switch orqali lokal tarmoq (LAN)',
    intro: `Ikkidan ortiq kompyuter <b>kommutator (switch)</b> orqali ulanadi — «yulduz» topologiya. Kompyuter ↔ switch — <b>har xil turdagi</b> qurilmalar, shuning uchun <b>to'g'ri (straight-through)</b> kabel. Switch har bir portga kelgan kadrning MAC manzilini eslab qoladi va keyingi kadrlarni faqat kerakli portga yuboradi.`,
    setup: clean,
    steps: [
      { t: `PC1 → SW1 ${C('FastEthernet0/1')} (to'g'ri — ko'k kabel)`, ex: "SW1 — xonaning orqa devori yonidagi stol ustida (yozuvi bor). Kabelni PC1 orqasidan olib boring. Boshqa bo'sh portga ulasangiz ham ishlaydi.", ck: n => joined(n, 'PC1', 'SW1') },
      { t: `PC2 → SW1 ${C('FastEthernet0/2')}`, ex: "Har bir kompyuter alohida kabel bilan switchning alohida portiga ulanadi.", ck: n => joined(n, 'PC2', 'SW1') },
      { t: `PC3 → ${C('Fa0/3')} va PC4 → ${C('Fa0/4')}`, ex: "Switch porti ulanganda chiroq avval sariq (STP tekshiruvi), keyin yashil bo'ladi.", ck: n => joined(n, 'PC3', 'SW1') && joined(n, 'PC4', 'SW1') },
      { t: `IP manzillar: PC1 ${C('.11')}, PC2 ${C('.12')}, PC3 ${C('.13')}, PC4 ${C('.14')} (192.168.10.x, maska 255.255.255.0)`, ex: "Har bir kompyuterga o'tirib, IP Configuration yoki <code>netsh</code> bilan bering. Manzillar takrorlanmasligi kerak.", ck: n => ['PC1', 'PC2', 'PC3', 'PC4'].every((p, k) => ipIs(n, p, `192.168.10.${11 + k}`)) },
      { t: `PC1 dan ${C('ping 192.168.10.14')} (PC4)`, ex: "Signal PC1 → SW1 → PC4 yo'lidan o'tadi: switch kadrni faqat PC4 portiga uzatadi.", cmd: ['ping 192.168.10.14'], ck: n => pinged(n, 'PC1>192.168.10.14') },
      { t: `PC4 dan ${C('ping 192.168.10.12')} (PC2) va ${C('arp -a')}`, ex: "<code>arp -a</code> — kompyuter qaysi IP qaysi MAC manzilga tegishli ekanini eslab qolganini ko'rsatadi.", cmd: ['ping 192.168.10.12', 'arp -a'], ck: n => pinged(n, 'PC4>192.168.10.12') }
    ]
  },
  {
    id: 'LSW', title: 'Switchni boshqarish asoslari (Cisco IOS)',
    intro: `Switch — ekrani va klaviaturasi yo'q qurilma. U <b>konsol porti</b> orqali boshqariladi: texnik noutbukini havorang <b>konsol kabeli</b> bilan switchning ${C('Console')} portiga ulaydi va PuTTY dasturida <b>Cisco IOS</b> buyruqlarini yozadi. Rejimlar: ${C('Switch>')} — foydalanuvchi (faqat ko'rish), ${C('Switch#')} — imtiyozli (${C('enable')}), ${C('Switch(config)#')} — sozlash (${C('configure terminal')}), ${C('Switch(config-if)#')} — port sozlamasi. Istalgan joyda ${C('?')} — yordam, <kbd>Tab</kbd> — buyruqni to'ldirish.`,
    setup: lan,
    steps: [
      { t: `PC1 dan ${C('ping 192.168.10.12')} — switch MAC manzillarni o'rgansin`, ex: "Switch har bir portdan kelgan kadrning manba MAC manzilini «MAC jadvali»ga yozib boradi. Avval biroz trafik bo'lishi kerak.", cmd: ['ping 192.168.10.12'], ck: n => pinged(n, 'PC1>192.168.10.12') },
      { t: 'Switch konsoliga ulaning: SW1 stoliga qarab <kbd>C</kbd>', ex: "Stol ustidagi konsol noutbuki havorang kabel bilan SW1 ning Console portiga ulangan. PuTTY ochiladi. Birinchi savolga (<code>initial configuration dialog</code>) <code>no</code> deb javob bering va <kbd>Enter</kbd>.", ck: n => lap(n, 'SW1') || con(n, 'Oqituvchi-PC', 'SW1') },
      { t: `${C('enable')} → ${C('show mac address-table')}`, ex: "Jadvalda: VLAN, MAC manzil, qaysi portda. PC1 va PC2 ning MAC manzillari Fa0/1 va Fa0/2 da ko'rinadi.", cmd: ['no', '', 'enable', 'show mac address-table'], ck: n => typed(n, 'SW1', /^sh(ow?)?\s+mac/i) },
      { t: `Switchga nom bering: ${C('configure terminal')} → ${C('hostname SW-214')}`, ex: "Taklif (prompt) darhol <code>SW-214(config)#</code> ga o'zgaradi.", cmd: ['configure terminal', 'hostname SW-214'], ck: n => D(n, 'SW1').hostname === 'SW-214' },
      { t: `Portni o'chiring: ${C('interface FastEthernet0/2')} → ${C('shutdown')}`, ex: "PC2 ulangan port ma'muriy o'chiriladi — 3D da port chirog'i qizil bo'ladi va PC2 tarmoqdan uziladi (kabel ulangan bo'lsa ham).", cmd: ['interface FastEthernet0/2', 'shutdown'], ck: n => D(n, 'SW1').ifaces.get('FastEthernet0/2').adminUp === false },
      { t: `Qayta yoqing: ${C('no shutdown')} (+ ${C('description PC2')})`, ex: "Port qayta ishlaydi: chiroq avval sariq (STP), so'ng yashil. <code>description</code> — portga izoh.", cmd: ['no shutdown', 'description PC2', 'exit'], ck: n => D(n, 'SW1').ifaces.get('FastEthernet0/2').adminUp === true },
      { t: `Boshqaruv IP: ${C('interface vlan 1')} → ${C('ip address 192.168.10.2 255.255.255.0')} → ${C('no shutdown')}`, ex: "Switchning o'ziga IP berilsa, uni tarmoq orqali tekshirish (ping) va boshqarish mumkin bo'ladi.", cmd: ['interface vlan 1', 'ip address 192.168.10.2 255.255.255.0', 'no shutdown', 'end'], ck: n => { const v = D(n, 'SW1').svis && D(n, 'SW1').svis.get(1); return !!v && v.ip === '192.168.10.2' && v.adminUp; } },
      { t: `Switchdan ${C('ping 192.168.10.11')} va ${C('show ip interface brief')}`, ex: "Switch o'zi ham ping yubora oladi. <code>show ip interface brief</code> — portlar holati: up/down.", cmd: ['ping 192.168.10.11', 'show ip interface brief'], ck: n => typed(n, 'SW1', /^ping\s+192\.168\.10\.11/) && typed(n, 'SW1', /^sh(ow?)?\s+ip\s+int/i) },
      { t: `PC1 dan switchga ${C('ping 192.168.10.2')}`, ex: "Endi switch tarmoqda o'z manziliga ega qurilma.", cmd: ['ping 192.168.10.2'], ck: n => pinged(n, 'PC1>192.168.10.2') },
      { t: `Saqlang: ${C('copy running-config startup-config')}`, ex: "<code>running-config</code> — joriy (xotiradagi) sozlama, o'chirilsa yo'qoladi; <code>startup-config</code> — NVRAM dagi, qayta yoqilganda yuklanadi.", cmd: ['copy running-config startup-config', ''], ck: n => !!D(n, 'SW1').saved }
    ]
  },
  {
    id: 'L3', title: 'LAN da xabar va fayl almashish',
    intro: `Tarmoq ulangach, uning ustida xizmatlar ishlaydi. «Xabarlar» va «Fayl almashish» dasturlari ma'lumotni manzil bo'yicha yuboradi; yuborishdan oldin manzil javob berishi tekshiriladi. Noto'g'ri kabel, IP yoki VLAN bo'lsa — yetib bormaydi.`,
    setup: lan,
    steps: [
      { t: `PC1 → <b>Xabarlar</b> → PC2 (${C('192.168.10.12')}) ga xabar yuboring`, ex: "PC1 ga o'tiring → ish stolidagi «Xabarlar». Yuborilgach PC2 ning monitorida «✉ Yangi xabar» chiqadi.", ck: n => sent(n, 'msg:PC1>PC2') },
      { t: 'PC2 ga o\'tirib xabarni o\'qing va PC1 ga javob yozing', ex: "Kelgan xabarlar ro'yxatda turadi. Javob uchun manzil: 192.168.10.11.", ck: n => sent(n, 'msg:PC2>PC1') },
      { t: 'PC3 → <b>Fayl almashish</b> → PC1 ga fayl yuboring', ex: "Faylni tanlang va «Yuborish». Fayl o'lchami va tarmoq tezligiga qarab jarayon chizig'i to'ladi.", ck: n => sent(n, 'file:PC3>PC1') }
    ]
  },
  {
    id: 'L4', title: 'Server xonasiga kabel tortish',
    intro: `Ikki xonani bog'laymiz: 214-xona kommutatori <b>SW1</b> server xonasidagi <b>SW2</b> ga ulanadi. Switch ↔ switch — bir xil turdagi qurilmalar, shuning uchun <b>kesishgan</b> kabel. Server SW2 ga to'g'ri kabel bilan ulanadi.`,
    setup: net => { lan(net); wire(net, 'Admin-PC', 'FastEthernet0', 'SW2', 'FastEthernet0/3', 'straight'); },
    steps: [
      { t: `Kesishgan kabel: SW1 ${C('GigabitEthernet0/1')} → 215-xonaga tortib → SW2 ${C('GigabitEthernet0/2')}`, ex: "SW1 stoliga qarab <kbd>E</kbd>, Gig0/1 ga ulang. So'ng yo'lak orqali server xonasiga yuring. Xohlasangiz yo'lda <kbd>L</kbd> bilan kabel yo'lini devorga chizing; chizmasangiz, kabel shift ostidan o'zi tortiladi. Shkafga qarab <kbd>E</kbd> → SW2 Gig0/2. Boshqa bo'sh port ham bo'ladi.", ck: n => joined(n, 'SW1', 'SW2') },
      { t: `Server xonasidagi qutidan to'g'ri kabel: Server0 ${C('FastEthernet0')} ↔ SW2 ${C('FastEthernet0/2')}`, ex: "Shkafdagi port panelida yuqorida SW2, pastda Server0 ko'rinadi.", ck: n => joined(n, 'Server0', 'SW2') },
      { t: `Server0 ga IP: ${C('192.168.10.10')} / 255.255.255.0`, ex: "Shkafga qarab <kbd>C</kbd> — server konsoli (KVM) ochiladi.", cmd: ['netsh interface ip set address "Ethernet" static 192.168.10.10 255.255.255.0'], ck: n => ipIs(n, 'Server0', '192.168.10.10') },
      { t: `PC1 dan serverga ${C('ping 192.168.10.10')}`, ex: "Endi signal ikki xonadan o'tadi: PC1 → SW1 → (yo'lakdagi kabel) → SW2 → Server0.", cmd: ['ping 192.168.10.10', 'tracert 192.168.10.10'], ck: n => pinged(n, 'PC1>192.168.10.10') },
      { t: 'PC1 → Fayl almashish → Server0 ga fayl yuboring', ex: 'Server ma\'lumotlarni markazlashgan holda saqlaydi.', ck: n => sent(n, 'file:PC1>Server0') }
    ]
  },
  {
    id: 'L5', title: 'Switchni konsol orqali sozlash va VLAN',
    intro: `<b>VLAN</b> — bitta fizik switchni bir nechta mantiqiy tarmoqqa bo'lish. Turli VLAN dagi kompyuterlar bitta switchga ulangan bo'lsa ham bir-birini ko'rmaydi (router bo'lmasa). Switch <b>konsol kabeli</b> orqali Cisco IOS buyruqlari bilan sozlanadi.`,
    setup: rooms,
    steps: [
      { t: `Konsol (havorang) kabel: O'qituvchi kompyuteri ${C('RS 232')} ↔ SW1 ${C('Console')}`, ex: "O'qituvchi kompyuterining orqa panelida RS 232 porti bor; SW1 da — Console porti.", ck: n => con(n, 'Oqituvchi-PC', 'SW1') },
      { t: `PuTTY: ${C('enable')} → ${C('configure terminal')} → ${C('vlan 10')} → ${C('name LAB')} → ${C('vlan 20')} → ${C('name MEHMON')}`, ex: "O'qituvchi kompyuteriga qarab <kbd>C</kbd> — PuTTY (COM1) ochiladi. Boshlang'ich savolga <code>no</code> deb javob bering.", cmd: ['no', '', 'enable', 'configure terminal', 'vlan 10', 'name LAB', 'exit', 'vlan 20', 'name MEHMON', 'exit'], ck: n => D(n, 'SW1').vlans.has(10) && D(n, 'SW1').vlans.has(20) },
      { t: `PC1, PC2 portlari VLAN 10 da`, ex: "<code>interface range</code> bir nechta portni birdan sozlaydi.", cmd: ['interface range FastEthernet0/1 - 2', 'switchport mode access', 'switchport access vlan 10', 'exit'], ck: n => acc(n, 'SW1', ['FastEthernet0/1', 'FastEthernet0/2'], 10) },
      { t: `PC3, PC4 portlari VLAN 20 da`, ex: "Endi switch ikki alohida tarmoqqa bo'lindi.", cmd: ['interface range FastEthernet0/3 - 4', 'switchport mode access', 'switchport access vlan 20', 'end'], ck: n => acc(n, 'SW1', ['FastEthernet0/3', 'FastEthernet0/4'], 20) },
      { t: `${C('show vlan brief')} bilan tekshiring`, ex: "Har bir VLAN va unga tegishli portlar ro'yxati chiqadi.", cmd: ['show vlan brief'], ck: n => typed(n, 'SW1', /^sh(ow?)?\s+vl/i) },
      { t: `PC1 → ${C('ping 192.168.10.12')} — bir VLAN, javob keladi`, ex: "PC1 va PC2 ikkalasi VLAN 10 da.", cmd: ['ping 192.168.10.12'], ck: n => pinged(n, 'PC1>192.168.10.12') },
      { t: `PC1 → ${C('ping 192.168.10.13')} — boshqa VLAN, «Request timed out»`, ex: "IP manzillar bir tarmoqda bo'lsa ham, PC3 boshqa VLAN da — switch kadrlarni u yerga o'tkazmaydi.", cmd: ['ping 192.168.10.13'], ck: n => failed(n, 'PC1>192.168.10.13') }
    ]
  },
  {
    id: 'L6', title: 'Ikki xona orasida VLAN: trunk',
    intro: `Bitta VLAN bir nechta switch bo'ylab ishlashi uchun switchlar orasidagi port <b>trunk</b> rejimiga o'tkaziladi: unda kadrlar 802.1Q yorlig'i (VLAN raqami) bilan o'tadi. Maqsad: server xonasidagi Admin-PC 214-xonadagi PC1 bilan (VLAN 10) gaplashsin.`,
    setup: vlans,
    steps: [
      { t: `SW1 (PuTTY): ${C('interface GigabitEthernet0/1')} → ${C('switchport mode trunk')}`, ex: "O'qituvchi kompyuteri → <kbd>C</kbd> → PuTTY.", cmd: ['enable', 'configure terminal', 'interface GigabitEthernet0/1', 'switchport mode trunk', 'end'], ck: n => trunk(n, 'SW1', 'GigabitEthernet0/1') },
      { t: `Konsol kabeli: Admin-PC ${C('RS 232')} ↔ SW2 ${C('Console')}`, ex: "Server xonasidagi qutidan havorang kabelni oling.", ck: n => con(n, 'Admin-PC', 'SW2') },
      { t: `SW2: ${C('vlan 10')}; Fa0/2–3 → ${C('switchport access vlan 10')}; Gi0/2 → ${C('switchport mode trunk')}`, ex: "Admin-PC ga qarab <kbd>C</kbd>.", cmd: ['no', '', 'enable', 'configure terminal', 'vlan 10', 'name LAB', 'exit', 'interface range FastEthernet0/2 - 3', 'switchport mode access', 'switchport access vlan 10', 'exit', 'interface GigabitEthernet0/2', 'switchport mode trunk', 'end', 'show vlan brief'], ck: n => D(n, 'SW2').vlans.has(10) && acc(n, 'SW2', ['FastEthernet0/2', 'FastEthernet0/3'], 10) && trunk(n, 'SW2', 'GigabitEthernet0/2') },
      { t: `Admin-PC ga IP: ${C('192.168.10.50')} / 255.255.255.0`, ex: "Admin-PC ga o'tiring → IP Configuration.", cmd: ['netsh interface ip set address "Ethernet" static 192.168.10.50 255.255.255.0'], ck: n => ipIs(n, 'Admin-PC', '192.168.10.50') },
      { t: `Admin-PC → ${C('ping 192.168.10.11')} (PC1, 214-xona)`, ex: "Kadr SW2 → trunk (VLAN 10 yorlig'i bilan) → SW1 → PC1 yo'lidan o'tadi.", cmd: ['ping 192.168.10.11'], ck: n => pinged(n, 'Admin-PC>192.168.10.11') },
      { t: 'Admin-PC → Xabarlar → PC1 ga xabar yuboring', ex: "PC1 monitorida bildirishnoma chiqadi.", ck: n => sent(n, 'msg:Admin-PC>PC1') }
    ]
  }
  ,
  {
    id: 'L7', title: "Server xonasini noldan qurish",
    intro: `Bu mashg'ulotda 215-xonadagi <b>bo'sh 42U shkafni</b> o'zingiz jihozlaysiz: do'kondan router, kommutator va server sotib olasiz, ularni shkafga o'rnatib vint bilan mahkamlaysiz, kabel tortasiz va sozlaysiz. Tayyor shkafga (R2, SW2, Server0) tegmaydi — o'zingizning yangi shkafingiz bilan ishlaysiz.`,
    setup: net => { },
    steps: [
      { t: `Do'kondan router, kommutator va server sotib oling`, ex: "Server xonasida stol yonidagi <b>Do'kon</b> ga qarab <kbd>E</kbd>. Bir nechta narxdagi modellar bor: bu mashg'ulot uchun eng arzonini olsangiz ham bo'ladi.", ck: n => ownedPre(n, 'RTR') && ownedPre(n, 'SW') && ownedPre(n, 'SRV') },
      { t: `Uchalasini ham yangi shkafga o'rnating va vint bilan mahkamlang`, ex: "Stoldagi qutini ombur bilan oching, qurilmani shkafga olib boring (<kbd>E</kbd>) va bo'sh U ni tanlang. So'ng gaykalar, qisqich va 4 ta vint: ekrandagi yo'riqnoma har bir qadamni ko'rsatadi. Mahkamlangach qurilma yonadi.", ck: n => ['RTR', 'SW', 'SRV'].every(p => built(n, p).some(x => x.secured)) },
      { t: `Kabel: router ↔ kommutator`, ex: "Router va kommutator har xil turdagi qurilma, shuning uchun to'g'ri (ko'k) kabel. Uni server xonasidagi stenddan oling, shkafga qarab <kbd>E</kbd> bosing va yuqorida yozilgan portlarga ulang.", ck: n => bLinked(n, 'RTR', 'SW') },
      { t: `Kabel: kommutator ↔ server`, ex: "Yana bitta to'g'ri kabel oling: bir uchi kommutatorning bo'sh portiga, ikkinchisi serverning tarmoq kartasiga ulanadi.", ck: n => bLinked(n, 'SW', 'SRV') },
      { t: `Router sozlash: ${C('ip address 192.168.50.1 255.255.255.0')} va ${C('no shutdown')}`, ex: "Shkafga qarab <kbd>C</kbd> → router konsoli. IP kommutatorga ulangan portga yoziladi. Port nomi har bir routerda har xil bo'ladi, sizniki yuqorida ko'rsatilgan.", cmd: n => ['no', '', 'enable', 'configure terminal', 'interface ' + rtrIf(n), 'ip address 192.168.50.1 255.255.255.0', 'no shutdown', 'end'], ck: n => bdev(n, 'RTR').some(d => [...d.ifaces.values()].some(i => i.ip === '192.168.50.1' && i.mask === '255.255.255.0' && i.adminUp && i.link)) },
      { t: `Server IP: ${C('192.168.50.10')} / 255.255.255.0, shlyuz ${C('192.168.50.1')}`, ex: "Shkafga qarab <kbd>C</kbd> → serverning KVM konsoli.", cmd: ['netsh interface ip set address "Ethernet" static 192.168.50.10 255.255.255.0 192.168.50.1'], ck: n => bdev(n, 'SRV').some(d => nic(d).ip === '192.168.50.10' && nic(d).mask === '255.255.255.0') },
      { t: `Serverdan routerga ${C('ping 192.168.50.1')}`, ex: "Javob kelsa — jihozlaringiz to'g'ri o'rnatilgan, kabellar ulangan va sozlangan.", cmd: ['ping 192.168.50.1'], ck: n => Object.keys(n.extra.pings || {}).some(k => built(n, 'SRV').some(x => k === x.name + '>192.168.50.1')) }
    ]
  }
  ,
  {
    id: 'L9', title: "Qavatlararo tarmoq: 1-qavatni server xonasiga ulash",
    intro: `Bino bir necha qavatdan iborat: har qavatdagi xonalarning o'z <b>kommutatori</b> devor shkafida turadi, ulardan <b>uplink</b> kabeli zinapoya yonidagi kabel lotogi orqali server xonasidagi asosiy kommutatorga (SW2) boradi. Bu mashg'ulotda 1-qavatdagi <b>114 — Dasturlash xonasi</b>ni tarmoqqa ulaysiz: kommutatorni sotib olib, qo'lda pastga olib tushasiz, shkafga o'rnatasiz, kompyuterlarni ulaysiz va server bilan aloqani tekshirasiz.`,
    setup: net => rooms(net),
    steps: [
      { t: `215-xonadagi do'kondan kommutator (switch) sotib oling`, ex: "Server xonasidagi <b>Do'kon</b> ga qarab <kbd>E</kbd> → <b>Kommutatorlar</b>. Cisco Catalyst 2960 yetarli.", ck: n => ownedPre(n, 'SW') },
      { t: `Kommutatorni 1-qavatdagi <b>114-xona devor shkafi</b>ga o'rnating va mahkamlang`, ex: "Stoldagi qutini oching (ombur o'zi tanlanadi). Qurilma qo'lingizda: xonaning orqa eshigidan yo'lakka chiqing, yo'lak oxiridagi yashil <b>ZINAPOYA</b> belgisidan pastga — <b>1-qavat</b>ga tushing. 114-xonada eshik yonidagi devor shkafiga qarang: yashil joy ko'rinadi → <kbd>E</kbd>, so'ng gaykalar, qisqich va vintlar.", ck: n => built(n, 'SW').some(x => x.r === 'cab114' && x.secured) },
      { t: `${C('PC11')} va ${C('PC12')} ni shu kommutatorga ulang (to'g'ri kabel)`, ex: "Kabel stendidan kabel oling (215-xona yoki 214-xona), kompyuter tizim blokining orqasidagi portga va shkafdagi kommutatorning istalgan bo'sh portiga ulang.", ck: n => ['PC11', 'PC12'].every(pc => { const l = nic(D(n, pc)).link; if (!l || !n.cableOk(l)) return false; const q = l.a.dev.name === pc ? l.b.dev.name : l.a.dev.name; return cab(n, 'cab114').includes(q); }) },
      { t: `Uplink: 114-xona kommutatori ↔ server xonasidagi ${C('SW2')}`, ex: "Ikki kommutator bir xil turdagi qurilma, shuning uchun kesishgan (to'q sariq) kabel. Uning bir uchini 114-xona kommutatorining bo'sh portiga ulang, kabelni qo'lda ushlagancha zinapoyadan 2-qavatga chiqing va 215-xonadagi server shkafiga (SW2) qarab <kbd>E</kbd> → bo'sh port. Kabel qavatlar orasida tik lotokdan, xonalarda devor bo'ylab kabel-kanalda yotadi.", ck: n => n.links.some(l => n.cableOk(l) && ((cab(n, 'cab114').includes(l.a.dev.name) && l.b.dev.name === 'SW2') || (cab(n, 'cab114').includes(l.b.dev.name) && l.a.dev.name === 'SW2'))) },
      { t: `IP: PC11 — ${C('192.168.10.111')}, PC12 — ${C('192.168.10.112')} (maska 255.255.255.0)`, ex: "Kompyuterga o'tiring → IP Configuration (yoki Command Prompt'da <code>netsh</code>).", cmd: ['netsh interface ip set address "Ethernet" static 192.168.10.111 255.255.255.0'], ck: n => ipIs(n, 'PC11', '192.168.10.111') && ipIs(n, 'PC12', '192.168.10.112') },
      { t: `PC11 dan server xonasidagi Server0 ga ${C('ping 192.168.10.10')}`, ex: "Paket yo'li: PC11 → 114-xona kommutatori → kabel lotogi → SW2 (215-xona) → Server0. Javob kelsa, qavatlararo tarmoq ishlayapti. Xohlasangiz xuddi shunday 3-qavatdagi 314-xonani ham ulang.", cmd: ['ping 192.168.10.10'], ck: n => pinged(n, 'PC11>192.168.10.10') }
    ]
  },
  {
    id: 'L8', title: "Serverni 0 dan yig'ish",
    intro: `Server oddiy kompyuterdan ishonchliligi bilan farq qiladi: xotirasi xatoni o'zi tuzatadi (<b>ECC</b>), disklari <b>RAID</b>da turadi, quvvat bloki va ventilyatori zaxira bilan qo'yiladi. Bu mashg'ulotda uni bo'sh korpusdan boshlab o'zingiz yig'asiz. Dastur har bir qismning mosligini tekshiradi, narxini va parametrlarini hisoblab boradi.`,
    setup: net => { },
    steps: [
      { t: `Yig'ish stolida korpus va ona platani o'rnating`, ex: "215-xona, OXU yozuvi ostidagi <b>Server yig'ish stoli</b> ga qarab <kbd>E</kbd>. Avval korpus (1U yoki 2U), keyin ona plata: protsessor soketi va xotira turi shunga bog'liq.", ck: n => anySrv(n, b => b.mb) },
      { t: `Protsessor, termopasta va sovutgichni qo'ying`, ex: "Protsessor soketi platanikiga teng bo'lishi kerak. Termopastani sovutgichdan oldin surting.", ck: n => anySrv(n, (b, S) => S.sockets > 0 && b.cpu.every((x, i) => !x || (b.paste[i] && b.cool[i]))) },
      { t: `Kamida 32 GB ECC xotira o'rnating`, ex: "Xeon Scalable platasiga RDIMM, kichik platasiga UDIMM mos keladi. Ikkita modul bitta moduldan tezroq ishlaydi.", ck: n => anySrv(n, (b, S) => S.ram >= 32) },
      { t: `Disklarni qo'ying va RAID 1, 5, 6 yoki 10 ni tanlang`, ex: "SAS disklar uchun «Kartalar» bosqichidan RAID kontroller ham qo'ying.", ck: n => anySrv(n, (b, S) => S.lose > 0) },
      { t: `4 ta ventilyator, 2 ta quvvat bloki va hamma kabelni ulang`, ex: "Ikkinchi quvvat bloki zaxira: bittasi kuysa ham server o'chmaydi.", ck: n => anySrv(n, (b, S) => S.fans === FANS && S.redundant && b.cab.atx && b.cab.eps && b.cab.data && b.cab.fan) },
      { t: `Serverni yoqing va POST sinovidan o'tkazing`, ex: "Xato chiqsa, ekran ostida sababi va qaysi bosqichda tuzatish yoziladi. O'tgach parametrlar va narx jadvali ochiladi.", ck: n => anySrv(n, b => b.ok) },
      { t: `Serverni 42U shkafga o'rnating va mahkamlang`, ex: "«Serverni olish» tugmasidan keyin server qo'lingizda bo'ladi. Shkafda pastroq joyni tanlang. So'ng shkafga qarab <kbd>C</kbd> → KVM konsolda <code>systeminfo</code> yozsangiz, o'zingiz qo'ygan qismlar ko'rinadi.", ck: n => ((n.extra.build || {}).slots || []).some(x => /^own/.test(x.pid || '') && x.secured) }
    ]
  },
  {
    id: 'L10', title: "Videokuzatuv: kamera o'rnatish va yozib olish",
    intro: `IP kamera — tarmoqdagi oddiy qurilma: unga <b>kabel</b>, <b>quvvat</b> va <b>IP manzil</b> kerak. Quvvat alohida simsiz, o'sha tarmoq kabelining o'zidan keladi (<b>PoE</b>, IEEE 802.3af). Kamera tasvirni kommutator orqali server yoki NVR ga yuboradi, u esa diskka yozadi. Bu mashg'ulotda kamerani narvonda turib o'rnatasiz, kabelini devor bo'ylab kabel-kanalda tortasiz va yozuvni arxivdan ko'rasiz.`,
    setup: net => { rooms(net); if (net.extra.cctv) delete net.extra.cctv.arx; },
    steps: [
      { t: `215-xonadagi do'kondan IP kamera sotib oling`, ex: "<b>Do'kon</b> → <b>Videokuzatuv</b>. Yo'lakka silindr kamera, xonaga gumbazli kamera mos. Aylanadigan (PTZ) kamerani kuzatuv oynasidan burish mumkin.", ck: n => ((n.extra.build || {}).inv || []).some(i => /^cam/.test(i.pid || '')) || cams(n).length > 0 },
      { t: `Narvonni kamera joyiga qo'ying, chiqib kamerani mahkamlang`, ex: "Narvon har qavatda zinapoya yonidagi yo'lakda turadi: <kbd>E</kbd> bilan oling. Yo'lak, xona va zinapoyalarda kamera joylari bor, ular narvon qo'lingizda bo'lganda ko'rinadi. Narvonni qo'yib, stoldan kamerani oling, qaytib <kbd>E</kbd> bilan yuqoriga chiqing: teshik, dyubel, montaj qutisi, keyin kamera.", ck: n => cams(n).length > 0 },
      { t: `Shkafga PoE kommutator (yoki injektor) o'rnatib, uni ${C('SW2')} ga ulang`, ex: "SW2 oddiy kommutator: u kabelga quvvat bermaydi. <b>PoE</b> kommutator esa kameraga tarmoq kabelining o'zidan tok beradi. Uni 42U shkafga o'rnatib, SW2 ga ulang. Kabel turi olgan modelingizga bog'liq: TP-Link uchun to'g'ri, Cisco uchun kesishgan. Aynan qaysi biri kerakligi yuqoridagi ro'yxatda yozilgan.", ck: n => poeDev(n).some(d => n.links.some(l => n.linkUp(l) && [l.a, l.b].some(p => p.dev === d && (d.sku !== 'PoE Injector' || p.name === 'LAN IN')) && [l.a, l.b].some(p => p.dev.name === 'SW2'))) },
      { t: `Kamera kabelini PoE portga ulang`, ex: "Kabelning bir uchini PoE portga, ikkinchisini narvonda turib kameraga ulang. Kabel polda yotmaydi: devor bo'ylab plastik kabel-kanalda o'tadi. Yo'l 100 m dan uzun bo'lsa, o'rtasiga PoE uzaytirgich qo'yiladi (<b>Kabellar</b> oynasi).", ck: n => onCam(n, d => isOn(d) && !!nic(d).link && !!poeFeed(nic(d)) && n.linkUp(nic(d).link)) },
      { t: `Kameraga ${C('192.168.10.x')} tarmog'idan IP bering va ko'rish burchagini sozlang`, ex: "Kameraga qarab <kbd>E</kbd>. «Bo'sh manzilni taklif qilish» band bo'lmagan IP ni topadi, maska 255.255.255.0.", ck: n => onCam(n, d => /^192\.168\.10\.\d+$/.test(nic(d).ip || '') && nic(d).mask === '255.255.255.0') },
      { t: `Yozuv qurilmasini tanlang va birinchi kadr yozilishini kuting`, ex: "Shu oynada <b>Server0</b> ni tanlang. Kamera serverga yetib borsa, bir necha soniyada yozuv boshlanadi. Harakat sezilganda kadrlar alohida belgilanadi.", ck: n => onCam(n, (d, w) => !!w.rec && !!w.rn) },
      { t: `Serverda kuzatuv markazini ochib, arxivni ko'ring`, ex: "Server shkafiga qarab <kbd>C</kbd> → <b>Videokuzatuv</b> → <b>Arxiv</b>. Tarmoqdagi istalgan kompyuterning ish stolidan ham ochsa bo'ladi.", ck: n => !!(n.extra.cctv || {}).arx }
    ]
  }
];

// ---- rozetka va internet ----
const ownOut = n => ((n.extra.wall || {}).items || []).find(w => w.pid === 'roz2' && !w.s && /^214/.test(w.id) && n.byName(w.name));
const outLine = (n, f) => { const w = ownOut(n), d = w && n.byName(w.name); return !!d && [...d.ifaces.values()].some(p => f(p, passPeer(p))); };
LESSONS.push({
    id: 'L11', title: 'Rozetka montaji va internet',
    intro: `Xonadagi rozetka ichida internet yo'q: u faqat <b>liniyaning uchi</b>. Rozetkaga ulangan kabel devor ichidan server xonasidagi <b>patch-panelga</b> (PP215) boradi. U yerda liniya qisqa kabel bilan <b>kommutatorga</b> ulanadi, kommutator esa <b>routerga</b>, router provayderga. Bu mashg'ulotda rozetkani o'zingiz montaj qilasiz, ikki uchini ulaysiz va kompyuterda sayt ochasiz.`,
    setup: net => { rooms(net); const a = port(D(net, 'SW2'), 'GigabitEthernet0/1'), b = port(D(net, 'R2'), 'GigabitEthernet0/0/0'); if (!a.link && !b.link) net.connect(a, b, 'straight'); setupR2(net); const p = nic(D(net, 'PC1')); if (p.link) net.unlink(p.link); Object.assign(p, { ip: '', mask: '' }); D(net, 'PC1').gateway = ''; net.extra.web = {}; delete net.extra.lineOk; },
    steps: [
      { t: `Do'kondan <b>devor rozetkasini</b> oling`, ex: "215-xonadagi <b>Do'kon</b> → <b>Kabel va rozetka</b> → «Devor rozetkasi, 2 × RJ45».", ck: n => !!ownOut(n) || ((n.extra.build || {}).inv || []).some(i => i.pid === 'roz2') },
      { t: `214-xona devoridagi bo'sh qutiga rozetkani <b>montaj qiling</b>`, ex: "Stoldan rozetkani oling, 214-xonaga boring: bo'sh qutilar sariq halqa bilan ko'rinadi. Qobiqni kesing, sakkiz simni <b>T568B</b> tartibida tering, mexanizmni vint bilan torting, ramkani qo'ying va tester bilan tekshiring.", ck: n => !!ownOut(n) },
      { t: `Server xonasida liniyani ulang: ${C('PP215')} → ${C('SW2')}`, ex: "Rozetkaning ikkinchi uchi shu yerda. To'g'ri kabelning bir uchini PP215 ning rozetkangizdagi raqamli portiga (masalan <b>214-3</b>), ikkinchisini SW2 ning bo'sh portiga ulang. Bu qisqa kabel <b>patch-kord</b> deyiladi.", ck: n => outLine(n, (p, q) => { const l = q && q.link; return !!l && n.cableOk(l) && [l.a, l.b].some(x => x.dev.name === 'SW2'); }) },
      { t: `${C('PC1')} ni o'z rozetkangizga ulang`, ex: "To'g'ri kabelning bir uchini PC1 ga, ikkinchisini rozetkaning PP215 da ulangan portiga tiqing. Port chirog'i yonsa, butun yo'l ulangan.", ck: n => outLine(n, p => { const l = p.link; return !!l && [l.a, l.b].some(x => x.dev.name === 'PC1') && n.linkUp(l); }) },
      { t: `Liniyani tekshiring: rozetkaga qarab <kbd>B</kbd>`, ex: "Oynada butun yo'l ko'rinadi: kompyuter, rozetka, patch-panel va kommutator. Uzilgan joy bo'lsa, o'sha bo'g'in kulrang turadi.", ck: n => { const w = ownOut(n); return !!w && n.extra.lineOk === w.name; } },
      { t: `PC1 da IP manzilni <b>avtomatik</b> oling (DHCP)`, ex: "PC1 → <b>IP Configuration</b> → «Obtain an IP address automatically» → OK. Manzil, shlyuz va DNS serverni router o'zi beradi: 192.168.10.100 dan boshlab.", ck: n => { const d = D(n, 'PC1'); return !!d.dhcp && /^192\.168\.10\./.test(nic(d).ip || ''); } },
      { t: `Internetni tekshiring: ${C('ping 8.8.8.8')}`, ex: "8.8.8.8 bino ichida emas, provayder tomonida. Javob kelsa, paket rozetkadan routergacha va undan internetga chiqib qaytgan.", cmd: ['ipconfig', 'ping 8.8.8.8'], ck: n => pinged(n, 'PC1>8.8.8.8') },
      { t: `PC1 da <b>Internet</b> dasturini ochib, ${C('www.oxu.uz')} saytiga kiring`, ex: "Brauzer avval DNS serverdan sayt manzilini so'raydi, keyin sahifani yuklaydi. Ochilmasa, sahifaning o'zi qaysi sozlama yetishmasligini ko'rsatadi.", ck: n => !!(n.extra.web || {})['PC1>oxu.uz'] }
    ]
  });

// ---- tartib: oddiydan murakkabga, har bo'lim oldingisiga tayanadi. Qadamlar va id lar o'zgarmaydi (tangalar shularga bog'langan) ----
export const MODULES = [
  { id: 'lan', icon: 'cable', color: '#1677ff', title: 'Kabel va lokal tarmoq', sub: "Kabel, port, IP manzil va ping", ids: ['L1', 'L2', 'L3'] },
  { id: 'net', icon: 'globe', color: '#0f9d76', title: 'Rozetka va internet', sub: 'Devor rozetkasi, patch-panel, router', ids: ['L11'] },
  { id: 'sw', icon: 'switch', color: '#13a8a8', title: 'Switch va VLAN', sub: "Cisco IOS buyruqlari, VLAN va trunk", ids: ['LSW', 'L4', 'L5', 'L6'] },
  { id: 'srv', icon: 'server', color: '#722ed1', title: 'Server va shkaf', sub: "Serverni yig'ish, shkafga o'rnatish, sozlash", ids: ['L8', 'L7'] },
  { id: 'bld', icon: 'building', color: '#d46b08', title: "Bino bo'ylab tarmoq", sub: 'Qavatlararo kabel va videokuzatuv', ids: ['L9', 'L10'] }
];
const OLD = LESSONS.map(l => l.id).filter(id => id !== 'L11');                    // eski saqlangan holatlarda mashg'ulot shu tartibdagi raqam bilan yozilgan
{ const at = new Map(MODULES.flatMap(m => m.ids).map((id, i) => [id, i])); LESSONS.sort((a, b) => at.get(a.id) - at.get(b.id)); }
export const lessonById = id => LESSONS.find(l => l.id === id), moduleOf = id => MODULES.find(m => m.ids.includes(id)), numberOf = id => LESSONS.findIndex(l => l.id === id) + 1;
// saqlangan holat: { id, done }. Eski { i, done } yozuvi id ga o'tkaziladi
export function lessonState(extra) {
  let s = extra.lesson; if (!s || typeof s !== 'object') s = extra.lesson = { id: LESSONS[0].id, done: [] };
  if (!lessonById(s.id)) { s.id = OLD[s.i] || LESSONS[0].id; } delete s.i; if (!Array.isArray(s.done)) s.done = [];
  const L = lessonById(s.id); if (s.done.length > L.steps.length) s.done.length = L.steps.length; return s;
}
