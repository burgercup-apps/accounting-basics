/* =========================================================
   محرك التمارين العملية — كل تمرين فعل واحد واضح
   الأنواع: calc (رقم) · pick (اختيار) · classify (تصنيف)
            post (قيد سطرين أو أكتر) · match/extract (خانات أرقام)
   ========================================================= */
(function () {
  "use strict";

  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

  function normNum(s) {
    s = String(s == null ? "" : s);
    s = s.replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
    s = s.replace(/[٬,\s]/g, "").replace(/[−–—]/g, "-");
    s = s.replace(/[^\d.\-]/g, "");
    if (s === "" || s === "-" || s === ".") return null;
    var n = Number(s);
    return isFinite(n) ? Math.round(n * 100) / 100 : null;
  }

  function same(a, b) {
    if (a == null || b == null) return false;
    return Math.abs(Number(a) - Number(b)) < 0.011;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fmt(n) {
    return Number(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  /* ---------- بناء الواجهة ---------- */
  function render(e) {
    var t = e.t;
    if (!t) return "";
    var h = '<div class="tk" data-kind="' + esc(t.k) + '">';

    if (t.k === "calc") {
      h += '<label class="tk-row"><span class="tk-lbl">' + esc(t.label || "الإجابة") + '</span>' +
        '<span class="tk-in"><input class="tk-num" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="' + esc(t.label || "الإجابة") + '">' +
        (t.unit ? '<b class="tk-unit">' + esc(t.unit) + '</b>' : "") + '</span></label>';
    }

    if (t.k === "pick") {
      h += '<div class="tk-opts" role="radiogroup">' + (t.opts || []).map(function (o, i) {
        return '<button class="tk-opt" type="button" role="radio" aria-checked="false" data-i="' + i + '"><span class="tk-num-i">' + (i + 1) + '</span>' + o + '</button>';
      }).join("") + '</div>';
    }

    if (t.k === "classify") {
      h += '<div class="tk-grid">' + (t.items || []).map(function (it, i) {
        return '<label class="tk-row"><span class="tk-lbl">' + it.n + '</span>' +
          '<select class="tk-sel" aria-label="' + esc(it.n) + '" data-i="' + i + '"><option value="">اختر…</option>' +
          (t.cats || []).map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join("") +
          '</select></label>';
      }).join("") + '</div>';
    }

    if (t.k === "post") {
      h += '<div class="tk-post">' + (t.lines || []).map(function (ln, i) {
        return '<div class="tk-pline" data-i="' + i + '">' +
          '<select class="tk-sel tk-acc" aria-label="الحساب ' + (i + 1) + '"><option value="">الحساب…</option>' +
          (t.accs || []).map(function (a) { return '<option value="' + esc(a) + '">' + esc(a) + '</option>'; }).join("") +
          '</select>' +
          '<select class="tk-sel tk-side" aria-label="الطرف ' + (i + 1) + '"><option value="">الطرف…</option><option value="مدين">مدين</option><option value="دائن">دائن</option></select>' +
          '<input class="tk-num tk-amt" type="text" inputmode="decimal" autocomplete="off" aria-label="المبلغ ' + (i + 1) + '" placeholder="المبلغ">' +
          '</div>';
      }).join("") + '</div>';
    }

    if (t.k === "match" || t.k === "extract") {
      h += '<div class="tk-grid">' + (t.fields || []).map(function (f, i) {
        return '<label class="tk-row"><span class="tk-lbl">' + f.n + '</span>' +
          '<span class="tk-in"><input class="tk-num" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="' + esc(f.n) + '" data-i="' + i + '">' +
          (f.unit ? '<b class="tk-unit">' + esc(f.unit) + '</b>' : "") + '</span></label>';
      }).join("") + '</div>';
    }

    h += '<div class="tk-foot"><button class="ex-check tk-check" type="button">تحقق</button>' +
      '<span class="tk-note">' + esc(t.note || "") + '</span></div></div>';
    return h;
  }

  /* ---------- التصحيح ---------- */
  function check(e, box) {
    var t = e.t, wrong = [], empty = true;

    if (t.k === "calc") {
      var v = normNum(box.querySelector(".tk-num").value);
      if (v == null) empty = true; else empty = false;
      if (!same(v, t.ans)) wrong.push(t.label || "الإجابة");
    }

    if (t.k === "pick") {
      var sel = box.querySelector(".tk-opt.on");
      if (!sel) empty = true; else empty = false;
      if (!sel || Number(sel.getAttribute("data-i")) !== Number(t.ans)) wrong.push("الاختيار");
    }

    if (t.k === "classify") {
      (t.items || []).forEach(function (it, i) {
        var s = box.querySelector('select[data-i="' + i + '"]');
        if (!s.value) { empty = true; return; }
        empty = empty && false;
        if (s.value !== it.ans) wrong.push(it.n);
      });
    }

    if (t.k === "post") {
      (t.lines || []).forEach(function (ln, i) {
        var row = box.querySelector('.tk-pline[data-i="' + i + '"]');
        var acc = row.querySelector(".tk-acc").value;
        var side = row.querySelector(".tk-side").value;
        var amt = normNum(row.querySelector(".tk-amt").value);
        if (!acc || !side || amt == null) { empty = true; return; }
        empty = empty && false;
        if (acc !== ln.acc) wrong.push("حساب السطر " + (i + 1));
        else if (side !== ln.side) wrong.push("طرف السطر " + (i + 1));
        else if (!same(amt, ln.amt)) wrong.push("مبلغ السطر " + (i + 1));
      });
    }

    if (t.k === "match" || t.k === "extract") {
      (t.fields || []).forEach(function (f, i) {
        var el = box.querySelector('.tk-num[data-i="' + i + '"]');
        var v = normNum(el ? el.value : "");
        if (v == null) { empty = true; return; }
        empty = empty && false;
        if (!same(v, f.ans)) wrong.push(f.n);
      });
    }

    if (empty) return { state: "empty" };
    if (!wrong.length) return { state: "ok" };
    return { state: "no", wrong: wrong };
  }

  /* الإجابة الصح في صيغة نصية قصيرة — للعرض بعد ما يحاول */
  function solution(e) {
    var t = e.t;
    if (t.k === "calc") return (t.label || "الإجابة") + ": " + fmt(t.ans) + (t.unit ? " " + t.unit : "");
    if (t.k === "pick") return "الاختيار الصح: " + (t.opts || [])[t.ans];
    if (t.k === "classify") return (t.items || []).map(function (i) { return i.n + ": " + i.ans; }).join(" · ");
    if (t.k === "post") return (t.lines || []).map(function (l) { return l.acc + " " + l.side + " " + fmt(l.amt); }).join(" · ");
    return (t.fields || []).map(function (f) { return f.n + ": " + fmt(f.ans) + (f.unit ? " " + f.unit : ""); }).join(" · ");
  }

  window.TASKUI = { render: render, check: check, solution: solution, normNum: normNum, fmt: fmt, esc: esc };
})();
