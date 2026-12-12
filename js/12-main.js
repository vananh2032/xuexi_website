/* Cài như ứng dụng, giữ dữ liệu lâu dài, rồi khởi động trang. Tệp này phải được nạp cuối cùng.
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* ================= PWA: cài như ứng dụng + chạy offline ================= */
let instEv = null;
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  instEv = e;
  const b = $("installB");
  if (b) b.classList.remove("hide");
});
$("installB").onclick = async () => {
  if (!instEv) return;
  instEv.prompt();
  try {
    await instEv.userChoice;
  } catch (e) {}
  instEv = null;
  $("installB").classList.add("hide");
};
if ("serviceWorker" in navigator && /^https:|^http:\/\/(localhost|127\.)/.test(location.href))
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

/* ================= giữ dữ liệu lâu dài ================= */
/* Xin trình duyệt không tự xóa tiến độ khi máy thiếu chỗ. */
try {
  if (navigator.storage && navigator.storage.persist)
    navigator.storage.persisted().then((p) => p || navigator.storage.persist()).catch(() => {});
} catch (e) {}
/* Safari trên iPhone/iPad có thể xóa dữ liệu của trang sau 7 ngày không mở,
   trừ khi trang được thêm ra màn hình chính. Nhắc người học (tối đa 3 ngày một lần). */
function keepCheck() {
  const ios =
      /iP(hone|ad|od)/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    standalone = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  if (!ios || standalone || READY || !S.xp || accMode === "claude") return;
  if (Date.now() - (S.keepAt || 0) < 3 * 864e5) return;
  const bar = document.createElement("div");
  bar.className = "keepbar";
  bar.setAttribute("role", "status");
  bar.innerHTML = `<p><b>Giữ tiến độ trên iPhone</b>Safari có thể tự xóa tiến độ nếu bạn không mở trang 7 ngày. Bấm nút Chia sẻ <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8"/></svg> rồi chọn <b style="display:inline">Thêm vào MH chính</b>, hoặc tải tệp sao lưu.</p><div><button class="btn p" data-k="bk">Sao lưu ngay</button><button class="btn" data-k="x">Để sau</button></div>`;
  bar.onclick = (e) => {
    const b = e.target.closest("[data-k]");
    if (!b) return;
    if (b.dataset.k === "bk") $("bkOut").click();
    S.keepAt = Date.now();
    save();
    bar.remove();
  };
  document.body.appendChild(bar);
}
setTimeout(() => {
  try {
    keepCheck();
  } catch (e) {}
}, 4000);

/* chiều cao header thật → các thanh dính (sticky) không bị che */
{
  const top = document.querySelector(".top");
  const setH = () => document.documentElement.style.setProperty("--hdr", top.offsetHeight + "px");
  setH();
  new ResizeObserver(setH).observe(top);
}

/* Hồ sơ trên điện thoại: thu gọn các mục dài (sticker, tủ cúp, thống kê, hướng dẫn), bấm tiêu đề để mở */
if (matchMedia("(max-width: 820px)").matches) document.querySelectorAll("#v-ho-so details.fold").forEach((d) => d.removeAttribute("open"));
document.querySelectorAll("#v-ho-so details.fold").forEach((d) =>
  d.addEventListener("toggle", () => {
    if (d.open && d.querySelector("#stats")) statsRender();
  }),
);

lv(); // nạp lại danh sách giọng đọc khi mọi tệp đã sẵn sàng
muteUI();
gameBest();
accUI();
setWrS(wrS, 1);
$("hwOut").textContent = S.hwOut === false ? "Hiện khung mờ" : "Ẩn khung mờ";
hdr();
tqNew();
/* đường link có ?lv=2 (từ các trang danh sách hsk2.html…) mở thẳng cấp đó */
{
  const ql = +new URLSearchParams(location.search).get("lv");
  if (ql >= 1 && ql <= 4) S.lv = ql;
}
setLv(S.lv);
route();
accInit();
remindCheck();
