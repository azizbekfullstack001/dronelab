// O'yinlar uchun savollar va hisob-kitob (DOM siz — node da ham sinaladi: tools/tests/net-games.mjs). Matnlar [uz, en, ru].
export const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// ---------- IP hisoblari ----------
export const toN = ip => ip.split('.').reduce((a, x) => a * 256 + +x, 0), toIp = n => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.');
export const size = p => 2 ** (32 - p), netOf = (n, p) => Math.floor(n / size(p)) * size(p), castOf = (n, p) => netOf(n, p) + size(p) - 1, maskOf = p => toIp(p ? 2 ** 32 - size(p) : 0);
// variantlar: to'g'ri javob + takrorlanmas chalg'ituvchilar
const opts = (right, wrong) => { const s = [...new Set(wrong.map(String))].filter(x => x !== String(right)); return shuffle([String(right), ...shuffle(s).slice(0, 3)]); };
const Q = (q, a, wrong, why, big) => ({ q, a: String(a), o: opts(a, wrong), why, big });

export function subnetQ(level) {
  const p = level === 1 ? pick([24, 24, 16]) : level === 2 ? pick([25, 26, 27, 28]) : pick([20, 22, 23, 26, 27, 28, 29, 30]), base = pick([[192, 168], [172, 16 + rnd(16)], [10, rnd(200)]]);
  const n = toN([...base, 1 + rnd(250), 1 + rnd(253)].join('.')), ip = toIp(n), N = netOf(n, p), B = castOf(n, p), S = size(p), k = rnd(level === 1 ? 3 : level === 2 ? 4 : 5), big = `${ip}/${p}`;
  if (k === 0) return Q(['Tarmoq manzili qaysi?', 'What is the network address?', 'Каков адрес сети?'], toIp(N), [toIp(N + 1), toIp(B), toIp(netOf(n, p === 24 ? 16 : 24)), toIp(Math.max(0, N - S)), toIp(N + S), toIp(N + 2 ** Math.max(1, 30 - p))], [`Niqob ${maskOf(p)}: tarmoq ${toIp(N)} dan boshlanadi`, `Mask ${maskOf(p)}: the network starts at ${toIp(N)}`, `Маска ${maskOf(p)}: сеть начинается с ${toIp(N)}`], big);
  if (k === 1) return Q(['Broadcast manzili qaysi?', 'What is the broadcast address?', 'Каков широковещательный адрес?'], toIp(B), [toIp(B - 1), toIp(N), toIp(B + S), toIp(castOf(n, p === 24 ? 16 : 24)), toIp(N + 1), toIp(B + 1)], [`Tarmoqdagi oxirgi manzil: ${toIp(B)}`, `The last address of the network: ${toIp(B)}`, `Последний адрес сети: ${toIp(B)}`], big);
  if (k === 2) { let m; do m = N + 1 + rnd(S - 2); while (m === n && S > 4); return Q(['Qaysi manzil shu tarmoqda?', 'Which address is in the same network?', 'Какой адрес в этой же сети?'], toIp(m), [toIp(B + 2 + rnd(3)), toIp(Math.max(1, N - 2 - rnd(4))), toIp(N + 2 * S + 5), toIp(B + S + 9)], [`Tarmoq: ${toIp(N)} – ${toIp(B)}`, `Network: ${toIp(N)} – ${toIp(B)}`, `Сеть: ${toIp(N)} – ${toIp(B)}`], big); }
  if (k === 3) return Q(['Nechta qurilmaga manzil yetadi?', 'How many hosts fit?', 'Сколько узлов поместится?'], S - 2, [S, S - 1, S / 2 - 2, S * 2 - 2, S / 2], [`2^${32 - p} − 2 = ${S - 2}`, `2^${32 - p} − 2 = ${S - 2}`, `2^${32 - p} − 2 = ${S - 2}`], '/' + p);
  return Q(['Niqobi qanday yoziladi?', 'What is the subnet mask?', 'Какая это маска?'], maskOf(p), [p - 1, p + 1, p - 2, p + 2].filter(x => x > 0 && x < 32).map(maskOf), [`/${p} = ${maskOf(p)}`, `/${p} = ${maskOf(p)}`, `/${p} = ${maskOf(p)}`], '/' + p);
}

