// Sxema laboratoriyasi lug'ati (interfeys, komponent nomlari va bo'limlar).
export const DATA = `
Qismlar|Parts|Детали
Xususiyat|Properties|Свойства
LED miltillash|LED blink|Мигание светодиода
Misollar|Examples|Примеры
Ochish|Open|Открыть
Saqlash|Save|Сохранить
Tozalash|Clear|Очистить
2D sxema|2D schematic|2D-схема
3D ko'rinish|3D view|3D-вид
Kod|Code|Код
▶ Simulyatsiya|▶ Simulation|▶ Симуляция
Komponentlar|Components|Компоненты
88 ta|88 items|88 шт.
Sxema|Circuit|Схема
Sxema laboratoriyasi — elektron sxemalar va Arduino simulyatori|Circuit lab — electronic circuits and Arduino simulator|Лаборатория схем — электронные схемы и симулятор Arduino
Nomini o'zgartirish|Rename|Переименовать
Bekor qilish (Ctrl+Z)|Undo (Ctrl+Z)|Отменить (Ctrl+Z)
Qaytarish (Ctrl+Y)|Redo (Ctrl+Y)|Повторить (Ctrl+Y)
Burish (R)|Rotate (R)|Повернуть (R)
O'chirish (Del)|Delete (Del)|Удалить (Del)
Sxemani VR laboratoriyada yig'ish|Build the circuit in the VR lab|Собрать схему в VR-лаборатории
Fayldan ochish|Open from file|Открыть из файла
Faylga saqlash|Save to file|Сохранить в файл
Sxemani tozalash|Clear the circuit|Очистить схему
Ko'rinish|View|Вид
Ovoz|Sound|Звук
🔍 Qidirish: LED, servo…|🔍 Search: LED, servo…|🔍 Поиск: LED, servo…
Komponentni sudrab tashlang · pindan pinga sim torting ·|Drag a component in · draw a wire from pin to pin ·|Перетащите деталь · протяните провод от вывода к выводу ·
burish ·|rotate ·|поворот ·
o'chirish|delete|удалить
SIMULYATSIYA ·|SIMULATION ·|СИМУЛЯЦИЯ ·
Arduino kodi|Arduino code|Код Arduino
C++ · Ctrl+S — tekshirish · F5 — ishga tushirish|C++ · Ctrl+S — check · F5 — run|C++ · Ctrl+S — проверка · F5 — запуск
✔ Tekshirish|✔ Check|✔ Проверить
🖥 Serial monitor|🖥 Serial monitor|🖥 Монитор порта
avto-aylantirish|auto-scroll|автопрокрутка
Qanday ishlaydi?|How does it work?|Как это работает?
1. Qismlarni joylang (breadboard teshigiga tushgan oyoq yashil ramkada ko'rinadi).|1. Place the parts (a leg that lands in a breadboard hole is shown in a green frame).|1. Разместите детали (вывод, попавший в отверстие макетной платы, подсвечен зелёной рамкой).
2. Pin ustidan bosib, boshqa pinga sim torting. Bo'sh joyni bossangiz — sim egiladi.|2. Click a pin and draw a wire to another pin. Click an empty spot to bend the wire.|2. Нажмите на вывод и протяните провод к другому выводу. Щелчок по пустому месту изгибает провод.
3. 💻 Kod oynasida dastur yozing.|3. 💻 Write your program in the code window.|3. 💻 Напишите программу в окне кода.
4. ▶ Simulyatsiyani boshlang.|4. ▶ Start the simulation.|4. ▶ Запустите симуляцию.
Klaviatura|Keyboard|Клавиатура
burish|rotate|поворот
bekor / qaytarish|undo / redo|отмена / повтор
nusxa|copy|копия
hammasini ko'rsatish|show all|показать всё
simni bekor qilish|cancel the wire|отменить провод
G'ildirak|Wheel|Колесо
kattalashtirish|zoom|масштаб
Sudrash (bo'sh joy)|Drag (empty area)|Перетаскивание (пустое место)
surish|pan|сдвиг
Ikki marta (sim)|Double click (wire)|Двойной щелчок (провод)
egilish nuqtasi|bend point|точка изгиба
Kuzatuvchi rejimi: tahrirlash uchun xona egasining ruxsati kerak|Viewer mode: you need the room owner's permission to edit|Режим наблюдателя: для редактирования нужно разрешение владельца комнаты
Ruxsat so'rash|Request permission|Запросить разрешение
Sim ulash|Wire mode|Режим проводов
Xona|Room|Комната
Yuqoridan|Top|Сверху
Oldidan|Front|Спереди
Yon tomondan|Side|Сбоку
Pastdan|Bottom|Снизу
Avtomatik aylantirish|Auto rotate|Автовращение
Hammasini ko'rsatish (F)|Show all (F)|Показать всё (F)
Platalar|Boards|Платы
Breadboard (maket plata)|Breadboard|Макетная плата
Asosiy|Basic|Основные
Rezistor|Resistor|Резистор
Diod 1N4007|Diode 1N4007|Диод 1N4007
N-MOSFET IRLZ44N|N-MOSFET IRLZ44N|N-MOSFET IRLZ44N
Kondensator (elektrolitik)|Capacitor (electrolytic)|Конденсатор (электролитический)
NPN tranzistor 2N2222|NPN transistor 2N2222|NPN-транзистор 2N2222
G'altak (induktivlik)|Inductor (coil)|Катушка индуктивности
Stabilitron (Zener)|Zener diode|Стабилитрон
Shottki diodi 1N5819|Schottky diode 1N5819|Диод Шоттки 1N5819
PNP tranzistor 2N2907|PNP transistor 2N2907|PNP-транзистор 2N2907
P-MOSFET IRF9540|P-MOSFET IRF9540|P-MOSFET IRF9540
Tugma (knopka)|Push button|Кнопка
Siljuvchi kalit|Slide switch|Ползунковый переключатель
Potensiometr 10 kΩ|Potentiometer 10 kΩ|Потенциометр 10 кΩ
Joystik moduli|Joystick module|Модуль джойстика
Qiyshayish sensori SW-520D|Tilt sensor SW-520D|Датчик наклона SW-520D
Magnit (gerkon) sensori|Magnetic (reed) sensor|Магнитный датчик (геркон)
Kalit (ON/OFF)|Switch (ON/OFF)|Выключатель (ON/OFF)
DIP kalit (4 ta)|DIP switch (4)|DIP-переключатель (4)
Aylanuvchi enkoder KY-040|Rotary encoder KY-040|Энкодер KY-040
Klaviatura 4×4|Keypad 4×4|Клавиатура 4×4
LED (yorug'lik diodi)|LED (light-emitting diode)|Светодиод
RGB LED (umumiy katod)|RGB LED (common cathode)|RGB-светодиод (общий катод)
Pyezo buzzer|Piezo buzzer|Пьезозуммер
DC motor|DC motor|Двигатель постоянного тока
Servo SG90|Servo SG90|Сервопривод SG90
LCD 16×2 (I2C)|LCD 16×2 (I2C)|ЖК-дисплей 16×2 (I2C)
LCD 20×4 (I2C)|LCD 20×4 (I2C)|ЖК-дисплей 20×4 (I2C)
Rele moduli 5V|Relay module 5V|Релейный модуль 5 В
7 segmentli indikator|7-segment display|7-сегментный индикатор
7 segmentli indikator (4 xonali)|7-segment display (4 digits)|7-сегментный индикатор (4 разряда)
Svetofor moduli|Traffic light module|Модуль светофора
Cho'g'lanma lampa 12V|Incandescent lamp 12V|Лампа накаливания 12 В
Ventilyator 5V|Fan 5V|Вентилятор 5 В
Dinamik 8 Ω|Speaker 8 Ω|Динамик 8 Ω
Qadamli motor 28BYJ-48 + ULN2003|Stepper motor 28BYJ-48 + ULN2003|Шаговый двигатель 28BYJ-48 + ULN2003
OLED displey 128×64 (SSD1306, I2C)|OLED display 128×64 (SSD1306, I2C)|OLED-дисплей 128×64 (SSD1306, I2C)
NeoPixel chiziq (WS2812B)|NeoPixel strip (WS2812B)|Лента NeoPixel (WS2812B)
NeoPixel halqa (WS2812B)|NeoPixel ring (WS2812B)|Кольцо NeoPixel (WS2812B)
LED shkala (10 ta)|LED bar graph (10)|Светодиодная шкала (10)
LED matritsa 8×8|LED matrix 8×8|Светодиодная матрица 8×8
Sensorlar|Sensors|Датчики
Fotorezistor (LDR)|Photoresistor (LDR)|Фоторезистор (LDR)
Ultratovush HC-SR04|Ultrasonic HC-SR04|Ультразвуковой HC-SR04
Harorat sensori TMP36|Temperature sensor TMP36|Датчик температуры TMP36
Harakat sensori PIR|Motion sensor PIR|Датчик движения PIR
Olov sensori (IR)|Flame sensor (IR)|Датчик пламени (ИК)
Tuproq namligi sensori|Soil moisture sensor|Датчик влажности почвы
Gaz sensori MQ-2|Gas sensor MQ-2|Датчик газа MQ-2
Ovoz sensori KY-038|Sound sensor KY-038|Датчик звука KY-038
IR to'siq sensori FC-51|IR obstacle sensor FC-51|ИК-датчик препятствий FC-51
Termistor NTC 10 kΩ|Thermistor NTC 10 kΩ|Термистор NTC 10 кΩ
Bosim sensori (FSR)|Pressure sensor (FSR)|Датчик давления (FSR)
Egilish sensori (Flex)|Flex sensor|Датчик изгиба (Flex)
Suv sathi sensori|Water level sensor|Датчик уровня воды
Yomg'ir sensori|Rain sensor|Датчик дождя
Tebranish sensori SW-420|Vibration sensor SW-420|Датчик вибрации SW-420
Sensorli tugma TTP223|Touch button TTP223|Сенсорная кнопка TTP223
Chiziq sensori TCRT5000|Line sensor TCRT5000|Датчик линии TCRT5000
Yorug'lik moduli (LDR)|Light module (LDR)|Модуль освещённости (LDR)
Xoll sensori (A3144)|Hall sensor (A3144)|Датчик Холла (A3144)
Harorat sensori LM35|Temperature sensor LM35|Датчик температуры LM35
Tezlanish sensori ADXL335|Accelerometer ADXL335|Акселерометр ADXL335
Puls sensori (yurak urishi)|Pulse sensor (heartbeat)|Датчик пульса (сердцебиение)
Harorat va namlik DHT11/DHT22|Temperature and humidity DHT11/DHT22|Температура и влажность DHT11/DHT22
Mikrosxemalar|Integrated circuits|Микросхемы
NAND — 74HC00|NAND — 74HC00|НЕ-И — 74HC00
AND — 74HC08|AND — 74HC08|И — 74HC08
OR — 74HC32|OR — 74HC32|ИЛИ — 74HC32
XOR — 74HC86|XOR — 74HC86|Исключающее ИЛИ — 74HC86
NOR — 74HC02|NOR — 74HC02|НЕ-ИЛИ — 74HC02
NOT (inverter) — 74HC04|NOT (inverter) — 74HC04|НЕ (инвертор) — 74HC04
Taymer NE555|Timer NE555|Таймер NE555
Siljitish registri 74HC595|Shift register 74HC595|Сдвиговый регистр 74HC595
Motor drayveri L293D|Motor driver L293D|Драйвер двигателей L293D
Motor drayveri L298N (modul)|Motor driver L298N (module)|Драйвер двигателей L298N (модуль)
Operatsion kuchaytirgich (LM741/LM358)|Operational amplifier (LM741/LM358)|Операционный усилитель (LM741/LM358)
Kuchlanish stabilizatori (7805)|Voltage regulator (7805)|Стабилизатор напряжения (7805)
Optopara 4N35|Optocoupler 4N35|Оптопара 4N35
Quvvat|Power|Питание
Batareya 9V|Battery 9V|Батарея 9 В
Batareya 4×AA (6V)|Battery 4×AA (6V)|Батарея 4×AA (6 В)
Tabletka batareya CR2032|Coin cell CR2032|Батарейка-таблетка CR2032
Element (AA/AAA)|Cell (AA/AAA)|Элемент (AA/AAA)
Laboratoriya manbai (sozlanuvchi)|Lab power supply (adjustable)|Лабораторный источник (регулируемый)
Quyosh paneli|Solar panel|Солнечная панель
Asboblar|Instruments|Приборы
Multimetr|Multimeter|Мультиметр
Funksiya generatori|Function generator|Генератор функций
Ossilograf (2 kanal)|Oscilloscope (2 channels)|Осциллограф (2 канала)
`;
export const RXS = [
  [/^(.+) — sudrab sxemaga tashlang yoki bosing$/, { en: '$1 — drag onto the circuit or click', ru: '$1 — перетащите на схему или нажмите' }],
  [/^(\d+) ta qism, (\d+) ta sim\. Qismni bosib, xususiyatlarini o'zgartiring\.$/, { en: '$1 parts, $2 wires. Click a part to change its properties.', ru: 'Деталей: $1, проводов: $2. Нажмите на деталь, чтобы изменить её свойства.' }],
  [/^✔ Kompilyatsiya muvaffaqiyatli · (\d+) qator$/, { en: '✔ Compiled successfully · $1 lines', ru: '✔ Компиляция успешна · строк: $1' }],
  [/^(\d+) baud$/, { en: '$1 baud', ru: '$1 бод' }],
  [/^↕ (\d+) sm$/, { en: '↕ $1 cm', ru: '↕ $1 см' }]
];
