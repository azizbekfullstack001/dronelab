// Sxema laboratoriyasi: qo'shimcha 17 ta misol (jami 30 ta). Breadboard (330, 80) da, Arduino (0, 0) da.
import { PARTS, bbHole } from './parts.js';

const BX = 330, BY = 80;
const hole = n => { const h = bbHole(n); return [BX + h.x, BY + h.y]; };
const H = n => ({ p: 'bb', n }), U = n => ({ p: 'uno', n });
const UNO_X = { SCL: 70, SDA: 80, AREF: 90, GND2: 100, D13: 110, D12: 120, D11: 130, D10: 140, D9: 150, D8: 160, D7: 180, D6: 190, D5: 200, D4: 210, D3: 220, D2: 230, D1: 240, D0: 250, IOREF: 90, RESET: 100, '3V3': 110, '5V': 120, GND: 130, GND1: 140, VIN: 150, A0: 170, A1: 180, A2: 190, A3: 200, A4: 210, A5: 220 };
let k = 100, lane = 0;
const at = (type, h, props = {}, rot = 0) => { const [x, y] = Array.isArray(h) ? h : hole(h); return { id: type + (++k), type, x, y, rot, props: { ...PARTS[type].propDefaults(), ...props } }; };
const W = (a, b, color, pts = []) => ({ id: 'w' + (++k), a, b, color, pts });
const ref = (p, n) => ({ p: p.id, n });
const base = () => [{ id: 'uno', type: 'uno', x: 0, y: 0, rot: 0, props: {} }, { id: 'bb', type: 'breadboard', x: BX, y: BY, rot: 0, props: {} }];
const RED = '#dc2626', BLK = '#111827', GRN = '#16a34a', BLU = '#2563eb', ORG = '#f59e0b', PUR = '#9333ea', CYN = '#0891b2', BRN = '#9a3412';
const PWR = () => [W(U('5V'), H('bp1'), RED, [[120, 236]]), W(U('GND'), H('bm1'), BLK, [[130, 246]])];
const TOPGND = () => W(U('GND2'), H('tm1'), BLK, [[100, -14], [330, -14]]);
// Arduino pinidan breadboard teshigiga — yuqori yoki pastki «yo'lak» bo'ylab
function A(pin, target, color) {
  const ux = UNO_X[pin], top = !/^A\d|5V|GND$|GND1|VIN|3V3/.test(pin);
  const [tx] = Array.isArray(target) ? target : hole(target.n || target);
  const ly = top ? -18 - (lane % 8) * 6 : 262 + (lane % 8) * 6; lane++;
  return W(U(pin), typeof target === 'string' ? H(target) : target.p ? target : H(target), color, [[ux, ly], [Array.isArray(target) ? target[0] : tx, ly]]);
}
const At = (pin, part, n, color) => { const q = PARTS[part.type].pinList(part).find(x => x.n === n); const tx = part.x + q.x; const ux = UNO_X[pin], top = !/^A\d/.test(pin); const ly = top ? -18 - (lane % 8) * 6 : 262 + (lane % 8) * 6; lane++; return W(U(pin), ref(part, n), color, [[ux, ly], [tx, ly]]); };
// standart LED kanali: LED h{c}/h{c+1}, 220 Ω j{c+1} → GND shina, pin → f{c}
function ledCh(c, pin, color, col) { return { parts: [at('led', 'h' + c, { color }), at('resistor', 'j' + (c + 1), { r: 220 }, 90)], wires: [A(pin, 'f' + c, col)] }; }
const merge = (...xs) => ({ parts: xs.flatMap(x => x.parts || []), wires: xs.flatMap(x => x.wires || []) });
const buzz = (c, pin) => ({ parts: [at('buzzer', 'h' + c)], wires: [W(H('j' + (c + 2)), H('bm' + (c + 2)), BLK), A(pin, 'f' + c, ORG)] });
const lcdAt = (x, y) => { const l = at('lcd', [x, y]); return { parts: [l], wires: [W(ref(l, 'GND'), H('bm26'), BLK), W(ref(l, 'VCC'), H('bp27'), RED), At('A4', l, 'SDA', GRN), At('A5', l, 'SCL', CYN)] }; };
const ex = (id, title, level, desc, build, code) => ({ id, title, level, desc, build: () => { lane = 0; return build(); }, code });

