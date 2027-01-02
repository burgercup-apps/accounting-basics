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
        { t: "شراء معدات 2,000 كاش", d: "أصل بينقل لأصل: الكاش نقص 2,000 والمعدات زادت 2,000، فإجمالي الأصول زي ما هو.", a: 0, l: 0, e: 0 },
        { t: "قرض من البنك 3,000", d: "دخل كاش 3,000، بس ده مش إيراد — التزام زاد بنفس المقدار.", a: 3000, l: 3000, e: 0 },
        { t: "صاحب المشروع حط 2,000", d: "فلوس جوه الشركة، بس ملكه هو: حقوق الملكية زادت، مش إيراد.", a: 2000, l: 0, e: 2000 }
      ]
    }
  };

  function fmt(n) { return Number(n).toLocaleString("en-US"); }

  function render(el, lid) {
    var spec = V[lid];
    if (!spec || !el) return;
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
          '<button class="btn" type="button" id="vis-reset">من الأول</button></div>' +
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
      msg.textContent = s.t + " — " + s.d;
      paint();
    });
    el.querySelector("#vis-reset").addEventListener("click", function () {
      cur = { a: spec.start.assets, l: spec.start.liab, e: spec.start.equity };
      i = 0; msg.textContent = "رجعنا للأول: 10,000 = 3,000 + 7,000.";
      paint();
    });
  }

  window.VISUAL = { has: function (lid) { return !!V[lid]; }, render: render };
})();
