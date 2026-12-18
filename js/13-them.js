/* Thêm cho giao diện: thẻ ôn tập trên trang chủ, bài xếp lớp, pháo giấy, khoe cúp,
   lịch chuỗi ngày và tủ cúp thu gọn. Nạp sau 12-main.js; dùng hàm của các tệp trước. */

/* ---------- pháo giấy ---------- */
function confetti(n = 90) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div");
  box.className = "cfbox";
  const C = isCute()
    ? ["#ff7aa8", "#ffc2d8", "#ffd56a", "#a8e0c8", "#fff"]
    : ["#e53935", "#ffc83d", "#ff8a5b", "#34d399", "#7c8cff"];
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    p.style.left = Math.random() * 100 + "%";
    p.style.background = C[i % C.length];
    p.style.setProperty("--d", Math.random() * 0.6 + "s");
    p.style.setProperty("--t", 1.8 + Math.random() * 1.4 + "s");
    p.style.setProperty("--x", Math.random() * 160 - 80 + "px");
    p.style.setProperty("--r", Math.random() * 720 - 360 + "deg");
    if (i % 3 === 0) p.style.borderRadius = "50%";
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3600);
}

/* đạt mục tiêu 50 XP trong ngày → pháo giấy một lần */
{
  const _gain = gain;
  gain = function (n) {
    const t = dstr(new Date()),
      before = S.day === t ? S.today : 0,
      st0 = streakNow();
    _gain(n);
    const st1 = streakNow();
    if (st1 > st0 && [3, 7, 14, 30, 50, 100, 200, 365].includes(st1)) {
      confetti(110);
      toast("Chuỗi " + st1 + " ngày liên tiếp! 🔥");
    }
    if (before < 50 && S.today >= 50 && S.day === t) {
      confetti();
      toast("Đạt mục tiêu 50 XP hôm nay! 🎉");
    }
  };
}

/* ---------- khoe cúp: vẽ ảnh rồi chia sẻ hoặc tải về ---------- */
async function cupShare(lv, ti) {
  const c = cupOf(lv, ti);
  if (!c) return;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1080;
  const x = cv.getContext("2d"),
    cute = isCute();
  const g = x.createLinearGradient(0, 0, 0, 1080);
  if (cute) {
    g.addColorStop(0, "#ffd3e5");
    g.addColorStop(1, "#fff4e8");
  } else {
    g.addColorStop(0, "#bfe3ff");
    g.addColorStop(1, "#fff4e8");
  }
  x.fillStyle = g;
  x.fillRect(0, 0, 1080, 1080);
  const rays = x.createRadialGradient(540, 430, 40, 540, 430, 420);
  rays.addColorStop(0, "rgba(255,226,140,.85)");
  rays.addColorStop(1, "rgba(255,226,140,0)");
  x.fillStyle = rays;
  x.fillRect(0, 0, 1080, 1080);
  const img = new Image();
  img.src = "cup.webp";
  try {
    await img.decode();
  } catch (e) {}
  const F = { g: "none", s: "grayscale(1) brightness(1.08) contrast(1.15)", b: "sepia(.5) hue-rotate(-22deg) saturate(1.25) brightness(.82)" };
  x.filter = F[c.t];
  if (img.width) x.drawImage(img, 540 - 330, 170, 660, (660 * img.height) / img.width);
  x.filter = "none";
  x.textAlign = "center";
  x.fillStyle = cute ? "#5b2f3d" : "#14213d";
  x.font = "800 64px 'Be Vietnam Pro', system-ui, sans-serif";
  x.fillText(CUPN[c.t] + " · chặng " + (ti + 1), 540, 760);
  x.font = "600 44px 'Be Vietnam Pro', system-ui, sans-serif";
  x.fillText(TOP[lv][ti].t + " · HSK " + lv, 540, 830);
  x.font = "600 36px 'Be Vietnam Pro', system-ui, sans-serif";
  x.fillStyle = cute ? "#a06c7c" : "#66718a";
  x.fillText(c.s + " / " + c.m + " sao cả chặng", 540, 890);
  x.fillStyle = cute ? "#ff5c93" : "#e53935";
  x.font = "800 38px 'Be Vietnam Pro', system-ui, sans-serif";
  x.fillText("Chinh phục tiếng Trung", 540, 1000);
  const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
  if (!blob) return;
  const file = new File([blob], "cup-chang-" + (ti + 1) + ".png", { type: "image/png" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "Cúp chặng " + (ti + 1) });
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
  toast("Đã lưu ảnh cúp vào máy.");
}

