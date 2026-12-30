/* شاشة الترحيل اليدوي: التلميذ يكتب القيد، يرحّل للأستاذ، ويجمع الميزان — والمنصة تصحح بس. */
(function () {
  "use strict";

  var KEY = "tms.company.v1";

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.entries) return s; } catch (e) {}
    return { entries: [], ledgerChecks: {}, tb: {}, at: 0 };
  }
  function save(st) { st.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function money(n) {
    var v = Number(n) || 0;
    var s = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    return (v < 0 ? "-" : "") + s;
  }
  function num(x) { return Number(String(x || "").replace(/[,\s٬]/g, "").replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); })) || 0; }

  var state = load();

  function accountOptions(sel) {
    var C = window.COMPANY;
    var groups = { asset: "أصول", liability: "التزامات", equity: "حقوق ملكية", revenue: "إيرادات", expense: "مصروفات" };
    var by = {};
    C.accountList.forEach(function (a) { (by[a.type] = by[a.type] || []).push(a); });
    var html = '<option value="">اختار الحساب…</option>';
    Object.keys(groups).forEach(function (t) {
      if (!by[t]) return;
      html += '<optgroup label="' + groups[t] + '">';
      by[t].forEach(function (a) {
        html += '<option value="' + a.code + '"' + (sel === a.code ? " selected" : "") + '>' + a.code + " — " + esc(a.name) + '</option>';
      });
      html += '</optgroup>';
    });
    return html;
  }

  function lineRow(i) {
    return '<div class="jr" data-i="' + i + '">' +
      '<select class="jr-acc" aria-label="الحساب">' + accountOptions() + '</select>' +
      '<input class="jr-dr" inputmode="decimal" placeholder="0" aria-label="مدين">' +
      '<input class="jr-cr" inputmode="decimal" placeholder="0" aria-label="دائن">' +
      '<button class="jr-x" type="button" aria-label="احذف السطر">×</button></div>';
  }

  function headRow() {
    return '<div class="jr jr-head" aria-hidden="true"><span>الحساب</span><span>مدين</span><span>دائن</span><span></span></div>';
  }

  function render(root) {
    var C = window.COMPANY;
    if (!C) { root.innerHTML = '<p class="muted">ملف الشركة بيتحمّل…</p>'; return; }
    var tb = C.trialBalance(state.entries);

    root.innerHTML =
      '<div class="hero" style="padding-bottom:4px"><p class="kicker">ترحيل يدوي</p><h1>دفتر اليومية والأستاذ</h1>' +
        '<p class="lede">انت اللي بتكتب القيد وترحّله وتجمع الميزان. المنصة بتقولك بس: متوازن ولا لأ، والحساب صح ولا غلط.</p></div>' +

      '<section class="co-sec"><h2>١. اكتب القيد</h2>' +
        '<div class="jform">' +
          '<div class="jrow2"><label>التاريخ<input id="j-date" type="date" value="2026-01-05"></label>' +
          '<label>المستند (اختياري)<input id="j-doc" placeholder="SI-2026-0142"></label></div>' +
          '<label class="jdesc">البيان<input id="j-desc" placeholder="مثال: شراء ورق A4 من المصنع المصري"></label>' +
          '<div class="jlines" id="j-lines">' + headRow() + lineRow(0) + lineRow(1) + '</div>' +
          '<div class="jacts"><button class="btn" id="j-add" type="button">+ سطر</button>' +
          '<button class="btn primary" id="j-post" type="button">سجّل القيد</button></div>' +
          '<p class="co-note" id="j-fb" role="status" aria-live="polite"></p>' +
        '</div></section>' +

      '<section class="co-sec"><h2>٢. القيود المسجلة (' + state.entries.length + ')</h2>' +
        (state.entries.length ? state.entries.map(function (e, i) {
          var lines = e.lines.map(function (l) {
            var a = C.accounts[l[0]];
            return '<div class="ce-line"><span>' + esc(a ? a.name : l[0]) + '</span><span class="c-num">' + (l[1] ? money(l[1]) + " مدين" : money(l[2]) + " دائن") + '</span></div>';
          }).join("");
          return '<details class="ce"><summary><b>' + (i + 1) + '</b> · ' + esc(e.desc || "قيد") + '<span class="ce-date">' + esc(e.date) + '</span></summary>' + lines +
            '<button class="btn ghost j-del" type="button" data-i="' + i + '">احذف القيد</button></details>';
        }).join("") : '<p class="muted">لسه مفيش قيود. ابدأ بأول قيد من مستند.</p>') + '</section>' +

      '<section class="co-sec"><h2>٣. رحّل للأستاذ: اكتب رصيد كل حساب</h2>' +
        '<p class="muted">الحركات ظاهرة تحت كل حساب. اكتب انت الرصيد النهائي، والمنصة تصحح.</p>' +
        ledgerRows(C) + '</section>' +

      '<section class="co-sec"><h2>٤. اجمع الميزان</h2>' +
        '<div class="jrow2"><label>إجمالي المدين<input id="tb-d" inputmode="decimal" value="' + (state.tb.d || "") + '"></label>' +
        '<label>إجمالي الدائن<input id="tb-c" inputmode="decimal" value="' + (state.tb.c || "") + '"></label></div>' +
        '<button class="btn" id="tb-check" type="button">صحّح الميزان</button>' +
        '<p class="co-note" id="tb-fb"></p></section>';
  }

  function ledgerRows(C) {
    var led = C.ledger(state.entries);
    var rows = Object.keys(led).filter(function (k) { return led[k].rows.length || led[k].opening; });
    if (!rows.length) return '<p class="muted">مفيش حركة لسه.</p>';
    return rows.map(function (code) {
      var a = led[code];
      var moves = a.rows.map(function (r) {
        return '<div class="ce-line"><span>' + esc(r.desc) + '</span><span class="c-num">' + (r.debit ? money(r.debit) + " م" : money(r.credit) + " د") + '</span></div>';
      }).join("");
      var chk = state.ledgerChecks[code];
      var fb = chk ? '<span class="lc-fb ' + (chk.ok ? "ok" : "no") + '">' + (chk.ok ? "✓" : "✗") + '</span>' : "";
      return '<details class="ce"><summary><b>' + code + '</b> · ' + esc(a.name) + '<span class="ce-date">افتتاحي ' + money(a.opening) + '</span></summary>' +
        moves + '<div class="jrow2 tight"><label>الرصيد النهائي<input class="lc-in" data-code="' + code + '" inputmode="decimal" value="' + (chk ? chk.value : "") + '"></label>' +
        '<button class="btn ghost lc-check" type="button" data-code="' + code + '">صحّح الرصيد</button></div>' + fb + '</details>';
    }).join("");
  }

  function bind(root, rerender) {
    var C = window.COMPANY;
    var lines = root.querySelector("#j-lines");

    root.querySelector("#j-add").addEventListener("click", function () {
      lines.insertAdjacentHTML("beforeend", lineRow(lines.querySelectorAll(".jr:not(.jr-head)").length));
    });
    lines.addEventListener("click", function (ev) {
      if (!ev.target.classList.contains("jr-x")) return;
      if (lines.querySelectorAll(".jr:not(.jr-head)").length <= 2) return;
      ev.target.closest(".jr").remove();
    });

    root.querySelector("#j-post").addEventListener("click", function () {
      var fb = root.querySelector("#j-fb");
      var entry = {
        date: root.querySelector("#j-date").value || "2026-01-05",
        doc: root.querySelector("#j-doc").value.trim(),
        desc: root.querySelector("#j-desc").value.trim() || "قيد يومية",
        lines: []
      };
      Array.prototype.forEach.call(lines.querySelectorAll(".jr:not(.jr-head)"), function (row) {
        var code = row.querySelector(".jr-acc").value;
        var dr = num(row.querySelector(".jr-dr").value);
        var cr = num(row.querySelector(".jr-cr").value);
        if (code && (dr || cr)) entry.lines.push([code, dr, cr]);
      });
      var v = C.validateEntry(entry);
      if (!v.ok) { fb.className = "co-note no"; fb.textContent = "✗ " + v.msg; return; }
      var ref = (C.refEntries || []).filter(function (r) { return entry.doc && r.doc === entry.doc; })[0];
      state.entries.push(entry);
      save(state);
      window.__lastEntryMsg = ref
        ? (C.compareEntry(entry, ref).ok ? "ok|✓ القيد متوازن ومطابق للحل المرجعي (" + entry.doc + ")." : "warn|القيد متوازن، بس مش مطابق للحل المرجعي (" + entry.doc + "). راجع الحسابات أو المبالغ.")
        : "ok|✓ القيد متوازن واتسجل.";
      rerender();
      var fb2 = root.querySelector("#j-fb");
      if (fb2 && window.__lastEntryMsg) {
        var p = window.__lastEntryMsg.split("|");
        fb2.className = "co-note " + (p[0] === "ok" ? "ok" : "warn");
        fb2.textContent = p[1];
        window.__lastEntryMsg = null;
      }
    });

    root.addEventListener("click", function (ev) {
      var del = ev.target.closest(".j-del");
      if (del) { state.entries.splice(parseInt(del.getAttribute("data-i"), 10), 1); save(state); rerender(); return; }
      var lc = ev.target.closest(".lc-check");
      if (lc) {
        var code = lc.getAttribute("data-code");
        var inp = root.querySelector('.lc-in[data-code="' + code + '"]');
        var want = C.ledger(state.entries)[code].balance;
        var got = num(inp.value);
        state.ledgerChecks[code] = { value: inp.value, ok: Math.abs(got - want) < 0.01 };
        save(state);
        var fb = lc.parentElement.parentElement.querySelector(".lc-fb");
        if (fb) { fb.className = "lc-fb " + (Math.abs(got - want) < 0.01 ? "ok" : "no"); fb.textContent = Math.abs(got - want) < 0.01 ? "✓" : "✗"; }
        else { lc.insertAdjacentHTML("afterend", '<span class="lc-fb ' + (Math.abs(got - want) < 0.01 ? "ok" : "no") + '">' + (Math.abs(got - want) < 0.01 ? "✓" : "✗") + '</span>'); }
        return;
      }
      var tbc = ev.target.closest("#tb-check");
      if (tbc) {
        var tb = C.trialBalance(state.entries);
        var d = num(root.querySelector("#tb-d").value);
        var c = num(root.querySelector("#tb-c").value);
        state.tb = { d: root.querySelector("#tb-d").value, c: root.querySelector("#tb-c").value };
        save(state);
        var fb2 = root.querySelector("#tb-fb");
        var okD = Math.abs(d - tb.totalDebit) < 0.01, okC = Math.abs(c - tb.totalCredit) < 0.01;
        if (okD && okC) { fb2.className = "co-note ok"; fb2.textContent = "✓ الميزان صح: مدين " + money(tb.totalDebit) + " = دائن " + money(tb.totalCredit) + "، ومتوازن."; }
        else {
          fb2.className = "co-note no";
          fb2.textContent = "✗ " + (okD ? "" : "إجمالي المدين غلط. ") + (okC ? "" : "إجمالي الدائن غلط. ") +
            "المفروض: مدين " + money(tb.totalDebit) + " ودائن " + money(tb.totalCredit) + " (الفرق " + money(tb.diff) + ").";
        }
      }
    });
  }

  function mount(root) {
    render(root);
    bind(root, function () { mount(root); });
  }

  window.COMPANY_UI = { render: mount };
})();
