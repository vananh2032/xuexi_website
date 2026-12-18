/* Giao diện "Chấm thanh điệu" trong trang Luyện nói. Phần phân tích nằm ở js/17-thanh-dieu.js (TONE).
   Ghi âm bằng micro của trình duyệt, phân tích ngay trên máy, không gửi âm thanh đi đâu.
   Tên biến dùng tiền tố tc* để không trùng với các tệp js/ khác (chúng dùng chung phạm vi toàn cục). */
const TC_NAME = ["", "cao và bằng", "đi lên (như dấu sắc)", "xuống thấp rồi lên nhẹ", "đi xuống mạnh (như dấu nặng)"];
const TC_SHORT = ["thanh nhẹ", "thanh 1", "thanh 2", "thanh 3", "thanh 4"];
/* hình dạng thanh mẫu theo thang Chao (1 thấp … 5 cao), vẽ theo đúng tầm giọng của người nói để so hình dạng */
const TC_CHAO = { 1: [3, 3], 2: [1, 5], 3: [2.2, 1, 3.8], 4: [5, 1] };
let tcRec = null;

const tcEsc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const tcSet = (t) => ($("toneSt").textContent = t);

function tcReset() {
  tcStop(true);
  $("toneOut").innerHTML = "";
  tcSet("Bấm rồi đọc to từ hoặc câu ở trên (khoảng 1–6 giây). Máy so đường lên xuống của giọng bạn với thanh mẫu.");
}

/* ---------- ghi âm ---------- */
async function tcStart() {
  if (tcRec) return tcStop(false);
  const it = spCur(),
    full = TONE.spoken(it[1], it[0]);
  if (!full.length) {
    tcSet("Mục này không có pinyin để chấm.");
    return;
  }
  /* câu dài thì máy tách âm tiết kém chính xác: chỉ chấm 6 âm tiết đầu */
  const exp = full.length > 8 ? full.slice(0, 6) : full;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !(window.AudioContext || window.webkitAudioContext)) {
    tcSet("Trình duyệt này không cho ghi âm trực tiếp. Hãy mở bằng Chrome, Edge hoặc Safari mới (địa chỉ phải bắt đầu bằng https).");
    return;
  }
  micStop();
  if (typeof audEl !== "undefined" && audEl) audEl.pause();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  $("toneOut").innerHTML = "";
  let st;
  try {
    st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
  } catch (e) {
    tcSet(
      e && e.name === "NotFoundError"
        ? "Không tìm thấy micro trên máy. Kiểm tra micro rồi thử lại."
        : "Bạn chưa cho phép micro. Hãy cho phép micro cho trang này rồi thử lại.",
    );
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext,
    ac = new AC();
  try {
    await ac.resume();
  } catch (e) {}
  const src = ac.createMediaStreamSource(st),
    pr = ac.createScriptProcessor(4096, 1, 1),
    r = { st, ac, src, pr, chunks: [], t0: performance.now(), heard: false, quiet: 0, floor: 0, n: 0, exp, it, full: full.length, max: exp.length > 3 ? 10 : 6 };
  pr.onaudioprocess = (e) => {
    const d = e.inputBuffer.getChannelData(0);
    r.chunks.push(new Float32Array(d));
    let s = 0;
    for (let i = 0; i < d.length; i++) s += d[i] * d[i];
    const rms = Math.sqrt(s / d.length),
      sec = d.length / ac.sampleRate;
    if (r.n++ < 4) r.floor = Math.max(r.floor, rms);
    else if (rms > Math.max(0.015, r.floor * 4)) {
      r.heard = true;
      r.quiet = 0;
    } else if (r.heard) r.quiet += sec;
    if (r.heard && r.quiet > 0.9) setTimeout(() => tcStop(false), 0);
    else if ((performance.now() - r.t0) / 1000 > r.max) setTimeout(() => tcStop(false), 0);
  };
  src.connect(pr);
  pr.connect(ac.destination);
  tcRec = r;
  $("toneBtn").classList.add("on");
  $("toneBtn").lastChild.textContent = " Dừng";
  tcSet(full.length > 8 ? "Câu dài: chỉ chấm 6 âm tiết đầu. Hãy đọc 6 âm tiết đầu thật rõ rồi dừng lại." : "Đang nghe… hãy đọc to và rõ. Máy tự dừng khi bạn ngừng nói.");
}

