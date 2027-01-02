/* أوفلاين — الموقع يفتح من غير نت بعد أول زيارة.
   كاشين منفصلين: كاش الكود (بيتبدّل مع كل تحديث) وكاش الفيديوهات (بيعيش لوحده، التحديث مش بيمسحه). */
var CODE = 'acc-code-v3';
var MEDIA = 'acc-media-v1';
var KEEP = 'acc-media-keep';   /* مفاتيح الفيديوهات اللي المستخدم طلب يحمّلها — التقليم بيتخطاها */
var MEDIA_MAX = 60;            /* أقصى عدد ملفات فيديو/صور في كاش الميديا */
var CORE = [
  'index.html',
  'style.css',
  'st.css',
  'theme-base.css',
  'theme-2.css',
  'theme-3.css',
  'workshop.css',
  'pages.css',
  'motion.css',
  'visuals.css',
  'data.js',
  'company.js',
  'company-ui.js',
  'data-exercises.js',
  'data-glossary.js',
  'data-odoo.js',
  'data-exercises-odoo.js',
  'data-glossary-odoo.js',
  'data-glossary-en.js',
  'practice.js',
  'st-data.js',
  'st-exercises.js',
  'data-l23-29.js',
  'data-ex-l24-29.js',
  'data-ex-batch1.js',
  'data-ex-extra.js',
  'topup-questions.js',
  'questions-new-14-lessons.js',
  'questions-merge.js',
  'data-wk.js',
  'data-wk-odoo.js',
  'data-wk2.js',
  'data-wk3.js',
  'st-glossary.js',
  'st-sheets.js',
  'st-sheet.js',
  'st-sheet-ui.js',
  'st-practice.js',
  'st-interviews.js',
  'st-timer.js',
  'tasks.js',
  'data-l0.js',
  'data-renumber.js',
  'data-content-extra.js',
  'data-plan.js',
  'data-workshop.js',
  'data-workshop-en.js',
  'nav.js',
  'workshop.js',
  'app.js',
  'motion.js',
  'visuals.js',
  'transfer.js',
  'exam.js',
  'offline.js',
  'start.js',
  'portfolio.js',
];

