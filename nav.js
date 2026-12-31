/* الرجوع — طبقات جوه الصفحة + زرار رجوع الأندرويد
   كل حاجة بتفتح جوه الصفحة (بوب-أب مصطلح، تبويب، ورقة مستند، تكبير، فورم ترحيل)
   بتتسجل في التاريخ، فزرار الرجوع بيقفلها بدل ما يخرج من الموقع. */
(function () {
  if (window.NAV) return;
  var layers = [];              // {name, depth, close}
  var cur = 0, prev = 0;
  var restoreNext = false;
  var lastHash = location.hash;
  var scrolls = {};

  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) {}

  function st() { return (history.state && typeof history.state === "object") ? history.state : {}; }
  function put(s) { try { history.replaceState(s, "", location.href); } catch (e) {} }

  /* بيتنادى من الراوتر في أول كل تنقل: بيثبّت عمق المدخل الحالي */
  function sync() {
    var s = st();
    var d = (typeof s.__d === "number") ? s.__d : (prev + 1);
    cur = prev = d;
    s.__app = 1; s.__d = d;
    put(s);
    lastHash = location.hash;
    return d;
  }

  function push(name, close) {
    var d = cur + 1;
    layers.push({ name: name, depth: d, close: close || null });
    try { history.pushState({ __app: 1, __d: d, __layer: name }, "", location.href); } catch (e) {}
    cur = prev = d;
  }

  function dropTop() {          /* اقفل من غير ما تلمس التاريخ */
    var L = layers.pop();
    if (!L) return false;
    if (L.close) { try { L.close(); } catch (e) {} }
    return true;
  }

  function closeTop() {         /* اقفل واشيل مدخل التاريخ بتاعه */
    var L = layers[layers.length - 1];
    if (!L) return false;
    var d = L.depth;
    dropTop();
    if (d === cur) { prev = cur; try { history.back(); } catch (e) {} }
    return true;
  }

  function reset() { while (layers.length) dropTop(); }

  function back(fallback) {
    if (layers.length) { closeTop(); return; }
    if (cur > 1) { try { history.back(); return; } catch (e) {} }
    if (fallback) location.hash = fallback;
  }

  window.addEventListener("popstate", function (ev) {
    var s = ev.state || {};
    var d = (typeof s.__d === "number") ? s.__d : 0;
    cur = prev = d;
    restoreNext = (location.hash !== lastHash);
    while (layers.length && layers[layers.length - 1].depth > d) dropTop();
  });

  window.NAV = {
    sync: sync,
    save: function () { scrolls[cur] = window.scrollY || 0; },
    after: function () {
      if (!restoreNext) return;
      restoreNext = false;
      var y = scrolls[cur] || 0;
      try { requestAnimationFrame(function () { window.scrollTo(0, y); }); } catch (e) {}
    },
    push: push,
    close: closeTop,
    drop: dropTop,
    reset: reset,
    back: back,
    top: function () { var L = layers[layers.length - 1]; return L ? L.name : ""; },
    depth: function () { return cur; }
  };
})();
