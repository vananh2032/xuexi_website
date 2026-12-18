/* Kỹ năng: phát âm, thẻ từ (ôn ngắt quãng), nghe, nói, đọc, viết (theo nét, tự do, gõ pinyin, xếp câu).
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* pronunciation */
$("tones").innerHTML = TONES.map(
  (t) =>
    `<button class="tone" data-h="${t[0]}"><svg viewBox="0 0 100 70" aria-hidden="true"><g stroke="var(--line)" stroke-width="1">${[12, 24, 36, 48, 60].map((y) => `<line x1="0" x2="100" y1="${y}" y2="${y}"/>`).join("")}</g><path d="${t[4]}" fill="none" stroke="var(--red)" stroke-width="6" stroke-linecap="round"/></svg><span class="hz">${t[0]}</span><b>${t[1]}</b><small>${t[2]}<br>${t[3]}</small></button>`,
).join("");
$("tones").onclick = (e) => {
  const b = e.target.closest(".tone");
  if (b) say(b.dataset.h, 0.7, "py");
};
$("ini").innerHTML = INI.map(
  (i) =>
    `<button data-h="${i[1]}"><b>${i[0]}</b><span class="hz">${i[1]}</span><small>${i[2]}</small></button>`,
).join("");
$("ini").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) say(b.dataset.h, 0.7, "py");
};
let tq,
  tqOk = 0,
  tqN = 0,
  tqDone;
function tqNew() {
  clearTimeout(AT);
  const s = pick(TQ),
    k = (Math.random() * 4) | 0;
  tq = { c: [...s[0]][k], k, py: s[1].split(" ") };
  tqDone = false;
  $("tqFb").textContent = "";
  $("tqOpts").innerHTML = tq.py
    .map((p, i) => `<button class="opt" data-i="${i}">Thanh ${i + 1} · ${p}</button>`)
    .join("");
}
$("tqPlay").onclick = () => say(tq.c, 0.75, "py");
$("tqOpts").onclick = (e) => {
  const b = e.target.closest(".opt");
  if (!b || tqDone) return;
  tqDone = true;
  tqN++;
  const i = +b.dataset.i,
    ok = i === tq.k;
  if (ok) {
    tqOk++;
    gain(2);
  }
  rnd("phat-am", ok);
  b.classList.add(ok ? "ok" : "no");
  $("tqOpts").children[tq.k].classList.add("ok");
  $("tqFb").className = "fb " + (ok ? "ok" : "no");
  $("tqFb").innerHTML =
    (ok ? "Chính xác! " : "Chưa đúng. ") + `Đó là <span class="hz">${tq.c}</span> ${tq.py[tq.k]}`;
  $("tqScore").textContent = tqOk + " / " + tqN;
  autoNext(() => $("tqNext").click(), ok);
};
$("tqNext").onclick = () => {
  tqNew();
  say(tq.c, 0.75, "py");
};

/* flashcards: ôn ngắt quãng FSRS-6 tính theo ngày.
   Công thức và tham số mặc định lấy từ ts-fsrs (MIT, Open Spaced Repetition), github.com/open-spaced-repetition/ts-fsrs.
   S.fs[từ] = {d: độ khó 1-10, s: độ ổn định (ngày), t: ngày ôn gần nhất, n: số lần ôn, l: số lần quên, u: hạn ôn}
   S.box (1-5) và S.due vẫn được ghi theo S.fs để các màn hình khác dùng được như cũ. */
const GAP = [1, 1, 2, 4, 8, 16];
const FW = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const FDEC = -FW[20],
  FFAC = Math.exp(Math.log(0.9) / FDEC) - 1,
  FMOD = (Math.pow(0.9, 1 / FDEC) - 1) / FFAC;
const fcl = (x, a, b) => Math.min(Math.max(x, a), b);
const fsR = (t, s) => Math.pow(1 + (FFAC * t) / s, FDEC);
const fsIv = (s) => fcl(Math.round(s * FMOD), 1, 36500);
const fsBox = (s) => (s < 3 ? 1 : s < 7 ? 2 : s < 16 ? 3 : s < 40 ? 4 : 5);
function fsNext(m, t, g) {
  if (!m) return { d: fcl(FW[4] - Math.exp((g - 1) * FW[5]) + 1, 1, 10), s: Math.max(FW[g - 1], 0.1) };
  const { d, s } = m,
    r = fsR(t, s);
  let ns;
  if (t === 0) {
    let k = Math.pow(s, -FW[19]) * Math.exp(FW[17] * (g - 3 + FW[18]));
    if (g >= 2) k = Math.max(k, 1);
    ns = fcl(s * k, 0.001, 36500);
  } else if (g === 1) {
    const sf = fcl(FW[11] * Math.pow(d, -FW[12]) * (Math.pow(s + 1, FW[13]) - 1) * Math.exp((1 - r) * FW[14]), 0.001, 36500);
    ns = Math.min(Math.max(s / Math.exp(FW[17] * FW[18]), 0.001), sf);
  } else
    ns = fcl(
      s * (1 + Math.exp(FW[8]) * (11 - d) * Math.pow(s, -FW[9]) * (Math.exp((1 - r) * FW[10]) - 1) * (g === 2 ? FW[15] : 1) * (g === 4 ? FW[16] : 1)),
      0.001,
      36500,
    );
  const d1 = d + (-FW[6] * (g - 3) * (10 - d)) / 9,
    d0 = FW[4] - Math.exp(3 * FW[5]) + 1;
  return { d: fcl(FW[7] * d0 + (1 - FW[7]) * d1, 1, 10), s: ns };
}
const today0 = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
/* trạng thái ghi nhớ của một từ; dữ liệu Leitner cũ (chỉ có box/due) được quy đổi khi cần */
function fsGet(h) {
  const m = S.fs && S.fs[h];
  if (m) return m;
  const b = S.box[h] || 0;
  if (!b) return null;
  const s = Math.max(GAP[b] || 1, 1),
    u = S.due[h] || 0;
  return { d: 5, s, t: u ? u - s * 864e5 : today0(), n: b, l: 0, u };
}
const fsDays = (m) => Math.max(0, Math.round((today0() - m.t) / 864e5));
const fmtD = (d) => (d < 30 ? d + " ngày" : d < 365 ? Math.round(d / 30) + " tháng" : (d / 365).toFixed(1).replace(".", ",") + " năm");
const isNewW = (w) => !(S.box[w.h] > 0);
/* thẻ mới mỗi ngày: mặc định 10, người học chỉnh ở Hồ sơ › Cài đặt; "Học thêm" cộng 10 cho hôm nay */
const nlim = () => (S.nlim == null ? 10 : S.nlim);
function ndToday() {
  const t = dstr(new Date());
  if (!S.nd || S.nd.d !== t) S.nd = { d: t, n: 0, x: 0 };
  return S.nd;
}
const newLeft = () => (nlim() === 0 ? Infinity : Math.max(0, nlim() + ndToday().x - ndToday().n));
let fcMode = "due",
  fcI = 0,
  fcQ = [];
