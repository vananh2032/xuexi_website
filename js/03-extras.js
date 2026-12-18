/* Pinyin trên chữ, vòng luyện, dữ liệu bổ sung (ngữ pháp, bộ thủ, mẹo nhớ, Hán Việt...).
   Các tệp trong js/ dùng chung tên biến với nhau và phải nạp đúng thứ tự số trong index.html. */

/* ================= pinyin trên chữ + vòng luyện ================= */
const PYI = [
    "zh",
    "ch",
    "sh",
    "b",
    "p",
    "m",
    "f",
    "d",
    "t",
    "n",
    "l",
    "g",
    "k",
    "h",
    "j",
    "q",
    "x",
    "r",
    "z",
    "c",
    "s",
    "y",
    "w",
  ],
  PYF = [
    "iang",
    "iong",
    "uang",
    "ueng",
    "iao",
    "ian",
    "uai",
    "uan",
    "üan",
    "ang",
    "eng",
    "ing",
    "ong",
    "ai",
    "ei",
    "ao",
    "ou",
    "an",
    "en",
    "in",
    "un",
    "ün",
    "ia",
    "ie",
    "ua",
    "uo",
    "ue",
    "üe",
    "ui",
    "iu",
    "er",
    "a",
    "o",
    "e",
    "i",
    "u",
    "ü",
  ];
function pySyl(tok) {
  const g = [];
  for (const c of tok.normalize("NFD")) {
    if (/[̀-ͯ]/.test(c) && g.length) g[g.length - 1] += c;
    else g.push(c);
  }
  const b = g
      .map((x) => x[0].toLowerCase())
      .join("")
      .replace(/v/g, "ü"),
    V = /[aeiouü]/;
  const go = (i) => {
    if (i >= b.length) return [];
    const ins = PYI.filter((x) => b.startsWith(x, i));
    ins.push("");
    for (const ini of ins) {
      const j = i + ini.length;
      for (const f of PYF) {
        if (!b.startsWith(f, j)) continue;
        const e = j + f.length;
        if (/[ngr]$/.test(f) && f !== "er" && V.test(b[e] || "")) continue;
        const r = go(e);
        if (r) return [[i, e], ...r];
      }
    }
    if (b[i] === "r" && i > 0) {
      const r = go(i + 1);
      if (r) return [[i, i + 1], ...r];
    }
    return null;
  };
  const r = go(0);
  return r ? r.map(([a, e]) => g.slice(a, e).join("").normalize("NFC").toLowerCase()) : null;
}
function pyQueue(z, p) {
  const hz = [...z].filter((c) => /[一-鿿]/.test(c));
  let sy = [];
  for (const t of p.split(/[^A-Za-zÀ-ɏ̀-ͯüÜ]+/).filter(Boolean)) {
    const r = pySyl(t);
    if (!r) return null;
    sy = sy.concat(r);
  }
  return hz.length === sy.length ? sy : null;
}
const rubyCh = (c, q) =>
  /[一-鿿]/.test(c) && q && q.length ? `<ruby>${esc(c)}<rt>${esc(q.shift())}</rt></ruby>` : esc(c);
let AT = 0;
const autoNext = (fn, ok) => {
  clearTimeout(AT);
  AT = setTimeout(fn, ok ? 1300 : 2600);
};
const RND = {},
  RN = 10;
