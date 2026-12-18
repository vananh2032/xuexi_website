#!/usr/bin/env node
/* Kiểm tra tĩnh trước khi đẩy lên (không cần trình duyệt): node tools/kiem-tra.js
   - mọi tệp được index.html nhắc tới đều tồn tại, mọi tệp js/ đều được nạp;
   - số phiên bản ?v= trong index.html thống nhất, và mọi tệp của trang có trong SHELL của sw.js;
   - cú pháp từng tệp .js hợp lệ;
   - thuật toán FSRS cho kết quả hợp lý (khoảng ôn tăng dần khi nhớ đúng, giảm khi quên);
   - nếu đặt BASE_REF (ví dụ origin/main): sửa mã mà không tăng ?v= và V trong sw.js thì báo lỗi. */
const fs = require("fs"),
  path = require("path"),
  cp = require("child_process"),
  vm = require("vm");
const root = path.join(__dirname, "..");
const rd = (f) => fs.readFileSync(path.join(root, f), "utf8");
let bad = 0;
const fail = (m) => (console.error("✗ " + m), bad++);
const ok = (m) => console.log("✓ " + m);

const html = rd("index.html"),
  sw = rd("sw.js");

/* 1. tệp được nhắc tới tồn tại */
const refs = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"#]+?)(?:\?v=([^"]*))?"/g)]
  .map((m) => ({ f: m[1], v: m[2] }))
  .filter((r) => !/^https?:|^data:/.test(r.f) && !r.f.startsWith("#"));
const missing = refs.filter((r) => !fs.existsSync(path.join(root, r.f)));
missing.length ? fail("Thiếu tệp được index.html nhắc tới: " + missing.map((r) => r.f).join(", ")) : ok(refs.length + " tệp trong index.html đều tồn tại");

/* 2. js/ đều được nạp */
const jsDisk = fs.readdirSync(path.join(root, "js")).filter((f) => f.endsWith(".js")).map((f) => "js/" + f);
const jsLoaded = new Set(refs.map((r) => r.f));
const unloaded = jsDisk.filter((f) => !jsLoaded.has(f));
unloaded.length ? fail("Tệp trong js/ chưa được nạp trong index.html: " + unloaded.join(", ")) : ok("mọi tệp trong js/ đều được nạp");

/* 3. số phiên bản ?v= thống nhất */
const vers = [...new Set(refs.map((r) => r.v).filter(Boolean))];
vers.length === 1 ? ok("số phiên bản ?v=" + vers[0] + " thống nhất") : fail("index.html có nhiều số ?v= khác nhau: " + vers.join(", "));
const unv = refs.filter((r) => !r.v && /\.(js|css)$/.test(r.f)).map((r) => r.f);
unv.length ? fail("Tệp không có ?v=: " + unv.join(", ")) : ok("mọi tệp .js/.css đều có ?v=");

/* 4. sw.js: SHELL đủ tệp */
const shell = (sw.match(/const SHELL = \[([\s\S]*?)\];/) || [, ""])[1].match(/"([^"]+)"/g)?.map((s) => s.slice(1, -1)) || [];
const noShell = refs.map((r) => r.f).filter((f) => /\.(js|css)$/.test(f) && !shell.includes(f));
noShell.length ? fail("sw.js SHELL thiếu: " + noShell.join(", ")) : ok("sw.js SHELL có đủ tệp của trang");
const gone = shell.filter((f) => f !== "./" && !fs.existsSync(path.join(root, f)));
gone.length ? fail("sw.js SHELL liệt kê tệp không tồn tại: " + gone.join(", ")) : ok("mọi tệp trong SHELL đều tồn tại");
const V = (sw.match(/const V = "([^"]+)"/) || [])[1];
V ? ok("sw.js V = " + V) : fail("Không tìm thấy V trong sw.js");

/* 5. cú pháp */
let synt = 0;
for (const f of [...jsDisk, "data.js", "hsk3.js", "nguphap3.js", "viet3.js", "vidu.js", "hanviet.js", "pinyin-zi.js", "config.js", "sw.js"]) {
  try {
    new vm.Script(rd(f), { filename: f });
  } catch (e) {
    fail("Lỗi cú pháp " + f + ": " + e.message);
    synt++;
  }
}
if (!synt) ok("cú pháp mọi tệp .js hợp lệ");

/* 6. FSRS */
try {
  const src = rd("js/02-skills.js");
  const code = src.slice(src.indexOf("const GAP"), src.indexOf("const today0")) + ";return {fsNext,fsIv}";
  const { fsNext, fsIv } = new Function(code)();
  let m = fsNext(null, 0, 3),
    prev = fsIv(m.s),
    good = true;
  for (let i = 0; i < 6; i++) {
    m = fsNext(m, prev, 3);
    const iv = fsIv(m.s);
    if (iv <= prev) good = false;
    prev = iv;
  }
  const a = fsNext({ d: 5, s: 30 }, 30, 1);
  const e = fsNext({ d: 5, s: 10 }, 10, 4).s,
    h = fsNext({ d: 5, s: 10 }, 10, 2).s;
  good && a.s < 30 && e > h ? ok("FSRS: khoảng ôn tăng khi nhớ đúng, giảm khi quên, Dễ > Khó") : fail("FSRS cho kết quả bất thường");
} catch (e) {
  fail("Không chạy được kiểm tra FSRS: " + e.message);
}

/* 7. đã tăng phiên bản chưa (chỉ khi có BASE_REF) */
const base = process.env.BASE_REF;
if (base) {
  try {
    const sh = (c) => cp.execSync(c, { cwd: root, encoding: "utf8" });
    const changed = sh(`git diff --name-only ${base}...HEAD`).split("\n").filter(Boolean);
    const code = changed.filter((f) => /\.(js|css|html|webmanifest)$/.test(f) && f !== "sw.js" && !f.startsWith("tools/") && !/^hsk\d\.html$/.test(f));
    if (code.length) {
      const old = sh(`git show ${base}:index.html`),
        oldSw = sh(`git show ${base}:sw.js`);
      const ov = (old.match(/\?v=([^"]+)"/) || [])[1],
        oV = (oldSw.match(/const V = "([^"]+)"/) || [])[1];
      ov === vers[0] ? fail(`Có sửa mã (${code.slice(0, 3).join(", ")}…) nhưng ?v= trong index.html vẫn là ${ov}`) : ok("?v= đã đổi " + ov + " → " + vers[0]);
      oV === V ? fail(`Có sửa mã nhưng V trong sw.js vẫn là ${oV}`) : ok("V trong sw.js đã đổi " + oV + " → " + V);
    } else ok("không sửa mã nên không cần tăng phiên bản");
  } catch (e) {
    console.log("(bỏ qua kiểm tra phiên bản: " + e.message.split("\n")[0] + ")");
  }
}

console.log(bad ? `\n${bad} lỗi` : "\nTất cả đều đạt");
process.exit(bad ? 1 : 0);
