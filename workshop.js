/* ورشة الشركة — محاكاة شغل محاسب داخل شركة: مستندات حقيقية، واكتب القيد بنفسك.
   البيانات من data-workshop.js (window.WORKSHOP). الصفحة على المسار #/workshop. */
(function () {
  "use strict";

  var W = null;
  var WID = null;
  var KEY = "ws.v1.entries";
  var SPOTS = [
    { id: "delta", data: "WORKSHOP", lang: "ar" },
    { id: "northbridge", data: "WORKSHOP_EN", lang: "en" }
  ];
  function spots() {
    return SPOTS.filter(function (sp) {
      var d = window[sp.data];
      return d && d.tasks && d.tasks.length;
    });
  }
  function spotById(id) {
    var all = spots();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function keyFor() { return KEY + "." + (WID || "x"); }
  function isEn() { var sp = spotById(WID); return !!(sp && sp.lang === "en"); }
  var LBL = {
    ar: {
      supplier: "المورد", customer: "العميل", buyer: "المشتري", payee: "المدفوع له",
      item: "البيان", qty: "الكمية", unitPrice: "سعر الوحدة", total: "الإجمالي",
      subtotal: "الإجمالي قبل الضريبة", vat: "ض.ق.م", exempt: " — معفى",
      date: "التاريخ", desc: "البيان", debit: "مدين", credit: "دائن", balance: "الرصيد",
      openBal: "رصيد افتتاحي", closeBal: "رصيد آخر الفترة", account: "الحساب", holder: "صاحب الحساب",
      name: "الاسم", role: "الوظيفة", basic: "أساسي", allow: "بدلات", ded: "خصم", net: "الصافي",
      bookQty: "دفتر", countQty: "جرد", diff: "الفرق", cost: "التكلفة", value: "القيمة",
      asset: "الأصل", costAsset: "تكلفة الأصل", life: "العمر الإنتاجي", method: "طريقة الإهلاك",
      salvage: "قيمة الإنقاذ", annual: "الإهلاك السنوي", monthly: "إهلاك الشهر",
      accBefore: "مجمع الإهلاك قبل", accAfter: "مجمع الإهلاك بعد", bookAfter: "القيمة الدفترية بعد",
      outputVat: "ض.ق.م مخرجات (بيع)", inputVat: "ض.ق.م مدخلات (شراء)", netPayable: "الصافي المستحق للمصلحة",
      warehouse: "المستودع", committee: "لجنة الجرد", bank: "البنك", accNo: "الحساب",
      revClose: "إقفال الإيرادات", expTotal: "إجمالي المصروفات", netProfit: "صافي الربح",
      retainedBefore: "أرباح محتجزة قبل", retainedAfter: "أرباح محتجزة بعد", years: "سنة",
      drawFor: "ادفعوا لأمر", amount: "المبلغ", drawer: "الساحب", deposit: "الإيداع", terms: "الشروط: ",
      period: "الفترة: ", onAccount: "على حساب: ", maba: "تكلفة البضاعة المبيعة (من كارت الصنف): ",
      totalRow: "الإجمالي", sign: "التوقيع", egp: "جنيه مصري", collected: "المبلغ المحصّل", paid: "المبلغ المصروف"
    },
    en: {
      supplier: "Supplier", customer: "Customer", buyer: "Buyer", payee: "Payee",
      item: "Description", qty: "Qty", unitPrice: "Unit price", total: "Total",
      subtotal: "Subtotal", vat: "VAT", exempt: " — exempt",
      date: "Date", desc: "Description", debit: "Debit", credit: "Credit", balance: "Balance",
      openBal: "Opening balance", closeBal: "Closing balance", account: "Account", holder: "Account holder",
      name: "Name", role: "Role", basic: "Basic", allow: "Allowances", ded: "Deductions", net: "Net",
      bookQty: "Book qty", countQty: "Counted", diff: "Diff", cost: "Cost", value: "Value",
      asset: "Asset", costAsset: "Asset cost", life: "Useful life", method: "Method",
      salvage: "Salvage value", annual: "Annual depreciation", monthly: "Monthly depreciation",
      accBefore: "Accumulated before", accAfter: "Accumulated after", bookAfter: "Book value after",
      outputVat: "Output VAT (sales)", inputVat: "Input VAT (purchases)", netPayable: "Net payable to authority",
      warehouse: "Warehouse", committee: "Count committee", bank: "Bank", accNo: "Account",
      revClose: "Close revenue", expTotal: "Total expenses", netProfit: "Net profit",
      retainedBefore: "Retained earnings before", retainedAfter: "Retained earnings after", years: "years",
      drawFor: "Pay to the order of", amount: "Amount", drawer: "Drawer", deposit: "Deposit to", terms: "Terms: ",
      period: "Period: ", onAccount: "Against invoice: ", maba: "Cost of goods sold (item card): ",
      totalRow: "Total", sign: "Signature", egp: "EGP", collected: "Amount received", paid: "Amount paid"
    }
  };
  function T(k) { return (LBL[isEn() ? "en" : "ar"][k]) || k; }
  var PREV = null;
  var TAB = "doc";
  var LACC = null;
  var POST_OPEN = null;
  var AR = "٠١٢٣٤٥٦٧٨٩";

  /* ---------- أدوات ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function fmt(n) {
    if (n == null || n === "" || isNaN(n)) return "";
    var neg = n < 0;
    n = Math.abs(Number(n));
    var s = (Math.round(n * 100) / 100).toString();
    var p = s.split(".");
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    if (p[1]) p[1] = (p[1] + "00").slice(0, 2);
    return (neg ? "−" : "") + p.join(p[1] ? "." : "");
  }
  function num(v) {
    if (typeof v === "number") return v;
    var s = String(v == null ? "" : v).replace(/[٠-٩]/g, function (c) { return AR.indexOf(c); }).replace(/[^\d.\-]/g, "");
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }
  function lastNum(s) {
    var m = String(s).match(/([\d٠-٩][\d٠-٩,٬.]*)\s*$/);
    return m ? num(m[1]) : null;
  }
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function dateAr(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!m) return String(iso || "");
    if (isEn()) return Number(m[3]) + " " + MONTHS_EN[Number(m[2]) - 1] + " " + m[1];
    return Number(m[3]) + " " + MONTHS[Number(m[2]) - 1] + " " + m[1];
  }
  function shortAcc(a) {
    var p = String(a || "").split(" — ");
    return p[0] + (p[p.length - 1] && p.length > 1 ? " · " + p[p.length - 1] : "");
  }
  function isCash(a) { return /1101|خزنة|Cash/i.test(a); }
  function isBank(a) { return /1102|بنك|Bank/i.test(a); }
  function isVat(a) { return /ض\.ق\.م|VAT|ضريبة/i.test(a); }

  /* ---------- الحالة ---------- */
  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(keyFor()) || "[]");
      if (Array.isArray(v)) return v.filter(function (e) { return e && e.id && e.lines && e.lines.length; });
    } catch (e) {}
    return [];
  }
  function save(list) { try { localStorage.setItem(keyFor(), JSON.stringify(list)); } catch (e) {} }
  function loadFor(id) {
    try {
      var v = JSON.parse(localStorage.getItem(KEY + "." + id) || "[]");
      if (Array.isArray(v)) return v.filter(function (e) { return e && e.id; });
    } catch (e) {}
    return [];
  }
  function ids(entries) { return entries.map(function (e) { return e.id; }); }

  /* ---------- نوع المستند ---------- */
  function kindOf(t) {
    if (t.doc && t.doc.kind) return t.doc.kind;
    var ref = String(t.docRef || "").toUpperCase();
    var title = String(t.docTitle || "");
    if (/^PI/.test(ref)) return "invoice-buy";
    if (/^SI/.test(ref)) return "invoice-sell";
    if (/^RC/.test(ref)) return "receipt";
    if (/^CH/.test(ref)) return "cheque";
    if (/^PV/.test(ref)) return "payment";
    if (/^PAY/.test(ref)) return "payroll";
    if (/^BS/.test(ref)) return "bank";
    if (/^EXP|^UTL/.test(ref)) return "bill";
    if (/شيك/.test(title)) return "cheque";
    return "voucher";
  }

  /* ---------- رندرات المستندات ---------- */
  function money(n) { return fmt(num(n)); }
  function regLine(p) {
    var out = [];
    var en = isEn();
    if (p && p.taxId && p.taxId !== "—") out.push((en ? "Tax ID " : "رقم ضريبي ") + p.taxId);
    if (p && p.phone && p.phone !== "—") out.push((en ? "Tel " : "ت ") + p.phone);
    return out.join(" · ");
  }
  function letterheadOf(p) {
    if (!p || !p.name) {
      var c = (window.COMPANY && window.COMPANY.data) || W.company || {};
      p = { name: c.name, address: c.address, taxId: c.taxId, phone: c.phone };
    }
    return '<div class="wp-brand"><b>' + esc(p.name) + '</b>' +
      (p.address ? '<span>' + esc(p.address) + '</span>' : '') +
      (regLine(p) ? '<span class="wp-reg">' + esc(regLine(p)) + '</span>' : "") + '</div>';
  }
  function titleBlock(d, kindLabel) {
    return '<div class="wp-title"><span class="wp-kind">' + esc(kindLabel || d.title || "مستند") + '</span>' +
      '<b class="wp-ref">' + esc(d.number || "") + '</b>' +
      '<span class="wp-date">' + esc(dateAr(d.date)) + '</span>' +
      (d.dueDate && d.dueDate !== "—" ? '<span class="wp-date">استحقاق ' + esc(dateAr(d.dueDate)) + '</span>' : "") +
      '</div>';
  }
  function head(d, kindLabel, issuer) {
    return '<div class="wp-head">' + letterheadOf(issuer) + titleBlock(d, kindLabel) + '</div>';
  }
  function partyBlock(label, p) {
    if (!p || !p.name) return "";
    return '<div class="wp-party"><span class="wp-pl">' + esc(label) + '</span>' +
      '<div class="wp-pb"><b>' + esc(p.name) + '</b>' +
      (p.address ? '<i>' + esc(p.address) + '</i>' : "") +
      (regLine(p) ? '<i>' + esc(regLine(p)) + '</i>' : "") + '</div></div>';
  }
  function itemsTbl(d) {
    var its = d.items || [];
    if (!its.length) return "";
    return '<table class="wp-tbl"><thead><tr><th>' + T("item") + '</th><th>' + T("qty") + '</th><th>' + T("unitPrice") + '</th><th>' + T("total") + '</th></tr></thead><tbody>' +
      its.map(function (it) {
        return '<tr><td class="wp-desc">' + esc(it.desc || "") + '</td>' +
          '<td>' + (it.qty != null ? fmt(it.qty) + (it.unit ? " " + esc(it.unit) : "") : "—") + '</td>' +
          '<td>' + (it.unitPrice != null ? money(it.unitPrice) : "—") + '</td>' +
          '<td class="wp-amt">' + money(it.total) + '</td></tr>';
      }).join("") + '</tbody></table>';
  }
  function rowL(label, val, cls) {
    return '<div class="' + (cls || "") + '"><span>' + label + '</span><b>' + val + '</b></div>';
  }
  function totalsTbl(d) {
    var o = '<div class="wp-tot">';
    if (d.subtotal != null) o += rowL(T("subtotal"), money(d.subtotal));
    if (d.vat != null) o += rowL(T("vat") + (d.vatRate && d.vatRate !== "معفى" && d.vatRate !== "exempt" ? " " + esc(d.vatRate) : (/معفى|exempt/.test(d.vatRate || "") ? T("exempt") : "")), money(d.vat));
    if (d.total != null) o += rowL(T("total"), money(d.total), "grand");
    return o + '</div>';
  }
  function foot(d) {
    var paid = d.status && d.status.paid;
    return '<div class="wp-foot">' +
      (d.status && d.status.label ? '<span class="wp-stamp ' + (paid ? "paid" : "due") + '">' + esc(d.status.label) + '</span>' : "") +
      '<div class="wp-sign"><span>' + esc(d.signature && d.signature !== "—" ? d.signature : "التوقيع") + '</span><i></i></div></div>' +
      (d.receivedBy ? '<p class="wp-recv">' + esc(d.receivedBy) + '</p>' : "");
  }
  function metaLine(d) {
    var bits = [];
    if (d.paymentTerms && d.paymentTerms !== "—") bits.push(T("terms") + d.paymentTerms);
    if (d.period) bits.push(T("period") + d.period);
    if (d.service) bits.push(d.service);
    return bits.length ? '<p class="wp-meta">' + esc(bits.join(" · ")) + '</p>' : "";
  }
  function trow(label, val) {
    return '<tr><td class="wp-desc">' + label + '</td><td class="wp-amt">' + val + '</td></tr>';
  }

  function rInvoice(d) {
    var sell = /sale/.test(d.type);
    var issuer = sell ? d.seller : (d.seller || d.vendor);
    return head(d, d.title, issuer) +
      partyBlock(sell ? T("customer") : T("supplier"), sell ? d.buyer : (d.seller || d.vendor)) +
      metaLine(d) + itemsTbl(d) + totalsTbl(d) +
      (d.costOfGoods ? '<p class="wp-note-in">' + T("maba") + '<b>' + money(d.costOfGoods) + '</b></p>' : "") +
      (d.notes ? '<p class="wp-note-in">' + esc(d.notes) + '</p>' : "") + foot(d);
  }

  function rReceipt(d) {
    return head(d, d.title, d.to) +
      '<div class="wp-receipt">' +
      '<div class="wp-rc-amt"><span>' + T("collected") + '</span><b>' + money(d.amount) + '</b><small>' + T("egp") + '</small></div>' +
      '<div class="wp-rc-grid">' +
      '<div><span>من</span><b>' + esc((d.from && d.from.name) || "") + '</b></div>' +
      '<div><span>طريقة التحصيل</span><b>' + esc(d.method || "") + '</b></div>' +
      '<div><span>على حساب فاتورة</span><b>' + esc(d.againstInvoice || "—") + '</b></div>' +
      '<div><span>المتبقي على العميل</span><b>' + money(d.remainingAfter) + '</b></div>' +
      '</div>' + metaLine(d) +
      (d.notes ? '<p class="wp-note-in">' + esc(d.notes) + '</p>' : "") + foot(d) + '</div>';
  }

  function rCheque(d) {
    return '<div class="wp-cheque">' +
      '<div class="wp-ch-top"><span class="wp-ch-bank">' + esc(d.bank || "") + '</span>' +
      '<span class="wp-ch-no">' + esc(d.chequeNo ? "شيك رقم " + d.chequeNo : "") + '</span></div>' +
      '<div class="wp-ch-date">التاريخ: <b>' + esc(dateAr(d.date)) + '</b>' +
      (d.dueDate && d.dueDate !== "—" ? ' · استحقاق: ' + esc(dateAr(d.dueDate)) : "") + '</div>' +
      '<div class="wp-ch-pay"><span>' + T("drawFor") + '</span><b>' + esc((d.drawee && d.drawee.name) || "") + '</b></div>' +
      '<div class="wp-ch-amt"><span>' + T("amount") + '</span><b>' + money(d.amount) + '</b><small>' + esc(d.amountWords || "") + '</small></div>' +
      '<div class="wp-ch-two"><div><span>' + T("drawer") + '</span><b>' + esc((d.drawer && d.drawer.name) || "") + '</b></div>' +
      '<div><span>' + T("deposit") + '</span><b>' + esc(d.depositAccount || "") + '</b></div></div>' +
       (d.againstInvoice ? '<p class="wp-note-in">' + T("onAccount") + esc(d.againstInvoice) + '</p>' : "") +
      '<div class="wp-ch-sign"><span>' + esc(d.signature || "توقيع الساحب") + '</span><i></i></div>' +
      '<div class="wp-ch-micr">' + esc(String(d.chequeNo || "").padStart(6, "0")) + ' ⑆ ' + esc(String(d.number || "").replace(/\D/g, "")) + ' ⑆</div>' +
      '</div>';
  }

  function rPayment(d) {
    return head(d, d.title, d.payer) + partyBlock(T("payee"), d.payee) + metaLine(d) +
      '<div class="wp-rc-amt"><span>' + T("paid") + '</span><b>' + money(d.amount) + '</b><small>' + T("egp") + '</small></div>' +
      '<div class="wp-rc-grid">' +
      '<div><span>طريقة الصرف</span><b>' + esc(d.method || "") + '</b></div>' +
      '<div><span>شيك رقم</span><b>' + esc(d.chequeNo || "—") + '</b></div>' +
      '<div><span>البنك</span><b>' + esc(d.bank || "—") + '</b></div>' +
      '<div><span>على حساب فاتورة</span><b>' + esc(d.againstInvoice || "—") + '</b></div>' +
      '<div><span>رصيد المورد بعد السداد</span><b>' + money(d.supplierBalanceAfter) + '</b></div>' +
      '</div>' + foot(d);
  }

  function rPayroll(d) {
    var emps = d.employees || [];
    return head(d, d.title, d.payer) +
      '<div class="wp-bank-head"><span>' + T("bank") + ': ' + esc(((d.bank && d.bank.name) || "") + (d.bank && d.bank.branch ? " — " + d.bank.branch : "")) + '</span>' +
      '<span>' + T("accNo") + ': ' + esc((d.bank && d.bank.accountNo) || "") + '</span></div>' +
      '<table class="wp-tbl"><thead><tr><th>' + T("name") + '</th><th>' + T("role") + '</th><th>' + T("basic") + '</th><th>' + T("allow") + '</th><th>' + T("ded") + '</th><th>' + T("net") + '</th></tr></thead><tbody>' +
      emps.map(function (e) {
        return '<tr><td class="wp-desc">' + esc(e.name) + '</td><td>' + esc(e.role || "") + '</td>' +
          '<td class="wp-amt">' + money(e.basic) + '</td><td class="wp-amt">' + money(e.allowances) + '</td>' +
          '<td class="wp-amt">' + money(e.deductions) + '</td><td class="wp-amt"><b>' + money(e.net) + '</b></td></tr>';
      }).join("") +
      (d.totals ? '<tr class="wp-trow"><td>' + T("totalRow") + '</td><td></td><td class="wp-amt">' + money(d.totals.basic) + '</td>' +
        '<td class="wp-amt">' + money(d.totals.allowances) + '</td><td class="wp-amt">' + money(d.totals.deductions) + '</td>' +
        '<td class="wp-amt"><b>' + money(d.totals.net) + '</b></td></tr>' : "") +
      '</tbody></table>' + metaLine(d) + foot(d);
  }

  function rBank(d) {
    var movs = d.movements || [];
    return head(d, d.title, { name: (d.bank && d.bank.name) || "", address: (d.bank && d.bank.branch) || "", phone: "" }) +
      '<div class="wp-bank-head"><span>' + T("holder") + ': ' + esc((d.accountHolder && d.accountHolder.name) || "") + '</span>' +
      '<span>' + T("accNo") + ': ' + esc(d.accountNo || "") + '</span></div>' +
      '<table class="wp-tbl wp-tbl-bank"><thead><tr><th>' + T("date") + '</th><th>' + T("desc") + '</th><th>' + T("debit") + '</th><th>' + T("credit") + '</th><th>' + T("balance") + '</th></tr></thead><tbody>' +
      '<tr class="wp-trow"><td colspan="2">' + T("openBal") + '</td><td>—</td><td>—</td><td class="wp-amt"><b>' + money(d.openingBalance) + '</b></td></tr>' +
      movs.map(function (m) {
        return '<tr><td class="wp-c">' + esc(dateAr(m.date)) + '</td><td class="wp-desc">' + esc(m.desc) + '</td>' +
          '<td class="wp-amt">' + (num(m.debit) ? money(m.debit) : "—") + '</td>' +
          '<td class="wp-amt">' + (num(m.credit) ? money(m.credit) : "—") + '</td>' +
          '<td class="wp-amt">' + money(m.balance) + '</td></tr>';
      }).join("") +
      '<tr class="wp-trow"><td colspan="4">' + T("closeBal") + '</td><td class="wp-amt"><b>' + money(d.closingBalance) + '</b></td></tr>' +
      '</tbody></table>' + foot(d);
  }

  function rDep(d) {
    var a = d.asset || {};
    return head(d, d.title, (window.COMPANY && window.COMPANY.data)) +
      partyBlock(T("asset"), { name: a.name || "", address: T("account") + " " + (a.account || "") + " · " + dateAr(a.startDate) }) +
      '<table class="wp-tbl"><thead><tr><th>البيان</th><th>القيمة</th></tr></thead><tbody>' +
      trow(T("costAsset"), money(a.cost)) +
      trow(T("life"), (a.lifeYears || "—") + " " + T("years")) +
      trow(T("method"), esc(a.method || "—")) +
      trow(T("salvage"), money(a.salvage)) +
      trow(T("annual"), money(d.annual)) +
      trow(T("monthly"), money(d.monthly)) +
      trow(T("accBefore"), money(d.accumulatedBefore)) +
      trow(T("accAfter"), money(d.accumulatedAfter)) +
      trow(T("bookAfter"), money(d.bookValueAfter)) +
      '</tbody></table>' + foot(d);
  }

  function rCount(d) {
    return head(d, d.title, (window.COMPANY && window.COMPANY.data)) +
      '<div class="wp-bank-head"><span>' + T("warehouse") + ': ' + esc(d.warehouse || "") + '</span><span>' + T("committee") + ': ' + esc(d.countedBy || "") + '</span></div>' +
      '<table class="wp-tbl"><thead><tr><th>' + T("item") + '</th><th>' + T("bookQty") + '</th><th>' + T("countQty") + '</th><th>' + T("diff") + '</th><th>' + T("cost") + '</th><th>' + T("value") + '</th></tr></thead><tbody>' +
      (d.items || []).map(function (i) {
        return '<tr><td class="wp-desc">' + esc(i.desc) + '</td><td class="wp-amt">' + fmt(i.bookQty) + '</td>' +
          '<td class="wp-amt">' + fmt(i.countedQty) + '</td><td class="wp-amt">' + fmt(i.diff) + '</td>' +
          '<td class="wp-amt">' + money(i.cost) + '</td><td class="wp-amt">' + money(i.value) + '</td></tr>';
      }).join("") +
      '<tr class="wp-trow"><td>الإجمالي</td><td colspan="4">الدفاتر ' + money(d.bookValue) + ' · الجرد ' + money(d.countedValue) + '</td>' +
      '<td class="wp-amt"><b>' + money(d.totalLoss) + '</b></td></tr>' +
      '</tbody></table>' + (d.reason ? '<p class="wp-note-in">' + esc(d.reason) + '</p>' : "") + foot(d);
  }

  function rVat(d) {
    function list(title, rows, total) {
      return '<h4 class="wp-h4">' + esc(title) + '</h4><table class="wp-tbl"><tbody>' +
        (rows || []).map(function (r) { return trow(esc(r.desc), money(r.amount)); }).join("") +
        '<tr class="wp-trow"><td>الإجمالي</td><td class="wp-amt"><b>' + money(total) + '</b></td></tr></tbody></table>';
    }
    return head(d, d.title, d.taxpayer) + metaLine(d) +
      list(T("outputVat"), d.output, d.outputTotal) +
      list(T("inputVat"), d.input, d.inputTotal) +
      '<div class="wp-tot"><div class="grand"><span>' + T("netPayable") + '</span><b>' + money(d.netPayable) + '</b></div></div>' +
      foot(d);
  }

  function rClose(d) {
    return head(d, d.title, (window.COMPANY && window.COMPANY.data)) + metaLine(d) +
      '<table class="wp-tbl"><thead><tr><th>البيان</th><th>المبلغ</th></tr></thead><tbody>' +
      trow(T("revClose") + " — " + esc((d.revenue && d.revenue.account) || ""), money(d.revenue && d.revenue.amount)) +
      (d.expenses || []).map(function (e) { return trow(esc(e.account), money(e.amount)); }).join("") +
      '<tr class="wp-trow"><td>' + T("expTotal") + '</td><td class="wp-amt"><b>' + money(d.expensesTotal) + '</b></td></tr>' +
      trow(T("netProfit"), money(d.netProfit)) +
      trow(T("retainedBefore"), money(d.retainedBefore)) +
      trow(T("retainedAfter"), money(d.retainedAfter)) +
      '</tbody></table>' + foot(d);
  }

  function paper(t) {
    var d = t.doc;
    if (!d) return '<div class="wp-paper"><p class="wp-note-in">المستند مش متاح.</p></div>';
    var kind = d.type || "";
    var body;
    if (kind === "receipt") body = rReceipt(d);
    else if (kind === "cheque") body = rCheque(d);
    else if (kind === "payment-voucher") body = rPayment(d);
    else if (kind === "payroll") body = rPayroll(d);
    else if (kind === "bank-statement") body = rBank(d);
    else if (kind === "depreciation-schedule") body = rDep(d);
    else if (kind === "inventory-count") body = rCount(d);
    else if (kind === "vat-return") body = rVat(d);
    else if (kind === "closing") body = rClose(d);
    else body = rInvoice(d);
    return '<div class="wp-paper" dir="' + (isEn() ? "ltr" : "rtl") + '" data-kind="' + esc(kind) + '">' + body + '</div>';
  }

  /* ---------- أدلة التعليم ---------- */
  function seenPostingKey() { return "ws.v1.postingSeen." + (WID || "x"); }
  function postingSeen() { try { return localStorage.getItem(seenPostingKey()) === "1"; } catch (e) { return true; } }
  function markPostingSeen() { try { localStorage.setItem(seenPostingKey(), "1"); } catch (e) {} }

  function guideOf(t) {
    var g = t && t.guide;
    if (!g) return null;
    var steps = g.steps || g.items || null;
    if (!steps && !g.postingTip && !g.tip) return null;
    return g;
  }
  function stepsHtml(steps, cls) {
    if (!steps || !steps.length) return "";
    return '<ol class="' + (cls || "ws-guide-steps") + '">' + steps.map(function (s) {
      if (typeof s === "string") return "<li>" + esc(s) + "</li>";
      var t = s.title || s.t || s.head || "";
      var b = s.text || s.body || s.d || s.detail || "";
      return "<li>" + (t ? "<b>" + esc(t) + "</b>" : "") + (b ? "<span>" + esc(b) + "</span>" : "") + "</li>";
    }).join("") + "</ol>";
  }
  function teachPanel(t) {
    var g = guideOf(t);
    if (!g) return "";
    var tip = g.postingTip || g.tip || "";
    return '<div class="ws-guide" hidden>' +
      '<div class="ws-guide-h"><b>اقرأ المستند وطلّع القيد</b>' +
      '<button class="ws-guide-x" type="button" aria-label="اقفل">×</button></div>' +
      stepsHtml(g.steps || g.items) +
      (tip ? '<p class="ws-guide-tip"><span>الترحيل:</span> ' + esc(tip) + '</p>' : "") +
      '</div>';
  }
  function postingGuideHtml() {
    var g = W && W.postingGuide;
    if (!g) return "";
    var body = "";
    if (typeof g === "string") body = '<p class="ws-pg-intro">' + esc(g) + '</p>';
    else if (Array.isArray(g)) body = stepsHtml(g, "ws-pg-list");
    else {
      if (g.intro) body += '<p class="ws-pg-intro">' + esc(g.intro) + '</p>';
      if (Array.isArray(g.sections)) {
        body += g.sections.map(function (sec) {
          return '<div class="ws-pg-sec">' + (sec.title ? '<h4>' + esc(sec.title) + '</h4>' : "") +
            stepsHtml(sec.steps || sec.items, "ws-pg-list") + '</div>';
        }).join("");
      } else {
        body += stepsHtml(g.steps || g.items, "ws-pg-list");
      }
      if (g.note) body += '<p class="ws-pg-note">' + esc(g.note) + '</p>';
    }
    var ttl = (g && g.title) ? g.title : "دليل الترحيل — إزاي تختار الحساب وتحسب الرصيد";
    return '<details class="ws-pg"><summary>' + esc(ttl) + '</summary>' +
      '<div class="ws-pg-body">' + body + '</div></details>';
  }

  /* ---------- مصطلحات الورشة ---------- */
  function glSource() {
    var out = [];
    if (window.GLOSSARY) out = out.concat(window.GLOSSARY);
    if (window.GLOSSARY_ODOO) out = out.concat(window.GLOSSARY_ODOO);
    if (window.GLOSSARY_EN) out = out.concat(window.GLOSSARY_EN);
    return out;
  }
  function lessonTitle(id) {
    var found = "";
    ((window.SITE && window.SITE.parts) || []).forEach(function (p) {
      (p.lessons || []).forEach(function (l) { if (l.id === id && !found) found = l.title; });
    });
    return found;
  }
  function glIndex() {
    var order = isEn()
      ? [window.GLOSSARY_EN, window.GLOSSARY, window.GLOSSARY_ODOO]
      : [window.GLOSSARY, window.GLOSSARY_ODOO, window.GLOSSARY_EN];
    var map = {};
    order.forEach(function (list) {
      (list || []).forEach(function (g) {
        if (!g || !g.t) return;
        var k = String(g.t).toLowerCase();
        if (!map[k]) map[k] = g;
        if (g.ar) {
          var a = String(g.ar).toLowerCase();
          if (!map[a]) map[a] = g;
        }
      });
    });
    return map;
  }

  function mostlyEnglish(v) {
    var ar = (String(v).match(/[\u0600-\u06FF]/g) || []).length;
    var la = (String(v).match(/[A-Za-z]/g) || []).length;
    return la > ar;
  }
  function glEntry(name) {
    var m = glIndex();
    return m[String(name || "").toLowerCase()] || null;
  }
  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function linkTerms(scope) {
    var list = glSource();
    if (!list.length || !scope) return;
    var byKey = {};
    list.forEach(function (g) {
      if (!g || !g.t) return;
      if (g.t.length > 2) byKey[g.t.toLowerCase()] = { t: g.t, sub: g.ar || "" };
      if (g.ar && g.ar.length > 2 && g.ar.indexOf("(") < 0) {
        byKey[g.ar.toLowerCase()] = { t: g.t, sub: g.t };
        var bare = g.ar.replace(/^ال/, "");
        if (bare.length >= 4 && bare !== g.ar && !byKey[bare.toLowerCase()]) byKey[bare.toLowerCase()] = { t: g.t, sub: g.t };
      }
    });
    var keys = Object.keys(byKey).sort(function (a, b) { return b.length - a.length; });
    if (!keys.length) return;
    var re = new RegExp("(" + keys.map(escRe).join("|") + ")", "gi");
    var probe = new RegExp("(" + keys.map(escRe).join("|") + ")", "i");
    var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null, false);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var v = node.nodeValue;
      if (!v || v.length < 3 || !probe.test(v)) return;
      var host = node.parentNode;
      if (!host || (host.closest && host.closest(".wp-term,.wp-sheet,.ws-pg,.wp-head,.wp-foot,select,option,script,style,.gl"))) return;
      var frag = document.createDocumentFragment();
      var last = 0, m;
      re.lastIndex = 0;
      while ((m = re.exec(v))) {
        if (m.index > last) frag.appendChild(document.createTextNode(v.slice(last, m.index)));
        var info = byKey[m[1].toLowerCase()] || { t: m[1], sub: "" };
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wp-term wp-nw";
        btn.setAttribute("data-term", info.t);
        var pv = frag.lastChild;
        if (pv && pv.nodeType === 3) {
          pv.nodeValue = pv.nodeValue.replace(/ $/, "\u00A0");
        }
        btn.appendChild(document.createTextNode(m[1]));
        if (info.sub && info.sub.toLowerCase() !== m[1].toLowerCase()) {
          var sp = document.createElement("span");
          sp.className = "wp-term-ar";
          sp.textContent = info.sub;
          btn.appendChild(sp);
        }
        frag.appendChild(btn);
        last = m.index + m[1].length;
        if (m[0].length === 0) re.lastIndex++;
      }
      if (last < v.length) frag.appendChild(document.createTextNode(v.slice(last)));
      if (frag.childNodes.length) host.replaceChild(frag, node);
    });
  }

  function sheetHtml() {
    return '<div class="wp-sheet" id="wp-sheet" hidden aria-live="polite">' +
      '<div class="wp-sheet-in"><div class="wp-sheet-h"><b class="wp-sheet-t"></b>' +
      '<button class="wp-sheet-x" type="button" aria-label="اقفل">×</button></div>' +
      '<div class="wp-sheet-b"></div></div></div>';
  }
  function showTerm(name) {
    var g = glEntry(name);
    var sheet = document.getElementById("wp-sheet");
    if (!sheet) return;
    if (!g) {
      sheet.querySelector(".wp-sheet-t").textContent = name;
      sheet.querySelector(".wp-sheet-b").innerHTML = '<p class="wp-sheet-p">المصطلح ده لسه مش في القاموس.</p>';
    } else {
      var def = isEn()
        ? (g.def || g.definition || g.mean || g.meaning || "")
        : (g.definition || g.defAr || g.def || g.mean || g.meaning || "");
      var ex = g.example || g.ex2 || g.ex || "";
      var acc = g.account || g.acc || "";
      var mis = g.mistake || g.wrong || g.common || "";
      var showAr = g.ar && String(g.ar).trim() !== String(g.t).trim();
      sheet.querySelector(".wp-sheet-t").innerHTML = '<span class="hl">' + esc(g.t) + '</span>' +
        (showAr ? ' <span class="arrow">←</span> <span class="hl-ar">' + esc(g.ar) + '</span>' : "");
      var refs = Array.isArray(g.ref) ? g.ref.slice() : (g.ref ? String(g.ref).split(',') : []);
      var firstRef = refs.map(function (x) { return String(x).trim(); }).filter(function (x) { return x; })[0] || "";
      var ltitle = firstRef ? lessonTitle(firstRef) : "";
      function vcls(v) { return mostlyEnglish(v) ? " en" : ""; }
      sheet.querySelector(".wp-sheet-b").innerHTML =
        (def ? '<p class="wp-sheet-p' + vcls(def) + '">' + esc(def) + '</p>' : "") +
        (ex ? '<p class="wp-sheet-row"><span>مثال:</span> <span class="en-inline' + vcls(ex) + '">' + esc(ex) + '</span></p>' : "") +
        (acc && acc !== "—" ? '<p class="wp-sheet-row"><span>الحساب:</span> <span class="en-inline' + vcls(acc) + '">' + esc(acc) + '</span></p>' : "") +
        (mis ? '<p class="wp-sheet-row bad"><span>الغلطة الشائعة:</span> <span class="en-inline' + vcls(mis) + '">' + esc(mis) + '</span></p>' : "") +
        (ltitle ? '<a class="wp-sheet-go" href="#/lesson/' + esc(firstRef) + '">افتح الدرس: ' + esc(ltitle) + '</a>' : "");
    }
    if (sheet.hidden) pushLayer("sheet", hideTerm);
    sheet.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function dismissSheet() {
    if (window.NAV && NAV.top() === "sheet") NAV.close(); else hideTerm();
  }
  function hideTerm() {
    var sheet = document.getElementById("wp-sheet");
    if (sheet) sheet.hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------- الحسابات ---------- */
  function accounts() {
    var seen = {}, list = [];
    function add(a) { if (a && !seen[a]) { seen[a] = 1; list.push(a); } }
    (W.tasks || []).forEach(function (t) {
      (t.debit || []).forEach(function (r) { add(r.account); });
      (t.credit || []).forEach(function (r) { add(r.account); });
    });
    if (W.company && W.company.opening) (W.company.opening.lines || []).forEach(function (r) { add(r.account); });
    return list.sort(function (a, b) { return String(a).localeCompare(String(b), "en"); });
  }

  function accSelect(sel, cls) {
    return '<select class="' + cls + '" aria-label="الحساب">' +
      '<option value="">اختر الحساب</option>' +
      accounts().map(function (a) {
        return '<option value="' + esc(a) + '"' + (a === sel ? " selected" : "") + '>' + esc(shortAcc(a)) + '</option>';
      }).join("") + '</select>';
  }

  function rowHtml(side, acc, amount) {
    return '<div class="ws-row" data-side="' + side + '">' +
      accSelect(acc || "", "ws-acc") +
      '<input class="ws-amt" inputmode="decimal" placeholder="المبلغ" value="' + esc(amount != null ? amount : "") + '">' +
      '<button class="ws-x" type="button" aria-label="احذف السطر">×</button></div>';
  }

  function entryForm(t) {
    return '<div class="ws-entry" data-task="' + esc(t.id) + '">' +
      '<div class="ws-entry-h"><b>اكتب القيد</b><span>سطر مدين وسطر دائن على الأقل</span></div>' +
      '<div class="ws-side-h"><span class="ws-tag d">مدين</span><button class="ws-add" type="button" data-side="debit">+ سطر</button></div>' +
      '<div class="ws-rows" data-side="debit">' + rowHtml("debit") + '</div>' +
      '<div class="ws-side-h"><span class="ws-tag c">دائن</span><button class="ws-add" type="button" data-side="credit">+ سطر</button></div>' +
      '<div class="ws-rows" data-side="credit">' + rowHtml("credit") + '</div>' +
      '<div class="ws-sum"><span>مدين <b class="ws-sd">0</b></span><span>دائن <b class="ws-sc">0</b></span><span class="ws-diff">الفرق <b>0</b></span></div>' +
      '<div class="ws-actions"><button class="ws-check" type="button">تحقق</button>' +
      '<button class="ws-hintbtn" type="button">تلميح</button></div>' +
      '<div class="ws-fb" hidden></div>' +
      '</div>';
  }

  /* ---------- التحقق ---------- */
  function rowsFrom(form) {
    var out = [];
    [].forEach.call(form.querySelectorAll(".ws-row"), function (r) {
      var a = r.querySelector(".ws-acc").value;
      var v = num(r.querySelector(".ws-amt").value);
      out.push({ side: r.getAttribute("data-side"), a: a, v: v });
    });
    return out;
  }
  function sumSide(rows, side) {
    return rows.filter(function (r) { return r.side === side; }).reduce(function (a, r) { return a + r.v; }, 0);
  }

  function diagnose(t, rows) {
    var exp = [];
    (t.debit || []).forEach(function (r) { exp.push({ side: "debit", a: r.account, v: num(r.amount) }); });
    (t.credit || []).forEach(function (r) { exp.push({ side: "credit", a: r.account, v: num(r.amount) }); });
    var got = rows.filter(function (r) { return r.a && r.v > 0; });
    var key = function (r) { return r.side + "|" + r.a + "|" + r.v.toFixed(2); };
    if (exp.map(key).sort().join("#") === got.map(key).sort().join("#")) return { ok: true };

    var msgs = [];
    if (!got.length) return { ok: false, msgs: ["لسه مفيش سطور — ابدأ بسطر مدين وسطر دائن."] };
    var d = sumSide(got, "debit"), c = sumSide(got, "credit");
    if (Math.abs(d - c) > 0.005) {
      msgs.push("القيد مش متوازن: المدين " + fmt(d) + " والدائن " + fmt(c) + " — الفرق " + fmt(Math.abs(d - c)) + ".");
    }
    var expAcc = {}, gotAcc = {};
    exp.forEach(function (r) { expAcc[r.a] = (expAcc[r.a] || 0) + r.v; });
    got.forEach(function (r) { gotAcc[r.a] = (gotAcc[r.a] || 0) + r.v; });
    var unknown = Object.keys(gotAcc).filter(function (a) { return !expAcc[a]; });
    var missing = Object.keys(expAcc).filter(function (a) { return !gotAcc[a]; });
    if (unknown.length) msgs.push("فيه حساب مش داخل في القيد ده: " + shortAcc(unknown[0]) + ".");
    if (missing.length && msgs.length < 2) msgs.push("فيه حساب المفروض يتسجل في المستند ده وانت مسجلتوش.");
    var wrongAmt = Object.keys(gotAcc).filter(function (a) { return expAcc[a] && Math.abs(expAcc[a] - gotAcc[a]) > 0.005; });
    if (wrongAmt.length && msgs.length < 2) msgs.push("فيه حساب صح بمبلغ غلط — راجع الرقم اللي على المستند.");

    // غلطات شائعة من المستند نفسه
    var wrong = (t.wrong || []).slice();
    var picked = "";
    if (missing.some(isVat) && !picked) {
      picked = wrong.filter(function (w) { return /ضريبة|ض\.ق\.م/.test(w); })[0] || "";
    }
    if (!picked && (unknown.some(isCash) || unknown.some(isBank))) {
      picked = wrong.filter(function (w) { return /خزنة|البنك|شيك/.test(w); })[0] || "";
    }
    if (!picked && wrongAmt.length) {
      picked = wrong.filter(function (w) { return /مصروف|إيراد/.test(w); })[0] || "";
    }
    if (!picked && !msgs.length) picked = wrong[0] || "";
    return { ok: false, msgs: msgs.slice(0, 2), wrong: picked };
  }

  /* ---------- أكواد المستندات (من الداتا نفسها) ---------- */
  var DOCNAME = {
    PI:  { en: "Purchase Invoice", ar: "فاتورة مشتريات", note: "بتيجي من المورد لما يورد بضاعة أو خدمة على الحساب." },
    SI:  { en: "Sales Invoice", ar: "فاتورة مبيعات", note: "بنطلعها للعميل لما نبيعه." },
    RC:  { en: "Cash Receipt Voucher", ar: "إيصال تحصيل نقدي", note: "ورقة بتثبت إن العميل دفع كاش." },
    RV:  { en: "Receipt Voucher", ar: "إيصال تحصيل", note: "ورقة بتثبت إن العميل دفع كاش." },
    CH:  { en: "Cheque Deposit", ar: "إيداع شيك", note: "شيك من عميل دخل البنك." },
    PV:  { en: "Payment Voucher", ar: "سند صرف", note: "ورقة بتثبت إننا دفعنا لمورد أو لجهة." },
    PVB: { en: "Payment Voucher — Cheque", ar: "سند صرف بشيك", note: "دفعنا لمورد بشيك من البنك." },
    PB:  { en: "Purchase Bill", ar: "فاتورة مشتريات (Bill)", note: "نفس فاتورة المورد، بس بالاسم اللي أودو بيستخدمه." },
    SB:  { en: "Sales Bill", ar: "فاتورة مبيعات (Bill)", note: "فاتورة العميل بالاسم اللي أودو بيستخدمه." },
    EXP: { en: "Expense Invoice", ar: "فاتورة مصروف", note: "مصروف بيتدفع زي الإيجار." },
    PAY: { en: "Payroll Sheet", ar: "مسير رواتب", note: "كشف الرواتب الشهري." },
    UTL: { en: "Utility Invoice", ar: "فاتورة مرافق", note: "كهربا ومياه وتليفون." },
    BS:  { en: "Bank Statement", ar: "كشف بنك", note: "كشف البنك الشهري — مصاريف وعمولات." },
    DEP: { en: "Depreciation Schedule", ar: "جدول إهلاك", note: "قسط إهلاك الأصول الثابتة للشهر." },
    ADJ: { en: "Inventory Count & Adjustment", ar: "تسوية جرد", note: "فرق بين الدفتر والجرد الفعلي." },
    VAT: { en: "VAT Return", ar: "تسوية ض.ق.م", note: "تسوية ضريبة القيمة المضافة للشهر." },
    CL:  { en: "Month-End Closing", ar: "إقفال الشهر", note: "ترحيل الإيرادات والمصروفات وصافي الربح." }
  };
  function codeOf(t) { return String((t && t.docRef) || "").split("-")[0].toUpperCase(); }
  function refHtml(t) {
    var c = codeOf(t);
    var rest = String((t && t.docRef) || "").slice(c.length);
    if (!DOCNAME[c]) return esc((t && t.docRef) || "");
    return '<button class="ws-code" type="button" data-code="' + esc(c) + '" aria-label="يعني إيه ' + esc(c) + '">' + esc(c) + '</button>' + esc(rest);
  }
  function sideTxt(arr) {
    return (arr || []).map(function (x) { return shortAcc(x.account) + " " + fmt(x.amount); }).join(" + ");
  }
  function entryOf(t) {
    return { dr: sideTxt(t.debit), cr: sideTxt(t.credit) };
  }
  function codeSheetHtml() {
    return '<div class="wp-sheet ws-code-sheet" id="ws-code-sheet" hidden aria-live="polite">' +
      '<div class="wp-sheet-in"><div class="wp-sheet-h"><b class="ws-code-t"></b>' +
      '<button class="ws-code-x" type="button" aria-label="اقفل">×</button></div>' +
      '<div class="ws-code-b"></div></div></div>';
  }
  function showCode(t) {
    var c = codeOf(t), nm = DOCNAME[c], sh = document.getElementById("ws-code-sheet");
    if (!sh || !nm) return;
    var e = entryOf(t);
    sh.querySelector(".ws-code-t").innerHTML = '<span class="ws-code-big">' + esc(c) + '</span>' +
      '<span class="ws-code-en">' + esc(nm.en) + '</span>';
    sh.querySelector(".ws-code-b").innerHTML =
      '<p class="ws-code-ar">' + esc(nm.ar) + '</p>' +
      (nm.note ? '<p class="ws-code-note">' + esc(nm.note) + '</p>' : '') +
      '<div class="ws-code-entry"><p><span>مدين</span><b>' + esc(e.dr) + '</b></p>' +
      '<p><span>دائن</span><b>' + esc(e.cr) + '</b></p>' +
      '<small>القيد ده متولّد من سطور المستند نفسه (' + esc(t.docRef) + ')</small></div>';
    if (sh.hidden) pushLayer("code", hideCode);
    sh.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function hideCode() {
    var sh = document.getElementById("ws-code-sheet");
    if (sh) sh.hidden = true;
    document.body.style.overflow = "";
  }
  function dismissCode() {
    if (window.NAV && NAV.top() === "code") NAV.close(); else hideCode();
  }

  /* ---------- رندر ---------- */
  function refresh() {
    var root = document.getElementById("workshop-root");
    if (!root || location.hash.indexOf("#/workshop") !== 0) return;
    var h = location.hash.replace(/^#\/?/, "").split("/");
    render(root, h[1] || "");
  }
  function pushLayer(name, close) { if (window.NAV) NAV.push(name, close); }
  function popLayer(name) { if (window.NAV && NAV.top() === name) NAV.close(); }

  function renderChooser(root, all) {
    root.removeAttribute("dir");
    var html = '<div class="hero" style="padding-bottom:0"><p class="kicker">ورشة الشركة</p><h1>اختار الورشة</h1>' +
      '<p class="lede">مستندات شهر كامل، وانت اللي بتكتب القيد وترحّله للأستاذ. كل ورشة بحالتها لوحدها.</p></div>' +
      '<div class="ws-pick">';
    all.forEach(function (sp) {
      var d = window[sp.data];
      var done = loadFor(sp.id).length, total = d.tasks.length;
      html += '<a class="ws-pick-card" href="#/workshop/' + sp.id + '">' +
        '<div class="ws-pick-h"><b>' + esc(d.company.name) + '</b>' +
        '<span class="ws-pick-lang ' + (sp.lang === "en" ? "en" : "") + '">' + (sp.lang === "en" ? "EN · LTR" : "عربي") + '</span></div>' +
        '<p class="ws-pick-sub">' + esc(d.company.activity) + '</p>' +
        '<p class="ws-pick-meta">' + esc(d.company.period) + ' · ' + total + ' مستند</p>' +
        '<div class="ws-bar"><i style="width:' + Math.round((done / total) * 100) + '%"></i></div>' +
        '<span class="ws-pick-prog">' + done + ' من ' + total + (done ? " · كمّل" : " · ابدأ") + '</span></a>';
    });
    root.innerHTML = html + '</div>';
  }

  function render(root, id) {
    var all = spots();
    if (!all.length) {
      root.innerHTML = '<div class="hero"><p class="kicker">ورشة الشركة</p><h1>قريب</h1>' +
        '<p class="lede">بنجهّز مستندات الشهر. الورشة بتفتح قريب.</p></div>';
      return;
    }
    var explicit = (id !== undefined && id !== null);
    var sp = explicit ? (id ? spotById(id) : null) : (WID ? spotById(WID) : null);
    if (!sp) { renderChooser(root, all); return; }
    WID = sp.id;
    W = window[sp.data];
    if (TAB === "company" && !(sp.id === "delta" && window.COMPANY && window.COMPANY_FILE_HTML)) TAB = "doc";
    if (!W || !W.tasks || !W.tasks.length) { renderChooser(root, all); return; }
    var entries = load();
    var done = ids(entries);
    var total = W.tasks.length;
    var solved = W.tasks.filter(function (t) { return done.indexOf(t.id) >= 0; }).length;
    var current = W.tasks.filter(function (t) { return done.indexOf(t.id) < 0; })[0] || null;
    var c = W.company || {};

    var html = '<div class="ws-hero">' +
      '<a class="ws-back" href="#/workshop" data-back="#/workshop">→ خروج من الورشة</a>' +
      '<p class="kicker">ورشة الشركة</p>' +
      '<h1>' + esc(c.name || "الشركة") + '</h1>' +
      '<p class="ws-sub">' + esc(c.activity || "") + (c.period ? " · " + esc(c.period) : "") + '</p>' +
      '<div class="ws-prog"><div class="ws-bar"><i style="width:' + Math.round((solved / total) * 100) + '%"></i></div>' +
      '<span>' + solved + ' من ' + total + ' مستند</span></div>' +
      (c.brief ? '<p class="ws-brief">' + esc(c.brief) + '</p>' : "") +
      '<button class="ws-codes-link" type="button">دليل أكواد المستندات ←</button>' +
      '</div>' + postingGuideHtml();

    html += tabsHtml();
    if (TAB !== "doc") {
      html += panelHtml(entries);
    } else {
    html += '<div class="ws-stack">';
    var wide = (window.innerWidth || 1200) >= 1000;
    var prevT = null;
    if (PREV) { W.tasks.forEach(function (t) { if (t.id === PREV) prevT = t; }); if (!prevT) PREV = null; }
    if (wide) {
      html += '<div class="ws-list">';
      W.tasks.forEach(function (t) {
        var isDone = done.indexOf(t.id) >= 0;
        var isCur = current && current.id === t.id;
        var cls = isCur ? "cur" : (isDone ? "done" : "locked");
        html += '<button class="ws-docrow ' + cls + (PREV === t.id ? " on" : "") + '" type="button" data-row="' + esc(t.id) + '"' + ((isCur || isDone) ? "" : " disabled") + '>' +
          '<span class="ws-ic ' + (isCur ? "now" : (isDone ? "ok" : "lock")) + '">' + (isCur ? t.n : (isDone ? "✓" : "🔒")) + '</span>' +
          '<span class="ws-strip-t"><b>' + t.n + '. ' + esc(t.docTitle) + '</b><small>' + esc(t.docRef) + ' · ' + esc(dateAr(t.docDate)) + '</small></span></button>';
      });
      html += '</div><div class="ws-main">';
      var shown = prevT || current;
      if (shown) {
        var isPrev = !!prevT;
        html += '<div class="ws-body">' +
          (isPrev ? '<p class="ws-prev-note">بتشوف مستند اترحّل — <button class="ws-prev-back" type="button">ارجع للمستند الحالي</button></p>' : "") +
          '<div class="ws-paper-wrap"><div class="ws-tools">' +
          (guideOf(shown) ? '<button class="ws-teach" type="button">علّمني</button>' : "") +
          '<button class="ws-zoom" type="button">تكبير</button></div>' + paper(shown) + '</div>' +
          teachPanel(shown) +
          (isPrev ? "" : ('<p class="ws-ask">' + esc(shown.ask || "") + '</p>' + entryForm(shown))) +
          '</div>';
      } else html += closingHtml();
      html += '</div>';
    } else {
    W.tasks.forEach(function (t) {
      var isDone = done.indexOf(t.id) >= 0;
      var isCur = current && current.id === t.id;
      if (isDone) {
        html += '<section class="ws-slot done" data-id="' + esc(t.id) + '">' +
          '<button class="ws-strip" type="button" aria-expanded="false">' +
          '<span class="ws-ic ok">✓</span>' +
          '<span class="ws-strip-t"><b>' + t.n + '. ' + esc(t.docTitle) + '</b><small>' + refHtml(t) + ' · ' + esc(dateAr(t.docDate)) + '</small></span>' +
          '<span class="ws-strip-x">اعرض الورقة</span></button>' +
          '<div class="ws-body" hidden><p class="ws-prev-note">بتشوف مستند اترحّل — <button class="ws-collapse" type="button">ارجع للمستند الحالي</button></p>' +
          '<div class="ws-paper-wrap"><div class="ws-tools"><button class="ws-zoom" type="button">تكبير</button></div>' + paper(t) + '</div></div>' +
          '</section>';
      } else if (isCur) {
        html += '<section class="ws-slot current" data-id="' + esc(t.id) + '">' +
          '<div class="ws-strip static"><span class="ws-ic now">' + t.n + '</span>' +
          '<span class="ws-strip-t"><b>' + esc(t.docTitle) + '</b><small>' + refHtml(t) + ' · ' + esc(dateAr(t.docDate)) + ' · المستند ' + t.n + ' من ' + total + '</small></span></div>' +
          '<div class="ws-body">' +
          '<div class="ws-paper-wrap"><div class="ws-tools">' +
          (guideOf(t) ? '<button class="ws-teach" type="button">علّمني</button>' : "") +
          '<button class="ws-zoom" type="button">تكبير</button></div>' + paper(t) + '</div>' +
          teachPanel(t) +
          '<p class="ws-ask">' + esc(t.ask || "") + '</p>' +
          entryForm(t) + '</div></section>';
      } else {
        html += '<section class="ws-slot locked" data-id="' + esc(t.id) + '">' +
          '<div class="ws-strip static"><span class="ws-ic lock">🔒</span>' +
          '<span class="ws-strip-t"><b>المستند ' + t.n + '</b><small>يفتح بعد المستند ' + (t.n - 1) + '</small></span></div>' +
          '</section>';
      }
    });
    }
    html += '</div>';

    if (!current) html += closingHtml();
    }
    root.innerHTML = html;
    bind(root);
    if (!document.getElementById("wp-sheet")) {
      document.body.insertAdjacentHTML("beforeend", sheetHtml() + codeSheetHtml());
      document.addEventListener("click", function (ev) {
        var t = ev.target.closest && ev.target.closest(".wp-term");
        if (t) { showTerm(t.getAttribute("data-term")); return; }
        var s2 = document.getElementById("wp-sheet");
        if (s2 && !s2.hidden && ev.target.closest && ev.target.closest(".wp-sheet-go")) { dismissSheet(); return; }
        if (s2 && !s2.hidden && (ev.target === s2 || (ev.target.closest && ev.target.closest(".wp-sheet-x")))) dismissSheet();
        var cd = ev.target.closest && ev.target.closest("[data-code]");
        if (cd) {
          var code = cd.getAttribute("data-code");
          var found = null;
          (W.tasks || []).forEach(function (t) { if (!found && codeOf(t) === code) found = t; });
          if (found) showCode(found);
          return;
        }
        var cs = document.getElementById("ws-code-sheet");
        if (cs && !cs.hidden && (ev.target === cs || (ev.target.closest && ev.target.closest(".ws-code-x")))) dismissCode();
      });
    }
    [].forEach.call(root.querySelectorAll('.wp-paper'), function (pp) { linkTerms(pp); });
    if (TAB === "company") {
      var host = root.querySelector("#ws-co-root");
      if (host && window.COMPANY_FILE_HTML) {
        host.innerHTML = window.COMPANY_FILE_HTML();
        var go = host.querySelector('a[href="#/journal"]');
        if (go) go.addEventListener("click", function (ev) {
          ev.preventDefault();
          var from = TAB;
          TAB = "journal"; render(root);
          window.scrollTo({ top: 0, behavior: "smooth" });
          pushLayer("tab:journal", function () { if (TAB !== from) { TAB = from; refresh(); } });
        });
      }
    }
  }

  /* ---------- التبويبات والدفاتر ---------- */
  function hasCompanyTab() { return WID === "delta" && !!window.COMPANY && !!window.COMPANY_FILE_HTML; }
  function tabsHtml() {
    var t = [["doc", "المستند"], ["journal", "اليومية"], ["ledger", "الأستاذ"], ["tb", "الميزان"], ["guide", "دليل المستندات"]];
    if (hasCompanyTab()) t.push(["company", "ملف الشركة"]);
    return '<div class="ws-tabs" role="tablist">' + t.map(function (x) {
      return '<button class="ws-tab' + (TAB === x[0] ? " on" : "") + '" type="button" role="tab" data-tab="' + x[0] + '" aria-selected="' + (TAB === x[0]) + '">' + x[1] + '</button>';
    }).join("") + '</div>';
  }

  function guideHtml() {
    var seen = {}, rows = "";
    (W.tasks || []).forEach(function (t) {
      var c = codeOf(t);
      if (seen[c] || !DOCNAME[c]) return;
      seen[c] = 1;
      var e = entryOf(t);
      rows += '<article class="ws-gcode" data-code="' + esc(c) + '">' +
        '<div class="ws-gcode-h"><span class="ws-code-big">' + esc(c) + '</span>' +
        '<span class="ws-gcode-n"><b>' + esc(DOCNAME[c].en) + '</b><small>' + esc(DOCNAME[c].ar) + '</small></span>' +
        '<span class="ws-gcode-ref">' + esc(t.docRef) + '</span></div>' +
        (DOCNAME[c].note ? '<p class="ws-gcode-note">' + esc(DOCNAME[c].note) + '</p>' : '') +
        '<p class="ws-gcode-en"><span>مدين</span>' + esc(e.dr) + '</p>' +
        '<p class="ws-gcode-en"><span>دائن</span>' + esc(e.cr) + '</p></article>';
    });
    if (!rows) return '<div class="ws-led"><h2>دليل المستندات</h2><p class="ws-empty">مفيش مستندات في الورشة دي.</p></div>';
    return '<div class="ws-led ws-guide-codes"><h2>دليل المستندات</h2>' +
      '<p class="ws-led-sub">كل كود مستخدم في الورشة دي، ومعناه بالإنجليزي والعربي، والقيد اللي المستند بيعمله — كله متولّد من المستندات نفسها.</p>' +
      rows +
      '<p class="ws-gcode-more">أكواد تانية زي JV · GL · TB · COA · CN · PAYSLIP بتلاقيها في <a href="#/library">قاموس الاختصارات</a>.</p></div>';
  }

  function panelHtml(entries) {
    if (TAB === "journal") return journalHtml(entries);
    if (TAB === "ledger") return ledgerHtml(entries);
    if (TAB === "company") return '<div class="ws-co" id="ws-co-root"></div>';
    if (TAB === "guide") return guideHtml();
    return tbHtml(entries);
  }

  function postedLines(entries) {
    var out = [];
    entries.forEach(function (e) {
      if (!e.posted) return;
      (e.postedLines || e.lines).forEach(function (l) {
        out.push({ date: e.date, ref: e.ref, n: e.n, account: l.account, debit: l.debit, credit: l.credit, id: e.id, i: l.i });
      });
    });
    return out;
  }
  function wrongPosts(entries) {
    return entries.filter(function (e) {
      if (!e.posted || !e.postedLines) return false;
      return e.postedLines.some(function (l) {
        return e.lines[l.i] && l.account !== e.lines[l.i].account;
      });
    });
  }

  function postingFirstTip(e) {
    if (postingSeen()) return "";
    var t = (W.tasks || []).filter(function (x) { return x.id === e.id; })[0] || {};
    var g = (t.guide && (t.guide.postingTip || t.guide.tip)) || (W.postingGuide && (W.postingGuide.tip || W.postingGuide.intro)) || "";
    var steps = (W.postingGuide && (W.postingGuide.steps || W.postingGuide.items)) || (t.guide && (t.guide.steps || t.guide.items)) || null;
    return '<div class="ws-first">' +
      '<div class="ws-first-h"><b>أول مرة ترحّل؟</b><button class="ws-first-x" type="button" aria-label="اقفل">×</button></div>' +
      (g ? '<p class="ws-first-tip">' + esc(g) + '</p>' : "") +
      stepsHtml(steps, "ws-pg-list") +
      '<p class="ws-first-note">اقفلها وكمّل — مش هتظهر تاني لوحدها.</p></div>';
  }

  function journalHtml(entries) {
    if (!entries.length) return '<div class="ws-led"><h2>دفتر اليومية</h2>' +
      '<p class="ws-empty">لسه مفيش قيود. ابدأ من تبويب «المستند» — كل قيد تصححه بيتسجل هنا لوحده.</p></div>';
    var rows = entries.slice().sort(function (a, b) { return a.n - b.n; });
    var unposted = rows.filter(function (e) { return !e.posted; }).length;
    var partial = rows.filter(function (e) { return e.posted && e.partial; }).length;
    var wrong = wrongPosts(rows).length;
    var html = '<div class="ws-led"><h2>دفتر اليومية</h2>' +
      '<p class="ws-led-sub">' + rows.length + ' قيد من شغلك إنت · الترحيل للأستاذ بإيدك</p>' +
      '<div class="ws-postrep">' +
      '<span class="' + (unposted ? "warn" : "ok") + '">قيود لسه ما اترحّلتش: <b>' + unposted + '</b></span>' +
      '<span class="' + (partial ? "bad" : "ok") + '">اترحّل ناقص: <b>' + partial + '</b></span>' +
      '<span class="' + (wrong ? "bad" : "ok") + '">اترحّلت لحساب غلط: <b>' + wrong + '</b></span>' +
      '</div>';
    rows.forEach(function (e) {
      html += '<article class="ws-jent" data-id="' + esc(e.id) + '">' +
        '<div class="ws-jent-h"><b>' + esc(e.ref) + '</b><span>' + esc(dateAr(e.date)) + '</span>' +
        '<span class="ws-chip ' + (e.posted ? (e.partial ? "part" : "posted") : "unposted") + '">' +
        (e.posted ? (e.partial ? "مرحّل ناقص" : "مرحّل ✓") : "لسه ما اترحّلش") + '</span></div>' +
        '<table class="ws-tbl ws-jlines"><tbody>' +
        e.lines.map(function (l, i) {
          var pl = e.posted && e.postedLines ? e.postedLines.filter(function (x) { return x.i === i; })[0] : null;
          var moved = pl && pl.account !== l.account;
          var skipped = e.posted && !pl;
          return '<tr class="' + (skipped ? "skipped" : "") + '"><td class="ws-acc-n">' + esc(shortAcc(l.account)) +
            (moved ? ' <span class="ws-moved">رحّل على ' + esc(shortAcc(pl.account)) + '</span>' : '') +
            (skipped ? ' <span class="ws-moved">مش مرحّل</span>' : '') + '</td>' +
            '<td class="ws-num">' + (l.debit ? fmt(l.debit) : "—") + '</td>' +
            '<td class="ws-num">' + (l.credit ? fmt(l.credit) : "—") + '</td></tr>';
        }).join("") +
        '</tbody></table>' +
        '<p class="ws-jex">' + esc(e.explain) + '</p>' +
        '<div class="ws-jacts">' +
        (e.posted ? '<span class="ws-posted-note">اترحّل على الأستاذ</span>'
          : '<button class="ws-post" type="button" data-id="' + esc(e.id) + '">رحّل للأستاذ</button>') +
        '</div>' +
        '<div class="ws-postform" hidden data-id="' + esc(e.id) + '">' +
        postingFirstTip(e) +
        '<p class="ws-post-h">حدد حساب كل سطر في الأستاذ — لو غلط، الميزان هيبان مش متوازن</p>' +
        e.lines.map(function (l, i) {
          return '<div class="ws-post-row"><span class="ws-tag ' + (l.debit ? "d" : "c") + '">' + (l.debit ? "مدين" : "دائن") + '</span>' +
            '<select class="ws-pacc" data-i="' + i + '">' +
            '<option value="">— من غير ترحيل —</option>' + accounts().map(function (a) {
              return '<option value="' + esc(a) + '"' + (a === l.account ? " selected" : "") + '>' + esc(shortAcc(a)) + '</option>';
            }).join("") + '</select>' +
            '<b class="ws-pamt">' + fmt(l.debit || l.credit) + '</b></div>';
        }).join("") +
        '<button class="ws-postok" type="button" data-id="' + esc(e.id) + '">تأكيد الترحيل</button>' +
        '</div></article>';
    });
    return html + '</div>';
  }

  function movesFor(acc, entries) {
    var out = [];
    var open = ((W.company && W.company.opening && W.company.opening.lines) || []).filter(function (l) { return l.account === acc; })[0];
    if (open) out.push({ date: (W.company.opening.date || ""), ref: "رصيد افتتاحي", d: num(open.debit), c: num(open.credit), open: true });
    postedLines(entries).sort(function (a, b) { return a.n - b.n; }).forEach(function (l) {
      if (l.account === acc) out.push({ date: l.date, ref: l.ref, d: l.debit, c: l.credit });
    });
    return out;
  }

  function ledgerHtml(entries) {
    var list = accounts();
    if (!list.length) return '<p class="ws-empty">مفيش حسابات.</p>';
    var acc = (LACC && list.indexOf(LACC) >= 0) ? LACC : (list.filter(isCash)[0] || list[0]);
    var moves = movesFor(acc, entries);
    var bal = 0;
    var rows = moves.map(function (m) {
      bal += m.d - m.c;
      return '<tr class="' + (m.open ? "opening" : "") + '"><td class="ws-c">' + esc(dateAr(m.date)) + '</td>' +
        '<td class="ws-c">' + esc(m.ref) + '</td>' +
        '<td class="ws-num">' + (m.d ? fmt(m.d) : "—") + '</td>' +
        '<td class="ws-num">' + (m.c ? fmt(m.c) : "—") + '</td>' +
        '<td class="ws-num"><b>' + fmt(Math.abs(bal)) + '</b> <small>' + (bal >= 0 ? "مدين" : "دائن") + '</small></td></tr>';
    }).join("");
    return '<div class="ws-led"><h2>دفتر الأستاذ</h2>' +
      '<p class="ws-led-sub">حركات الحساب ورصيده بعد كل حركة — من قيودك إنت</p>' +
      '<label class="ws-led-pick"><span>الحساب</span>' +
      '<select class="ws-ledger-acc">' + list.map(function (a) {
        return '<option value="' + esc(a) + '"' + (a === acc ? " selected" : "") + '>' + esc(shortAcc(a)) + '</option>';
      }).join("") + '</select></label>' +
      (moves.length ?
        '<div class="ws-tbl-wrap"><table class="ws-tbl ws-ledger"><thead><tr><th>التاريخ</th><th>المستند</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="ws-led-tot">رصيد آخر الشهر: <b>' + fmt(Math.abs(bal)) + '</b> ' + (bal >= 0 ? "مدين" : "دائن") + '</p>'
        : '<p class="ws-empty">الحساب ده لسه مفيش عليه حركات في قيودك.</p>') +
      '</div>';
  }

  function tbHtml(entries) {
    var map = {};
    function add(a, d, c) {
      if (!a) return;
      map[a] = map[a] || { d: 0, c: 0 };
      map[a].d += d; map[a].c += c;
    }
    var open = (W.company && W.company.opening && W.company.opening.lines) || [];
    open.forEach(function (l) { add(l.account, num(l.debit), num(l.credit)); });
    postedLines(entries).forEach(function (l) { add(l.account, l.debit, l.credit); });
    var keys = Object.keys(map);
    var td = 0, tc = 0;
    var rows = keys.map(function (a) {
      var m = map[a], d = m.d, c = m.c;
      var net = d - c;
      var dr = net > 0 ? net : 0, cr = net < 0 ? -net : 0;
      td += dr; tc += cr;
      return '<tr><td class="ws-acc-n">' + esc(shortAcc(a)) + '</td><td class="ws-num">' + (dr ? fmt(dr) : "—") + '</td><td class="ws-num">' + (cr ? fmt(cr) : "—") + '</td></tr>';
    }).join("");
    var diff = td - tc;
    var unposted = entries.filter(function (e) { return !e.posted; }).length;
    var postedN = entries.filter(function (e) { return e.posted; }).length;
    return '<div class="ws-led"><h2>ميزان المراجعة</h2>' +
      '<p class="ws-led-sub">رصيد الافتتاح + ' + postedN + ' قيد مرحّل من قيودك' +
      (unposted ? ' · <b class="ws-warn">' + unposted + ' قيد لسه ما اترحّلش ومش داخل الميزان</b>' : '') + '</p>' +
      '<div class="ws-tbl-wrap"><table class="ws-tbl ws-tb"><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="3" class="ws-empty">لسه مفيش حركات.</td></tr>') +
      '<tr class="tot"><td>الإجمالي</td><td class="ws-num">' + fmt(td) + '</td><td class="ws-num">' + fmt(tc) + '</td></tr>' +
      '</tbody></table></div>' +
      '<p class="ws-tb-diff ' + (Math.abs(diff) > 0.005 ? "bad" : "ok") + '">' +
      (Math.abs(diff) > 0.005 ? 'الفرق <b>' + fmt(Math.abs(diff)) + '</b> — الميزان مش متوازن، راجع قيودك' : 'الميزان متوازن ✓ (الفرق 0)') +
      '</p></div>';
  }

  function closingHtml() {
    var cl = (W.closing || {});
    function table(title, rows, head) {
      if (!rows || !rows.length) return "";
      return '<div class="ws-tbl-wrap"><h3>' + esc(title) + '</h3><table class="ws-tbl"><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join("") + '</tr></thead><tbody>' +
        rows.map(function (r) {
          if (r.account != null) {
            return '<tr><td class="ws-acc-n">' + esc(r.account) + '</td><td>' + (num(r.debit) ? fmt(num(r.debit)) : "—") + '</td><td>' + (num(r.credit) ? fmt(num(r.credit)) : "—") + '</td></tr>';
          }
          return '<tr class="' + (r.total ? "tot" : "") + '"><td class="ws-acc-n" style="padding-right:' + (r.indent ? 18 : 0) + 'px">' + esc(r.label || "") + '</td><td colspan="2">' + fmt(num(r.amount)) + '</td></tr>';
        }).join("") + '</tbody></table></div>';
    }
    var tt = cl.trialTotals || {};
    var out = '<section class="ws-close"><div class="ws-close-h"><span>✓</span><div><b>خلصت الشهر</b><small>دي الأرقام اللي قيودك طلّعتها</small></div></div>';
    out += table("ميزان المراجعة", cl.trialBalance, ["الحساب", "مدين", "دائن"]);
    if (tt.debit != null) out += '<p class="ws-close-tot">إجمالي المدين <b>' + fmt(tt.debit) + '</b> = إجمالي الدائن <b>' + fmt(tt.credit) + '</b></p>';
    out += table("قائمة الدخل", cl.incomeStatement, ["البيان", "المبلغ"]);
    out += table("الميزانية العمومية", cl.balanceSheet, ["البيان", "المبلغ"]);
    if (cl.note) out += '<p class="ws-note">' + esc(cl.note) + '</p>';
    out += '<button class="ws-reset" type="button">أعد الورشة من الأول</button></section>';
    return out;
  }

  /* ---------- الأحداث ---------- */
  function bind(root) {
    if (POST_OPEN) {
      var pf = root.querySelector('.ws-postform[data-id="' + POST_OPEN + '"]');
      if (pf) {
        pf.hidden = false;
        var host = pf.closest ? pf.closest(".ws-jent") : null;
        if (host) host.scrollIntoView({ block: "center" });
      }
    }
    var cl = root.querySelector(".ws-codes-link");
    if (cl) cl.addEventListener("click", function () {
      var from = TAB;
      TAB = "guide"; render(root);
      window.scrollTo({ top: 0, behavior: "smooth" });
      pushLayer("tab:guide", function () { if (TAB !== from) { TAB = from; refresh(); } });
    });
    [].forEach.call(root.querySelectorAll(".ws-tab"), function (b) {
      b.addEventListener("click", function () {
        var to = b.getAttribute("data-tab");
        var from = TAB;
        if (to === from) return;
        TAB = to;
        render(root);
        window.scrollTo({ top: 0, behavior: "smooth" });
        pushLayer("tab:" + to, function () { if (TAB !== from) { TAB = from; refresh(); } });
      });
    });
    [].forEach.call(root.querySelectorAll(".ws-teach"), function (b) {
      b.addEventListener("click", function () {
        var host = b.closest ? b.closest(".ws-body") : b.parentNode.parentNode.parentNode;
        var panel = host ? host.querySelector(".ws-guide") : null;
        if (!panel) return;
        var open = panel.hidden;
        panel.hidden = !open;
        b.classList.toggle("on", !panel.hidden);
        if (!panel.hidden) panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
        if (open) pushLayer("teach", function () { panel.hidden = true; b.classList.remove("on"); });
        else popLayer("teach");
      });
    });
    [].forEach.call(root.querySelectorAll(".ws-guide-x"), function (b) {
      b.addEventListener("click", function () {
        var panel = b.closest(".ws-guide");
        if (panel) panel.hidden = true;
        var t = root.querySelector(".ws-teach");
        if (t) t.classList.remove("on");
      });
    });
    [].forEach.call(root.querySelectorAll(".ws-first-x"), function (b) {
      b.addEventListener("click", function () {
        var box = b.closest(".ws-first");
        if (box) box.remove();
        markPostingSeen();
      });
    });
    [].forEach.call(root.querySelectorAll(".ws-post"), function (b) {
      b.addEventListener("click", function () {
        var box = root.querySelector('.ws-postform[data-id="' + b.getAttribute("data-id") + '"]');
        if (!box) return;
        var open = box.hidden;
        box.hidden = !open;
        if (open) pushLayer("post:" + b.getAttribute("data-id"), function () { box.hidden = true; });
        else popLayer("post:" + b.getAttribute("data-id"));
      });
    });
    [].forEach.call(root.querySelectorAll(".ws-postok"), function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-id");
        var box = root.querySelector('.ws-postform[data-id="' + id + '"]');
        var entries = load();
        var e = entries.filter(function (x) { return x.id === id; })[0];
        if (!e || !box) return;
        var picks = [].map.call(box.querySelectorAll(".ws-pacc"), function (sel) { return sel.value; });
        var pl = [];
        e.lines.forEach(function (l, i) {
          if (!picks[i]) return;
          pl.push({ i: i, account: picks[i], debit: l.debit, credit: l.credit });
        });
        e.postedLines = pl;
        e.posted = true;
        e.partial = pl.length < e.lines.length;
        save(entries);
        POST_OPEN = null;
        PREV = null;
        render(root);
        var el = root.querySelector('.ws-jent[data-id="' + id + '"]');
        if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
      });
    });
    var lsel = root.querySelector(".ws-ledger-acc");
    if (lsel) lsel.addEventListener("change", function () { LACC = lsel.value; render(root); });
    // قايمة المستندات (ديسكتوب)
    [].forEach.call(root.querySelectorAll(".ws-docrow[data-row]"), function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-row");
        var from = PREV;
        if (b.classList.contains("cur")) { PREV = null; } else { PREV = id; }
        render(root);
        if (PREV === from) { popLayer("prev"); return; }
        pushLayer("prev:" + (PREV || "cur"), function () { if (PREV !== from) { PREV = from; refresh(); } });
      });
    });
    [].forEach.call(root.querySelectorAll(".ws-prev-back"), function (back) {
      back.addEventListener("click", function () {
        if (window.NAV && NAV.top().indexOf("prev:") === 0) { NAV.close(); return; }
        PREV = null; render(root);
      });
    });

    // فتح/غلق الورقة المسجلة
    [].forEach.call(root.querySelectorAll(".ws-strip:not(.static)"), function (b) {
      var sec = b.closest ? b.closest(".ws-slot") : b.parentNode;
      var nm = "strip:" + (sec ? sec.getAttribute("data-id") : "");
      function paint() {
        var body = b.parentNode.querySelector(".ws-body");
        if (!body) return;
        b.setAttribute("aria-expanded", body.hidden ? "false" : "true");
        var x = b.querySelector(".ws-strip-x");
        if (x) x.textContent = body.hidden ? "اعرض الورقة" : "اقفل الورقة";
      }
      b.addEventListener("click", function () {
        var body = b.parentNode.querySelector(".ws-body");
        if (!body) return;
        var open = body.hidden;
        body.hidden = !open;
        paint();
        if (open) pushLayer(nm, function () { body.hidden = true; paint(); });
        else popLayer(nm);
      });
      [].forEach.call((sec || root).querySelectorAll(".ws-collapse"), function (cb) {
        cb.addEventListener("click", function () { if (!b.parentNode.querySelector(".ws-body").hidden) b.click(); });
      });
    });
    // تكبير الورقة
    [].forEach.call(root.querySelectorAll(".ws-zoom"), function (b) {
      b.addEventListener("click", function () {
        var wrap = b.parentNode.parentNode;
        var on = !wrap.classList.contains("zoomed");
        wrap.classList.toggle("zoomed", on);
        b.textContent = on ? "تصغير" : "تكبير";
        if (on) pushLayer("zoom", function () { wrap.classList.remove("zoomed"); b.textContent = "تكبير"; });
        else popLayer("zoom");
      });
    });
    // إضافة/حذف سطور
    var form = root.querySelector(".ws-entry");
    if (!form) {
      var reset = root.querySelector(".ws-reset");
      if (reset) reset.addEventListener("click", function () { save([]); render(root); });
      return;
    }
    function refreshSums() {
      var rows = rowsFrom(form);
      form.querySelector(".ws-sd").textContent = fmt(sumSide(rows, "debit"));
      form.querySelector(".ws-sc").textContent = fmt(sumSide(rows, "credit"));
      var diff = sumSide(rows, "debit") - sumSide(rows, "credit");
      form.querySelector(".ws-diff b").textContent = fmt(Math.abs(diff));
      form.querySelector(".ws-diff").classList.toggle("zero", Math.abs(diff) < 0.005);
    }
    form.addEventListener("input", refreshSums);
    form.addEventListener("change", refreshSums);
    [].forEach.call(form.querySelectorAll(".ws-add"), function (b) {
      b.addEventListener("click", function () {
        var side = b.getAttribute("data-side");
        var box = form.querySelector('.ws-rows[data-side="' + side + '"]');
        box.insertAdjacentHTML("beforeend", rowHtml(side));
        refreshSums();
      });
    });
    form.addEventListener("click", function (ev) {
      if (ev.target.classList.contains("ws-x")) {
        var row = ev.target.closest(".ws-row");
        var box = row.parentNode;
        if (box.querySelectorAll(".ws-row").length > 1) row.remove();
        else { row.querySelector(".ws-acc").value = ""; row.querySelector(".ws-amt").value = ""; }
        refreshSums();
      }
    });

    var task = W.tasks.filter(function (t) { return t.id === form.getAttribute("data-task"); })[0];

    form.querySelector(".ws-hintbtn").addEventListener("click", function () {
      var fb = form.querySelector(".ws-fb");
      fb.hidden = false;
      fb.className = "ws-fb hint";
      fb.innerHTML = '<b>تلميح</b><p>' + esc(hintFor(task)) + '</p>';
    });

    form.querySelector(".ws-check").addEventListener("click", function () {
      var res = diagnose(task, rowsFrom(form));
      var fb = form.querySelector(".ws-fb");
      fb.hidden = false;
      if (res.ok) {
        var entries = load();
        var got = rowsFrom(form).filter(function (r) { return r.a && r.v > 0; });
        var entry = {
          id: task.id, n: task.n, ref: task.docRef, date: task.docDate, title: task.docTitle,
          explain: task.explain || "", posted: false, postedLines: null,
          lines: got.map(function (r) {
            return { account: r.a, debit: r.side === "debit" ? r.v : 0, credit: r.side === "credit" ? r.v : 0 };
          })
        };
        var at = entries.map(function (e) { return e.id; }).indexOf(task.id);
        if (at >= 0) entries[at] = entry; else entries.push(entry);
        save(entries);
        fb.className = "ws-fb ok";
        fb.innerHTML = '<b>صح ✓ القيد متوازن ومظبوط</b><p>' + esc(task.explain || "") + '</p>' +
          '<div class="ws-fb-acts"><button class="ws-next" type="button">المستند اللي بعده</button>' +
          '<button class="ws-gopost" type="button">رحّل للأستاذ</button></div>';
        var gp = fb.querySelector(".ws-gopost");
        if (gp) gp.addEventListener("click", function () {
          TAB = "journal"; POST_OPEN = task.id; render(root);
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
        fb.querySelector(".ws-next").addEventListener("click", function () {
          render(root);
          var cur = root.querySelector(".ws-slot.current");
          if (cur) cur.scrollIntoView({ block: "start", behavior: "smooth" });
          else window.scrollTo({ top: 0, behavior: "smooth" });
        });
      } else {
        fb.className = "ws-fb bad";
        fb.innerHTML = '<b>لسه مش مظبوط</b>' +
          res.msgs.map(function (m) { return '<p>' + esc(m) + '</p>'; }).join("") +
          (res.wrong ? '<p class="ws-common"><span>غلطة شائعة:</span> ' + esc(res.wrong) + '</p>' : "") +
          '<p class="ws-try">حاول تاني — مفيش عقوبة، والمستند قدامك.</p>';
      }
    });
    refreshSums();
  }

  function hintFor(t) {
    var d = t.doc || {};
    var bits = [];
    if (d.total != null) bits.push("الإجمالي على المستند " + fmt(d.total));
    else if (d.amount != null) bits.push("المبلغ على المستند " + fmt(d.amount));
    if (d.vat) bits.push("منها ض.ق.م " + fmt(d.vat));
    bits.push("القيد محتاج " + (t.debit || []).length + " سطر مدين و" + (t.credit || []).length + " سطر دائن");
    var names = (t.debit || []).concat(t.credit || []).map(function (r) { return r.account.split(" — ").pop(); });
    if (names.length) bits.push("الحسابات اللي بيمسها: " + names.join(" · "));
    return bits.join(" — ") + ".";
  }

  window.WORKSHOP_UI = { render: render, spots: spots };
})();
