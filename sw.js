/* أوفلاين — الموقع يفتح من غير نت بعد أول زيارة.
   بيخزّن الصفحة والأكواد والصور، والفيديوهات بتتخزن لما تفتح الدرس أو تدوس «حمّل المرحلة للطريق». */
var CACHE = 'acc-offline-v2';
var CORE = [
  'index.html',
  'style.css',
  'st.css',
  'theme-base.css',
  'theme-2.css',
  'workshop.css',
  'theme-3.css',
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
  'data-ex-extra.js',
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
  'data-plan.js',
  'data-workshop.js',
  'data-workshop-en.js',
  'nav.js',
  'workshop.js',
  'app.js',
  'transfer.js',
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () { });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function save(req, res) {
  if (!res || !res.ok) return res;
  var cp = res.clone();
  caches.open(CACHE).then(function (c) { c.put(req, cp); });
  return res;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  var isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1;
  if (isPage) {
    e.respondWith(fetch(req).then(function (r) { return save(req, r); }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match('index.html', { ignoreSearch: true });
      });
    }));
    return;
  }

  var ranged = !!req.headers.get('range');
  if (ranged) {
    /* فيديو بيطلب جزء: من النت، ولو مفيش نت نرجّع الملف المخزّن كامل */
    e.respondWith(fetch(req).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || Response.error(); });
    }));
    return;
  }

  var heavy = /\.(mp4|jpg|jpeg|png|webp|mp3)$/i.test(url.pathname);
  if (heavy) {
    /* فيديو/صورة: من الكاش الأول — مش منطقي ننزّلها كل مرة */
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (r) { return save(req, r); });
    }));
    return;
  }

  /* كود وستايل: من النت الأول عشان التحديثات توصل، ولو مفيش نت من الكاش */
  e.respondWith(fetch(req).then(function (r) { return save(req, r); }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || Response.error(); });
  }));
});

/* تحميل درس واحد أوفلاين: تخزين/مسح/استعلام عن ملف فيديو بعينه */
self.addEventListener('message', function (e) {
  var d = e.data || {};
  var port = e.ports && e.ports[0];
  function reply(o) { if (port) port.postMessage(o); else if (e.source) e.source.postMessage(o); }
  if (!d.url) return;
  if (d.type === 'media-status') {
    e.waitUntil(caches.open(CACHE).then(function (c) { return c.match(d.url, { ignoreSearch: true }); }).then(function (hit) {
      reply({ type: 'media-status', url: d.url, cached: !!hit, size: hit ? Number(hit.headers.get('content-length') || 0) : 0 });
    }).catch(function () { reply({ type: 'media-status', url: d.url, cached: false, size: 0 }); }));
    return;
  }
  if (d.type === 'cache-media') {
    e.waitUntil(caches.open(CACHE).then(function (c) {
      return fetch(new Request(d.url, { cache: 'reload' })).then(function (r) {
        if (!r || !r.ok) throw new Error('http ' + (r ? r.status : 'fail'));
        var size = Number(r.headers.get('content-length') || 0);
        return c.put(d.url, r.clone()).then(function () { reply({ type: 'cached', url: d.url, size: size }); });
      });
    }).catch(function (err) { reply({ type: 'cache-fail', url: d.url, error: String(err && err.message || err) }); }));
    return;
  }
  if (d.type === 'uncache-media') {
    e.waitUntil(caches.open(CACHE).then(function (c) { return c.delete(d.url); }).then(function () {
      reply({ type: 'uncached', url: d.url });
    }).catch(function () { reply({ type: 'uncached', url: d.url }); }));
  }
});
