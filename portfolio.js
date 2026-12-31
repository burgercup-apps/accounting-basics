/* ملف الإنجاز — صفحة واحدة بتلخّص اللي خلصه: الدروس، نسبة كل مرحلة، درجات التمارين،
   مشروع الشركة، ونتايج الامتحانات. وفيه زرار نزّل PDF وزرار انسخ نص للـ LinkedIn. */
(function () {
  "use strict";

  var NAME = "عمار محمد";
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  function P() { return window.PLATFORM; }
  function esc(s) { return P() ? P().esc(s) : String(s == null ? "" : s); }
  function $(s, r) { return (r || document).querySelector(s); }

  function todayText() {
    var d = new Date();
    return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
  }

  /* ---------------- مشروع الشركة (الورشة) ---------------- */
  function workshopRows() {
    var out = [];
    [["delta", "WORKSHOP", "دلتا"], ["northbridge", "WORKSHOP_EN", "Northbridge"]].forEach(function (x) {
      var W = window[x[1]];
      if (!W || !W.tasks || !W.tasks.length) return;
      var entries = [];
      try { entries = JSON.parse(localStorage.getItem("ws.v1.entries." + x[0]) || "[]"); } catch (e) { entries = []; }
      var posted = entries.filter(function (e) { return e && e.posted; }).length;
      out.push({ id: x[0], label: x[2], total: W.tasks.length, done: entries.length, posted: posted });
    });
    return out;
  }

  function buildText(d) {
    var lines = [];
    lines.push("خلصت " + d.totals.lessons + " من " + d.totals.lessonsTotal + " درس في مسار «تأسيس محاسب شامل» — من المعادلة المحاسبية لحد القيود والترحيل.");
    d.stages.forEach(function (s) {
      if (s.done > 0) lines.push("- " + s.step + " · " + s.title + ": " + s.done + " من " + s.total + " درس");
    });
    lines.push("- التمارين المحلولة: " + d.totals.ex + " من " + d.totals.exTotal);
    if (d.exam && d.exam.best) lines.push("- أحسن نتيجة في امتحان: " + d.exam.best.pct + "% (" + d.exam.best.score + " من " + d.exam.best.total + ")");
    d.workshops.forEach(function (w) {
      if (w.done > 0) lines.push("- مشروع " + w.label + ": " + w.done + " من " + w.total + " مستند، و" + w.posted + " قيد مرحّل");
    });
    lines.push("");
    lines.push("المسار: منصة تأسيس محاسب شامل");
    lines.push("#محاسبة #محاسبة_ببساطة #تعلم");
    return lines.join("\n");
  }

  function text() {
    var pl = P(), totals = pl.totals(), exTotal = 0, exDone = 0;
    pl.available().forEach(function (l) {
      exTotal += (pl.ex[l.id] || []).length;
      exDone += pl.exSolvedIn(l.id);
    });
    return buildText({
      totals: { lessons: totals.lessons, lessonsTotal: totals.lessonsTotal, ex: exDone, exTotal: exTotal },
      stages: pl.site.parts.map(function (p) {
        var av = p.lessons.filter(function (l) { return !l.planned; });
        return { step: p.step, title: p.title, total: av.length, done: av.filter(function (l) { return pl.lessonDone(l.id); }).length };
      }),
      exam: window.EXAM ? window.EXAM.stats() : null,
      workshops: workshopRows()
    });
  }

  function render(root) {
    var pl = P();
    if (!pl) { root.innerHTML = '<div class="hero"><h1>الملف بيتحمّل…</h1></div>'; return; }
    var totals = pl.totals();
    /* التمارين على الدروس الجاهزة بس — التمارين بتاعة الدروس اللي لسه «قريب» مش محسوبة */
    var exTotal = 0, exDone = 0;
    pl.available().forEach(function (l) {
      exTotal += (pl.ex[l.id] || []).length;
      exDone += pl.exSolvedIn(l.id);
    });
    totals = { lessons: totals.lessons, lessonsTotal: totals.lessonsTotal, pct: totals.pct, ex: exDone, exTotal: exTotal };
    var stages = pl.site.parts.map(function (p) {
      var av = p.lessons.filter(function (l) { return !l.planned; });
      var done = av.filter(function (l) { return pl.lessonDone(l.id); }).length;
      return {
        id: p.id, step: p.step, title: p.title, total: av.length, done: done,
        pct: av.length ? Math.round((done / av.length) * 100) : 0,
        lessons: av.map(function (l) {
          return { id: l.id, num: l.num, title: l.title, done: pl.lessonDone(l.id), exN: (pl.ex[l.id] || []).length, exD: pl.exSolvedIn(l.id) };
        })
      };
    });
    var exam = window.EXAM ? window.EXAM.stats() : { count: 0, best: null, last: null, attempts: [] };
    var workshops = workshopRows();
    var data = { totals: totals, stages: stages, exam: exam, workshops: workshops };

    var html = '<div class="pf">' +
      '<div class="pf-head"><p class="kicker">ملف الإنجاز</p>' +
        '<h1>' + esc(NAME) + '</h1>' +
        '<p class="pf-sub">مسار تأسيس محاسب شامل · ' + todayText() + '</p></div>' +

      '<section class="pf-card"><div class="pf-kpis">' +
        '<div class="pf-kpi"><b><span class="ltr">' + totals.pct + '%</span></b><span>التقدم الكلي</span></div>' +
        '<div class="pf-kpi"><b>' + totals.lessons + '/' + totals.lessonsTotal + '</b><span>دروس مكتملة</span></div>' +
        '<div class="pf-kpi"><b>' + totals.ex + '/' + totals.exTotal + '</b><span>تمارين محلولة</span></div>' +
        '<div class="pf-kpi"><b>' + (exam.best ? '<span class="ltr">' + exam.best.pct + '%</span>' : "—") + '</b><span>أحسن امتحان</span></div>' +
      '</div></section>' +

      '<section class="pf-card"><h2>المراحل</h2>' +
        stages.filter(function (s) { return s.lessons.length; }).map(function (s) {
          return '<div class="pf-stage"><div class="pf-sh"><b>' + esc(s.step) + ' · ' + esc(s.title) + '</b>' +
            '<span>' + s.done + ' من ' + s.total + ' · <span class="ltr">' + s.pct + '%</span></span></div>' +
            '<span class="bar"><i style="width:' + s.pct + '%"></i></span>' +
            '<ul class="pf-lessons">' + s.lessons.map(function (l) {
              return '<li class="' + (l.done ? "ok" : "") + '"><span class="pf-ln">' + l.num + '</span>' +
                '<span class="pf-lt">' + esc(l.title) + '</span>' +
                '<span class="pf-lx">' + (l.exN ? l.exD + '/' + l.exN + ' تمرين' : "—") + '</span>' +
                '<span class="pf-lm">' + (l.done ? "✓" : "•") + '</span></li>';
            }).join("") + '</ul></div>';
        }).join("") +
        (stages.filter(function (s) { return !s.lessons.length; }).length
          ? '<p class="pf-empty pf-soon">' + stages.filter(function (s) { return !s.lessons.length; }).map(function (s) {
              return esc(s.step) + ' · ' + esc(s.title);
            }).join(" · ") + ' — لسه من غير دروس جاهزة.</p>' : "") +
      '</section>' +

      '<section class="pf-card"><h2>الامتحانات</h2>' +
        (exam.count ? '<p class="pf-line">عدد الامتحانات: <b>' + exam.count + '</b> · أحسن نتيجة: <b>' +
          (exam.best ? exam.best.score + " من " + exam.best.total + ' (<span class="ltr">' + exam.best.pct + "%</span>)" : "—") + '</b>' +
          (exam.last ? ' · آخر امتحان: <b><span class="ltr">' + exam.last.pct + '%</span></b>' : "") + '</p>' : '') +
        (exam.attempts && exam.attempts.length
          ? '<ul class="pf-att">' + exam.attempts.slice(-5).reverse().map(function (a) {
              var d = new Date(a.at);
              return '<li><span>' + d.getDate() + " " + MONTHS[d.getMonth()] + '</span><b class="ltr">' + a.score + "/" + a.total + '</b><span class="ltr">' + a.pct + '%</span></li>';
            }).join("") + '</ul>'
          : '<p class="pf-empty">لسه مفيش امتحانات. <a href="#/exam">امتحن نفسك</a>.</p>') +
      '</section>' +

      '<section class="pf-card"><h2>مشروع الشركة</h2>' +
        (workshops.length ? workshops.map(function (w) {
          var pct = w.total ? Math.round((w.done / w.total) * 100) : 0;
          return '<div class="pf-stage"><div class="pf-sh"><b>شركة ' + esc(w.label) + '</b>' +
            '<span>' + w.done + ' من ' + w.total + ' مستند</span></div>' +
            '<span class="bar"><i style="width:' + pct + '%"></i></span>' +
            '<p class="pf-line">قيود مرحّلة للأستاذ: <b>' + w.posted + '</b>' +
            (w.done ? ' · ' + (w.done >= w.total ? "الشهر كامل ✓" : "كمّل باقي المستندات") : ' · لسه ما بدأش') + '</p></div>';
        }).join("") : '<p class="pf-empty">الورشة لسه بتتحمّل.</p>') +
        '<p class="pf-line"><a href="#/workshop">افتح ورشة الشركة ←</a></p>' +
      '</section>' +

      '<div class="pf-acts">' +
        '<button class="btn primary wide" id="pf-pdf" type="button">نزّل PDF</button>' +
        '<p class="pf-hint">هيفتح نافذة الطباعة: اختار «حفظ كـ PDF».</p>' +
        '<button class="btn wide" id="pf-li" type="button">انسخ نص للـ LinkedIn</button>' +
        '<p class="pf-msg" id="pf-msg" role="status" aria-live="polite"></p>' +
      '</div>' +

      '<section class="pf-card pf-li-card"><h2>نص الـ LinkedIn</h2>' +
        '<textarea class="pf-li" id="pf-li-text" rows="9" readonly aria-label="نص جاهز للينكدإن">' + esc(buildText(data)) + '</textarea>' +
      '</section>' +
      '</div>';

    root.innerHTML = html;

    $("#pf-pdf", root).addEventListener("click", function () {
      window.print();
    });
    $("#pf-li", root).addEventListener("click", function () {
      var ta = $("#pf-li-text", root);
      var msg = $("#pf-msg", root);
      ta.focus(); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      if (navigator.clipboard) {
        navigator.clipboard.writeText(ta.value).then(function () {}, function () {});
        ok = true;
      }
      msg.className = "pf-msg ok";
      msg.textContent = ok ? "اتنسخ ✓ الصقه في LinkedIn" : "حدد النص وانسخه بإيدك.";
    });
  }

  window.PORTFOLIO = { render: render, text: text };
})();
