/* ابدأ من هنا — خطة ٦ أسابيع بتتبني من الدروس الجاهزة فعلاً (اللي ليها فيديو).
   كل يوم بيقولك تذاكر إيه بالظبط، و✓ بيتحفظ. الخطة بتتظبط لوحدها أول ما درس جديد يفتح. */
(function () {
  "use strict";

  var KEY = "tms.start.v1";
  var WEEKS = 6, DAYS = WEEKS * 7;

  function P() { return window.PLATFORM; }
  function esc(s) { return P() ? P().esc(s) : String(s == null ? "" : s); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var DAY_NAMES = ["الأحد", "الاتنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

  function dayKey(d) {
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function addDays(d, n) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n);
    return x;
  }
  function fmtDate(d) { return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); }

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object") s = {};
    if (!s.done || typeof s.done !== "object") s.done = {};
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  function startDate(st) {
    var today = new Date();
    if (!st.at) { st.at = dayKey(today); save(st); }
    var p = String(st.at).split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    if (isNaN(d.getTime())) { d = today; st.at = dayKey(today); save(st); }
    return d;
  }

  /* ---------------- الخطة ---------------- */
  function build() {
    var pl = P();
    var ready = pl ? pl.available() : [];
    var days = [];
    var twoDay = ready.length * 2 <= DAYS;
    ready.forEach(function (l) {
      if (twoDay) {
        days.push({ type: "lesson", lesson: l });
        days.push({ type: "practice", lesson: l });
      } else {
        days.push({ type: "lesson", lesson: l, all: true });
      }
    });
    var i = days.length;
    while (days.length < DAYS) {
      if ((days.length + 1) % 7 === 0 && window.EXAM && window.EXAM.bank().length >= 5) {
        days.push({ type: "exam" });
      } else if (ready.length) {
        days.push({ type: "review", lesson: ready[days.length % ready.length] });
      } else {
        days.push({ type: "free" });
      }
    }
    return days.slice(0, DAYS);
  }

  function keyOf(day, date) {
    if (day.type === "lesson") return "L:" + day.lesson.id;
    if (day.type === "practice") return "P:" + day.lesson.id;
    if (day.type === "review") return "R:" + dayKey(date);
    if (day.type === "exam") return "E:" + dayKey(date);
    return "F:" + dayKey(date);
  }

  function titleOf(day) {
    if (day.type === "lesson") return "الدرس " + day.lesson.num + " · " + day.lesson.title;
    if (day.type === "practice") return "تمارين الدرس " + day.lesson.num;
    if (day.type === "review") return "مراجعة الدرس " + day.lesson.num;
    if (day.type === "exam") return "امتحن نفسك";
    return "يوم راحة أو مراجعة حرة";
  }

  function subOf(day) {
    var pl = P();
    if (day.type === "lesson") {
      var n = (pl.ex[day.lesson.id] || []).length;
      return (day.all ? "محاضرة + ملخص + حل معايا + تمارين" : "محاضرة + ملخص + حل معايا") + (n ? " · " + n + " تمارين" : "");
    }
    if (day.type === "practice") {
      var m = (pl.ex[day.lesson.id] || []).length;
      return m ? m + " تمارين على الدرس " + day.lesson.num + " · والتصحيح فوري" : "مفيش تمارين على الدرس ده";
    }
    if (day.type === "review") return "راجع ملخص الدرس " + day.lesson.num + " وتمارينه";
    if (day.type === "exam") return "٢٠ سؤال عشوائي من اللي خلصته";
    return "مفيش درس جاهز لليوم ده لسه";
  }

  function linkOf(day) {
    if (day.type === "exam") return "#/exam";
    if (day.lesson) return "#/lesson/" + day.lesson.id;
    return "#/path";
  }

  function render(root) {
    var st = load();
    var sd = startDate(st);
    var days = build();
    var today = new Date();
    var todayIdx = Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()) - sd) / 86400000);
    if (todayIdx < 0) todayIdx = 0;
    if (todayIdx > DAYS - 1) todayIdx = DAYS - 1;

    var doneCount = 0;
    days.forEach(function (d, i) {
      if (st.done[keyOf(d, addDays(sd, i))]) doneCount++;
    });

    var td = days[todayIdx];
    var tdDate = addDays(sd, todayIdx);

    var html = '<div class="hero" style="padding-bottom:4px"><p class="kicker">ابدأ من هنا</p>' +
      '<h1>خطة ٦ أسابيع</h1>' +
      '<p class="lede">كل يوم بيقولك تذاكر إيه بالظبط من الدروس اللي جاهزة فعلاً. علّم ✓ على اليوم اللي خلصته، والخطة بتتظبط لوحدها أول ما درس جديد يفتح.</p>' +
      '<div class="pl-sum"><span class="bar"><i style="width:' + Math.round((doneCount / DAYS) * 100) + '%"></i></span>' +
      '<b>' + doneCount + ' من ' + DAYS + ' يوم</b></div></div>';

    html += '<section class="pl-today">' +
      '<p class="pl-tag">النهاردة · ' + DAY_NAMES[tdDate.getDay()] + ' ' + fmtDate(tdDate) + '</p>' +
      '<h2>' + esc(titleOf(td)) + '</h2>' +
      '<p class="pl-sub">' + esc(subOf(td)) + '</p>' +
      '<a class="btn primary wide" href="' + linkOf(td) + '">ابدأ درس النهاردة</a></section>';

    html += '<div class="pl-weeks">';
    for (var w = 0; w < WEEKS; w++) {
      html += '<section class="pl-week"><div class="pl-wh"><b>الأسبوع ' + (w + 1) + '</b>' +
        '<span>' + fmtDate(addDays(sd, w * 7)) + ' – ' + fmtDate(addDays(sd, w * 7 + 6)) + '</span></div><ul class="pl-days">';
      for (var i = w * 7; i < w * 7 + 7; i++) {
        var d = days[i], date = addDays(sd, i), k = keyOf(d, date);
        var done = !!st.done[k];
        html += '<li class="pl-day' + (done ? " ok" : "") + (i === todayIdx ? " now" : "") + '">' +
          '<button class="pl-check" type="button" data-k="' + esc(k) + '" aria-pressed="' + (done ? "true" : "false") +
            '" aria-label="علّم اليوم ' + (i + 1) + ' خلص">' + (done ? "✓" : "") + '</button>' +
          '<a class="pl-body" href="' + linkOf(d) + '">' +
            '<span class="pl-d">اليوم ' + (i + 1) + ' · ' + DAY_NAMES[date.getDay()] + ' ' + date.getDate() + ' ' + MONTHS[date.getMonth()] +
              (i === todayIdx ? ' <em>النهاردة</em>' : "") + '</span>' +
            '<span class="pl-t">' + esc(titleOf(d)) + '</span>' +
            '<span class="pl-s">' + esc(subOf(d)) + '</span></a></li>';
      }
      html += '</ul></section>';
    }
    html += '</div>';

    root.innerHTML = html;

    $$(".pl-check", root).forEach(function (b) {
      b.addEventListener("click", function (ev) {
        ev.preventDefault();
        var s2 = load(), k = b.getAttribute("data-k");
        if (s2.done[k]) delete s2.done[k]; else s2.done[k] = Date.now();
        save(s2);
        render(root);
      });
    });

    var nowEl = $(".pl-day.now", root);
    if (nowEl && todayIdx >= 7 && window.requestAnimationFrame) {
      requestAnimationFrame(function () {
        try { nowEl.scrollIntoView({ block: "center" }); } catch (e) {}
      });
    }
  }

  window.STARTHERE = { render: render, plan: build };
})();
