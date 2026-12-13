// Tayyor Arduino dasturlari (o'zbekcha izohlar bilan)
const PINS = `// ---- Pinlar (Ulash bo'limidagi sxemaga mos bo'lishi kerak) ----
#define ENA 5      // chap motorlar tezligi (PWM)
#define IN1 7      // chap motorlar yo'nalishi
#define IN2 8
#define IN3 9      // o'ng motorlar yo'nalishi
#define IN4 10
#define ENB 6      // o'ng motorlar tezligi (PWM)
#define TRIG 12    // ultratovush sensori: yuborish
#define ECHO 11    // ultratovush sensori: qabul qilish
#define SERVO_PIN 3
#define BUZZER 2
#define LED 13
`;

const MOTOR_FUNCS = `
// ---- Motor funksiyalari ----
void chapMotor(int tezlik) {          // -255 ... 255
  digitalWrite(IN1, tezlik > 0 ? HIGH : LOW);
  digitalWrite(IN2, tezlik < 0 ? HIGH : LOW);
  analogWrite(ENA, abs(tezlik));
}

void onggMotor(int tezlik) {
  digitalWrite(IN3, tezlik > 0 ? HIGH : LOW);
  digitalWrite(IN4, tezlik < 0 ? HIGH : LOW);
  analogWrite(ENB, abs(tezlik));
}

void yur(int chap, int ong) {
  chapMotor(chap);
  onggMotor(ong);
}

void toxta() {
  yur(0, 0);
}
`;

const SONAR_FUNC = `
// ---- Masofani o'lchash (sm) ----
long masofaOlch() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);          // 10 mikrosekundlik impuls
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long vaqt = pulseIn(ECHO, HIGH, 30000);  // aks-sado qaytguncha vaqt (mks)
  if (vaqt == 0) return 400;         // hech narsa topilmadi
  return vaqt / 58;                  // 343 m/s → 58 mks = 1 sm (borib-kelish)
}
`;

const SETUP_ALL = `
void setup() {
  Serial.begin(9600);
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT); pinMode(LED, OUTPUT);
  boshQism.attach(SERVO_PIN);
  boshQism.write(90);                // sensor oldinga qaraydi
  Serial.println("Robot tayyor!");
  delay(500);
}
`;

