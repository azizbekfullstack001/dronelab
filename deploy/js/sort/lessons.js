// Saralash laboratoriyasi: kodni 0 dan yozish darsi — har bosqich oldingisiga yangi qism qo'shadi
import { DEFAULT_PINS, DEFAULT_CALIB } from './geom.js';

const pad = (s, n) => s + ' '.repeat(Math.max(1, n - s.length));

function pinDefs(P, keys) {
  const D = {
    BELT: ['BELT', 'konveyer motori (MOSFET, PWM)'], IR: ['IR', 'IR sensor: LOW = buyum bor'], S2: ['S2', 'TCS3200 filtr tanlash'], S3: ['S3', 'TCS3200 filtr tanlash'],
    OUT: ['OUT', 'TCS3200 chiqishi (chastota)'], ASOS: ['ASOS_PIN', 'asos servosi'], YELKA: ['YELKA_PIN', 'yelka servosi'], TIRSAK: ['TIRSAK_PIN', 'tirsak servosi'],
    QISQICH: ['QISQICH_PIN', 'qisqich servosi'], BUZZER: ['BUZZER', 'buzzer']
  };
  return keys.map(k => pad(`#define ${D[k][0]} ${P[k]}`, 24) + `// ${D[k][1]}`).join('\n');
}
function calibDefs(C) {
  return [
    pad(`#define OLISH_ASOS ${C.pick.b}`, 26) + '// olish nuqtasi (5-bosqich)',
    `#define OLISH_YELKA ${C.pick.s}`, `#define OLISH_TIRSAK ${C.pick.e}`,
    pad(`#define TASH_YELKA ${C.carry.s}`, 26) + '// tashish holati',
    `#define TASH_TIRSAK ${C.carry.e}`,
    pad(`#define OCHIQ ${C.open}`, 26) + '// qisqich ochiq / yopiq',
    `#define YOPIQ ${C.close}`
  ].join('\n');
}

const FILTR = `
// TCS3200: bitta filtr orqali o'lchash
int filtr(int s2, int s3) {
  digitalWrite(S2, s2);
  digitalWrite(S3, s3);
  delay(5);                  // filtr almashguncha kutamiz
  return pulseIn(OUT, LOW);  // impuls uzunligi, mks
}

void rangOqi() {
  r = filtr(LOW, LOW);       // qizil filtr
  g = filtr(HIGH, HIGH);     // yashil filtr
  b = filtr(LOW, HIGH);      // ko'k filtr
  Serial.print("R=");
  Serial.print(r);
  Serial.print(" G=");
  Serial.print(g);
  Serial.print(" B=");
  Serial.println(b);
}`;

const ANIQLA = `
// Kichik qiymat = shu rangdagi yorug'lik ko'p qaytgan
int rangAniqla() {
  if (r < 30 && g < 30 && b < 30) return -1;  // oq: hammasi yorug'
  if (r < 30 && g < 30) return 3;             // sariq = qizil + yashil
  if (r < g && r < b) return 0;               // qizil
  if (g < r && g < b) return 1;               // yashil
  if (b < r && b < g) return 2;               // ko'k
  return -1;                                  // noma'lum
}`;

const SEKIN = `
// Servoni sekin (silliq) burish: 1 gradusdan
void sekin(Servo &s, int maqsad) {
  int hozir = s.read();
  while (hozir != maqsad) {
    if (hozir < maqsad) hozir++;
    else hozir--;
    s.write(hozir);
    delay(6);
  }
}

void uyga() {
  qisqich.write(OCHIQ);
  sekin(yelka, TASH_YELKA);
  sekin(tirsak, TASH_TIRSAK);
  sekin(asos, OLISH_ASOS);
}`;

