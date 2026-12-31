// Sxema laboratoriyasining o'zgaruvchan matnlari: qalqib chiquvchi xabarlar, xavfsizlik ogohlantirishlari, kod xatolari, o'lchovlar.
// Bu matnlarga son va nomlar qo'shilgani uchun sahifa lug'ati (i18n-circuit.js) emas, shu yerdagi qoliplar ishlatiladi.
// tx(matn) — butun xabar; txLive(html) — «Tok: 3.0 mA · U = 5 V» kabi o'lchov qatori. Asl matn topilmasa o'zi qaytadi.
import { LANG } from '../common/i18n.js';

// [uz, en, ru]: uz dagi {} — son yoki nom, tarjimada {1}, {2} … bo'lib qo'yiladi
const LIST = [
  ["Simulyatsiya paytida sxemani o'zgartirib bo'lmaydi — avval ■ To'xtating.", 'The circuit cannot be changed during the simulation. Press ■ Stop first.', 'Во время симуляции схему менять нельзя. Сначала нажмите ■ Стоп.'],
  ["Simulyatsiya ishlayapti — o'zgartirish uchun avval ■ To'xtating.", 'The simulation is running. Press ■ Stop before making changes.', 'Симуляция идёт. Чтобы внести изменения, сначала нажмите ■ Стоп.'],
  ['Kodda xato bor — avval tuzating (qizil qatorlar).', 'There is an error in the code. Fix the red lines first.', 'В коде есть ошибка. Сначала исправьте красные строки.'],
  ["Sxema bo'sh. Komponent qo'shing yoki misol oching.", 'The circuit is empty. Add a part or open an example.', 'Схема пуста. Добавьте деталь или откройте пример.'],
  ['⬆ Kod Arduinoga yuklandi — simulyatsiya boshlandi', '⬆ Code uploaded to the Arduino, simulation started', '⬆ Код загружен в Arduino, симуляция началась'],
  ['«{}» ochildi. Endi ▶ Simulyatsiyani bosing.', '“{1}” is open. Now press ▶ Simulation.', '«{1}» открыт. Теперь нажмите ▶ Симуляция.'],
  ['Sxema yuklandi', 'Circuit loaded', 'Схема загружена'],
  ['Sxema tozalandi. Qaytarish: Ctrl+Z', 'Circuit cleared. Undo: Ctrl+Z', 'Схема очищена. Вернуть: Ctrl+Z'],
  ["Faylni o'qib bo'lmadi:", 'The file could not be read:', 'Не удалось прочитать файл:'],
  ["noma'lum qism: {}", 'unknown part: {1}', 'неизвестная деталь: {1}'],
  ['format', 'wrong format', 'неверный формат'],
  ['Dastur yuklanmadi:', 'The program did not load:', 'Программа не загрузилась:'],
  ['Dastur xatosi:', 'Program error:', 'Ошибка программы:'],
  ["Dastur xato bilan to'xtadi:", 'The program stopped with an error:', 'Программа остановилась с ошибкой:'],
  ['Sxemada bir nechta Arduino bor — kod faqat birinchisida bajariladi.', 'There are several Arduinos in the circuit: the code runs only on the first one.', 'В схеме несколько Arduino: код выполняется только на первой.'],
  ['Sim', 'Wire', 'Провод'],
  ['ulanmagan', 'not connected', 'не подключён'],
  ['— bosib sim torting', '— click to draw a wire', '— нажмите, чтобы протянуть провод'],
  ["«{}» qo'shildi. Oyoqlarini breadboard teshiklariga qo'ying yoki pindan pinga sim torting.", '“{1}” added. Put its legs into the breadboard holes or draw wires from pin to pin.', '«{1}» — деталь добавлена. Вставьте ножки в отверстия макетной платы или протяните провода от вывода к выводу.'],
  ['Sim ulash rejimi: bir pinni bosing, keyin ikkinchisini bosing (yoki barmoqni sudrang). Ikki barmoq — kattalashtirish.', 'Wiring mode: tap one pin, then another (or drag your finger). Two fingers zoom.', 'Режим проводов: нажмите на один вывод, затем на другой (или проведите пальцем). Два пальца — масштаб.'],

  // xavfsizlik ogohlantirishlari (parts*.js dagi A.alert)
  ['💥 LED kuyib ketdi: tok {} mA', '💥 The LED burned out: current {1} mA', '💥 Светодиод сгорел: ток {1} мА'],
  ["LED orqali {} mA tok o'tdi, uning chegarasi esa ≈ 20 mA. Rezistor tokni cheklamagan (yoki juda kichik).<br>Om qonuni: {}", '{1} mA went through the LED, but its limit is ≈ 20 mA. No resistor limited the current (or it was too small).<br>Ohm\'s law: {2}', 'Через светодиод прошёл ток {1} мА, а его предел ≈ 20 мА. Резистор не ограничил ток (или он слишком мал).<br>Закон Ома: {2}'],
  ["LED bilan ketma-ket 220 Ω (yoki {} Ω atrofida) rezistor qo'ying. Simulyatsiyani qayta ishga tushirsangiz, LED tiklanadi.", 'Put a 220 Ω resistor (or about {1} Ω) in series with the LED. Restart the simulation and the LED is restored.', 'Поставьте последовательно со светодиодом резистор 220 Ω (или около {1} Ω). После перезапуска симуляции светодиод восстановится.'],
  ['⚡ {} pinidan {} mA tok olinmoqda', '⚡ {2} mA is being drawn from pin {1}', '⚡ С вывода {1} потребляется {2} мА'],
  ["Arduino pini ko'pi bilan <b>40 mA</b> (tavsiya 20 mA) bera oladi. Hozir u {} mA bermoqda — haqiqiy platada pin (yoki butun mikrokontroller) kuyadi.", 'An Arduino pin can supply at most <b>40 mA</b> (20 mA recommended). It is now supplying {1} mA; on a real board the pin (or the whole microcontroller) would burn out.', 'Вывод Arduino может дать не более <b>40 мА</b> (рекомендуется 20 мА). Сейчас он даёт {1} мА — на настоящей плате вывод (или весь микроконтроллер) сгорит.'],
  ["LED bo'lsa — 220 Ω rezistor qo'ying. Motor, nasos, rele kabi katta tokli yuklarni tranzistor/MOSFET yoki drayver (L298N) orqali ulang. Pin GND ga yoki 5V ga to'g'ridan-to'g'ri ulanmaganini tekshiring.", 'For an LED, add a 220 Ω resistor. Connect heavy loads such as motors, pumps and relays through a transistor, MOSFET or driver (L298N). Check that the pin is not connected directly to GND or 5V.', 'Для светодиода поставьте резистор 220 Ω. Мощные нагрузки (мотор, насос, реле) подключайте через транзистор, MOSFET или драйвер (L298N). Проверьте, что вывод не соединён напрямую с GND или 5V.'],
  ["🔥 Qisqa tutashuv: 5V to'g'ridan-to'g'ri GND ga ulangan!", '🔥 Short circuit: 5V is connected directly to GND!', '🔥 Короткое замыкание: 5V соединён напрямую с GND!'],
  ["5V pinidan {} A tok oqmoqda. Bu «qisqa tutashuv» — tok hech qanday qarshiliksiz manbaning plyusidan minusiga o'tadi. USB porti yoki plata kuyadi.", '{1} A is flowing from the 5V pin. This is a short circuit: current goes from plus to minus with nothing to limit it. The USB port or the board would burn out.', 'С вывода 5V идёт ток {1} А. Это короткое замыкание: ток идёт от плюса к минусу без всякого сопротивления. USB-порт или плата сгорят.'],
  ["5V va GND orasidagi simni (yoki breadboarddagi noto'g'ri qatorni) toping va olib tashlang. Qizil (+) va ko'k (−) shinalarni adashtirmang.", 'Find the wire between 5V and GND (or the wrong breadboard row) and remove it. Do not mix up the red (+) and blue (−) rails.', 'Найдите и уберите провод между 5V и GND (или ошибочный ряд на макетной плате). Не путайте красную (+) и синюю (−) шины.'],
  ['USB toki chegaradan oshdi: {} mA', 'USB current is over the limit: {1} mA', 'Ток USB превысил предел: {1} мА'],
  ["USB port ko'pi bilan 500 mA beradi. Plata ichidagi saqlagich (polyfuse) qizib, quvvatni uzadi.", 'A USB port supplies at most 500 mA. The fuse on the board (polyfuse) heats up and cuts the power.', 'USB-порт даёт не более 500 мА. Предохранитель на плате (polyfuse) нагреется и отключит питание.'],
  ['Motorlar, servolar va nasoslarni alohida batareyadan quvvatlang, GND larni umumiy qiling.', 'Power motors, servos and pumps from a separate battery and join the GNDs.', 'Питайте моторы, сервоприводы и насосы от отдельной батареи, а GND соедините вместе.'],
  ['🔥 Rezistor qizib kuydi: {} Vt', '🔥 The resistor overheated and burned out: {1} W', '🔥 Резистор перегрелся и сгорел: {1} Вт'],
  ['0.25 Vt li rezistor orqali {} Vt quvvat ajraldi (P = I²·R = {} mA² · {}).', 'A 0.25 W resistor had to dissipate {1} W (P = I²·R = ({2} mA)² · {3}).', 'На резисторе 0.25 Вт выделилось {1} Вт (P = I²·R = ({2} мА)² · {3}).'],
  ['Kattaroq qarshilik tanlang yoki sxemani tekshiring.', 'Choose a higher resistance or check the circuit.', 'Выберите большее сопротивление или проверьте схему.'],
  ['💥 Kondensator teskari ulangan!', '💥 The capacitor is connected in reverse!', '💥 Конденсатор подключён наоборот!'],
  ['Elektrolitik kondensatorga teskari {} V berildi. Ichidagi elektrolit qizib, korpus shishadi va yorilib ketadi.', 'The electrolytic capacitor got {1} V in reverse. The electrolyte inside heats up, the case swells and bursts.', 'На электролитический конденсатор подано обратное напряжение {1} В. Электролит нагревается, корпус вздувается и лопается.'],
  ["Uzun oyoq (+) ni musbat tomonga, oq chiziqli (−) oyoqni GND ga ulang.", 'Connect the long leg (+) to the positive side and the leg with the white stripe (−) to GND.', 'Длинную ножку (+) подключите к плюсу, ножку с белой полосой (−) — к GND.'],
  ['Baza toki juda katta: {} mA', 'The base current is too high: {1} mA', 'Слишком большой ток базы: {1} мА'],
  ["Baza to'g'ridan-to'g'ri pinga ulangan — rezistor yo'q.", 'The base is connected directly to the pin, with no resistor.', 'База подключена прямо к выводу, без резистора.'],
  ["Baza bilan pin orasiga 1 kΩ rezistor qo'ying: Ib = (5 − 0.7) / 1000 ≈ 4 mA yetarli.", 'Put a 1 kΩ resistor between the base and the pin: Ib = (5 − 0.7) / 1000 ≈ 4 mA is enough.', 'Поставьте между базой и выводом резистор 1 kΩ: Ib = (5 − 0.7) / 1000 ≈ 4 мА достаточно.'],
  ['🔥 Stabilizator qizib ketdi: {} Vt', '🔥 The regulator overheated: {1} W', '🔥 Стабилизатор перегрелся: {1} Вт'],
  ["Kirish va chiqish farqi {} V, tok {} mA — {} Vt issiqlik. Radiatorsiz bu juda ko'p.", 'The input is {1} V above the output and the current is {2} mA, which gives {3} W of heat. That is too much without a heat sink.', 'Разница между входом и выходом {1} В, ток {2} мА — это {3} Вт тепла. Без радиатора слишком много.'],
  ['Kirish kuchlanishini kamaytiring yoki yuk tokini kichraytiring.', 'Lower the input voltage or the load current.', 'Уменьшите входное напряжение или ток нагрузки.'],
  ['NeoPixel {} mA tortmoqda', 'The NeoPixels are drawing {1} mA', 'NeoPixel потребляет {1} мА'],
  ["Ko'p NeoPixel to'liq yorqinlikda USB (500 mA) dan ko'p tok oladi.", 'Many NeoPixels at full brightness draw more than USB can supply (500 mA).', 'Много NeoPixel на полной яркости потребляют больше, чем даёт USB (500 мА).'],
  ['Yorqinlikni kamaytiring (setBrightness) yoki tashqi 5V manba ishlating.', 'Lower the brightness (setBrightness) or use an external 5V supply.', 'Уменьшите яркость (setBrightness) или используйте внешний источник 5V.'],
  ['LED shkala kuydi: {} mA', 'The LED bar burned out: {1} mA', 'Светодиодная шкала сгорела: {1} мА'],
  ['Har bir LED ga alohida rezistor (220 Ω) kerak.', 'Each LED needs its own resistor (220 Ω).', 'Каждому светодиоду нужен свой резистор (220 Ω).'],
  ["220 Ω qo'shing.", 'Add 220 Ω.', 'Добавьте 220 Ω.'],
  ['LED matritsa: {} mA', 'LED matrix: {1} mA', 'Светодиодная матрица: {1} мА'],
  ["Bitta LED ga 50 mA dan ko'p tok o'tmoqda. Qator va ustunlarga rezistor qo'ying.", 'More than 50 mA is going through one LED. Put resistors on the rows and columns.', 'Через один светодиод идёт больше 50 мА. Поставьте резисторы на строки и столбцы.'],
  ['220 Ω rezistor ishlating.', 'Use 220 Ω resistors.', 'Используйте резисторы 220 Ω.'],

  // kod xatolari (car/arduino.js: lint, explainError, Board)
  ['{}-qator:', 'Line {1}:', 'Строка {1}:'],
  ["Ortiqcha yopuvchi qavs '{}' — '{}' {}-qatorda ochilgan edi", "Extra closing bracket '{1}': '{2}' was opened on line {3}", "Лишняя закрывающая скобка '{1}': '{2}' открыта в строке {3}"],
  ["Ortiqcha yopuvchi qavs '{}'", "Extra closing bracket '{1}'", "Лишняя закрывающая скобка '{1}'"],
  ["'{}' qavs ochilgan, lekin yopilmagan", "The bracket '{1}' is opened but not closed", "Скобка '{1}' открыта, но не закрыта"],
  ['Qator oxirida nuqtali vergul (;) yetishmayapti', 'A semicolon (;) is missing at the end of the line', 'В конце строки не хватает точки с запятой (;)'],
  ['void {}() funksiyasi topilmadi', 'The function void {1}() was not found', 'Функция void {1}() не найдена'],
  ["if ichida '=' (yuklash) ishlatilgan. Taqqoslash uchun '==' yozing", "'=' (assignment) is used inside if. Write '==' to compare", "Внутри if стоит '=' (присваивание). Для сравнения пишите '=='"],
  ["'{}' Arduino dasturida ishlatilmaydi.", "'{1}' is not used in Arduino programs.", "'{1}' не используется в программах Arduino."],
  ["'{}' e'lon qilinmagan. O'zgaruvchi yoki funksiya nomini tekshiring (katta-kichik harflar muhim!).", "'{1}' is not declared. Check the variable or function name (upper and lower case matter!).", "'{1}' не объявлено. Проверьте имя переменной или функции (регистр букв важен!)."],
  ["'{}' nomi ikki marta e'lon qilingan yoki Arduino funksiyasi nomi bilan bir xil. Boshqa nom tanlang.", "The name '{1}' is declared twice or matches an Arduino function. Choose another name.", "Имя '{1}' объявлено дважды или совпадает с функцией Arduino. Выберите другое."],
  ["const (o'zgarmas) qiymatni o'zgartirib bo'lmaydi.", 'A const value cannot be changed.', 'Значение const изменить нельзя.'],
  ["'{}' funksiya emas yoki noto'g'ri yozilgan.", "'{1}' is not a function or is misspelled.", "'{1}' — не функция или написано с ошибкой."],
  ["Aniqlanmagan obyektdan '{}' o'qilmoqda.", "'{1}' is being read from an undefined object.", "Чтение '{1}' из неопределённого объекта."],
  ['Sintaksis xatosi: qavslar, nuqtali vergul yoki yozilishni tekshiring. ({})', 'Syntax error: check the brackets, semicolons and spelling. ({1})', 'Синтаксическая ошибка: проверьте скобки, точки с запятой и написание. ({1})'],
  ["Cheksiz sikl: dastur delay() siz juda uzoq aylanib qoldi. Sikl ichiga delay() qo'shing yoki shartni tekshiring.", 'Endless loop: the program ran too long without delay(). Add delay() inside the loop or check its condition.', 'Бесконечный цикл: программа слишком долго работает без delay(). Добавьте delay() в цикл или проверьте условие.'],
  ["Cheksiz sikl: dastur vaqt o'tkazmasdan aylanmoqda.", 'Endless loop: the program keeps looping without any time passing.', 'Бесконечный цикл: программа крутится, а время не идёт.'],
  ["⚠ lcd.init() chaqirilmagan — ekran hech narsa ko'rsatmaydi.", '⚠ lcd.init() was not called, so the screen shows nothing.', '⚠ lcd.init() не вызван, экран ничего не покажет.'],
  ['⚠ DHT: {}-pinga quvvatlangan DHT sensori ulanmagan — NaN qaytadi.', '⚠ DHT: no powered DHT sensor on pin {1}, so NaN is returned.', '⚠ DHT: к выводу {1} не подключён датчик DHT с питанием, вернётся NaN.'],
  ['⚠ {} chaqirilmagan.', '⚠ {1} was not called.', '⚠ {1} не вызван.'],
  ['⚠ pinMode({}) chaqirilmagan — haqiqiy Arduinoda pin kuchsiz ishlaydi.', '⚠ pinMode({1}) was not called; on a real Arduino the pin would be weak.', '⚠ pinMode({1}) не вызван: на настоящей Arduino вывод будет работать слабо.'],
  ['⚠ {}-pin PWM emas (faqat 3, 5, 6, 9, 10, 11). analogWrite() u yerda faqat 0 yoki 1 beradi.', '⚠ Pin {1} has no PWM (only 3, 5, 6, 9, 10, 11 do). analogWrite() gives only 0 or 1 there.', '⚠ Вывод {1} без ШИМ (он есть только на 3, 5, 6, 9, 10, 11). analogWrite() даст там только 0 или 1.'],
  ['⚠ Servo kutubxonasi Timer1 dan foydalanadi: {}-pinda analogWrite() ishlamaydi (faqat 0 yoki 1). Boshqa PWM pin tanlang: 3, 5, 6, 11.', '⚠ The Servo library uses Timer1, so analogWrite() does not work on pin {1} (only 0 or 1). Choose another PWM pin: 3, 5, 6, 11.', '⚠ Библиотека Servo занимает Timer1, поэтому analogWrite() на выводе {1} не работает (только 0 или 1). Выберите другой вывод с ШИМ: 3, 5, 6, 11.'],
  ['⚠ pulseIn({}): bu pinga quvvatlangan HC-SR04 ning ECHO chiqishi ulanmagan — javob kelmadi (0).', '⚠ pulseIn({1}): the ECHO output of a powered HC-SR04 is not connected to this pin, so there was no reply (0).', '⚠ pulseIn({1}): к этому выводу не подключён ECHO датчика HC-SR04 с питанием, ответа нет (0).'],
  ['⚠ HC-SR04: TRIG piniga impuls berilmadi (digitalWrite(trig, HIGH) → 10 mks → LOW) yoki TRIG boshqa pinga ulangan.', '⚠ HC-SR04: no pulse was sent to TRIG (digitalWrite(trig, HIGH) → 10 µs → LOW), or TRIG is on another pin.', '⚠ HC-SR04: на TRIG не подан импульс (digitalWrite(trig, HIGH) → 10 мкс → LOW) или TRIG подключён к другому выводу.'],
  ["⚠ {} pini «osilib» qolgan (hech qayerga aniq ulanmagan) — digitalRead() tasodifiy 0/1 qaytaradi. Pull-down rezistor (10 kΩ → GND) qo'ying yoki pinMode({}, INPUT_PULLUP) ishlating.", '⚠ Pin {1} is floating (not clearly connected to anything), so digitalRead() returns a random 0 or 1. Add a pull-down resistor (10 kΩ → GND) or use pinMode({2}, INPUT_PULLUP).', '⚠ Вывод {1} «висит в воздухе» (ни к чему не подключён), поэтому digitalRead() возвращает случайные 0/1. Поставьте резистор 10 kΩ на GND или используйте pinMode({2}, INPUT_PULLUP).'],
  ["⚠ {} pinida {} V — bu 1.5…3 V oralig'ida: HIGH yoki LOW ekani aniq emas.", '⚠ Pin {1} is at {2} V, between 1.5 and 3 V: it is not clear whether that is HIGH or LOW.', '⚠ На выводе {1} напряжение {2} В, то есть между 1.5 и 3 В: непонятно, HIGH это или LOW.'],
  ['⚠ {} analog pini hech narsaga ulanmagan — analogRead() «shovqin» (tasodifiy qiymatlar) qaytaradi.', '⚠ Analog pin {1} is not connected to anything, so analogRead() returns noise (random values).', '⚠ Аналоговый вход {1} ни к чему не подключён, analogRead() возвращает «шум» (случайные значения).'],
  ['{}() funksiyasi topilmadi', 'The function {1}() was not found', 'Функция {1}() не найдена'],

  // «nega ishlamayapti» izohlari (st.why)
  ['Servo quvvatlanmagan: qizil sim 5V ga, jigarrang sim GND ga ulanishi kerak.', 'The servo has no power: the red wire must go to 5V and the brown one to GND.', 'Сервопривод без питания: красный провод — к 5V, коричневый — к GND.'],
  ['Signal sim Servo.attach() qilingan pinga ulanmagan.', 'The signal wire is not connected to the pin used in Servo.attach().', 'Сигнальный провод не подключён к выводу из Servo.attach().'],
  ["Quvvat yo'q: VCC → 5V, GND → GND.", 'No power: VCC → 5V, GND → GND.', 'Нет питания: VCC → 5V, GND → GND.'],
  ["Quvvat yo'q", 'No power', 'Нет питания'],
  ['SDA va SCL almashib qolgan: SDA → A4, SCL → A5.', 'SDA and SCL are swapped: SDA → A4, SCL → A5.', 'SDA и SCL перепутаны: SDA → A4, SCL → A5.'],
  ['I2C ulanmagan: SDA → A4, SCL → A5.', 'I2C is not connected: SDA → A4, SCL → A5.', 'I2C не подключён: SDA → A4, SCL → A5.'],
  ["Kodda LiquidCrystal_I2C lcd(...) e'lon qilinmagan.", 'LiquidCrystal_I2C lcd(...) is not declared in the code.', 'В коде не объявлен LiquidCrystal_I2C lcd(...).'],
  ['Kodda manzil {}, ekran esa {}. Manzil mos emas — ekran javob bermaydi.', 'The address in the code is {1}, but the screen is {2}. They do not match, so the screen does not respond.', 'В коде адрес {1}, а у экрана {2}. Адреса не совпадают, экран не отвечает.'],
  ['lcd.init() chaqirilmagan.', 'lcd.init() was not called.', 'lcd.init() не вызван.'],
  ["display.begin() yo'q", 'display.begin() is missing', 'нет display.begin()'],
  ['Quvvatlanmagan: 14-pin → 5V, 7-pin → GND.', 'No power: pin 14 → 5V, pin 7 → GND.', 'Нет питания: вывод 14 → 5V, вывод 7 → GND.'],
  ['Quvvatlanmagan (8-pin → 5V, 1-pin → GND)', 'No power (pin 8 → 5V, pin 1 → GND)', 'Нет питания (вывод 8 → 5V, вывод 1 → GND)'],
  ['Quvvatlanmagan: VP → 5V, VM → GND', 'No power: VP → 5V, VM → GND', 'Нет питания: VP → 5V, VM → GND'],
  ['Quvvatlanmagan: VCC → 5V, GND → GND', 'No power: VCC → 5V, GND → GND', 'Нет питания: VCC → 5V, GND → GND'],
  ['I2C aloqa: ✔', 'I2C connection: ✔', 'Связь I2C: ✔'],
  ['Tugma bosilmagan', 'No key pressed', 'Кнопка не нажата'],
];
const exact = new Map(), rules = [], esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const [uz, en, ru] of LIST) {
  if (!uz.includes('{}')) exact.set(uz, { en, ru });
  else rules.push([new RegExp('^' + uz.split('{}').map(esc).join('([\\s\\S]+?)') + '$'), { en, ru }]);
}
export function tx(s) {
  if (LANG === 'uz' || !s) return s;
  const e = exact.get(s); if (e) return e[LANG];
  for (const [re, o] of rules) { const m = re.exec(s); if (m) return o[LANG].replace(/\{(\d)\}/g, (_, i) => m[+i]); }
  return s;
}

