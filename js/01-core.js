/* Nền tảng: dữ liệu từ, trạng thái người học (lưu trên trình duyệt), XP và chuỗi ngày, âm thanh, chuyển trang, đổi cấp, trang chủ.
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

const HD = window.HSK || { SEN: {}, RD: {}, DLG: {} };
/* Trang học theo HSK 3.0 (đề cương 2025, kỳ thi từ 13/12/2026), 6 cấp. Chuẩn HSK 2.0 cũ đã bỏ. */
const LVS = [1, 2, 3, 4, 5, 6];
HD.T = window.HSK3.T;
/* tiến độ gắn với vị trí bài/cấp; từ đã thuộc, lịch ôn, XP… là phần chung */
const STD_KEYS = ["les", "test", "testF", "open", "lv", "gok"];
/* Người dùng từng học HSK 2.0: chuyển sang 3.0, giữ từ đã thuộc, lịch ôn, XP, chuỗi ngày;
   tiến độ bài/thi lấy từ phần 3.0 nếu từng học, nếu không thì bắt đầu lại ở HSK 1. */
function to3(s) {
  if (!s || s.std === "3") return s;
  const o = Object.assign({}, s),
    a = (s.alt && s.alt["3"]) || {};
  STD_KEYS.forEach((k) => (o[k] = a[k] != null ? a[k] : k === "lv" ? 1 : {}));
  o.std = "3";
  delete o.alt;
  delete o.g3;
  return o;
}
const TOP = {},
  W = {};
for (const l of LVS) {
  TOP[l] = (HD.T[l] || []).map((t, ti) => ({
    t: t.t,
    ws: t.w.split(";").map((x) => {
      const [h, p, m] = x.split("|");
      return { h, p, m, l, tp: ti };
    }),
  }));
  W[l] = TOP[l].flatMap((t) => t.ws);
}
const SEN = HD.SEN,
  RD = HD.RD;
const TONES = [
  ["妈", "mā", "thanh 1", "mẹ", "M8 20 L92 20"],
  ["麻", "má", "thanh 2", "cây gai", "M8 52 L92 14"],
  ["马", "mǎ", "thanh 3", "con ngựa", "M8 32 Q40 66 60 58 T92 18"],
  ["骂", "mà", "thanh 4", "mắng", "M8 12 L92 56"],
  ["吗", "ma", "thanh nhẹ", "(trợ từ hỏi)", "M44 40 L56 40"],
];
const TQ = [
  ["妈麻马骂", "mā má mǎ mà"],
  ["八拔把爸", "bā bá bǎ bà"],
  ["汤糖躺烫", "tāng táng tǎng tàng"],
  ["衣姨椅意", "yī yí yǐ yì"],
  ["书熟鼠树", "shū shú shǔ shù"],
  ["飞肥匪费", "fēi féi fěi fèi"],
];
const INI = [
  ["b", "爸", "như p (không bật hơi)"],
  ["p", "朋", "p bật hơi"],
  ["m", "妈", "như m"],
  ["f", "飞", "như ph"],
  ["d", "大", "như t"],
  ["t", "他", "như th bật hơi"],
  ["n", "你", "như n"],
  ["l", "老", "như l"],
  ["g", "狗", "như c/k"],
  ["k", "看", "như kh bật hơi"],
  ["h", "好", "như h, hơi khàn"],
  ["j", "家", "như ch (môi dẹt)"],
  ["q", "去", "như ch bật hơi"],
  ["x", "学", "như x (môi dẹt)"],
  ["zh", "中", "như tr, uốn lưỡi"],
  ["ch", "吃", "tr uốn lưỡi, bật hơi"],
  ["sh", "是", "như s, uốn lưỡi"],
  ["r", "人", "như r nhẹ, uốn lưỡi"],
  ["z", "再", "như ch đầu lưỡi"],
  ["c", "菜", "ch đầu lưỡi, bật hơi"],
  ["s", "四", "như x"],
  ["y", "一", "như i/d"],
  ["w", "我", "như u/o"],
];
const IC = {
  google:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>',
  spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  slow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
};
const $ = (id) => document.getElementById(id);
/* âm Hán Việt (hanviet.js): theo từ, nếu không có thì ghép từng chữ; trả về "" khi người học tắt hiển thị */
const hvRaw = (h) => {
  const w = (window.HV_W || {})[h];
  if (w) return w;
  const c = window.HV_C || {},
    r = [...String(h)].map((x) => c[x]).filter(Boolean);
  return r.length === [...String(h)].length ? r.join(" ") : "";
};
const hvOf = (h) => (S.hvOff ? "" : hvRaw(h));
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const shuf = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pick = (a) => a[(Math.random() * a.length) | 0];
const dstr = (d) => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();

