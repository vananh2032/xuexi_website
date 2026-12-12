/* Trò chơi Bắt thanh điệu.
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* ================= trò chơi: bắt thanh điệu ================= */
let TN = null,
  tnIv = 0;
const TNS = ["ā", "á", "ǎ", "à"],
  TNN = ["Thanh 1", "Thanh 2", "Thanh 3", "Thanh 4"];
const tnPool = () =>
  [1, 2, 3, 4]
    .filter((l) => l <= Math.max(S.lv, 2))
    .flatMap((l) => W[l])
    .filter((w) => toneK(w) >= 0);
$("tnOpts").innerHTML = TNS.map(
  (t, k) =>
    `<button class="lo" data-k="${k}" disabled><kbd>${k + 1}</kbd><span class="tmk">${t}</span> ${TNN[k]}</button>`,
).join("");
function tnStart() {
  clearInterval(tnIv);
  TN = { score: 0, n: 0, end: performance.now() + 60000, on: true, lock: false };
  $("tnScore").textContent = 0;
  $("tnInfo").textContent = "";
  $("tnGo").textContent = "Đang chơi…";
  tnNext();
  tnIv = setInterval(tnTick, 200);
}
function tnTick() {
  const s = Math.max(0, Math.ceil((TN.end - performance.now()) / 1000));
  $("tnTime").textContent = s + " giây";
  if (s <= 0) tnStop(true);
}
function tnStop(fin) {
  if (!TN || !TN.on) return;
  TN.on = false;
  clearInterval(tnIv);
  $("tnGo").textContent = fin ? "Chơi lại" : "Bắt đầu 60 giây";
  $("tnOpts")
    .querySelectorAll(".lo")
    .forEach((b) => (b.disabled = true));
  if (!fin) return;
  const best = S.best.tn || 0;
  if (TN.score > best) {
    S.best.tn = TN.score;
    save();
  }
  gameBest();
  $("tnInfo").className = "fb ok";
  $("tnInfo").textContent =
    `Hết giờ! Bạn nghe đúng ${TN.score}/${TN.n} chữ. ` +
    (TN.score > best ? "Kỷ lục mới!" : "Kỷ lục: " + best);
  beep("win");
}
function tnNext() {
  TN.w = pick(tnPool());
  TN.lock = false;
  $("tnQ").innerHTML = `<span class="q">?</span>`;
  $("tnOpts")
    .querySelectorAll(".lo")
    .forEach((b) => {
      b.disabled = false;
      b.className = "lo";
    });
  setTimeout(() => say(TN.w.h, 0.8), 150);
}
$("tnGo").onclick = () => {
  if (!TN || !TN.on) tnStart();
};
$("tnPlay").onclick = () => {
  if (TN && TN.on) say(TN.w.h, 0.75);
};
$("tnOpts").onclick = (e) => {
  const b = e.target.closest(".lo");
  if (!b || !TN || !TN.on || TN.lock) return;
  TN.lock = true;
  TN.n++;
  const k = +b.dataset.k,
    a = toneK(TN.w),
    ok = k === a;
  b.classList.add(ok ? "ok" : "no");
  if (!ok) {
    $("tnOpts").children[a].classList.add("ok");
    miss(TN.w);
  }
  $("tnQ").innerHTML = `<span>${esc(TN.w.h)}</span><i>${esc(TN.w.p)}</i>`;
  if (ok) {
    TN.score++;
    $("tnScore").textContent = TN.score;
    beep("ok");
    gain(1);
  } else beep("no");
  $("tnInfo").className = "fb " + (ok ? "ok" : "no");
  $("tnInfo").textContent = `${TN.w.h} ${TN.w.p} · ${TN.w.m}`;
  setTimeout(
    () => {
      if (TN.on) tnNext();
    },
    ok ? 700 : 1300,
  );
};
addEventListener("keydown", (e) => {
  if (G === "tn" && TN && TN.on && /^[1-4]$/.test(e.key) && !$("v-tro-choi").classList.contains("hide")) {
    const b = $("tnOpts").children[+e.key - 1];
    if (b) b.click();
  }
});
