// Interfeys tili: o'zbek (asl), ingliz, rus. Matnlar kod ichida o'zbekcha yozilgan —
// bu modul DOM dagi matn va title/placeholder larni lug'at bo'yicha almashtiradi (asl nusxa eslab qolinadi).
// Lug'at qatori: uz | en | ru. uz bo'sh bo'lsa — bu inglizcha (Packet Tracer) atama, faqat ruschaga o'giriladi.
const RAW = `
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
const D = { en: new Map(), ru: new Map() };
for (const line of RAW.split('\n')) { const p = line.split('|'); if (p.length !== 3) continue; D.en.set(p[0], p[1]); D.ru.set(p[0], p[2]); if (p[1] !== p[0] && !D.ru.has(p[1])) D.ru.set(p[1], p[2]); }
// o'zgaruvchan matnlar uchun qoidalar
const RX = [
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
];
export const LANGS = [['uz', "O'zbekcha"], ['en', 'English'], ['ru', 'Русский']];
export let LANG = (() => { try { return localStorage.getItem('netlab.lang') || 'uz'; } catch { return 'uz'; } })();
export function t(s) {
  if (LANG === 'uz' || !s) return s;
  const k = s.trim(); if (!k) return s;
  let r = D[LANG].get(k);
  if (r == null) for (const [re, o] of RX) if (re.test(k)) { r = k.replace(re, o[LANG]); break; }
  if (r == null) { const m = k.match(/^(\S{1,2} )(.+)$/); if (m && D[LANG].has(m[2])) r = m[1] + D[LANG].get(m[2]); }
  return r == null ? s : s.replace(k, r);
}
const SKIP = '.term, textarea, script, style, #canvas, .notr, [contenteditable]';
const orig = new WeakMap(), mine = new WeakMap(), aorig = new WeakMap();
const ATTRS = ['title', 'placeholder', 'aria-label'];
function trText(n) {
  const cur = n.nodeValue; let o = orig.get(n);
  if (o === undefined || cur !== mine.get(n)) { o = cur; orig.set(n, o); }
  const v = t(o); mine.set(n, v); if (v !== cur) n.nodeValue = v;
}
function trAttr(e, a) {
  const cur = e.getAttribute(a); if (cur == null) return;
  let m = aorig.get(e); if (!m) aorig.set(e, m = {});
  if (!m[a] || cur !== m[a][1]) m[a] = [cur, cur];
  const v = t(m[a][0]); m[a][1] = v; if (v !== cur) e.setAttribute(a, v);
}
function walk(root) {
  if (root.nodeType === 3) { if (!root.parentElement || !root.parentElement.closest(SKIP)) trText(root); return; }
  if (root.nodeType !== 1 || root.closest(SKIP)) return;
  for (const a of ATTRS) if (root.hasAttribute(a)) trAttr(root, a);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: x => x.nodeType === 1 && x.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  let x; while ((x = w.nextNode())) { if (x.nodeType === 3) trText(x); else for (const a of ATTRS) if (x.hasAttribute(a)) trAttr(x, a); }
}
let mo = null;
export function setLang(l) {
  LANG = l; try { localStorage.setItem('netlab.lang', l); } catch { }
  document.documentElement.lang = l; walk(document.body);
  document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
}
export function initI18n() {
  document.documentElement.lang = LANG;
  if (LANG !== 'uz') walk(document.body);
  mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') { const p = m.target.parentElement; if (p && !p.closest(SKIP) && (LANG !== 'uz' || orig.has(m.target))) trText(m.target); }
      else if (m.type === 'attributes' && !m.target.closest(SKIP)) trAttr(m.target, m.attributeName);
    }
  });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
