/* Học thử rồi đăng ký: khi trang đã bật Firebase (config.js), người chưa đăng nhập chỉ được học thử
   chặng 1 của HSK 1, mục Phát âm và bài xếp lớp; muốn học tiếp phải đăng nhập bằng Google.
   Nếu config.js để firebase: null thì không chặn gì (trang chạy chế độ khách như trước).
   Trong Claude, người dùng luôn có tài khoản nên cũng không bị chặn.
   Tệp này phải nạp sau 04-lessons.js và 09-account.js. */

const TRIAL_VIEWS = ["home", "bai-hoc", "phat-am", "ho-so"];
/* chỉ chặn khi đã biết chắc người dùng chưa đăng nhập (authKnown do 09-account.js đặt) */
const mustSignIn = () => accMode === "guest-fb" && authKnown && !READY;
const trialNode = (lv, i) => {
  const n = stages(lv)[i];
  return lv === 1 && !!n && n.ti === 0;
};

function wallShow(why) {
  $("regWhy").textContent =
    why === "lesson"
      ? "Bạn đã học hết phần học thử là chặng 1 của HSK 1."
      : "Phần này dành cho người đã có tài khoản.";
  $("regWall").classList.remove("hide");
  document.body.classList.add("walled");
  setTimeout(() => $("regGo").focus(), 30);
}
function wallHide() {
  $("regWall").classList.add("hide");
  document.body.classList.remove("walled");
}
/* gọi sau mỗi lần đổi trang và khi trạng thái đăng nhập thay đổi */
function gateView(v) {
  if (v == null) {
    v = location.hash.slice(1);
    if (!VIEWS.includes(v)) v = "home";
  }
  if (mustSignIn() && !TRIAL_VIEWS.includes(v)) wallShow("view");
  else wallHide();
}

$("regGo").innerHTML = IC.google + "Đăng ký bằng Google";
$("regGo").onclick = () => fbSignIn();
$("regBack").onclick = () => {
  wallHide();
  location.hash = "bai-hoc";
};
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("regWall").classList.contains("hide")) $("regBack").click();
});

/* bài ngoài phần học thử → mời đăng ký */
{
  const orig = startLesson;
  startLesson = function (lv, idx) {
    if (mustSignIn() && !trialNode(lv, idx)) {
      wallShow("lesson");
      return;
    }
    return orig.apply(this, arguments);
  };
}
/* lộ trình: báo đang học thử */
{
  const orig = pathRender;
  pathRender = function () {
    orig.apply(this, arguments);
    if (!mustSignIn() || !$("path") || $("path").querySelector(".lockbox")) return;
    const d = document.createElement("div");
    d.className = "trialbar";
    d.innerHTML = `<div><b>Bạn đang học thử</b><span>Được học miễn phí chặng 1 của HSK 1 và mục Phát âm. Đăng ký bằng Google để mở toàn bộ lộ trình HSK 1–4, luyện kỹ năng, ngữ pháp, trò chơi và thi thử.</span></div><button class="btn p" data-reg="1">${IC.google}Đăng ký</button>`;
    d.querySelector("[data-reg]").onclick = () => fbSignIn();
    $("path").prepend(d);
  };
}
gateView();
