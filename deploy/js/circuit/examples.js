// Sxema laboratoriyasi: tayyor misollar (sxema + Arduino kodi). Breadboard (BX, BY) nuqtada, Arduino (0, 0) da.
import { PARTS, bbHole } from './parts.js';
import { MORE_EXAMPLES } from './examples2.js';

const BX = 330, BY = 80;
const hole = n => { const h = bbHole(n); return [BX + h.x, BY + h.y]; };
const H = n => ({ p: 'bb', n }), U = n => ({ p: 'uno', n });
let k = 0;
const at = (type, h, props = {}, rot = 0) => { const [x, y] = Array.isArray(h) ? h : hole(h); return { id: type + (++k), type, x, y, rot, props: { ...PARTS[type].propDefaults(), ...props } }; };
const W = (a, b, color, pts = []) => ({ id: 'w' + (++k), a, b, color, pts });
const base = () => [{ id: 'uno', type: 'uno', x: 0, y: 0, rot: 0, props: {} }, { id: 'bb', type: 'breadboard', x: BX, y: BY, rot: 0, props: {} }];
const RED = '#dc2626', BLK = '#111827', GRN = '#16a34a', BLU = '#2563eb', ORG = '#f59e0b', PUR = '#9333ea', CYN = '#0891b2';
const PWR = () => [W(U('5V'), H('bp1'), RED, [[120, 236]]), W(U('GND'), H('bm1'), BLK, [[130, 246]])];
const TOPGND = () => W(U('GND2'), H('tm1'), BLK, [[100, -14], [330, -14]]);
const ref = (p, n) => ({ p: p.id, n });

function ex(id, title, level, desc, build, code) { return { id, title, level, desc, build, code }; }

