// Hisob, xonalar, xabarlar, do'kon (server xonasi) va umumiy laboratoriya boshqaruvi lug'ati.
export const DATA = `
Ishlatish|Use|Использовать
1-qavat|Floor 1|1-й этаж
2-qavat|Floor 2|2-й этаж
3-qavat|Floor 3|3-й этаж
To'g'ri (ko'k) kabelni oling|Take a straight-through (blue) cable|Возьмите прямой (синий) кабель
Kesishgan (to'q sariq) kabelni oling|Take a crossover (orange) cable|Возьмите перекрёстный (оранжевый) кабель
Konsol (havorang) kabelni oling|Take a console (light blue) cable|Возьмите консольный (голубой) кабель
Kabelning bir uchini ulang|Plug in one end of the cable|Подключите один конец кабеля
Kabelning ikkinchi uchini ulang|Plug in the other end of the cable|Подключите второй конец кабеля
Kabel portini tekshiring|Check the cable port|Проверьте порт кабеля
PuTTY da buyruqlarni yozing|Type the commands in PuTTY|Введите команды в PuTTY
Konsolni oching|Open the console|Откройте консоль
IP manzilni kiriting|Enter the IP address|Введите IP-адрес
Ping yuboring|Send a ping|Отправьте ping
Shkafda ishlang|Work at the rack|Работайте у шкафа
Do'kondan tanlang|Choose in the shop|Выберите в магазине
Xabar yuboring|Send a message|Отправьте сообщение
Xabarga javob yozing|Reply to the message|Ответьте на сообщение
Fayl yuboring|Send a file|Отправьте файл
Kommutatorni shkafga mahkamlang|Fix the switch in the cabinet|Закрепите коммутатор в шкафу
Stoldagi qutidan kommutatorni oling|Take the switch from the box on the table|Возьмите коммутатор из коробки на столе
Kabel stendi|Cable stand|Стенд с кабелями
Yetib keldingiz|You have arrived|Вы на месте
Zinapoyadan yuqoriga chiqing|Take the stairs up|Поднимитесь по лестнице
Zinapoyadan pastga tushing|Take the stairs down|Спуститесь по лестнице
shu yerda ishlayapti|is working here|работает здесь
Yo'l ko'rsatkichni yashirish|Hide the route guide|Скрыть указатель пути
Yo'l ko'rsatkichni yoqish|Show the route guide|Показать указатель пути
Krimper (RJ45 uchun)|RJ45 crimper|Обжимные клещи RJ45
Krimper|RJ45 crimper|Клещи RJ45
Kabel qobig'ini kesadi va uchiga RJ45 ulagichni siqadi. Kabel stendida ishlatiladi.|Cuts the cable jacket and crimps an RJ45 plug onto the end. Used at the cable stand.|Снимает оболочку кабеля и обжимает разъём RJ45. Используется у кабельного стенда.
Qurilmani shkafga o'rnatish uchun asboblar. Asbobni olsangiz u belbog'ingizga taqiladi; ekranning pastidagi paneldan yoki 1–5 tugmalari bilan qo'lga olasiz, 0 — qo'lni bo'shatish.|Tools for mounting devices in the rack. A tool you take goes on your belt; pick it up from the panel at the bottom or with keys 1–5, 0 empties your hand.|Инструменты для монтажа в шкаф. Взятый инструмент крепится на пояс; берите его с панели внизу или клавишами 1–5, 0 — освободить руку.
Yashil joyga o'rnatish|Install in the green slot|Установить в зелёное место
Joyni ro'yxatdan tanlash|Choose a slot from the list|Выбрать место из списка
Otvertka, shurupovyort, ombur, qisqichlar|Screwdriver, drill, pliers, crimpers|Отвёртка, шуруповёрт, пассатижи, клещи
Qarab joyni tanlang, so'ng E ni bosing|Look at a slot, then press E|Посмотрите на место и нажмите E
Qarab joyni tanlang, so'ng «Ishlatish»ni bosing|Look at a slot, then tap “Use”|Посмотрите на место и нажмите «Использовать»
Sariq belgi turgan shkafga yuring|Walk to the rack with the yellow marker|Идите к шкафу с жёлтой меткой
Bu jihozga shkafda bo'sh joy yo'q|There is no free space for this device in the rack|В шкафу нет места для этого устройства
O'zim tayyorlayman: RJ45 ni qisqich bilan siqish|I will make it myself: crimp the RJ45|Сделаю сам: обжать RJ45 клещами
Qobiqni kesish, 8 simni terish, siqish va testerda tekshirish|Strip the jacket, arrange 8 wires, crimp and test|Снять оболочку, разложить 8 жил, обжать и проверить тестером
Qanday kabel tayyorlaysiz?|Which cable will you make?|Какой кабель будете делать?
To'g'ri (straight-through) — T568B ↔ T568B|Straight-through — T568B ↔ T568B|Прямой (straight-through) — T568B ↔ T568B
Kesishgan (cross-over) — T568A ↔ T568B|Crossover — T568A ↔ T568B|Кроссовер (cross-over) — T568A ↔ T568B
Turli qurilmalar: kompyuter ↔ switch, switch ↔ router|Different devices: PC ↔ switch, switch ↔ router|Разные устройства: компьютер ↔ коммутатор, коммутатор ↔ маршрутизатор
Bir xil turdagilar: kompyuter ↔ kompyuter, switch ↔ switch|Same type: PC ↔ PC, switch ↔ switch|Одинаковые: компьютер ↔ компьютер, коммутатор ↔ коммутатор
Kabel tayyorlash|Making a cable|Изготовление кабеля
Qobiqni kesish|Strip the jacket|Снять оболочку
Simlarni terish|Arrange wires|Разложить жилы
Ulagich|Plug|Разъём
Siqish|Crimp|Обжать
Tester|Tester|Тестер
Qisqich pichog'i bilan kabel qobig'ini 2,5 sm kesing.|Cut 2.5 cm of the cable jacket with the crimper's blade.|Снимите 2,5 см оболочки лезвием клещей.
Ichida to'rt juft o'ralgan sim bor: ular kesilmasligi kerak.|Inside are four twisted pairs: do not cut them.|Внутри четыре витые пары: их нельзя повредить.
Hamma simlar joyida. Ulagichni kiydiring.|All wires are in place. Put the plug on.|Все жилы на месте. Наденьте разъём.
Ulagichni kiydirish|Put the plug on|Надеть разъём
Simlar tartibi (yordam)|Wire order (help)|Порядок жил (подсказка)
Bosing: simni chiqarish|Click to take the wire out|Нажмите, чтобы вынуть жилу
Ulagich qisqich uyasida. Dastani oxirigacha qising.|The plug is in the die. Squeeze the handles all the way.|Разъём в гнезде клещей. Сожмите ручки до конца.
Oltin kontaktlar simlarni teshib, kabelni ushlab qoladi.|The gold contacts pierce the wires and hold the cable.|Золотые контакты прокалывают жилы и держат кабель.
Dastani bosib turing|Press and hold the handles|Нажмите и держите ручки
A uchi tayyor. Endi kabelning ikkinchi uchi|End A is ready. Now the other end of the cable|Конец A готов. Теперь второй конец кабеля
Tester pinlarni birma-bir tekshiryapti…|The tester is checking the pins one by one…|Тестер проверяет контакты по очереди…
Kabel yaroqsiz: simlar tartibi standartga mos emas.|The cable is faulty: the wire order does not match the standard.|Кабель негоден: порядок жил не соответствует стандарту.
Uchini kesib, qaytadan siqish kerak. Tartibni «Simlar tartibi» dan qarab oling.|Cut the ends off and crimp again. See the order under “Wire order”.|Отрежьте концы и обожмите заново. Порядок смотрите в «Порядок жил».
Qaytadan boshlash|Start again|Начать заново
Tayyor: to'g'ri (straight-through) kabel.|Ready: a straight-through cable.|Готово: прямой (straight-through) кабель.
Tayyor: kesishgan (crossover) kabel.|Ready: a crossover cable.|Готово: кроссовер (crossover).
Kompyuter ↔ switch, switch ↔ router uchun.|For PC ↔ switch, switch ↔ router.|Для компьютер ↔ коммутатор, коммутатор ↔ маршрутизатор.
Kompyuter ↔ kompyuter, switch ↔ switch uchun.|For PC ↔ PC, switch ↔ switch.|Для компьютер ↔ компьютер, коммутатор ↔ коммутатор.
Kabelni qo'lga olish|Take the cable|Взять кабель
oq-to'q sariq|white-orange|бело-оранжевый
to'q sariq|orange|оранжевый
oq-yashil|white-green|бело-зелёный
ko'k|blue|синий
oq-ko'k|white-blue|бело-синий
yashil|green|зелёный
oq-jigarrang|white-brown|бело-коричневый
jigarrang|brown|коричневый
Avval tizimga kiring|Please sign in first|Сначала войдите в систему
Bosh sahifa|Home|Главная
Bu nickname band. Boshqasini tanlang|This nickname is taken. Choose another one|Этот ник занят. Выберите другой
Bunday foydalanuvchi topilmadi|No such user found|Такой пользователь не найден
Do'st qo'shildi|Friend added|Друг добавлен
Do'stlar|Friends|Друзья
Do'stlar bilan birga xonada ishlash uchun hisob kerak. Har bir nickname faqat bitta kishiga beriladi.|You need an account to work in a room with friends. Each nickname belongs to only one person.|Для совместной работы с друзьями нужна учётная запись. Каждый ник принадлежит только одному человеку.
Hozircha do'stlar yo'q. Nickname bo'yicha qo'shing.|No friends yet. Add them by nickname.|Друзей пока нет. Добавьте по нику.
Kutilmagan xatolik. Sahifani yangilab, qayta urinib ko'ring|Unexpected error. Refresh the page and try again|Непредвиденная ошибка. Обновите страницу и повторите попытку
Nickname|Nickname|Ник
Nickname 3–20 ta belgi: kichik lotin harflar, raqamlar va _|Nickname: 3–20 characters — lowercase Latin letters, digits and _|Ник: 3–20 символов — строчные латинские буквы, цифры и _
Nickname yoki parol noto'g'ri|Wrong nickname or password|Неверный ник или пароль
O'chirish|Delete|Удалить
O'zingizni qo'sha olmaysiz|You cannot add yourself|Нельзя добавить самого себя
Parol|Password|Пароль
Parol kamida 4 ta belgidan iborat bo'lsin|The password must have at least 4 characters|Пароль должен содержать не менее 4 символов
Parollar bir xil emas|Passwords do not match|Пароли не совпадают
Parolni takrorlang|Repeat the password|Повторите пароль
Qo'shilish|Join|Присоединиться
Qo'shish|Add|Добавить
Real vaqt serveriga ulanib bo'lmadi|Could not connect to the real-time server|Не удалось подключиться к серверу реального времени
Ro'yxatdan o'tish|Sign up|Регистрация
Serverga ulanib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring|Could not reach the server. Check your internet connection and try again|Не удалось подключиться к серверу. Проверьте интернет и повторите попытку
Siz bu xonadan chiqarilgansiz|You have been removed from this room|Вас удалили из этой комнаты
Tizimdan chiqdingiz|You signed out|Вы вышли из системы
Tizimga kirish|Sign in|Вход в систему
VR sxema laboratoriyasi|VR circuit lab|VR-лаборатория схем
VR tarmoq laboratoriyasi|VR network lab|VR-лаборатория сетей
Xona topilmadi|Room not found|Комната не найдена
Yangi hisob|New account|Новая учётная запись
Yopish|Close|Закрыть
do'stingizning nickname i|your friend's nickname|ник вашего друга
nickname (masalan: azizbek_01)|nickname (e.g. azizbek_01)|ник (например: azizbek_01)
(siz)|(you)|(вы)
Birga ishlaymiz!|Let's work together!|Работаем вместе!
Birgalikda ishlash|Work together|Совместная работа
Boshqalarning kursorlarini yashirish|Hide other people's cursors|Скрыть курсоры других
Chat|Chat|Чат
Chiqarilganlar|Removed|Удалённые
Demo rejim: faqat shu brauzerning boshqa tablari bilan ishlaydi|Demo mode: works only with other tabs of this browser|Демо-режим: работает только с другими вкладками этого браузера
Do'stni taklif qilish|Invite a friend|Пригласить друга
Egasi|Owner|Владелец
Faqat siz tahrirlaysiz, boshqalar kuzatadi|Only you edit, the others watch|Редактируете только вы, остальные наблюдают
Foydalanuvchi qo'shish|Add a user|Добавить пользователя
Hamma tahrirlay oladi|Everyone can edit|Все могут редактировать
Havola nusxalandi|Link copied|Ссылка скопирована
Hozircha xabar yo'q|No messages yet|Сообщений пока нет
Kirish uchun avval tizimga kirishingiz so'raladi.|You will be asked to sign in first.|Сначала потребуется войти в систему.
Ko'rinish (faqat sizda)|Display (only for you)|Отображение (только у вас)
Kod nusxalandi|Code copied|Код скопирован
Kodni nusxalash|Copy the code|Скопировать код
Kursori yashirilgan: ko'rsatish|Cursor hidden: show|Курсор скрыт: показать
Kursorini hammada yashirish|Hide the cursor for everyone|Скрыть курсор у всех
Kuzatuvchi|Viewer|Наблюдатель
Nusxalang:|Copy this:|Скопируйте:
O'chiq bo'lsa, faqat siz ruxsat berganlar|When off, only people you allow can edit|Если выключено, редактировать могут только те, кому вы разрешили
Odamlar|People|Люди
Rad etish|Decline|Отклонить
Ruxsat berish|Allow|Разрешить
Ruxsat so'rovlari|Permission requests|Запросы разрешений
Ruxsat yo'q: xona egasi sizga tahrirlashga ruxsat bermagan. «Xona» → «Ruxsat so'rash».|No permission: the room owner has not allowed you to edit. Use "Room" → "Request permission".|Нет доступа: владелец комнаты не разрешил вам редактировать. «Комната» → «Запросить разрешение».
Siz xona egasi tomonidan xonadan chiqarildingiz|The room owner removed you from the room|Владелец комнаты удалил вас из комнаты
Sizga tahrirlash ruxsati berildi|You have been given permission to edit|Вам дали разрешение на редактирование
So'rov xona egasiga yuborildi|The request was sent to the room owner|Запрос отправлен владельцу комнаты
So'rov yuborilgan, egasining javobini kuting|The request has been sent, wait for the owner's answer|Запрос отправлен, дождитесь ответа владельца
Sozlamalar|Settings|Настройки
Tahrirchi|Editor|Редактор
Tahrirlash ruxsati bilan|With permission to edit|С правом редактирования
Tahrirlash ruxsati olindi: endi faqat kuzatasiz|Edit permission removed: you can only watch now|Право редактирования снято: теперь вы только наблюдаете
Tahrirlash ruxsatini olish|Take away edit permission|Забрать право редактирования
Tahrirlash uchun ruxsat so'rash|Request permission to edit|Запросить разрешение на редактирование
Tahrirlashga ruxsat berish|Allow editing|Разрешить редактирование
Taklif|Invite|Пригласить
Ulashish|Share|Поделиться
XONA KODI|ROOM CODE|КОД КОМНАТЫ
Xabar yozing|Type a message|Введите сообщение
Xona egasi xonani yopdi|The room owner closed the room|Владелец закрыл комнату
Xona kodi|Room code|Код комнаты
Xona sozlamalari|Room settings|Настройки комнаты
Xona yopildi|The room was closed|Комната закрыта
Xonadan chiqarish|Remove from the room|Удалить из комнаты
Xonadan chiqdingiz|You left the room|Вы вышли из комнаты
Xonaga kirish uchun tizimga kiring|Sign in to join the room|Войдите, чтобы присоединиться к комнате
Xonani hamma uchun yopasizmi?|Close the room for everyone?|Закрыть комнату для всех?
Xonani qulflash|Lock the room|Заблокировать комнату
Xonani yopish|Close the room|Закрыть комнату
Yangi xona yaratish|Create a new room|Создать новую комнату
Yaratilmoqda…|Creating…|Создаётся…
Yuborish|Send|Отправить
XONA|ROOM|КОМНАТА
Xonaga kirish|Join the room|Войти в комнату
Xonadan chiqish|Leave the room|Выйти из комнаты
Yetkazilgan qutilar|Delivered boxes|Доставленные коробки
O'rnatilgan jihozlar|Installed equipment|Установленное оборудование
Do'kon|Shop|Магазин
Do'kon (server xonasi jihozlari)|Shop (server room equipment)|Магазин (оборудование серверной)
DO'KON|SHOP|МАГАЗИН
DO'KON · yetkazib berish|SHOP · delivery|МАГАЗИН · доставка
Server xonasi uchun jihozlarni tanlang. Sotib olingan qurilma quti ichida stolga keladi — uni shkafga o'rnatib, mahkamlab, kabel tortib, sozlaysiz.|Choose equipment for the server room. A purchased device arrives in a box on the desk — you mount it in the rack, secure it, run cables and configure it.|Выберите оборудование для серверной. Купленное устройство приходит в коробке на стол — вы устанавливаете его в шкаф, закрепляете, прокладываете кабели и настраиваете.
Routerlar|Routers|Маршрутизаторы
Kommutatorlar va xavfsizlik|Switches and security|Коммутаторы и безопасность
Serverlar|Servers|Серверы
Shkaf jihozlari|Rack accessories|Аксессуары для шкафа
Sotib olish|Buy|Купить
Mablag' yetarli emas|Not enough funds|Недостаточно средств
Server shkafi · 42U|Server rack · 42U|Серверный шкаф · 42U
Shkaf (yuqoridan pastga: 42 → 1)|Rack (top to bottom: 42 → 1)|Шкаф (сверху вниз: 42 → 1)
Shkaf bo'sh.|The rack is empty.|Шкаф пуст.
Quti yo'q. Avval do'kondan qurilma sotib oling (stol yonida E).|No boxes. First buy a device in the shop (E next to the desk).|Коробок нет. Сначала купите устройство в магазине (E у стола).
Keyingi qadam: kabel stendidan kabel olib (E), shkafga qaytib E — portlarga ulang. Router va kommutatorni C tugmasi bilan konsoldan sozlang.|Next step: take a cable from the cable stand (E), return to the rack and press E to plug it into the ports. Configure the router and switch from the console with C.|Следующий шаг: возьмите кабель на стойке (E), вернитесь к шкафу и нажмите E, чтобы подключить его к портам. Настройте маршрутизатор и коммутатор через консоль клавишей C.
Qurilmani mahkamlash|Securing the device|Крепление устройства
Keyinroq|Later|Позже
Olib tashlash|Remove|Снять
mahkamlanmagan|not secured|не закреплено
✓ mahkamlangan|✓ secured|✓ закреплено
Serverning klaviatura-ekrani (Command Prompt)|The server's keyboard and screen (Command Prompt)|Клавиатура и экран сервера (Command Prompt)
Yangi server shkafi (42U)|New server rack (42U)|Новый серверный шкаф (42U)
Kabel boshqargich|Cable manager|Кабельный органайзер
Kabellarni tartibga solish · 1U|Cable management · 1U|Организация кабелей · 1U
Elektr taqsimlagich · 1U|Power distribution · 1U|Распределение питания · 1U
PDU 8 rozetkali|PDU 8 outlets|PDU на 8 розеток
Patch panel 24 port|Patch panel 24 ports|Патч-панель 24 порта
Rack server 2U|Rack server 2U|Стоечный сервер 2U
Uzluksiz quvvat manbai · 2U|Uninterruptible power supply · 2U|Источник бесперебойного питания · 2U
Xavfsizlik devori · 8 × GigabitEthernet · 1U|Firewall · 8 × GigabitEthernet · 1U|Межсетевой экран · 8 × GigabitEthernet · 1U
2 × GigabitEthernet · 1U|2 × GigabitEthernet · 1U|2 × GigabitEthernet · 1U
2 × GigabitEthernet · IOS XE · 1U|2 × GigabitEthernet · IOS XE · 1U|2 × GigabitEthernet · IOS XE · 1U
3 × GigabitEthernet · 2U|3 × GigabitEthernet · 2U|3 × GigabitEthernet · 2U
3 × GigabitEthernet · IOS XE · 1U|3 × GigabitEthernet · IOS XE · 1U|3 × GigabitEthernet · IOS XE · 1U
24 × FastEthernet + 2 × Gigabit · 1U|24 × FastEthernet + 2 × Gigabit · 1U|24 × FastEthernet + 2 × Gigabit · 1U
24 × FastEthernet · 1U|24 × FastEthernet · 1U|24 × FastEthernet · 1U
24 × FastEthernet · L3 · PoE · 1U|24 × FastEthernet · L3 · PoE · 1U|24 × FastEthernet · L3 · PoE · 1U
24 × GigabitEthernet · L3 · 1U|24 × GigabitEthernet · L3 · 1U|24 × GigabitEthernet · L3 · 1U
Qismlar|Parts|Детали
Asboblar|Tools|Инструменты
Boshqaruv|Controls|Управление
Kamera|Camera|Камера
Qayta|Again|Снова
Rejim|Mode|Режим
Panelni ochish|Open the panel|Открыть панель
Asboblar qutisi|Toolbox|Ящик с инструментами
ASBOBLAR|TOOLS|ИНСТРУМЕНТЫ
Otvertka, shurupovyort, ombur, qisqich|Screwdriver, power drill, pliers, clamp|Отвёртка, шуруповёрт, плоскогубцы, струбцина
Qurilma sotib olish|Buy a device|Купить устройство
Qutini ochish yoki xarid qilish|Open a box or buy|Открыть коробку или купить
Do'kon stoli|Shop desk|Стол магазина
Qo'ldagi qurilmani shkafga kiritish|Put the device in your hands into the rack|Вставить устройство из рук в шкаф
Shkaf: o'rnatish va qurilmalar|Rack: installation and devices|Шкаф: установка и устройства
Kabel ulash|Plug the cable|Подключить кабель
Konsol (CLI)|Console (CLI)|Консоль (CLI)
Yangi shkaf|New rack|Новый шкаф
O'tirish va ishlash|Sit down and work|Сесть и работать
Konsol CLI|Console CLI|Консоль CLI
Qurilma ma'lumoti|Device info|Сведения об устройстве
Portlar (kabel uzish)|Ports (unplug cables)|Порты (отключить кабели)
Konsol (CLI) — buyruq yozish|Console (CLI) — type commands|Консоль (CLI) — ввод команд
Eshik oldida: eshikni ochish va yopish|At a door: open and close it|У двери: открыть и закрыть
Eshikni ochish|Open the door|Открыть дверь
Eshikni yopish|Close the door|Закрыть дверь
Kabelni qutiga qaytarish|Put the cable back|Вернуть кабель
Kabel olish|Take a cable|Взять кабель
1-qavat · 114 — Dasturlash xonasi · 115 — Raqamli texnologiyalar bo'limi|1st floor · 114 — Programming room · 115 — Digital technologies office|1-й этаж · 114 — Кабинет программирования · 115 — Отдел цифровых технологий
2-qavat · 214 — Kompyuter tarmoqlari laboratoriyasi · 215 — Server xonasi|2nd floor · 214 — Computer networks lab · 215 — Server room|2-й этаж · 214 — Лаборатория компьютерных сетей · 215 — Серверная
3-qavat · 314 — Informatika xonasi · 315 — Axborot texnologiyalari kafedrasi|3rd floor · 314 — Informatics room · 315 — Department of information technology|3-й этаж · 314 — Кабинет информатики · 315 — Кафедра информационных технологий
114-xona devor shkafi (12U)|Room 114 wall cabinet (12U)|Настенный шкаф кабинета 114 (12U)
115-xona devor shkafi (12U)|Room 115 wall cabinet (12U)|Настенный шкаф кабинета 115 (12U)
314-xona devor shkafi (12U)|Room 314 wall cabinet (12U)|Настенный шкаф кабинета 314 (12U)
315-xona devor shkafi (12U)|Room 315 wall cabinet (12U)|Настенный шкаф кабинета 315 (12U)
114-xona devor shkafi|Room 114 wall cabinet|Настенный шкаф кабинета 114
115-xona devor shkafi|Room 115 wall cabinet|Настенный шкаф кабинета 115
314-xona devor shkafi|Room 314 wall cabinet|Настенный шкаф кабинета 314
315-xona devor shkafi|Room 315 wall cabinet|Настенный шкаф кабинета 315
215-xonadagi stolda qutilar turibdi. Qurilmani qutidan olib, shu yerga keltiring.|Boxes are waiting on the desk in room 215. Take the device out of its box and bring it here.|На столе в кабинете 215 стоят коробки. Достаньте устройство из коробки и принесите сюда.
Server xonasidagi (215) do'kondan switch sotib oling, qutidan oling va zinapoya orqali shu xonaga olib keling.|Buy a switch at the shop in the server room (215), take it out of the box and carry it here by the stairs.|Купите коммутатор в магазине серверной (215), достаньте из коробки и принесите сюда по лестнице.
Qavatlararo tarmoq: 1-qavatni server xonasiga ulash|Building network: connecting the 1st floor to the server room|Сеть между этажами: подключение 1-го этажа к серверной
Konsol|Console|Консоль
Otvertka (krestli, PH2)|Screwdriver (Phillips, PH2)|Отвёртка (крестовая, PH2)
Shurupovyort (akkumulyatorli)|Cordless power drill|Аккумуляторный шуруповёрт
Ombur (yassi tumshuqli)|Pliers (flat-nose)|Плоскогубцы
Qisqich (zajim)|Clamp|Струбцина (зажим)
Otvertka|Screwdriver|Отвёртка
Shurupovyort|Power drill|Шуруповёрт
Ombur|Pliers|Плоскогубцы
Qisqich|Clamp|Струбцина
Vintlarni qo'lda burash: har bir vint uchun 3 marta buraladi.|Turn screws by hand: each screw takes 3 turns.|Закручивание вручную: каждый винт — 3 оборота.
Vintni bir bosishda tez buraydi.|Drives a screw quickly with one press.|Закручивает винт одним нажатием.
Quti tasmasini kesadi va shkafning teshiklariga qafasli gaykalarni kiritadi.|Cuts the box strap and inserts cage nuts into the rack holes.|Разрезает ленту на коробке и вставляет закладные гайки в отверстия шкафа.
Vintlar burilguncha qurilmani shkaf relslarida ushlab turadi.|Holds the device on the rack rails until the screws are in.|Удерживает устройство на рельсах шкафа, пока не закручены винты.
Qurilmani shkafga o'rnatish uchun asboblar. Asbobni olsangiz u belbog'ingizga taqiladi; ekranning pastidagi paneldan yoki 1–4 tugmalari bilan qo'lga olasiz, 0 — qo'lni bo'shatish.|Tools for mounting devices in the rack. A tool you take goes on your belt; pick it up from the panel at the bottom of the screen or with keys 1–4, 0 empties your hand.|Инструменты для установки устройств в шкаф. Взятый инструмент вешается на пояс; берите его в руку с панели внизу экрана или клавишами 1–4, 0 — освободить руку.
Qo'lda|In hand|В руке
Qo'lga olish|Take in hand|Взять в руку
Olish|Take|Взять
Hammasini belbog'ga taqish|Put all on the belt|Повесить всё на пояс
Asboblarni qutiga qaytarish|Return the tools to the box|Вернуть инструменты в ящик
Qurilmani shkafga o'rnatish uchun asboblar. Olingan asbob sumkangizga tushadi va ish boshlanganda o'zi qo'lga chiqadi. O'zingiz olmoqchi bo'lsangiz: T — sumka, 1–5 — asbob, 0 — sumkaga solish.|Tools for mounting devices in the rack. A tool you take goes into your bag and comes to hand by itself when the work starts. To take one yourself: T opens the bag, 1–5 pick a tool, 0 puts it away.|Инструменты для монтажа в шкаф. Взятый инструмент лежит в сумке и сам появляется в руке, когда начинается работа. Чтобы взять самому: T — сумка, 1–5 — инструмент, 0 — убрать.
Buyruq yozing|Type a command|Введите команду
Buyruq yozish|Type a command|Ввод команды
Oldingi buyruq|Previous command|Предыдущая команда
Keyingi buyruq|Next command|Следующая команда
Tasvir sifati|Graphics quality|Качество графики
O'zi tanlaydi|Automatic|Автоматически
Yengil: tez ishlaydi|Light: runs faster|Лёгкое: работает быстрее
Yuqori: tiniqroq|High: sharper|Высокое: чётче
Kabel yo'lini devorga chizish; yana|Draw the cable path on the wall; press|Начертить путь кабеля на стене; ещё раз
: kabel o'zi tortiladi.|again: the cable lays itself.|: кабель проложится сам.
: bekor qilish|: undo|: отменить
Hammasini sumkaga solish|Put all in the bag|Сложить всё в сумку
Hamma asboblar sumkangizda|All tools are in your bag|Все инструменты в сумке
Asboblar sumkasi|Tool bag|Сумка с инструментами
Asboblar sumkasi (T)|Tool bag (T)|Сумка с инструментами (T)
Asboblar|Tools|Инструменты
Hamma asboblar belbog'ingizda|All tools are on your belt|Все инструменты на поясе
Qo'ldagi asbob:|Tool in hand:|Инструмент в руке:
Asboblar yo'q — shkaf yonidagi qizil asboblar qutisidan oling.|No tools — take them from the red toolbox next to the rack.|Инструментов нет — возьмите их из красного ящика у шкафа.
Server xonasi uchun jihozlarni tanlang. Sotib olingan qurilma quti ichida stolga keladi: qutini ombur bilan ochib, qurilmani qo'lda shkafga olib borasiz, asboblar bilan mahkamlaysiz, kabel tortib sozlaysiz.|Choose equipment for the server room. A purchased device arrives in a box on the desk: you open the box with pliers, carry the device to the rack by hand, secure it with tools, run cables and configure it.|Выберите оборудование для серверной. Купленное устройство приходит в коробке на стол: вы вскрываете коробку плоскогубцами, несёте устройство к шкафу, закрепляете инструментами, прокладываете кабели и настраиваете.
ochilgan|opened|вскрыта
plastik tasma bilan bog'langan|tied with a plastic strap|перевязана пластиковой лентой
Qo'lga olish|Pick up|Взять
Ochish va olish|Open and take|Вскрыть и взять
Do'konni ochish|Open the shop|Открыть магазин
Qo'lingiz band|Your hands are full|У вас заняты руки
Tasma kesildi, quti ochildi|The strap is cut, the box is open|Лента разрезана, коробка открыта
Qo'lingizda|In your hands|В руках
Qutiga qaytarish|Put back in the box|Вернуть в коробку
Stolda qutilar bor: qurilmani qo'lda olib keling (Do'kon stoli → Ochish va olish).|There are boxes on the desk: bring the device by hand (Shop desk → Open and take).|На столе есть коробки: принесите устройство в руках (Стол магазина → Вскрыть и взять).
Yangi qurilma uchun do'kondan xarid qiling.|Buy a new device in the shop.|Купите новое устройство в магазине.
O'rnatishni davom ettirish|Continue installation|Продолжить установку
Qurilmani shkafga o'rnatish|Installing the device in the rack|Установка устройства в шкаф
1. Qafasli gaykalar|1. Cage nuts|1. Закладные гайки
Shkaf relslaridagi kvadrat teshiklarga 4 ta qafasli gayka kiritiladi (har tomonda 2 ta). Gaykaning qulog'ini ombur bilan qisib kiritasiz.|4 cage nuts go into the square holes of the rack rails (2 on each side). Squeeze the nut's tab with pliers to insert it.|В квадратные отверстия рельсов шкафа вставляются 4 закладные гайки (по 2 с каждой стороны). Зажмите лепесток гайки плоскогубцами и вставьте.
Kerak: Ombur|Needed: Pliers|Нужно: плоскогубцы
2. Qisqich bilan ushlab turish|2. Holding with a clamp|2. Удержание струбциной
Qurilma og'ir — vint burab bo'lguncha u relsda qisqich bilan ushlab turiladi, aks holda qiyshayib tushib ketadi.|The device is heavy — it is held on the rail with a clamp until the screws are in, otherwise it tilts and falls.|Устройство тяжёлое — пока не закручены винты, его держат на рельсе струбциной, иначе оно перекосится и упадёт.
Kerak: Qisqich (zajim)|Needed: Clamp|Нужно: струбцина (зажим)
Qisqichni taqish|Attach the clamp|Поставить струбцину
✓ ushlab turibdi|✓ holding|✓ держит
3. Vintlarni burash|3. Driving the screws|3. Закручивание винтов
4 ta M6 vint. Otvertka bilan har bir vint 3 marta buraladi; shurupovyort bilan bir bosishda.|4 M6 screws. With a screwdriver each screw takes 3 turns; with a power drill one press.|4 винта M6. Отвёрткой каждый винт — 3 оборота; шуруповёртом — одно нажатие.
Kerak: Otvertka yoki shurupovyort|Needed: Screwdriver or power drill|Нужно: отвёртка или шуруповёрт
Chap tepa|Left top|Слева сверху
Chap past|Left bottom|Слева снизу
O'ng tepa|Right top|Справа сверху
O'ng past|Right bottom|Справа снизу
Kabellar|Cables|Кабели
Tortilgan kabellar|Laid cables|Проложенные кабели
Tortilgan kabellar: ko'rish va o'chirish (K)|Laid cables: view and delete (K)|Проложенные кабели: просмотр и удаление (K)
Noto'g'ri turdagi yoki keraksiz kabelni o'chiring. ✗ belgisi — kabel turi bu ikki qurilma uchun mos emas (masalan, ikki kompyuter orasida to'g'ri kabel).|Delete a wrong or unneeded cable. ✗ means the cable type does not suit these two devices (for example, a straight cable between two computers).|Удалите неправильный или ненужный кабель. ✗ — тип кабеля не подходит для этих двух устройств (например, прямой кабель между двумя компьютерами).
Qo'ldagi kabelni tashlash|Drop the cable in your hand|Бросить кабель из рук
Noto'g'ri kabellar o'chirildi|Wrong cables deleted|Неправильные кабели удалены
Hali kabel tortilmagan.|No cables laid yet.|Кабели ещё не проложены.
Kabelni butunlay o'chirish|Delete the cable completely|Удалить кабель полностью
Kabel uzildi|Cable unplugged|Кабель отключён
Qurilmani olib ketmoqda|Carrying a device|Несёт устройство
Hub va Wi-Fi|Hubs and Wi-Fi|Хабы и Wi-Fi
2 × FastEthernet · modulli ISR · 1U|2 × FastEthernet · modular ISR · 1U|2 × FastEthernet · модульный ISR · 1U
2 × FastEthernet · ISR · 1U|2 × FastEthernet · ISR · 1U|2 × FastEthernet · ISR · 1U
2 × GigabitEthernet · ISR G2 · 2U|2 × GigabitEthernet · ISR G2 · 2U|2 × GigabitEthernet · ISR G2 · 2U
24 × FastEthernet · boshqariladigan L2 · 1U|24 × FastEthernet · managed L2 · 1U|24 × FastEthernet · управляемый L2 · 1U
Xavfsizlik devori · 8 × GigabitEthernet · 1U tokcha|Firewall · 8 × GigabitEthernet · 1U shelf|Межсетевой экран · 8 × GigabitEthernet · полка 1U
8 port · 10/100 Ethernet hub · tokchada|8 ports · 10/100 Ethernet hub · on a shelf|8 портов · Ethernet-хаб 10/100 · на полке
8 port · 10BASE-T hub · tokchada|8 ports · 10BASE-T hub · on a shelf|8 портов · хаб 10BASE-T · на полке
Cisco Aironet kirish nuqtasi|Cisco Aironet access point|Точка доступа Cisco Aironet
Wi-Fi AP · 1 × GigabitEthernet (PoE) · tokchada|Wi-Fi AP · 1 × GigabitEthernet (PoE) · on a shelf|Wi-Fi AP · 1 × GigabitEthernet (PoE) · на полке
Rack server · Windows Server · 1U|Rack server · Windows Server · 1U|Стоечный сервер · Windows Server · 1U
Rack server · ko'p diskli · 2U|Rack server · many drives · 2U|Стоечный сервер · много дисков · 2U
Patch panel 24 port (Cat6)|Patch panel 24 ports (Cat6)|Патч-панель 24 порта (Cat6)
Shkafdagi kabellarni tartiblash · 1U|Organises the cables in the rack · 1U|Упорядочивает кабели в шкафу · 1U
yetib bordi|delivered|доставлено
qisman|partly|частично
bormadi|not delivered|не дошло
javob berdi|replied|ответил
Panelni yig'ish|Collapse the panel|Свернуть панель
Panelni yig'ish yoki ochish|Collapse or expand the panel|Свернуть или развернуть панель
Xarid|Buy|Покупка
O'rnatish|Mount|Установка
Kabel|Cable|Кабель
Sozlash|Configure|Настройка
Shkaf|Rack|Шкаф
Asboblar shkafidan asboblarni oling|Take the tools from the tool chest|Возьмите инструменты из ящика
Do'kondan birinchi qurilmalaringizni tanlang|Choose your first devices in the shop|Выберите первые устройства в магазине
Yana bir qurilma tanlang, shunda ularni ulaysiz|Choose one more device so you can connect them|Выберите ещё одно устройство, чтобы их соединить
Stoldagi qutini oching va qurilmani oling|Open a box on the desk and take the device|Откройте коробку на столе и возьмите устройство
Kabel stendidan kabel oling|Take a cable from the cable stand|Возьмите кабель на кабельном стенде
Kabelni shkafdagi portlarga ulang|Plug the cable into the ports in the rack|Подключите кабель к портам в шкафу
Qurilmani sozlang: konsolni oching|Configure the device: open the console|Настройте устройство: откройте консоль
Shkafga qarab C ni bosing|Look at the rack and press C|Посмотрите на шкаф и нажмите C
Shkafga qarab «Konsol»ni bosing|Look at the rack and tap “Console”|Посмотрите на шкаф и нажмите «Консоль»
E ni bosing|Press E|Нажмите E
«Ishlatish»ni bosing|Tap “Use”|Нажмите «Использовать»
Server xonangiz ishlayapti|Your server room is running|Ваша серверная работает
Yangi qurilma qo'shing yoki mashg'ulotdagi topshiriqni bajaring|Add another device or do the lesson task|Добавьте устройство или выполните задание урока
Yo'riqnomani yig'ish|Collapse the guide|Свернуть подсказку
Server xonasini noldan quring|Build a server room from scratch|Постройте серверную с нуля
Tanlang · o'rnating · ulang · sozlang|Choose · mount · connect · configure|Выберите · установите · подключите · настройте
Server xonasi jihozlari|Server room equipment|Оборудование серверной
Vintlarni qo'lda burash. Har bir vint 3 marta buraladi.|Drives screws by hand. Each screw takes 3 turns.|Закручивает винты вручную. Каждый винт — 3 поворота.
Akkumulyatorli. Vintni bir bosishda buraydi.|Cordless. Drives a screw in one press.|Аккумуляторный. Закручивает винт за одно нажатие.
Quti tasmasini kesadi, relsga qafasli gaykalarni kiritadi.|Cuts the box strap and fits cage nuts into the rails.|Режет ленту на коробке и вставляет клетевые гайки в рейки.
Rostlanadigan jag'li ombur. Vint burilguncha jihozni ushlab turadi.|Adjustable pliers. Hold the device until the screws are in.|Переставные клещи. Держат устройство, пока закручиваются винты.
Byudjet|Budget|Бюджет
Kommutatorlar|Switches|Коммутаторы
Xavfsizlik devori va hub|Firewall and hub|Межсетевой экран и хаб
2 × GigabitEthernet · IOS XE · 2 NIM slot|2 × GigabitEthernet · IOS XE · 2 NIM slots|2 × GigabitEthernet · IOS XE · 2 слота NIM
3 × GigabitEthernet · IOS XE · 2 NIM + SM slot|3 × GigabitEthernet · IOS XE · 2 NIM + SM slots|3 × GigabitEthernet · IOS XE · 2 слота NIM + SM
3 × GigabitEthernet · 4 EHWIC slot|3 × GigabitEthernet · 4 EHWIC slots|3 × GigabitEthernet · 4 слота EHWIC
24 × FastEthernet PoE + 2 × SFP · L3 marshrutlash|24 × FastEthernet PoE + 2 × SFP · L3 routing|24 × FastEthernet PoE + 2 × SFP · маршрутизация L3
Windows Server · 10 disk o'rni · 4 × Gigabit (orqada)|Windows Server · 10 drive bays · 4 × Gigabit (rear)|Windows Server · 10 отсеков для дисков · 4 × Gigabit (сзади)
Windows Server · 8 disk o'rni · 4 × Gigabit (orqada)|Windows Server · 8 drive bays · 4 × Gigabit (rear)|Windows Server · 8 отсеков для дисков · 4 × Gigabit (сзади)
Xavfsizlik devori · 8 port · tokchada|Firewall · 8 ports · on a shelf|Межсетевой экран · 8 портов · на полке
8 port · 10/100 Ethernet hub · tokchada|8 ports · 10/100 Ethernet hub · on a shelf|8 портов · хаб Ethernet 10/100 · на полке
Uzluksiz quvvat manbai · 1500 VA · shkafning pastiga|Uninterruptible power supply · 1500 VA · bottom of the rack|Источник бесперебойного питания · 1500 ВА · вниз шкафа
Xonalardan kelgan kabellar shu yerda tugaydi · Cat 6|Cables from the rooms end here · Cat 6|Здесь заканчиваются кабели из комнат · Cat 6
Kabel organayzeri|Cable organizer|Кабельный органайзер
Patch-kabellarni tartibga soladi|Keeps patch cables tidy|Упорядочивает патч-корды
Yopqich panel|Blanking panel|Заглушка
Bo'sh U ni yopadi, sovuq havo yo'lini to'g'rilaydi|Covers an empty U and keeps cold air on course|Закрывает пустой юнит и направляет холодный воздух
Shkafda egallaydigan balandlik|Height it takes in the rack|Высота в шкафу
Birinchi marta qurayapsizmi?|Building for the first time?|Строите впервые?
Boshlang'ich to'plam: router, kommutator va server|Starter kit: router, switch and server|Стартовый набор: маршрутизатор, коммутатор и сервер
To'plamni olish · |Get the kit · |Взять набор · 
Uchta quti stolga keldi. Birinchisini oching|Three boxes are on the desk. Open the first one|Три коробки на столе. Откройте первую
Yana xarid qilish|Buy more|Купить ещё
Quti ochilgan, olib ketsa bo'ladi|Box open, ready to take|Коробка открыта, можно брать
Plastik tasma bilan bog'langan, ombur kerak|Strapped with plastic tape, needs pliers|Стянута пластиковой лентой, нужны клещи
Avval asboblarni olish|Get the tools first|Сначала взять инструменты
Server shkafi, 42U|Server rack, 42U|Серверный шкаф, 42U
Shkafdan joy tanlang|Choose a place in the rack|Выберите место в шкафу
Stolga qaytarish|Return to the desk|Вернуть на стол
Shkaf hali bo'sh|The rack is empty|Шкаф пока пуст
Stolda qutilar turibdi. Qurilmani qutidan olib, shu yerga keltiring.|There are boxes on the desk. Take a device out and bring it here.|На столе коробки. Достаньте устройство и принесите сюда.
Do'kondan birinchi qurilmangizni tanlang.|Choose your first device in the shop.|Выберите первое устройство в магазине.
Mahkamlash|Fasten|Закрепить
Kabel stendidan (E) kabel olib keling va portlarga ulang. Sozlash uchun shkafga qarab C ni bosing.|Bring a cable from the cable stand (E) and plug it into the ports. To configure, look at the rack and press C.|Принесите кабель со стенда (E) и подключите к портам. Для настройки посмотрите на шкаф и нажмите C.
Qafasli gaykalar|Cage nuts|Клетевые гайки
Relsdagi 4 ta teshikka ombur bilan kiritiladi|Fitted into 4 rail holes with pliers|Вставляются клещами в 4 отверстия рейки
Qisqich|Adjustable pliers|Клещи
Og'ir jihozni vint burguncha ushlab turadi|Hold the heavy device until it is screwed in|Держат тяжёлое устройство, пока не закручены винты
4 ta M6 vint|4 × M6 screws|4 винта M6
Otvertka bilan 3 marta, shurupovyort bilan 1 marta|3 turns by screwdriver, 1 press with the drill|3 поворота отвёрткой или 1 нажатие шуруповёртом
Jihozni qisqich bilan ushlatib qo'ying|Hold the device with the adjustable pliers|Зафиксируйте устройство клещами
Qisqichni qo'yish|Hold with pliers|Зажать клещами
Chap, yuqori|Left, top|Слева, сверху
Chap, pastki|Left, bottom|Слева, снизу
O'ng, yuqori|Right, top|Справа, сверху
O'ng, pastki|Right, bottom|Справа, снизу
Simsiz tarmoq|Wireless|Беспроводная сеть
Jami xarid|Total bought|Всего куплено
so'm|UZS|сум
taxminiy|approximate|примерно
, ishlatilgan|, used|, б/у
devor|wall|стена
Kompyuterga|For a computer|Для компьютера
Devorga|For a wall|На стену
To'plamni olish|Get the kit|Взять комплект
Narxlar O'zbekiston do'konlaridan, 2026-yil dekabr. Aynan shu model topilmaganda taxminiy narx yozilgan. Xaridga cheklov yo'q.|Prices are from shops in Uzbekistan, December 2026. Where the exact model was not found, an approximate price is given. There is no spending limit.|Цены из магазинов Узбекистана, декабрь 2026 г. Если точной модели не нашлось, указана примерная цена. Лимита на покупки нет.
Wi-Fi router · 1 WAN + 4 LAN · DHCP va NAT tayyor · tokchada|Wi-Fi router · 1 WAN + 4 LAN · DHCP and NAT ready · on a shelf|Wi-Fi роутер · 1 WAN + 4 LAN · DHCP и NAT готовы · на полке
Mustaqil Wi-Fi nuqtasi · switchga 1 kabel · devorga o'rnatiladi|Standalone access point · one cable to a switch · wall-mounted|Автономная точка доступа · один кабель к коммутатору · на стену
Yengil nuqta: WLC 3504 boshqaradi · devorga o'rnatiladi|Lightweight AP managed by the WLC 3504 · wall-mounted|Лёгкая точка под управлением WLC 3504 · на стену
Aironet nuqtalarini boshqaradi · 4 × Gigabit · tokchada|Manages Aironet access points · 4 × Gigabit · on a shelf|Управляет точками Aironet · 4 × Gigabit · на полке
ASUS PCE-N15 Wi-Fi adapteri|ASUS PCE-N15 Wi-Fi adapter|Wi-Fi адаптер ASUS PCE-N15
PCI Express karta · kompyuterga o'rnatiladi, tarmoq kabeli o'rniga|PCI Express card · goes into a computer instead of a network cable|Карта PCI Express · ставится в компьютер вместо сетевого кабеля
10 × Gigabit · L2 · kichik xona uchun · tokchada|10 × Gigabit · L2 · for a small room · on a shelf|10 × Gigabit · L2 · для небольшой комнаты · на полке
Uzluksiz quvvat manbai · 3000 VA · bir nechta server uchun|Uninterruptible power supply · 3000 VA · for several servers|ИБП · 3000 ВА · на несколько серверов
Cabeus PDU, 8 rozetka|Cabeus PDU, 8 sockets|Cabeus PDU, 8 розеток
Shkaf ichidagi quvvat taqsimlagich · o'chirgichli|Power distribution inside the rack · with a switch|Распределение питания в шкафу · с выключателем
Kronshteyn bo'sh|The bracket is empty|Кронштейн пуст
Kronshteynga faqat Wi-Fi nuqtasi o'rnatiladi|Only an access point fits this bracket|На кронштейн ставится только точка доступа
Bu nuqta devorga o'rnatiladi: xona devoridagi Wi-Fi kronshteyniga olib boring|This access point goes on the wall: take it to the Wi-Fi bracket in a room|Эта точка вешается на стену: отнесите её к кронштейну Wi-Fi в комнате
Bu karta kompyuterga o'rnatiladi: kompyuter yoniga borib E ni bosing|This card goes into a computer: walk up to one and press E|Эта карта ставится в компьютер: подойдите к нему и нажмите E
Server xonasidagi (215) do'kondan Wi-Fi nuqtasini sotib oling va shu yerga olib keling. Keyin uni kabel bilan shu xonadagi switchga ulang.|Buy an access point in the server room shop (215) and bring it here. Then cable it to the switch in this room.|Купите точку доступа в магазине серверной (215) и принесите сюда. Затем подключите её кабелем к коммутатору в этой комнате.
Devorga oldindan qotirilgan|Already fixed to the wall|Уже закреплён на стене
Nuqta|Access point|Точка доступа
Kronshteyn|Bracket|Кронштейн
Kronshteyn ilgagiga ilindi|Hung on the bracket hooks|Повешена на крючки кронштейна
Wi-Fi adapterni kompyuterga olib boring|Take the Wi-Fi adapter to a computer|Отнесите Wi-Fi адаптер к компьютеру
Nuqtani devordagi kronshteynga olib boring|Take the access point to the wall bracket|Отнесите точку доступа к кронштейну на стене
Wi-Fi adapterni o'rnatish|Install the Wi-Fi adapter|Установить Wi-Fi адаптер
Nuqtani o'rnatish|Mount the access point|Установить точку
Bo'sh kronshteyn|Empty bracket|Пустой кронштейн
Nuqta: mahkamlash va olib tashlash|Access point: fasten or remove|Точка: закрепить или снять
Wi-Fi sozlamasi|Wi-Fi settings|Настройка Wi-Fi
Wi-Fi adapter|Wi-Fi adapter|Wi-Fi адаптер
ulanmagan|not connected|не подключён
Adapterni yechish|Remove the adapter|Снять адаптер
Qurilma o'chiq. Avval uni mahkamlang va yoqing.|The device is off. Fasten it and switch it on first.|Устройство выключено. Сначала закрепите и включите его.
Wi-Fi tarmoq|Wi-Fi network|Сеть Wi-Fi
Bu nuqta mustaqil ishlaydi: uni kabel bilan switchga ulang, Wi-Fi orqali kirgan kompyuterlar o'sha tarmoqqa tushadi.|This access point works on its own: cable it to a switch and Wi-Fi computers join that network.|Эта точка работает сама: подключите её кабелем к коммутатору, и компьютеры по Wi-Fi попадут в ту же сеть.
Tarmoq nomi (SSID)|Network name (SSID)|Имя сети (SSID)
Himoya turi|Security|Защита
kamida 8 belgi|at least 8 characters|не менее 8 символов
Ochiq (parolsiz)|Open (no password)|Открытая (без пароля)
WEP (eskirgan)|WEP (outdated)|WEP (устарел)
Tarmoq nomini yozing|Enter a network name|Введите имя сети
WEP kaliti kamida 5 belgi bo'lsin|A WEP key needs at least 5 characters|Ключ WEP должен быть не короче 5 символов
Parol kamida 8 belgi bo'lsin|The password needs at least 8 characters|Пароль должен быть не короче 8 символов
Ulangan kompyuterlar|Connected computers|Подключённые компьютеры
IP manzil|IP address|IP-адрес
Hozircha hech kim ulanmagan. Kompyuterga Wi-Fi adapter o'rnating va undagi Wi-Fi ilovasidan shu tarmoqni tanlang.|Nobody is connected yet. Install a Wi-Fi adapter in a computer and pick this network in its Wi-Fi app.|Пока никто не подключён. Установите в компьютер Wi-Fi адаптер и выберите эту сеть в приложении Wi-Fi.
Yengil nuqta holati|Lightweight AP status|Состояние лёгкой точки
Aironet 3702i o'zi tarmoq tarqatmaydi: uni WLC 3504 kontrolleri boshqaradi. Kontroller bilan bitta tarmoqda bo'lishi va DHCP dan IP olishi kerak.|The Aironet 3702i does not broadcast by itself: the WLC 3504 controls it. It must share a network with the controller and get an IP from DHCP.|Aironet 3702i сама сеть не раздаёт: ею управляет контроллер WLC 3504. Она должна быть с ним в одной сети и получить IP по DHCP.
IP manzil (DHCP)|IP address (DHCP)|IP-адрес (DHCP)
kutilmoqda|waiting|ожидается
kabel ulanmagan|no cable|кабель не подключён
Kontroller|Controller|Контроллер
topilmadi|not found|не найден
Tarqatilayotgan tarmoqlar|Networks on air|Раздаваемые сети
Yangilash|Refresh|Обновить
1. Kontroller manzili|1. Controller address|1. Адрес контроллера
2. Wi-Fi tarmoqlari (WLAN)|2. Wi-Fi networks (WLAN)|2. Сети Wi-Fi (WLAN)
3. Boshqarilayotgan nuqtalar|3. Managed access points|3. Управляемые точки
Maska|Mask|Маска
Shlyuz|Gateway|Шлюз
Yoqilgan|Enabled|Включена
Tarmoq qo'shish|Add a network|Добавить сеть
Tarmoq o'chirildi|Network deleted|Сеть удалена
Yangi tarmoq yaratildi. Nomi va parolini belgilang|A new network was created. Set its name and password|Новая сеть создана. Задайте имя и пароль
Kontroller manzili saqlandi|Controller address saved|Адрес контроллера сохранён
IP manzil noto'g'ri. Masalan: 192.168.1.5|Wrong IP address. For example: 192.168.1.5|Неверный IP-адрес. Например: 192.168.1.5
Maska noto'g'ri. Masalan: 255.255.255.0|Wrong mask. For example: 255.255.255.0|Неверная маска. Например: 255.255.255.0
Shlyuz manzili noto'g'ri|Wrong gateway address|Неверный адрес шлюза
Aironet nuqtasi kutilmoqda: uni shu tarmoqdagi switchga ulang, DHCP server ham bo'lsin.|Waiting for an Aironet: connect it to a switch in this network, and have a DHCP server there.|Ожидается точка Aironet: подключите её к коммутатору этой сети, нужен и DHCP-сервер.
Avval kontrollerga IP manzil bering.|Give the controller an IP address first.|Сначала задайте контроллеру IP-адрес.
Internet (1-port)|Internet (port 1)|Интернет (порт 1)
Ulanish turi|Connection type|Тип подключения
Avtomatik (DHCP)|Automatic (DHCP)|Автоматически (DHCP)
Qo'lda (statik IP)|Manual (static IP)|Вручную (статический IP)
Provayderdan manzil kutilmoqda.|Waiting for an address from the provider.|Ожидается адрес от провайдера.
1-portga kabel ulanmagan. Ichki tarmoq busiz ham ishlaydi.|No cable in port 1. The local network works without it.|К порту 1 кабель не подключён. Локальная сеть работает и без него.
IP manzil yoki maska noto'g'ri|Wrong IP address or mask|Неверный IP-адрес или маска
Internet sozlamasi saqlandi|Internet settings saved|Настройки интернета сохранены
Ichki tarmoq (2–5-portlar va Wi-Fi)|Local network (ports 2–5 and Wi-Fi)|Локальная сеть (порты 2–5 и Wi-Fi)
Router manzili|Router address|Адрес роутера
DHCP server yoqilgan|DHCP server enabled|DHCP-сервер включён
Router manzili noto'g'ri|Wrong router address|Неверный адрес роутера
Ichki tarmoq saqlandi|Local network saved|Локальная сеть сохранена
Bu kompyuterda Wi-Fi adapter yo'q. Server xonasidagi do'kondan adapter sotib oling, shu kompyuterga olib kelib E ni bosing.|This computer has no Wi-Fi adapter. Buy one in the server room shop, bring it here and press E.|В этом компьютере нет Wi-Fi адаптера. Купите его в магазине серверной, принесите сюда и нажмите E.
Tarmoqni tanlang va parolini kiriting.|Choose a network and enter its password.|Выберите сеть и введите пароль.
Atrofda Wi-Fi tarmoq yo'q. Nuqta yoki Wi-Fi routerni o'rnatib, sozlab, yoqing.|No Wi-Fi networks around. Mount, set up and switch on an access point or a Wi-Fi router.|Сетей Wi-Fi рядом нет. Установите, настройте и включите точку доступа или Wi-Fi роутер.
Tarmoq paroli|Network password|Пароль сети
Ulanish|Connect|Подключиться
Uzish|Disconnect|Отключиться
Ulangan|Connected|Подключено
Tarmoqdan uzildi|Disconnected|Отключено от сети
Kalit kamida 5 belgi|The key needs at least 5 characters|Ключ не короче 5 символов
Parol kamida 8 belgidan iborat|The password has at least 8 characters|Пароль не короче 8 символов
Wi-Fi ulandi, lekin IP manzil kelmadi. Tarmoqda DHCP server yo'q bo'lsa, IP ni qo'lda kiriting.|Wi-Fi is connected but no IP address arrived. If the network has no DHCP server, enter the IP by hand.|Wi-Fi подключён, но IP-адрес не пришёл. Если в сети нет DHCP-сервера, введите IP вручную.
Ulanmadi: parol noto'g'ri yoki nuqta o'chiq|Not connected: wrong password or the access point is off|Не удалось: неверный пароль или точка выключена
Bino xaritasi|Building map|Карта здания
Bino xaritasi (M)|Building map (M)|Карта здания (M)
Bino xaritasi: uch qavat, xonalar, jihozlar; bosilgan joyga yurib borish|Building map: three floors, rooms, equipment; tap a place to walk there|Карта здания: три этажа, комнаты, оборудование; нажмите на место, чтобы пойти туда
Tarmoq laboratoriyasi|Network lab|Лаборатория сетей
Dasturlash xonasi|Programming room|Кабинет программирования
Raqamli texnologiyalar bo'limi|Digital technologies office|Отдел цифровых технологий
Server xonasi|Server room|Серверная
Informatika xonasi|Informatics room|Кабинет информатики
Axborot texnologiyalari kafedrasi|Department of information technology|Кафедра информационных технологий
Yo'lak|Hallway|Коридор
O'tish yo'lagi|Passage|Проход
Zinapoya|Stairs|Лестница
Sh|N|С
Qavatlararo kabel lotogi|Cable riser between floors|Кабельный стояк между этажами
Xaritadagi joyni yoki quyidagi nomni bossangiz, o'sha yerga yurib borasiz. Sariq chiziqlar tortilgan kabellar, yashil eshik ochiq, jigarrang eshik yopiq.|Tap a place on the map or a name below to walk there. Yellow lines are cables you ran, a green door is open, a brown one is closed.|Нажмите на место на карте или на название ниже, чтобы дойти туда. Жёлтые линии — проложенные кабели, зелёная дверь открыта, коричневая закрыта.
114 — Dasturlash xonasi|114 — Programming room|114 — Кабинет программирования
115 — Raqamli texnologiyalar bo'limi|115 — Digital technologies office|115 — Отдел цифровых технологий
214 — Tarmoq laboratoriyasi|214 — Network lab|214 — Лаборатория сетей
215 — Server xonasi|215 — Server room|215 — Серверная
314 — Informatika xonasi|314 — Informatics room|314 — Кабинет информатики
315 — Axborot texnologiyalari kafedrasi|315 — Department of information technology|315 — Кафедра информационных технологий
U yerga yetib bo'lmadi: yo'ldagi eshikni oching|Could not get there: open the door on the way|Не удалось дойти: откройте дверь на пути
1-qavat · 114 — Dasturlash xonasi · 115 — Raqamli texnologiyalar kafedrasi|1st floor · 114 — Programming room · 115 — Department of digital technologies|1-й этаж · 114 — Кабинет программирования · 115 — Кафедра цифровых технологий
2-qavat · 214 — Kompyuter tarmoqlari laboratoriyasi · 216 — Kafedra · 215 — Server xonasi|2nd floor · 214 — Computer networks lab · 216 — Department · 215 — Server room|2-й этаж · 214 — Лаборатория компьютерных сетей · 216 — Кафедра · 215 — Серверная
Raqamli texnologiyalar kafedrasi|Department of digital technologies|Кафедра цифровых технологий
Kompyuter tarmoqlari laboratoriyasi|Computer networks lab|Лаборатория компьютерных сетей
Kompyuter tarmoqlari kafedrasi|Department of computer networks|Кафедра компьютерных сетей
115 — Raqamli texnologiyalar kafedrasi|115 — Department of digital technologies|115 — Кафедра цифровых технологий
214 — Kompyuter tarmoqlari laboratoriyasi|214 — Computer networks lab|214 — Лаборатория компьютерных сетей
216 — Kompyuter tarmoqlari kafedrasi|216 — Department of computer networks|216 — Кафедра компьютерных сетей
Kafedra|Department|Кафедра
Kompyuterlar|Computers|Компьютеры
Tarmoq shkaflari|Network cabinets|Сетевые шкафы
Wi-Fi joylari|Wi-Fi spots|Точки Wi-Fi
Kabel stendlari|Cable stands|Стенды с кабелями
Do'kon va asboblar|Shop and tools|Магазин и инструменты
Kabel lotogi|Cable riser|Кабельный стояк
IP manzil berilmagan|No IP address|IP-адрес не задан
tarmoqqa ulangan|connected|в сети
Bo'sh|Empty|Пусто
Hech narsa topilmadi. Boshqa nom yozing yoki filtrni yoqing.|Nothing found. Try another name or turn a filter on.|Ничего не найдено. Введите другое название или включите фильтр.
Qavat|Floor|Этаж
Maydon|Area|Площадь
Eshik|Door|Дверь
Ochiq|Open|Открыта
Yopiq|Closed|Закрыта
Tarmoqda|On the network|В сети
Xonadagi jihozlar|Equipment in the room|Оборудование в комнате
Xona|Room|Комната
Turi|Type|Тип
Holati|State|Состояние
O'chiq|Off|Выключено
Berilmagan|Not set|Не задан
Hech qayerga|Nowhere|Никуда
Qurilmalar|Devices|Устройства
Ichidagi qurilmalar|Devices inside|Устройства внутри
Bu yer bo'sh. Do'kondan qurilma olib, shu yerga o'rnating.|Nothing here yet. Buy a device in the shop and install it here.|Здесь пусто. Возьмите устройство в магазине и установите его сюда.
Bu yerdan kabel olinadi: to'g'ri, kesishgan va konsol.|Take cables here: straight, crossover and console.|Здесь берут кабели: прямой, перекрёстный и консольный.
Router, kommutator, server va boshqa jihozlar shu yerda sotib olinadi.|Buy routers, switches, servers and other equipment here.|Здесь покупают маршрутизаторы, коммутаторы, серверы и другое оборудование.
Masofa|Distance|Расстояние
Yurish vaqti|Walking time|Время в пути
Marshrut|Route|Маршрут
Marshrut qo'yish|Set route|Проложить маршрут
Marshrutni bekor qilish|Cancel route|Отменить маршрут
Yurib borish|Walk there|Идти туда
Hamma xonalar|All rooms|Все комнаты
Yo'l topilmadi: oradagi eshik yoki jihoz to'sib turibdi.|No way there: a door or equipment is blocking the path.|Пути нет: мешает дверь или оборудование.
3D xarita bu qurilmada ochilmadi|The 3D map could not open on this device|3D-карта не открылась на этом устройстве
Xona, qurilma yoki IP|Room, device or IP|Комната, устройство или IP
Qidirish|Search|Поиск
Hammasi|All|Все
Ro'yxatni ochish yoki yopish|Open or close the list|Открыть или закрыть список
Xaritada ko'rsatish|Show on the map|Показать на карте
Yaqinlashtirish|Zoom in|Приблизить
Uzoqlashtirish|Zoom out|Отдалить
Men turgan joy|My position|Моё место
Manzilga yetib keldingiz|You have arrived|Вы на месте
Server shkafi va tarmoq qurilmalari|Server rack and network devices|Серверный шкаф и сетевые устройства
Devor shkafi|Wall cabinet|Настенный шкаф
Wi-Fi nuqtasi joyi|Wi-Fi point spot|Место точки Wi-Fi
Do'stlardan o'chirish|Remove from friends|Удалить из друзей
214 — Kompyuter tarmoqlari laboratoriyasi · 216 — Kafedra · 215 — Server xonasi|214 — Computer networks lab · 216 — Department · 215 — Server room|214 — Лаборатория компьютерных сетей · 216 — Кафедра · 215 — Серверная
Devordagi rack (R1, Hub1)|Wall rack (R1, Hub1)|Настенная стойка (R1, Hub1)
SW1 — 214-xona kommutatori|SW1 — switch in room 214|SW1 — коммутатор кабинета 214
Kabel stendi (CAT6 · CAT6e · CAT7 · CAT8)|Cable stand (CAT6 · CAT6e · CAT7 · CAT8)|Стенд с кабелями (CAT6 · CAT6e · CAT7 · CAT8)
Kabel stendi (server xonasi)|Cable stand (server room)|Стенд с кабелями (серверная)
Server shkafi (R2, SW2, Server0)|Server rack (R2, SW2, Server0)|Серверный шкаф (R2, SW2, Server0)
Ekrandagi boshqaruv|On-screen controls|Управление на экране
Yurish joystigi|Walking joystick|Джойстик для ходьбы
Kompyuter modeli (models/komputer_desktop.glb)…|Loading the computer model…|Загрузка модели компьютера…
Tasvir tayyorlanmoqda…|Preparing the picture…|Подготовка изображения…
Bekor qilish|Cancel|Отменить
qavat|floor|этаж
Qo'ldagi kabelni yoki qurilmani joyiga qaytarish|Put the cable or device in your hands back|Вернуть кабель или устройство из рук на место
Kabelni qaytarish|Return the cable|Вернуть кабель
Uzib, qaytarish|Unplug and return|Отключить и вернуть
Kabel joyiga qaytarildi|The cable is back in its place|Кабель возвращён на место
Qaytarish|Return|Вернуть
Yo'l to'silgan|The way is blocked|Путь закрыт
Yo'l to'silgan: yo'ldagi eshikni oching|The way is blocked: open the door ahead|Путь закрыт: откройте дверь на пути
Yig'ishni davom ettirish|Continue the build|Продолжить сборку
Server qismlari|Server parts|Детали серверов
Parametrlari|Specifications|Параметры
Serverni yig'ing|Build the server|Соберите сервер
Serverni shkafdan oling|Take the server out of the rack|Снимите сервер со шкафа
Asboblarni oling|Take the tools|Возьмите инструменты
Serverni shkafga mahkamlang|Fasten the server in the rack|Закрепите сервер в шкафу
Stoldan serverni oling|Take the server from the desk|Возьмите сервер со стола
Server do'kon stoliga qo'yildi: qo'lingiz band|The server is on the shop desk: your hands are full|Сервер на столе магазина: у вас заняты руки
ga qarab|and press|и нажмите
Uchlari bo'sh — birinchi qurilma portiga ulang.|Both ends are free: plug one into a port of the first device.|Оба конца свободны: подключите один к порту первого устройства.
Konsol (rollover)|Console (rollover)|Консольный (rollover)
To'g'ri (straight-through)|Straight-through|Прямой (straight-through)
Kesishgan (cross-over)|Crossover|Кроссовый (cross-over)
`;
export const RXS = [
  [/^(CAT\w+) · (.+\))$/, { en: '$1 · $2', ru: '$1 · $2' }],
  [/^(CAT\w+) · (.+\)) kabel olindi$/, { en: '$1 · $2 cable taken', ru: 'Взят кабель $1 · $2' }],
  [/^1-uchi: (.+)\. Ikkinchi qurilmaga olib boring\.$/, { en: 'End 1: $1. Take the other end to the second device.', ru: 'Конец 1: $1. Отнесите другой конец ко второму устройству.' }],
  [/^Kabel (.+) dan uzildi va joyiga qaytarildi$/, { en: 'Cable unplugged from $1 and returned', ru: 'Кабель отключён от $1 и возвращён на место' }],
  [/^(\d+) soniya$/, { en: '$1 s', ru: '$1 с' }],
  [/^(\d+) ta qurilma$/, { en: '$1 devices', ru: 'Устройств: $1' }],
  [/^(\d) qavat$/, { en: 'Floor $1', ru: 'Этаж $1' }],
  [/^(.+) · 115 — Raqamli texnologiyalar kafedrasi$/, { en: '$1 · 115 — Department of digital technologies', ru: '$1 · 115 — Кафедра цифровых технологий' }],
  [/^(.+) · 216 — Kompyuter tarmoqlari kafedrasi$/, { en: '$1 · 216 — Department of computer networks', ru: '$1 · 216 — Кафедра компьютерных сетей' }],
  [/^(.+) ni shkafga olib boring$/, { en: 'Carry $1 to the rack', ru: 'Отнесите $1 к шкафу' }],
  [/^(.+) ni shkafga mahkamlang$/, { en: 'Fasten $1 in the rack', ru: 'Закрепите $1 в шкафу' }],
  [/^(.+) ni mahkamlash$/, { en: 'Fastening $1', ru: 'Крепление $1' }],
  [/^Shu yerga \((\d+)U\)$/, { en: 'Place here ($1U)', ru: 'Сюда ($1U)' }],
  [/^Ombur bilan belgilangan teshiklarni bosing\. Qoldi: (\d+)$/, { en: 'With the pliers, click the marked holes. Left: $1', ru: 'Нажмите клещами на отмеченные отверстия. Осталось: $1' }],
  [/^Asboblar qutisidan olish: (.+)$/, { en: 'Take from the toolbox: $1', ru: 'Взять из ящика: $1' }],
  [/^Vintlarni bosib burang\. Qoldi: (\d+)$/, { en: 'Click the screws to turn them. Left: $1', ru: 'Нажимайте на винты, чтобы закрутить. Осталось: $1' }],
  [/^Og'ir jihoz: shkafning pastki yarmiga qo'ying\. U — .+ bu jihoz (\d+)U joy oladi\.$/, { en: 'Heavy device: put it in the lower half of the rack. U is the rack height unit (4.45 cm); this device takes $1U.', ru: 'Тяжёлое устройство: ставьте в нижнюю половину шкафа. U — единица высоты шкафа (4,45 см), устройство занимает $1U.' }],
  [/^Eng og'ir jihoz: shkafning eng pastiga qo'ying\. U — .+ bu jihoz (\d+)U joy oladi\.$/, { en: 'The heaviest device: put it at the very bottom. U is the rack height unit (4.45 cm); this device takes $1U.', ru: 'Самое тяжёлое устройство: ставьте в самый низ. U — единица высоты шкафа (4,45 см), устройство занимает $1U.' }],
  [/^Kommutator yoniga qo'ysangiz kabellar qisqa chiqadi\. U — .+ bu jihoz (\d+)U joy oladi\.$/, { en: 'Next to the switch the cables stay short. U is the rack height unit (4.45 cm); this device takes $1U.', ru: 'Рядом с коммутатором кабели будут короче. U — единица высоты шкафа (4,45 см), устройство занимает $1U.' }],
  [/^Router va kommutatorlar odatda .+ bu jihoz (\d+)U joy oladi\.$/, { en: 'Routers and switches usually sit in the upper part of the rack, at eye level. U is the rack height unit (4.45 cm); this device takes $1U.', ru: 'Маршрутизаторы и коммутаторы обычно ставят в верхней части шкафа, на уровне глаз. U — единица высоты шкафа (4,45 см), устройство занимает $1U.' }],
  [/^Foto: (.+)$/, { en: 'Photo: $1', ru: 'Фото: $1' }],
  [/^(.+) qo'lingizda — yangi shkafga olib boring va E ni bosing$/, { en: '$1 is in your hands — carry it to the new rack and press E', ru: '$1 у вас в руках — отнесите к новому шкафу и нажмите E' }],
  [/^(.+) stolga qaytarildi$/, { en: '$1 returned to the desk', ru: '$1 возвращено на стол' }],
  [/^(.+): qo'lingizda (.+) bo'lishi kerak\. Asboblar qutisidan oling, so'ng 1–4 tugmalari bilan tanlang\.$/, { en: '$1: you need $2 in your hand. Take it from the toolbox, then choose it with keys 1–4.', ru: '$1: в руке должен быть инструмент «$2». Возьмите его из ящика, затем выберите клавишами 1–4.' }],
  [/^Noto'g'ri kabellarni o'chirish \((\d+)\)$/, { en: 'Delete wrong cables ($1)', ru: 'Удалить неправильные кабели ($1)' }],
  [/^Vint (\d+) · (\d)\/3$/, { en: 'Screw $1 · $2/3', ru: 'Винт $1 · $2/3' }],
  [/^Vint (\d+)$/, { en: 'Screw $1', ru: 'Винт $1' }],
  [/^(.+)\. Shkafdagi bo'sh joyni tanlang \(yashil\) — qurilma relslarga kiritiladi, so'ng uni qisqich bilan ushlab, vintlar bilan mahkamlaysiz\.$/, { en: '$1. Choose a free slot in the rack (green) — the device slides onto the rails, then you hold it with a clamp and fix it with screws.', ru: '$1. Выберите свободное место в шкафу (зелёное) — устройство вставляется на рельсы, затем вы держите его струбциной и закрепляете винтами.' }],
  [/^(.+) sizni «(.+)» xonasiga taklif qildi$/, { en: '$1 invited you to the room «$2»', ru: '$1 пригласил(а) вас в комнату «$2»' }],
  [/^Xush kelibsiz, (.+)!$/, { en: 'Welcome, $1!', ru: 'Добро пожаловать, $1!' }],
  [/^Xonaga ulandingiz: (.+)$/, { en: 'You joined the room: $1', ru: 'Вы подключились к комнате: $1' }],
  [/^Xonangiz tayyor: (.+)\. Boshqalar dastlab faqat kuzatadi, ruxsatni siz berasiz\.$/, { en: 'Your room is ready: $1. Others only watch at first, you grant permission.', ru: 'Ваша комната готова: $1. Остальные сначала только наблюдают, разрешение даёте вы.' }],
  [/^@(.+) tahrirlashga ruxsat so'rayapti$/, { en: '@$1 is asking for permission to edit', ru: '@$1 просит разрешение на редактирование' }],
  [/^(.+) tahrirlashga ruxsat so'ramoqda$/, { en: '$1 is asking for permission to edit', ru: '$1 просит разрешение на редактирование' }],
  [/^@(.+) ga taklif yuborildi$/, { en: 'Invitation sent to @$1', ru: 'Приглашение отправлено @$1' }],
  [/^@(.+) ni xonadan chiqarasizmi\?$/, { en: 'Remove @$1 from the room?', ru: 'Удалить @$1 из комнаты?' }],
  [/^Ishtirokchilar · (\d+)$/, { en: 'Participants · $1', ru: 'Участники · $1' }],
  [/^egasi @(.+)$/, { en: 'owner @$1', ru: 'владелец @$1' }],
  [/^Do'stlaringiz bilan «(.+)»da bitta xonada ishlang\. Xonani yaratgan siz boshqarasiz: kim tahrirlay oladi, kim faqat kuzatadi\.$/, { en: 'Work with your friends in one room of «$1». You, as the creator, control who can edit and who can only watch.', ru: 'Работайте с друзьями в одной комнате «$1». Создатель комнаты — вы — решает, кто может редактировать, а кто только наблюдает.' }],
  [/^Yetkazilgan qutilar \((\d+)\)$/, { en: 'Delivered boxes ($1)', ru: 'Доставленные коробки ($1)' }],
  [/^(.+) xarid qilindi — quti stolga keldi$/, { en: '$1 purchased — the box arrived on the desk', ru: '$1 куплено — коробка лежит на столе' }],
  [/^(.+) o'rnatildi$/, { en: '$1 installed', ru: '$1 установлено' }],
  [/^(.+) mahkamlandi va yoqildi$/, { en: '$1 secured and powered on', ru: '$1 закреплено и включено' }],
  [/^(.+) olib tashlandi — quti stolga qaytdi$/, { en: '$1 removed — the box is back on the desk', ru: '$1 снято — коробка вернулась на стол' }],
  [/^(\d+)U · shkafdagi bo'sh joyni bosing$/, { en: '$1U · click a free slot in the rack', ru: '$1U · нажмите на свободное место в шкафу' }],
  [/^(.+) uchun joy tanlang$/, { en: 'Choose a slot for $1', ru: 'Выберите место для $1' }],
  [/^bu yerga o'rnatish \((\d+)U\)$/, { en: 'install here ($1U)', ru: 'установить здесь ($1U)' }],
  [/^Vint (\d+) — burash$/, { en: 'Screw $1 — tighten', ru: 'Винт $1 — закрутить' }],
  [/^(.+) — konsol \(CLI\)$/, { en: '$1 — console (CLI)', ru: '$1 — консоль (CLI)' }],
  [/^(.+) — KVM konsol$/, { en: '$1 — KVM console', ru: '$1 — KVM-консоль' }],
  [/^(.+) shkafga kirgizildi\. Vintlarni burab mahkamlang: har bir qulog'ida 2 tadan, jami 4 ta\.$/, { en: '$1 has been slid into the rack. Tighten the screws: 2 on each ear, 4 in total.', ru: '$1 вставлено в шкаф. Закрутите винты: по 2 на каждом «ухе», всего 4.' }],
  [/^Xona: (.+)$/, { en: 'Room: $1', ru: 'Комната: $1' }],
  [/^(\d)-pinga qaysi sim kiradi\?$/, { en: 'Which wire goes to pin $1?', ru: 'Какая жила идёт на контакт $1?' }],
  [/^Kontaktlar sizga qaragan, qulf orqada: 1-pin chapda\. Bu uch (T568[AB]) bo'yicha teriladi\.$/, { en: 'Contacts face you, the latch is behind: pin 1 is on the left. This end follows $1.', ru: 'Контакты к вам, защёлка сзади: контакт 1 слева. Этот конец — по $1.' }],
  [/^([AB]) uchi · (T568[AB])$/, { en: 'End $1 · $2', ru: 'Конец $1 · $2' }],
  [/^Kabel tayyorlash: (.+) \+ RJ45$/, { en: 'Making a cable: $1 + RJ45', ru: 'Изготовление кабеля: $1 + RJ45' }],
  [/^(.+) qo'lingizda — uni yangi shkafga olib boring$/, { en: '$1 is in your hands — carry it to the new rack', ru: '$1 у вас в руках — отнесите к новому шкафу' }],
  [/^(.+): qo'lingizda (.+) bo'lishi kerak\. Uni asboblar qutisidan oling \(do'kon stoli yonida\)\.$/, { en: '$1: you need $2. Take it from the toolbox next to the shop desk.', ru: '$1: нужен инструмент: $2. Возьмите его в ящике рядом со столом магазина.' }],
  [/^(.+) devor shkafiga sig'maydi \(og'ir yoki chuqur\)\. Uni 215-xonadagi katta shkafga o'rnating\.$/, { en: '$1 does not fit a wall cabinet (too heavy or too deep). Install it in the large rack in room 215.', ru: '$1 не помещается в настенный шкаф (тяжёлое или глубокое). Установите его в большой шкаф в кабинете 215.' }],
  [/^(.+) devor shkafiga sig'maydi\. Uni 215-xonadagi katta shkafga o'rnating\.$/, { en: '$1 does not fit a wall cabinet. Install it in the large rack in room 215.', ru: '$1 не помещается в настенный шкаф. Установите его в большой шкаф в кабинете 215.' }],
  [/^(.+) · 114 — Dasturlash xonasi$/, { en: '$1 · 114 — Programming room', ru: '$1 · 114 — Кабинет программирования' }],
  [/^(.+) · 115 — Raqamli texnologiyalar bo'limi$/, { en: '$1 · 115 — Digital technologies office', ru: '$1 · 115 — Отдел цифровых технологий' }],
  [/^(.+) · 314 — Informatika xonasi$/, { en: '$1 · 314 — Informatics room', ru: '$1 · 314 — Кабинет информатики' }],
  [/^(.+) · 315 — Axborot texnologiyalari kafedrasi$/, { en: '$1 · 315 — Department of information technology', ru: '$1 · 315 — Кафедра информационных технологий' }],
  [/^(\d{3})-xona Wi-Fi kronshteyni$/, { en: 'Wi-Fi bracket in room $1', ru: 'Кронштейн Wi-Fi, комната $1' }],
  [/^(\d{3})-xona devor shkafi \(12U\)$/, { en: 'Wall cabinet in room $1 (12U)', ru: 'Настенный шкаф, комната $1 (12U)' }],
  [/^(.+) — veb-boshqaruv$/, { en: '$1 — web management', ru: '$1 — веб-управление' }],
  [/^(.+) — Wi-Fi sozlamasi$/, { en: '$1 — Wi-Fi settings', ru: '$1 — настройка Wi-Fi' }],
  [/^(.+) · veb-boshqaruv$/, { en: '$1 · web management', ru: '$1 · веб-управление' }],
  [/^«(.+)» tarmog'i tarqatilmoqda$/, { en: 'Broadcasting “$1”', ru: 'Сеть «$1» раздаётся' }],
  [/^«(.+)» saqlandi$/, { en: '“$1” saved', ru: '«$1» сохранена' }],
  [/^«(.+)» tarmog'iga ulanmoqda…$/, { en: 'Connecting to “$1”…', ru: 'Подключение к «$1»…' }],
  [/^Hozirgi manzil: (.+)$/, { en: 'Current address: $1', ru: 'Текущий адрес: $1' }],
  [/^Ulandi\. IP manzil: (.+)$/, { en: 'Connected. IP address: $1', ru: 'Подключено. IP-адрес: $1' }],
  [/^Ulangan: (.+)\. IP manzil: olinmoqda$/, { en: 'Connected: $1. Getting an IP address', ru: 'Подключено: $1. Получение IP-адреса' }],
  [/^Ulangan: (.+)\. IP manzil: (.+)$/, { en: 'Connected: $1. IP address: $2', ru: 'Подключено: $1. IP-адрес: $2' }],
  [/^(.+) ga Wi-Fi adapter o'rnatildi\. Kompyuterga o'tirib, Wi-Fi ilovasidan tarmoqni tanlang$/, { en: 'Wi-Fi adapter installed in $1. Sit down and choose a network in the Wi-Fi app', ru: 'Wi-Fi адаптер установлен в $1. Сядьте за компьютер и выберите сеть в приложении Wi-Fi' }],
  [/^(.+) da Wi-Fi adapter allaqachon bor$/, { en: '$1 already has a Wi-Fi adapter', ru: 'В $1 уже есть Wi-Fi адаптер' }],
  [/^(.+): adapter yechildi, u do'kon stolida$/, { en: '$1: adapter removed, it is on the shop desk', ru: '$1: адаптер снят, он на столе магазина' }],
  [/^(.+) qo'lingizda\. Uni kompyuterga olib boring va E ni bosing$/, { en: 'You are holding $1. Take it to a computer and press E', ru: 'У вас в руках $1. Отнесите к компьютеру и нажмите E' }],
  [/^(.+) qo'lingizda\. Uni xona devoridagi Wi-Fi kronshteyniga olib boring$/, { en: 'You are holding $1. Take it to the Wi-Fi bracket on a room wall', ru: 'У вас в руках $1. Отнесите к кронштейну Wi-Fi на стене комнаты' }],
  [/^(.+) qo'lingizda\. Uni shkafga olib boring$/, { en: 'You are holding $1. Take it to the rack', ru: 'У вас в руках $1. Отнесите к шкафу' }],
  [/^(.+?)[\s\u00a0]*\|$/, { en: '$1 |', ru: '$1 |' }]
];