/* state */
const fresh = (lv) => ({
  lv: lv || 1,
  box: {},
  due: {},
  xp: 0,
  day: "",
  streak: 0,
  today: 0,
  les: {},
  test: {},
  best: {},
  gok: {},
  open: {},
  mute: false,
  hideBoard: false,
  wrong: {},
  hist: {},
  frz: 0,
  testF: {},
});
var READY = false,
  pushT = 0;
let S = fresh(1);
try {
  const t = JSON.parse(localStorage.getItem("hanyu-v1") || "null");
  if (t) S = Object.assign(S, t);
} catch (e) {}
S = to3(S);
const save = () => {
  try {
    localStorage.setItem("hanyu-v1", JSON.stringify(S));
  } catch (e) {}
  if (READY) {
    clearTimeout(pushT);
    pushT = setTimeout(pushNow, 1500);
  }
};
const dayN = (d) => {
  if (!d) return null;
  const [a, b, c] = String(d).split("-").map(Number);
  return Math.round(new Date(a, b - 1, c).getTime() / 864e5);
};
function streakNow() {
  if (!S.day) return 0;
  const gap = dayN(dstr(new Date())) - dayN(S.day);
  return gap <= 1 || gap - 1 <= (S.frz || 0) ? S.streak || 0 : 0;
}
/* XP + chuỗi ngày; băng giữ chuỗi (tặng mỗi 7 ngày, tối đa 2) tự dùng khi lỡ nghỉ */
function gain(n) {
  const t = dstr(new Date());
  if (S.day !== t) {
    const gap = S.day ? dayN(t) - dayN(S.day) : 99,
      missN = gap - 1;
    if (gap === 1) S.streak = (S.streak || 0) + 1;
    else if (gap > 1 && S.streak && missN <= (S.frz || 0)) {
      S.frz -= missN;
      S.streak = (S.streak || 0) + 1;
      setTimeout(() => toast(`Đã dùng ${missN} băng giữ chuỗi, chuỗi ${S.streak} ngày vẫn còn!`), 500);
    } else S.streak = 1;
    S.day = t;
    S.today = 0;
    if (S.streak > 1 && S.streak % 7 === 0 && (S.frz || 0) < 2) {
      S.frz = (S.frz || 0) + 1;
      setTimeout(
        () => toast(`Chuỗi ${S.streak} ngày! Bạn nhận 1 băng giữ chuỗi (lỡ nghỉ 1 ngày không mất chuỗi)`),
        1400,
      );
    }
  }
  if (typeof notifMeta === "function" && S.notif) setTimeout(notifMeta, 0);
  S.xp += n;
  S.today += n;
  S.hist = S.hist || {};
  S.hist[t] = (S.hist[t] || 0) + n;
  const cut = dayN(t) - 120;
  for (const k in S.hist) if (dayN(k) < cut) delete S.hist[k];
  save();
  hdr();
}
function hdr() {
  const t = dstr(new Date());
  $("cToday").textContent = S.day === t ? S.today : 0;
  $("cStreak").textContent = streakNow();
}
let toastT;
function toast(m) {
  const t = $("toast");
  t.textContent = m;
  t.classList.remove("hide");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.add("hide"), 2600);
}
const words = () => W[S.lv];

/* audio */
let zh = null,
  tts = null,
  rate = 0.85,
  zhList = [],
  voiceWarned = false;