function rndBox(k) {
  let el = document.querySelector(`.round[data-k="${k}"]`);
  if (!el) {
    const vh = document.querySelector("#v-" + k + " .vh");
    if (!vh) return null;
    el = document.createElement("div");
    el.className = "round";
    el.dataset.k = k;
    vh.after(el);
  }
  return el;
}
function rndDraw(k) {
  const r = RND[k] || (RND[k] = { a: [], st: 0, best: 0 }),
    el = rndBox(k);
  if (!el) return;
  el.classList.remove("done");
  el.innerHTML = `<b>Vòng luyện</b><div class="pips">${Array.from({ length: RN }, (_, i) => `<i class="${r.a[i] == null ? "" : r.a[i] ? "y" : "n"}"></i>`).join("")}</div><span class="rs">${r.a.length}/${RN}${r.st >= 3 ? ` · <em>đúng liên tiếp ×${r.st}</em>` : ""}</span>`;
}
function rnd(k, ok) {
  const r = RND[k] || (RND[k] = { a: [], st: 0, best: 0 });
  r.a.push(!!ok);
  r.st = ok ? r.st + 1 : 0;
  r.best = Math.max(r.best, r.st);
  rndDraw(k);
  if (r.st === 5 || r.st === 10)
    toast(
      r.st === 10
        ? "10 câu liền đúng, quá đỉnh!"
        : pick(["Đang cháy! 5 câu liền đúng", "Phong độ quá! Giữ nhịp nhé", "Không ai cản nổi bạn!"]),
    );
  if (r.a.length >= RN) {
    const c = r.a.filter(Boolean).length,
      el = rndBox(k);
    gain(c);
    beep("win");
    el.innerHTML = `<b>${c === RN ? "Hoàn hảo!" : c >= 7 ? "Xong vòng, rất tốt!" : "Xong vòng!"}</b><span class="rs">Đúng ${c}/${RN} · chuỗi dài nhất ${r.best} · thưởng +${c} XP</span><button class="btn" data-rnew="${k}">Vòng mới</button>`;
    el.classList.add("done");
    RND[k] = { a: [], st: 0, best: 0 };
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-rnew]");
  if (b) {
    const el = b.closest(".round");
    el.classList.remove("done");
    rndDraw(b.dataset.rnew);
  }
});
["phat-am", "tu-vung", "nghe", "noi", "doc", "viet"].forEach(rndDraw);

