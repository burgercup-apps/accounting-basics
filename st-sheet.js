/* محرك معادلات مصغّر + شيت إكسل تفاعلي.
   بيشتغل في المتصفح (window.XL) وفي node للاختبار (module.exports). */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.XL = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function toLatin(s) {
    return String(s == null ? "" : s).replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); });
  }
  function colToNum(c) {
    var n = 0;
    for (var i = 0; i < c.length; i++) n = n * 26 + (c.toUpperCase().charCodeAt(i) - 64);
    return n;
  }
  function numToCol(n) {
    var s = "";
    while (n > 0) { var r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }

  var REF_RE = /^\$?([A-Za-z]{1,2})\$?(\d{1,4})$/;
  var RANGE_RE = /^\$?([A-Za-z]{1,2})\$?(\d{1,4}):\$?([A-Za-z]{1,2})\$?(\d{1,4})$/;

  function xlErr(code) { var e = new Error(code); e.xl = code; return e; }

  function tokenize(src) {
    var s = toLatin(String(src)), i = 0, out = [];
    while (i < s.length) {
      var ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '"') {
        var j = i + 1, buf = "";
        while (j < s.length) {
          if (s[j] === '"' && s[j + 1] === '"') { buf += '"'; j += 2; continue; }
          if (s[j] === '"') break;
          buf += s[j++];
        }
        if (j >= s.length) throw xlErr("#VALUE!");
        out.push({ t: "str", v: buf }); i = j + 1; continue;
      }
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(s[i + 1] || ""))) {
        var m = s.slice(i).match(/^\d*\.?\d+(?:[eE][+-]?\d+)?/);
        out.push({ t: "num", v: parseFloat(m[0]) }); i += m[0].length; continue;
      }
      // مرجع بمرجع شيت تاني: أصناف!A2 أو 'أصناف'!A2:B5
      var sq = s.slice(i).match(/^(?:'([^']+)'|([A-Za-z\u0621-\u064A_][A-Za-z0-9_\u0621-\u064A]*))!(\$?[A-Za-z]{1,2}\$?\d{1,4}(?::\$?[A-Za-z]{1,2}\$?\d{1,4})?)/);
      if (sq) {
        var sname = sq[1] || sq[2];
        var srest = sq[3].replace(/\$/g, "").toUpperCase();
        out.push(RANGE_RE.test(srest) ? { t: "srange", sheet: sname, v: srest } : { t: "sref", sheet: sname, v: srest });
        i += sq[0].length; continue;
      }
      // مرجع خلية أو مدى (A1 أو A1:B5) — قبل أسماء الدوال
      if (/[A-Za-z$]/.test(ch)) {
        var cm = s.slice(i).match(/^\$?[A-Za-z]{1,2}\$?\d{1,4}(?::\$?[A-Za-z]{1,2}\$?\d{1,4})?(?![A-Za-z0-9_])/);
        if (cm) {
          var ct = cm[0].replace(/\$/g, "").toUpperCase();
          out.push(RANGE_RE.test(ct) ? { t: "range", v: ct } : { t: "ref", v: ct });
          i += cm[0].length; continue;
        }
      }
      if (/[A-Za-z\u0621-\u064A_]/.test(ch)) {
        var word = s.slice(i).match(/^[A-Za-z\u0621-\u064A_][A-Za-z0-9_.\u0621-\u064A]*/)[0];
        i += word.length;
        var after = s.slice(i).match(/^\s*\(/);
        if (after) { out.push({ t: "func", v: word.toUpperCase() }); i += after[0].length; continue; }
        if (RANGE_RE.test(word)) { out.push({ t: "range", v: word.toUpperCase().replace(/\$/g, "") }); continue; }
        if (REF_RE.test(word)) { out.push({ t: "ref", v: word.toUpperCase().replace(/\$/g, "") }); continue; }
        out.push({ t: "name", v: word.toUpperCase() }); continue;
      }
      if (ch === "$") {
        var rm = s.slice(i).match(/^\$?[A-Za-z]{1,2}\$?\d{1,4}(?::\$?[A-Za-z]{1,2}\$?\d{1,4})?/);
        if (!rm) throw xlErr("#NAME?");
        var tok = rm[0].replace(/\$/g, "").toUpperCase();
        out.push(RANGE_RE.test(tok) ? { t: "range", v: tok } : { t: "ref", v: tok });
        i += rm[0].length; continue;
      }
      var two = s.slice(i, i + 2);
      if (two === "<=" || two === ">=" || two === "<>") { out.push({ t: "op", v: two }); i += 2; continue; }
      if ("+-*/^&=<>%".indexOf(ch) !== -1) { out.push({ t: "op", v: ch }); i++; continue; }
      if (ch === "(") { out.push({ t: "lp" }); i++; continue; }
      if (ch === ")") { out.push({ t: "rp" }); i++; continue; }
      if (ch === "," || ch === ";" || ch === "،") { out.push({ t: "comma" }); i++; continue; }
      throw xlErr("#NAME?");
    }
    return out;
  }

  function parse(tokens) {
    var pos = 0;
    function peek() { return tokens[pos]; }
    function eat(t) { var k = tokens[pos]; if (!k || k.t !== t) throw xlErr("#NAME?"); pos++; return k; }
    function at(t) { return tokens[pos] && tokens[pos].t === t; }
    function atOp(v) { return tokens[pos] && tokens[pos].t === "op" && tokens[pos].v === v; }

    function parseExpr() { return parseCompare(); }
    function parseCompare() {
      var left = parseConcat();
      while (peek() && peek().t === "op" && ["=", "<>", "<", ">", "<=", ">="].indexOf(peek().v) !== -1) {
        var op = tokens[pos++].v;
        left = { t: "bin", op: op, a: left, b: parseConcat() };
      }
      return left;
    }
    function parseConcat() {
      var left = parseAdd();
      while (atOp("&")) { pos++; left = { t: "bin", op: "&", a: left, b: parseAdd() }; }
      return left;
    }
    function parseAdd() {
      var left = parseMul();
      while (peek() && peek().t === "op" && (peek().v === "+" || peek().v === "-")) {
        var op = tokens[pos++].v;
        left = { t: "bin", op: op, a: left, b: parseMul() };
      }
      return left;
    }
    function parseMul() {
      var left = parsePow();
      while (peek() && peek().t === "op" && (peek().v === "*" || peek().v === "/")) {
        var op = tokens[pos++].v;
        left = { t: "bin", op: op, a: left, b: parsePow() };
      }
      return left;
    }
    function parsePow() {
      var left = parseUnary();
      while (atOp("^")) { pos++; left = { t: "bin", op: "^", a: left, b: parseUnary() }; }
      return left;
    }
    function parseUnary() {
      if (peek() && peek().t === "op" && (peek().v === "-" || peek().v === "+")) {
        var op = tokens[pos++].v;
        return { t: "un", op: op, a: parseUnary() };
      }
      return parsePostfix();
    }
    function parsePostfix() {
      var node = parsePrimary();
      while (atOp("%")) { pos++; node = { t: "pct", a: node }; }
      return node;
    }
    function parsePrimary() {
      var k = tokens[pos];
      if (!k) throw xlErr("#VALUE!");
      if (k.t === "num") { pos++; return { t: "num", v: k.v }; }
      if (k.t === "str") { pos++; return { t: "str", v: k.v }; }
      if (k.t === "ref") { pos++; return { t: "ref", v: k.v }; }
      if (k.t === "range") { pos++; return { t: "range", v: k.v }; }
      if (k.t === "sref") { pos++; return { t: "sref", sheet: k.sheet, v: k.v }; }
      if (k.t === "srange") { pos++; return { t: "srange", sheet: k.sheet, v: k.v }; }
      if (k.t === "name") { pos++; return { t: "name", v: k.v }; }
      if (k.t === "lp") { pos++; var e = parseExpr(); eat("rp"); return e; }
      if (k.t === "func") {
        pos++;
        var args = [];
        if (at("rp")) { pos++; return { t: "func", name: k.v, args: args }; }
        for (;;) {
          if (at("comma")) { args.push({ t: "empty" }); pos++; continue; }
          args.push(parseExpr());
          if (at("comma")) { pos++; continue; }
          eat("rp");
          break;
        }
        return { t: "func", name: k.v, args: args };
      }
      throw xlErr("#VALUE!");
    }

    var ast = parseExpr();
    if (pos < tokens.length) throw xlErr("#NAME?");
    return ast;
  }

  function isRangeVal(v) { return v && v.__range === true; }
  function rangeVal(cells) { return { __range: true, cells: cells }; }
  function flat(v) {
    if (!isRangeVal(v)) return [v];
    var out = [];
    v.cells.forEach(function (row) { row.forEach(function (c) { out.push(c); }); });
    return out;
  }
  function scalar(v) {
    if (!isRangeVal(v)) return v;
    var f = flat(v);
    return f.length === 1 ? f[0] : f[0];
  }
  function num(v) {
    v = scalar(v);
    if (v == null || v === "") return 0;
    if (typeof v === "number") return v;
    if (typeof v === "boolean") return v ? 1 : 0;
    var n = Number(String(v).replace(/[,\s]/g, ""));
    if (isNaN(n)) throw xlErr("#VALUE!");
    return n;
  }
  function str(v) {
    v = scalar(v);
    if (v == null) return "";
    if (typeof v === "number") return String(v);
    return String(v);
  }
  function bool(v) {
    v = scalar(v);
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v !== 0;
    if (v == null || v === "") return false;
    var s = String(v).trim().toUpperCase();
    if (s === "TRUE" || s === "صح") return true;
    if (s === "FALSE" || s === "غلط") return false;
    return !!v;
  }
  function stripArabic(s) {
    return String(s).replace(/[\u064B-\u0652\u0670]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim().toLowerCase();
  }

  function critMatch(v, crit) {
    var c = scalar(crit);
    if (typeof c === "number") return num(v) === c;
    var s = String(c == null ? "" : c).trim();
    var m = s.match(/^(<=|>=|<>|<|>|=)?\s*(.*)$/);
    var op = m[1] || "=", rhs = m[2].trim();
    if (rhs === "" && op === "=") return v == null || v === "";
    var rn = Number(toLatin(rhs).replace(/[,\s]/g, ""));
    var numeric = rhs !== "" && !isNaN(rn);
    if (numeric) {
      var a = num(v);
      switch (op) {
        case "=": return a === rn;
        case "<>": return a !== rn;
        case "<": return a < rn;
        case ">": return a > rn;
        case "<=": return a <= rn;
        case ">=": return a >= rn;
      }
    }
    var av = stripArabic(v == null ? "" : v), bv = stripArabic(rhs);
    var hasWild = /[*?]/.test(bv);
    if (hasWild) {
      var re = new RegExp("^" + bv.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$");
      return re.test(av);
    }
    switch (op) {
      case "=": return av === bv;
      case "<>": return av !== bv;
      case "<": return av < bv;
      case ">": return av > bv;
      case "<=": return av <= bv;
      case ">=": return av >= bv;
    }
    return false;
  }

  var FUNCS = {};
  function def(name, minArgs, maxArgs, lazy, fn) { FUNCS[name] = { min: minArgs, max: maxArgs, lazy: !!lazy, fn: fn }; }
  function nums(v) {
    return flat(v).filter(function (x) {
      return typeof x === "number" || (typeof x === "string" && x !== "" && !isNaN(Number(toLatin(x).replace(/,/g, ""))));
    }).map(num);
  }

  def("SUM", 1, 99, false, function (a) { var t = 0; a.forEach(function (v) { nums(v).forEach(function (n) { t += n; }); }); return t; });
  def("AVERAGE", 1, 99, false, function (a) {
    var all = []; a.forEach(function (v) { all = all.concat(nums(v)); });
    if (!all.length) throw xlErr("#DIV/0!");
    return all.reduce(function (s, x) { return s + x; }, 0) / all.length;
  });
  def("COUNT", 1, 99, false, function (a) { var n = 0; a.forEach(function (v) { n += nums(v).length; }); return n; });
  def("COUNTA", 1, 99, false, function (a) {
    var n = 0; a.forEach(function (v) { flat(v).forEach(function (x) { if (x != null && x !== "") n++; }); }); return n;
  });
  def("MAX", 1, 99, false, function (a) { var all = []; a.forEach(function (v) { all = all.concat(nums(v)); }); return all.length ? Math.max.apply(null, all) : 0; });
  def("MIN", 1, 99, false, function (a) { var all = []; a.forEach(function (v) { all = all.concat(nums(v)); }); return all.length ? Math.min.apply(null, all) : 0; });
  def("ROUND", 1, 2, false, function (a) { var d = a.length > 1 ? num(a[1]) : 0, p = Math.pow(10, d); return Math.round(num(a[0]) * p) / p; });
  def("ROUNDUP", 1, 2, false, function (a) { var d = a.length > 1 ? num(a[1]) : 0, p = Math.pow(10, d); return Math.ceil(num(a[0]) * p) / p; });
  def("ROUNDDOWN", 1, 2, false, function (a) { var d = a.length > 1 ? num(a[1]) : 0, p = Math.pow(10, d); return Math.floor(num(a[0]) * p) / p; });
  def("ABS", 1, 1, false, function (a) { return Math.abs(num(a[0])); });

  def("SUMIF", 2, 3, false, function (a) {
    var keys = flat(a[0]), crit = a[1], vals = a[2] != null ? flat(a[2]) : keys, t = 0;
    for (var i = 0; i < keys.length; i++) if (critMatch(keys[i], crit)) t += num(vals[i]);
    return t;
  });
  def("COUNTIF", 2, 2, false, function (a) {
    var keys = flat(a[0]), crit = a[1], n = 0;
    for (var i = 0; i < keys.length; i++) if (critMatch(keys[i], crit)) n++;
    return n;
  });
  def("SUMIFS", 3, 99, false, function (a) {
    var sumRange = flat(a[0]), t = 0;
    for (var i = 0; i < sumRange.length; i++) {
      var ok = true;
      for (var p = 1; p + 1 < a.length; p += 2) {
        var rng = flat(a[p]);
        if (!critMatch(rng[i], a[p + 1])) { ok = false; break; }
      }
      if (ok) t += num(sumRange[i]);
    }
    return t;
  });
  def("COUNTIFS", 2, 99, false, function (a) {
    var first = flat(a[0]), n = 0;
    for (var i = 0; i < first.length; i++) {
      var ok = true;
      for (var p = 0; p + 1 < a.length; p += 2) {
        var rng = flat(a[p]);
        if (!critMatch(rng[i], a[p + 1])) { ok = false; break; }
      }
      if (ok) n++;
    }
    return n;
  });
  def("AVERAGEIFS", 3, 99, false, function (a) { return ifsAgg(a, "avg"); });
  def("MAXIFS", 2, 99, false, function (a) { return ifsAgg(a, "max"); });
  def("MINIFS", 2, 99, false, function (a) { return ifsAgg(a, "min"); });
  function ifsAgg(a, mode) {
    var vals = flat(a[0]), best = null, sum = 0, cnt = 0;
    for (var i = 0; i < vals.length; i++) {
      var ok = true;
      for (var p = 1; p + 1 < a.length; p += 2) {
        var rng = flat(a[p]);
        if (!critMatch(rng[i], a[p + 1])) { ok = false; break; }
      }
      if (!ok || typeof vals[i] !== "number") continue;
      if (mode === "avg") { sum += vals[i]; cnt++; continue; }
      if (best === null) best = vals[i];
      else best = mode === "max" ? Math.max(best, vals[i]) : Math.min(best, vals[i]);
    }
    if (mode === "avg") return cnt ? sum / cnt : 0;
    return best === null ? 0 : best;
  }

  def("IF", 2, 3, true, function (a, ev) {
    return bool(ev(a[0])) ? ev(a[1]) : (a.length > 2 ? ev(a[2]) : false);
  });
  def("IFS", 2, 99, true, function (a, ev) {
    for (var i = 0; i + 1 < a.length; i += 2) if (bool(ev(a[i]))) return ev(a[i + 1]);
    throw xlErr("#N/A");
  });
  def("IFERROR", 2, 2, true, function (a, ev) {
    try { return ev(a[0]); } catch (e) { return ev(a[1]); }
  });
  def("AND", 1, 99, false, function (a) { var all = []; a.forEach(function (v) { all = all.concat(flat(v)); }); return all.every(bool); });
  def("OR", 1, 99, false, function (a) { var all = []; a.forEach(function (v) { all = all.concat(flat(v)); }); return all.some(bool); });
  def("NOT", 1, 1, false, function (a) { return !bool(a[0]); });

  var MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  function serialFromDate(y, m, d) { return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); }
  function dateFromSerial(s) { return new Date(Date.UTC(1899, 11, 30) + s * 86400000); }
  def("DATE", 3, 3, false, function (a) { return serialFromDate(num(a[0]), num(a[1]), num(a[2])); });
  def("YEAR", 1, 1, false, function (a) { return dateFromSerial(num(a[0])).getUTCFullYear(); });
  def("MONTH", 1, 1, false, function (a) { return dateFromSerial(num(a[0])).getUTCMonth() + 1; });
  def("DAY", 1, 1, false, function (a) { return dateFromSerial(num(a[0])).getUTCDate(); });
  def("EOMONTH", 1, 2, false, function (a) {
    var s = num(a[0]), add = a.length > 1 ? num(a[1]) : 0, dt = dateFromSerial(s);
    var y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1 + add;
    var end = new Date(Date.UTC(y, m, 0));
    return serialFromDate(end.getUTCFullYear(), end.getUTCMonth() + 1, end.getUTCDate());
  });
  def("DAYS", 2, 2, false, function (a) { return num(a[0]) - num(a[1]); });

  def("LEFT", 1, 2, false, function (a) { return str(a[0]).slice(0, a.length > 1 ? num(a[1]) : 1); });
  def("RIGHT", 1, 2, false, function (a) { var n = a.length > 1 ? num(a[1]) : 1; return str(a[0]).slice(-n); });
  def("MID", 3, 3, false, function (a) { return str(a[0]).substr(num(a[1]) - 1, num(a[2])); });
  def("LEN", 1, 1, false, function (a) { return str(a[0]).length; });
  def("TRIM", 1, 1, false, function (a) { return str(a[0]).replace(/\s+/g, " ").trim(); });
  def("UPPER", 1, 1, false, function (a) { return str(a[0]).toUpperCase(); });
  def("LOWER", 1, 1, false, function (a) { return str(a[0]).toLowerCase(); });
  def("CONCATENATE", 1, 99, false, function (a) { return a.map(str).join(""); });
  def("CONCAT", 1, 99, false, function (a) { var o = ""; a.forEach(function (v) { flat(v).forEach(function (x) { o += str(x); }); }); return o; });
  def("VALUE", 1, 1, false, function (a) { return num(a[0]); });
  def("TEXT", 1, 2, false, function (a) {
    var v = scalar(a[0]), f = a.length > 1 ? str(a[1]) : "";
    if (typeof v === "number" && f) return format(v, f);
    return str(v);
  });

  function lookupTable(rng) { return isRangeVal(rng) ? rng.cells : [[rng]]; }
  def("VLOOKUP", 3, 4, false, function (a) {
    var key = scalar(a[0]), tbl = lookupTable(a[1]), col = num(a[2]) - 1, approx = a.length > 3 ? bool(a[3]) : true;
    var best = null, bestKey = null;
    for (var r = 0; r < tbl.length; r++) {
      var k = tbl[r][0];
      if (critMatch(k, key)) return tbl[r][col] == null ? 0 : tbl[r][col];
      if (approx && typeof k === "number" && typeof key === "number" && k <= key) {
        if (bestKey === null || k > bestKey) { bestKey = k; best = tbl[r][col]; }
      }
    }
    if (best !== null) return best;
    throw xlErr("#N/A");
  });
  def("XLOOKUP", 3, 4, false, function (a) {
    var key = scalar(a[0]), look = flat(a[1]), ret = flat(a[2]), notFound = a.length > 3 ? a[3] : null;
    for (var i = 0; i < look.length; i++) if (critMatch(look[i], key)) return ret[i] == null ? 0 : ret[i];
    if (notFound !== null) return scalar(notFound);
    throw xlErr("#N/A");
  });
  def("MATCH", 2, 3, false, function (a) {
    var key = scalar(a[0]), arr = flat(a[1]), mode = a.length > 2 ? num(a[2]) : 1;
    if (mode === 0) {
      for (var i = 0; i < arr.length; i++) if (critMatch(arr[i], key)) return i + 1;
      throw xlErr("#N/A");
    }
    var best = 0;
    for (var j = 0; j < arr.length; j++) if (typeof arr[j] === "number" && arr[j] <= key) best = j + 1;
    if (best) return best;
    throw xlErr("#N/A");
  });
  def("INDEX", 2, 3, false, function (a) {
    var cells = isRangeVal(a[0]) ? a[0].cells : [[a[0]]];
    var r = num(a[1]), c = a.length > 2 ? num(a[2]) : 1;
    var row = cells[r - 1];
    if (!row) throw xlErr("#REF!");
    var v = row[c - 1];
    return v == null ? 0 : v;
  });

  def("SLN", 3, 3, false, function (a) { return (num(a[0]) - num(a[1])) / num(a[2]); });
  def("DDB", 4, 5, false, function (a) {
    var cost = num(a[0]), salvage = num(a[1]), life = num(a[2]), period = num(a[3]), factor = a.length > 4 ? num(a[4]) : 2;
    var book = cost, dep = 0;
    for (var p = 1; p <= period; p++) {
      dep = Math.min(book * factor / life, book - salvage);
      if (dep < 0) dep = 0;
      book -= dep;
    }
    return dep;
  });
  def("SYD", 4, 4, false, function (a) {
    var cost = num(a[0]), salvage = num(a[1]), life = num(a[2]), period = num(a[3]);
    return (cost - salvage) * (life - period + 1) / (life * (life + 1) / 2);
  });
  def("PMT", 3, 5, false, function (a) {
    var rate = num(a[0]), nper = num(a[1]), pv = num(a[2]), fv = a.length > 3 ? num(a[3]) : 0, type = a.length > 4 ? num(a[4]) : 0;
    if (rate === 0) return -(pv + fv) / nper;
    var p = Math.pow(1 + rate, nper);
    return -(rate * (pv * p + fv)) / ((p - 1) * (1 + rate * type));
  });
  def("NPV", 2, 99, false, function (a) {
    var rate = num(a[0]), flows = [];
    for (var i = 1; i < a.length; i++) flows = flows.concat(nums(a[i]));
    var npv = 0;
    for (var j = 0; j < flows.length; j++) npv += flows[j] / Math.pow(1 + rate, j + 1);
    return npv;
  });

  function evalNode(node, ctx) {
    switch (node.t) {
      case "num": return node.v;
      case "str": return node.v;
      case "empty": return null;
      case "ref": return ctx.get(node.v);
      case "range": return rangeVal(ctx.range(node.v));
      case "sref": return ctx.getSheet(node.sheet, node.v);
      case "srange": return rangeVal(ctx.rangeSheet(node.sheet, node.v));
      case "name": {
        var nm = node.v;
        if (nm === "TRUE") return true;
        if (nm === "FALSE") return false;
        if (ctx.names && Object.prototype.hasOwnProperty.call(ctx.names, nm)) return ctx.names[nm];
        throw xlErr("#NAME?");
      }
      case "pct": return num(evalNode(node.a, ctx)) / 100;
      case "un": { var v = num(evalNode(node.a, ctx)); return node.op === "-" ? -v : v; }
      case "bin": {
        if (node.op === "&") return str(evalNode(node.a, ctx)) + str(evalNode(node.b, ctx));
        var a = evalNode(node.a, ctx), b = evalNode(node.b, ctx);
        switch (node.op) {
          case "+": return num(a) + num(b);
          case "-": return num(a) - num(b);
          case "*": return num(a) * num(b);
          case "/": { var d = num(b); if (d === 0) throw xlErr("#DIV/0!"); return num(a) / d; }
          case "^": return Math.pow(num(a), num(b));
          case "=": return compareVals(a, b) === 0;
          case "<>": return compareVals(a, b) !== 0;
          case "<": return compareVals(a, b) < 0;
          case ">": return compareVals(a, b) > 0;
          case "<=": return compareVals(a, b) <= 0;
          case ">=": return compareVals(a, b) >= 0;
        }
        throw xlErr("#NAME?");
      }
      case "func": {
        var f = FUNCS[node.name];
        if (!f) throw xlErr("#NAME?");
        if (node.args.length < f.min) throw xlErr("#N/A");
        if (node.args.length > f.max) throw xlErr("#N/A");
        if (f.lazy) { var ev = function (n) { return evalNode(n, ctx); }; return f.fn(node.args, ev); }
        return f.fn(node.args.map(function (n) { return evalNode(n, ctx); }));
      }
    }
    throw xlErr("#VALUE!");
  }

  function compareVals(a, b) {
    a = scalar(a); b = scalar(b);
    if (typeof a === "number" && typeof b === "number") return a < b ? -1 : a > b ? 1 : 0;
    var as = stripArabic(a == null ? "" : a), bs = stripArabic(b == null ? "" : b);
    return as < bs ? -1 : as > bs ? 1 : 0;
  }

  function format(v, fmt) {
    if (v == null || v === "") return "";
    if (typeof v === "string") return v;
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    var f = String(fmt || "").trim();
    if (!f) return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100);
    var decimals = (f.split(".")[1] || "").replace(/[^0#]/g, "").length;
    if (/%/.test(f)) return addThousands((v * 100).toFixed(decimals || 0)) + "%";
    if (/[ymd]/i.test(f) && !/#/.test(f)) {
      var dt = dateFromSerial(v);
      var y = dt.getUTCFullYear(), mo = dt.getUTCMonth() + 1, da = dt.getUTCDate();
      var mm = mo < 10 ? "0" + mo : String(mo), dd = da < 10 ? "0" + da : String(da);
      if (/mmm/i.test(f)) return da + " " + MONTHS_AR[mo - 1] + " " + y;
      if (/dd\/mm\/yyyy/i.test(f)) return dd + "/" + mm + "/" + y;
      if (/yyyy-mm-dd/i.test(f)) return y + "-" + mm + "-" + dd;
      return dd + "/" + mm + "/" + y;
    }
    var out = decimals ? v.toFixed(decimals) : String(Math.round(v));
    if (/#,##/.test(f)) out = addThousands(out);
    if (f.indexOf("-") !== -1 && v < 0) out = "(" + out.replace("-", "") + ")";
    if (/جنيه/.test(f)) out += " ج.م";
    return out;
  }
  function addThousands(s) {
    var parts = String(s).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join(".");
  }

  function makeCtx(book, idx, depth) {
    depth = depth || 0;
    if (depth > 12) throw xlErr("#REF!");
    var cache = {};
    function normName(n) { return String(n == null ? "" : n).replace(/^'+|'+$/g, "").trim().toLowerCase(); }
    function findSheet(n) {
      var want = normName(n);
      for (var i = 0; i < book.length; i++) if (normName(book[i].name) === want) return i;
      for (var j = 0; j < book.length; j++) if (normName(book[j].name).indexOf(want) === 0) return j;
      throw xlErr("#REF!");
    }
    function raw(si, ref) {
      var m = String(ref).toUpperCase().match(/^([A-Z]{1,2})(\d{1,4})$/);
      if (!m) throw xlErr("#NAME?");
      var c = colToNum(m[1]) - 1, r = parseInt(m[2], 10) - 1;
      var row = book[si].grid[r];
      return row ? (row[c] === undefined ? null : row[c]) : null;
    }
    function getIn(si, ref) {
      ref = String(ref).toUpperCase();
      var key = si + ":" + ref;
      if (Object.prototype.hasOwnProperty.call(cache, key)) return cache[key];
      var typed = book[si].typed || {};
      var v;
      if (Object.prototype.hasOwnProperty.call(typed, ref)) {
        var f = typed[ref];
        if (typeof f === "string" && f.charAt(0) === "=") {
          var res = evaluateBook(f, book, si, depth + 1);
          if (res.error) throw xlErr(res.error);
          v = res.value;
        } else v = f;
      } else v = raw(si, ref);
      cache[key] = v;
      return v;
    }
    function cellsOf(si, a1) {
      var m = String(a1).toUpperCase().match(/^([A-Z]{1,2})(\d{1,4}):([A-Z]{1,2})(\d{1,4})$/);
      if (!m) throw xlErr("#NAME?");
      var c1 = colToNum(m[1]) - 1, r1 = parseInt(m[2], 10) - 1;
      var c2 = colToNum(m[3]) - 1, r2 = parseInt(m[4], 10) - 1;
      var cells = [];
      for (var r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
        var line = [];
        for (var c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) line.push(getIn(si, numToCol(c + 1) + (r + 1)));
        cells.push(line);
      }
      return cells;
    }
    return {
      get: function (ref) { return getIn(idx, ref); },
      range: function (a1) { return cellsOf(idx, a1); },
      getSheet: function (name, ref) { return getIn(findSheet(name), ref); },
      rangeSheet: function (name, a1) { return cellsOf(findSheet(name), a1); },
      names: {}
    };
  }

  function evaluateBook(formula, book, idx, depth) {
    var f = String(formula == null ? "" : formula).trim();
    if (f.charAt(0) === "=") f = f.slice(1);
    if (!f) return { value: "", error: null };
    try {
      var ast = parse(tokenize(f));
      var ctx = makeCtx(book, idx || 0, depth || 0);
      var v = scalar(evalNode(ast, ctx));
      if (typeof v === "number" && !isFinite(v)) return { value: null, error: "#NUM!" };
      return { value: v, error: null };
    } catch (e) {
      return { value: null, error: (e && e.xl) || "#VALUE!" };
    }
  }

  function evaluate(formula, grid, typed, depth) {
    return evaluateBook(formula, [{ name: "Sheet1", grid: grid, typed: typed || {} }], 0, depth);
  }

  return {
    evaluate: evaluate,
    evaluateBook: evaluateBook,
    format: format,
    parse: function (f) { return parse(tokenize(String(f).replace(/^=/, ""))); },
    numToCol: numToCol,
    colToNum: colToNum,
    serialFromDate: serialFromDate,
    toLatin: toLatin
  };
});
