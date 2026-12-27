// Stol, devor va shiftga qo'yiladigan qurilmalar, port paneli, doskalar, jonli xarita va kamera joyi lug'ati (VR tarmoq laboratoriyasi).
export const DATA = `
Qurilmalar stoli|Equipment table|Стол для оборудования
Boshqa qurilmalar|Other devices|Другие устройства
Yaqinroq boring va joyga qarang|Come closer and look at the spot|Подойдите ближе и посмотрите на место
Polga qo'yilmaydi: stol yoki tokchaga qarang|It cannot go on the floor: look at a table or shelf|На пол ставить нельзя: смотрите на стол или полку
Bu joy juda baland|This spot is too high|Слишком высоко
Devorning bo'sh joyiga qarang|Look at an empty part of the wall|Смотрите на свободное место на стене
Bu joy band|This spot is taken|Это место занято
Chetga yaqin: o'rtaroqqa qarang|Too close to the edge: look nearer the middle|Слишком близко к краю: смотрите ближе к середине
Do'konga qaytarish|Return to the shop|Вернуть в магазин
Joyiga qaytarish|Put it back|Вернуть на место
Shu yerga qo'yish|Place it here|Поставить сюда
Shu yerga o'rnatish|Install it here|Установить здесь
Burish|Rotate|Повернуть
Ishlatish|Use|Использовать
Yoqish|Turn on|Включить
O'chirish|Turn off|Выключить
Sozlash oynasi|Settings window|Окно настройки
Qurilma oynasi|Device window|Окно устройства
Portlar va olib ketish|Ports and removal|Порты и снятие
Olib ketish|Take away|Забрать
Qayerga qo'yiladi|Where it goes|Куда ставится
stol|table|стол
devor|wall|стена
shift|ceiling|потолок
stol, devor|table, wall|стол, стена
stol, shift|table, ceiling|стол, потолок
devor, shift|wall, ceiling|стена, потолок
stol, devor, shift|table, wall, ceiling|стол, стена, потолок
Modullar, quvvat, sozlash, dasturlar va qo'llanma|Modules, power, settings, apps and guide|Модули, питание, настройка, программы и руководство
Modullar, quvvat, sozlash va qo'llanma|Modules, power, settings and guide|Модули, питание, настройка и руководство
Boshqa qurilmalar uchun kabellar|Cables for other devices|Кабели для других устройств
Telefon (RJ11)|Phone (RJ11)|Телефонный (RJ11)
Koaksial (F)|Coaxial (F)|Коаксиальный (F)
Oktal (8 × konsol)|Octal (8 × console)|Octal (8 × консоль)
IoT simlari|IoT wires|Провода IoT
IoT simlari olindi|IoT wires taken|Провода IoT взяты
Oddiy telefon, DSL modem va bulutning Modem portlari|Analogue phone, DSL modem and the cloud's Modem ports|Обычный телефон, DSL-модем и порты Modem облака
Televizor, kabel modem, splitter va bulutning Coaxial porti|TV, cable modem, splitter and the cloud's Coaxial port|Телевизор, кабельный модем, разветвитель и порт Coaxial облака
Ikki router orasida: soat signalini beradigan tomon (clock rate)|Between two routers: the side that provides the clock (clock rate)|Между двумя маршрутизаторами: сторона, задающая тактовый сигнал (clock rate)
Ikki router orasida: soat signalini oladigan tomon|Between two routers: the side that receives the clock|Между двумя маршрутизаторами: сторона, принимающая тактовый сигнал
Terminal server routeridan 8 ta qurilmaning konsoliga|From a terminal-server router to the consoles of 8 devices|От маршрутизатора-терминального сервера к консолям 8 устройств
MCU yoki SBC platasi bilan datchik va mexanizmlar orasida|Between an MCU or SBC board and sensors or actuators|Между платой MCU или SBC и датчиками или механизмами
MCU platasini noutbukka ulash va dasturlash uchun|For connecting an MCU board to a laptop and programming it|Для подключения платы MCU к ноутбуку и программирования
Yopish (Esc)|Close (Esc)|Закрыть (Esc)
Qulfni bosib turing… va torting|Hold the latch down… and pull|Прижмите защёлку… и тяните
Ulagichni aylantirish (R)|Rotate the plug (R)|Повернуть разъём (R)
⟲ Aylantirish (R)|⟲ Rotate (R)|⟲ Повернуть (R)
Klik! Qulf ilindi — ulandi|Click! The latch caught: connected|Щелчок! Защёлка сработала: подключено
Mahkamlandi — ulandi|Fastened: connected|Закреплено: подключено
Itaring… (bosib turing)|Push… (keep holding)|Вставляйте… (удерживайте)
Oxirigacha itarilmadi — «klik» eshitilguncha bosib turing (sichqoncha yoki Space)|Not pushed all the way: hold until it clicks (mouse or Space)|Вставлено не до конца: удерживайте до щелчка (мышь или пробел)
Ulagich teskari! Qulf (latch) port o'yig'iga — pastga qarashi kerak. R bilan aylantiring|The plug is upside down! The latch must face down, towards the notch. Rotate it with R|Разъём перевёрнут! Защёлка должна смотреть вниз, к вырезу порта. Поверните клавишей R
To'g'rilandi. Endi ulagichni bosib turing (yoki Space ni bosib turing) — portga itaring|Lined up. Now hold the plug (or hold Space) to push it into the port|Выровнено. Теперь удерживайте разъём (или пробел), чтобы вставить его в порт
Narvon keltirish|Get the ladder|Принести лестницу
Belgini o'chirish|Remove the mark|Убрать отметку
Kamera joyi|Camera spot|Место камеры
Yangi kamera joyi|New camera spot|Новое место камеры
Narvonni qo'yish|Put the ladder here|Поставить лестницу
Hamma narvonlar band|All ladders are in use|Все лестницы заняты
Narvon kerak|You need a ladder|Нужна лестница
Kamera 2,7 m balandlikda turadi, yerdan qo'l yetmaydi.|The camera sits 2.7 m up, out of reach from the floor.|Камера висит на высоте 2,7 м, с пола не достать.
Narvonni shu yerga keltirish|Bring the ladder here|Поставить лестницу здесь
Narvon darhol kamera joyi ostida paydo bo'ladi|The ladder appears under the camera spot at once|Лестница сразу появится под местом камеры
Narvonni o'zim olib kelaman|I will fetch the ladder myself|Принесу лестницу сам
Talaba yo'lakdagi narvon oldiga boradi va uni oladi, kamera sumkaga solinadi|The student walks to the ladder in the corridor and takes it; the camera goes into the bag|Студент подойдёт к лестнице в коридоре и возьмёт её, камера уйдёт в сумку
Narvon shu yerga qo'yildi. Endi E bilan yuqoriga chiqing|The ladder is in place. Now climb it with E|Лестница на месте. Поднимитесь клавишей E
Bu yerga bo'lmaydi: devorning tekis va bo'sh joyiga qarang|Not here: look at a flat, empty part of the wall|Здесь нельзя: смотрите на ровное свободное место на стене
Eshik ustiga bo'lmaydi: narvon yo'lni to'sadi|Not above a door: the ladder would block the way|Над дверью нельзя: лестница перекроет проход
Narvon sig'maydi: pastda mebel yoki jihoz turibdi|The ladder does not fit: there is furniture or equipment below|Лестница не поместится: внизу мебель или оборудование
Narvonni sariq belgi ostiga yoki o'zingiz tanlagan devorga qo'ying|Put the ladder under the yellow mark or at any wall you choose|Поставьте лестницу под жёлтую метку или у любой выбранной стены
Doska va ekranlar|Boards and screens|Доски и экраны
Yozish va chizish|Write and draw|Писать и рисовать
Doskalar to'lib qoldi: keraksiz yozuvlarni tozalang|The boards are full: clear what you no longer need|Доски заполнены: удалите ненужные записи
ekranida yozmoqda|is writing on the screen|пишет на экране
Ko'rish|View|Смотреть
O'qituvchi yangi vazifa berdi|The teacher has set a new task|Преподаватель дал новое задание
O'qituvchi vazifasi|Teacher's task|Задание преподавателя
Siz bergan vazifa|Task you set|Ваше задание
Ekranni ko'rish|View the screen|Смотреть экран
Yakunlash|Finish|Завершить
Bajardim|Done|Выполнено
Doskani kuzatmoqda|Watching the board|Смотрит на доску
Doskada yozmoqda|Writing on the board|Пишет на доске
Doska oldida|At the board|У доски
Qora|Black|Чёрный
Qizil|Red|Красный
Yashil|Green|Зелёный
To'q sariq|Orange|Оранжевый
Binafsha|Purple|Фиолетовый
Havorang|Light blue|Голубой
Sariq|Yellow|Жёлтый
Ko'k|Blue|Синий
Oq|White|Белый
Ingichka|Thin|Тонкая
O'rtacha|Medium|Средняя
Qalin|Thick|Толстая
Chiziq|Line|Линия
Ko'rsatkich|Arrow|Стрелка
Ikki tomonli ko'rsatkich|Double arrow|Двойная стрелка
To'rtburchak|Rectangle|Прямоугольник
Aylana|Circle|Круг
Uchburchak|Triangle|Треугольник
To'g'ri burchakli uchburchak|Right triangle|Прямоугольный треугольник
Romb|Diamond|Ромб
Oltiburchak|Hexagon|Шестиугольник
Yulduz|Star|Звезда
Kub|Cube|Куб
Silindr|Cylinder|Цилиндр
Kompyuter|Computer|Компьютер
Kommutator|Switch|Коммутатор
Wi-Fi nuqtasi|Wi-Fi access point|Точка Wi-Fi
Router|Router|Маршрутизатор
Server|Server|Сервер
Internet|Internet|Интернет
Telefon|Phone|Телефон
Asl tasvir|Original picture|Исходное изображение
Oq doska|Whiteboard|Белая доска
Katak|Grid|Клетка
To'q ekran|Dark screen|Тёмный экран
Doskaga yozish|Writing on the board|Запись на доске
Yozing|Type here|Введите текст
Matn|Text|Текст
Matnni o'zgartirish|Edit the text|Изменить текст
Rangini almashtirish|Change the colour|Изменить цвет
Nusxalash|Copy|Копировать
Siz kuzatyapsiz. Yozish uchun o'qituvchidan ruxsat so'rang.|You are watching. Ask the teacher for permission to write.|Вы наблюдаете. Попросите у преподавателя разрешение писать.
Shakllar|Shapes|Фигуры
Tarmoq belgilari|Network symbols|Сетевые обозначения
Ichini bo'yash|Fill|Заливка
Tanlash|Select|Выбрать
Marker|Marker|Маркер
Belgilagich|Highlighter|Выделитель
O'chirgich|Eraser|Ластик
Aqlli qalam|Smart pen|Умное перо
Qo'lda chizilgan doira, uchburchak va to'rtburchakni tekislaydi|Tidies up circles, triangles and rectangles drawn by hand|Выравнивает нарисованные от руки круги, треугольники и прямоугольники
To'rga yopishtirish|Snap to grid|Привязка к сетке
Fon|Background|Фон
Rang|Colour|Цвет
Qalinlik|Thickness|Толщина
Yo'g'on|Thick|Толстая
Aqlli doska|Smart board|Интерактивная доска
Marker doskasi|Whiteboard|Маркерная доска
Yo'lakdagi smart TV|Corridor smart TV|Смарт-ТВ в коридоре
Monitoring ekrani|Monitoring screen|Экран мониторинга
Old tomoni|Front|Передняя сторона
Hammasini tozalash|Clear everything|Очистить всё
Ekran hammaga ochildi|The screen is open for everyone|Экран открыт у всех
Hammaga ko'rsatish|Show to everyone|Показать всем
Vazifa berish|Set a task|Дать задание
Avval xona oching|Open a room first|Сначала откройте комнату
Vazifani talabalar ko'rishi uchun birga ishlash xonasi kerak. Xona oching va kodni ularga bering.|Students can only see the task in a shared room. Open a room and give them the code.|Чтобы студенты увидели задание, нужна общая комната. Откройте её и сообщите им код.
Xona ochish|Open a room|Открыть комнату
Vazifani xona egasi beradi|The room owner sets the task|Задание даёт владелец комнаты
Siz doskaga yozishingiz mumkin, vazifani esa xonani ochgan o'qituvchi yuboradi.|You can write on the board; the task is sent by the teacher who opened the room.|Вы можете писать на доске, а задание отправляет преподаватель, открывший комнату.
Vazifa matni|Task text|Текст задания
Masalan: SW1 da VLAN 10 yarating va PC1 ni ulang|For example: create VLAN 10 on SW1 and connect PC1|Например: создайте VLAN 10 на SW1 и подключите PC1
Talabalarga vazifa|Task for the students|Задание студентам
Matn va shu ekran xonadagi hammada paydo bo'ladi.|The text and this screen appear for everyone in the room.|Текст и этот экран появятся у всех в комнате.
Vazifa yuborildi|Task sent|Задание отправлено
Yuborish|Send|Отправить
jonli:|live:|в эфире:
kishi|people|чел.
Kompyuterda ishlayapti|Working at a computer|Работает за компьютером
Qurilma olib ketyapti|Carrying a device|Несёт устройство
Kabel ulayapti|Connecting a cable|Подключает кабель
Doskada yozyapti|Writing on the board|Пишет на доске
Doskani kuzatyapti|Watching the board|Смотрит на доску
Devorga jihoz o'rnatyapti|Mounting equipment on a wall|Монтирует оборудование на стену
Jihozni sozlayapti|Configuring a device|Настраивает устройство
Do'konda tanlayapti|Choosing in the shop|Выбирает в магазине
Ish bajaryapti|Working|Выполняет работу
Yuryapti|Walking|Идёт
Xaritani ochgan|Looking at the map|Смотрит карту
Turibdi|Standing|Стоит
Harakatsiz turibdi|Idle|Не двигается
Boshqa oynaga o'tgan|Switched to another window|Перешёл в другое окно
Hamma odamlar|Everyone|Все люди
Odamlar|People|Люди
Xonalar|Rooms|Кабинеты
Kuzatish|Follow|Следить
Kuzatishni to'xtatish|Stop following|Прекратить слежение
Yoniga borish|Walk to them|Подойти
Yonida|Next to|Рядом с
Xona|Room|Кабинет
Mashg'ulot|Lesson|Занятие
Bajarilgan qadam|Steps done|Выполнено шагов
Jamoaviy xona|Shared room|Общая комната
Laboratoriyada|In the lab|В лаборатории
hozir kirdi|just arrived|только что
Aloqa sust: oxirgi joyi ko'rsatilmoqda.|Weak connection: showing the last known place.|Слабая связь: показано последнее место.
Profilini ochish|Open the profile|Открыть профиль
laboratoriyadan chiqdi.|has left the lab.|вышел из лаборатории.
Jonli kuzatuv hali yoqilmagan. Supabase SQL Editor'da shu faylni ishga tushiring:|Live tracking is not switched on yet. Run this file in the Supabase SQL Editor:|Отслеживание ещё не включено. Выполните этот файл в Supabase SQL Editor:
Serverga ulanib bo'lmadi. Internetni tekshiring: ro'yxat o'zi yangilanadi.|Could not reach the server. Check the internet: the list refreshes by itself.|Нет связи с сервером. Проверьте интернет: список обновится сам.
Yuklanmoqda…|Loading…|Загрузка…
Bu yerda hozir hech kim yo'q.|Nobody is here right now.|Сейчас здесь никого нет.
Laboratoriyada hozir sizdan boshqa hech kim yo'q. Kimdir kirsa, shu yerda va xaritada darhol ko'rinadi.|Nobody but you is in the lab right now. As soon as someone comes in, they show up here and on the map.|Сейчас в лаборатории только вы. Как только кто-то войдёт, он сразу появится здесь и на карте.
Ro'yxatni ko'rsatish|Show the list|Показать список
Ro'yxatni yashirish|Hide the list|Скрыть список
Odam, xona yoki qurilma|Person, room or device|Человек, кабинет или устройство
Ro'yxat turi|List type|Вид списка
Laboratoriyadagi joyingiz administratorga ko'rinadi|The administrator can see where you are in the lab|Администратор видит, где вы находитесь в лаборатории
3D xarita bu qurilmada ochilmadi|The 3D map could not open on this device|3D-карта не открылась на этом устройстве
Ikki kompyuter|Two computers|Два компьютера
Uch kompyuter|Three computers|Три компьютера
To'rt kompyuter|Four computers|Четыре компьютера
Kesishgan kabel|Crossover cable|Перекрёстный кабель
To'g'ri kabel|Straight-through cable|Прямой кабель
Ikki kommutator|Two switches|Два коммутатора
Konsol noutbuki|Console laptop|Консольный ноутбук
Konsol kabeli|Console cable|Консольный кабель
Server qismlari|Server parts|Детали сервера
Server korpusi|Server case|Корпус сервера
IP kamera|IP camera|IP-камера
PoE kommutator|PoE switch|Коммутатор PoE
Bajaryapti|Working|Выполняет
Kompyuterda ishlamoqda|Working at a computer|Работает за компьютером
Kabel ulamoqda|Connecting a cable|Подключает кабель
Ish bajarmoqda|Working|Выполняет работу
Server0 konsoli (KVM) — buyruqlar yozish|Server0 console (KVM): type commands|Консоль Server0 (KVM): ввод команд
Stoldagi qutilar|Boxes on the desk|Коробки на столе
`;
const FLR = { 1: '1st', 2: '2nd', 3: '3rd' };
export const RXS = [
  [/^· (\S.*)$/, { en: '· $1', ru: '· $1' }],
  ...[1, 2, 3].flatMap(n => [[new RegExp(`^${n}-qavat yo'lagi devori$`), { en: `wall of the ${FLR[n]} floor corridor`, ru: `стена коридора ${n}-го этажа` }]]),
  [/^(\d{3})-xona devori$/, { en: 'wall of room $1', ru: 'стена кабинета $1' }],
  [/^(.+)-qavat$/, { en: 'Floor $1', ru: '$1-й этаж' }],
  [/^Qo'yiladigan joy: (.+)$/, { en: 'Goes on: $1', ru: 'Куда ставится: $1' }],
  [/^(\S+) stolga qo'yildi$/, { en: '$1 placed on the table', ru: '$1 на столе' }], [/^(\S+) devorga qo'yildi$/, { en: '$1 mounted on the wall', ru: '$1 на стене' }], [/^(\S+) shiftga qo'yildi$/, { en: '$1 mounted on the ceiling', ru: '$1 на потолке' }],
  [/^(\S+) o'chiq: sozlash oynasidagi quvvat tugmasini bosing$/, { en: '$1 is off: press the power button in the settings window', ru: '$1 выключен: нажмите кнопку питания в окне настройки' }],
  [/^(.+) qo'lingizda: boshqa joyga qo'ying yoki Q bilan do'konga qaytaring$/, { en: '$1 is in your hands: place it elsewhere or return it with Q', ru: '$1 у вас в руках: поставьте в другом месте или верните клавишей Q' }],
  [/^(.+) do'kon stoliga qaytdi$/, { en: '$1 is back on the shop desk', ru: '$1 снова на столе магазина' }],
  [/^(.+) stolga qaytarildi$/, { en: '$1 is back on the desk', ru: '$1 снова на столе' }],
  [/^(.+) qo'lingizda\. Qo'yiladigan joyga qarang, yashil belgi chiqqach E ni bosing: (.+)$/, { en: '$1 is in your hands. Look at the spot and press E when it turns green: $2', ru: '$1 у вас в руках. Посмотрите на место и нажмите E, когда оно станет зелёным: $2' }],
  [/^(.+) shkafga o'rnatilmaydi\. Qo'yiladigan joy: (.+)$/, { en: '$1 does not go in a rack. It goes on: $2', ru: '$1 не ставится в стойку. Куда ставится: $2' }],
  [/^1\) Ulagichni portga olib boring\s+2\) (.+?)\s+3\) bosib turing: (.+?)\s+\|\s+Esc: bekor$/, { en: '1) Bring the plug to the port 2) $1 3) hold: $2 | Esc: cancel', ru: '1) Поднесите разъём к порту 2) $1 3) удерживайте: $2 | Esc: отмена' }],
  [/^1\) Ulagichni portga olib boring\s+2\) qulf pastda bo'lsin \(R\)\s+3\) bosib turib itaring — «klik»\s+\|\s+Esc: bekor$/, { en: '1) Bring the plug to the port 2) keep the latch down (R) 3) press and hold until it clicks | Esc: cancel', ru: '1) Поднесите разъём к порту 2) защёлка внизу (R) 3) удерживайте до щелчка | Esc: отмена' }],
  [/^Band portni bosib turing — qulf bosiladi va kabel sug'uriladi/, { en: 'Hold a used port: the latch is pressed and the cable comes out (the end stays in your hand) | Esc: close', ru: 'Удерживайте занятый порт: защёлка нажмётся и кабель выйдет (конец останется в руке) | Esc: закрыть' }],
  [/^(.+) — band \(bosing: sug'urish\)$/, { en: '$1: in use (click to unplug)', ru: '$1: занят (нажмите, чтобы отключить)' }],
  [/^(.+) — band$/, { en: '$1: in use', ru: '$1: занят' }],
  [/^(.+) · qo'yib yuboring — port og'ziga to'g'rilanadi$/, { en: '$1 · let go to line it up with the port', ru: '$1 · отпустите, и разъём встанет напротив порта' }],
  [/^⟲ Aylantirish \(R\) · qulf: tepada ✗$/, { en: '⟲ Rotate (R) · latch: up ✗', ru: '⟲ Повернуть (R) · защёлка: вверху ✗' }], [/^⟲ Aylantirish \(R\) · qulf: pastda ✓$/, { en: '⟲ Rotate (R) · latch: down ✓', ru: '⟲ Повернуть (R) · защёлка: внизу ✓' }],
  [/^@(\S+) vazifani bajardi$/, { en: '@$1 has finished the task', ru: '@$1 выполнил задание' }],
  [/^(\d+) ta qurilma$/, { en: 'Devices: $1', ru: 'Устройств: $1' }], [/^(\d+) daqiqa$/, { en: '$1 min', ru: '$1 мин' }], [/^(\d+) kishi$/, { en: 'People: $1', ru: 'Людей: $1' }], [/^(\d+) soniya$/, { en: '$1 s', ru: '$1 с' }],
  [/^(.*→ .+) · to'g'ri \(straight-through\)$/i, { en: '$1 · straight-through', ru: '$1 · прямой (straight-through)' }], [/^(.*→ .+) · kesishgan \(cross-over\)$/i, { en: '$1 · crossover', ru: '$1 · перекрёстный (cross-over)' }], [/^(.*→ .+) · konsol \(rollover\)$/i, { en: '$1 · console (rollover)', ru: '$1 · консольный (rollover)' }], [/^(.*→ .+) · (telefon \(RJ11\)|koaksial \(F\)|optik tola \(LC–LC\)|IoT simlari)$/i, { en: '$1 · $2', ru: '$1 · $2' }],
  [/^IP: (.+) · shlyuz: (.+)$/, { en: 'IP: $1 · gateway: $2', ru: 'IP: $1 · шлюз: $2' }], [/^(.+) \(konsol noutbuki\)$/, { en: '$1 (console laptop)', ru: '$1 (консольный ноутбук)' }], [/^2\) (\S+) — IP manzil va yoqish$/, { en: '2) $1: IP address and power-up', ru: '2) $1: IP-адрес и включение' }],
  [/^(\d+) mashg'ulotdan bajarildi$/, { en: 'of $1 lessons done', ru: 'из $1 занятий выполнено' }], [/^(\d+) mashg'ulotdan bajarilgan$/, { en: 'of $1 lessons done', ru: 'из $1 занятий выполнено' }]
];
// port panelidagi uch qadamli ko'rsatma bo'laklari
export const PARTS = `
markaziy simni teshikka to'g'rilang|line up the centre wire with the hole|направьте центральный провод в отверстие
gaykani burab mahkamlang|tighten the nut|закрутите гайку
ulagichni port shakliga to'g'rilang|match the plug to the port shape|совместите разъём с формой порта
ikki yon vintini qotiring|tighten the two side screws|затяните два боковых винта
USB uchini portga to'g'rilang|line up the USB plug with the port|направьте USB-разъём в порт
oxirigacha itaring|push all the way in|вставьте до упора
simlarni D, + va − oyoqlariga to'g'rilang|line up the wires with the D, + and − pins|направьте провода на контакты D, + и −
LC juftini portga to'g'rilang|line up the LC pair with the port|направьте пару LC в порт
«klik»gacha itaring|push until it clicks|вставьте до щелчка`;
// avval tarjimasiz qolgan xabarlar: kabel ulash, konsol, kompyuter oynasi
export const MORE = `
Bu port band — avval uzing|This port is in use: unplug it first|Порт занят: сначала отключите
Avval qurilmani shkafga mahkamlang|Fasten the device in the rack first|Сначала закрепите устройство в стойке
Kabelning ikkala uchi bitta qurilmaga ulanmaydi|Both ends of a cable cannot go into one device|Оба конца кабеля нельзя подключить к одному устройству
Ulab bo'lmadi|Could not connect|Не удалось подключить
bu kabel uchun mos emas|does not suit this cable|не подходит для этого кабеля
kabelning ikkinchi uchi boshqa qurilmaga|the other end goes to another device|второй конец идёт к другому устройству
Portga yetib bo'lmadi — yaqinroq boring va qayta urinib ko'ring|Could not reach the port: come closer and try again|Не дотянуться до порта: подойдите ближе и попробуйте снова
Qo'lingizda boshqa kabel bor — avval uni ulang yoki Q bilan qo'ying|You are holding another cable: plug it in or put it back with Q|У вас в руке другой кабель: подключите его или верните клавишей Q
Qo'limdagi kabelni qaytarish|Put back the cable in my hand|Вернуть кабель из руки
Kabel ulash uchun avval kabel qutisidan kabel oling. Band portni bosib kabelni uzish mumkin.|To connect, first take a cable from the cable box. Click a used port to unplug it.|Чтобы подключить, сначала возьмите кабель из коробки. Нажмите занятый порт, чтобы отключить кабель.
Kompyuterda ishlash|Use the computer|Работать за компьютером
Orqa panel (kabel)|Back panel (cables)|Задняя панель (кабели)
Bosing — kabelni uzib qo'lga olish|Click to unplug the cable and take it|Нажмите, чтобы отключить кабель и взять его
konsol porti · bo'sh|console port · free|консольный порт · свободен
Switch va router ekransiz qurilmalar — ular konsol porti orqali boshqariladi. Konsol noutbuki havorang konsol kabeli bilan qurilmaning Console portiga ulanadi va PuTTY da Cisco IOS buyruqlari yoziladi.|Switches and routers have no screen, so they are managed through the console port. The console laptop connects to the device's Console port with the light-blue console cable, and Cisco IOS commands are typed in PuTTY.|У коммутаторов и маршрутизаторов нет экрана, ими управляют через консольный порт. Консольный ноутбук подключают голубым кабелем к порту Console, а команды Cisco IOS вводят в PuTTY.
Serverning klaviatura/monitor konsoli (Windows Server)|The server's keyboard and monitor console (Windows Server)|Консоль сервера с клавиатурой и монитором (Windows Server)
Yo'l to'silgan — qo'lda yaqinlashing (WASD)|The way is blocked: walk closer yourself (WASD)|Путь закрыт: подойдите сами (WASD)
Konsol noutbukida faqat PuTTY (konsol) ochiq|Only PuTTY (console) is available on the console laptop|На консольном ноутбуке доступна только PuTTY (консоль)
Serverda konsol kabeli porti yo'q|The server has no console cable port|На сервере нет порта для консольного кабеля
Konsol kabeli bilan bu kompyuterning RS 232 portini router yoki kommutatorning Console portiga ulang (kabel qutisidagi havorang kabel).|Connect this computer's RS 232 port to the Console port of a router or switch with a console cable (the light-blue one in the cable box).|Соедините порт RS 232 этого компьютера с портом Console маршрутизатора или коммутатора консольным кабелем (голубой кабель в коробке).
Boshlang'ich dialogga javob|Answer to the initial dialog|Ответ на начальный диалог
1) Imtiyozli va konfiguratsiya rejimi|1) Privileged and configuration mode|1) Привилегированный режим и режим настройки
4) Tekshirish va saqlash|4) Check and save|4) Проверка и сохранение
5) Tekshirish va saqlash|5) Check and save|5) Проверка и сохранение
1) Nom va VLAN lar (LAB — 10, MEHMON — 20)|1) Name and VLANs (LAB — 10, MEHMON — 20)|1) Имя и VLAN (LAB — 10, MEHMON — 20)
4) Boshqaruv IP (VLAN 10)|4) Management IP (VLAN 10)|4) IP управления (VLAN 10)
1) Hozirgi sozlamalar (adapter nomi — «Ethernet»)|1) Current settings (the adapter is called «Ethernet»)|1) Текущие настройки (имя адаптера — «Ethernet»)
2) Statik IP manzil, maska va shlyuz berish|2) Set a static IP address, mask and gateway|2) Задать статический IP-адрес, маску и шлюз
Statik manzil: «Use the following IP address» → IP, maska, shlyuz → OK|Static address: «Use the following IP address» → IP, mask, gateway → OK|Статический адрес: «Use the following IP address» → IP, маска, шлюз → OK
Joriy topshiriq buyruqlari:|Commands for the current task:|Команды текущего задания:
Boshqa namunalar:|Other examples:|Другие примеры:
Ofis va uy tarmoqlarida eng ko'p ishlatiladigan kabel: kompyuterni switchga ulaydi.|The most common cable in offices and homes: it connects a computer to a switch.|Самый распространённый кабель в офисе и дома: соединяет компьютер с коммутатором.
Har bir juft sim alohida ekranlangan, shuning uchun elektr shovqini kuchli joyda ham barqaror ishlaydi.|Each pair is shielded separately, so it stays reliable even where there is strong electrical noise.|Каждая пара экранирована отдельно, поэтому кабель надёжен и при сильных помехах.
Eng tez mis kabel: server va switchlarni yonma-yon, qisqa masofada ulaydi.|The fastest copper cable: it joins servers and switches side by side over short distances.|Самый быстрый медный кабель: соединяет серверы и коммутаторы на коротком расстоянии.
Qo'lingiz band: avval qurilmani shkafga qo'ying|Your hands are full: put the device in the rack first|Руки заняты: сначала поставьте устройство в стойку
Serverni o'zingiz yig'ing|Build your own server|Соберите сервер сами
Yig'ish stolida qismlarning mosligi tekshiriladi, narxi va parametrlari hisoblanadi|The bench checks that parts fit and works out the price and specifications|На столе проверяется совместимость деталей, считаются цена и характеристики
Yig'ish stolini ochish|Open the bench|Открыть стол сборки
Shkafga qaytish|Back to the rack|Назад к стойке
Tasmani kesish|Cut the tape|Разрезать ленту
Og'ir jihoz: shkafning pastki yarmiga qo'ying|Heavy: put it in the lower half of the rack|Тяжёлое устройство: ставьте в нижнюю половину стойки
Eng og'ir jihoz: shkafning eng pastiga qo'ying|The heaviest item: put it at the very bottom of the rack|Самое тяжёлое устройство: ставьте в самый низ стойки
Kommutator yoniga qo'ysangiz kabellar qisqa chiqadi|Next to the switch the cables come out short|Рядом с коммутатором кабели будут короче
Router va kommutatorlar odatda shkafning yuqori qismida, ko'z balandligida turadi|Routers and switches usually sit in the upper part of the rack, at eye level|Маршрутизаторы и коммутаторы обычно ставят вверху стойки, на уровне глаз
Gayka kiritish|Insert the cage nuts|Вставить гайки
Vint burash|Drive the screws|Закрутить винты
4 ta vint|4 screws|4 винта
Vintlarni bo'shatish|Loosen the screws|Ослабить винты
Nusxa olindi|Copied|Скопировано
Clipboard'ga yozib bo'lmadi|Could not write to the clipboard|Не удалось записать в буфер обмена
Clipboard yo'q|No clipboard|Буфер обмена недоступен
Quvvat adapteri ulandi|Power adapter plugged in|Адаптер питания подключён
Quvvat adapteri uzildi|Power adapter unplugged|Адаптер питания отключён
Raqam topilmadi|Number not found|Номер не найден
TFTP server IP manzilini kiriting|Enter the TFTP server IP address|Введите IP-адрес TFTP-сервера
Kalit kamida 8 belgi bo'lishi kerak|The key needs at least 8 characters|Ключ должен быть не короче 8 символов
Kalit kamida 8 belgi|Key: at least 8 characters|Ключ: не менее 8 символов
IP noto'g'ri|Wrong IP|Неверный IP
Maska noto'g'ri|Wrong mask|Неверная маска
Email manzil (ali@tatu.uz)|Email address (ali@tatu.uz)|Адрес почты (ali@tatu.uz)
Avval Sozlamalar: email manzil va server|First open Settings: email address and server|Сначала настройки: адрес почты и сервер
Clipboard'ni o'qib bo'lmadi — terminalga Ctrl+V bilan joylang|Could not read the clipboard: paste into the terminal with Ctrl+V|Не удалось прочитать буфер: вставьте в терминал через Ctrl+V
NVRAM tozalandi (startup-config o'chirildi)|NVRAM erased (startup-config deleted)|NVRAM очищена (startup-config удалён)
Konfiguratsiya NVRAM ga saqlandi|Configuration saved to NVRAM|Конфигурация сохранена в NVRAM
Fayl startup-config sifatida yuklandi|File loaded as startup-config|Файл загружен как startup-config
startup-config yo'q — avval Save|No startup-config: press Save first|Нет startup-config: сначала нажмите Save
Fayl running-config ga qo'shildi|File merged into running-config|Файл добавлен в running-config
Power Cycle gacha|until a power cycle|до перезагрузки
To'g'ri tarmoq manzilini kiriting|Enter a valid network address|Введите правильный адрес сети
— bu versiyada yo'q|: not in this version|: нет в этой версии
Traffic Generator 2D tarmoq laboratoriyasida ochiladi|Traffic Generator opens in the 2D network lab|Traffic Generator открывается в 2D-лаборатории сетей
Server javob bermadi: IP manzil, DNS va serverdagi HTTP xizmatini tekshiring.|The server did not answer: check the IP address, DNS and the HTTP service on the server.|Сервер не ответил: проверьте IP-адрес, DNS и службу HTTP на сервере.`;
