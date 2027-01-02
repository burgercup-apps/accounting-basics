(function () {
  "use strict";

  var AR = ["١","٢","٣","٤","٥","٦","٧","٨"];
  var AR_DIG = "٠١٢٣٤٥٦٧٨٩";
  var STAGGER_MS = 50;
  var SWIPE_MIN = 40;

  var CSS = [
    "@keyframes slidesThumbIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}",
    ".slides-strip .slide-th{animation:slidesThumbIn .28s ease-out both}",
    ".slides-lb-img{transform-origin:center center;width:auto !important;max-width:96vw !important;max-height:86vh !important;margin:6vh auto 0;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.45)}",
    ".zoom .slides-lb-img{width:auto}",
    ".slides-lb-nav{position:absolute;top:50%;margin-top:-22px;z-index:2;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(10,25,63,.55);color:#fff;font-size:28px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}",
    ".slides-lb-nav:disabled{opacity:.3;cursor:default}",
    ".slides-lb-nav:focus-visible{outline:2px solid #fff;outline-offset:2px}",
    ".slides-lb-next{left:12px}",
    ".slides-lb-prev{right:12px}",
    ".slides-lb-count{position:absolute;top:14px;left:50%;transform:translateX(-50%);z-index:2;background:rgba(10,25,63,.6);color:#fff;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;direction:rtl;white-space:nowrap}",
    "@media (prefers-reduced-motion: reduce){.slides-strip .slide-th{animation:none !important}.slides-lb-img{transition:none !important}}"
  ].join("");

  var ui = null;      // {z, img, next, prev, count}
  var list = [];
  var idx = 0;
  var busy = false;
  var timers = [];

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_DIG.charAt(+d); });
  }


  function reduced() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function closestEl(el, sel) {
    while (el && el.nodeType === 1) {
      var m = el.matches || el.msMatchesSelector || el.webkitMatchesSelector;
      if (m && m.call(el, sel)) return el;
      el = el.parentNode;
    }
    return null;
  }

  function getZ() { return document.getElementById("zoom"); }

  function injectCSS() {
    if (document.getElementById("slides-style")) return;
    var s = document.createElement("style");
    s.id = "slides-style";
    s.appendChild(document.createTextNode(CSS));
    document.head.appendChild(s);
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function clearTimers() {
    while (timers.length) clearTimeout(timers.pop());
  }


  function mkBtn(cls, label, inner) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "slides-lb-nav " + cls;
    b.setAttribute("aria-label", label);
    b.innerHTML = inner;
    return b;
  }

  function sync() {
    if (!ui) return;
    var n = list.length;
    var multi = n > 1;
    ui.count.textContent = arNum(idx + 1) + " / " + arNum(n);
    ui.count.style.display = multi ? "" : "none";
    ui.next.style.display = multi ? "" : "none";
    ui.prev.style.display = multi ? "" : "none";
    ui.next.disabled = idx >= n - 1;   // الزرار اللي على الشمال بصرياً = التالي
    ui.prev.disabled = idx <= 0;       // الزرار اللي على اليمين = السابق
  }

  function ensureUI(z) {
    if (ui && ui.z === z) return ui;
    var img = z.querySelector("img");
    if (!img) return null;
    img.classList.add("slides-lb-img");

    var next = mkBtn("slides-lb-next", "الشريحة التالية", "&lsaquo;");
    var prev = mkBtn("slides-lb-prev", "الشريحة السابقة", "&rsaquo;");
    var count = document.createElement("span");
    count.className = "slides-lb-count";
    z.appendChild(next);

    z.appendChild(prev);
    z.appendChild(count);

    next.addEventListener("click", function (e) { e.stopPropagation(); go(1); });
    prev.addEventListener("click", function (e) { e.stopPropagation(); go(-1); });

    // سحب على الموبايل: من اليمين لليسار = التالي (اللي على الشمال)
    var sx = null, sy = null;
    z.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { sx = null; return; }
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    z.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var t = e.changedTouches[0];
      var dx = t.clientX - sx;
      var dy = t.clientY - sy;
      sx = null;
      if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      go(dx < 0 ? 1 : -1);
    }, { passive: true });

    ui = { z: z, img: img, next: next, prev: prev, count: count };
    return ui;
  }

  function open(z, srcs, start) {
    var u = ensureUI(z);
    if (!u) return;
    clearTimers();
    busy = false;

    list = srcs;
    idx = start;

    var img = u.img;
    img.onload = null;
    img.src = list[idx];
    sync();
    z.hidden = false;
    document.body.style.overflow = "hidden";

    if (reduced()) {
      img.style.transition = "none";
      img.style.transform = "none";
      img.style.opacity = "1";
    } else {
      img.style.transition = "none";
      img.style.transform = "scale(.92)";
      img.style.opacity = "0";
      void img.offsetWidth;
      img.style.transition = "opacity .2s ease-out, transform .2s ease-out";
      img.style.transform = "none";
      img.style.opacity = "1";
    }
  }

  function close() {
    if (!ui) return;
    clearTimers();
    busy = false;
    ui.img.onload = null;
    ui.z.hidden = true;
    ui.img.removeAttribute("src");

    document.body.style.overflow = "";
  }

  function go(dir) {
    if (!ui || ui.z.hidden || busy || list.length < 2) return;
    var n = idx + dir;
    if (n < 0 || n >= list.length) return;
    idx = n;
    sync();

    var img = ui.img;
    var src = list[n];

    if (reduced()) {
      img.src = src;
      return;
    }

    busy = true;
    // dir > 0 = التالي = الشريحة بتطلع لليسار (فيزيائياً)
    var out = dir > 0 ? -30 : 30;
    img.style.transition = "opacity .15s ease-out, transform .15s ease-out";
    img.style.opacity = "0";
    img.style.transform = "translateX(" + out + "px)";

    later(function () {
      if (!ui || ui.z.hidden) { busy = false; return; }
      var revealed = false;
      var reveal = function () {
        if (revealed) return;
        revealed = true;
        if (!ui || ui.z.hidden) { busy = false; return; }

        img.style.transition = "opacity .2s ease-out, transform .2s ease-out";
        img.style.transform = "none";
        img.style.opacity = "1";
        busy = false;
      };
      img.style.transition = "none";
      img.style.transform = "translateX(" + (-out) + "px)";
      img.onload = reveal;
      img.src = src;
      if (img.complete && img.naturalWidth) reveal();
      else later(reveal, 500);
    }, 150);
  }

  function html(id) {
    var out = "";
    for (var i = 1; i <= 8; i++) {
      var src = "slides/" + id + "-s" + pad(i) + ".png";
      out += '<button class="slide-th" type="button" data-zoom="' + src + '" style="animation-delay:' + ((i - 1) * STAGGER_MS) + 'ms" aria-label="شريحة ' + AR[i - 1] + '">' +
        '<img src="' + src + '" loading="lazy" decoding="async" alt="شريحة ' + AR[i - 1] + '" onerror="var s=this.closest(\'.slides-sec\'); if(s){s.remove();}">' +
        '<span class="slide-n">' + AR[i - 1] + '</span></button>';
    }
    return '<div class="slides-sec" id="slides-sec">' +
      '<p class="slides-h"><b>شرائح الدرس</b><span>٨ شرائح · دوس على أي شريحة تكبّرها</span></p>' +
      '<div class="slides-strip">' + out + '</div></div>';
  }

  // الاعتراض في مرحلة الـcapture عشان app.js ما يفتحش الصورة الواحدة
  document.addEventListener("click", function (ev) {
    var btn = closestEl(ev.target, ".slide-th");
    if (!btn || !btn.parentNode || !btn.parentNode.classList.contains("slides-strip")) return;
    var z = getZ();

    if (!z || !ensureUI(z)) return;
    ev.preventDefault();
    ev.stopPropagation();

    var buttons = btn.parentNode.querySelectorAll(".slide-th");
    var srcs = [];
    var start = 0;
    for (var i = 0; i < buttons.length; i++) {
      srcs.push(buttons[i].getAttribute("data-zoom"));
      if (buttons[i] === btn) start = i;
    }
    open(z, srcs, start);
  }, true);

  document.addEventListener("keydown", function (ev) {
    if (!ui || ui.z.hidden) return;
    if (ev.key === "Escape" || ev.key === "Esc") { close(); return; }
    if (ev.key === "ArrowLeft") { ev.preventDefault(); go(1); }   // يسار = التالي (RTL)
    else if (ev.key === "ArrowRight") { ev.preventDefault(); go(-1); }
  });

  injectCSS();

  var KEYS = ("l0 l1 l2 l3 l4 l5 l6 l7 l8 l9 l10 l11 l12 l13 l14 l15 l16 l17 l18 l19 l20 l21 l22 l23 l24 l25 l26 l27 l28 l29 o1 o2 o3 o4 o5 o6 o7 o8 o9 o10 o11 o12 o13 o14 o15 o16 o17 o18 o19 o20 prj1 prj2 prj3 x1 x2 x3 x4 x5 x6 x7 x8 x9 x10 x11 x12 x13 m1 m2 m3 m4 d1 q1 t1").split(" ");
  var SET = {};
  for (var ki = 0; ki < KEYS.length; ki++) { if (KEYS[ki]) SET[KEYS[ki]] = 1; }

  window.SLIDES = {
    keys: KEYS,
    has: function (id) { return !!SET[id]; },
    html: html
  };
})();
