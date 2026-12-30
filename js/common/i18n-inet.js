// Internet mashg'uloti, rozetka montaji, kabel yo'lini chizish, HDMI, kuzatuv oynalari va telefon boshqaruvi lug'ati.
export const DATA = `
Menyu|Menu|Меню
To'liq ekran|Full screen|Во весь экран
To'liq ekrandan chiqish|Exit full screen|Выйти из полного экрана
Bino xaritasi|Building map|Карта здания
Bino xaritasi (M)|Building map (M)|Карта здания (M)
Sakrash|Jump|Прыжок
Chap barmoq|Left thumb|Левый палец
O'ng barmoq|Right thumb|Правый палец
Yurish. Oxirigacha surilsa, yuguradi|Walk. Push it all the way to run|Ходьба. До упора: бег
Ekranni suring: atrofga qarash. Narsaga teging: unga boradi|Swipe to look around. Tap a thing to walk to it|Проведите, чтобы осмотреться. Коснитесь предмета, чтобы подойти
Rozetka montaji va internet|Wall outlet and internet|Монтаж розетки и интернет
Rozetka va internet|Outlets and internet|Розетки и интернет
Devor rozetkasi, patch-panel, router|Wall outlet, patch panel, router|Розетка, патч-панель, роутер
Devor rozetkasi|Wall outlet|Настенная розетка
Patch-panel|Patch panel|Патч-панель
Router|Router|Роутер
Rozetka|Outlet|Розетка
Xonadagi rozetka ichida internet yo'q: u faqat|There is no internet inside a wall outlet: it is only|В самой розетке интернета нет: это лишь
liniyaning uchi|the end of a line|конец линии
. Rozetkaga ulangan kabel devor ichidan server xonasidagi|. The cable behind it runs inside the wall to the|. Кабель от неё идёт внутри стены к
patch-panelga|patch panel|патч-панели
(PP215) boradi. U yerda liniya qisqa kabel bilan|(PP215) in the server room. There a short cable links the line to the|(PP215) в серверной. Там линия коротким кабелем соединяется с
kommutatorga|switch|коммутатором
ulanadi, kommutator esa|, and the switch connects to the|, а коммутатор — с
routerga|router|роутером
, router provayderga. Bu mashg'ulotda rozetkani o'zingiz montaj qilasiz, ikki uchini ulaysiz va kompyuterda sayt ochasiz.|, the router to the provider. In this lesson you fit the outlet yourself, connect both ends and open a website on a computer.|, роутер с провайдером. В этом занятии вы сами смонтируете розетку, подключите оба конца и откроете сайт на компьютере.
Do'kondan|Buy a|Купите в магазине
devor rozetkasini|wall outlet|настенную розетку
oling|from the shop|.
215-xonadagi|In room 215:|В комнате 215:
Kabel va rozetka|Cable and outlets|Кабели и розетки
→ «Devor rozetkasi, 2 × RJ45».|→ "Wall outlet, 2 × RJ45".|→ «Настенная розетка, 2 × RJ45».
214-xona devoridagi bo'sh qutiga rozetkani|In the empty box on the wall of room 214|В пустой коробке на стене комнаты 214
montaj qiling|fit the outlet|смонтируйте розетку
Stoldan rozetkani oling, 214-xonaga boring: bo'sh qutilar sariq halqa bilan ko'rinadi. Qobiqni kesing, sakkiz simni|Take the outlet from the desk and go to room 214: empty boxes show a yellow ring. Strip the jacket, lay the eight wires in|Возьмите розетку со стола и идите в комнату 214: пустые коробки отмечены жёлтым кольцом. Снимите оболочку, уложите восемь жил по порядку
T568B|T568B|T568B
tartibida tering, mexanizmni vint bilan torting, ramkani qo'ying va tester bilan tekshiring.|order, screw in the mechanism, put on the frame and check with a tester.|, закрепите механизм винтами, поставьте рамку и проверьте тестером.
Server xonasida liniyani ulang:|Connect the line in the server room:|Подключите линию в серверной:
Rozetkaning ikkinchi uchi shu yerda. To'g'ri kabelning bir uchini PP215 ning rozetkangizdagi raqamli portiga (masalan|The other end of the outlet is here. Plug one end of a straight cable into the PP215 port with your outlet's number (for example|Второй конец розетки здесь. Один конец прямого кабеля вставьте в порт PP215 с номером вашей розетки (например
), ikkinchisini SW2 ning bo'sh portiga ulang. Bu qisqa kabel|), the other into a free port of SW2. This short cable is called a|), второй — в свободный порт SW2. Этот короткий кабель называется
patch-kord|patch cord|патч-корд
deyiladi.|.|.
ni o'z rozetkangizga ulang|: connect it to your outlet|подключите к своей розетке
To'g'ri kabelning bir uchini PC1 ga, ikkinchisini rozetkaning PP215 da ulangan portiga tiqing. Port chirog'i yonsa, butun yo'l ulangan.|Plug one end of a straight cable into PC1 and the other into the outlet port you connected at PP215. If the port light is on, the whole path is linked.|Один конец прямого кабеля вставьте в PC1, другой — в порт розетки, подключённый на PP215. Если индикатор горит, весь путь соединён.
Liniyani tekshiring: rozetkaga qarab|Check the line: look at the outlet and press|Проверьте линию: посмотрите на розетку и нажмите
Oynada butun yo'l ko'rinadi: kompyuter, rozetka, patch-panel va kommutator. Uzilgan joy bo'lsa, o'sha bo'g'in kulrang turadi.|The window shows the whole path: computer, outlet, patch panel and switch. A broken link stays grey.|В окне виден весь путь: компьютер, розетка, патч-панель и коммутатор. Разорванное звено остаётся серым.
PC1 da IP manzilni|On PC1 get the IP address|На PC1 получите IP-адрес
avtomatik|automatically|автоматически
oling (DHCP)|(DHCP)|(DHCP)
→ «Obtain an IP address automatically» → OK. Manzil, shlyuz va DNS serverni router o'zi beradi: 192.168.10.100 dan boshlab.|→ "Obtain an IP address automatically" → OK. The router hands out the address, gateway and DNS server, starting from 192.168.10.100.|→ «Obtain an IP address automatically» → OK. Адрес, шлюз и DNS-сервер выдаёт роутер, начиная с 192.168.10.100.
Internetni tekshiring:|Test the internet:|Проверьте интернет:
8.8.8.8 bino ichida emas, provayder tomonida. Javob kelsa, paket rozetkadan routergacha va undan internetga chiqib qaytgan.|8.8.8.8 is not in the building but on the provider's side. A reply means the packet went from the outlet to the router, out to the internet and back.|8.8.8.8 находится не в здании, а у провайдера. Если пришёл ответ, пакет прошёл от розетки до роутера, вышел в интернет и вернулся.
PC1 da|On PC1 open the|На PC1 откройте программу
Internet|Internet|Интернет
dasturini ochib,|app and visit|и зайдите на
saytiga kiring|.|.
Brauzer avval DNS serverdan sayt manzilini so'raydi, keyin sahifani yuklaydi. Ochilmasa, sahifaning o'zi qaysi sozlama yetishmasligini ko'rsatadi.|The browser first asks the DNS server for the site's address, then loads the page. If it fails, the page itself shows which setting is missing.|Браузер сначала спрашивает у DNS-сервера адрес сайта, затем загружает страницу. Если не открылось, сама страница покажет, какой настройки не хватает.
Ulangach kabel o'zi tartib bilan yotqiziladi va port chirog'i yashil yonadi — fizik (1-qatlam) aloqa bor.|Once connected, the cable lays itself neatly and the port light turns green: there is a physical (layer 1) link.|После подключения кабель аккуратно укладывается сам, индикатор порта загорается зелёным: физическая связь (уровень 1) есть.
, Gig0/1 ga ulang. So'ng yo'lak orqali server xonasiga yuring. Xohlasangiz yo'lda|, connect to Gig0/1. Then walk down the corridor to the server room. On the way you can press|, подключите к Gig0/1. Затем идите по коридору в серверную. По пути можно нажать
bilan kabel yo'lini devorga chizing; chizmasangiz, kabel shift ostidan o'zi tortiladi. Shkafga qarab|to draw the cable path on the wall; otherwise it runs under the ceiling by itself. Look at the rack and press|и начертить путь кабеля на стене; иначе он сам пройдёт под потолком. Посмотрите на шкаф и нажмите
→ bo'sh port. Kabel qavatlar orasida tik lotokdan, xonalarda devor bo'ylab kabel-kanalda yotadi.|→ a free port. Between floors the cable uses the vertical tray, in rooms it lies in trunking along the wall.|→ свободный порт. Между этажами кабель идёт в вертикальном лотке, в комнатах — в кабель-канале по стене.
Devor rozetkasini sotib oling|Buy the wall outlet|Купите настенную розетку
Asboblar qutisidan ombur va otvertkani oling|Take the pliers and screwdriver from the toolbox|Возьмите пассатижи и отвёртку из ящика
Ombur va otvertkani oling|Take the pliers and screwdriver|Возьмите пассатижи и отвёртку
Do'kon stolidan rozetkani oling|Take the outlet from the shop desk|Возьмите розетку со стола магазина
Stoldan rozetkani oling|Take the outlet from the desk|Возьмите розетку со стола
214-xonadagi sariq halqali qutiga qarab bosing|Look at a box with a yellow ring in room 214 and press|Посмотрите на коробку с жёлтым кольцом в комнате 214 и нажмите
Qobiq, simlar, mexanizm, ramka va sinovni bajaring|Do the jacket, wires, mechanism, frame and test|Выполните: оболочка, жилы, механизм, рамка и проверка
Ikkinchi uchini SW2 ning bo'sh portiga ulang|Plug the other end into a free port of SW2|Второй конец вставьте в свободный порт SW2
Rozetkani o'rnating|Fit the outlet|Установите розетку
Liniyani tekshiring|Check the line|Проверьте линию
IP ni avtomatik oling|Get the IP automatically|Получите IP автоматически
Saytni oching|Open the website|Откройте сайт
Qobiq|Jacket|Оболочка
Ikkala kabelning tashqi qobig'ini 3 sm kesib oling.|Strip 3 cm of the outer jacket from both cables.|Снимите 3 см внешней оболочки с обоих кабелей.
Hamma sim joyida|All wires are in place|Все жилы на месте
Bu simning kontakti boshqa. Moduldagi rangli belgiga qarang|This wire belongs to another contact. Look at the colour marks on the module|У этой жилы другой контакт. Смотрите на цветные метки модуля
Zarbli asbob bilan qisish|Punch down the wires|Обжать ударным инструментом
Sinov|Test|Проверка
Tester ulandi: simlar tekshirilmoqda|Tester connected: checking the wires|Тестер подключён: проверка жил
8 ta simning hammasi to'g'ri ulangan|All 8 wires are connected correctly|Все 8 жил подключены верно
Rozetka tomoni|Outlet side|Со стороны розетки
Patch-panel tomoni|Patch panel side|Со стороны патч-панели
Tayyor|Done|Готово
Oq-to'q sariq|White-orange|Бело-оранжевая
To'q sariq|Orange|Оранжевая
Oq-yashil|White-green|Бело-зелёная
Ko'k|Blue|Синяя
Oq-ko'k|White-blue|Бело-синяя
Yashil|Green|Зелёная
Oq-jigarrang|White-brown|Бело-коричневая
Jigarrang|Brown|Коричневая
Provayder terminali|Provider terminal|Терминал провайдера
· internet ishlayapti|· internet is working|· интернет работает
· R2 sozlanmagan|· R2 is not configured|· R2 не настроен
Internet yo'lini ko'rish|See the internet path|Посмотреть путь интернета
Internet qayerdan keladi|Where the internet comes from|Откуда приходит интернет
Provayder optik tolasi shu terminalga keladi. Undan kabel routerga (R2), so'ng kommutatorga (SW2), patch-panelga va devor ichidan xonalardagi rozetkalarga boradi.|The provider's fibre ends at this terminal. From it a cable goes to the router (R2), then to the switch (SW2), the patch panel and inside the walls to the outlets.|Оптика провайдера приходит в этот терминал. От него кабель идёт к роутеру (R2), затем к коммутатору (SW2), патч-панели и внутри стен к розеткам.
Optik liniya|Fibre line|Оптическая линия
Provayder signali bor, R2 ga ulangan|Provider signal present, linked to R2|Сигнал провайдера есть, подключён к R2
R2 ning Gig0/0/1 porti yoqilmagan|Port Gig0/0/1 of R2 is not enabled|Порт Gig0/0/1 на R2 не включён
Tashqi manzil|External address|Внешний адрес
R2 ga hali berilmagan|Not set on R2 yet|На R2 ещё не задан
Ichki manzillar bitta tashqi manzil bilan chiqadi|Inside addresses go out through one external address|Внутренние адреса выходят через один внешний
Yo'q: ichki kompyuterlar internetga chiqa olmaydi|Missing: inside computers cannot reach the internet|Нет: внутренние компьютеры не выйдут в интернет
Ichki tarmoq|Inside network|Внутренняя сеть
Shlyuz 192.168.10.1 berilmagan|Gateway 192.168.10.1 is not set|Шлюз 192.168.10.1 не задан
Kompyuterlarga manzilni o'zi tarqatadi|Gives addresses to computers by itself|Сам раздаёт адреса компьютерам
Manzillar qo'lda beriladi|Addresses are set by hand|Адреса задаются вручную
R2 ni internetga sozlash|Set up R2 for the internet|Настроить R2 для интернета
R2 sozlandi: internet tayyor|R2 is set up: the internet is ready|R2 настроен: интернет готов
Buyruqlar|Commands|Команды
Sayt manzili|Site address|Адрес сайта
Yangilash|Reload|Обновить
Ochish|Open|Открыть
Sayt ochilmoqda…|Opening the site…|Сайт открывается…
Sayt ishlayapti|The site is up|Сайт работает
Saytga ulanib bo'lmadi|Could not open the site|Не удалось открыть сайт
Bunday sayt topilmadi yoki DNS server javob bermadi|No such site, or the DNS server did not answer|Такого сайта нет или DNS-сервер не ответил
Shlyuz bor, lekin javob kelmadi: 215-xonadagi provayder terminalida internet holatini tekshiring|There is a gateway but no reply: check the provider terminal in room 215|Шлюз есть, но ответа нет: проверьте терминал провайдера в комнате 215
Kabel ulanmagan yoki liniya ishlamayapti|The cable is unplugged or the line is dead|Кабель не подключён или линия не работает
Yo'q: IP Configuration da avtomatik olishni yoqing|Missing: turn on automatic addressing in IP Configuration|Нет: включите автополучение в IP Configuration
Yo'q: boshqa tarmoqqa chiqib bo'lmaydi|Missing: other networks cannot be reached|Нет: в другие сети не выйти
Yo'q: sayt nomini manzilga aylantirib bo'lmaydi|Missing: site names cannot be resolved|Нет: имя сайта не превратить в адрес
Tarmoqqa ulangan|Connected to the network|Подключён к сети
Qayta urinish|Try again|Повторить
Manzilni yozing yoki yuqoridagi saytlardan birini tanlang|Type an address or pick a site above|Введите адрес или выберите сайт выше
Buxoro shahri. Talabalar uchun yangiliklar, dars jadvali va elektron xizmatlar.|Bukhara. News, timetable and online services for students.|Бухара. Новости, расписание и электронные услуги для студентов.
Dars jadvali|Timetable|Расписание
214-xona: Kompyuter tarmoqlari, juftlik 09:00 da|Room 214: Computer networks at 09:00|Комната 214: компьютерные сети в 09:00
Qabul|Admissions|Приём
Hujjatlar onlayn topshiriladi|Documents are accepted online|Документы принимаются онлайн
Kutubxona|Library|Библиотека
Elektron darsliklar: kutubxona.oxu.uz|E-textbooks: kutubxona.oxu.uz|Электронные учебники: kutubxona.oxu.uz
Elektron kutubxona|Electronic library|Электронная библиотека
Tarmoqqa oid darsliklar|Textbooks on networking|Учебники по сетям
Kompyuter tarmoqlari asoslari|Basics of computer networks|Основы компьютерных сетей
IP manzillash va subnetting|IP addressing and subnetting|IP-адресация и подсети
Strukturali kabel tizimlari|Structured cabling|Структурированные кабельные системы
Tarmoq xavfsizligi|Network security|Сетевая безопасность
PDF, 4 MB|PDF, 4 MB|PDF, 4 МБ
Internet tezligi|Internet speed|Скорость интернета
Kabel turi va uzunligiga qarab o'lchanadi|Measured from the cable type and length|Зависит от типа и длины кабеля
Wi-Fi orqali|Over Wi-Fi|По Wi-Fi
Devor bo'ylab|Along the wall|По стене
Polda|On the floor|По полу
Chizish|Draw|Чертить
Chizilmoqda|Drawing|Черчу
Kabel yo'li: devor bo'ylab kanalda yoki polda|Cable path: in trunking on the wall or on the floor|Путь кабеля: в канале по стене или по полу
Kabel yo'lini devorga chizish (L)|Draw the cable path on the wall (L)|Начертить путь кабеля на стене (L)
Kabel yo'lini devorga chizish (bir uchi ulangach).|Draw the cable path on the wall (once one end is plugged in).|Начертить путь кабеля на стене (когда один конец подключён).
: oxirgi nuqtani o'chirish|: remove the last point|: удалить последнюю точку
Avval kabelning bir uchini portga ulang, keyin yo'lini chizasiz|Plug one end into a port first, then draw the path|Сначала подключите один конец к порту, потом чертите путь
Devorga qarab nuqtalar qo'ying. Ikkinchi uchi ulanganda kabel shu chiziq bo'ylab o'zi tortiladi|Look at the wall and place points. When the other end is plugged in, the cable follows this line|Смотрите на стену и ставьте точки. Когда подключите второй конец, кабель ляжет по этой линии
Kabel yo'li|Cable path|Путь кабеля
Tortish|Lay the cable|Проложить
Devorga nuqtalar qo'ying. «Tortish» bosilsa, kabel o'zi ulanadi.|Place points on the wall. Press "Lay the cable" and it connects by itself.|Ставьте точки на стене. Нажмите «Проложить», и кабель подключится сам.
Devorga nuqtalar qo'ying. Ikkinchi qurilma yoniga yetganda «Tortish»ni bosing: kabel o'zi ulanadi|Place points on the wall. Near the second device press "Lay the cable": it connects by itself|Ставьте точки на стене. У второго устройства нажмите «Проложить»: кабель подключится сам
Kabel tortildi|Cable laid|Кабель проложен
Tahrirlash|Edit|Изменить
Yo'lini tahrirlash|Edit the path|Изменить путь
Yo'lini o'zgartirish|Change the path|Изменить путь
Bekor qilish (Ctrl+Z)|Undo (Ctrl+Z)|Отменить (Ctrl+Z)
Nuqta ko'chirilmoqda|Moving a point|Перемещение точки
Shu yerga qo'yish|Place here|Поставить сюда
Joyida qoldirish|Leave in place|Оставить на месте
Kabel nuqtasi|Cable point|Точка кабеля
Ko'chirish|Move|Переместить
Shu nuqtani o'chirish|Delete this point|Удалить эту точку
Kabel chizig'i|Cable line|Линия кабеля
Bu yerga nuqta qo'shish|Add a point here|Добавить точку здесь
Nuqta yoki chiziqqa qarang|Look at a point or the line|Смотрите на точку или линию
Kabel qayerdan boshlanadi?|Where does the cable start?|Откуда начинается кабель?
Ikkinchi uchi qayerga ulanadi?|Where does the other end go?|Куда подключить второй конец?
Yaqindan boshlab. Tanlaganingizdan keyin kabel chizilgan yo'l bo'ylab o'zi tortiladi.|Nearest first. After you choose, the cable is laid along your line.|Сначала ближайшие. После выбора кабель ляжет по вашей линии.
eng yaqini|nearest|ближайший
Chizishni davom ettirish|Keep drawing|Продолжить чертить
Birinchi nuqta yonida bu kabelga mos bo'sh port yo'q. Nuqtani qurilma yoniga qo'ying|No free matching port near the first point. Place it next to a device|Рядом с первой точкой нет свободного подходящего порта. Поставьте её у устройства
Oxirgi nuqta yonida bu kabelga mos bo'sh port yo'q. Chiziqni ikkinchi qurilma yonigacha davom ettiring|No free matching port near the last point. Continue the line to the second device|Рядом с последней точкой нет свободного подходящего порта. Продолжите линию до второго устройства
Avval qo'lingizdagi kabelni qo'ying|Put down the cable in your hand first|Сначала положите кабель, который держите
Kabel avvalgi yo'liga qaytdi|The cable is back on its old path|Кабель вернулся на прежний путь
Kabel yechildi. Chizishni davom ettiring|Cable removed. Continue drawing|Кабель снят. Продолжайте чертить
Nuqtaga qarab E bosing: ko'chiriladi. Chiziq ustida E: yangi nuqta. Tugagach — Tortish|Look at a point and press E to move it. E on the line adds a point. Then lay the cable|Смотрите на точку и нажмите E, чтобы переместить. E на линии добавит точку. Затем «Проложить»
Devorga nuqtalar qo'ying, keyin Tortish tugmasini bosing|Place points on the wall, then press "Lay the cable"|Поставьте точки на стене, затем нажмите «Проложить»
O'zgarishlar bekor qilindi|Changes discarded|Изменения отменены
Chizish bekor qilindi|Drawing cancelled|Черчение отменено
Nuqta qo'yish|Place a point|Поставить точку
Oxirgisini o'chirish|Remove the last one|Удалить последнюю
Tugatish|Finish|Закончить
Devorga qarang|Look at a wall|Смотрите на стену
Devorga yaqinroq boring|Move closer to the wall|Подойдите ближе к стене
Zinapoyada chizib bo'lmaydi: kabel lotokdan o'tadi|You cannot draw on the stairs: the cable uses the tray|На лестнице чертить нельзя: кабель идёт в лотке
Eshik o'rni: sal chetroqqa qarang|A doorway: look a little to the side|Дверной проём: смотрите чуть в сторону
Bu joy band: bo'sh devorga qarang|This spot is taken: look at empty wall|Место занято: смотрите на свободную стену
plintus|skirting|плинтус
rozetka balandligi|outlet height|высота розеток
stol usti|desk height|над столом
eshik usti|above the door|над дверью
shift osti|under the ceiling|под потолком
HDMI ulash|Connect HDMI|Подключить HDMI
HDMI kabel: televizorda nima ko'rinsin|HDMI cable: what to show on the TV|HDMI-кабель: что показать на телевизоре
HDMI kabelni uzish|Unplug the HDMI cable|Отключить HDMI-кабель
HDMI kabel uzildi|HDMI cable unplugged|HDMI-кабель отключён
Hozir ulangan|Connected now|Подключено
Shu kompyuterning ekrani: buyruqlar va dasturlar|This computer's screen: commands and apps|Экран этого компьютера: команды и программы
Serverning KVM ekrani|The server's KVM screen|KVM-экран сервера
Konsol noutbuki|Console laptop|Консольный ноутбук
Kim qaysi qurilmani sozlayotgan bo'lsa, o'sha ekran|The screen of whoever is configuring a device|Экран того, кто настраивает устройство
Kuzatuv kameralari|Security cameras|Камеры наблюдения
Hamma kameraning jonli tasviri|Live view of all cameras|Живое изображение всех камер
Kamera ulanmagan|No camera connected|Камера не подключена
Hozir hech kim qurilma sozlamayapti.|Nobody is configuring a device right now.|Сейчас никто не настраивает устройство.
Televizor kameralarga ulandi|TV connected to the cameras|Телевизор подключён к камерам
Televizor konsolga ulandi|TV connected to the console|Телевизор подключён к консоли
Ko'rish burchagi|Viewing angle|Угол обзора
Tarmoq manzili|Network address|Сетевой адрес
Qayerga yoziladi|Where it records|Куда записывается
Kamerani burish uchun tasvirni suring|Drag the picture to turn the camera|Потяните изображение, чтобы повернуть камеру
Quvvat|Power|Питание
Aloqa|Link|Связь
Yozuv|Recording|Запись
12 V adapter|12 V adapter|Адаптер 12 В
PoE, kabelning o'zidan|PoE, from the cable itself|PoE, по самому кабелю
Kabel PoE portdan kelishi kerak|The cable must come from a PoE port|Кабель должен идти от порта PoE
Kabel yoki port ishlamayapti|The cable or port is not working|Кабель или порт не работает
Berilmagan|Not set|Не задан
Hali boshlanmagan|Not started yet|Ещё не началась
Yozuv qurilmasi tanlanmagan|No recorder selected|Регистратор не выбран
Yozuv shu yerda saqlanadi|Recordings are kept here|Записи хранятся здесь
Tasvirni saqlash uchun o'ngdan Server0 yoki NVR ni tanlang.|Choose Server0 or an NVR on the right to store the video.|Чтобы сохранять видео, выберите справа Server0 или NVR.
Kamera serverni manzili orqali topadi, shuning uchun serverga ham IP kerak.|The camera finds the server by its address, so the server needs an IP too.|Камера находит сервер по адресу, поэтому серверу тоже нужен IP.
IP berish|Set an IP|Задать IP
Yozuvni ko'rish|Watch the recording|Смотреть запись
Kameralar holatini tekshirish|Check the cameras|Проверить камеры
Avval kontaktni toping|Find the contact first|Сначала найдите контакт
«Kabel va rozetka» bo'limini oching|Open the "Cable and outlets" section|Откройте раздел «Кабели и розетки»
Server xonasi kompyuteri (Admin-PC)|Server room computer (Admin-PC)|Компьютер серверной (Admin-PC)
`;
const r = (re, en, ru) => [re, { en, ru }];
export const RXS = [
  r(/^Qobiq (\d)$/, 'Jacket $1', 'Оболочка $1'), r(/^Ikkala kabelning tashqi qobig'ini 3 sm kesib oling\. Qoldi: (\d)$/, 'Strip 3 cm of the outer jacket from both cables. Left: $1', 'Снимите 3 см внешней оболочки с обоих кабелей. Осталось: $1'),
  r(/^(\S+): (\d)-qavat yo'lagi, zinapoya tomoni$/, '$1: floor $2 corridor, stairs side', '$1: коридор $2 этажа, у лестницы'),
  r(/^(\d)-kontaktga: (.+) sim$/, 'Contact $1: the $2 wire', 'Контакт $1: жила «$2»'),
  r(/^Rozetkani o'rnatish: (\d+)-xona$/, 'Fit the outlet: room $1', 'Монтаж розетки: комната $1'),
  r(/^· (\d+) sm, (.+) · (\d+) m$/, '· $1 cm, $2 · $3 m', '· $1 см, $2 · $3 м'), r(/^· (\d+) sm · (\d+) m$/, '· $1 cm · $2 m', '· $1 см · $2 м'),
  r(/^Bir uchini PP215 ning (\S+) portiga ulang$/, 'Plug one end into port $1 of PP215', 'Один конец вставьте в порт $1 на PP215'),
  r(/^Shlyuz (\S+), SW2 ga ulangan$/, 'Gateway $1, linked to SW2', 'Шлюз $1, подключён к SW2'),
  r(/^Televizor (\S+) ga ulandi$/, 'TV connected to $1', 'Телевизор подключён к $1'),
  r(/^(\S+) da IP manzil yo'q$/, '$1 has no IP address', 'У $1 нет IP-адреса'), r(/^(\S+) ga (\d+\.\d+\.\d+\.\d+) berildi$/, '$1 now has $2', '$1 получил $2'),
  r(/^(\d+) ta kadr yozilgan$/, '$1 frames recorded', 'Записано кадров: $1'), r(/^(\d+) m kabel$/, '$1 m of cable', '$1 м кабеля'), r(/^(\S+) ga yozilmoqda$/, 'Recording to $1', 'Запись на $1'),
  r(/^Kadrlar (\S+) ning diskiga tushadi\. .+$/, 'Frames go to the disk of $1. Watch them here or in the Cameras app on any computer.', 'Кадры сохраняются на диск $1. Смотрите их здесь или в программе «Камеры» на любом компьютере.'),
  r(/^(\d+) m kabel, (.+)$/, '$1 m of cable, $2', '$1 м кабеля, $2'),
  r(/^Kabel-kanal: (\d+) m xarid qilindi, kabel devor bo'ylab yopildi$/, 'Trunking: $1 m bought, the cable is covered along the wall', 'Кабель-канал: куплено $1 м, кабель закрыт вдоль стены')
];