// ---------- rezistor ----------
export const BANDS = [['Qora', 'Black', 'Чёрный', '#1b1b1b'], ['Jigarrang', 'Brown', 'Коричневый', '#7b3f14'], ['Qizil', 'Red', 'Красный', '#d62222'], ["To'q sariq", 'Orange', 'Оранжевый', '#f07a13'], ['Sariq', 'Yellow', 'Жёлтый', '#f3d21b'], ['Yashil', 'Green', 'Зелёный', '#1f9a45'], ["Ko'k", 'Blue', 'Синий', '#2257c9'], ['Binafsha', 'Violet', 'Фиолетовый', '#8a35b5'], ['Kulrang', 'Grey', 'Серый', '#8c9196'], ['Oq', 'White', 'Белый', '#f4f4f4']];
export const GOLD = ['Tilla ±5%', 'Gold ±5%', 'Золотой ±5%', '#c9a13b'];
export const ohm = v => { const [d, u] = v >= 1e6 ? [1e6, 'MΩ'] : v >= 1e3 ? [1e3, 'kΩ'] : [1, 'Ω']; return `${+(v / d).toFixed(2)} ${u}`; };
export const bandsOf = (v, five) => { let e = 0, x = v; const top = five ? 1000 : 100; while (x >= top) { x /= 10; e++; } x = Math.round(x); return [...String(x).padStart(five ? 3 : 2, '0')].map(Number).concat(e); };
export function resistorV(level) { const E = level === 3 ? [100, 121, 150, 178, 200, 221, 249, 301, 332, 392, 475, 511, 681, 750, 825, 953] : [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]; return pick(E) * 10 ** rnd(level === 1 ? 4 : 5); }
export function resistorQ(level) {
  const five = level === 3, v = resistorV(level), b = bandsOf(v, five), dig = b.slice(0, -1), sw = [dig[1], dig[0], ...dig.slice(2)].join('') * 10 ** b.at(-1);
  return { v, five, bands: b, ...Q(['Qarshiligi qancha?', 'What is its resistance?', 'Какое сопротивление?'], ohm(v), [ohm(v * 10), ohm(v / 10), ohm(v * 100), ...(dig[1] ? [ohm(sw)] : []), ohm(v * 2)], [`${dig.join('')} × 10^${b.at(-1)} = ${ohm(v)}`, `${dig.join('')} × 10^${b.at(-1)} = ${ohm(v)}`, `${dig.join('')} × 10^${b.at(-1)} = ${ohm(v)}`]) };
}

// ---------- kabel ----------
export const WIRES = { wo: ["Oq-to'q sariq", 'White-orange', 'Бело-оранжевый', '#f07a13', 1], o: ["To'q sariq", 'Orange', 'Оранжевый', '#f07a13'], wg: ['Oq-yashil', 'White-green', 'Бело-зелёный', '#1f9a45', 1], b: ["Ko'k", 'Blue', 'Синий', '#2257c9'], wb: ["Oq-ko'k", 'White-blue', 'Бело-синий', '#2257c9', 1], g: ['Yashil', 'Green', 'Зелёный', '#1f9a45'], wn: ['Oq-jigarrang', 'White-brown', 'Бело-коричневый', '#7b3f14', 1], n: ['Jigarrang', 'Brown', 'Коричневый', '#7b3f14'] };
export const T568B = ['wo', 'o', 'wg', 'b', 'wb', 'g', 'wn', 'n'], T568A = ['wg', 'g', 'wo', 'b', 'wb', 'o', 'wn', 'n'];

