/* حارس الإطلاق: الدرس بيفتح لوحده أول ما يبقى ليه فيديو متسجل فعلاً في بياناته.
   اللي لسه من غير فيديو بيظهر «قريب» — من غير فيديو ولا ملخص.
   مفيش قايمة يدوية هنا: أي درس اتضاف له video بيتفتح تلقائي. */
(function () {
  var S = window.SITE;
  if (!S || !S.parts) return;
  S.parts.forEach(function (p) {
    (p.lessons || []).forEach(function (l) {
      var ready = !!(l.video && String(l.video).trim());
      if (ready) { l.planned = false; return; }
      l.planned = true;
      if (!l.desc) {
        var d = String(l.summary || l.title || "").split(".")[0].trim();
        if (d.length > 110) d = d.slice(0, 107).replace(/[ ،]+$/, "") + "…";
        l.desc = d;
      }
      delete l.video;
      delete l.poster;
      delete l.duration;
      delete l.summary;
      delete l.points;
    });
  });
})();
