/* شرائح الدروس — ٧٣ درس × ٨ شرائح في slides/<key>/s01..s08.png.
   الدرس اللي ملوش شرائح مابيتحطش له أي بلوك (مفيش مساحة فاضية). */
(function () {
  "use strict";
  var KEYS = ("l0 l1 l2 l3 l4 l5 l6 l7 l8 l9 l10 l11 l12 l13 l14 l15 l16 l17 l18 l19 l20 l21 l22 l23 l24 l25 l26 l27 l28 l29 " +
    "o1 o2 o3 o4 o5 o6 o7 o8 o9 o10 o11 o12 o13 o14 o15 o16 o17 o18 o19 o20 prj1 prj2 prj3 " +
    "x1 x2 x3 x4 x5 x6 x7 x8 x9 x10 x11 x12 x13 " +
    "m1 m2 m3 m4 d1 q1 t1").split(" ");
  var SET = {};
  KEYS.forEach(function (k) { if (k) SET[k] = 1; });
  var AR = ["١", "٢", "٣", "٤", "٥", "٦", "٧", "٨"];
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function html(id) {
    var out = "";
    for (var i = 1; i <= 8; i++) {
      var src = "slides/" + id + "-s" + pad(i) + ".png";
      out += '<button class="slide-th" type="button" data-zoom="' + src + '" aria-label="شريحة ' + AR[i - 1] + '">' +
        '<img src="' + src + '" loading="lazy" decoding="async" alt="شريحة ' + AR[i - 1] + '" onerror="var s=this.closest(\'.slides-sec\'); if(s){s.remove();}">' +
        '<span class="slide-n">' + AR[i - 1] + '</span></button>';
    }
    return '<div class="slides-sec" id="slides-sec">' +
      '<p class="slides-h"><b>شرائح الدرس</b><span>٨ شرائح · دوس على أي شريحة تكبّرها</span></p>' +
      '<div class="slides-strip">' + out + '</div></div>';
  }
  window.SLIDES = {
    keys: KEYS,
    has: function (id) { return !!SET[id]; },
    html: html
  };
})();