/* ================= extras: data ================= */
const GR = window.HSK3.G;
const DLG = HD.DLG;
const RAD = [
  ["亻", "Nhân đứng", "người", "你他们休住"],
  ["口", "Khẩu", "miệng, ăn nói", "吃喝叫唱吗"],
  ["氵", "Thủy (ba chấm)", "nước", "洗游河汉清"],
  ["扌", "Thủ (tay)", "việc làm bằng tay", "打找把拿推"],
  ["木", "Mộc", "cây, gỗ", "树林李机校"],
  ["女", "Nữ", "phụ nữ", "妈姐好她安"],
  ["讠", "Ngôn", "lời nói", "说话语请谢"],
  ["日", "Nhật", "mặt trời, thời gian", "明早时晴昨"],
  ["月", "Nguyệt / Nhục", "trăng; thịt, cơ thể", "朋期脸脚服"],
  ["忄", "Tâm đứng", "tình cảm, tâm trạng", "忙快慢情怕"],
  ["心", "Tâm", "tim, suy nghĩ", "想思忘意您"],
  ["艹", "Thảo", "cỏ cây", "草菜茶花药"],
  ["宀", "Miên", "mái nhà", "家字安室定"],
  ["辶", "Sước", "đi lại", "这还近远送"],
  ["钅", "Kim", "kim loại", "钱铁银错钟"],
  ["纟", "Mịch", "tơ sợi", "红给经绿练"],
  ["土", "Thổ", "đất", "地在场城坐"],
  ["灬", "Hỏa (bốn chấm)", "lửa", "点热照然熊"],
  ["火", "Hỏa", "lửa", "炒烧灯烦炸"],
  ["目", "Mục", "mắt", "眼睛看睡相"],
  ["门", "Môn", "cửa", "问间们闻闹"],
  ["饣", "Thực", "ăn uống", "饭饿饱馆饺"],
  ["⻊", "Túc", "chân, đi lại", "跑跳路踢跟"],
  ["贝", "Bối", "vỏ sò, tiền của", "贵货购费贴"],
  ["疒", "Nạch", "bệnh tật", "病疼瘦痛疗"],
  ["雨", "Vũ", "mưa, thời tiết", "雪零雷需露"],
  ["王", "Ngọc", "ngọc, quý", "玩现球理班"],
  ["力", "Lực", "sức lực", "动助男加办"],
  ["刂", "Đao đứng", "dao, cắt", "到别刻刚利"],
  ["犭", "Khuyển", "loài thú", "狗猫猪狮独"],
  ["衤", "Y", "quần áo", "衬衫裤被袜"],
  ["⺮", "Trúc", "tre, đồ tre", "笔答第等筷"],
  ["囗", "Vi", "vây quanh", "国回图园四"],
  ["广", "Nghiễm", "nhà rộng", "店床座庆应"],
  ["禾", "Hòa", "lúa, cây trồng", "和秋种租科"],
  ["车", "Xa", "xe cộ", "辆轻较软转"],
];
const FAM = [
  ["请", "讠", "qǐng", "mời, xin · lời nói"],
  ["情", "忄", "qíng", "tình cảm · tấm lòng"],
  ["清", "氵", "qīng", "trong, sạch · nước"],
  ["晴", "日", "qíng", "trời nắng · mặt trời"],
  ["睛", "目", "jīng", "tròng mắt · con mắt"],
];
const HV = [
  ["学生", "học sinh"],
  ["注意", "chú ý"],
  ["经验", "kinh nghiệm"],
  ["历史", "lịch sử"],
  ["世界", "thế giới"],
  ["同意", "đồng ý"],
  ["成功", "thành công"],
  ["关心", "quan tâm"],
  ["问题", "vấn đề"],
  ["准备", "chuẩn bị"],
  ["理想", "lý tưởng"],
  ["责任", "trách nhiệm"],
  ["影响", "ảnh hưởng"],
  ["决定", "quyết định"],
  ["健康", "kiện khang · khỏe mạnh"],
  ["环境", "hoàn cảnh · môi trường"],
];
const TIPS = [
  [
    "部",
    "Học bộ thủ trước",
    "Khoảng 50 bộ thủ phổ biến xuất hiện trong phần lớn chữ HSK. Biết bộ là đoán được nhóm nghĩa: có <strong>氵</strong> thường liên quan đến nước, có <strong>口</strong> liên quan đến miệng.",
  ],
  [
    "形",
    "Chữ hình thanh: nửa nghĩa, nửa âm",
    '<strong>妈 吗 骂 码</strong> đều có 马 (mǎ) nên đều đọc "ma". Thấy phần chỉ âm quen, hãy đoán cách đọc trước rồi mới tra.',
  ],
  [
    "故",
    "Chiết tự thành câu chuyện",
    "Tách chữ thành bộ phận rồi bịa một câu chuyện có hình ảnh: <strong>休</strong> = người tựa gốc cây → nghỉ ngơi. Chuyện càng lạ càng nhớ lâu.",
  ],
  [
    "越",
    "Đọc thử âm Hán Việt",
    "Mỗi chữ Hán có một âm Hán Việt: <strong>学生</strong> = học sinh, <strong>问题</strong> = vấn đề. Đây là lợi thế lớn mà người học nước khác không có.",
  ],
  [
    "复",
    "Ôn ngắt quãng 1–2–4–8–16",
    "Ôn lại đúng lúc sắp quên: sau 1, 2, 4, 8, 16 ngày. Thẻ từ vựng trong trang đã tự xếp lịch theo cách này.",
  ],
  [
    "句",
    "Học từ trong câu",
    "Đừng học từ rời. Mỗi từ mới hãy gắn với một câu ngắn có nghĩa với bạn: <strong>我喜欢喝咖啡</strong> nhớ lâu hơn chỉ chữ 咖啡.",
  ],
  [
    "影",
    "Shadowing: nói đuổi",
    "Nghe một câu, nói theo trễ nửa giây, bắt chước cả ngữ điệu. 10 phút mỗi ngày cải thiện thanh điệu rất rõ.",
  ],
  [
    "写",
    "Viết tay 5 chữ mỗi ngày",
    "Viết mỗi chữ 5 lần: 3 lần nhìn mẫu, 2 lần che mẫu. Nói to âm đọc khi viết để nối hình, âm và nghĩa.",
  ],
  [
    "声",
    "Nhớ quy tắc biến điệu",
    "Hai thanh 3 liền nhau thì thanh đầu đọc thành thanh 2: <strong>你好</strong> → ní hǎo. <strong>不</strong> trước thanh 4 đọc bú: 不是 bú shì. <strong>一</strong> trước thanh 4 đọc yí, trước thanh khác đọc yì.",
  ],
  [
    "日",
    "Ít mà đều",
    "20 phút mỗi ngày hiệu quả hơn 3 tiếng dồn vào cuối tuần. Giữ chuỗi ngày học, hoàn thành mục tiêu 50 XP là đủ.",
  ],
];
const STO = [
  ["女", "子", "好", "Người mẹ (女) bế đứa con (子): thế là tốt, là hay."],
  ["亻", "木", "休", "Người (亻) tựa lưng vào gốc cây (木): nghỉ ngơi."],
  ["日", "月", "明", "Mặt trời (日) và mặt trăng (月) cùng chiếu: sáng."],
  ["田", "力", "男", "Người dùng sức (力) trên ruộng (田): đàn ông."],
  ["宀", "女", "安", "Người phụ nữ (女) ở dưới mái nhà (宀): bình an."],
  ["手", "目", "看", "Đưa tay (手) lên che trên mắt (目) để nhìn xa: xem."],
  ["亻", "言", "信", "Lời nói (言) của con người (亻) phải giữ: tin tưởng."],
  ["人", "人", "从", "Người này đi theo sau người kia: theo, từ."],
  ["小", "大", "尖", "Trên nhỏ, dưới to: nhọn."],
  ["亡", "心", "忘", "Trái tim (心) đã mất (亡) đi điều gì đó: quên."],
  ["鱼", "羊", "鲜", "Cá (鱼) và thịt dê (羊) ngon nhất khi còn: tươi."],
  ["宀", "豕", "家", "Dưới mái nhà (宀) có nuôi con lợn (豕): ngôi nhà."],
];
const COMP = [
  ["好", "女", "子", "hǎo", "tốt"],
  ["休", "亻", "木", "xiū", "nghỉ"],
  ["明", "日", "月", "míng", "sáng"],
  ["男", "田", "力", "nán", "nam"],
  ["安", "宀", "女", "ān", "yên"],
  ["信", "亻", "言", "xìn", "tin"],
  ["从", "人", "人", "cóng", "theo"],
  ["林", "木", "木", "lín", "rừng"],
  ["尖", "小", "大", "jiān", "nhọn"],
  ["忘", "亡", "心", "wàng", "quên"],
  ["鲜", "鱼", "羊", "xiān", "tươi"],
  ["妈", "女", "马", "mā", "mẹ"],
  ["吗", "口", "马", "ma", "trợ từ hỏi"],
  ["们", "亻", "门", "men", "số nhiều"],
  ["问", "门", "口", "wèn", "hỏi"],
  ["红", "纟", "工", "hóng", "đỏ"],
  ["江", "氵", "工", "jiāng", "sông"],
  ["时", "日", "寸", "shí", "thời gian"],
  ["李", "木", "子", "lǐ", "quả mận, họ Lý"],
  ["字", "宀", "子", "zì", "chữ"],
  ["想", "相", "心", "xiǎng", "nghĩ, nhớ"],
  ["他", "亻", "也", "tā", "anh ấy"],
  ["地", "土", "也", "dì", "đất"],
  ["跑", "⻊", "包", "pǎo", "chạy"],
  ["饭", "饣", "反", "fàn", "cơm"],
  ["请", "讠", "青", "qǐng", "mời"],
  ["情", "忄", "青", "qíng", "tình"],
  ["清", "氵", "青", "qīng", "trong"],
  ["晴", "日", "青", "qíng", "nắng"],
  ["睛", "目", "青", "jīng", "tròng mắt"],
  ["草", "艹", "早", "cǎo", "cỏ"],
  ["花", "艹", "化", "huā", "hoa"],
  ["思", "田", "心", "sī", "suy nghĩ"],
  ["姐", "女", "且", "jiě", "chị"],
  ["吃", "口", "乞", "chī", "ăn"],
  ["河", "氵", "可", "hé", "sông"],
  ["唱", "口", "昌", "chàng", "hát"],
  ["早", "日", "十", "zǎo", "sớm"],
];