const lv = () => {
  try {
    const v = speechSynthesis.getVoices();
    zhList = v.filter((x) => /^(zh|cmn)/i.test(x.lang) && !/HK|TW|yue/i.test(x.lang));
    if (!zhList.length) zhList = v.filter((x) => /^(zh|cmn)/i.test(x.lang));
    zh =
      (S.voice && zhList.find((x) => x.name === S.voice)) ||
      zhList.find((x) => /zh[-_]CN/i.test(x.lang)) ||
      zhList[0] ||
      null;
    if (typeof voiceUI === "function") voiceUI();
  } catch (e) {}
};
if ("speechSynthesis" in window) {
  lv();
  speechSynthesis.onvoiceschanged = lv;
}
window.claude
  ?.use?.("tts")
  .then((t) => {
    tts = t;
  })
  .catch(() => {});
/* Bản ghi âm người đọc thật cho từ vựng (bộ audio-cmn, CC BY-SA; đã cân cùng độ to -16,5 LUFS): nghe chuẩn hơn giọng máy
   và chạy được cả trên máy không có giọng tiếng Trung. Câu dài vẫn dùng giọng máy. */
const AUD = new Set(String(window.AUDIO_WORDS || "").split("|").filter(Boolean));
const AUD_SYN = new Set(String(window.AUDIO_SYN || "").split("|").filter(Boolean));
/* Bản ghi từng âm tiết (giọng Chen Wang) cho các bài ở trang Phát âm: cả bảng thanh, thanh mẫu, vận mẫu, cặp âm
   cùng một người đọc. AUDIO_PY dạng "妈:ma1|麻:ma2|..." → audio/py/ma1.mp3 */
const AUD_PY = Object.fromEntries(
  String(window.AUDIO_PY || "").split("|").filter(Boolean).map((x) => x.split(":")),
);
let audEl = null;
const audUrl = (w) => "audio/" + [...w].map((c) => c.codePointAt(0).toString(16)).join("-") + ".mp3?v=4";
/* Câu (có dấu câu: hội thoại, câu ví dụ, bài đọc) đọc trọn bằng giọng máy để cả đoạn cùng một giọng;
   chỉ khi máy không có giọng tiếng Trung mới dùng bản ghi cho câu trùng với một từ có bản ghi. */
const SENT_P = /[。？！，、；：…,.?!;:]/;
const hasVoice = () => !!(zh || tts);
const recVol = () => Math.max(0.2, Math.min(1, S.recVol ?? 0.6));
function playFile(url, text, r) {
  try {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (audEl) audEl.pause();
    const a = new Audio(url);
    audEl = a;
    a.preservesPitch = true;
    a.playbackRate = Math.max(0.6, Math.min(1.3, r / 0.85));
    /* Giọng máy không thể đọc to hơn mức tối đa của máy, nên hạ bản ghi xuống cho câu và từ to ngang nhau.
       Mặc định 60% (khoảng -4 dB); người học chỉnh lại ở Hồ sơ › Cài đặt › Độ to giọng người. */
    a.volume = recVol();
    let fell = false;
    const fall = () => {
      if (fell || audEl !== a) return;
      fell = true;
      sayTTS(text, r);
    };
    a.onerror = fall;
    const p = a.play();
    if (p && p.catch) p.catch((e) => { if (!e || e.name !== "AbortError") fall(); });
    return true;
  } catch (e) {
    return false;
  }
}
/* mode: "py" = bài phát âm (dùng bản ghi âm tiết); "tts" = luôn giọng máy nếu máy có giọng (bài biến điệu).
   Cài đặt "Chỉ giọng máy" (S.recOff): mọi thứ đọc bằng giọng máy khi máy có giọng, để cả trang một giọng. */
function sayRec(text, r, mode) {
  const w = text.replace(/[^\u3400-\u9fff]/g, "");
  if (!w) return false;
  if (hasVoice() && (S.recOff || mode === "tts")) return false;
  if (mode === "py" && AUD_PY[w]) return playFile("audio/py/" + AUD_PY[w] + ".mp3?v=3", text, r);
  if (!(AUD.has(w) || (AUD_SYN.has(w) && !hasVoice()))) return false;
  if (SENT_P.test(text) && hasVoice()) return false;
  return playFile(audUrl(w), text, r);
}
function say(text, r, mode) {
  r = r || rate;
  text = text.replace(/\s+/g, "");
  /* Chrome nạp danh sách giọng chậm: lần bấm đầu tiên có thể chưa có zh, thử nạp lại ngay */
  if (!zh && "speechSynthesis" in window) lv();
  if (sayRec(text, r, mode)) return;
  sayTTS(text, r);
}
/* Chrome hay làm rơi hoặc cắt đầu câu khi gọi speak() ngay sau cancel(), và có thể thu dọn đối tượng đọc trước khi đọc xong:
   chờ một nhịp sau khi hủy, giữ tham chiếu tới câu đang đọc. */