function tcStop(cancel) {
  const r = tcRec;
  if (!r) return;
  tcRec = null;
  r.pr.onaudioprocess = null;
  try {
    r.src.disconnect();
    r.pr.disconnect();
  } catch (e) {}
  r.st.getTracks().forEach((t) => t.stop());
  const sr = r.ac.sampleRate;
  r.ac.close().catch(() => {});
  $("toneBtn").classList.remove("on");
  $("toneBtn").lastChild.textContent = " Chấm thanh điệu";
  if (cancel) return;
  const len = r.chunks.reduce((s, c) => s + c.length, 0),
    x = new Float32Array(len);
  let o = 0;
  for (const c of r.chunks) {
    x.set(c, o);
    o += c.length;
  }
  if (!r.heard) {
    tcSet("Máy chưa nghe thấy giọng bạn. Nói to hơn, ghé micro gần hơn rồi thử lại.");
    return;
  }
  tcSet("Đang phân tích…");
  setTimeout(() => tcShow(x, sr, r.exp, r.it, r.full), 30);
}

/* ---------- kết quả ---------- */
function tcShow(x, sr, exp, it, full) {
  let res;
  try {
    res = TONE.analyze(x, sr, exp);
  } catch (e) {
    tcSet("Có lỗi khi phân tích âm thanh, hãy thử lại.");
    return;
  }
  if (!res.ok || res.tooShort) {
    tcSet("Máy không bắt được cao độ giọng bạn (nói quá nhỏ, quá ngắn hoặc nhiều tiếng ồn). Hãy đọc to, rõ, ở nơi yên tĩnh rồi thử lại.");
    return;
  }
  if (res.syl.length !== exp.length) {
    tcSet(`Máy chỉ tách được ${res.syl.length}/${exp.length} âm tiết. Hãy đọc chậm, tách rõ từng âm tiết, đủ cả từ/câu rồi thử lại.`);
    return;
  }
  const pys = TONE.sylsOf(it[1]),
    hz = [...it[0].replace(/[^一-鿿]/g, "")],
    useHz = hz.length === full,
    rows = [];
  let pts = 0,
    graded = 0;
  res.syl.forEach((s, i) => {
    const e = exp[i],
      py = pys[i] ? pys[i][0] : "",
      dict = pys[i] ? pys[i][1] : e;
    let cls = "neu",
      msg = "";
    if (e === 0) msg = "Thanh nhẹ: đọc ngắn và nhẹ, không chấm.";
    else {
      graded++;
      const p = s.prob[e - 1];
      if (s.tone === e) (cls = "ok"), (pts += 1), (msg = `Đúng thanh ${e}.`);
      else if (p >= 0.3) (cls = "near"), (pts += 0.5), (msg = `Gần đúng. Giọng bạn nghiêng về thanh ${s.tone}; thanh ${e} cần ${TC_NAME[e]}.`);
      else (cls = "no"), (msg = `Bạn đọc giống thanh ${s.tone}. Thanh ${e} cần ${TC_NAME[e]}.`);
      if (dict !== e) msg += ` (Biến điệu: ${dict} → ${e}.)`;
    }
    s.cls = cls;
    rows.push(
      `<li class="tsy ${cls}"><span class="hz">${useHz ? tcEsc(hz[i]) : ""}</span><b>${tcEsc(py)}</b><small>${tcEsc(msg)}</small></li>`,
    );
  });
  const pct = graded ? Math.round((pts / graded) * 100) : 0;
  const head = !graded
    ? "Không có âm tiết nào để chấm."
    : pct >= 85
      ? "Rất tốt! Thanh điệu của bạn khớp với mẫu."
      : pct >= 60
        ? "Khá ổn, còn vài thanh cần chỉnh."
        : "Còn nhiều thanh chưa khớp, hãy nghe mẫu chậm rồi đọc lại.";
  $("toneOut").innerHTML = `<div class="tcHead"><b>${pct}%</b><span>${head}</span></div>${tcChart(res, exp)}<ul class="tcList">${rows.join("")}</ul>
<p class="note" style="text-align:left;margin:8px 0 0">Đây là ước lượng từ đường cao độ giọng bạn (đúng khoảng 87% với giọng người bản ngữ). Giọng khàn, ồn, hoặc đọc quá nhanh có thể bị chấm lệch; thanh 3 là thanh khó nhận ra nhất. Hãy dùng làm gợi ý, kết hợp tự nghe lại.</p>`;
  tcSet(graded ? `Chấm xong: ${Math.round(pts)}/${graded} âm tiết khớp.` : "");
  if (graded) {
    rnd("noi", pct >= 70);
    if (pct >= 70) gain(2);
  }
}