/* مفتاح الكاش: نفس المسار من غير ?v= — عشان تحديث النسخة يكتب فوق القديم مش يكرر */
function keyFor(url) {
  var u = new URL(url, location.origin);
  u.searchParams.delete('v');
  var q = u.searchParams.toString();
  return u.origin + u.pathname + (q ? '?' + q : '');
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CODE).then(function (c) {
    return Promise.all(CORE.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () { });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    /* بنمسح كاش الكود القديم بس. كاش الفيديوهات مالوش دعوة بالتحديث */
    return Promise.all(ks.filter(function (k) {
      return k !== CODE && k !== MEDIA && k.indexOf('acc-media') !== 0;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function saveCode(req, res) {
  if (!res || !res.ok) return res;
  var cp = res.clone();
  caches.open(CODE).then(function (c) { c.put(keyFor(req.url), cp); }).catch(function () { });
  return res;
}

function saveMedia(url, res) {
  if (!res || !res.ok) return res;
  var cp = res.clone();
  caches.open(MEDIA).then(function (c) {
    return c.put(keyFor(url), cp).then(function () { return trim(); });
  }).catch(function () { });
  return res;
}

/* علامة «محفوظ بطلب المستخدم» — عشان التقليم ميمسحش اللي الطالب حمّله للسفر */
function keepMark(url) {
  return caches.open(KEEP).then(function (c) { return c.put(keyFor(url), new Response('keep')); });
}
function keepDrop(url) {
  return caches.open(KEEP).then(function (c) { return c.delete(keyFor(url)); });
}
function keptSet() {
  return caches.open(KEEP).then(function (c) { return c.keys(); })
    .then(function (ks) { return ks.map(function (r) { return r.url; }); })
    .catch(function () { return []; });
}

/* تقليم كاش الميديا: الأقدم بيتشال لما نعدّي الحد — بس المعلَّم «محفوظ» بيتخطى */
function trim() {
  return Promise.all([caches.open(MEDIA), keptSet()]).then(function (res) {
    var c = res[0], kept = res[1] || [];
    return c.keys().then(function (ks) {
      var free = ks.filter(function (r) { return kept.indexOf(r.url) < 0; });
      if (free.length <= MEDIA_MAX) return;
      var extra = free.slice(0, free.length - MEDIA_MAX);
      return Promise.all(extra.map(function (k) { return c.delete(k); }));
    });
  }).catch(function () { });
}

/* رد 206 من الملف المخزّن كامل — السيك على iPhone محتاج Partial Content */
function rangeFromCached(req, hit) {
  return hit.blob().then(function (blob) {
    var size = blob.size;
    var m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
    var start = 0, end = size - 1;
    if (m) {
      if (m[1] === '' && m[2]) start = Math.max(0, size - Number(m[2]));
      else start = Math.min(Number(m[1] || 0), size - 1);
      if (m[1] !== '' && m[2]) end = Math.min(Number(m[2]), size - 1);
    }
    if (start >= size) {
      return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    }
    var slice = blob.slice(start, end + 1);
    return new Response(slice, {
      status: 206,
      statusText: 'Partial Content',
      headers: {
        'Content-Type': hit.headers.get('content-type') || 'video/mp4',
        'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
        'Content-Length': String(end - start + 1),
        'Accept-Ranges': 'bytes',
      },
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  var key = keyFor(req.url);

  var isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1;
  if (isPage) {
    e.respondWith(fetch(req).then(function (r) { return saveCode(req, r); }).catch(function () {
      return caches.match(key).then(function (hit) {
        return hit || caches.match('index.html');
      });
    }));
    return;
  }

  var ranged = !!req.headers.get('range');
  if (ranged) {
    e.respondWith(fetch(req).catch(function () {
      return caches.open(MEDIA).then(function (c) { return c.match(key); }).then(function (hit) {
        if (!hit) return Response.error();
        return rangeFromCached(req, hit);
      });
    }));
    return;
  }

  var heavy = /\.(mp4|jpg|jpeg|png|webp|mp3)$/i.test(url.pathname);
  if (heavy) {
    e.respondWith(caches.open(MEDIA).then(function (c) { return c.match(key); }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (r) { return saveMedia(req.url, r); });
    }));
    return;
  }

  /* كود وستايل: من النت الأول عشان التحديثات توصل، ولو مفيش نت من الكاش */
  e.respondWith(fetch(req).then(function (r) { return saveCode(req, r); }).catch(function () {
    return caches.match(key).then(function (hit) { return hit || Response.error(); });
  }));
});

/* تحميل درس واحد أوفلاين: تخزين/مسح/استعلام عن ملف فيديو بعينه */
self.addEventListener('message', function (e) {
  var d = e.data || {};
  var port = e.ports && e.ports[0];
  function reply(o) { if (port) port.postMessage(o); else if (e.source) e.source.postMessage(o); }
  if (!d.url) return;
  var key = keyFor(d.url);
  if (d.type === 'media-status') {
    e.waitUntil(caches.open(MEDIA).then(function (c) { return c.match(key); }).then(function (hit) {
      reply({ type: 'media-status', url: d.url, cached: !!hit, size: hit ? Number(hit.headers.get('content-length') || 0) : 0 });
    }).catch(function () { reply({ type: 'media-status', url: d.url, cached: false, size: 0 }); }));
    return;
  }
  if (d.type === 'cache-media') {
    e.waitUntil(caches.open(MEDIA).then(function (c) {
      return fetch(new Request(d.url, { cache: 'reload' })).then(function (r) {
        if (!r || !r.ok) throw new Error('http ' + (r ? r.status : 'fail'));
        var size = Number(r.headers.get('content-length') || 0);
        return c.put(key, r.clone()).then(function () { return keepMark(d.url); }).then(function () { return trim(); }).then(function () {
          reply({ type: 'cached', url: d.url, size: size });
        });
      });
    }).catch(function (err) { reply({ type: 'cache-fail', url: d.url, error: String(err && err.message || err) }); }));
    return;
  }
  if (d.type === 'uncache-media') {
    e.waitUntil(caches.open(MEDIA).then(function (c) { return c.delete(key); }).then(function () { return keepDrop(d.url); }).then(function () {
      reply({ type: 'uncached', url: d.url });
    }).catch(function () { reply({ type: 'uncached', url: d.url }); }));
  }
});
