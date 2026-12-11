// Arduino (C++) kodini brauzerda bajaruvchi emulyator.
// Kod JavaScript generatorlariga o'giriladi: delay() va pulseIn() simulyatsiya vaqtini to'xtatadi.

const TYPES = '(?:unsigned\\s+long\\s+long|unsigned\\s+long|unsigned\\s+int|unsigned\\s+char|unsigned\\s+short|long\\s+long|long\\s+int|signed\\s+char|void|int|long|float|double|bool|boolean|byte|char|String|word|short|size_t|u?int(?:8|16|32|64)_t)';
export const PWM_PINS = [3, 5, 6, 9, 10, 11];
const API = ['pinMode', 'digitalWrite', 'digitalRead', 'analogWrite', 'analogRead', 'millis', 'micros', 'map', 'constrain', 'abs', 'min', 'max', 'random', 'randomSeed',
  'tone', 'noTone', 'Serial', 'Servo', 'HIGH', 'LOW', 'INPUT', 'OUTPUT', 'INPUT_PULLUP', 'LED_BUILTIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'PI', 'sq', 'sqrt', 'pow',
  'sin', 'cos', 'tan', 'round', 'floor', 'ceil', '__g', 'NULL', 'bitRead', 'lowByte', 'highByte', 'LiquidCrystal_I2C'];

// ---------- Sintaksis tekshiruvi (talabalarga tushunarli xatolar) ----------
export function lint(src) {
  const errors = [];
  const lines = src.split('\n');
  let code = src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, '');
  code = code.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, m => '"' + ' '.repeat(Math.max(0, m.length - 2)) + '"');
  const cl = code.split('\n');
  // qavslar balansi
  const stack = [];
  const pairs = { ')': '(', ']': '[', '}': '{' };
  cl.forEach((l, i) => {
    for (const ch of l) {
      if ('([{'.includes(ch)) stack.push([ch, i]);
      else if (')]}'.includes(ch)) {
        const top = stack.pop();
        if (!top || top[0] !== pairs[ch]) errors.push({ line: i + 1, msg: `Ortiqcha yopuvchi qavs '${ch}'` + (top ? ` — '${top[0]}' ${top[1] + 1}-qatorda ochilgan edi` : '') });
      }
    }
  });
  stack.forEach(([ch, i]) => errors.push({ line: i + 1, msg: `'${ch}' qavs ochilgan, lekin yopilmagan` }));
  // nuqtali vergul
  cl.forEach((l, i) => {
    const t = l.trim();
    if (!t || t.startsWith('#')) return;
    if (/[;{}:,]$/.test(t)) return;
    if (/^\}?\s*(if|for|while|else|switch|do|case|default)\b/.test(t)) return;
    if (/^[\w\s\*&]+\s+\w+\s*\(.*\)$/.test(t) && !/=/.test(t)) return; // funksiya sarlavhasi, { keyingi qatorda
    const next = (cl.slice(i + 1).find(x => x.trim()) || '').trim();
    if (/^[{.?:+\-*/%&|=<>)\]]/.test(next)) return;
    if (/[\w)\]"'+\-]$/.test(t)) errors.push({ line: i + 1, msg: "Qator oxirida nuqtali vergul (;) yetishmayapti" });
  });
  if (!/\bvoid\s+setup\s*\(/.test(code)) errors.push({ line: 1, msg: 'void setup() funksiyasi topilmadi' });
  if (!/\bvoid\s+loop\s*\(/.test(code)) errors.push({ line: 1, msg: 'void loop() funksiyasi topilmadi' });
  // = va == adashishi
  cl.forEach((l, i) => { if (/\bif\s*\([^=!<>]*[^=!<>]=[^=][^)]*\)/.test(l)) errors.push({ line: i + 1, msg: "if ichida '=' (yuklash) ishlatilgan. Taqqoslash uchun '==' yozing", warn: true }); });
  return errors;
}

function matchParen(s, open) {
  let d = 0;
  for (let i = open; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')') { d--; if (!d) return i; } }
  return -1;
}