function fcInit() {
  if ($("nlimSel")) $("nlimSel").value = String(nlim());
  if (fcMode === "due") {
    const now = Date.now();
    const rev = words()
      .filter((w) => S.box[w.h] > 0 && (!S.due[w.h] || S.due[w.h] <= now))
      .map((w) => {
        const m = fsGet(w.h);
        return [w, m ? fsR(fsDays(m), m.s) : 0];
      })
      .sort((a, b) => a[1] - b[1])
      .map((x) => x[0]);
    const nw = words().filter((w) => isNewW(w) && !(S.qd && S.qd[w.h]));
    const qd = Object.keys(S.qd || {})
      .map((h) => WALL[h])
      .filter((w) => w && isNewW(w));
    fcQ = rev.concat(qd, nw.slice(0, newLeft()));
    fcQ.nNew = qd.length + Math.min(nw.length, newLeft());
  } else fcQ = fcMode === "wrong" ? wrongList() : words().slice();
  fcI = 0;
  fcShow();
}
function fcCur() {
  return fcMode !== "all" ? fcQ[fcI % Math.max(1, fcQ.length)] : words()[fcI % words().length];
}
function fcShow() {
  const w = fcCur();
  $("fc").classList.remove("flip");
  if (!w) {
    const wr = fcMode === "wrong";
    $("fcH").textContent = wr ? "好" : "完";
    $("fcH2").textContent = "";
    $("fcP").textContent = "";
    $("fcM").textContent = wr ? "Sổ từ sai đang trống!" : "Hôm nay đã ôn xong!";
    $("fcSeal").textContent = "";
    $("fcBox").textContent = "";
    $("fcHv").textContent = "";
    $("fcEx").innerHTML = wr ? "" : '<svg class="fcdone" aria-hidden="true"><use href="#mascot"/></svg>';
    $("fc").classList.remove("stack", "stack2");
    $("fc").classList.add("flip");
    $("fcCount").textContent = wr
      ? "Từ nào bạn làm sai sẽ được ghi vào sổ để ôn lại."
      : 'Chuyển sang "Lần lượt" để xem lại toàn bộ.';
    const rest = fcMode === "due" ? words().filter(isNewW).length : 0;
    $("fcMore").classList.toggle("hide", !rest);
    if (rest) $("fcMore").textContent = "Học thêm " + Math.min(10, rest) + " thẻ mới";
    fcBtns(null);
    wl();
    return;
  }
  $("fcH").textContent = w.h;
  $("fcH2").textContent = w.h;
  $("fcP").textContent = w.p;
  $("fcM").textContent = w.m;
  $("fcHv").textContent = hvOf(w.h) ? "Hán Việt: " + hvOf(w.h) : "";
  $("fcMore").classList.add("hide");
  fcBtns(w);
  const b = S.box[w.h] || 0;
  const sl = b ? "Hộp " + b + "/5" : "Từ mới";
  $("fcBox").textContent = sl;
  $("fcSeal").textContent = sl;
  $("fcSeal").classList.toggle("new", !b);
  $("fcBox").classList.toggle("new", !b);
  const left = fcMode === "all" ? words().length : fcQ.length;
  $("fc").classList.toggle("stack", left > 1);
  $("fc").classList.toggle("stack2", left > 2);
  const se = (typeof senOf === "function" && senOf(w, S.lv)) || null;
  $("fcEx").innerHTML = se
    ? `<span class="hz">${esc(se[0].replace(/ /g, ""))}</span><i>${esc(se[1])}</i><em>${esc(se[2])}</em>`
    : "";
  $("fcCount").textContent =
    fcMode === "wrong"
      ? `Sổ từ sai: còn ${fcQ.length} từ`
      : fcMode === "due"
        ? `Còn ${fcQ.length} thẻ cần ôn`
        : `Thẻ ${(fcI % words().length) + 1} / ${words().length}`;
  wl();
}
const flip = () => {
  $("fc").classList.toggle("flip");
  if ($("fc").classList.contains("flip")) say(fcCur()?.h || "");
};
$("fcin").onclick = flip;
$("fcin").onkeydown = (e) => {
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    flip();
  }
};
$("fcSay").onclick = () => {
  const w = fcCur();
  if (w) say(w.h);
};
$("fcDet").onclick = () => {
  const w = fcCur();
  if (w) wordDetail(w.h);
};
/* nhãn khoảng cách ôn dự kiến dưới 4 nút chấm */
function fcBtns(w) {
  const m = w ? fsGet(w.h) : null,
    t = m ? fsDays(m) : 0;
  [
    ["fcNo", 1],
    ["fcHard", 2],
    ["fcYes", 3],
    ["fcEasy", 4],
  ].forEach(([id, g]) => {
    const el = $(id).querySelector("small");
    $(id).disabled = !w;
    el.textContent = !w ? "" : g === 1 ? "học lại" : fmtD(fsIv(fsNext(m, t, g).s));
  });
}
function grade(g) {
  if (g === true) g = 3;
  if (g === false) g = 1;
  const w = fcCur();
  if (!w) return;
  const ok = g > 1,
    h = w.h,
    wasNew = isNewW(w),
    prev = fsGet(h),
    T = today0();
  rnd("tu-vung", ok);
  const n = fsNext(prev, prev ? fsDays(prev) : 0, g);
  S.fs = S.fs || {};
  S.fs[h] = {
    d: +n.d.toFixed(3),
    s: +n.s.toFixed(3),
    t: T,
    f: prev && prev.f ? prev.f : T,
    n: (prev ? prev.n || 0 : 0) + 1,
    l: (prev ? prev.l || 0 : 0) + (g === 1 ? 1 : 0),
    u: g === 1 ? 0 : T + fsIv(n.s) * 864e5,
  };
  S.box[h] = fsBox(n.s);
  S.due[h] = S.fs[h].u;
  if (wasNew) {
    if (S.qd && S.qd[h]) delete S.qd[h];
    else ndToday().n++;
  }
  if (!ok) miss(w);
  else if (fcMode === "wrong" && S.wrong && S.wrong[h]) {
    S.wrong[h] = S.wrong[h] > 1 ? S.wrong[h] - 1 : 0;
    if (!S.wrong[h]) delete S.wrong[h];
  }
  if (ok) gain(g === 4 ? 4 : 3);
  else save();
  if (fcMode !== "all") {
    fcQ.splice(fcI % fcQ.length, 1);
    if (!ok) fcQ.splice(Math.min(fcQ.length, (fcI % Math.max(1, fcQ.length)) + 3), 0, w);
  } else fcI++;
  fcShow();
  if (fcMode === "due" && !fcCur() && typeof confetti === "function") {
    confetti(70);
    toast("Ôn xong thẻ hôm nay! 🎉");
  }
}
$("fcHard").onclick = () => grade(2);
$("fcEasy").onclick = () => grade(4);
$("fcMore").onclick = () => {
  ndToday().x += 10;
  save();
  fcInit();
};
$("nlimSel").onchange = () => {
  S.nlim = +$("nlimSel").value;
  save();
  if (fcMode === "due") fcInit();
};
/* phím tắt khi đang ở trang thẻ: 1 Quên · 2 Khó · 3 Nhớ · 4 Dễ */
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return;
  if ($("v-tu-vung").classList.contains("hide") || !$("ltBox").classList.contains("hide")) return;
  const g = { 1: "fcNo", 2: "fcHard", 3: "fcYes", 4: "fcEasy" }[e.key];
  if (g && !$(g).disabled) {
    e.preventDefault();
    $(g).click();
  }
});
$("fcYes").onclick = () => grade(3);
$("fcNo").onclick = () => grade(1);
segs("fcMode", (d) => {
  const lt = d.m === "lt";
  $("ltBox").classList.toggle("hide", !lt);
  $("v-tu-vung").querySelector(".two").classList.toggle("hide", lt);
  if (lt) {
    if (typeof ltNew === "function") ltNew();
    return;
  }
  fcMode = d.m;
  fcInit();
});
function wl() {
  const q = $("wlQ").value.trim().toLowerCase();
  const nq = strip(q);
  const cur = fcCur();
  $("wlTitle").textContent = `Danh sách từ HSK ${S.lv}`;
  $("wl").innerHTML =
    words()
      .map((w, i) => ({ w, i }))
      .filter(
        ({ w }) =>
          !q || w.h.includes(q) || (nq && strip(w.p).includes(nq)) || w.m.toLowerCase().includes(q),
      )
      .map(
        ({ w, i }) =>
          `<button class="wi ${(S.box[w.h] || 0) >= 2 ? "s2" : ""} ${cur === w ? "cur" : ""}" data-i="${i}"><span class="hz">${esc(w.h)}</span><b style="font-size:14px">${esc(w.p)}</b><small>${esc(w.m)}</small>${hvOf(w.h) ? `<small class="hvt">${esc(hvOf(w.h))}</small>` : ""}</button>`,
      )
      .join("") || '<p class="muted">Không tìm thấy từ nào.</p>';
}
$("wlQ").oninput = wl;
$("wl").onclick = (e) => {
  const b = e.target.closest(".wi");
  if (!b) return;
  fcMode = "all";
  document
    .querySelectorAll("#fcMode button")
    .forEach((x) => x.setAttribute("aria-pressed", x.dataset.m === "all"));
  fcI = +b.dataset.i;
  fcShow();
  say(words()[fcI].h);
  $("fc").scrollIntoView({ block: "nearest" });
};

