/* Sinh các trang tĩnh danh sách từ từng cấp và sitemap.xml để Google tìm thấy trang:
     hsk1.html … hsk4.html              theo chuẩn HSK 3.0 (hsk3.js, kèm chữ phải viết tay ở viet3.js)
     hsk1-chuan-2.html … hsk4-chuan-2.html  theo chuẩn HSK 2.0 cũ (data.js)
   Chạy lại mỗi khi sửa data.js, hsk3.js, viet3.js hoặc hanviet.js:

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
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "hsk3.js"), "utf8"), ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "viet3.js"), "utf8"), ctx);
const H2 = ctx.window.HSK,
  H3 = ctx.window.HSK3,
  HVW = ctx.window.HV_W || {},
  HVC = ctx.window.HV_C || {};
/* âm Hán Việt: theo từ, nếu không có thì ghép từng chữ (giống hvRaw trong js/01-core.js) */
const hv = (h) => {
  if (HVW[h]) return HVW[h];
  const r = [...h].map((x) => HVC[x]).filter(Boolean);
  return r.length === [...h].length ? r.join(" ") : "";
};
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
.hwg{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px;margin:12px 0}
.hwg span{display:grid;justify-items:center;padding:6px 2px;border:1px solid var(--line);border-radius:10px}
.hwg b{font-size:26px;font-weight:500}.hwg small{color:var(--red);font-weight:600}
@media(max-width:560px){th.hvh,td.hv{display:none}}`;

const COUNT = { 1: 150, 2: 150, 3: 300, 4: 600 };
/* HSK 3.0: số từ mới mỗi cấp và tổng cộng dồn theo đề cương */
const NEW3 = { 1: 300, 2: 200, 3: 500, 4: 1000 },
  CUM3 = { 1: 300, 2: 500, 3: 1000, 4: 2000 },
  HWN = { 2: 100, 3: 250, 4: 400 };
const files = [];
const fname = (std, l) => (std === "3" ? `hsk${l}.html` : `hsk${l}-chuan-2.html`);
for (const std of ["3", "2"])
for (const lv of [1, 2, 3, 4]) {
  const H = std === "3" ? H3 : H2,
    me = fname(std, lv),
    other = fname(std === "3" ? "2" : "3", lv);
  const tops = H.T[lv] || [];
  const n = tops.reduce((a, t) => a + t.w.split(";").length, 0);
  const title =
    std === "3"
      ? `Từ vựng HSK ${lv} chuẩn 3.0 (${n} từ mới): pinyin, nghĩa tiếng Việt, âm Hán Việt`
      : `Từ vựng HSK ${lv} chuẩn 2.0 cũ (${n} từ): pinyin, nghĩa tiếng Việt, âm Hán Việt`;
  const desc =
    std === "3"
      ? `Danh sách ${n} từ vựng mới của HSK ${lv} theo chuẩn HSK 3.0 (áp dụng từ 13/12/2026), chia theo chủ đề, có pinyin, nghĩa tiếng Việt, âm Hán Việt${HWN[lv] ? ` và ${HWN[lv]} chữ phải viết tay` : ""}. Học miễn phí, thi thử HSK ${lv} theo dạng đề mới.`
      : `Danh sách đầy đủ ${n} từ vựng HSK ${lv} theo chuẩn HSK 2.0 cũ, có pinyin, nghĩa tiếng Việt và âm Hán Việt. Học miễn phí kiểu trò chơi, luyện nghe nói đọc viết và thi thử HSK ${lv}.`;
  const hwc = std === "3" && H3.HW ? [...(H3.HW[lv] || "")] : [];
  const hwSec = hwc.length
    ? `<h2 id="viet-tay">${hwc.length} chữ phải viết tay mới ở HSK ${lv}</h2>
<p class="lead">Từ HSK 3.0, đề thi cấp 2 trở lên có câu viết chữ Hán bằng tay. Đến hết HSK ${lv} cần viết được ${HWN[lv]} chữ (gồm cả các cấp dưới). Luyện viết từng nét ở mục <a href="./?lv=${lv}#viet">Luyện viết</a>.</p>
<div class="hwg">${hwc
        .map((c) => {
          const x = H3.HWI[c] || [""];
          return `<span><b class="hz" lang="zh-CN">${esc(c)}</b><small>${esc(x[0])}</small></span>`;
        })
        .join("")}</div>`
    : "";
  const sections = tops
    .map(
      (t, i) => `<h2 id="chu-de-${i + 1}">Chặng ${i + 1}: ${esc(t.t)}</h2>
<table><thead><tr><th>Chữ Hán</th><th>Pinyin</th><th>Nghĩa</th><th class="hvh">Hán Việt</th></tr></thead><tbody>
${t.w
  .split(";")
  .map((x) => {
    const [h, p, m] = x.split("|");
    return `<tr><td class="hz" lang="zh-CN">${esc(h)}</td><td class="py">${esc(p)}</td><td>${esc(m)}</td><td class="hv">${esc(hv(h))}</td></tr>`;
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
    url: SITE + me,
  };
  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${me}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}icons/og.png">
<meta property="og:url" content="${SITE}${me}">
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
<nav class="lv" aria-label="Cấp độ">${[1, 2, 3, 4].map((l) => `<a href="${fname(std, l)}"${l === lv ? ' aria-current="page"' : ""}>HSK ${l}</a>`).join(" ")} <a href="${other}">${std === "3" ? "Chuẩn 2.0 cũ" : "Chuẩn 3.0 mới"}</a></nav></header>
<main>
<h1>${esc(title)}</h1>
<p class="lead">${std === "3" ? `Theo chuẩn HSK 3.0 (kỳ thi mới từ 13/12/2026), HSK ${lv} có ${NEW3[lv]} từ mới, cộng dồn từ cấp 1 là ${CUM3[lv]} từ${n !== NEW3[lv] ? ` (trang gộp ${NEW3[lv] - n} mục trùng cách viết nên còn ${n} dòng)` : ""}.${HWN[lv] ? ` Cấp này còn yêu cầu viết tay ${HWN[lv]} chữ, xem <a href="#viet-tay">danh sách bên dưới</a>.` : ""} Danh sách theo chuẩn 2.0 cũ vẫn ở <a href="${other}">trang này</a>.` : `HSK ${lv} gồm ${COUNT[lv]} từ theo danh sách HSK 2.0${n > COUNT[lv] ? `, trang thêm ${n - COUNT[lv]} từ thông dụng` : ""}. Từ 13/12/2026 kỳ thi dùng chuẩn 3.0, xem <a href="${other}">danh sách HSK ${lv} mới</a>.`} Các từ được chia theo chủ đề, đúng như các chặng trong lộ trình học của trang. Âm Hán Việt giúp người Việt đoán nghĩa và nhớ chữ nhanh hơn.</p>
<a class="cta" href="./?lv=${lv}#bai-hoc">Học HSK ${lv} miễn phí ngay</a>
${hwSec}
${sections}
</main>
<footer>Chinh phục tiếng Trung · thiết kế: Vân Anh. Danh sách từ ${std === "3" ? "và chữ viết tay theo đề cương HSK 3.0 (GF0025-2021), dữ liệu đối chiếu từ github.com/ofou/hsk (MIT)" : "đối chiếu HSK 2.0"}; nghĩa tiếng Việt do trang biên soạn; âm Hán Việt sinh tự động từ dữ liệu hanviet-pinyin-words (MIT). Cập nhật ${today}.</footer>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, me), html);
  files.push(me);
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