/* vượt ải chặng → pháo giấy + nút khoe cúp */
{
  const _end = lesEnd;
  lesEnd = function (win) {
    const lv = L && L.lv,
      ti = L && L.node && L.node.ti,
      boss = L && L.boss;
    _end(win);
    if (win && boss && cupOf(lv, ti)) {
      confetti(120);
      const r = $("lesIn").querySelector(".res");
      if (r) {
        r.insertAdjacentHTML("beforeend", `<button class="btn shareb" id="cupShareB">Khoe cúp với bạn bè</button>`);
        $("cupShareB").onclick = () => cupShare(lv, ti);
      }
    }
  };
}

/* ---------- trang chủ: thẻ ôn tập + bài xếp lớp ---------- */
function dueCount() {
  const now = Date.now();
  let n = 0;
  for (const w of W[S.lv] || []) if (S.box[w.h] > 0 && (S.due[w.h] || 0) <= now) n++;
  return n;
}
function revRender() {
  const el = $("revCard");
  if (!el) return;
  const wr = wrongList().length,
    du = dueCount(),
    fresh = !S.xp && !Object.keys(S.les).length && !S.place;
  let h = "";
  if (fresh)
    h += `<div class="card rev place"><span class="revi hz">测</span><div><b>Bạn đã biết chút tiếng Trung?</b><small>Làm bài xếp lớp 14 câu (khoảng 3 phút) để biết nên bắt đầu từ HSK mấy.</small></div><div class="revb"><button class="btn p" id="plGo">Làm bài xếp lớp</button><button class="btn" id="plNo">Học từ đầu</button></div></div>`;
  if (wr || du)
    h += `<div class="card rev"><span class="revi hz">复</span><div><b>Ôn tập hôm nay</b><small>${[du ? du + " thẻ đến hạn ôn" : "", wr ? wr + " từ trong sổ từ sai" : ""].filter(Boolean).join(" · ")}. Ôn 5 phút để không quên.</small></div><div class="revb">${du ? `<button class="btn p" data-go="due">Ôn thẻ đến hạn</button>` : ""}${wr ? `<button class="btn ${du ? "" : "p"}" data-go="wrong">Ôn từ sai</button>` : ""}</div></div>`;
  el.innerHTML = h;
  el.hidden = !h;
  if ($("plGo")) $("plGo").onclick = placeStart;
  if ($("plNo"))
    $("plNo").onclick = () => {
      S.place = 1;
      save();
      revRender();
    };
}
{
  const _home = home;
  home = function () {
    _home();
    try {
      revRender();
    } catch (e) {}
  };
}