/* listening */
let lsSub = "n",
  lsM = "x",
  ls,
  lsOk = 0,
  lsN = 0,
  lsDone;
function lsNew() {
  clearTimeout(AT);
  lsDone = false;
  $("lsFb").textContent = "";
  $("lsReveal").textContent = "";
  const m = lsM === "x" ? pick(["w", "w", "h", "s", "d"]) : lsM === "z" ? lsSub : lsM;
  if ("ntmk".includes(m)) {
    ls = lsNum(m === "k" ? "d" : m);
    $("lsQ").textContent = ls.q;
    $("lsOpts").innerHTML = ls.o.map((x, i) => `<button class="opt" data-i="${i}" style="font-size:22px;font-weight:800">${esc(x)}</button>`).join("");
    return;
  }
  if (m === "h") {
    const w = pick(words());
    const o = mc(w, words(), "h");
    ls = { say: w.h, ans: w, o, rev: `<b style="color:var(--red)">${esc(w.p)}</b><br>${esc(w.m)}` };
    $("lsQ").textContent = "Bạn vừa nghe chữ nào?";
    $("lsOpts").innerHTML = o
      .map((x, i) => `<button class="opt hz" data-i="${i}" style="font-size:26px">${esc(x.h)}</button>`)
      .join("");
    return;
  }
  if (m === "d") {
    const w = pick(words());
    ls = {
      say: w.h,
      ans: w,
      o: [],
      rev: `<span class="hz" style="font-size:44px;color:var(--ink)">${esc(w.h)}</span><br><b style="color:var(--red)">${esc(w.p)}</b> · ${esc(w.m)}`,
    };
    $("lsQ").textContent = "Chính tả: nghe rồi gõ pinyin";
    $("lsOpts").innerHTML =
      `<form id="lsF" class="lsf"><input id="lsIn" class="pyin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ không dấu, ví dụ: xiexie"><button class="btn p">Kiểm tra</button></form>`;
    $("lsF").onsubmit = (e) => {
      e.preventDefault();
      if (lsDone) return;
      const v = $("lsIn").value;
      if (!v.trim()) return;
      lsDone = true;
      lsN++;
      const ok = strip(v).replace(/[0-9]/g, "").replace(/v/g, "u") === strip(w.p).replace(/v/g, "u");
      if (ok) {
        lsOk++;
        gain(6);
      } else miss(w);
      rnd("nghe", ok);
      $("lsIn").classList.add(ok ? "ok" : "no");
      $("lsFb").className = "fb " + (ok ? "ok" : "no");
      $("lsFb").textContent = ok ? "Chính xác!" : "Chưa đúng, xem đáp án bên trái.";
      $("lsReveal").innerHTML = ls.rev;
      $("lsScore").textContent = `Đúng ${lsOk} / ${lsN}`;
      autoNext(() => $("lsNext").click(), ok);
    };
    return;
  }
  if (m === "w") {
    const w = pick(words());
    const o = shuf([w, ...shuf(words().filter((x) => x !== w)).slice(0, 3)]);
    ls = {
      say: w.h,
      ans: w,
      o,
      rev: `<span class="hz" style="font-size:44px;color:var(--ink)">${esc(w.h)}</span><br><b style="color:var(--red)">${esc(w.p)}</b>`,
    };
    $("lsQ").textContent = "Từ vừa nghe có nghĩa là gì?";
    $("lsOpts").innerHTML = o
      .map((x, i) => `<button class="opt" data-i="${i}">${esc(x.m)}</button>`)
      .join("");
  } else {
    const ss = SEN[S.lv];
    const s = pick(ss);
    const o = shuf([s, ...shuf(ss.filter((x) => x !== s)).slice(0, 3)]);
    ls = { say: s[0], ans: s, o, rev: `<b style="color:var(--red)">${esc(s[1])}</b><br>${esc(s[2])}` };
    $("lsQ").textContent = "Bạn vừa nghe câu nào?";
    $("lsOpts").innerHTML = o
      .map(
        (x, i) =>
          `<button class="opt" data-i="${i}"><span class="hz">${esc(x[0].replace(/ /g, ""))}</span></button>`,
      )
      .join("");
  }
}
$("lsPlay").onclick = () => say(ls.say, rate);
$("lsOpts").onclick = (e) => {
  const b = e.target.closest(".opt");
  if (!ls.o.length) return;
  if (!b || lsDone) return;
  lsDone = true;
  lsN++;
  const i = +b.dataset.i,
    ok = ls.o[i] === ls.ans;
  if (ok) {
    lsOk++;
    gain(5);
  } else if (ls.ans && ls.ans.h) miss(ls.ans);
  rnd("nghe", ok);
  b.classList.add(ok ? "ok" : "no");
  $("lsOpts").children[ls.o.indexOf(ls.ans)].classList.add("ok");
  $("lsFb").className = "fb " + (ok ? "ok" : "no");
  $("lsFb").textContent = ok ? "Chính xác!" : "Chưa đúng, nghe lại một lần nữa nhé.";
  $("lsReveal").innerHTML = ls.rev;
  $("lsScore").textContent = `Đúng ${lsOk} / ${lsN}`;
  autoNext(() => $("lsNext").click(), ok);
};
$("lsNext").onclick = () => {
  lsNew();
  say(ls.say, rate);
};
segs("lsMode", (d) => {
  lsM = d.m;
  $("lsSub").classList.toggle("hide", lsM !== "z");
  lsNew();
});
segs("lsSub", (d) => {
  lsSub = d.m;
  lsNew();
});
segs("lsRate", (d) => {
  rate = +d.r;
});

