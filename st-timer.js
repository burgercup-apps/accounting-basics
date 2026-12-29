/* تمرين بالوقت: إقفال شهر بمؤقت. */
(function () {
  "use strict";
  var DEF = {
    t1: {
      title: "إقفال شهر دلتا — نوفمبر ٢٠٢٦",
      minutes: 120,
      note: "المؤقت بيشتغل لما تدوس «ابدأ». علّم على كل بند تخلصه. الهدف: ٨ بنود من ١١ في ساعتين.",
      steps: [
        "مطابقة كشف البنك مع الدفاتر وإعداد مذكرة التسوية",
        "تسجيل مصاريف البنك غير المسجلة في الدفاتر",
        "جرد المخزون ومطابقته بدفاتر المخازن",
        "قيد المصروفات المستحقة (كهربا/مياه/إيجار آخر الشهر)",
        "قيد المصروفات المقدمة (تأمين/إيجار مدفوع مقدمًا)",
        "حساب وإثبات إهلاك الشهر للأصول",
        "تسوية ض.ق.م: مخرجات − مدخلات وإثبات المستحق",
        "مسير الرواتب وقيد الاستحقاق (راتب + تأمينات + ضريبة)",
        "مراجعة ميزان المراجعة بعد التسويات",
        "إعداد قائمة الدخل والميزانية من الميزان بمعادلات",
        "تسليم ملف واحد: القوائم + الميزان + المذكرة + ورقة التسويات"
      ]
    }
  };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  window.STAGE_TIMER = DEF;
  window.TIMER = {
    render: function (slot, lid) {
      var d = DEF[lid];
      if (!d) { slot.innerHTML = ""; return; }
      var left = d.minutes * 60, running = false, tick = null;
      slot.innerHTML = '<div class="tmr">' +
        '<div class="tmr-top"><span class="tmr-clock" id="tmr-clock">02:00:00</span>' +
        '<button class="tmr-btn" id="tmr-start" type="button">ابدأ</button>' +
        '<button class="tmr-btn ghost" id="tmr-reset" type="button">تصفير</button>' +
        '<span class="tmr-prog" id="tmr-prog">٠ من ' + d.steps.length + '</span></div>' +
        '<p class="tmr-note">' + esc(d.note) + '</p>' +
        '<ol class="tmr-list">' + d.steps.map(function (s, i) {
          return '<li><input type="checkbox" id="tmr-' + i + '" data-i="' + i + '"><label for="tmr-' + i + '">' + esc(s) + '</label></li>';
        }).join("") + '</ol>' +
        '<p class="tmr-note" id="tmr-msg" role="status" aria-live="polite"></p>' +
        '</div>';

      var clock = slot.querySelector("#tmr-clock");
      var prog = slot.querySelector("#tmr-prog");
      var msg = slot.querySelector("#tmr-msg");
      var startBtn = slot.querySelector("#tmr-start");

      function paint() {
        var h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
        clock.textContent = (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
        clock.classList.toggle("warn", left <= 600);
      }
      function count() {
        var boxes = slot.querySelectorAll('input[type="checkbox"]');
        var n = 0; boxes.forEach(function (b) { if (b.checked) n++; });
        prog.textContent = n + " من " + d.steps.length;
        if (n === d.steps.length) msg.textContent = "خلصت كل البنود — سجل وقتك النهائي وقارنه بالهدف.";
      }
      startBtn.addEventListener("click", function () {
        if (running) { clearInterval(tick); running = false; startBtn.textContent = "كمّل"; return; }
        running = true; startBtn.textContent = "إيقاف مؤقت";
        tick = setInterval(function () {
          left--; paint();
          if (left <= 0) {
            clearInterval(tick); running = false; startBtn.textContent = "خلص الوقت";
            msg.textContent = "خلص الوقت. علّم على اللي خلصته، وراجع البنود اللي واخدة وقت أكتر من اللازم.";
          }
        }, 1000);
      });
      slot.querySelector("#tmr-reset").addEventListener("click", function () {
        clearInterval(tick); running = false; left = d.minutes * 60; startBtn.textContent = "ابدأ";
        slot.querySelectorAll('input[type="checkbox"]').forEach(function (b) { b.checked = false; });
        paint(); count(); msg.textContent = "";
      });
      slot.querySelectorAll('input[type="checkbox"]').forEach(function (b) { b.addEventListener("change", count); });
      paint(); count();
    }
  };
})();
