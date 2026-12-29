/* تدريب عملي · شيت إكسل حقيقي: بتكتب المعادلة في الخلية، والنتيجة بتتحسب فعلًا. */
(function () {
  "use strict";

  /* ---------- بيانات الشيت لكل درس ---------- */
  var SHEETS = {
    x1: {
      title: "تدريب عملي · شيت المصروفات",
      intro: "الشيت قدامك فيه بيانات مصروفات شهر. اكتب المعادلة في الخلية اللي مكتوب عليها، واضغط Enter، والنتيجة هتتحسب بنفسك.",
      cols: ["A", "B", "C", "D"],
      head: ["التاريخ", "الفئة", "البيان", "المبلغ"],
      rows: [
        ["2026-11-01", "إيجار", "إيجار المكتب", 1200],
        ["2026-11-02", "كهربا", "فاتورة كهربا", 950],
        ["2026-11-03", "مواصلات", "مشاوير العملاء", 430],
        ["2026-11-05", "إيجار", "إيجار المخزن", 2100],
        ["2026-11-07", "بوفيه", "مياه وشاي للمكتب", 760],
        ["2026-11-09", "رواتب", "سلفة موظف", 1500],
        ["2026-11-12", "إنترنت", "خط المكتب", 320],
        ["2026-11-15", "صيانة", "صيانة تكييف", 890],
        ["2026-11-18", "مطبوعات", "أوراق وأحبار", 640],
        ["2026-11-22", "مواصلات", "بنزين", 1010]
      ],
      tasks: [
        {
          cell: "D13",
          ask: "في الخلية D13 اكتب معادلة تجمع كل المبالغ من D2 لـ D11.",
          hint: "=SUM(D2:D11)",
          expect: 9800,
          check: function (f) {
            if (!/^=sum\(/i.test(f)) return "المطلوب هنا دالة جمع =SUM( — بتجمع عمود المبلغ.";
            var m = f.match(/sum\(\s*([a-d]\d+)\s*:\s*([a-d]\d+)\s*\)/i);
            if (!m) return "اكتب المدى جوه القوسين بالشكل D2:D11 (خلية بداية : خلية نهاية).";
            if (m[1].toUpperCase() !== "D2" || m[2].toUpperCase() !== "D11")
              return "المدى غلط: عايز عمود المبلغ من D2 لـ D11.";
            return "";
          },
          ok: "تمام — 9,800 هو إجمالي المصروفات."
        },
        {
          cell: "D14",
          ask: "وفي D14 اكتب معادلة تجيب إجمالي فئة «إيجار» بس.",
          hint: '=SUMIF(B2:B11,"إيجار",D2:D11)',
          expect: 3300,
          check: function (f) {
            if (!/^=sumif\(/i.test(f)) return "المطلوب هنا دالة شرطية =SUMIF( — بتجمع بشرط.";
            var m = f.match(/sumif\(\s*([a-d]\d+)\s*:\s*([a-d]\d+)\s*,\s*["“]?([^"”,]+)["”]?\s*,\s*([a-d]\d+)\s*:\s*([a-d]\d+)\s*\)/i);
            if (!m) return 'الصيغة: =SUMIF(مدى الشرط, "إيجار", مدى المبالغ).';
            if (m[1].toUpperCase() !== "B2" || m[2].toUpperCase() !== "B11")
              return "مدى الشرط لازم يكون عمود الفئة: B2:B11.";
            if (m[4].toUpperCase() !== "D2" || m[5].toUpperCase() !== "D11")
              return "مدى المبالغ لازم يكون D2:D11.";
            return "";
          },
          ok: "صح — 3,300 هو إجمالي الإيجار (1,200 + 2,100)."
        }
      ]
    },
    x2: {
      title: "تدريب عملي · ميزان مراجعة آلي",
      intro: "الأرصدة جاهزة في العمودين. اكتب معادلات الجمع والفرق، وشوف الميزان بيتوازن بنفسه ولا لأ.",
      cols: ["A", "B", "C"],
      head: ["الحساب", "مدين", "دائن"],
      rows: [
        ["كاش", 12000, null],
        ["مخزون", 8000, null],
        ["معدات", 30000, null],
        ["موردين", null, 10000],
        ["رأس المال", null, 35000],
        ["مبيعات", null, 5000]
      ],
      tasks: [
        {
          cell: "B8",
          ask: "في B8 اكتب معادلة تجمع عمود المدين من B2 لـ B7.",
          hint: "=SUM(B2:B7)",
          expect: 50000,
          check: function (f) {
            if (!/^=sum\(/i.test(f)) return "المطلوب دالة جمع =SUM( — بتجمع عمود المدين.";
            var m = f.match(/sum\(\s*([a-d]\d+)\s*:\s*([a-d]\d+)\s*\)/i);
            if (!m) return "اكتب المدى جوه القوسين بالشكل B2:B7.";
            if (m[1].toUpperCase() !== "B2" || m[2].toUpperCase() !== "B7") return "المدى غلط: عايز عمود المدين من B2 لـ B7.";
            return "";
          },
          ok: "صح — إجمالي المدين 50,000."
        },
        {
          cell: "C8",
          ask: "وفي C8 اجمع عمود الدائن من C2 لـ C7.",
          hint: "=SUM(C2:C7)",
          expect: 50000,
          check: function (f) {
            if (!/^=sum\(/i.test(f)) return "المطلوب دالة جمع =SUM( على عمود الدائن.";
            var m = f.match(/sum\(\s*([a-d]\d+)\s*:\s*([a-d]\d+)\s*\)/i);
            if (!m) return "اكتب المدى بالشكل C2:C7.";
            if (m[1].toUpperCase() !== "C2" || m[2].toUpperCase() !== "C7") return "المدى غلط: عايز C2:C7.";
            return "";
          },
          ok: "صح — إجمالي الدائن 50,000."
        },
        {
          cell: "B9",
          ask: "في B9 اكتب معادلة الفرق بين إجمالي المدين وإجمالي الدائن (خلية ناقص خلية).",
          hint: "=B8-C8",
          expect: 0,
          check: function (f) {
            var m = String(f).replace(/\s+/g, "").match(/^=([a-d]\d+)-([a-d]\d+)$/i);
            if (!m) return "المطلوب طرح خليتين بالشكل =B8-C8 (من غير دوال).";
            if (m[1].toUpperCase() !== "B8" || m[2].toUpperCase() !== "C8") return "استخدم B8 و C8 (الإجماليين).";
            return "";
          },
          ok: "تمام — الفرق صفر، يعني الميزان متوازن."
        }
      ]
    },
    x3: {
      title: "تدريب عملي · قائمة دخل بالمعادلات",
      intro: "الأرقام جاهزة. اكتب المعادلات بمراجع الخلايا مش بالأرقام — كده لو رقم اتغير القائمة بتتحدث لوحدها.",
      cols: ["A", "B"],
      head: ["البند", "المبلغ"],
      rows: [
        ["مبيعات", 300000],
        ["تكلفة المبيعات", 180000],
        ["مصروفات تشغيلية", 90000],
        ["إجمالي الربح", null],
        ["صافي الربح", null]
      ],
      tasks: [
        {
          cell: "B5",
          ask: "في B5 احسب إجمالي الربح: المبيعات ناقص تكلفة المبيعات (بمراجع الخلايا).",
          hint: "=B2-B3",
          expect: 120000,
          check: function (f) {
            var m = String(f).replace(/\s+/g, "").match(/^=([a-d]\d+)-([a-d]\d+)$/i);
            if (!m) return "المطلوب طرح خليتين: المبيعات − التكلفة.";
            if (m[1].toUpperCase() !== "B2" || m[2].toUpperCase() !== "B3") return "استخدم B2 (المبيعات) و B3 (تكلفة المبيعات).";
            return "";
          },
          ok: "صح — إجمالي الربح 120,000."
        },
        {
          cell: "B6",
          ask: "وفي B6 احسب صافي الربح في معادلة واحدة: المبيعات − تكلفة المبيعات − المصروفات التشغيلية.",
          hint: "=B2-B3-B4",
          expect: 30000,
          check: function (f) {
            var m = String(f).replace(/\s+/g, "").match(/^=([a-d]\d+)-([a-d]\d+)-([a-d]\d+)$/i);
            if (!m) return "المطلوب طرح تلات خلايا في معادلة واحدة.";
            if (m[1].toUpperCase() !== "B2" || m[2].toUpperCase() !== "B3" || m[3].toUpperCase() !== "B4") return "استخدم B2 و B3 و B4 بالترتيب.";
            return "";
          },
          ok: "تمام — صافي الربح 30,000."
        }
      ]
    },
    x4: {
      title: "تدريب عملي · تحليل بالفروع",
      intro: "نفس اللي PivotTable بيعمله، بس بالمعادلات: إجمالي كل عمود، والربح، ونسبة المصروفات من المبيعات.",
      cols: ["A", "B", "C"],
      head: ["الفرع", "المبيعات", "المصروفات"],
      rows: [
        ["القاهرة", 120000, 70000],
        ["الجيزة", 80000, 55000],
        ["الإسكندرية", 60000, 40000]
      ],
      tasks: [
        {
          cell: "B5",
          ask: "في B5 اجمع مبيعات الفروع التلاتة من B2 لـ B4.",
          hint: "=SUM(B2:B4)",
          expect: 260000,
          check: function (f) {
            if (!/^=sum\(/i.test(f)) return "المطلوب دالة جمع =SUM( على عمود المبيعات.";
            var m = f.match(/sum\(\s*([a-d]\d+)\s*:\s*([a-d]\d+)\s*\)/i);
            if (!m) return "اكتب المدى بالشكل B2:B4.";
            if (m[1].toUpperCase() !== "B2" || m[2].toUpperCase() !== "B4") return "المدى غلط: عايز مبيعات كل الفروع من B2 لـ B4.";
            return "";
          },
          ok: "صح — إجمالي المبيعات 260,000."
        },
        {
          cell: "C5",
          ask: "وفي C5 اجمع المصروفات من C2 لـ C4.",
          hint: "=SUM(C2:C4)",
          expect: 165000,
          check: function (f) {
            if (!/^=sum\(/i.test(f)) return "المطلوب دالة جمع =SUM( على عمود المصروفات.";
            var m = f.match(/sum\(\s*([a-d]\d+)\s*:\s*([a-d]\d+)\s*\)/i);
            if (!m) return "اكتب المدى بالشكل C2:C4.";
            if (m[1].toUpperCase() !== "C2" || m[2].toUpperCase() !== "C4") return "المدى غلط: عايز مصروفات الفروع من C2 لـ C4.";
            return "";
          },
          ok: "صح — إجمالي المصروفات 165,000."
        },
        {
          cell: "B6",
          ask: "في B6 احسب الربح: إجمالي المبيعات ناقص إجمالي المصروفات (بمرجع الخليتين).",
          hint: "=B5-C5",
          expect: 95000,
          check: function (f) {
            var m = String(f).replace(/\s+/g, "").match(/^=([a-d]\d+)-([a-d]\d+)$/i);
            if (!m) return "المطلوب طرح خليتين بالشكل =B5-C5.";
            if (m[1].toUpperCase() !== "B5" || m[2].toUpperCase() !== "C5") return "استخدم B5 و C5 (الإجماليين).";
            return "";
          },
          ok: "تمام — الربح 95,000."
        }
      ]
    },
    x5: {
      title: "تدريب عملي · موديل What-if",
      intro: "سعر وتكلفة وكمية، والربح بيتحسب لوحده. غيّر أي رقم في الشيت وشوف أثره على الربح وعلى الكمية اللي توصلك لهدفك.",
      cols: ["A", "B"],
      head: ["البند", "القيمة"],
      rows: [
        ["سعر البيع", 100],
        ["التكلفة المتغيرة", 60],
        ["الكمية", 500],
        ["الربح", null],
        ["هامش الوحدة", null],
        ["الكمية المطلوبة لربح 25,000", null]
      ],
      tasks: [
        {
          cell: "B5",
          ask: "في B5 احسب الربح: (سعر البيع ناقص التكلفة) × الكمية — بمراجع الخلايا.",
          hint: "=(B2-B3)*B4",
          expect: 20000,
          check: function (f) {
            var n = String(f).replace(/\s+/g, "").replace(/^=/, "").toUpperCase();
            if (!/^\(B2-B3\)\*B4$/.test(n)) return "الصيغة المطلوبة: =(B2-B3)*B4 — الهامش في قوسين مضروب في الكمية.";
            return "";
          },
          ok: "صح — الربح 20,000 في الشهر."
        },
        {
          cell: "B6",
          ask: "وفي B6 احسب هامش الوحدة: سعر البيع ناقص التكلفة المتغيرة.",
          hint: "=B2-B3",
          expect: 40,
          check: function (f) {
            var n = String(f).replace(/\s+/g, "").toUpperCase();
            if (n !== "=B2-B3") return "المطلوب =B2-B3 (فرق الخليتين).";
            return "";
          },
          ok: "صح — هامش الوحدة 40 جنيه."
        },
        {
          cell: "B7",
          ask: "في B7 اعمل عكس الحساب: الربح المستهدف 25,000 ÷ هامش الوحدة = الكمية المطلوبة.",
          hint: "=25000/B6",
          expect: 625,
          check: function (f) {
            var n = String(f).replace(/\s+/g, "").toUpperCase();
            if (n !== "=25000/B6") return "المطلوب =25000/B6 — الهدف مقسوم على هامش الوحدة.";
            return "";
          },
          ok: "تمام — 625 وحدة. ده اللي Goal Seek بيعمله."
        }
      ]
    },
    x6: {
      title: "تدريب عملي · لوحة المؤشرات",
      intro: "ست أرقام بس في شاشة واحدة. الربح ونسبة المصروفات بيتحسبوا من الأرقام اللي فوق، فأي قيد جديد بيتحرك فيهم.",
      cols: ["A", "B"],
      head: ["المؤشر", "القيمة"],
      rows: [
        ["المبيعات", 250000],
        ["المصروفات", 155000],
        ["المخزون", 120000],
        ["مستحق على العملاء", 45000],
        ["الكاش", 60000],
        ["الربح", null],
        ["نسبة المصروفات %", null]
      ],
      tasks: [
        {
          cell: "B7",
          ask: "في B7 احسب الربح: المبيعات ناقص المصروفات (بمرجع الخليتين).",
          hint: "=B2-B3",
          expect: 95000,
          check: function (f) {
            var n = String(f).replace(/\s+/g, "").toUpperCase();
            if (n !== "=B2-B3") return "المطلوب =B2-B3 (مبيعات ناقص مصروفات).";
            return "";
          },
          ok: "صح — الربح 95,000."
        },
        {
          cell: "B8",
          ask: "وفي B8 احسب نسبة المصروفات من المبيعات بالنسبة المئوية: (المصروفات ÷ المبيعات) × 100.",
          hint: "=B3/B2*100",
          expect: 62,
          check: function (f) {
            var n = String(f).replace(/\s+/g, "").toUpperCase();
            if (n !== "=B3/B2*100") return "المطلوب =B3/B2*100 — قسمة ثم ضرب في 100 عشان تطلع نسبة.";
            return "";
          },
          ok: "تمام — 62%. لو النسبة دي بتزيد شهر بعد شهر، المشكلة في التكلفة."
        }
      ]
    }
  };

  /* ---------- حساب الخلايا ---------- */
  function colIdx(c) { return c.toUpperCase().charCodeAt(0) - 65; }

  function cellValue(sh, ref) {
    var m = String(ref).toUpperCase().match(/^([A-D])(\d+)$/);
    if (!m) return null;
    var c = colIdx(m[1]), r = parseInt(m[2], 10);
    if (r === 1) return sh.head[c];
    var row = sh.rows[r - 2];
    if (!row) return null;
    var v = row[c];
    return typeof v === "number" ? v : (v == null ? null : v);
  }

  function rangeVals(sh, a, b) {
    var ma = a.toUpperCase().match(/^([A-D])(\d+)$/), mb = b.toUpperCase().match(/^([A-D])(\d+)$/);
    if (!ma || !mb) return [];
    var c1 = colIdx(ma[1]), c2 = colIdx(mb[1]), r1 = parseInt(ma[2], 10), r2 = parseInt(mb[2], 10);
    var out = [];
    for (var r = r1; r <= r2; r++) {
      for (var c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
        var row = sh.rows[r - 2];
        if (!row) { out.push(null); continue; }
        out.push(row[c]);
      }
    }
    return out;
  }

  function nums(arr) { return arr.filter(function (v) { return typeof v === "number"; }); }

  function evaluate(sh, formula, extra) {
    var f = String(formula).replace(/^=/, "").trim();
    if (!f) return { err: "فاضية" };
    var ctx = extra || {};
    var depth = ctx.depth || 0;
    var norm = f.replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); });

    // الدوال المدعومة
    norm = norm.replace(/SUMIF\(\s*([A-D]\d+)\s*:\s*([A-D]\d+)\s*,\s*["“']?([^"”',)]+)["”']?\s*,\s*([A-D]\d+)\s*:\s*([A-D]\d+)\s*\)/gi,
      function (_, a, b, crit, c, d) {
        var keys = rangeVals(sh, a, b), vals = rangeVals(sh, c, d), sum = 0;
        var needle = String(crit).trim();
        for (var i = 0; i < keys.length; i++) {
          if (String(keys[i]).trim() === needle && typeof vals[i] === "number") sum += vals[i];
        }
        return String(sum);
      });

    norm = norm.replace(/SUM\(\s*([A-D]\d+)\s*:\s*([A-D]\d+)\s*\)/gi, function (_, a, b) {
      return "(" + nums(rangeVals(sh, a, b)).join("+") + ")";
    });
    norm = norm.replace(/AVERAGE\(\s*([A-D]\d+)\s*:\s*([A-D]\d+)\s*\)/gi, function (_, a, b) {
      var v = nums(rangeVals(sh, a, b));
      return v.length ? "(" + (v.reduce(function (s, x) { return s + x; }, 0) / v.length) + ")" : "0";
    });
    norm = norm.replace(/COUNT\(\s*([A-D]\d+)\s*:\s*([A-D]\d+)\s*\)/gi, function (_, a, b) {
      return String(nums(rangeVals(sh, a, b)).length);
    });
    norm = norm.replace(/VLOOKUP\(\s*["“']?([^"”',]+)["”']?\s*,\s*([A-D]\d+)\s*:\s*([A-D]\d+)\s*,\s*(\d+)\s*,\s*(FALSE|0|TRUE|1)\s*\)/gi,
      function (_, key, a, b, idx, exact) {
        var ma = a.toUpperCase().match(/^([A-D])(\d+)$/), mb = b.toUpperCase().match(/^([A-D])(\d+)$/);
        if (!ma || !mb) return "NA";
        var c1 = colIdx(ma[1]), c2 = colIdx(mb[1]), r1 = parseInt(ma[2], 10), r2 = parseInt(mb[2], 10);
        for (var r = r1; r <= r2; r++) {
          var row = sh.rows[r - 2]; if (!row) continue;
          var k = row[c1];
          if (String(k).trim() === String(key).trim()) {
            var want = c1 + (parseInt(idx, 10) - 1);
            if (want > c2) return "REF";
            return JSON.stringify(row[want]);
          }
        }
        return "NA";
      });

    if (/[A-Z]{2,}/i.test(norm.replace(/E[+-]?\d/g, ""))) return { err: "الدالة مش معروفة" };

    norm = norm.replace(/([A-D]\d+)/gi, function (ref) {
      if (ctx.cells && depth < 8) {
        var key = String(ref).toUpperCase();
        var typed = ctx.cells[key];
        if (typed) {
          var sub = evaluate(sh, typed, { cells: ctx.cells, depth: depth + 1 });
          return sub.err ? "0" : String(sub.value);
        }
      }
      var v = cellValue(sh, ref);
      return typeof v === "number" ? String(v) : "0";
    });

    if (!/^[\d+\-*/(). ]+$/.test(norm)) return { err: "الصيغة مش مفهومة" };
    try {
      var val = Function('"use strict";return (' + norm + ")")();
      if (typeof val !== "number" || !isFinite(val)) return { err: "النتيجة مش رقم" };
      return { value: Math.round(val * 100) / 100 };
    } catch (e) { return { err: "الصيغة فيها خطأ" }; }
  }

  /* ---------- الرسم ---------- */
  function money(n) {
    return Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  }

  function render(el, lid) {
    var sh = SHEETS[lid];
    if (!sh) return;
    var cells = {};   // "D13" -> نص المعادلة
    var done = {};    // index -> true

    var grid = '<div class="xls-wrap"><table class="xls"><thead><tr><th class="xls-corner"></th>';
    sh.cols.forEach(function (c) { grid += '<th class="xls-col">' + c + "</th>"; });
    grid += "</tr></thead><tbody>";
    var maxRow = sh.rows.length + 3;
    sh.tasks.forEach(function (t) {
      var n = parseInt(String(t.cell).replace(/\D/g, ""), 10);
      if (n > maxRow) maxRow = n;
    });
    for (var r = 1; r <= maxRow; r++) {
      grid += '<tr><th class="xls-row">' + r + "</th>";
      for (var c = 0; c < sh.cols.length; c++) {
        var ref = sh.cols[c] + r;
        var isTask = sh.tasks.some(function (t) { return t.cell === ref; });
        var val = "";
        if (r === 1) val = sh.head[c];
        else if (sh.rows[r - 2]) val = sh.rows[r - 2][c];
        var cls = "xls-cell" + (isTask ? " task" : "") + (typeof val === "number" ? " num" : "");
        grid += '<td class="' + cls + '" data-ref="' + ref + '">' + (val === null || val === undefined ? "" : val) + "</td>";
      }
      grid += "</tr>";
    }
    grid += "</tbody></table></div>";

    el.innerHTML =
      '<section class="practice">' +
        '<div class="pr-head"><span class="pr-tag">تدريب عملي</span><h2>' + sh.title + "</h2></div>" +
        "<p class=\"pr-intro\">" + sh.intro + "</p>" +
        '<div class="fxbar"><span class="fx">fx</span><span class="fx-addr" id="fxAddr">D13</span>' +
          '<input class="fx-in" id="fxIn" placeholder="اكتب المعادلة…" autocomplete="off" spellcheck="false" dir="ltr"></div>' +
        grid +
        '<div class="pr-tasks">' + sh.tasks.map(function (t, i) {
          return '<div class="pr-task" data-i="' + i + '">' +
            '<p class="pr-ask"><b>' + (i + 1) + ".</b> " + t.ask + "</p>" +
            '<p class="pr-fb" data-fb="' + i + '"></p>' +
            '<button class="pr-hint" data-hint="' + i + '">شوف صيغة المساعدة</button>' +
            '<code class="pr-code" data-code="' + i + '" hidden>' + t.hint + "</code>" +
            "</div>";
        }).join("") + "</div>" +
      "</section>";

    var fxIn = el.querySelector("#fxIn"), fxAddr = el.querySelector("#fxAddr");
    var active = sh.tasks[0].cell;
    fxAddr.textContent = active;
    var gridEl = el.querySelector(".xls");
    var wrapEl = el.querySelector(".xls-wrap");
    var cellEl = function (ref) { return gridEl.querySelector('[data-ref="' + ref + '"]'); };

    function paint() {
      Object.keys(cells).forEach(function (ref) {
        var cell = cellEl(ref); if (!cell) return;
        var res = evaluate(sh, cells[ref], { cells: cells });
        cell.textContent = res.err ? "#خطأ" : money(res.value);
        cell.classList.toggle("has-f", true);
      });
      sh.tasks.forEach(function (t, i) {
        var cell = cellEl(t.cell); if (!cell) return;
        cell.classList.toggle("ok", !!done[i]);
      });
    }

    function focusCell(ref) {
      active = ref;
      fxAddr.textContent = ref;
      fxIn.value = cells[ref] || "";
      fxIn.focus();
      Array.prototype.forEach.call(gridEl.querySelectorAll(".xls-cell.active"), function (c) { c.classList.remove("active"); });
      var cell = cellEl(ref); if (cell) cell.classList.add("active");
    }

    gridEl.addEventListener("click", function (e) {
      var td = e.target.closest("td.xls-cell");
      if (!td) return;
      focusCell(td.getAttribute("data-ref"));
    });

    fxIn.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      e.preventDefault();
      var f = fxIn.value.trim();
      var ti = sh.tasks.findIndex(function (t) { return t.cell === active; });
      if (!f) { cells[active] = ""; paint(); return; }
      cells[active] = f;
      var res = evaluate(sh, f, { cells: cells });
      paint();
      if (ti < 0) return;                    // خلية حرة: تتحسب وخلاص
      var fb = el.querySelector('[data-fb="' + ti + '"]');
      var t = sh.tasks[ti];
      var problem = t.check(f);
      if (res.err) { fb.className = "pr-fb no"; fb.textContent = "المعادلة مش شغالة: " + res.err + ". جرّب تاني."; return; }
      if (problem) { fb.className = "pr-fb no"; fb.textContent = problem; return; }
      if (Math.abs(res.value - t.expect) > 0.01) {
        fb.className = "pr-fb no";
        fb.textContent = "المعادلة مفهومة بس النتيجة " + money(res.value) + " والمفروض " + money(t.expect) + ". راجع المدى.";
        return;
      }
      done[ti] = true;
      fb.className = "pr-fb ok";
      fb.textContent = "✓ " + t.ok;
      paint();
      if (typeof window.__practiceDone === "function") window.__practiceDone(lid, ti, sh.tasks.length);
    });

    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-hint]");
      if (!b) return;
      var code = el.querySelector('[data-code="' + b.getAttribute("data-hint") + '"]');
      code.hidden = !code.hidden;
    });
  }

  window.PRACTICE = { sheets: SHEETS, render: render, evaluate: evaluate };
})();
