// Boshqa odamdan (xona, fayl, dastur chiqishi) kelgan matnni xavfsiz ko'rsatish.
// Tamoyil: taqiqlanganlar emas, ruxsat etilganlar ro'yxati — ro'yxatda yo'q teg yoki atribut umuman yaratilmaydi.
const TAGS = new Set('h1 h2 h3 h4 h5 h6 p div span b i u s em strong small sub sup mark br hr ul ol li dl dt dd table thead tbody tfoot tr td th caption pre code kbd blockquote center font header footer nav main section article aside figure figcaption a img form fieldset legend label input button textarea select option progress meter'.split(' '));
const DROP = new Set('script style iframe object embed link meta base template noscript svg math title head audio video source frame frameset applet'.split(' '));
const ATTR = new Set('title alt width height align valign bgcolor color size border cellpadding cellspacing colspan rowspan type value placeholder checked disabled min max step name for id start'.split(' '));
const okCss = v => !/url\s*\(|expression|@import|image-set|position|z-index|\\|<|behavior|-moz-binding/i.test(v);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function copy(from, to, o) {
  for (const n of from.childNodes) {
    if (n.nodeType === 3) { to.append(n.data); continue; }
    if (n.nodeType !== 1) continue; const t = n.localName;
    if (DROP.has(t)) continue;
    if (!TAGS.has(t) || n.namespaceURI !== 'http://www.w3.org/1999/xhtml') { copy(n, to, o); continue; }
    const e = document.createElement(t);
    for (const a of n.attributes) {
      const k = a.name, v = a.value;
      if (k === 'style') { if (okCss(v)) e.setAttribute(k, v); }
      else if (k === 'class') { if (o.cls) e.setAttribute(k, v); }
      else if (k === 'id' || k === 'name') { if (o.ids) e.setAttribute(k, v); }
      else if (k === 'href') { if (t === 'a' && o.links) e.setAttribute('data-href', v); }
      else if (k === 'src') { if (t === 'img' && /^data:image\/(png|jpe?g|gif|webp);/i.test(v)) e.setAttribute(k, v); }
      else if (ATTR.has(k)) e.setAttribute(k, v);
    }
    if (t === 'img' && !e.hasAttribute('src')) continue;
    if (t === 'form') e.addEventListener('submit', x => x.preventDefault());
    copy(n, e, o); to.append(e);
  }
  return to;
}
// HTML matndan faqat xavfsiz qismlar nusxalanadi. o.cls — sinflar qolsin, o.links — havolalar data-href da qaytadi
export function cleanHtml(html, o = {}) { const s = String(html ?? ''); if (!/[<&]/.test(s)) { const f = document.createDocumentFragment(); f.append(s); return f; } return copy(new DOMParser().parseFromString(s, 'text/html').body, document.createDocumentFragment(), o); }

// Sahifaning o'z <style> qoidalari: tashqi manzilga murojaatsiz
export const cleanCss = html => [...new DOMParser().parseFromString(String(html ?? ''), 'text/html').querySelectorAll('style')].map(s => s.textContent.replace(/@import[^;]*;?/gi, '').replace(/\\/g, '').replace(/(url|image-set)\s*\(/gi, 'x(')).join('\n');

// SVG chizma parchasi: faqat chizma teglari, hodisa atributlarisiz, rasm esa faqat sahifaning o'zida yaratilgani. Mos kelmasa bo'sh qaytadi
const SVG = /^(g|rect|circle|ellipse|line|path|polyline|polygon|text|tspan|title|defs|filter|fe[a-z]+|lineargradient|radialgradient|stop|pattern|clippath|mask|image)$/i;
export function safeSvg(s) {
  if (/<[!?]/.test(s)) return '';
  let end = 0;
  for (const m of s.matchAll(/<\/?([^\s\/>]*)((?:"[^"]*"|'[^']*'|[^"'>])*)/g)) { if (!SVG.test(m[1]) || /href/i.test(m[2]) && !/^[^"']*\shref="(blob:|data:image\/(png|jpeg|webp);)[^"]*"((?!href)[\s\S])*$/i.test(m[2]) || /[\s"'\/]on[a-z]+\s*=/i.test(' ' + m[2].replace(/"[^"]*"/g, '""').replace(/'[^']*'/g, "''")) || s[m.index + m[0].length] !== '>') return ''; end = m.index + m[0].length; }
  return s.indexOf('<', end) < 0 ? s : '';
}
