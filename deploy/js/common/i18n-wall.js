// Devor jihozlari, kabel uzunligi, narvon va videokuzatuv lug'ati (VR tarmoq laboratoriyasi).
const ROOMS = [114, 115, 214, 215, 216, 314, 315], FL = { 1: ['1st', '1-го'], 2: ['2nd', '2-го'], 3: ['3rd', '3-го'] };
export const DATA = `
${ROOMS.map(r => `${r}-xona|Room ${r}|Кабинет ${r}
${r}-xona rozetkasi|Outlet of room ${r}|Розетка кабинета ${r}
${r}-xona, eshik tomoni|Room ${r}, door side|Кабинет ${r}, у двери
${r}-xona, deraza tomoni|Room ${r}, window side|Кабинет ${r}, у окна`).join('\n')}
${[1, 2, 3].map(n => `${n}-qavat yo'lagi|${FL[n][0]} floor corridor|Коридор ${FL[n][1]} этажа
${n}-qavat yo'lagi rozetkasi|Outlet of the ${FL[n][0]} floor corridor|Розетка коридора ${FL[n][1]} этажа
${n}-qavat yo'lagi, chap tomoni|${FL[n][0]} floor corridor, left end|Коридор ${FL[n][1]} этажа, левый конец
${n}-qavat yo'lagi, zinapoya tomoni|${FL[n][0]} floor corridor, stairs end|Коридор ${FL[n][1]} этажа, у лестницы`).join('\n')}
1–2-qavat zinapoyasi|Stairs between floors 1 and 2|Лестница между 1-м и 2-м этажами
2–3-qavat zinapoyasi|Stairs between floors 2 and 3|Лестница между 2-м и 3-м этажами
215-xona, yig'ish stoli ustida|Room 215, above the assembly bench|Кабинет 215, над столом сборки
Kabel-kanal|Cable trunking|Кабель-канал
Kabel kuchaytirgichi|Cable booster|Усилитель кабеля
Portlar|Ports|Порты
Kabel ulash|Plug in the cable|Подключить кабель
Liniyani tekshirish|Test the line|Проверить линию
Bo'sh quti|Empty wall box|Пустая коробка
Rozetkani o'rnatish|Install the outlet|Установить розетку
Stolga qaytarish|Return to the desk|Вернуть на стол
Ma'lumot|Info|Сведения
Asboblar qutisidan olish|Take from the tool box|Взять из ящика с инструментами
Bu quti bo'sh: do'kondan devor rozetkasini oling|This box is empty: get a wall outlet from the shop|Коробка пуста: возьмите розетку в магазине
Simlar|Wires|Провода
Devordan chiqqan ikkita kabel uchini modullarga bosing (T568B rang tartibi).|Press the two cable ends from the wall into the modules (T568B colour order).|Вставьте два конца кабеля из стены в модули (порядок цветов T568B).
Mexanizm|Mechanism|Механизм
Mexanizmni ikkita vint bilan qutiga torting.|Fasten the mechanism to the box with two screws.|Закрепите механизм в коробке двумя винтами.
Ramka|Frame|Рамка
Oq ramkani bosib joylashtiring.|Press the white frame into place.|Прижмите белую рамку на место.
Portlarni ochish|Open the ports|Открыть порты
Rozetkani yechish|Remove the outlet|Снять розетку
Narvon|Ladder|Лестница-стремянка
Narvonlar|Ladders|Стремянки
Kameralar|Cameras|Камеры
Kamera|Camera|Камера
Kamera joyi|Camera spot|Место для камеры
Devor rozetkalari|Wall outlets|Розетки
Olib ketish|Take it|Взять
Qo'lingiz band: avval qo'ldagi narsani qo'ying|Your hands are full: put the item down first|Руки заняты: сначала положите предмет
Narvon qo'lingizda. Kamera joyiga olib boring: devordagi sariq belgi|You have the ladder. Take it to a camera spot: the yellow mark on the wall|Стремянка у вас. Отнесите её к месту для камеры: жёлтая метка на стене
Narvon joyiga qaytarildi|The ladder is back in its place|Стремянка возвращена на место
Narvon turdi. Endi chiqing|The ladder is set. Climb up|Стремянка стоит. Поднимайтесь
Narvon o'rnatildi|The ladder is set|Стремянка установлена
ishlayapti|working|работает
quvvat bor, aloqa yo'q|powered, no link|питание есть, связи нет
kabel ulangan, PoE quvvati yo'q|cable plugged in, no PoE power|кабель подключён, питания PoE нет
kabel ulanmagan|no cable|кабель не подключён
Kamerani o'rnatish|Install the camera|Установить камеру
Kamera qo'lingizda emas|You are not holding a camera|Камеры нет в руках
Kabelni ulash|Plug in the cable|Подключить кабель
Burchak va sozlash|Angle and settings|Угол и настройка
Kabel va yechish|Cable and removal|Кабель и снятие
Sakrash|Jump|Прыжок
: tushish|: climb down|: спуститься
Tushish|Climb down|Спуститься
Tasvir va sozlash|View and settings|Изображение и настройка
Narvonni qo'yish|Set the ladder here|Поставить стремянку
Joyiga qaytarish|Put it back|Вернуть на место
Narvonga chiqish|Climb the ladder|Подняться
Narvonni olish|Take the ladder|Взять стремянку
Yetish uchun narvon kerak|You need a ladder to reach it|Чтобы достать, нужна стремянка
Kamera 2,7 m balandlikda. Yo'lakdagi narvonni olib keling|The camera is 2.7 m up. Bring the ladder from the corridor|Камера на высоте 2,7 м. Принесите стремянку из коридора
Kamera qo'lingizda emas: tushib, uni do'kon stolidan oling|You are not holding a camera: climb down and take it from the shop desk|Камеры нет в руках: спуститесь и возьмите её со стола магазина
Teshik|Holes|Отверстия
Dyubel|Wall plugs|Дюбели
Montaj qutisi|Mounting box|Монтажная коробка
Derazadagi manzara: Buxoro, Poi Kalon.|View from the window: Poi Kalon, Bukhara.|Вид из окна: Пои-Калян, Бухара.
Burg'ini 1-belgiga tirab, tugmani bosib turing|Put the drill bit on mark 1 and hold the button|Приставьте сверло к метке 1 и удерживайте кнопку
Endi 2-belgini teshing|Now drill mark 2|Теперь просверлите метку 2
Diametri 6 mm, chuqurligi 38 mm. Qog'oz andaza ikki teshik orasini aniq ushlaydi.|6 mm wide, 38 mm deep. The paper template keeps the holes exactly the right distance apart.|Диаметр 6 мм, глубина 38 мм. Бумажный шаблон точно задаёт расстояние между отверстиями.
1-teshikka plastik dyubelni kiriting|Push a plastic wall plug into hole 1|Вставьте пластиковый дюбель в отверстие 1
2-teshikka ham dyubel kiriting|Push a wall plug into hole 2 as well|Вставьте дюбель и в отверстие 2
Vint g'ishtda ushlanmaydi. Dyubel ichkarida kengayib, uni mahkam qisadi.|A screw does not hold in brick. The plug expands inside the hole and grips it firmly.|Винт в кирпиче не держится. Дюбель расширяется внутри и крепко его зажимает.
Qutini birinchi vint bilan torting|Fasten the box with the first screw|Закрепите коробку первым винтом
Ikkinchi vintni ham oxirigacha burang|Drive the second screw all the way in too|Закрутите до конца и второй винт
Vint qiyalama joylashgan ikki teshikka tushadi, shuning uchun quti aylanib ketmaydi.|The two screws sit diagonally, so the box cannot turn.|Винты стоят по диагонали, поэтому коробка не провернётся.
Kamerani qutiga kiritib, soat yo'nalishida burang|Put the camera on the box and turn it clockwise|Вставьте камеру в коробку и поверните по часовой стрелке
Chertki eshitilsa, qulf yopildi va kamera mahkam turibdi.|A click means the lock has closed and the camera is held firmly.|Щелчок означает, что замок закрылся и камера держится крепко.
Bosib turing|Press and hold|Удерживайте
Devor kesimi|Inside the wall|Разрез стены
Bu ish uchun shurupovyort kerak|This step needs the drill|Для этого нужен шуруповёрт
Kamera devorda mahkam turibdi|The camera is firmly on the wall|Камера надёжно закреплена на стене
Endi unga PoE kabelini ulaymiz.|Next, we connect a PoE cable to it.|Теперь подключим к ней кабель PoE.
Sumkada|In the bag|В сумке
Kamera sumkaga solindi, narvon qo'lingizda. Devordagi sariq belgi ostiga olib boring|The camera is in your bag and the ladder is in your hands. Take it to the yellow mark on the wall|Камера в сумке, стремянка в руках. Отнесите её под жёлтую метку на стене
Qo'lingiz band: avval qo'ldagi narsani qo'ying (Q)|Your hands are full: put the item down first (Q)|Руки заняты: сначала положите предмет (Q)
Kabel stendidan kabel olib, bir uchini PoE portga, ikkinchisini shu kameraga ulang.|Take a cable from the cable stand, plug one end into a PoE port and the other into this camera.|Возьмите кабель на стенде, один конец подключите к порту PoE, другой к этой камере.
Kabelni chiqarish|Unplug the cable|Отключить кабель
Kamerani yechish|Remove the camera|Снять камеру
aloqa yo'q|no link|связи нет
10 Gbit/s gacha, optik|up to 10 Gbit/s, fibre|до 10 Гбит/с, оптика
Kabel o'rtasida bo'sh devor topilmadi: kabelni boshqa yo'ldan torting|No free wall near the middle of the cable: run it another way|У середины кабеля нет свободной стены: проложите его иначе
Ishlayapti|Working|Работает
Quvvat yo'q|No power|Нет питания
Quvvatni kabelning o'zidan oladi (PoE): kirishi PoE kommutator yoki injektor tomonda bo'lishi kerak.|It is powered over the cable itself (PoE): its input must face the PoE switch or injector.|Питается по самому кабелю (PoE): вход должен быть со стороны PoE-коммутатора или инжектора.
Signalni qabul qilib, yangidan uzatadi. Shuning uchun undan keyin yana 100 m kabel tortish mumkin.|It receives the signal and sends it out anew, so another 100 m of cable can follow.|Принимает сигнал и передаёт его заново, поэтому дальше можно проложить ещё 100 м кабеля.
Yechib olish|Remove|Снять
Kabelda PoE bor: uzaytirgich signalni ham, quvvatni ham yana 100 m ga uzatadi|The cable carries PoE: the extender passes both signal and power for another 100 m|По кабелю идёт PoE: удлинитель передаёт и сигнал, и питание ещё на 100 м
Kichik kommutator signalni qaytadan yaratadi, tezlik pasaymaydi|A small switch regenerates the signal, so the speed does not drop|Небольшой коммутатор восстанавливает сигнал, скорость не падает
Shunday qoldirish|Leave it as it is|Оставить так
Keyin «Kabellar» oynasidan ham qo'ysa bo'ladi. 100 m dan ancha uzoq masofaga optik tola va ikkita mediakonverter ishlatiladi|You can also add it later in the “Cables” window. For much longer runs use fibre and two media converters|Можно добавить и позже в окне «Кабели». Для гораздо больших расстояний берут оптику и два медиаконвертера
Kuchaytirgich|Booster|Усилитель
Quvvat yo'q: kabel PoE portdan yoki injektordan kelishi kerak|No power: the cable must come from a PoE port or an injector|Нет питания: кабель должен идти от порта PoE или инжектора
Kabel ulanmagan|No cable|Кабель не подключён
Aloqa yo'q: kabel turi, uzunligi yoki port holatini tekshiring|No link: check the cable type, its length or the port|Нет связи: проверьте тип и длину кабеля или порт
Yozuv qurilmasi tanlanmagan|No recorder chosen|Регистратор не выбран
Tasvir yo'q|No image|Нет изображения
Ulanmoqda…|Connecting…|Подключение…
Quvvat: 12 V adapter|Power: 12 V adapter|Питание: адаптер 12 В
Quvvat: PoE|Power: PoE|Питание: PoE
Quvvat yo'q: kabel PoE portdan kelishi kerak|No power: the cable must come from a PoE port|Нет питания: кабель должен идти от порта PoE
Tarmoq aloqasi yo'q|No network link|Нет связи с сетью
IP manzil berilmagan|No IP address|IP-адрес не задан
Yozuv hali ketmayapti|Not recording yet|Запись ещё не идёт
Tanlanmagan|Not chosen|Не выбран
Doimiy yozuv|Continuous recording|Непрерывная запись
Faqat harakat bo'lganda|Only on motion|Только при движении
Chap / o'ng|Left / right|Влево / вправо
Past / yuqori|Down / up|Вниз / вверх
Qizil bilan belgilangan maydonlarni to'g'rilang|Correct the fields marked in red|Исправьте поля, отмеченные красным
Burchakni o'zgartirish uchun narvonga chiqing: bu kamera qo'lda buriladi.|Climb the ladder to change the angle: this camera is turned by hand.|Чтобы изменить угол, поднимитесь на стремянку: эта камера поворачивается вручную.
Ekrandagi nom|Name on screen|Имя на экране
Yozuv qurilmasi|Recorder|Регистратор
Yozuv rejimi|Recording mode|Режим записи
Bo'sh manzilni taklif qilish|Suggest a free address|Предложить свободный адрес
Yozuv qurilmasi yo'q: do'kondan NVR yoki server oling|No recorder: get an NVR or a server from the shop|Нет регистратора: возьмите NVR или сервер в магазине
Videokuzatuv|Video surveillance|Видеонаблюдение
Jonli|Live|Прямой эфир
Arxiv|Archive|Архив
Yozuv va disk|Recording and disk|Запись и диск
Bu kompyuterda IP manzil yo'q|This computer has no IP address|У этого компьютера нет IP-адреса
Kamerani o'rnating, PoE portga ulang va sozlash oynasida yozuv qurilmasi sifatida shu qurilmani tanlang.|Install a camera, plug it into a PoE port and choose this device as the recorder in its settings.|Установите камеру, подключите к порту PoE и в её настройках выберите это устройство регистратором.
Kameralar ro'yxati|Camera list|Список камер
Chapga|Left|Влево
O'ngga|Right|Вправо
Yuqoriga|Up|Вверх
Pastga|Down|Вниз
Yaqinroq|Zoom in|Ближе
Uzoqroq|Zoom out|Дальше
Hamma kameralarga qaytish uchun tasvirni bosing.|Click the image to return to all cameras.|Нажмите на изображение, чтобы вернуться ко всем камерам.
Kattalashtirish uchun tasvirni bosing.|Click an image to enlarge it.|Нажмите на изображение, чтобы увеличить.
Bu brauzer arxiv uchun xotira bermadi (maxfiy oyna bo'lishi mumkin). Jonli tasvir ishlaydi.|This browser gave no storage for the archive (it may be a private window). Live view works.|Браузер не выделил память для архива (возможно, приватное окно). Прямой эфир работает.
Arxiv bo'sh. Kamera yozuv qurilmasiga ulangach, kadrlar shu yerda paydo bo'ladi.|The archive is empty. Frames appear here once a camera reaches the recorder.|Архив пуст. Кадры появятся здесь, когда камера подключится к регистратору.
Vaqt chizig'i|Timeline|Шкала времени
Ijro etish|Play|Воспроизвести
To'xtatish|Pause|Пауза
Oldingi kadr|Previous frame|Предыдущий кадр
Keyingi kadr|Next frame|Следующий кадр
Harakat bor|Motion|Движение
Oddiy yozuv|Regular recording|Обычная запись
Yozilmoqda|Recording|Идёт запись
Tekshirilmoqda…|Checking…|Проверка…
Holati|Status|Состояние
IP manzil|IP address|IP-адрес
Sozlash|Set up|Настроить
Saqlash|Save|Сохранить
Maska|Mask|Маска
Shlyuz|Gateway|Шлюз
Disk necha kunga yetadi|How many days the disk lasts|На сколько дней хватит диска
Disk hajmi|Disk size|Объём диска
Umumiy oqim|Total stream|Общий поток
Bir kunda|Per day|За сутки
Saqlanish muddati|Kept for|Срок хранения
Disk to'lganda eng eski yozuv ustidan yoziladi. Harakat bo'yicha yozish oqimni taxminan uch barobar kamaytiradi.|When the disk is full, the oldest recording is overwritten. Recording on motion cuts the stream to about a third.|Когда диск заполнен, перезаписывается самая старая запись. Запись по движению уменьшает поток примерно втрое.
Aniqmi? Kadrlarni qaytarib bo'lmaydi|Sure? The frames cannot be restored|Точно? Кадры нельзя будет вернуть
Arxivni tozalash|Clear the archive|Очистить архив
Tarmoq sozlamasi|Network settings|Настройки сети
Kabel ulanmagan yoki aloqa yo'q.|No cable or no link.|Кабель не подключён или нет связи.
Jonli tasvir, arxiv, yozuv va disk|Live view, archive, recording and disk|Прямой эфир, архив, запись и диск
Dastur tarmoqdagi videoregistrator yoki serverga ulanadi: jonli tasvir, arxiv va kameralar holati.|The app connects to a video recorder or server on the network: live view, archive and camera status.|Программа подключается к регистратору или серверу в сети: прямой эфир, архив и состояние камер.
Videokuzatuvni ochish|Open video surveillance|Открыть видеонаблюдение
Avval narvondan tushing|Climb down the ladder first|Сначала спуститесь со стремянки
Optik tola|Fibre|Оптика
Optik tola (LC–LC)|Fibre (LC–LC)|Оптика (LC–LC)
Optik tola (LC–LC, sariq)|Fibre (LC–LC, yellow)|Оптика (LC–LC, жёлтая)
2 km gacha, tezlik pasaymaydi. SFP portlar yoki ikkita mediakonverter orasida: 100 m dan ancha uzoq masofa uchun|Up to 2 km with no loss of speed. Between SFP ports or two media converters: for runs far beyond 100 m|До 2 км без потери скорости. Между портами SFP или двумя медиаконвертерами: для расстояний намного больше 100 м
Kabel va rozetka|Cable and outlets|Кабель и розетки
Devor rozetkasi, 2 × RJ45|Wall outlet, 2 × RJ45|Настенная розетка, 2 × RJ45
Xona devoridagi bo'sh qutiga o'rnatiladi · kabeli devor ichidan server xonasidagi patch-panelga boradi|Goes into an empty box on a room wall · its cable runs inside the wall to the patch panel in the server room|Ставится в пустую коробку на стене комнаты · кабель идёт в стене к патч-панели в серверной
Kabel-kanal 25 × 16 mm, 10 m|Cable trunking 25 × 16 mm, 10 m|Кабель-канал 25 × 16 мм, 10 м
Plastik himoya: kamera kabeli devor bo'ylab shuning ichida yotadi · yetmasa keraklicha o'zi qo'shiladi|Plastic cover: the camera cable runs along the wall inside it · more is added automatically if you run short|Пластиковая защита: кабель камеры идёт по стене внутри неё · если не хватит, добавится само
TP-Link TL-POE150S injektor|TP-Link TL-POE150S injector|Инжектор TP-Link TL-POE150S
Oddiy kommutatordan kelgan kabelga quvvat qo'shadi: bitta kamera yoki Wi-Fi nuqta uchun · tokchada|Adds power to a cable from an ordinary switch: for one camera or Wi-Fi point · on a shelf|Добавляет питание в кабель от обычного коммутатора: для одной камеры или точки Wi-Fi · на полке
Dahua PFT1300 PoE uzaytirgich|Dahua PFT1300 PoE extender|PoE-удлинитель Dahua PFT1300
100 m dan uzun kabel o'rtasiga: signal va quvvatni yana 100 m ga uzatadi · 1 kirish, 2 chiqish · devorga|For the middle of a cable over 100 m: passes signal and power for another 100 m · 1 in, 2 out · on the wall|В середину кабеля длиннее 100 м: передаёт сигнал и питание ещё на 100 м · 1 вход, 2 выхода · на стену
SNR-CVT-1000B mediakonverter|SNR-CVT-1000B media converter|Медиаконвертер SNR-CVT-1000B
Mis kabelni optik tolaga o'tkazadi, 100 m dan ancha uzoq masofa uchun; ikki uchiga bittadan kerak · tokchada|Converts copper to fibre for runs far beyond 100 m; you need one at each end · on a shelf|Переводит медный кабель в оптику для расстояний намного больше 100 м; нужен по одному на каждом конце · на полке
Gumbaz kamera · 4 MP · 2,8 mm, 97° · xona va yo'lak uchun · PoE|Dome camera · 4 MP · 2.8 mm, 97° · for rooms and corridors · PoE|Купольная камера · 4 Мп · 2,8 мм, 97° · для комнат и коридоров · PoE
Silindr kamera · 4 MP · tungi yoritgich 30 m · uzun yo'lak va zinapoya uchun · PoE|Bullet camera · 4 MP · 30 m night light · for long corridors and stairs · PoE|Цилиндрическая камера · 4 Мп · ночная подсветка 30 м · для длинных коридоров и лестниц · PoE
Buriladigan PTZ kamera · 4 MP · 4× zum · masofadan buriladi · PoE+|PTZ camera · 4 MP · 4× zoom · turned remotely · PoE+|Поворотная PTZ-камера · 4 Мп · зум 4× · управляется удалённо · PoE+
Hikvision DS-7608NI-Q2 va 4 TB WD Purple|Hikvision DS-7608NI-Q2 with 4 TB WD Purple|Hikvision DS-7608NI-Q2 и WD Purple 4 ТБ
Tarmoq videoregistratori · 8 kamera · disk ichida · shkafga|Network video recorder · 8 cameras · disk inside · for the rack|Сетевой видеорегистратор · 8 камер · диск внутри · в шкаф
2 × GigabitEthernet · 4 EHWIC slot|2 × GigabitEthernet · 4 EHWIC slots|2 × GigabitEthernet · 4 слота EHWIC
2 × GigabitEthernet · 2 EHWIC slot · kichik ofis uchun · tokchada|2 × GigabitEthernet · 2 EHWIC slots · for a small office · on a shelf|2 × GigabitEthernet · 2 слота EHWIC · для малого офиса · на полке
2 × FastEthernet · 4 HWIC slot · eski avlod|2 × FastEthernet · 4 HWIC slots · older generation|2 × FastEthernet · 4 слота HWIC · старое поколение
24 × Gigabit PoE+ · 4 × SFP · L3 marshrutlash|24 × Gigabit PoE+ · 4 × SFP · L3 routing|24 × Gigabit PoE+ · 4 × SFP · маршрутизация L3
24 × FastEthernet + 2 × Gigabit · L2 · eski avlod|24 × FastEthernet + 2 × Gigabit · L2 · older generation|24 × FastEthernet + 2 × Gigabit · L2 · старое поколение
Sanoat kommutatori · 8 × FastEthernet + 2 × Gigabit · issiq va changga chidamli · tokchada|Industrial switch · 8 × FastEthernet + 2 × Gigabit · withstands heat and dust · on a shelf|Промышленный коммутатор · 8 × FastEthernet + 2 × Gigabit · устойчив к жаре и пыли · на полке
5 × Gigabit · bitta xona yoki uzun kabel o'rtasi uchun · tokchada|5 × Gigabit · for one room or the middle of a long cable · on a shelf|5 × Gigabit · для одной комнаты или середины длинного кабеля · на полке
5 port · 4 tasi PoE+ · kameralarga quvvat beradi · tokchada|5 ports · 4 with PoE+ · powers cameras · on a shelf|5 портов · 4 с PoE+ · питает камеры · на полке
Xavfsizlik devori · 8 × Gigabit · FirePOWER · tokchada|Firewall · 8 × Gigabit · FirePOWER · on a shelf|Межсетевой экран · 8 × Gigabit · FirePOWER · на полке
Qo'lingizda narvon bor. Avval uni qo'ying (Q)|You are holding the ladder. Put it back first (Q)|У вас в руках стремянка. Сначала верните её (Q)
Rozetkani devordagi bo'sh qutiga olib boring|Take the outlet to an empty box on a wall|Отнесите розетку к пустой коробке на стене
Kamerani belgilangan joyga olib boring|Take the camera to a marked spot|Отнесите камеру к отмеченному месту
Kuchaytirgich: K tugmasi bilan «Kabellar» oynasini oching|Booster: press K to open the “Cables” window|Усилитель: клавишей K откройте окно «Кабели»
Narvonga chiqib, kamerani o'rnating|Climb up and install the camera|Поднимитесь и установите камеру
Narvonni kamera ostiga qo'ying|Set the ladder under the camera spot|Поставьте стремянку под место камеры
Stoldan kamerani oling|Take the camera from the desk|Возьмите камеру со стола
Stoldagi qutidan kommutatorni oling|Take the switch from the box on the desk|Достаньте коммутатор из коробки на столе
Kommutatorni shkafga mahkamlang|Fasten the switch in the rack|Закрепите коммутатор в шкафу
Narvonni oling|Take the ladder|Возьмите стремянку
Kamerani sozlang|Set up the camera|Настройте камеру
Yozuv qurilmasini tanlang|Choose the recorder|Выберите регистратор
Serverda arxivni oching|Open the archive on the server|Откройте архив на сервере
Videokuzatuv: kamera o'rnatish va yozib olish|Video surveillance: install a camera and record it|Видеонаблюдение: установка камеры и запись
IP kamera — tarmoqdagi oddiy qurilma: unga|An IP camera is an ordinary network device: it needs a|IP-камера — обычное сетевое устройство: ей нужны
kerak. Quvvat alohida simsiz, o'sha tarmoq kabelining o'zidan keladi (|to work. Power comes over the same network cable, with no separate wire (|для работы. Питание идёт по тому же сетевому кабелю, без отдельного провода (
, IEEE 802.3af). Kamera tasvirni kommutator orqali server yoki NVR ga yuboradi, u esa diskka yozadi. Bu mashg'ulotda kamerani narvonda turib o'rnatasiz, kabelini devor bo'ylab kabel-kanalda tortasiz va yozuvni arxivdan ko'rasiz.|, IEEE 802.3af). The camera sends its image through a switch to a server or NVR, which writes it to disk. In this lesson you install a camera from a ladder, run its cable along the wall in trunking and watch the recording in the archive.|, IEEE 802.3af). Камера передаёт изображение через коммутатор на сервер или NVR, а тот пишет его на диск. На этом занятии вы установите камеру со стремянки, проложите кабель по стене в кабель-канале и посмотрите запись в архиве.
215-xonadagi do'kondan IP kamera sotib oling|Buy an IP camera in the shop in room 215|Купите IP-камеру в магазине в кабинете 215
. Yo'lakka silindr kamera, xonaga gumbazli kamera mos. Aylanadigan (PTZ) kamerani kuzatuv oynasidan burish mumkin.|. A bullet camera suits a corridor, a dome camera suits a room. A PTZ camera can be turned from the surveillance window.|. Для коридора подходит цилиндрическая камера, для комнаты — купольная. PTZ-камеру можно поворачивать из окна наблюдения.
Narvonni kamera joyiga qo'ying, chiqib kamerani mahkamlang|Set the ladder at a camera spot, climb up and fasten the camera|Поставьте стремянку у места камеры, поднимитесь и закрепите камеру
Narvon har qavatda zinapoya yonidagi yo'lakda turadi:|Each floor has a ladder in the corridor by the stairs: press|На каждом этаже стремянка стоит в коридоре у лестницы: возьмите её клавишей
bilan oling. Yo'lak, xona va zinapoyalarda kamera joylari bor, ular narvon qo'lingizda bo'lganda ko'rinadi. Narvonni qo'yib, stoldan kamerani oling, qaytib|to take it. Corridors, rooms and stairs have camera spots that show up while you hold the ladder. Set the ladder, take the camera from the desk, come back and press|В коридорах, кабинетах и на лестницах есть места для камер, они видны, пока стремянка у вас в руках. Поставьте её, возьмите камеру со стола, вернитесь и клавишей
bilan yuqoriga chiqing: teshik, dyubel, montaj qutisi, keyin kamera.|to climb up: holes, wall plugs, mounting box, then the camera.|поднимитесь: отверстия, дюбели, монтажная коробка, затем камера.
Shkafga PoE kommutator (yoki injektor) o'rnatib, uni|Mount a PoE switch (or injector) in the rack and connect it to|Установите в шкаф PoE-коммутатор (или инжектор) и подключите его к
SW2 oddiy kommutator: u kabelga quvvat bermaydi. Do'kondan|SW2 is an ordinary switch: it puts no power on the cable. Buy a|SW2 — обычный коммутатор: он не даёт питание в кабель. Возьмите в магазине
yoki boshqa PoE kommutatorni oling, 42U shkafga o'rnating va to'g'ri yoki «Avto» kabel bilan SW2 ga ulang.|or another PoE switch, mount it in the 42U rack and connect it to SW2 with a straight or “Auto” cable.|или другой PoE-коммутатор, установите в шкаф 42U и подключите к SW2 прямым кабелем или «Авто».
Kamera kabelini PoE portga ulang|Plug the camera cable into a PoE port|Подключите кабель камеры к порту PoE
Kabelning bir uchini PoE portga, ikkinchisini narvonda turib kameraga ulang. Kabel polda yotmaydi: devor bo'ylab plastik kabel-kanalda o'tadi. Yo'l 100 m dan uzun bo'lsa, o'rtasiga PoE uzaytirgich qo'yiladi (|Plug one end into a PoE port and the other into the camera from the ladder. The cable does not lie on the floor: it runs along the wall in plastic trunking. If the run is over 100 m, a PoE extender goes in the middle (|Один конец кабеля подключите к порту PoE, другой — к камере, стоя на стремянке. Кабель не лежит на полу: он идёт по стене в пластиковом кабель-канале. Если путь длиннее 100 м, в середину ставится PoE-удлинитель (
Kameraga|Give the camera an IP from the|Задайте камере IP из сети
tarmog'idan IP bering va ko'rish burchagini sozlang|network and set its viewing angle|и настройте угол обзора
Kameraga qarab|Look at the camera and press|Посмотрите на камеру и нажмите
. «Bo'sh manzilni taklif qilish» band bo'lmagan IP ni topadi, maska 255.255.255.0.|. “Suggest a free address” finds an unused IP, the mask is 255.255.255.0.|. «Предложить свободный адрес» найдёт незанятый IP, маска 255.255.255.0.
Yozuv qurilmasini tanlang va birinchi kadr yozilishini kuting|Choose the recorder and wait for the first frame|Выберите регистратор и дождитесь первого кадра
Shu oynada|In the same window choose|В том же окне выберите
ni tanlang. Kamera serverga yetib borsa, bir necha soniyada yozuv boshlanadi. Harakat sezilganda kadrlar alohida belgilanadi.|from the list. If the camera can reach the server, recording starts in a few seconds. Frames with motion are marked separately.|из списка. Если камера достаёт до сервера, запись начнётся через несколько секунд. Кадры с движением отмечаются отдельно.
Serverda kuzatuv markazini ochib, arxivni ko'ring|Open the surveillance centre on the server and watch the archive|Откройте центр наблюдения на сервере и посмотрите архив
Server shkafiga qarab|Look at the server rack and press|Посмотрите на серверный шкаф и нажмите
. Tarmoqdagi istalgan kompyuterning ish stolidan ham ochsa bo'ladi.|. It also opens from the desktop of any computer on the network.|. Открывается и с рабочего стола любого компьютера в сети.
va|and|и
Shu yerdagi jihozlar|Equipment here|Оборудование здесь
kabel|cable|кабель
oynasi).|window).|окно).
bo'sh|free|свободно
10 Gbit/s gacha|up to 10 Gbit/s|до 10 Гбит/с
1 Gbit/s gacha|up to 1 Gbit/s|до 1 Гбит/с
40 Gbit/s gacha|up to 40 Gbit/s|до 40 Гбит/с
100 Mbit/s, paketlar yo'qoladi|100 Mbit/s, packets are lost|100 Мбит/с, пакеты теряются
10 Mbit/s, paketlar yo'qoladi|10 Mbit/s, packets are lost|10 Мбит/с, пакеты теряются
quvvat|power|питание
`;
const S = { "10 Gbit/s gacha": ['up to 10 Gbit/s', 'до 10 Гбит/с'], "1 Gbit/s gacha": ['up to 1 Gbit/s', 'до 1 Гбит/с'], "40 Gbit/s gacha": ['up to 40 Gbit/s', 'до 40 Гбит/с'], "100 Mbit/s, paketlar yo'qoladi": ['100 Mbit/s, packets are lost', '100 Мбит/с, пакеты теряются'], "10 Mbit/s, paketlar yo'qoladi": ['10 Mbit/s, packets are lost', '10 Мбит/с, пакеты теряются'], "aloqa yo'q": ['no link', 'связи нет'] };
const esc = s => s.replace(/[/.*+?^${}()|[\]\\]/g, '\\$&');
export const RXS = [
  ...Object.entries(S).flatMap(([k, [en, ru]]) => [[new RegExp(`^Mis kabel \\(CAT6, CAT7, CAT8\\) uchun chegara 100 m\\. Hozir: ${esc(k)}\\.$`), { en: `The limit for copper cable (CAT6, CAT7, CAT8) is 100 m. Now: ${en}.`, ru: `Предел для медного кабеля (CAT6, CAT7, CAT8) — 100 м. Сейчас: ${ru}.` }]]),
  [/^Devordan chiqqan ikkita kabel uchini modullarga bosing \(T568B rang tartibi\)\. Qoldi: (\d+)$/, { en: 'Press the two cable ends from the wall into the modules (T568B colour order). Left: $1', ru: 'Вставьте два конца кабеля из стены в модули (порядок цветов T568B). Осталось: $1' }],
  [/^Mexanizmni ikkita vint bilan qutiga torting\. Qoldi: (\d+)$/, { en: 'Fasten the mechanism to the box with two screws. Left: $1', ru: 'Закрепите механизм в коробке двумя винтами. Осталось: $1' }],
  [/^Oq ramkani bosib joylashtiring\. Qoldi: (\d+)$/, { en: 'Press the white frame into place. Left: $1', ru: 'Прижмите белую рамку на место. Осталось: $1' }],
  [/^Rozetkani o'rnatish: (.+)$/, { en: 'Install the outlet: $1', ru: 'Установка розетки: $1' }],
  [/^Rozetka tayyor\. Uning portlari server xonasidagi PP215 panelda (.+) va (.+) deb yozilgan$/, { en: 'The outlet is ready. Its ports are labelled $1 and $2 on panel PP215 in the server room', ru: 'Розетка готова. Её порты на панели PP215 в серверной подписаны $1 и $2' }],
  [/^((?:ROZ|CAM|EXT|KSW)\S*), (.+)$/, { en: '$1, $2', ru: '$1, $2' }], [/^(\d+) m, (.+)$/, { en: '$1 m, $2', ru: '$1 м, $2' }],
  [/^(Simlar|Mexanizm|Ramka|Teshik|Dyubel|Montaj qutisi|Kamera) (\d+)$/, { en: '$1 $2', ru: '$1 $2' }],
  [/^Xonada: (.+)\.$/, { en: 'In the room: $1.', ru: 'В комнате: $1.' }], [/^PP215 panelda: (.+)\.$/, { en: 'On panel PP215: $1.', ru: 'На панели PP215: $1.' }],
  [/^Umumiy uzunligi (\d+) m, aloqa bor\.$/, { en: 'Total length $1 m, the link is up.', ru: 'Общая длина $1 м, связь есть.' }], [/^Umumiy uzunligi (\d+) m, aloqa yo'q\.$/, { en: 'Total length $1 m, no link.', ru: 'Общая длина $1 м, связи нет.' }],
  [/^Ishlashi uchun 215-xonada PP215 ning (\S+) portini kommutatorga ulang\.$/, { en: 'To make it work, connect port $1 of PP215 in room 215 to a switch.', ru: 'Чтобы линия заработала, соедините порт $1 панели PP215 в кабинете 215 с коммутатором.' }],
  [/^Liniya (\S+)$/, { en: 'Line $1', ru: 'Линия $1' }], [/^(\S+): liniyalar sinovi$/, { en: '$1: line test', ru: '$1: проверка линий' }],
  [/^(.+) ni devorga o'rnatish$/, { en: 'Mount $1 on the wall', ru: 'Установка $1 на стену' }],
  [/^(\S+) o'rnatildi\. Endi kabel ulang: PoE kommutator yoki injektordan keladi$/, { en: '$1 is installed. Now plug in the cable: it comes from a PoE switch or injector', ru: '$1 установлена. Теперь подключите кабель: он идёт от PoE-коммутатора или инжектора' }],
  [/^(\S+) yechildi va do'kon stoliga qaytdi$/, { en: '$1 was removed and is back on the shop desk', ru: '$1 снято и возвращено на стол магазина' }],
  [/^Kabel: (\S+) (\S+), (\d+) m\.$/, { en: 'Cable: $1 $2, $3 m.', ru: 'Кабель: $1 $2, $3 м.' }],
  [/^Kabel-kanal: (\d+) m xarid qilindi, kabel devor bo'ylab yopildi$/, { en: 'Cable trunking: bought $1 m, the cable is covered along the wall', ru: 'Кабель-канал: куплено $1 м, кабель закрыт вдоль стены' }],
  [/^Kabel-kanal: zaxirada (\d+) m$/, { en: 'Cable trunking: $1 m in stock', ru: 'Кабель-канал: в запасе $1 м' }],
  [/^(.+) do'kondan xarid qilindi$/, { en: '$1 was bought in the shop', ru: '$1 куплено в магазине' }],
  [/^(\S+) kabel o'rtasiga o'rnatildi: (\d+) m va (\d+) m\. Har bir bo'lak uchun 100 m qaytadan boshlanadi$/, { en: '$1 was installed in the middle of the cable: $2 m and $3 m. The 100 m limit starts anew for each part', ru: '$1 установлен в середине кабеля: $2 м и $3 м. Для каждого отрезка 100 м отсчитываются заново' }],
  [/^Kabel juda uzun: (\d+) m$/, { en: 'The cable is too long: $1 m', ru: 'Кабель слишком длинный: $1 м' }],
  [/^O'rtasiga qo'yish: (.+)$/, { en: 'Put in the middle: $1', ru: 'Поставить в середину: $1' }],
  [/^(\S+) o'chiq$/, { en: '$1 is off', ru: '$1 выключен' }], [/^(\S+) da IP manzil yo'q$/, { en: '$1 has no IP address', ru: 'У $1 нет IP-адреса' }],
  [/^(\S+) bilan aloqa yo'q: IP manzil, maska yoki VLAN ni tekshiring$/, { en: 'Cannot reach $1: check the IP address, mask or VLAN', ru: 'Нет связи с $1: проверьте IP-адрес, маску или VLAN' }],
  [/^Tarmoqqa ulangan, (\d+) m kabel$/, { en: 'On the network, $1 m of cable', ru: 'В сети, кабель $1 м' }], [/^IP manzil: (\S+)$/, { en: 'IP address: $1', ru: 'IP-адрес: $1' }],
  [/^(\S+) ga yozilmoqda$/, { en: 'Recording to $1', ru: 'Запись на $1' }], [/^Bu IP manzil band: (\S+)$/, { en: 'This IP address is taken: $1', ru: 'Этот IP-адрес занят: $1' }],
  [/^(\S+) sozlamasi saqlandi$/, { en: '$1 settings saved', ru: 'Настройки $1 сохранены' }],
  [/^(\S+) javob bermadi: kabel, IP manzil yoki VLAN ni tekshiring$/, { en: '$1 did not answer: check the cable, IP address or VLAN', ru: '$1 не ответил: проверьте кабель, IP-адрес или VLAN' }],
  [/^(\S+) ga ulanmoqda…$/, { en: 'Connecting to $1…', ru: 'Подключение к $1…' }], [/^(\S+) ga ulanib bo'lmadi\. (.+)$/, { en: 'Could not connect to $1. $2', ru: 'Не удалось подключиться к $1. $2' }],
  [/^(\S+) ga hali kamera biriktirilmagan\.$/, { en: 'No cameras are assigned to $1 yet.', ru: 'К $1 ещё не привязаны камеры.' }],
  [/^(\d+) kadr$/, { en: '$1 frames', ru: 'кадров: $1' }], [/^(\d+) kun$/, { en: '$1 days', ru: 'дней: $1' }],
  [/^Bu brauzerda (\d+) ta kadr saqlangan \(chegara (\d+) ta\)\.$/, { en: '$1 frames are stored in this browser (limit $2).', ru: 'В этом браузере сохранено кадров: $1 (предел $2).' }],
  [/^Kabel: (\S+), aloqa bor\.$/, { en: 'Cable: $1, link is up.', ru: 'Кабель: $1, связь есть.' }],
  [/^(\S+) — videokuzatuv$/, { en: '$1 — video surveillance', ru: '$1 — видеонаблюдение' }],
  [/^(.+) qo'lingizda\. Uni xona devoridagi bo'sh qutiga olib boring$/, { en: 'You are holding $1. Take it to an empty box on a room wall', ru: 'У вас в руках $1. Отнесите к пустой коробке на стене комнаты' }],
  [/^(.+) qo'lingizda\. Kamera joyiga narvon qo'yib, uni devorga mahkamlang$/, { en: 'You are holding $1. Set a ladder at a camera spot and fasten it to the wall', ru: 'У вас в руках $1. Поставьте стремянку у места камеры и закрепите её на стене' }],
  [/^(.+) qo'lingizda\. Uzun kabel uchun «Kabellar» oynasidagi «Kuchaytirgich» tugmasi uni o'zi joylashtiradi$/, { en: 'You are holding $1. For a long cable, the “Booster” button in the “Cables” window places it for you', ru: 'У вас в руках $1. Для длинного кабеля кнопка «Усилитель» в окне «Кабели» установит его сама' }],
  [/^(.+) sumkangizda\. Narvonni kamera joyiga olib boring$/, { en: '$1 is in your bag. Take the ladder to the camera spot', ru: '$1 в сумке. Отнесите стремянку к месту камеры' }],
  [/^(.+) shkafga emas, devorga o'rnatiladi$/, { en: '$1 goes on a wall, not in the rack', ru: '$1 ставится на стену, а не в шкаф' }]
];
