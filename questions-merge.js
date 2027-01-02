/* دمج أسئلة الدروس الـ١٤ — قواعد متفق عليها:
   ١) أسئلة مكررة الفكرة بتتشال (التاني من كل زوج).
   ٢) m1 وm3 بيتستبدلوا بالكامل (أرقام التأمينات والضريبة الرسمية يناير ٢٠٢٧).
   ٣) أي درس تاني بياخد من الجديد لحد ما يوصل ٨ أسئلة بس، ومن غير تكرار.
   ٤) الدروس اللي عندها ٩ أسئلة أو أكتر مبتاخدش حاجة. */
(function () {
  var EX = window.EXERCISES = window.EXERCISES || {};
  var NEW = window.NEWQ || {};

  function norm(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }

  /* (١) الزوج المكرر: نشيل التاني */
  var DROP = {
    o8: ["أمر شراء فيه ٣ سطور: 513 + 8,450 + 5,600. الإجمالي قبل الضريبة كام؟"],
    o11: ["عرض سعر: 24 ساعة × 120.50 + 120 ساعة × 40.50. الإجمالي قبل الضريبة؟"],
    o16: ["استلمت 80 رزمة تكلفتها 42، وبعت 30 رزمة منها. رصيد المخزون كام؟",
          "بعت 40 رزمة من نفس الشحنة. تكلفة المبيعات كام؟"],
    o17: ["مكتب الأمل دفع 5,000 من فاتورة 12,129.60. المتبقي عليه كام؟"]
  };
  Object.keys(DROP).forEach(function (k) {
    if (!EX[k]) return;
    var bad = DROP[k].map(norm);
    EX[k] = EX[k].filter(function (e) { return bad.indexOf(norm(e.q)) < 0; });
  });

  /* (٢) استبدال كامل */
  ["m1", "m3"].forEach(function (k) {
    if (NEW[k] && NEW[k].length) EX[k] = NEW[k].slice();
  });

  /* (٣) تكملة لحد ٨ من غير تكرار */
  Object.keys(NEW).forEach(function (k) {
    if (k === "m1" || k === "m3") return;
    var cur = EX[k] || [];
    if (cur.length >= 8) return;
    var have = {};
    cur.forEach(function (e) { have[norm(e.q)] = 1; });
    NEW[k].forEach(function (e) {
      if (cur.length >= 8) return;
      var key = norm(e.q);
      if (!key || have[key]) return;
      cur.push(e); have[key] = 1;
    });
    EX[k] = cur;
  });
})();
