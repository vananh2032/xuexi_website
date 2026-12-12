/* Sinh các trang tĩnh hsk1.html … hsk4.html (danh sách từ từng cấp) và sitemap.xml
   để Google tìm thấy trang. Chạy lại mỗi khi sửa data.js hoặc hanviet.js:

     node tools/tao-trang-hsk.js

   Không cần cài thêm gì, chỉ cần Node.js. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const SITE = "https://vananh2032.github.io/xuexi_website/";
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8"), ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "hanviet.js"), "utf8"), ctx);
const H = ctx.window.HSK,
  HVW = ctx.window.HV_W || {};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const today = new Date().toISOString().slice(0, 10);

const css = `:root{color-scheme:light dark;--bg:light-dark(#fff,#151214);--ink:light-dark(#1d1a1c,#f2ece8);--mut:light-dark(#675d61,#a89da1);--red:light-dark(#c8281f,#e5493e);--line:light-dark(#eadfdb,#332a2d);--soft:light-dark(#fcf2f0,#1f181a);--jade:light-dark(#0b7a6e,#3fc3ad)}
*{box-sizing:border-box}body{margin:0;font-family:"Be Vietnam Pro",system-ui,sans-serif;background:var(--bg);color:var(--ink);line-height:1.55}
.hz{font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif}
header,main,footer{max-width:960px;margin:0 auto;padding:0 20px}
header{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding-top:20px}
header a.home{font-weight:800;color:var(--ink);text-decoration:none;margin-right:auto;display:flex;align-items:center;gap:8px}
header a.home img{width:36px;height:36px;border-radius:10px}
nav.lv a{display:inline-block;padding:6px 12px;border-radius:99px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:600;font-size:14px}
nav.lv a[aria-current]{background:var(--red);border-color:var(--red);color:#fff}
h1{font-size:clamp(28px,5vw,40px);line-height:1.2;margin:28px 0 8px}
.lead{color:var(--mut);max-width:65ch}
.cta{display:inline-block;margin:14px 0 8px;padding:12px 22px;border-radius:14px;background:var(--red);color:#fff;font-weight:800;text-decoration:none}
h2{font-size:22px;margin:34px 0 10px;padding-top:10px;border-top:1px solid var(--line)}
table{width:100%;border-collapse:collapse;font-size:15px}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}
th{font-size:13px;color:var(--mut);font-weight:600}
td.hz{font-size:22px;white-space:nowrap}td.py{color:var(--red);font-weight:600;white-space:nowrap}td.hv{color:var(--jade);text-transform:capitalize}
footer{color:var(--mut);font-size:13px;padding:40px 20px}
@media(max-width:560px){th.hvh,td.hv{display:none}}`;

const COUNT = { 1: 150, 2: 150, 3: 300, 4: 600 };
const files = [];
for (const lv of [1, 2, 3, 4]) {
  const tops = H.T[lv] || [];
  const n = tops.reduce((a, t) => a + t.w.split(";").length, 0);
  const title = `Từ vựng HSK ${lv} (${n} từ): pinyin, nghĩa tiếng Việt, âm Hán Việt`;
  const desc = `Danh sách đầy đủ ${n} từ vựng HSK ${lv} theo chủ đề, có pinyin, nghĩa tiếng Việt và âm Hán Việt. Học miễn phí kiểu trò chơi, luyện nghe nói đọc viết và thi thử HSK ${lv}.`;
  const sections = tops
    .map(
      (t, i) => `<h2 id="chu-de-${i + 1}">Chặng ${i + 1}: ${esc(t.t)}</h2>
<table><thead><tr><th>Chữ Hán</th><th>Pinyin</th><th>Nghĩa</th><th class="hvh">Hán Việt</th></tr></thead><tbody>
${t.w
  .split(";")
  .map((x) => {
    const [h, p, m] = x.split("|");
    return `<tr><td class="hz" lang="zh-CN">${esc(h)}</td><td class="py">${esc(p)}</td><td>${esc(m)}</td><td class="hv">${esc(HVW[h] || "")}</td></tr>`;
  })
  .join("\n")}
</tbody></table>`,
    )
    .join("\n");
  const ld = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: title,
    description: desc,
    inLanguage: ["vi", "zh-CN"],
    educationalLevel: "HSK " + lv,
    learningResourceType: "Vocabulary list",
    isAccessibleForFree: true,
    url: SITE + `hsk${lv}.html`,
  };
  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}hsk${lv}.html">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}icons/og.png">
<meta property="og:url" content="${SITE}hsk${lv}.html">
<meta name="theme-color" content="#c8281f">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;800&family=Noto+Sans+SC:wght@500&display=swap" rel="stylesheet">
<style>${css}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<header><a class="home" href="./"><img src="icons/icon-192.png" alt="">Chinh phục tiếng Trung</a>
<nav class="lv" aria-label="Cấp độ">${[1, 2, 3, 4].map((l) => `<a href="hsk${l}.html"${l === lv ? ' aria-current="page"' : ""}>HSK ${l}</a>`).join(" ")}</nav></header>
<main>
<h1>${esc(title)}</h1>
<p class="lead">HSK ${lv} gồm ${COUNT[lv]} từ theo danh sách HSK 2.0${n > COUNT[lv] ? `, trang thêm ${n - COUNT[lv]} từ thông dụng` : ""}. Các từ được chia theo chủ đề, đúng như các chặng trong lộ trình học của trang. Âm Hán Việt giúp người Việt đoán nghĩa và nhớ chữ nhanh hơn.</p>
<a class="cta" href="./?lv=${lv}#bai-hoc">Học HSK ${lv} miễn phí ngay</a>
${sections}
</main>
<footer>Chinh phục tiếng Trung · thiết kế: Vân Anh. Danh sách từ đối chiếu HSK 2.0; nghĩa tiếng Việt do trang biên soạn; âm Hán Việt sinh tự động từ dữ liệu hanviet-pinyin-words (MIT). Cập nhật ${today}.</footer>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, `hsk${lv}.html`), html);
  files.push(`hsk${lv}.html`);
}
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["", ...files].map((f) => `  <url><loc>${SITE}${f}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`,
);
console.log("Đã tạo:", files.join(", "), "và sitemap.xml");
