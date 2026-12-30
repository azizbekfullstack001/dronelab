import { addRaw, addRx } from '../common/i18n.js';
export { LANGS, LANG, t, setLang, initI18n } from '../common/i18n.js';
// Interfeys tili (tarmoq laboratoriyasi lug'ati; dvigatel — js/common/i18n.js): o'zbek (asl), ingliz, rus. Matnlar kod ichida o'zbekcha yozilgan —
// bu modul DOM dagi matn va title/placeholder larni lug'at bo'yicha almashtiradi (asl nusxa eslab qolinadi).
// Lug'at qatori: uz | en | ru. uz bo'sh bo'lsa — bu inglizcha (Packet Tracer) atama, faqat ruschaga o'giriladi.
const RAW = `
Dial-up: kompyuter (Modem0) va router (WIC-1AM) shu portlarga telefon kabeli bilan ulanadi, kompyuter qarshi portning raqamini teradi.|Dial-up: the PC (Modem0) and the router (WIC-1AM) connect to these ports with phone cables; the PC dials the other port's number.|Dial-up: ПК (Modem0) и маршрутизатор (WIC-1AM) подключаются к этим портам телефонным кабелем; ПК набирает номер другого порта.
Modem kartasi yo'q: Physical → PT-HOST-NM-1AM|No modem card: Physical → PT-HOST-NM-1AM|Нет модемной карты: Physical → PT-HOST-NM-1AM
Routerda: crypto isakmp client configuration group, ip local pool va dinamik crypto map (Qo'llanma bo'limida misol bor).|On the router: crypto isakmp client configuration group, ip local pool and a dynamic crypto map (see the example in Guide).|На маршрутизаторе: crypto isakmp client configuration group, ip local pool и динамический crypto map (пример в разделе «Инструкция»).
Boshqalarga ko'rinish|Visible to others|Видимость для других
Yaqin qurilmalar|Nearby devices|Ближайшие устройства
Juftlangan|Paired|Сопряжено
Topildi|Found|Найдено
Juftlash|Pair|Сопрячь
Uzish|Unpair|Отключить
Faylni yuborish|Send file|Отправить файл
Yuborilmadi|Not sent|Не отправлено
Qayta qidirish|Search again|Искать снова
Yaqinda Bluetooth yoqilgan qurilma yo'q|No nearby device has Bluetooth on|Рядом нет устройств с включённым Bluetooth
Ikkala qurilmada ham Bluetooth yoqilgan va ular ish maydonida yaqin turgan bo'lishi kerak.|Both devices need Bluetooth on and must stand close together in the workspace.|На обоих устройствах должен быть включён Bluetooth, и они должны стоять рядом на рабочем поле.
Endi hamma trafik shifrlanib, shu server orqali o'tadi.|All traffic now goes encrypted through this server.|Теперь весь трафик идёт через этот сервер в зашифрованном виде.
Ulanmoqda…|Connecting…|Подключение…
Terilmoqda…|Dialing…|Набор номера…
Server IP manzili noto'g'ri|The server IP address is wrong|Неверный IP-адрес сервера
Guruh nomi va loginni kiriting|Enter the group name and user name|Введите имя группы и логин
Loginni kiriting|Enter the user name|Введите логин
Telefon raqamini kiriting|Enter a phone number|Введите номер телефона
Guruh nomi yoki kaliti noto'g'ri|Wrong group name or key|Неверное имя или ключ группы
Serverda manzil hovuzi (ip local pool) sozlanmagan|The server has no address pool (ip local pool)|На сервере не настроен пул адресов (ip local pool)
Serverda ISAKMP siyosati yo'q|The server has no ISAKMP policy|На сервере нет политики ISAKMP
Serverda transform-set yo'q|The server has no transform-set|На сервере нет transform-set
Serverga yo'l yo'q|No route to the server|Нет маршрута к серверу
Server javob bermadi|The server did not answer|Сервер не ответил
PPPoE server javob bermadi|The PPPoE server did not answer|PPPoE-сервер не ответил
Serverda manzil hovuzi yo'q (ip local pool)|The server has no address pool (ip local pool)|На сервере нет пула адресов (ip local pool)
Serverda Virtual-Template IP manzili yo'q|The server's Virtual-Template has no IP address|У Virtual-Template на сервере нет IP-адреса
Kabel ulanmagan|The cable is not connected|Кабель не подключён
Provayder routerida: vpdn enable, vpdn-group, interface virtual-template, pppoe enable.|On the provider's router: vpdn enable, vpdn-group, interface virtual-template, pppoe enable.|На маршрутизаторе провайдера: vpdn enable, vpdn-group, interface virtual-template, pppoe enable.
Raqamlar Cloud-PT da: Config → Telephony. Routerda WIC-1AM moduli bo'lsin.|The numbers are in Cloud-PT: Config → Telephony. The router needs a WIC-1AM module.|Номера в Cloud-PT: Config → Telephony. В маршрутизаторе нужен модуль WIC-1AM.
Telefon liniyasi yo'q: Modem0 ni Cloud-PT ning Modem portiga ulang|No carrier: connect Modem0 to a Modem port of Cloud-PT|Нет линии: подключите Modem0 к порту Modem облака Cloud-PT
Bunday raqam topilmadi: bulutda Config → Telephony|Number not found: in the cloud see Config → Telephony|Номер не найден: в облаке Config → Telephony
Javob yo'q: qarshi tomonda modem yoqilmagan|No answer: the other modem is off|Нет ответа: модем на другой стороне выключен
Liniya band|The line is busy|Линия занята
Firewall (IPv6, kiruvchi)|Firewall (IPv6, inbound)|Firewall (IPv6, входящий)
IPv6 manzil noto'g'ri|Wrong IPv6 address|Неверный IPv6-адрес
Prefiks 1–128 oralig'ida bo'lsin|The prefix must be 1–128|Префикс должен быть от 1 до 128
Link-local manzil FE80 bilan boshlanadi|A link-local address starts with FE80|Link-local адрес начинается с FE80
Routerdan javob kutilmoqda: ipv6 unicast-routing va interfeysda IPv6 manzil bo'lsin.|Waiting for the router: it needs ipv6 unicast-routing and an IPv6 address on the interface.|Ожидание маршрутизатора: нужны ipv6 unicast-routing и IPv6-адрес на интерфейсе.
IPv6 manzil|IPv6 address|IPv6-адрес
Prefiks|Prefix|Префикс
Hali manzil berilmagan|No addresses leased yet|Адреса ещё не выданы
Namuna: 2001:db8:1::/64|Example: 2001:db8:1::/64|Пример: 2001:db8:1::/64
Routerda: ipv6 nd managed-config-flag; boshqa tarmoqdan: ipv6 dhcp relay destination SERVER_IPv6|On the router: ipv6 nd managed-config-flag; from another network: ipv6 dhcp relay destination SERVER_IPv6|На маршрутизаторе: ipv6 nd managed-config-flag; из другой сети: ipv6 dhcp relay destination SERVER_IPv6
Hali ma'lumot yo'q|No data yet|Данных ещё нет
Xizmatni yoqing|Turn the service on|Включите сервис
Interfeys|Interface|Интерфейс
Paket|Packets|Пакеты
Bayt|Bytes|Байты
Serial.println() chiqargan matn shu yerda ko'rinadi.|Text printed by Serial.println() appears here.|Здесь виден текст, выведенный Serial.println().
Hajmi (bayt)|Size (bytes)|Размер (байт)
Automatic (SLAAC)|Automatic (SLAAC)|Автоматически (SLAAC)
Gigabit optik SFP modul (1000BASE-LX): uplink portni optik (fiber) qiladi.|Gigabit fiber SFP (1000BASE-LX): turns an uplink port into a fiber port.|Гигабитный оптический SFP (1000BASE-LX): делает uplink-порт оптическим.
Gigabit mis SFP modul (1000BASE-T): uplink portni mis (RJ45) qiladi.|Gigabit copper SFP (1000BASE-T): turns an uplink port into a copper RJ45 port.|Гигабитный медный SFP (1000BASE-T): делает uplink-порт медным (RJ45).
Bo'sh slot qolmadi: avval bitta modulni olib tashlang|No free slot: remove a module first|Нет свободного слота: сначала удалите модуль
Bo'sh SFP uyasi yo'q|No free SFP cage|Нет свободного слота SFP
Bu moduldan faqat bitta o'rnatiladi|Only one module of this kind can be installed|Можно установить только один такой модуль
4 portli Ethernet switch moduli: routerda VLAN, trunk va interface vlan.|4-port Ethernet switch module: VLANs, trunk and interface vlan on a router.|Модуль коммутатора на 4 порта Ethernet: VLAN, trunk и interface vlan на маршрутизаторе.
8 ta asinxron port — konsol-server: Octal kabel bilan qurilmalarning Console portiga ulanadi (telnet IP 2002…).|8 async ports — a console server: connect them to Console ports with Octal cables (telnet IP 2002…).|8 асинхронных портов — консольный сервер: подключаются к портам Console кабелем Octal (telnet IP 2002…).
Analog modem (Modem0/x/0) — telefon liniyasi orqali Dial-up qabul qilish.|Analog modem (Modem0/x/0) — answers dial-up calls over a phone line.|Аналоговый модем (Modem0/x/0) — приём Dial-up по телефонной линии.
Ichki simsiz access point moduli (Dot11Radio0/x/0): dot11 ssid, ssid, no shutdown.|Built-in wireless access point module (Dot11Radio0/x/0): dot11 ssid, ssid, no shutdown.|Встроенный модуль точки доступа (Dot11Radio0/x/0): dot11 ssid, ssid, no shutdown.
Kabellar|Cables|Кабели
Kabel tayyorlash|Make a cable|Изготовить кабель
PC0 kommutatorga to'g'ri kabel bilan ulangan|PC0 is connected to the switch with a straight-through cable|PC0 подключён к коммутатору прямым кабелем
PC1 kommutatorga to'g'ri kabel bilan ulangan|PC1 is connected to the switch with a straight-through cable|PC1 подключён к коммутатору прямым кабелем
PC0 dan PC1 ga ping muvaffaqiyatli|Ping from PC0 to PC1 succeeds|Ping с PC0 на PC1 успешен
PC0 dan PC1 ga ping|Ping from PC0 to PC1|Ping с PC0 на PC1
PC0 ↔ Router0 Gig0/0 (kesishgan kabel)|PC0 ↔ Router0 Gig0/0 (crossover cable)|PC0 ↔ Router0 Gig0/0 (кроссовер)
PC1 ↔ Router0 Gig0/1 (kesishgan kabel)|PC1 ↔ Router0 Gig0/1 (crossover cable)|PC1 ↔ Router0 Gig0/1 (кроссовер)
Gig0/0: 192.168.1.1/24 va yoqilgan|Gig0/0: 192.168.1.1/24 and up|Gig0/0: 192.168.1.1/24 и включён
Gig0/1: 192.168.2.1/24 va yoqilgan|Gig0/1: 192.168.2.1/24 and up|Gig0/1: 192.168.2.1/24 и включён
VLAN 10 nomi ADMIN|VLAN 10 is named ADMIN|VLAN 10 называется ADMIN
VLAN 20 nomi TALABA|VLAN 20 is named TALABA|VLAN 20 называется TALABA
PC0 → PC1 ping (VLAN 10 ichida)|PC0 → PC1 ping (inside VLAN 10)|PC0 → PC1 ping (внутри VLAN 10)
PC2 → PC3 ping (VLAN 20 ichida)|PC2 → PC3 ping (inside VLAN 20)|PC2 → PC3 ping (внутри VLAN 20)
Fa0/1 da port-security yoqilgan|Port security is on at Fa0/1|На Fa0/1 включён port-security
Fa0/1 ga PC0 ning MAC manzili biriktirilgan|The MAC address of PC0 is bound to Fa0/1|К Fa0/1 привязан MAC-адрес PC0
Fa0/2 PC1 ning MAC manzilini eslab qoldi (sticky)|Fa0/2 learned the MAC address of PC1 (sticky)|Fa0/2 запомнил MAC-адрес PC1 (sticky)
Konfiguratsiya saqlangan (startup-config)|Configuration saved (startup-config)|Конфигурация сохранена (startup-config)
Router0 Gig0/0 yoqilgan|Router0 Gig0/0 is up|Router0 Gig0/0 включён
PC0 → PC2 ping (VLANlar orasida)|PC0 → PC2 ping (between VLANs)|PC0 → PC2 ping (между VLAN)
192.168.1.1–10 band qilingan|192.168.1.1–10 excluded|192.168.1.1–10 исключены
DHCP pool: tarmoq va default-router|DHCP pool: network and default-router|DHCP pool: сеть и default-router
Barcha PC lar DHCP orqali manzil oldi|All PCs got an address from DHCP|Все ПК получили адрес по DHCP
R1 interfeyslari sozlangan va yoqilgan|R1 interfaces are configured and up|Интерфейсы R1 настроены и включены
R2 interfeyslari sozlangan va yoqilgan|R2 interfaces are configured and up|Интерфейсы R2 настроены и включены
R1: 192.168.2.0/24 ga statik marshrut|R1: static route to 192.168.2.0/24|R1: статический маршрут в 192.168.2.0/24
R2: 192.168.1.0/24 ga statik marshrut|R2: static route to 192.168.1.0/24|R2: статический маршрут в 192.168.1.0/24
PC0 RS 232 ↔ Router0 Console (konsol kabeli)|PC0 RS 232 ↔ Router0 Console (console cable)|PC0 RS 232 ↔ Router0 Console (консольный кабель)
banner motd yozilgan|banner motd is set|banner motd задан
To'g'ri kabel tayyorlandi (tester: 1→1 … 8→8)|Straight-through cable made (tester: 1→1 … 8→8)|Прямой кабель изготовлен (тестер: 1→1 … 8→8)
Kesishgan kabel tayyorlandi (tester: 1→3, 2→6)|Crossover cable made (tester: 1→3, 2→6)|Кроссовер изготовлен (тестер: 1→3, 2→6)
PC0 ↔ Switch0 to'g'ri kabel bilan ulangan|PC0 ↔ Switch0 connected with a straight-through cable|PC0 ↔ Switch0 соединены прямым кабелем
Switch0 ↔ Switch1 kesishgan kabel bilan ulangan|Switch0 ↔ Switch1 connected with a crossover cable|Switch0 ↔ Switch1 соединены кроссовером
DNS yozuvi www.tatu.uz → 192.168.1.100|DNS record www.tatu.uz → 192.168.1.100|DNS-запись www.tatu.uz → 192.168.1.100
PC0: IP va DNS server|PC0: IP and DNS server|PC0: IP и DNS-сервер
Brauzerda www.tatu.uz ochildi|www.tatu.uz opened in the browser|Сайт www.tatu.uz открылся в браузере
LAN: 2 ta kompyuter va kommutator|LAN: two PCs and a switch|LAN: два компьютера и коммутатор
Ikki kompyuterni kommutator orqali bitta lokal tarmoqqa ulang va ping bilan tekshiring.|Connect two PCs to one local network through a switch and check with ping.|Соедините два компьютера в одну локальную сеть через коммутатор и проверьте командой ping.
Pastdagi|In the|В разделе
bo'limidan|section below, choose the|внизу выберите
kabelni tanlang.|cable.|кабель.
to'g'ri (straight-through)|straight-through|прямой (straight-through)
kesishgan (crossover)|crossover|кроссовер (crossover)
kabel.|cable.|кабель.
bilan tekshiring.|to check.|— для проверки.
PC0 → Switch0 (masalan Fa0/1) va PC1 → Switch0 (Fa0/2) ni ulang. Port chiroqlari avval sariq, so'ng yashil bo'ladi.|Connect PC0 → Switch0 (e.g. Fa0/1) and PC1 → Switch0 (Fa0/2). The port lights turn amber, then green.|Соедините PC0 → Switch0 (например Fa0/1) и PC1 → Switch0 (Fa0/2). Индикаторы портов станут жёлтыми, затем зелёными.
PC0 ni bosing →|Click PC0 →|Нажмите PC0 →
, maska|, mask|, маска
, shlyuz (gateway)|, gateway|, шлюз (gateway)
, shlyuz|, gateway|, шлюз
PC0 dan|From PC0:|С PC0:
. PC0 dan|. From PC0:|. С PC0:
Router: ikki tarmoqni bog'lash|Router: connect two networks|Маршрутизатор: соединение двух сетей
Ikki xil tarmoqdagi kompyuterlarni router orqali bog'lang. Kompyuter routerga to'g'ridan-to'g'ri ulanganda qaysi kabel kerakligini o'ylang!|Connect PCs in two different networks through a router. Think about which cable a PC needs when it is connected directly to a router.|Соедините компьютеры из двух разных сетей через маршрутизатор. Подумайте, какой кабель нужен, если ПК подключён к маршрутизатору напрямую.
. Bir xil turdagi qurilmalar (PC va router) —|. Devices of the same type (PC and router) need a|. Для устройств одного типа (ПК и маршрутизатор) нужен
VLAN: tarmoqni bo'laklarga ajratish|VLAN: divide the network|VLAN: разделение сети
Bitta kommutatorda ikki virtual tarmoq yarating: ADMIN (VLAN 10) va TALABA (VLAN 20). Bir VLAN ichida ping o'tishi, VLANlar orasida o'tmasligi kerak.|Create two virtual networks on one switch: ADMIN (VLAN 10) and TALABA (VLAN 20). Ping must work inside a VLAN and fail between VLANs.|Создайте на одном коммутаторе две виртуальные сети: ADMIN (VLAN 10) и TALABA (VLAN 20). Внутри VLAN ping должен проходить, между VLAN — нет.
) ga ping. PC0 → PC2 ga ping o'tmasligini ham ko'ring.|). Also see that ping from PC0 to PC2 fails.|). Убедитесь также, что ping с PC0 на PC2 не проходит.
Port-security: har portga o'z kompyuteri|Port security: one PC per port|Port-security: у каждого порта свой компьютер
Switch portlariga kompyuterlarning MAC manzillarini biriktiring: begona kompyuter ulansa port o'zi bloklansin.|Bind the PCs' MAC addresses to the switch ports: if a foreign PC is connected, the port must block itself.|Привяжите MAC-адреса компьютеров к портам коммутатора: при подключении чужого ПК порт должен заблокироваться.
— Physical Address (MAC) ni yozib oling.|— write down the Physical Address (MAC).|— запишите Physical Address (MAC).
(busiz port-security yoqilmaydi),|(port security cannot be enabled without it),|(без этого port-security не включится),
— PC0 ning MAC manzili,|— the MAC address of PC0,|— MAC-адрес PC0,
Fa0/2 da MAC ni switchning o'zi eslab qolsin:|On Fa0/2 let the switch learn the MAC itself:|На Fa0/2 пусть коммутатор сам запомнит MAC:
. So'ng PC0 dan PC1 ga ping yuboring.|. Then ping PC1 from PC0.|. Затем отправьте ping с PC0 на PC1.
Tekshirish:|Check:|Проверка:
. Saqlash:|. Save:|. Сохранение:
PC2 (begona) ni Fa0/1 ga ulab ping yuboring — port err-disabled bo'ladi. Tiklash:|Connect PC2 (foreign) to Fa0/1 and ping — the port becomes err-disabled. Recover it with:|Подключите PC2 (чужой) к Fa0/1 и отправьте ping — порт перейдёт в err-disabled. Восстановление:
VLANlararo marshrutlash (router-on-a-stick)|Inter-VLAN routing (router-on-a-stick)|Маршрутизация между VLAN (router-on-a-stick)
VLAN 10 va VLAN 20 o'rtasida aloqa o'rnating: kommutator–router kanali trunk bo'ladi, routerda har VLAN uchun subinterfeys yaratiladi.|Connect VLAN 10 and VLAN 20: the switch–router link is a trunk, and the router has a subinterface for each VLAN.|Свяжите VLAN 10 и VLAN 20: канал коммутатор–маршрутизатор работает как trunk, на маршрутизаторе создаётся субинтерфейс для каждой VLAN.
(PC2). Simulyatsiya rejimida paketdagi VLAN tegini kuzating.|(PC2). Watch the VLAN tag of the packet in Simulation mode.|(PC2). В режиме симуляции посмотрите на тег VLAN в пакете.
DHCP: manzillarni avtomatik tarqatish|DHCP: automatic addressing|DHCP: автоматическая выдача адресов
Routerni DHCP server qilib sozlang: kompyuterlar IP manzil, maska, shlyuz va DNS ni o'zi olsin.|Configure the router as a DHCP server so that PCs get their IP, mask, gateway and DNS by themselves.|Настройте маршрутизатор как DHCP-сервер, чтобы компьютеры сами получали IP, маску, шлюз и DNS.
— bu manzillar serverlar uchun band.|— these addresses are reserved for servers.|— эти адреса зарезервированы для серверов.
Har bir PC → IP Configuration →|Each PC → IP Configuration →|Каждый ПК → IP Configuration →
. (yoki Command Prompt:|. (or Command Prompt:|. (или Command Prompt:
Statik marshrutlash: ikki router|Static routing: two routers|Статическая маршрутизация: два маршрутизатора
Ikki filial tarmog'ini ikkita router orqali bog'lang. Har bir router ikkinchi tarmoqqa yo'lni bilishi uchun statik marshrut yozing.|Connect two branch networks through two routers. Write static routes so that each router knows the way to the other network.|Соедините сети двух филиалов через два маршрутизатора. Пропишите статические маршруты, чтобы каждый знал путь к другой сети.
, ikkalasida|, on both|, на обоих
qatori paydo bo'ladi. PC0 dan|line appears. From PC0:|— появится такая строка. С PC0:
Konsol orqali routerni sozlash|Configure a router through the console|Настройка маршрутизатора через консоль
Yangi routerni konsol kabeli orqali kompyuterdan sozlang: nom, parol, ogohlantirish banneri va konfiguratsiyani saqlash.|Configure a new router from a PC over a console cable: name, password, warning banner and saving the configuration.|Настройте новый маршрутизатор с ПК через консольный кабель: имя, пароль, предупреждающий баннер и сохранение конфигурации.
Kabellar →|Cables →|Кабели →
(havorang): PC0|(light blue): PC0|(голубой): PC0
→ OK. Enter bosing.|→ OK. Press Enter.|→ OK. Нажмите Enter.
Kabel tayyorlash va fizik ulash|Making cables and physical connection|Изготовление кабеля и физическое подключение
UTP kabelning uchlariga RJ45 ni o'zingiz siqing: bitta to'g'ri (T568B–T568B) va bitta kesishgan (T568A–T568B) kabel tayyorlang, testerda tekshiring va «Fizik xona»da qurilmalarni ulang.|Crimp RJ45 connectors onto UTP cable yourself: make one straight-through (T568B–T568B) and one crossover (T568A–T568B) cable, test them and connect the devices in the Physical room.|Сами обожмите RJ45 на кабеле UTP: сделайте один прямой (T568B–T568B) и один кроссовер (T568A–T568B), проверьте тестером и подключите устройства в «Физической комнате».
Yuqoridagi|Use the|Кнопка
tugmasi: simlarni T568B tartibida tering (oq-to'q sariq, to'q sariq, oq-yashil, ko'k, oq-ko'k, yashil, oq-jigarrang, jigarrang), ikkala uchini ham.|button above: arrange the wires in T568B order (white-orange, orange, white-green, blue, white-blue, green, white-brown, brown) on both ends.|вверху: разложите жилы по T568B (бело-оранжевый, оранжевый, бело-зелёный, синий, бело-синий, зелёный, бело-коричневый, коричневый) на обоих концах.
Siqish va tekshirish|Crimp and test|Обжать и проверить
— testerda 1→1 … 8→8 yonishi kerak. «Kabelni olish».|— the tester must show 1→1 … 8→8. Then “Take the cable”.|— тестер должен показать 1→1 … 8→8. Затем «Взять кабель».
Ikkinchi kabel: bir uchi T568A, ikkinchisi T568B. Testerda 1→3, 2→6, 3→1, 6→2.|Second cable: T568A on one end, T568B on the other. Tester: 1→3, 2→6, 3→1, 6→2.|Второй кабель: один конец T568A, другой T568B. На тестере 1→3, 2→6, 3→1, 6→2.
Fizik xona|Physical room|Физическая комната
ga o'ting, Kabellar → «To'g'ri»: PC0 tarmoq kartasi (NIC) → Switch0 porti.|: go there, Cables → “Straight”: PC0 network card (NIC) → Switch0 port.|: перейдите туда, Кабели → «Прямой»: сетевая карта PC0 (NIC) → порт Switch0.
«Kesishgan» kabel: Switch0|“Crossover” cable: Switch0|Кабель «Кроссовер»: Switch0
. Patch-panel va port chiroqlarini kuzating.|. Watch the patch panel and the port lights.|. Следите за патч-панелью и индикаторами портов.
DNS va Web-server|DNS and web server|DNS и веб-сервер
Server0 ni veb va DNS server qilib sozlang, kompyuter brauzeridan sayt nomini yozib oching.|Configure Server0 as a web and DNS server, then open the site by name in a PC browser.|Настройте Server0 как веб- и DNS-сервер и откройте сайт по имени в браузере компьютера.
: yoqing,|: turn it on and add a|: включите и добавьте запись
yozuvini qo'shing.|record.|.
yoqilgan bo'lsin.|must be on.|должен быть включён.
Simulyatsiya rejimida DNS va HTTP paketlarini kuzating.|Watch the DNS and HTTP packets in Simulation mode.|Посмотрите пакеты DNS и HTTP в режиме симуляции.
, kompyuter ↔ router yoki switch ↔ switch —|, PC ↔ router or switch ↔ switch —|, компьютер ↔ маршрутизатор или коммутатор ↔ коммутатор —
Router portlari o'chiq turadi:|Router ports start shut down:|Порты маршрутизатора изначально выключены:
— yordam,|— help,|— справка,
— to'ldirish, ↑ — tarix.|— completion, ↑ — history.|— дополнение, ↑ — история.
xodimlar|staff|сотрудники
Terminal ulanmagan. Konsol kabeli bilan bu kompyuterning|The terminal is not connected. With a console cable, connect this PC's|Терминал не подключён. Консольным кабелем соедините порт
portini router yoki kommutatorning|port to the router's or switch's|этого компьютера с портом
portiga ulang.|port.|маршрутизатора или коммутатора.
Sozlamalar: 9600 bit/s, 8 data bit, paritet yo'q, 1 stop bit, oqim nazorati yo'q.|Settings: 9600 bit/s, 8 data bits, no parity, 1 stop bit, no flow control.|Параметры: 9600 бит/с, 8 бит данных, без чётности, 1 стоп-бит, без управления потоком.
Bu qurilmada simsiz karta yo'q. Physical bo'limida qurilmani o'chirib, WMP300N (PC) yoki WPC300N (Laptop) modulini o'rnating.|This device has no wireless card. In Physical, power it off and install the WMP300N (PC) or WPC300N (laptop) module.|В устройстве нет беспроводной карты. В разделе Physical выключите его и установите модуль WMP300N (ПК) или WPC300N (ноутбук).
— IP ni qo'lda kiritish —|— enter an IP by hand —|— ввести IP вручную —
soniyada (o'chirmaguningizcha)|seconds (until you turn it off)|секунд (пока не выключите)
DHCP option 150 (TFTP) yo'q|no DHCP option 150 (TFTP)|нет DHCP option 150 (TFTP)
Bu qurilmada RS 232 (konsol) porti yo'q.|This device has no RS 232 (console) port.|У этого устройства нет порта RS 232 (консоль).
Quvvat: yo'q — Physical bo'limida adapterni ulang yoki PoE switchga (3560/3650 PS) ulang|No power — connect the adapter in Physical or use a PoE switch (3560/3650 PS)|Нет питания — подключите адаптер в разделе Physical или PoE-коммутатор (3560/3650 PS)
Ulangan|Connected|Подключено
Qo'llanma|Guide|Инструкция
Ulanish|Connections|Подключение
Buyruqlar|Commands|Команды
Qadamlar|Steps|Шаги
CLI da bajarish|Run in CLI|Выполнить в CLI
Dasturga qo'yish|Put into program|Вставить в программу
Nusxa|Copy|Копировать
Routerda yoziladi|Typed on the router|Вводится на маршрутизаторе
Routerda yoziladi (HWIC-2T moduli bilan)|Typed on the router (with an HWIC-2T module)|Вводится на маршрутизаторе (с модулем HWIC-2T)
Switchda yoziladi|Typed on the switch|Вводится на коммутаторе
Kompyuterda: Command Prompt|On a PC: Command Prompt|На ПК: Command Prompt
Orqa tomon va modullar|Rear side and modules|Задняя сторона и модули
Simulyatordagi vaqtlar (Packet Tracer kabi soddalashtirilgan):|Simulator timers (simplified, as in Packet Tracer):|Таймеры симулятора (упрощены, как в Packet Tracer):
STP portni yoqish (sariq → yashil)|STP port start (amber → green)|Включение порта STP (жёлтый → зелёный)
ARP so'rovini kutish|ARP request timeout|Ожидание ARP-запроса
Ping javobini kutish|Ping reply timeout|Ожидание ответа ping
MAC jadval yozuvi|MAC table entry|Запись таблицы MAC
Meraki Server kutilmoqda|Waiting for the Meraki Server|Ожидание Meraki Server
Kontroller (WLC) qidirilmoqda|Looking for a controller (WLC)|Поиск контроллера (WLC)
WLC manzili|WLC address|Адрес WLC
avtomatik|automatic|автоматически
SSID lar|SSIDs|Сети SSID
Bu nuqta SSID larni Meraki Server dan oladi: Server → Services → MERAKI.|This AP gets its SSIDs from the Meraki Server: Server → Services → MERAKI.|Эта точка получает SSID с Meraki Server: Server → Services → MERAKI.
Yengil nuqta (LAP) o'zi SSID tarqatmaydi: uni WLC boshqaradi. DHCP dan IP olishi va WLC ga yetib borishi kerak.|A lightweight AP has no SSID of its own: a WLC controls it. It needs an IP from DHCP and a path to the WLC.|Лёгкая точка сама SSID не раздаёт: ею управляет WLC. Ей нужен IP от DHCP и доступ к WLC.
Mijozlar|Clients|Клиенты
Mijoz|Client|Клиент
Avval Management bo'limida IP manzil bering|First set an IP address in Management|Сначала задайте IP в разделе Management
LAP kutilmoqda…|Waiting for LAPs…|Ожидание LAP…
mijoz yo'q|no clients|нет клиентов
VLAN (0 — tegsiz)|VLAN (0 — untagged)|VLAN (0 — без тега)
LAP lar kontrollerni shu tarmoqda o'zi topadi; boshqa tarmoqda bo'lsa DHCP option 43 ga shu IP ni yozing.|LAPs find the controller on this network by themselves; on another network put this IP in DHCP option 43.|LAP находят контроллер в этой сети сами; в другой сети укажите этот IP в DHCP option 43.
Switchda WLC ulangan port trunk bo'lsin va shu VLAN lar ochiq bo'lsin.|The switch port of the WLC must be a trunk that allows these VLANs.|Порт коммутатора для WLC должен быть trunk и пропускать эти VLAN.
WLAN qo'shish|Add WLAN|Добавить WLAN
faqat management|management only|только management
Applications & Gaming (port yo'naltirish)|Applications & Gaming (port forwarding)|Applications & Gaming (проброс портов)
Tashqi port|External port|Внешний порт
Protokol|Protocol|Протокол
Ichki manzil|Inner address|Внутренний адрес
Filtr|Filter|Фильтр
Ro'yxatdagilarni taqiqlash|Block the listed devices|Запретить устройства из списка
Faqat ro'yxatdagilarga ruxsat|Allow only the listed devices|Разрешить только устройства из списка
Ethernet porti qaysi xizmatga tegishli ekanini tanlang, so'ng DSL yoki Cable bo'limida portlarni bog'lang.|Choose which service the Ethernet port belongs to, then link the ports in DSL or Cable.|Выберите, к какой услуге относится порт Ethernet, затем свяжите порты в DSL или Cable.
ulanish yo'q — Add ni bosing|no links — press Add|нет соединений — нажмите Add
Avval Serial portlarda DLCI yarating (kamida 2 ta).|First create DLCIs on the Serial ports (at least 2).|Сначала создайте DLCI на портах Serial (минимум 2).
Bu bulutda bunday port yo'q.|This cloud has no such port.|В этом облаке нет такого порта.
Bu bulut eski ishdan ochilgan: hamma portlarni o'zaro ulaydi. Haqiqiy sozlashga o'tish uchun:|This cloud comes from an older file and joins all ports. To switch to real configuration:|Это облако из старого файла: оно соединяет все порты. Чтобы перейти к настоящей настройке:
Sozlanadigan rejimga o'tish|Switch to configurable mode|Перейти в настраиваемый режим
Routerda: interface serial … → encapsulation frame-relay|On the router: interface serial … → encapsulation frame-relay|На маршрутизаторе: interface serial … → encapsulation frame-relay
Ping kutish vaqti — 2 s, ARP kutish — 2.5 s, DHCP so'rovi — 4 marta urinish.|Ping timeout 2 s, ARP timeout 2.5 s, DHCP request 4 tries.|Ожидание ping — 2 с, ARP — 2.5 с, DHCP — 4 попытки.
Get ni bosing|press Get|нажмите Get
Qiymat|Value|Значение
Yangi qiymat (Set)|New value (Set)|Новое значение (Set)
Routerda: snmp-server community public RO (o'qish), snmp-server community private RW (yozish)|On the router: snmp-server community public RO (read), snmp-server community private RW (write)|На маршрутизаторе: snmp-server community public RO (чтение), snmp-server community private RW (запись)
Firewall (IPv4, kiruvchi)|Firewall (IPv4, inbound)|Firewall (IPv4, входящий)
hammasi|any|любой
Amal|Action|Действие
Manba|Source|Источник
qoida yo'q: yoqilsa hamma kiruvchi ulanishlar to'siladi|no rules: when on, every inbound connection is blocked|правил нет: при включении блокируются все входящие соединения
Qoidalar yuqoridan pastga tekshiriladi, birinchi mos kelgani ishlaydi. Kompyuterning o'zi boshlagan ulanishlar javobiga ta'sir qilmaydi.|Rules are checked from top to bottom and the first match applies. Replies to connections started by this PC are not affected.|Правила проверяются сверху вниз, действует первое совпадение. Ответы на соединения, начатые этим ПК, не затрагиваются.
Sahifalar orasidagi havolalar brauzerda bosiladi: <a href="about.html">…</a>|Links between pages work in the browser: <a href="about.html">…</a>|Ссылки между страницами работают в браузере: <a href="about.html">…</a>
Yangi sahifa|New page|Новая страница
Xizmat|Service|Сервис
Nomi|Name|Имя
Nom|Name|Имя
Turi|Type|Тип
Manzil|Address|Адрес
Asosiy nom|Canonical name|Основное имя
Maska|Mask|Маска
Maks.|Max.|Макс.
Boshlang'ich IP|Start IP|Начальный IP
Pool qo'shish|Add pool|Добавить pool
Boshqa VLAN yoki filial uchun alohida pool yarating. Router interfeysida: ip helper-address shu serverning IP manzili.|Make a separate pool for another VLAN or branch. On the router interface: ip helper-address with this server's IP.|Создайте отдельный pool для другой VLAN или филиала. На интерфейсе маршрутизатора: ip helper-address с IP этого сервера.
Router yoki switchda: copy running-config tftp: · copy tftp: running-config · copy tftp: flash:|On a router or switch: copy running-config tftp: · copy tftp: running-config · copy tftp: flash:|На маршрутизаторе или коммутаторе: copy running-config tftp: · copy tftp: running-config · copy tftp: flash:
Fayl|File|Файл
Fayllar|Files|Файлы
Hajmi|Size|Размер
Foydalanuvchi|User|Пользователь
Parol|Password|Пароль
Ruxsat|Permissions|Права
Kompyuterda: ftp SERVER_IP, so'ng dir, put, get, delete, quit|On a PC: ftp SERVER_IP, then dir, put, get, delete, quit|На ПК: ftp SERVER_IP, затем dir, put, get, delete, quit
Jurnalni tozalash|Clear log|Очистить журнал
Vaqt|Time|Время
Qurilma|Device|Устройство
Xabar|Message|Сообщение
xabar yo'q|no messages|нет сообщений
Router yoki switchda: logging host SERVER_IP|On a router or switch: logging host SERVER_IP|На маршрутизаторе или коммутаторе: logging host SERVER_IP
Server vaqti|Server time|Время сервера
Autentifikatsiya|Authentication|Аутентификация
Routerda: ntp server SERVER_IP, tekshirish: show ntp status|On the router: ntp server SERVER_IP, check with show ntp status|На маршрутизаторе: ntp server SERVER_IP, проверка: show ntp status
Kalit|Key|Ключ
Natija|Result|Результат
So'rovlar jurnali|Request log|Журнал запросов
Routerda: aaa new-model · radius-server host SERVER_IP key KALIT · aaa authentication login default group radius local|On the router: aaa new-model · radius-server host SERVER_IP key KEY · aaa authentication login default group radius local|На маршрутизаторе: aaa new-model · radius-server host SERVER_IP key КЛЮЧ · aaa authentication login default group radius local
AP hali ulanmagan: Meraki AP kabel bilan ulansin va DHCP dan IP olsin|No AP yet: connect a Meraki AP by cable and give it an IP from DHCP|Точек ещё нет: подключите Meraki AP кабелем, IP — по DHCP
O'zgarish nuqtalarga bir necha soniyada yetib boradi.|Changes reach the APs within a few seconds.|Изменения дойдут до точек за несколько секунд.
CME: routerda telephony-service. Analog telefonni shu adapterning Phone portiga ulang.|CME: telephony-service on the router. Connect the analog phone to this adapter's Phone port.|CME: telephony-service на маршрутизаторе. Аналоговый телефон подключите к порту Phone этого адаптера.
Telefonni «Phone» kabeli bilan Home VoIP adapterining Phone portiga ulang.|Connect the phone with a Phone cable to the Phone port of a Home VoIP adapter.|Подключите телефон кабелем «Phone» к порту Phone адаптера Home VoIP.
Raqam|Number|Номер
ro'yxatdan o'tmagan|not registered|не зарегистрирован
kutilmoqda…|waiting…|ожидание…
Signal yo'q|No signal|Нет сигнала
O'chirilgan|Powered off|Выключен
Koaksial kabel bilan splitter yoki bulutning Coaxial portiga ulang.|Connect with a coaxial cable to a splitter or the cloud's Coaxial port.|Подключите коаксиальным кабелем к сплиттеру или порту Coaxial облака.
Kabel televideniye signali bulutdan (provayderdan) kelmoqda.|The cable TV signal comes from the cloud (provider).|Сигнал кабельного ТВ поступает из облака (провайдера).
yo'q — IoT Custom Cable bilan MCU ga ulang|none — connect to an MCU with an IoT Custom Cable|нет — подключите к MCU кабелем IoT Custom Cable
MCU dasturida: digitalWrite(pin, HIGH) yoki analogWrite(pin, 512)|In the MCU program: digitalWrite(pin, HIGH) or analogWrite(pin, 512)|В программе MCU: digitalWrite(pin, HIGH) или analogWrite(pin, 512)
MCU dasturida: digitalRead(pin) yoki analogRead(pin)|In the MCU program: digitalRead(pin) or analogRead(pin)|В программе MCU: digitalRead(pin) или analogRead(pin)
Komponent ulanmagan: Components → Thing, kabel: IoT Custom Cable|No component: Components → Thing, cable: IoT Custom Cable|Компонент не подключён: Components → Thing, кабель: IoT Custom Cable
Ovoz chiqaryapti|Sounding|Звучит
Jim|Silent|Тихо
Bosib turing|Press and hold|Нажмите и держите
bo'sh|empty|пусто
Yengil nuqta|Lightweight AP|Лёгкая точка
Physical|Physical|Физический
Config|Config|Конфигурация
Desktop|Desktop|Рабочий стол
Programming|Programming|Программирование
Services|Services|Службы
Attributes|Attributes|Атрибуты
CLI|CLI|CLI
GUI|GUI|GUI
File|File|Файл
Edit|Edit|Правка
Options|Options|Параметры
View|View|Вид
Tools|Tools|Инструменты
Extensions|Extensions|Расширения
Help|Help|Справка
Logical|Logical|Логический
Realtime|Realtime|Реальное время
Simulation|Simulation|Симуляция
Time:|Time:|Время:
PLAY CONTROLS:|PLAY CONTROLS:|УПРАВЛЕНИЕ:
PDU List|PDU List|Список PDU
☰ Event List|☰ Event List|☰ Список событий
New|New|Новый
Delete|Delete|Удалить
Network Devices|Network Devices|Сетевые устройства
End Devices|End Devices|Оконечные устройства
Components|Components|Компоненты
Connections|Connections|Соединения
Miscellaneous|Miscellaneous|Разное
Multiuser Connection|Multiuser Connection|Многопользовательское соединение
Routers|Routers|Маршрутизаторы
Switches|Switches|Коммутаторы
Hubs|Hubs|Концентраторы
Wireless Devices|Wireless Devices|Беспроводные устройства
Security|Security|Безопасность
WAN Emulation|WAN Emulation|Эмуляция WAN
Smart City|Smart City|Умный город
Industrial|Industrial|Промышленность
Power Grid|Power Grid|Энергосеть
(Select a Device to Drag and Drop to the Workspace)|(Select a Device to Drag and Drop to the Workspace)|(Выберите устройство и перетащите его в рабочую область)
Automatically Choose Connection Type|Automatically Choose Connection Type|Автоматический выбор типа соединения
Copper Straight-Through|Copper Straight-Through|Медный прямой
Copper Cross-Over|Copper Cross-Over|Медный перекрёстный
Fiber|Fiber|Оптоволокно
Coaxial|Coaxial|Коаксиальный
Physical Device View|Physical Device View|Физический вид устройства
Zoom In|Zoom In|Увеличить
Original Size|Original Size|Исходный размер
Zoom Out|Zoom Out|Уменьшить
MODULES|MODULES|МОДУЛИ
Name|Name|Имя
Value|Value|Значение
Refresh|Refresh|Обновить
Projects|Projects|Проекты
Run|Run|Запуск
Stop|Stop|Стоп
Global Settings|Global Settings|Общие параметры
Display Name|Display Name|Отображаемое имя
Hostname|Hostname|Имя хоста
Erase|Erase|Стереть
Save|Save|Сохранить
Startup Config|Startup Config|Начальная конфигурация
Running Config|Running Config|Текущая конфигурация
Settings|Settings|Параметры
Algorithm Settings|Algorithm Settings|Параметры алгоритмов
Routing|Routing|Маршрутизация
Static|Static|Статический
Switching|Switching|Коммутация
VLAN Database|VLAN Database|База VLAN
Interface|Interface|Интерфейс
Interfaces|Interfaces|Интерфейсы
Network|Network|Сеть
Add|Add|Добавить
Remove|Remove|Удалить
Network Address|Network Address|Адрес сети
Equivalent IOS Commands|Equivalent IOS Commands|Эквивалентные команды IOS
Port Status|Port Status|Состояние порта
Bandwidth|Bandwidth|Пропускная способность
Duplex|Duplex|Дуплекс
IP Configuration|IP Configuration|Настройка IP
Command Prompt|Command Prompt|Командная строка
Web Browser|Web Browser|Веб-браузер
Text Editor|Text Editor|Текстовый редактор
Terminal|Terminal|Терминал
Email|Email|Электронная почта
PC Wireless|PC Wireless|Беспроводная сеть ПК
Traffic Generator|Traffic Generator|Генератор трафика
Firewall|Firewall|Межсетевой экран
Link Information|Link Information|Сведения о канале
Connect|Connect|Подключить
Default Gateway|Default Gateway|Шлюз по умолчанию
Subnet Mask|Subnet Mask|Маска подсети
Gateway|Gateway|Шлюз
DNS Server|DNS Server|DNS-сервер
Domain Name|Domain Name|Доменное имя
Internet Setup|Internet Setup|Настройка Интернета
Internet Connection type|Internet Connection type|Тип подключения к Интернету
Automatic Configuration - DHCP|Automatic Configuration - DHCP|Автоматическая настройка — DHCP
Static IP|Static IP|Статический IP
Network Setup|Network Setup|Настройка сети
Start IP Address|Start IP Address|Начальный IP-адрес
Network Name (SSID)|Network Name (SSID)|Имя сети (SSID)
Security Mode|Security Mode|Режим безопасности
Passphrase|Passphrase|Парольная фраза
Channel|Channel|Канал
Authentication|Authentication|Аутентификация
PSK Pass Phrase|PSK Pass Phrase|Ключ PSK
Status|Status|Состояние
Answer|Answer|Ответить
Dial|Dial|Набрать
End Call|End Call|Завершить
Server Address|Server Address|Адрес сервера
User Name|User Name|Имя пользователя
Username|Username|Имя пользователя
Password|Password|Пароль
Sign In|Sign In|Войти
Sign Up|Sign Up|Регистрация
Sign Out|Sign Out|Выйти
Home / Devices|Home / Devices|Дом / Устройства
Conditions|Conditions|Условия
None|None|Нет
Remote Server|Remote Server|Удалённый сервер
IoT Server Login|IoT Server Login|Вход на IoT-сервер
Routing Table|Routing Table|Таблица маршрутизации
ARP Table|ARP Table|Таблица ARP
MAC Table|MAC Table|Таблица MAC
Fire|Fire|Отправить
Inspect|Inspect|Проверка
Fizik|Physical|Физический
Konfiguratsiya|Config|Конфигурация
Xizmatlar|Services|Службы
Yopish|Close|Закрыть
Yangi|New|Создать
Ochish (brauzer xotirasi)|Open (browser storage)|Открыть (память браузера)
Saqlash|Save|Сохранить
Zaxira nusxalardan tiklash…|Restore from backups…|Восстановить из резервных копий…
Faylga eksport (.json)|Export to file (.json)|Экспорт в файл (.json)
Ortga|Back|Назад
OXU 3D xonaga qaytish|Back to the OXU 3D room|Вернуться в 3D-аудиторию OXU
Oldingi sahifaga qaytish|Back to the previous page|Вернуться на предыдущую страницу
Loyihani saqlaysizmi?|Save the project?|Сохранить проект?
Chiqishdan oldin loyihangizni saqlab qo'ying: brauzer xotirasiga yoki kompyuteringizga fayl sifatida.|Save your project before leaving: to browser storage or as a file on your computer.|Перед выходом сохраните проект: в памяти браузера или файлом на компьютере.
Kompyuterga saqlash (Ctrl+Shift+S)|Save to computer (Ctrl+Shift+S)|Сохранить на компьютер (Ctrl+Shift+S)
Kompyuterdan ochish|Open from computer|Открыть с компьютера
Saqlash va chiqish|Save and leave|Сохранить и выйти
Kompyuterga saqlash va chiqish|Save to computer and leave|Сохранить на компьютер и выйти
Saqlamasdan chiqish|Leave without saving|Выйти без сохранения
Bekor qilish|Cancel|Отмена
Kompyuterga saqlash…|Save to computer…|Сохранить на компьютер…
Kompyuterdan ochish…|Open from computer…|Открыть с компьютера…
Fayldan ochish…|Open from file…|Открыть из файла…
Bosh sahifa|Home page|Главная страница
Kesish|Cut|Вырезать
Nusxa olish|Copy|Копировать
Joylash|Paste|Вставить
Dublikat|Duplicate|Дублировать
⧉ Dublikat|⧉ Duplicate|⧉ Дублировать
Shu yerga joylash|Paste here|Вставить сюда
O'chirish|Delete|Удалить
o'chirish|delete|удалить
Hammasini belgilash|Select all|Выделить всё
Hammasini belgilash (Ctrl+A)|Select all (Ctrl+A)|Выделить всё (Ctrl+A)
⏻ Yoqish|⏻ Power on|⏻ Включить
⭘ O'chirish (quvvat)|⭘ Power off|⭘ Выключить
Ish maydoni bo'sh|Workspace is empty|Рабочая область пуста
Belgilashni bekor qilish|Clear selection|Снять выделение
O'chirish asbobi|Delete tool|Инструмент удаления
Barcha chizma va matnlarni o'chirish|Delete all drawings and notes|Удалить все рисунки и надписи
Barcha PDU larni o'chirish|Delete all PDUs|Удалить все PDU
Port nomlarini ko'rsatish|Show port labels|Показывать имена портов
Qurilma nomlarini ko'rsatish|Show device names|Показывать имена устройств
Kattalashtirish|Zoom in|Увеличить
Asl o'lcham|Original size|Исходный размер
Kichiklashtirish|Zoom out|Уменьшить
Hammasini ko'rsatish (markazlash)|Fit all (center)|Показать всё (по центру)
Hammasini ko'rsatish|Fit all|Показать всё
Physical (3D xona)|Physical (3D room)|Физический (3D-комната)
OXU 3D xonasi (kabel, server, terminal)|OXU 3D rooms (cables, server, terminal)|3D-аудитории OXU (кабели, сервер, терминал)
Laboratoriya paneli|Lab panel|Панель лабораторных
Kabel tayyorlash (RJ45 siqish)|Make a cable (RJ45 crimping)|Изготовить кабель (обжим RJ45)
Simple PDU (ping)|Simple PDU (ping)|Простой PDU (ping)
Laboratoriya ishlari|Lab activities|Лабораторные работы
Simulyatsiya rejimi|Simulation mode|Режим симуляции
Yordam|Help|Справка
Til|Language|Язык
Yangi (Ctrl+N)|New (Ctrl+N)|Создать (Ctrl+N)
Ochish (Ctrl+O)|Open (Ctrl+O)|Открыть (Ctrl+O)
Saqlash (Ctrl+S)|Save (Ctrl+S)|Сохранить (Ctrl+S)
Faylga eksport|Export to file|Экспорт в файл
Fayldan ochish|Open from file|Открыть из файла
Yordam (F1)|Help (F1)|Справка (F1)
Laboratoriya ishlari (Activity)|Lab activities (Activity)|Лабораторные работы (Activity)
Kabel tayyorlash: RJ45 siqish va tester|Cable making: RJ45 crimping and tester|Изготовление кабеля: обжим RJ45 и тестер
Select — tanlash, bo'sh joyni sudrab ekranni siljitish (Esc)|Select — pick, drag empty space to pan (Esc)|Выбор — выделение, перетаскивание пустого места двигает экран (Esc)
Inspect — qurilma jadvallari (I)|Inspect — device tables (I)|Проверка — таблицы устройства (I)
Delete (Del)|Delete (Del)|Удалить (Del)
Matn yozish (T)|Text note (T)|Надпись (T)
Chiziq (L)|Line (L)|Линия (L)
To'rtburchak (R)|Rectangle (R)|Прямоугольник (R)
Aylana (C)|Circle (C)|Круг (C)
Ellips (E)|Ellipse (E)|Эллипс (E)
Qalam — erkin chizish (F)|Pen — freehand (F)|Карандаш — свободное рисование (F)
Add Simple PDU — bitta ping (P)|Add Simple PDU — one ping (P)|Простой PDU — один ping (P)
Add Complex PDU — manba, qabul, soni, davriy|Add Complex PDU — source, destination, count, periodic|Сложный PDU — источник, получатель, количество, периодичность
Ovoz|Sound|Звук
Ssenariy|Scenario|Сценарий
Yangi ssenariy|New scenario|Новый сценарий
Joriy ssenariyni o'chirish|Delete current scenario|Удалить текущий сценарий
Complex PDU — yangi paket (manba, qabul, soni, davriy)|Complex PDU — new packet (source, destination, count, periodic)|Сложный PDU — новый пакет (источник, получатель, количество, период)
Laboratoriya panelini ochish|Open lab panel|Открыть панель лабораторных
Panelni yopish (View → Laboratoriya paneli bilan qayta ochiladi)|Close panel (reopen via View → Lab panel)|Закрыть панель (снова открыть: Вид → Панель лабораторных)
Power Cycle Devices — barcha qurilmalarni qayta yoqish (ARP/MAC jadvallari tozalanadi)|Power Cycle Devices — restart all devices (clears ARP/MAC tables)|Перезапуск всех устройств (таблицы ARP/MAC очищаются)
Qaytadan boshlash|Restart|Начать заново
Ijro / pauza|Play / pause|Пуск / пауза
Keyingi qadam|Next step|Следующий шаг
Fast Forward Time — vaqtni 30 soniyaga oldinga surish|Fast Forward Time — advance time by 30 seconds|Ускорить время на 30 секунд
PDU ro'yxati (Scenario) — ochish / yopish|PDU list (Scenario) — show / hide|Список PDU (сценарий) — показать / скрыть
Hodisalar ro'yxati (Event List)|Event List|Список событий
Oldingi qurilma|Last Device|Предыдущее устройство
Hozirgi qurilma|At Device|Текущее устройство
Hech biri|None|Ничего
Simulyatsiya rejimi: paket faqat ▶ (Play) yoki ⏭ (qadam) bosilganda yuradi.|Simulation mode: packets move only when you press ▶ (Play) or ⏭ (step).|Режим симуляции: пакеты движутся только по ▶ (Play) или ⏭ (шаг).
Ijro etilmoqda|Playing|Воспроизведение
To'xtatilgan|Paused|Пауза
Avto-ijro|Auto play|Автовоспроизведение
Paket tayyor turibdi — ▶ (Play) yoki ⏭ ni bosing.|A packet is ready — press ▶ (Play) or ⏭.|Пакет готов — нажмите ▶ (Play) или ⏭.
Hozircha hodisa yo'q. Paket yuboring (konvert belgisi yoki Command Prompt'da ping), so'ng ▶ ni bosing.|No events yet. Send a packet (the envelope tool or ping in Command Prompt), then press ▶.|Событий пока нет. Отправьте пакет (значок конверта или ping в Command Prompt), затем нажмите ▶.
Paket faqat ▶ yoki ⏭ bosilganda yuradi. Qatorni bossangiz, paketning har bir qatlami ko'rinadi.|Packets move only when you press ▶ or ⏭. Click a row to see every layer of the packet.|Пакеты движутся только по ▶ или ⏭. Нажмите на строку, чтобы увидеть все уровни пакета.
Navbatda paket yo'q — avval paket yuboring (konvert belgisi yoki ping)|No packets in the queue — send a packet first (the envelope tool or ping)|В очереди нет пакетов — сначала отправьте пакет (значок конверта или ping)
Hammasini o'chirish|Delete all|Удалить все
Tarixni tozalash|Clear history|Очистить историю
Paketlar tarixini tozalash|Clear packet history|Очистить историю пакетов
Paketlar tarixi|Packet history|История пакетов
Paketlar tarixi (PDU ro'yxati) — ochish / yopish|Packet history (PDU list) — show / hide|История пакетов (список PDU) — показать / скрыть
Tarixni tozalash — yuborilgan barcha paketlarni ro'yxatdan o'chirish|Clear history — remove all sent packets from the list|Очистить историю — удалить все отправленные пакеты из списка
Til / Language / Язык|Til / Language / Язык|Til / Language / Язык
Simple PDU asbobi bilan ikki qurilmani bosing yoki «＋ Yangi» — yuborilgan paketlar shu yerda saqlanadi: qayta yuborish, tahrirlash, o'chirish.|Click two devices with the Simple PDU tool or press «＋ New» — sent packets are kept here: fire again, edit, delete.|Щёлкните два устройства инструментом Simple PDU или нажмите «＋ Новый» — отправленные пакеты хранятся здесь: повтор, правка, удаление.
Natija|Result|Результат
Manba|Source|Источник
Qabul|Destination|Получатель
Rang|Color|Цвет
Vaqt (s)|Time (s)|Время (с)
Davriy|Periodic|Периодический
Tahrir|Edit|Правка
Qayta yuborish (Fire)|Fire again|Отправить снова
Tahrirlash|Edit|Редактировать
Muvaffaqiyatli|Successful|Успешно
Muvaffaqiyatsiz|Failed|Ошибка
Yuborilmoqda…|Sending…|Отправка…
Complex PDU yaratish|Create Complex PDU|Создать сложный PDU
Manba qurilma|Source device|Устройство-источник
Qabul qiluvchi|Destination|Получатель
Qabul IP|Destination IP|IP получателя
Paketlar soni|Packet count|Количество пакетов
Davriy yuborish|Periodic sending|Периодическая отправка
Bekor|Cancel|Отмена
Saqlash va yuborish|Save and send|Сохранить и отправить
Yaratish va yuborish|Create and send|Создать и отправить
Mening topologiyam|My topology|Моя топология
Qurilmalar ekrandan tashqarida — ko'rsatish|Devices are off screen — show|Устройства за пределами экрана — показать
◀ Laboratoriya|◀ Labs|◀ Лабораторные
Test rejimi: alohida xotira|Test mode: separate storage|Тестовый режим: отдельное хранилище
Tarmoq laboratoriyasi|Network Lab|Сетевая лаборатория
Packet Tracer uslubidagi virtual laboratoriya: qurilmalarni qo'ying, kabel bilan ulang, CLI da Cisco IOS buyruqlarini yozing va paketlar qanday yurishini simulyatsiyada kuzating.|A Packet Tracer-style virtual lab: place devices, connect cables, type Cisco IOS commands in the CLI and watch packets travel in simulation.|Виртуальная лаборатория в стиле Packet Tracer: размещайте устройства, соединяйте кабелями, вводите команды Cisco IOS в CLI и наблюдайте движение пакетов в симуляции.
Qisqacha|In short|Кратко
Qurilmani bosing →|Click a device →|Нажмите на устройство →
Topshiriqlar|Tasks|Задания
Tekshiruv|Check|Проверка
↺ Qaytadan|↺ Restart|↺ Заново
Boshqa ish|Other lab|Другая работа
Simulyatsiya paneli|Simulation panel|Панель симуляции
Qaytadan|Restart|Заново
Pauza|Pause|Пауза
Oldingi|Previous|Предыдущий
Hozirgi|Current|Текущий
Tur|Type|Тип
Zaxira nusxalar|Backups|Резервные копии
Ish|Work|Работа
Qurilma|Device|Устройство
Kabel|Cable|Кабель
Sabab|Reason|Причина
Tiklash|Restore|Восстановить
Hozircha zaxira yo'q.|No backups yet.|Резервных копий пока нет.
Saqlandi (brauzer xotirasi)|Saved (browser storage)|Сохранено (память браузера)
Yuklandi|Loaded|Загружено
Bo'sh ish maydoni|Empty workspace|Пустая рабочая область
Quvvat tugmasini tasvirning o'zida bosish mumkin. Port chirog'i: yashil — ulanish ishlayapti, sariq — STP tekshirmoqda, qizil — ulanish yo'q (port o'chiq yoki kabel noto'g'ri).|You can press the power switch right on the picture. Port LED: green — link up, amber — STP is checking, red — no link (port shut down or wrong cable).|Кнопку питания можно нажать прямо на изображении. Индикатор порта: зелёный — канал работает, жёлтый — проверка STP, красный — нет связи (порт выключен или неверный кабель).
Bu modelda qo'shimcha modul yo'q|This model has no extra modules|У этой модели нет дополнительных модулей
Modulni tanlang. O'rnatish uchun avval qurilmani o'chiring (Packet Tracer'dagidek).|Select a module. Turn the device off before installing (as in Packet Tracer).|Выберите модуль. Перед установкой выключите устройство (как в Packet Tracer).
Quvvat adapteri|Power adapter|Блок питания
Quvvat tugmasi|Power switch|Кнопка питания
Adapter ulangan|Adapter plugged in|Адаптер подключён
Adapter yo'q|No adapter|Нет адаптера
Yoqilgan|On|Включено
O'chiq|Off|Выключено
O'rnatish|Install|Установить
Modul olib tashlandi|Module removed|Модуль снят
Quvvat yo'q|No power|Нет питания
Quvvat o'chiq|Power off|Питание выключено
Yuklanmoqda…|Loading…|Загрузка…
Ro'yxatdan o'tmoqda…|Registering…|Регистрация…
Ro'yxatdan o'tmagan|Not registered|Не зарегистрирован
Ro'yxatdan o'tgan|Registered|Зарегистрирован
Ro'yxatdan o'tish|Register|Зарегистрироваться
Tayyor|Ready|Готов
Band|Busy|Занято
Holat|State|Состояние
Vaqt|Time|Время
Port|Port|Порт
Manba MAC|Source MAC|MAC источника
Qabul MAC|Destination MAC|MAC получателя
Protokol|Protocol|Протокол
Ma'lumot|Info|Сведения
Hammasi|All|Все
Tozalash|Clear|Очистить
Ulangan mijozlar|Connected clients|Подключённые клиенты
yo'q|none|нет
Yo'q|No|Нет
Ha|Yes|Да
Olingan IP|Obtained IP|Полученный IP
kutilmoqda…|waiting…|ожидание…
DNS (klientlarga)|DNS (for clients)|DNS (для клиентов)
Admin paroli|Admin password|Пароль администратора
Ro'yxatdagi qurilmalar|Registered devices|Зарегистрированные устройства
Shartlar|Conditions|Условия
DHCP mijozlari|DHCP clients|DHCP-клиенты
Ulanmagan|Not connected|Не подключено
Connect — mavjud tarmoqlar|Connect — available networks|Подключение — доступные сети
Xavfsizlik|Security|Безопасность
Ochiq|Open|Открытая
Pochta|Mail|Почта
Yangi xat|New message|Новое письмо
Sozlamalar|Settings|Настройки
Ismingiz|Your name|Ваше имя
Pochta serveri (IP yoki nom)|Mail server (IP or name)|Почтовый сервер (IP или имя)
Foydalanuvchi|User|Пользователь
Parol|Password|Пароль
Mavzu|Subject|Тема
Kimga|To|Кому
Kimdan|From|От
Xat yuborildi|Message sent|Письмо отправлено
Yuborish|Send|Отправить
Qabul qilish|Receive|Получить
Xizmat|Service|Служба
Qo'shish|Add|Добавить
Xatlar|Messages|Письма
Holat va boshqaruv|State and control|Состояние и управление
Hodisani taqlid qilish (Alt+bosish)|Simulate event (Alt+click)|Имитировать событие (Alt+щелчок)
Almashtirish (Alt+bosish)|Toggle (Alt+click)|Переключить (Alt+щелчок)
Ish maydonida qurilmani Alt bilan bossangiz ham holati o'zgaradi. Masofadan boshqarish: PC → Desktop → IoT Monitor.|Alt+click the device on the workspace to toggle it too. Remote control: PC → Desktop → IoT Monitor.|Alt+щелчок по устройству в рабочей области тоже меняет его состояние. Удалённое управление: ПК → Рабочий стол → IoT Monitor.
IoT server tanlanmagan (Config)|No IoT server selected (Config)|IoT-сервер не выбран (Конфигурация)
IP manzil kutilmoqda (DHCP)…|Waiting for an IP address (DHCP)…|Ожидание IP-адреса (DHCP)…
Serverga ulanmoqda…|Connecting to server…|Подключение к серверу…
Login yoki parol noto'g'ri|Wrong username or password|Неверный логин или пароль
Xato|Error|Ошибка
Server manzili|Server address|Адрес сервера
Hisob yaratildi|Account created|Учётная запись создана
Yangilash|Refresh|Обновить
Ro'yxatdan o'tgan qurilma yo'q. Qurilmaning Config bo'limida IoT Server ni tanlang.|No registered devices. Choose an IoT Server in the device's Config tab.|Нет зарегистрированных устройств. Выберите IoT-сервер на вкладке «Конфигурация» устройства.
Nomi|Name|Название
Shart|Condition|Условие
Harakat|Action|Действие
Yangi shart qo'shish|Add a new condition|Добавить условие
Agar (If)|If|Если
Unda (Then)|Then|То
Hisob qo'shish|Add account|Добавить учётную запись
Hisob|Account|Учётная запись
Statik marshrutlar|Static routes|Статические маршруты
Tarmoq|Network|Сеть
Maska|Mask|Маска
Keyingi hop|Next hop|Следующий переход
VLAN bazasi|VLAN database|База VLAN
VLAN raqami|VLAN number|Номер VLAN
VLAN nomi|VLAN name|Имя VLAN
Port holati|Port status|Состояние порта
MAC manzil|MAC address|MAC-адрес
IP manzil|IP address|IP-адрес
Subnet maska|Subnet mask|Маска подсети
Rejim|Mode|Режим
IPv4 manzil|IPv4 address|IPv4-адрес
Shlyuz (gateway)|Gateway|Шлюз
DNS server|DNS server|DNS-сервер
IP manzil noto'g'ri|Invalid IP address|Неверный IP-адрес
Gateway noto'g'ri|Invalid gateway|Неверный шлюз
DNS noto'g'ri|Invalid DNS|Неверный DNS
DHCP so'rovi yuborildi…|DHCP request sent…|Запрос DHCP отправлен…
DHCP so'rovi muvaffaqiyatli.|DHCP request successful.|Запрос DHCP выполнен.
DHCP muvaffaqiyatsiz. APIPA ishlatilmoqda.|DHCP failed. Using APIPA.|Ошибка DHCP. Используется APIPA.
Statik|Static|Статический
DHCP orqali olinadi (FastEthernet0 bo'limida o'zgartiriladi)|Obtained via DHCP (change it under FastEthernet0)|Получается по DHCP (меняется в разделе FastEthernet0)
AP ga ulangan|Associated with AP|Подключено к точке доступа
← Desktop|← Desktop|← Рабочий стол
Manzilni yozing va Go ni bosing.|Type an address and press Go.|Введите адрес и нажмите Go.
Boshlang'ich IP|Start IP|Начальный IP
Maks. foydalanuvchi|Max users|Макс. пользователей
Nom|Name|Имя
Manzil (A yozuvi)|Address (A record)|Адрес (запись A)
Model|Model|Модель
Ishlab chiqaruvchi|Manufacturer|Производитель
Turi|Type|Тип
Portlar|Ports|Порты
Ulangan portlar|Connected ports|Подключённые порты
IP manzillar|IP addresses|IP-адреса
VLAN lar|VLANs|VLAN
Tezlik|Speed|Скорость
Qulflangan|Locked|Заперто
Qaynatmoqda|Brewing|Варит
O'rnatilgan harorat|Set temperature|Заданная температура
Ijro|Playing|Воспроизведение
Suv sepmoqda|Watering|Полив
Ishlamoqda|Running|Работает
Chalinmoqda|Sounding|Звучит
Yozmoqda|Recording|Запись
Tutun aniqlandi|Smoke detected|Обнаружен дым
Tutun darajasi|Smoke level|Уровень дыма
Harakat aniqlandi|Motion detected|Обнаружено движение
Harorat|Temperature|Температура
Suv sathi|Water level|Уровень воды
Signal|Signal|Сигнал
Joy band|Spot occupied|Место занято
Dim|Dim|Приглушённо
Dvigatel ishlayapti|Engine running|Двигатель работает
Sath|Level|Уровень
Harakatda|Moving|В движении
Yonmoqda|Lit|Горит
Quvvat|Power|Мощность
Aylanmoqda|Spinning|Вращается
Zaryad|Charge|Заряд
Iste'mol|Consumption|Потребление
Orqa panel|Rear panel|Задняя панель
Modul|Module|Модуль
Kabel tayyorlash (UTP Cat5e + RJ45)|Cable making (UTP Cat5e + RJ45)|Изготовление кабеля (UTP Cat5e + RJ45)
Standartlar (yordam)|Standards (help)|Стандарты (справка)
Kabelni olish|Take the cable|Забрать кабель
Qayta terish|Start over|Собрать заново
Krimper bilan siqish va testerda tekshirish|Crimp and check with the tester|Обжать и проверить тестером
↑ Yuqoriga|↑ Up|↑ Наверх
Ichkariga kirish uchun obyektni ikki marta bosing|Double-click a building to go inside|Дважды щёлкните объект, чтобы войти внутрь
3D: sichqoncha bilan aylantiring, g'ildirak — yaqinlashtirish|3D: drag to rotate, wheel to zoom|3D: вращайте мышью, колесо — масштаб
Bu binoda hali kompyuter yo'q — Logical ko'rinishda qo'shing|No devices in this building yet — add them in the Logical view|В этом здании пока нет устройств — добавьте их в логическом виде
Simulyatsiyadagi vaqtlar (Packet Tracer kabi soddalashtirilgan):|Simulation timers (simplified, as in Packet Tracer):|Таймеры симуляции (упрощённо, как в Packet Tracer):
Inspect: qurilmani bosing — jadvallari ko'rinadi|Inspect: click a device to see its tables|Проверка: щёлкните устройство, чтобы увидеть таблицы
Matn yoziladigan joyni bosing|Click where the text should go|Щёлкните там, где нужна надпись
O'chirish uchun qurilma yoki kabelni bosing|Click a device or cable to delete it|Щёлкните устройство или кабель для удаления
Ping manbasi — birinchi qurilmani bosing|Ping source — click the first device|Источник ping — щёлкните первое устройство
(Kabelni tanlang → qurilmani bosing → portni tanlang)|(Choose a cable → click a device → choose a port)|(Выберите кабель → щёлкните устройство → выберите порт)
Avval belgilang (bosing yoki Shift + sudrang)|Select something first (click or Shift + drag)|Сначала выделите (щелчок или Shift + перетаскивание)
Qurilmalar qayta yoqildi: ARP va MAC jadvallari tozalandi|Devices restarted: ARP and MAC tables cleared|Устройства перезапущены: таблицы ARP и MAC очищены
Vaqt 30 soniya oldinga surildi|Time advanced by 30 seconds|Время сдвинуто на 30 секунд вперёд
Bu simulyatorda hali yo'q. Tarmoqni CLI (IOS buyruqlari) va Desktop → Command Prompt orqali boshqaring.|Not available in this simulator yet. Manage the network with the CLI (IOS commands) and Desktop → Command Prompt.|Пока нет в этом симуляторе. Управляйте сетью через CLI (команды IOS) и Рабочий стол → Командная строка.
Sniffer ikki porti orasidan o'tgan barcha kadrlarni ko'rsatadi|The sniffer shows every frame passing between its two ports|Сниффер показывает все кадры, проходящие между его двумя портами
Qurilma: Config → IoT Server → Remote Server, shu server IP, hisob login/paroli → Connect.|Device: Config → IoT Server → Remote Server, this server's IP, account login/password → Connect.|Устройство: Конфигурация → IoT Server → Remote Server, IP этого сервера, логин/пароль → Connect.
Home Gateway: 192.168.25.1, login admin / admin. Server: IP manzili va Services → IoT da yaratilgan hisob.|Home Gateway: 192.168.25.1, login admin / admin. Server: its IP and an account created in Services → IoT.|Home Gateway: 192.168.25.1, логин admin / admin. Сервер: его IP и учётная запись из Службы → IoT.
`;

