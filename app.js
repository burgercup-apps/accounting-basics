/* تطبيق المنصة · توجيه بسيط بالهاش، بدون أي مكتبات خارجية. */
(function () {
  "use strict";

  var SITE = window.SITE || { parts: [] };
  var EX = window.EXERCISES || {};
  var GL = (window.GLOSSARY || []).slice().sort(function (a, b) {
    return a.t.toLowerCase() < b.t.toLowerCase() ? -1 : 1;
  });

  var LESSONS = [];
  SITE.parts.forEach(function (p) {
    p.lessons.forEach(function (l, i) {
      LESSONS.push(Object.assign({}, l, { partId: p.id, partTitle: p.title, indexInPart: i }));
    });
  });

  var available = LESSONS.filter(function (l) { return !l.planned; });
  var PROGRESS_KEY = "tms.progress.v1";

  function readProgress() {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "[]"); } catch (e) { return []; }
  }
  function markDone(id) {
    var p = readProgress();
    if (p.indexOf(id) === -1) { p.push(id); }
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch (e) {}
  }
  function isDone(id) { return readProgress().indexOf(id) !== -1; }

  function fmt(sec) {
    if (!sec) return "";
    var m = Math.floor(sec / 60), s = Math.round(sec % 60);
    return m + ":" + (s < 10 ? "0" + s : s);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function el(html) {
    var d = document.createElement("div");
    d.innerHTML = html.trim();
    return d.firstElementChild;
  }
  function $(sel, root) { return (root || document).querySelector(sel); }

  var main = $("#main");

  /* ---------- Home ---------- */
  function nextLesson() {
    for (var i = 0; i < available.length; i++) {
      if (!isDone(available[i].id)) return available[i];
    }
    return available[0];
  }

  function lessonCard(l) {
    if (l.planned) {
      return '<li><div class="lesson-card planned">' +
        '<span class="num" aria-hidden="true">•</span>' +
        '<span class="info"><span class="l-title">' + esc(l.title) + '</span>' +
        '<span class="l-sub">' + esc(l.desc || "") + '</span></span>' +
        '<span class="state">خطة درس</span></div></li>';
    }
    var done = isDone(l.id);
    return '<li><a class="lesson-card' + (done ? " done" : "") + '" href="#/lesson/' + l.id + '">' +
      '<span class="num" aria-hidden="true">' + (done ? "✓" : l.num) + '</span>' +
      '<span class="info"><span class="l-title">' + esc(l.title) + '</span>' +
      '<span class="l-sub">' + esc(l.en) + '</span></span>' +
      '<span class="dur">' + fmt(l.duration) + '</span></a></li>';
  }

  function renderHome() {
    var nl = nextLesson();
    var doneCount = available.filter(function (l) { return isDone(l.id); }).length;
    var totalEx = Object.keys(EX).reduce(function (n, k) { return n + EX[k].length; }, 0);

    var pathHtml = SITE.parts.map(function (p, i) {
      var av = p.lessons.filter(function (l) { return !l.planned; }).length;
      var here = nl && nl.partId === p.id;
      return '<li class="' + (here ? "here" : "") + '">' +
        (here ? '<span class="here-tag">أنت هنا</span>' : "") +
        '<span class="step">' + esc(p.step) + '</span>' +
        '<span class="p-title">' + esc(p.title) + '</span>' +
        '<span class="p-desc">' + esc(p.desc) + '</span>' +
        '<span class="p-count">' + p.lessons.length + ' دروس · ' + (av ? av + " بفيديو" : "خطة دروس") + '</span></li>';
    }).join("");

    var partsHtml = SITE.parts.map(function (p) {
      return '<section class="part" id="part-' + p.id + '">' +
        '<div class="part-head"><h2>' + esc(p.step) + ' · ' + esc(p.title) + '</h2>' +
        '<span class="badge">' + p.lessons.length + ' دروس</span></div>' +
        '<p class="part-desc">' + esc(p.desc) + '</p>' +
        '<ul class="lesson-list">' + p.lessons.map(lessonCard).join("") + '</ul>' +
        '</section>';
    }).join("");

    main.innerHTML =
      '<section class="hero">' +
        '<p class="kicker">مسار كامل · عربي · مجاني</p>' +
        '<h1>' + esc(SITE.title) + ' · <span>' + esc(SITE.tagline) + '</span></h1>' +
        '<p class="lede">' + esc(SITE.intro) + '</p>' +
        '<ul class="stats">' +
          '<li><b>' + available.length + '</b> حلقة فيديو</li>' +
          '<li><b>' + SITE.parts.length + '</b> أجزاء</li>' +
          '<li><b>' + totalEx + '</b> تمرين محلول</li>' +
          '<li><b>' + GL.length + '</b> مصطلح</li>' +
        '</ul>' +
        (nl ? '<a class="continue" href="#/lesson/' + nl.id + '">' +
          '<span class="play" aria-hidden="true">▶</span>' +
          '<span class="txt"><small>' + (doneCount ? "كمّل من حيث وقفت" : "ابدأ من هنا") + '</small>' +
          '<strong>' + esc(nl.title) + '</strong></span>' +
          '<span class="go">' + fmt(nl.duration) + '</span></a>' : "") +
      '</section>' +
      '<div class="section-head"><h2>المسار</h2><span class="hint">' + doneCount + ' من ' + available.length + ' مكتمل</span></div>' +
      '<ol class="path">' + pathHtml + '</ol>' +
      partsHtml;
  }

  /* ---------- Lesson ---------- */
  function renderLesson(id) {
    var l = LESSONS.filter(function (x) { return x.id === id && !x.planned; })[0];
    if (!l) { renderNotFound(); return; }
    var part = SITE.parts.filter(function (p) { return p.id === l.partId; })[0];
    var avail = part.lessons.filter(function (x) { return !x.planned; });
    var idx = avail.map(function (x) { return x.id; }).indexOf(l.id);
    var prev = idx > 0 ? avail[idx - 1] : null;
    var next = idx > -1 && idx < avail.length - 1 ? avail[idx + 1] : null;

    var ex = EX[l.id] || [];
    var exHtml = ex.map(function (e, i) {
      var steps = e.steps.map(function (s) { return "<li>" + s + "</li>"; }).join("");
      return '<div class="ex-item">' +
        '<div class="ex-q"><span class="n">' + (i + 1) + '.</span><span>' + e.q + '</span></div>' +
        '<button class="ex-toggle" type="button" aria-expanded="false">شوف الحل<span aria-hidden="true">＋</span></button>' +
        '<div class="ex-sol"><ol>' + steps + '</ol>' +
        (e.final ? '<p class="ex-final"><b>النتيجة:</b> ' + e.final + '</p>' : "") + '</div></div>';
    }).join("");

    main.innerHTML =
      '<article class="lesson">' +
        '<a class="back" href="#/">→ رجوع للمسار</a>' +
        '<p class="lesson-tag">' + esc(part.step) + ' · ' + esc(part.title) + ' · الحلقة ' + l.num + '</p>' +
        '<h1>' + esc(l.title) + '</h1>' +
        '<p class="en">' + esc(l.en) + ' · ' + fmt(l.duration) + '</p>' +
        '<div class="player"><video id="player" controls playsinline preload="metadata" poster="' + esc(l.poster || "") + '" src="' + esc(l.video) + '"></video></div>' +
        '<div class="lesson-body">' +
          '<h2>ملخص الحلقة</h2><p>' + esc(l.summary) + '</p>' +
          '<h2>أهم النقاط</h2><ul class="points">' + l.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + '</ul>' +
          (ex.length ? '<h2>تمارين (' + ex.length + ')</h2><p class="muted">حاول تحل الأول، وبعدين افتح الحل خطوة بخطوة.</p><div class="ex">' + exHtml + '</div>' : "") +
        '</div>' +
        (next ? '<a class="next" href="#/lesson/' + next.id + '"><span><small>الحلقة اللي بعدها</small><strong>' + esc(next.title) + '</strong></span><span class="arrow" aria-hidden="true">←</span></a>' : "") +
        (prev ? '<p class="muted" style="margin:6px 0 24px"><a href="#/lesson/' + prev.id + '">→ الحلقة السابقة: ' + esc(prev.title) + '</a></p>' : '<p class="muted" style="margin:6px 0 24px">دي آخر حلقة متاحة دلوقتي.</p>') +
      '</article>';

    var v = $("#player");
    if (v) {
      v.addEventListener("ended", function () { markDone(l.id); });
      v.addEventListener("timeupdate", function () {
        if (v.duration && v.currentTime > v.duration - 3) markDone(l.id);
      });
    }
    main.querySelectorAll(".ex-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sol = btn.nextElementSibling;
        var open = sol.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.firstChild.textContent = open ? "اقفل الحل" : "شوف الحل";
      });
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Exercises page ---------- */
  function renderExercises() {
    var html = '<div class="hero" style="padding-bottom:0"><p class="kicker">تمارين عملية</p>' +
      '<h1>تمارين وحلول</h1>' +
      '<p class="lede">تمارين على كل جزء. الحل مخفي لحد ما تحاول، وبعدها افتحه خطوة بخطوة.</p></div>';

    SITE.parts.forEach(function (p) {
      var blocks = p.lessons.map(function (l) {
        var ex = EX[l.id] || [];
        if (!ex.length) return "";
        var items = ex.map(function (e, i) {
          return '<div class="ex-item">' +
            '<div class="ex-q"><span class="n">' + (i + 1) + '.</span><span>' + e.q + '</span></div>' +
            '<button class="ex-toggle" type="button" aria-expanded="false">شوف الحل<span aria-hidden="true">＋</span></button>' +
            '<div class="ex-sol"><ol>' + e.steps.map(function (s) { return "<li>" + s + "</li>"; }).join("") + '</ol>' +
            (e.final ? '<p class="ex-final"><b>النتيجة:</b> ' + e.final + '</p>' : "") + '</div></div>';
        }).join("");
        var title = l.planned ? esc(l.title) + ' <span class="muted">(خطة درس)</span>'
          : '<a href="#/lesson/' + l.id + '">' + esc(l.title) + '</a>';
        return '<div class="part" style="border-top:0;padding-top:6px"><div class="part-head"><h2 style="font-size:15.5px">' + title + '</h2>' +
          '<span class="badge">' + ex.length + ' تمارين</span></div><div class="ex">' + items + '</div></div>';
      }).join("");
      if (blocks) {
        html += '<section class="part" id="ex-' + p.id + '"><div class="part-head"><h2>' + esc(p.step) + ' · ' + esc(p.title) + '</h2></div>' + blocks + '</section>';
      }
    });

    html += '<p class="plan-note">التمارين على الأجزاء اللي لسه من غير فيديو (إكسل وأودو) مكتوبة كخطوات عملية على النظام، وبتتوسع مع إنتاج دروس الجزء.</p>';
    main.innerHTML = html;
    main.querySelectorAll(".ex-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sol = btn.nextElementSibling;
        var open = sol.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.firstChild.textContent = open ? "اقفل الحل" : "شوف الحل";
      });
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Glossary ---------- */
  var glState = { q: "", letter: "" };

  function renderGlossary() {
    main.innerHTML = '<div class="hero" style="padding-bottom:0"><p class="kicker">مصطلحات</p>' +
      '<h1>قاموس المصطلحات المحاسبية</h1>' +
      '<p class="lede">' + GL.length + ' مصطلح إنجليزي بمعناه العربي ومثال سطر، ومربوط بالحلقة اللي بيظهر فيها.</p></div>' +
      '<div class="tools-bar">' +
        '<input class="search" id="gl-search" type="search" placeholder="ابحث بالمصطلح أو المعنى العربي…" aria-label="بحث في المصطلحات">' +
        '<div class="letters" id="gl-letters" role="group" aria-label="فلتر بالحرف"></div>' +
      '</div>' +
      '<div class="gl-list" id="gl-list"></div>';

    var letters = {};
    GL.forEach(function (g) { letters[g.t[0].toUpperCase()] = true; });
    var lettersHtml = '<button type="button" data-letter="" aria-pressed="true">الكل</button>' +
      Object.keys(letters).sort().map(function (ch) {
        return '<button type="button" data-letter="' + ch + '" aria-pressed="false">' + ch + '</button>';
      }).join("");
    $("#gl-letters").innerHTML = lettersHtml;

    function paint() {
      var q = glState.q.trim().toLowerCase();
      var out = GL.filter(function (g) {
        if (glState.letter && g.t[0].toUpperCase() !== glState.letter) return false;
        if (!q) return true;
        return (g.t + " " + g.ar + " " + g.ex).toLowerCase().indexOf(q) !== -1;
      });
      var html = out.map(function (g) {
        var lesson = LESSONS.filter(function (l) { return l.id === g.ref; })[0];
        var ref = lesson
          ? (lesson.planned ? esc(lesson.title) + ' · خطة درس' : '<a href="#/lesson/' + lesson.id + '">' + esc(lesson.title) + '</a>')
          : "";
        return '<div class="gl"><div class="term"><b>' + esc(g.t) + '</b><span>' + esc(g.ar) + '</span></div>' +
          '<div class="mean">' + esc(g.ex) + '</div>' +
          (ref ? '<span class="src">' + ref + '</span>' : "") + '</div>';
      }).join("");
      $("#gl-list").innerHTML = html || '<p class="empty">مفيش مصطلح مطابق. جرّب كلمة تانية.</p>';
    }

    $("#gl-search").addEventListener("input", function (e) {
      glState.q = e.target.value; paint();
    });
    $("#gl-letters").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-letter]");
      if (!b) return;
      glState.letter = b.getAttribute("data-letter");
      Array.prototype.forEach.call($("#gl-letters").children, function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      paint();
    });
    paint();
    window.scrollTo(0, 0);
  }

  function renderNotFound() {
    main.innerHTML = '<div class="hero"><h1>الصفحة مش موجودة</h1><p class="lede">الرابط غلط أو الدرس اتشال.</p>' +
      '<p><a class="continue" style="display:inline-flex" href="#/"><span class="txt"><strong>رجوع للمسار</strong></span></a></p></div>';
  }

  /* ---------- Router ---------- */
  function setNav(name) {
    document.querySelectorAll(".site-nav a").forEach(function (a) {
      if (a.getAttribute("data-nav") === name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function route() {
    var h = location.hash.replace(/^#\/?/, "");
    var parts = h.split("/");
    if (!h) { renderHome(); setNav("home"); }
    else if (parts[0] === "lesson" && parts[1]) { renderLesson(parts[1]); setNav("home"); }
    else if (parts[0] === "exercises") { renderExercises(); setNav("exercises"); }
    else if (parts[0] === "glossary") { renderGlossary(); setNav("glossary"); }
    else { renderNotFound(); setNav(""); }
  }

  window.addEventListener("hashchange", route);
  route();
})();
