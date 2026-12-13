/* Pinyin cho người mới: bảng vận mẫu, quy tắc viết pinyin, cặp âm người Việt hay nhầm (kèm đố nghe).
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* vận mẫu: [nhóm, [vần, chữ ví dụ, pinyin ví dụ, cách đọc gần đúng]] */
const FIN = [
  ["Vần đơn", [
    ["a", "八", "bā", "như a"],
    ["o", "我", "wǒ", "như ô, hơi tròn môi (gần ua)"],
    ["e", "喝", "hē", "như ơ, đẩy về cuối lưỡi"],
    ["i", "一", "yī", "như i (sau z c s zh ch sh r đọc như ư)"],
    ["u", "五", "wǔ", "như u"],
    ["ü", "女", "nǚ", "tròn môi như u rồi đọc i (gần uy)"],
  ]],
  ["Vần kép", [
    ["ai", "爱", "ài", "như ai"],
    ["ei", "黑", "hēi", "như ây"],
    ["ao", "好", "hǎo", "như ao"],
    ["ou", "狗", "gǒu", "như âu"],
    ["er", "二", "èr", "như ơ rồi uốn lưỡi"],
  ]],
  ["Vần mũi", [
    ["an", "看", "kàn", "như an"],
    ["en", "门", "mén", "như ân"],
    ["ang", "忙", "máng", "như ang"],
    ["eng", "冷", "lěng", "như âng"],
    ["ong", "中", "zhōng", "như ung"],
  ]],
  ["Bắt đầu bằng i", [
    ["ia", "家", "jiā", "như i-a (đọc liền)"],
    ["ie", "谢", "xiè", "như iê"],
    ["iao", "小", "xiǎo", "như i-ao (gần iêu)"],
    ["iu", "九", "jiǔ", "viết tắt của iou, gần iêu"],
    ["ian", "天", "tiān", "như iên (không phải i-an)"],
    ["in", "今", "jīn", "như in"],
    ["iang", "想", "xiǎng", "như i-ang"],
    ["ing", "星", "xīng", "như inh"],
    ["iong", "熊", "xióng", "như i-ung"],
  ]],
  ["Bắt đầu bằng u", [
    ["ua", "花", "huā", "như oa"],
    ["uo", "说", "shuō", "như uô (gần ua)"],
    ["uai", "快", "kuài", "như oai"],
    ["ui", "回", "huí", "viết tắt của uei, gần uây"],
    ["uan", "晚", "wǎn", "như oan"],
    ["un", "春", "chūn", "viết tắt của uen, gần uân"],
    ["uang", "黄", "huáng", "như oang"],
  ]],
  ["Bắt đầu bằng ü", [
    ["üe", "学", "xué", "như uê, tròn môi (viết ue sau j q x y)"],
    ["üan", "远", "yuǎn", "như uyên"],
    ["ün", "裙", "qún", "như uyn (viết un sau j q x y)"],
  ]],
];

const PYR = [
  ["ü bỏ hai chấm sau j, q, x, y", "ju, qu, xu, yu đọc là ü (gần uy), không phải u: 去 qù, 学 xué, 鱼 yú. Sau n và l thì vẫn giữ hai chấm để phân biệt: 女 nǚ ≠ 怒 nù, 绿 lǜ ≠ 路 lù."],
  ["Ba vần được viết tắt", "Khi có phụ âm đầu: iou → iu (九 jiǔ), uei → ui (回 huí), uen → un (春 chūn). Khi đọc vẫn còn nghe âm giữa nhẹ: jiǔ ≈ ji-ôu, huí ≈ hu-ây, chūn ≈ chu-ân."],
  ["Không có phụ âm đầu thì thêm y, w", "i → yi, in → yin, ing → ying, ia → ya, ie → ye; u → wu, ua → wa, uo → wo; ü → yu, üe → yue, üan → yuan, ün → yun."],
  ["i đọc như “ư” sau z c s zh ch sh r", "四 sì, 字 zì, 吃 chī, 是 shì, 日 rì: chữ i ở đây không đọc là “i” mà là âm “ư” giữ nguyên vị trí lưỡi của phụ âm."],
  ["Dấu thanh đặt ở đâu?", "Có a thì đặt trên a (hǎo); không có a thì đặt trên e hoặc o (xiè, gǒu); với iu và ui thì đặt trên chữ đứng sau (jiǔ, huí). Thanh nhẹ không có dấu (māma)."],
  ["Dấu cách âm ’", "Khi âm tiết sau bắt đầu bằng a, o, e thì thêm dấu ’ để khỏi đọc nhầm: 西安 Xī’ān (2 âm tiết) khác 先 xiān (1 âm tiết), 女儿 nǚ’ér."],
];

