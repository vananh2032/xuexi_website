/* Mở trang bằng trình duyệt không giao diện, vào từng màn hình và báo lỗi JavaScript.
   Chạy: npm i --no-save playwright && npx playwright install chromium && node tools/kiem-tra-trinh-duyet.mjs
   (đặt CHROME_PATH nếu muốn dùng Chrome có sẵn). */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".webp": "image/webp" };
const srv = http.createServer((q, r) => {
  let f = path.join(root, decodeURIComponent(q.url.split("?")[0]));
  if (f.endsWith(path.sep)) f += "index.html";
  fs.readFile(f, (e, d) => {
    if (e) return (r.writeHead(404), r.end());
    r.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
    r.end(d);
  });
});
await new Promise((ok) => srv.listen(0, ok));
const url = `http://localhost:${srv.address().port}/index.html`;
const br = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let bad = 0;
for (const [name, vp] of [["điện thoại", { width: 390, height: 844 }], ["máy tính", { width: 1366, height: 900 }]]) {
  const ctx = await br.newContext({ viewport: vp, serviceWorkers: "block" });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", (e) => errs.push(String(e)));
  pg.on("console", (m) => m.type() === "error" && !/Failed to load resource|net::ERR|gstatic|googleapis/.test(m.text()) && errs.push("console: " + m.text()));
  await pg.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await pg.goto(url);
  await pg.waitForTimeout(800);
  const views = await pg.evaluate(() => VIEWS.slice());
  for (const v of views) {
    await pg.evaluate((h) => (location.hash = h), v);
    await pg.waitForTimeout(250);
    const shown = await pg.evaluate((h) => { const e = document.getElementById("v-" + h); return !!e && !e.classList.contains("hide") && e.innerText.trim().length > 10; }, v);
    if (!shown) errs.push(`màn hình "${v}" trống hoặc không hiện`);
  }
  /* vài thao tác chính */
  await pg.evaluate(() => { location.hash = "tu-vung"; fcInit(); });
  await pg.keyboard.press("3");
  await pg.evaluate(() => { placeStart(); });
  await pg.waitForTimeout(200);
  console.log(`${errs.length ? "✗" : "✓"} ${name}: ${views.length} màn hình${errs.length ? "\n  " + errs.join("\n  ") : ""}`);
  bad += errs.length;
  await ctx.close();
}
await br.close();
srv.close();
process.exit(bad ? 1 : 0);
