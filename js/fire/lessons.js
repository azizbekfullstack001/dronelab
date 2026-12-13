// Yong'in laboratoriyasi: kodni 0 dan yozish — 8 qadam. Har qadam oldingisiga yangi qatorlar qo'shadi.
export function lessons(P) {
  const pn = k => (P[k] >= 14 ? 'A' + (P[k] - 14) : P[k]);
  const DEF_MOTOR = `#define ENA ${pn('ENA')}      // chap motorlar tezligi (PWM)
#define IN1 ${pn('IN1')}
#define IN2 ${pn('IN2')}
#define ENB ${pn('ENB')}      // o'ng motorlar tezligi (PWM)
#define IN3 ${pn('IN3')}
#define IN4 ${pn('IN4')}`;
  const DEF_FLAME = `#define OLOV_CHAP ${pn('OLOV_CHAP')}
#define OLOV_MARKAZ ${pn('OLOV_MARKAZ')}
#define OLOV_ONG ${pn('OLOV_ONG')}`;
  const DEF_REST = `#define TRIG ${pn('TRIG')}
#define ECHO ${pn('ECHO')}
#define SERVO_PIN ${pn('SERVO')}
#define NASOS ${pn('NASOS')}    // rele IN
#define BUZZER ${pn('BUZZER')}
#define LED ${pn('LED')}`;
  const MOTOR_FN = `// chap va o'ng tomon tezligi: -255 (orqaga) ... 255 (oldinga)
void motorlar(int chap, int ong) {
  digitalWrite(IN1, chap > 0);
  digitalWrite(IN2, chap < 0);
  analogWrite(ENA, abs(chap));
  digitalWrite(IN3, ong > 0);
  digitalWrite(IN4, ong < 0);
  analogWrite(ENB, abs(ong));
}

void oldinga() { motorlar(TEZLIK, TEZLIK); }
void orqaga()  { motorlar(-TEZLIK, -TEZLIK); }
void chapga()  { motorlar(-BURILISH, BURILISH); }
void onga()    { motorlar(BURILISH, -BURILISH); }
void toxta()   { motorlar(0, 0); }`;
  const SETUP_MOTOR = `  pinMode(ENA, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);`;
  const READ = `  int L = analogRead(OLOV_CHAP);
  int M = analogRead(OLOV_MARKAZ);
  int R = analogRead(OLOV_ONG);`;
  const SONAR_FN = `// oldindagi to'siqgacha masofa, sm
long masofa() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long t = pulseIn(ECHO, HIGH, 25000);
  if (t == 0) return 400;      // aks-sado kelmadi — oldi bo'sh
  return t / 58;
}`;

  const s1 = `// ===== Yong'in o'chiruvchi robot =====
// 1-qadam: pinlar va bo'sh dastur

${DEF_MOTOR}

void setup() {
  Serial.begin(9600);
${SETUP_MOTOR}
  Serial.println("Robot tayyor!");
}

void loop() {
}`;

  const s2 = `// ===== Yong'in o'chiruvchi robot =====
// 2-qadam: motorlarni boshqarish

${DEF_MOTOR}

#define TEZLIK 170     // oldinga yurish tezligi (0-255)
#define BURILISH 150   // joyida burilish tezligi

${MOTOR_FN}

void setup() {
  Serial.begin(9600);
${SETUP_MOTOR}
  Serial.println("Robot tayyor!");
}

void loop() {
  oldinga();
  delay(1500);
  chapga();
  delay(700);
  toxta();
  delay(1000);
}`;

  const s3 = `// ===== Yong'in o'chiruvchi robot =====
// 3-qadam: olov sensorlarini o'qish

${DEF_MOTOR}
${DEF_FLAME}

#define TEZLIK 170     // oldinga yurish tezligi (0-255)
#define BURILISH 150   // joyida burilish tezligi

${MOTOR_FN}

void setup() {
  Serial.begin(9600);
${SETUP_MOTOR}
  Serial.println("Robot tayyor!");
}

void loop() {
${READ}
  // olov qancha yaqin bo'lsa — qiymat shuncha KICHIK
  Serial.print("Chap: ");
  Serial.print(L);
  Serial.print("  Markaz: ");
  Serial.print(M);
  Serial.print("  O'ng: ");
  Serial.println(R);
  delay(300);
}`;

  const LOOP4 = `${READ}
  int eng = min(M, min(L, R));   // eng kuchli signal

  if (eng < SEZISH) {            // olov ko'rindi
    if (M == eng) {
      toxta();                   // olov to'g'ri oldinda
    } else if (L < R) {
      chapga();                  // olov chapda
    } else {
      onga();                    // olov o'ngda
    }
  } else {
    toxta();
  }
  delay(30);`;
  const s4 = `// ===== Yong'in o'chiruvchi robot =====
// 4-qadam: olovga qarab burilish

${DEF_MOTOR}
${DEF_FLAME}

#define TEZLIK 170     // oldinga yurish tezligi (0-255)
#define BURILISH 150   // joyida burilish tezligi
#define SEZISH 900     // bundan kichik — olov ko'rindi

${MOTOR_FN}

void setup() {
  Serial.begin(9600);
${SETUP_MOTOR}
  Serial.println("Robot tayyor!");
}

void loop() {
${LOOP4}
}`;

  const s5 = `// ===== Yong'in o'chiruvchi robot =====
// 5-qadam: olovga yaqinlashish

${DEF_MOTOR}
${DEF_FLAME}
#define BUZZER ${pn('BUZZER')}

#define TEZLIK 170     // oldinga yurish tezligi (0-255)
#define BURILISH 150   // joyida burilish tezligi
#define SEZISH 900     // bundan kichik — olov ko'rindi
#define YAQIN 260      // bundan kichik — olov purkash masofasida

${MOTOR_FN}

void setup() {
  Serial.begin(9600);
${SETUP_MOTOR}
  Serial.println("Robot tayyor!");
}

void loop() {
${READ}
  int eng = min(M, min(L, R));   // eng kuchli signal

  if (eng < SEZISH) {            // olov ko'rindi
    if (M == eng) {
      if (M < YAQIN) {
        toxta();                 // yetib keldik!
        tone(BUZZER, 2000, 100);
      } else {
        oldinga();               // olov oldinda — yaqinlashamiz
      }
    } else if (L < R) {
      chapga();
    } else {
      onga();
    }
  } else {
    toxta();
  }
  delay(30);
}`;

  const s6 = `// ===== Yong'in o'chiruvchi robot =====
// 6-qadam: nasos bilan o'chirish

${DEF_MOTOR}
${DEF_FLAME}
#define NASOS ${pn('NASOS')}    // rele IN
#define BUZZER ${pn('BUZZER')}

#define TEZLIK 170     // oldinga yurish tezligi (0-255)
#define BURILISH 150   // joyida burilish tezligi
#define SEZISH 900     // bundan kichik — olov ko'rindi
#define YAQIN 260      // bundan kichik — olov purkash masofasida
#define OCHDI 860      // markaz bundan katta bo'lsa — olov o'chgan

${MOTOR_FN}

void ochir() {
  toxta();
  tone(BUZZER, 2000, 200);
  digitalWrite(NASOS, HIGH);              // nasos yoqildi
  unsigned long boshi = millis();
  while (analogRead(OLOV_MARKAZ) < OCHDI && millis() - boshi < 10000) {
    delay(50);                            // olov o'chguncha purkaymiz
  }
  digitalWrite(NASOS, LOW);               // nasos o'chdi
  Serial.println("Olov o'chirildi!");
}

void setup() {
  Serial.begin(9600);
${SETUP_MOTOR}
  pinMode(NASOS, OUTPUT);
  digitalWrite(NASOS, LOW);
  Serial.println("Robot tayyor!");
}

void loop() {
${READ}
  int eng = min(M, min(L, R));   // eng kuchli signal

  if (eng < SEZISH) {            // olov ko'rindi
    if (M == eng) {
      if (M < YAQIN) {
        ochir();                 // yetib keldik — o'chiramiz!
      } else {
        oldinga();
      }
    } else if (L < R) {
      chapga();
    } else {
      onga();
    }
  } else {
    toxta();
  }
  delay(30);
}`;

  const s7 = `// ===== Yong'in o'chiruvchi robot =====
// 7-qadam: soplo servosi, qidirish va to'siqdan qochish

#include <Servo.h>
${DEF_MOTOR}
${DEF_FLAME}
#define TRIG ${pn('TRIG')}
#define ECHO ${pn('ECHO')}
#define SERVO_PIN ${pn('SERVO')}
#define NASOS ${pn('NASOS')}    // rele IN
#define BUZZER ${pn('BUZZER')}

#define TEZLIK 170     // oldinga yurish tezligi (0-255)
#define BURILISH 150   // joyida burilish tezligi
#define SEZISH 900     // bundan kichik — olov ko'rindi
#define YAQIN 260      // bundan kichik — olov purkash masofasida
#define OCHDI 860      // markaz bundan katta bo'lsa — olov o'chgan
#define TOSIQ 22       // sm — bundan yaqin to'siq bo'lsa burilamiz

Servo soplo;

${MOTOR_FN}

${SONAR_FN}

// soploni chapga-o'ngga burib purkash
void purka() {
  for (int a = 75; a <= 105; a += 5) { soplo.write(a); delay(40); }
  for (int a = 105; a >= 75; a -= 5) { soplo.write(a); delay(40); }
}

void ochir() {
  toxta();
  tone(BUZZER, 2000, 200);
  digitalWrite(NASOS, HIGH);
  unsigned long boshi = millis();
  while (analogRead(OLOV_MARKAZ) < OCHDI && millis() - boshi < 10000) {
    purka();
  }
  digitalWrite(NASOS, LOW);
  soplo.write(90);
  Serial.println("Olov o'chirildi!");
}

// olov ko'rinmasa: joyida aylanib qidirish, keyin xonada yurish
void qidir() {
  unsigned long t = millis() % 6000;
  if (t < 2500) {
    motorlar(-130, 130);          // joyida aylanib «qarash»
  } else if (masofa() < TOSIQ) {
    onga();                       // to'siq — burilamiz
    delay(350);
  } else {
    oldinga();
  }
}

void setup() {
  Serial.begin(9600);
${SETUP_MOTOR}
  pinMode(NASOS, OUTPUT);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  digitalWrite(NASOS, LOW);
  soplo.attach(SERVO_PIN);
  soplo.write(90);
  Serial.println("Robot tayyor!");
}

void loop() {
${READ}
  int eng = min(M, min(L, R));   // eng kuchli signal

  if (eng < SEZISH) {            // olov ko'rindi
    if (M == eng) {
      if (M < YAQIN) ochir();
      else if (masofa() < TOSIQ) onga();   // olov oldida to'siq
      else oldinga();
    } else if (L < R) {
      chapga();
    } else {
      onga();
    }
  } else {
    qidir();
  }
  delay(30);
}`;

  const s8 = `// ===== Yong'in o'chiruvchi robot =====
// 8-qadam: to'liq dastur — statistika, signal, hisobot

#include <Servo.h>
${DEF_MOTOR}
${DEF_FLAME}
${DEF_REST}

#define TEZLIK 170     // oldinga yurish tezligi (0-255)
#define BURILISH 150   // joyida burilish tezligi
#define SEZISH 900     // bundan kichik — olov ko'rindi
#define YAQIN 260      // bundan kichik — olov purkash masofasida
#define OCHDI 860      // markaz bundan katta bo'lsa — olov o'chgan
#define TOSIQ 22       // sm — bundan yaqin to'siq bo'lsa burilamiz

Servo soplo;
int ochirildi = 0;               // o'chirilgan olovlar soni
unsigned long nasosVaqt = 0;     // nasos jami ishlagan vaqt, ms

${MOTOR_FN}

${SONAR_FN}

// soploni chapga-o'ngga burib purkash
void purka() {
  for (int a = 75; a <= 105; a += 5) { soplo.write(a); delay(40); }
  for (int a = 105; a >= 75; a -= 5) { soplo.write(a); delay(40); }
}

void signal() {
  digitalWrite(LED, HIGH);
  tone(BUZZER, 2500, 120);
  delay(150);
  tone(BUZZER, 1800, 120);
  delay(150);
}

void ochir() {
  toxta();
  Serial.println("!!! OLOV TOPILDI — o'chirish boshlandi");
  signal();
  digitalWrite(NASOS, HIGH);
  unsigned long boshi = millis();
  while (analogRead(OLOV_MARKAZ) < OCHDI && millis() - boshi < 10000) {
    purka();
  }
  digitalWrite(NASOS, LOW);
  soplo.write(90);
  digitalWrite(LED, LOW);
  nasosVaqt = nasosVaqt + (millis() - boshi);
  ochirildi++;
  Serial.print("Olov o'chirildi! Jami: ");
  Serial.print(ochirildi);
  int ml = nasosVaqt / 40;        // 25 ml/s = 1 ml / 40 ms
  Serial.print("   suv sarfi ~ ");
  Serial.print(ml);
  Serial.println(" ml");
  tone(BUZZER, 1200, 300);
}

void qidir() {
  unsigned long t = millis() % 6000;
  if (t < 2500) {
    motorlar(-130, 130);          // joyida aylanib «qarash»
  } else if (masofa() < TOSIQ) {
    onga();                       // to'siq — burilamiz
    delay(350);
  } else {
    oldinga();
  }
}

void setup() {
  Serial.begin(9600);
${SETUP_MOTOR}
  pinMode(NASOS, OUTPUT);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED, OUTPUT);
  digitalWrite(NASOS, LOW);
  soplo.attach(SERVO_PIN);
  soplo.write(90);
  Serial.println("Yong'in o'chiruvchi robot tayyor!");
  tone(BUZZER, 1000, 200);
  delay(500);
}

void loop() {
${READ}
  int eng = min(M, min(L, R));   // eng kuchli signal

  if (eng < SEZISH) {            // olov ko'rindi
    if (M == eng) {
      if (M < YAQIN) ochir();
      else if (masofa() < TOSIQ) onga();   // olov oldida to'siq
      else oldinga();
    } else if (L < R) {
      chapga();
    } else {
      onga();
    }
  } else {
    qidir();
  }
  delay(30);
}`;

  return [
    { title: "Pinlar va bo'sh dastur", code: s1, text: "Har bir Arduino dasturida ikkita funksiya bor: <code>setup()</code> — yoqilganda bir marta, <code>loop()</code> — qayta-qayta bajariladi.<br><br><code>#define ENA 5</code> — pin raqamiga nom beramiz: kod o'qishga oson bo'ladi, simni boshqa pinga ko'chirsangiz — faqat shu qatorni o'zgartirasiz.<br><br>L298N ning 6 ta boshqaruv pinini <code>OUTPUT</code> qilamiz.", try: "Robotda sinang — Serial monitorda «Robot tayyor!» yozuvi chiqadi, robot esa joyida turadi." },
    { title: 'Motorlarni boshqarish', code: s2, text: "<code>motorlar(chap, ong)</code> funksiyasi ikkala tomon tezligini −255…255 oralig'ida oladi. Ishora — yo'nalish (<code>IN1/IN2</code>), kattaligi — PWM tezlik (<code>analogWrite(ENA, …)</code>).<br><br><code>chap > 0</code> ifodasi <code>true/false</code> (1/0) beradi — bu IN1 ga HIGH yoki LOW yozadi.<br><br>Joyida burilish: bir tomon oldinga, ikkinchisi orqaga.", try: "Robot 1.5 s oldinga yuradi, chapga buriladi va to'xtaydi — takrorlanadi. TEZLIK ni 60 dan kichik qilib ko'ring: motorlar «g'uvillaydi», lekin qo'zg'almaydi (o'lik zona)." },
    { title: "Olov sensorlarini o'qish", code: s3, text: "3 ta sensor <code>analogRead()</code> bilan o'qiladi: 0…1023.<br><br>Diqqat: olov sensorida <b>olov qancha yaqin bo'lsa, qiymat shuncha kichik</b> (≈1000 — olov yo'q, ≈100 — juda yaqin).<br><br>Motor kodi hali ham bor, lekin <code>loop()</code> uni chaqirmaydi.", try: "Robot turgan joyida sensorlar qiymatini Serial monitorga chiqaradi. Robotni qo'lda boshqarib (WASD) olovga yaqinlashtiring — qiymatlar qanday o'zgaradi?" },
    { title: 'Olovga qarab burilish', code: s4, text: "Uchta qiymatdan eng kichigini topamiz: <code>min(M, min(L, R))</code>. U <code>SEZISH</code> (900) dan kichik bo'lsa — olov ko'rindi.<br><br>Qaror: markaz eng kichik → olov to'g'rida; aks holda chap yoki o'ngga buriladi. Bu oddiy <b>teskari aloqa</b>: robot olov markazga kelguncha buriladi.", try: "Olov robotdan chapda yoki o'ngda bo'lsa, robot unga qarab buriladi va to'xtaydi." },
    { title: 'Olovga yaqinlashish', code: s5, text: "Olov markazda bo'lsa — <code>oldinga()</code>. Markaziy sensor <code>YAQIN</code> (260) dan kichik bo'lsa — yetib keldik: to'xtab, signal beramiz.<br><br>260 ≈ 40 sm (kuchli olovda). Soplo suvni ≈ 60 sm ga otadi — masofa yetarli, robot esa olovga juda yaqinlashib qizib ketmaydi.", try: "Robot olovga burilib, unga yaqinlashadi va 40 sm atrofida to'xtab, «pip» deydi." },
    { title: "Nasos bilan o'chirish", code: s6, text: "<code>ochir()</code> funksiyasi: to'xtaydi, relega HIGH beradi (nasos yoqiladi), olov o'chguncha kutadi.<br><br><code>while</code> sharti ikki qismdan iborat: olov hali bor (<code>&lt; OCHDI</code>) <b>va</b> 10 soniyadan oshmadi. Ikkinchi shart — <b>himoya</b>: sensor buzilsa, robot suvni behuda to'kib yubormaydi.", try: "Robot olovga yetib, nasosni yoqadi. Soplo faqat oldinga qaraydi — olov biroz chetda bo'lsa, ko'p suv behuda ketadi. Statistikada «aniqlik» ni kuzating." },
    { title: "Purkash, qidirish, to'siqlar", code: s7, text: "<b>Servo</b> soploni 75°…105° oralig'ida burib turadi — suv olovni «supuradi».<br><br><b>Qidirish:</b> olov ko'rinmasa, robot 2.5 s joyida aylanib «qaraydi», keyin xona bo'ylab yuradi. <code>millis() % 6000</code> — har 6 soniyada takrorlanadigan vaqt.<br><br><b>HC-SR04:</b> oldida 22 sm dan yaqin to'siq bo'lsa, o'ngga buriladi.", try: "«3 ta olov» ssenariysini tanlang: robot xonani aylanib, olovlarni birin-ketin topadi va o'chiradi." },
    { title: "To'liq dastur: statistika", code: s8, text: "Yakuniy qo'shimchalar: o'chirilgan olovlar hisoblagichi, nasos ishlagan vaqt (suv sarfi = vaqt × 25 ml/s), LED va ikki tonli signal, Serial hisobot.<br><br>Endi «Ishga tushirish» bo'limida turli ssenariylarni sinang. <b>Quyosh nuri tuzog'i</b> da robot nima uchun derazaga borishini o'ylab ko'ring — haqiqiy olov «miltillaydi», quyosh esa yo'q!", try: "Barcha ssenariylarni sinang va natijalarni solishtiring: vaqt, suv sarfi, aniqlik. SEZISH, YAQIN, TEZLIK ni o'zgartirib, natijani yaxshilang." }
  ];
}