let uttRef = null,
  ttsT = 0;
function speakNow(u) {
  uttRef = u;
  u.volume = 1;
  clearTimeout(ttsT);
  const go = () => {
    try {
      speechSynthesis.resume();
      speechSynthesis.speak(u);
    } catch (e) {}
  };
  if (speechSynthesis.speaking || speechSynthesis.pending) {
    speechSynthesis.cancel();
    ttsT = setTimeout(go, 90);
  } else go();
}
function sayTTS(text, r) {
  if (audEl) audEl.pause();
  if (zh) {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = zh.lang || "zh-CN";
      u.voice = zh;
      u.rate = r;
      speakNow(u);
      return;
    } catch (e) {}
  }
  if (tts) {
    tts
      .speak(text, { language: "zh-CN", rate: Math.max(0.7, Math.min(1.5, r)) })
      .catch(() => toast("Chưa phát được âm thanh, thử lại sau giây lát"));
    return;
  }
  if ("speechSynthesis" in window) {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-CN";
      u.rate = r;
      speakNow(u);
      if (!voiceWarned) {
        voiceWarned = true;
        voiceHelp(true);
      }
      return;
    } catch (e) {}
  }
  voiceHelp(true);
}
document.querySelectorAll("#fcSay,#spSay,#rdSay").forEach((b) => (b.innerHTML = IC.spk + "Nghe"));
$("spSlow").innerHTML = IC.slow + "Nghe chậm";
$("tqPlay").innerHTML = IC.spk;
$("sdPlay").innerHTML = IC.spk;
$("lsPlay").innerHTML = IC.spk.replace("<svg", '<svg style="width:52px;height:52px"');
$("mic").innerHTML = IC.mic;

/* routing + level */
const SK = ["phat-am", "tu-vung", "nghe", "noi", "doc", "viet", "hoi-thoai"],
  SK2 = [...SK, "ngu-phap", "bo-thu", "kiem-tra"];
