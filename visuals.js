/* رسوم تعليمية متحركة — مرحلة ب.
   أول رسم: معادلة الميزانية في الدرس صفر. الفلوس بتتحرك بين الأعمدة قدام الطالب،
   وكل خطوة بتشرح العملية اللي حصلت. الأرقام كلها من نص الدرس (10,000 / 3,000 / 7,000). */
(function () {
  "use strict";
  var V = {
    l0: {
      title: "جرّب المعادلة بنفسك",
      note: "دوس على العملية وشوف الفلوس بتتحرك بين الأعمدة. المعادلة بتفضل متساوية في كل خطوة.",
      start: { assets: 10000, liab: 3000, equity: 7000 },
      steps: [
        { t: "شراء معدات 2,000 كاش", d: "الكاش نقص 2,000 والمعدات زادت 2,000 — أصل بينقل لأصل، عشان كده عمود الأصول نفسه ما بيتحركش.", a: 0, l: 0, e: 0, move: "الكاش −2,000 ← المعدات +2,000", pulse: "a" },
        { t: "قرض من البنك 3,000", d: "دخل كاش 3,000، بس ده مش إيراد — التزام زاد بنفس المقدار.", a: 3000, l: 3000, e: 0 },
        { t: "صاحب المشروع حط 2,000", d: "فلوس جوه الشركة، بس ملكه هو: حقوق الملكية زادت، مش إيراد.", a: 2000, l: 0, e: 2000 }
      ]
    }
  };

  /* ميزان المراجعة: الأرصدة بتنزل على عموديها واحد واحد لحد ما المجموعين يتساووا.
     الأرقام دي هي نفس أرقام تمرين الدرس (l6) الأول بالحرف. */
  V.l6 = {
    type: "tb",
    title: "شوف الميزان بيتقفل",
    note: "دوس «رحّل رصيد» وشوف كل حساب بينزل على عموده. في الآخر المجموعين لازم يتساووا.",
    accounts: [
      { n: "كاش", a: 4000, side: "d" },
      { n: "مخزون", a: 3000, side: "d" },
      { n: "معدات", a: 20000, side: "d" },
      { n: "موردين", a: 2000, side: "c" },
      { n: "قرض", a: 5000, side: "c" },
      { n: "رأس المال", a: 20000, side: "c" }
    ]
  };

  function fmt(n) { return Number(n).toLocaleString("en-US"); }

  function renderTb(el, spec) {
    var rows = spec.accounts.map(function (x, i) {
      return '<li class="tb-row" data-i="' + i + '"><span class="tb-n">' + x.n + '</span>' +
        '<span class="tb-a">' + fmt(x.a) + '</span></li>';
    }).join("");
    el.innerHTML =
      '<section class="vis vis-tb">' +
        '<div class="vis-h"><b>' + spec.title + '</b><span class="vis-n">ميزان المراجعة</span></div>' +
        '<p class="vis-note">' + spec.note + '</p>' +
        '<ul class="tb-acc">' + rows + '</ul>' +
        '<div class="tb-cols">' +
          '<div class="tb-col tb-d"><span class="tb-h">مدين</span><span class="tb-tot" data-k="d">0</span></div>' +
          '<div class="tb-col tb-c"><span class="tb-h">دائن</span><span class="tb-tot" data-k="c">0</span></div>' +
        '</div>' +
        '<p class="vis-eq tb-res"><span data-k="d">0</span> = <span data-k="c">0</span><b class="vis-ok" hidden>متوازن ✓</b></p>' +
        '<div class="vis-acts"><button class="btn primary" type="button" id="tb-next">رحّل رصيد</button>' +
          '<button class="btn vis-alt" type="button" id="tb-reset">من الأول</button></div>' +
      '</section>';
    var i = 0, td = 0, tc = 0;
    var accs = el.querySelectorAll(".tb-row");
    var totD = el.querySelector('.tb-tot[data-k="d"]'), totC = el.querySelector('.tb-tot[data-k="c"]');
    var resD = el.querySelector('.tb-res span[data-k="d"]'), resC = el.querySelector('.tb-res span[data-k="c"]');
    var ok = el.querySelector(".tb-res .vis-ok");
    var next = el.querySelector("#tb-next");
    function paint() {
      totD.textContent = fmt(td); totC.textContent = fmt(tc);
      resD.textContent = fmt(td); resC.textContent = fmt(tc);
      ok.hidden = !(i >= spec.accounts.length && td === tc);
    }
    paint();
    next.addEventListener("click", function () {
      if (i >= spec.accounts.length) return;
      var a = spec.accounts[i];
      var row = accs[i];
      row.classList.add("moved", a.side === "d" ? "to-d" : "to-c");
      if (a.side === "d") td += a.a; else tc += a.a;
      i++; paint();
      if (i >= spec.accounts.length) next.textContent = "خلص الترحيل";
    });
    el.querySelector("#tb-reset").addEventListener("click", function () {
      i = 0; td = 0; tc = 0;
      Array.prototype.forEach.call(accs, function (r) { r.classList.remove("moved", "to-d", "to-c"); });
      next.textContent = "رحّل رصيد"; paint();
    });
  }

  function render(el, lid) {
    var spec = V[lid];
    if (!spec || !el) return;
    if (spec.type === "tb") return renderTb(el, spec);
    var cur = { a: spec.start.assets, l: spec.start.liab, e: spec.start.equity };
    var max = spec.start.assets + spec.steps.reduce(function (s, x) { return s + Math.max(0, x.a); }, 0);
    var i = 0;

    el.innerHTML =
      '<section class="vis" id="vis-eq">' +
        '<div class="vis-h"><b>' + spec.title + '</b><span class="vis-n">الدرس صفر</span></div>' +
        '<p class="vis-note">' + spec.note + '</p>' +
        '<div class="vis-bars">' +
          '<div class="vb vb-a"><span class="vb-t">الأصول</span><span class="vb-v" data-k="a">' + fmt(cur.a) + '</span><span class="vb-fill" data-k="a"></span></div>' +
          '<div class="vb vb-l"><span class="vb-t">الالتزامات</span><span class="vb-v" data-k="l">' + fmt(cur.l) + '</span><span class="vb-fill" data-k="l"></span></div>' +
          '<div class="vb vb-e"><span class="vb-t">حقوق الملكية</span><span class="vb-v" data-k="e">' + fmt(cur.e) + '</span><span class="vb-fill" data-k="e"></span></div>' +
        '</div>' +
        '<p class="vis-eq"><span data-k="a">' + fmt(cur.a) + '</span> = <span data-k="l">' + fmt(cur.l) + '</span> + <span data-k="e">' + fmt(cur.e) + '</span>' +
          '<b class="vis-ok">متوازنة ✓</b></p>' +
        '<p class="vis-msg" id="vis-msg">لسه مفيش عملية. دوس «العملية اللي بعدها».</p>' +
        '<div class="vis-acts"><button class="btn primary" type="button" id="vis-next">العملية اللي بعدها</button>' +
          '<button class="btn vis-alt" type="button" id="vis-reset">من الأول</button></div>' +
      '</section>';

    var fills = el.querySelectorAll(".vb-fill");
    var vals = el.querySelectorAll(".vb-v");
    var eqs = el.querySelectorAll(".vis-eq span");
    var msg = el.querySelector("#vis-msg");

    function paint() {
      Array.prototype.forEach.call(fills, function (f) {
        var k = f.getAttribute("data-k");
        var v = k === "a" ? cur.a : (k === "l" ? cur.l : cur.e);
        f.style.height = Math.max(6, Math.round((v / max) * 100)) + "%";
      });
      Array.prototype.forEach.call(vals, function (v) {
        var k = v.getAttribute("data-k");
        v.textContent = fmt(k === "a" ? cur.a : (k === "l" ? cur.l : cur.e));
      });
      Array.prototype.forEach.call(eqs, function (v) {
        var k = v.getAttribute("data-k");
        v.textContent = fmt(k === "a" ? cur.a : (k === "l" ? cur.l : cur.e));
      });
    }
    paint();

    el.querySelector("#vis-next").addEventListener("click", function () {
      if (i >= spec.steps.length) { msg.textContent = "خلصت العمليات التلاتة — المعادلة لسه متساوية."; return; }
      var s = spec.steps[i++];
      cur.a += s.a; cur.l += s.l; cur.e += s.e;
      msg.textContent = s.t + " — " + s.d + (s.move ? " (" + s.move + ")" : "");
      paint();
      if (s.pulse) {
        var col = el.querySelector(".vb-" + s.pulse);
        if (col) { col.classList.remove("pulse"); void col.offsetWidth; col.classList.add("pulse"); }
      }
    });
    el.querySelector("#vis-reset").addEventListener("click", function () {
      cur = { a: spec.start.assets, l: spec.start.liab, e: spec.start.equity };
      i = 0; msg.textContent = "رجعنا للأول: 10,000 = 3,000 + 7,000.";
      paint();
    });
  }

  window.VISUAL = { has: function (lid) { return !!V[lid]; }, render: render };
})();
