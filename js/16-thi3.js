/* HSK 3.0: luyện viết theo danh sách chữ phải viết tay, và luyện thi nói cấp 3–6.
   Dữ liệu ở viet3.js (window.HSK3.HW, HWI, NOI). Nạp sau js/02-skills.js và js/03-extras.js. */

/* ============ 1. Chữ phải viết tay HSK 3.0 ============ */
let wrSrc = S.wrSrc || "b";
const hwData = () => (window.HSK3 && window.HSK3.HW && window.HSK3.HWI ? window.HSK3 : null);
const hwOn = () => wrSrc === "h" && S.lv >= 2 && !!hwData();
/* cấp đang chọn trước, rồi tới chữ các cấp dưới (đề cấp 3 vẫn có thể ra chữ cấp 2) */
function hwChars() {
  const H = hwData().HW,
    out = [];
  for (let l = S.lv; l >= 2; l--) [...(H[l] || "")].forEach((c) => out.push({ c, l }));
  return out;
}
const _wrInit = wrInit;
wrInit = function () {
  const sw = $("wrSrc");
  sw.classList.toggle("hide", !hwData());
  sw.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === wrSrc));
  if (!hwOn()) {
    _wrInit();
    hwPanel();
    return;
  }
  const I = hwData().HWI,
    ok = S.hwOk || {};
  wrChars = hwChars().map(({ c }) => ({ c, w: { h: I[c][1], p: I[c][2], m: I[c][3] } }));
  const first = wrChars.findIndex((x) => !ok[x.c]);
  wrI = first < 0 ? 0 : first;
  wrShow();
  hwPanel();
};
function hwPanel() {
  const P = $("hwPanel");
  if (wrSrc !== "h" || !hwData()) {
    P.classList.add("hide");
    return;
  }
  P.classList.remove("hide");
  if (S.lv < 2) {
    P.innerHTML = `<h3>Chữ phải viết tay HSK 3.0</h3><p style="margin:0">HSK 3.0 cấp 1 chưa yêu cầu viết tay (chỉ cần nhận mặt chữ). Danh sách viết tay bắt đầu từ cấp 2: <b>100 chữ</b>; mỗi cấp sau thêm 150 chữ (cấp 3: <b>250</b>, cấp 4: <b>400</b>, cấp 5: <b>550</b>, cấp 6: <b>700</b>). Chọn cấp 2–6 ở thanh trên cùng để luyện.</p>`;
    return;
  }
  const ok = S.hwOk || {},
    list = hwChars(),
    done = list.filter((x) => ok[x.c]).length,
    cur = wrChars[wrI % wrChars.length],
    byLv = {};
  list.forEach((x, i) => (byLv[x.l] = byLv[x.l] || []).push([x.c, i]));
  P.innerHTML = `<div class="hwhd"><h3 style="margin:0">Chữ phải viết tay đến HSK ${S.lv} </h3><b>${done}/${list.length} chữ đã viết đúng</b></div>
<div class="meter" style="margin:8px 0 12px"><i style="width:${(done / list.length) * 100}%"></i></div>
<p class="muted" style="margin:0 0 10px;font-size:14px">Đề HSK 3.0 từ cấp 2 có câu viết chữ Hán bằng tay. Bấm một chữ để luyện; chữ viết đúng (theo nét, sai không quá 2 nét) được tô xanh.</p>
${Object.keys(byLv)
  .sort((a, b) => b - a)
  .map(
    (l) =>
      `<h4 class="hwlv">Cấp ${l} · ${byLv[l].length} chữ${+l === S.lv ? " mới" : ""}</h4><div class="hwgrid hz">${byLv[l]
        .map(
          ([c, i]) =>
            `<button data-hw="${i}" class="${ok[c] ? "ok" : ""} ${cur && cur.c === c ? "cur" : ""}" aria-label="${esc(c)}${ok[c] ? ", đã viết đúng" : ""}">${esc(c)}</button>`,
        )
        .join("")}</div>`,
  )
  .join("")}`;
}
$("wrSrc").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  wrSrc = b.dataset.m;
  S.wrSrc = wrSrc;
  save();
  wrInit();
};
$("hwPanel").onclick = (e) => {
  const b = e.target.closest("[data-hw]");
  if (!b) return;
  wrI = +b.dataset.hw;
  wrShow();
  hwPanel();
  say(wrChars[wrI].c);
  if (innerWidth < 800) $("wrT").scrollIntoView({ behavior: "smooth" });
};
const _wrShow = wrShow;
wrShow = function () {
  _wrShow();
  if (hwOn()) hwPanel();
};
/* ghi nhận chữ viết đúng (rnd("viet", ok) được gọi đúng một lần cho mỗi chữ) */
const _rnd = rnd;
rnd = function (k, ok) {
  if (k === "viet" && ok && hwOn()) {
    const it = wrChars[wrI % wrChars.length];
    S.hwOk = S.hwOk || {};
    if (it && !S.hwOk[it.c]) {
      S.hwOk[it.c] = 1;
      save();
      setTimeout(hwPanel, 0);
    }
  }
  return _rnd.apply(this, arguments);
};
wrInit();