// o'lchov qatoridagi so'zlar: uzunrog'i oldin turadi
const WORDS = [
  ['YOQILGAN (COM–NO)', 'ON (COM–NO)', 'ВКЛЮЧЕНО (COM–NO)'], ["o'chiq (COM–NC)", 'off (COM–NC)', 'выключено (COM–NC)'],
  ['kontakt toki:', 'contact current:', 'ток контакта:'], ['LED toki:', 'LED current:', 'Ток LED:'], ['5V tok:', '5V current:', 'Ток 5V:'], ['Tok:', 'Current:', 'Ток:'],
  ['CC (tok chegarasi)', 'CC (current limit)', 'CC (предел тока)'], ["iste'mol ", 'draws ', 'потребление '],
  ['Surgich:', 'Wiper:', 'Движок:'], ['Qarshilik:', 'Resistance:', 'Сопротивление:'], ['Burchak:', 'Angle:', 'Угол:'], ['Holat:', 'State:', 'Состояние:'],
  ['Quvvat:', 'Power:', 'Мощность:'], ['Issiqlik:', 'Heat:', 'Тепло:'], ['Registr:', 'Register:', 'Регистр:'], ['Chiqish:', 'Output:', 'Выход:'], ['Farq:', 'Difference:', 'Разница:'],
  ['A motor:', 'Motor A:', 'Мотор A:'], ['B motor:', 'Motor B:', 'Мотор B:'], ['Qadam:', 'Step:', 'Шаг:'], ['Oldinga:', 'Forward:', 'Прямой:'], ['Teskari:', 'Reverse:', 'Обратный:'],
  ['Signal:', 'Signal:', 'Сигнал:'], ['Bosilgan tugma:', 'Key pressed:', 'Нажата кнопка:'], ['fototranzistor:', 'phototransistor:', 'фототранзистор:'],
  ['OCHIQ', 'ON', 'ОТКРЫТ'], ['yopiq', 'off', 'закрыт'], [' mVt', ' mW', ' mW'], [' Vt', ' W', ' W']
];
export function txLive(h) {
  if (LANG === 'uz' || !h) return h;
  const i = LANG === 'en' ? 1 : 2;
  return h.split(/(<[^>]*>)/).map(x => { if (!x || x[0] === '<') return x; const w = tx(x); if (w !== x) return w; for (const r of WORDS) x = x.replaceAll(r[0], r[i]); return x; }).join('');
}
