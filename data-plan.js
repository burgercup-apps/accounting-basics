/* حارس الإطلاق: كل درس لسه ما اتعملش بالنظام الجديد يبقى «قريب» — من غير فيديو ولا ملخص.
   الدروس الكاملة بس هي اللي بتفضل مفتوحة. لو درس جديد اتضاف، بيتحط هنا في KEEP بعد ما يتنشر. */
(function () {
  var KEEP = { l0: 1, l2: 1, l3: 1, l17: 1, l4: 1 };
  var S = window.SITE;
  if (!S || !S.parts) return;
  S.parts.forEach(function (p) {
    (p.lessons || []).forEach(function (l) {
      if (KEEP[l.id]) return;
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
