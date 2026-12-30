/* ملف شركة دلتا للتوريدات التجارية — البيانات والحل المرجعي (يستخدمه محرك الترحيل اليدوي). */
(function () {
  "use strict";

  var COMPANY = {
    name: "شركة دلتا للتوريدات التجارية",
    activity: "تجارة جملة — مستلزمات مكتبية وأجهزة",
    address: "27 شارع البحر، طنطا، الغربية",
    cr: "48215",
    taxId: "512-847-963",
    vat: 14,
    capital: 500000,
    period: "يناير 2026"
  };

  /* الحسابات: كود، اسم، نوع، طبيعة الرصيد */
  var ACCOUNTS = [
    ["1101", "الخزنة", "asset", "debit"],
    ["1102", "البنك الأهلي — جاري", "asset", "debit"],
    ["1103", "العملاء (مدينون)", "asset", "debit"],
    ["1104", "المخزون", "asset", "debit"],
    ["1105", "مصروفات مقدمة", "asset", "debit"],
    ["1201", "أثاث ومعدات مكتبية", "asset", "debit"],
    ["1202", "سيارات", "asset", "debit"],
    ["1203", "مجمع إهلاك الأثاث", "asset", "credit"],
    ["1204", "مجمع إهلاك السيارات", "asset", "credit"],
    ["2101", "الموردون (دائنون)", "liability", "credit"],
    ["2102", "ض.ق.م مستحقة (مخرجات)", "liability", "credit"],
    ["2103", "ض.ق.م مدخلات", "asset", "debit"],
    ["2104", "مصروفات مستحقة", "liability", "credit"],
    ["2105", "قرض بنكي طويل الأجل", "liability", "credit"],
    ["3101", "رأس المال", "equity", "credit"],
    ["3102", "أرباح محتجزة", "equity", "credit"],
    ["3103", "مسحوبات المالك", "equity", "debit"],
    ["4101", "المبيعات", "revenue", "credit"],
    ["4102", "مردودات المبيعات", "revenue", "debit"],
    ["4103", "خصم مسموح به للعملاء", "revenue", "debit"],
    ["5101", "تكلفة البضاعة المباعة", "expense", "debit"],
    ["5102", "الرواتب والأجور", "expense", "debit"],
    ["5103", "إيجار المقر", "expense", "debit"],
    ["5104", "كهرباء ومياه", "expense", "debit"],
    ["5105", "مصروف الإهلاك", "expense", "debit"],
    ["5106", "مصاريف بنكية", "expense", "debit"],
    ["5107", "خصم مكتسب من الموردين", "expense", "credit"],
    ["5108", "مردودات المشتريات", "expense", "credit"]
  ];

  /* الأرصدة الافتتاحية 1 يناير 2026 (مدين موجب) */
  var OPENING = {
    "1101": 120000,
    "1102": 180000,
    "1103": 60000,
    "1104": 150000,
    "1201": 80000,
    "1202": 200000,
    "1203": -20000,
    "1204": -40000,
    "2101": -90000,
    "3101": -500000,
    "3102": -140000
  };

  /* الحل المرجعي: قيود يناير 2026 بالترتيب */
  var REF_ENTRIES = [
    { id: "E1", date: "2026-01-05", doc: "PI-2026-0087", desc: "شراء ورق A4 من المصنع المصري — فاتورة PI-2026-0087",
      lines: [["1104", 7000, 0], ["2103", 980, 0], ["2101", 0, 7980]] },
    { id: "E2", date: "2026-01-12", doc: "SI-2026-0142", desc: "بيع لمكتب الأمل — فاتورة SI-2026-0142",
      lines: [["1103", 12129.6, 0], ["4101", 0, 10640], ["2102", 0, 1489.6]] },
    { id: "E3", date: "2026-01-12", doc: "SI-2026-0142", desc: "تكلفة البضاعة المباعة عن فاتورة SI-2026-0142",
      lines: [["5101", 7450, 0], ["1104", 0, 7450]] },
    { id: "E4", date: "2026-01-18", doc: "RC-2026-0055", desc: "تحصيل من مكتب الأمل — إيصال RC-2026-0055",
      lines: [["1101", 5000, 0], ["1103", 0, 5000]] },
    { id: "E5", date: "2026-01-18", doc: "TRF-2026-0118", desc: "سداد للمصنع المصري بتحويل بنكي TRF-2026-0118",
      lines: [["2101", 10000, 0], ["1102", 0, 10000]] },
    { id: "E6", date: "2026-01-20", doc: "PI-2026-0091", desc: "شراء بخصم تجاري 5% — فاتورة PI-2026-0091",
      lines: [["1104", 13300, 0], ["2103", 1862, 0], ["2101", 0, 15162]] },
    { id: "E7", date: "2026-01-22", doc: "CN-2026-0012", desc: "مردودات مبيعات — إشعار خصم CN-2026-0012",
      lines: [["4102", 475, 0], ["2102", 66.5, 0], ["1103", 0, 541.5]] },
    { id: "E8", date: "2026-01-24", doc: "CN-2026-0007", desc: "مردودات مشتريات — إشعار خصم CN-2026-0007",
      lines: [["2101", 798, 0], ["5108", 0, 700], ["2103", 0, 98]] },
    { id: "E9", date: "2026-01-31", doc: "PAY-2026-01", desc: "رواتب يناير — مسير PAY-2026-01",
      lines: [["5102", 64200, 0], ["1101", 0, 55201], ["2104", 0, 8999]] }
  ];

  var ACC = {};
  ACCOUNTS.forEach(function (a) { ACC[a[0]] = { code: a[0], name: a[1], type: a[2], nature: a[3] }; });

  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

  /* هل القيد متوازن؟ ويرجّع المشكلة بالعربي لو فيه */
  function validateEntry(entry) {
    var d = 0, c = 0;
    var lines = (entry && entry.lines) || [];
    if (lines.length < 2) return { ok: false, msg: "القيد محتاج سطرين على الأقل: طرف مدين وطرف دائن." };
    for (var i = 0; i < lines.length; i++) {
      var code = lines[i][0], dr = round2(lines[i][1]), cr = round2(lines[i][2]);
      if (!ACC[code]) return { ok: false, msg: "الحساب " + code + " مش موجود في شجرة الحسابات." };
      if (dr < 0 || cr < 0) return { ok: false, msg: "المبالغ مينفعش تكون سالبة." };
      if (dr && cr) return { ok: false, msg: "السطر " + (i + 1) + " فيه مدين ودائن مع بعض — كل سطر طرف واحد." };
      if (!dr && !cr) return { ok: false, msg: "السطر " + (i + 1) + " فاضي من المبلغ." };
      d = round2(d + dr); c = round2(c + cr);
    }
    if (d !== c) return { ok: false, msg: "القيد مش متوازن: مدين " + d + " مقابل دائن " + c + "، الفرق " + round2(d - c) + ".", diff: round2(d - c) };
    return { ok: true, debit: d, credit: c };
  }

  /* الأستاذ: حركة كل حساب ورصيده */
  function ledger(entries) {
    var out = {};
    Object.keys(ACC).forEach(function (code) {
      out[code] = { code: code, name: ACC[code].name, opening: round2(OPENING[code] || 0), rows: [], balance: round2(OPENING[code] || 0) };
    });
    (entries || []).forEach(function (e) {
      (e.lines || []).forEach(function (l) {
        var code = l[0];
        if (!out[code]) return;
        out[code].rows.push({ date: e.date, desc: e.desc, debit: round2(l[1]), credit: round2(l[2]) });
        out[code].balance = round2(out[code].balance + round2(l[1]) - round2(l[2]));
      });
    });
    return out;
  }

  /* ميزان المراجعة */
  function trialBalance(entries) {
    var led = ledger(entries);
    var rows = Object.keys(led).map(function (k) {
      var a = led[k];
      return { code: a.code, name: a.name, debit: a.balance > 0 ? a.balance : 0, credit: a.balance < 0 ? -a.balance : 0 };
    }).filter(function (r) { return r.debit || r.credit; });
    var td = round2(rows.reduce(function (s, r) { return s + r.debit; }, 0));
    var tc = round2(rows.reduce(function (s, r) { return s + r.credit; }, 0));
    return { rows: rows, totalDebit: td, totalCredit: tc, balanced: td === tc, diff: round2(td - tc) };
  }

  /* قائمة الدخل — مشتقة من أنواع الحسابات عشان تتطابق مع الميزانية دايمًا */
  function incomeStatement(entries) {
    var led = ledger(entries);
    function bal(code) { return led[code] ? led[code].balance : 0; }
    var sales = -bal("4101");
    var salesReturns = bal("4102");
    var discounts = bal("4103");
    var netSales = round2(sales - salesReturns - discounts);
    var cogs = round2(bal("5101") + bal("5108"));      // 5108 دائن فبيقلل التكلفة
    var gross = round2(netSales - cogs);
    var opexAcc = ["5102", "5103", "5104", "5105", "5106"];
    var opex = round2(opexAcc.reduce(function (s, c) { return round2(s + bal(c)); }, 0));
    var otherCredit = round2(bal("5107"));             // خصم مكتسب: دائن
    var revenue = round2(-(bal("4101") + bal("4102") + bal("4103")));
    var expense = round2(["5101","5102","5103","5104","5105","5106","5107","5108"]
      .reduce(function (s, c) { return round2(s + bal(c)); }, 0));
    return {
      sales: round2(sales), salesReturns: round2(salesReturns), netSales: netSales,
      cogs: cogs, gross: gross, opex: opex, otherCredit: otherCredit,
      revenue: revenue, expense: expense, net: round2(revenue - expense)
    };
  }

  /* المركز المالي — مشتق من نفس الأرصدة فبيتطابق مع قائمة الدخل */
  function balanceSheet(entries) {
    var led = ledger(entries);
    function bal(code) { return led[code] ? led[code].balance : 0; }
    var assets = ["1101", "1102", "1103", "1104", "1105", "1201", "1202", "1203", "1204", "2103"]
      .reduce(function (s, c) { return round2(s + bal(c)); }, 0);
    var liab = ["2101", "2102", "2104", "2105"].reduce(function (s, c) { return round2(s - bal(c)); }, 0);
    var equity = ["3101", "3102", "3103"].reduce(function (s, c) { return round2(s - bal(c)); }, 0);
    var net = incomeStatement(entries).net;
    var eq = round2(equity + net);
    return { assets: assets, liabilities: liab, equity: eq, capitalEquity: equity, net: net, diff: round2(assets - liab - eq) };
  }

  /* مقارنة قيد الطالب بالحل المرجعي (بتقبل ترتيب مختلف للسطور) */
  function compareEntry(student, ref) {
    var norm = function (e) {
      return (e.lines || []).map(function (l) { return l[0] + "|" + round2(l[1]) + "|" + round2(l[2]); }).sort().join(";");
    };
    if (norm(student) === norm(ref)) return { ok: true, msg: "القيد مطابق للحل المرجعي." };
    var v = validateEntry(student);
    if (!v.ok) return { ok: false, msg: v.msg };
    return { ok: false, msg: "القيد متوازن، بس الحسابات أو المبالغ مختلفة عن الحل. راجع المستند والحسابات المستخدمة." };
  }

  window.COMPANY = {
    data: COMPANY,
    accounts: ACC,
    accountList: ACCOUNTS.map(function (a) { return { code: a[0], name: a[1], type: a[2], nature: a[3] }; }),
    opening: OPENING,
    refEntries: REF_ENTRIES,
    validateEntry: validateEntry,
    compareEntry: compareEntry,
    ledger: ledger,
    trialBalance: trialBalance,
    incomeStatement: incomeStatement,
    balanceSheet: balanceSheet,
    round2: round2
  };
})();