export function transpile(src) {
  let s = src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, '');
  const strs = [];
  s = s.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, m => { strs.push(m); return `__S${strs.length - 1}__`; });
  // Butun sonli turlar: C dagi kabi kasr qismni tashlash (int x = 7 / 2 → 3)
  const INT_T = '(?:unsigned\\s+long|unsigned\\s+int|long\\s+long|long|int|byte|short|word|size_t|u?int(?:8|16|32)_t)';
  const fnIntRe = new RegExp(`\\b${INT_T}\\s+(\\w+)\\s*\\([^)]*\\)\\s*\\{`, 'g');
  const ranges = []; let fm;
  while ((fm = fnIntRe.exec(s))) {
    const open = fm.index + fm[0].length - 1; let d = 0, close = -1;
    for (let k = open; k < s.length; k++) { if (s[k] === '{') d++; else if (s[k] === '}') { d--; if (!d) { close = k; break; } } }
    if (close > 0) ranges.push([open, close]);
  }
  for (const [a, b] of ranges.reverse()) s = s.slice(0, a) + s.slice(a, b).replace(/\breturn\s+([^;]+);/g, 'return __int($1);') + s.slice(b);
  const topComma = e => { let d = 0; for (const ch of e) { if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch)) d--; else if (ch === ',' && !d) return true; } return false; };
  s = s.replace(new RegExp(`\\b(const\\s+)?(${INT_T})\\s+(\\w+)\\s*=\\s*([^;{}]+);`, 'g'), (m, c, t, name, expr) => topComma(expr) ? m : `${c || ''}${t} ${name} = __int(${expr});`);
  s = s.replace(/^[ \t]*#include[^\n]*/gm, '');
  s = s.replace(/^[ \t]*#define[ \t]+(\w+)[ \t]+([^\n]+)/gm, 'const $1 = $2;');
  s = s.replace(/\b(volatile|static|inline|register)\s+/g, '');
  s = s.replace(/\bLiquidCrystal_I2C\s+(\w+)\s*\(([^)]*)\)\s*;/g, 'let $1 = new LiquidCrystal_I2C($2);');
  s = s.replace(/\bServo\s+([\w\s,]+);/g, (m, names) => names.split(',').map(n => `let ${n.trim()} = new Servo();`).join(' '));
  const fnames = [];
  s = s.replace(new RegExp(`\\b${TYPES}\\s+(\\w+)\\s*\\(([^)]*)\\)\\s*\\{`, 'g'), (m, name, params) => {
    fnames.push(name);
    const ps = (!params.trim() || params.trim() === 'void') ? '' : params.split(',').map(p => p.trim().replace(/=.*/, '').split(/[\s*&]+/).pop().replace(/\[\]/, '')).join(', ');
    return `function* ${name}(${ps}) {`;
  });
  s = s.replace(new RegExp(`\\b${TYPES}\\s+\\w+\\s*\\([^)]*\\)\\s*;`, 'g'), '');
  // ikki o'lchovli massivlar: int a[3][2] = {{1,2},{3,4},{5,6}};
  const arr2 = new RegExp(`\\b(?:const\\s+)?${TYPES}\\s+(\\w+)\\s*\\[\\s*\\w*\\s*\\]\\s*\\[\\s*\\w*\\s*\\]\\s*=\\s*\\{`, 'g');
  let am;
  while ((am = arr2.exec(s))) {
    const open = am.index + am[0].length - 1; let d = 0, close = -1;
    for (let q = open; q < s.length; q++) { if (s[q] === '{') d++; else if (s[q] === '}') { d--; if (!d) { close = q; break; } } }
    if (close < 0) break;
    const rep = `let ${am[1]} = ` + s.slice(open, close + 1).replace(/\{/g, '[').replace(/\}/g, ']');
    s = s.slice(0, am.index) + rep + s.slice(close + 1); arr2.lastIndex = am.index + rep.length;
  }
  s = s.replace(new RegExp(`\\b(?:const\\s+)?${TYPES}\\s+(\\w+)\\s*\\[\\s*(\\w+)\\s*\\]\\s*\\[\\s*(\\w+)\\s*\\]\\s*;`, 'g'), 'let $1 = Array.from({length: $2}, () => new Array($3).fill(0));');
  s = s.replace(new RegExp(`\\b(?:const\\s+)?${TYPES}\\s+(\\w+)\\s*\\[\\s*\\w*\\s*\\]\\s*=\\s*\\{([^}]*)\\}`, 'g'), 'let $1 = [$2]');
  s = s.replace(new RegExp(`\\b(?:const\\s+)?${TYPES}\\s+(\\w+)\\s*\\[\\s*(\\w+)\\s*\\]\\s*;`, 'g'), 'let $1 = new Array($2).fill(0);');
  s = s.replace(new RegExp(`\\(\\s*${TYPES}\\s*\\)`, 'g'), '');
  s = s.replace(new RegExp(`\\bconst\\s+${TYPES}\\s+`, 'g'), 'const ');
  s = s.replace(new RegExp(`\\b${TYPES}\\s+(?=[A-Za-z_])`, 'g'), 'let ');
  s = s.replace(/\bString\s*\(/g, '__str(');
  // sikllarga himoya (cheksiz sikl sahifani qotirmasligi uchun)
  s = s.replace(/\b(while|for)\s*\(/g, (m) => m); // joy
  let out = '', i = 0;
  const kw = /\b(while|for)\s*\(/g;
  let km;
  while ((km = kw.exec(s))) {
    const open = s.indexOf('(', km.index);
    const close = matchParen(s, open);
    if (close < 0) break;
    let j = close + 1; while (/\s/.test(s[j])) j++;
    if (s[j] === '{') { out += s.slice(i, j + 1) + ' __g();'; i = j + 1; kw.lastIndex = j + 1; }
  }
  s = out + s.slice(i);
  s = s.replace(/\bdo\s*\{/g, 'do { __g();');
  // chaqiriqlarni o'rash
  const wrap = (str) => {
    let r = '', k = 0;
    const re = /\b([A-Za-z_]\w*)\s*\(/g;
    let m;
    while ((m = re.exec(str))) {
      const name = m[1];
      const before = str.slice(0, m.index);
      const isMethod = /\.\s*$/.test(before);
      const isDef = /function\*\s*$/.test(before);
      const special = ['delay', 'delayMicroseconds', 'pulseIn'].includes(name);
      if (isMethod || isDef || !(special || fnames.includes(name))) continue;
      const open = str.indexOf('(', m.index);
      const close = matchParen(str, open);
      if (close < 0) continue;
      const args = wrap(str.slice(open + 1, close));
      let rep;
      if (name === 'delay') rep = `(yield {d: (${args})})`;
      else if (name === 'delayMicroseconds') rep = `(yield {d: (${args}) / 1000})`;
      else if (name === 'pulseIn') rep = `(yield {pulse: [${args}]})`;
      else rep = `(yield* ${name}(${args}))`;
      r += str.slice(k, m.index) + rep;
      k = close + 1; re.lastIndex = close + 1;
    }
    return r + str.slice(k);
  };
  s = wrap(s);
  s = s.replace(/__S(\d+)__/g, (m, n) => strs[+n]);
  const body = `"use strict";\nconst {${API.join(',')}} = __api;\nconst __int = v => (typeof v === 'number' || typeof v === 'boolean') ? Math.trunc(v) : v;\nconst __str = (v, b) => b === 16 || b === 'HEX' ? Math.trunc(v).toString(16).toUpperCase() : String(v);\n${s}\n;return function* __main(){ if (typeof setup === 'function') yield* setup(); if (typeof loop !== 'function') throw new Error('loop() funksiyasi topilmadi'); while (true) { yield* loop(); yield {d: 0.05}; } };`;
  return { body, fnames };
}

// Xatolarni o'zbekchaga tarjima qilish
export function explainError(e) {
  const m = String(e && e.message || e);
  let r;
  if ((r = m.match(/(\w+) is not defined/))) return `'${r[1]}' e'lon qilinmagan. O'zgaruvchi yoki funksiya nomini tekshiring (katta-kichik harflar muhim!).`;
  if ((r = m.match(/Identifier '(\w+)' has already been declared/))) return `'${r[1]}' nomi ikki marta e'lon qilingan yoki Arduino funksiyasi nomi bilan bir xil. Boshqa nom tanlang.`;
  if ((r = m.match(/Assignment to constant variable/))) return 'const (o\'zgarmas) qiymatni o\'zgartirib bo\'lmaydi.';
  if ((r = m.match(/(\w+) is not a function/))) return `'${r[1]}' funksiya emas yoki noto'g'ri yozilgan.`;
  if ((r = m.match(/Cannot read propert\w* of undefined \(reading '(\w+)'\)/))) return `Aniqlanmagan obyektdan '${r[1]}' o'qilmoqda.`;
  if (/Unexpected token|Unexpected identifier|missing \) after|Invalid or unexpected/.test(m)) return 'Sintaksis xatosi: qavslar, nuqtali vergul yoki yozilishni tekshiring. (' + m + ')';
  if (/cheksiz/.test(m)) return m;
  return m;
}

// ---------- Plata (pinlar holati) ----------
export class Board {
  constructor(hw) {
    this.hw = hw; // { onTone, onSerial, sensorDistance(), trigPin, echoPin, servoPin, warn }
    this.reset();
  }
  reset() {
    this.clock = 0; // ms
    this.mode = {}; this.val = {}; this.pwm = {};
    this.servos = []; this.toneState = null;
    this.trigSeen = false; this.warned = new Set();
    this.serialBegun = false;
    this.lcd = null;
  }
  warnOnce(key, msg) { if (!this.warned.has(key)) { this.warned.add(key); this.hw.onSerial(`⚠ ${msg}\n`, true); } }
  pinNum(p) { return typeof p === 'number' ? p : NaN; }
  level(p) { // 0..1 effektiv chiqish
    if (this.pwm[p] != null) return this.pwm[p] / 255;
    return this.val[p] ? 1 : 0;
  }
  api() {
    const B = this;
    const fmt = (v, f) => {
      if (typeof v === 'number') {
        if (f === 'HEX' || f === 16) return Math.trunc(v).toString(16).toUpperCase();
        if (typeof f === 'number' && f !== 16 && !Number.isInteger(v)) return v.toFixed(f); // float: kasr xonalari soni
        if (f === 'BIN' || f === 2) return Math.trunc(v).toString(2);
        if (typeof f === 'number') return v.toFixed(f);
        return Number.isInteger(v) ? String(v) : v.toFixed(2);
      }
      if (typeof v === 'boolean') return v ? '1' : '0';
      return String(v);
    };
    class Servo {
      constructor() { this.pin = null; this.angle = 90; B.servos.push(this); }
      attach(p) { this.pin = p; B.hw.onServoAttach && B.hw.onServoAttach(p); }
      detach() { this.pin = null; }
      write(a) { a = Math.max(0, Math.min(180, Number(a))); if (Math.abs(a - this.angle) > 2) B.hw.onServoMove && B.hw.onServoMove(this.pin, a); this.angle = a; }
      writeMicroseconds(us) { this.write((us - 544) / (2400 - 544) * 180); }
      read() { return Math.round(this.angle); }
      attached() { return this.pin != null; }
    }
    class LiquidCrystal_I2C {
      constructor(addr = 0x27, cols = 16, rows = 2) { this.addr = addr; this.cols = cols; this.rows = rows; this.inited = false; this.bl = false; this.buf = Array(rows).fill(' '.repeat(cols)); this.cx = 0; this.cy = 0; B.lcd = this; }
      init() { this.inited = true; this.clear(); }
      begin() { this.init(); }
      backlight() { this.bl = true; } noBacklight() { this.bl = false; }
      clear() { this.buf = Array(this.rows).fill(' '.repeat(this.cols)); this.cx = 0; this.cy = 0; B.hw.onLcd && B.hw.onLcd(); }
      home() { this.cx = 0; this.cy = 0; }
      setCursor(c, r) { this.cx = Math.max(0, Math.trunc(c)); this.cy = Math.max(0, Math.min(this.rows - 1, Math.trunc(r))); }
      print(v, f) {
        if (!this.inited) B.warnOnce('lcd', "lcd.init() chaqirilmagan — ekran hech narsa ko'rsatmaydi.");
        const s = fmt(v, f);
        let row = this.buf[this.cy];
        for (const ch of s) { if (this.cx < this.cols) row = row.slice(0, this.cx) + ch + row.slice(this.cx + 1); this.cx++; }
        this.buf[this.cy] = row; B.hw.onLcd && B.hw.onLcd();
      }
      println(v, f) { this.print(v, f); }
    }
    return {
      LiquidCrystal_I2C,
      HIGH: 1, LOW: 0, INPUT: 0, OUTPUT: 1, INPUT_PULLUP: 2, LED_BUILTIN: 13, A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, PI: Math.PI, NULL: 0,
      pinMode(p, m) { B.mode[p] = m; },
      digitalWrite(p, v) {
        if (B.mode[p] !== 1) B.warnOnce('pm' + p, `pinMode(${p}, OUTPUT) chaqirilmagan — haqiqiy Arduinoda pin kuchsiz ishlaydi.`);
        const nv = v ? 1 : 0;
        if (p === B.hw.trigPin() && nv === 1) B.trigSeen = true;
        B.val[p] = nv; B.pwm[p] = null;
      },
      digitalRead(p) { if (B.hw.digitalRead) { const v = B.hw.digitalRead(p); if (v != null) return v; } return B.mode[p] === 2 ? 1 : (B.val[p] || 0); },
      analogWrite(p, v) {
        v = Math.max(0, Math.min(255, Math.round(Number(v))));
        if (!PWM_PINS.includes(p)) { B.warnOnce('pwm' + p, `${p}-pin PWM emas (faqat 3, 5, 6, 9, 10, 11). analogWrite() u yerda faqat 0 yoki 1 beradi.`); B.val[p] = v >= 128 ? 1 : 0; B.pwm[p] = null; return; }
        if ((p === 9 || p === 10) && B.servos.some(sv => sv.pin != null)) { B.warnOnce('t1' + p, `Servo kutubxonasi Timer1 dan foydalanadi: ${p}-pinda analogWrite() ishlamaydi (faqat 0 yoki 1). Boshqa PWM pin tanlang: 3, 5, 6, 11.`); B.val[p] = v >= 128 ? 1 : 0; B.pwm[p] = null; return; }
        B.pwm[p] = v; B.val[p] = v > 0 ? 1 : 0;
      },
      analogRead(p) { return B.hw.analogRead ? B.hw.analogRead(p) : 0; },
      millis() { return Math.floor(B.clock); },
      micros() { return Math.floor(B.clock * 1000); },
      map(x, a, b, c, d) { return Math.trunc((x - a) * (d - c) / (b - a)) + c; },
      constrain(x, a, b) { return Math.max(a, Math.min(b, x)); },
      abs: Math.abs, min: Math.min, max: Math.max, sq: x => x * x, sqrt: Math.sqrt, pow: Math.pow, sin: Math.sin, cos: Math.cos, tan: Math.tan, round: Math.round, floor: Math.floor, ceil: Math.ceil,
      bitRead: (v, b) => (v >> b) & 1, lowByte: v => v & 255, highByte: v => (v >> 8) & 255,
      random(a, b) { if (b === undefined) { b = a; a = 0; } return Math.floor(a + Math.random() * (b - a)); },
      randomSeed() {},
      tone(p, f, dur) { B.toneState = { pin: p, f, until: dur ? B.clock + dur : Infinity }; },
      noTone(p) { B.toneState = null; },
      Serial: {
        begin(b) { B.serialBegun = true; B.baud = b; },
        print(v, f) { if (!B.serialBegun) B.warnOnce('ser', 'Serial.begin(9600) chaqirilmagan.'); B.hw.onSerial(fmt(v, f)); },
        println(v = '', f) { if (!B.serialBegun) B.warnOnce('ser', 'Serial.begin(9600) chaqirilmagan.'); B.hw.onSerial(fmt(v, f) + '\n'); },
        available() { return 0; }, read() { return -1; }, write(v) { B.hw.onSerial(String.fromCharCode(v)); }
      },
      Servo,
      __g() { if (++B.guard > 2e6) throw new Error("Cheksiz sikl: dastur delay() siz juda uzoq aylanib qoldi. Sikl ichiga delay() qo'shing yoki shartni tekshiring."); }
    };
  }
}

// ---------- Dasturni bajaruvchi ----------
export class Runner {
  constructor(board) { this.board = board; this.gen = null; this.wake = 0; this.sendVal = undefined; this.error = null; this.done = false; }
  load(src) {
    const { body } = transpile(src);
    const factory = new Function('__api', body);
    const main = factory(this.board.api());
    this.gen = main(); this.wake = 0; this.sendVal = undefined; this.error = null; this.done = false;
  }
  // simulyatsiya vaqtini `until` ms gacha olib borish
  runUntil(until) {
    const B = this.board;
    if (!this.gen || this.error || this.done) { B.clock = until; return; }
    let safety = 0;
    while (this.wake <= until) {
      B.clock = Math.max(B.clock, this.wake);
      B.guard = 0;
      let r;
      try { r = this.gen.next(this.sendVal); }
      catch (e) { this.error = e; return; }
      this.sendVal = undefined;
      if (r.done) { this.done = true; return; }
      const y = r.value || {};
      if (y.d != null) this.wake = B.clock + Math.max(0, Number(y.d) || 0);
      else if (y.pulse) {
        const [pin, state = 1, timeout = 1000000] = y.pulse;
        const us = this.board.hw.pulseIn(pin, state, timeout);
        this.sendVal = us.value;
        this.wake = B.clock + us.wait / 1000;
      }
      if (++safety > 200000) { this.error = new Error('Cheksiz sikl: dastur vaqt o\'tkazmasdan aylanmoqda.'); return; }
    }
    B.clock = until;
  }
}