// ---------- juftini top ----------
export const PAIRS = {
  1: [['HTTP', '80'], ['HTTPS', '443'], ['SSH', '22'], ['Telnet', '23'], ['FTP', '21'], ['DNS', '53'], ['DHCP', '67 / 68'], ['SMTP', '25'], ['POP3', '110'], ['IMAP', '143'], ['TFTP', '69'], ['SNMP', '161'], ['NTP', '123'], ['RDP', '3389'], ['Syslog', '514']].map(p => p.map(x => [x, x, x])),
  2: [[['Kommutator (switch)', 'Switch', 'Коммутатор'], ['2-qatlam: kanal', 'Layer 2: data link', 'Уровень 2: канальный']], [['Router', 'Router', 'Роутер'], ['3-qatlam: tarmoq', 'Layer 3: network', 'Уровень 3: сетевой']], [['TCP va UDP', 'TCP and UDP', 'TCP и UDP'], ['4-qatlam: transport', 'Layer 4: transport', 'Уровень 4: транспортный']], [['Hub va kabel', 'Hub and cable', 'Хаб и кабель'], ['1-qatlam: fizik', 'Layer 1: physical', 'Уровень 1: физический']],
    [['Brauzer (HTTP)', 'Browser (HTTP)', 'Браузер (HTTP)'], ['7-qatlam: amaliy', 'Layer 7: application', 'Уровень 7: прикладной']], [['Shifrlash va format', 'Encryption and format', 'Шифрование и формат'], ['6-qatlam: taqdimot', 'Layer 6: presentation', 'Уровень 6: представления']], [['MAC manzil', 'MAC address', 'MAC-адрес'], ['48 bit, zavodda yoziladi', '48 bits, set at the factory', '48 бит, задан на заводе']], [['IPv4 manzil', 'IPv4 address', 'IPv4-адрес'], ['32 bit', '32 bits', '32 бита']], [['IPv6 manzil', 'IPv6 address', 'IPv6-адрес'], ['128 bit', '128 bits', '128 бит']],
    [['ARP', 'ARP', 'ARP'], ['IP orqali MAC ni topadi', 'Finds a MAC by its IP', 'Находит MAC по IP']], [['DNS', 'DNS', 'DNS'], ['Nomni IP ga aylantiradi', 'Turns a name into an IP', 'Превращает имя в IP']], [['DHCP', 'DHCP', 'DHCP'], ['Manzilni avtomatik beradi', 'Hands out addresses', 'Выдаёт адреса']], [['ICMP', 'ICMP', 'ICMP'], ['ping shu orqali ishlaydi', 'Used by ping', 'Через него работает ping']], [['VLAN', 'VLAN', 'VLAN'], ["Bitta switchni bo'laklarga ajratadi", 'Splits one switch into parts', 'Делит один коммутатор']]],
  3: [['enable', ["Imtiyozli rejimga o'tish", 'Enter privileged mode', 'Вход в привилегированный режим']], ['configure terminal', ['Sozlash rejimiga kirish', 'Enter configuration mode', 'Вход в режим настройки']], ['no shutdown', ['Portni yoqish', 'Turn the port on', 'Включить порт']], ['show ip route', ["Marshrut jadvalini ko'rish", 'Show the routing table', 'Показать таблицу маршрутов']], ['show vlan brief', ["VLAN ro'yxatini ko'rish", 'List the VLANs', 'Список VLAN']], ['switchport mode trunk', ['Portdan barcha VLAN larni o\'tkazish', 'Carry all VLANs on the port', 'Пропустить все VLAN через порт']], ['switchport access vlan 10', ["Portni 10-VLAN ga qo'shish", 'Put the port in VLAN 10', 'Отнести порт к VLAN 10']],
    ['copy running-config startup-config', ['Sozlamalarni saqlash', 'Save the settings', 'Сохранить настройки']], ['show mac address-table', ["Switchning MAC jadvalini ko'rish", 'Show the switch MAC table', 'Таблица MAC-адресов']], ['ip route 0.0.0.0 0.0.0.0', ['Standart marshrut qo\'shish', 'Add a default route', 'Маршрут по умолчанию']], ['hostname R1', ["Qurilmaga nom berish", 'Name the device', 'Задать имя устройства']], ['encapsulation dot1Q 10', ["Subinterfeysni 10-VLAN ga bog'lash", 'Tie the subinterface to VLAN 10', 'Привязать подынтерфейс к VLAN 10']], ['traceroute', ["Paket yo'lini ko'rsatish", 'Show the path of a packet', 'Показать путь пакета']], ['show ip interface brief', ["Portlar va IP larni qisqa ko'rish", 'Short list of ports and IPs', 'Кратко: порты и IP']]].map(([a, b]) => [[a, a, a], b]),
};

