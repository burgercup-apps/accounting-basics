/* امتحن نفسك — بنك أسئلة بيتبني آليًا من تمارين الدروس الجاهزة.
   كل تمرين ليه إجابة صح بيبقى سؤال: اختيار من متعدد (أرقام بتتولد من التمرين)
   أو إجابة قصيرة بتتصحح بالكلمات والأرقام الأساسية. النتيجة بتتسجل في تقدمك. */
(function () {
  "use strict";

  var KEY = "tms.exam.v1";
  var PER_EXAM = 20;
  var SECONDS = 20 * 60;
  var TEXT_TARGET = 6;

  function P() { return window.PLATFORM; }
  function esc(s) { return P() ? P().esc(s) : String(s == null ? "" : s); }
  function $(s, r) { return (r || document).querySelector(s); }

  /* ---------------- أدوات ---------------- */
  function stripTags(s) {
    return String(s == null ? "" : s).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }
  function fmtNum(n) {
    var v = Number(n);
    if (!isFinite(v)) return "";
    return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }
  function numList(s) {
    var t = String(s || "")
      .replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); })
      .replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); })
      .replace(/٫/g, ".")
      .replace(/[٬,\u066C\s]/g, "");
    return (t.match(/\d+(?:\.\d+)?/g) || [])
      .map(function (x) { return Number(x); })
      .filter(function (n) { return isFinite(n); });
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function normTxt(s) {
    s = String(s == null ? "" : s);
    s = s.replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); });
    s = s.replace(/[\u064B-\u0652]/g, "").replace(/[«»"'`]/g, "");
    s = s.replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
    s = s.replace(/[−–—]/g, "-");
    s = s.replace(/[^\u0621-\u064A0-9a-zA-Z]/g, " ");
    return s.replace(/\s+/g, " ").trim().toLowerCase();
  }
  function wordsOf(s) {
    return normTxt(s).split(" ").filter(function (w) { return w.length > 2; });
  }

  /* ---------------- بنك الأسئلة ---------------- */
  function numericFinal(f) {
    var s = stripTags(f);
    var nums = s.match(/\d[\d,]*(?:\.\d+)?/g) || [];
    if (nums.length !== 1) return null;
    var rest = s.replace(/\d[\d,]*(?:\.\d+)?/g, "").replace(/[^\u0621-\u064A]/g, "").trim();
    if (rest.length > 3) return null;
    var v = Number(nums[0].replace(/,/g, ""));
    return isFinite(v) ? v : null;
  }

  function bank() {
    var out = [], seen = {};
    var pl = P();
    if (!pl) return out;
    pl.available().forEach(function (l) {
      var list = pl.ex[l.id] || [];
      list.forEach(function (e, i) {
        var exKey = l.id + "#" + i;
        var q = stripTags(e.q);
        var steps = (e.steps || []).map(stripTags);
        var base = {
          lid: l.id, exKey: exKey, lessonNum: l.num, lessonTitle: l.title,
          part: l.partTitle, partId: l.partId, steps: steps, doc: e.doc || ""
        };
        function add(o) {
          o.q = String(o.q || "").trim();
          if (!o.q) return;
          var k = normTxt(o.q);
          if (seen[k]) return;
          if (o.kind === "num" && !isFinite(Number(o.ans))) return;
          seen[k] = 1;
          o.id = exKey + (o.wstep != null ? ":" + o.wstep : "");
          out.push(o);
        }
        function obj(extra) {
          var o = {};
          for (var k in base) o[k] = base[k];
          for (var j in extra) o[j] = extra[j];
          return o;
        }

        if (e.t) {
          var t = e.t;
          if (t.k === "calc") {
            add(obj({ kind: "num", q: q, label: t.label || "الإجابة", ans: t.ans, unit: t.unit || "" }));
          } else if (t.k === "pick") {
            add(obj({ kind: "mc", q: q, opts: (t.opts || []).map(stripTags), ansIdx: Number(t.ans) }));
          } else if ((t.k === "match" || t.k === "extract") && (t.fields || []).length === 1) {
            add(obj({ kind: "num", q: q, label: t.fields[0].n, ans: t.fields[0].ans, unit: t.fields[0].unit || "" }));
          }
          return; /* classify و post فيهم كذا خانة — مش سؤال واحد */
        }

        var wk = (e.wk && e.wk.steps) || null;
        var nf = numericFinal(e.final);
        if (nf != null) {
          add(obj({ kind: "num", q: q, label: "الإجابة", ans: nf, unit: "" }));
        }
        if (wk && wk.length) {
          wk.forEach(function (s, j) {
            if (!isFinite(Number(s.a))) return;
            add(obj({ kind: "num", q: stripTags(s.q), label: "الإجابة", ans: s.a, unit: s.unit || "", wstep: j }));
          });
        }
        if (e.final && nf == null) {
          add(obj({ kind: "text", q: q, ans: stripTags(e.final), final: stripTags(e.final) }));
        }
      });
    });
    return out;
  }

  /* اختيارات رقمية: الإجابة الصح + ٣ أرقام قريبة منها شكلها معقول */
  function numOptions(item) {
    var ans = Number(item.ans), out = [], seen = {};
    function add(v) {
      v = Math.round(Number(v) * 100) / 100;
      if (!isFinite(v) || v <= 0) return;
      if (Math.abs(v - ans) < 0.011) return;
      if (seen[String(v)]) return;
      seen[String(v)] = 1;
      out.push(v);
    }
    var ctx = numList(item.q).concat(item.steps ? numList(item.steps.join(" ")) : []);
    ctx.forEach(function (n) { if (out.length < 2) add(n); });
    [ans * 2, ans / 2, ans + 1000, ans - 1000, ans * 10, ans / 10, ans * 1.1, ans * 0.9, ans + 500, ans - 500]
      .forEach(function (v) { if (out.length < 3) add(v); });
    if (out.length < 3) { add(ans + 100); add(ans + 10); add(ans * 3); }
    var opts = [ans].concat(out.slice(0, 3));
    var correctText = fmtNum(ans) + (item.unit ? " " + item.unit : "");
    var objs = opts.map(function (v, i) {
      return { t: fmtNum(v) + (item.unit ? " " + item.unit : ""), ok: i === 0 };
    });
    shuffle(objs);
    return { opts: objs, correctText: correctText };
  }

  /* ---------------- اختيار أسئلة الامتحان ---------------- */
  function stageList() {
    var pl = P();
    if (!pl) return [];
    return pl.site.parts.map(function (p) {
      var ready = p.lessons.filter(function (l) { return !l.planned; }).length;
      return { id: p.id, step: p.step, title: p.title, ready: ready };
    });
  }

  var REVIEW_N = 10;
  function doneIds() {
    var pl = P();
    if (!pl || !pl.available) return [];
    return pl.available().filter(function (l) { return pl.lessonDone(l.id); }).map(function (l) { return l.id; });
  }

  /* المراجعة: ١٠ أسئلة من الدروس اللي خلّصها بس */
  function selectReview() {
    var done = doneIds();
    if (!done.length) return [];
    var pool = bank().filter(function (b) { return done.indexOf(b.lid) !== -1; });
    var seen = {}, out = [];
    shuffle(pool).forEach(function (b) {
      if (out.length >= REVIEW_N) return;
      if (seen[b.id]) return;
      seen[b.id] = 1;
      out.push(b);
    });
    return shuffle(out);
  }

  function select(stage) {
    var all = bank().filter(function (b) { return stage === "all" || b.partId === stage; });
    var texts = shuffle(all.filter(function (b) { return b.kind === "text"; }));
    var autos = shuffle(all.filter(function (b) { return b.kind !== "text"; }));
    var picked = [], taken = {}, perEx = {}, perLesson = {}, CAP = 8;
    function take(b) {
      if (picked.length >= PER_EXAM) return false;
      if (taken[b.id]) return false;
      if ((perEx[b.exKey] || 0) >= 3) return false;
      if ((perLesson[b.lid] || 0) >= CAP) return false;
      taken[b.id] = 1;
      perEx[b.exKey] = (perEx[b.exKey] || 0) + 1;
      perLesson[b.lid] = (perLesson[b.lid] || 0) + 1;
      picked.push(b);
      return true;
    }
    /* تنويع: جزء كتابة + جزء اختيار، ولو مصدر واحد قليل نكمّل من التاني */
    var wantText = Math.min(TEXT_TARGET, texts.length);
    texts.forEach(function (b) { if (picked.length < wantText) take(b); });
    autos.forEach(take);
    texts.forEach(function (b) { if (picked.length < PER_EXAM) take(b); });
    return shuffle(picked);
  }

  /* ---------------- النتيجة المحفوظة ---------------- */
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object") s = {};
    if (!Array.isArray(s.attempts)) s.attempts = [];
    return s;
  }
  function saveStore(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  /* ---- استئناف الامتحان بعد قفل التاب ---- */
  var RUNKEY = "tms.exam.run.v1";
  function saveRun() {
    if (!run) return;
    try {
      localStorage.setItem(RUNKEY, JSON.stringify({
        at: Date.now(), endAt: run.endAt, stage: run.stage, review: !!run.review,
        items: run.items, answers: run.answers
      }));
    } catch (e) { }
  }
  function loadRun() {
    var r = null;
    try { r = JSON.parse(localStorage.getItem(RUNKEY) || "null"); } catch (e) { r = null; }
    if (!r || !Array.isArray(r.items) || !r.items.length) return null;
    if (!r.endAt || r.endAt <= Date.now()) { clearRun(); return null; }
    return r;
  }
  function clearRun() { try { localStorage.removeItem(RUNKEY); } catch (e) { } }

  function stats() {
    var s = load(), best = null, last = s.attempts[s.attempts.length - 1] || null;
    s.attempts.forEach(function (a) {
      if (!best || a.pct > best.pct || (a.pct === best.pct && a.score > best.score)) best = a;
    });
    var sum = 0;
    s.attempts.forEach(function (a) { sum += a.pct; });
    return {
      count: s.attempts.length, best: best, last: last,
      avg: s.attempts.length ? Math.round(sum / s.attempts.length) : 0,
      attempts: s.attempts
    };
  }

  function record(att) {
    var s = load();
    s.attempts.push(att);
    if (s.attempts.length > 30) s.attempts = s.attempts.slice(-30);
    saveStore(s);
  }

  /* ---------------- الصفحة ---------------- */
  var run = null; /* {items, answers, startedAt, left, timer, stage} */

  function stopTimer() {
    if (run && run.timer) { clearInterval(run.timer); run.timer = null; }
  }
  window.addEventListener("hashchange", stopTimer);

  function resultLine() {
    var st = stats();
    if (!st.count) return '<p class="muted">لسه مفيش امتحان. أول امتحان بيبدأ من هنا.</p>';
    var out = '<div class="x-stat">' +
      '<div><b>' + (st.best ? st.best.score + "/" + st.best.total : "—") + '</b><span>أحسن نتيجة</span></div>' +
      '<div><b>' + (st.last ? st.last.pct + "%" : "—") + '</b><span>آخر امتحان</span></div>' +
      '<div><b>' + st.count + '</b><span>عدد الامتحانات</span></div></div>';
    if (st.last && st.last.timeUp) {
      out += '<p class="x-note x-timeup">الوقت خلص في آخر امتحان والتسليم حصل لوحده — الأسئلة اللي ما لحقتش تحلها اتسجلت من غير إجابة. خد وقتك في اللي جاي، الوقت ' + Math.round(SECONDS / 60) + ' دقيقة.</p>';
    }
    return out;
  }

  function reviewCard(done) {
    var pool = done.length ? bank().filter(function (b) { return done.indexOf(b.lid) !== -1; }) : [];
    var n = Math.min(REVIEW_N, pool.length);
    var note = !done.length
      ? "لسه مخلصتش أي درس. خلّص درس الأول (حل معايا + التمارين) والمراجعة هتشتغل."
      : (done.length < REVIEW_N
          ? 'عندك ' + done.length + ' ' + (done.length === 1 ? 'درس' : 'دروس') + ' جاهزة للمراجعة.'
          : 'من ' + done.length + ' درس خلصتهم — ١٠ أسئلة عشوائية منهم.');
    return '<section class="x-card x-review"><h2 class="x-h">راجع نفسك</h2>' +
      '<p class="x-note">' + note + ' المراجعة مش بتتسجل في «نتايجك».</p>' +
      '<button class="btn ghost wide" id="x-review" type="button"' + (pool.length ? '' : ' disabled') + '>' +
        (pool.length ? 'راجع نفسك (' + n + ' سؤال)' : 'راجع نفسك — مش متاح لسه') + '</button></section>';
  }

  /* معاينة مجانية: سؤالين من بنك المرحلة الأولى من غير امتحان */
  function previewCard() {
    var mc = bank().filter(function (b) { return b.kind === "mc" && (b.opts || []).length >= 2; }).slice(0, 2);
    if (!mc.length) return "";
    return '<section class="x-card x-prev"><h2 class="x-h">معاينة مجانية</h2>' +
      '<p class="x-note">سؤالين من بنك أسئلة المرحلة الأولى، من غير ما تبدأ امتحان ومن غير تسجيل.</p>' +
      mc.map(function (b, i) {
        return '<div class="xp-q" data-ans="' + b.ansIdx + '"><p class="xp-qq">' + (i + 1) + '. ' + esc(b.q) + '</p>' +
          '<div class="xp-opts">' + b.opts.map(function (o, j) {
            return '<button class="xp-o" type="button" data-i="' + j + '">' + esc(o) + '</button>';
          }).join("") + '</div><p class="xp-fb" hidden></p></div>';
      }).join("") + '</section>';
  }

  function wirePreview(root) {
    Array.prototype.forEach.call(root.querySelectorAll(".xp-o"), function (b) {
      b.addEventListener("click", function () {
        var wrap = b.closest(".xp-q");
        if (!wrap || wrap.getAttribute("data-done")) return;
        wrap.setAttribute("data-done", "1");
        var ans = Number(wrap.getAttribute("data-ans"));
        var idx = Number(b.getAttribute("data-i"));
        var opts = wrap.querySelectorAll(".xp-o");
        Array.prototype.forEach.call(opts, function (o, j) {
          if (j === ans) o.classList.add("ok");
          else if (j === idx) o.classList.add("bad");
          o.disabled = true;
        });
        var fb = wrap.querySelector(".xp-fb");
        fb.hidden = false;
        fb.textContent = (idx === ans ? "صح. " : "مش صح. ") + "الإجابة الصح: " + opts[ans].textContent;
      });
    });
  }

  function renderIntro(root, stage) {
    stage = stage || "all";
    var stages = stageList();
    var allReady = stages.reduce(function (n, s) { return n + s.ready; }, 0);
    var bankSize = bank().length;
    var poolSize = bank().filter(function (b) { return stage === "all" || b.partId === stage; }).length;

    var chips = '<button class="x-chip' + (stage === "all" ? " on" : "") + '" type="button" data-stage="all"><span class="x-lbl">كل حاجة</span>' +
      '<span class="x-cnt">' + bankSize + ' سؤال</span></button>' + stages.map(function (s) {
        var n = bank().filter(function (b) { return b.partId === s.id; }).length;
        return '<button class="x-chip' + (stage === s.id ? " on" : "") + '" type="button" data-stage="' + s.id + '"' +
          (s.ready ? "" : " disabled") + '><span class="x-lbl">' + esc(s.step) + ' · ' + esc(s.title) + '</span>' +
          '<span class="x-cnt">' + (s.ready ? n + ' سؤال' : "قريب") + '</span></button>';
      }).join("");

    root.innerHTML =
      '<div class="hero" style="padding-bottom:6px"><p class="kicker">امتحن نفسك</p>' +
        '<h1>امتحان زي الامتحان</h1>' +
        '<p class="lede">' + PER_EXAM + ' سؤال من بنك أسئلة المرحلة اللي تختارها، بمؤقت، وبعد التسليم بتشوف درجتك وسؤال سؤال: غلطت في إيه وإيه الصح.</p></div>' +
      '<section class="x-card"><h2 class="x-h">اختار المرحلة</h2><div class="x-chips">' + chips + '</div>' +
        '<p class="x-note">' + (poolSize >= PER_EXAM
          ? PER_EXAM + ' سؤال من بنك أسئلة ' + (stage === "all" ? 'المرحلة الأولى' : 'المرحلة دي') + ' (' + poolSize + ' سؤال متاح حاليًا)، عشوائي وبدون تكرار.'
          : 'المرحلة دي فيها ' + poolSize + ' سؤال متاح حاليًا، فالامتحان هيبقى ' + poolSize + ' سؤال. الباقي بيتفتح مع الدروس.') +
        ' · الوقت ' + Math.round(SECONDS / 60) + ' دقيقة.</p>' +
        (stages.some(function (s) { return !s.ready; }) ? '<p class="x-note">المراحل من التانية للخامسة بتفتح لما دروسها تنزل.</p>' : '') +
        '<button class="btn primary wide" id="x-go" type="button"' + (poolSize ? "" : " disabled") + '>ابدأ الامتحان</button>' +
      '</section>' +
      previewCard() +
      reviewCard(doneIds()) +
      '<section class="x-card"><h2 class="x-h">نتايجك</h2>' + resultLine() + '</section>';

    wirePreview(root);
    Array.prototype.forEach.call(root.querySelectorAll(".x-chip"), function (b) {
      b.addEventListener("click", function () {
        if (b.disabled) return;
        renderIntro(root, b.getAttribute("data-stage"));
      });
    });
    var go = $("#x-go", root);
    if (go) go.addEventListener("click", function () { start(root, stage); });
    var rv = $("#x-review", root);
    if (rv) rv.addEventListener("click", function () { if (!rv.disabled) start(root, "review", "review"); });
  }

  function start(root, stage, mode) {
    var review = mode === "review";
    var items = review ? selectReview() : select(stage);
    if (!items.length) return;
    var prepared = items.map(function (b) {
      var q = {
        id: b.id, kind: b.kind, q: b.q, lid: b.lid, lessonNum: b.lessonNum,
        lessonTitle: b.lessonTitle, part: b.part, steps: b.steps || [], ans: b.ans
      };
      if (b.kind === "mc") {
        q.opts = b.opts.map(function (o, i) { return { t: o, ok: i === b.ansIdx }; });
        q.correctText = b.opts[b.ansIdx];
      } else if (b.kind === "num") {
        var o = numOptions(b);
        q.opts = o.opts;
        q.correctText = o.correctText;
      } else {
        q.correctText = b.ans;
      }
      return q;
    });
    run = { items: prepared, answers: prepared.map(function () { return null; }), left: SECONDS,
            endAt: Date.now() + SECONDS * 1000, timer: null, stage: stage, review: review };
    paint(root);
    saveRun();
    run.timer = setInterval(function () {
      run.left = Math.max(0, Math.round((run.endAt - Date.now()) / 1000));
      var el = document.getElementById("x-clock");
      if (el) el.textContent = clock(run.left);
      if (run.left <= 0) { stopTimer(); submit(root, true); }
    }, 1000);
    window.scrollTo(0, 0);
  }

  function clock(sec) {
    var m = Math.floor(Math.max(0, sec) / 60), s = Math.max(0, sec) % 60;
    return m + ":" + (s < 10 ? "0" + s : s);
  }

  function paint(root) {
    var html = '<div class="x-run">' +
      '<div class="x-bar"><span class="x-clock" id="x-clock">' + clock(run.left) + '</span>' +
        '<span class="x-prog" id="x-prog"></span>' +
        '<button class="btn" id="x-submit" type="button">سلّم</button></div>' +
      '<p class="x-warn" id="x-warn" role="status" aria-live="polite"></p>';
    run.items.forEach(function (q, i) {
      html += '<section class="x-card x-q" data-i="' + i + '">' +
        '<div class="x-qh"><span class="x-n">' + (i + 1) + '</span>' +
          '<span class="x-tag">الدرس ' + q.lessonNum + ' · ' + esc(q.lessonTitle) + '</span></div>' +
        '<p class="x-qq">' + esc(q.q) + '</p>';
      if (q.kind === "text") {
        html += '<label class="x-in-wrap"><span>إجابتك</span>' +
          '<textarea class="x-in" rows="3" data-i="' + i + '" placeholder="اكتب الإجابة هنا…" aria-label="إجابة سؤال ' + (i + 1) + '"></textarea></label>';
      } else {
        html += '<div class="x-opts" role="radiogroup" aria-label="سؤال ' + (i + 1) + '">' + q.opts.map(function (o, j) {
          return '<button class="x-opt" type="button" role="radio" aria-checked="false" data-i="' + i + '" data-j="' + j + '">' +
            '<span class="x-oj">' + "أبجد"[j] + '</span><span class="x-ot">' + esc(o.t) + '</span></button>';
        }).join("") + '</div>';
      }
      html += '</section>';
    });
    html += '<div class="x-foot"><button class="btn primary wide" id="x-submit2" type="button">سلّم الامتحان</button>' +
      '<p class="x-note">لو الوقت خلص، الامتحان بيتسلّم لوحده.</p></div></div>';
    root.innerHTML = html;

    Array.prototype.forEach.call(root.querySelectorAll(".x-opt"), function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.getAttribute("data-i")), j = Number(b.getAttribute("data-j"));
        run.answers[i] = j;
        Array.prototype.forEach.call(root.querySelectorAll('.x-opt[data-i="' + i + '"]'), function (x) {
          x.classList.remove("on"); x.setAttribute("aria-checked", "false");
        });
        b.classList.add("on"); b.setAttribute("aria-checked", "true");
        progress(root);
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll(".x-in"), function (ta) {
      ta.addEventListener("input", function () {
        var i = Number(ta.getAttribute("data-i"));
        run.answers[i] = ta.value;
        progress(root);
      });
    });
    $("#x-submit", root).addEventListener("click", function () { askSubmit(root); });
    $("#x-submit2", root).addEventListener("click", function () { askSubmit(root); });
    progress(root);
  }

  function answered() {
    return run.answers.filter(function (a) {
      if (a == null) return false;
      if (typeof a === "string") return a.trim().length > 0;
      return true;
    }).length;
  }

  function progress(root) {
    var el = $("#x-prog", root);
    if (el) el.textContent = answered() + " من " + run.items.length;
    saveRun();
  }

  function askSubmit(root) {
    var left = run.items.length - answered();
    if (left > 0 && !confirm("فيه " + left + " سؤال لسه من غير إجابة. تسلّم برضه؟")) return;
    submit(root, false);
  }

  /* تصحيح الإجابة القصيرة: الأرقام الأساسية لازم تكون موجودة، ومعاها جزء معقول من الكلمات.
     الأرقام لوحدها مش إجابة كاملة، والكلام من غير أرقام مش إجابة كاملة برضه. */
  function gradeText(user, correct) {
    var v = normTxt(user), want = normTxt(correct);
    if (!v) return false;
    if (v === want) return true;
    var kw = wordsOf(correct).filter(function (w) { return w.length > 3; });
    var hit = 0;
    kw.forEach(function (w) { if (v.indexOf(w) !== -1) hit++; });
    var cover = kw.length ? hit / kw.length : 1;
    var wN = numList(correct), gN = numList(user).map(String);
    var numsOk = wN.length ? wN.every(function (n) { return gN.indexOf(String(n)) !== -1; }) : true;
    if (numsOk && wN.length && cover >= 0.35) return true;
    if (numsOk && !wN.length && cover >= 0.6) return true;
    if (cover >= 0.75) return true;
    return false;
  }

  function submit(root, timeUp) {
    stopTimer();
    clearRun();
    var results = run.items.map(function (q, i) {
      var a = run.answers[i], ok = false, given = "";
      if (q.kind === "text") {
        given = (a == null ? "" : String(a)).trim();
        ok = gradeText(given, q.correctText);
      } else if (a != null) {
        ok = !!q.opts[a] && q.opts[a].ok;
        given = q.opts[a] ? q.opts[a].t : "";
      }
      return { q: q, given: given, ok: ok };
    });
    var score = results.filter(function (r) { return r.ok; }).length;
    var total = results.length;
    var pct = total ? Math.round((score / total) * 100) : 0;
    var att = {
      at: Date.now(), stage: run.stage, score: score, total: total, pct: pct,
      secs: SECONDS - Math.max(0, run.left), timeUp: !!timeUp, review: !!run.review
    };
    if (!run.review) record(att);
    paintResult(root, results, att);
    window.scrollTo(0, 0);
  }

  function paintResult(root, results, att) {
    var wrong = results.filter(function (r) { return !r.ok; });
    var lessons = {};
    wrong.forEach(function (r) { lessons[r.q.lid] = { num: r.q.lessonNum, title: r.q.lessonTitle }; });
    var lessonKeys = Object.keys(lessons);

    var html = '<div class="x-res">' +
      '<section class="x-card x-score ' + (att.pct >= 70 ? "good" : att.pct >= 50 ? "mid" : "bad") + '">' +
        '<p class="kicker">نتيجتك</p>' +
        '<div class="x-big"><b>' + att.score + '</b><span>من ' + att.total + '</span></div>' +
        '<div class="x-pct"><span class="bar"><i style="width:' + att.pct + '%"></i></span><b>' + att.pct + '%</b></div>' +
        '<p class="x-note">' + (att.timeUp ? "الوقت خلص والتسليم حصل لوحده. " : "") +
          "الوقت اللي خدته: " + clock(att.secs) + "." + (att.review ? " <b>مراجعة — النتيجة دي مش محسوبة في «نتايجك».</b>" : "") + "</p>" +
        '<div class="x-acts"><button class="btn primary" id="x-again" type="button">' + (att.review ? "راجع تاني" : "امتحن تاني") + '</button>' +
          '<a class="x-link" href="#/progress">تقدمي في المسار ←</a></div>' +
      '</section>';

    if (lessonKeys.length) {
      html += '<section class="x-card"><h2 class="x-h">راجع الدروس دي</h2><div class="x-lessons">' +
        lessonKeys.map(function (k) {
          return '<a class="x-lesson" href="#/lesson/' + k + '"><b>الدرس ' + lessons[k].num + '</b><span>' + esc(lessons[k].title) + '</span></a>';
        }).join("") + '</div></section>';
    }

    html += '<section class="x-card"><h2 class="x-h">مراجعة سؤال سؤال</h2><ol class="x-review">' +
      results.map(function (r, i) {
        var q = r.q;
        return '<li class="x-rv ' + (r.ok ? "ok" : "no") + '">' +
          '<div class="x-rvh"><span class="x-rn">' + (i + 1) + '</span>' +
            '<span class="x-rq">' + esc(q.q) + '</span>' +
            '<span class="x-mark" aria-hidden="true">' + (r.ok ? "✓" : "✗") + '</span></div>' +
          '<p class="x-ans"><span>إجابتك:</span> ' + (r.given ? esc(r.given) : '<em>مفيش إجابة</em>') + '</p>' +
          (r.ok ? "" : '<p class="x-right"><span>الصح:</span> ' + esc(q.correctText) + '</p>') +
          (q.steps && q.steps.length ? '<details class="x-steps"><summary>ليه؟ الخطوات</summary><ol>' +
            q.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ol></details>' : "") +
          '<p class="x-src"><a href="#/lesson/' + q.lid + '">الدرس ' + q.lessonNum + ' · ' + esc(q.lessonTitle) + ' ←</a></p>' +
          '</li>';
      }).join("") + '</ol></section>' +
      '<div class="x-foot"><button class="btn primary wide" id="x-again2" type="button">امتحان جديد</button></div></div>';

    root.innerHTML = html;
    var a1 = $("#x-again", root), a2 = $("#x-again2", root);
    var back = att.stage || "all";
    if (back === "review") back = "all";   /* المراجعة مش مرحلة — البداية بترجع لكل حاجة */
    if (a1) a1.addEventListener("click", function () { renderIntro(root, back); });
    if (a2) a2.addEventListener("click", function () { renderIntro(root, back); });
  }

  function render(root, sub) {
    stopTimer();
    run = null;
    var saved = loadRun();
    if (saved) {
      run = {
        items: saved.items, answers: saved.answers || saved.items.map(function () { return null; }),
        left: Math.max(0, Math.round((saved.endAt - Date.now()) / 1000)),
        endAt: saved.endAt, timer: null, stage: saved.stage || "all", review: !!saved.review, resumed: true
      };
      paint(root);
      run.timer = setInterval(function () {
        run.left = Math.max(0, Math.round((run.endAt - Date.now()) / 1000));
        var el = document.getElementById("x-clock");
        if (el) el.textContent = clock(run.left);
        if (run.left <= 0) { stopTimer(); submit(root, true); }
      }, 1000);
      return;
    }
    renderIntro(root, "all");
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) { }
  }
  window.EXAM = { render: render, stats: stats, bank: bank, stageList: stageList, gradeText: gradeText, reset: reset };
})();