/* speaking */
let spM = "w",
  spIdx = 0,
  dict = null,
  heard = "",
  part = "",
  spErr = "";
const spList = () =>
  spM === "w"
    ? words().map((w) => [w.h, w.p, w.m])
    : SEN[S.lv].map((s) => [s[0].replace(/ /g, ""), s[1], s[2]]);
function spShow() {
  const l = spList();
  const it = l[((spIdx % l.length) + l.length) % l.length];
  $("spH").textContent = it[0];
  $("spP").textContent = it[1];
  $("spM").textContent = it[2];
  heard = "";
  part = "";
  $("heard").textContent = "";
  $("spBar").style.width = "0";
  $("spPct").textContent = "";
}
const spCur = () => {
  const l = spList();
  return l[((spIdx % l.length) + l.length) % l.length];
};
/* Đang ghi âm mà bấm nghe mẫu thì micro thu luôn giọng mẫu và chấm sai: dừng ghi âm trước khi phát */
const micStop = () => {
  if (dict && $("mic").classList.contains("on")) dict.stop().catch(() => {});
};
$("spSay").onclick = () => {
  micStop();
  say(spCur()[0], 0.85);
};
$("spSlow").onclick = () => {
  micStop();
  say(spCur()[0], 0.55);
};
$("spPrev").onclick = () => {
  spIdx--;
  spShow();
};
$("spNext").onclick = () => {
  spIdx++;
  spShow();
};
segs("spMode", (d) => {
  spM = d.m;
  spIdx = 0;
  spShow();
});
function lcs(a, b) {
  const m = Array(b.length + 1).fill(0);
  for (const x of a) {
    let p = 0;
    for (let j = 1; j <= b.length; j++) {
      const t = m[j];
      m[j] = tokEq(x, b[j - 1]) ? p + 1 : Math.max(m[j], m[j - 1]);
      p = t;
    }
  }
  return m[b.length];
}
/* Máy nhận giọng nói hay trả số Ả Rập (3 thay cho 三) và chữ đồng âm (她 thay cho 他, 在 thay cho 再):
   đổi về cùng một dạng trước khi chấm, để người nói đúng không bị chấm sai. */
const ZH_D = "零一二三四五六七八九";
function numZh(t) {
  return t.replace(/\d+/g, (m) => {
    const n = +m;
    if (m.length > 1 && m[0] === "0") return [...m].map((d) => ZH_D[d]).join("");
    if (n >= 100000) return [...m].map((d) => ZH_D[d]).join("");
    const u = ["", "十", "百", "千", "万"];
    const ds = [...String(n)].reverse();
    let out = "",
      zero = false;
    ds.forEach((d, i) => {
      if (d === "0") {
        if (out) zero = true;
        return;
      }
      out = ZH_D[d] + u[i] + (zero ? "零" : "") + out;
      zero = false;
    });
    if (!out) out = "零";
    return out.replace(/^一十/, "十");
  });
}
const HOMO = {};
["他她它", "的得地", "在再", "做作坐座", "吗嘛", "已以", "像象向", "和合河", "二两", "元园原圆员", "里理礼李", "进近", "到道", "会汇", "意义议易", "是事市式试室视示", "家加佳", "期七妻", "见件建", "气汽器", "知之"].forEach(
  (g) => [...g].forEach((c) => (HOMO[c] = g[0])),
);
/* Chấm theo âm, không xét thanh (đúng như trang ghi): mỗi chữ thành tập {chữ, các âm pinyin bỏ thanh}.
   Nhờ vậy máy nghe 她 thành 塔 (tǎ) hay trả chữ Latinh "ta" vẫn tính là khớp với 他/她. Bảng âm ở pinyin-zi.js. */