export const MORE_EXAMPLES = [
  ex('rgb', '🌈 RGB LED ranglari', 2, "Uchta PWM kanal bilan qizil, yashil va ko'k nurlarni aralashtirib, kamalak ranglarini hosil qilamiz.", () => {
    const L = at('rgbled', 'h10');
    const rs = [10, 12, 13].map(c => at('resistor', 'e' + c, { r: 220 }, 90));
    return { parts: [...base(), L, ...rs], wires: [...PWR(), W(H('j11'), H('bm11'), BLK), A('D9', 'a10', RED), A('D10', 'a12', GRN), A('D11', 'a13', BLU)] };
  }, `// RGB LED: ranglarni aralashtirish (PWM)
#define QIZIL 9
#define YASHIL 10
#define KOK 11

void rang(int r, int g, int b) {
  analogWrite(QIZIL, r);
  analogWrite(YASHIL, g);
  analogWrite(KOK, b);
}

void setup() {
  pinMode(QIZIL, OUTPUT);
  pinMode(YASHIL, OUTPUT);
  pinMode(KOK, OUTPUT);
}

void loop() {
  rang(255, 0, 0);   delay(700);   // qizil
  rang(255, 120, 0); delay(700);   // to'q sariq
  rang(255, 255, 0); delay(700);   // sariq
  rang(0, 255, 0);   delay(700);   // yashil
  rang(0, 255, 255); delay(700);   // havorang
  rang(0, 0, 255);   delay(700);   // ko'k
  rang(160, 0, 255); delay(700);   // binafsha
  rang(255, 255, 255); delay(700); // oq
}`),

  ex('fade', '🌗 Nafas oluvchi LED (PWM)', 1, "analogWrite() bilan LED yorqinligi asta-sekin oshib-kamayadi. PWM nima ekanini ko'rasiz.", () => {
    const c = ledCh(10, 'D9', 'blue', GRN);
    return { parts: [...base(), ...c.parts], wires: [...PWR(), ...c.wires] };
  }, `// PWM: LED «nafas oladi»
#define LED 9

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int y = 0; y <= 255; y += 5) {
    analogWrite(LED, y);
    delay(20);
  }
  for (int y = 255; y >= 0; y -= 5) {
    analogWrite(LED, y);
    delay(20);
  }
}`),

  ex('yuguruvchi', '🏃 Yuguruvchi chiroqlar', 2, "6 ta LED ketma-ket yonadi — massiv va for sikli. Tezlikni o'zgartirib ko'ring.", () => {
    const cols = ['red', 'yellow', 'green', 'blue', 'white', 'red'];
    const ch = [3, 7, 11, 15, 19, 23].map((c, i) => ledCh(c, 'D' + (2 + i), cols[i], [RED, ORG, GRN, BLU, CYN, PUR][i]));
    const m = merge(...ch);
    return { parts: [...base(), ...m.parts], wires: [...PWR(), ...m.wires] };
  }, `// Yuguruvchi chiroqlar
int ledlar[] = {2, 3, 4, 5, 6, 7};
int tezlik = 90;

void setup() {
  for (int i = 0; i < 6; i++) pinMode(ledlar[i], OUTPUT);
}

void loop() {
  for (int i = 0; i < 6; i++) {        // chapdan o'ngga
    digitalWrite(ledlar[i], HIGH);
    delay(tezlik);
    digitalWrite(ledlar[i], LOW);
  }
  for (int i = 4; i > 0; i--) {        // qaytish
    digitalWrite(ledlar[i], HIGH);
    delay(tezlik);
    digitalWrite(ledlar[i], LOW);
  }
}`),

  ex('qongiroq', "🔔 Eshik qo'ng'irog'i", 2, "Tugma bosilganda buzzer kuy chaladi. INPUT_PULLUP — tashqi rezistorsiz tugma.", () => {
    const b = at('button', 'e10'), z = buzz(20, 'D8');
    return { parts: [...base(), b, ...z.parts], wires: [...PWR(), W(H('j10'), H('bm10'), BLK), A('D2', 'a12', BLU), ...z.wires] };
  }, `// Eshik qo'ng'irog'i
#define TUGMA 2
#define BUZZER 8

int kuy[] = {659, 523, 587, 392, 392, 587, 659, 523};
int uzun[] = {300, 300, 300, 500, 300, 300, 300, 500};

void setup() {
  pinMode(TUGMA, INPUT_PULLUP);   // bosilmagan = HIGH
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(TUGMA) == LOW) {
    Serial.println("Ding-dong!");
    for (int i = 0; i < 8; i++) {
      tone(BUZZER, kuy[i], uzun[i]);
      delay(uzun[i] + 40);
    }
  }
  delay(20);
}`),

  ex('joystik', '🕹 Joystik va servo', 2, "Joystikning X o'qi servo burchagini boshqaradi, tugma esa servoni markazga qaytaradi.", () => {
    const j = at('joystick', 'h5'), s = at('servo', 'h20');
    return { parts: [...base(), j, s], wires: [...PWR(), W(H('j5'), H('bm5'), BLK), W(H('j6'), H('bp6'), RED), A('A0', 'f7', ORG), A('A1', 'f8', PUR), A('D2', 'f9', BLU), W(H('j20'), H('bm20'), BLK), W(H('j21'), H('bp21'), RED), A('D9', 'f22', ORG)] };
  }, `// Joystik bilan servo
#include <Servo.h>
#define VRX A0
#define VRY A1
#define SW 2

Servo s;

void setup() {
  pinMode(SW, INPUT_PULLUP);
  s.attach(9);
  Serial.begin(9600);
}

void loop() {
  int x = analogRead(VRX);
  int y = analogRead(VRY);
  int burchak = map(x, 0, 1023, 0, 180);
  if (digitalRead(SW) == LOW) burchak = 90;   // tugma — markaz
  s.write(burchak);
  Serial.print("X: ");
  Serial.print(x);
  Serial.print("  Y: ");
  Serial.print(y);
  Serial.print("  burchak: ");
  Serial.println(burchak);
  delay(50);
}`),

  ex('tuproq', '🪴 Gul suvlash eslatgichi', 2, "Tuproq namligi sensori: quruq bo'lsa qizil LED va signal, nam bo'lsa yashil LED. Sensorni tanlab, namlikni o'zgartiring.", () => {
    const s = at('soil', 'h5'), r = ledCh(15, 'D12', 'red', RED), g = ledCh(19, 'D11', 'green', GRN), z = buzz(25, 'D8');
    return { parts: [...base(), s, ...r.parts, ...g.parts, ...z.parts], wires: [...PWR(), W(H('j5'), H('bp5'), RED), W(H('j6'), H('bm6'), BLK), A('A0', 'f8', ORG), ...r.wires, ...g.wires, ...z.wires] };
  }, `// Gul suvlash eslatgichi
#define SENSOR A0
#define QIZIL 12
#define YASHIL 11
#define BUZZER 8
#define QURUQ 600      // bundan katta — tuproq quruq

void setup() {
  pinMode(QIZIL, OUTPUT);
  pinMode(YASHIL, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int n = analogRead(SENSOR);        // quruq ≈ 1000, nam ≈ 200
  int foiz = map(n, 1023, 200, 0, 100);
  Serial.print("Namlik: ");
  Serial.print(foiz);
  Serial.println(" %");
  if (n > QURUQ) {
    digitalWrite(QIZIL, HIGH);
    digitalWrite(YASHIL, LOW);
    tone(BUZZER, 1500, 80);
  } else {
    digitalWrite(QIZIL, LOW);
    digitalWrite(YASHIL, HIGH);
  }
  delay(1000);
}`),

  ex('gaz', '💨 Gaz chiqishi signalizatsiyasi', 3, "MQ-2 sensori gaz miqdorini o'lchaydi, LCD da ko'rsatadi va xavfli darajada sirena chaladi.", () => {
    const g = at('gas', 'h5'), z = buzz(20, 'D8'), l = lcdAt(380, 430);
    return { parts: [...base(), g, ...z.parts, ...l.parts], wires: [...PWR(), W(H('j7'), H('bm7'), BLK), W(H('j8'), H('bp8'), RED), A('A0', 'f5', ORG), ...z.wires, ...l.wires] };
  }, `// Gaz chiqishi signalizatsiyasi
#include <LiquidCrystal_I2C.h>
#define GAZ A0
#define BUZZER 8
#define XAVF 400

LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  Serial.begin(9600);
}

void loop() {
  int g = analogRead(GAZ);
  lcd.setCursor(0, 0);
  lcd.print("Gaz: ");
  lcd.print(g);
  lcd.print("     ");
  lcd.setCursor(0, 1);
  if (g > XAVF) {
    lcd.print("!!! XAVFLI !!!  ");
    tone(BUZZER, 2800, 150);
    delay(200);
    tone(BUZZER, 2000, 150);
  } else {
    lcd.print("Havo toza       ");
  }
  Serial.println(g);
  delay(300);
}`),

  ex('qarsak', "👏 Qarsak bilan yoqiladigan chiroq", 2, "Ovoz sensorining DO chiqishi: qarsak chalinganda chiroq yoqiladi, yana chalinsa — o'chadi. Sensorni tanlab, ovozni bir lahza oshiring.", () => {
    const s = at('sound', 'h5'), c = ledCh(15, 'D13', 'yellow', GRN);
    return { parts: [...base(), s, ...c.parts], wires: [...PWR(), W(H('j6'), H('bm6'), BLK), W(H('j7'), H('bp7'), RED), A('D2', 'f8', BLU), ...c.wires] };
  }, `// Qarsak kaliti
#define OVOZ 2
#define LED 13

bool yoqiq = false;
unsigned long oxirgi = 0;

void setup() {
  pinMode(OVOZ, INPUT);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(OVOZ) == HIGH && millis() - oxirgi > 400) {
    yoqiq = !yoqiq;                    // holatni almashtirish
    digitalWrite(LED, yoqiq);
    oxirgi = millis();
    Serial.println(yoqiq ? "Chiroq YONDI" : "Chiroq O'CHDI");
  }
}`),

  ex('pirlampa', "🚶 Harakat sezuvchi chiroq (PIR + rele)", 3, "Odam o'tsa, rele 5 soniyaga lampani yoqadi. Lampa 9V batareyadan — Arduino faqat releni boshqaradi.", () => {
    const pir = at('pir', 'h5'), rl = at('relay', [640, 410]), lp = at('lamp', [730, 410]), bt = at('bat9', [830, 420]);
    return { parts: [...base(), pir, rl, lp, bt], wires: [...PWR(), W(H('j5'), H('bp5'), RED), W(H('j7'), H('bm7'), BLK), A('D2', 'f6', BLU), W(ref(rl, 'VCC'), H('bp28'), RED), W(ref(rl, 'GND'), H('bm29'), BLK), At('D7', rl, 'IN', PUR), W(ref(bt, 'P'), ref(rl, 'COM'), RED, [[830, 300], [650, 300]]), W(ref(rl, 'NO'), ref(lp, 'A'), RED, [[640, 292], [730, 292]]), W(ref(lp, 'B'), ref(bt, 'N'), BLK)] };
  }, `// Harakat sezuvchi chiroq
#define PIR 2
#define RELE 7
#define VAQT 5000     // ms

unsigned long oxirgiHarakat = 0;

void setup() {
  pinMode(PIR, INPUT);
  pinMode(RELE, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(PIR) == HIGH) {
    if (millis() - oxirgiHarakat > VAQT) Serial.println("Harakat! Chiroq yondi");
    oxirgiHarakat = millis();
  }
  if (millis() - oxirgiHarakat < VAQT && oxirgiHarakat > 0) {
    digitalWrite(RELE, HIGH);
  } else {
    digitalWrite(RELE, LOW);
  }
  delay(50);
}`),

  ex('quyosh', '☀ Quyosh kuzatuvchi (2 LDR + servo)', 3, "Ikki fotorezistor yorug'likni solishtiradi, servo yorqinroq tomonga buriladi — quyosh paneli shunday ishlaydi. LDRlarning yorug'ligini o'zgartiring.", () => {
    const l1 = at('ldr', 'h3'), r1 = at('resistor', 'j5', { r: 10000 }, 90), l2 = at('ldr', 'h9'), r2 = at('resistor', 'j11', { r: 10000 }, 90), s = at('servo', 'h20');
    return { parts: [...base(), l1, r1, l2, r2, s], wires: [...PWR(), W(H('j3'), H('bp3'), RED), W(H('j9'), H('bp9'), RED), A('A0', 'f5', ORG), A('A1', 'f11', PUR), W(H('j20'), H('bm20'), BLK), W(H('j21'), H('bp21'), RED), A('D9', 'f22', ORG)] };
  }, `// Quyosh kuzatuvchi
#include <Servo.h>
#define CHAP A0
#define ONG A1

Servo s;
int burchak = 90;

void setup() {
  s.attach(9);
  s.write(burchak);
  Serial.begin(9600);
}

void loop() {
  int c = analogRead(CHAP);
  int o = analogRead(ONG);
  int farq = c - o;
  if (farq > 30 && burchak < 180) burchak++;      // chap yorug'roq
  if (farq < -30 && burchak > 0) burchak--;       // o'ng yorug'roq
  s.write(burchak);
  Serial.print(c);
  Serial.print(" / ");
  Serial.print(o);
  Serial.print("  -> ");
  Serial.println(burchak);
  delay(20);
}`),

  ex('ventilyator', '🌀 Avtomatik ventilyator', 3, "TMP36 harorati 28 °C dan oshsa, ventilyator MOSFET orqali yoqiladi; qancha issiq — shuncha tez (PWM).", () => {
    const t = at('tmp36', 'h5'), m = at('mosfet', 'h15'), rg = at('resistor', 'j15', { r: 10000 }, 90), f = at('fan', [520, 430]);
    return { parts: [...base(), t, m, rg, f], wires: [...PWR(), W(H('j5'), H('bp5'), RED), W(H('j7'), H('bm7'), BLK), A('A0', 'f6', ORG), A('D9', 'f15', GRN), W(H('j17'), H('bm17'), BLK), W(ref(f, 'N'), H('i16'), BLU, [[540, 300], [490, 300]]), W(ref(f, 'P'), H('bp22'), RED, [[520, 330], [540, 330]])] };
  }, `// Avtomatik ventilyator
#define SENSOR A0
#define FAN 9
#define CHEGARA 28.0

void setup() {
  pinMode(FAN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  float t = (analogRead(SENSOR) * 5.0 / 1024 - 0.5) * 100;
  int tezlik = 0;
  if (t > CHEGARA) {
    tezlik = map(t, 28, 40, 120, 255);
    tezlik = constrain(tezlik, 120, 255);
  }
  analogWrite(FAN, tezlik);
  Serial.print("Harorat: ");
  Serial.print(t, 1);
  Serial.print(" C   ventilyator: ");
  Serial.println(tezlik);
  delay(500);
}`),

  ex('piyoda', '🚸 Piyoda svetofori', 2, "Mashinalar uchun yashil. Piyoda tugmani bossa: sariq → qizil, piyodalarga signal, so'ng yana yashil.", () => {
    const tr = at('traffic', 'h10'), b = at('button', 'e20'), z = buzz(26, 'D8');
    return { parts: [...base(), tr, b, ...z.parts], wires: [...PWR(), W(H('j13'), H('bm13'), BLK), A('D12', 'f10', RED), A('D11', 'f11', ORG), A('D10', 'f12', GRN), W(H('j20'), H('bm20'), BLK), A('D2', 'a22', BLU), ...z.wires] };
  }, `// Piyoda svetofori
#define QIZIL 12
#define SARIQ 11
#define YASHIL 10
#define TUGMA 2
#define BUZZER 8

void chiroq(int q, int s, int y) {
  digitalWrite(QIZIL, q);
  digitalWrite(SARIQ, s);
  digitalWrite(YASHIL, y);
}

void setup() {
  pinMode(QIZIL, OUTPUT);
  pinMode(SARIQ, OUTPUT);
  pinMode(YASHIL, OUTPUT);
  pinMode(TUGMA, INPUT_PULLUP);
  chiroq(LOW, LOW, HIGH);
}

void loop() {
  if (digitalRead(TUGMA) == LOW) {
    delay(1000);
    chiroq(LOW, HIGH, LOW);          // sariq
    delay(1500);
    chiroq(HIGH, LOW, LOW);          // qizil — piyodalar o'tadi
    for (int i = 0; i < 10; i++) {
      tone(BUZZER, 1200, 100);
      delay(500);
    }
    chiroq(LOW, HIGH, LOW);
    delay(1000);
    chiroq(LOW, LOW, HIGH);          // yana yashil
  }
}`),

  ex('rc', '⏳ Kondensator zaryadlanishi (RC)', 3, "10 kΩ va 100 µF: τ = R·C = 1 s. Serial monitorda kuchlanish egri chizig'ini kuzating: 1τ da 63 %, 5τ da ≈ 99 %.", () => {
    const r = at('resistor', 'e10', { r: 10000 }), c = at('capacitor', 'd14', { c: 100e-6 });
    return { parts: [...base(), r, c], wires: [A('D7', 'a10', ORG), W(H('a15'), H('tm15'), BLK), TOPGND(), A('A0', 'b14', CYN)] };
  }, `// RC zanjiri: kondensator zaryadlanishi va razryadlanishi
#define ZARYAD 7
#define OLCHASH A0

void setup() {
  pinMode(ZARYAD, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  Serial.println("--- Zaryadlanish (5 V) ---");
  digitalWrite(ZARYAD, HIGH);
  for (int i = 0; i <= 50; i++) {
    float u = analogRead(OLCHASH) * 5.0 / 1023;
    Serial.print(i * 0.1, 1);
    Serial.print(" s   ");
    Serial.print(u, 2);
    Serial.println(" V");
    delay(100);
  }
  Serial.println("--- Razryadlanish (0 V) ---");
  digitalWrite(ZARYAD, LOW);
  for (int i = 0; i <= 50; i++) {
    float u = analogRead(OLCHASH) * 5.0 / 1023;
    Serial.print(i * 0.1, 1);
    Serial.print(" s   ");
    Serial.print(u, 2);
    Serial.println(" V");
    delay(100);
  }
}`),

  ex('tranzistor', '🔀 Tranzistor kalit + lampa', 3, "Arduino pini (4 mA) NPN tranzistorni ochadi, tranzistor esa 9V batareyadan lampaga 220 mA o'tkazadi. Baza rezistorini olib tashlasangiz nima bo'ladi?", () => {
    const q = at('npn', 'h15'), rb = at('resistor', 'e16', { r: 1000 }, 90), lp = at('lamp', [520, 430]), bt = at('bat9', [640, 440]);
    return { parts: [...base(), q, rb, lp, bt], wires: [...PWR(), W(H('j15'), H('bm15'), BLK), A('D9', 'a16', GRN), W(ref(lp, 'B'), H('i17'), BLU, [[540, 300], [500, 300]]), W(ref(lp, 'A'), ref(bt, 'P'), RED, [[520, 450], [640, 450]]), W(ref(bt, 'N'), H('bm29'), BLK, [[660, 260]])] };
  }, `// Tranzistor kalit: lampani yoqib-o'chirish
#define BAZA 9

void setup() {
  pinMode(BAZA, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(BAZA, HIGH);   // tranzistor ochiq — lampa yonadi
  Serial.println("Lampa: YONDI");
  delay(1500);
  digitalWrite(BAZA, LOW);    // tranzistor yopiq
  Serial.println("Lampa: o'chdi");
  delay(1500);
}`),

  ex('qiya', "📐 Qiyshayish signalizatsiyasi", 1, "Qiyshayish sensori: buyum qimirlatilsa yoki qiyshaysa, signal chalinadi. Sensorni bosib, qiyshaytiring.", () => {
    const t = at('tilt', 'h10'), z = buzz(20, 'D8'), c = ledCh(14, 'D13', 'red', GRN);
    return { parts: [...base(), t, ...z.parts, ...c.parts], wires: [...PWR(), W(H('j10'), H('bm10'), BLK), A('D2', 'f11', BLU), ...z.wires, ...c.wires] };
  }, `// Qiyshayish signalizatsiyasi
#define SENSOR 2
#define BUZZER 8
#define LED 13

void setup() {
  pinMode(SENSOR, INPUT_PULLUP);   // tik = LOW, qiya = HIGH
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(SENSOR) == HIGH) {
    digitalWrite(LED, HIGH);
    tone(BUZZER, 3000, 100);
    Serial.println("Diqqat: qiyshaydi!");
    delay(150);
    digitalWrite(LED, LOW);
    delay(150);
  } else {
    noTone(BUZZER);
    digitalWrite(LED, LOW);
  }
}`),

  ex('eshik', '🚪 Eshik ochilish sensori', 2, "Gerkon va magnit: eshik yopiq — kontakt ulangan. Ochilsa — qizil LED, signal va hisoblagich. Sensorni bosib, magnitni uzoqlashtiring.", () => {
    const r = at('reed', 'h10', { on: 1 }), c = ledCh(20, 'D13', 'red', GRN), z = buzz(25, 'D8');
    return { parts: [...base(), r, ...c.parts, ...z.parts], wires: [...PWR(), W(H('j10'), H('bm10'), BLK), A('D2', 'f14', BLU), ...c.wires, ...z.wires] };
  }, `// Eshik ochilish sensori
#define GERKON 2
#define LED 13
#define BUZZER 8

int ochildi = 0;
int oldingi = LOW;

void setup() {
  pinMode(GERKON, INPUT_PULLUP);   // magnit yaqin (yopiq) = LOW
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int holat = digitalRead(GERKON);
  if (holat == HIGH && oldingi == LOW) {     // eshik endi ochildi
    ochildi++;
    Serial.print("Eshik ochildi! Jami: ");
    Serial.println(ochildi);
    tone(BUZZER, 2200, 400);
  }
  digitalWrite(LED, holat);
  oldingi = holat;
  delay(30);
}`),

  ex('tosiq', "🚧 To'siq sensori bilan hisoblagich", 2, "IR sensor oldidan o'tgan buyumlarni sanaydi (konveyer hisoblagichi). Sensorni bosib-qo'yib, buyum o'tkazing.", () => {
    const s = at('irobs', 'h10'), c = ledCh(18, 'D13', 'green', GRN), z = buzz(24, 'D8');
    return { parts: [...base(), s, ...c.parts, ...z.parts], wires: [...PWR(), W(H('j11'), H('bm11'), BLK), W(H('j12'), H('bp12'), RED), A('D2', 'f10', BLU), ...c.wires, ...z.wires] };
  }, `// To'siq sensori bilan buyumlarni sanash
#define SENSOR 2      // to'siq bor = LOW
#define LED 13
#define BUZZER 8

int son = 0;
bool bor = false;

void setup() {
  pinMode(SENSOR, INPUT);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  bool hozir = digitalRead(SENSOR) == LOW;
  if (hozir && !bor) {          // buyum kirib keldi
    son++;
    Serial.print("Buyum: ");
    Serial.println(son);
    tone(BUZZER, 1800, 60);
  }
  digitalWrite(LED, hozir);
  bor = hozir;
  delay(20);
}`),

  ex('om', '📐 Om qonuni tajribasi (multimetr)', 1, "Arduinosiz sxema: 9V batareya, 1 kΩ va 2.2 kΩ rezistorlar ketma-ket. Ampermetr tokni, voltmetr 2.2 kΩ dagi kuchlanishni o'lchaydi. Hisoblang: I = 9 / 3200 ≈ 2.8 mA, U = I·R ≈ 6.2 V.", () => {
    const r1 = at('resistor', 'e5', { r: 1000 }), r2 = at('resistor', 'd9', { r: 2200 }), bt = at('bat9', [400, 440]), ma = at('meter', [500, 440], { mode: 'A' }), mv = at('meter', [640, 440], { mode: 'V' });
    return { parts: [{ id: 'bb', type: 'breadboard', x: BX, y: BY, rot: 0, props: {} }, r1, r2, bt, ma, mv], wires: [W(ref(bt, 'P'), ref(ma, 'V'), RED, [[400, 460], [540, 460]]), W(ref(ma, 'COM'), H('a5'), BLK, [[500, 300], [370, 300], [370, 60], [370, 80]]), W(ref(bt, 'N'), H('a13'), BLK, [[420, 290], [450, 290], [450, 66]]), W(ref(mv, 'V'), H('b9'), RED, [[680, 280], [410, 280], [410, 70]]), W(ref(mv, 'COM'), H('b13'), BLK, [[640, 276], [458, 276], [458, 72]])] };
  }, `// Bu tajribada Arduino yo'q — faqat ▶ Simulyatsiyani bosing
// va multimetrlar ko'rsatkichini hisob bilan solishtiring.
void setup() {
}

void loop() {
}`)
];
