/* مولّد بوسترات الدروس — بيقرا data.js نفسه ويطلع صورة لكل درس.
   الاستخدام:
     node posters/render.js --all                 كل الدروس
     node posters/render.js l0 x1 m1              دروس بعينها
     node posters/render.js --all --out posters/out
   المخرجات: <id>-720x405.png و<id>-600x600.png (وبعدها webp لو ffmpeg موجود).
   ملاحظة: محتاج سيرفر محلي على 8899 للمنصة (python3 -m http.server 8899) وChrome. */
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");
let puppeteer;
try { puppeteer = require("puppeteer-core"); } catch (e) { console.error("محتاج puppeteer-core"); process.exit(1); }
const CHROME = process.env.CHROME || "/usr/bin/google-chrome";
const SITE = process.env.SITE_URL || "http://localhost:8899/index.html";
const OUT = (() => { const i = process.argv.indexOf("--out"); return i > 0 ? process.argv[i + 1] : "posters/out"; })();
const ICON = { foundation: "eq", odoo: "doc", excel: "grid", egypt: "doc", global: "globe" };
const args = process.argv.slice(2).filter((a) => !a.startsWith("--") && a !== OUT);
const ALL = process.argv.includes("--all");

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
  const p = await b.newPage();
  await p.goto(SITE, { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 1200));
  const lessons = await p.evaluate(() => {
    const out = [];
    (window.SITE.parts || []).forEach((pt) => (pt.lessons || []).forEach((l) => out.push({
      id: l.id, num: l.num, title: l.title, en: l.en || "", step: pt.step, part: pt.title,
      partId: pt.id, planned: !!l.planned, video: !!l.video,
    })));
    return out;
  });
  const want = ALL ? lessons.map((l) => l.id) : args;
  const tpl = "file://" + path.resolve("posters/tpl.html");
  await p.goto(tpl, { waitUntil: "load" });
  let n = 0;
  for (const l of lessons) {
    if (want.indexOf(l.id) < 0) continue;
    await p.evaluate((d, icon) => {
      document.getElementById("stage").textContent = d.step + " · " + d.part;
      document.getElementById("num").textContent = "الدرس " + (d.num === 0 || d.num === "صفر" ? "صفر" : d.num);
      document.getElementById("title").textContent = d.title;
      document.getElementById("en").textContent = d.en;
      setIcon(icon);
      document.getElementById("soon-slot").innerHTML = d.planned ? '<span class="soon">قريب</span>' : "";
    }, l, ICON[l.partId] || "eq");
    await p.setViewport({ width: 720, height: 405, deviceScaleFactor: 1 });
    const wide = path.join(OUT, l.id + "-720x405.png");
    await p.screenshot({ path: wide });
    await p.evaluate(() => document.getElementById("card").classList.add("sq"));
    await p.setViewport({ width: 600, height: 600, deviceScaleFactor: 1 });
    const sq = path.join(OUT, l.id + "-600x600.png");
    await p.screenshot({ path: sq });
    await p.evaluate(() => document.getElementById("card").classList.remove("sq"));
    for (const f of [wide, sq]) {
      try { execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", f, "-quality", "82", f.replace(/\.png$/, ".webp")]); } catch (e) { }
    }
    n++;
    console.log("✓", l.id, l.title);
  }
  await b.close();
  console.log("خلص:", n, "درس في", OUT);
})();