/* bài xếp lớp: 14 câu (3 HSK1, 3 HSK2, 2 mỗi cấp 3–6), chọn nghĩa đúng */
let PL = null;
function placeStart() {
  const pick = (a, n) => a.slice().sort(() => Math.random() - 0.5).slice(0, n);
  const qs = [];
  [
    [1, 3],
    [2, 3],
    [3, 2],
    [4, 2],
    [5, 2],
    [6, 2],
  ].forEach(([l, n]) =>
    pick(W[l], n).forEach((w) => {
      const wrong = pick(
        W[l].filter((o) => o.m !== w.m),
        3,
      ).map((o) => o.m);
      qs.push({ l, w, o: pick([w.m, ...wrong], 4) });
    }),
  );
  PL = { qs, i: 0, ok: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 } };
  let m = $("plModal");
  if (!m) {
    m = document.createElement("div");
    m.id = "plModal";
    m.className = "plm";
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.setAttribute("aria-label", "Bài xếp lớp");
    document.body.appendChild(m);
    m.onclick = (e) => {
      if (e.target === m || e.target.closest("[data-plx]")) {
        m.remove();
        return;
      }
      const b = e.target.closest("[data-plo]");
      if (b && !PL.lock) placeAns(b);
      const s = e.target.closest("[data-plstart]");
      if (s) {
        const l = +s.dataset.plstart;
        m.remove();
        if (s.dataset.t) {
          setLv(l);
          location.hash = "kiem-tra";
        } else {
          setLv(l);
          location.hash = "bai-hoc";
        }
      }
    };
  }
  placeShow();
}
function placeShow() {
  const q = PL.qs[PL.i];
  $("plModal").innerHTML = `<div class="plbox"><button class="plx" data-plx aria-label="Đóng">✕</button><div class="plbar"><i style="width:${(PL.i / PL.qs.length) * 100}%"></i></div><small class="muted">Câu ${PL.i + 1} / ${PL.qs.length}</small><div class="plh hz">${esc(q.w.h)}</div><p class="muted" style="margin:0 0 14px">Chữ này nghĩa là gì?</p><div class="plo">${q.o.map((o, i) => `<button class="opt" data-plo="${i}">${esc(o)}</button>`).join("")}<button class="opt plskip" data-plo="-1">Mình chưa biết</button></div></div>`;
}
function placeAns(b) {
  const q = PL.qs[PL.i],
    i = +b.dataset.plo,
    ok = i >= 0 && q.o[i] === q.w.m;
  PL.lock = true;
  if (ok) PL.ok[q.l]++;
  b.classList.add(ok ? "ok" : "no");
  if (!ok)
    $("plModal")
      .querySelectorAll("[data-plo]")
      .forEach((x) => {
        if (+x.dataset.plo >= 0 && q.o[+x.dataset.plo] === q.w.m) x.classList.add("ok");
      });
  setTimeout(() => {
    PL.lock = false;
    PL.i++;
    PL.i < PL.qs.length ? placeShow() : placeEnd();
  }, 650);
}
function placeEnd() {
  const k = PL.ok;
  let rec = 1;
  if (k[1] >= 2) rec = 2;
  if (rec === 2 && k[2] >= 2) rec = 3;
  if (rec === 3 && k[3] >= 2) rec = 4;
  if (rec === 4 && k[4] >= 2) rec = 5;
  if (rec === 5 && k[5] >= 2) rec = 6;
  S.place = rec;
  save();
  const total = k[1] + k[2] + k[3] + k[4] + k[5] + k[6],
    open = lvOpen(rec);
  const btn =
    rec === 1 || open
      ? `<button class="btn p big" data-plstart="${rec}">Bắt đầu học HSK ${rec}</button>`
      : `<button class="btn p big" data-plstart="${rec - 1}" data-t="1">Thi thử HSK ${rec - 1} để mở HSK ${rec}</button><button class="btn big" data-plstart="1">Học từ HSK 1</button>`;
  $("plModal").innerHTML = `<div class="plbox"><button class="plx" data-plx aria-label="Đóng">✕</button><div class="plres"><small>HSK</small>${rec}</div><h2>Gợi ý: bắt đầu từ HSK ${rec}</h2><p class="muted">Bạn đúng ${total}/14 câu (HSK 1: ${k[1]}/3 · HSK 2: ${k[2]}/3 · HSK 3: ${k[3]}/2 · HSK 4: ${k[4]}/2 · HSK 5: ${k[5]}/2 · HSK 6: ${k[6]}/2).${rec > 1 && !open ? ` Các cấp mở lần lượt: đạt từ 60% bài thi thử HSK ${rec - 1} là mở được HSK ${rec}.` : ""}</p><div class="setrow" style="justify-content:center">${btn}</div></div>`;
  revRender();
}