const OLIBQOY = `
void olibQoy(int quti) {
  qisqich.write(OCHIQ);
  delay(200);
  sekin(asos, OLISH_ASOS);         // lentaga burilish
  sekin(tirsak, OLISH_TIRSAK);     // pastga tushish
  sekin(yelka, OLISH_YELKA);
  qisqich.write(YOPIQ);            // ushlash
  delay(400);
  sekin(yelka, TASH_YELKA);        // ko'tarish
  sekin(tirsak, TASH_TIRSAK);
  sekin(asos, qutiBurchak[quti]);  // quti tomon burilish
  qisqich.write(OCHIQ);            // qo'yib yuborish
  delay(400);
  sekin(asos, OLISH_ASOS);         // qaytish
}`;

const EKRAN = `
void ekranniYangila() {
  lcd.clear();
  lcd.setCursor(0, 0);             // 1-qator: ranglar bo'yicha
  lcd.print("Q"); lcd.print(soni[0]);
  lcd.print(" Y"); lcd.print(soni[1]);
  lcd.print(" K"); lcd.print(soni[2]);
  lcd.print(" S"); lcd.print(soni[3]);
  lcd.setCursor(0, 1);             // 2-qator: jami
  lcd.print("Jami:"); lcd.print(jami);
  lcd.print(" Boshqa:"); lcd.print(boshqa);
  Serial.print("Statistika: ");
  for (int i = 0; i < 4; i++) {
    Serial.print(nomlar[i]); Serial.print("="); Serial.print(soni[i]); Serial.print(" ");
  }
  Serial.print("Boshqa="); Serial.println(boshqa);
}`;