let PYZ = null;
function pyOf(c) {
  if (!PYZ) {
    PYZ = {};
    String(window.PY_ZI || "")
      .split("|")
      .forEach((g) => {
        const [py, cs] = g.split(":");
        if (cs) for (const ch of cs) (PYZ[ch] = PYZ[ch] || []).push(py);
      });
  }
  return PYZ[c] || [];
}
const zhTok = (c) => new Set([HOMO[c] || c, ...pyOf(c)]);
/* tách câu máy nghe thành từng chữ Hán và từng âm Latinh (máy đôi khi trả "ta", "TA") */
function zhKey(t) {
  const out = [];
  for (const m of numZh(t).matchAll(/[一-鿿]|[a-züv]+/gi)) {
    const x = m[0];
    out.push(/[一-鿿]/.test(x) ? zhTok(x) : new Set([x.toLowerCase().replace(/ü/g, "v")]));
  }
  return out;
}
const tokEq = (a, b) => {
  for (const x of a) if (b.has(x)) return true;
  return false;
};
function judge() {
  const tgt0 = [...spCur()[0].replace(/[^一-鿿]/g, "")];
  const tgt = tgt0.map(zhTok);
  const got = zhKey(heard + part);
  if (spErr) {
    const msg = {
      "no-speech": "Chưa nghe thấy gì, bấm micro rồi nói to, rõ hơn nhé",
      "audio-capture": "Không tìm thấy micro trên máy. Kiểm tra micro rồi thử lại",
      network: "Nhận giọng nói cần có mạng. Kiểm tra kết nối rồi thử lại",
      not_granted: "Bạn chưa cho phép micro. Hãy cho phép rồi thử lại, hoặc nói theo mẫu và tự đánh giá.",
      service: "Trình duyệt đang chặn nhận giọng nói. Trên iPhone/iPad: bật Cài đặt › Cài đặt chung › Bàn phím › Bật Đọc chính tả.",
    }[spErr];
    spErr = "";
    if (msg && !(heard + part).trim()) {
      $("micSt").textContent = msg;
      return;
    }
  }
  if (!(heard + part).trim()) {
    $("micSt").textContent = "Chưa nghe thấy gì, thử lại nhé";
    return;
  }
  if (!got.length) {
    $("heard").textContent = heard + part;
    $("micSt").textContent = "Máy chưa nhận ra tiếng Trung, hãy nói chậm và rõ hơn hoặc tự đánh giá";
    return;
  }
  const pct = Math.round((lcs(tgt, got) / Math.max(tgt.length, got.length)) * 100);
  $("heard").innerHTML = tgt0
    .map((c, i) => `<span class="${got.some((g) => tokEq(tgt[i], g)) ? "g" : "r"}">${esc(c)}</span>`)
    .join("");
  $("spBar").style.width = pct + "%";
  $("spPct").textContent = `Khớp ${pct}% số chữ (chưa xét thanh điệu) · máy nghe thấy: ${(heard + part).replace(/[\s。，、？！,.?!]/g, "")}`;
  $("micSt").textContent =
    pct >= 80 ? "Rất tốt!" : pct >= 50 ? "Khá rồi, chú ý chữ màu đỏ" : "Nghe mẫu và thử lại nhé";
  if (pct >= 80) gain(5);
}
function bindDict(d) {
  dict = d;
  if (!d) return;
  d.onPartial(({ text }) => {
    part = text;
    $("heard").textContent = heard + part;
  });
  d.onFinal(({ text }) => {
    heard += text;
    part = "";
    $("heard").textContent = heard;
  });
  d.onState(({ state }) => {
    const on = state === "listening";
    $("mic").classList.toggle("on", on);
    $("micSt").textContent = on ? "Đang nghe… bấm lần nữa để dừng" : $("micSt").textContent;
    if (!on) judge();
  });
}
/* Nhận giọng nói: dùng dịch vụ của Claude nếu có, nếu không thì dùng Web Speech API của trình duyệt (Chrome, Edge, Safari) */
function webDict() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  let r = null;
  const cb = { p: () => {}, f: () => {}, s: () => {} };
  return {
    onPartial(f) {
      cb.p = f;
    },
    onFinal(f) {
      cb.f = f;
    },
    onState(f) {
      cb.s = f;
    },
    start() {
      return new Promise((res, rej) => {
        try {
          r = new SR();
          r.lang = "zh-CN";
          r.interimResults = true;
          r.continuous = false;
          r.maxAlternatives = 1;
          let started = false;
          r.onstart = () => {
            started = true;
            cb.s({ state: "listening" });
            res();
          };
          r.onresult = (e) => {
            let fin = "",
              mid = "";
            for (let i = e.resultIndex; i < e.results.length; i++) {
              const t = e.results[i][0].transcript;
              if (e.results[i].isFinal) fin += t;
              else mid += t;
            }
            if (fin) cb.f({ text: fin });
            cb.p({ text: mid });
          };
          r.onerror = (e) => {
            const code =
              e.error === "not-allowed" ? "not_granted" : e.error === "service-not-allowed" ? "service" : e.error;
            if (code !== "aborted") spErr = code;
            if (!started) rej({ code });

          };
          r.onend = () => cb.s({ state: "idle" });
          r.start();
        } catch (e) {
          rej(e);
        }
      });
    },
    stop() {
      try {
        r && r.stop();
      } catch (e) {}
      return Promise.resolve();
    },
  };
}
if (window.claude && window.claude.use)
  window.claude
    .use("dictation")
    .then((d) => bindDict(d || webDict()))
    .catch(() => bindDict(webDict()));
else bindDict(webDict());
let micOn = false;
$("mic").onclick = () => {
  if (!dict) {
    $("micSt").textContent =
      "Trình duyệt này chưa hỗ trợ nhận giọng nói. Hãy mở bằng Chrome, Edge hoặc Safari mới, hoặc nói to theo mẫu rồi tự đánh giá bên dưới.";
    return;
  }
  if ($("mic").classList.contains("on")) {
    dict.stop().catch(() => {});
    return;
  }
  heard = "";
  part = "";
  spErr = "";
  $("heard").textContent = "";
  /* tắt giọng mẫu đang phát để micro không thu nhầm */
  if (typeof audEl !== "undefined" && audEl) audEl.pause();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  dict.start().catch((e) => {
    spErr = "";
    $("micSt").textContent =
      e && e.code === "not_granted"
        ? "Bạn chưa cho phép micro. Hãy cho phép rồi thử lại, hoặc nói theo mẫu và tự đánh giá."
        : e && e.code === "service"
          ? "Trình duyệt đang chặn nhận giọng nói. Trên iPhone/iPad: bật Cài đặt › Cài đặt chung › Bàn phím › Bật Đọc chính tả."
          : e && e.code === "audio-capture"
            ? "Không tìm thấy micro trên máy. Kiểm tra micro rồi thử lại"
            : "Không bật được micro, thử lại nhé";
  });
};
document.querySelectorAll("[data-sr]").forEach(
  (b) =>
    (b.onclick = () => {
      const v = +b.dataset.sr;
      rnd("noi", v >= 1);
      gain(v + 1);
      toast(
        v === 2
          ? "Tuyệt vời! Sang câu tiếp"
          : v
            ? "Tốt! Luyện thêm một lần nữa nhé"
            : "Không sao, nghe chậm rồi nói lại",
      );
      if (v === 2) {
        spIdx++;
        spShow();
      }
    }),
);

