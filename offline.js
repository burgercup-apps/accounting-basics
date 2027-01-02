/* أوفلاين — تسجيل الـ service worker + مؤشر «مفيش نت» + زرار «تحميل المرحلة أوفلاين» */
(function () {
  "use strict";
  var SW = "sw.js";
  var CACHE = "acc-media-v1";   /* نفس كاش الميديا في sw.js — مش كاش الكود */

  /* ---------- التسجيل ---------- */
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    try {
      navigator.serviceWorker.register(SW).catch(function () { });
    } catch (e) { }
  }

  /* ---------- مؤشر الحالة ---------- */
  function pill() {
    var p = document.getElementById("off-pill");
    if (!p) {
      p = document.createElement("div");
      p.id = "off-pill";
      p.className = "off-pill";
      p.setAttribute("role", "status");
      p.setAttribute("aria-live", "polite");
      document.body.appendChild(p);
    }
    return p;
  }
  function paintNet() {
    var p = pill();
    var off = navigator.onLine === false;
    p.hidden = !off;
    p.innerHTML = off ? '<span class="off-dot"></span> مفيش نت — بتقرا من النسخة المحفوظة' : "";
    document.body.classList.toggle("is-offline", off);
  }
  window.addEventListener("online", paintNet);
  window.addEventListener("offline", paintNet);
  if (document.readyState !== "loading") paintNet();
  else document.addEventListener("DOMContentLoaded", paintNet);

  /* ---------- «حمّل المرحلة للطريق» ---------- */
  function stageFiles(partId) {
    var out = [];
    var S = window.SITE;
    if (!S || !S.parts) return out;
    S.parts.forEach(function (p) {
      if (p.id !== partId) return;
      (p.lessons || []).forEach(function (l) {
        if (l.planned) return;
        if (l.video) out.push(l.video);
        if (l.poster) out.push(l.poster);
      });
    });
    return out;
  }

  function human(b) {
    if (b > 1048576) return (b / 1048576).toFixed(1) + " م.ب";
    return Math.max(1, Math.round(b / 1024)) + " ك.ب";
  }

  function download(partId, btn) {
    if (!("caches" in window)) { btn.textContent = "المتصفح مش بيدعم الحفظ"; return; }
    var files = stageFiles(partId);
    var label = btn.getAttribute("data-label") || "تحميل المرحلة أوفلاين";
    if (!files.length) { btn.textContent = "مفيش فيديوهات في المرحلة دي لسه"; return; }
    btn.disabled = true;
    btn.classList.remove("done");
    var done = 0, bytes = 0, failed = 0;
    caches.open(CACHE).then(function (c) {
      return files.reduce(function (chain, f) {
        return chain.then(function () {
          btn.textContent = "بينزّل… " + done + " من " + files.length;
          return fetch(f, { cache: "reload" }).then(function (r) {
            if (!r.ok) throw new Error("http " + r.status);
            var size = Number(r.headers.get("content-length") || 0);
            return c.put(f, r.clone()).then(function () {
              done++; bytes += size;
              btn.textContent = "بينزّل… " + done + " من " + files.length + " · " + human(bytes);
            });
          }).catch(function () { failed++; });
        });
      }, Promise.resolve());
    }).then(function () {
      btn.disabled = false;
      if (failed) {
        /* مفيش نجاح مزيف: لو جزء فشل بنقول الحقيقة */
        btn.classList.remove("done");
        btn.textContent = "ناقص " + failed + " من " + files.length + " ملف — دوس تاني وأنا أكمل";
        return;
      }
      btn.classList.add("done");
      btn.textContent = "✓ المرحلة محفوظة للطريق (" + human(bytes) + ")";
      try { localStorage.setItem("off.stage." + partId, String(Date.now())); } catch (e) { }
    }).catch(function () {
      btn.disabled = false;
      btn.classList.remove("done");
      btn.textContent = label;
    });
  }

  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-dl-stage]");
    if (!b) return;
    ev.preventDefault();
    download(b.getAttribute("data-dl-stage"), b);
  });

  window.OFFLINE = { download: download, files: stageFiles };
})();
