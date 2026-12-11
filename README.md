# Muhandislik Lab — Dron, Avto, Saralash, Sxema va Yong'in Lab

Talabalar uchun brauzerda ishlaydigan virtual o'quv laboratoriyasi (o'zbek tilida, ovoz effektlari bilan). Internet shart emas: barcha fayllar, jumladan three.js, lokal.

## Ishga tushirish

1. `start.bat` faylini ikki marta bosing (Python yoki Node.js o'rnatilgan bo'lishi kerak).
2. Brauzer o'zi ochiladi: http://localhost:8080

Yoki terminalda: `python serve.py 8080`

> `index.html` ni to'g'ridan-to'g'ri (file://) ochmang: 3D modellar yuklanmaydi.

## 🚁 Dron Lab (`drone.html`)

| Bo'lim | Nima qilinadi |
|---|---|
| **01 Yig'ish** | 5" kvadrokopter: rama → motorlar → FC/ESC, kamera, antenna → kavsharlash (uchqun va ovoz bilan) → propellerlar (CW/CCW ni talaba o'zi tanlaydi) → batareya → motor sinovi. Har qadamda tushuntirish va savol bor. |
| **02 Loyiha lab** | Rotorlar soni, rama, motor (KV), propeller, batareya (S, mAh), yuk. Og'irlik, tortish kuchi, T/W, muallaq gaz, parvoz vaqti, maksimal tezlik va tok hisoblanadi, formulalari ham ko'rsatiladi. Xato tanlovlar haqida ogohlantiradi. |
| **03 Parvoz** | Real fizika: Nyuton qonunlari, reaktiv moment, PID stabilizatsiya, batareya kuchlanishining pasayishi. Joy: **Mashg'ulot maydoni**. Rejimlar: ALT / ANGLE / ACRO. Darvozalar va H maydonchaga qo'nish missiyasi. FPV kamera, telemetriya grafigi, gamepad. |

Yig'ishda propellerlar noto'g'ri qo'yilsa, Parvozda "shu propellerlar bilan uchish" tajribasini yoqib, dron nima uchun aylanib ketishini ko'rish mumkin.

**Boshqaruv:** `Space` motorlarni yoqish · `W/S` ko'tarilish/gaz · `A/D` burilish · `↑↓←→` og'ish · `C` kamera · `M` rejim · `R` qayta boshlash

## 🚗 Avto Lab (`car.html`)

