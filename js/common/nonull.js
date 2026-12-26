// Brauzerning append / replaceChildren kabi usullari null yoki undefined ni "null" degan yozuv qilib chiqaradi.
// Bo'sh qiymat — "bu yerda hech narsa yo'q" degani, shuning uchun u tashlab yuboriladi. Har sahifada birinchi ulanadi.
(function () {
  var fix = function (proto, names) {
    names.forEach(function (n) {
      var f = proto && proto[n]; if (!f || f.nn) return;
      var g = function () { var a = [], i, x; for (i = 0; i < arguments.length; i++) { x = arguments[i]; if (x !== null && x !== undefined && x !== false) a.push(x); } return f.apply(this, a); };
      g.nn = true; Object.defineProperty(proto, n, { value: g, configurable: true, writable: true });
    });
  };
  fix(Element.prototype, ['append', 'prepend', 'replaceChildren', 'after', 'before']);
  fix(DocumentFragment.prototype, ['append', 'prepend', 'replaceChildren']);
  fix(Document.prototype, ['append', 'prepend', 'replaceChildren']);
})();