addRaw(RAW);
// o'zgaruvchan matnlar uchun qoidalar
addRx([
  [/^Ro'yxatdan o'tmoqda: (.+)$/, { en: 'Registering: $1', ru: 'Регистрация: $1' }],
  [/^Tarmoqqa ulanmagan — SSID «(.+)» li AP\/Home Gateway kerak$/, { en: 'Not connected — needs an AP/Home Gateway with SSID «$1»', ru: 'Нет подключения — нужна точка доступа/Home Gateway с SSID «$1»' }],
  [/^Ro'yxatdan o'tgan: (.+)$/, { en: 'Registered: $1', ru: 'Зарегистрирован: $1' }],
  [/^Ro'yxatdan o'tgan qurilmalar \((\d+)\)$/, { en: 'Registered devices ($1)', ru: 'Зарегистрированные устройства ($1)' }],
  [/^(.+) · Sensor$/, { en: '$1 · Sensor', ru: '$1 · Датчик' }],
  [/^(.+) · Aktuator$/, { en: '$1 · Actuator', ru: '$1 · Исполнительное устройство' }],
  [/^Tayyor kabellar: to'g'ri — (\d+), kesishgan — (\d+)$/, { en: 'Ready cables: straight — $1, crossover — $2', ru: 'Готовые кабели: прямой — $1, перекрёстный — $2' }],
  [/^(.+) · (\d+) qurilma$/, { en: '$1 · $2 devices', ru: '$1 · устройств: $2' }],
  [/^Belgilandi: (\d+) qurilma, (\d+) shakl\/matn — Ctrl\+C, Ctrl\+X, Del yoki sudrab siljiting$/, { en: 'Selected: $1 devices, $2 shapes/notes — Ctrl+C, Ctrl+X, Del or drag to move', ru: 'Выделено: устройств $1, фигур/надписей $2 — Ctrl+C, Ctrl+X, Del или перетащите' }],
  [/^Belgilangan: (\d+) qurilma, (\d+) chizma\/matn — Ctrl\+C nusxa, Ctrl\+X kesish, Del o'chirish$/, { en: 'Selected: $1 devices, $2 drawings/notes — Ctrl+C copy, Ctrl+X cut, Del delete', ru: 'Выделено: устройств $1, рисунков/надписей $2 — Ctrl+C копировать, Ctrl+X вырезать, Del удалить' }],
  [/^Kompyuterga saqlandi: (.+)$/, { en: 'Saved to computer: $1', ru: 'Сохранено на компьютер: $1' }],
  [/^Kompyuterga saqlandi \(Yuklab olishlar papkasi\): (.+)$/, { en: 'Saved to computer (Downloads folder): $1', ru: 'Сохранено на компьютер (папка «Загрузки»): $1' }],
  [/^Til: (.+)$/, { en: 'Language: $1', ru: 'Язык: $1' }],
  [/^(.+) — bu versiyada yo'q$/, { en: '$1 — not in this version', ru: '$1 — нет в этой версии' }],
  [/^Quvvat: yoqilgan — o'chirish uchun bosing$/, { en: 'Power: on — click to turn off', ru: 'Питание: вкл. — нажмите, чтобы выключить' }],
  [/^Quvvat: o'chiq — yoqish uchun bosing$/, { en: 'Power: off — click to turn on', ru: 'Питание: выкл. — нажмите, чтобы включить' }]
]);

addRx([[/^(.+) — bo'sh$/, { en: '$1 — free', ru: '$1 — свободен' }], [/^(.+) — ulangan$/, { en: '$1 — connected', ru: '$1 — подключён' }], [/^(.+) — Portlar tomoni$/, { en: '$1 — port side', ru: '$1 — сторона портов' }], [/^(.+) — Old panel$/, { en: '$1 — front panel', ru: '$1 — передняя панель' }], [/^SSID: (.*) · mijozlar: (\d+)$/, { en: 'SSID: $1 · clients: $2', ru: 'SSID: $1 · клиентов: $2' }], [/^Pinlar: (.+)$/, { en: 'Pins: $1', ru: 'Выводы: $1' }], [/^Ulangan: (.+)$/, { en: 'Connected: $1', ru: 'Подключено: $1' }], [/^Ushlangan kadrlar: (\d+)$/, { en: 'Captured frames: $1', ru: 'Захвачено кадров: $1' }]]);

addRx([[/^(\d+)\. (.+)$/, { en: '$1. $2', ru: '$1. $2' }], [/^(.+) — ulanmagan$/, { en: '$1 — not connected', ru: '$1 — не подключён' }]]);

addRx([[/^Ulandi: (.+?) \((.+), (\d+ m)\)$/, { en: 'Connected: $1 ($2, $3)', ru: 'Подключено: $1 ($2, $3)' }], [/^Ulangan: (.+)$/, { en: 'Connected: $1', ru: 'Подключено: $1' }], [/^VPN ulandi: (.+)$/, { en: 'VPN connected: $1', ru: 'VPN подключён: $1' }], [/^Ulandi: (.+)$/, { en: 'Connected: $1', ru: 'Подключено: $1' }], [/^(.+) ga yuborildi$/, { en: 'Sent to $1', ru: 'Отправлено на $1' }], [/^Routerda: ip flow ingress \(interfeysda\), ip flow-export destination (.+)$/, { en: 'On the router: ip flow ingress (on the interface), ip flow-export destination $1', ru: 'На маршрутизаторе: ip flow ingress (на интерфейсе), ip flow-export destination $1' }], [/^([A-Z][\w.\/-]+) — (.+)$/, { en: '$1 — $2', ru: '$1 — $2' }]]);
addRx([[/^Hodisalar ro'yxati \((\d+)\)$/, { en: 'Event List ($1)', ru: 'Список событий ($1)' }], [/^Filtrlar: (\d+) \/ (\d+)$/, { en: 'Filters: $1 / $2', ru: 'Фильтры: $1 / $2' }],
  [/^Vaqt: ([\d.]+) s · navbatda: (\d+)$/, { en: 'Time: $1 s · queued: $2', ru: 'Время: $1 с · в очереди: $2' }],
  [/^Paketlar tarixidagi (\d+) ta paket simulyatsiyada yuborildi$/, { en: '$1 packet(s) from the packet history were sent in simulation', ru: 'Пакетов из истории отправлено в симуляции: $1' }]]);