/* reading */
let rdI = 0,
  rdAns = {};
function rdPick() {
  $("rdPick").innerHTML = RD[S.lv]
    .map((r, i) => `<button data-i="${i}" aria-pressed="${i === rdI}">Bài ${i + 1}</button>`)
    .join("");
}
segs("rdPick", (d) => rdShow(+d.i));
function rdShow(i) {
  rdI = i;
  rdAns = {};
  const r = RD[S.lv][i];
  document
    .querySelectorAll("#rdPick button")
    .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.i === i));
  $("rdT").textContent = r.t;
  const vs = vocabSorted();
  let out = "",
    s = r.z;
  const pq = pyQueue(r.z, r.p);
  while (s) {
    const w = vs.find((v) => s.startsWith(v.h));
    if (w) {
      out += `<span class="w" data-h="${esc(w.h)}" title="${esc(w.p + " · " + w.m)}">${[...w.h].map((c) => rubyCh(c, pq)).join("")}</span>`;
      s = s.slice(w.h.length);
    } else {
      out += rubyCh(s[0], pq);
      s = s.slice(1);
    }
  }
  $("rdText").innerHTML = out;
  $("rdText").classList.toggle("rb", rbOn());
  $("rdTRb").setAttribute("aria-pressed", rbOn());
  $("rdPy").textContent = r.p;
  $("rdVn").textContent = r.v;
  $("rdFb").textContent = "";
  $("rdQs").innerHTML = r.q
    .map(
      (q, qi) =>
        `<div class="q"><b class="hz">${esc(q[0])}</b><small>${esc(q[1])}</small><div class="pick">${shuf(
          q[2].map((o, oi) => ({ o, oi })),
        )
          .map((x) => `<button class="opt hz" data-q="${qi}" data-o="${x.oi}">${esc(x.o)}</button>`)
          .join("")}</div></div>`,
    )
    .join("");
}
$("rdText").onclick = (e) => {
  const w = e.target.closest(".w");
  if (w) wordPop(w);
};
$("rdQs").onclick = (e) => {
  const b = e.target.closest(".opt");
  if (!b) return;
  const q = +b.dataset.q;
  if (q in rdAns) return;
  const ok = b.dataset.o === "0";
  rdAns[q] = ok;
  rnd("doc", ok);
  b.classList.add(ok ? "ok" : "no");
  if (!ok) b.parentNode.querySelector('[data-o="0"]').classList.add("ok");
  if (ok) gain(5);
  const n = RD[S.lv][rdI].q.length;
  if (Object.keys(rdAns).length === n) {
    const c = Object.values(rdAns).filter(Boolean).length;
    $("rdFb").className = "fb " + (c === n ? "ok" : "no");
    $("rdFb").textContent =
      `Bạn đúng ${c}/${n} câu. ` + (c === n ? "Xuất sắc!" : "Bật bản dịch để xem lại nhé.");
  }
};
const tg = (b, el) => {
  $(b).onclick = () => {
    const on = $(el).classList.toggle("hide");
    $(b).setAttribute("aria-pressed", !on);
  };
};
tg("rdTPy", "rdPy");
tg("rdTVn", "rdVn");
const rbOn = () => (S.rb == null ? S.lv <= 2 : S.rb);
$("rdTRb").onclick = () => {
  S.rb = !rbOn();
  save();
  $("rdText").classList.toggle("rb", rbOn());
  $("rdTRb").setAttribute("aria-pressed", rbOn());
};
$("rdSay").onclick = () => say(RD[S.lv][rdI].z, 0.8);

/* writing: trace */
const cv = $("pad"),
  cx = cv.getContext("2d");
let strokes = [],
  cur = null,
  wrChars = [],
  wrI = 0;
function wrInit() {
  const seen = new Set();
  wrChars = [];
  words().forEach((w) =>
    [...w.h].forEach((c) => {
      if (!seen.has(c)) {
        seen.add(c);
        wrChars.push({ c, w });
      }
    }),
  );
  wrI = 0;
  wrShow();
}
let wrT = 0;
function wrShow() {
  wrT = 0;
  const it = wrChars[wrI % wrChars.length];
  $("wrC").textContent = it.c;
  $("wrP").textContent = it.w.p;
  $("wrM").innerHTML =
    (hvOf(it.c) ? `<span class="hvt">Hán Việt: ${esc(hvOf(it.c))}</span> · ` : "") +
    `trong <button class="lnk hz" data-wd="${esc(it.w.h)}">${esc(it.w.h)}</button> · ${esc(it.w.m)}`;
  $("ghost").textContent = it.c;
  strokes = [];
  redraw();
  $("wrFb").textContent = "";
  if (wrS === "s" && !$("v-viet").classList.contains("hide")) hwShow();
}
/* viết theo nét: Hanzi Writer chấm từng nét và thứ tự nét */
let wrS = S.wrS || "s",
  HWr = null,
  hwChar = "";
