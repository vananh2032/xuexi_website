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
const GR = {
  1: [
    {
      t: "Câu chữ 是 (là)",
      f: ["A", "是", "B"],
      d: "Dùng để nói A là B. Phủ định: thêm 不 trước 是.",
      ex: [
        ["我是学生。", "Wǒ shì xuésheng.", "Tôi là học sinh."],
        ["他不是老师。", "Tā bú shì lǎoshī.", "Anh ấy không phải giáo viên."],
      ],
      q: ["Câu nào đúng?", ["我不是医生。", "我是不医生。", "我医生不是。"], "不 đứng ngay trước 是."],
    },
    {
      t: "Câu hỏi với 吗",
      f: ["Câu trần thuật", "吗", "？"],
      d: "Thêm 吗 vào cuối câu là thành câu hỏi có/không, giữ nguyên trật tự từ.",
      ex: [
        ["你是中国人吗？", "Nǐ shì Zhōngguó rén ma?", "Bạn là người Trung Quốc à?"],
        ["你喜欢喝茶吗？", "Nǐ xǐhuan hē chá ma?", "Bạn có thích uống trà không?"],
      ],
      q: ['Biến "你忙" thành câu hỏi:', ["你忙吗？", "吗你忙？", "你吗忙？"], "吗 luôn đứng cuối câu."],
    },
    {
      t: "很 + tính từ",
      f: ["Chủ ngữ", "很", "Tính từ"],
      d: 'Tính từ làm vị ngữ trực tiếp, không dùng 是. 很 ở đây thường chỉ để câu tròn nghĩa, không hẳn là "rất".',
      ex: [
        ["我很高兴。", "Wǒ hěn gāoxìng.", "Tôi vui."],
        ["今天很热。", "Jīntiān hěn rè.", "Hôm nay nóng."],
      ],
      q: ["Câu nào đúng?", ["我很忙。", "我是忙。", "我忙是。"], "Tính từ không đi với 是."],
    },
    {
      t: "Sở hữu với 的",
      f: ["Người sở hữu", "的", "Danh từ"],
      d: "的 nối người sở hữu với vật. Với người thân, bạn thân có thể bỏ 的: 我妈妈.",
      ex: [
        ["这是我的书。", "Zhè shì wǒ de shū.", "Đây là sách của tôi."],
        ["她是我朋友。", "Tā shì wǒ péngyou.", "Cô ấy là bạn tôi."],
      ],
      q: [
        '"Điện thoại của bố" là:',
        ["爸爸的手机", "手机的爸爸", "的爸爸手机"],
        "Người sở hữu đứng trước 的, vật đứng sau.",
      ],
    },
    {
      t: "Phủ định 不 và 没",
      f: ["不", "hiện tại · tương lai · thói quen"],
      d: "不 phủ định ý muốn, thói quen, tương lai. 没 (没有) phủ định 有 và việc đã xảy ra.",
      ex: [
        ["我明天不去。", "Wǒ míngtiān bú qù.", "Mai tôi không đi."],
        ["我昨天没去。", "Wǒ zuótiān méi qù.", "Hôm qua tôi không đi."],
        ["我没有钱。", "Wǒ méiyǒu qián.", "Tôi không có tiền."],
      ],
      q: ["我昨天___去学校。", ["没", "不", "是"], "Việc trong quá khứ dùng 没."],
    },
    {
      t: "Từ để hỏi đứng tại chỗ",
      f: ["Câu", "什么 / 哪儿 / 谁", "ở đúng vị trí cần hỏi"],
      d: "Giống tiếng Việt: từ để hỏi đứng ngay chỗ của thông tin cần hỏi, và không thêm 吗.",
      ex: [
        ["你叫什么名字？", "Nǐ jiào shénme míngzi?", "Bạn tên là gì?"],
        ["你去哪儿？", "Nǐ qù nǎr?", "Bạn đi đâu?"],
      ],
      q: ['"Bạn đi đâu?"', ["你去哪儿？", "哪儿你去？", "你去哪儿吗？"], "Đã có 哪儿 thì không thêm 吗."],
    },
  ],
  2: [
    {
      t: "So sánh với 比",
      f: ["A", "比", "B", "Tính từ"],
      d: "A hơn B. Không dùng 很/非常 trước tính từ; muốn nói hơn nhiều thì thêm 多了 phía sau.",
      ex: [
        ["他比我高。", "Tā bǐ wǒ gāo.", "Anh ấy cao hơn tôi."],
        ["今天比昨天冷多了。", "Jīntiān bǐ zuótiān lěng duō le.", "Hôm nay lạnh hơn hôm qua nhiều."],
      ],
      q: ["Câu nào đúng?", ["他比我高一点儿。", "他比我很高。", "他高比我。"], "Sau 比 không dùng 很."],
    },
    {
      t: "了 hoàn thành",
      f: ["Chủ ngữ", "V", "了", "Tân ngữ"],
      d: "了 sau động từ cho biết hành động đã xong. Phủ định dùng 没 và bỏ 了.",
      ex: [
        ["我买了一本书。", "Wǒ mǎi le yì běn shū.", "Tôi đã mua một cuốn sách."],
        ["我没买。", "Wǒ méi mǎi.", "Tôi không mua."],
      ],
      q: [
        'Phủ định của "我吃了饭" là:',
        ["我没吃饭。", "我没吃了饭。", "我不吃了饭。"],
        "没 và 了 không đi cùng nhau.",
      ],
    },
    {
      t: "过 kinh nghiệm",
      f: ["Chủ ngữ", "V", "过", "Tân ngữ"],
      d: "Diễn tả đã từng làm gì. Phủ định: 没 + V + 过.",
      ex: [
        ["我去过北京。", "Wǒ qù guo Běijīng.", "Tôi từng đến Bắc Kinh."],
        ["我没吃过这个菜。", "Wǒ méi chī guo zhège cài.", "Tôi chưa từng ăn món này."],
      ],
      q: [
        '"Tôi chưa từng học tiếng Anh":',
        ["我没学过英语。", "我不学过英语。", "我学没过英语。"],
        "没 + V + 过.",
      ],
    },
    {
      t: "Đang làm: 正在…呢",
      f: ["Chủ ngữ", "正在", "V", "呢"],
      d: "Hành động đang diễn ra; có thể dùng 在 hoặc chỉ thêm 呢 cuối câu.",
      ex: [
        ["我正在看书呢。", "Wǒ zhèngzài kàn shū ne.", "Tôi đang đọc sách."],
        ["他在打电话。", "Tā zài dǎ diànhuà.", "Anh ấy đang gọi điện."],
      ],
      q: [
        "Câu nào đúng?",
        ["妈妈正在做饭呢。", "妈妈做饭正在呢。", "正在妈妈做饭。"],
        "正在 đứng trước động từ.",
      ],
    },
    {
      t: "因为…所以…",
      f: ["因为", "nguyên nhân", "所以", "kết quả"],
      d: "Vì… nên… Có thể lược một trong hai liên từ.",
      ex: [["因为下雨，所以我没去。", "Yīnwèi xià yǔ, suǒyǐ wǒ méi qù.", "Vì trời mưa nên tôi không đi."]],
      q: ["因为他病了，___他没来上课。", ["所以", "但是", "如果"], "Kết quả đi với 所以."],
    },
    {
      t: "Bổ ngữ trạng thái 得",
      f: ["Chủ ngữ", "V", "得", "Tính từ"],
      d: "Đánh giá hành động làm ra sao. Có tân ngữ thì lặp động từ: 她说汉语说得很好.",
      ex: [
        ["他跑得很快。", "Tā pǎo de hěn kuài.", "Anh ấy chạy rất nhanh."],
        ["她汉语说得很好。", "Tā Hànyǔ shuō de hěn hǎo.", "Cô ấy nói tiếng Hán rất giỏi."],
      ],
      q: [
        "Câu nào đúng?",
        ["他写得很好。", "他写的很好。", "他很好写得。"],
        "Nối động từ với bổ ngữ bằng 得.",
      ],
    },
  ],
  3: [
    {
      t: "Câu chữ 把",
      f: ["Chủ ngữ", "把", "Tân ngữ", "V", "kết quả"],
      d: "Đưa tân ngữ lên trước để nhấn mạnh việc xử lý nó. Động từ không đứng trơ trọi mà phải có kết quả, 了, hướng…",
      ex: [
        ["我把作业做完了。", "Wǒ bǎ zuòyè zuò wán le.", "Tôi làm xong bài tập rồi."],
        ["请把门关上。", "Qǐng bǎ mén guān shang.", "Làm ơn đóng cửa lại."],
      ],
      q: [
        "Câu nào đúng?",
        ["他把手机放在桌子上了。", "他把手机放。", "他放把手机桌子上。"],
        "Sau 把 + tân ngữ là động từ kèm thành phần khác.",
      ],
    },
    {
      t: "Câu bị động 被",
      f: ["Đối tượng", "被", "người làm", "V", "kết quả"],
      d: "Đối tượng chịu tác động đứng đầu câu; hay dùng cho việc không như ý.",
      ex: [
        [
          "我的手机被弟弟拿走了。",
          "Wǒ de shǒujī bèi dìdi ná zǒu le.",
          "Điện thoại của tôi bị em trai lấy mất.",
        ],
      ],
      q: [
        '"Cái cốc bị anh ấy làm vỡ":',
        ["杯子被他打破了。", "他被杯子打破了。", "杯子打破被他了。"],
        "Vật chịu tác động đứng trước 被.",
      ],
    },
    {
      t: "Bổ ngữ kết quả",
      f: ["V", "完 / 好 / 懂 / 到 / 错"],
      d: "Gắn ngay sau động từ để nói kết quả: xong, tốt, hiểu, được, sai.",
      ex: [
        ["我听懂了。", "Wǒ tīng dǒng le.", "Tôi nghe hiểu rồi."],
        ["我找到手机了。", "Wǒ zhǎo dào shǒujī le.", "Tôi tìm thấy điện thoại rồi."],
      ],
      q: [
        '"Tôi viết sai rồi":',
        ["我写错了。", "我错写了。", "我写了错。"],
        "Kết quả đứng ngay sau động từ.",
      ],
    },
    {
      t: "越来越 + tính từ",
      f: ["Chủ ngữ", "越来越", "Tính từ"],
      d: "Ngày càng… Không thêm 很 trước tính từ.",
      ex: [["天气越来越冷了。", "Tiānqì yuèláiyuè lěng le.", "Thời tiết ngày càng lạnh."]],
      q: [
        "Câu nào đúng?",
        ["他的汉语越来越好了。", "他的汉语越来越很好。", "越来越他的汉语好。"],
        "Không dùng 很 sau 越来越.",
      ],
    },
    {
      t: "除了…以外，还/都…",
      f: ["除了", "A", "以外", "还 / 都"],
      d: "还: ngoài A còn thêm (tính cả A). 都: ngoài A thì tất cả đều (loại A ra).",
      ex: [
        [
          "除了汉语以外，他还会说英语。",
          "Chúle Hànyǔ yǐwài, tā hái huì shuō Yīngyǔ.",
          "Ngoài tiếng Hán, anh ấy còn biết tiếng Anh.",
        ],
        [
          "除了小王，大家都来了。",
          "Chúle Xiǎo Wáng, dàjiā dōu lái le.",
          "Trừ Tiểu Vương, mọi người đều đến.",
        ],
      ],
      q: ["除了咖啡，我___喜欢喝茶。(thích cả hai)", ["还", "都", "也不"], "Tính thêm vào thì dùng 还."],
    },
    {
      t: "如果…就…",
      f: ["如果", "điều kiện", "就", "kết quả"],
      d: "Nếu… thì… 就 đứng sau chủ ngữ của vế sau.",
      ex: [
        [
          "如果明天下雨，我们就不去了。",
          "Rúguǒ míngtiān xià yǔ, wǒmen jiù bú qù le.",
          "Nếu mai mưa thì chúng ta không đi nữa.",
        ],
      ],
      q: ["如果你有时间，我们___一起去吧。", ["就", "才", "但"], "如果 đi với 就."],
    },
  ],
  4: [
    {
      t: "只要…就…",
      f: ["只要", "điều kiện đủ", "就", "kết quả"],
      d: "Chỉ cần có điều kiện này là sẽ có kết quả.",
      ex: [
        ["只要努力，就能成功。", "Zhǐyào nǔlì, jiù néng chénggōng.", "Chỉ cần cố gắng là sẽ thành công."],
      ],
      q: ["只要你坚持，___一定能学好。", ["就", "才", "却"], "只要 đi với 就."],
    },
    {
      t: "只有…才…",
      f: ["只有", "điều kiện bắt buộc", "才", "kết quả"],
      d: "Chỉ có… mới… Phân biệt: 只要…就 là đủ, 只有…才 là bắt buộc.",
      ex: [
        [
          "只有多练习，才能说得流利。",
          "Zhǐyǒu duō liànxí, cái néng shuō de liúlì.",
          "Chỉ có luyện nhiều mới nói lưu loát được.",
        ],
      ],
      q: ["只有每天复习，___能记住这些词。", ["才", "就", "都"], "只有 đi với 才."],
    },
    {
      t: "不管…都…",
      f: ["不管", "từ nghi vấn", "都", "kết quả"],
      d: "Bất kể thế nào kết quả vẫn không đổi. Sau 不管 phải có từ nghi vấn hoặc lựa chọn.",
      ex: [
        [
          "不管天气怎么样，他都去跑步。",
          "Bùguǎn tiānqì zěnmeyàng, tā dōu qù pǎobù.",
          "Dù thời tiết thế nào anh ấy cũng đi chạy.",
        ],
      ],
      q: [
        "Câu nào đúng?",
        ["不管多忙，他都坚持锻炼。", "不管很忙，他都坚持锻炼。", "不管多忙，他就坚持锻炼。"],
        "不管 + từ nghi vấn (多忙), đi với 都.",
      ],
    },
    {
      t: "不但…而且…",
      f: ["不但", "A", "而且", "B"],
      d: "Không những A mà còn B; B thường tiến thêm một bậc.",
      ex: [
        [
          "她不但聪明，而且很努力。",
          "Tā búdàn cōngming, érqiě hěn nǔlì.",
          "Cô ấy không những thông minh mà còn rất chăm.",
        ],
      ],
      q: ["这家饭店不但便宜，___很好吃。", ["而且", "但是", "所以"], "不但 đi với 而且."],
    },
    {
      t: "连…都/也…",
      f: ["连", "X", "都 / 也", "V"],
      d: "Nhấn mạnh trường hợp cực đoan: ngay cả X cũng…",
      ex: [
        [
          "他连饭都没吃就去上班了。",
          "Tā lián fàn dōu méi chī jiù qù shàngbān le.",
          "Anh ấy cơm cũng chưa ăn đã đi làm.",
        ],
      ],
      q: ["这个字太简单了，连孩子___会写。", ["都", "就", "才"], "连 đi với 都/也."],
    },
    {
      t: "既然…就…",
      f: ["既然", "sự thật đã biết", "就", "quyết định"],
      d: "Đã… thì… Vế đầu là điều đã chắc chắn, vế sau là quyết định dựa vào đó.",
      ex: [
        [
          "既然你累了，就早点儿休息吧。",
          "Jìrán nǐ lèi le, jiù zǎo diǎnr xiūxi ba.",
          "Đã mệt rồi thì nghỉ sớm đi.",
        ],
      ],
      q: ["既然决定了，___别再想了。", ["就", "才", "而且"], "既然 đi với 就."],
    },
  ],
};
if (HD.GRX) for (const l in HD.GRX) GR[l].push(...HD.GRX[l]);
/* chuẩn HSK 3.0: dùng 339 điểm ngữ pháp của đề cương 2025 (nguphap3.js) */
if (STD === "3" && window.HSK3 && HSK3.G) for (const l of [1, 2, 3, 4]) GR[l] = HSK3.G[l];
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
