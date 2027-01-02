/* حركة المنصة — مرحلة أ. JS صغير: بيعلّم العناصر اللي هتظهر، وبيراقب التمرير. */
(function () {
  "use strict";
  var reduce = false;
  try { reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { }
  var saveData = false;
  try { saveData = !!(navigator.connection && navigator.connection.saveData); } catch (e) { }
  if (reduce || saveData) return;           /* مش بنلمس حاجة: الصفحة ثابتة زي ما هي */
  document.documentElement.classList.add("motion");

  var SEL = ".lesson-card,.pstage,.smap,.x-card,.stepc,.continue,.rs-home,.stage-l li,.lterms,.abbr-row";
  var io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  }

  function arm(root) {
    var list = (root || document).querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.classList.contains("reveal")) continue;
      /* العناصر اللي جوه أكورديون مقفول مش بنلمسها: بتظهر عادي لما المستخدم يفتحه */
      if (el.offsetParent === null) continue;
      el.classList.add("reveal");
      if (io) io.observe(el); else el.classList.add("in");
    }
  }

  /* أمان: أي عنصر لسه مخفي وهو في الشاشة بعد ثانيتين بيتكشف غصب — عشان مفيش محتوى يضيع */
  function sweep() {
    var list = document.querySelectorAll(".reveal:not(.in)");
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) list[i].classList.add("in");
    }
  }
  setTimeout(sweep, 1800);
  window.MOTION = { arm: arm };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { arm(); });
  else arm();

  /* كل صفحة بتترسم من جديد (SPA) — نعيد التسليح بعد كل تغيير في المسار */
  window.addEventListener("hashchange", function () { setTimeout(function () { arm(); }, 30); });
})();
