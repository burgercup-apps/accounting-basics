/* التدريب العملي لمرحلة إكسل: شيت حقيقي + أسئلة مهارات (فلترة، Pivot، ماكرو…). */
(function () {
  "use strict";
  var MY = window.STAGE_SHEETS || {};
  var orig = window.PRACTICE;
  var origSheets = (orig && orig.sheets) || {};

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

  function renderQuiz(slot, quiz) {
    var box = el("div", "stage-quiz");
    box.appendChild(el("h3", "sq-h", "أسئلة شغل — مش معادلات"));
    quiz.forEach(function (q, qi) {
      var card = el("div", "qz");
      card.appendChild(el("p", "qz-q", (qi + 1) + ". " + q.q));
      var opts = el("div", "qz-opts");
      var fb = el("p", "qz-fb");
      q.opts.forEach(function (o, oi) {
        var b = el("button", "qz-opt", "<b>" + "أبجد"[oi] + "</b><span>" + esc(o) + "</span>");
        b.type = "button";
        b.addEventListener("click", function () {
          if (card.getAttribute("data-done") === "1") return;
          if (oi === q.a) {
            b.classList.add("ok");
            card.setAttribute("data-done", "1");
            fb.className = "qz-fb ok";
            fb.innerHTML = "صح ✓ " + esc(q.why || "");
          } else {
            b.classList.add("no");
            fb.className = "qz-fb no";
            fb.innerHTML = "مش دي. جرّب تاني — فكّر في اللي بيحصل لما البيانات تتغير.";
          }
        });
        opts.appendChild(b);
      });
      card.appendChild(opts);
      card.appendChild(fb);
      box.appendChild(card);
    });
    slot.appendChild(box);
  }

  function renderSheetBlock(slot, def) {
    var head = el("h2", null, "تدريب عملي على الشيت");
    slot.appendChild(head);
    slot.appendChild(el("p", "muted",
      "الشيت ده مش صورة — الخلايا الصفرا بتتكتب فيها معادلة حقيقية وبتتحسب. اضغط على اسم الخلية عشان تنط عليها."));
    var host = el("div");
    slot.appendChild(host);
    var prog = el("p", "xl-prog");
    var total = (def.tasks || []).length;
    prog.textContent = "٠ من " + total + " خلايا صح";
    var sheet = window.SHEET.render(host, def, {
      onSolved: function (idx, t, done) {
        prog.textContent = done + " من " + t + " خلايا صح" + (done === t ? " ✓ خلصت الشيت" : "");
        if (done === t) prog.classList.add("all");
      }
    });
    slot.appendChild(prog);
    return sheet;
  }

  window.PRACTICE = {
    sheets: Object.assign({}, origSheets, MY, (window.STAGE_TIMER || {})),
    render: function (slot, lid) {
      if (!MY[lid]) {
        if (window.STAGE_TIMER && window.STAGE_TIMER[lid] && window.TIMER) {
          slot.innerHTML = '<h2>تمرين بالوقت</h2><p class="muted">شغّل المؤقت، ونفّذ البنود بالترتيب، وسجل وقتك.</p>';
          var host = document.createElement("div");
          slot.appendChild(host);
          return window.TIMER.render(host, lid);
        }
        if (orig && typeof orig.render === "function") return orig.render(slot, lid);
        return;
      }
      var def = MY[lid];
      slot.innerHTML = "";
      slot.className = "practice-stage";
      renderSheetBlock(slot, def);
      if (def.quiz && def.quiz.length) renderQuiz(slot, def.quiz);
    }
  };
})();