function setWrS(m, quiet) {
  wrS = m;
  S.wrS = m;
  save();
  document
    .querySelectorAll("#wrSub button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === m));
  $("padbox").classList.toggle("hide", m === "s");
  $("hwbox").classList.toggle("hide", m !== "s");
  document.querySelectorAll(".wf").forEach((b) => b.classList.toggle("hide", m === "s"));
  document.querySelectorAll(".ws").forEach((b) => b.classList.toggle("hide", m !== "s"));
  $("wrFb").textContent = "";
  if (quiet) return;
  if (m === "s") hwShow();
  else sizePad();
}
function hwShow() {
  const it = wrChars[wrI % wrChars.length],
    box = $("hwbox");
  if (!it) return;
  hwChar = it.c;
  HWr = null;
  box.querySelectorAll(".hwt").forEach((e) => e.remove());
  const t = document.createElement("div");
  t.className = "hwt";
  box.appendChild(t);
  const size = Math.min(380, box.clientWidth || 300);
  $("wrFb").className = "fb";
  $("wrFb").textContent = "Đang tải nét chữ…";
  hwLoad()
    .then((HW) => {
      if (hwChar !== it.c || !t.isConnected) return;
      HWr = HW.create(
        t,
        it.c,
        hwOpts(size, {
          showCharacter: false,
          showOutline: S.hwOut !== false,
          onLoadCharDataSuccess: () => {
            if ($("wrFb").textContent === "Đang tải nét chữ…") $("wrFb").textContent = "";
          },
          onLoadCharDataError: () => {
            $("wrFb").className = "fb no";
            $("wrFb").textContent = "Chưa tải được nét của chữ này (cần mạng). Hãy thử Viết tự do.";
          },
        }),
      );
      hwQuiz();
    })
    .catch(() => {
      const keep = S.wrS;
      setWrS("f");
      S.wrS = keep;
      save();
      $("wrFb").className = "fb no";
      $("wrFb").textContent = "Không tải được dữ liệu nét chữ (cần mạng), đã chuyển sang Viết tự do.";
    });
}
function hwQuiz() {
  if (!HWr) return;
  HWr.hideCharacter();
  HWr.quiz({
    onMistake: () => beep("no"),
    onComplete: ({ totalMistakes: m }) => {
      const ok = m <= 2;
      $("wrFb").className = "fb " + (ok ? "ok" : "no");
      const stars = m === 0 ? "★★★" : m <= 2 ? "★★☆" : "★☆☆";
      $("wrFb").textContent =
        stars +
        "  " +
        (m === 0
          ? "Hoàn hảo! Đúng hết nét và thứ tự nét."
          : ok
            ? `Tốt lắm! Sai ${m} nét.`
            : `Sai ${m} nét. Bấm "Xem mẫu" rồi viết lại nhé.`);
      if (ok) {
        gain(5);
        beep("ok");
      }
      if (!wrT) {
        wrT = 1;
        rnd("viet", ok);
        if (!ok) miss(wrChars[wrI % wrChars.length].w);
      }
    },
  });
}
$("wrSub").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) setWrS(b.dataset.m);
};
$("hwAnim").onclick = () => {
  if (!HWr) return;
  HWr.cancelQuiz();
  HWr.animateCharacter({ onComplete: () => setTimeout(hwQuiz, 500) });
  say(hwChar);
};
$("hwRe").onclick = () => {
  if (HWr) {
    HWr.cancelQuiz();
    $("wrFb").textContent = "";
    hwQuiz();
  }
};
$("hwOut").onclick = () => {
  S.hwOut = S.hwOut === false;
  save();
  if (HWr) {
    S.hwOut === false ? HWr.hideOutline() : HWr.showOutline();
  }
  $("hwOut").textContent = S.hwOut === false ? "Hiện khung mờ" : "Ẩn khung mờ";
};
function sizePad() {
  const r = cv.getBoundingClientRect();
  if (!r.width) return;
  const d = devicePixelRatio || 1;
  cv.width = r.width * d;
  cv.height = r.height * d;
  $("ghost").style.fontSize = r.width * 0.82 + "px";
  redraw();
}
const padRO = new ResizeObserver(sizePad);
padRO.observe($("padbox"));
function inkCol() {
  return getComputedStyle(document.body).color;
}
function drawS(c, list, w, col) {
  c.lineCap = c.lineJoin = "round";
  c.lineWidth = w;
  c.strokeStyle = col;
  for (const s of list) {
    c.beginPath();
    s.forEach((p, i) =>
      i
        ? c.lineTo(p[0] * c.canvas.width, p[1] * c.canvas.height)
        : c.moveTo(p[0] * c.canvas.width, p[1] * c.canvas.height),
    );
    if (s.length === 1) c.lineTo(s[0][0] * c.canvas.width + 0.1, s[0][1] * c.canvas.height);
    c.stroke();
  }
}
function redraw() {
  cx.clearRect(0, 0, cv.width, cv.height);
  drawS(cx, strokes, cv.width * 0.045, inkCol());
}
const pt = (e) => {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
};
cv.onpointerdown = (e) => {
  cv.setPointerCapture(e.pointerId);
  cur = [pt(e)];
  strokes.push(cur);
  redraw();
};
cv.onpointermove = (e) => {
  if (!cur) return;
  cur.push(pt(e));
  redraw();
};
cv.onpointerup = cv.onpointercancel = () => {
  cur = null;
};
$("wrUndo").onclick = () => {
  strokes.pop();
  redraw();
};
$("wrClr").onclick = () => {
  strokes = [];
  redraw();
  $("wrFb").textContent = "";
};
$("wrGh").onclick = () => {
  const g = $("ghost");
  const hid = g.classList.toggle("hide");
  $("wrGh").textContent = hid ? "Hiện chữ mờ" : "Ẩn chữ mờ";
};
$("wrNext").onclick = () => {
  wrI++;
  wrShow();
  say($("wrC").textContent);
};
$("wrChk").onclick = async () => {
  if (!strokes.length) {
    $("wrFb").className = "fb no";
    $("wrFb").textContent = "Hãy viết chữ vào ô trước nhé";
    return;
  }
  const ch = $("wrC").textContent,
    N = 160;
  try {
    await document.fonts.load(`500 100px "Noto Sans SC"`, ch);
  } catch (e) {}
  const mk = () => {
    const c = document.createElement("canvas");
    c.width = c.height = N;
    return c.getContext("2d");
  };
  const g = mk();
  g.font = `500 ${N * 0.82}px "Noto Sans SC",sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#000";
  g.fillText(ch, N / 2, N / 2 + N * 0.02);
  const gt = mk();
  gt.font = g.font;
  gt.textAlign = "center";
  gt.textBaseline = "middle";
  gt.fillStyle = "#000";
  gt.strokeStyle = "#000";
  gt.lineWidth = N * 0.07;
  gt.lineJoin = "round";
  gt.fillText(ch, N / 2, N / 2 + N * 0.02);
  gt.strokeText(ch, N / 2, N / 2 + N * 0.02);
  const u = mk();
  drawS(u, strokes, N * 0.045, "#000");
  const ut = mk();
  drawS(ut, strokes, N * 0.11, "#000");
  const A = (c) => c.getImageData(0, 0, N, N).data;
  const G = A(g),
    GT = A(gt),
    U = A(u),
    UT = A(ut);
  let ui = 0,
    uin = 0,
    gi = 0,
    gin = 0;
  for (let i = 3; i < G.length; i += 4) {
    if (U[i] > 40) {
      ui++;
      if (GT[i] > 40) uin++;
    }
    if (G[i] > 40) {
      gi++;
      if (UT[i] > 40) gin++;
    }
  }
  const P = ui ? uin / ui : 0,
    R = gi ? gin / gi : 0,
    sc = P + R ? Math.round((200 * P * R) / (P + R)) : 0;
  $("wrFb").className = "fb " + (sc >= 60 ? "ok" : "no");
  $("wrFb").textContent =
    `Độ khớp ước lượng: ${sc}% · ` +
    (sc >= 75
      ? "Rất đẹp!"
      : sc >= 60
        ? "Tốt, viết thêm lần nữa không có chữ mờ nhé"
        : R < 0.5
          ? "Còn thiếu nét, xem lại hình chữ"
          : "Nét lệch ra ngoài, viết gọn vào ô hơn");
  if (sc >= 60) gain(5);
  if (!wrT) {
    wrT = 1;
    rnd("viet", sc >= 60);
  }
};

/* writing: pinyin */
const strip = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ü/g, "v")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const TM = { "̄": 1, "́": 2, "̌": 3, "̀": 4 };
const toneSeq = (p) => [...p.normalize("NFD")].map((c) => TM[c] || "").join("");
let pyW,
  pyT = 0;
function pyNew() {
  clearTimeout(AT);
  pyT = 0;
  pyW = pick(words());
  $("pyH").textContent = pyW.h;
  $("pyM").textContent = pyW.m;
  $("pyIn").value = "";
  $("pyFb").textContent = "";
}
$("pyF").onsubmit = (e) => {
  e.preventDefault();
  const v = $("pyIn").value.trim();
  if (!v) return;
  const base = strip(pyW.p).replace(/u(?=e?$)/, "u");
  const vin = v
    .toLowerCase()
    .replace(/[^a-zü0-9]/g, "")
    .replace(/ü/g, "v");
  const noNum = vin.replace(/[0-9]/g, "");
  const ok = noNum === strip(pyW.p) || noNum.replace(/v/g, "u") === strip(pyW.p).replace(/v/g, "u");
  if (!pyT) {
    pyT = 1;
    if (!ok) miss(pyW);
    rnd("viet", ok && !(/[0-9]/.test(vin) && toneSeq(pyW.p) !== vin.replace(/[^1-4]/g, "")));
  }
  if (!ok) {
    $("pyFb").className = "fb no";
    $("pyFb").textContent = "Chưa đúng, thử lại hoặc bấm Gợi ý";
    return;
  }
  if (/[0-9]/.test(vin)) {
    const want = toneSeq(pyW.p);
    const got = vin.replace(/[^1-4]/g, "");
    if (want !== got) {
      $("pyFb").className = "fb no";
      $("pyFb").textContent = `Đúng âm nhưng sai thanh: đáp án là ${pyW.p}`;
      gain(2);
      return;
    }
  }
  $("pyFb").className = "fb ok";
  $("pyFb").textContent = `Chính xác! ${pyW.p}`;
  gain(5);
  say(pyW.h);
  autoNext(pyNew, true);
};
$("pyHint").onclick = () => {
  $("pyFb").className = "fb";
  $("pyFb").textContent = "Gợi ý: " + pyW.p[0] + pyW.p.slice(1).replace(/[^\s']/g, "·");
  say(pyW.h);
};
$("pyNext").onclick = pyNew;

/* writing: order */
let orS,
  orA = [],
  orB = [],
  orT = 0;
function orNew() {
  clearTimeout(AT);
  orT = 0;
  orS = pick(SEN[S.lv]);
  const t = orS[0].split(" ").map((x, i) => ({ x, i }));
  orB = shuf(t);
  if (orB.every((v, i) => v.i === i) && t.length > 1) orB.reverse();
  orA = [];
  $("orM").textContent = "Nghĩa: " + orS[2];
  $("orFb").textContent = "";
  orRender();
}
function orRender() {
  $("orLine").innerHTML = orA
    .map((t, k) => `<button class="tok" data-a="${k}">${esc(t.x)}</button>`)
    .join("");
  $("orBank").innerHTML = orB
    .map((t, k) => `<button class="tok" data-b="${k}">${esc(t.x)}</button>`)
    .join("");
}
$("orBank").onclick = (e) => {
  const b = e.target.closest("[data-b]");
  if (!b) return;
  orA.push(orB.splice(+b.dataset.b, 1)[0]);
  orRender();
};
$("orLine").onclick = (e) => {
  const b = e.target.closest("[data-a]");
  if (!b) return;
  orB.push(orA.splice(+b.dataset.a, 1)[0]);
  orRender();
};
$("orReset").onclick = () => {
  orB = orB.concat(orA);
  orA = [];
  orRender();
  $("orFb").textContent = "";
};
$("orChk").onclick = () => {
  if (orB.length) {
    $("orFb").className = "fb no";
    $("orFb").textContent = "Hãy dùng hết các từ";
    return;
  }
  const ok = orA.map((t) => t.x).join("") === orS[0].replace(/ /g, "");
  if (!orT) {
    orT = 1;
    rnd("viet", ok);
  }
  $("orFb").className = "fb " + (ok ? "ok" : "no");
  $("orFb").innerHTML = ok
    ? `Chính xác! <span style="font-weight:400">${esc(orS[1])}</span>`
    : "Chưa đúng trật tự, thử lại nhé";
  if (ok) {
    gain(8);
    say(orS[0]);
    autoNext(orNew, true);
  }
};
$("orNext").onclick = orNew;
segs("wrMode", (d) => {
  $("wrT").classList.toggle("hide", d.m !== "t");
  $("wrPy").classList.toggle("hide", d.m !== "p");
  $("wrOr").classList.toggle("hide", d.m !== "o");
  if (d.m === "t") {
    if (wrS === "s") hwShow();
    else sizePad();
  }
});

$("reset").onclick = () => {
  const b = $("reset");
  if (b.dataset.c) {
    S = fresh(S.lv);
    save();
    hdr();
    setLv(S.lv);
    b.textContent = "Đặt lại tiến độ";
    delete b.dataset.c;
    toast("Đã đặt lại tiến độ");
  } else {
    b.dataset.c = 1;
    b.textContent = "Bấm lần nữa để xác nhận xóa";
    setTimeout(() => {
      delete b.dataset.c;
      b.textContent = "Đặt lại tiến độ";
    }, 4000);
  }
};
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", redraw);
new MutationObserver(redraw).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-theme"],
});