| Bo'lim | Nima qilinadi |
|---|---|
| **01–04 Qismlar, Motorlar, Paluba, Quvvat** | Arduino robot-avtomobilni 3D da yig'ish (TT motorlar, L298N, Arduino UNO, HC-SR04, SG90 servo, buzzer, LED, 2×18650). |
| **05 Ulash** | Pinlarni bosib sim tortiladi. Tekshiruvlar: PWM pinlar, D0/D1 to'qnashuvi, LED rezistori (Om qonuni bo'yicha "xavfsizlik rejimi"). |
| **06 Kod** | Haqiqiy Arduino C++ kodi: `pinMode`, `digitalWrite`, `analogWrite`, `delay`, `millis`, `pulseIn`, `tone`, `Servo`, `Serial`, funksiyalar, massivlar. Sintaksis xatolari o'zbekcha qator raqami bilan ko'rsatiladi. 5 ta namunaviy dastur bor. |
| **07 Haydash** | Kod simulyatsiyada bajariladi: motorlar, ultratovush sensori, servo, LED, buzzer ovozi. Serial monitor, pinlar holati, maydon muharriri (to'siqlarni sudrash), qo'lda boshqarish (WASD). |

Robot simlar orqali qanday ulangan bo'lsa, xuddi shunday ishlaydi: kodda boshqa pin yozilsa, motor aylanmaydi. Bu ham o'rganishning bir qismi.

## 🦾 Saralash Lab (`sort.html`)

Konveyer lentasida har xil shakldagi (kub, silindr, shar, piramida, prizma) va rangdagi (qizil, yashil, ko'k, sariq, oq) buyumlar keladi. Robot qo'l ularni rang bo'yicha 4 ta qutiga ajratadi. Qaysi qutiga qaysi rangdan nechta tushgani ekranda statistika sifatida ko'rsatiladi.

| Bo'lim | Nima qilinadi |
|---|---|
| **01 Konveyer** | Rama → roliklar → lenta → reduktorli DC motor → MOSFET moduli → chiqindi qutisi. |
| **02 Robot qo'l** | Asos (MG996R) → aylanma disk → yelka → tirsak → qisqich (SG90). Qismlar faqat to'g'ri tartibda o'rnatiladi. |
| **03 Sensorlar** | IR to'siq sensori, TCS3200 rang sensori, Arduino UNO, LCD 1602 (I2C), buzzer, 5 V 3 A blok, 4 ta rangli quti. |
| **04 Ulash** | Har bir signal uchun pin tanlanadi. Tekshiruvlar: bir pinda ikki signal, PWM, Servo/Timer1 (9–10-pinlar), A4/A5 (I2C), D0/D1. Servolar quvvati va umumiy GND ham tekshiriladi. |
| **05 Kalibrlash** | Slayderlar bilan servo burchaklari topiladi va olish nuqtasi, tashish holati hamda har bir quti burchagi saqlanadi. «IK bilan hisoblash» burchaklarni kosinuslar teoremasi bilan hisoblaydi. |
| **06 Kod (0 dan)** | 8 qadam: bo'sh dastur → konveyer (PWM) → IR sensor → R/G/B o'lchash → rangni aniqlash → Servo → olib-joylash → statistika (LCD, buzzer). Har qadamda yangi qatorlar animatsiya bilan yoziladi va yashil rangda belgilanadi. Har qadamni robotda darhol sinash mumkin. |
| **07 Ishga tushirish** | Kod emulyatorda bajariladi. Statistika: saralangan, to'g'ri, xato, aniqlik %, unumdorlik (dona/min), o'tkazilganlar, yerga tushganlar, rang × shakl jadvali. LCD ekran va Serial monitor ham bor. Buyumlarning ranglari, shakllari va oralig'i hamda xona yorug'ligi sozlanadi. |

**O'rganiladigan xatolar:**
- Xona yorug'ligi pasaysa, rang sensori qiymatlari o'zgaradi va robot buyumlarni noto'g'ri qutilarga qo'ya boshlaydi.
- Servolar Arduino 5V dan quvvatlansa, Arduino qayta-qayta yuklanadi.
- GND umumiy bo'lmasa, servolar titraydi.

## ⚡ Sxema Lab (`circuit.html`)

Tinkercad ga o'xshash elektron sxemalar simulyatori. Komponentlar chap paneldan sudrab tashlanadi, oyoqlari breadboard teshigiga tushsa avtomatik ulanadi (yashil ramka). Simlar pindan pinga tortiladi.

- **37 ta komponent:** Arduino UNO, breadboard, rezistor, LED, RGB LED, tugma, kalit, potensiometr, fotorezistor, buzzer, DC motor, diod, MOSFET, servo, HC-SR04, LCD 16×2 (I2C), TMP36, PIR, olov sensori, rele, 7 segmentli indikator, 9V va 4×AA batareya, multimetr, elektrolitik kondensator, NPN tranzistor, joystik, tuproq namligi, gaz (MQ-2) va ovoz sensorlari, svetofor moduli, cho'g'lanma lampa, ventilyator, qiyshayish va gerkon sensorlari, IR to'siq sensori, CR2032.
- **3D modellar:** har bir komponent three.js da haqiqiy 3D model sifatida qurilgan (`models3d.js`). Sxemadagi rasmlar shu modellardan render qilinadi (`sprites.js`) — Tinkercad dagi kabi hajmli ko'rinadi.
- **Qo'l bilan boshqarish:** simulyatsiya paytida joystik dastasini sichqoncha bilan ushlab qimirlatiladi (qo'yib yuborilsa markazga qaytadi), potensiometr dastasi aylantiriladi, sensorlar (yorug'lik, harorat, olov, gaz, ovoz, namlik, masofa) ustida yuqoriga-pastga sudrab qiymati o'zgartiriladi.
- **3D ko'rinish:** «2D sxema / 3D» tugmasi sxemani kesish gilamchasi ustida 3D da quradi. Tepadan, oldidan, yondan va pastdan ko'rish, avtomatik aylanish. Simulyatsiya paytida LEDlar nur sochadi, servo, motor va ventilyator aylanadi, LCD yozuvi yangilanadi.
- **Haqiqiy elektr hisobi:** tugun potensiallari usuli (MNA). Diodlar va LEDlar bo'lakli-chiziqli model bilan, PWM esa har kadrdagi 6 ta kichik qadamda hisoblanadi. Pin ustiga sichqonchani olib borsangiz, kuchlanishni ko'rasiz.
- **Xatolarni ushlaydi:** rezistorsiz LED kuyadi (tutun chiqadi), pin 40 mA dan ortiq tok bersa yoki qisqa tutashuv bo'lsa, «Xavfsizlik rejimi» oynasi Om qonuni bo'yicha tushuntiradi. «Osilib qolgan» pin tasodifiy 0/1 qaytaradi.
- **Kod:** Arduino C++ (Avto Labdagi emulyator), Serial monitor. Simulyatsiya paytida tugmani bosish, potensiometrni burash, sensor qiymatlarini slayder bilan o'zgartirish mumkin.
- **30 ta tayyor loyiha:** Blink, svetofor, tugma, potensiometr, tungi chiroq, servo, masofa o'lchagich (LCD), harorat, motor + MOSFET, yong'in signalizatsiyasi, 7 segmentli sanagich, rezistorsiz LED (xato), RGB LED, PWM «nafas», yuguruvchi chiroqlar, eshik qo'ng'irog'i, joystik + servo, gul suvlash eslatgichi, gaz signalizatsiyasi, qarsak kaliti, harakat chirog'i (rele + lampa), quyosh kuzatuvchi, avtomatik ventilyator, piyoda svetofori, RC zaryadlanish, tranzistor kalit, qiyshayish signali, eshik sensori, to'siq hisoblagichi, Om qonuni (multimetr), bo'sh loyiha.
- **Boshqaruv:** `R` burish · `Del` o'chirish · `Ctrl+Z / Ctrl+Y` bekor qilish / qaytarish · `Ctrl+D` nusxa · `F` hammasini ko'rsatish · `F5` simulyatsiya · sichqoncha g'ildiragi — kattalashtirish. Loyiha avtomatik saqlanadi, 💾 / 📂 bilan faylga yoziladi va fayldan ochiladi.

## 🧯 Yong'in Lab (`fire.html`)

Xona ichida qayerda olov bo'lsa, uni topib, suv sepib o'chiradigan robot.

| Bo'lim | Nima qilinadi |
|---|---|
| **01 Shassi** | Rama → 4 ta TT motor → g'ildiraklar → L298N → 2×18650 batareya → ustki qavat. |
| **02 Suv tizimi** | 500 ml idish → 5 V nasos → rele → soplo servosi → soplo → shlang. |
| **03 Sensorlar** | Arduino UNO, 3 ta olov sensori (±40°), HC-SR04, buzzer va LED, quvvat kaliti. |
| **04 Ulash** | 15 ta signal uchun pin tanlanadi. Tekshiruvlar: olov sensori faqat analog pinda, ENA/ENB PWM va Timer1, D0/D1, nasos quvvati (rele / MOSFET / pin), umumiy GND. |
| **05 Kod (0 dan)** | 8 qadam: pinlar → motorlar → olov sensorlari → olovga burilish → yaqinlashish → nasos → servo bilan purkash, qidirish va to'siqlar → statistika. Har qadamda yangi qatorlar animatsiya bilan yoziladi. |
| **06 Xonada sinov** | 4 × 3 m xona, mebel va xonalar orasida devor. Ssenariylar: 1 ta olov, 3 ta olov, ikki xona, tasodifiy, quyosh nuri tuzog'i. Polni bosib o'zingiz olov qo'yasiz. |

**Ekrandagi statistika:** o'chirilgan olovlar soni, vaqt, suv sarfi (ml), aniqlik (olovga tekkan suv %), to'qnashuvlar, qizib ketish, yurgan yo'l. Har bir olov uchun qachon topilgani va qachon o'chgani. Oxirida 1–3 yulduzli baho beriladi.

**Fizika:** differensial harakat (PWM o'lik zonasi bilan), olov sensori modeli (masofa, burchak va mebel to'sishi hisobga olinadi), suv oqimi ballistikasi, olovning asta-sekin kuchayishi, idishdagi suvning tugashi.

## 🥽 VR Laboratoriya (`vrlab.html`)

Virtual fizika xonasi: shisha eshikli shkaflar, doska, onlayn ekran, laboratoriya stollari, ossillograf va Nyuton beshigi. Markazda — **elektronika ish stoli**: havorang usti, 3 ta tortmali tumba, yuqori javon (karnaylar, ossillograf, quvvat bloklari, asboblar qutisi), stolda mikroskop, kavsharlash stansiyasi, kattalashtiruvchi lampa, monitor (Arduino IDE), klaviatura, multimetr, laboratoriya quvvat bloki, qo'l asboblari.

- **Talaba** — `models/student/model.glb` (skanerlangan haqiqiy model). Modelda skelet yo'q edi, shuning uchun sahifa yuklanganda unga 17 ta suyakli skelet avtomatik quriladi va har bir nuqtaga suyak «vazni» hisoblanadi (`student.js`). Shundan keyin talaba:
  - xonaga kirib, ish stoliga **yuradi** (son, tizza, oyoq panjasi, qo'l tebranishi);
  - stolga **egiladi**, kerak bo'lsa stol bo'ylab **yon qadam** tashlaydi;
  - qismni tovoqchadan **qo'li bilan oladi** va breadboardga qo'yadi (ikki bo'g'imli IK, bosh qo'lni kuzatadi);
  - simlarni tortadi, klaviaturada kodni yozib yuklaydi;
  - sxema ishlaganda **komponentlarni ishlatadi**: joystikni aylantiradi, potensiometrni buraydi, tugmani bosadi, fotorezistorni qo'li bilan to'sadi.
- **🎮 O'zim (birinchi shaxs):** W A S D — yurish, sichqoncha — qarash, LMB/E — qo'l bilan olish, qo'yish, bosish. Qismni tovoqchadan olib breadboardga qo'yasiz (sariq halqa — joyi, yashil — to'g'ri), simlarni ulaysiz, klaviatura oldida istalgan tugmalarni bosib kodni yozasiz, Enter — Arduinoga yuklash. Keyin joystikni ushlab qimirlatasiz, potensiometrni burab, tugmani bosib, sensorlar qiymatini qo'lingiz bilan o'zgartirasiz. Stoldagi asboblar ham ishlaydi: kavsharlash stansiyasi (350 °C gacha qiziydi), lampa, ventilyator, quvvat bloki, ossillograf, multimetr, mikroskop yoritgichi.
- **Qo'llar:** `models/hands/*.glb` — WebXR Input Profiles «generic-hand» (MIT), 25 bo'g'imli skinli model; barmoqlar haqiqiy suyaklar orqali bukiladi (ushlash, chimdish, ko'rsatish, yozish). VR ko'zoynakda kontroller tetigi bilan ushlanadi.
- **Onlayn ekran** qadamlar, simulyatsiya holati va Serial chiqishini ko'rsatadi; monitorda loyiha kodi ochiq.
- **Kameralar:** yelka ortidan, stol, talaba ko'zi bilan, xona. **«VR ga kirish»** — WebXR qo'llab-quvvatlanadigan ko'zoynaklarda (masalan, Meta Quest brauzeri).
- Model 26 MB: birinchi ochilishda bir necha soniya yuklanadi (jarayon ko'rsatiladi). GLB tashqi kutubxonasiz o'qiladi (`glb.js`).

## Dizayn

Kunduzgi (yorug') mavzu: ustaxona materiallari asosida — chizmachilik qog'ozi foni, kesish gilamchasi yashili, izolenta sarig'i (urg'u), PCB firuzasi. Tokenlar va harakat Ant Design tizimiga mos: radius 6/8/14 px, uch darajali soyalar, `ease-out-circ` va 0.1/0.2/0.3 s davomiyliklar. Sarlavhalar — Bahnschrift (Windows DIN shrifti), matn — Segoe UI. Kod muharriri va Serial monitor ko'z charchamasligi uchun qorong'i qoladi. `prefers-reduced-motion` yoqilsa, animatsiyalar o'chadi.

Sxema Lab komponentlari (`js/circuit/art.js`) haqiqiy ko'rinishda chizilgan: Arduino UNO R3 (USB-B, DC uyasi, ATmega328P, kristall, kondensatorlar, ICSP, ipak bosma yozuvlar), metall oyoqlar, rezistor halqalari, LED gumbazi va h.k. 3D sahnalarda o'ng tomonda suzuvchi boshqaruv tayoqchasi bor: yaqinlashtirish, uzoqlashtirish, boshlang'ich ko'rinish, avto-aylanish.

## Tuzilishi

```
index.html, drone.html, car.html, sort.html, circuit.html, fire.html, vrlab.html
css/style.css (umumiy mavzu), circuit.css, fire.css
js/common/   audio.js (ovoz effektlari), scene3d.js, ui.js, vpill.js (3D boshqaruv tayoqchasi)
js/drone/    parts.js, catalog.js, physics.js, build.js, design.js, envs.js, fly.js
js/car/      model.js, assembly.js, wiring.js, arduino.js (emulyator), examples.js, code.js, drive.js
js/sort/     geom.js (kinematika, sensor modeli), model.js, sim.js, assembly.js, wiring.js, calib.js, lessons.js, code.js, run.js
js/vrlab/    room.js (xona), bench.js (ish stoli), student.js (avto-skelet, yurish, IK), glb.js (GLB + skin yuklovchi), hands.js (birinchi shaxs qo'llari), main.js
models/student/model.glb — talaba modeli
js/circuit/  models3d.js (3D modellar), sprites.js (3D → rasm), engine.js (MNA hisoblagich), parts.js + parts_extra.js (37 ta komponent), art.js (realistik SVG), view3d.js (3D ko'rinish), examples2.js, sim.js, editor.js, examples.js, main.js
js/fire/     geom.js (xona, olov sensori), model.js, assembly.js, wiring.js, lessons.js, code.js, sim.js, run.js, main.js
vendor/three three.js r170 (MIT)
```

## 📦 3D komponent modellari

`models/parts/*.glb` — KiCad rasmiy 3D kutubxonasidan (github.com/KiCad/kicad-packages3D, CC-BY-SA 4.0) olingan haqiqiy o'lchamli modellar: 5 mm LED, RGB LED, elektrolit kondensator, TO-92 (2N2222, TMP36), TO-220 (MOSFET), DO-41 diod, Arduino pin-uyalari. VRML dan GLB ga `tools/wrl2glb.py` skripti bilan o'girilgan (1 px = 0.254 mm). Model yuklanmasa, avvalgi protsedural model ko'rinadi.

## 🌐 Tarmoq Lab (`network.html`)

Kompyuter tarmoqlari fani uchun Cisco Packet Tracer uslubidagi virtual laboratoriya.

- **Interfeys (Packet Tracer uslubida):** File/Edit/Options/View/Tools/Extensions/Help menyulari, asboblar paneli (Select, Inspect, Delete, Note, Rectangle, Ellipse, Simple PDU, zoom), Logical/Physical paneli, pastda Time + Power Cycle + Fast Forward, Realtime/Simulation, ikki qatorli qurilma paneli (Network Devices → Routers/Switches/Hubs/Wireless/Security/WAN, End Devices, Components, Connections).
- **Qurilmalar (ishlaydigan):** routerlar 4331, 4321, 1941, 2901, 2911, PT-Router, 1841, 2620XM, 2621XM, 2811; kommutatorlar 2960, PT-Switch, 3560, 3650, 2950-24, 2950T; PT-Hub, PT-Repeater; PC, Laptop, Server, Printer — har biri o'z port ro'yxati bilan. Qolganlari panelda ko'rinadi, lekin hali ishlamaydi (xira). Ro'yxat: `js/net/catalog.js`.
- **Qurilma oynasi (PT kabi):** Physical (modullar ro'yxati, Zoom In/Original Size/Zoom Out), Config (GLOBAL: Settings — NVRAM Erase/Save, Startup/Running Config Load/Export/Merge; Algorithm Settings; ROUTING: Static, RIP; SWITCHING: VLAN Database; INTERFACE), CLI (IOS yuklanish matni, «initial configuration dialog», Copy/Paste, bir necha qatorli joylash), Desktop (PT plitkalari, Text Editor), Programming, Services, Attributes.
- **Physical ko'rinish:** Intercity → Home City → Corporate Office (kompyuterlar va kabellar) → Main Wiring Closet (3D rack). Link chiroqlari: yashil uchburchak / to'q sariq doira / qizil pastga uchburchak. Simulation rejimida PLAY CONTROLS va Event List, PDU panelida Scenario.
- **Barcha qurilmalar ishlaydi:** routerlar (jumladan 819/829/CGR1240, PT-Empty — modullar bilan), switchlar (IE 2000, PT-Empty), hub/repeater/bridge/coax splitter, AP (SSID, WPA2-PSK), uy routerlari (WRT300N, Home Router, Home Gateway — DHCP, NAT, Wi-Fi, Internet DHCP/Static), ASA 5505/5506-X (nameif, security-level, stateful firewall, dhcpd, route, access-group), Cloud-PT, DSL/Cable modem, IP telefon 7960 va VoIP (CME bilan qo'ng'iroq), planshet/smartfon/simsiz qurilmalar, Sniffer (kadrlarni ushlash), SBC. Faqat dasturlanadigan MCU/Thing va WLC kontrollerlari hali yo'q.
- **Kabellar:** mis (straight/cross), fiber, serial DCE/DTE (clock rate), coax, phone, konsol, simsiz (avtomatik SSID bo'yicha). Modullar: HWIC-2T, WIC-2T, NIM-2T, HWIC-1GE-SFP, PT-ROUTER-NM-*, WMP300N/WPC300N va boshqalar (qurilma o'chirilib o'rnatiladi). Quvvat tugmasi, IP telefon uchun PoE (3560/3650 PS) yoki adapter.
- **IOS qo'shimchalari:** NAT (overload, static, show ip nat translations), standart va kengaytirilgan ACL (ip access-group), telephony-service / ephone-dn / option 150 / switchport voice vlan, ip address dhcp, clock rate. Server: HTTP, DHCP, DNS, EMAIL. PC: PC Wireless, Email, Cisco IP Communicator, Text Editor, Traffic Generator.
- **Ikonkalar:** `js/net/icons.js` — barcha qurilma ikonkalari kod bilan chiziladi (vektor, yagona uslub): router — silindr va 4 strelka, switch — quti va strelkalar, multilayer switch, hub, AP, firewall, bulut, modem, PC, noutbuk, server, printer, telefon va boshqalar. Har bir modelning ikonka turi `catalog.js` dagi `ICO` jadvalida.
- **Kabellar:** to'g'ri (straight-through), kesishgan (crossover), konsol va «avto». Noto'g'ri kabel tanlansa port chiroqlari qizil bo'ladi. Kommutator portlari ulanganda avval sariq (STP), keyin yashil.
- **Qurilma oynalari:** Fizik (old panel, port chiroqlari), Konfiguratsiya (GUI + ekvivalent IOS buyruqlari), CLI (Cisco IOS), Desktop (IP Configuration, Command Prompt, Web Browser, Terminal — konsol kabeli orqali), Server — Xizmatlar (HTTP, DHCP, DNS).
- **Cisco IOS CLI:** user/privileged/config/interface/subinterface/vlan/dhcp/line rejimlari, qisqartmalar (`conf t`, `int g0/0`, `sh ip int br`), `?` yordami, Tab, tarix, `do`, `interface range`, `ip address`, `no shutdown`, `vlan`, `switchport mode access|trunk`, `encapsulation dot1Q`, `ip route`, `ip dhcp pool`, `ip dhcp excluded-address`, `enable secret`, `banner motd`, `copy running-config startup-config`, `reload`, `show running-config / ip interface brief / ip route / vlan brief / mac address-table / interfaces trunk / arp / ip dhcp binding / cdp neighbors / version`, `ping`, `traceroute`.
- **Marshrutlash:** statik (next-hop yoki chiqish interfeysi bilan), **OSPF** (`router ospf`, `network … area`, `passive-interface`, `default-information originate`, `show ip ospf neighbor`), **RIP** (`router rip`, `version 2`, `no auto-summary`), `show ip protocols`, proxy-ARP.
- **Multilayer switch (3560, 3650):** `ip routing`, SVI (`interface vlan`) orqali VLANlararo marshrutlash, `no switchport` (routed port), `switchport trunk encapsulation dot1q` (3560 da trunkdan oldin shart), switchda DHCP pool, `ip helper-address` (DHCP relay).
- **Tahrirlash:** Shift + sudrash — ramka bilan belgilash, Ctrl/Shift + bosish, Ctrl+C / Ctrl+X / Ctrl+V / Ctrl+D / Ctrl+A / Del, o'ng tugma menyusi; qurilmalar konfiguratsiyasi va ular orasidagi kabellar bilan nusxalanadi. Avto kabel bo'sh Ethernet portlarni o'zi tanlaydi.
- **Simulyator:** Ethernet (MAC o'rganish), VLAN 802.1Q va trunk, ARP, IPv4 marshrutlash (ulangan + statik, router-on-a-stick), ICMP (ping, tracert, TTL, unreachable), DHCP (DISCOVER/OFFER/REQUEST/ACK), DNS, HTTP.
- **Simulyatsiya rejimi:** paketlar kabel bo'ylab konvert bo'lib yuradi; ▶ avto-ijro, ⏭ bitta qadam, tezlik, protokol filtrlari, hodisalar ro'yxati, paket tafsilotlari (OSI qatlamlari bo'yicha).
- **Fizik xona (3D):** «🏢 Fizik xona» tugmasi — 42U rack (patch-panel, switch, router, server, UPS), rack atrofidagi stollarda kompyuterlar; kabellar haqiqiy portlarga ulangan (ko'k — to'g'ri, to'q sariq — kesishgan, havorang — konsol), switch portlari patch-panel orqali. Port chiroqlari simulyator bilan bir xil. 3D'da portni bosib kabel ulash, qurilmani bosib oynasini ochish mumkin.
- **Kabel tayyorlash:** «🔧 Kabel tayyorlash» — 8 ta simni RJ45 ga T568A/T568B tartibida terish, krimper bilan siqish va kabel testerida tekshirish (to'g'ri / kesishgan / nosoz).
- **Laboratoriya ishlari (9 ta, avtomatik tekshiruv bilan):** LAN, router bilan ikki tarmoq, VLAN, VLANlararo marshrutlash, DHCP, statik marshrutlash, konsol orqali sozlash, kabel tayyorlash va fizik ulash, DNS va Web-server.
- **IoT — Smart Home, Smart City, Industrial, Power Grid (40 ta qurilma):** lampa, ventilyator, eshik, deraza, garaj, konditsioner, tutun/harakat/harorat sensorlari, sirena, kamera, ko'cha chirog'i, svetofor, parkovka sensori, nasos, klapan, konveyer, robot qo'l, quyosh paneli, shamol turbinasi, batareya va boshqalar. Har birining GUI bo'limi (holatni boshqarish), Config → IoT Server (None / Home Gateway / Remote Server), Alt+bosish — holatni almashtirish yoki sensor hodisasini taqlid qilish. Home Gateway (192.168.25.1, admin/admin) va Server → Services → IoT ro'yxatdan o'tkazadi; PC → Desktop → **IoT Monitor**: qurilmalarni masofadan boshqarish va shartlar (Agar … bo'lsa → …). Ikonkalar holatga qarab o'zgaradi (`js/net/iot.js`, `js/net/iconsiot.js`).
- **Physical tasvirlar:** har bir qurilma turi uchun real ko'rinishdagi orqa/old panel (router — blok pitaniya, EHWIC/NIM slotlari, portlar; switch; server; PC; noutbuk; IP telefon; ASA; uy routeri; AP; modem; IoT) — portlar haqiqiy holat chirog'i bilan, quvvat tugmasini rasmning o'zida bosish mumkin (`js/net/devart.js`).
- **Quvvat:** istalgan qurilma (server ham) yoqiladi/o'chiriladi; o'chiq qurilma ish maydonida xira ko'rinadi.
- **Til:** yuqori o'ng burchakdagi tanlagich yoki Options → Til: O'zbekcha / English / Русский (`js/net/i18n.js`). Menyu, asboblar, qurilma oynalari, Desktop ilovalari, IoT tarjima qilinadi; laboratoriya topshiriqlari matni va Cisco IOS chiqishi o'zgarmaydi.
- **PDU ro'yxati** pastki paneldagi «PDU List» tugmasi bilan ochiladi va ✕ bilan yopiladi.
- Kod: `js/net/engine.js` (simulyator), `js/net/ios.js` (CLI), `js/net/main.js` (interfeys), `js/net/labs.js` (laboratoriya ishlari), `js/net/physical.js` (3D fizik xona), `js/net/crimp.js` (kabel siqish), `css/net.css`.

## 🏫 OXU 3D tarmoq xonasi (`classroom.html`)

Osiyo Xalqaro Universiteti muhitidagi ikki xona (devorlarda OXU logosi — `img/oxu-logo.webp`, universitet nomi, xona lavhalari).

- **214 — Kompyuter tarmoqlari laboratoriyasi:** 4 ta talaba kompyuteri (PC1–PC4) va o'qituvchi kompyuteri (`models/komputer_desktop.glb`), devordagi rack — router R1 (2811), kommutator SW1 (2960), Hub1; kabel qutisi (to'g'ri, kesishgan, konsol), doska, derazalar.
- **215 — Server xonasi:** 42U shkaf — R2 (1841), SW2 (2960), Server0, patch-panel, UPS; SW2 ↔ R2 patch-kabeli tayyor.
- **Talaba (inson modeli `models/student/avatar.glb`):** WASD bilan yuradi (Shift — tez), sichqoncha — kamera, V — 1-shaxs/3-shaxs, obyektni bosish — o'zi yurib boradi.
- **Kabel:** qutidan oladi (E), qurilma portiga ulaydi, kabel polda sudralib eshiklar orqali boshqa xonaga olib boriladi, ikkinchi portga ulanadi. Noto'g'ri kabel turi — port chirog'i qizil. Rack qurilmalarining old paneli Physical tasviridan, chiroqlar jonli.
- **Kompyuterda ishlash:** ekran monitordan to'liq ekranga ochiladi. Command Prompt (`ipconfig`, `netsh interface ip set address "Ethernet" static …`, `ping`, `tracert`, `arp -a`), PuTTY (COM1) — konsol kabeli orqali Cisco IOS. «Namuna buyruqlar» bosilsa, klaviaturada yozilgandek (tovush bilan) terib chiqiladi. Monitorlarda terminal tasviri jonli ko'rinadi.
- **Topshiriq (9 band, avtomatik tekshiruv):** PC1 ↔ Server0 kesishgan kabel, IP manzillar, ping, konsol kabeli, R1 FastEthernet0/0 sozlash, qo'shimcha — SW1 orqali PC2–PC4.
- Holat `localStorage` dagi `netlab.oxu` kalitida saqlanadi («Qayta boshlash» — tozalash). Kod: `js/oxu/` (world, pcmodel, devices, term, main).

## 🛠 Ta'mirlash ish joyi (VR laboratoriya)

Xonaning o'ng-orqa burchagida: ko'k perforatsiyali devor, LED chiroq, to'q sariq tortmalar, ko'k taburet, ESD gilamcha. Stolga qarab LMB bosilsa — yuqoridan ko'rinishga o'tiladi va sichqoncha kursori bilan ishlanadi.

- **Asboblar** (1–4): ✋ qo'l, 📟 multimetr (Ω va →|· diod/uzluksizlik rejimi, `M`), 🪛 otvertka, 🔥 kavsharlagich. G'ildirak — yaqinlashtirish, o'ng tugma — surish, `Space` — markazga, `Esc` — chiqish.
- **Buyurtmalar**: RFID-RC522 kirish qurilmasi, ESP-01 (aqlli rozetka), Arduino UNO, USB fleshka, Arduino Pro Mini. Har safar bitta detal tasodifiy nosoz (uzilgan rezistor/induktivlik/saqlagich, qisqa tutashgan kondensator, qiymati siljigan rezistor, kuygan LED).
- **Ish tartibi**: vintlarni burab olish (qizil lotokka tushadi) → qopqoq ochiladi → platani chiqarish → shchuplarni detalga tekkizish (yorliqda: «Rezistor 0603 · R1 (103) — 9,50 kΩ – 10,50 kΩ», multimetr ekranida o'lchangan qiymat) → nosoz detalni kavsharlab olish → zaxiradan to'g'ri qiymatlisini tanlab kavsharlash → platani qaytarib, vintlarni burash → quvvat berib sinash → topshirish (💰). Soz detalni behuda olish va noto'g'ri sinov — jarima.
- Tayyor modellar (Sketchfab, `models/`): Fluke multimetr va shchuplar, kavsharlash stansiyasi (payalnik kabeldan ajratib olinadi), otvertka, RFID-RC522, ESP-01 + USB dasturlagich. Teksturadagi detallar ustiga o'lchash zonalari qo'yilgan; detal olinganda uning rasmi yopiladi. UNO, USB fleshka, Pro Mini va korpus — kodda yasalgan.
- Kod: `js/vrlab/workshop.js`, modellarni moslash: `js/vrlab/wsmodels.js`.

## 🧩 Sketchfab modellari (models/*.glb)

Sxema Lab va VR labda protsedural model o'rniga, uning o'lchamiga moslab qo'yiladi (`js/circuit/models3d.js` → `EXT`): Arduino UNO, servo SG90 (aylanuvchi qanotcha saqlangan), HC-SR04, rele, PIR; LCD 1602 — faqat vitrinada (sxemada matn chiqadigan model qoladi). VR stolida: ossillograf (ekranida jonli to'lqin). Ko'rgazmada: L298N. Ishlatilmadi: atari_joystick (o'yin pulti, KY-023 emas).
