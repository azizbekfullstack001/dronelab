// Umumiy lug'at: uz|en|ru. Tarmoq laboratoriyasining lug'ati — js/net/i18n.js da.
// Dinamik (raqamli) matnlar uchun RXS dagi qoidalar ishlatiladi.
export const DATA = `
Laboratoriyalarga o'tish|Go to labs|К лабораториям
Muhandislik|Engineering|Инженерная
Laboratoriya|Laboratory|лаборатория
Dron|Drone|Дрон
Robototexnika|Robotics|Робототехника
Elektronika|Electronics|Электроника
Tarmoqlar|Networks|Сети
Darslar|Lessons|Уроки
Ovozni yoqish|Turn sound on|Включить звук
Ovozni o'chirish|Turn sound off|Выключить звук
Qurilmalar ovozi|Device sounds|Звук устройств
Bo'limlar|Sections|Разделы
Yig'ing.|Assemble.|Соберите.
Ulang.|Connect.|Подключите.
Dasturlang.|Program.|Запрограммируйте.
Sinang.|Test.|Проверьте.
Talabalar uchun virtual ustaxona. Dron, robot, elektron sxema va kompyuter tarmog'ini qismlardan yig'asiz, kodini yozasiz va haqiqiy fizika bilan sinaysiz.|A virtual workshop for students. Build a drone, a robot, an electronic circuit and a computer network from parts, write the code and test it with real physics.|Виртуальная мастерская для студентов. Вы собираете дрон, робота, электронную схему и компьютерную сеть из деталей, пишете код и проверяете его на реальной физике.
Dron laboratoriyasini ochish|Open the drone lab|Открыть лабораторию дронов
Boshqa laboratoriyalar|Other labs|Другие лаборатории
Dron telemetriyasi|Drone telemetry|Телеметрия дрона
Tezlik|Speed|Скорость
Yo'nalish|Heading|Курс
Sichqonchani harakatlantiring: dron ortingizdan uchadi|Move the mouse: the drone follows you|Двигайте мышью: дрон летит за вами
Saralash laboratoriyasidagi robot qo'l kursoringizga cho'ziladi. Uchta servo burchagi teskari kinematika bilan hisoblanadi, nishonga yetganda qisqich yopiladi.|The robot arm in the sorting lab reaches for your cursor. The three servo angles are computed with inverse kinematics, and the gripper closes when it reaches the target.|Роботизированная рука из лаборатории сортировки тянется к курсору. Три угла сервоприводов считаются обратной кинематикой, а при достижении цели захват закрывается.
Asos|Base|Основание
Yelka|Shoulder|Плечо
Tirsak|Elbow|Локоть
Avto laboratoriyasi|Car lab|Лаборатория авто
Arduino robot-avtomobil, L298N, HC-SR04 va to'siqli maydon|Arduino robot car, L298N, HC-SR04 and an obstacle course|Робот-автомобиль на Arduino, L298N, HC-SR04 и полоса препятствий
Saralash laboratoriyasi|Sorting lab|Лаборатория сортировки
Rang sensori va robot qo'l bilan konveyerdan saralash|Sorting on a conveyor with a colour sensor and a robot arm|Сортировка на конвейере с датчиком цвета и роботизированной рукой
Yong'in laboratoriyasi|Fire lab|Лаборатория пожаротушения
Olovni topib suv sepadigan robot, 5 ta ssenariy|A robot that finds and extinguishes fire, 5 scenarios|Робот, который находит и тушит огонь, 5 сценариев
Simni oling va uchini LED oldidagi teshikka olib boring. Zanjir yopilsa LED yonadi: 5 V, 220 Ω rezistor, LED va GND.|Pick up the wire and bring its end to the hole next to the LED. When the circuit closes the LED lights up: 5 V, 220 Ω resistor, LED and GND.|Возьмите провод и поднесите его конец к отверстию у светодиода. Когда цепь замкнётся, светодиод загорится: 5 В, резистор 220 Ω, светодиод и GND.
Zanjir ochiq. LED o'chiq.|The circuit is open. The LED is off.|Цепь разомкнута. Светодиод не горит.
Zanjir yopiq. LED yonib turibdi.|The circuit is closed. The LED is on.|Цепь замкнута. Светодиод горит.
Sxema laboratoriyasi|Circuit lab|Лаборатория схем
Arduino, breadboard va 88 komponent, 31 ta tayyor loyiha|Arduino, breadboard, 88 components and 31 ready-made projects|Arduino, макетная плата, 88 компонентов и 31 готовый проект
VR Laboratoriya|VR Laboratory|VR-лаборатория
Stol oldiga borib sxema va robotni qo'lingiz bilan yig'asiz|Walk up to the bench and assemble the circuit and the robot with your own hands|Подойдите к столу и соберите схему и робота своими руками
RJ45 kabel kursorga ergashadi. Uni noutbukning tarmoq portiga olib boring: ulanganda kabel ichida paketlar yugurishini ko'rasiz. Kabelni laboratoriya nomi ustiga olib borib bosing: u kabelga ilinib, noutbukka ulanadi va butun ekranda ochiladi.|The RJ45 cable follows the cursor. Bring it to the laptop's network port: once connected you will see packets running inside the cable. Move the cable over a lab name and click: it hooks on, plugs into the laptop and opens full screen.|Кабель RJ45 следует за курсором. Поднесите его к сетевому порту ноутбука: после подключения вы увидите бегущие по кабелю пакеты. Наведите кабель на название лаборатории и нажмите: он зацепится, подключится к ноутбуку и откроется на весь экран.
Kabel ulanmagan.|The cable is not connected.|Кабель не подключён.
Kabel ulandi. Paketlar yuryapti.|The cable is connected. Packets are flowing.|Кабель подключён. Пакеты идут.
Tarmoq laboratoriyasi|Network lab|Лаборатория сетей
Router, switch, Cisco IOS, VLAN, DHCP va paketlar simulyatsiyasi|Router, switch, Cisco IOS, VLAN, DHCP and packet simulation|Маршрутизатор, коммутатор, Cisco IOS, VLAN, DHCP и симуляция пакетов
Telefonni yotiq holatda tuting|Turn your phone sideways|Поверните телефон горизонтально
Laboratoriya keng ekranda ishlaydi: menyu, konsol va tugmalar shunda to'liq sig'adi.|The lab needs a wide screen so that menus, the console and buttons fit.|Лаборатории нужен широкий экран: тогда меню, консоль и кнопки помещаются полностью.
Gorizontal ekranga o'tish|Switch to landscape|Перейти в горизонтальный режим
Ekran burilmasa, telefon sozlamalarida avtomatik burilishni yoqing.|If the screen does not turn, enable auto-rotate in your phone settings.|Если экран не поворачивается, включите автоповорот в настройках телефона.
Hozircha vertikal davom etish|Continue in portrait for now|Пока продолжить вертикально
Aqlli uy va shahar|Smart home and city|Умный дом и город
Uyni 0 dan 100% gacha yig'ing va telefondan boshqaring|Build a house from 0 to 100% and control it from a phone|Соберите дом от 0 до 100% и управляйте им с телефона
OXU 3D tarmoq xonasi|OXU 3D network room|3D-сетевой класс ОХУ
Ikki xonada kabel tortish, IP berish va ping|Run cables through two rooms, assign IPs and ping|Прокладка кабелей в двух комнатах, настройка IP и ping
Darslar rejasi|Lesson plan|План занятий
O'qituvchi uchun tavsiya etilgan tartib. Har bir mavzu qaysi laboratoriyada bajarilishi yonida ko'rsatilgan.|A suggested order for teachers. Next to each topic you can see which lab it is done in.|Рекомендуемый порядок для преподавателя. Рядом с каждой темой указано, в какой лаборатории она выполняется.
Kuchlar va tortish|Forces and thrust|Силы и тяга
Dron laboratoriyasi|Drone lab|Лаборатория дронов
Tortish/og'irlik nisbatini 1.5 dan 4 gacha o'zgartirib, parvozdagi farqni kuzating.|Change the thrust-to-weight ratio from 1.5 to 4 and watch how the flight changes.|Меняйте отношение тяги к весу от 1,5 до 4 и наблюдайте разницу в полёте.
Reaktiv moment|Reaction torque|Реактивный момент
Propellerlarni ataylab noto'g'ri qo'ying va dron nima uchun aylanib ketishini tahlil qiling.|Mount the propellers wrongly on purpose and analyse why the drone spins.|Намеренно установите пропеллеры неправильно и проанализируйте, почему дрон начинает вращаться.
Batareya va energiya|Battery and energy|Батарея и энергия
mAh, kuchlanish, tok va parvoz vaqti o'rtasidagi bog'liqlikni hisoblang.|Work out how mAh, voltage, current and flight time are related.|Рассчитайте связь между мА·ч, напряжением, током и временем полёта.
Om qonuni|Ohm's law|Закон Ома
LED|LED|Светодиод
PWM va motorlar|PWM and motors|ШИМ и двигатели
analogWrite() qiymati g'ildirak tezligini L298N orqali qanday o'zgartirishini ko'ring.|See how the analogWrite() value changes the wheel speed through the L298N.|Посмотрите, как значение analogWrite() меняет скорость колеса через L298N.
Sensorlar va algoritm|Sensors and algorithms|Датчики и алгоритм
HC-SR04, pulseIn() va to'siqdan qochish algoritmini yozing.|Write an obstacle-avoidance algorithm using the HC-SR04 and pulseIn().|Напишите алгоритм объезда препятствий на HC-SR04 и pulseIn().
Rang sensori|Colour sensor|Датчик цвета
Xona yorug'ligi o'zgarsa, TCS3200 bilan saralash aniqligi qanday tushishini tekshiring.|Check how the sorting accuracy of the TCS3200 drops when the room light changes.|Проверьте, как падает точность сортировки с TCS3200 при изменении освещения.
Robot qo'l kinematikasi|Robot arm kinematics|Кинематика роботизированной руки
Kosinuslar teoremasi bilan servo burchaklarini hisoblang (IK) va qo'lni kalibrlang.|Compute the servo angles with the law of cosines (IK) and calibrate the arm.|Рассчитайте углы сервоприводов по теореме косинусов (ОК) и откалибруйте руку.
Quvvat manbai|Power supply|Источник питания
Servolarni Arduino 5V dan quvvatlash nima uchun qayta yuklanishga olib kelishini aniqlang.|Find out why powering servos from the Arduino 5V pin causes resets.|Выясните, почему питание сервоприводов от 5 В Arduino вызывает перезагрузки.
Elektr zanjiri|Electric circuit|Электрическая цепь
LED ni rezistorsiz ulang va nima uchun kuyishini multimetr bilan o'lchang.|Connect an LED without a resistor and measure with a multimeter why it burns out.|Подключите светодиод без резистора и измерьте мультиметром, почему он перегорает.
Pull-down va «osilib qolgan» pin|Pull-down and a floating pin|Pull-down и «висящий» вывод
Tugmani 10 kΩ rezistorsiz ulab Serial monitorni kuzating, INPUT_PULLUP bilan solishtiring.|Connect a button without a 10 kΩ resistor, watch the Serial monitor and compare with INPUT_PULLUP.|Подключите кнопку без резистора 10 кΩ, понаблюдайте за монитором порта и сравните с INPUT_PULLUP.
VR laboratoriyada amaliy ish|Hands-on work in the VR lab|Практика в VR-лаборатории
Sxemani stolda qo'l bilan yig'ing va 5V chiqishni multimetr bilan tekshiring.|Assemble the circuit by hand on the bench and check the 5V output with a multimeter.|Соберите схему на столе вручную и проверьте выход 5 В мультиметром.
Ikki kompyuterni ulash va ping|Connecting two computers and ping|Соединение двух компьютеров и ping
OXU 3D xona|OXU 3D room|3D-класс ОХУ
Kesishgan kabel bilan ikki kompyuterni ulang, IP bering va ping yuboring.|Connect two computers with a crossover cable, assign IPs and send a ping.|Соедините два компьютера кроссовым кабелем, задайте IP и отправьте ping.
VLAN va trunk|VLAN and trunk|VLAN и trunk
ADMIN va TALABA VLAN larini yarating: bir VLAN ichida ping o'tadi, VLAN lar orasida o'tmaydi.|Create ADMIN and STUDENT VLANs: ping works inside one VLAN but not between VLANs.|Создайте VLAN ADMIN и STUDENT: ping проходит внутри одного VLAN и не проходит между VLAN.
Muhandislik laboratoriyasi|Engineering laboratory|Инженерная лаборатория
Muhandislik laboratoriyasi — yig'ing, ulang, dasturlang, sinang|Engineering laboratory — assemble, connect, program, test|Инженерная лаборатория — соберите, подключите, запрограммируйте, проверьте
Ishlab chiqaruvchi:|Developer:|Разработчик:
3D inson modeli:|3D human model:|3D-модель человека:
Til|Language|Язык
O'zbekcha|Uzbek|Узбекский
Tungi rejim|Night mode|Ночной режим
Kunduzgi rejim|Day mode|Дневной режим
Kirish|Sign in|Войти
Chiqish|Sign out|Выйти
Qish bezagini o'chirish|Turn off winter decorations|Выключить зимнее оформление
Qish bezagini yoqish|Turn on winter decorations|Включить зимнее оформление
`;
export const RXS = [];
