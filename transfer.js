/* نقل التقدم بين الأجهزة · كود مضغوط + QR + ملف نسخة احتياطية.
   بيغطي كل حاجة محفوظة في المتصفح:
   - tms.progress.v2 (الدروس + التمارين + خطوات الورشة)
   - tms.company.v1 (ملف الشركة: القيود + الأستاذ + الميزان)
   - ws.v1.entries.<الورشة> (إجابات الورشة)
   - ws.v1.postingSeen.<الورشة> (الترحيل)
   الكود: JSON → deflate-raw → base64url، وبيبدأ بـ A3 (أو A3r لو المتصفح مش بيدعم الضغط). */
(function () {
  "use strict";

  var PKEY = "tms.progress.v2";
  var CKEY = "tms.company.v1";
  var WKEY = "ws.v1.entries";
  var SKEY = "ws.v1.postingSeen";
  var BKEY = "tms.backup.v1";
  var XKEY = "tms.transfer.v1";
  var WORKSHOPS = ["delta", "northbridge"];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsJSON(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function num(x) { var n = Number(x); return isNaN(n) ? 0 : n; }

  /* ================= جمع الحالة ================= */
  function workshopIds() {
    var out = WORKSHOPS.slice();
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || "";
        if (k.indexOf(WKEY + ".") === 0) {
          var id = k.slice(WKEY.length + 1);
          if (out.indexOf(id) < 0) out.push(id);
        }
      }
    } catch (e) {}
    return out;
  }

  var KNOWN = [PKEY, CKEY, BKEY, XKEY];

  /* أي مفتاح تاني في المتصفح بيبدأ بـtms. (زي الامتحان وخطة «ابدأ من هنا») بيتنقل زي ما هو */
  function extraKeys() {
    var out = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || "";
        if (k.indexOf("tms.") !== 0) continue;
        if (KNOWN.indexOf(k) >= 0) continue;
        out[k] = lsGet(k);
      }
    } catch (e) {}
    return out;
  }
  function stampOf(raw) {
    try {
      var v = JSON.parse(raw || "null");
      if (!v || typeof v !== "object") return 0;
      return Math.max(num(v.at), num(v.updated), num(v.t), num(v.best && v.best.at), num(v.last && v.last.at));
    } catch (e) { return 0; }
  }

  function collect() {
    var p = lsJSON(PKEY, {}) || {};
    var out = { v: 4, t: Date.now(), L: [], E: [], W: [], C: null, S: [], P: [], K: extraKeys() };
    var lessons = p.lessons || {}, ex = p.ex || {}, wk = p.wk || {}, wkAt = p.wkAt || {};

    Object.keys(lessons).forEach(function (id) {
      var l = lessons[id];
      if (l && l.done) out.L.push([id, num(l.at)]);
    });
    Object.keys(ex).forEach(function (k) {
      var e = ex[k];
      if (e && e.solved) out.E.push([k, num(e.at), e.self ? 1 : 0]);
    });
    Object.keys(wk).forEach(function (id) {
      var n = num(wk[id]);
      if (n > 0) out.W.push([id, n, num(wkAt[id])]);
    });

    var c = lsJSON(CKEY, null);
    if (c && ((c.entries && c.entries.length) || (c.ledgerChecks && Object.keys(c.ledgerChecks).length) || (c.tb && (c.tb.d || c.tb.c)))) {
      out.C = {
        t: num(c.at),
        e: (c.entries || []).map(function (e) {
          return [e.date || "", e.doc || "", e.desc || "", (e.lines || []).map(function (l) {
            return [l[0] || "", num(l[1]), num(l[2])];
          })];
        }),
        l: Object.keys(c.ledgerChecks || {}).map(function (k) {
          var v = c.ledgerChecks[k] || {};
          return [k, v.ok ? 1 : 0, v.value == null ? "" : String(v.value)];
        }),
        b: [(c.tb && c.tb.d) || "", (c.tb && c.tb.c) || ""]
      };
    }

    workshopIds().forEach(function (wid) {
      var list = lsJSON(WKEY + "." + wid, []);
      if (Array.isArray(list) && list.length) {
        out.S.push([wid, list.filter(function (e) { return e && e.id; }).map(function (e) {
          var lines = (e.lines || []).map(function (l) { return [l.account || l.a || "", num(l.debit), num(l.credit)]; });
          var post = e.postedLines ? e.postedLines.map(function (l) {
            return [l.account || l.a || "", num(l.debit), num(l.credit), l.i == null ? null : num(l.i)];
          }) : null;
          return [e.id, e.posted ? 1 : 0, lines, post, e.partial ? 1 : 0];
        })]);
      }
      if (lsGet(SKEY + "." + wid) === "1") out.P.push(wid);
    });
    return out;
  }

  /* ================= ضغط وفك ================= */
  function b64u(bytes) {
    var s = "", i;
    for (i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function unb64u(str) {
    var s = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function pack(obj) {
    var json = JSON.stringify(obj);
    var bytes = new TextEncoder().encode(json);
    if (typeof CompressionStream === "function") {
      var cs = new CompressionStream("deflate-raw");
      var stream = new Blob([bytes]).stream().pipeThrough(cs);
      return new Response(stream).arrayBuffer().then(function (buf) {
        return "A3" + b64u(new Uint8Array(buf));
      }).catch(function () { return "A3r" + b64u(bytes); });
    }
    return Promise.resolve("A3r" + b64u(bytes));
  }

  function decodeLegacy(code) {
    // النسخة القديمة: base64 لـ {v:2, lessons:[ids], ex:[keys]}
    var txt;
    try { txt = decodeURIComponent(escape(atob(String(code).trim()))); } catch (e) { return null; }
    var d;
    try { d = JSON.parse(txt); } catch (e) { return null; }
    if (!d || !d.v) return null;
    var out = { v: 3, t: num(d.at) || 0, L: [], E: [], W: [], C: null, S: [], P: [], legacy: 1 };
    (d.lessons || []).forEach(function (id) { out.L.push([String(id), 0]); });
    (d.ex || []).forEach(function (k) { out.E.push([String(k), 0, 0]); });
    return out;
  }

  function unpack(code) {
    var s = String(code || "").trim().replace(/\s+/g, "");
    if (!s) return Promise.reject("الكود فاضي.");
    if (s.indexOf("A3r") === 0) {
      try { return Promise.resolve(JSON.parse(new TextDecoder().decode(unb64u(s.slice(3))))); }
      catch (e) { return Promise.reject("الكود مش مقروء. اتأكد إنك نسخته كامل."); }
    }
    if (s.indexOf("A3") === 0) {
      if (typeof DecompressionStream !== "function") return Promise.reject("المتصفح ده مش بيفك الكود المضغوط. افتح المنصة من كروم أو سفاري حديث.");
      try {
        var bytes = unb64u(s.slice(2));
        var ds = new DecompressionStream("deflate-raw");
        var stream = new Blob([bytes]).stream().pipeThrough(ds);
        return new Response(stream).arrayBuffer().then(function (buf) {
          return JSON.parse(new TextDecoder().decode(new Uint8Array(buf)));
        }).catch(function () { throw "الكود ناقص أو مش من المنصة دي."; });
      } catch (e) { return Promise.reject("الكود مش مقروء. اتأكد إنك نسخته كامل."); }
    }
    var legacy = decodeLegacy(s);
    if (legacy) return Promise.resolve(legacy);
    return Promise.reject("الكود مش من المنصة دي.");
  }

  /* ================= الدمج: الأحدث يفوز ================= */
  function merge(a, b) {
    a = a || {}; b = b || {};
    var out = { v: 4, t: Math.max(num(a.t), num(b.t)), L: [], E: [], W: [], C: null, S: [], P: [], K: {} };
    var KA = a.K || {}, KB = b.K || {};
    Object.keys(KA).forEach(function (k) { out.K[k] = KA[k]; });
    Object.keys(KB).forEach(function (k) {
      if (!(k in out.K) || stampOf(KB[k]) >= stampOf(out.K[k])) out.K[k] = KB[k];
    });

    var L = {}, E = {}, W = {};
    function addL(x) {
      if (!x || x[0] == null) return;
      var id = String(x[0]), at = num(x[1]);
      if (!L[id] || at > L[id][1]) L[id] = [id, at];
    }
    function addE(x) {
      if (!x || x[0] == null) return;
      var k = String(x[0]), at = num(x[1]), self = num(x[2]) ? 1 : 0;
      if (!E[k]) E[k] = [k, at, self];
      else {
        E[k][1] = Math.max(E[k][1], at);
        E[k][2] = Math.max(E[k][2], self);
      }
    }
    function addW(x) {
      if (!x || x[0] == null) return;
      var id = String(x[0]), n = num(x[1]), at = num(x[2]);
      if (!W[id]) W[id] = [id, n, at];
      else if (n > W[id][1]) W[id] = [id, n, at];
      else if (n === W[id][1]) W[id][2] = Math.max(W[id][2], at);
    }
    (a.L || []).forEach(addL); (b.L || []).forEach(addL);
    (a.E || []).forEach(addE); (b.E || []).forEach(addE);
    (a.W || []).forEach(addW); (b.W || []).forEach(addW);
    out.L = Object.keys(L).map(function (k) { return L[k]; });
    out.E = Object.keys(E).map(function (k) { return E[k]; });
    out.W = Object.keys(W).map(function (k) { return W[k]; });

    /* ملف الشركة */
    function sig(e) { return (e[1] || "") + "|" + (e[0] || "") + "|" + JSON.stringify(e[3] || []); }
    if (a.C || b.C) {
      var A = a.C || { t: 0, e: [], l: [], b: ["", ""] };
      var B = b.C || { t: 0, e: [], l: [], b: ["", ""] };
      var newer = num(B.t) > num(A.t) ? B : A;
      var older = newer === B ? A : B;
      var seen = {}, entries = [];
      (newer.e || []).forEach(function (e) { var s = sig(e); if (!seen[s]) { seen[s] = 1; entries.push(e); } });
      (older.e || []).forEach(function (e) { var s = sig(e); if (!seen[s]) { seen[s] = 1; entries.push(e); } });
      var lc = {};
      (older.l || []).concat(newer.l || []).forEach(function (x) {
        if (!x || x[0] == null) return;
        var k = String(x[0]), ok = num(x[1]) ? 1 : 0, val = String(x[2] == null ? "" : x[2]);
        if (!lc[k] || (ok && !lc[k][1]) || (!lc[k][2] && val)) lc[k] = [k, ok, val];
      });
      var tbA = (A.b || ["", ""]), tbB = (B.b || ["", ""]);
      var tb = [tbB[0] || tbA[0] || "", tbB[1] || tbA[1] || ""];
      if (!tbB[0] && !tbB[1]) tb = tbA;
      out.C = { t: Math.max(num(A.t), num(B.t)), e: entries, l: Object.keys(lc).map(function (k) { return lc[k]; }), b: tb };
    }

    /* الورشة */
    var S = {};
    function addS(x) {
      if (!x || x[0] == null) return;
      var wid = String(x[0]), list = x[1] || [];
      if (!S[wid]) S[wid] = [];
      var cur = {};
      S[wid].forEach(function (e) { cur[e[0]] = e; });
      list.forEach(function (e) {
        if (!e || e[0] == null) return;
        var id = String(e[0]), have = cur[id];
        if (!have) { S[wid].push(e); cur[id] = e; return; }
        if (num(e[1]) && !num(have[1])) {           // الطرف التاني رحّل القيد وانا لأ
          var idx = S[wid].indexOf(have);
          S[wid][idx] = e;
        }
      });
    }
    (a.S || []).forEach(addS); (b.S || []).forEach(addS);
    out.S = Object.keys(S).map(function (k) { return [k, S[k]]; });

    var P = {};
    (a.P || []).concat(b.P || []).forEach(function (w) { if (w) P[String(w)] = 1; });
    out.P = Object.keys(P);
    return out;
  }

  /* ================= الكتابة على المتصفح ================= */
  function workshopTask(wid, id) {
    var data = wid === "northbridge" ? window.WORKSHOP_EN : window.WORKSHOP;
    var tasks = (data && data.tasks) || [];
    for (var i = 0; i < tasks.length; i++) if (tasks[i].id === id) return tasks[i];
    return null;
  }

  function apply(m) {
    var stats = { lessons: 0, ex: 0, wk: 0, company: 0, ws: 0 };
    /* الأمان: مفاتيح K (tms.*) مش بتتنقل من لينك أو كود حد تاني — بتتجاهل تمامًا */
    var blockedKeys = !!(m && m.K);

    var p = lsJSON(PKEY, null) || {};
    var lessons = p.lessons || {}, ex = p.ex || {}, wk = p.wk || {}, wkAt = p.wkAt || {};

    (m.L || []).forEach(function (x) {
      var id = String(x[0]), at = num(x[1]);
      if (!at) return;                                  // مفيش دليل على إنه خلص
      var cur = lessons[id];
      if (!cur || num(cur.at) < at) { lessons[id] = { done: true, at: at }; stats.lessons++; }
    });
    (m.E || []).forEach(function (x) {
      var k = String(x[0]), at = num(x[1]), self = num(x[2]) ? 1 : 0;
      var cur = ex[k];
      if (!cur || !cur.solved || num(cur.at) < at) {
        ex[k] = { solved: true, self: !!self || !!(cur && cur.self), at: at || num(cur && cur.at) };
        stats.ex++;
      } else if (self && !cur.self) cur.self = true;
    });
    (m.W || []).forEach(function (x) {
      var id = String(x[0]), n = num(x[1]), at = num(x[2]);
      if (n > num(wk[id])) { wk[id] = n; wkAt[id] = Math.max(num(wkAt[id]), at); stats.wk++; }
      else if (n && n === num(wk[id])) wkAt[id] = Math.max(num(wkAt[id]), at);
    });

    lsSet(PKEY, JSON.stringify({ v: 2, lessons: lessons, ex: ex, wk: wk, wkAt: wkAt, updated: Date.now() }));

    if (m.C) {
      var cur = lsJSON(CKEY, null) || { entries: [], ledgerChecks: {}, tb: {}, at: 0 };
      var seen = {}, entries = [];
      (cur.entries || []).forEach(function (e) {
        var s = (e.doc || "") + "|" + (e.date || "") + "|" + JSON.stringify(e.lines || []);
        if (!seen[s]) { seen[s] = 1; entries.push(e); }
      });
      (m.C.e || []).forEach(function (e) {
        var s = (e[1] || "") + "|" + (e[0] || "") + "|" + JSON.stringify(e[3] || []);
        if (seen[s]) return;
        seen[s] = 1;
        entries.push({ date: e[0] || "", doc: e[1] || "", desc: e[2] || "قيد يومية",
          lines: (e[3] || []).map(function (l) { return [l[0], num(l[1]), num(l[2])]; }) });
        stats.company++;
      });
      var lc = cur.ledgerChecks || {};
      (m.C.l || []).forEach(function (x) {
        var k = String(x[0]), ok = num(x[1]) ? 1 : 0, val = String(x[2] == null ? "" : x[2]);
        var have = lc[k];
        if (!have || (ok && !have.ok) || (!have.value && val)) lc[k] = { value: val, ok: !!ok };
      });
      var tb = cur.tb || {};
      if ((!tb.d && !tb.c) && m.C.b && (m.C.b[0] || m.C.b[1])) tb = { d: m.C.b[0] || "", c: m.C.b[1] || "" };
      lsSet(CKEY, JSON.stringify({ entries: entries, ledgerChecks: lc, tb: tb, at: Date.now() }));
    }

    /* مفاتيح tms.* (الأسئلة، نتايج الامتحانات، الخطة) مش بتتقبل من برّه خالص:
       أي لينك أو كود يقدر يزوّرها، وهي بتتعرض في innerHTML في صفحات تانية. */
    if (blockedKeys) stats.blockedKeys = true;

    (m.S || []).forEach(function (pair) {
      var wid = String(pair[0]);
      if (!wid) return;
      var cur = lsJSON(WKEY + "." + wid, []);
      if (!Array.isArray(cur)) cur = [];
      var byId = {};
      cur.forEach(function (e) { if (e && e.id) byId[e.id] = e; });
      (pair[1] || []).forEach(function (e) {
        var id = String(e[0]);
        if (!id) return;
        var lines = (e[2] || []).map(function (l) { return { account: l[0], debit: num(l[1]), credit: num(l[2]) }; });
        var post = e[3] ? e[3].map(function (l) { return { i: l[3] == null ? undefined : num(l[3]), account: l[0], debit: num(l[1]), credit: num(l[2]) }; }) : null;
        var task = workshopTask(wid, id);
        var entry = {
          id: id,
          n: task ? task.n : (byId[id] ? byId[id].n : 0),
          ref: task ? task.docRef : (byId[id] ? byId[id].ref : ""),
          date: task ? task.docDate : (byId[id] ? byId[id].date : ""),
          title: task ? task.docTitle : (byId[id] ? byId[id].title : ""),
          explain: task ? (task.explain || "") : (byId[id] ? byId[id].explain : ""),
          posted: !!num(e[1]),
          postedLines: post,
          partial: !!num(e[4]),
          lines: lines
        };
        if (!byId[id]) { cur.push(entry); byId[id] = entry; stats.ws++; }
        else if (entry.posted && !byId[id].posted) {
          var i = cur.indexOf(byId[id]);
          entry.lines = entry.lines.length ? entry.lines : byId[id].lines;
          cur[i] = entry;
          byId[id] = entry;
        }
      });
      lsSet(WKEY + "." + wid, JSON.stringify(cur));
    });

    (m.P || []).forEach(function (wid) { lsSet(SKEY + "." + wid, "1"); });
    return stats;
  }

  /* ================= نسخة احتياطية محلية ================= */
  var backupTimer = null, lastBackupAt = 0;
  function backupNow() {
    var snap = collect();
    snap.bk = 1;
    var ok = lsSet(BKEY, JSON.stringify({ at: Date.now(), data: snap }));
    lastBackupAt = Date.now();
    return ok;
  }
  function backupSoon() {
    if (backupTimer) return;
    backupTimer = setTimeout(function () { backupTimer = null; backupNow(); }, 4000);
  }
  function backupInfo() {
    var b = lsJSON(BKEY, null);
    return b && b.at ? { at: num(b.at), data: b.data } : null;
  }
  function markExport() {
    var x = lsJSON(XKEY, {}) || {};
    x.lastExport = Date.now();
    lsSet(XKEY, JSON.stringify(x));
  }
  function lastExport() {
    var x = lsJSON(XKEY, {}) || {};
    return num(x.lastExport);
  }
  function daysAgo(ts) { return Math.floor((Date.now() - ts) / 86400000); }

  // أي كتابة على مفاتيح المنصة بتعمل نسخة احتياطية محلية (بحد أقصى كل ١٥ ثانية)
  (function hookWrites() {
    if (!window.Storage || !Storage.prototype || Storage.prototype.__tmsHooked) return;
    var orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      orig.call(this, k, v);
      try {
        var key = String(k);
        if (key === PKEY || key === CKEY || key.indexOf(WKEY + ".") === 0 || key.indexOf(SKEY + ".") === 0) {
          if (Date.now() - lastBackupAt > 15000) backupSoon();
        }
      } catch (e) {}
      return undefined;
    };
    Storage.prototype.__tmsHooked = 1;
  })();

  /* ================= مزامنة سحابية · مقفولة لحد موافقة عم عمار ================= */
  /* طول ما SYNC.enabled = false مفيش أي طلب بيتعمل على أي سيرفر، والموقع شغال محلي زي ما هو.
     اللي محتاج موافقته قبل ما نتفتح:
     ١) مكان التخزين: قاعدة Firebase بتاعة الكاشير (مشروع burgercup-cashier) أو قاعدة/حساب جديد.
        الأول معناه تعديل rules في مشروعه الشغال، والتاني معناه حساب جديد. الاتنين محتاجين موافقته.
     ٢) الكود بقى مفتاح: أي حد معاه الكود يقرا ويكتب تقدم صاحبه، فالكود لازم يبقى طويل وعشوائي.
     لما يتوافق: endpoint = عنوان القاعدة + /acc، و enabled = true، وبس. */
  var SYNC = {
    enabled: false,
    endpoint: "",
    keyLen: 18
  };

  function randomKey(n) {
    var abc = "abcdefghijkmnpqrstuvwxyz23456789", out = "", buf = new Uint8Array(n);
    try { (window.crypto || window.msCrypto).getRandomValues(buf); }
    catch (e) { for (var k = 0; k < n; k++) buf[k] = Math.floor(Math.random() * 256); }
    for (var i = 0; i < n; i++) out += abc[buf[i] % abc.length];
    return out;
  }
  function syncKey() {
    var x = lsJSON(XKEY, {}) || {};
    if (!x.syncKey) { x.syncKey = randomKey(SYNC.keyLen); lsSet(XKEY, JSON.stringify(x)); }
    return x.syncKey;
  }
  function syncUrl(key) { return String(SYNC.endpoint || "").replace(/\/$/, "") + "/" + key + ".json"; }
  function syncReady() { return !!(SYNC.enabled && SYNC.endpoint); }
  function syncPull(key) {
    if (!syncReady()) return Promise.reject("المزامنة مقفولة.");
    return fetch(syncUrl(key), { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw "السيرفر رفض القراءة (" + r.status + ")";
      return r.json();
    });
  }
  function syncPush(key, data) {
    if (!syncReady()) return Promise.reject("المزامنة مقفولة.");
    return fetch(syncUrl(key), {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    }).then(function (r) {
      if (!r.ok) throw "السيرفر رفض الحفظ (" + r.status + ")";
      return r.json();
    });
  }
  function syncNow() {
    if (!syncReady()) return Promise.resolve(null);
    var key = syncKey();
    return syncPull(key).then(function (remote) {
      if (remote && remote.v) {
        var st = apply(merge(collect(), remote));
        state.msg = { text: describe(st), ok: true };
      }
      return syncPush(key, collect());
    });
  }

  /* ================= الواجهة ================= */
  var root = null;
  var state = { code: "", coreCode: "", msg: "", qr: "", fullInQr: true };

  function siteUrl(code) {
    var base = location.origin + location.pathname;
    return base + "#/progress?d=" + code;
  }

  function msg(text, ok) {
    var el = root && root.querySelector(".tr-msg");
    if (!el) return;
    el.className = "tr-msg " + (ok === false ? "no" : ok === true ? "ok" : "");
    el.textContent = text;
  }

  function renderPanel(host) {
    root = host;
    if (!root) return;
    root.innerHTML =
      '<h2>نقل التقدم لجهاز تاني</h2>' +
      '<p class="muted">التقدم محفوظ في المتصفح ده بس. اطلع كود من هنا، وافتحه على الجهاز التاني: يا إما تمسح الـQR بكاميرا الموبايل، يا إما تنسخ الكود، يا إما تنزّل ملف وترجّعه هناك.</p>' +
      '<div class="tr-cols">' +
        '<div class="tr-col">' +
          '<div class="tr-qr" id="tr-qr" aria-label="كود QR للتقدم"></div>' +
          '<p class="tr-qr-note" id="tr-qr-note"></p>' +
          '<button class="btn" id="tr-share" type="button">شارك التقدم (واتساب وغيرها)</button>' +
        '</div>' +
        '<div class="tr-col">' +
          '<label for="tr-out">كود التقدم بتاعك</label>' +
          '<textarea id="tr-out" readonly rows="4" aria-label="كود التقدم"></textarea>' +
          '<div class="tr-btns">' +
            '<button class="btn" id="tr-copy" type="button">انسخ الكود</button>' +
            '<button class="btn ghost" id="tr-file" type="button">نزّل ملف</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="tr-import">' +
        '<label for="tr-in">عندك كود أو ملف من جهاز تاني؟</label>' +
        '<textarea id="tr-in" rows="3" placeholder="الصق الكود هنا" aria-label="كود للاستيراد"></textarea>' +
        '<div class="tr-btns">' +
          '<button class="btn" id="tr-apply" type="button">استورد التقدم</button>' +
          '<label class="btn ghost tr-filelabel">اختار ملف<input type="file" id="tr-file-in" accept=".json,.txt,application/json,text/plain" hidden></label>' +
        '</div>' +
      '</div>' +
      '<p class="tr-msg" id="tr-msg" role="status" aria-live="polite"></p>' +
      '<p class="tr-backup" id="tr-backup"></p>';

    bind();
    refresh();
  }

  function refresh() {
    var full = collect();
    pack(full).then(function (code) {
      state.code = code;
      var out = root.querySelector("#tr-out");
      if (out) out.value = code;
      var url = siteUrl(code);
      if (url.length <= 1400) {
        state.fullInQr = true;
        drawQr(url);
        note("امسح الكود بكاميرا الموبايل التاني، هيفتح المنصة وينقل كل حاجة لوحده.");
      } else {
        // الـQR مش هيبقى مقروء بالحجم ده: نحط فيه التقدم الأساسي بس
        var core = { v: 3, t: full.t, L: full.L, E: full.E, W: full.W, C: null, S: [], P: [] };
        pack(core).then(function (cc) {
          state.fullInQr = false;
          drawQr(siteUrl(cc));
          note("الـQR فيه الدروس والتمارين والورشة الأساسية. شغل ملف الشركة وإجابات الورشة الكاملة في الكود أو الملف اللي جنبه.");
        });
      }
      var bk = backupInfo();
      var el = root.querySelector("#tr-backup");
      if (el) {
        var le = lastExport();
        var parts = [];
        parts.push(bk ? ("آخر نسخة محلية: " + when(bk.at) + ".") : "لسه مفيش نسخة محلية.");
        if (!le) parts.push("مفيش نسخة اتحفظت على جهاز تاني قبل كده.");
        else parts.push("آخر نسخة طلعت لجهاز تاني: " + when(le) + ".");
        if (!le || daysAgo(le) >= 14) parts.push("خد نسخة على جهاز تاني النهاردة، عشان لو الموبايل اتغير أو بيانات كروم اتمسحت.");
        el.textContent = parts.join(" ");
        el.className = "tr-backup" + ((!le || daysAgo(le) >= 14) ? " warn" : "");
      }
      if (state.msg) msg(state.msg.text, state.msg.ok);
      if (bk) {
        var old = root.querySelector("#tr-restore");
        if (!old) {
          var p = document.createElement("button");
          p.className = "btn ghost";
          p.id = "tr-restore";
          p.type = "button";
          p.textContent = "رجّع آخر نسخة محلية";
          root.querySelector(".tr-backup").insertAdjacentElement("afterend", p);
          p.addEventListener("click", function () {
            var b = backupInfo();
            if (!b || !b.data) return;
            var st = apply(merge(collect(), b.data));
            msg("تم الرجوع للنسخة المحلية: " + st.ex + " تمرين و" + st.ws + " مستند ورشة.", true);
            refresh();
          });
        }
      }
    });
  }

  function when(ts) {
    var d = daysAgo(ts);
    if (d <= 0) return "النهاردة";
    if (d === 1) return "امبارح";
    if (d < 30) return "من " + d + " يوم";
    return "من " + Math.round(d / 30) + " شهر";
  }

  function note(t) {
    var el = root && root.querySelector("#tr-qr-note");
    if (el) el.textContent = t;
  }

  function drawQr(text) {
    var box = root && root.querySelector("#tr-qr");
    if (!box) return;
    var svg = qrSvg(text, "L");
    box.innerHTML = svg || "";
  }

  function bind() {
    var copy = root.querySelector("#tr-copy");
    if (copy) copy.addEventListener("click", function () {
      var ta = root.querySelector("#tr-out");
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      if (navigator.clipboard) { navigator.clipboard.writeText(ta.value).then(function () {}, function () {}); ok = true; }
      msg(ok ? "اتنسخ ✓" : "حدد الكود وانسخه بإيدك.", ok);
    });

    var share = root.querySelector("#tr-share");
    if (share) share.addEventListener("click", function () {
      var url = siteUrl(state.code);
      var payload = { title: "تقدمي في تأسيس محاسب شامل", text: "ده رابط تقدمي في منصة المحاسبة. افتحه على الجهاز التاني وهينقل التقدم لوحده.\n" + url };
      if (navigator.share) {
        navigator.share(payload).then(function () { markExport(); refresh(); }, function () {});
      } else {
        var ta = root.querySelector("#tr-out");
        ta.value = url; ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        msg("الرابط اتنسخ، ابعته لنفسك على واتساب.", true);
        refresh();
      }
    });

    var file = root.querySelector("#tr-file");
    if (file) file.addEventListener("click", function () {
      var data = { app: "accounting-basics", v: 3, at: Date.now(), code: state.code, data: collect() };
      var blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "تقدم-محاسبة-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      markExport();
      msg("الملف اتنزّل. احتفظ بيه في واتساب أو الدرايف.", true);
      refresh();
    });

    var applyBtn = root.querySelector("#tr-apply");
    if (applyBtn) applyBtn.addEventListener("click", function () {
      var raw = root.querySelector("#tr-in").value;
      importRaw(raw);
    });

    var fileIn = root.querySelector("#tr-file-in");
    if (fileIn) fileIn.addEventListener("change", function () {
      var f = fileIn.files && fileIn.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () { importRaw(String(fr.result || "")); };
      fr.readAsText(f);
    });
  }

  function importRaw(raw) {
    var text = String(raw || "").trim();
    if (!text) { msg("الصق الكود أو اختار الملف الأول.", false); return; }
    var code = text;
    if (text.charAt(0) === "{") {
      try {
        var obj = JSON.parse(text);
        if (obj && obj.data && obj.v) { applyMerged(obj.data, true); return; }
        if (obj && obj.code) code = obj.code;
      } catch (e) {}
    }
    unpack(code).then(function (inc) {
      applyMerged(inc, false);
    }, function (err) {
      msg(String(err || "الكود مش مقروء."), false);
    });
  }

  function describe(st, legacy) {
    var bits = [];
    if (st.ex) bits.push(st.ex + " تمرين");
    if (st.wk) bits.push(st.wk + " خطوة ورشة");
    if (st.ws) bits.push(st.ws + " مستند ورشة");
    if (st.company) bits.push(st.company + " قيد في ملف الشركة");
    if (st.lessons) bits.push(st.lessons + " حلقة");
    var text = bits.length ? ("تم النقل: " + bits.join("، ") + ".") : "مفيش حاجة جديدة، التقدم هنا محدّث خلاص.";
    if (legacy) text += " (ده كود من النسخة القديمة، فيه الدروس والتمارين بس.)";
    return text;
  }

  function refreshUI() {
    try { window.dispatchEvent(new HashChangeEvent("hashchange")); }
    catch (e) { try { window.dispatchEvent(new Event("hashchange")); } catch (e2) {} }
    try { document.dispatchEvent(new CustomEvent("tms:changed")); } catch (e3) {}
    if (window.__afterImport) { try { window.__afterImport(); } catch (e4) {} }
  }

  function applyMerged(inc, isFull) {
    var st = apply(merge(collect(), inc));
    state.msg = { text: describe(st, inc && inc.legacy), ok: true };
    refreshUI();
    setTimeout(function () { msg(state.msg.text, true); }, 60);
  }

  function autoImport() {
    var m = /[?&]d=([^&]+)/.exec(location.hash || "");
    if (!m) return Promise.resolve(false);
    var code = decodeURIComponent(m[1]);
    try { history.replaceState(null, "", location.pathname + location.search + "#/progress"); } catch (e) {}
    return unpack(code).then(function (inc) {
      var st = apply(merge(collect(), inc));
      state.msg = { text: describe(st, inc && inc.legacy), ok: true };
      refreshUI();
      return st;
    }, function () {
      state.msg = { text: "الرابط اللي فتحته فيه كود مش مقروء. جرب تنسخه وتلصقه في خانة الاستيراد.", ok: false };
      return false;
    });
  }

  /* ================= QR ================= */
  var QR_ALIGN = [[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]];
  var QR_EC = { L: [[1,26,19],[1,44,34],[1,70,55],[1,100,80],[1,134,108],[2,86,68],[2,98,78],[2,121,97],[2,146,116],[2,86,68,2,87,69],[4,101,81],[2,116,92,2,117,93],[4,133,107],[3,145,115,1,146,116],[5,109,87,1,110,88],[5,122,98,1,123,99],[1,135,107,5,136,108],[5,150,120,1,151,121],[3,141,113,4,142,114],[3,135,107,5,136,108],[4,144,116,4,145,117],[2,139,111,7,140,112],[4,151,121,5,152,122],[6,147,117,4,148,118],[8,132,106,4,133,107],[10,142,114,2,143,115],[8,152,122,4,153,123],[3,147,117,10,148,118],[7,146,116,7,147,117],[5,145,115,10,146,116],[13,145,115,3,146,116],[17,145,115],[17,145,115,1,146,116],[13,145,115,6,146,116],[12,151,121,7,152,122],[6,151,121,14,152,122],[17,152,122,4,153,123],[4,152,122,18,153,123],[20,147,117,4,148,118],[19,148,118,6,149,119]], M: [[1,26,16],[1,44,28],[1,70,44],[2,50,32],[2,67,43],[4,43,27],[4,49,31],[2,60,38,2,61,39],[3,58,36,2,59,37],[4,69,43,1,70,44],[1,80,50,4,81,51],[6,58,36,2,59,37],[8,59,37,1,60,38],[4,64,40,5,65,41],[5,65,41,5,66,42],[7,73,45,3,74,46],[10,74,46,1,75,47],[9,69,43,4,70,44],[3,70,44,11,71,45],[3,67,41,13,68,42],[17,68,42],[17,74,46],[4,75,47,14,76,48],[6,73,45,14,74,46],[8,75,47,13,76,48],[19,74,46,4,75,47],[22,73,45,3,74,46],[3,73,45,23,74,46],[21,73,45,7,74,46],[19,75,47,10,76,48],[2,74,46,29,75,47],[10,74,46,23,75,47],[14,74,46,21,75,47],[14,74,46,23,75,47],[12,75,47,26,76,48],[6,75,47,34,76,48],[29,74,46,14,75,47],[13,74,46,32,75,47],[40,75,47,7,76,48],[18,75,47,31,76,48]] };
  var EC_BITS = { L: 1, M: 0, Q: 3, H: 2 };

  function utf8(str) {
    var out = [], i, c;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) { out.push(0xc0 | (c >> 6), 0x80 | (c & 63)); }
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        var c2 = str.charCodeAt(++i);
        var cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      } else { out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
    }
    return out;
  }

  var EXP = new Array(512), LOG = new Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();
  function gmul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }

  function ecBlocks(version, level) {
    var rows = QR_EC[level][version - 1], out = [];
    for (var i = 0; i < rows.length; i += 3) {
      for (var c = 0; c < rows[i]; c++) out.push({ total: rows[i + 1], data: rows[i + 2] });
    }
    return out;
  }
  function dataCodewords(version, level) {
    return ecBlocks(version, level).reduce(function (n, b) { return n + b.data; }, 0);
  }

  function genPoly(n) {
    var g = [1];
    for (var i = 0; i < n; i++) {
      var next = new Array(g.length + 1);
      for (var k = 0; k < next.length; k++) {
        var a = k > 0 ? g[k - 1] : 0;
        var b = k < g.length ? gmul(g[k], EXP[i]) : 0;
        next[k] = a ^ b;
      }
      g = next;
    }
    return g.reverse();   // gen[0] = معامل أعلى درجة (لازم يبقى ١)
  }

  function rsRemainder(data, ecLen) {
    var gen = genPoly(ecLen);
    var res = data.concat(new Array(ecLen).fill(0));
    for (var i = 0; i < data.length; i++) {
      var f = res[i];
      if (!f) continue;
      for (var j = 0; j < gen.length; j++) res[i + j] ^= gmul(gen[j], f);
    }
    return res.slice(data.length);
  }

  function buildCodewords(bytes, version, level) {
    var blocks = ecBlocks(version, level);
    var totalData = blocks.reduce(function (n, b) { return n + b.data; }, 0);
    var bits = [];
    function put(v, len) { for (var i = len - 1; i >= 0; i--) bits.push((v >> i) & 1); }
    put(4, 4);
    put(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach(function (b) { put(b, 8); });
    var cap = totalData * 8;
    if (bits.length > cap) return null;
    for (var t = 0; t < 4 && bits.length < cap; t++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    var data = [];
    for (var i = 0; i < bits.length; i += 8) {
      var v = 0;
      for (var j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }
    var pads = [0xEC, 0x11], k = 0;
    while (data.length < totalData) data.push(pads[k++ % 2]);

    var chunks = [], pos = 0;
    blocks.forEach(function (b) {
      var d = data.slice(pos, pos + b.data);
      pos += b.data;
      chunks.push({ d: d, e: rsRemainder(d, b.total - b.data) });
    });
    var maxD = Math.max.apply(null, chunks.map(function (c) { return c.d.length; }));
    var maxE = Math.max.apply(null, chunks.map(function (c) { return c.e.length; }));
    var out = [];
    for (var a = 0; a < maxD; a++) chunks.forEach(function (c) { if (a < c.d.length) out.push(c.d[a]); });
    for (var b2 = 0; b2 < maxE; b2++) chunks.forEach(function (c) { if (b2 < c.e.length) out.push(c.e[b2]); });
    return out;
  }

  function buildMatrix(version, level, codewords) {
    var size = version * 4 + 17;
    var m = [], fn = [], i, j;
    for (i = 0; i < size; i++) { m.push(new Array(size).fill(0)); fn.push(new Array(size).fill(0)); }
    function set(r, c, v) { m[r][c] = v ? 1 : 0; fn[r][c] = 1; }

    function finder(r0, c0) {
      for (var r = -1; r <= 7; r++) for (var c = -1; c <= 7; c++) {
        var rr = r0 + r, cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        var on = (r >= 0 && r <= 6 && (c === 0 || c === 6)) || (c >= 0 && c <= 6 && (r === 0 || r === 6)) || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        set(rr, cc, on);
      }
    }
    finder(0, 0); finder(0, size - 7); finder(size - 7, 0);

    for (i = 8; i < size - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }

    var pos = QR_ALIGN[version - 1];
    for (i = 0; i < pos.length; i++) for (j = 0; j < pos.length; j++) {
      var r = pos[i], c = pos[j];
      if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
      for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) {
        var on2 = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        set(r + dr, c + dc, on2);
      }
    }

    set(size - 8, 8, 1); // dark module

    // حجز أماكن معلومات النسخة
    if (version >= 7) {
      for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) { set(size - 11 + j, i, 0); set(i, size - 11 + j, 0); }
    }
    // حجز أماكن الفورمات
    for (i = 0; i < 9; i++) { if (!fn[8][i]) set(8, i, 0); if (!fn[i][8]) set(i, 8, 0); }
    for (i = 0; i < 8; i++) { set(8, size - 1 - i, 0); set(size - 1 - i, 8, 0); }

    // وضع البيانات
    var bitIdx = 0, total = codewords.length * 8;
    function nextBit() {
      if (bitIdx >= total) return 0;
      var b = codewords[bitIdx >> 3];
      var v = (b >> (7 - (bitIdx & 7))) & 1;
      bitIdx++;
      return v;
    }
    var up = true;
    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var n = 0; n < size; n++) {
        var row = up ? size - 1 - n : n;
        for (var k = 0; k < 2; k++) {
          var cc2 = col - k;
          if (fn[row][cc2]) continue;
          m[row][cc2] = nextBit();
        }
      }
      up = !up;
    }
    return { m: m, fn: fn, size: size };
  }

  function maskFn(k, r, c) {
    switch (k) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
      case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
      case 7: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
    }
    return false;
  }

  function formatBits(level, mask) {
    var data = (EC_BITS[level] << 3) | mask;
    var rem = data;
    for (var i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >> 9) & 1) * 0x537);
    return ((data << 10) | rem) ^ 0x5412;
  }
  function versionBits(version) {
    var rem = version;
    for (var i = 0; i < 12; i++) rem = (rem << 1) ^ (((rem >> 11) & 1) * 0x1F25);
    return (version << 12) | rem;
  }

  function placeFormat(m, size, level, mask) {
    var bits = formatBits(level, mask);
    function bit(i) { return (bits >> i) & 1; }   // i = 0 هو أقل بت
    // النسخة الأولى: حوالين الركن الشمال
    m[8][0] = bit(14); m[8][1] = bit(13); m[8][2] = bit(12); m[8][3] = bit(11);
    m[8][4] = bit(10); m[8][5] = bit(9); m[8][7] = bit(8); m[8][8] = bit(7);
    m[7][8] = bit(6); m[5][8] = bit(5); m[4][8] = bit(4); m[3][8] = bit(3);
    m[2][8] = bit(2); m[1][8] = bit(1); m[0][8] = bit(0);
    // النسخة التانية: تحت ويمين
    for (var k = 0; k < 7; k++) m[size - 1 - k][8] = bit(14 - k);
    for (var q = 0; q < 8; q++) m[8][size - 8 + q] = bit(7 - q);
    m[size - 8][8] = 1;
  }

  function placeVersion(m, size, version) {
    if (version < 7) return;
    var bits = versionBits(version);
    for (var i = 0; i < 18; i++) {
      var bit = (bits >> i) & 1;
      var r = Math.floor(i / 3), c = i % 3;
      m[size - 11 + c][r] = bit;
      m[r][size - 11 + c] = bit;
    }
  }

  function penalty(m, size) {
    var score = 0, i, j, k;
    // ١: خطوط متساوية
    for (i = 0; i < size; i++) {
      var runR = 1, runC = 1;
      for (j = 1; j < size; j++) {
        if (m[i][j] === m[i][j - 1]) runR++; else { if (runR >= 5) score += runR - 2; runR = 1; }
        if (m[j][i] === m[j - 1][i]) runC++; else { if (runC >= 5) score += runC - 2; runC = 1; }
      }
      if (runR >= 5) score += runR - 2;
      if (runC >= 5) score += runC - 2;
    }
    // ٢: مربعات ٢×٢
    for (i = 0; i < size - 1; i++) for (j = 0; j < size - 1; j++) {
      var v = m[i][j];
      if (v === m[i][j + 1] && v === m[i + 1][j] && v === m[i + 1][j + 1]) score += 3;
    }
    // ٣: نمط ١:١:٣:١:١
    var pat = [1, 0, 1, 1, 1, 0, 1];
    function match(arr, start) {
      for (var x = 0; x < 7; x++) if (arr[start + x] !== pat[x]) return false;
      var before = true, after = true;
      for (var y = 1; y <= 4; y++) {
        if (start - y >= 0 && arr[start - y] !== 0) before = false;
        if (start + 6 + y < arr.length && arr[start + 6 + y] !== 0) after = false;
      }
      return (before || after);
    }
    for (i = 0; i < size; i++) {
      var rowArr = m[i], colArr = [];
      for (k = 0; k < size; k++) colArr.push(m[k][i]);
      for (j = 0; j + 7 <= size; j++) {
        if (match(rowArr, j)) score += 40;
        if (match(colArr, j)) score += 40;
      }
    }
    // ٤: نسبة السواد
    var dark = 0;
    for (i = 0; i < size; i++) for (j = 0; j < size; j++) dark += m[i][j];
    var pct = Math.abs((dark * 100) / (size * size) - 50);
    score += Math.floor(pct / 5) * 10;
    return score;
  }

  function encode(text, level, forceMask) {
    level = level || "L";
    var bytes = utf8(String(text));
    var version = 0, cw = null;
    for (var v = 1; v <= 40; v++) {
      var cap = dataCodewords(v, level);
      var need = 4 + (v < 10 ? 8 : 16) + bytes.length * 8;
      if (need <= cap * 8) { version = v; break; }
    }
    if (!version) return null;
    cw = buildCodewords(bytes, version, level);
    if (!cw) return null;
    var built = buildMatrix(version, level, cw);
    var size = built.size, best = null, bestScore = Infinity, bestMask = 0;
    for (var mask = 0; mask < 8; mask++) {
      if (forceMask != null && mask !== forceMask) continue;
      var mm = [], i, j;
      for (i = 0; i < size; i++) mm.push(built.m[i].slice());
      for (i = 0; i < size; i++) for (j = 0; j < size; j++) {
        if (!built.fn[i][j] && maskFn(mask, i, j)) mm[i][j] ^= 1;
      }
      placeFormat(mm, size, level, mask);
      placeVersion(mm, size, version);
      var sc = penalty(mm, size);
      if (sc < bestScore) { bestScore = sc; best = mm; bestMask = mask; }
    }
    return { size: size, m: best, version: version, mask: bestMask };
  }

  function qrSvg(text, level) {
    var qr;
    try { qr = encode(text, level || "L"); } catch (e) { return ""; }
    if (!qr) return "";
    var size = qr.size, pad = 4, d = [];
    for (var r = 0; r < size; r++) for (var c = 0; c < size; c++) {
      if (qr.m[r][c]) d.push("M" + (c + pad) + " " + (r + pad) + "h1v1h-1z");
    }
    return '<svg class="qr-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (size + pad * 2) + " " + (size + pad * 2) +
      '" shape-rendering="crispEdges" role="img" aria-label="كود QR لنقل التقدم"><rect width="100%" height="100%" fill="#fff"/>' +
      '<path fill="#111" d="' + d.join("") + '"/></svg>';
  }

  /* ================= تركيب تلقائي لو نسخة app.js القديمة ================= */
  /* لو حد رفع app.js من غير الهوكس بتاعتنا، بنركّب الشاشة الجديدة بنفسنا على مكانها القديم،
     وبننضّف رابط الـQR قبل ما app.js يقرأ الهاش. */
  var pendingCode = null, pendingDone = false;

  (function earlyHash() {
    var h = String(location.hash || "");
    var m = /^#\/progress\?/.test(h) ? /[?&]d=([^&]+)/.exec(h) : null;
    if (!m) return;
    pendingCode = decodeURIComponent(m[1]);
    try { history.replaceState(null, "", location.pathname + location.search + "#/progress"); }
    catch (e) { location.hash = "#/progress"; }
  })();

  function upgradeLegacyPanel() {
    var box = document.querySelector(".transfer");
    if (!box || box.querySelector("#tr-panel") || box.getAttribute("data-tr-upgraded")) return false;
    box.setAttribute("data-tr-upgraded", "1");
    var reset = box.querySelector("#tr-reset");
    var panel = document.createElement("div");
    panel.id = "tr-panel";
    box.innerHTML = "";
    box.appendChild(panel);
    if (reset) { reset.className = "btn ghost tr-reset"; box.appendChild(reset); }
    renderPanel(panel);
    return true;
  }

  function watch() {
    upgradeLegacyPanel();
    if (pendingCode && !pendingDone) {
      pendingDone = true;
      var c = pendingCode;
      pendingCode = null;
      unpack(c).then(function (inc) {
        applyMerged(inc, false);
        // النسخة القديمة مش هتعيد الرسم لوحدها: نعمل تنقّل وهمي يخليها ترسم من جديد
        if (window.__afterImport) return;
        setTimeout(function () {
          try { history.replaceState(null, "", location.pathname + location.search + "#/"); } catch (e) {}
          location.hash = "#/progress";
        }, 1600);
      }, function () {});
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
  else setTimeout(watch, 0);
  window.addEventListener("hashchange", function () { setTimeout(watch, 0); });

  window.TRANSFER = {
    collect: collect,
    pack: pack,
    unpack: unpack,
    merge: merge,
    apply: apply,
    renderPanel: renderPanel,
    importText: importRaw,
    refresh: refresh,
    autoImport: autoImport,
    backupNow: backupNow,
    backupInfo: backupInfo,
    markExport: markExport,
    qrSvg: qrSvg,
    encodeQr: encode,
    siteUrl: siteUrl,
    sync: { config: SYNC, key: syncKey, pull: syncPull, push: syncPush, now: syncNow, ready: syncReady }
  };
})();