/* ============ 2. Luyện thi nói HSK 3.0 (cấp 3–6) ============ */
/* Dạng đề: cấp 3 có 15 câu (8 nghe nhắc lại, 5 nhìn tranh nói câu, 2 trả lời câu hỏi);
   cấp 4–6 có 5 câu (2 nghe rồi kể lại, 1 nhìn tranh nói đoạn, 2 trả lời câu hỏi), cấp 5–6 dài hơn.
   Máy chỉ chấm ước tính: độ khớp chữ, có dùng từ yêu cầu không, nói đủ dài không. Không chấm thanh điệu. */
let SNX = null,
  snLv = Math.max(3, Math.min(6, S.lv)),
  snRec = null,
  snTxt = "",
  snTm = 0;
const snSR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
function snBuild(lv) {
  const N = (window.HSK3 && window.HSK3.NOI) || {},
    task = [];
  if (lv === 3) {
    const pool = shuf(
      [2, 3]
        .flatMap((l) => SEN[l] || [])
        .filter((s) => {
          const n = s[0].replace(/ /g, "").length;
          return n >= 5 && n <= 14;
        }),
    );
    pool.slice(0, 8).forEach((s) =>
      task.push({ k: "rep", part: 0, z: s[0].replace(/ /g, ""), py: s[1], vi: s[2], sec: 15 }),
    );
    shuf(N.p3 || [])
      .slice(0, 5)
      .forEach(([pic, w, ex, vi]) => task.push({ k: "pic", part: 1, pic, w: [w], ex, vi, min: 7, sec: 25 }));
    shuf(N.q3 || [])
      .slice(0, 2)
      .forEach(([q, qv, ex, vi]) => task.push({ k: "q", part: 2, q, qv, ex, vi, min: 12, sec: 40 }));
  } else {
    /* cấp 4–6: 2 câu nghe rồi kể lại, 1 câu nhìn tranh nói đoạn, 2 câu trả lời. Cấp càng cao đoạn nói càng dài */
    const k = lv === 4 ? "4" : String(lv),
      M = { 4: [25, 40, 45], 5: [55, 70, 80], 6: [70, 90, 100] }[lv],
      T2 = { 4: [90, 120, 120], 5: [100, 120, 150], 6: [110, 150, 180] }[lv],
      pic = lv === 4 ? N.p4 : N["w" + lv];
    shuf(N["r" + k] || [])
      .slice(0, 2)
      .forEach(([z, vi, kw]) => task.push({ k: "re", part: 0, z, vi, kw: kw.split(" "), min: M[0], sec: T2[0] }));
    shuf(pic || [])
      .slice(0, 1)
      .forEach(([pic, ws, ex, vi]) => task.push({ k: "pic", part: 1, pic, w: ws.split(" · "), ex, vi, min: M[1], sec: T2[1] }));
    shuf(N["q" + k] || [])
      .slice(0, 2)
      .forEach(([q, qv, ex, vi]) => task.push({ k: "q", part: 2, q, qv, ex, vi, min: M[2], sec: T2[2] }));
  }
  return task;
}
const SNP = {
  3: ["Nghe và nhắc lại", "Nhìn tranh nói một câu", "Trả lời câu hỏi"],
  4: ["Nghe rồi kể lại", "Nhìn tranh nói một đoạn", "Trả lời câu hỏi"],
  5: ["Nghe rồi kể lại", "Nhìn tranh nói một đoạn", "Trả lời câu hỏi"],
  6: ["Nghe rồi kể lại", "Nhìn tranh nói một đoạn", "Trả lời câu hỏi"],
};
/* chữ Hán máy nghe được (bỏ dấu câu) */
const snHz = (t) => (numZh(String(t)).match(/[一-鿿]/g) || []).join("");
/* có từ w trong lời nói không: so theo âm, không xét thanh, để 她/他, 在/再 vẫn tính */
function snHas(said, w) {
  const a = [...w].map(zhTok),
    g = zhKey(said);
  for (let i = 0; i + a.length <= g.length; i++) if (a.every((x, j) => tokEq(x, g[i + j]))) return true;
  return false;
}
function snScore(t, said) {
  const n = snHz(said).length;
  if (!n) return 0;
  if (t.k === "rep") {
    const tgt = [...t.z.replace(/[^一-鿿]/g, "")].map(zhTok),
      got = zhKey(said);
    return Math.round((lcs(tgt, got) / Math.max(tgt.length, got.length)) * 100);
  }
  const len = Math.min(1, n / t.min);
  if (t.k === "pic") {
    const used = t.w.filter((w) => snHas(said, w)).length / t.w.length;
    return Math.round(used * 40 + len * 60);
  }
  if (t.k === "re") {
    const hit = t.kw.filter((w) => snHas(said, w)).length / t.kw.length;
    return Math.round(Math.min(1, hit * 1.4) * 60 + len * 40);
  }
  return Math.round(len * 100);
}
function snHome() {
  snStop(true);
  SNX = null;
  const p = SNP[snLv];
  $("tnBox").innerHTML = `<div class="tstart"><div class="tcover"><h2>Luyện thi nói HSK ${snLv} · dạng đề 3.0</h2>
<div class="seg" id="snLv">${[3, 4, 5, 6].map((l) => `<button data-l="${l}" aria-pressed="${snLv === l}">HSK ${l}</button>`).join("")}</div>
<div class="tparts">${
    snLv === 3
      ? `<div><span>Phần 1 · ${p[0]}</span><b>8 câu</b></div><div><span>Phần 2 · ${p[1]}</span><b>5 câu</b></div><div><span>Phần 3 · ${p[2]}</span><b>2 câu</b></div>`
      : `<div><span>Phần 1 · ${p[0]}</span><b>2 câu</b></div><div><span>Phần 2 · ${p[1]}</span><b>1 câu</b></div><div><span>Phần 3 · ${p[2]}</span><b>2 câu</b></div>`
  }<div><span>Kỷ lục của bạn</span><b>${(S.tn || {})[snLv] != null ? S.tn[snLv] + "/100" : "Chưa thi"}</b></div></div>
<p style="margin:0;opacity:.9">Từ HSK 3.0, cấp 3 trở lên có thi nói kèm bài thi viết. Mỗi câu: nghe hoặc xem đề, bấm micro rồi nói; hết giờ máy tự dừng. Sau mỗi câu có câu mẫu để so.</p>
<button class="btn w big" id="tnGo" style="justify-self:start">Bắt đầu</button></div>
<div class="panel" style="margin-top:12px"><h3>Máy chấm thế nào?</h3><ul style="margin:0;padding-left:20px;display:grid;gap:6px;font-size:15px">
<li><b>Nhắc lại:</b> so từng chữ máy nghe được với câu mẫu.</li>
<li><b>Nhìn tranh, trả lời, kể lại:</b> có dùng từ yêu cầu hoặc ý chính không, và nói có đủ dài không (cấp 3: một câu ≥ 7 chữ; cấp 4: đoạn ≥ 40 chữ; cấp 5: ≥ 70 chữ; cấp 6: ≥ 90 chữ).</li>
<li>Điểm thi nói <b>chưa tính thanh điệu</b> và ngữ pháp, nên chỉ để tham khảo. Muốn kiểm tra thanh điệu, dùng nút <b>Chấm thanh điệu</b> ở chế độ Từ hoặc Câu.</li>
${snSR() ? "" : "<li><b>Trình duyệt này chưa nhận được giọng nói</b>, bạn vẫn luyện được: nói to theo đề rồi tự chấm. Nên mở bằng Chrome, Edge hoặc Safari mới.</li>"}</ul></div></div>`;
}
function snShow() {
  const t = SNX.t[SNX.i],
    p = SNP[SNX.lv],
    r = SNX.r[SNX.i];
  let body = "";
  if (t.k === "rep")
    body = `<p class="lq">Nghe câu rồi nói lại y như vậy.</p><div class="lbig"><button class="spk xl" data-tns="z" aria-label="Nghe">${IC.spk}</button><span class="muted">Được nghe 2 lần</span></div>`;
  else if (t.k === "re")
    body = `<p class="lq">Nghe đoạn văn, rồi kể lại nội dung bằng lời của bạn.</p><div class="lbig"><button class="spk xl" data-tns="z" aria-label="Nghe">${IC.spk}</button><span class="muted">Được nghe 2 lần</span></div>`;
  else if (t.k === "pic")
    body = `<p class="lq">${t.w.length > 1 ? `Nhìn tranh, nói một đoạn ngắn có dùng <span class="hz">「${t.w.join("」「")}」</span>` : `Nhìn tranh, dùng <span class="hz">「${t.w[0]}」</span> nói một câu`}</p><div class="tpic" aria-hidden="true">${t.pic}</div>`;
  else
    body = `<p class="lq">Nghe câu hỏi rồi trả lời${SNX.lv >= 4 ? " thành một đoạn (khoảng 1–2 phút)" : " (2–3 câu)"}.</p><div class="lbig"><button class="spk xl" data-tns="q" aria-label="Nghe câu hỏi">${IC.spk}</button><button class="lnk" id="tnShowQ">Xem chữ</button></div><div class="tbig2 hz hide" id="tnQ">${esc(t.q)}<div class="muted" style="font-size:15px">${esc(t.qv)}</div></div>`;
  const sample =
    t.k === "rep" ? `${t.z}<div class="py">${esc(t.py)}</div>` : esc(t.k === "re" ? t.z : t.ex);
  $("tnBox").innerHTML = `<div class="ttop"><b>HSK ${SNX.lv} · Phần ${t.part + 1}: ${p[t.part]}</b><span>Câu ${SNX.i + 1} / ${SNX.t.length}</span><span class="clock" id="tnClock">${t.sec}s</span></div>
<div class="two"><div class="panel" style="text-align:center">${body}</div>
<div class="panel" style="display:grid;gap:10px;justify-items:center;text-align:center">
${
  snSR()
    ? `<button class="mic" id="tnMic" aria-label="Bắt đầu nói">${IC.mic}</button><div class="muted" id="tnSt" style="font-size:14px">${r ? "Đã chấm. Có thể nói lại để chấm lần nữa." : `Bấm micro rồi nói, tối đa ${t.sec} giây`}</div>`
    : `<div class="muted" style="font-size:14px">Nói to câu trả lời, rồi xem mẫu và tự chấm.</div>`
}
<div class="heard hz" id="tnHeard">${r ? esc(r.said) : ""}</div>
<div id="tnRes" class="${r ? "" : "hide"}" style="width:100%">${r ? snResHtml(t, r) : ""}</div>
<details class="tnSample" ${r ? "open" : ""} style="width:100%;text-align:left"><summary>Xem ${t.k === "rep" || t.k === "re" ? "nội dung đoạn nghe" : "câu trả lời mẫu"}</summary><div class="hz" style="font-size:19px;margin-top:6px">${sample}</div><div class="muted" style="font-size:15px">${esc(t.vi)}</div></details>
<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><span class="muted" style="font-size:14px;align-self:center">Tự chấm:</span><button class="btn" data-tnself="30">Chưa được</button><button class="btn" data-tnself="65">Khá</button><button class="btn j" data-tnself="90">Tốt</button></div>
</div></div>
<div class="tfoot"><div style="display:flex;gap:10px">${SNX.i > 0 ? '<button class="btn" id="tnPrev">Câu trước</button>' : ""}</div><button class="btn p big" id="tnNext">${SNX.i < SNX.t.length - 1 ? "Câu tiếp" : "Xem kết quả"}</button></div>`;
  SNX.heard = 0;
  if (t.k !== "pic" && !r)
    setTimeout(() => {
      if (SNX && SNX.t[SNX.i] === t && !$("tnBox").classList.contains("hide")) snPlay(t.k === "q" ? "q" : "z");
    }, 300);
}
function snResHtml(t, r) {
  const c = r.v >= 80 ? "var(--jade)" : r.v >= 50 ? "#e07800" : "var(--red)";
  const note =
    r.self != null
      ? "Bạn tự chấm"
      : t.k === "rep"
        ? "Khớp chữ với câu mẫu (chưa xét thanh điệu)"
        : t.k === "pic"
          ? `${r.n} chữ · ${t.w.filter((w) => snHas(r.said, w)).length}/${t.w.length} từ yêu cầu`
          : t.k === "re"
            ? `${r.n} chữ · có ${t.kw.filter((w) => snHas(r.said, w)).length}/${t.kw.length} ý chính`
            : `${r.n} chữ · nên nói ít nhất ${t.min} chữ`;
  return `<div class="meter"><i style="width:${r.v}%;background:${c}"></i></div><b>${r.v}/100</b> <span class="muted" style="font-size:14px">${note}</span>`;
}
function snPlay(k) {
  const t = SNX && SNX.t[SNX.i];
  if (!t || !(k === "q" ? t.q : t.z)) return;
  if (SNX.heard >= 2 && k === "z") return toast("Đề thật chỉ cho nghe 2 lần");
  if (k === "z") SNX.heard++;
  say(k === "q" ? t.q : t.z, t.k === "re" ? 0.85 : 0.9);
}
function snSet(v, said, self) {
  SNX.r[SNX.i] = { v, said, n: snHz(said).length, self };
  const t = SNX.t[SNX.i];
  $("tnRes").classList.remove("hide");
  $("tnRes").innerHTML = snResHtml(t, SNX.r[SNX.i]);
  const d = document.querySelector("#tnBox .tnSample");
  if (d) d.open = true;
}
function snStart() {
  const SR = snSR();
  if (!SR) return;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  if (typeof audEl !== "undefined" && audEl) audEl.pause();
  const t = SNX.t[SNX.i];
  snTxt = "";
  let mid = "";
  const r = new SR();
  r.lang = "zh-CN";
  r.interimResults = true;
  r.continuous = true;
  r.onresult = (e) => {
    mid = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const x = e.results[i][0].transcript;
      if (e.results[i].isFinal) snTxt += x;
      else mid += x;
    }
    const h = $("tnHeard");
    if (h) h.textContent = snTxt + mid;
  };
  r.onerror = (e) => {
    const st = $("tnSt");
    if (!st) return;
    st.textContent =
      e.error === "not-allowed"
        ? "Bạn chưa cho phép micro. Hãy cho phép rồi thử lại, hoặc nói to rồi tự chấm."
        : e.error === "no-speech"
          ? "Chưa nghe thấy gì, bấm micro rồi nói to hơn nhé"
          : e.error === "network"
            ? "Nhận giọng nói cần có mạng"
            : "Không nhận được giọng nói, thử lại hoặc tự chấm";
  };
  r.onend = () => {
    const said = (snTxt + mid).trim();
    snRec = null;
    clearInterval(snTm);
    const m = $("tnMic");
    if (m) m.classList.remove("on");
    if (!SNX || SNX.t[SNX.i] !== t) return;
    if (said) {
      snSet(snScore(t, said), said);
      $("tnSt").textContent = "Đã chấm. Nghe câu mẫu rồi nói lại nếu muốn.";
    }
  };
  try {
    r.start();
  } catch (e) {
    return;
  }
  snRec = r;
  $("tnMic").classList.add("on");
  $("tnSt").textContent = "Đang nghe… bấm lần nữa để dừng";
  $("tnHeard").textContent = "";
  let left = t.sec;
  $("tnClock").textContent = left + "s";
  clearInterval(snTm);
  snTm = setInterval(() => {
    left--;
    const c = $("tnClock");
    if (c) c.textContent = Math.max(0, left) + "s";
    if (left <= 0) snStop();
  }, 1000);
}
function snStop(abort) {
  clearInterval(snTm);
  if (!snRec) return;
  try {
    abort ? snRec.abort() : snRec.stop();
  } catch (e) {}
  if (abort) snRec = null;
}
function snEnd() {
  snStop(true);
  const done = SNX.r.filter(Boolean),
    avg = done.length ? Math.round(SNX.r.reduce((a, r) => a + (r ? r.v : 0), 0) / SNX.t.length) : 0,
    pass = avg >= 60;
  S.tn = S.tn || {};
  if (S.tn[SNX.lv] == null || avg > S.tn[SNX.lv]) S.tn[SNX.lv] = avg;
  save();
  gain(pass ? 30 : 10);
  beep(pass ? "win" : "no");
  const p = SNP[SNX.lv];
  $("tnBox").innerHTML = `<div class="cert"><div><div class="seal3 hz ${pass ? "" : "f"}">${pass ? "合格" : "加油"}</div><p class="muted" style="margin:0">Kết quả luyện thi nói</p><h2>HSK ${SNX.lv} · ${avg}/100</h2>
<p style="font-size:15px">${pass ? "Nói khá tốt! Tiếp tục luyện để nói tự nhiên và đúng thanh điệu hơn." : "Chưa đạt 60 điểm. Nghe lại câu mẫu, tập nói chậm và rõ từng chữ."} Đã làm ${done.length}/${SNX.t.length} câu; câu bỏ qua tính 0 điểm.</p>
<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn p big" id="tnGo">Làm đề mới</button><button class="btn big" id="tnBack">Chọn cấp</button></div></div>
<div style="padding-top:30px">${[0, 1, 2]
    .map((k) => {
      const ix = SNX.t.map((t, i) => (t.part === k ? i : -1)).filter((i) => i >= 0),
        v = ix.length ? Math.round(ix.reduce((a, i) => a + (SNX.r[i] ? SNX.r[i].v : 0), 0) / ix.length) : 0;
      return `<div class="secrow"><span>${p[k]}</span><div class="pbar"><i style="width:${v}%;background:${v >= 60 ? "var(--jade)" : "#e07800"}"></i></div><b>${v}</b></div>`;
    })
    .join("")}</div></div>`;
  window.scrollTo(0, 0);
}
$("tnBox").onclick = (e) => {
  const t = e.target;
  const l = t.closest("#snLv button");
  if (l) {
    snLv = +l.dataset.l;
    return snHome();
  }
  if (t.closest("#tnGo")) {
    SNX = { lv: snLv, t: snBuild(snLv), r: [], i: 0 };
    return snShow();
  }
  if (t.closest("#tnBack")) return snHome();
  if (!SNX) return;
  const s = t.closest("[data-tns]");
  if (s) return snPlay(s.dataset.tns);
  if (t.closest("#tnShowQ")) return $("tnQ").classList.toggle("hide");
  if (t.closest("#tnMic")) return snRec ? snStop() : snStart();
  const sf = t.closest("[data-tnself]");
  if (sf) {
    snSet(+sf.dataset.tnself, snTxt || "", 1);
    return;
  }
  if (t.closest("#tnPrev")) {
    snStop(true);
    SNX.i--;
    return snShow();
  }
  if (t.closest("#tnNext")) {
    snStop(true);
    if (SNX.i < SNX.t.length - 1) {
      SNX.i++;
      return snShow();
    }
    return snEnd();
  }
};
/* thêm chế độ "Thi nói" vào thanh Từ / Câu của trang Luyện nói */
const _spModeClick = $("spMode").onclick;
$("spMode").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const on = b.dataset.m === "t";
  $("tnBox").classList.toggle("hide", !on);
  $("spTwo").classList.toggle("hide", on);
  const rb = document.querySelector('.round[data-k="noi"]');
  if (rb) rb.classList.toggle("hide", on);
  if (on) {
    $("spMode")
      .querySelectorAll("button")
      .forEach((x) => x.setAttribute("aria-pressed", x === b));
    if (!SNX) snHome();
    return;
  }
  snStop(true);
  _spModeClick(e);
};
/* rời trang thì tắt micro */
addEventListener("hashchange", () => snStop(true));