/* ---------- Hồ sơ: lịch chuỗi ngày + tủ cúp thu gọn ---------- */
function calRender() {
  const el = $("cal");
  if (!el) return;
  const now = new Date(),
    wk = 26,
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate()),
    dow = (end.getDay() + 6) % 7,
    start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - dow - (wk - 1) * 7);
  let cells = "",
    days = 0,
    tot = 0;
  for (let i = 0; i < wk * 7; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    if (d > end) {
      cells += '<i class="fut"></i>';
      continue;
    }
    const xp = (S.hist || {})[dstr(d)] || 0,
      lvx = xp >= 50 ? 4 : xp >= 30 ? 3 : xp >= 10 ? 2 : xp > 0 ? 1 : 0;
    if (xp) {
      days++;
      tot += xp;
    }
    cells += `<i class="c${lvx}" title="${d.getDate()}/${d.getMonth() + 1}: ${xp} XP"></i>`;
  }
  el.innerHTML = `<div class="calg" style="--w:${wk}">${cells}</div><div class="calf"><span>${days} ngày học · ${tot} XP trong ${wk} tuần qua</span><span class="callg">Ít <i class="c0"></i><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i> Nhiều</span></div>`;
}
function cabFold() {
  document.querySelectorAll("#cups .cabrow").forEach((r, i) => {
    const l = i + 1,
      cups = r.querySelectorAll(".cupc"),
      got = r.querySelectorAll(".cupc:not(.t-l)").length;
    if (l === S.lv || r.classList.contains("open")) return;
    r.classList.add("fold1");
    r.insertAdjacentHTML("beforeend", `<button class="cabmore">${got} / ${cups.length} cúp · xem</button>`);
  });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".cabmore");
  if (!b) return;
  const r = b.closest(".cabrow");
  r.classList.remove("fold1");
  r.classList.add("open");
  b.remove();
});
{
  const _prof = profRender;
  profRender = function () {
    _prof();
    try {
      calRender();
      cabFold();
      accExtra();
    } catch (e) {}
  };
}
{
  const pl = $("plAgain");
  if (pl) pl.onclick = placeStart;
}


/* ---------- Hồ sơ: chia thẻ (Tổng quan / Bộ sưu tập / Ôn tập / Cài đặt) ---------- */
function ptabSet(t) {
  const v = $("v-ho-so");
  if (!v || !v.querySelector('[data-pt="' + t + '"]')) t = "tq";
  v.querySelectorAll(".ptab").forEach((x) => (x.hidden = x.dataset.pt !== t));
  v.querySelectorAll("[data-ptb]").forEach((b) => b.setAttribute("aria-selected", b.dataset.ptb === t));
  try {
    localStorage.setItem("xuexi-ptab", t);
  } catch (e) {}
}
{
  const v = $("v-ho-so");
  if (v) {
    v.querySelector(".ptabs").onclick = (e) => {
      const b = e.target.closest("[data-ptb]");
      if (b) ptabSet(b.dataset.ptb);
    };
    let t = "tq";
    try {
      t = localStorage.getItem("xuexi-ptab") || "tq";
    } catch (e) {}
    ptabSet(t);
  }
}

/* thẻ tài khoản: thêm mục tiêu hôm nay, tiến độ cấp và bài tiếp theo cho đỡ trống */
function accExtra() {
  const el = $("accExtra");
  if (!el) return;
  const t = dstr(new Date()),
    td = S.day === t ? S.today : 0,
    lv = S.lv,
    st = stages(lv),
    dn = st.filter(nodeDone).length,
    open = lvOpen(lv),
    c = open ? st.findIndex((n) => !nodeDone(n)) : -2,
    nn = c >= 0 ? st[c] : null;
  const next =
    c === -2
      ? { t: "HSK " + lv + " đang khóa", s: "Thi thử HSK " + (lv - 1) + " đạt từ 60% để mở", b: "Thi thử" }
      : c === -1
        ? { t: "Ải cuối HSK " + lv, s: "Bài thi thử tổng hợp cả cấp", b: "Thi thử" }
        : { t: TOP[lv][nn.ti].t, s: "Chặng " + (nn.ti + 1) + " · " + (nn.type === "boss" ? "ải cuối chặng" : "bài " + (nn.i + 1)), b: "Học tiếp" };
  el.innerHTML = `<div class="axrow"><span>Hôm nay</span><div class="cbar"><i style="width:${Math.min(td, 50) * 2}%"></i></div><b>${Math.min(td, 50)}/50 XP</b></div><div class="axrow"><span>HSK ${lv}</span><div class="cbar"><i style="width:${st.length ? Math.round((dn / st.length) * 100) : 0}%"></i></div><b>${dn}/${st.length} bài</b></div><div class="axnext"><div><small>Bài tiếp theo</small><b>${esc(next.t)}</b><small>${esc(next.s)}</small></div><button class="btn p" id="axGo">${next.b}</button></div>`;
  $("axGo").onclick = () => {
    if (c >= 0) startLesson(lv, c);
    else {
      if (c === -2 && lv > 1) setLv(lv - 1);
      location.hash = "kiem-tra";
    }
  };
}

