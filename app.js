/* تطبيق المنصة · توجيه بالهاش + تقدم محفوظ في المتصفح + تمارين بتصحيح فوري. بدون مكتبات خارجية. */
(function () {
  "use strict";

  var SITE = window.SITE || { parts: [] };
  var EX = window.EXERCISES || {};
  var GL = [].concat(
    (window.GLOSSARY || []),
    (window.GLOSSARY_ODOO || []),
    (window.GLOSSARY_EN || []).map(function (g) { var c = {}; for (var k in g) c[k] = g[k]; c._en = 1; return c; })
  );
  function refsOf(g) {
    var out = [];
    if (Array.isArray(g.ref)) out = out.concat(g.ref);
    else if (g.ref) out = out.concat(String(g.ref).split(','));
    if (g.also) out = out.concat(String(g.also).split(','));
    return out.map(function (x) { return String(x).trim(); }).filter(function (x) { return x; });
  }

  // القاموس العربي الأول: نفس المصطلح يتجمع في سطر واحد، ومراجعه (الدروس) بتتدمج مش بتترمي
  var _byT = {}, _order = [];
  GL.forEach(function (g) {
    var k = String(g.t || "").toLowerCase();
    if (!k) return;
    var cur = _byT[k];
    if (!cur) { _byT[k] = g; _order.push(k); return; }
    var merged = refsOf(cur).concat(refsOf(g)).filter(function (x, i, a) { return a.indexOf(x) === i; });
    cur.ref = merged;
    if (cur._en && !g._en) { cur.ar = cur.ar || g.ar; }
  });
  GL = _order.map(function (k) { return _byT[k]; }).sort(function (a, b) { return a.t.toLowerCase() < b.t.toLowerCase() ? -1 : 1; });

  /* فلتر بالمستند */
  var GL_DOCS = [
    ["invoice", "فاتورة", /invoice|bill|فاتورة|شراء|مبيعات|مشتريات/i],
    ["cheque", "شيك", /cheque|check|شيك/i],
    ["bank", "كشف بنك", /bank|statement|كشف|بنك|عمول/i],
    ["payroll", "مسير رواتب", /payroll|salary|salaries|رواتب|أجر|مسير/i],
    ["count", "جرد", /count|stock|جرد|مخزون|تلف|هدر/i],
    ["vat", "ضريبة", /\bvat\b|\btax\b|ضريبة|ض\.ق\.م/i],
    ["closing", "إقفال", /closing|close the|retained|إقفال|محتجز|تسوية/i]
  ];
  function glDocOf(g) {
    var hay = [g.t, g.ar, g.def, g.ex, g.acc, g.wrong].join(" ");
    for (var i = 0; i < GL_DOCS.length; i++) if (GL_DOCS[i][2].test(hay)) return GL_DOCS[i][0];
    return "";
  }

  var LESSONS = [];
  SITE.parts.forEach(function (p) {
    p.lessons.forEach(function (l, i) {
      LESSONS.push(Object.assign({}, l, { partId: p.id, partTitle: p.title, partStep: p.step, indexInPart: i }));
    });
  });
  var available = LESSONS.filter(function (l) { return !l.planned; });
  var lessonById = {};
  LESSONS.forEach(function (l) { lessonById[l.id] = l; });

  /* اختصارات المستندات: AB من window.ABBR، والدروس اللي كل كود بيظهر فيها أول مرة */
  var AB = {};
  (window.ABBR || []).forEach(function (a) { AB[a.k] = a; });
  var AB_KEYS = Object.keys(AB).sort(function (a, b) { return b.length - a.length; });
  function abbrKey(doc) {
    var d = String(doc || "").toUpperCase();
    for (var i = 0; i < AB_KEYS.length; i++) {
      var k = AB_KEYS[i];
      if (d === k || d.indexOf(k + "-") === 0) return k;
    }
    return "";
  }
  var DOC_FIRST = {};
  available.forEach(function (l) {
    (EX[l.id] || []).forEach(function (e) {
      var k = abbrKey(e.doc);
      if (k && !DOC_FIRST[k]) DOC_FIRST[k] = l.id;
    });
  });

  /* التمارين بتتحسب على الدروس الجاهزة بس — نفس حسبة ملف الإنجاز */
  var EX_TOTAL = available.reduce(function (n, l) { return n + (EX[l.id] || []).length; }, 0);

  /* ================= التقدم ================= */
  var KEY = "tms.progress.v2";
  var OLD_KEY = "tms.progress.v1";

  function emptyState() { return { v: 2, lessons: {}, ex: {}, wk: {}, updated: 0 }; }

  function loadState() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object" || !s.lessons) {
      s = emptyState();
      // ترحيل النسخة القديمة (مصفوفة أرقام دروس)
      try {
        var old = JSON.parse(localStorage.getItem(OLD_KEY) || "[]");
        if (Array.isArray(old)) {
          old.forEach(function (id) { s.lessons[id] = { done: true, at: Date.now() }; });
        }
      } catch (e2) {}
    }
    s.lessons = s.lessons || {};
    s.ex = s.ex || {};
    s.wk = s.wk || {};
    return s;
  }

  var RS_PENDING = null;   /* درس مطلوب يفتح على ثانية معينة (من كارت «كمّل من هنا») */
  var VKEY = "tms.video.v1";
  function loadVideos() {
    try { var v = JSON.parse(localStorage.getItem(VKEY) || "{}"); return (v && typeof v === "object") ? v : {}; } catch (e) { return {}; }
  }
  function saveVideo(lid, t, d) {
    if (!lid || !(t > 0)) return;
    var v = loadVideos();
    v[lid] = { t: Math.round(t), d: Math.round(d || 0), at: Date.now() };
    try { localStorage.setItem(VKEY, JSON.stringify(v)); } catch (e) {}
  }
  function clearVideo(lid) {
    var v = loadVideos();
    if (!(lid in v)) return;
    delete v[lid];
    try { localStorage.setItem(VKEY, JSON.stringify(v)); } catch (e) {}
  }
  function lastWatched() {
    var v = loadVideos(), best = null;
    Object.keys(v).forEach(function (k) {
      var x = v[k];
      if (!x || !(x.t > 5)) return;
      if (x.d && x.t >= x.d * 0.95) return;
      if (!best || (x.at || 0) > (best.at || 0)) best = { id: k, t: x.t, d: x.d, at: x.at };
    });
    return best;
  }

  var QKEY = "tms.questions.v1";
  function loadQuestions() {
    try { var v = JSON.parse(localStorage.getItem(QKEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function saveQuestions(list) { try { localStorage.setItem(QKEY, JSON.stringify(list)); return true; } catch (e) { return false; } }
  var lastQuestionOk = true;
  function addQuestion(lid, text) {
    var list = loadQuestions();
    list.unshift({ id: "q" + Date.now(), lesson: lid, q: text, at: Date.now() });
    lastQuestionOk = saveQuestions(list);
    return list.length;
  }
  function qDate(at) {
    try { return new Date(at).toLocaleDateString("ar-EG", { day: "numeric", month: "long" }); } catch (e) { return ""; }
  }

  var state = loadState();
  if (!state.wk) state.wk = {};
  if (!state.ex) state.ex = {};
  if (!state.lessons) state.lessons = {};

  /* تاب تاني كتب التقدم؟ بنقرا من جديد ونرسم — بدل ما نكتب فوق بعض */
  window.addEventListener("storage", function (e) {
    if (!e || e.key !== KEY) return;
    state = loadState();
    if (!state.wk) state.wk = {};
    if (!state.ex) state.ex = {};
    if (!state.lessons) state.lessons = {};
    try { route(); } catch (err) { }
  });

  var lastSaveOk = true;
  function save() {
    state.updated = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); lastSaveOk = true; }
    catch (e) { lastSaveOk = false; console.warn("مش قادر أحفظ التقدم في المتصفح ده:", e && e.message); }
    return lastSaveOk;
  }
  function saveFailText() { return "مش قادر أحفظ في المتصفح ده — التقدم مش محفوظ."; }

  function wkStepsOf(lid) {
    var list = EX[lid] || [], e = list[0];
    return (e && e.wk && e.wk.steps && e.wk.steps.length) ? e.wk.steps : null;
  }
  function wkTotal(lid) { var st = wkStepsOf(lid); return st ? st.length : 0; }
  function wkDone(lid) { return state.wk[lid] || 0; }
  function markWk(lid, n) { state.wk[lid] = n; save(); }
  function lessonDone(id) {
    /* علّم صريح محفوظ (زرار «خلصت» أو نقل تقدم من جهاز تاني) */
    if (state.lessons[id] && state.lessons[id].done) return true;
    var wt = wkTotal(id), et = (EX[id] || []).length;
    if (!wt || !et) return false;
    return wkDone(id) >= wt && exSolvedIn(id) >= et;
  }
  function markLesson(id) {
    if (lessonDone(id)) return false;
    state.lessons[id] = { done: true, at: Date.now() };
    save();
    return true;
  }
  function exId(lid, i) { return lid + "#" + i; }
  function exSolved(lid, i) { return !!state.ex[exId(lid, i)]; }
  function markEx(lid, i, self) {
    var k = exId(lid, i);
    if (state.ex[k] && state.ex[k].solved) return false;
    state.ex[k] = { solved: true, self: !!self, at: Date.now() };
    save();
    return true;
  }
  function exSolvedIn(lid) {
    var list = EX[lid] || [], n = 0;
    list.forEach(function (_, i) { if (exSolved(lid, i)) n++; });
    return n;
  }
  function totals() {
    var ld = available.filter(function (l) { return lessonDone(l.id); }).length;
    var ex = 0;
    Object.keys(EX).forEach(function (k) { ex += exSolvedIn(k); });
    var denom = available.length + EX_TOTAL;
    var pct = denom ? Math.round(((ld + ex) / denom) * 100) : 0;
    var allLessons = 0;
    SITE.parts.forEach(function (p) { allLessons += p.lessons.length; });
    return { lessons: ld, lessonsTotal: allLessons, ex: ex, exTotal: EX_TOTAL, pct: pct };
  }

  /* ================= أدوات ================= */
  function fmt(sec) {
    if (!sec) return "";
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" + s : s);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

  function norm(s) {
    s = String(s == null ? "" : s);
    s = s.replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
    s = s.replace(/[«»"'`]/g, "");
    s = s.replace(/[،؛]/g, ",");
    s = s.replace(/[٬\u066C]/g, "");          /* فاصل الألوف العربي */
    s = s.replace(/٫/g, ".");                  /* العلامة العشرية العربية */
    s = s.replace(/[−–—]/g, "-").replace(/×/g, "*").replace(/÷/g, "/");
    s = s.replace(/[\u064B-\u0652]/g, "");
    s = s.replace(/\s+/g, "");
    return s.toLowerCase();
  }

  function formulaCandidates(e) {
    var out = [];
    var f = String(e.final || "");
    var m = f.match(/=[^\s،]+/g) || [];
    m.forEach(function (x) { out.push(norm(x)); });
    var f2 = String(f).split(/[\s،]+/)[0];
    if (f2) out.push(norm(f2));
    return out.filter(function (x) { return x.indexOf("=") === 0; });
  }

  function numbersOf(s) {
    return (String(s || "").replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); })
      .match(/\d[\d,\.]*/g) || []).map(function (x) { return x.replace(/,/g, "").replace(/\.$/, ""); });
  }

  function keywords(e) {
    var txt = String(e.final || "") + " " + (e.steps || []).join(" ");
    txt = txt.replace(/<[^>]+>/g, " ");
    var words = txt.split(/[^\u0621-\u064A]+/).filter(function (w) { return w.length > 3; });
    var seen = {}, out = [];
    words.forEach(function (w) { if (!seen[w]) { seen[w] = 1; out.push(w); } });
    return out;
  }

  function exTried(lid, i) {
    var r = state.ex[lid + "#" + i];
    return !!(r && (r.tried || r.solved));
  }

  function markTried(lid, i) {
    var k = lid + "#" + i;
    state.ex[k] = state.ex[k] || { solved: false, self: false, at: Date.now() };
    if (!state.ex[k].tried) { state.ex[k].tried = true; save(); }
  }

  function checkAnswer(e, input) {
    var v = norm(input);
    if (!v) return false;

    var forms = formulaCandidates(e);
    for (var i = 0; i < forms.length; i++) {
      if (v === forms[i]) return true;
      if (v.indexOf(forms[i]) !== -1) return true;
    }

    var want = numbersOf(e.final);
    var got = numbersOf(v).map(function (x) { return x.replace(/\.0+$/, ""); });
    var wantClean = want.map(function (x) { return x.replace(/\.0+$/, ""); });
    if (wantClean.length && wantClean.some(function (n) { return n.length > 1 && got.indexOf(n) !== -1; })) return true;

    /* سؤال نصي: لو الإجابة هي «النتيجة» المنشورة نفسها (أو جزء منها) يبقى صح */
    var nf = norm(String(e.final || ""));
    if (nf.length > 12 && (v.indexOf(nf) !== -1 || (v.length > 12 && nf.indexOf(v) !== -1))) return true;

    /* كلمات «النتيجة» بس — مش كل خطوات الحل، عشان الإجابة الصح ما تترفضش.
       لو التمرين مالوش final، بنطابق على خطوات الحل. */
    var kws = keywords({ final: e.final }), hit = 0;
    var thr = 0.4;
    if (!kws.length) { kws = keywords({ steps: e.steps }); thr = 0.5; }
    kws.forEach(function (w) { if (v.indexOf(norm(w)) !== -1) hit++; });
    if (kws.length >= 2 && hit / kws.length >= thr) return true;

    return false;
  }


  function docFigure(e) {
    if (!e.doc) return "";
    var src = esc(e.doc) + (e.docExt || '.png') + '?v=3';
    return '<figure class="ex-doc' + (e.photo ? ' docshot' : '') + '">' +
      '<img src="' + src + '" alt="' + esc(e.docTitle || "مستند") + '" loading="lazy" data-zoom="' + src + '">' +
      '<figcaption><span class="d-cap">' + esc(e.docTitle || "") + '</span><span class="d-hint">اضغط الصورة للتكبير</span></figcaption>' +
      (abbrKey(e.doc) ? '<p class="d-abbr"><span dir="ltr">' + esc(abbrKey(e.doc)) + ' = ' + esc(AB[abbrKey(e.doc)].en) + '</span> · ' + esc(AB[abbrKey(e.doc)].ar) + '</p>' : "") +
      '</figure>';
  }

  function exBlock(e, lid, i) {
    var solved = exSolved(lid, i);
    var tried = exTried(lid, i);
    var steps = (e.steps || []).map(function (s) { return "<li>" + s + "</li>"; }).join("");
    var docHtml = e.doc ? '<figure class="ex-doc' + (e.photo ? ' docshot' : '') + '">' +
      '<img src="' + esc(e.doc) + (e.docExt || '.png') + '?v=3" alt="' + esc(e.docTitle || "مستند") + '" loading="lazy" data-zoom="' + esc(e.doc) + (e.docExt || '.png') + '?v=3">' +
      '<figcaption><span class="d-cap">' + esc(e.docTitle || "") + '</span><span class="d-hint">اضغط الصورة للتكبير</span></figcaption>' +
      (abbrKey(e.doc) ? '<p class="d-abbr"><span dir="ltr">' + esc(abbrKey(e.doc)) + ' = ' + esc(AB[abbrKey(e.doc)].en) + '</span> · ' + esc(AB[abbrKey(e.doc)].ar) + '</p>' : "") +
      '</figure>' : "";
    return '<div class="ex-item' + (solved ? " solved" : "") + '" data-ex="' + lid + '#' + i + '">' + docHtml +
      '<div class="ex-q"><span class="n">' + (i + 1) + '.</span><span>' + e.q + '</span>' +
        (solved ? '<span class="ok-badge" title="محلول">✓</span>' : "") + '</div>' +
      (e.t ? window.TASKUI.render(e) : '<div class="ex-answer">' +
        '<input class="ex-input" type="text" inputmode="text" autocomplete="off" spellcheck="false" placeholder="اكتب إجابتك…" aria-label="إجابة التمرين ' + (i + 1) + '">' +
        '<button class="ex-check" type="button">تحقق</button>' +
      '</div>') +
      '<p class="ex-fb" role="status" aria-live="polite"></p>' +
      '<div class="ex-actions">' +
        '<button class="ex-toggle' + (tried || solved ? "" : " locked") + '" type="button" aria-expanded="false"' + (tried || solved ? "" : " disabled") + '>' +
          (tried || solved ? "شوف الحل" : "حاول الأول") + '<span aria-hidden="true">＋</span></button>' +
        '<button class="ex-self" type="button">حسبتها صح ✓</button>' +
      '</div>' +
      '<div class="ex-sol">' + (e.t ? '<p class="ex-final tk-sol"><b>الإجابة:</b> ' + window.TASKUI.solution(e) + '</p>' : "") + '<ol>' + steps + '</ol>' +
        (e.final ? '<p class="ex-final"><b>النتيجة:</b> ' + e.final + '</p>' : "") + '</div></div>';
  }

  function docLine(l) {
    var keys = [];
    (EX[l.id] || []).forEach(function (e) {
      var k = abbrKey(e.doc);
      if (k && keys.indexOf(k) === -1) keys.push(k);
    });
    if (!keys.length) return "";
    return '<p class="doc-line"><span class="dl-t">مستندات الحلقة:</span>' + keys.map(function (k) {
      var first = DOC_FIRST[k] === l.id;
      return '<span class="dl-item' + (first ? ' is-new' : '') + '"><span dir="ltr"><b>' + esc(k) + '</b> = ' + esc(AB[k].en) + '</span><span class="dl-ar">' + esc(AB[k].ar) + '</span>' + (first ? '<em>أول مرة</em>' : '') + '</span>';
    }).join("") + '<a class="dl-all" href="#/glossary">كل الاختصارات ←</a></p>';
  }

  function workedBlock(e, lid) {
    var st = (e && e.wk && e.wk.steps) || null;
    if (st && st.length) return wkBlock(e, lid, st);
    var steps = (e.steps || []).map(function (x) { return "<li>" + x + "</li>"; }).join("");
    return '<div class="worked">' + docFigure(e) +
      '<p class="wq">' + e.q + '</p>' +
      '<ol class="wsteps">' + steps + '</ol>' +
      (e.t && window.TASKUI ? '<p class="ex-final"><b>الإجابة:</b> ' + window.TASKUI.solution(e) + '</p>'
        : (e.final ? '<p class="ex-final"><b>النتيجة:</b> ' + e.final + '</p>' : "")) +
      '</div>';
  }

  function wkNum(n) {
    var v = Math.abs(n), s2 = v.toFixed(2).replace(/\.00$/, "");
    var parts = s2.split("."), i = parts[0], out = "";
    while (i.length > 3) { out = "," + i.slice(-3) + out; i = i.slice(0, -3); }
    out = i + out + (parts[1] ? "." + parts[1] : "");
    return (n < 0 ? "−" : "") + out;
  }

  function wkBlock(e, lid, st) {
    var done = wkDone(lid);
    var html = '<div class="worked wk" data-wk="' + lid + '">' + docFigure(e) +
      '<p class="wq">' + e.q + '</p><ol class="wsteps wk-steps">';
    st.forEach(function (s2, i) {
      var ok = i < done;
      html += '<li class="wk-step' + (ok ? " ok" : (i === done ? " now" : " lock")) + '" data-i="' + i + '">' +
        '<div class="wk-q">' + s2.q + '</div>' +
        (ok
          ? '<div class="wk-val"><span class="wk-tick" aria-hidden="true">✓</span><b dir="ltr">' + wkNum(s2.a) + '</b>' + (s2.unit ? ' <span class="wk-unit">' + s2.unit + '</span>' : '') + '</div>'
          : '<div class="wk-ans"><input class="wk-input" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="اكتب الرقم…" aria-label="خطوة ' + (i + 1) + '"' + (i === done ? "" : " disabled") + '>' +
            '<button class="wk-check" type="button"' + (i === done ? "" : " disabled") + '>تحقق</button></div>' +
            '<p class="wk-fb" role="status" aria-live="polite"></p>') +
        '</li>';
    });
    html += '</ol>';
    if (done >= st.length && e.wk.result) {
      html += '<p class="ex-final wk-res"><b>النتيجة:</b> ' + e.wk.result + '</p>';
    }
    return html + '</div>';
  }

  function stepCard(n, title, meta, body, open) {
    return '<section class="stepc' + (open ? " open" : "") + '">' +
      '<button class="steph" type="button" aria-expanded="' + (open ? "true" : "false") + '">' +
        '<span class="sn">' + n + '</span><b>' + esc(title) + '</b><span class="sm">' + esc(meta) + '</span><span class="chev" aria-hidden="true">⌄</span>' +
      '</button><div class="sb">' + body + '</div></section>';
  }

  function partOf(l) {
    return SITE.parts.filter(function (p) { return p.id === l.partId; })[0] || { step: "", title: "" };
  }

  /* عداد المرحلة: الدروس الجاهزة بس. بادج «قريب» للمرحلة اللي مفيهاش ولا درس جاهز */
  function stageMeta(dn, totalN, avN) {
    if (avN > 0) return dn + ' من ' + totalN;
    return '<span class="soon-b">قريب</span>' + (totalN ? ' · ' + totalN + ' درس' : '');
  }

  function stageMapHtml() {
    var nl = nextLesson();
    return SITE.parts.map(function (p) {
      var av = p.lessons.filter(function (l) { return !l.planned; });
      var dn = av.filter(function (l) { return lessonDone(l.id); }).length;
      var pp = av.length ? Math.round((dn / av.length) * 100) : 0;
      var planned = p.lessons.length - av.length;
      return '<li class="smap' + (nl && nl.partId === p.id ? " here" : "") + '">' +
        '<a href="#/path?p=' + esc(p.id) + '"><span class="sm-t">' + esc(p.step) + ' · ' + esc(p.title) + '</span>' +
        '<span class="sm-c">' + stageMeta(dn, p.lessons.length, av.length) + '</span></a>' +
        '<span class="bar"><i style="width:' + pp + '%"></i></span></li>';
    }).join("");
  }

  /* ================= هوم ================= */
  function nextLesson() {
    for (var i = 0; i < available.length; i++) {
      if (!lessonDone(available[i].id)) return available[i];
    }
    return available[0];
  }

  function ring(pct, size, stroke, cls) {
    size = size || 96; stroke = stroke || 9;
    var r = (size - stroke) / 2;
    var c = 2 * Math.PI * r;
    var off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return '<svg class="ring ' + (cls || "") + '" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="rgba(124,58,237,.14)" stroke-width="' + stroke + '"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="url(#gold)" stroke-width="' + stroke + '" stroke-linecap="round" ' +
      'stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
      '<text x="50%" y="50%" text-anchor="middle" dy=".36em" class="ring-t">' + pct + '%</text></svg>';
  }

  function freeId() { return available.length ? available[0].id : null; }

  function lessonCard(l) {
    if (l.planned) {
      return '<li><div class="lesson-card planned">' +
        '<span class="num' + (typeof l.num === "string" ? " ln-w" : "") + '" aria-hidden="true">' + (l.num || '•') + '</span>' +
        '<span class="info"><span class="l-title">' + esc(l.title) + '</span>' +
        '<span class="l-sub">' + esc(l.desc || "") + '</span></span>' +
        '<span class="state">قريب</span></div></li>';
    }
    var done = lessonDone(l.id);
    var exList = EX[l.id] || [], exN = exList.length, exDone = exSolvedIn(l.id);
    var exChip = exN ? '<span class="chip' + (exDone === exN ? " ok" : "") + '">' + exDone + '/' + exN + ' تمرين</span>' : "";
    return '<li><a class="lesson-card' + (done ? " done" : "") + '" href="#/lesson/' + l.id + '">' +
      '<span class="num" aria-hidden="true">' + (done ? "✓" : l.num) + '</span>' +
      '<span class="info"><span class="l-title">' + esc(l.title) + '</span>' +
      '<span class="l-sub">' + esc(l.en) + '</span>' + exChip + '</span>' +
      '<span class="dur">' + (l.id === freeId() ? '<span class="free-b">مجاني</span> ' : '') + fmt(l.duration) + '</span></a></li>';
  }

  function renderHome() {
    var nl = nextLesson();
    var t = totals();
    var lw = lastWatched();
    var lwLesson = lw ? lessonById[lw.id] : null;
    var rsCard = (lw && lwLesson && !lwLesson.planned)
      ? '<section class="rs-home"><p class="rs-k">الفيديو اللي وقفت عنده</p>' +
        '<b class="rs-h">' + esc(lwLesson.title) + '</b>' +
        '<span class="rs-s">وقفت عند ' + fmt(lw.t) + '</span>' +
        '<button class="btn primary rs-c" type="button" id="rs-home-go" data-id="' + esc(lw.id) + '" data-t="' + (lw.t || 0) + '">كمّل من ' + fmt(lw.t) + '</button></section>'
      : '';
    var hero = '<div class="home-hero">' +
      '<img class="hero-img" src="hero.png" alt="محاسبة ببساطة — المنصة المحاسبية الأسهل" width="1440" height="800" loading="eager" decoding="async">' +
      '<h1>من أول قيد لحد ما تقفل ميزانية — داخل شركة حقيقية.</h1>' +
      '<p class="lede">' + t.lessonsTotal + ' درس بالعربي، من المعادلة لحد القوائم المالية.</p></div>';
    var quick = '<div class="quick-links">' +
      '<a href="#/start">خطة ٦ أسابيع <span>←</span></a>' +
      '<a href="#/workshop">الورشة العملية <span>←</span></a></div>';
    main.innerHTML = hero + quick + rsCard +
      (nl ? '<a class="continue big" href="#/lesson/' + nl.id + '">' +
        '<span class="play" aria-hidden="true">▶</span>' +
        '<span class="txt"><small>الدرس الجاي</small>' +
        '<strong>' + esc(nl.title) + '</strong>' +
        '<em>' + esc(partOf(nl).step) + ' · المحاضرة ' + fmt(nl.duration) + ' · ' + ((EX[nl.id] || []).length) + ' تمارين</em></span></a>' : "") +
      '<div class="section-head"><h2>خريطة المراحل</h2>' +
        (t.lessons ? '<span class="hint">' + t.lessons + ' من ' + t.lessonsTotal + ' مكتمل</span>'
        : (nl ? '<a class="hint-line hint-go" href="#/lesson/' + nl.id + '">ابدأ من هنا — الدرس الأول مفتوح ومجاني ←</a>'
              : '<p class="hint-line">ابدأ من هنا — الدرس الأول مفتوح ومجاني.</p>')) +
      '</div>' +
      '<ul class="smap-list">' + stageMapHtml() + '</ul>';
    var rgo = $("#rs-home-go");
    if (rgo) rgo.addEventListener("click", function () {
      RS_PENDING = { id: rgo.getAttribute("data-id"), t: Number(rgo.getAttribute("data-t")) || 0 };
      location.hash = "#/lesson/" + rgo.getAttribute("data-id");
    });
  }

  function renderPath() {
    var nl = nextLesson();
    /* #/path?p=<partId> بيفتح المرحلة دي ولو الكارت جاي من الرئيسية */
    var focusM = /[?&]p=([a-zA-Z0-9_-]+)/.exec(location.hash || "");
    var focusPart = focusM ? focusM[1] : null;
    var chips = [["all", "الكل"], ["ready", "جاهز"], ["soon", "قريب"], ["done", "خلصته"]];
    var html = '<div class="hero" style="padding-bottom:0"><p class="kicker">المسار</p>' +
      '<h1>المراحل والدروس</h1>' +
      '<p class="lede">' + SITE.parts.length + ' مراحل · ' + totals().lessonsTotal + ' درس. افتح المرحلة اللي إنت فيها، وافلتر اللي إنت عايزه.</p></div>';
    html += '<div class="pf-bar">' +
      '<input class="pf-q" id="pf-q" type="search" placeholder="ابحث باسم الدرس أو بالإنجليزي…" aria-label="بحث في الدروس">' +
      '<div class="pf-chips">' + chips.map(function (c) {
        return '<button class="pf-chip' + (c[0] === "all" ? " on" : "") + '" type="button" data-f="' + c[0] + '">' + c[1] + '</button>';
      }).join("") + '</div></div>';

    html += '<div id="pf-list">' + SITE.parts.map(function (p) {
      var av = p.lessons.filter(function (l) { return !l.planned; });
      var dn = av.filter(function (l) { return lessonDone(l.id); }).length;
      var pp = av.length ? Math.round((dn / av.length) * 100) : 0;
      var planned = p.lessons.length - av.length;
      var hasVideo = p.lessons.some(function (l) { return !l.planned && l.video; });
      var open = (nl && nl.partId === p.id) || (focusPart && focusPart === p.id);
      return '<section class="stage pstage' + (planned === p.lessons.length ? ' is-plan' : '') + (open ? ' open' : '') + '" data-part="' + esc(p.id) + '">' +
        '<button class="stage-h pstage-h" type="button" aria-expanded="' + (open ? "true" : "false") + '">' +
          '<b>' + esc(p.step) + ' · ' + esc(p.title) + '</b>' +
          '<span class="stage-c">' + stageMeta(dn, p.lessons.length, av.length) + '</span>' +
          '<span class="chev" aria-hidden="true">⌄</span>' +
        '</button>' +
        '<div class="stage-b">' +
          '<p class="stage-d">' + esc(p.desc) + '</p>' +
          '<span class="bar"><i style="width:' + pp + '%"></i></span>' +
          (hasVideo ? '<button class="dl-stage" type="button" data-dl-stage="' + esc(p.id) + '" data-label="تحميل المرحلة أوفلاين">تحميل المرحلة أوفلاين</button>' : '') +
          '<ul class="stage-l">' + p.lessons.map(function (l) {
            var st = lessonDone(l.id) ? "done" : (l.planned ? "soon" : "ready");
            var label = st === "done" ? "مكتمل ✓" : (st === "soon" ? "قريب" : "مفتوح");
            return '<li data-s="' + st + '" data-t="' + esc((l.title + " " + (l.en || "")).toLowerCase()) + '">' +
              '<span class="ln' + (typeof l.num === "string" ? " ln-w" : "") + '">' + l.num + '</span>' +
              (l.planned ? '<span class="lt plan">' + esc(l.title) + '</span>'
                         : '<a class="lt" href="#/lesson/' + l.id + '">' + esc(l.title) + '</a>' + (l.id === freeId() ? ' <span class="free-b">مجاني</span>' : '')) +
              '<span class="ls ' + (st === "done" ? "ok" : (st === "soon" ? "pl" : "")) + '">' + label + '</span></li>';
          }).join("") + '</ul>' +
        '</div></section>';
    }).join("") + '</div>';

    main.innerHTML = html;

    if (focusPart) {
      var target = main.querySelector('.pstage[data-part="' + focusPart + '"]');
      if (target) setTimeout(function () { target.scrollIntoView({ block: "start", behavior: "smooth" }); }, 60);
    }

    var q = $("#pf-q");
    var filter = "all";
    function apply() {
      var term = (q && q.value || "").trim().toLowerCase();
      $$(".pstage").forEach(function (st) {
        var shown = 0;
        st.querySelectorAll(".stage-l li").forEach(function (li) {
          var state = li.getAttribute("data-s");
          var okF = filter === "all" || state === filter;
          var okS = !term || (li.getAttribute("data-t") || "").indexOf(term) !== -1;
          var vis = okF && okS;
          li.hidden = !vis;
          if (vis) shown++;
        });
        st.hidden = shown === 0;
        if (term || filter !== "all") st.classList.toggle("open", shown > 0);
      });
    }
    $$(".pf-chip").forEach(function (b) {
      b.addEventListener("click", function () {
        filter = b.getAttribute("data-f");
        $$(".pf-chip").forEach(function (x) { x.classList.toggle("on", x === b); });
        apply();
      });
    });
    if (q) q.addEventListener("input", apply);
    $$(".pstage-h").forEach(function (h) {
      h.addEventListener("click", function () {
        var st = h.parentNode;
        var open = !st.classList.contains("open");
        st.classList.toggle("open", open);
        h.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
    window.scrollTo(0, 0);
  }

  function renderSoon(l) {
    var part = partOf(l);
    var ready = available.length;
    main.innerHTML = '<a class="back" href="#/path" data-back="#/path">→ رجوع للمسار</a>' +
      '<article class="lesson soon">' +
        '<p class="lesson-tag">' + esc(part.step) + ' · ' + esc(part.title) + ' · الدرس ' + l.num +
          (l.id === freeId() ? ' · <span class="free-b">مجاني</span>' : '') + '</p>' +
        '<h1>' + esc(l.title) + (l.id === freeId() ? ' <span class="free-b">مجاني</span>' : '') + '</h1>' +
        (l.en ? '<p class="en">' + esc(l.en) + '</p>' : "") +
        '<div class="soon-box">' +
          '<p class="soon-k">الدرس ده لسه بيتجهّز</p>' +
          '<p class="soon-p">السكريبت خلص، وفاضل التسجيل والمونتاج. أول ما الفيديو ينزل، الدرس هيتفتح لوحده هنا بملخصه وتمارينه.</p>' +
          '<p class="soon-p muted">الدروس الجاهزة دلوقتي: ' + ready + ' دروس في المراحل اللي فيها فيديو.</p>' +
          '<div class="soon-acts">' +
            '<a class="btn primary" href="#/path">شوف خطة المسار</a>' +
            '<a class="btn ghost" href="#/progress">تقدّمي</a>' +
          '</div>' +
        '</div>' +
      '</article>';
    window.scrollTo(0, 0);
  }

  function renderLesson(id) {
    var l = lessonById[id];
    if (!l) { renderNotFound(); return; }
    if (l.planned) { renderSoon(l); return; }
    var part = SITE.parts.filter(function (p) { return p.id === l.partId; })[0];
    var avail = part.lessons.filter(function (x) { return !x.planned; })
      .slice().sort(function (a, b) { return (a.num || 0) - (b.num || 0); });
    var idx = avail.map(function (x) { return x.id; }).indexOf(l.id);
    var prev = idx > 0 ? avail[idx - 1] : null;
    var next = idx > -1 && idx < avail.length - 1 ? avail[idx + 1] : null;

    var ex = EX[l.id] || [];
    var terms = GL.filter(function (g) { return refsOf(g).indexOf(l.id) !== -1; });
    function chip(g) {
      return '<a class="lterm" href="#/library/' + encodeURIComponent(g.t) + '"><b>' + esc(g.t) + '</b><span>' + esc(g.ar) + '</span></a>';
    }
    var done = lessonDone(l.id);
    var exDone = exSolvedIn(l.id);

    var ask = '<div class="ask-wrap">' +
      '<button class="ask-btn" type="button" id="ask-open">مش فاهم في الدرس ده؟</button>' +
      '<form class="ask-form" id="ask-form" hidden>' +
        '<p class="ask-l">السؤال عن: <b>' + esc(l.title) + '</b></p>' +
        '<textarea class="ask-q" id="ask-q" rows="3" placeholder="اكتب اللي مش واضح في الدرس…" aria-label="سؤالك"></textarea>' +
        '<div class="ask-acts"><button class="btn primary" type="submit">احفظ السؤال</button>' +
          '<a class="ask-mine" href="#/questions">أسئلتي ←</a></div>' +
      '</form>' +
      '<p class="ask-fb" id="ask-fb" hidden></p></div>';
    var vinfo = l.video ? loadVideos()[l.id] : null;
    var rsBar = (vinfo && vinfo.t > 5 && (!vinfo.d || vinfo.t < vinfo.d * 0.95))
      ? '<div class="rs-bar" id="rs-bar"><span class="rs-t">كمّل من ' + fmt(vinfo.t) + '</span>' +
        '<button class="rs-go" type="button" id="rs-go">كمّل</button>' +
        '<button class="rs-new" type="button" id="rs-new">من الأول</button></div>'
      : '';
    var dlRow = l.video
      ? '<div class="dl-row" id="dl-row"><button class="dl-btn" type="button" id="dl-btn">تحميل الدرس أوفلاين</button>' +
        '<span class="dl-info" id="dl-info"></span>' +
        '<button class="dl-del" type="button" id="dl-del" hidden>امسح التحميل</button></div>'
      : '';
    var slides = (window.SLIDES && window.SLIDES.has(l.id)) ? window.SLIDES.html(l.id) : "";
    var lecture = (l.video
      ? '<div class="player">' + rsBar + '<video id="player" controls playsinline preload="metadata" poster="' + esc(l.poster || "") + '" src="' + esc(l.video) + '"></video></div>' + dlRow + slides
      : '<div class="player-soon"><b>المحاضرة لسه بتترندر</b><span>الشرح الكامل تحت في الملخص وحل معايا، والفيديو هيتحط هنا أول ما يخلص.</span></div>' + slides) + ask;

    var summary = '<p>' + esc(l.summary) + '</p><ul class="points">' +
      l.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + '</ul>' +
      (terms.length ? '<p class="lterms-h">مصطلحات الدرس</p><div class="lterms" aria-label="مصطلحات الدرس">' + terms.map(chip).join("") + '</div>' : "") +
      (window.PRACTICE && window.PRACTICE.sheets[l.id] ? '<div id="practice-slot"></div>' : "");

    var worked = ex.length ? workedBlock(ex[0], l.id) : '<p class="muted">مفيش تمرين محلول في الدرس ده.</p>';

    var exBody = ex.length
      ? '<p class="muted">كل تمرين فعل واحد: اكتب رقم أو اختار أو صنّف. التصحيح بيقولك الخانة الغلط، والحل الكامل تحت كل تمرين.</p>' + docLine(l) +
        '<div class="ex">' + ex.map(function (e, i) { return exBlock(e, l.id, i); }).join("") + '</div>'
      : '<p class="muted">مفيش تمارين في الدرس ده.</p>';

    main.innerHTML =
      '<article class="lesson">' +
        '<a class="back" href="#/path" data-back="#/path">→ رجوع للمسار</a>' +
        '<p class="lesson-tag">' + esc(part.step) + ' · ' + esc(part.title) + ' · الدرس ' + l.num +
          (l.id === freeId() ? ' · <span class="free-b">مجاني</span>' : '') + '</p>' +
        '<h1>' + esc(l.title) + '</h1>' +
        '<p class="en">' + esc(l.en) + '</p>' +
        '<div class="lsteps">' +
          stepCard(1, "المحاضرة", l.video ? fmt(l.duration) : "قيد الرندر", lecture, true) +
          stepCard(2, "الملخص", l.points.length + " نقاط", summary, false) +
          stepCard(3, "حل معايا", ex.length ? "تمرين محلول" : "—", worked, false) +
          stepCard(4, "التمارين", ex.length ? ex.length + " تمارين" : "—", exBody, false) +
        '</div>' +
        '<div class="lesson-actions">' +
          '<div class="btn-done' + (done ? " is-done" : "") + '" id="btn-done" role="button" tabindex="0" aria-label="علّم الدرس مكتمل">' +
            doneText(l) + '</div>' +
        '</div>' +
        (window.VISUAL && window.VISUAL.has(l.id) ? '<div id="visual-slot"></div>' : "") +
        '<div id="iv-slot"></div>' +
        (next ? '<a class="next" href="#/lesson/' + next.id + '"><span><small>الدرس اللي بعده</small><strong>' + esc(next.title) + '</strong></span><span class="arrow" aria-hidden="true">←</span></a>'
              : '<p class="muted" style="margin:6px 0 24px">دي آخر حلقة متاحة دلوقتي.</p>') +
        (prev ? '<p class="muted" style="margin:0 0 24px"><a href="#/lesson/' + prev.id + '">→ الدرس السابق: ' + esc(prev.title) + '</a></p>' : "") +
      '</article>';

    var db = document.getElementById("btn-done");
    if (db) db.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { ev.preventDefault(); db.click(); }
    });
    if (db) db.addEventListener("click", function () {
      if (lessonDone(l.id)) return;
      var exN = (EX[l.id] || []).length, exD = exSolvedIn(l.id);
      var wt = wkTotal(l.id), wd = wkDone(l.id);
      if (exD < exN || wd < wt) {
        var msg = "لسه فاضل: حل معايا " + wd + " من " + wt + " خطوة · التمارين " + exD + " من " + exN + ".\n\nتعتبر الدرس مكتمل برضه؟";
        if (!confirm(msg)) return;
      }
      markLesson(l.id);
      db.classList.add("is-done");
      db.textContent = doneText({ id: l.id });
      var pill = document.querySelector(".ex-pill");
      if (pill) pill.textContent = exSolvedIn(l.id) + " من " + (EX[l.id] || []).length + " تمرين محلول";
      var nx = document.querySelector(".lesson-actions .nx-hint");
      if (nx) nx.hidden = true;
    });

    var pv = document.getElementById("player");
    if (pv) {
      var syncDur = function () {
        var d = pv.duration;
        if (!d || !isFinite(d)) return;
        var sm = document.querySelector(".stepc .steph .sm");
        if (sm) sm.textContent = fmt(Math.floor(d));
      };
      if (pv.duration && isFinite(pv.duration)) syncDur();
      else pv.addEventListener("loadedmetadata", syncDur);
    }

    $$(".steph").forEach(function (h) {
      h.addEventListener("click", function () {
        var card = h.parentNode;
        var open = !card.classList.contains("open");
        card.classList.toggle("open", open);
        h.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });

    var vs = $("#visual-slot");
    if (vs && window.VISUAL) window.VISUAL.render(vs, l.id);
    var iv = $("#iv-slot");
    if (iv && window.INTERVIEW) window.INTERVIEW.render(iv, l.id);
    var pslot = $("#practice-slot");
    if (pslot && window.PRACTICE) window.PRACTICE.render(pslot, l.id);

    bindVideo(l.id);
    bindDownload(l.video);
    if (RS_PENDING && RS_PENDING.id === l.id && l.video) {
      var pv = $("#player"), pt = RS_PENDING.t;
      RS_PENDING = null;
      if (pv && pt > 0) {
        var once2 = function () { pv.removeEventListener("loadedmetadata", once2); try { pv.currentTime = pt; } catch (e) {} pv.play && pv.play().catch(function () {}); };
        if (pv.readyState >= 1) { try { pv.currentTime = pt; } catch (e) {} pv.play && pv.play().catch(function () {}); }
        else pv.addEventListener("loadedmetadata", once2);
      }
    } else { RS_PENDING = null; }
    bindAsk(l.id);
    bindExercises(l.id);
    bindWorked(l.id);
    window.scrollTo(0, 0);
  }

  function swAsk(msg, timeoutMs) {
    var wait = timeoutMs == null ? 12000 : timeoutMs;
    return new Promise(function (resolve) {
      if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return resolve(null);
      var ch = new MessageChannel(), done = false;
      ch.port1.onmessage = function (e) { if (!done) { done = true; resolve(e.data); } };
      try { navigator.serviceWorker.controller.postMessage(msg, [ch.port2]); } catch (e) { return resolve(null); }
      if (wait > 0) setTimeout(function () { if (!done) { done = true; resolve(null); } }, wait);
    });
  }

  function bindVideo(lid) {
    var v = $("#player");
    if (!v) return;
    var lastSaved = 0, cleared = false;
    function saveNow() {
      if (!v.duration) return;
      if (v.currentTime >= v.duration * 0.95) {
        if (!cleared) { cleared = true; clearVideo(lid); }
        return;
      }
      if (v.currentTime > 3) { lastSaved = v.currentTime; saveVideo(lid, v.currentTime, v.duration); }
    }
    v.addEventListener("timeupdate", function () {
      if (v.currentTime - lastSaved >= 5) saveNow();
      if (v.duration && v.currentTime >= v.duration * 0.95 && !cleared) { cleared = true; clearVideo(lid); }
    });
    v.addEventListener("pause", saveNow);
    v.addEventListener("ended", function () { cleared = true; clearVideo(lid); });
    var bar = $("#rs-bar"), go = $("#rs-go"), nw = $("#rs-new");
    function seekTo(t) {
      if (v.readyState >= 1) { try { v.currentTime = t; } catch (e) {} return; }
      var once = function () { v.removeEventListener("loadedmetadata", once); try { v.currentTime = t; } catch (e) {} };
      v.addEventListener("loadedmetadata", once);
    }
    if (go && bar) go.addEventListener("click", function () {
      var vi = loadVideos()[lid];
      bar.hidden = true;
      lastSaved = 0;
      if (vi) seekTo(vi.t);
      if (v.play) v.play().catch(function () {});
    });
    if (nw && bar) nw.addEventListener("click", function () {
      clearVideo(lid); cleared = false; bar.hidden = true;
      try { v.currentTime = 0; } catch (e) {}
      lastSaved = 0;
      if (v.play) v.play().catch(function () {});
    });
  }

  function bindDownload(src) {
    var row = $("#dl-row"), btn = $("#dl-btn"), info = $("#dl-info"), del = $("#dl-del");
    if (!row || !src || !btn) return;
    var url = new URL(src, location.href).href;
    function sizeTxt(b) {
      b = Number(b) || 0;
      if (!b) return "";
      return (b >= 1048576 ? (b / 1048576).toFixed(1) + " ميجا" : Math.round(b / 1024) + " كيلو");
    }
    function paint(state, size) {
      btn.hidden = false; del.hidden = true; btn.disabled = false; info.className = "dl-info";
      if (state === "cached") {
        btn.hidden = true; del.hidden = false;
        info.textContent = "محفوظ ✓" + (size ? " · " + sizeTxt(size) : "");
        info.className = "dl-info ok";
      } else if (state === "busy") {
        btn.disabled = true; btn.textContent = "بينزل…";
        info.textContent = "سيب الصفحة مفتوحة لحد ما يخلص";
      } else if (state === "nocs") {
        btn.disabled = true; btn.textContent = "تحميل الدرس أوفلاين";
        info.textContent = "حدّث الصفحة مرة واحدة عشان التحميل يشتغل";
      } else if (state === "fail") {
        btn.textContent = "تحميل الدرس أوفلاين";
        info.textContent = "التحميل ماحصلش — جرّب تاني";
        info.className = "dl-info warn";
      } else {
        btn.textContent = "تحميل الدرس أوفلاين";
        info.textContent = "";
      }
    }
    paint("idle");
    swAsk({ type: "media-status", url: url }).then(function (r) {
      if (r && r.cached) paint("cached", r.size);
      else if (!navigator.serviceWorker || !navigator.serviceWorker.controller) paint("nocs");
    });
    btn.addEventListener("click", function () {
      if (btn.disabled) return;
      paint("busy");
      swAsk({ type: "cache-media", url: url }, 900000).then(function (r) {
        if (r && r.type === "cached") paint("cached", r.size);
        else paint("fail");
      });
    });
    del.addEventListener("click", function () {
      del.disabled = true;
      swAsk({ type: "uncache-media", url: url }).then(function () { del.disabled = false; paint("idle"); });
    });
  }

  function bindAsk(lid) {
    var ab = $("#ask-open"), af = $("#ask-form"), fb = $("#ask-fb"), ta = $("#ask-q");
    if (!ab || !af || !ta) return;
    ab.addEventListener("click", function () {
      af.hidden = !af.hidden;
      if (!af.hidden) { fb.hidden = true; ta.focus(); }
    });
    af.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = String(ta.value || "").replace(/\s+/g, " ").trim();
      if (v.length < 5) {
        fb.hidden = false; fb.className = "ask-fb warn";
        fb.textContent = "اكتب سؤالك الأول (٥ حروف على الأقل).";
        return;
      }
      var n = addQuestion(lid, v);
      ta.value = ""; af.hidden = true;
      ab.textContent = "أسئلتي (" + n + ")";
      fb.hidden = false; fb.className = lastQuestionOk ? "ask-fb ok" : "ask-fb warn";
      fb.innerHTML = lastQuestionOk ? "اتسجل ✓ — هتلاقيه في <a href=\"#/questions\">أسئلتي</a>." : saveFailText();
    });
  }

  function renderQuestions() {
    var list = loadQuestions();
    var html = '<div class="hero" style="padding-bottom:0"><p class="kicker">أسئلتي</p>' +
      '<h1>الأسئلة اللي كتبتها</h1>' +
      '<p class="lede">كل سؤال بتحفظه من أي درس بيتجمع هنا. محفوظ في المتصفح ده، وبيتنقل مع كود نقل التقدم.</p></div>';
    if (!list.length) {
      html += '<p class="empty">مفيش أسئلة لسه. افتح أي درس ودوس «مش فاهم في الدرس ده؟».</p>';
    } else {
      html += '<p class="muted">' + list.length + ' سؤال</p><ul class="qlist">' + list.map(function (q) {
        var l = lessonById[q.lesson] || {};
        return '<li class="qcard">' +
          '<a class="q-l" href="#/lesson/' + esc(q.lesson) + '">' + esc(l.title || q.lesson) + '</a>' +
          '<p class="q-t">' + esc(q.q) + '</p>' +
          '<div class="q-f"><span>' + esc(qDate(q.at)) + '</span>' +
            '<button class="q-del" type="button" data-q="' + esc(q.id) + '">امسح</button></div></li>';
      }).join("") + '</ul>';
    }
    main.innerHTML = html;
    $$(".q-del").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-q");
        saveQuestions(loadQuestions().filter(function (x) { return x.id !== id; }));
        renderQuestions();
      });
    });
    window.scrollTo(0, 0);
  }

  function doneText(l) {
    if (lessonDone(l.id)) return "✓ الدرس ده مكتمل";
    var wt = wkTotal(l.id), wd = wkDone(l.id), et = (EX[l.id] || []).length, ed = exSolvedIn(l.id);
    if (!wt) return "الدرس ده لسه محتاج «حل معايا» تفاعلي — مش بيتحسب مكتمل";
    var bits = [];
    if (wd < wt) bits.push("حل معايا: " + wd + " من " + wt + " خطوة");
    if (ed < et) bits.push("التمارين: " + ed + " من " + et);
    return "ناقص " + bits.join(" · ");
  }

  function wkEqual(v, a) {
    var n = norm(v).replace(/[−–]/g, "-").replace(/[,\s]/g, "").replace(/جنيه|ج\.م|%/g, "");
    var x = parseFloat(n);
    if (isNaN(x)) return false;
    return Math.abs(x - a) < 0.005;
  }

  function bindWorked(lid) {
    var wrap = $(".worked.wk");
    if (!wrap) return;
    var st = wkStepsOf(lid) || [];
    function paint() {
      var b = $("#btn-done");
      if (b) { b.classList.toggle("is-done", lessonDone(lid)); b.textContent = doneText({ id: lid }); }
      var pill = $(".ex-pill");
      if (pill) pill.textContent = exSolvedIn(lid) + " من " + (EX[lid] || []).length + " تمرين محلول";
    }
    wrap.querySelectorAll(".wk-step").forEach(function (li) {
      var i = parseInt(li.getAttribute("data-i"), 10);
      var input = $(".wk-input", li), btn = $(".wk-check", li), fb = $(".wk-fb", li);
      if (!input || !btn) return;
      function run() {
        var val = input.value;
        if (!norm(val)) { fb.className = "wk-fb warn"; fb.textContent = "اكتب الرقم الأول."; return; }
        if (wkEqual(val, st[i].a)) {
          markWk(lid, i + 1);
          if (i + 1 >= st.length) markEx(lid, 0, false);
          var nxt = wrap.querySelectorAll(".wk-step")[i + 1];
          li.classList.remove("now"); li.classList.add("ok");
          li.innerHTML = '<div class="wk-q">' + st[i].q + '</div>' +
            '<div class="wk-val"><span class="wk-tick" aria-hidden="true">✓</span><b dir="ltr">' + wkNum(st[i].a) + '</b>' +
            (st[i].unit ? ' <span class="wk-unit">' + st[i].unit + '</span>' : '') + '</div>';
          if (nxt) {
            nxt.classList.remove("lock"); nxt.classList.add("now");
            var ni = $(".wk-input", nxt), nb = $(".wk-check", nxt);
            if (ni) ni.disabled = false; if (nb) nb.disabled = false;
            var nf = $(".wk-fb", nxt); if (nf) { nf.className = "wk-fb ok"; nf.textContent = "صح ✓ كمّل للخطوة اللي بعدها."; }
            if (ni) ni.focus();
          } else if (st[i].result !== undefined) {}
          if (i + 1 >= st.length) {
            var res = (EX[lid] || [])[0].wk.result;
            if (res && !$(".wk-res", wrap)) {
              var p = document.createElement("p");
              p.className = "ex-final wk-res";
              p.innerHTML = "<b>النتيجة:</b> " + res;
              wrap.appendChild(p);
            }
          }
          paint();
        } else {
          fb.className = "wk-fb no";
          fb.textContent = st[i].why || "الرقم مش مطابق — راجع الحساب وجرّب تاني.";
        }
      }
      btn.addEventListener("click", run);
      input.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); run(); } });
      input.addEventListener("input", function () { fb.className = "wk-fb"; fb.textContent = ""; });
    });
    var now = $(".wk-step.now .wk-input", wrap);
    if (now) now.focus();
  }

  function bindExercises(lid) {
    $$(".ex-item").forEach(function (item) {
      var key = item.getAttribute("data-ex").split("#");
      var idx = parseInt(key[1], 10);
      var e = (EX[lid] || [])[idx];
      if (!e) return;
      /* تمارين نوع t بترسم بـ TASKUI — مالها .ex-input، فبتتربط بالمحرك الجديد */
      if (e.t && window.TASKUI) { bindOneExercise(item, lid, idx); return; }
      var input = $(".ex-input", item);
      var fb = $(".ex-fb", item);
      var self = $(".ex-self", item);
      var toggle = $(".ex-toggle", item);
      var sol = $(".ex-sol", item);

      function solvedNow() {
        item.classList.add("solved");
        var q = $(".ex-q", item);
        if (q && !$(".ok-badge", q)) {
          var b = document.createElement("span");
          b.className = "ok-badge"; b.title = "محلول"; b.textContent = "✓";
          q.appendChild(b);
        }
        updatePill();
      }

      function updatePill() {
        var pill = $(".ex-pill");
        if (!pill) return;
        var list = EX[lid] || [];
        pill.textContent = exSolvedIn(lid) + " من " + list.length + " تمرين محلول";
      }

      function unlock() {
        if (!toggle) return;
        toggle.classList.remove("locked");
        toggle.disabled = false;
        toggle.innerHTML = "شوف الحل" + '<span aria-hidden="true">＋</span>';
      }

      function runCheck() {
        var val = input ? input.value : "";
        if (!norm(val)) { fb.className = "ex-fb warn"; fb.textContent = "اكتب إجابتك الأول، وبعدين اضغط تحقق."; return; }
        markTried(lid, idx);
        unlock();
        if (checkAnswer(e, val)) {
          fb.className = "ex-fb ok";
          fb.textContent = "صح ✓ إجابتك مطابقة.";
          input.classList.add("good");
          markEx(lid, idx, false);
          solvedNow();
        } else {
          fb.className = "ex-fb no";
          fb.textContent = "مش مطابق للحل. جرّب صيغة تانية، أو افتح الحل وقارن، وبعدها اضغط «حسبتها صح».";
          input.classList.add("bad");
          self.classList.add("show");
        }
      }

      var btnCheck = $(".ex-check", item);
      if (btnCheck) btnCheck.addEventListener("click", runCheck);
      if (input) {
        input.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); runCheck(); } });
        input.addEventListener("input", function () { input.classList.remove("good", "bad"); });
      }
      if (self) {
        self.addEventListener("click", function () {
          markEx(lid, idx, true);
          solvedNow();
          fb.className = "ex-fb ok";
          fb.textContent = lastSaveOk ? "اتسجلت كمحلولة ✓ (تحقق شخصي)." : saveFailText();
          self.classList.remove("show");
        });
      }
      if (toggle) {
        toggle.addEventListener("click", function () {
          if (toggle.disabled) return;
          var open = sol.classList.toggle("open");
          toggle.setAttribute("aria-expanded", open ? "true" : "false");
          toggle.firstChild.textContent = open ? "اقفل الحل" : "شوف الحل";
          if (open) self.classList.add("show");
        });
      }
    });
  }

  /* ================= التمارين ================= */
  function renderExercises() {
    var t = totals();
    var html = '<div class="hero" style="padding-bottom:0"><p class="kicker">تمارين عملية</p>' +
      '<h1>تمارين وحلول</h1>' +
      '<p class="lede">افتح مرحلتك، وكل درس بيفتح تمارينه لوحده. التصحيح فوري والحل خطوة بخطوة تحت كل تمرين.</p>' +
      '<p class="lede prog-line">محلول: <b>' + t.ex + '</b> من <b>' + t.exTotal + '</b> (الدروس الجاهزة)</p></div>';

    SITE.parts.forEach(function (p) {
      var lessons = p.lessons.filter(function (l) { return (EX[l.id] || []).length; });
      if (!lessons.length) return;
      var total = 0, done = 0, ready = 0;
      lessons.forEach(function (l) {
        total += (EX[l.id] || []).length;
        done += exSolvedIn(l.id);
        if (!l.planned) ready++;
      });
      html += '<section class="part ex-part" data-part="' + esc(p.id) + '">' +
        '<button class="ex-part-h" type="button" aria-expanded="false">' +
        '<span class="ex-part-t"><b>' + esc(p.step) + ' · ' + esc(p.title) + '</b>' +
        '<small>' + lessons.length + ' درس · ' + total + ' تمرين' + (ready ? '' : ' · الدروس لسه «قريب»') + '</small></span>' +
        '<span class="ex-part-b-badge"><b>' + done + '</b>/' + total + '<span class="chev" aria-hidden="true">⌄</span></span>' +
        '</button><div class="ex-part-b" hidden></div></section>';
    });

    html += '<p class="plan-note">التمارين على الأجزاء اللي لسه من غير فيديو مكتوبة كخطوات عملية على النظام، وبتتوسع مع إنتاج دروس الجزء.</p>';
    main.innerHTML = html;

    $$(".ex-part").forEach(function (sec) {
      var btn = $(".ex-part-h", sec), body = $(".ex-part-b", sec);
      var pid = sec.getAttribute("data-part");
      var part = SITE.parts.filter(function (x) { return x.id === pid; })[0];
      var built = false;
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        body.hidden = !open;
        sec.classList.toggle("open", open);
        if (open && !built) {
          built = true;
          var h = "";
          part.lessons.forEach(function (l) {
            var ex = EX[l.id] || [];
            if (!ex.length) return;
            var items = ex.map(function (e, i) { return exBlock(e, l.id, i); }).join("");
            var title = l.planned ? esc(l.title) + ' <span class="muted">(قريب)</span>'
              : '<a href="#/lesson/' + l.id + '">' + esc(l.title) + '</a>';
            h += '<div class="part sub"><div class="part-head"><h2>' + title + '</h2>' +
              '<span class="badge">' + exSolvedIn(l.id) + '/' + ex.length + ' محلول</span></div><div class="ex">' + items + '</div></div>';
          });
          body.innerHTML = h;
          [].forEach.call(body.querySelectorAll(".ex-item"), function (item) {
            var k = item.getAttribute("data-ex").split("#");
            bindOneExercise(item, k[0], parseInt(k[1], 10));
          });
        }
        if (open) {
          var y = sec.getBoundingClientRect().top + window.scrollY - 64;
          if (window.scrollY > y) window.scrollTo({ top: y, behavior: "smooth" });
        }
      });
    });
    window.scrollTo(0, 0);
  }

  function bindTask(item, lid, idx, e) {
    var box = $(".tk", item), fb = $(".ex-fb", item), self = $(".ex-self", item), toggle = $(".ex-toggle", item), sol = $(".ex-sol", item);
    var btn = box ? $(".tk-check", box) : null;
    $$(".tk-opt", box).forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".tk-opt", box).forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-checked", "false"); });
        b.classList.add("on"); b.setAttribute("aria-checked", "true");
      });
    });
    function paint() {
      item.classList.add("solved");
      var q = $(".ex-q", item);
      if (q && !$(".ok-badge", q)) {
        var b = document.createElement("span");
        b.className = "ok-badge"; b.title = "محلول"; b.textContent = "✓";
        q.appendChild(b);
      }
      var head = item.closest(".part");
      var badge = head ? $(".part-head .badge", head) : null;
      if (badge) badge.textContent = exSolvedIn(lid) + "/" + (EX[lid] || []).length + " محلول";
      var pill = $(".ex-pill");
      if (pill) pill.textContent = exSolvedIn(lid) + " من " + (EX[lid] || []).length + " تمرين محلول";
    }
    function unlock() {
      if (!toggle) return;
      toggle.disabled = false; toggle.classList.remove("locked");
      if (toggle.firstChild) toggle.firstChild.nodeValue = "شوف الحل";
    }
    if (btn) btn.addEventListener("click", function () {
      var r = window.TASKUI.check(e, box);
      if (r.state === "empty") { fb.className = "ex-fb warn"; fb.textContent = "لسه فيه خانة فاضية — كمّلها الأول."; return; }
      if (r.state === "ok") {
        fb.className = "ex-fb ok"; fb.textContent = "صح ✓";
        markEx(lid, idx, false); paint(); unlock();
      } else {
        fb.className = "ex-fb no";
        fb.textContent = "مش مظبوط في: " + r.wrong.join(" · ") + " — راجع الخانة دي.";
        unlock();
      }
    });
    if (toggle) toggle.addEventListener("click", function () {
      var open = !sol.classList.contains("show");
      sol.classList.toggle("show", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    if (self) self.addEventListener("click", function () {
      markEx(lid, idx, true); paint(); unlock();
      fb.className = lastSaveOk ? "ex-fb ok" : "ex-fb warn"; fb.textContent = lastSaveOk ? "اتسجلت محلولة ✓" : saveFailText();
    });
  }

  function bindOneExercise(item, lid, idx) {
    var e = (EX[lid] || [])[idx];
    if (!e) return;
    if (e.t && window.TASKUI) { bindTask(item, lid, idx, e); return; }
    var input = $(".ex-input", item), fb = $(".ex-fb", item), self = $(".ex-self", item), toggle = $(".ex-toggle", item), sol = $(".ex-sol", item);
    function paint() {
      item.classList.add("solved");
      var q = $(".ex-q", item);
      if (q && !$(".ok-badge", q)) {
        var b = document.createElement("span");
        b.className = "ok-badge"; b.title = "محلول"; b.textContent = "✓";
        q.appendChild(b);
      }
      var head = item.closest(".part");
      var badge = head ? $(".part-head .badge", head) : null;
      if (badge) badge.textContent = exSolvedIn(lid) + "/" + (EX[lid] || []).length + " محلول";
    }
    var btn = $(".ex-check", item);
    function unlock() {
      if (!toggle) return;
      toggle.classList.remove("locked");
      toggle.disabled = false;
      if (toggle.firstChild) toggle.firstChild.nodeValue = "شوف الحل";
    }
    if (btn) btn.addEventListener("click", function () {
      var val = input ? input.value : "";
      if (!norm(val)) { fb.className = "ex-fb warn"; fb.textContent = "اكتب إجابتك الأول، وبعدين اضغط تحقق."; return; }
      unlock();
      if (checkAnswer(e, val)) {
        fb.className = "ex-fb ok"; fb.textContent = "صح ✓ إجابتك مطابقة.";
        markEx(lid, idx, false); paint();
      } else {
        fb.className = "ex-fb no"; fb.textContent = "مش مطابق للحل. جرّب صيغة تانية أو افتح الحل.";
        self.classList.add("show");
      }
    });
    if (input) input.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); btn.click(); } });
    if (self) self.addEventListener("click", function () {
      markEx(lid, idx, true); paint(); unlock();
      fb.className = lastSaveOk ? "ex-fb ok" : "ex-fb warn"; fb.textContent = lastSaveOk ? "اتسجلت كمحلولة ✓ (تحقق شخصي)." : saveFailText();
      self.classList.remove("show");
    });
    if (toggle) toggle.addEventListener("click", function () {
      var open = sol.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.firstChild.textContent = open ? "اقفل الحل" : "شوف الحل";
      if (open) self.classList.add("show");
    });
  }

  /* ================= المصطلحات ================= */
  var glState = { q: "", letter: "" };

  function abbrTable() {
    var rows = window.ABBR || [];
    if (!rows.length) return "";
    var docs = rows.filter(function (a) { return a.g !== "heard"; });
    var heard = rows.filter(function (a) { return a.g === "heard"; });
    function tr(a) {
      return '<tr><td data-l="الكود"><b class="ab-k">' + esc(a.k) + '</b></td>' +
        '<td data-l="الإنجليزي">' + esc(a.en) + '</td>' +
        '<td data-l="المعنى">' + esc(a.ar) + '</td>' +
        '<td data-l="مثال">' + esc(a.ex) + '</td></tr>';
    }
    var head = '<thead><tr><th>الكود</th><th>الاختصار بالإنجليزي كامل</th><th>معناه بالعربي</th><th>مثال من مستندات دلتا</th></tr></thead>';
    return '<section class="abbr-sec" id="abbr">' +
      '<h2>اختصارات المستندات</h2>' +
      '<p class="abbr-lede">كل مستند في المنصة اسمه بيبدأ بكود من حرفين لتلاتة بيقول نوعه — زي TB-2026-11 يعني Trial Balance. الجدول ده بيفك كل كود، وتحته الاختصارات اللي هتسمعها في الحلقات والدفاتر اليدوية.</p>' +
      '<div class="abbr-wrap"><table class="abbr">' + head + '<tbody>' + docs.map(tr).join("") + '</tbody></table></div>' +
      (heard.length ? '<h3 class="abbr-h3">اختصارات هتسمعها في الشرح</h3>' +
        '<div class="abbr-wrap"><table class="abbr is-heard">' + head + '<tbody>' + heard.map(tr).join("") + '</tbody></table></div>' : "") +
      '</section>';
  }

  function renderGlossary(term) {
    glState = { q: term || "", letter: "", doc: "" };
    main.innerHTML = '<a class="back" href="#/" data-back="#/">→ رجوع</a>' +
      '<div class="hero" style="padding-bottom:0"><p class="kicker">مصطلحات</p>' +
      '<h1>قاموس المصطلحات المحاسبية</h1>' +
      '<p class="lede">' + GL.length + ' مصطلح إنجليزي: المعنى، التعريف، مثال من الورشة، الحساب اللي بيخصه، والغلطة الشائعة — ومربوط بالحلقة اللي بيظهر فيها.</p></div>' +
      abbrTable() +
      '<div class="tools-bar">' +
        '<input class="search" id="gl-search" type="search" placeholder="ابحث بالمصطلح أو المعنى العربي…" aria-label="بحث في المصطلحات">' +
        '<div class="letters" id="gl-letters" role="group" aria-label="فلتر بالحرف"></div>' +
      '</div>' +
      '<div class="gl-docs" id="gl-docs" role="group" aria-label="فلتر بالمستند">' +
        '<button type="button" data-doc="" aria-pressed="true">كل المستندات</button>' +
        GL_DOCS.map(function (d) { return '<button type="button" data-doc="' + d[0] + '" aria-pressed="false">' + d[1] + '</button>'; }).join("") +
      '</div>' +
      '<div class="gl-list" id="gl-list"></div>';

    if (term) {
      var q0 = document.getElementById("gl-search");
      if (q0) q0.value = term;
    }

    var AR_ORDER = "أبتثجحخدذرزسشصضطظعغفقكلمنهوي";
    function arFirst(v) {
      var ch = String(v || "").trim().charAt(0);
      if (!/[\u0600-\u06FF]/.test(ch)) return "";
      if ("آأإٱ".indexOf(ch) >= 0) return "أ";
      if (ch === "ة") return "ه";
      if (ch === "ى") return "ي";
      return ch;
    }
    var arSet = {}, enSet = {};
    GL.forEach(function (g) {
      var a = arFirst(g.ar);
      if (a) arSet[a] = true;
      var t = String(g.t || "").trim().charAt(0).toUpperCase();
      if (/[A-Z]/.test(t)) enSet[t] = true;
    });
    function lettersRow(id, label, chars) {
      return '<div class="letters" id="' + id + '" role="group" aria-label="' + label + '">' +
        '<button type="button" data-letter="" aria-pressed="true">الكل</button>' +
        chars.map(function (ch) {
          return '<button type="button" data-letter="' + ch + '" aria-pressed="false">' + ch + '</button>';
        }).join("") + '</div>';
    }
    $("#gl-letters").innerHTML =
      lettersRow("gl-letters-ar", "فلتر بالحرف العربي", AR_ORDER.split("").filter(function (c) { return arSet[c]; })) +
      lettersRow("gl-letters-en", "فلتر بالحرف الإنجليزي", Object.keys(enSet).sort());

    function paint() {
      var q = glState.q.trim().toLowerCase();
      var out = GL.filter(function (g) {
        if (glState.letter) {
          var L = glState.letter;
          var okLetter = /[\u0600-\u06FF]/.test(L)
            ? arFirst(g.ar) === L
            : String(g.t || "").trim().charAt(0).toUpperCase() === L;
          if (!okLetter) return false;
        }
        if (glState.doc && glDocOf(g) !== glState.doc) return false;
        if (!q) return true;
        var hay = [g.t, g.ar, g.ex, g.definition, g.def, g.mean, g.meaning, g.example, g.account, g.acc, g.mistake, g.wrong, g.common]
          .filter(function (x) { return x; }).join(" ").toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      $("#gl-list").innerHTML = out.map(function (g) {
        var refs = refsOf(g);
        var ref = refs.map(function (id) {
          var lesson = lessonById[id];
          if (!lesson) return "";
          return lesson.planned ? esc(lesson.title) + ' · خطة درس' : '<a href="#/lesson/' + lesson.id + '">' + esc(lesson.title) + '</a>';
        }).filter(function (x) { return x; }).join(' · ');
        var def = g.definition || g.defAr || g.def || g.mean || g.meaning || "";
        var ex = g.example || g.ex2 || g.ex || "";
        var acc = g.account || g.acc || "";
        var mis = g.mistake || g.wrong || g.common || "";
        var accCode = (String(acc).match(/\d{4}/) || [""])[0];
        var meta = (ex ? '<div class="gl-row"><span>مثال من الورشة</span><p>' + esc(ex) + '</p></div>' : "") +
          (acc && acc !== "—" ? '<div class="gl-row acc"><span>الحساب</span><p>' + (accCode ? '<b class="gl-code">' + esc(accCode) + '</b> ' : "") + esc(String(acc).replace(/^\d{4}\s*[—-]\s*/, "")) + '</p></div>' : "") +
          (mis ? '<div class="gl-row bad"><span>الغلطة الشائعة</span><p>' + esc(mis) + '</p></div>' : "");
        var see = (g.see && g.see.length) ? '<div class="gl-see">شوف كمان: ' + g.see.map(function (x) { return '<b>' + esc(x) + '</b>'; }).join(" · ") + '</div>' : "";
        return '<div class="gl" data-doc="' + glDocOf(g) + '"><div class="term">' +
          '<b class="hl">' + esc(g.t) + '</b>' +
          (g.ar ? '<span class="arrow">←</span><span class="hl-ar">' + esc(g.ar) + '</span>' : "") +
          (g._en ? '<i class="gl-en">EN</i>' : "") + '</div>' +
          (def ? '<div class="gl-def">' + esc(def) + '</div>' : "") +
          (meta ? '<div class="gl-meta">' + meta + '</div>' : "") +
          (!def && !meta && ex ? '<div class="mean">' + esc(ex) + '</div>' : "") + see +
          (ref ? '<span class="src">' + ref + '</span>' : "") + '</div>';
      }).join("") || '<p class="empty">مفيش مصطلح مطابق. جرّب كلمة تانية.</p>';
    }

    $("#gl-search").addEventListener("input", function (e) { glState.q = e.target.value; paint(); });
    var docsBar = document.getElementById("gl-docs");
    if (docsBar) docsBar.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-doc]");
      if (!b) return;
      glState.doc = b.getAttribute("data-doc");
      [].forEach.call(docsBar.querySelectorAll("button"), function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      paint();
    });
    $("#gl-letters").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-letter]");
      if (!b) return;
      glState.letter = b.getAttribute("data-letter");
      $$("#gl-letters button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      paint();
    });
    paint();
    if (term) {
      /* رابط مصطلح مباشر: ننزل على القايمة المفلترة بدل ما المستخدم يفضل فوق ومش شايف حاجة */
      var gl = document.getElementById("gl-list");
      if (gl) gl.scrollIntoView({ block: "start" });
    } else {
      window.scrollTo(0, 0);
    }
  }

  /* ================= صفحة التقدم ================= */
  /* النقل بين الأجهزة بقى في transfer.js (كود مضغوط + QR + ملف + دمج بالأحدث) */

  function examLine() {
    var st = window.EXAM ? window.EXAM.stats() : null;
    if (!st || !st.count) return "لسه ماعملتش امتحان. 20 سؤال من بنك أسئلة المرحلة، بمؤقت، ومراجعة سؤال سؤال بعد التسليم.";
    return "أحسن نتيجة: " + st.best.score + " من " + st.best.total + " (" + st.best.pct + "%) · آخر امتحان: " + st.last.pct + "% · عدد الامتحانات: " + st.count;
  }

  function renderProgress() {
    var qs = String(location.hash || "");
    if (window.TRANSFER && /[?&]d=/.test(qs) && !window.__tmsImporting && !window.__tmsImportOk) {
      /* مفيش استيراد أوتوماتيك من لينك: بنسأل الأول */
      main.innerHTML = '<div class="hero" style="padding-bottom:0"><p class="kicker">نقل تقدم</p>' +
        '<h1>اللينك ده فيه تقدم جاهز للنقل</h1>' +
        '<p class="lede">مش هيتنقل حاجة غير لما توافق. لو وافقت، بيتضاف تقدم الدروس والتمارين اللي في اللينك على اللي عندك — من غير ما يقلّل أي حاجة، ومش بينقل أسئلتك ولا نتايج الامتحانات.</p></div>' +
        '<div class="section-head"><h2>تنقل التقدم؟</h2></div>' +
        '<p style="display:flex;gap:10px;flex-wrap:wrap">' +
          '<button class="btn primary" type="button" id="imp-yes">استورد التقدم</button>' +
          '<button class="btn" type="button" id="imp-no">استخدم تقدمي الحالي</button></p>';
      var yes = document.getElementById("imp-yes"), no = document.getElementById("imp-no");
      if (yes) yes.addEventListener("click", function () {
        window.__tmsImportOk = 1;
        window.__tmsImporting = 1;
        window.TRANSFER.autoImport().then(function (st) {
          window.__tmsImporting = 0; window.__tmsImported = st; renderProgress();
        }, function () { window.__tmsImporting = 0; renderProgress(); });
      });
      if (no) no.addEventListener("click", function () {
        try { history.replaceState(null, "", location.pathname + location.search + "#/progress"); } catch (e) {}
        renderProgress();
      });
      return;
    }

    var t = totals();
    var rows = SITE.parts.map(function (p) {
      var av = p.lessons.filter(function (l) { return !l.planned; });
      var dn = av.filter(function (l) { return lessonDone(l.id); }).length;
      var items = av.map(function (l) {
        var exN = (EX[l.id] || []).length, exD = exSolvedIn(l.id);
        return '<li class="pr-row' + (lessonDone(l.id) ? " ok" : "") + '">' +
          '<a href="#/lesson/' + l.id + '"><span class="pr-num">' + l.num + '</span>' +
          '<span class="pr-t">' + esc(l.title) + '</span>' +
          '<span class="pr-ex">' + (exN ? exD + '/' + exN : "—") + '</span>' +
          '<span class="pr-st">' + (lessonDone(l.id) ? "✓" : "•") + '</span></a></li>';
      }).join("");
      return '<section class="part"><div class="part-head"><h2>' + esc(p.step) + ' · ' + esc(p.title) + '</h2>' +
        '<span class="badge">' + dn + '/' + av.length + '</span></div><ul class="pr-list">' + items + '</ul></section>';
    }).join("");

    main.innerHTML =
      '<div class="hero" style="padding-bottom:8px"><p class="kicker">تقدمك</p><h1>تقدّمك في المسار</h1>' +
        '<p class="lede">محفوظ في المتصفح ده، وبيفضل موجود بعد ما تقفل وتفتح. خد نسخة على جهاز تاني عشان تضمنه.</p></div>' +
      '<div class="prog-card big">' +
        '<svg width="0" height="0" aria-hidden="true"><defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#8B5CF6"/><stop offset="100%" stop-color="#E0329E"/></linearGradient></defs></svg>' +
        ring(t.pct, 124, 11) +
        '<div class="prog-txt"><strong>' + t.lessons + ' من ' + t.lessonsTotal + ' حلقة</strong>' +
          '<span class="prog-line">' + t.ex + ' من ' + t.exTotal + ' تمرين محلول</span>' +
          '<span class="bar"><i style="width:' + t.pct + '%"></i></span></div>' +
      '</div>' +
      '<div class="x-card"><h2 class="x-h">امتحن نفسك</h2>' +
        '<p class="x-note">' + examLine() + '</p>' +
        '<div class="x-acts"><a class="btn primary" href="#/exam">امتحن نفسك</a>' +
          '<a class="x-link" href="#/portfolio">ملف الإنجاز ←</a></div>' +
      '</div>' +
      '<div class="x-card"><h2 class="x-h">أسئلتي</h2>' +
        '<p class="x-note">' + (loadQuestions().length ? loadQuestions().length + ' سؤال محفوظ من الدروس.' : 'لسه مفيش أسئلة — من أي درس دوس «مش فاهم في الدرس ده؟».') + '</p>' +
        '<div class="x-acts"><a class="btn primary" href="#/questions">افتح أسئلتي</a></div>' +
      '</div>' +
      '<div class="transfer" id="tr-panel"></div>' +
      '<button class="btn ghost tr-reset" id="tr-reset" type="button">تصفير التقدم</button>' + rows;

    if (window.TRANSFER) {
      window.__afterImport = function () { setTimeout(renderProgress, 40); };
      window.TRANSFER.renderPanel($("#tr-panel"));
      if (window.__tmsImported) { window.__tmsImported = null; window.TRANSFER.refresh(); }
    } else {
      $("#tr-panel").innerHTML = '<h2>نقل التقدم</h2><p class="muted">محتاج تحدّث الصفحة (Ctrl+R) عشان جزء النقل يتحمّل.</p>';
    }
    $("#tr-reset").addEventListener("click", function () {
      if (!confirm("هتمسح كل التقدم المحفوظ على المتصفح ده — الدروس والتمارين ونتايج الامتحانات. متأكد؟")) return;
      state = emptyState(); save();
      try {
        ["tms.exam.v1", "tms.questions.v1", "tms.video.v1"].forEach(function (k) { localStorage.removeItem(k); });
      } catch (e) { }
      if (window.EXAM && window.EXAM.reset) { try { window.EXAM.reset(); } catch (e) { } }
      renderProgress();
    });
    window.scrollTo(0, 0);
  }


  /* ================= ملف الشركة ================= */
  function money2(n) { var v = Number(n) || 0; var s = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 }); return (v < 0 ? "-" : "") + s; }

  function companyFileHtml() {
    var C = window.COMPANY;
    if (!C) return '<div class="hero"><h1>ملف الشركة لسه بيتحمّل</h1></div>';
    var tb = C.trialBalance(C.refEntries);
    var is = C.incomeStatement(C.refEntries);
    var bs = C.balanceSheet(C.refEntries);

    var tbRows = tb.rows.map(function (r) {
      return '<tr><td class="c-code">' + r.code + '</td><td>' + esc(r.name) + '</td><td class="c-num">' + (r.debit ? money2(r.debit) : "—") + '</td><td class="c-num">' + (r.credit ? money2(r.credit) : "—") + '</td></tr>';
    }).join("");

    var entRows = C.refEntries.map(function (e) {
      var lines = e.lines.map(function (l) {
        var acc = C.accounts[l[0]];
        return '<div class="ce-line"><span>' + esc(acc ? acc.name : l[0]) + '</span><span class="c-num">' + (l[1] ? money2(l[1]) + " مدين" : money2(l[2]) + " دائن") + '</span></div>';
      }).join("");
      return '<details class="ce"><summary><b>' + esc(e.id) + '</b> · ' + esc(e.desc) + '<span class="ce-date">' + e.date + '</span></summary>' + lines + '</details>';
    }).join("");

    return '<div class="hero" style="padding-bottom:0"><p class="kicker">ملف الشركة</p><h1>' + esc(C.data.name) + '</h1>' +
        '<p class="lede">كل اللي هتشتغل عليه في الشهر ده في مكان واحد: القيود والدفاتر والقوائم، وآخر حاجة تكتب القيد بإيدك.</p></div>' +

      '<section class="co-sec"><h2>1 · نظرة سريعة</h2>' +
        '<p class="ctx">ده ملف الشركة اللي هتشتغل عليه: نشاطها وحجمها وحالة الشهر — لو الشهر مقفول مش هتقدر تسجل فيه.</p>' +
        '<p class="co-id">' + esc(C.data.activity) + ' · ' + esc(C.data.address) + '<br>س.ت ' + esc(C.data.cr) + ' · تسجيل ضريبي ' + esc(C.data.taxId) + ' · ض.ق.م ' + C.data.vat + '٪ · ' + esc(C.data.period) + '</p>' +
        '<div class="co-kpis">' +
          '<div class="kpi"><span>إجمالي الأصول</span><b>' + money2(bs.assets) + '</b></div>' +
          '<div class="kpi"><span>الالتزامات</span><b>' + money2(bs.liabilities) + '</b></div>' +
          '<div class="kpi"><span>حقوق الملكية</span><b>' + money2(bs.equity) + '</b></div>' +
          '<div class="kpi"><span>صافي الشهر</span><b class="' + (bs.net < 0 ? "neg" : "pos") + '">' + money2(bs.net) + '</b></div>' +
        '</div></section>' +

      '<section class="co-sec"><h2>2 · القيود</h2>' +
        '<p class="ctx">كل عملية في الشهر بترجع لمستندها: اضغط أي قيد تشوف طرفيه، وبعدين تكتبه بنفسك في الترحيل.</p>' +
        entRows + '</section>' +

      '<section class="co-sec"><h2>3 · الدفاتر</h2>' +
        '<p class="ctx">بعد ما تتسجل القيود، بتترحّل على الأستاذ، وميزان المراجعة تحت بيقولك الدفاتر متوازنة ولا لأ قبل أي قائمة.</p>' +
        '<table class="co-table"><thead><tr><th>الكود</th><th>الحساب</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' + tbRows + '</tbody>' +
        '<tfoot><tr><td></td><td>الإجمالي</td><td class="c-num">' + money2(tb.totalDebit) + '</td><td class="c-num">' + money2(tb.totalCredit) + '</td></tr></tfoot></table>' +
        '<p class="co-note ' + (tb.balanced ? "ok" : "no") + '">' + (tb.balanced ? "الميزان متوازن ✓" : "الميزان فيه فرق " + money2(tb.diff)) + '</p></section>' +

      '<section class="co-sec"><h2>4 · القوائم</h2>' +
        '<p class="ctx">من الميزان بتطلع القوائم: قائمة الدخل بتقول كسبت ولا خسرت، والمركز المالي بيقول ملكك وواجبك.</p>' +
        '<h3 class="co-sub">قائمة الدخل</h3><ul class="co-list">' +
          '<li><span>المبيعات</span><b>' + money2(is.sales) + '</b></li>' +
          '<li><span>مردودات المبيعات</span><b>-' + money2(is.salesReturns) + '</b></li>' +
          '<li class="strong"><span>صافي المبيعات</span><b>' + money2(is.netSales) + '</b></li>' +
          '<li><span>تكلفة البضاعة المباعة</span><b>-' + money2(is.cogs) + '</b></li>' +
          '<li class="strong"><span>إجمالي الربح</span><b>' + money2(is.gross) + '</b></li>' +
          '<li><span>مصروفات تشغيلية</span><b>-' + money2(is.opex) + '</b></li>' +
          '<li class="strong"><span>صافي الربح / (الخسارة)</span><b class="' + (is.net < 0 ? "neg" : "pos") + '">' + money2(is.net) + '</b></li>' +
        '</ul>' +
        '<h3 class="co-sub">المركز المالي</h3><ul class="co-list">' +
          '<li><span>إجمالي الأصول</span><b>' + money2(bs.assets) + '</b></li>' +
          '<li><span>إجمالي الالتزامات</span><b>' + money2(bs.liabilities) + '</b></li>' +
          '<li><span>حقوق الملكية قبل نتيجة الشهر</span><b>' + money2(bs.capitalEquity) + '</b></li>' +
          '<li><span>نتيجة الشهر</span><b class="' + (bs.net < 0 ? "neg" : "pos") + '">' + money2(bs.net) + '</b></li>' +
          '<li class="strong"><span>الأصول − (الالتزامات + حقوق الملكية)</span><b>' + money2(bs.diff) + '</b></li>' +
        '</ul><p class="co-note ' + (Math.abs(bs.diff) < 0.01 ? "ok" : "no") + '">' + (Math.abs(bs.diff) < 0.01 ? "الميزانية متوازنة ✓" : "فيه فرق " + money2(bs.diff)) + '</p></section>' +

      '<section class="co-sec"><h2>5 · الترحيل</h2>' +
        '<p class="ctx">هنا بتشتغل بإيدك: تكتب القيد سطرين وتختار الحساب والطرف والمبلغ، والمنصة بتصحح بس — أي طريقة ترحيل صحيحة مقبولة.</p>' +
        '<a class="btn primary wide" href="#/journal">اشتغل</a></section>';
  }

  function renderCompany() {
    main.innerHTML = companyFileHtml();
    window.scrollTo(0, 0);
  }

  function renderJournal() {
    main.innerHTML = '<div id="journal-root"></div>';
    if (window.COMPANY_UI) window.COMPANY_UI.render(document.getElementById("journal-root"));
    window.scrollTo(0, 0);
  }

  function renderWorkshop(id) {
    main.innerHTML = '<div id="workshop-root"></div>';
    var root = document.getElementById("workshop-root");
    if (window.WORKSHOP_UI) window.WORKSHOP_UI.render(root, id || "");
    else root.innerHTML = '<div class="hero"><p class="kicker">ورشة الشركة</p><h1>قريب</h1>' +
      '<p class="lede">بنجهّز مستندات الشهر. الورشة بتفتح قريب.</p></div>';
    window.scrollTo(0, 0);
  }

  /* ================= الصفحات التلاتة الجديدة ================= */
  function renderStart() {
    main.innerHTML = '<div id="start-root"></div>';
    var root = document.getElementById("start-root");
    if (window.STARTHERE) window.STARTHERE.render(root);
    else root.innerHTML = '<div class="hero"><h1>الخطة لسه بتتحمّل</h1></div>';
    window.scrollTo(0, 0);
  }

  function renderExam() {
    main.innerHTML = '<div id="exam-root"></div>';
    var root = document.getElementById("exam-root");
    if (window.EXAM) window.EXAM.render(root);
    else root.innerHTML = '<div class="hero"><h1>الامتحان لسه بيتحمّل</h1></div>';
    window.scrollTo(0, 0);
  }

  function renderPortfolio() {
    main.innerHTML = '<div id="pf-root"></div>';
    var root = document.getElementById("pf-root");
    if (window.PORTFOLIO) window.PORTFOLIO.render(root);
    else root.innerHTML = '<div class="hero"><h1>الملف لسه بيتحمّل</h1></div>';
    window.scrollTo(0, 0);
  }

  function renderNotFound() {
    main.innerHTML = '<div class="hero"><h1>الصفحة مش موجودة</h1><p class="lede">الرابط غلط أو الدرس اتشال.</p>' +
      '<p><a class="continue" style="display:inline-flex" href="#/" data-back="#/"><span class="txt"><strong>رجوع للمسار</strong></span></a></p></div>';
  }

  /* ================= واجهة عامة لصفحات: ابدأ من هنا · امتحن نفسك · ملف الإنجاز ================= */
  window.PLATFORM = {
    site: SITE,
    ex: EX,
    lessons: LESSONS,
    available: function () { return available; },
    lessonById: function (id) { return lessonById[id]; },
    lessonDone: lessonDone,
    exSolved: exSolved,
    exSolvedIn: exSolvedIn,
    totals: totals,
    markEx: markEx,
    esc: esc,
    norm: norm
  };

  /* ================= الراوتر ================= */
  var main = $("#main");

  function setNav(name) {
    $$(".site-nav a, .tabbar a").forEach(function (a) {
      if (a.getAttribute("data-nav") === name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function setBack(target) {
    var b = document.getElementById("head-back");
    if (!b) return;
    if (!target) { b.hidden = true; b.removeAttribute("data-back"); return; }
    b.hidden = false;
    b.setAttribute("data-back", target);
  }

  function route() {
    state = loadState();   /* التقدم ممكن يكون اتغيّر من برّه (نقل/استيراد) */
    if (window.NAV) { NAV.save(); NAV.sync(); NAV.reset(); }
    var h = location.hash.replace(/^#\/?/, "");
    if (h.indexOf("?") >= 0) h = h.slice(0, h.indexOf("?"));
    var parts = h.split("/");
    var backTo = "";
    if (!h) { renderHome(); setNav("home"); }
    else if (parts[0] === "path") { renderPath(); setNav("path"); }
    else if (parts[0] === "lesson" && parts[1]) { renderLesson(parts[1]); setNav("path"); backTo = "#/path"; }
    else if (parts[0] === "exercises") { renderExercises(); setNav("exercises"); }
    else if (parts[0] === "library" || parts[0] === "glossary") { renderGlossary(parts[1] ? decodeURIComponent(parts[1]) : ""); setNav("library"); backTo = "#/"; }
    else if (parts[0] === "progress") { renderProgress(); setNav("progress"); }
    else if (parts[0] === "questions") { renderQuestions(); setNav("progress"); backTo = "#/progress"; }
    else if (parts[0] === "start") { renderStart(); setNav("start"); backTo = "#/"; }
    else if (parts[0] === "exam") { renderExam(); setNav("exam"); backTo = "#/"; }
    else if (parts[0] === "portfolio") { renderPortfolio(); setNav("portfolio"); backTo = "#/"; }
    else if (parts[0] === "company") { renderCompany(); setNav("company"); backTo = "#/workshop"; }
    else if (parts[0] === "journal") { renderJournal(); setNav("company"); backTo = "#/workshop"; }
    else if (parts[0] === "workshop") { renderWorkshop(parts[1]); setNav("workshop"); backTo = parts[1] ? "#/workshop" : "#/"; }
    else { renderNotFound(); setNav(""); backTo = "#/"; }
    setBack(backTo);
    document.body.classList.remove("route-in");
    void document.body.offsetWidth;
    document.body.classList.add("route-in");
    if (window.NAV) NAV.after();
  }

  /* تكبير صور المستندات */
  (function () {
    var z = document.getElementById("zoom");
    if (!z) return;
    var zi = z.querySelector("img");
    function closeZoom() { z.hidden = true; zi.removeAttribute("src"); document.body.style.overflow = ""; }
    document.addEventListener("click", function (ev) {
      var img = ev.target.closest("[data-zoom]");
      if (img) {
        zi.src = img.getAttribute("data-zoom"); z.hidden = false; document.body.style.overflow = "hidden";
        if (window.NAV) NAV.push("zoom", closeZoom);
        return;
      }
      if (ev.target === z || ev.target.closest(".zoom-x")) {
        if (window.NAV && NAV.top() === "zoom") NAV.close(); else closeZoom();
      }
    });
    /* زرار رجوع حقيقي: بيرجع للصفحة اللي قبله في الموقع، مش بيبنى مدخل جديد */
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("[data-back]");
      if (!b) return;
      ev.preventDefault();
      var to = b.getAttribute("data-back");
      if (window.NAV) NAV.back(to); else if (to) location.hash = to;
    });
  })();

  window.COMPANY_FILE_HTML = function () { return companyFileHtml(); };
  window.addEventListener("hashchange", route);
  route();
})();