export function lessons(P = DEFAULT_PINS, C = DEFAULT_CALIB) {
  const qb = `int qutiBurchak[4] = {${C.bins.join(', ')}};  // qizil, yashil, ko'k, sariq`;
  return [
    {
      title: "Arduino dasturining tuzilishi",
      text: `Har bir Arduino dasturi ikki funksiyadan iborat:<br><b>setup()</b> — quvvat berilganda <u>bir marta</u> bajariladi (sozlash).<br><b>loop()</b> — keyin <u>to'xtovsiz qayta-qayta</u> bajariladi (asosiy ish).<br><br><code>//</code> dan keyingi matn — izoh, kompyuter uni o'qimaydi.`,
      try: "Hali hech narsa sodir bo'lmaydi — dastur bo'sh.",
      code: `// Rang bo'yicha saralovchi robot
// Muallif: ...

void setup() {
  // bir marta bajariladi
}

void loop() {
  // qayta-qayta bajariladi
}
`
    },
    {
      title: "Konveyerni yurgizish (PWM)",
      text: `<b>#define BELT ${P.BELT}</b> — pin raqamiga nom beramiz. Kod o'qilishi oson bo'ladi va pin o'zgarsa, faqat bitta joyni tuzatamiz.<br><b>pinMode(BELT, OUTPUT)</b> — pin chiqish rejimida.<br><b>analogWrite(BELT, 180)</b> — PWM: pin sekundiga ~1000 marta yoqilib-o'chiriladi, 180/255 = 70% vaqt yoqiq. Motor o'rtacha kuchlanishni «sezadi» va shunga mos tezlikda aylanadi.`,
      try: "Konveyer yuradi, buyumlar oxirigacha borib chiqindi qutisiga tushadi. TEZLIK ni 60 qilib ko'ring — motor qo'zg'almaydi (o'lik zona)!",
      code: `// Rang bo'yicha saralovchi robot
// Muallif: ...

${pinDefs(P, ['BELT'])}
${pad('#define TEZLIK 180', 24)}// konveyer tezligi (0..255)

void setup() {
  pinMode(BELT, OUTPUT);
  analogWrite(BELT, TEZLIK);   // konveyerni yurgizamiz
}

void loop() {
  // qayta-qayta bajariladi
}
`
    },
    {
      title: "IR sensor: buyum kelganini sezish",
      text: `<b>digitalRead(IR)</b> sensor holatini o'qiydi: buyum bo'lsa <b>LOW</b> (0), bo'lmasa <b>HIGH</b> (1).<br><b>if (...) { }</b> — shart: qavs ichidagi gap to'g'ri bo'lsa, figurali qavs ichi bajariladi. <code>==</code> — taqqoslash (bitta <code>=</code> — qiymat berish, adashtirmang!).<br><b>Serial.println()</b> — kompyuterga xabar yuboradi (Serial monitorda ko'rinadi).`,
      try: "Buyum sensorga yetganda konveyer 2 soniya to'xtaydi va Serial monitorda «Buyum keldi!» chiqadi.",
      code: `// Rang bo'yicha saralovchi robot
// Muallif: ...

${pinDefs(P, ['BELT', 'IR'])}
${pad('#define TEZLIK 180', 24)}// konveyer tezligi (0..255)

void setup() {
  Serial.begin(9600);          // kompyuter bilan aloqa
  pinMode(BELT, OUTPUT);
  pinMode(IR, INPUT);
  analogWrite(BELT, TEZLIK);   // konveyerni yurgizamiz
}

void loop() {
  if (digitalRead(IR) == LOW) {     // buyum keldi
    analogWrite(BELT, 0);           // konveyerni to'xtatamiz
    Serial.println("Buyum keldi!");
    delay(2000);
    analogWrite(BELT, TEZLIK);
    while (digitalRead(IR) == LOW) {   // buyum o'tib ketguncha
      delay(10);
    }
  }
}
`
    },
    {
      title: "Rang sensori: R, G, B ni o'lchash",
      text: `<b>O'z funksiyamizni yozamiz.</b> <code>int filtr(int s2, int s3)</code> — ikki parametr oladi va butun son qaytaradi (<code>return</code>).<br>S2/S3 bilan filtr tanlanadi, <b>pulseIn(OUT, LOW)</b> esa sensor chiqaradigan impuls uzunligini mikrosekundlarda o'lchaydi.<br><b>Muhim:</b> yorug'lik ko'p → impuls <u>qisqa</u> (kichik son). Qizil buyumda <code>r</code> kichik, <code>g</code> va <code>b</code> katta bo'ladi.<br><code>int r, g, b;</code> — global o'zgaruvchilar: barcha funksiyalar ko'radi.`,
      try: "Har buyumda Serial monitorga R, G, B qiymatlari chiqadi. Turli rangli buyumlar uchun sonlarni solishtiring — qaysi son eng kichik?",
      code: `// Rang bo'yicha saralovchi robot
// Muallif: ...

${pinDefs(P, ['BELT', 'IR', 'S2', 'S3', 'OUT'])}
${pad('#define TEZLIK 180', 24)}// konveyer tezligi (0..255)

int r, g, b;                   // o'lchangan qiymatlar

void setup() {
  Serial.begin(9600);          // kompyuter bilan aloqa
  pinMode(BELT, OUTPUT);
  pinMode(IR, INPUT);
  pinMode(S2, OUTPUT);
  pinMode(S3, OUTPUT);
  pinMode(OUT, INPUT);
  analogWrite(BELT, TEZLIK);   // konveyerni yurgizamiz
}

void loop() {
  if (digitalRead(IR) == LOW) {     // buyum keldi
    analogWrite(BELT, 0);           // konveyerni to'xtatamiz
    delay(300);
    rangOqi();
    delay(1500);
    analogWrite(BELT, TEZLIK);
    while (digitalRead(IR) == LOW) {   // buyum o'tib ketguncha
      delay(10);
    }
  }
}
${FILTR}
`
    },
    {
      title: "Rangni aniqlash: qaror qabul qilish",
      text: `<b>rangAniqla()</b> uchta sonni solishtirib, rang raqamini qaytaradi: 0 — qizil, 1 — yashil, 2 — ko'k, 3 — sariq, −1 — noma'lum.<br><code>&&</code> — «va» (ikkala shart ham to'g'ri bo'lsin).<br><b>Sariq</b> = qizil + yashil yorug'lik, shuning uchun sariqda <code>r</code> ham <code>g</code> ham kichik. <b>Oq</b> — uchala rang ham qaytadi.<br><code>String nomlar[4]</code> — massiv: 4 ta matn bitta nom ostida, <code>nomlar[0]</code> — birinchisi.`,
      try: "Serial monitorda har buyum uchun «Rang: Qizil» kabi natija chiqadi. Chegarani (30) o'zgartirib ko'ring — xato aniqlash boshlanadi.",
      code: `// Rang bo'yicha saralovchi robot
// Muallif: ...

${pinDefs(P, ['BELT', 'IR', 'S2', 'S3', 'OUT'])}
${pad('#define TEZLIK 180', 24)}// konveyer tezligi (0..255)

String nomlar[4] = {"Qizil", "Yashil", "Ko'k", "Sariq"};
int r, g, b;                   // o'lchangan qiymatlar

void setup() {
  Serial.begin(9600);          // kompyuter bilan aloqa
  pinMode(BELT, OUTPUT);
  pinMode(IR, INPUT);
  pinMode(S2, OUTPUT);
  pinMode(S3, OUTPUT);
  pinMode(OUT, INPUT);
  analogWrite(BELT, TEZLIK);   // konveyerni yurgizamiz
}

void loop() {
  if (digitalRead(IR) == LOW) {     // buyum keldi
    analogWrite(BELT, 0);           // konveyerni to'xtatamiz
    delay(300);
    rangOqi();
    int rang = rangAniqla();
    if (rang >= 0) {
      Serial.print("Rang: ");
      Serial.println(nomlar[rang]);
    } else {
      Serial.println("Noma'lum rang");
    }
    delay(1000);
    analogWrite(BELT, TEZLIK);
    while (digitalRead(IR) == LOW) {   // buyum o'tib ketguncha
      delay(10);
    }
  }
}
${FILTR}
${ANIQLA}
`
    },
    {
      title: "Robot qo'lni ulash: Servo kutubxonasi",
      text: `<b>#include &lt;Servo.h&gt;</b> — tayyor kutubxonani ulaymiz.<br><b>Servo asos, yelka, ...;</b> — 4 ta servo obyekti. <b>attach(pin)</b> — qaysi pinga ulanganini aytadi, <b>write(burchak)</b> — burchakka buradi.<br><b>sekin()</b> funksiyasi servoni birdan emas, 1 gradusdan buradi — qo'l silkinmaydi va buyum tushib ketmaydi. <code>Servo &amp;s</code> — servo «havola» orqali uzatiladi.<br>Burchaklar 5-bosqichdagi kalibrlashdan olingan.`,
      try: "Ishga tushganda qo'l «uy» holatiga keladi. Konveyer avvalgidek ishlaydi — qo'l hali buyum olmaydi.",
      code: `// Rang bo'yicha saralovchi robot
// Muallif: ...
#include <Servo.h>

${pinDefs(P, ['BELT', 'IR', 'S2', 'S3', 'OUT', 'ASOS', 'YELKA', 'TIRSAK', 'QISQICH'])}
${pad('#define TEZLIK 180', 24)}// konveyer tezligi (0..255)

${calibDefs(C)}

Servo asos, yelka, tirsak, qisqich;
String nomlar[4] = {"Qizil", "Yashil", "Ko'k", "Sariq"};
int r, g, b;                   // o'lchangan qiymatlar

void setup() {
  Serial.begin(9600);          // kompyuter bilan aloqa
  pinMode(BELT, OUTPUT);
  pinMode(IR, INPUT);
  pinMode(S2, OUTPUT);
  pinMode(S3, OUTPUT);
  pinMode(OUT, INPUT);

  asos.attach(ASOS_PIN);
  yelka.attach(YELKA_PIN);
  tirsak.attach(TIRSAK_PIN);
  qisqich.attach(QISQICH_PIN);
  uyga();                      // boshlang'ich holat

  analogWrite(BELT, TEZLIK);   // konveyerni yurgizamiz
}

void loop() {
  if (digitalRead(IR) == LOW) {     // buyum keldi
    analogWrite(BELT, 0);           // konveyerni to'xtatamiz
    delay(300);
    rangOqi();
    int rang = rangAniqla();
    if (rang >= 0) {
      Serial.print("Rang: ");
      Serial.println(nomlar[rang]);
    } else {
      Serial.println("Noma'lum rang");
    }
    delay(1000);
    analogWrite(BELT, TEZLIK);
    while (digitalRead(IR) == LOW) {   // buyum o'tib ketguncha
      delay(10);
    }
  }
}
${FILTR}
${ANIQLA}
${SEKIN}
`
    },
    {
      title: "Olib-joylash: buyumni qutiga qo'yish",
      text: `<b>olibQoy(quti)</b> — robotning asosiy harakati: lentaga burilish → pastga tushish → ushlash → ko'tarish → quti tomon burilish → qo'yib yuborish → qaytish.<br><b>qutiBurchak[]</b> massivi har bir quti uchun asos burchagini saqlaydi: rang raqami = massiv indeksi.<br>Noma'lum rangli buyum (oq) olinmaydi — u lenta oxiridagi chiqindi qutisiga ketadi.`,
      try: "Robot endi haqiqatan saralaydi! Statistika panelida qaysi qutiga nechta buyum tushganini kuzating.",
      code: `// Rang bo'yicha saralovchi robot
// Muallif: ...
#include <Servo.h>

${pinDefs(P, ['BELT', 'IR', 'S2', 'S3', 'OUT', 'ASOS', 'YELKA', 'TIRSAK', 'QISQICH'])}
${pad('#define TEZLIK 180', 24)}// konveyer tezligi (0..255)

${calibDefs(C)}

Servo asos, yelka, tirsak, qisqich;
${qb}
String nomlar[4] = {"Qizil", "Yashil", "Ko'k", "Sariq"};
int r, g, b;                   // o'lchangan qiymatlar

void setup() {
  Serial.begin(9600);          // kompyuter bilan aloqa
  pinMode(BELT, OUTPUT);
  pinMode(IR, INPUT);
  pinMode(S2, OUTPUT);
  pinMode(S3, OUTPUT);
  pinMode(OUT, INPUT);

  asos.attach(ASOS_PIN);
  yelka.attach(YELKA_PIN);
  tirsak.attach(TIRSAK_PIN);
  qisqich.attach(QISQICH_PIN);
  uyga();                      // boshlang'ich holat

  analogWrite(BELT, TEZLIK);   // konveyerni yurgizamiz
}

void loop() {
  if (digitalRead(IR) == LOW) {     // buyum keldi
    analogWrite(BELT, 0);           // konveyerni to'xtatamiz
    delay(300);
    rangOqi();
    int rang = rangAniqla();
    if (rang >= 0) {
      Serial.print("Rang: ");
      Serial.println(nomlar[rang]);
      olibQoy(rang);                // qutiga joylash
    } else {
      Serial.println("Noma'lum rang - o'tkazib yuboramiz");
      analogWrite(BELT, TEZLIK);
      while (digitalRead(IR) == LOW) {   // buyum o'tib ketguncha
        delay(10);
      }
    }
    analogWrite(BELT, TEZLIK);
  }
}
${FILTR}
${ANIQLA}
${SEKIN}
${OLIBQOY}
`
    },
    {
      title: "Statistika: hisoblagichlar, LCD ekran va ovoz",
      text: `<b>int soni[4]</b> — har rang uchun hisoblagich. <code>soni[rang]++</code> — bittaga oshirish.<br><b>LiquidCrystal_I2C lcd(0x27, 16, 2)</b> — 16×2 ekran, I2C manzili 0x27. <b>setCursor(ustun, qator)</b> — yozish joyi, <b>print()</b> — yozish.<br><b>tone(BUZZER, chastota, ms)</b> — har rangga o'z ovozi: 800, 1100, 1400, 1700 Hz.<br>Robot endi nechta buyumni qaysi qutiga qo'yganini <u>o'zi aytadi</u>: LCD da va Serial monitorda.`,
      try: "Tayyor dastur! LCD ekran va Serial monitordagi robot hisobini simulyatorning o'z statistikasi bilan solishtiring — ular mos kelishi kerak.",
      code: `// Rang bo'yicha saralovchi robot
// Muallif: ...
#include <Servo.h>
#include <LiquidCrystal_I2C.h>

${pinDefs(P, ['BELT', 'IR', 'S2', 'S3', 'OUT', 'ASOS', 'YELKA', 'TIRSAK', 'QISQICH', 'BUZZER'])}
${pad('#define TEZLIK 180', 24)}// konveyer tezligi (0..255)

${calibDefs(C)}

Servo asos, yelka, tirsak, qisqich;
LiquidCrystal_I2C lcd(0x27, 16, 2);
${qb}
String nomlar[4] = {"Qizil", "Yashil", "Ko'k", "Sariq"};
int soni[4] = {0, 0, 0, 0};    // har rang bo'yicha hisob
int boshqa = 0;                // noma'lum ranglar
int jami = 0;
int r, g, b;                   // o'lchangan qiymatlar

void setup() {
  Serial.begin(9600);          // kompyuter bilan aloqa
  pinMode(BELT, OUTPUT);
  pinMode(IR, INPUT);
  pinMode(S2, OUTPUT);
  pinMode(S3, OUTPUT);
  pinMode(OUT, INPUT);
  pinMode(BUZZER, OUTPUT);

  asos.attach(ASOS_PIN);
  yelka.attach(YELKA_PIN);
  tirsak.attach(TIRSAK_PIN);
  qisqich.attach(QISQICH_PIN);
  uyga();                      // boshlang'ich holat

  lcd.init();
  lcd.backlight();
  lcd.print("Saralash robot");
  lcd.setCursor(0, 1);
  lcd.print("Tayyor!");

  analogWrite(BELT, TEZLIK);   // konveyerni yurgizamiz
}

void loop() {
  if (digitalRead(IR) == LOW) {     // buyum keldi
    analogWrite(BELT, 0);           // konveyerni to'xtatamiz
    delay(300);
    rangOqi();
    int rang = rangAniqla();
    if (rang >= 0) {
      Serial.print("Rang: ");
      Serial.println(nomlar[rang]);
      olibQoy(rang);                // qutiga joylash
      soni[rang]++;
      tone(BUZZER, 800 + rang * 300, 120);
    } else {
      Serial.println("Noma'lum rang - o'tkazib yuboramiz");
      boshqa++;
      analogWrite(BELT, TEZLIK);
      while (digitalRead(IR) == LOW) {   // buyum o'tib ketguncha
        delay(10);
      }
    }
    jami++;
    ekranniYangila();
    analogWrite(BELT, TEZLIK);
  }
}
${FILTR}
${ANIQLA}
${SEKIN}
${OLIBQOY}
${EKRAN}
`
    }
  ];
}

// Qatorlar bo'yicha farq (LCS): eski → yangi kod, animatsiya uchun amallar ro'yxati
export function lineDiff(a, b) {
  const A = a.split('\n'), B = b.split('\n');
  const n = A.length, m = B.length;
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ops = []; let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) { ops.push({ t: 'keep', s: A[i] }); i++; j++; }
    else if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) { ops.push({ t: 'add', s: B[j] }); j++; }
    else { ops.push({ t: 'del', s: A[i] }); i++; }
  }
  return ops;
}
