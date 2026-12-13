/* Chọn chuẩn HSK (2.0 hoặc 3.0). STD, stdView và bộ từ của chuẩn đang chọn được đặt trong 01-core.js.
   Đổi chuẩn: cất tiến độ bài/cấp/thi của chuẩn cũ, lấy tiến độ của chuẩn mới (nếu từng học), rồi tải lại trang. */
const STD_TXT = {
  3: "Đang học theo <b>HSK 3.0</b>, đề cương 2025 dùng cho kỳ thi HSK 1–6 từ 13/12/2026: HSK 1 có 300 từ, HSK 2 có 500, HSK 3 có 1.000, HSK 4 có 2.000 từ (tính dồn).",
  2: "Đang học theo <b>HSK 2.0</b> (chuẩn cũ): HSK 1 có 150 từ, HSK 2 có 300, HSK 3 có 600, HSK 4 có 1.200 từ (tính dồn). Kỳ thi HSK 1–6 đã chuyển sang HSK 3.0 từ 13/12/2026.",
};
function stdUI() {
  const n = $("stdNote");
  if (n)
    n.innerHTML =
      STD === "3"
        ? "<b>Theo chuẩn HSK 3.0</b> (đề cương 2025, kỳ thi từ 13/12/2026). Muốn học theo chuẩn cũ HSK 2.0, đổi ở trang Hồ sơ."
        : "<b>Theo chuẩn HSK 2.0.</b> Kỳ thi HSK 1–6 đã chuyển sang HSK 3.0 từ 13/12/2026. Bạn có thể đổi sang HSK 3.0 ở trang Hồ sơ; từ đã thuộc vẫn được giữ.";
  const g = $("stdSeg");
  if (g) g.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.std === STD));
  const i = $("stdInfo");
  if (i)
    i.innerHTML =
      STD_TXT[STD] +
      " Mỗi chuẩn có tiến độ bài học, cấp đã mở và điểm thi thử riêng; từ đã thuộc, lịch ôn, XP và chuỗi ngày dùng chung.";
}
if ($("stdSeg"))
  $("stdSeg").onclick = (e) => {
    const b = e.target.closest("[data-std]");
    if (!b || b.dataset.std === STD || !window.HSK3) return;
    const to = b.dataset.std;
    if (!confirm(`Chuyển sang học theo ${to === "3" ? "HSK 3.0" : "HSK 2.0"}? Trang sẽ tải lại. Tiến độ của chuẩn hiện tại được giữ, đổi lại lúc nào cũng được.`))
      return;
    S = stdView(S, to);
    save();
    const go = () => location.reload();
    if (READY && BK) BK.save(JSON.parse(JSON.stringify(S))).then(go, go);
    else go();
  };
stdUI();
