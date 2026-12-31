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
Qarshilik|Resistance|Сопротивление
Rangi|Color|Цвет
Burilish|Rotation|Поворот
Yorug'lik|Light level|Освещённость
Nominal kuchlanish|Rated voltage|Номинальное напряжение
G'altak qarshiligi|Winding resistance|Сопротивление обмотки
I2C manzil|I2C address|Адрес I2C
Harorat|Temperature|Температура
Olov kuchi|Flame intensity|Сила пламени
DO chegarasi|DO threshold|Порог DO
Kuchlanish|Voltage|Напряжение
Sig'im|Capacitance|Ёмкость
X o'qi|X axis|Ось X
Y o'qi|Y axis|Ось Y
Namlik|Moisture|Влажность
Gaz miqdori|Gas level|Концентрация газа
Ovoz balandligi|Sound level|Громкость звука
Magnit|Magnet|Магнит
To'siq|Obstacle|Препятствие
Induktivlik|Inductance|Индуктивность
Zener kuchlanishi|Zener voltage|Напряжение стабилизации
R (25 °C)|R (25 °C)|R (25 °C)
B koeffitsiyent|B coefficient|Коэффициент B
Bosim kuchi|Pressing force|Сила нажатия
Eng kichik R|Minimum R|Минимальное R
Egilish burchagi|Bend angle|Угол изгиба
Tekis holat R|Flat R|R в прямом положении
1-kalit|Switch 1|Ключ 1
2-kalit|Switch 2|Ключ 2
3-kalit|Switch 3|Ключ 3
4-kalit|Switch 4|Ключ 4
Holat (qadam)|Position (steps)|Положение (шаги)
Ichki qarshilik|Internal resistance|Внутреннее сопротивление
Chiqish kuchlanishi|Output voltage|Выходное напряжение
Tok chegarasi|Current limit|Ограничение тока
Maksimal kuchlanish|Maximum voltage|Максимальное напряжение
Shakl|Waveform|Форма сигнала
Amplituda|Amplitude|Амплитуда
Siljish (offset)|Offset|Смещение
Vaqt/katak|Time/div|Время/дел
Kuchlanish/katak|Volts/div|Вольт/дел
Suv sathi|Water level|Уровень воды
Yomg'ir miqdori|Rain amount|Количество дождя
Tebranish|Vibration|Вибрация
Bosim|Pressure|Нажатие
Qaytgan nur|Reflected light|Отражённый свет
X o'qi qiyaligi|X axis tilt|Наклон по оси X
Y o'qi qiyaligi|Y axis tilt|Наклон по оси Y
Urish chastotasi|Pulse rate|Частота пульса
ENA jumperi|ENA jumper|Перемычка ENA
ENB jumperi|ENB jumper|Перемычка ENB
LED soni|Number of LEDs|Количество светодиодов
Chapda (1)|Left (1)|Слева (1)
O'ngda (2)|Right (2)|Справа (2)
Passiv (tone)|Passive (tone)|Пассивный (tone)
Aktiv (HIGH)|Active (HIGH)|Активный (HIGH)
Umumiy katod|Common cathode|Общий катод
Umumiy anod|Common anode|Общий анод
Kuchlanish (V)|Voltage (V)|Напряжение (В)
Tok (mA)|Current (mA)|Ток (мА)
Tik (ulangan)|Upright (closed)|Вертикально (замкнут)
Qiya (uzilgan)|Tilted (open)|Наклонён (разомкнут)
Uzoqda (uzilgan)|Far (open)|Далеко (разомкнут)
Yaqin (ulangan)|Near (closed)|Близко (замкнут)
Yo'q|None|Нет
Bor|Present|Есть
OFF (uzilgan)|OFF (open)|OFF (разомкнут)
ON (ulangan)|ON (closed)|ON (замкнут)
Sinus|Sine|Синус
To'g'ri burchak|Square|Прямоугольный
Arra|Sawtooth|Пила
Uzoqda|Far|Далеко
Yaqin|Near|Близко
Bor (doim yoqilgan)|Fitted (always on)|Есть (всегда включено)
Yo'q (ENA pindan)|Removed (via ENA pin)|Нет (через вывод ENA)
Yo'q (ENB pindan)|Removed (via ENB pin)|Нет (через вывод ENB)
Sariq-ko'k|Yellow-blue|Жёлто-синий
sm|cm|см
lyuks|lux|лк
0 % — chap chekka, 100 % — o'ng chekka; o'rtada chiqish kuchlanishi yarmiga teng.|0 % is the left end, 100 % the right end; in the middle the output is half the voltage.|0 % — левый край, 100 % — правый; посередине на выходе половина напряжения.
1 — qorong'i xona (qarshilik juda katta), 300 — xona yorug'ligi, 1000 — quyosh nuri (qarshilik kichik).|1 is a dark room (very high resistance), 300 is room light, 1000 is sunlight (low resistance).|1 — тёмная комната (сопротивление очень большое), 300 — комнатный свет, 1000 — солнце (сопротивление малое).
to'siq sensordan shuncha uzoqda. Yaqin bo'lsa ECHO impulsi qisqa, uzoq bo'lsa uzun.|distance from the sensor to the obstacle. The ECHO pulse is short when near and long when far.|расстояние от датчика до препятствия. Чем ближе, тем короче импульс ECHO.
atrof-muhit harorati; sensor chiqishi shunga qarab o'zgaradi.|ambient temperature; the sensor output follows it.|температура среды; от неё зависит выход датчика.
0 — olov yo'q, 100 — juda kuchli olov. Chegaradan oshsa DO o'zgaradi.|0 is no flame, 100 a very strong flame. DO changes above the threshold.|0 — пламени нет, 100 — очень сильное. Выше порога DO меняется.
0 — pastga, 50 — markaz, 100 — tepaga.|0 is down, 50 the center, 100 up.|0 — вниз, 50 — центр, 100 — вверх.
0 — quruq tuproq (AO ≈ 4.8 V), 100 — suvga botirilgan (AO ≈ 1 V).|0 is dry soil (AO ≈ 4.8 V), 100 is submerged (AO ≈ 1 V).|0 — сухая почва (AO ≈ 4.8 В), 100 — в воде (AO ≈ 1 В).
namlik shu darajadan past bo'lsa tuproq quruq hisoblanadi va DO = HIGH (sug'orish vaqti).|below this level the soil counts as dry and DO = HIGH (time to water).|ниже этого уровня почва считается сухой и DO = HIGH (пора поливать).
0 — toza havo, 100 — juda ko'p gaz. Qancha ko'p bo'lsa AO shuncha oshadi. Sensor 1–2 daqiqa qiziydi.|0 is clean air, 100 a lot of gas. AO rises with the gas. The sensor warms up for 1–2 minutes.|0 — чистый воздух, 100 — очень много газа. Чем больше газа, тем выше AO. Датчик греется 1–2 минуты.
gaz shu darajadan oshsa DO = LOW (signal). Past qo'ysangiz sezgirroq bo'ladi.|above this gas level DO = LOW (alarm). A lower value is more sensitive.|выше этого уровня DO = LOW (сигнал). Чем ниже порог, тем чувствительнее.
0 — jimjitlik, 100 — juda baland ovoz.|0 is silence, 100 a very loud sound.|0 — тишина, 100 — очень громкий звук.
ovoz shu darajadan oshsa DO = HIGH (qarsak, shovqin).|above this sound level DO = HIGH (clap, noise).|выше этой громкости DO = HIGH (хлопок, шум).
NTC termistor harorati: qizigan sari qarshilik kamayadi.|NTC thermistor temperature: resistance falls as it heats up.|температура термистора NTC: при нагреве сопротивление падает.
0 — tegilmagan (qarshilik juda katta), 100 — qattiq bosilgan (qarshilik kichik).|0 is untouched (very high resistance), 100 is pressed hard (low resistance).|0 — не нажат (сопротивление очень большое), 100 — сильно нажат (сопротивление малое).
0° — tekis, 90° — qattiq egilgan.|0° is flat, 90° is strongly bent.|0° — прямой, 90° — сильно согнут.
enkoder necha qadam burilgan: musbat — soat mili bo'yicha, manfiy — teskari.|how many steps the encoder has turned: positive is clockwise, negative is counterclockwise.|на сколько шагов повёрнут энкодер: плюс — по часовой стрелке, минус — против.
0 — qorong'i, 100 — to'liq quyosh: panel kuchlanishi shunga mutanosib.|0 is dark, 100 is full sun: the panel voltage is proportional.|0 — темно, 100 — яркое солнце: напряжение панели пропорционально.
0 — quruq, 100 — zond to'liq suvda.|0 is dry, 100 means the probe is fully under water.|0 — сухо, 100 — щуп полностью в воде.
suv shu darajadan oshsa DO = LOW (to'lib ketish signali).|above this water level DO = LOW (overflow alarm).|выше этого уровня DO = LOW (сигнал перелива).
0 — quruq plata, 100 — kuchli yomg'ir.|0 is a dry board, 100 heavy rain.|0 — сухая плата, 100 — сильный дождь.
namlik shu darajadan oshsa DO = LOW (yomg'ir boshlandi).|above this level DO = LOW (rain has started).|выше этого уровня DO = LOW (начался дождь).
0 — tinch, 100 — kuchli silkinish.|0 is still, 100 strong shaking.|0 — покой, 100 — сильная тряска.
tebranish shu darajadan oshsa DO = HIGH.|above this vibration level DO = HIGH.|выше этого уровня вибрации DO = HIGH.
0 — tegilmagan, 100 — barmoq mahkam bosilgan.|0 is untouched, 100 a finger pressed firmly.|0 — нет касания, 100 — палец плотно прижат.
bosim shu darajadan oshsa DO = HIGH (tugma bosildi).|above this pressure DO = HIGH (button pressed).|выше этого нажатия DO = HIGH (кнопка нажата).
0 — qora chiziq (nur yutiladi), 100 — oq sirt (nur qaytadi).|0 is a black line (light absorbed), 100 a white surface (light reflected).|0 — чёрная линия (свет поглощается), 100 — белая поверхность (свет отражается).
qaytgan nur shu darajadan oshsa (oq sirt) DO = LOW.|above this reflected light level (white surface) DO = LOW.|выше этого отражённого света (белая поверхность) DO = LOW.
0 — qorong'i, 100 — juda yorug'.|0 is dark, 100 very bright.|0 — темно, 100 — очень ярко.
yorug'lik shu darajadan oshsa DO = LOW.|above this light level DO = LOW.|выше этой освещённости DO = LOW.
LM35: har 1 °C = 10 mV (25 °C → 0.25 V).|LM35: each 1 °C = 10 mV (25 °C → 0.25 V).|LM35: каждый 1 °C = 10 мВ (25 °C → 0.25 В).
0° — gorizontal; ±90° — vertikal. Chiqish kuchlanishi qiyalikka qarab o'zgaradi.|0° is horizontal; ±90° vertical. The output voltage follows the tilt.|0° — горизонтально; ±90° — вертикально. Выходное напряжение зависит от наклона.
⧉ Nusxa|⧉ Copy|⧉ Копия
Nusxa|Copy|Копия
O'lchovlar simulyatsiya paytida ko'rinadi.|Readings appear while the simulation runs.|Показания видны во время симуляции.
Faqat raqam yoziladi|Numbers only|Только цифры
Faqat butun raqam yoziladi|Whole numbers only|Только целые числа
Tepa|Top|Сверху
Old|Front|Спереди
Yon|Side|Сбоку
Past|Bottom|Снизу
Qizil|Red|Красный
Yashil|Green|Зелёный
Sariq|Yellow|Жёлтый
Ko'k|Blue|Синий
Oq|White|Белый
5V (quvvat chiqishi)|5V (power output)|5V (выход питания)
VIN (tashqi quvvat kirishi)|VIN (external power input)|VIN (вход внешнего питания)
GND (minus, 0 V)|GND (minus, 0 V)|GND (минус, 0 В)
Anod|Anode|Анод
Anod (+)|Anode (+)|Анод (+)
Katod (−)|Cathode (−)|Катод (−)
Katod (halqa)|Cathode (band)|Катод (полоса)
Umumiy katod (−)|Common cathode (−)|Общий катод (−)
Qizil (R)|Red (R)|Красный (R)
Yashil (G)|Green (G)|Зелёный (G)
Ko'k (B)|Blue (B)|Синий (B)
▶ Simulyatsiya paytida tugmani bosib turing.|▶ Press and hold the button during the simulation.|▶ Во время симуляции нажмите и удерживайте кнопку.
Umumiy|Common|Общий
Surgich (o'rta)|Wiper (middle)|Движок (средний)
Gate (boshqaruv)|Gate (control)|Gate (управление)
Drain (yuk)|Drain (load)|Drain (нагрузка)
GND (jigarrang)|GND (brown)|GND (коричневый)
5V (qizil)|5V (red)|5V (красный)
Signal (to'q sariq)|Signal (orange)|Сигнал (оранжевый)
Signal|Signal|Сигнал
Vout (analog)|Vout (analog)|Vout (аналоговый)
AO (analog)|AO (analog)|AO (аналоговый)
Harakat qilish|Create movement|Создать движение
DO (raqamli, olov = LOW)|DO (digital, flame = LOW)|DO (цифровой, огонь = LOW)
NO (odatda uzilgan)|NO (normally open)|NO (нормально разомкнут)
NC (odatda ulangan)|NC (normally closed)|NC (нормально замкнут)
COM (umumiy)|COM (common)|COM (общий)
Nuqta (dp)|Dot (dp)|Точка (dp)
+ (qizil)|+ (red)|+ (красный)
− (qora)|− (black)|− (чёрный)
COM (qora zond)|COM (black probe)|COM (чёрный щуп)
V/A (qizil zond)|V/A (red probe)|V/A (красный щуп)
+ (uzun oyoq)|+ (long leg)|+ (длинная ножка)
− (oq chiziq tomoni)|− (white stripe side)|− (сторона с белой полосой)
Emitter (E)|Emitter (E)|Эмиттер (E)
Emitter (E → +)|Emitter (E → +)|Эмиттер (E → +)
Baza (B)|Base (B)|База (B)
Kollektor (C)|Collector (C)|Коллектор (C)
VRx (X o'qi)|VRx (X axis)|VRx (ось X)
VRy (Y o'qi)|VRy (Y axis)|VRy (ось Y)
SW (tugma)|SW (button)|SW (кнопка)
DO (quruq = HIGH)|DO (dry = HIGH)|DO (сухо = HIGH)
DO (gaz = LOW)|DO (gas = LOW)|DO (газ = LOW)
DO (baland = HIGH)|DO (loud = HIGH)|DO (громко = HIGH)
DO (tebranish = HIGH)|DO (vibration = HIGH)|DO (вибрация = HIGH)
OUT (to'siq = LOW)|OUT (obstacle = LOW)|OUT (препятствие = LOW)
OUT (bosilsa HIGH)|OUT (HIGH when touched)|OUT (HIGH при касании)
OUT (magnit = LOW)|OUT (magnet = LOW)|OUT (магнит = LOW)
◀ Chapga|◀ Left|◀ Влево
O'ngga ▶|Right ▶|Вправо ▶
Uchburchak|Triangle|Треугольный
Chastota|Frequency|Частота
CH1 (sariq)|CH1 (yellow)|CH1 (жёлтый)
CH2 (ko'k)|CH2 (blue)|CH2 (синий)
12V (motor quvvati)|12V (motor power)|12V (питание моторов)
Kirish (IN)|Input (IN)|Вход (IN)
Chiqish (OUT)|Output (OUT)|Выход (OUT)
NC (ishlatilmaydi)|NC (not used)|NC (не используется)
DIN (ma'lumot)|DIN (data)|DIN (данные)
Xavfsizlik rejimi xatoni ushladi|Safety mode caught a mistake|Безопасный режим обнаружил ошибку
Tuzatish:|How to fix:|Как исправить:
Qismni ko'rsat|Show the part|Показать деталь
Ko'rsat|Show|Показать
Xavfsizlik rejimi yoqilgan, shuning uchun hech narsa buzilmadi. Haqiqiy hayotda bu qism kuyib ketgan bo'lardi.|Safety mode is on, so nothing was damaged. In real life this part would have burned out.|Безопасный режим включён, поэтому ничего не сломалось. В реальности эта деталь сгорела бы.
Bu qism simulyatsiya boshlangandan keyin qo'shilgan.|This part was added after the simulation started.|Эта деталь добавлена после начала симуляции.
👆 Tugmani sxemada sichqoncha bilan bosib turing.|👆 Press and hold the button on the circuit with the mouse.|👆 Нажмите и удерживайте кнопку на схеме мышью.
Tayyor loyihalar|Ready-made projects|Готовые проекты
Har bir misolda sxema va Arduino kodi bor. Ochilgandan keyin istalgan qismni o'zgartirishingiz mumkin. Joriy sxemaga qaytish: Ctrl+Z.|Each example has a circuit and Arduino code. Once it is open you can change any part. To go back to your circuit: Ctrl+Z.|В каждом примере есть схема и код Arduino. После открытия можно менять любую деталь. Вернуться к своей схеме: Ctrl+Z.
▶ Simulyatsiya ishlayapti · pin ustiga olib boring — kuchlanishni ko'rasiz|▶ Simulation is running · hover over a pin to see its voltage|▶ Симуляция идёт · наведите курсор на вывод, чтобы увидеть напряжение
Om qonuni tajribasi (multimetr)|Ohm's law experiment (multimeter)|Опыт с законом Ома (мультиметр)
Bo'sh loyiha|Empty project|Пустой проект
Eng birinchi dastur: D13 pinidagi LED 1 soniyada yonib-o'chadi. Rezistor nima uchun kerakligini ko'ring.|The very first program: the LED on pin D13 switches on and off every second. See why the resistor is needed.|Самая первая программа: светодиод на выводе D13 загорается и гаснет каждую секунду. Посмотрите, зачем нужен резистор.
3 ta LED: qizil, sariq, yashil. Ketma-ketlik va vaqt bilan ishlash.|3 LEDs: red, yellow and green. Working with sequence and time.|3 светодиода: красный, жёлтый, зелёный. Работа с последовательностью и временем.
digitalRead() va pull-down rezistor. Simulyatsiyada tugmani bosib turing. 10 kΩ ni olib tashlasangiz, pin «osilib» qoladi.|digitalRead() and a pull-down resistor. Hold the button during the simulation. Remove the 10 kΩ and the pin is left floating.|digitalRead() и подтягивающий к земле резистор. Во время симуляции удерживайте кнопку. Если убрать 10 kΩ, вывод «повиснет в воздухе».
analogRead() 0…1023, analogWrite() 0…255 (PWM). Potensiometrni sichqoncha g'ildiragi bilan buring.|analogRead() 0…1023, analogWrite() 0…255 (PWM). Turn the potentiometer with the mouse wheel.|analogRead() 0…1023, analogWrite() 0…255 (ШИМ). Вращайте потенциометр колёсиком мыши.
Fotorezistor va kuchlanish bo'luvchi. Qorong'i tushsa LED yonadi. LDR ni tanlab, yorug'lik slayderini suring.|A photoresistor and a voltage divider. The LED lights up when it gets dark. Select the LDR and move the light slider.|Фоторезистор и делитель напряжения. Когда темнеет, загорается светодиод. Выберите LDR и двигайте ползунок освещённости.
Servo kutubxonasi: potensiometr burchagi servo burchagiga aylanadi (map).|The Servo library: the potentiometer angle becomes the servo angle (map).|Библиотека Servo: угол потенциометра превращается в угол сервопривода (map).
Ultratovush sensori masofani o'lchaydi, LCD da ko'rsatadi, yaqinlashsa buzzer tez-tez chiqillaydi (park radari).|An ultrasonic sensor measures the distance and shows it on the LCD; the buzzer beeps faster as you get closer (parking radar).|Ультразвуковой датчик измеряет расстояние и показывает его на LCD; чем ближе, тем чаще пищит зуммер (парктроник).
Analog sensor kuchlanishini °C ga aylantirish: T = (U − 0.5) × 100. Sensorni tanlab, haroratni o'zgartiring.|Converting the analog sensor voltage to °C: T = (U − 0.5) × 100. Select the sensor and change the temperature.|Перевод напряжения аналогового датчика в °C: T = (U − 0.5) × 100. Выберите датчик и измените температуру.
Motor Arduino pinidan emas, 9V batareyadan MOSFET orqali quvvatlanadi. Teskari diod va umumiy GND ga e'tibor bering.|The motor is powered from a 9V battery through a MOSFET, not from an Arduino pin. Note the reverse diode and the common GND.|Мотор питается не от вывода Arduino, а от батареи 9V через MOSFET. Обратите внимание на обратный диод и общий GND.
Olov sensori olovni sezsa: buzzer chalinadi, rele nasosni (motor) yoqadi. Sensorni tanlab, «Olov kuchi» ni oshiring. Yong'in o'chiruvchi robotning asosiy sxemasi.|When the flame sensor detects fire, the buzzer sounds and the relay starts the pump (motor). Select the sensor and raise the flame strength. This is the core circuit of the firefighting robot.|Когда датчик пламени видит огонь, звучит зуммер, а реле включает насос (мотор). Выберите датчик и увеличьте силу огня. Это основная схема робота-пожарного.
Tugma har bosilganda raqam 1 ga oshadi (0–9). INPUT_PULLUP — tashqi rezistorsiz tugma. Massivlar va front (bosilish lahzasi) aniqlash.|Each press adds 1 to the digit (0–9). INPUT_PULLUP: a button with no external resistor. Arrays and edge detection (the moment of pressing).|Каждое нажатие увеличивает цифру на 1 (0–9). INPUT_PULLUP — кнопка без внешнего резистора. Массивы и определение фронта (момента нажатия).
Ataylab xato sxema: LED to'g'ridan-to'g'ri pinga ulangan. Simulyatsiyani ishga tushiring — nima bo'lishini va nima uchunligini ko'ring.|A deliberate mistake: the LED is connected directly to the pin. Start the simulation to see what happens and why.|Намеренная ошибка: светодиод подключён прямо к выводу. Запустите симуляцию и посмотрите, что произойдёт и почему.
Uchta PWM kanal bilan qizil, yashil va ko'k nurlarni aralashtirib, kamalak ranglarini hosil qilamiz.|Three PWM channels mix red, green and blue light into the colours of the rainbow.|Три канала ШИМ смешивают красный, зелёный и синий свет в цвета радуги.
analogWrite() bilan LED yorqinligi asta-sekin oshib-kamayadi. PWM nima ekanini ko'rasiz.|analogWrite() makes the LED slowly brighten and dim. You will see what PWM is.|analogWrite() плавно увеличивает и уменьшает яркость светодиода. Вы увидите, что такое ШИМ.
6 ta LED ketma-ket yonadi — massiv va for sikli. Tezlikni o'zgartirib ko'ring.|6 LEDs light up one after another: an array and a for loop. Try changing the speed.|6 светодиодов загораются по очереди: массив и цикл for. Попробуйте изменить скорость.
Tugma bosilganda buzzer kuy chaladi. INPUT_PULLUP — tashqi rezistorsiz tugma.|The buzzer plays a tune when the button is pressed. INPUT_PULLUP: a button with no external resistor.|При нажатии кнопки зуммер играет мелодию. INPUT_PULLUP — кнопка без внешнего резистора.
Joystikning X o'qi servo burchagini boshqaradi, tugma esa servoni markazga qaytaradi.|The joystick's X axis controls the servo angle, and the button returns the servo to the centre.|Ось X джойстика управляет углом сервопривода, а кнопка возвращает его в центр.
Tuproq namligi sensori: quruq bo'lsa qizil LED va signal, nam bo'lsa yashil LED. Sensorni tanlab, namlikni o'zgartiring.|Soil moisture sensor: a red LED and a beep when dry, a green LED when moist. Select the sensor and change the moisture.|Датчик влажности почвы: сухо — красный светодиод и сигнал, влажно — зелёный светодиод. Выберите датчик и измените влажность.
MQ-2 sensori gaz miqdorini o'lchaydi, LCD da ko'rsatadi va xavfli darajada sirena chaladi.|The MQ-2 sensor measures gas, shows it on the LCD and sounds a siren at a dangerous level.|Датчик MQ-2 измеряет количество газа, показывает его на LCD и включает сирену при опасном уровне.
Ovoz sensorining DO chiqishi: qarsak chalinganda chiroq yoqiladi, yana chalinsa — o'chadi. Sensorni tanlab, ovozni bir lahza oshiring.|The DO output of the sound sensor: one clap turns the light on, another turns it off. Select the sensor and raise the sound for a moment.|Выход DO датчика звука: хлопок включает свет, ещё один — выключает. Выберите датчик и на мгновение увеличьте звук.
Odam o'tsa, rele 5 soniyaga lampani yoqadi. Lampa 9V batareyadan — Arduino faqat releni boshqaradi.|When someone passes, the relay turns the lamp on for 5 seconds. The lamp runs on a 9V battery; the Arduino only controls the relay.|Когда проходит человек, реле включает лампу на 5 секунд. Лампа питается от батареи 9V, Arduino управляет только реле.
Ikki fotorezistor yorug'likni solishtiradi, servo yorqinroq tomonga buriladi — quyosh paneli shunday ishlaydi. LDRlarning yorug'ligini o'zgartiring.|Two photoresistors compare the light and the servo turns to the brighter side, just as a solar panel does. Change the light on the LDRs.|Два фоторезистора сравнивают освещённость, и сервопривод поворачивается к более яркой стороне — так работает солнечная панель. Измените освещённость LDR.
TMP36 harorati 28 °C dan oshsa, ventilyator MOSFET orqali yoqiladi; qancha issiq — shuncha tez (PWM).|When the TMP36 reads above 28 °C, the fan starts through a MOSFET; the hotter it is, the faster it spins (PWM).|Когда TMP36 показывает больше 28 °C, вентилятор включается через MOSFET; чем жарче, тем быстрее (ШИМ).
Mashinalar uchun yashil. Piyoda tugmani bossa: sariq → qizil, piyodalarga signal, so'ng yana yashil.|Green for cars. When a pedestrian presses the button: yellow → red, a signal for pedestrians, then green again.|Машинам зелёный. Пешеход нажимает кнопку: жёлтый → красный, сигнал пешеходам, затем снова зелёный.
10 kΩ va 100 µF: τ = R·C = 1 s. Serial monitorda kuchlanish egri chizig'ini kuzating: 1τ da 63 %, 5τ da ≈ 99 %.|10 kΩ and 100 µF: τ = R·C = 1 s. Watch the voltage curve in the Serial monitor: 63 % at 1τ, ≈ 99 % at 5τ.|10 kΩ и 100 µF: τ = R·C = 1 с. Следите за кривой напряжения в мониторе порта: 63 % при 1τ, ≈ 99 % при 5τ.
Arduino pini (4 mA) NPN tranzistorni ochadi, tranzistor esa 9V batareyadan lampaga 220 mA o'tkazadi. Baza rezistorini olib tashlasangiz nima bo'ladi?|An Arduino pin (4 mA) opens the NPN transistor, which passes 220 mA from the 9V battery to the lamp. What happens if you remove the base resistor?|Вывод Arduino (4 мА) открывает NPN-транзистор, а тот пропускает 220 мА от батареи 9V к лампе. Что будет, если убрать резистор базы?
Qiyshayish sensori: buyum qimirlatilsa yoki qiyshaysa, signal chalinadi. Sensorni bosib, qiyshaytiring.|Tilt sensor: an alarm sounds when the object is moved or tilted. Click the sensor to tilt it.|Датчик наклона: если предмет сдвинуть или наклонить, звучит сигнал. Нажмите на датчик, чтобы наклонить его.
Gerkon va magnit: eshik yopiq — kontakt ulangan. Ochilsa — qizil LED, signal va hisoblagich. Sensorni bosib, magnitni uzoqlashtiring.|A reed switch and a magnet: the contact is closed while the door is closed. When it opens you get a red LED, a beep and a counter. Click the sensor to move the magnet away.|Геркон и магнит: дверь закрыта — контакт замкнут. Открылась — красный светодиод, сигнал и счётчик. Нажмите на датчик, чтобы отодвинуть магнит.
IR sensor oldidan o'tgan buyumlarni sanaydi (konveyer hisoblagichi). Sensorni bosib-qo'yib, buyum o'tkazing.|Counts objects passing in front of the IR sensor (a conveyor counter). Press and release the sensor to pass an object.|Считает предметы, проходящие перед ИК-датчиком (счётчик конвейера). Нажмите и отпустите датчик, чтобы пропустить предмет.
Arduinosiz sxema: 9V batareya, 1 kΩ va 2.2 kΩ rezistorlar ketma-ket. Ampermetr tokni, voltmetr 2.2 kΩ dagi kuchlanishni o'lchaydi. Hisoblang: I = 9 / 3200 ≈ 2.8 mA, U = I·R ≈ 6.2 V.|A circuit without an Arduino: a 9V battery with 1 kΩ and 2.2 kΩ resistors in series. The ammeter measures the current, the voltmeter the voltage across 2.2 kΩ. Calculate: I = 9 / 3200 ≈ 2.8 mA, U = I·R ≈ 6.2 V.|Схема без Arduino: батарея 9V, резисторы 1 kΩ и 2.2 kΩ последовательно. Амперметр измеряет ток, вольтметр — напряжение на 2.2 kΩ. Посчитайте: I = 9 / 3200 ≈ 2.8 мА, U = I·R ≈ 6.2 В.
Faqat Arduino UNO va breadboard. O'z sxemangizni 0 dan yig'ing.|Only an Arduino UNO and a breadboard. Build your own circuit from scratch.|Только Arduino UNO и макетная плата. Соберите свою схему с нуля.

Svetofor|Traffic light|Светофор
Tugma bilan LED|LED with a button|Светодиод с кнопкой
Potensiometr va yorqinlik|Potentiometer and brightness|Потенциометр и яркость
Tungi chiroq (LDR)|Night light (LDR)|Ночник (LDR)
Servo va potensiometr|Servo and potentiometer|Сервопривод и потенциометр
Masofa o'lchagich (HC-SR04 + LCD)|Distance meter (HC-SR04 + LCD)|Дальномер (HC-SR04 + LCD)
Harorat o'lchagich (TMP36 + LCD)|Thermometer (TMP36 + LCD)|Термометр (TMP36 + LCD)
Motor + MOSFET (PWM tezlik)|Motor + MOSFET (PWM speed)|Двигатель + MOSFET (скорость ШИМ)
Yong'in signalizatsiyasi|Fire alarm|Пожарная сигнализация
7 segmentli sanagich|7-segment counter|7-сегментный счётчик
Xato: rezistorsiz LED|Mistake: LED without a resistor|Ошибка: светодиод без резистора
RGB LED ranglari|RGB LED colours|Цвета RGB-светодиода
Nafas oluvchi LED (PWM)|Breathing LED (PWM)|«Дышащий» светодиод (ШИМ)
Yuguruvchi chiroqlar|Running lights|Бегущие огни
Joystik va servo|Joystick and servo|Джойстик и сервопривод
Gul suvlash eslatgichi|Plant watering reminder|Напоминание о поливе цветов
Gaz chiqishi signalizatsiyasi|Gas leak alarm|Сигнализация утечки газа
Quyosh kuzatuvchi (2 LDR + servo)|Sun tracker (2 LDR + servo)|Трекер солнца (2 LDR + сервопривод)
Avtomatik ventilyator|Automatic fan|Автоматический вентилятор
Piyoda svetofori|Pedestrian crossing light|Пешеходный светофор
Kondensator zaryadlanishi (RC)|Capacitor charging (RC)|Заряд конденсатора (RC)
Tranzistor kalit + lampa|Transistor switch + lamp|Транзисторный ключ + лампа
Eshik ochilish sensori|Door opening sensor|Датчик открытия двери
Eshik qo'ng'irog'i|Doorbell|Дверной звонок
Qarsak bilan yoqiladigan chiroq|Clap-activated light|Лампа, включаемая хлопком
Harakat sezuvchi chiroq (PIR + rele)|Motion-sensing light (PIR + relay)|Светильник с датчиком движения (PIR + реле)
Qiyshayish signalizatsiyasi|Tilt alarm|Сигнализация наклона
To'siq sensori bilan hisoblagich|Counter with an obstacle sensor|Счётчик с датчиком препятствия
`;
export const RXS = [
  [/^(\d)-uch$/, { en: 'End $1', ru: 'Конец $1' }],
  [/^(\d+)-pin: (.+)$/, { en: 'Pin $1: $2', ru: 'Вывод $1: $2' }],
  [/^(\d+)-LED anodi$/, { en: 'LED $1 anode', ru: 'Анод LED $1' }],
  [/^(\d+)-LED katodi$/, { en: 'LED $1 cathode', ru: 'Катод LED $1' }],
  [/^Qator (\d) \(anod\)$/, { en: 'Row $1 (anode)', ru: 'Строка $1 (анод)' }],
  [/^Ustun (\d) \(katod\)$/, { en: 'Column $1 (cathode)', ru: 'Столбец $1 (катод)' }],
  [/^([a-gA-G]) segment$/, { en: 'Segment $1', ru: 'Сегмент $1' }],
  [/^(D\d) \(raqam tanlash\)$/, { en: '$1 (digit select)', ru: '$1 (выбор цифры)' }],
  [/^([\d.,\s…-]+) klyuks$/, { en: '$1 klux', ru: '$1 клк' }],
  [/^(.+), (Ω|V|A|F|H|K|%|°C|°|sm|lyuks|s|Hz|BPM)$/, { en: '$1, $2', ru: '$1, $2' }],
  [/^Faqat raqam va (.+) harflari yoziladi, masalan (.+)$/, { en: 'Only numbers and the letters $1, for example $2', ru: 'Только цифры и буквы $1, например $2' }],
  [/^Oraliq: (.+ … .+)\. (.+) qo'yildi$/, { en: 'Range: $1. Set to $2', ru: 'Диапазон: $1. Установлено $2' }],
  [/^Pinlar \((\d+)\)$/, { en: 'Pins ($1)', ru: 'Выводы ($1)' }],
  [/^Oraliq: (.+ … .+)$/, { en: 'Range: $1', ru: 'Диапазон: $1' }],
  [/^([\d.,\s…-]+) sm$/, { en: '$1 cm', ru: '$1 см' }],
  [/^([\d.,\s…-]+) lyuks$/, { en: '$1 lux', ru: '$1 лк' }],
  [/^(.+) — sudrab sxemaga tashlang yoki bosing$/, { en: '$1 — drag onto the circuit or click', ru: '$1 — перетащите на схему или нажмите' }],
  [/^(\d+) ta qism, (\d+) ta sim\. Qismni bosib, xususiyatlarini o'zgartiring\.$/, { en: '$1 parts, $2 wires. Click a part to change its properties.', ru: 'Деталей: $1, проводов: $2. Нажмите на деталь, чтобы изменить её свойства.' }],
  [/^✔ Kompilyatsiya muvaffaqiyatli · (\d+) qator$/, { en: '✔ Compiled successfully · $1 lines', ru: '✔ Компиляция успешна · строк: $1' }],
  [/^(\d+) baud$/, { en: '$1 baud', ru: '$1 бод' }],
  [/^↕ (\d+) sm$/, { en: '↕ $1 cm', ru: '↕ $1 см' }]
];
