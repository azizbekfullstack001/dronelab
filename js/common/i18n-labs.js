// 3D xona (OXU), VR laboratoriya va robot laboratoriyalari (dron, avto, saralash, yong'in) lug'ati.
export const DATA = `
Osiyo Xalqaro Universiteti|Asia International University|Азиатский международный университет
214 — Kompyuter tarmoqlari laboratoriyasi · 215 — Server xonasi|214 — Computer networks lab · 215 — Server room|214 — Лаборатория компьютерных сетей · 215 — Серверная
Kamera: 1-shaxs|Camera: 1st person|Камера: от 1-го лица
Kamera: 3-shaxs|Camera: 3rd person|Камера: от 3-го лица
Qayta boshlash|Restart|Начать заново
Tarmoq laboratoriyasi (2D)|Network lab (2D)|Лаборатория сетей (2D)
OXU · Kompyuter tarmoqlari laboratoriyasi (3D)|OXU · Computer networks lab (3D)|ОХУ · Лаборатория компьютерных сетей (3D)
Kompyuter tarmoqlari laboratoriyasi yuklanmoqda…|Loading the computer networks lab…|Загрузка лаборатории компьютерных сетей…
Talaba modeli yuklanmoqda…|Loading the student model…|Загружается модель студента…
Qo'lqopli qo'llar…|Gloved hands…|Руки в перчатках…
Xonalar qurilmoqda…|Building the rooms…|Строим комнаты…
Tarmoq qurilmalari…|Network devices…|Сетевые устройства…
Amaliy mashg'ulot|Practical exercise|Практическое занятие
Amaliy mashg'ulot ▸|Practical exercise ▸|Практическое занятие ▸
1. Ikki kompyuterni to'g'ridan-to'g'ri ulash|1. Connecting two computers directly|1. Прямое соединение двух компьютеров
2. Switch orqali lokal tarmoq (LAN)|2. A local network (LAN) through a switch|2. Локальная сеть (LAN) через коммутатор
3. Switchni boshqarish asoslari (Cisco IOS)|3. Switch management basics (Cisco IOS)|3. Основы управления коммутатором (Cisco IOS)
4. LAN da xabar va fayl almashish|4. Exchanging messages and files on a LAN|4. Обмен сообщениями и файлами в LAN
5. Server xonasiga kabel tortish|5. Running a cable to the server room|5. Прокладка кабеля в серверную
6. Switchni konsol orqali sozlash va VLAN|6. Configuring a switch through the console, and VLANs|6. Настройка коммутатора через консоль и VLAN
7. Ikki xona orasida VLAN: trunk|7. VLAN between two rooms: trunk|7. VLAN между двумя комнатами: trunk
8. Server xonasini noldan qurish|8. Building the server room from scratch|8. Построение серверной с нуля
Ikki kompyuterni to'g'ridan-to'g'ri ulash|Connecting two computers directly|Прямое соединение двух компьютеров
Switch orqali lokal tarmoq (LAN)|A local network (LAN) through a switch|Локальная сеть (LAN) через коммутатор
Switchni boshqarish asoslari (Cisco IOS)|Switch management basics (Cisco IOS)|Основы управления коммутатором (Cisco IOS)
LAN da xabar va fayl almashish|Exchanging messages and files on a LAN|Обмен сообщениями и файлами в LAN
Server xonasiga kabel tortish|Running a cable to the server room|Прокладка кабеля в серверную
Switchni konsol orqali sozlash va VLAN|Configuring a switch through the console, and VLANs|Настройка коммутатора через консоль и VLAN
Ikki xona orasida VLAN: trunk|VLAN between two rooms: trunk|VLAN между двумя комнатами: trunk
Server xonasini noldan qurish|Building the server room from scratch|Построение серверной с нуля
Nazariya|Theory|Теория
Tarmoqning eng oddiy ko'rinishi — ikki kompyuter bitta kabel bilan.|The simplest network: two computers with one cable.|Простейшая сеть — два компьютера с одним кабелем.
Bir xil turdagi|Devices of the same type|Однотипные
qurilmalar (kompyuter ↔ kompyuter)|(computer ↔ computer)|устройства (компьютер ↔ компьютер)
kesishgan (cross-over)|crossover|кроссовым (cross-over)
bitta tarmoqdan|from one network|из одной сети
kabel bilan ulanadi: bir tomonning uzatish (TX) simlari ikkinchi tomonning qabul (RX) simlariga to'g'ri keladi. So'ng har ikkalasiga|cable: the transmit (TX) wires of one side go to the receive (RX) wires of the other. Then both get|кабелем: передающие (TX) провода одной стороны идут к принимающим (RX) проводам другой. Затем обоим
IP manzil beriladi va|an IP address, and|выдаётся IP-адрес, и
bilan aloqa tekshiriladi.|is used to test the connection.|проверяется связь.
Kabel qutisidan|From the cable stand|Из кабельного ящика
kesishgan|crossover|кроссовый
(to'q sariq) kabelni oling|(orange) take the cable|(оранжевый) возьмите кабель
Xona kirish eshigi yonidagi qutiga qarang va|Look at the box next to the room's entrance door and press|Посмотрите на ящик у входной двери комнаты и нажмите
ni bosing → «Kesishgan (cross-over)».|→ "Crossover".|→ «Кроссовый (cross-over)».
Bir uchini|Plug one end into|Один конец подключите к
tizim blokining orqasidagi|on the back of the system unit|на задней панели системного блока
ga ulang||
Ikkinchi uchini|Plug the other end into|Другой конец подключите к
ning|of|
iga ulang||
PC1 ga IP manzil bering:|Give PC1 the IP address:|Задайте PC1 IP-адрес:
PC2 ga IP bering:|Give PC2 the IP:|Задайте PC2 IP:
PC1 dan|From PC1|С PC1
Mashg'ulotni qaytadan boshlash|Restart the exercise|Начать занятие заново
Sichqoncha bilan qarash uchun ekranni bosing|Click the screen to look around with the mouse|Нажмите на экран, чтобы осматриваться мышью
Yurish (|Move (|Ходьба (
— tez)|— fast)|— быстро)
Ekranni bosing · sichqoncha|Click the screen · mouse|Нажмите на экран · мышь
Atrofga qarash (1-shaxs).|Look around (1st person).|Осмотр (от 1-го лица).
— sichqonchani bo'shatish|— release the mouse|— освободить мышь
Touchpad: ikki barmoq bilan surish|Touchpad: two-finger swipe|Тачпад: свайп двумя пальцами
Atrofga qarash (bosmasdan ham ishlaydi)|Look around (works without clicking too)|Осмотр (работает и без нажатия)
Burilish va yuqori/pastga qarash|Turning and looking up/down|Повороты и взгляд вверх/вниз
Sakrash|Jump|Прыжок
Markazdagi nuqta|The dot in the centre|Точка в центре
Qaralgan obyekt: pastda ko'rsatma chiqadi|The object you look at: a hint appears at the bottom|Объект, на который вы смотрите: внизу появляется подсказка
Asosiy amal: kabel olish, kabel ulash (port paneli), o'tirib kompyuterda ishlash|Main action: take a cable, plug a cable (port panel), sit down and work at a computer|Основное действие: взять кабель, подключить кабель (панель портов), сесть и работать за компьютером
Konsol CLI (PuTTY) · shkafda — Server konsoli (KVM)|Console CLI (PuTTY) · at the rack — server console (KVM)|Консоль CLI (PuTTY) · у шкафа — консоль сервера (KVM)
Qurilma ma'lumoti: portlar, ulangan kabellar, IP|Device info: ports, connected cables, IP|Сведения об устройстве: порты, подключённые кабели, IP
Port paneli|Port panel|Панель портов
Qo'ldagi kabel uchini sichqoncha bilan portga sudrab, qo'yib yuboring|Drag the end of the cable in your hand onto a port with the mouse and release|Перетащите конец кабеля в руке на порт мышью и отпустите
Qo'ldagi kabelni qo'yish|Put down the cable in your hand|Положить кабель из рук
Kamera: 1-shaxs / 3-shaxs (g'ildirak — masofa)|Camera: 1st / 3rd person (wheel — distance)|Камера: от 1-го / 3-го лица (колесо — расстояние)
Kompyuter ekranidan chiqish|Leave the computer screen|Выйти из экрана компьютера
Kompyuterda:|At a computer:|За компьютером:
— konsol kabeli bilan ulangan router/kommutatorning Cisco IOS CLI si. O'ngdagi «Namuna buyruqlar» satrini bossangiz, u klaviaturada yozilgandek terib chiqiladi.|— the Cisco IOS CLI of the router/switch connected with a console cable. If you click a line in "Sample commands" on the right, it is typed out as if on the keyboard.|— Cisco IOS CLI маршрутизатора/коммутатора, подключённого консольным кабелем. Если нажать строку в «Образцах команд» справа, она набирается как на клавиатуре.
Qarash sezgirligi|Look sensitivity|Чувствительность обзора
Yuqori/pastga qarashni teskari qilish|Invert looking up/down|Инвертировать взгляд вверх/вниз
Boshlash|Start|Начать
Xabarlar|Messages|Сообщения
Fayl almashish|File sharing|Обмен файлами
Namuna buyruqlar|Sample commands|Образцы команд
Namuna buyruqlar ▸|Sample commands ▸|Образцы команд ▸
Hammasini avto-yozish|Auto-type all|Набрать всё автоматически
To'xtatish|Stop|Остановить
Chiqish (Esc)|Exit (Esc)|Выход (Esc)
Kamerani almashtirish (V)|Switch camera (V)|Сменить камеру (V)
Kabellar va sozlamalarni boshlang'ich holatga qaytarish|Reset the cables and settings to the initial state|Сбросить кабели и настройки в исходное состояние
Yig'ish|Assemble|Сборка
Kattalashtirish|Zoom in|Увеличить
Yaqinlashtirish|Zoom in|Приблизить
Uzoqlashtirish|Zoom out|Отдалить
Boshlang'ich ko'rinish|Reset view|Исходный вид
Avtomatik aylantirish|Auto rotate|Автовращение
VR laboratoriya|VR laboratory|VR-лаборатория
VR Laboratoriya — sxemani virtual reallikda yig'ish|VR Laboratory — assemble a circuit in virtual reality|VR-лаборатория — сборка схемы в виртуальной реальности
Virtual fizika laboratoriyasi|Virtual physics laboratory|Виртуальная физическая лаборатория
VR ko'zoynak|VR headset|VR-очки
VR ko'zoynak (Meta Quest va boshqalar) brauzerida ishlaydi|Works in the browser of VR headsets (Meta Quest and others)|Работает в браузере VR-очков (Meta Quest и других)
Laboratoriya ishini tanlang|Choose a lab task|Выберите лабораторную работу
Tanlangan ish qismlari tovoqchaga qo'yiladi. Stolga borib ketma-ket yig'asiz.|The parts of the chosen task are put on a tray. You walk to the bench and assemble them one by one.|Детали выбранной работы кладутся на поднос. Вы подходите к столу и собираете их по порядку.
Laboratoriyaga kirish|Enter the laboratory|Войти в лабораторию
Bosing — sichqoncha qarash uchun ushlanadi.|Click — the mouse is captured for looking around.|Нажмите — мышь захватывается для обзора.
yurish ·|walk ·|ходьба ·
qo'l bilan ishlash|work with your hands|работа руками
— sichqonchani chiqarish (chap menyuni bosish uchun, o'yin to'xtamaydi)|— release the mouse (to click the left menu; the game doesn't pause)|— освободить мышь (чтобы нажать левое меню; игра не останавливается)
Sichqoncha bilan aylantiring · g'ildirak — yaqinlashtirish · o'ng tugma — surish|Rotate with the mouse · wheel — zoom · right button — pan|Вращайте мышью · колесо — приближение · правая кнопка — сдвиг
Virtual laboratoriya|Virtual laboratory|Виртуальная лаборатория
Siz laboratoriyadasiz. Ish stoliga boring, qismlarni o'z qo'llaringiz bilan yig'ing, kodni klaviaturada yozing va har bir komponentni ishlatib ko'ring.|You are in the laboratory. Go to the workbench, assemble the parts with your own hands, type the code on the keyboard and try every component.|Вы в лаборатории. Подойдите к рабочему столу, соберите детали своими руками, наберите код на клавиатуре и испытайте каждый компонент.
Laboratoriya ishi|Lab task|Лабораторная работа
Kim ishlaydi?|Who does the work?|Кто работает?
O'zim|Myself|Я сам
Talaba|Student|Студент
tez|fast|быстро
🖱 sichqoncha — qarash|🖱 mouse — look|🖱 мышь — обзор
yoki|or|или
— olish, qo'yish, bosish, ushlab turish|— pick up, place, press, hold|— взять, положить, нажать, удерживать
— qismni tovoqchaga / kavsharlagichni joyiga qaytarish|— return a part to the tray / the soldering iron to its place|— вернуть деталь на поднос / паяльник на место
🔥 kavsharlagichni olib, mikroskop oldida|🔥 take the soldering iron, at the microscope|🔥 возьмите паяльник, у микроскопа
— plata kavsharlash|— solder the board|— пайка платы
🛠 o'ng-orqa burchakdagi|🛠 in the back right corner|🛠 в правом дальнем углу
ta'mirlash ish joyi|the repair workstation|ремонтное рабочее место
— buyurtmalar: qurilmani ochish, multimetr bilan o'lchash, nosoz detalni almashtirish|— orders: open a device, measure with a multimeter, replace a faulty part|— заказы: открыть устройство, измерить мультиметром, заменить неисправную деталь
🖱 g'ildirak — shu menyuni aylantirish|🖱 wheel — scroll this menu|🖱 колесо — прокрутка этого меню
⌨ klaviatura oldida — har qanday tugma kod yozadi,|⌨ at the keyboard — any key types code,|⌨ у клавиатуры — любая клавиша набирает код,
yuklaydi|uploads|загружает
— sichqonchani bo'shatish: chap menyuni bosish mumkin,|— release the mouse: you can click the left menu,|— освободить мышь: можно нажимать левое меню,
o'yin to'xtamaydi|the game doesn't pause|игра не останавливается
↺ Qaytadan|↺ Again|↺ Заново
Bosqichlar|Steps|Этапы
Laboratoriyaga kirib, ish stoliga borish|Enter the laboratory and go to the workbench|Войти в лабораторию и подойти к рабочему столу
Rezistor o'rnatiladi|The resistor is installed|Устанавливается резистор
LED (yorug'lik diodi) o'rnatiladi|The LED (light-emitting diode) is installed|Устанавливается светодиод
3 ta sim ulanadi|3 wires are connected|Подключаются 3 провода
USB kabel bilan Arduinoni kompyuterga ulash|Connect the Arduino to the computer with a USB cable|Подключить Arduino к компьютеру USB-кабелем
Klaviaturada kodni yozib, Arduinoga yuklash|Type the code on the keyboard and upload it to the Arduino|Набрать код на клавиатуре и загрузить в Arduino
Komponentlarni ishlatib sinash|Try out the components|Опробовать компоненты
⭐ Mening sxemam: LED miltillash|⭐ My circuit: LED blink|⭐ Моя схема: мигание светодиода
💡 LED miltillash|💡 LED blink|💡 Мигание светодиода
🚦 Svetofor|🚦 Traffic light|🚦 Светофор
🔘 Tugma bilan LED|🔘 LED with a button|🔘 Светодиод с кнопкой
🎛 Potensiometr va yorqinlik|🎛 Potentiometer and brightness|🎛 Потенциометр и яркость
🌙 Tungi chiroq (LDR)|🌙 Night light (LDR)|🌙 Ночник (LDR)
🦾 Servo va potensiometr|🦾 Servo and potentiometer|🦾 Сервопривод и потенциометр
📏 Masofa o'lchagich (HC-SR04 + LCD)|📏 Distance meter (HC-SR04 + LCD)|📏 Дальномер (HC-SR04 + LCD)
🌡 Harorat o'lchagich (TMP36 + LCD)|🌡 Thermometer (TMP36 + LCD)|🌡 Термометр (TMP36 + LCD)
⚙ Motor + MOSFET (PWM tezlik)|⚙ Motor + MOSFET (PWM speed)|⚙ Двигатель + MOSFET (скорость ШИМ)
🔥 Yong'in signalizatsiyasi|🔥 Fire alarm|🔥 Пожарная сигнализация
🔢 7 segmentli sanagich|🔢 7-segment counter|🔢 7-сегментный счётчик
💥 Xato: rezistorsiz LED|💥 Mistake: LED without a resistor|💥 Ошибка: светодиод без резистора
🌈 RGB LED ranglari|🌈 RGB LED colours|🌈 Цвета RGB-светодиода
🌗 Nafas oluvchi LED (PWM)|🌗 Breathing LED (PWM)|🌗 «Дышащий» светодиод (ШИМ)
🏃 Yuguruvchi chiroqlar|🏃 Running lights|🏃 Бегущие огни
🔔 Eshik qo'ng'irog'i|🔔 Doorbell|🔔 Дверной звонок
🕹 Joystik va servo|🕹 Joystick and servo|🕹 Джойстик и сервопривод
🪴 Gul suvlash eslatgichi|🪴 Plant watering reminder|🪴 Напоминание о поливе цветов
💨 Gaz chiqishi signalizatsiyasi|💨 Gas leak alarm|💨 Сигнализация утечки газа
👏 Qarsak bilan yoqiladigan chiroq|👏 Clap-activated light|👏 Лампа, включаемая хлопком
🚶 Harakat sezuvchi chiroq (PIR + rele)|🚶 Motion-sensing light (PIR + relay)|🚶 Светильник с датчиком движения (PIR + реле)
☀ Quyosh kuzatuvchi (2 LDR + servo)|☀ Sun tracker (2 LDR + servo)|☀ Трекер солнца (2 LDR + сервопривод)
🌀 Avtomatik ventilyator|🌀 Automatic fan|🌀 Автоматический вентилятор
🚸 Piyoda svetofori|🚸 Pedestrian crossing light|🚸 Пешеходный светофор
⏳ Kondensator zaryadlanishi (RC)|⏳ Capacitor charging (RC)|⏳ Заряд конденсатора (RC)
🔀 Tranzistor kalit + lampa|🔀 Transistor switch + lamp|🔀 Транзисторный ключ + лампа
📐 Qiyshayish signalizatsiyasi|📐 Tilt alarm|📐 Сигнализация наклона
🚪 Eshik ochilish sensori|🚪 Door opening sensor|🚪 Датчик открытия двери
🚧 To'siq sensori bilan hisoblagich|🚧 Counter with an obstacle sensor|🚧 Счётчик с датчиком препятствия
Yig'ish — 5 dyuymli kvadrokopter|Assembly — 5-inch quadcopter|Сборка — 5-дюймовый квадрокоптер
Dron laboratoriyasi — yig'ish, loyihalash va parvoz|Drone lab — assembly, design and flight|Лаборатория дронов — сборка, проектирование и полёт
Dron laboratoriyasi|Drone lab|Лаборатория дронов
Qismlarni bosing · kavsharlashda padni bosib ushlab turing|Click the parts · hold the pad when soldering|Нажимайте на детали · при пайке удерживайте контактную площадку
Ish stolidan qismlarni tanlang:|Choose parts from the workbench:|Выберите детали на рабочем столе:
O'tkazib yuborish ⏭|Skip ⏭|Пропустить ⏭
Rama|Frame|Рама
Motorlar|Motors|Двигатели
Kavshar|Solder|Пайка
Yopish|Close|Закрыть
Sinov|Test|Тест
Propeller|Propeller|Пропеллер
Qismlarni tanlash|Choosing parts|Выбор деталей
Ish stolida har bir toifadan 3 tadan variant bor — bittasini bosing. Ramani shu yerdan tanlang.|On the workbench there are 3 options in each category — click one. Choose the frame here.|На столе по 3 варианта в каждой категории — нажмите на один. Раму выберите здесь.
Ma'lumot|Info|Информация
Sichqonchani ish stolidagi qism ustiga olib boring — uning xususiyatlari shu yerda chiqadi.|Hover the mouse over a part on the workbench — its properties appear here.|Наведите мышь на деталь на столе — её характеристики появятся здесь.
To'plam hisobi|Kit summary|Итоги комплекта
To'liq vazn|Total weight|Полный вес
Tortish / vazn|Thrust / weight|Тяга / вес
Parvoz vaqti|Flight time|Время полёта
Maks. tok / motor|Max. current / motor|Макс. ток / двигатель
Tavsiya etilgan to'plam|Recommended kit|Рекомендуемый комплект
Yig'ishni boshlash →|Start assembling →|Начать сборку →
Dron — yaxlit tizim.|A drone is a whole system.|Дрон — цельная система.
KV × kuchlanish|KV × voltage|KV × напряжение
= aylanish tezligi. Motor toki ESC tokidan oshmasligi kerak.|= rotation speed. The motor current must not exceed the ESC current.|= скорость вращения. Ток двигателя не должен превышать ток ESC.
Kondensator|Capacitor|Конденсатор
kuchlanishi batareyanikidan yuqori bo'lishi shart. Kamera va VTX bir xil tizimda (analog yoki raqamli) bo'lishi kerak.|voltage rating must be higher than the battery's. The camera and VTX must be in the same system (analogue or digital).|рабочее напряжение должно быть выше напряжения батареи. Камера и VTX должны быть одной системы (аналоговой или цифровой).
Savol:|Question:|Вопрос:
Nima uchun 2450KV motor 6S batareyaga to'g'ri kelmaydi?|Why is a 2450KV motor not suitable for a 6S battery?|Почему двигатель 2450KV не подходит к батарее 6S?
Batareya juda og'ir|The battery is too heavy|Батарея слишком тяжёлая
Motor juda tez aylanib, ko'p tok tortadi va qizib kuyadi|The motor spins too fast, draws a lot of current and burns out|Двигатель вращается слишком быстро, потребляет большой ток и перегорает
Propeller sig'maydi|The propeller doesn't fit|Пропеллер не помещается
Loyiha|Design|Проект
Parvoz|Flight|Полёт
Sichqoncha: aylantirish · G'ildirak: yaqinlashtirish · O'ng tugma: surish|Mouse: rotate · Wheel: zoom · Right button: pan|Мышь: вращение · Колесо: масштаб · Правая кнопка: сдвиг
Bu bosqichni avtomatik bajarish|Do this step automatically|Выполнить этот этап автоматически
Avto laboratoriyasi — Arduino robot-avtomobil|Car lab — Arduino robot car|Лаборатория авто — робот-автомобиль на Arduino
Qismlar — robot nimalardan iborat?|Parts — what is the robot made of?|Детали — из чего состоит робот?
Qismlarni bosing · sichqoncha bilan aylantiring|Click the parts · rotate with the mouse|Нажимайте на детали · вращайте мышью
Robot-avtomobil uchun kerakli barcha qismlar gilamchada yotibdi. Har bir qismni bosib, u nima ekanini o'qing.|All the parts needed for the robot car are lying on the mat. Click each part and read what it is.|Все детали для робота-автомобиля лежат на коврике. Нажмите на каждую деталь и прочитайте, что это.
Pastki paluba|Lower deck|Нижняя палуба
TT motor|TT motor|Двигатель TT
G'ildirak|Wheel|Колесо
2×18650 batareya|2×18650 battery|Батарея 2×18650
Yoqish tugmasi|Power switch|Кнопка включения
M3 tirgak|M3 standoff|Стойка M3
O'rta paluba|Middle deck|Средняя палуба
L298N drayver|L298N driver|Драйвер L298N
SG90 servo|SG90 servo|Сервопривод SG90
HC-SR04 sensor|HC-SR04 sensor|Датчик HC-SR04
Buzzer|Buzzer|Зуммер
Qizil LED|Red LED|Красный светодиод
Qism ustiga bosing yoki ro'yxatdan tanlang.|Click a part or choose it from the list.|Нажмите на деталь или выберите из списка.
Haqiqiy to'plam narxi ≈ 250–350 ming so'm. Barcha qismlar ochiq (open-source) va maktab laboratoriyasida yig'ish mumkin.|A real kit costs ≈ 250–350 thousand soums. All parts are open-source and can be assembled in a school lab.|Настоящий набор стоит ≈ 250–350 тыс. сумов. Все детали открытые (open-source), и собрать их можно в школьной лаборатории.
Qaysi qism robotning "miyasi" hisoblanadi?|Which part is the robot's "brain"?|Какая деталь считается «мозгом» робота?
Paluba|Deck|Палуба
Quvvat|Power|Питание
Ulash|Wiring|Подключение
Kod|Code|Код
Haydash|Driving|Движение
Avto laboratoriyasi|Car lab|Лаборатория авто
Saralash laboratoriyasi — rang bo'yicha saralovchi robot|Sorting lab — a colour-sorting robot|Лаборатория сортировки — робот-сортировщик по цвету
Konveyerni yig'ish|Assembling the conveyor|Сборка конвейера
🛤 Konveyer|🛤 Conveyor|🛤 Конвейер
Avval buyumlarni tashiydigan konveyerni yig'amiz: rama → roliklar → lenta → motor → motor drayveri → chiqindi qutisi. Gilamchadagi qismni bosing — u o'z joyiga o'rnashadi.|First we build the conveyor that carries the items: frame → rollers → belt → motor → motor driver → bin. Click a part on the mat — it goes to its place.|Сначала собираем конвейер, который перевозит предметы: рама → ролики → лента → двигатель → драйвер двигателя → ящик для отходов. Нажмите на деталь на коврике — она встанет на место.
Alyumin rama|Aluminium frame|Алюминиевая рама
Taranglovchi rolik|Tension roller|Натяжной ролик
Yetaklovchi rolik|Drive roller|Ведущий ролик
Rezina lenta|Rubber belt|Резиновая лента
DC motor (12 V, reduktorli)|DC motor (12 V, geared)|Двигатель постоянного тока (12 В, с редуктором)
MOSFET moduli (IRF520)|MOSFET module (IRF520)|Модуль MOSFET (IRF520)
Chiqindi qutisi|Waste bin|Ящик для отходов
Hammasini yig'ish|Assemble everything|Собрать всё
Konveyer qanday ishlaydi?|How does the conveyor work?|Как работает конвейер?
Nima uchun motorni Arduino piniga to'g'ridan-to'g'ri ulab bo'lmaydi?|Why can't a motor be connected directly to an Arduino pin?|Почему нельзя подключать двигатель прямо к выводу Arduino?
Motor juda tez aylanadi|The motor spins too fast|Двигатель вращается слишком быстро
Pin 40 mA dan ortiq tok bera olmaydi, motor esa 0.3–1 A tortadi|A pin cannot supply more than 40 mA, while the motor draws 0.3–1 A|Вывод не может отдавать больше 40 мА, а двигатель потребляет 0,3–1 А
Arduino 12 V chiqaradi|The Arduino outputs 12 V|Arduino выдаёт 12 В
Konveyer|Conveyor|Конвейер
Robot qo'l|Robot arm|Роботизированная рука
Sensorlar|Sensors|Датчики
Kalibrlash|Calibration|Калибровка
Kod (0 dan)|Code (from scratch)|Код (с нуля)
Ishga tushirish|Launch|Запуск
Yong'in laboratoriyasi — olovni o'chiruvchi robot|Fire lab — a fire-fighting robot|Лаборатория пожаротушения — робот-пожарный
Shassini yig'ish|Assembling the chassis|Сборка шасси
Shassi va harakat|Chassis and movement|Шасси и движение
Avval robot yuradigan qismni yig'amiz: rama → motorlar → g'ildiraklar → L298N drayver → batareya → ustki qavat.|First we build the part the robot moves on: frame → motors → wheels → L298N driver → battery → upper deck.|Сначала собираем ходовую часть робота: рама → двигатели → колёса → драйвер L298N → батарея → верхний ярус.
Pastki rama (akril)|Lower frame (acrylic)|Нижняя рама (акрил)
Chap motorlar (2 × TT)|Left motors (2 × TT)|Левые двигатели (2 × TT)
O'ng motorlar (2 × TT)|Right motors (2 × TT)|Правые двигатели (2 × TT)
G'ildiraklar (4 ta)|Wheels (4)|Колёса (4)
L298N motor drayveri|L298N motor driver|Драйвер двигателей L298N
Batareya 2 × 18650 (7.4 V)|Battery 2 × 18650 (7.4 V)|Батарея 2 × 18650 (7,4 В)
Ustki qavat + ustunchalar|Upper deck + standoffs|Верхний ярус + стойки
Shassi|Chassis|Шасси
Suv tizimi|Water system|Водная система
Xonada sinov|Test in the room|Испытание в комнате
Ovoz|Sound|Звук
10. Serverni 0 dan yig'ish|10. Building a server from scratch|10. Сборка сервера с нуля
Serverni 0 dan yig'ish|Building a server from scratch|Сборка сервера с нуля
Server oddiy kompyuterdan ishonchliligi bilan farq qiladi: xotirasi xatoni o'zi tuzatadi (|A server differs from an ordinary computer in reliability: its memory corrects errors by itself (|Сервер отличается от обычного компьютера надёжностью: память сама исправляет ошибки (
), disklari|), its drives sit in|), диски стоят в
da turadi, quvvat bloki va ventilyatori zaxira bilan qo'yiladi. Bu mashg'ulotda uni bo'sh korpusdan boshlab o'zingiz yig'asiz. Dastur har bir qismning mosligini tekshiradi, narxini va parametrlarini hisoblab boradi.|, and it has spare power supplies and fans. In this lesson you build one yourself, starting from an empty chassis. The program checks that each part fits and keeps track of the price and specifications.|, а блоки питания и вентиляторы ставят с запасом. В этой работе вы соберёте его сами, начиная с пустого корпуса. Программа проверяет совместимость деталей и считает цену и параметры.
Yig'ish stolida korpus va ona platani o'rnating|Fit the chassis and the motherboard at the bench|Поставьте на столе корпус и материнскую плату
215-xona, OXU yozuvi ostidagi|Room 215, under the OXU sign: look at the|Кабинет 215, под надписью OXU: посмотрите на
Server yig'ish stoli|Server assembly bench|Стол сборки серверов
. Avval korpus (1U yoki 2U), keyin ona plata: protsessor soketi va xotira turi shunga bog'liq.|. First the chassis (1U or 2U), then the motherboard: it sets the processor socket and the memory type.|. Сначала корпус (1U или 2U), затем плата: от неё зависят сокет процессора и тип памяти.
Protsessor, termopasta va sovutgichni qo'ying|Fit the processor, thermal paste and heatsink|Поставьте процессор, термопасту и радиатор
Protsessor soketi platanikiga teng bo'lishi kerak. Termopastani sovutgichdan oldin surting.|The processor socket must match the board. Apply the paste before the heatsink.|Сокет процессора должен совпадать с платой. Пасту наносят до радиатора.
Kamida 32 GB ECC xotira o'rnating|Fit at least 32 GB of ECC memory|Поставьте не менее 32 ГБ памяти ECC
Xeon Scalable platasiga RDIMM, kichik platasiga UDIMM mos keladi. Ikkita modul bitta moduldan tezroq ishlaydi.|Xeon Scalable boards take RDIMM, the small board takes UDIMM. Two modules run faster than one.|К платам Xeon Scalable подходит RDIMM, к малой плате UDIMM. Два модуля работают быстрее одного.
Disklarni qo'ying va RAID 1, 5, 6 yoki 10 ni tanlang|Fit the drives and choose RAID 1, 5, 6 or 10|Поставьте диски и выберите RAID 1, 5, 6 или 10
SAS disklar uchun «Kartalar» bosqichidan RAID kontroller ham qo'ying.|For SAS drives also add a RAID controller at the “Cards” step.|Для дисков SAS добавьте RAID-контроллер на шаге «Карты».
4 ta ventilyator, 2 ta quvvat bloki va hamma kabelni ulang|Fit 4 fans, 2 power supplies and connect every cable|Поставьте 4 вентилятора, 2 блока питания и подключите все кабели
Ikkinchi quvvat bloki zaxira: bittasi kuysa ham server o'chmaydi.|The second power supply is a spare: the server stays on even if one burns out.|Второй блок питания запасной: если один сгорит, сервер не выключится.
Serverni yoqing va POST sinovidan o'tkazing|Power the server on and pass POST|Включите сервер и пройдите POST
Xato chiqsa, ekran ostida sababi va qaysi bosqichda tuzatish yoziladi. O'tgach parametrlar va narx jadvali ochiladi.|If something fails, the reason and the step to fix it appear below the screen. After that you get the specifications and the price list.|При ошибке под экраном будет причина и шаг для исправления. После успеха откроются параметры и таблица цен.
Serverni 42U shkafga o'rnating va mahkamlang|Mount the server in the 42U rack and fasten it|Поставьте сервер в шкаф 42U и закрепите
«Serverni olish» tugmasidan keyin server qo'lingizda bo'ladi. Shkafda pastroq joyni tanlang. So'ng shkafga qarab|After “Take the server” it is in your hands. Pick a low place in the rack. Then look at the rack and press|После кнопки «Взять сервер» он окажется в руках. Выберите место пониже. Затем посмотрите на шкаф и нажмите
→ KVM konsolda|→ in the KVM console type|→ в консоли KVM введите
yozsangiz, o'zingiz qo'ygan qismlar ko'rinadi.|and you will see the parts you fitted.|и увидите установленные вами детали.
`;
export const RXS = [
  [/^(\d+) \/ (\d+)$/, { en: '$1 / $2', ru: '$1 / $2' }],
  [/^Yurish \((.+) — tez\)$/, { en: 'Move ($1 — fast)', ru: 'Ходьба ($1 — быстро)' }]
];