/* vẽ lại ngay lần đầu, vì 12-main.js đã vẽ trước khi các hàm trên được bọc */
try {
  revRender();
  if (!$("v-ho-so").classList.contains("hide")) profRender();
} catch (e) {}


/* ---------- Hồ sơ › Ôn tập: thống kê thẻ từ (FSRS) ---------- */
function revStat() {
  const el = $("revStat");
  if (!el) return;
  const ws = W[S.lv] || [],
    T = today0(),
    DAY = 864e5;
  let firm = 0,
    learning = 0,
    rsum = 0,
    rn = 0;
  const fc = new Array(14).fill(0);
  let nxt = 0;
  for (const w of ws) {
    const b = S.box[w.h] || 0;
    if (!b) continue;
    b >= 3 ? firm++ : learning++;
    const m = fsGet(w.h);
    if (m) {
      rsum += fsR(fsDays(m), m.s);
      rn++;
    }
    const u = S.due[w.h] || 0,
      k = Math.max(0, Math.floor((u - T) / DAY));
    k < 14 ? fc[k]++ : nxt++;
  }
  const fresh = ws.length - firm - learning,
    avg = rn ? Math.round((rsum / rn) * 100) : null,
    mx = Math.max(1, ...fc);
  /* tốc độ học: số từ bắt đầu học trong 14 ngày gần đây (chỉ tính từ có ghi ngày bắt đầu) */
  let recent = 0;
  for (const h in S.fs || {}) if (S.fs[h].f && S.fs[h].f > T - 14 * DAY && WALL[h] && WALL[h].l === S.lv) recent++;
  const rate = recent / 14;
  let eta = "Học thêm vài ngày để có ước tính.";
  if (!fresh) eta = "Bạn đã bắt đầu học mọi từ của cấp này.";
  else if (recent >= 3) {
    const d = new Date(T + Math.ceil(fresh / rate) * DAY);
    eta = `Với tốc độ ~${rate.toFixed(1).replace(".", ",")} từ mới mỗi ngày, bạn bắt đầu học hết từ HSK ${S.lv} vào ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}.`;
  }
  const lab = (i) => (i === 0 ? "Nay" : i === 1 ? "Mai" : ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][new Date(T + i * DAY).getDay()]);
  el.innerHTML = `<h3>Thống kê thẻ từ HSK ${S.lv}</h3>
  <div class="rsg"><div><b>${firm}</b><span>nhớ vững</span></div><div><b>${learning}</b><span>đang học</span></div><div><b>${fresh}</b><span>chưa học</span></div><div><b>${avg == null ? "–" : avg + "%"}</b><span>khả năng nhớ</span></div></div>
  <h4 class="rsh">Thẻ đến hạn 14 ngày tới</h4>
  <div class="rsbars" role="img" aria-label="Số thẻ đến hạn mỗi ngày trong 14 ngày tới: ${fc.join(", ")}">${fc.map((n, i) => `<div class="rsb"><i style="height:${Math.round((n / mx) * 100)}%" title="${n} thẻ"></i><em>${n || ""}</em><span>${lab(i)}</span></div>`).join("")}</div>
  <p class="note">${nxt ? nxt + " thẻ nữa đến hạn sau đó. " : ""}Ngày "Nay" gồm cả thẻ quá hạn. "Khả năng nhớ" là xác suất bạn còn nhớ trung bình các từ đã học, theo mô hình FSRS.</p>
  <p class="note"><b>Dự kiến:</b> ${eta}</p>`;
}
{
  const _pr = profRender;
  profRender = function () {
    _pr();
    try {
      revStat();
    } catch (e) {}
  };
}
