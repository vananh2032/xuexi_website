/* Đo độ chính xác của bộ chấm thanh điệu trên các bản ghi người đọc thật trong audio/ (cần ffmpeg).
   node tools/kiem-thu-thanh-dieu.js          → in độ chính xác
   node tools/kiem-thu-thanh-dieu.js --xuat   → ghi /tmp/thanh-dieu-ds.json để huấn luyện lại bằng tools/huan-luyen-thanh-dieu.py */
const fs = require("fs"), cp = require("child_process"), path = require("path");
const root = path.join(__dirname, "..");
global.window = {};
require(path.join(root, "hsk3.js"));
require(path.join(root, "audio/list.js"));
const T = require(path.join(root, "js/17-thanh-dieu.js"));
const tmp = fs.mkdtempSync("/tmp/thanhdieu-");
const pcm = (f) => {
  const o = path.join(tmp, path.basename(f) + ".f32");
  cp.execFileSync("ffmpeg", ["-v", "error", "-y", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", o]);
  const b = fs.readFileSync(o);
  return new Float32Array(b.buffer, b.byteOffset, b.length / 4);
};
const rows = [];
const conf = {};
const add = (g, src, exp, x, pick) => {
  const r = T.analyze(x, 16000, exp);
  if (!r.syl.length || r.syl.length !== exp.length) return;
  r.syl.forEach((s, i) => rows.push({ g, y: exp[i], x: s.f.x, src, got: s.tone }));
};
for (const f of fs.readdirSync(path.join(root, "audio/py"))) {
  const m = f.match(/([a-z]+)([1-4])\.mp3$/);
  if (m) add("s:" + f, "syl", [+m[2]], pcm(path.join(root, "audio/py", f)));
}
const have = new Set(window.AUDIO_WORDS.split("|")), seen = new Set();
for (const lv of Object.values(window.HSK3.T))
  for (const st of lv)
    for (const e of st.w.split(";")) {
      const [z, py] = e.split("|");
      if (!z || !py || seen.has(z) || !have.has(z)) continue;
      seen.add(z);
      const t = T.tonesOf(py);
      if (t.length < 2 || t.length > 3 || t.includes(0) || [...z].length !== t.length) continue;
      const hex = [...z].map((c) => c.codePointAt(0).toString(16).padStart(4, "0")).join("-"),
        f = path.join(root, "audio", hex + ".mp3");
      if (fs.existsSync(f)) add("w:" + hex, "word", T.spoken(py, z), pcm(f));
    }
let ok = 0;
for (const r of rows) {
  const k = r.y + ">" + r.got;
  conf[k] = (conf[k] || 0) + 1;
  if (r.got === r.y) ok++;
}
console.log(`Âm tiết: ${rows.length}, đúng ${ok} (${((100 * ok) / rows.length).toFixed(1)}%) — số liệu trên tập huấn luyện; kiểm chéo xem huan-luyen-thanh-dieu.py`);
console.log("Ma trận nhầm (mong đợi>nhận ra):", conf);
if (process.argv.includes("--xuat")) {
  const xs = rows.map((r) => ({ g: r.g, y: r.y, src: r.src, x: r.x }));
  fs.writeFileSync("/tmp/thanh-dieu-ds.json", JSON.stringify(xs));
  console.log("Đã ghi /tmp/thanh-dieu-ds.json");
}
fs.rmSync(tmp, { recursive: true, force: true });
