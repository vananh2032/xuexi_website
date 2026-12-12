/* Điểm ngữ pháp bổ sung (HSK 1–4). Cùng định dạng với GRX trong data.js:
   t: tên, f: công thức, d: giải thích, ex: [câu, pinyin, nghĩa], q: [câu hỏi, [đáp án đúng, sai, sai], giải thích].
   Đáp án đúng luôn đứng đầu; trang tự xáo thứ tự khi hiển thị. */
(function (H) {
  const X = {
 "1": [
  {
   "t": "Nối danh từ với 和",
   "f": [
    "A",
    "和",
    "B"
   ],
   "d": "和 nghĩa là “và”, nhưng chỉ nối danh từ hoặc đại từ. Không dùng 和 để nối hai câu hay hai động từ như chữ “và” trong tiếng Việt.",
   "ex": [
    [
     "我和妈妈去商店。",
     "Wǒ hé māma qù shāngdiàn.",
     "Tôi và mẹ đi cửa hàng."
    ],
    [
     "我有一个哥哥和一个妹妹。",
     "Wǒ yǒu yí gè gēge hé yí gè mèimei.",
     "Tôi có một anh trai và một em gái."
    ]
   ],
   "q": [
    "“Bố và mẹ đều là giáo viên”:",
    [
     "爸爸和妈妈都是老师。",
     "爸爸都和妈妈是老师。",
     "和爸爸妈妈都是老师。"
    ],
    "和 nối hai danh từ; 都 đứng ngay trước động từ."
   ]
  },
  {
   "t": "Phó từ 也 và 都",
   "f": [
    "Chủ ngữ",
    "也 / 都",
    "Động từ"
   ],
   "d": "也 (cũng) và 都 (đều) là phó từ: luôn đứng sau chủ ngữ, trước động từ, không đứng đầu câu. Khi có cả hai thì nói 也都.",
   "ex": [
    [
     "我也是学生。",
     "Wǒ yě shì xuésheng.",
     "Tôi cũng là học sinh."
    ],
    [
     "我们都喜欢喝茶。",
     "Wǒmen dōu xǐhuan hēchá.",
     "Chúng tôi đều thích uống trà."
    ]
   ],
   "q": [
    "“Chúng tôi cũng đều là học sinh”:",
    [
     "我们也都是学生。",
     "我们都也是学生。",
     "也我们都是学生。"
    ],
    "Thứ tự cố định là 也都, đặt trước động từ."
   ]
  },
  {
   "t": "Động từ năng nguyện 会 / 能 / 想",
   "f": [
    "Chủ ngữ",
    "会 / 能 / 想",
    "Động từ"
   ],
   "d": "会: biết làm (do học mà có). 能: có thể (đủ khả năng hoặc điều kiện). 想: muốn. Đặt ngay trước động từ chính; phủ định thêm 不 phía trước: 不会, 不能, 不想.",
   "ex": [
    [
     "我会说汉语。",
     "Wǒ huì shuō Hànyǔ.",
     "Tôi biết nói tiếng Hán."
    ],
    [
     "你明天能来吗？",
     "Nǐ míngtiān néng lái ma?",
     "Mai bạn đến được không?"
    ],
    [
     "我想去中国。",
     "Wǒ xiǎng qù Zhōngguó.",
     "Tôi muốn đi Trung Quốc."
    ]
   ],
   "q": [
    "“Tôi biết nói tiếng Hán”:",
    [
     "我会说汉语。",
     "我说会汉语。",
     "我会汉语说。"
    ],
    "会 đứng trước động từ 说."
   ]
  },
  {
   "t": "有: có, sở hữu và tồn tại",
   "f": [
    "Nơi chốn / Người",
    "有",
    "Người / Vật"
   ],
   "d": "有 nghĩa là “có”. Nói “ở đâu có cái gì” thì nơi chốn đứng đầu câu. Phủ định của 有 luôn là 没有, không bao giờ nói 不有.",
   "ex": [
    [
     "我有两个朋友。",
     "Wǒ yǒu liǎng gè péngyou.",
     "Tôi có hai người bạn."
    ],
    [
     "桌子上有一本书。",
     "Zhuōzi shàng yǒu yì běn shū.",
     "Trên bàn có một quyển sách."
    ]
   ],
   "q": [
    "“Tôi không có tiền”:",
    [
     "我没有钱。",
     "我不有钱。",
     "我有不钱。"
    ],
    "Phủ định của 有 là 没有."
   ]
  },
  {
   "t": "太…了: quá…",
   "f": [
    "太",
    "Tính từ",
    "了"
   ],
   "d": "Dùng để cảm thán “quá”, thường có 了 ở cuối câu. 不太 + tính từ thì nghĩa là “không… lắm” (không cần 了).",
   "ex": [
    [
     "太好了！",
     "Tài hǎo le!",
     "Tốt quá!"
    ],
    [
     "今天太热了。",
     "Jīntiān tài rè le.",
     "Hôm nay nóng quá."
    ],
    [
     "这个不太大。",
     "Zhège bú tài dà.",
     "Cái này không to lắm."
    ]
   ],
   "q": [
    "“Cái cốc này to quá”:",
    [
     "这个杯子太大了。",
     "这个杯子大太了。",
     "这个杯子太了大。"
    ],
    "太 + tính từ + 了."
   ]
  },
  {
   "t": "Hỏi số lượng: 几 và 多少",
   "f": [
    "几 / 多少",
    "(Lượng từ)",
    "Danh từ"
   ],
   "d": "几 hỏi số nhỏ (thường dưới 10) và phải có lượng từ đi kèm. 多少 hỏi số bất kỳ, có thể bỏ lượng từ. Hỏi giá tiền dùng 多少钱.",
   "ex": [
    [
     "你家有几口人？",
     "Nǐ jiā yǒu jǐ kǒu rén?",
     "Nhà bạn có mấy người?"
    ],
    [
     "你们学校有多少学生？",
     "Nǐmen xuéxiào yǒu duōshao xuésheng?",
     "Trường các bạn có bao nhiêu học sinh?"
    ]
   ],
   "q": [
    "“Bạn có mấy quyển sách?”:",
    [
     "你有几本书？",
     "你有几书？",
     "你几有本书？"
    ],
    "几 luôn cần lượng từ: 几本书."
   ]
  },
  {
   "t": "在 + nơi chốn đứng trước động từ",
   "f": [
    "Chủ ngữ",
    "在 + nơi chốn",
    "Động từ"
   ],
   "d": "Tiếng Việt nói “làm việc ở bệnh viện”, còn tiếng Trung đặt nơi chốn lên trước: 在医院工作. Đây là lỗi người Việt hay mắc nhất.",
   "ex": [
    [
     "我在医院工作。",
     "Wǒ zài yīyuàn gōngzuò.",
     "Tôi làm việc ở bệnh viện."
    ],
    [
     "他在家看电视。",
     "Tā zài jiā kàn diànshì.",
     "Anh ấy xem tivi ở nhà."
    ]
   ],
   "q": [
    "“Tôi học tiếng Hán ở trường”:",
    [
     "我在学校学习汉语。",
     "我学习汉语在学校。",
     "我学习在学校汉语。"
    ],
    "在 + nơi chốn đứng trước động từ."
   ]
  },
  {
   "t": "Câu liên động: 去/来 + nơi + làm gì",
   "f": [
    "Chủ ngữ",
    "去 / 来 + nơi chốn",
    "Động từ (mục đích)"
   ],
   "d": "Hai động từ nối liền nhau, động từ sau là mục đích của động từ trước. Thứ tự giống hành động diễn ra: đi đến đâu trước, làm gì sau.",
   "ex": [
    [
     "我去商店买东西。",
     "Wǒ qù shāngdiàn mǎi dōngxi.",
     "Tôi đi cửa hàng mua đồ."
    ],
    [
     "他来中国学习汉语。",
     "Tā lái Zhōngguó xuéxí Hànyǔ.",
     "Anh ấy đến Trung Quốc học tiếng Hán."
    ]
   ],
   "q": [
    "“Tôi đi nhà hàng ăn cơm”:",
    [
     "我去饭店吃饭。",
     "我吃饭去饭店。",
     "我去吃饭饭店。"
    ],
    "去 + nơi chốn trước, việc cần làm sau."
   ]
  }
 ],
 "2": [
  {
   "t": "Phó từ 就: sớm, ngay",
   "f": [
    "Thời gian / Việc A",
    "就",
    "Động từ"
   ],
   "d": "就 nhấn mạnh việc xảy ra sớm, nhanh hoặc ngay sau một việc khác. Câu có 就 thường kết thúc bằng 了 nếu việc đã xảy ra.",
   "ex": [
    [
     "我六点就起床了。",
     "Wǒ liù diǎn jiù qǐchuáng le.",
     "Sáu giờ tôi đã dậy rồi."
    ],
    [
     "吃完饭我就去。",
     "Chī wán fàn wǒ jiù qù.",
     "Ăn cơm xong tôi đi ngay."
    ]
   ],
   "q": [
    "“Bảy giờ anh ấy đã đến rồi”:",
    [
     "他七点就来了。",
     "他就七点来了。",
     "就他七点来了。"
    ],
    "就 đứng sau từ chỉ thời gian, trước động từ."
   ]
  },
  {
   "t": "Phó từ 还: vẫn, còn",
   "f": [
    "Chủ ngữ",
    "还",
    "Động từ / Tính từ"
   ],
   "d": "还 có hai nghĩa hay gặp: “vẫn còn” (việc chưa thay đổi) và “còn… nữa” (thêm vào). Là phó từ nên đứng trước động từ.",
   "ex": [
    [
     "他还在睡觉。",
     "Tā hái zài shuìjiào.",
     "Anh ấy vẫn đang ngủ."
    ],
    [
     "我还想喝一杯。",
     "Wǒ hái xiǎng hē yì bēi.",
     "Tôi còn muốn uống một cốc nữa."
    ]
   ],
   "q": [
    "“Bạn còn muốn mua gì nữa không?”:",
    [
     "你还想买什么？",
     "你想还买什么？",
     "还你想买什么？"
    ],
    "还 đứng trước động từ năng nguyện 想."
   ]
  },
  {
   "t": "Trợ từ 吧: nhé, chắc là",
   "f": [
    "Câu",
    "吧"
   ],
   "d": "Đặt cuối câu: rủ rê, đề nghị (“nhé”, “đi”), hoặc đoán và muốn người nghe xác nhận (“chắc là… nhỉ?”).",
   "ex": [
    [
     "我们走吧。",
     "Wǒmen zǒu ba.",
     "Chúng ta đi thôi."
    ],
    [
     "你是越南人吧？",
     "Nǐ shì Yuènán rén ba?",
     "Bạn là người Việt Nam phải không?"
    ]
   ],
   "q": [
    "“Chúng ta đi ăn cơm nhé”:",
    [
     "我们去吃饭吧。",
     "我们吧去吃饭。",
     "吧我们去吃饭。"
    ],
    "吧 luôn ở cuối câu."
   ]
  },
  {
   "t": "Câu cấm đoán: 别 / 不要",
   "f": [
    "别 / 不要",
    "Động từ"
   ],
   "d": "Dùng để khuyên hoặc bảo ai đừng làm gì. 别 thân mật, ngắn gọn hơn 不要. Thêm 了 cuối câu khi bảo dừng việc đang làm: 别说了.",
   "ex": [
    [
     "别说话！",
     "Bié shuōhuà!",
     "Đừng nói chuyện!"
    ],
    [
     "不要喝太多咖啡。",
     "Bú yào hē tài duō kāfēi.",
     "Đừng uống quá nhiều cà phê."
    ]
   ],
   "q": [
    "“Đừng đi”:",
    [
     "别走。",
     "走别。",
     "不别走。"
    ],
    "别 đứng trước động từ."
   ]
  },
  {
   "t": "离: cách (khoảng cách)",
   "f": [
    "A",
    "离",
    "B",
    "远 / 近"
   ],
   "d": "Nói nơi A cách nơi B xa hay gần. Chú ý: không dùng 从 trong mẫu câu này.",
   "ex": [
    [
     "我家离学校很近。",
     "Wǒ jiā lí xuéxiào hěn jìn.",
     "Nhà tôi cách trường rất gần."
    ],
    [
     "这儿离火车站远吗？",
     "Zhèr lí huǒchēzhàn yuǎn ma?",
     "Đây cách ga tàu có xa không?"
    ]
   ],
   "q": [
    "“Công ty cách nhà tôi rất xa”:",
    [
     "公司离我家很远。",
     "公司从我家很远。",
     "离公司我家很远。"
    ],
    "A + 离 + B + 远/近."
   ]
  },
  {
   "t": "从…到…: từ… đến…",
   "f": [
    "从",
    "A",
    "到",
    "B"
   ],
   "d": "Chỉ khoảng thời gian hoặc quãng đường. Cả cụm đứng trước động từ.",
   "ex": [
    [
     "从我家到学校要十分钟。",
     "Cóng wǒ jiā dào xuéxiào yào shí fēnzhōng.",
     "Từ nhà tôi đến trường mất mười phút."
    ],
    [
     "我从九点到十二点上课。",
     "Wǒ cóng jiǔ diǎn dào shí èr diǎn shàngkè.",
     "Tôi học từ chín giờ đến mười hai giờ."
    ]
   ],
   "q": [
    "“Tôi làm việc từ thứ hai đến thứ sáu”:",
    [
     "我从星期一到星期五工作。",
     "我到星期一从星期五工作。",
     "我从星期一工作到星期五从。"
    ],
    "从 + điểm đầu + 到 + điểm cuối, đặt trước động từ."
   ]
  },
  {
   "t": "一边…一边…: vừa… vừa…",
   "f": [
    "一边",
    "Động từ 1",
    "一边",
    "Động từ 2"
   ],
   "d": "Hai hành động diễn ra cùng lúc, cùng một người làm.",
   "ex": [
    [
     "他一边吃饭一边看电视。",
     "Tā yìbiān chīfàn yìbiān kàn diànshì.",
     "Anh ấy vừa ăn cơm vừa xem tivi."
    ],
    [
     "我们一边走一边说。",
     "Wǒmen yìbiān zǒu yìbiān shuō.",
     "Chúng tôi vừa đi vừa nói chuyện."
    ]
   ],
   "q": [
    "“Cô ấy vừa hát vừa nhảy”:",
    [
     "她一边唱歌一边跳舞。",
     "她一边唱歌跳舞一边。",
     "她唱歌一边跳舞一边。"
    ],
    "Mỗi 一边 đứng trước một động từ."
   ]
  },
  {
   "t": "虽然…但是…: tuy… nhưng…",
   "f": [
    "虽然",
    "A",
    "但是 / 可是",
    "B"
   ],
   "d": "Tiếng Trung thường dùng cả cặp 虽然…但是, trong khi tiếng Việt chỉ cần một vế. Không dùng 虽然 với 所以.",
   "ex": [
    [
     "虽然下雨了，但是他还是来了。",
     "Suīrán xià yǔ le, dànshì tā háishi lái le.",
     "Tuy trời mưa nhưng anh ấy vẫn đến."
    ],
    [
     "虽然很累，可是我很高兴。",
     "Suīrán hěn lèi, kěshì wǒ hěn gāoxìng.",
     "Tuy mệt nhưng tôi rất vui."
    ]
   ],
   "q": [
    "“Tuy tiếng Hán khó nhưng rất thú vị”:",
    [
     "虽然汉语很难，但是很有意思。",
     "虽然汉语很难，所以很有意思。",
     "但是汉语很难，虽然很有意思。"
    ],
    "虽然 đi với 但是, không đi với 所以."
   ]
  },
  {
   "t": "Trợ từ 着: trạng thái đang duy trì",
   "f": [
    "Động từ",
    "着"
   ],
   "d": "着 sau động từ cho biết trạng thái đang kéo dài (cửa đang mở, đang ngồi…). V1着 + V2: làm việc 2 trong trạng thái của việc 1.",
   "ex": [
    [
     "门开着。",
     "Mén kāi zhe.",
     "Cửa đang mở."
    ],
    [
     "他坐着看电视。",
     "Tā zuò zhe kàn diànshì.",
     "Anh ấy ngồi xem tivi."
    ],
    [
     "她笑着说：“你好！”",
     "Tā xiào zhe shuō: \"Nǐ hǎo!\"",
     "Cô ấy cười nói: “Xin chào!”"
    ]
   ],
   "q": [
    "“Anh ấy ngồi xem tivi”:",
    [
     "他坐着看电视。",
     "他着坐看电视。",
     "他坐看电视着。"
    ],
    "着 đứng ngay sau động từ 坐."
   ]
  },
  {
   "t": "已经…了: đã… rồi",
   "f": [
    "已经",
    "Động từ / Tính từ",
    "了"
   ],
   "d": "已经 nhấn mạnh việc đã xảy ra hoặc đã đạt đến mức nào đó; cuối câu thường có 了.",
   "ex": [
    [
     "我已经吃饭了。",
     "Wǒ yǐjīng chīfàn le.",
     "Tôi đã ăn cơm rồi."
    ],
    [
     "他已经二十岁了。",
     "Tā yǐjīng èr shí suì le.",
     "Anh ấy đã hai mươi tuổi rồi."
    ]
   ],
   "q": [
    "“Tôi đã đến rồi”:",
    [
     "我已经到了。",
     "我到已经了。",
     "已经我到了了。"
    ],
    "已经 đứng trước động từ, 了 ở cuối."
   ]
  },
  {
   "t": "Số thứ tự với 第",
   "f": [
    "第",
    "Số",
    "(Lượng từ + Danh từ)"
   ],
   "d": "Thêm 第 trước số để chỉ thứ tự: thứ nhất, thứ hai… Lượng từ vẫn đứng sau số.",
   "ex": [
    [
     "这是我第一次来北京。",
     "Zhè shì wǒ dì-yī cì lái Běijīng.",
     "Đây là lần đầu tiên tôi đến Bắc Kinh."
    ],
    [
     "他是第二个来的。",
     "Tā shì dì èr gè lái de.",
     "Anh ấy là người thứ hai đến."
    ]
   ],
   "q": [
    "“Lần thứ hai”:",
    [
     "第二次",
     "二第次",
     "次第二"
    ],
    "第 + số + lượng từ."
   ]
  },
  {
   "t": "Câu kiêm ngữ với 让",
   "f": [
    "A",
    "让",
    "B",
    "Động từ"
   ],
   "d": "让 nghĩa là “bảo, để, khiến”: A khiến/bảo B làm gì. B vừa là tân ngữ của 让 vừa là chủ ngữ của động từ sau.",
   "ex": [
    [
     "妈妈让我早点儿睡觉。",
     "Māma ràng wǒ zǎo diǎnr shuìjiào.",
     "Mẹ bảo tôi đi ngủ sớm một chút."
    ],
    [
     "这件事让我很高兴。",
     "Zhè jiàn shì ràng wǒ hěn gāoxìng.",
     "Chuyện này khiến tôi rất vui."
    ]
   ],
   "q": [
    "“Thầy bảo chúng tôi đọc sách”:",
    [
     "老师让我们看书。",
     "老师我们让看书。",
     "让老师我们看书。"
    ],
    "A + 让 + B + động từ."
   ]
  },
  {
   "t": "二 và 两: đều là “hai”",
   "f": [
    "两 + Lượng từ",
    "/",
    "二 khi đếm số"
   ],
   "d": "Trước lượng từ dùng 两 (两个人, 两本书). Khi đếm, đọc số, số thứ tự, ngày tháng thì dùng 二 (二月, 第二, 十二).",
   "ex": [
    [
     "我有两个妹妹。",
     "Wǒ yǒu liǎng gè mèimei.",
     "Tôi có hai em gái."
    ],
    [
     "今天是二月十二号。",
     "Jīntiān shì èr yuè shí èr hào.",
     "Hôm nay là ngày mười hai tháng hai."
    ]
   ],
   "q": [
    "“Hai quyển sách”:",
    [
     "两本书",
     "二本书",
     "两书本"
    ],
    "Trước lượng từ 本 phải dùng 两."
   ]
  }
 ],
 "3": [
  {
   "t": "So sánh kém: 没有…那么…",
   "f": [
    "A",
    "没有",
    "B",
    "(那么)",
    "Tính từ"
   ],
   "d": "Phủ định của câu so sánh với 比 là 没有: A không… bằng B. Không nói 不比 với nghĩa này.",
   "ex": [
    [
     "今天没有昨天那么冷。",
     "Jīntiān méiyǒu zuótiān nàme lěng.",
     "Hôm nay không lạnh bằng hôm qua."
    ],
    [
     "我没有哥哥高。",
     "Wǒ méiyǒu gēge gāo.",
     "Tôi không cao bằng anh trai."
    ]
   ],
   "q": [
    "“Tôi không cao bằng anh trai”:",
    [
     "我没有哥哥那么高。",
     "我没有那么高哥哥。",
     "我哥哥没有那么高我。"
    ],
    "A + 没有 + B + 那么 + tính từ."
   ]
  },
  {
   "t": "跟…一样: giống như…",
   "f": [
    "A",
    "跟",
    "B",
    "一样",
    "(Tính từ)"
   ],
   "d": "So sánh ngang bằng. Có thể thêm tính từ sau 一样; phủ định là 跟…不一样.",
   "ex": [
    [
     "我跟你一样高。",
     "Wǒ gēn nǐ yíyàng gāo.",
     "Tôi cao bằng bạn."
    ],
    [
     "他的爱好跟我的不一样。",
     "Tā de àihào gēn wǒ de bù yíyàng.",
     "Sở thích của anh ấy không giống của tôi."
    ]
   ],
   "q": [
    "“Điện thoại của tôi giống của bạn”:",
    [
     "我的手机跟你的一样。",
     "我的手机一样跟你的。",
     "我的手机跟一样你的。"
    ],
    "A + 跟 + B + 一样."
   ]
  },
  {
   "t": "又…又…: vừa… vừa…",
   "f": [
    "又",
    "Tính từ 1",
    "又",
    "Tính từ 2"
   ],
   "d": "Nói một người hay vật có cùng lúc hai đặc điểm. Hai tính từ thường cùng sắc thái (cùng tốt hoặc cùng xấu).",
   "ex": [
    [
     "这个苹果又大又甜。",
     "Zhège píngguǒ yòu dà yòu tián.",
     "Quả táo này vừa to vừa ngọt."
    ],
    [
     "外面又刮风又下雨。",
     "Wàimiàn yòu guā fēng yòu xià yǔ.",
     "Bên ngoài vừa gió vừa mưa."
    ]
   ],
   "q": [
    "“Cô ấy vừa thông minh vừa đáng yêu”:",
    [
     "她又聪明又可爱。",
     "她又聪明可爱又。",
     "又她聪明又可爱。"
    ],
    "Mỗi 又 đứng trước một tính từ."
   ]
  },
  {
   "t": "先…然后…: trước tiên… sau đó…",
   "f": [
    "先",
    "Việc 1",
    "然后",
    "Việc 2"
   ],
   "d": "Nói thứ tự hai việc. 先 là phó từ nên đứng sau chủ ngữ; 然后 đứng đầu vế sau, có thể thêm 再.",
   "ex": [
    [
     "我们先吃饭，然后去看电影。",
     "Wǒmen xiān chīfàn, ránhòu qù kàn diànyǐng.",
     "Chúng ta ăn cơm trước, sau đó đi xem phim."
    ],
    [
     "你先休息一下，然后再做。",
     "Nǐ xiān xiūxi yíxià, ránhòu zài zuò.",
     "Bạn nghỉ một chút trước, rồi hãy làm."
    ]
   ],
   "q": [
    "“Rửa tay trước rồi ăn cơm”:",
    [
     "先洗手，然后吃饭。",
     "然后洗手，先吃饭。",
     "先洗手，先吃饭。"
    ],
    "先 ở việc thứ nhất, 然后 ở việc thứ hai."
   ]
  },
  {
   "t": "为了: để, nhằm",
   "f": [
    "为了",
    "Mục đích",
    "，",
    "Hành động"
   ],
   "d": "为了 nêu mục đích, thường đặt ở đầu câu. Khác với 因为 (vì, nêu nguyên nhân).",
   "ex": [
    [
     "为了学好汉语，他每天练习。",
     "Wèile xuéhǎo Hànyǔ, tā měitiān liànxí.",
     "Để học giỏi tiếng Hán, ngày nào anh ấy cũng luyện tập."
    ],
    [
     "为了身体健康，我每天跑步。",
     "Wèile shēntǐ jiànkāng, wǒ měitiān pǎobù.",
     "Để khỏe mạnh, ngày nào tôi cũng chạy bộ."
    ]
   ],
   "q": [
    "“Để có sức khỏe, tôi chạy bộ mỗi ngày”:",
    [
     "为了身体健康，我每天跑步。",
     "为了我每天跑步，身体健康。",
     "身体健康为了，我每天跑步。"
    ],
    "为了 + mục đích đứng trước, hành động đứng sau."
   ]
  },
  {
   "t": "有点儿 và 一点儿",
   "f": [
    "有点儿 + Tính từ",
    "/",
    "Tính từ + 一点儿"
   ],
   "d": "有点儿 đứng trước tính từ, nghĩa là “hơi…”, thường mang ý không hài lòng: 有点儿贵. 一点儿 đứng sau tính từ khi so sánh hoặc đề nghị: 便宜一点儿 (rẻ hơn một chút).",
   "ex": [
    [
     "这件衣服有点儿贵。",
     "Zhè jiàn yīfu yǒudiǎnr guì.",
     "Bộ quần áo này hơi đắt."
    ],
    [
     "能便宜一点儿吗？",
     "Néng piányi yìdiǎnr ma?",
     "Rẻ hơn một chút được không?"
    ]
   ],
   "q": [
    "“Hôm nay hơi lạnh”:",
    [
     "今天有点儿冷。",
     "今天一点儿冷。",
     "今天冷有点儿。"
    ],
    "“Hơi + tính từ” dùng 有点儿 đứng trước."
   ]
  },
  {
   "t": "再 và 又: lại, nữa",
   "f": [
    "再 + V (chưa xảy ra)",
    "/",
    "又 + V (đã xảy ra)"
   ],
   "d": "Cả hai đều chỉ sự lặp lại. 再 dùng cho việc chưa xảy ra (sẽ làm lại); 又 dùng cho việc đã xảy ra (lại làm rồi).",
   "ex": [
    [
     "请再说一遍。",
     "Qǐng zài shuō yí biàn.",
     "Xin nói lại một lần nữa."
    ],
    [
     "他昨天又迟到了。",
     "Tā zuótiān yòu chídào le.",
     "Hôm qua anh ấy lại đến muộn."
    ]
   ],
   "q": [
    "“Hôm nay anh ấy lại đến muộn rồi”:",
    [
     "他今天又迟到了。",
     "他今天再迟到了。",
     "他今天迟到又了。"
    ],
    "Việc đã xảy ra dùng 又."
   ]
  },
  {
   "t": "的, 地, 得: ba chữ “de”",
   "f": [
    "…的 + Danh từ",
    "…地 + Động từ",
    "Động từ + 得…"
   ],
   "d": "Cùng đọc là “de” nhưng khác chức năng: 的 đứng trước danh từ (我的书), 地 đứng trước động từ để chỉ cách làm (慢慢地走), 得 đứng sau động từ để đánh giá (走得很慢).",
   "ex": [
    [
     "他高兴地说：“我考好了！”",
     "Tā gāoxìng de shuō: \"Wǒ kǎo hǎo le!\"",
     "Anh ấy vui vẻ nói: “Tôi thi tốt rồi!”"
    ],
    [
     "她说得很快。",
     "Tā shuō de hěn kuài.",
     "Cô ấy nói rất nhanh."
    ]
   ],
   "q": [
    "Điền vào chỗ trống: 他慢慢___走了。",
    [
     "地",
     "的",
     "得"
    ],
    "Đứng trước động từ 走 để chỉ cách làm thì dùng 地."
   ]
  },
  {
   "t": "Lặp lại động từ: làm thử, làm một chút",
   "f": [
    "V + V",
    "/",
    "V + 一 + V"
   ],
   "d": "Lặp động từ làm câu nói nhẹ nhàng hơn, nghĩa là “thử… xem” hoặc “… một chút”. Động từ hai âm tiết lặp theo kiểu ABAB: 休息休息.",
   "ex": [
    [
     "你尝尝这个菜。",
     "Nǐ chángchang zhège cài.",
     "Bạn nếm thử món này xem."
    ],
    [
     "我们休息休息吧。",
     "Wǒmen xiūxi xiūxi ba.",
     "Chúng ta nghỉ một chút đi."
    ]
   ],
   "q": [
    "“Bạn xem thử đi”:",
    [
     "你看看吧。",
     "你看看看吧。",
     "你看一看看吧。"
    ],
    "Động từ một âm tiết lặp một lần: 看看 hoặc 看一看."
   ]
  },
  {
   "t": "就 và 才: sớm hay muộn",
   "f": [
    "…就…了 (sớm)",
    "/",
    "…才… (muộn)"
   ],
   "d": "就: sớm, nhanh, dễ hơn dự kiến, cuối câu thường có 了. 才: muộn, chậm, khó hơn dự kiến, thường không có 了.",
   "ex": [
    [
     "他八点就来了。",
     "Tā bā diǎn jiù lái le.",
     "Tám giờ anh ấy đã đến rồi."
    ],
    [
     "他十点才来。",
     "Tā shí diǎn cái lái.",
     "Mười giờ anh ấy mới đến."
    ]
   ],
   "q": [
    "“Mười giờ anh ấy mới dậy”:",
    [
     "他十点才起床。",
     "他十点就起床了。",
     "他才十点起床了。"
    ],
    "Muộn hơn mong đợi dùng 才, không thêm 了."
   ]
  },
  {
   "t": "Câu tồn hiện: Nơi chốn + V着 + Vật",
   "f": [
    "Nơi chốn",
    "Động từ + 着",
    "Số lượng + Vật"
   ],
   "d": "Miêu tả ở đâu có cái gì đang ở trạng thái nào. Nơi chốn đứng đầu câu, không cần 在.",
   "ex": [
    [
     "桌子上放着一本书。",
     "Zhuōzi shàng fàng zhe yì běn shū.",
     "Trên bàn đặt một quyển sách."
    ],
    [
     "门口站着一个人。",
     "Ménkǒu zhàn zhe yí gè rén.",
     "Ở cửa có một người đang đứng."
    ]
   ],
   "q": [
    "“Trên bàn đặt một quyển sách”:",
    [
     "桌子上放着一本书。",
     "一本书放着桌子上。",
     "桌子上一本书放着。"
    ],
    "Nơi chốn + động từ + 着 + vật."
   ]
  },
  {
   "t": "Đại từ nghi vấn + 都/也: ai cũng, gì cũng",
   "f": [
    "谁 / 什么 / 哪儿",
    "都 / 也",
    "(不) + Động từ"
   ],
   "d": "Từ để hỏi đi với 都/也 không còn là câu hỏi mà mang nghĩa “bất kỳ”: 谁都 (ai cũng), 什么都不 (chẳng… gì cả).",
   "ex": [
    [
     "我什么都不想吃。",
     "Wǒ shénme dōu bù xiǎng chī.",
     "Tôi chẳng muốn ăn gì cả."
    ],
    [
     "这件事谁都知道。",
     "Zhè jiàn shì shéi dōu zhīdào.",
     "Chuyện này ai cũng biết."
    ]
   ],
   "q": [
    "“Tôi chẳng đi đâu cả”:",
    [
     "我哪儿都不去。",
     "我都哪儿不去。",
     "我不去哪儿都。"
    ],
    "Từ để hỏi + 都 + 不 + động từ."
   ]
  }
 ],
 "4": [
  {
   "t": "尽管…但是/还是…: mặc dù…",
   "f": [
    "尽管",
    "A",
    "但是 / 还是",
    "B"
   ],
   "d": "Giống 虽然 nhưng trang trọng hơn, nhấn mạnh sự thật ở vế A không làm thay đổi kết quả ở vế B.",
   "ex": [
    [
     "尽管很累，他还是坚持工作。",
     "Jǐnguǎn hěn lèi, tā háishi jiānchí gōngzuò.",
     "Mặc dù rất mệt, anh ấy vẫn kiên trì làm việc."
    ],
    [
     "尽管下雨，比赛还是举行了。",
     "Jǐnguǎn xià yǔ, bǐsài háishi jǔxíng le.",
     "Mặc dù mưa, trận đấu vẫn được tổ chức."
    ]
   ],
   "q": [
    "“Dù rất bận, anh ấy vẫn đến”:",
    [
     "尽管很忙，他还是来了。",
     "尽管很忙，所以他来了。",
     "他尽管来了，还是很忙。"
    ],
    "尽管 đi với 但是/还是, không đi với 所以."
   ]
  },
  {
   "t": "由于…因此…: do… nên…",
   "f": [
    "由于",
    "Nguyên nhân",
    "因此 / 所以",
    "Kết quả"
   ],
   "d": "由于 trang trọng hơn 因为, hay dùng trong văn viết và thông báo. Vế sau dùng 因此 hoặc 所以.",
   "ex": [
    [
     "由于天气不好，航班推迟了。",
     "Yóuyú tiānqì bù hǎo, hángbān tuīchí le.",
     "Do thời tiết xấu, chuyến bay bị hoãn."
    ],
    [
     "他每天练习，因此进步很快。",
     "Tā měitiān liànxí, yīncǐ jìnbù hěn kuài.",
     "Anh ấy luyện tập mỗi ngày, vì thế tiến bộ rất nhanh."
    ]
   ],
   "q": [
    "“Do mưa to, trận đấu bị hoãn”:",
    [
     "由于下大雨，比赛推迟了。",
     "由于下大雨，但是比赛推迟了。",
     "比赛推迟了，由于因此下大雨。"
    ],
    "由于 nêu nguyên nhân ở vế trước."
   ]
  },
  {
   "t": "否则: nếu không thì",
   "f": [
    "Việc nên làm",
    "，否则",
    "Hậu quả"
   ],
   "d": "Nêu điều cần làm, rồi dùng 否则 dẫn ra hậu quả nếu không làm. 否则 đứng đầu vế sau.",
   "ex": [
    [
     "快点儿走，否则要迟到了。",
     "Kuài diǎnr zǒu, fǒuzé yào chídào le.",
     "Đi nhanh lên, nếu không sẽ muộn mất."
    ],
    [
     "多穿点儿衣服，否则会感冒的。",
     "Duō chuān diǎnr yīfu, fǒuzé huì gǎnmào de.",
     "Mặc thêm áo vào, không thì sẽ bị cảm."
    ]
   ],
   "q": [
    "“Phải ôn bài, nếu không sẽ thi trượt”:",
    [
     "要好好复习，否则考试会不及格。",
     "否则要好好复习，考试会不及格。",
     "要好好复习，所以考试会不及格。"
    ],
    "否则 đứng đầu vế nêu hậu quả."
   ]
  },
  {
   "t": "甚至: thậm chí",
   "f": [
    "…",
    "甚至",
    "(trường hợp cực điểm)"
   ],
   "d": "Đưa ra ví dụ ở mức cao nhất, bất ngờ nhất để nhấn mạnh. Thường đi với 都/也 ở sau.",
   "ex": [
    [
     "他忙得甚至忘了吃饭。",
     "Tā máng de shènzhì wàng le chīfàn.",
     "Anh ấy bận đến mức thậm chí quên cả ăn."
    ],
    [
     "这个问题很简单，甚至孩子都知道。",
     "Zhège wèntí hěn jiǎndān, shènzhì háizi dōu zhīdào.",
     "Vấn đề này rất đơn giản, thậm chí trẻ con cũng biết."
    ]
   ],
   "q": [
    "Câu nào đúng?",
    [
     "他累得甚至不想说话。",
     "甚至他累得不想说话。",
     "他累得不想甚至说话。"
    ],
    "甚至 đứng ngay trước phần cần nhấn mạnh."
   ]
  },
  {
   "t": "竟然: vậy mà, không ngờ",
   "f": [
    "Chủ ngữ",
    "竟然",
    "Động từ"
   ],
   "d": "Diễn tả việc xảy ra ngoài dự đoán, khiến người nói ngạc nhiên. Là phó từ nên đứng sau chủ ngữ.",
   "ex": [
    [
     "这么简单的题，他竟然做错了。",
     "Zhème jiǎndān de tí, tā jìngrán zuò cuò le.",
     "Câu dễ thế mà cậu ấy lại làm sai."
    ],
    [
     "我竟然忘了自己的生日。",
     "Wǒ jìngrán wàng le zìjǐ de shēngrì.",
     "Không ngờ tôi lại quên cả sinh nhật mình."
    ]
   ],
   "q": [
    "“Không ngờ anh ấy lại quên sinh nhật của mình”:",
    [
     "他竟然忘了自己的生日。",
     "他忘了竟然自己的生日。",
     "他竟然忘自己的了生日。"
    ],
    "竟然 đứng trước động từ 忘."
   ]
  },
  {
   "t": "到底 / 究竟: rốt cuộc",
   "f": [
    "Chủ ngữ",
    "到底 / 究竟",
    "Câu hỏi"
   ],
   "d": "Dùng trong câu hỏi để truy hỏi đến cùng. Câu có 到底/究竟 không dùng 吗 ở cuối; dùng câu hỏi có từ để hỏi hoặc kiểu V不V.",
   "ex": [
    [
     "你到底去不去？",
     "Nǐ dàodǐ qù bu qù?",
     "Rốt cuộc bạn có đi không?"
    ],
    [
     "这究竟是怎么回事？",
     "Zhè jiūjìng shì zěnme huí shì?",
     "Rốt cuộc chuyện này là thế nào?"
    ]
   ],
   "q": [
    "Câu nào đúng?",
    [
     "你到底去不去？",
     "你到底去吗？",
     "到底你去不去吗？"
    ],
    "到底 không đi với 吗."
   ]
  },
  {
   "t": "难道…吗: lẽ nào…",
   "f": [
    "难道",
    "Câu",
    "吗？"
   ],
   "d": "Câu hỏi tu từ để nhấn mạnh hoặc tỏ ý ngạc nhiên; nghĩa thật là ngược lại với câu hỏi. Cuối câu thường có 吗.",
   "ex": [
    [
     "难道你不知道吗？",
     "Nándào nǐ bù zhīdào ma?",
     "Lẽ nào bạn không biết? (= bạn phải biết chứ)"
    ],
    [
     "难道他忘了吗？",
     "Nándào tā wàng le ma?",
     "Lẽ nào anh ấy quên rồi?"
    ]
   ],
   "q": [
    "“Lẽ nào bạn quên rồi?”:",
    [
     "难道你忘了吗？",
     "难道你忘了呢吗？",
     "你忘了难道吗？"
    ],
    "难道 + câu + 吗."
   ]
  },
  {
   "t": "恐怕: e rằng, sợ là",
   "f": [
    "恐怕",
    "Phán đoán (thường không tốt)"
   ],
   "d": "Nói phỏng đoán của mình một cách dè dặt, thường là điều không mong muốn.",
   "ex": [
    [
     "恐怕他今天不会来了。",
     "Kǒngpà tā jīntiān bú huì lái le.",
     "E rằng hôm nay anh ấy sẽ không đến."
    ],
    [
     "恐怕来不及了。",
     "Kǒngpà láibují le.",
     "Sợ là không kịp nữa rồi."
    ]
   ],
   "q": [
    "“Sợ là không kịp nữa rồi”:",
    [
     "恐怕来不及了。",
     "来不及恐怕了。",
     "恐怕不及来了。"
    ],
    "恐怕 đứng đầu câu hoặc trước vị ngữ."
   ]
  },
  {
   "t": "简直: quả thật là, đúng là",
   "f": [
    "Chủ ngữ",
    "简直",
    "(nói quá)"
   ],
   "d": "Nhấn mạnh với giọng hơi phóng đại, thường đi với 太…了, 跟…一样.",
   "ex": [
    [
     "这儿的风景简直太美了！",
     "Zhèr de fēngjǐng jiǎnzhí tài měi le!",
     "Phong cảnh ở đây đẹp hết chỗ nói!"
    ],
    [
     "他说汉语简直跟中国人一样。",
     "Tā shuō Hànyǔ jiǎnzhí gēn Zhōngguó rén yíyàng.",
     "Anh ấy nói tiếng Hán y như người Trung Quốc."
    ]
   ],
   "q": [
    "Câu nào đúng?",
    [
     "这个菜简直太好吃了！",
     "简直这个菜太好吃了！",
     "这个菜太好吃简直了！"
    ],
    "简直 đứng trước phần vị ngữ cần nhấn mạnh."
   ]
  },
  {
   "t": "于是: thế là, bèn",
   "f": [
    "Việc A",
    "，于是",
    "Việc B"
   ],
   "d": "Nối hai sự việc liên tiếp, việc sau xảy ra do việc trước. Dùng để kể chuyện, không dùng cho mệnh lệnh.",
   "ex": [
    [
     "天黑了，于是我们回家了。",
     "Tiānhēi le, yúshì wǒmen huíjiā le.",
     "Trời tối rồi, thế là chúng tôi về nhà."
    ],
    [
     "我很饿，于是去买了一个面包。",
     "Wǒ hěn è, yúshì qù mǎi le yí gè miànbāo.",
     "Tôi rất đói, thế là đi mua một cái bánh mì."
    ]
   ],
   "q": [
    "Câu nào đúng?",
    [
     "下雨了，于是我们没去公园。",
     "于是下雨了，我们没去公园。",
     "下雨了，我们于是没去公园了于是。"
    ],
    "于是 đứng đầu vế sau."
   ]
  },
  {
   "t": "只好: đành phải",
   "f": [
    "(Không có cách khác)",
    "，只好",
    "Động từ"
   ],
   "d": "Không còn lựa chọn nào khác nên phải làm việc đó. Là phó từ, đứng sau chủ ngữ.",
   "ex": [
    [
     "没有出租车，我们只好走回家。",
     "Méiyǒu chūzūchē, wǒmen zhǐhǎo zǒu huíjiā.",
     "Không có taxi, chúng tôi đành đi bộ về nhà."
    ],
    [
     "商店关门了，我只好明天再来。",
     "Shāngdiàn guānmén le, wǒ zhǐhǎo míngtiān zài lái.",
     "Cửa hàng đóng cửa rồi, tôi đành mai quay lại."
    ]
   ],
   "q": [
    "“Hết vé rồi, tôi đành về nhà”:",
    [
     "票卖完了，我只好回家。",
     "票卖完了，只好我回家。",
     "票卖完了，我回家只好。"
    ],
    "只好 đứng sau chủ ngữ, trước động từ."
   ]
  },
  {
   "t": "千万: nhất định (phải / đừng)",
   "f": [
    "千万",
    "要 / 别 / 不要",
    "Động từ"
   ],
   "d": "Dặn dò tha thiết, thường đi với 别, 不要 hoặc 要. Chỉ dùng trong câu cầu khiến.",
   "ex": [
    [
     "你千万别忘了。",
     "Nǐ qiānwàn bié wàng le.",
     "Bạn nhất định đừng quên nhé."
    ],
    [
     "路上千万要小心。",
     "Lùshàng qiānwàn yào xiǎoxīn.",
     "Trên đường nhất định phải cẩn thận."
    ]
   ],
   "q": [
    "“Nhất định đừng đến muộn!”:",
    [
     "千万别迟到！",
     "别千万迟到！",
     "千万迟到别！"
    ],
    "千万 đứng trước 别."
   ]
  },
  {
   "t": "既…又…: vừa… vừa…",
   "f": [
    "既",
    "A",
    "又 / 也",
    "B"
   ],
   "d": "Giống 又…又… nhưng trang trọng hơn; dùng được với tính từ hoặc động từ.",
   "ex": [
    [
     "她既聪明又漂亮。",
     "Tā jì cōngming yòu piàoliang.",
     "Cô ấy vừa thông minh vừa xinh đẹp."
    ],
    [
     "这个办法既省钱又省时间。",
     "Zhège bànfǎ jì shěngqián yòu shěng shíjiān.",
     "Cách này vừa tiết kiệm tiền vừa tiết kiệm thời gian."
    ]
   ],
   "q": [
    "“Món này vừa rẻ vừa ngon”:",
    [
     "这个菜既便宜又好吃。",
     "这个菜既便宜好吃又。",
     "既这个菜便宜又好吃。"
    ],
    "既 + A + 又 + B."
   ]
  }
 ]
};
  H.GRX = H.GRX || {};
  for (const l in X) H.GRX[l] = (H.GRX[l] || []).concat(X[l]);
})(window.HSK);
