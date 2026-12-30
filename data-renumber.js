/* ترقيم الدروس النهائي: بيتنفذ بعد تحميل كل ملفات الدروس (data.js + data-odoo.js + data-l23-29.js + data-l0.js)
   المرحلة الأولى: صفر ثم ١..٢٩ · التانية (أودو): ٣٠..٥٢ · التالتة (إكسل): ٥٣..٥٨ */
(function () {
  var S = window.SITE;
  if (!S || !S.parts) return;
  var n = 0;
  S.parts.forEach(function (p) {
    (p.lessons || []).forEach(function (l) {
      if (typeof l.num === "string") return; /* «صفر» بيفضل زي ما هو */
      n += 1;
      l.num = n;
    });
  });
})();