export const EXAMPLES = [
  ex('blink', '💡 LED miltillash', 1, "Eng birinchi dastur: D13 pinidagi LED 1 soniyada yonib-o'chadi. Rezistor nima uchun kerakligini ko'ring.", () => {
    const r = at('resistor', 'e10', { r: 220 }), l = at('led', 'c14', { color: 'red' });
    return { parts: [...base(), r, l], wires: [W(U('D13'), H('a10'), GRN, [[140, -24], [330, -24]]), W(H('a15'), H('tm15'), BLK), TOPGND()] };
  }, `// LED miltillash (Blink)
#define LED 13

void setup() {
  pinMode(LED, OUTPUT);    // pin — chiqish
}

void loop() {
  digitalWrite(LED, HIGH); // 5 V — LED yonadi
  delay(1000);             // 1 soniya kutish
  digitalWrite(LED, LOW);  // 0 V — LED o'chadi
  delay(1000);
}`),

  ex('svetofor', '🚦 Svetofor', 1, "3 ta LED: qizil, sariq, yashil. Ketma-ketlik va vaqt bilan ishlash.", () => {
    const P = [], Wr = [...PWR()];
    [[5, 'red', 'D12'], [9, 'yellow', 'D11'], [13, 'green', 'D10']].forEach(([c, col, pin], i) => {
      P.push(at('led', 'h' + c, { color: col }), at('resistor', 'j' + (c + 1), { r: 220 }, 90));
      Wr.push(W(U(pin), H('f' + c), [RED, ORG, GRN][i], [[[200, 190, 180][i], -20 - i * 8], [BX + (c - 1) * 10 + 0, -20 - i * 8]]));
    });
    return { parts: [...base(), ...P], wires: Wr };
  }, `// Svetofor
#define QIZIL 12
#define SARIQ 11
#define YASHIL 10

void setup() {
  pinMode(QIZIL, OUTPUT);
  pinMode(SARIQ, OUTPUT);
  pinMode(YASHIL, OUTPUT);
}

void yoq(int q, int s, int y, int ms) {
  digitalWrite(QIZIL, q);
  digitalWrite(SARIQ, s);
  digitalWrite(YASHIL, y);
  delay(ms);
}

void loop() {
  yoq(HIGH, LOW, LOW, 3000);   // qizil
  yoq(HIGH, HIGH, LOW, 1000);  // qizil + sariq
  yoq(LOW, LOW, HIGH, 3000);   // yashil
  for (int i = 0; i < 3; i++) { // yashil miltillaydi
    yoq(LOW, LOW, LOW, 300);
    yoq(LOW, LOW, HIGH, 300);
  }
  yoq(LOW, HIGH, LOW, 1000);   // sariq
}`),

  ex('tugma', '🔘 Tugma bilan LED', 1, "digitalRead() va pull-down rezistor. Simulyatsiyada tugmani bosib turing. 10 kΩ ni olib tashlasangiz, pin «osilib» qoladi.", () => {
    const b = at('button', 'e10'), rd = at('resistor', 'j12', { r: 10000 }, 90), r = at('resistor', 'e20', { r: 220 }), l = at('led', 'c24', { color: 'green' });
    return { parts: [...base(), b, rd, r, l], wires: [...PWR(), W(H('j10'), H('bp10'), RED), W(H('h12'), U('D2'), BLU, [[BX + 110, 260], [290, 260], [290, -30], [230, -30]]), W(U('D13'), H('a20'), GRN, [[140, -22], [BX + 190, -22]]), W(H('a25'), H('tm25'), BLK), TOPGND()] };
  }, `// Tugma bosilganda LED yonadi
#define TUGMA 2
#define LED 13

void setup() {
  pinMode(TUGMA, INPUT);   // tashqi pull-down (10 kΩ → GND) bor
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int holat = digitalRead(TUGMA);
  digitalWrite(LED, holat);
  Serial.println(holat);
  delay(50);
}`),

  ex('pot', '🎛 Potensiometr va yorqinlik', 2, "analogRead() 0…1023, analogWrite() 0…255 (PWM). Potensiometrni sichqoncha g'ildiragi bilan buring.", () => {
    const pt = at('pot', 'h5'), r = at('resistor', 'e15', { r: 220 }), l = at('led', 'c19', { color: 'blue' });
    return { parts: [...base(), pt, r, l], wires: [...PWR(), W(H('j5'), H('bp5'), RED), W(H('j7'), H('bm7'), BLK), W(H('f6'), U('A0'), ORG, [[BX + 50, 140], [300, 140], [300, 225], [170, 225]]), W(U('D9'), H('a15'), GRN, [[150, -22], [BX + 140, -22]]), W(H('a20'), H('tm20'), BLK), TOPGND()] };
  }, `// Potensiometr bilan LED yorqinligi
#define POT A0
#define LED 9      // ~ PWM pin

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int qiymat = analogRead(POT);        // 0 ... 1023
  int yorqinlik = map(qiymat, 0, 1023, 0, 255);
  analogWrite(LED, yorqinlik);         // 0 ... 255
  Serial.print("analogRead = ");
  Serial.print(qiymat);
  Serial.print("   PWM = ");
  Serial.println(yorqinlik);
  delay(100);
}`),

  ex('ldr', '🌙 Tungi chiroq (LDR)', 2, "Fotorezistor va kuchlanish bo'luvchi. Qorong'i tushsa LED yonadi. LDR ni tanlab, yorug'lik slayderini suring.", () => {
    const d = at('ldr', 'h5'), rd = at('resistor', 'j7', { r: 10000 }, 90), r = at('resistor', 'e15', { r: 220 }), l = at('led', 'c19', { color: 'white' });
    return { parts: [...base(), d, rd, r, l], wires: [...PWR(), W(H('j5'), H('bp5'), RED), W(H('f7'), U('A0'), ORG, [[BX + 60, 140], [300, 140], [300, 225], [170, 225]]), W(U('D9'), H('a15'), GRN, [[150, -22], [BX + 140, -22]]), W(H('a20'), H('tm20'), BLK), TOPGND()] };
  }, `// Tungi chiroq: qorong'ida LED yonadi
#define LDR A0
#define LED 9
#define CHEGARA 500

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int yoruglik = analogRead(LDR);
  Serial.println(yoruglik);
  if (yoruglik < CHEGARA) {
    digitalWrite(LED, HIGH);   // qorong'i
  } else {
    digitalWrite(LED, LOW);    // yorug'
  }
  delay(200);
}`),

  ex('servo', '🦾 Servo va potensiometr', 2, "Servo kutubxonasi: potensiometr burchagi servo burchagiga aylanadi (map).", () => {
    const pt = at('pot', 'h5'), sv = at('servo', 'h20');
    return { parts: [...base(), pt, sv], wires: [...PWR(), W(H('j5'), H('bp5'), RED), W(H('j7'), H('bm7'), BLK), W(H('f6'), U('A0'), ORG, [[BX + 50, 140], [300, 140], [300, 225], [170, 225]]), W(H('j20'), H('bm20'), BLK), W(H('j21'), H('bp21'), RED), W(H('f22'), U('D9'), ORG, [[BX + 210, 136], [310, 136], [310, -26], [150, -26]])] };
  }, `// Servo burchagini potensiometr bilan boshqarish
#include <Servo.h>
#define POT A0
#define SERVO_PIN 9

Servo s;

void setup() {
  s.attach(SERVO_PIN);
  Serial.begin(9600);
}

void loop() {
  int qiymat = analogRead(POT);
  int burchak = map(qiymat, 0, 1023, 0, 180);
  s.write(burchak);
  Serial.println(burchak);
  delay(30);
}`),

  ex('masofa', '📏 Masofa o\'lchagich (HC-SR04 + LCD)', 3, "Ultratovush sensori masofani o'lchaydi, LCD da ko'rsatadi, yaqinlashsa buzzer tez-tez chiqillaydi (park radari).", () => {
    const so = at('sonar', 'h20'), bz = at('buzzer', 'h10'), lc = at('lcd', [380, 400]);
    return { parts: [...base(), so, bz, lc], wires: [...PWR(), W(H('j20'), H('bp20'), RED), W(H('j23'), H('bm23'), BLK), W(H('f21'), U('D7'), BLU, [[BX + 200, 132], [314, 132], [314, -20], [180, -20]]), W(H('f22'), U('D6'), PUR, [[BX + 210, 128], [318, 128], [318, -28], [190, -28]]), W(H('j12'), H('bm12'), BLK), W(H('f10'), U('D8'), ORG, [[BX + 90, 136], [306, 136], [306, -36], [160, -36]]), W(ref(lc, 'GND'), H('bm26'), BLK), W(ref(lc, 'VCC'), H('bp27'), RED), W(ref(lc, 'SDA'), U('A4'), GRN, [[400, 270], [210, 270]]), W(ref(lc, 'SCL'), U('A5'), CYN, [[410, 278], [220, 278]])] };
  }, `// Masofa o'lchagich va park radari
#include <LiquidCrystal_I2C.h>
#define TRIG 7
#define ECHO 6
#define BUZZER 8

LiquidCrystal_I2C lcd(0x27, 16, 2);

long masofaSm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);      // 10 mks impuls
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long t = pulseIn(ECHO, HIGH);  // aks-sado vaqti, mks
  return t / 58;                 // sm
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  lcd.init();
  lcd.backlight();
  Serial.begin(9600);
}

void loop() {
  long d = masofaSm();
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Masofa: ");
  lcd.print(d);
  lcd.print(" sm");
  lcd.setCursor(0, 1);
  if (d < 20) lcd.print("!!! JUDA YAQIN");
  else if (d < 60) lcd.print("Ehtiyot bo'ling");
  else lcd.print("Yo'l bo'sh");
  Serial.println(d);
  if (d < 60) {
    tone(BUZZER, 2000, 60);
    delay(d * 8);                // yaqinlashgan sari tezroq
  } else {
    delay(300);
  }
}`),

  ex('harorat', '🌡 Harorat o\'lchagich (TMP36 + LCD)', 2, "Analog sensor kuchlanishini °C ga aylantirish: T = (U − 0.5) × 100. Sensorni tanlab, haroratni o'zgartiring.", () => {
    const tp = at('tmp36', 'h10'), lc = at('lcd', [380, 400]);
    return { parts: [...base(), tp, lc], wires: [...PWR(), W(H('j10'), H('bp10'), RED), W(H('j12'), H('bm12'), BLK), W(H('f11'), U('A0'), ORG, [[BX + 100, 138], [300, 138], [300, 225], [170, 225]]), W(ref(lc, 'GND'), H('bm26'), BLK), W(ref(lc, 'VCC'), H('bp27'), RED), W(ref(lc, 'SDA'), U('A4'), GRN, [[400, 270], [210, 270]]), W(ref(lc, 'SCL'), U('A5'), CYN, [[410, 278], [220, 278]])] };
  }, `// Harorat o'lchagich
#include <LiquidCrystal_I2C.h>
#define SENSOR A0

LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  Serial.begin(9600);
}

void loop() {
  int x = analogRead(SENSOR);
  float u = x * 5.0 / 1024;        // kuchlanish, V
  float t = (u - 0.5) * 100;       // TMP36: 10 mV / °C
  lcd.setCursor(0, 0);
  lcd.print("Harorat:        ");
  lcd.setCursor(9, 0);
  lcd.print(t, 1);
  lcd.print(" C");
  lcd.setCursor(0, 1);
  if (t > 30) lcd.print("Issiq!          ");
  else if (t < 10) lcd.print("Sovuq!          ");
  else lcd.print("Me'yorida       ");
  Serial.println(t);
  delay(500);
}`),

  ex('motor', '⚙ Motor + MOSFET (PWM tezlik)', 3, "Motor Arduino pinidan emas, 9V batareyadan MOSFET orqali quvvatlanadi. Teskari diod va umumiy GND ga e'tibor bering.", () => {
    const pt = at('pot', 'h3'), mf = at('mosfet', 'h10'), rg = at('resistor', 'j10', { r: 10000 }, 90), mo = at('motor', [470, 380]), ba = at('bat9', [600, 390]), di = at('diode', [450, 430]);
    return { parts: [...base(), pt, mf, rg, mo, ba, di], wires: [...PWR(), W(H('j3'), H('bp3'), RED), W(H('j5'), H('bm5'), BLK), W(H('f4'), U('A0'), ORG, [[BX + 30, 140], [300, 140], [300, 225], [170, 225]]), W(H('f10'), U('D9'), GRN, [[BX + 90, 134], [306, 134], [306, -26], [150, -26]]), W(H('j12'), H('bm12'), BLK), W(ref(mo, 'B'), H('i11'), BLU, [[500, 300], [BX + 100, 300]]), W(ref(mo, 'A'), ref(ba, 'P'), RED, [[470, 400], [600, 400]]), W(ref(ba, 'N'), H('bm29'), BLK, [[620, 260]]), W(ref(di, 'A'), ref(mo, 'B'), BLU), W(ref(di, 'K'), ref(mo, 'A'), RED)] };
  }, `// DC motor tezligini PWM bilan boshqarish
#define POT A0
#define MOSFET 9   // Gate

void setup() {
  pinMode(MOSFET, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int tezlik = analogRead(POT) / 4;   // 0 ... 255
  analogWrite(MOSFET, tezlik);
  Serial.print("PWM: ");
  Serial.println(tezlik);
  delay(100);
}`),

  ex('yongin', '🔥 Yong\'in signalizatsiyasi', 3, "Olov sensori olovni sezsa: buzzer chalinadi, rele nasosni (motor) yoqadi. Sensorni tanlab, «Olov kuchi» ni oshiring. Yong'in o'chiruvchi robotning asosiy sxemasi.", () => {
    const fl = at('flame', 'h10'), bz = at('buzzer', 'h20'), rl = at('relay', [640, 380]), mo = at('motor', [720, 380]), ba = at('bat9', [820, 390]);
    return { parts: [...base(), fl, bz, rl, mo, ba], wires: [...PWR(), W(H('j11'), H('bm11'), BLK), W(H('j12'), H('bp12'), RED), W(H('f10'), U('A0'), ORG, [[BX + 90, 138], [300, 138], [300, 225], [170, 225]]), W(H('f13'), U('D2'), PUR, [[BX + 120, 132], [310, 132], [310, -30], [230, -30]]), W(H('j22'), H('bm22'), BLK), W(H('f20'), U('D8'), ORG, [[BX + 190, 128], [316, 128], [316, -38], [160, -38]]), W(ref(rl, 'VCC'), H('bp28'), RED, [[640, 236]]), W(ref(rl, 'GND'), H('bm29'), BLK, [[650, 250]]), W(ref(rl, 'IN'), U('D7'), BLU, [[660, 420], [320, 420], [320, -46], [180, -46]]), W(ref(ba, 'P'), ref(rl, 'COM'), RED, [[820, 280], [650, 280]]), W(ref(rl, 'NO'), ref(mo, 'A'), RED, [[640, 270], [720, 270]]), W(ref(mo, 'B'), ref(ba, 'N'), BLK)] };
  }, `// Yong'in signalizatsiyasi: olov → signal + nasos
#define OLOV_A A0    // analog: kichik qiymat = kuchli olov
#define OLOV_D 2     // raqamli: LOW = olov bor
#define BUZZER 8
#define RELE 7       // nasos relesi
#define CHEGARA 500

void setup() {
  pinMode(OLOV_D, INPUT);
  pinMode(RELE, OUTPUT);
  Serial.begin(9600);
  Serial.println("Yong'in signalizatsiyasi tayyor");
}

void loop() {
  int a = analogRead(OLOV_A);
  bool olov = (a < CHEGARA) || (digitalRead(OLOV_D) == LOW);
  Serial.print("Olov sensori: ");
  Serial.println(a);
  if (olov) {
    digitalWrite(RELE, HIGH);        // nasos yoqiladi
    tone(BUZZER, 2500, 150);
    delay(200);
    tone(BUZZER, 1800, 150);
    delay(200);
    Serial.println("!!! YONG'IN — nasos yoqildi");
  } else {
    digitalWrite(RELE, LOW);
    noTone(BUZZER);
    delay(300);
  }
}`),

  ex('seg7', '🔢 7 segmentli sanagich', 3, "Tugma har bosilganda raqam 1 ga oshadi (0–9). INPUT_PULLUP — tashqi rezistorsiz tugma. Massivlar va front (bosilish lahzasi) aniqlash.", () => {
    const s7 = at('seg7', 'c10'), rc = at('resistor', 'a12', { r: 220 }, 270), b = at('button', 'e20');
    return { parts: [...base(), s7, rc, b], wires: [TOPGND(), W(H('a10'), U('D8'), GRN, [[BX + 90, -22], [160, -22]]), W(H('a11'), U('D7'), BLU, [[BX + 100, -28], [180, -28]]), W(H('a13'), U('D2'), ORG, [[BX + 120, -34], [230, -34]]), W(H('a14'), U('D3'), PUR, [[BX + 130, -40], [220, -40]]), W(H('j10'), U('D6'), CYN, [[BX + 90, 262], [300, 262], [300, -46], [200, -46]]), W(H('j11'), U('D5'), '#ea580c', [[BX + 100, 268], [306, 268], [306, -52], [210, -52]]), W(H('j13'), U('D4'), '#65a30d', [[BX + 120, 274], [312, 274], [312, -58], [220, -58]]), W(H('a20'), U('D9'), '#0ea5e9', [[BX + 190, -64], [150, -64]]), W(H('a22'), H('tm22'), BLK)] };
  }, `// 7 segmentli indikatorda 0–9 sanagich
#define TUGMA 9
//            a  b  c  d  e  f  g
int pinlar[] = {2, 3, 4, 5, 6, 7, 8};
// har bir raqam uchun yonadigan segmentlar
int raqam[10][7] = {
  {1,1,1,1,1,1,0}, {0,1,1,0,0,0,0}, {1,1,0,1,1,0,1}, {1,1,1,1,0,0,1}, {0,1,1,0,0,1,1},
  {1,0,1,1,0,1,1}, {1,0,1,1,1,1,1}, {1,1,1,0,0,0,0}, {1,1,1,1,1,1,1}, {1,1,1,1,0,1,1}
};
int son = 0;
int oldingi = HIGH;

void korsat(int n) {
  for (int i = 0; i < 7; i++) {
    digitalWrite(pinlar[i], raqam[n][i]);
  }
}

void setup() {
  for (int i = 0; i < 7; i++) pinMode(pinlar[i], OUTPUT);
  pinMode(TUGMA, INPUT_PULLUP);   // bosilmagan = HIGH
  Serial.begin(9600);
  korsat(0);
}

void loop() {
  int holat = digitalRead(TUGMA);
  if (oldingi == HIGH && holat == LOW) {   // bosilgan lahza
    son = (son + 1) % 10;
    korsat(son);
    Serial.println(son);
  }
  oldingi = holat;
  delay(20);
}`),

  ex('xato', '💥 Xato: rezistorsiz LED', 1, "Ataylab xato sxema: LED to'g'ridan-to'g'ri pinga ulangan. Simulyatsiyani ishga tushiring — nima bo'lishini va nima uchunligini ko'ring.", () => {
    const l = at('led', 'c10', { color: 'yellow' });
    return { parts: [...base(), l], wires: [W(U('D13'), H('a10'), GRN, [[140, -24], [330, -24]]), W(H('a11'), H('tm11'), BLK), TOPGND()] };
  }, `// Diqqat: bu sxemada rezistor yo'q!
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`),

  ex('bosh', '📄 Bo\'sh loyiha', 0, "Faqat Arduino UNO va breadboard. O'z sxemangizni 0 dan yig'ing.", () => ({ parts: base(), wires: PWR() }), `void setup() {
  // bir marta bajariladi
}

void loop() {
  // qayta-qayta bajariladi
}`)
];

// qo'shimcha misollar «Bo'sh loyiha» dan oldin
EXAMPLES.splice(EXAMPLES.length - 1, 0, ...MORE_EXAMPLES);