/* cặp âm dễ nhầm: [âm A, chữ A, pinyin A, nghĩa A, âm B, chữ B, pinyin B, nghĩa B, mẹo] */
const PAIRS = [
  ["z", "在", "zài", "ở", "zh", "这", "zhè", "này", "z: đầu lưỡi chạm sau răng trên. zh: cong đầu lưỡi lên vòm miệng, giống “tr” miền Bắc đọc chuẩn."],
  ["c", "菜", "cài", "món ăn", "ch", "茶", "chá", "trà", "Cả hai đều bật hơi mạnh; c để lưỡi thẳng, ch uốn lưỡi."],
  ["s", "四", "sì", "bốn", "sh", "是", "shì", "là", "s như “x” tiếng Việt; sh uốn lưỡi như “s” miền Trung."],
  ["x", "小", "xiǎo", "nhỏ", "sh", "少", "shǎo", "ít", "x: môi dẹt, mặt lưỡi chạm vòm trước. sh: uốn lưỡi, môi hơi tròn."],
  ["q", "去", "qù", "đi", "ch", "出", "chū", "ra", "q bật hơi, môi dẹt như cười; ch bật hơi và uốn lưỡi."],
  ["j", "家", "jiā", "nhà", "zh", "炸", "zhá", "rán", "j không bật hơi, môi dẹt; zh uốn lưỡi. Người Việt hay đọc cả hai thành “ch”."],
  ["u", "路", "lù", "đường", "ü", "绿", "lǜ", "xanh lá", "ü: giữ môi tròn như u nhưng lưỡi ở vị trí i. Đừng đọc thành “lu”."],
  ["-n", "心", "xīn", "tim", "-ng", "星", "xīng", "sao", "-n: kết thúc đầu lưỡi chạm lợi trên. -ng: lưỡi lùi về sau, như “nh/ng” tiếng Việt."],
  ["an", "看", "kàn", "xem", "ang", "康", "kāng", "khỏe", "an như “an”; ang như “ang”, miệng mở rộng hơn."],
  ["en", "门", "mén", "cửa", "eng", "梦", "mèng", "giấc mơ", "en gần “ân”; eng gần “âng”."],
  ["b", "爸", "bà", "bố", "p", "怕", "pà", "sợ", "b không bật hơi (gần “p” tiếng Việt); p bật mạnh hơi ra."],
  ["d", "大", "dà", "to", "t", "他", "tā", "anh ấy", "d không bật hơi (gần “t”); t bật hơi (gần “th”)."],
  ["g", "哥", "gē", "anh trai", "k", "课", "kè", "tiết học", "g không bật hơi (gần “c”); k bật hơi (gần “kh” nhưng không rung họng)."],
  ["r", "热", "rè", "nóng", "l", "乐", "lè", "vui", "r: uốn lưỡi, không rung, gần “r” nhẹ; đừng đọc thành “z” hay “d”."],
  ["e", "喝", "hē", "uống", "ei", "黑", "hēi", "đen", "e là “ơ” không có đuôi; ei là “ây”."],
];

$("fin").innerHTML = FIN.map(
  ([g, xs]) =>
    `<h4 class="fing">${esc(g)}</h4><div class="ini">${xs
      .map((f) => `<button data-h="${f[1]}" title="${esc(f[2])}"><b>${esc(f[0])}</b><span class="hz">${f[1]} <small>${esc(f[2])}</small></span><small>${esc(f[3])}</small></button>`)
      .join("")}</div>`,
).join("");
$("fin").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) say(b.dataset.h, 0.7, "py");
};
$("pyr").innerHTML = PYR.map((r) => `<details class="pyr"><summary>${esc(r[0])}</summary><p>${esc(r[1])}</p></details>`).join("");
$("prs").innerHTML = PAIRS.map(
  (p, i) =>
    `<div class="pr"><div class="prb"><button data-h="${p[1]}"><b>${esc(p[0])}</b><span class="hz">${p[1]}</span><small>${esc(p[2])} · ${esc(p[3])}</small></button><span class="prvs">vs</span><button data-h="${p[5]}"><b>${esc(p[4])}</b><span class="hz">${p[5]}</span><small>${esc(p[6])} · ${esc(p[7])}</small></button></div><p>${esc(p[8])}</p></div>`,
).join("");
$("prs").onclick = (e) => {
  const b = e.target.closest("button[data-h]");
  if (b) say(b.dataset.h, 0.7, "py");
};

/* đố cặp âm: nghe một chữ, chọn pinyin đúng trong cặp */
let pq,
  pqOk = 0,
  pqN = 0,
  pqDone;
function pqNew() {
  clearTimeout(AT);
  const p = pick(PAIRS),
    k = Math.random() < 0.5 ? 0 : 1;
  pq = { p, k, h: p[1 + k * 4] };
  pqDone = false;
  $("pqFb").textContent = "";
  $("pqFb").className = "fb";
  $("pqOpts").innerHTML = [0, 1].map((j) => `<button class="opt" data-j="${j}">${esc(p[2 + j * 4])}</button>`).join("");
  say(pq.h, 0.75, "py");
}
$("pqPlay").innerHTML = IC.spk;
$("pqPlay").onclick = () => pq && say(pq.h, 0.75, "py");
$("pqNext").onclick = () => pqNew();
$("pqOpts").onclick = (e) => {
  const b = e.target.closest(".opt");
  if (!b || pqDone) return;
  pqDone = true;
  pqN++;
  const ok = +b.dataset.j === pq.k,
    p = pq.p;
  if (ok) {
    pqOk++;
    gain(3);
  }
  rnd("phat-am", ok);
  b.classList.add(ok ? "ok" : "no");
  $("pqOpts").children[pq.k].classList.add("ok");
  $("pqFb").className = "fb " + (ok ? "ok" : "no");
  $("pqFb").innerHTML = `${ok ? "Chính xác! " : "Chưa đúng. "}Đó là <b class="hz">${esc(pq.h)}</b> <b>${esc(p[2 + pq.k * 4])}</b> (${esc(p[3 + pq.k * 4])}). ${esc(p[8])}`;
  $("pqScore").textContent = pqOk + " / " + pqN;
  autoNext(() => $("pqNext").click(), ok);
};
$("pqStart").onclick = () => {
  $("pqStart").classList.add("hide");
  $("pqBox").classList.remove("hide");
  pqNew();
};