export const EXAMPLES = [
  {
    name: "1. To'siqdan qochish (servo bilan)",
    desc: "Robot oldinga yuradi. 22 sm dan yaqin to'siq ko'rsa, to'xtaydi, signal beradi, sensorni chapga va o'ngga burib qaraydi va ochiq tomonga buriladi.",
    code: `#include <Servo.h>
${PINS}
#define TOXTASH_MASOFA 22   // sm
#define TEZLIK 170

Servo boshQism;
${MOTOR_FUNCS}${SONAR_FUNC}${SETUP_ALL}
void loop() {
  long d = masofaOlch();
  Serial.print("Masofa: ");
  Serial.print(d);
  Serial.println(" sm");

  if (d > TOXTASH_MASOFA) {
    // Yo'l ochiq — oldinga
    digitalWrite(LED, LOW);
    yur(TEZLIK, TEZLIK);
    delay(60);
  } else {
    // To'siq! To'xtab, atrofga qaraymiz
    toxta();
    digitalWrite(LED, HIGH);
    tone(BUZZER, 1500, 150);
    Serial.println("To'siq! Atrofga qarayapman...");

    boshQism.write(160);     // chapga qara
    delay(400);
    long chap = masofaOlch();
    boshQism.write(20);      // o'ngga qara
    delay(500);
    long ong = masofaOlch();
    boshQism.write(90);
    delay(250);

    Serial.print("Chap: "); Serial.print(chap);
    Serial.print(" sm, O'ng: "); Serial.print(ong); Serial.println(" sm");

    yur(-150, -150);         // biroz orqaga
    delay(300);
    if (chap > ong) {
      Serial.println("Chapga burilaman");
      yur(-170, 170);
    } else {
      Serial.println("O'ngga burilaman");
      yur(170, -170);
    }
    delay(350);
    toxta();
    delay(100);
  }
}
`
  },
  {
    name: '2. Oddiy harakat (kvadrat chizish)',
    desc: "Robot oldinga yuradi va 90° buriladi — 4 marta takrorlab kvadrat chizadi. Burilish vaqtini o'zgartirib, aniq 90° ni toping!",
    code: `${PINS}
${MOTOR_FUNCS}
void setup() {
  Serial.begin(9600);
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  Serial.println("Kvadrat chizamiz");
}

void loop() {
  for (int i = 1; i <= 4; i++) {
    Serial.print(i);
    Serial.println("-tomon: oldinga");
    yur(200, 200);
    delay(1500);
    Serial.println("Burilish");
    yur(200, -200);
    delay(420);          // shu qiymatni sozlang
    toxta();
    delay(300);
  }
  toxta();
  Serial.println("Tugadi. 3 soniya dam.");
  delay(3000);
}
`
  },
  {
    name: '3. Chiroq va musiqa',
    desc: "LED miltillaydi va buzzer kichik kuy chaladi. tone() chastota (Hz) va davomiylik (ms) oladi.",
    code: `${PINS}
int notalar[] = {262, 294, 330, 349, 392, 440, 494, 523};  // Do Re Mi Fa Sol Lya Si Do
int uzunlik = 8;

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  for (int i = 0; i < uzunlik; i++) {
    digitalWrite(LED, HIGH);
    tone(BUZZER, notalar[i], 200);
    Serial.print("Nota: ");
    Serial.print(notalar[i]);
    Serial.println(" Hz");
    delay(250);
    digitalWrite(LED, LOW);
    delay(50);
  }
  noTone(BUZZER);
  delay(1000);
}
`
  },
  {
    name: "4. Masofa o'lchagich (parktronik)",
    desc: "Robot joyida turadi. Qo'lda (WASD) haydab to'siqqa yaqinlashing: masofa kamaygan sari buzzer tezroq chiyillaydi — avtomobil parktroniki kabi.",
    code: `${PINS}${SONAR_FUNC}
void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  long d = masofaOlch();
  Serial.print("Masofa: ");
  Serial.print(d);
  Serial.println(" sm");

  if (d < 60) {
    int pauza = map(d, 0, 60, 30, 600);   // yaqinroq = tezroq
    digitalWrite(LED, HIGH);
    tone(BUZZER, 2000, 40);
    delay(pauza);
    digitalWrite(LED, LOW);
  } else {
    delay(200);
  }
}
`
  },
  {
    name: '5. Devor bo\'ylab yurish (PID boshlang\'ich)',
    desc: "Sensor o'ngga qaratilgan. Robot o'ng devorgacha 25 sm masofani saqlashga harakat qiladi: P-boshqaruv (proporsional).",
    code: `#include <Servo.h>
${PINS}
Servo boshQism;
${MOTOR_FUNCS}${SONAR_FUNC}
float Kp = 6.0;       // proporsional koeffitsient
int maqsad = 25;      // devorgacha masofa, sm

void setup() {
  Serial.begin(9600);
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  boshQism.attach(SERVO_PIN);
  boshQism.write(30);   // o'ngga-oldinga qaraydi
  delay(300);
}

void loop() {
  long d = masofaOlch();
  if (d > 100) d = 100;
  int xato = d - maqsad;                 // musbat — devordan uzoq
  int tuzatish = constrain(Kp * xato, -90, 90);
  yur(160 + tuzatish, 160 - tuzatish);   // uzoq bo'lsa o'ngga buriladi
  Serial.print("d="); Serial.print(d);
  Serial.print("  xato="); Serial.println(xato);
  delay(50);
}
`
  }
];

export const DEFAULT_WIRING = { ENA: 5, IN1: 7, IN2: 8, IN3: 9, IN4: 10, ENB: 6, TRIG: 12, ECHO: 11, SERVO: 3, BUZZER: 2, LED: 13 };
export const DEFINE_NAMES = { ENA: 'ENA', IN1: 'IN1', IN2: 'IN2', IN3: 'IN3', IN4: 'IN4', ENB: 'ENB', TRIG: 'TRIG', ECHO: 'ECHO', SERVO: 'SERVO_PIN', BUZZER: 'BUZZER', LED: 'LED' };
