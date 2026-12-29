/* واجهة الشيت التفاعلي: شيت بشكل إكسل (حروف أعمدة، أرقام صفوف، شريط معادلة، تابات). */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.XL) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function norm(s) {
    return String(s == null ? "" : s).replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); })
      .replace(/[«»"'`\u201c\u201d]/g, "").replace(/[\u064B-\u0652]/g, "")
      .replace(/[،؛]/g, ",").replace(/[−–—]/g, "-").replace(/×/g, "*").replace(/\s+/g, "").toLowerCase();
  }

  function Sheet(container, def, opts) {
    this.root = container;
    this.def = def;
    this.opts = opts || {};
    this.tab = 0;
    this.typed = def.sheets.map(function () { return {}; });
    this.done = {};
    this.sel = null;
    this.build();
  }

  Sheet.prototype.sheet = function () { return this.def.sheets[this.tab]; };
  Sheet.prototype.grid = function () { return this.sheet().rows; };
  Sheet.prototype.book = function () {
    var self = this;
    return this.def.sheets.map(function (s, i) {
      return { name: s.name || ("Sheet" + (i + 1)), grid: s.rows, typed: self.typed[i] };
    });
  };

  Sheet.prototype.value = function (ref) {
    ref = String(ref).toUpperCase();
    var typed = this.typed[this.tab];
    if (Object.prototype.hasOwnProperty.call(typed, ref)) {
      var raw = typed[ref];
      if (typeof raw === "string" && raw.charAt(0) === "=") {
        var r = window.XL.evaluateBook(raw, this.book(), this.tab);
        return r.error ? { v: r.error, err: true } : { v: r.value, err: false };
      }
      return { v: raw, err: false };
    }
    var pre = (this.sheet().formulas || {})[ref];
    if (pre) {
      var r2 = window.XL.evaluateBook(pre, this.book(), this.tab);
      return r2.error ? { v: r2.error, err: true } : { v: r2.value, err: false };
    }
    var m = ref.match(/^([A-Z]{1,2})(\d{1,4})$/);
    if (!m) return { v: "", err: false };
    var c = window.XL.colToNum(m[1]) - 1, r3 = parseInt(m[2], 10) - 1;
    var row = this.grid()[r3];
    var v = row ? row[c] : null;
    return { v: v == null ? "" : v, err: false };
  };

  Sheet.prototype.display = function (ref, val) {
    var sh = this.sheet();
    var fmt = (sh.fmt || {})[ref];
    if (fmt == null) {
      var col = String(ref).match(/^([A-Z]{1,2})/)[1];
      fmt = (sh.colFmt || {})[col];
    }
    if (typeof val === "number" && fmt) return window.XL.format(val, fmt);
    if (typeof val === "number") return window.XL.format(val, "#,##0.##");
    return String(val == null ? "" : val);
  };

  Sheet.prototype.build = function () {
    var def = this.def;
    this.root.innerHTML = "";
    this.root.className = "xl";

    var head = el("div", "xl-head");
    head.innerHTML = '<span class="xl-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '<span class="xl-title">' + esc(def.title || "شيت") + '</span>' +
      '<span class="xl-badge">إكسل</span>';
    this.root.appendChild(head);

    if (def.intro) this.root.appendChild(el("p", "xl-intro", def.intro));

    var bar = el("div", "xl-bar");
    this.nameBox = el("span", "xl-name", "A1");
    bar.appendChild(this.nameBox);
    bar.appendChild(el("span", "xl-fx", "fx"));
    this.fx = el("span", "xl-formula", "");
    bar.appendChild(this.fx);
    this.root.appendChild(bar);

    this.wrap = el("div", "xl-wrap");
    this.root.appendChild(this.wrap);

    this.tabs = el("div", "xl-tabs");
    this.root.appendChild(this.tabs);

    this.tasksBox = el("div", "xl-tasks");
    this.root.appendChild(this.tasksBox);

    this.paintTabs();
    this.paintGrid();
    this.paintTasks();
  };

  Sheet.prototype.paintTabs = function () {
    var self = this, sh = this.sheet();
    if (this.def.sheets.length < 2) {
      this.tabs.innerHTML = '<span class="xl-tab on">' + esc(sh.name || "Sheet1") + '</span>';
      return;
    }
    this.tabs.innerHTML = "";
    this.def.sheets.forEach(function (s, i) {
      var b = el("button", "xl-tab" + (i === self.tab ? " on" : ""), esc(s.name || ("Sheet" + (i + 1))));
      b.type = "button";
      b.addEventListener("click", function () {
        self.tab = i; self.sel = null;
        self.paintTabs(); self.paintGrid(); self.paintTasks();
      });
      self.tabs.appendChild(b);
    });
  };

  Sheet.prototype.paintGrid = function () {
    var self = this, sh = this.sheet();
    var rows = sh.rows || [];
    var ncols = 0;
    rows.forEach(function (r) { if (r.length > ncols) ncols = r.length; });
    if (sh.cols) ncols = Math.max(ncols, sh.cols);

    var t = el("table", "xl-grid");
    var thead = el("thead");
    var hr = el("tr");
    hr.appendChild(el("th", "xl-corner", ""));
    for (var c = 0; c < ncols; c++) hr.appendChild(el("th", "xl-col", window.XL.numToCol(c + 1)));
    thead.appendChild(hr);
    t.appendChild(thead);

    var tbody = el("tbody");
    for (var r = 0; r < rows.length; r++) {
      var tr = el("tr");
      tr.appendChild(el("th", "xl-row", String(r + 1)));
      for (var cc = 0; cc < ncols; cc++) {
        var ref = window.XL.numToCol(cc + 1) + (r + 1);
        var taskIdx = this.taskIndex(ref);
        var td = el("td");
        td.setAttribute("data-ref", ref);
        if (taskIdx >= 0) {
          td.className = "task" + (this.done[taskIdx] ? " ok" : "");
          var inp = document.createElement("input");
          inp.type = "text";
          inp.className = "xl-in";
          inp.setAttribute("autocomplete", "off");
          inp.setAttribute("spellcheck", "false");
          inp.setAttribute("data-rf", ref);
          inp.setAttribute("aria-label", "الخلية " + ref);
          inp.value = this.typed[this.tab][ref] || "";
          inp.placeholder = this.done[taskIdx] ? "" : "=";
          inp.addEventListener("input", function () {
            var rf = this.getAttribute("data-rf");
            self.typed[self.tab][rf] = this.value;
            self.refreshDeps();
            self.showFormula(rf);
          });
          inp.addEventListener("focus", function () { self.select(this.getAttribute("data-rf")); });
          inp.addEventListener("keydown", function (ev) {
            if (ev.key === "Enter") { ev.preventDefault(); self.checkTask(this.getAttribute("data-rf")); }
          });
          td.appendChild(inp);
        } else {
          var got = this.value(ref);
          var txt = got.err ? String(got.v) : this.display(ref, got.v);
          if (typeof got.v === "number" && !got.err) td.className = "num";
          td.innerHTML = '<span class="xl-v">' + esc(txt) + '</span>';
          (function (rf, node) {
            node.addEventListener("click", function () { self.select(rf); });
          })(ref, td);
        }
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    t.appendChild(tbody);
    this.wrap.innerHTML = "";
    this.wrap.appendChild(t);
    if (this.sel) this.select(this.sel, true);
  };

  Sheet.prototype.refreshDeps = function () {
    var self = this;
    Array.prototype.forEach.call(this.wrap.querySelectorAll("td:not(.task)"), function (td) {
      var ref = td.getAttribute("data-ref");
      var got = self.value(ref);
      td.className = (typeof got.v === "number" && !got.err) ? "num" : "";
      td.innerHTML = '<span class="xl-v">' + esc(got.err ? String(got.v) : self.display(ref, got.v)) + '</span>';
    });
  };

  Sheet.prototype.taskIndex = function (ref) {
    var list = this.def.tasks || [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].cell).toUpperCase() === String(ref).toUpperCase() && (list[i].sheet == null || list[i].sheet === this.tab)) return i;
    }
    return -1;
  };

  Sheet.prototype.select = function (ref, quiet) {
    this.sel = ref;
    Array.prototype.forEach.call(this.wrap.querySelectorAll("td.sel"), function (td) { td.classList.remove("sel"); });
    var td = this.wrap.querySelector('td[data-ref="' + ref + '"]');
    if (td) td.classList.add("sel");
    this.showFormula(ref);
    if (!quiet && td) {
      var inp = td.querySelector("input");
      if (inp && document.activeElement !== inp) { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } }
    }
  };

  Sheet.prototype.showFormula = function (ref) {
    this.nameBox.textContent = ref;
    var sh = this.sheet();
    var typed = this.typed[this.tab];
    if (Object.prototype.hasOwnProperty.call(typed, ref)) {
      this.fx.textContent = typed[ref];
      this.fx.classList.remove("muted");
      return;
    }
    var pre = (sh.formulas || {})[ref];
    if (pre) { this.fx.textContent = pre; this.fx.classList.remove("muted"); return; }
    var got = this.value(ref);
    this.fx.textContent = got.err ? String(got.v) : this.display(ref, got.v);
    this.fx.classList.add("muted");
  };

  Sheet.prototype.paintTasks = function () {
    var self = this;
    var list = (this.def.tasks || []).map(function (t, i) { return { t: t, i: i }; });
    this.tasksBox.innerHTML = "";
    if (!list.length) return;
    this.tasksBox.appendChild(el("p", "xl-tasks-h", "المطلوب منك في الشيت"));
    list.forEach(function (x) {
      var box = el("div", "xl-task" + (self.done[x.i] ? " ok" : ""));
      var tabTag = (self.def.sheets.length > 1 && x.t.sheet != null && x.t.sheet !== self.tab)
        ? '<span class="xl-tabtag">شيت ' + esc(self.def.sheets[x.t.sheet].name || "") + '</span>' : '';
      box.innerHTML = '<div class="xl-task-q"><button type="button" class="xl-cell-btn">' + esc(x.t.cell) + '</button>' +
        '<span>' + tabTag + x.t.ask + '</span></div>' +
        '<p class="xl-fb" role="status" aria-live="polite"></p>' +
        '<div class="xl-task-acts"><button type="button" class="xl-hint">مساعد</button></div>';
      var fb = box.querySelector(".xl-fb");
      box.querySelector(".xl-cell-btn").addEventListener("click", function () {
        if (x.t.sheet != null && x.t.sheet !== self.tab) {
          self.tab = x.t.sheet; self.paintTabs(); self.paintGrid(); self.paintTasks();
        }
        self.select(x.t.cell);
        var td = self.wrap.querySelector('td[data-ref="' + x.t.cell + '"]');
        if (td && td.scrollIntoView) td.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" });
        var inp = td && td.querySelector("input");
        if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } }
      });
      var hintBtn = box.querySelector(".xl-hint");
      hintBtn.addEventListener("click", function () {
        var open = hintBtn.getAttribute("data-open") === "1";
        if (!open) {
          fb.className = "xl-fb hint";
          fb.innerHTML = "الصيغة: <code>" + esc(x.t.hint || "") + "</code>";
          hintBtn.setAttribute("data-open", "1");
          hintBtn.textContent = "اقفل المساعد";
        } else {
          fb.className = "xl-fb"; fb.textContent = "";
          hintBtn.setAttribute("data-open", "0");
          hintBtn.textContent = "مساعد";
        }
      });
      box.setAttribute("data-task", x.i);
      self.tasksBox.appendChild(box);
    });
  };

  Sheet.prototype.checkTask = function (ref) {
    var self = this;
    var idx = this.taskIndex(ref);
    if (idx < 0) return;
    var t = (this.def.tasks || [])[idx];
    var typed = this.typed[this.tab][ref] || "";
    var box = this.tasksBox.querySelector('[data-task="' + idx + '"]');
    var fb = box ? box.querySelector(".xl-fb") : null;
    var td = this.wrap.querySelector('td[data-ref="' + ref + '"]');

    if (!String(typed).trim()) {
      if (fb) { fb.className = "xl-fb warn"; fb.textContent = "اكتب المعادلة في الخلية " + ref + " الأول."; }
      return;
    }
    var missing = (t.deps || []).filter(function (d) { return !self.typed[self.tab][d]; });
    if (missing.length) {
      if (fb) { fb.className = "xl-fb warn"; fb.textContent = "الخلية " + ref + " بتعتمد على " + missing.join(" و ") + " — حلها الأول."; }
      return;
    }
    var got = this.value(ref);
    var msg = "";
    if (typeof t.check === "function") msg = t.check(typed, got) || "";
    if (!msg && got.err) msg = "الصيغة فيها خطأ: " + got.v;
    if (!msg && t.expect != null) {
      var v = got.v;
      if (typeof t.expect === "number") {
        if (typeof v !== "number" || Math.abs(v - t.expect) > Math.max(0.01, Math.abs(t.expect) * 0.0001)) {
          msg = "النتيجة طلعت " + window.XL.format(v, "#,##0.##") + " مش " + window.XL.format(t.expect, "#,##0.##") + ". راجع الأرقام اللي بتجمعها.";
        }
      } else if (norm(v) !== norm(t.expect)) {
        msg = "النتيجة مختلفة عن المطلوب. راجع الخلايا اللي بتشاور عليها.";
      }
    }
    if (msg) {
      if (fb) { fb.className = "xl-fb no"; fb.textContent = msg; }
      if (td) td.classList.add("bad");
      return;
    }
    this.done[idx] = true;
    if (td) { td.classList.add("ok"); td.classList.remove("bad"); }
    if (box) box.classList.add("ok");
    if (fb) { fb.className = "xl-fb ok"; fb.textContent = t.ok || "صح ✓"; }
    this.refreshDeps();
    if (this.opts.onSolved) {
      var total = (this.def.tasks || []).length;
      var n = Object.keys(this.done).length;
      this.opts.onSolved(idx, total, n);
    }
  };

  window.SHEET = {
    render: function (container, def, opts) {
      var s = new Sheet(container, def, opts);
      container._sheet = s;
      return s;
    }
  };
})();