/* biểu đồ: đường cao độ của bạn (liền) và thanh mẫu (nét đứt) trên từng âm tiết */
function tcChart(res, exp) {
  const c = res.contour,
    W = 320,
    H = 140,
    PL = 8,
    PB = 22,
    PT = 10;
  const first = Math.max(0, res.runs[0][0] - 4),
    last = Math.min(c.length - 1, res.runs[res.runs.length - 1][1] + 4),
    span = Math.max(1, last - first);
  let lo = 1e9,
    hi = -1e9;
  for (const [a, b] of res.runs)
    for (let i = a; i <= b; i++)
      if (!isNaN(c[i])) {
        lo = Math.min(lo, c[i]);
        hi = Math.max(hi, c[i]);
      }
  const mid = (lo + hi) / 2,
    half = Math.max(5, (hi - lo) / 2 + 1);
  lo = mid - half;
  hi = mid + half;
  const X = (i) => PL + ((i - first) / span) * (W - 2 * PL),
    Y = (v) => PT + (1 - (v - lo) / (hi - lo)) * (H - PT - PB);
  const col = { ok: "var(--jade)", near: "#c98a00", no: "var(--red)", neu: "var(--mut)" };
  let g = `<line x1="${PL}" y1="${H - PB}" x2="${W - PL}" y2="${H - PB}" style="stroke:var(--line)" />`;
  res.syl.forEach((s, i) => {
    const e = exp[i],
      cl = col[s.cls || "neu"];
    if (e > 0) {
      let sum = 0,
        cnt = 0,
        mn = 1e9,
        mx = -1e9;
      for (let k = s.a; k <= s.b; k++)
        if (!isNaN(c[k])) {
          sum += c[k];
          cnt++;
          mn = Math.min(mn, c[k]);
          mx = Math.max(mx, c[k]);
        }
      const mid = sum / cnt,
        sp = Math.max(6, mx - mn),
        ch = TC_CHAO[e],
        n = ch.length,
        pts = ch.map((v, k) => `${X(s.a + ((s.b - s.a) * k) / (n - 1)).toFixed(1)},${Y(mid + ((v - 3) / 2) * (sp / 2)).toFixed(1)}`).join(" ");
      g += `<polyline points="${pts}" fill="none" style="stroke:${cl}" stroke-opacity=".55" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round" />`;
    }
    let d = "";
    for (let k = s.a; k <= s.b; k++) if (!isNaN(c[k])) d += `${d ? "L" : "M"}${X(k).toFixed(1)},${Y(c[k]).toFixed(1)}`;
    g += `<path d="${d}" fill="none" style="stroke:${cl}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />`;
    g += `<text x="${X((s.a + s.b) / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="11" style="fill:var(--mut)">${TC_SHORT[e]}</text>`;
  });
  const lab = res.syl.map((s, i) => `${TC_SHORT[exp[i]]}: ${s.cls === "ok" ? "đúng" : s.cls === "near" ? "gần đúng" : s.cls === "no" ? "chưa đúng" : "không chấm"}`).join("; ");
  return `<svg class="tcChart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Đường cao độ giọng bạn so với thanh mẫu. ${tcEsc(lab)}">${g}</svg>
<div class="tcKey"><span><i class="ln"></i> giọng bạn</span><span><i class="ln dash"></i> thanh mẫu</span></div>`;
}

$("toneBtn").onclick = tcStart;
/* ghi âm thanh điệu và nhận chữ không dùng chung micro một lúc */
const _tcMicClick = $("mic").onclick;
$("mic").onclick = (e) => {
  tcStop(true);
  return _tcMicClick(e);
};
const _spShow = spShow;
spShow = function () {
  _spShow();
  tcReset();
};
addEventListener("hashchange", () => tcStop(true));
document.addEventListener("visibilitychange", () => document.hidden && tcStop(true));
tcReset();
