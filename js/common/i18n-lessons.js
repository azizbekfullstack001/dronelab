// VR tarmoq laboratoriyasi mashg'ulotlarining matnlari (L1–L9): qadamlar, nazariya, batafsil tushuntirishlar.
export const DATA = `
PC1 stoliga boring, tizim blokiga qarab|Go to the PC1 desk, look at the system unit and press|Подойдите к столу PC1, посмотрите на системный блок и нажмите
bosing. Ochilgan orqa panelda kabel uchini sichqoncha bilan portga sudrab, qo'yib yuboring.|. In the rear panel that opens, drag the cable end to the port with the mouse and release it.|. На открывшейся задней панели перетащите конец кабеля мышью к порту и отпустите.
Kabel polda siz yurgan iz bo'ylab yotadi. Ulangach port chirog'i yashil yonadi — fizik (1-qatlam) aloqa bor.|The cable lies on the floor along the path you walked. Once connected, the port light turns green: there is a physical (layer 1) link.|Кабель ложится на пол по вашему пути. После подключения индикатор порта загорится зелёным: физическая связь (уровень 1) есть.
PC1 ga qarab|Look at PC1 and press|Посмотрите на PC1 и нажмите
— stulni tortib o'tirasiz. Ekranda|— you pull out the chair and sit down. On the screen choose|— вы отодвинете стул и сядете. На экране выберите
→ «Use the following IP address». IP — kompyuterning tarmoqdagi «manzili», maska qaysi qismi tarmoq raqami ekanini bildiradi (192.168.10.x — bitta tarmoq).|→ “Use the following IP address”. The IP is the computer's address on the network; the mask shows which part is the network number (192.168.10.x is one network).|→ «Use the following IP address». IP — это «адрес» компьютера в сети, маска показывает, какая часть — номер сети (192.168.10.x — одна сеть).
Ikkala kompyuter bir tarmoqda (192.168.10.0/24) bo'lishi shart — aks holda ular bir-birini «ko'rmaydi».|Both computers must be in the same network (192.168.10.0/24), otherwise they cannot see each other.|Оба компьютера должны быть в одной сети (192.168.10.0/24), иначе они не «увидят» друг друга.
PC2 ga IP bering: 192.168.10.12 / 255.255.255.0|Give PC2 an IP: 192.168.10.12 / 255.255.255.0|Задайте IP для PC2: 192.168.10.12 / 255.255.255.0
Command Prompt da yozing. Kabel ichida signallarni kuzating: avval|Type it in the Command Prompt. Watch the signals in the cable: first|Введите в Command Prompt. Наблюдайте сигналы в кабеле: сначала
(sariq) PC2 ning MAC manzilini topadi, so'ng|(yellow) finds the MAC address of PC2, then|(жёлтый) находит MAC-адрес PC2, затем
(yashil) so'rov boradi va javob qaytadi.|(green) sends a request and the reply comes back.|(зелёный) отправляет запрос, и возвращается ответ.
Ikkidan ortiq kompyuter|More than two computers are connected through a|Более двух компьютеров подключаются через
kommutator (switch)|switch|коммутатор (switch)
orqali ulanadi — «yulduz» topologiya. Kompyuter ↔ switch —|— a star topology. A computer and a switch are|— топология «звезда». Компьютер и коммутатор —
har xil turdagi|different kinds of|разные по типу
qurilmalar, shuning uchun|devices, so use a|устройства, поэтому нужен
to'g'ri (straight-through)|straight-through|прямой (straight-through)
kabel. Switch har bir portga kelgan kadrning MAC manzilini eslab qoladi va keyingi kadrlarni faqat kerakli portga yuboradi.|cable. The switch remembers the MAC address of the frames arriving on each port and then sends frames only to the right port.|кабель. Коммутатор запоминает MAC-адрес кадров, пришедших на каждый порт, и дальше отправляет кадры только в нужный порт.
(to'g'ri — ko'k kabel)|(straight-through, blue cable)|(прямой, синий кабель)
SW1 — xonaning orqa devori yonidagi stol ustida (yozuvi bor). Kabelni PC1 orqasidan olib boring.|SW1 stands on the desk by the back wall of the room (it is labelled). Run the cable from the back of PC1.|SW1 стоит на столе у задней стены (есть подпись). Ведите кабель от задней панели PC1.
va PC4 →|and PC4 →|и PC4 →
IP manzillar: PC1|IP addresses: PC1|IP-адреса: PC1
(192.168.10.x, maska 255.255.255.0)|(192.168.10.x, mask 255.255.255.0)|(192.168.10.x, маска 255.255.255.0)
PC4 dan|From PC4:|С PC4:
(PC2) va|(PC2) and|(PC2) и
Har bir kompyuter alohida kabel bilan switchning alohida portiga ulanadi.|Each computer uses its own cable and its own switch port.|Каждый компьютер подключается своим кабелем к отдельному порту коммутатора.
Switch porti ulanganda chiroq avval sariq (STP tekshiruvi), keyin yashil bo'ladi.|When a switch port comes up, its light is first yellow (STP check), then green.|При подключении порта индикатор сначала жёлтый (проверка STP), затем зелёный.
Har bir kompyuterga o'tirib, IP Configuration yoki|Sit down at each computer and use IP Configuration or|Сядьте за каждый компьютер и используйте IP Configuration или
bilan bering. Manzillar takrorlanmasligi kerak.|. The addresses must not repeat.|. Адреса не должны повторяться.
Signal PC1 → SW1 → PC4 yo'lidan o'tadi: switch kadrni faqat PC4 portiga uzatadi.|The signal goes PC1 → SW1 → PC4: the switch forwards the frame only to the PC4 port.|Сигнал идёт PC1 → SW1 → PC4: коммутатор передаёт кадр только в порт PC4.
— kompyuter qaysi IP qaysi MAC manzilga tegishli ekanini eslab qolganini ko'rsatadi.|shows which MAC address the computer has remembered for each IP.|показывает, какой MAC-адрес компьютер запомнил для каждого IP.
Tarmoq ulangach, uning ustida xizmatlar ishlaydi. «Xabarlar» va «Fayl almashish» dasturlari ma'lumotni manzil bo'yicha yuboradi; yuborishdan oldin manzil javob berishi tekshiriladi. Noto'g'ri kabel, IP yoki VLAN bo'lsa — yetib bormaydi.|Once the network is up, services run on top of it. The Messages and File sharing apps send data by address and first check that the address answers. With a wrong cable, IP or VLAN the data does not arrive.|Когда сеть работает, поверх неё работают службы. Программы «Сообщения» и «Обмен файлами» отправляют данные по адресу и сначала проверяют, что адрес отвечает. При неверном кабеле, IP или VLAN данные не дойдут.
) ga xabar yuboring|): send a message|): отправьте сообщение
PC1 ga o'tiring → ish stolidagi «Xabarlar». Yuborilgach PC2 ning monitorida «✉ Yangi xabar» chiqadi.|Sit at PC1 → Messages on the desktop. After sending, “New message” appears on the PC2 monitor.|Сядьте за PC1 → «Сообщения» на рабочем столе. После отправки на мониторе PC2 появится «Новое сообщение».
PC2 ga o'tirib xabarni o'qing va PC1 ga javob yozing|Sit at PC2, read the message and reply to PC1|Сядьте за PC2, прочитайте сообщение и ответьте PC1
→ PC1 ga fayl yuboring|→ send a file to PC1|→ отправьте файл на PC1
Kelgan xabarlar ro'yxatda turadi. Javob uchun manzil: 192.168.10.11.|Received messages stay in the list. The address for the reply is 192.168.10.11.|Полученные сообщения остаются в списке. Адрес для ответа: 192.168.10.11.
Faylni tanlang va «Yuborish». Fayl o'lchami va tarmoq tezligiga qarab jarayon chizig'i to'ladi.|Choose a file and press Send. The progress bar fills according to the file size and network speed.|Выберите файл и нажмите «Отправить». Полоса заполняется в зависимости от размера файла и скорости сети.
Switch — ekrani va klaviaturasi yo'q qurilma. U|A switch has no screen or keyboard. It is managed through its|У коммутатора нет экрана и клавиатуры. Им управляют через
konsol porti|console port|консольный порт
orqali boshqariladi: texnik noutbukini havorang|: a technician connects a laptop with a light blue|: техник подключает ноутбук голубым
konsol kabeli|console cable|консольным кабелем
bilan switchning|to the switch's|к порту
portiga ulaydi va PuTTY dasturida|port and, in PuTTY, types|коммутатора и в PuTTY вводит команды
buyruqlarini yozadi. Rejimlar:|commands. Modes:|. Режимы:
— foydalanuvchi (faqat ko'rish),|— user mode (view only),|— пользовательский (только просмотр),
— imtiyozli (|— privileged (|— привилегированный (
— sozlash (|— configuration (|— конфигурация (
— port sozlamasi. Istalgan joyda|— port settings. Anywhere,|— настройка порта. В любом месте
— yordam,|gives help and|— справка,
— buyruqni to'ldirish.|completes a command.|— дополнение команды.
— switch MAC manzillarni o'rgansin|so that the switch learns the MAC addresses|— чтобы коммутатор изучил MAC-адреса
Switch har bir portdan kelgan kadrning manba MAC manzilini «MAC jadvali»ga yozib boradi. Avval biroz trafik bo'lishi kerak.|The switch writes the source MAC address of every incoming frame into its MAC table. Some traffic is needed first.|Коммутатор записывает MAC-адрес источника каждого кадра в таблицу MAC. Сначала нужен небольшой трафик.
Switch konsoliga ulaning: SW1 stoliga qarab|Connect to the switch console: look at the SW1 desk and press|Подключитесь к консоли коммутатора: посмотрите на стол SW1 и нажмите
Switchga nom bering:|Name the switch:|Задайте имя коммутатору:
Portni o'chiring:|Turn the port off:|Отключите порт:
Qayta yoqing:|Turn it on again:|Включите снова:
Switchdan|From the switch:|С коммутатора:
PC1 dan switchga|From PC1 to the switch:|С PC1 на коммутатор:
Boshqaruv IP:|Management IP:|IP управления:
Saqlang:|Save:|Сохраните:
Stol ustidagi konsol noutbuki havorang kabel bilan SW1 ning Console portiga ulangan. PuTTY ochiladi. Birinchi savolga (|The console laptop on the desk is connected to the Console port of SW1 with a light blue cable. PuTTY opens. Answer the first question (|Консольный ноутбук на столе подключён голубым кабелем к порту Console на SW1. Откроется PuTTY. На первый вопрос (
deb javob bering va|and press|и нажмите
deb javob bering.|as the answer.|в ответ.
Jadvalda: VLAN, MAC manzil, qaysi portda. PC1 va PC2 ning MAC manzillari Fa0/1 va Fa0/2 da ko'rinadi.|The table shows the VLAN, MAC address and port. The MAC addresses of PC1 and PC2 appear on Fa0/1 and Fa0/2.|В таблице: VLAN, MAC-адрес и порт. MAC-адреса PC1 и PC2 видны на Fa0/1 и Fa0/2.
Taklif (prompt) darhol|The prompt changes at once to|Приглашение сразу меняется на
ga o'zgaradi.|.|.
PC2 ulangan port ma'muriy o'chiriladi — 3D da port chirog'i qizil bo'ladi va PC2 tarmoqdan uziladi (kabel ulangan bo'lsa ham).|The port of PC2 is administratively shut down: in 3D its light turns red and PC2 drops off the network even though the cable is connected.|Порт PC2 отключается административно: в 3D индикатор станет красным, и PC2 выпадет из сети, хотя кабель подключён.
Port qayta ishlaydi: chiroq avval sariq (STP), so'ng yashil.|The port works again: the light is first yellow (STP), then green.|Порт снова работает: индикатор сначала жёлтый (STP), затем зелёный.
— portga izoh.|is a note for the port.|— комментарий к порту.
Switchning o'ziga IP berilsa, uni tarmoq orqali tekshirish (ping) va boshqarish mumkin bo'ladi.|If the switch itself has an IP, it can be checked (ping) and managed over the network.|Если задать IP самому коммутатору, его можно проверять (ping) и управлять им по сети.
Switch o'zi ham ping yubora oladi.|The switch can send pings too.|Коммутатор тоже умеет отправлять ping.
— portlar holati: up/down.|shows the port states: up/down.|— состояние портов: up/down.
Endi switch tarmoqda o'z manziliga ega qurilma.|Now the switch is a device with its own address on the network.|Теперь коммутатор — устройство со своим адресом в сети.
— joriy (xotiradagi) sozlama, o'chirilsa yo'qoladi;|is the current configuration in memory, lost when power is off;|— текущая конфигурация в памяти, теряется при выключении;
— NVRAM dagi, qayta yoqilganda yuklanadi.|is stored in NVRAM and loaded at the next start.|— хранится в NVRAM и загружается при включении.
Ikki xonani bog'laymiz: 214-xona kommutatori|We connect two rooms: the switch of room 214,|Соединяем два кабинета: коммутатор кабинета 214,
server xonasidagi|is linked to the server room's|подключается к коммутатору серверной
ga ulanadi. Switch ↔ switch — bir xil turdagi qurilmalar, shuning uchun|. A switch and a switch are devices of the same kind, so use a|. Коммутатор и коммутатор — устройства одного типа, поэтому нужен
kabel. Server SW2 ga to'g'ri kabel bilan ulanadi.|cable. The server is connected to SW2 with a straight-through cable.|кабель. Сервер подключается к SW2 прямым кабелем.
Kesishgan kabel: SW1|Crossover cable: SW1|Перекрёстный кабель: SW1
→ 215-xonaga tortib → SW2|→ run it to room 215 → SW2|→ протяните в кабинет 215 → SW2
SW1 stoliga qarab|Look at the SW1 desk and press|Посмотрите на стол SW1 и нажмите
, Gig0/1 ga ulang. So'ng yo'lak orqali server xonasiga yuring — kabel ortingizdan polda tortiladi. Shkafga qarab|, plug it into Gig0/1. Then walk through the corridor to the server room: the cable trails behind you on the floor. Look at the rack and press|, подключите к Gig0/1. Затем идите по коридору в серверную: кабель тянется за вами по полу. Посмотрите на стойку и нажмите
Server xonasidagi qutidan to'g'ri kabel: Server0|Straight-through cable from the server room box: Server0|Прямой кабель из коробки в серверной: Server0
Server0 ga IP:|IP for Server0:|IP для Server0:
PC1 dan serverga|From PC1 to the server:|С PC1 на сервер:
PC1 → Fayl almashish → Server0 ga fayl yuboring|PC1 → File sharing → send a file to Server0|PC1 → Обмен файлами → отправьте файл на Server0
Shkafdagi port panelida yuqorida SW2, pastda Server0 ko'rinadi.|In the rack port panel SW2 is at the top and Server0 at the bottom.|На панели портов стойки SW2 сверху, Server0 снизу.
Shkafga qarab|Look at the rack and press|Посмотрите на стойку и нажмите
— server konsoli (KVM) ochiladi.|— the server console (KVM) opens.|— откроется консоль сервера (KVM).
Endi signal ikki xonadan o'tadi: PC1 → SW1 → (yo'lakdagi kabel) → SW2 → Server0.|Now the signal crosses two rooms: PC1 → SW1 → (corridor cable) → SW2 → Server0.|Теперь сигнал проходит два кабинета: PC1 → SW1 → (кабель в коридоре) → SW2 → Server0.
Server ma'lumotlarni markazlashgan holda saqlaydi.|The server stores data centrally.|Сервер хранит данные централизованно.
— bitta fizik switchni bir nechta mantiqiy tarmoqqa bo'lish. Turli VLAN dagi kompyuterlar bitta switchga ulangan bo'lsa ham bir-birini ko'rmaydi (router bo'lmasa). Switch|splits one physical switch into several logical networks. Computers in different VLANs cannot see each other even on the same switch (without a router). The switch is configured with Cisco IOS commands through its|— деление одного физического коммутатора на несколько логических сетей. Компьютеры в разных VLAN не видят друг друга даже на одном коммутаторе (без маршрутизатора). Коммутатор настраивается командами Cisco IOS через
orqali Cisco IOS buyruqlari bilan sozlanadi.|.|.
Konsol (havorang) kabel: O'qituvchi kompyuteri|Console (light blue) cable: teacher's computer|Консольный (голубой) кабель: компьютер преподавателя
O'qituvchi kompyuterining orqa panelida RS 232 porti bor; SW1 da — Console porti.|The rear panel of the teacher's computer has an RS 232 port; SW1 has a Console port.|На задней панели компьютера преподавателя есть порт RS 232, на SW1 — порт Console.
PC1, PC2 portlari VLAN 10 da|Ports of PC1 and PC2 are in VLAN 10|Порты PC1 и PC2 — в VLAN 10
PC3, PC4 portlari VLAN 20 da|Ports of PC3 and PC4 are in VLAN 20|Порты PC3 и PC4 — в VLAN 20
bilan tekshiring|— check with this command|— проверьте этой командой
— bir VLAN, javob keladi|— same VLAN, a reply comes|— тот же VLAN, ответ приходит
— boshqa VLAN, «Request timed out»|— another VLAN, “Request timed out”|— другой VLAN, «Request timed out»
O'qituvchi kompyuteriga qarab|Look at the teacher's computer and press|Посмотрите на компьютер преподавателя и нажмите
— PuTTY (COM1) ochiladi. Boshlang'ich savolga|— PuTTY (COM1) opens. At the first question type|— откроется PuTTY (COM1). На первый вопрос введите
bir nechta portni birdan sozlaydi.|configures several ports at once.|настраивает сразу несколько портов.
Endi switch ikki alohida tarmoqqa bo'lindi.|Now the switch is split into two separate networks.|Теперь коммутатор разделён на две отдельные сети.
Har bir VLAN va unga tegishli portlar ro'yxati chiqadi.|It lists each VLAN and its ports.|Выводится список VLAN и их портов.
PC1 va PC2 ikkalasi VLAN 10 da.|PC1 and PC2 are both in VLAN 10.|PC1 и PC2 оба в VLAN 10.
IP manzillar bir tarmoqda bo'lsa ham, PC3 boshqa VLAN da — switch kadrlarni u yerga o'tkazmaydi.|Although the IP addresses are in one network, PC3 is in another VLAN: the switch does not pass frames there.|Хотя IP-адреса в одной сети, PC3 находится в другом VLAN: коммутатор не передаёт туда кадры.
Bitta VLAN bir nechta switch bo'ylab ishlashi uchun switchlar orasidagi port|For one VLAN to work across several switches, the port between them is set to|Чтобы один VLAN работал на нескольких коммутаторах, порт между ними переводят в режим
rejimiga o'tkaziladi: unda kadrlar 802.1Q yorlig'i (VLAN raqami) bilan o'tadi. Maqsad: server xonasidagi Admin-PC 214-xonadagi PC1 bilan (VLAN 10) gaplashsin.|mode, where frames carry an 802.1Q tag (the VLAN number). The goal: Admin-PC in the server room talks to PC1 in room 214 (VLAN 10).|: кадры идут с меткой 802.1Q (номер VLAN). Цель: Admin-PC в серверной общается с PC1 в кабинете 214 (VLAN 10).
O'qituvchi kompyuteri →|Teacher's computer →|Компьютер преподавателя →
Konsol kabeli: Admin-PC|Console cable: Admin-PC|Консольный кабель: Admin-PC
(PC1, 214-xona)|(PC1, room 214)|(PC1, кабинет 214)
Admin-PC ga IP:|IP for Admin-PC:|IP для Admin-PC:
Admin-PC → Xabarlar → PC1 ga xabar yuboring|Admin-PC → Messages → send a message to PC1|Admin-PC → Сообщения → отправьте сообщение на PC1
Server xonasidagi qutidan havorang kabelni oling.|Take the light blue cable from the box in the server room.|Возьмите голубой кабель из коробки в серверной.
Admin-PC ga qarab|Look at Admin-PC and press|Посмотрите на Admin-PC и нажмите
Admin-PC ga o'tiring → IP Configuration.|Sit at Admin-PC → IP Configuration.|Сядьте за Admin-PC → IP Configuration.
Kadr SW2 → trunk (VLAN 10 yorlig'i bilan) → SW1 → PC1 yo'lidan o'tadi.|The frame goes SW2 → trunk (with a VLAN 10 tag) → SW1 → PC1.|Кадр идёт SW2 → транк (с меткой VLAN 10) → SW1 → PC1.
PC1 monitorida bildirishnoma chiqadi.|A notification appears on the PC1 monitor.|На мониторе PC1 появится уведомление.
Bu mashg'ulotda 215-xonadagi|In this lesson you equip the|На этом занятии вы сами оснащаете
bo'sh 42U shkafni|empty 42U rack|пустую стойку 42U
o'zingiz jihozlaysiz: do'kondan router, kommutator va server sotib olasiz, ularni shkafga o'rnatib vint bilan mahkamlaysiz, kabel tortasiz va sozlaysiz. Tayyor shkafga (R2, SW2, Server0) tegmaydi — o'zingizning yangi shkafingiz bilan ishlaysiz.|in room 215 yourself: buy a router, a switch and a server, mount them in the rack with screws, run the cables and configure them. The ready rack (R2, SW2, Server0) is not touched: you work with your own new rack.|в кабинете 215: покупаете маршрутизатор, коммутатор и сервер, крепите их винтами в стойке, прокладываете кабели и настраиваете. Готовая стойка (R2, SW2, Server0) не затрагивается: вы работаете со своей новой.
Do'kondan router, kommutator va server sotib oling|Buy a router, a switch and a server in the shop|Купите в магазине маршрутизатор, коммутатор и сервер
Server xonasida stol yonidagi|In the server room, by the desk, look at the|В серверной у стола посмотрите на
. Bir nechta narxdagi modellar bor: bu mashg'ulot uchun eng arzonini olsangiz ham bo'ladi.|. There are models at several prices: the cheapest one is enough for this lesson.|. Есть модели по разной цене: для занятия хватит самой дешёвой.
Uchalasini ham yangi shkafga o'rnating va vint bilan mahkamlang|Mount all three in the new rack and fasten them with screws|Установите все три в новую стойку и закрепите винтами
Kabel: router ↔ kommutator|Cable: router ↔ switch|Кабель: маршрутизатор ↔ коммутатор
Kabel: kommutator ↔ server|Cable: switch ↔ server|Кабель: коммутатор ↔ сервер
Router sozlash:|Configure the router:|Настройка маршрутизатора:
Serverdan routerga|From the server to the router:|С сервера на маршрутизатор:
/ 255.255.255.0, shlyuz|/ 255.255.255.0, gateway|/ 255.255.255.0, шлюз
Stoldagi qutini ombur bilan oching, qurilmani shkafga olib boring (|Open the box on the desk with the pliers, take the device to the rack (|Вскройте коробку на столе клещами, отнесите устройство к стойке (
) va bo'sh U ni tanlang. So'ng gaykalar, qisqich va 4 ta vint: ekrandagi yo'riqnoma har bir qadamni ko'rsatadi. Mahkamlangach qurilma yonadi.|) and choose a free U. Then cage nuts, the clamp and 4 screws: the on-screen guide shows every step. Once fastened, the device turns on.|) и выберите свободный U. Затем гайки, зажим и 4 винта: подсказки на экране покажут каждый шаг. После крепления устройство включится.
Kabel stendidan (server xonasi) kabel oling → shkafga qarab|Take a cable from the cable stand (server room) → look at the rack and press|Возьмите кабель со стенда (серверная) → посмотрите на стойку и нажмите
→ routerning portini, so'ng kommutatorning portini tanlang.|→ choose the router port, then the switch port.|→ выберите порт маршрутизатора, затем порт коммутатора.
Yana bitta kabel oling; ikkinchi uchi serverning tarmoq kartasiga ulanadi.|Take one more cable; its other end goes into the server's network card.|Возьмите ещё один кабель; второй конец подключается к сетевой карте сервера.
→ router konsoli. Cisco ISR 4321 va 4331 da port|→ router console. On the Cisco ISR 4321 and 4331 the port is|→ консоль маршрутизатора. На Cisco ISR 4321 и 4331 порт
, 2951 da|, on the 2951|, на 2951
(switchga ulangan port).|(the port connected to the switch).|(порт, подключённый к коммутатору).
→ serverning KVM konsoli.|→ the server's KVM console.|→ KVM-консоль сервера.
Javob kelsa — jihozlaringiz to'g'ri o'rnatilgan, kabellar ulangan va sozlangan.|If a reply comes, your equipment is mounted, cabled and configured correctly.|Если ответ пришёл, оборудование установлено, подключено и настроено правильно.
Bino bir necha qavatdan iborat: har qavatdagi xonalarning o'z|The building has several floors: the rooms on each floor have their own|В здании несколько этажей: у кабинетов каждого этажа свой
kommutatori|switch|коммутатор
devor shkafida turadi, ulardan|in a wall cabinet, and from it an|в настенном шкафу, и от него
kabeli zinapoya yonidagi kabel lotogi orqali server xonasidagi asosiy kommutatorga (SW2) boradi. Bu mashg'ulotda 1-qavatdagi|cable runs through the cable tray by the stairs to the main switch (SW2) in the server room. In this lesson you connect, on the 1st floor,|-кабель идёт по лотку у лестницы к главному коммутатору (SW2) в серверной. На этом занятии вы подключаете на 1-м этаже
ni tarmoqqa ulaysiz: kommutatorni sotib olib, qo'lda pastga olib tushasiz, shkafga o'rnatasiz, kompyuterlarni ulaysiz va server bilan aloqani tekshirasiz.|to the network: you buy a switch, carry it downstairs, mount it in the cabinet, connect the computers and check the link to the server.|к сети: покупаете коммутатор, несёте его вниз, ставите в шкаф, подключаете компьютеры и проверяете связь с сервером.
215-xonadagi do'kondan kommutator (switch) sotib oling|Buy a switch in the shop in room 215|Купите коммутатор (switch) в магазине в кабинете 215
Server xonasidagi|In the server room, the|В серверной:
. Cisco Catalyst 2960 yetarli.|. A Cisco Catalyst 2960 is enough.|. Достаточно Cisco Catalyst 2960.
Kommutatorni 1-qavatdagi|Mount and fasten the switch on the 1st floor, in the|Установите и закрепите коммутатор на 1-м этаже:
ga o'rnating va mahkamlang|.|.
ni shu kommutatorga ulang (to'g'ri kabel)|— connect them to this switch (straight-through cable)|— подключите к этому коммутатору (прямой кабель)
Uplink: 114-xona kommutatori ↔ server xonasidagi|Uplink: room 114 switch ↔ server room|Uplink: коммутатор кабинета 114 ↔ серверная,
(maska 255.255.255.0)|(mask 255.255.255.0)|(маска 255.255.255.0)
PC11 dan server xonasidagi Server0 ga|From PC11 to Server0 in the server room:|С PC11 на Server0 в серверной:
Stoldagi qutini oching (ombur o'zi tanlanadi). Qurilma qo'lingizda: xonaning orqa eshigidan yo'lakka chiqing, yo'lak oxiridagi yashil|Open the box on the desk (the pliers are selected for you). With the device in your hands, leave through the back door into the corridor; at its end, by the green|Вскройте коробку на столе (клещи выберутся сами). С устройством в руках выйдите через заднюю дверь в коридор; в его конце у зелёного знака
ZINAPOYA|STAIRS|ЛЕСТНИЦА
belgisidan pastga —|sign, go down to the|спуститесь на
ga tushing. 114-xonada eshik yonidagi devor shkafiga qarang: yashil joy ko'rinadi →|. In room 114 look at the wall cabinet by the door: a green slot is visible →|. В кабинете 114 посмотрите на настенный шкаф у двери: видно зелёное место →
, so'ng gaykalar, qisqich va vintlar.|, then cage nuts, the clamp and screws.|, затем гайки, зажим и винты.
Kabel stendidan kabel oling (215-xona yoki 214-xona), kompyuter tizim blokining orqasidagi portga va shkafdagi kommutatorning bo'sh FastEthernet portiga ulang.|Take a cable from the cable stand (room 215 or 214), connect it to the port at the back of the computer and to a free FastEthernet port of the switch in the cabinet.|Возьмите кабель со стенда (кабинет 215 или 214), подключите к порту сзади компьютера и к свободному порту FastEthernet коммутатора в шкафу.
Kesishgan (yoki «Avto») kabelni kommutatorning|Plug a crossover (or “Auto”) cable into the switch port|Подключите перекрёстный (или «Авто») кабель к порту коммутатора
portiga ulang, kabelni qo'lda ushlagancha zinapoyadan 2-qavatga chiqing va 215-xonadagi server shkafiga (SW2) qarab|, take the stairs to the 2nd floor with the cable in your hand, look at the server rack (SW2) in room 215 and press|, с кабелем в руке поднимитесь по лестнице на 2-й этаж, посмотрите на серверную стойку (SW2) в кабинете 215 и нажмите
→ bo'sh port. Kabel yurgan yo'lingiz bo'ylab — zinapoyadan yotadi.|→ a free port. The cable lies along the path you walked, down the stairs.|→ свободный порт. Кабель ляжет по вашему пути, по лестнице.
Kompyuterga o'tiring → IP Configuration (yoki Command Prompt'da|Sit at the computer → IP Configuration (or in the Command Prompt|Сядьте за компьютер → IP Configuration (или в Command Prompt
Paket yo'li: PC11 → 114-xona kommutatori → kabel lotogi → SW2 (215-xona) → Server0. Javob kelsa, qavatlararo tarmoq ishlayapti. Xohlasangiz xuddi shunday 3-qavatdagi 314-xonani ham ulang.|Packet path: PC11 → room 114 switch → cable tray → SW2 (room 215) → Server0. If a reply comes, the network between floors works. You can connect room 314 on the 3rd floor the same way.|Путь пакета: PC11 → коммутатор кабинета 114 → лоток → SW2 (кабинет 215) → Server0. Если ответ пришёл, сеть между этажами работает. Так же можно подключить кабинет 314 на 3-м этаже.
Kabel stendi — rulondan kabel tanlang|Cable stand — choose a cable from a reel|Кабельный стенд — выберите кабель с катушки
Kategoriya|Category|Категория
Chastota|Frequency|Частота
Maks. tezlik|Max speed|Макс. скорость
Maks. masofa|Max distance|Макс. длина
Qayerda ishlatiladi|Where it is used|Где применяется
10 Gbit/s (55 m gacha)|10 Gbit/s (up to 55 m)|10 Гбит/с (до 55 м)
Narx va tezlik nisbati eng yaxshi|Best balance of price and speed|Лучшее соотношение цены и скорости
Rasmiy standart emas (aslida CAT6A)|Not an official standard (really CAT6A)|Не официальный стандарт (на деле CAT6A)
Shovqinli joylar, server xonasi|Places with interference, server rooms|Места с помехами, серверная
Ma'lumotlar markazlari|Data centres|Центры обработки данных
Avval rulonni tanlang.|Choose a reel first.|Сначала выберите катушку.
Konsol kabeli (rollover, havorang)|Console cable (rollover, light blue)|Консольный кабель (rollover, голубой)
Kompyuterning RS 232 porti ↔ switch/routerning Console porti — qurilmani sozlash uchun|Computer RS 232 port ↔ switch or router Console port, for configuring the device|Порт RS 232 компьютера ↔ порт Console коммутатора или маршрутизатора, для настройки
Kabel qutisidan kesishgan (to'q sariq) kabelni oling|Take a crossover (orange) cable from the cable box|Возьмите из коробки перекрёстный (оранжевый) кабель
SW1 — xonaning orqa devori yonidagi stol ustida (yozuvi bor). Kabelni PC1 orqasidan olib boring. Boshqa bo'sh portga ulasangiz ham ishlaydi.|SW1 stands on the desk by the back wall of the room (it is labelled). Run the cable from the back of PC1. Any other free port works too.|SW1 стоит на столе у задней стены (подписан). Ведите кабель от задней панели PC1. Подойдёт и любой другой свободный порт.
→ SW2 Gig0/2. Boshqa bo'sh port ham bo'ladi.|→ SW2 Gig0/2. Any other free port is fine too.|→ SW2 Gig0/2. Подойдёт и другой свободный порт.
Router va kommutator har xil turdagi qurilma, shuning uchun to'g'ri (ko'k) kabel. Uni server xonasidagi stenddan oling, shkafga qarab|A router and a switch are devices of different types, so the cable is straight (blue). Take it from the stand in the server room, look at the rack, press|Маршрутизатор и коммутатор — устройства разных типов, поэтому кабель прямой (синий). Возьмите его на стенде в серверной, посмотрите на шкаф, нажмите
bosing va yuqorida yozilgan portlarga ulang.|and plug it into the ports listed above.|и подключите к портам, указанным выше.
Yana bitta to'g'ri kabel oling: bir uchi kommutatorning bo'sh portiga, ikkinchisi serverning tarmoq kartasiga ulanadi.|Take one more straight cable: one end goes into a free switch port, the other into the server's network card.|Возьмите ещё один прямой кабель: один конец — в свободный порт коммутатора, другой — в сетевую карту сервера.
→ router konsoli. IP kommutatorga ulangan portga yoziladi. Port nomi har bir routerda har xil bo'ladi, sizniki yuqorida ko'rsatilgan.|→ the router console. The IP goes on the port that is connected to the switch. Port names differ from router to router; yours is shown above.|→ консоль маршрутизатора. IP задают на порту, подключённом к коммутатору. Имена портов у маршрутизаторов разные, ваш указан выше.
Kabel stendidan kabel oling (215-xona yoki 214-xona), kompyuter tizim blokining orqasidagi portga va shkafdagi kommutatorning istalgan bo'sh portiga ulang.|Take a cable from the cable stand (room 215 or 214) and plug it into the port at the back of the computer and into any free port of the switch in the cabinet.|Возьмите кабель на стенде (кабинет 215 или 214) и подключите к порту сзади компьютера и к любому свободному порту коммутатора в шкафу.
Ikki kommutator bir xil turdagi qurilma, shuning uchun kesishgan (to'q sariq) kabel. Uning bir uchini 114-xona kommutatorining bo'sh portiga ulang, kabelni qo'lda ushlagancha zinapoyadan 2-qavatga chiqing va 215-xonadagi server shkafiga (SW2) qarab|Two switches are devices of the same type, so the cable is crossover (orange). Plug one end into a free port of the switch in room 114, carry the cable up the stairs to the 2nd floor, look at the server rack (SW2) in room 215 and press|Два коммутатора — устройства одного типа, поэтому кабель перекрёстный (оранжевый). Подключите один конец к свободному порту коммутатора в кабинете 114, поднимитесь с кабелем на 2-й этаж, посмотрите на серверный шкаф (SW2) в кабинете 215 и нажмите
SW2 oddiy kommutator: u kabelga quvvat bermaydi.|SW2 is an ordinary switch: it puts no power on the cable. A|SW2 — обычный коммутатор: питания по кабелю он не даёт. Коммутатор
kommutator esa kameraga tarmoq kabelining o'zidan tok beradi. Uni 42U shkafga o'rnatib, SW2 ga ulang. Kabel turi olgan modelingizga bog'liq: TP-Link uchun to'g'ri, Cisco uchun kesishgan. Aynan qaysi biri kerakligi yuqoridagi ro'yxatda yozilgan.|switch powers the camera over the network cable itself. Mount it in the 42U rack and connect it to SW2. The cable depends on the model you bought: straight for TP-Link, crossover for Cisco. The list above says exactly which one you need.|питает камеру прямо по сетевому кабелю. Установите его в шкаф 42U и подключите к SW2. Кабель зависит от купленной модели: для TP-Link прямой, для Cisco перекрёстный. Какой именно нужен, написано в списке выше.
Noto'g'ri kabelni uzing|Unplug the wrong cable|Отключите неподходящий кабель
Shunga qarash|Look at it|Посмотреть на него
`;
export const RXS = [
  // xabarnomalarda qadam matni bo'laklarsiz, butun qator bo'lib chiqadi
  [/^Bir uchini (\S+) tizim blokining orqasidagi (\S+) ga ulang$/, { en: 'Plug one end into $2 at the back of $1', ru: 'Один конец подключите к $2 сзади $1' }],
  [/^Ikkinchi uchini (\S+) ning (\S+) iga ulang$/, { en: 'Plug the other end into $2 of $1', ru: 'Второй конец подключите к $2 на $1' }],
  [/^(\S+) ga IP manzil bering: (.+)$/, { en: 'Give $1 an IP address: $2', ru: 'Задайте IP-адрес для $1: $2' }], [/^(\S+) ga IP: (.+)$/, { en: 'IP for $1: $2', ru: 'IP для $1: $2' }],
  [/^Server xonasidagi qutidan to'g'ri kabel: (.+)$/, { en: 'Straight-through cable from the server room box: $1', ru: 'Прямой кабель из коробки в серверной: $1' }],
  [/^Kesishgan kabel: (.+)$/, { en: 'Crossover cable: $1', ru: 'Перекрёстный кабель: $1' }], [/^(\d+)\. (.{8,})$/, { en: '$1. $2', ru: '$1. $2' }]
];
