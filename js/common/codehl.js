// Kod muharriri uchun ranglash (Visual Studio Code «Dark+» ranglari): Arduino C++, JavaScript, Python.
// Oddiy textarea ustida ishlaydi: ostidagi rangli nusxa matnni ko'rsatadi, textarea esa shaffof matn bilan yozishni qabul qiladi.
const CTRL = { cpp: 'if else for while do switch case default break continue return goto', js: 'if else for while do switch case default break continue return throw try catch finally await yield import export from of in', py: 'if elif else for while break continue return pass import from as try except finally raise with yield in is not and or lambda assert del global nonlocal' };
const TYPE = { cpp: 'void int long short char float double bool boolean byte word unsigned signed const static volatile struct class enum typedef public private protected new delete true false nullptr NULL auto inline extern sizeof this virtual uint8_t uint16_t uint32_t uint64_t int8_t int16_t int32_t int64_t size_t PROGMEM', js: 'var let const function class new this true false null undefined typeof instanceof extends super static async delete void', py: 'def class True False None self async await' };
const KNOWN = 'Serial Serial1 Serial2 Wire SPI Servo LiquidCrystal LiquidCrystal_I2C DHT String Keypad Adafruit_NeoPixel Adafruit_SSD1306 Adafruit_GFX Stepper IRrecv SoftwareSerial EEPROM OneWire DallasTemperature SD File Math JSON Object Array console Date Number uy';
const set = s => new Set(s.split(' ')), C = {}, T = {}, K = set(KNOWN); for (const l of ['cpp', 'js', 'py']) { C[l] = set(CTRL[l]); T[l] = set(TYPE[l]); }
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), sp = (c, s) => `<i class="${c}">${esc(s)}</i>`;
const RX = {
  cpp: /(\/\*[\s\S]*?(?:\*\/|(?![\s\S]))|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(^[ \t]*#[ \t]*\w+)|(\b0[xX][\da-fA-F]+[uUlL]*\b|\b0[bB][01]+\b|\b\d+\.?\d*(?:[eE][+-]?\d+)?[fFuUlL]*\b|\.\d+[fF]?\b)|([A-Za-z_]\w*)|([()[\]{}])/gm,
  js: /(\/\*[\s\S]*?(?:\*\/|(?![\s\S]))|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\.|[^`\\])*`?)|(\u0000)|(\b0[xX][\da-fA-F]+\b|\b\d+\.?\d*(?:[eE][+-]?\d+)?\b)|([A-Za-z_$][\w$]*)|([()[\]{}])/gm,
  py: /(#[^\n]*)|("""[\s\S]*?(?:"""|(?![\s\S]))|'''[\s\S]*?(?:'''|(?![\s\S]))|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(^[ \t]*@\w+)|(\b0[xX][\da-fA-F]+\b|\b\d+\.?\d*(?:[eE][+-]?\d+)?\b)|([A-Za-z_]\w*)|([()[\]{}])/gm
};
export function highlight(src, lang = 'cpp') {
  const rx = new RegExp(RX[lang].source, 'gm'), own = new Set(); if (lang === 'cpp') for (const m of src.matchAll(/^[ \t]*#[ \t]*include[ \t]*<([\w/]+)\.h>/gm)) own.add(m[1]);
  let out = '', i = 0, depth = 0, m; while ((m = rx.exec(src))) {
    if (m.index > i) out += esc(src.slice(i, m.index)); i = rx.lastIndex; const [w, com, str, pre, num, id, br] = m;
    if (com != null) out += sp('hc', w); else if (str != null) out += sp('hs', w); else if (num != null) out += sp('hn', w);
    else if (pre != null) { out += sp('hk', w); if (/include/.test(w)) { const q = /^[ \t]*<[^>\n]*>?/.exec(src.slice(i)); if (q) { out += sp('hs', q[0]); i += q[0].length; rx.lastIndex = i; } } }
    else if (br != null) { if (/[([{]/.test(w)) out += sp('hb' + depth++ % 3, w); else { depth = Math.max(0, depth - 1); out += sp('hb' + depth % 3, w); } }
    else if (id != null) out += C[lang].has(w) ? sp('hk', w) : T[lang].has(w) ? sp('ht', w) : K.has(w) || own.has(w) ? sp('hy', w) : /^[ \t]*\(/.test(src.slice(i, i + 40)) ? sp('hf', w) : /^[A-Z][A-Z\d_]*$/.test(w) ? sp('hm', w) : sp('hv', w);
    if (w === '') rx.lastIndex++;
  }
  return out + esc(src.slice(i));
}
const CSS = `
.hlw { position: relative; flex: 1 1 0; min-width: 0; min-height: 0; display: flex; overflow: hidden; } .hlw > textarea.hl-ta { position: relative; z-index: 1; flex: 1; width: 100%; margin: 0; background: transparent !important; color: transparent !important; -webkit-text-fill-color: transparent; caret-color: #fff; white-space: pre; overflow: auto; }
.hlw > textarea.hl-ta::selection { background: rgba(86, 146, 214, .42); -webkit-text-fill-color: transparent; } .hlw > pre { position: absolute; left: 0; top: 0; z-index: 0; margin: 0; border: 0; pointer-events: none; white-space: pre; color: #d4d4d4; will-change: transform; }
.hlw > pre i { font-style: normal; } .hlw .hc { color: #6fa35c; } .hlw .hs { color: #ce9178; } .hlw .hn { color: #b5cea8; } .hlw .hk { color: #c586c0; } .hlw .ht { color: #569cd6; } .hlw .hy { color: #4ec9b0; } .hlw .hf { color: #dcdcaa; } .hlw .hm { color: #4fc1ff; } .hlw .hv { color: #9cdcfe; } .hlw .hb0 { color: #ffd700; } .hlw .hb1 { color: #da70d6; } .hlw .hb2 { color: #179fff; }
@media (forced-colors: active) { .hlw > textarea.hl-ta { color: CanvasText !important; -webkit-text-fill-color: currentColor; } .hlw > pre { display: none; } }`;
// ta — sahifadagi textarea; dastur kodi ta.value ni o'zi almashtirganda ham (namuna, dars, saqlangan loyiha) rang yangilanadi
export function attach(ta, lang = 'cpp') {
  if (ta._hl) return ta._hl; if (!document.getElementById('hl-css')) { const s = document.createElement('style'); s.id = 'hl-css'; s.textContent = CSS; document.head.append(s); }
  const box = document.createElement('div'), pre = document.createElement('pre'); box.className = 'hlw'; pre.className = 'notr'; pre.setAttribute('aria-hidden', 'true'); ta.replaceWith(box); box.append(pre, ta); ta.classList.add('hl-ta'); ta.setAttribute('wrap', 'off');
  let last = null, raf = 0; const get = () => typeof lang === 'function' ? lang() : lang, move = () => { pre.style.transform = `translate(${-ta.scrollLeft}px, ${-ta.scrollTop}px)`; };
  const look = () => { const c = getComputedStyle(ta); for (const k of ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'tabSize', 'paddingTop', 'paddingLeft', 'paddingRight', 'paddingBottom', 'borderTopWidth', 'borderLeftWidth']) pre.style[k] = c[k]; pre.style.borderStyle = 'solid'; pre.style.borderColor = 'transparent'; };
  const draw = () => { raf = 0; const v = ta.value, k = get() + '|' + v; if (k !== last) { last = k; pre.innerHTML = highlight(v, get()) + '\n'; } move(); }, ask = () => { raf ||= requestAnimationFrame(draw); };
  const P = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value'); Object.defineProperty(ta, 'value', { configurable: true, get() { return P.get.call(this); }, set(v) { P.set.call(this, v); ask(); } });
  const srt = ta.setRangeText; ta.setRangeText = function (...a) { srt.apply(this, a); ask(); };
  ta.addEventListener('input', draw); ta.addEventListener('scroll', move, { passive: true }); new ResizeObserver(() => { look(); move(); }).observe(ta); look(); draw(); document.fonts?.ready.then(look);
  return ta._hl = { draw: () => { last = null; draw(); }, pre, box };
}