const VIEWS = ["home", "bai-hoc", "ngu-phap", "bo-thu", "tro-choi", "kiem-tra", "ho-so", ...SK];
/* sidebar: thanh nền trượt mượt tới mục đang chọn */
function snavMove(now) {
  const nav = $("tabs"), b = $("snb");
  if (!nav || !b) return;
  const a = nav.querySelector("a[aria-current=page]");
  if (!a || !a.offsetHeight) {
    b.style.opacity = 0;
    nav.classList.remove("sl");
    delete nav.dataset.rd;
    return;
  }
  const first = !nav.dataset.rd;
  if (first || now === true) b.style.transition = "none";
  b.style.height = a.offsetHeight + "px";
  b.style.transform = "translateY(" + a.offsetTop + "px)";
  b.style.opacity = 1;
  nav.classList.add("sl");
  if (first || now === true) {
    void b.offsetHeight;
    b.style.transition = "";
    nav.dataset.rd = 1;
  }
}
/* thanh dưới (điện thoại): nền trượt tới mục đang chọn */
function bnavMove(now) {
  const nav = $("bnav"),
    b = $("bnb");
  if (!nav || !b) return;
  const a = nav.querySelector("a[aria-current=page]");
  if (!a || !a.offsetWidth) {
    b.style.opacity = 0;
    nav.classList.remove("sl");
    delete nav.dataset.rd;
    return;
  }
  const first = !nav.dataset.rd;
  if (first || now === true) b.style.transition = "none";
  b.style.width = a.offsetWidth + "px";
  b.style.height = a.offsetHeight + "px";
  b.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)";
  b.style.opacity = 1;
  nav.classList.add("sl");
  if (first || now === true) {
    void b.offsetHeight;
    b.style.transition = "";
    nav.dataset.rd = 1;
  }
}
addEventListener("resize", () => {
  snavMove(true);
  bnavMove(true);
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => (snavMove(true), bnavMove(true)));
$("skipLk").onclick = (e) => {
  e.preventDefault();
  const m = document.querySelector("main.view:not(.hide)");
  if (m) {
    m.setAttribute("tabindex", "-1");
    m.focus({ preventScroll: false });
  }
};
function route() {
  let v = location.hash.slice(1);
  if (!VIEWS.includes(v)) v = "home";
  VIEWS.forEach((x) => $("v-" + x).classList.toggle("hide", x !== v));
  const k = SK.includes(v) ? "skill" : v;
  document.querySelectorAll("#tabs a").forEach((a) => {
    if (a.dataset.v === k) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  snavMove();
  $("sub").classList.toggle("hide", !SK2.includes(v));
  $("sub").dataset.x = SK.includes(v) ? "0" : "1";
  document.querySelectorAll("#sub a").forEach((a) => {
    if (a.getAttribute("href") === "#" + v) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const bk = SK2.includes(v) ? "luyen" : v;
  document.querySelectorAll("#bnav a").forEach((a) => {
    if (a.dataset.b === bk) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  bnavMove();
  if (v === "viet") {
    sizePad();
    if (wrS === "s") hwShow();
  }
  if (v === "home") home();
  if (v === "bai-hoc") pathRender();
  if (v === "ho-so") profRender();
  if (v !== "tro-choi") gamesStop();
  if (typeof gateView === "function") gateView(v);
  window.scrollTo(0, 0);
  if (PATH_FOCUS) {
    PATH_FOCUS = false;
    if (v === "bai-hoc") setTimeout(pathFocus, 80);
  }
}
addEventListener("hashchange", route);
function setLv(l) {
  S.lv = l;
  save();
  document
    .querySelectorAll("#lv button")
    .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.l === l));
  fcInit();
  lsNew();
  spIdx = 0;
  spShow();
  rdPick();
  rdShow(0);
  wrInit();
  pyNew();
  orNew();
  home();
  pathRender();
  gRender(0);
  dlgStart();
  testHome();
  gamesStop();
  gameBest();
}
$("lv").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) setLv(+b.dataset.l);
};
function segs(id, fn) {
  const g = $(id);
  g.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    fn(b.dataset);
  };
}

/* home */
function home() {
  let learned = 0;
  $("bookRows").innerHTML = LVS
    .map((l) => {
      const ws = W[l];
      let n = 0;
      const cs = ws
        .map((w, i) => {
          const b = S.box[w.h] || 0;
          if (b >= 2) n++;
          return `<button class="cell hz ${b >= 2 ? "s2" : b ? "s1" : ""}" data-l="${l}" data-i="${i}" title="${esc(w.h + " · " + w.p + " · " + w.m)}">${esc(w.h[0])}</button>`;
        })
        .join("");
      learned += n;
      return `<div class="lvrow"><div class="lvlab"><b>HSK ${l}</b><small>${n} / ${ws.length} từ</small></div><div class="cells">${cs}</div></div>`;
    })
    .join("");
  $("sLearn").textContent = learned;
  {
    const bs = document.getElementById("bookSum");
    if (bs)
      bs.textContent =
        learned +
        " / " +
        LVS.reduce((a, l) => a + W[l].length, 0) +
        " từ đã nhớ · bấm để xem chi tiết từng chữ";
  }
  $("sXp").textContent = S.xp;
  $("sLv").textContent = "HSK " + S.lv;
  const t = dstr(new Date()),
    td = S.day === t ? S.today : 0;
  const st = stages(S.lv),
    c = lvOpen(S.lv) ? st.findIndex((n) => !nodeDone(n)) : -2,
    nn = c >= 0 ? st[c] : null;
  $("heroGo").textContent =
    c === -2
      ? "Mở khóa HSK " + S.lv
      : c < 0
        ? "Thi ải cuối HSK " + S.lv
        : nn.type === "boss"
          ? "Vượt ải chặng " + (nn.ti + 1)
          : "Học chặng " + (nn.ti + 1) + " · bài " + (nn.i + 1);
  $("heroGoA").href = c === -1 ? "#kiem-tra" : "#bai-hoc";
  dash();
}
/* nút "Học chặng…" trên trang chủ: sang Bài học rồi cuộn tới đúng bài đang học và làm nổi bật */
let PATH_FOCUS = false;
$("heroGoA").addEventListener("click", () => {
  PATH_FOCUS = true;
});
function pathFocus() {
  const el = document.querySelector("#path .node.cur");
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  el.classList.remove("ping");
  void el.offsetWidth;
  el.classList.add("ping");
  setTimeout(() => el.classList.remove("ping"), 3200);
}
$("bookRows").onclick = (e) => {
  const c = e.target.closest(".cell");
  if (!c) return;
  if (+c.dataset.l !== S.lv) setLv(+c.dataset.l);
  fcMode = "all";
  document
    .querySelectorAll("#fcMode button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === "all"));
  fcI = +c.dataset.i;
  fcShow();
  location.hash = "tu-vung";
};
function dash() {
  const lv = S.lv,
    st = stages(lv),
    c = lvOpen(lv) ? st.findIndex((n) => !nodeDone(n)) : -2,
    nn = c >= 0 ? st[c] : null;
  const hr = new Date().getHours();
  $("hGreet").textContent =
    hr < 11 ? "Chào buổi sáng" : hr < 14 ? "Chào buổi trưa" : hr < 18 ? "Chào buổi chiều" : "Chào buổi tối";
  let nm = "";
  try {
    nm = myName || "";
  } catch (e) {}
  $("hName").textContent = nm ? nm.split(" ").slice(-1)[0] : "bạn";
  let g = 0;
  try {
    g = gatesN();
  } catch (e) {}
  $("sGates").textContent = g;
  $("sideLv").textContent = "HSK " + lv + " · " + S.xp + " XP";
  if ($("kVoc")) $("kVoc").textContent = W[lv].length + " từ HSK " + lv;
  const ti = nn ? nn.ti : Math.max(0, TOP[lv].length - 1),
    tn = st.filter((n) => n.ti === ti),
    dn = tn.filter(nodeDone).length,
    pct = c === -2 ? 0 : c === -1 ? 100 : Math.round((dn / tn.length) * 100);
  $("cTag").textContent = c === -2 ? "Đang khóa" : c === -1 ? "Ải cuối" : "Chặng " + (ti + 1);
  $("cTitle").textContent =
    c === -2 ? "HSK " + lv + " đang khóa" : c === -1 ? "Ải cuối HSK " + lv : TOP[lv][ti].t;
  $("cSub").textContent =
    c === -2
      ? "Thi thử HSK " + (lv - 1) + " đạt từ 60% để mở"
      : c === -1
        ? "Bài thi thử tổng hợp cả cấp"
        : "HSK " +
          lv +
          " · Chặng " +
          (ti + 1) +
          " · " +
          (nn.type === "boss" ? "Ải cuối chặng" : "Bài " + (nn.i + 1));
  $("cBar").style.width = pct + "%";
  $("cPct").textContent = pct + "%";
  $("cGoT").textContent = c < 0 ? "Thi thử" : dn ? "Tiếp tục" : "Bắt đầu";
  $("cGo").onclick = () => {
    if (c >= 0) return startLesson(lv, c);
    if (c === -2 && lv > 1) setLv(lv - 1);
    location.hash = "kiem-tra";
  };
  const ls = tn.filter((n) => n.type === "les"),
    ld = ls.filter(nodeDone).length;
  if ($("rwT")) {
    $("rwT").innerHTML =
      c === -1
        ? "Đã vượt mọi chặng, thi để nhận<b>dấu son HSK " + lv + "</b>"
        : c === -2
          ? "Mở khóa cấp này để nhận<b>dấu son HSK " + lv + "</b>"
          : "Hoàn thành " + ls.length + " bài để mở<b>Ải chặng " + (ti + 1) + "</b>";
    $("rwBar").style.width = (c === -1 ? 100 : ls.length ? (ld / ls.length) * 100 : 0) + "%";
    $("rwN").textContent = c === -1 ? "Xong" : ld + " / " + ls.length;
  }
  const now = new Date(),
    t = dstr(now),
    td = S.day === t ? S.today : 0,
    sk = streakNow();
  if ($("gMsg")) {
    $("gMsg").textContent = td >= 50 ? "Tuyệt vời! 🎉" : td > 0 ? "Cố lên nào!" : "Bắt đầu nào!";
    $("gSub").textContent =
      (td >= 50 ? "Đã đạt mục tiêu hôm nay" : "Còn " + (50 - td) + " XP nữa") +
      (sk ? " · chuỗi " + sk + " ngày" : "");
    const act = new Set();
    if (sk && S.day) {
      const [a, b, d] = String(S.day).split("-").map(Number);
      for (let k = 0; k < Math.min(sk, 7); k++) act.add(dstr(new Date(a, b - 1, d - k)));
    }
    const dow = (now.getDay() + 6) % 7;
    $("wk").innerHTML = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]
      .map((n, i) => {
        const d = dstr(new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow + i));
        return `<span class="${act.has(d) ? "on" : ""} ${i === dow ? "td" : ""}"><i></i>${n}</span>`;
      })
      .join("");
  }
  const NW = [0, 300, 500, 1000, 2000, 3600, 5400];
  $("hskR").innerHTML = LVS
    .map(
      (l) =>
        `<button data-hl="${l}" class="${l === lv ? "on" : ""} ${lvPassed(l) ? "ps" : lvOpen(l) ? "" : "lk"}"><span class="sl">${["", "一", "二", "三", "四", "五", "六"][l]}</span><span><b>HSK ${l}</b><small>${NW[l]} từ</small><i class="lst">${lvPassed(l) ? "Đã vượt" : lvOpen(l) ? "Đang mở" : "Đang khóa"}</i></span></button>`,
    )
    .join("");
  miniBoard();
}
$("hskR").onclick = (e) => {
  const b = e.target.closest("[data-hl]");
  if (b) {
    setLv(+b.dataset.hl);
    location.hash = "bai-hoc";
  }
};
async function miniBoard() {
  const el = $("miniBoard");
  if (!el) return;
  let rows = [],
    ok = false,
    uid = null,
    nm = "";
  try {
    rows = boardRows;
    ok = READY;
    uid = UID;
    nm = myName || "";
  } catch (e) {}
  const row = (r, i, n) =>
    `<div class="lr ${r.id === uid ? "me" : ""}"><span class="rk ${i < 3 ? "r" + (i + 1) : ""}">${i + 1}</span><span class="av">${esc((n || "H")[0].toUpperCase())}</span><span class="nm">${r.id === uid ? "Bạn" : esc(n || "Học viên")}</span><span class="xp">${r.xp} XP</span></div>`;
  if (!ok || !rows.length) {
    el.innerHTML =
      row({ id: uid, xp: S.xp }, 0, nm || "B") +
      `<p>${ok ? "Học một bài để ghi tên lên bảng!" : "Đăng nhập để so tài cùng bạn học."}</p>`;
    return;
  }
  const mi = rows.findIndex((r) => r.id === uid),
    pick = rows.slice(0, 5).map((r, i) => [r, i]);
  if (mi >= 5) pick.push([rows[mi], mi]);
  let ps = {};
  const need = pick.filter((p) => !p[0].name).map((p) => p[0].id);
  if (need.length && BK)
    try {
      ps = await BK.names(need);
    } catch (e) {}
  el.innerHTML = pick.map(([r, i]) => row(r, i, r.name || (ps[r.id] && ps[r.id].name))).join("");
}
$("topS").onsubmit = (e) => {
  e.preventDefault();
  const q = $("topQ").value.trim();
  if (!q) return;
  const ql = q.toLowerCase(),
    sq = strip(q);
  const hit = (l) =>
    W[l].some((w) => w.h.includes(q) || (sq && strip(w.p).includes(sq)) || w.m.toLowerCase().includes(ql));
  if (!hit(S.lv)) {
    const l = LVS.find(hit);
    if (l) setLv(l);
  }
  $("wlQ").value = q;
  location.hash = "tu-vung";
  wl();
};