// ---------- paket yo'li: eng uzun mos prefiks (longest prefix match) ----------
// n: [x, y] joylashuv; lan — routerga ulangan tarmoq; rt: [prefiks, keyingi router yoki 'LAN' / 'NET']
export const NETS = {
  1: { n: { R1: [14, 50], R2: [50, 50], R3: [86, 50] }, e: [['R1', 'R2'], ['R2', 'R3']], lan: { R1: '192.168.1.0/24', R2: '192.168.2.0/24', R3: '192.168.3.0/24' },
    rt: { R1: [['192.168.1.0/24', 'LAN'], ['192.168.2.0/24', 'R2'], ['192.168.3.0/24', 'R2']], R2: [['192.168.1.0/24', 'R1'], ['192.168.2.0/24', 'LAN'], ['192.168.3.0/24', 'R3']], R3: [['192.168.1.0/24', 'R2'], ['192.168.2.0/24', 'R2'], ['192.168.3.0/24', 'LAN']] },
    p: [['R1', '192.168.3.25'], ['R3', '192.168.1.40'], ['R1', '192.168.2.7'], ['R3', '192.168.2.99']] },
  2: { n: { R1: [12, 50], R2: [46, 20], R3: [46, 80], R4: [84, 50] }, e: [['R1', 'R2'], ['R1', 'R3'], ['R2', 'R4'], ['R3', 'R4'], ['R2', 'R3']], lan: { R1: '192.168.1.0/24', R2: '10.1.0.0/16', R3: '10.1.5.0/24', R4: 'Internet' },
    rt: { R1: [['0.0.0.0/0', 'R2'], ['10.1.0.0/16', 'R2'], ['10.1.5.0/24', 'R3'], ['192.168.1.0/24', 'LAN']], R2: [['0.0.0.0/0', 'R4'], ['10.1.0.0/16', 'LAN'], ['10.1.5.0/24', 'R3'], ['192.168.1.0/24', 'R1']], R3: [['0.0.0.0/0', 'R4'], ['10.1.0.0/16', 'R2'], ['10.1.5.0/24', 'LAN'], ['192.168.1.0/24', 'R1']], R4: [['0.0.0.0/0', 'NET'], ['10.1.0.0/16', 'R2'], ['10.1.5.0/24', 'R3'], ['192.168.1.0/24', 'R3']] },
    p: [['R1', '10.1.5.20'], ['R1', '8.8.8.8'], ['R4', '10.1.77.3'], ['R4', '192.168.1.15'], ['R3', '10.1.200.9']] },
  3: { n: { R1: [10, 50], R2: [36, 18], R3: [36, 82], R4: [64, 18], R5: [64, 82], R6: [90, 50] }, e: [['R1', 'R2'], ['R1', 'R3'], ['R2', 'R4'], ['R3', 'R5'], ['R4', 'R6'], ['R5', 'R6'], ['R4', 'R5'], ['R2', 'R3']], lan: { R1: '172.16.0.0/20', R2: '10.20.0.0/16', R3: '10.20.64.0/18', R4: '10.20.96.0/20', R5: '172.16.16.0/20', R6: 'Internet' },
    rt: {
      R1: [['0.0.0.0/0', 'R3'], ['10.0.0.0/8', 'R2'], ['10.20.64.0/18', 'R3'], ['10.20.96.0/20', 'R2'], ['172.16.0.0/16', 'R3'], ['172.16.0.0/20', 'LAN']],
      R2: [['0.0.0.0/0', 'R4'], ['10.20.0.0/16', 'LAN'], ['10.20.64.0/18', 'R3'], ['10.20.96.0/20', 'R4'], ['172.16.0.0/20', 'R1'], ['172.16.0.0/16', 'R3']],
      R3: [['0.0.0.0/0', 'R5'], ['10.20.0.0/16', 'R2'], ['10.20.64.0/18', 'LAN'], ['10.20.96.0/20', 'R5'], ['172.16.0.0/20', 'R1'], ['172.16.16.0/20', 'R5']],
      R4: [['0.0.0.0/0', 'R6'], ['10.20.0.0/16', 'R2'], ['10.20.64.0/18', 'R5'], ['10.20.96.0/20', 'LAN'], ['172.16.0.0/20', 'R2'], ['172.16.16.0/20', 'R5']],
      R5: [['0.0.0.0/0', 'R6'], ['10.20.0.0/16', 'R4'], ['10.20.64.0/18', 'R3'], ['10.20.96.0/20', 'R4'], ['172.16.0.0/20', 'R3'], ['172.16.16.0/20', 'LAN']],
      R6: [['0.0.0.0/0', 'NET'], ['10.0.0.0/8', 'R4'], ['10.20.64.0/18', 'R5'], ['172.16.0.0/16', 'R5']] },
    p: [['R1', '10.20.100.8'], ['R1', '172.16.20.5'], ['R6', '10.20.70.1'], ['R6', '172.16.3.9'], ['R5', '10.20.130.40'], ['R1', '1.1.1.1']] },
};
export const inNet = (ip, pre) => { const [n, p] = pre.split('/'); return netOf(toN(ip), +p) === toN(n); };
export const bestRoute = (rt, ip) => rt.map((r, i) => [i, +r[0].split('/')[1], inNet(ip, r[0])]).filter(x => x[2]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? -1;

