# Chinh phục tiếng Trung

Trang web học tiếng Trung kiểu trò chơi cho người Việt, từ con số 0 đến HSK 6 theo chuẩn HSK 3.0. Thiết kế: Vân Anh.

- Lộ trình chia thành chặng theo chủ đề, mỗi chặng có ải phải vượt; ải cuối mỗi cấp là bài thi thử.
- Học theo **HSK 3.0** (đề cương 《HSK 考试大纲》 tháng 11/2025, kỳ thi HSK 1–6 từ 13/12/2026): 6 cấp, 300/500/1.000/2.000/3.600/5.400 từ tích lũy (5.400 từ, chia chặng theo chủ đề), 459 điểm ngữ pháp (70/78/96/95/70/50) gắn vào từng bài học, 700 chữ phải viết tay, mẫu câu, bài đọc và hội thoại tình huống cho cả 6 cấp. Chuẩn HSK 2.0 cũ đã bỏ; người học cũ được tự chuyển sang 3.0 (giữ từ đã thuộc, lịch ôn, XP, chuỗi ngày; tiến độ bài học tính lại từ đầu).
- Phát âm cho người mới: thanh mẫu, bảng vận mẫu, quy tắc viết pinyin, cặp âm người Việt hay nhầm kèm bài đố nghe.
- Âm Hán Việt cho mọi từ (bật/tắt trong Hồ sơ → Cài đặt), bài luyện biến điệu (3+3, 不, 一).
- Xuất danh sách từ hoặc sổ từ sai sang Anki; thông báo nhắc học hằng ngày.
- Luyện phát âm, nghe, nói (chấm bằng nhận giọng nói), đọc, viết chữ **theo đúng thứ tự nét** (Hanzi Writer), gõ pinyin, xếp câu.
- Trang chi tiết từng từ: thứ tự nét, bộ thủ, câu ví dụ, từ có chung chữ.
- Sổ từ sai tự động, chuỗi ngày học có băng giữ chuỗi, thống kê XP 14 ngày.
- **Thẻ từ vựng ôn ngắt quãng bằng FSRS-6** (4 nút Quên / Khó / Nhớ / Dễ, hiện sẵn khoảng ôn dự kiến, phím tắt 1–4), giới hạn thẻ mới mỗi ngày (chỉnh ở Hồ sơ › Cài đặt) và nút "Học thêm".
- Bấm một từ trong bài đọc hoặc hội thoại để xem nghĩa, nghe, và thêm vào thẻ ôn; Hồ sơ › Ôn tập có dự báo thẻ đến hạn 14 ngày, khả năng nhớ và ngày dự kiến học hết từ của cấp.
- Thi thử: đề nhanh 27 câu hoặc **đề chuẩn HSK** (đúng số câu, số phần, thời gian và thang điểm 200/300).
- Trò chơi: Mưa chữ, Ghép cặp tốc độ, Lắp ghép bộ thủ, Bắt thanh điệu.
- Cài được như ứng dụng trên điện thoại (PWA), mở được khi mất mạng.

## Cấu trúc tệp

| Tệp | Nội dung |
|---|---|
| `index.html` | Khung trang |
| `style.css` | Toàn bộ giao diện |
| `data.js` | Dữ liệu học HSK 1–6: mẫu câu (`SEN`), bài đọc (`RD`), hội thoại (`DLG`). Sinh bằng `tools/build_content.py` (không có trong repo) |
| `hsk3.js` | Từ vựng HSK 3.0 cấp 1–6 theo đề cương 《HSK 考试大纲》 tháng 11/2025 (danh sách và cấp lấy từ chinesetest.cn qua github.com/ofou/hsk, MIT), chia chặng theo chủ đề; câu ví dụ cho các từ cấp 1–4; âm Hán Việt bổ sung. Cấp 5–6 chưa có câu ví dụ riêng cho từng từ |
| `nguphap3.js` | Ngữ pháp HSK 3.0 cấp 1–6: 459 điểm theo đề cương 2025 (70/78/96/95/70/50), tên và giải thích tiếng Việt, ví dụ chính thức có pinyin và bản dịch (cấp 5–6 chọn tối đa 3 ví dụ mỗi điểm), câu đố chọn câu đúng |
| `viet3.js` | HSK 3.0: 700 chữ phải viết tay (cấp 2: 100, rồi +150 mỗi cấp từ 3 đến 6) kèm từ ví dụ, và đề luyện thi viết, thi nói cấp 3–6. Sinh bằng `tools/build_viet3.py` (không có trong repo), đừng sửa tay |
| `js/16-thi3.js` | Luyện viết theo danh sách chữ viết tay HSK 3.0 (trang Viết), và Thi nói HSK 3–6 (trang Luyện nói › Thi nói) |
| `vidu.js` | Câu ví dụ (chữ Hán, pinyin, nghĩa) cho các từ chưa có câu trong `data.js`; hiện ở trang chi tiết từ |
| `hanviet.js` | Âm Hán Việt của từng từ (`HV_W`) và từng chữ (`HV_C`); sửa tay được nếu thấy âm nào chưa đúng |
| `pinyin-zi.js` | Âm pinyin (bỏ thanh) của 6.763 chữ thông dụng, dùng để chấm phần Luyện nói theo âm |
| `hsk1.html` … `hsk6.html`, `sitemap.xml` | Trang danh sách từ từng cấp (chuẩn 3.0, có chữ viết tay) cho Google tìm thấy; sinh bằng `node tools/tao-trang-hsk.js` |
| `tools/thieu-am-thanh.txt` | Danh sách từ HSK 3.0 chưa có bản ghi âm người đọc (đang dùng giọng máy), để thu thêm |
| `js/01-core.js` … `js/12-main.js` | Chức năng, mỗi tệp một phần: nền tảng, kỹ năng, pinyin (`03d-pinyin.js`), bài học, ngữ pháp, trò chơi, thi thử, hội thoại, tài khoản, công cụ, khởi động |
| `audio/` | Bản ghi âm người đọc thật cho từ vựng, tên tệp là mã Unicode của chữ (ví dụ `4f60-597d.mp3` là 你好); `audio/list.js` là danh sách các từ có bản ghi; `audio/py/` là bản ghi từng âm tiết cho trang Phát âm |
| `config.js` | Cấu hình tài khoản trực tuyến (không bắt buộc) |
| `sw.js`, `manifest.webmanifest`, `icons/` | Cài như ứng dụng, chạy offline, biểu tượng và ảnh xem trước khi chia sẻ link |

Các tệp trong `js/` dùng chung biến với nhau, nên phải giữ đúng thứ tự nạp như trong `index.html` (`12-main.js` luôn ở cuối). Khi thêm tệp mới vào `js/`, nhớ thêm cả vào danh sách `SHELL` trong `sw.js` và tăng số phiên bản `V` để máy người học tải bản mới.

Muốn thêm từ: mở `hsk3.js`, thêm vào chuỗi `w` của một chặng (`T[cấp]`) theo dạng `chữ|pinyin|nghĩa;`. Âm Hán Việt của từ mới sẽ được ghép từ từng chữ trong `hanviet.js` (nếu chữ đã có); muốn chính xác thì thêm dòng `"từ":"âm hán việt"` vào `HV_W`. Sau đó chạy `node tools/tao-trang-hsk.js` để cập nhật các trang danh sách từ.

## Đưa lên GitHub Pages

Settings → Pages → Source: "Deploy from a branch", Branch: `main`, thư mục `/ (root)` → Save.
Trang sẽ có địa chỉ `https://vananh2032.github.io/xuexi_website/`.

## Tài khoản, đồng bộ và bảng xếp hạng

Trang tự chọn một trong ba chế độ:

1. **Mở bên trong Claude** (artifact): dùng tài khoản Claude như trước.
2. **Có cấu hình Firebase trong `config.js`**: người chưa đăng nhập chỉ được **học thử** chặng 1 của HSK 1, mục Phát âm và bài xếp lớp. Muốn học tiếp (các chặng sau, luyện kỹ năng, ngữ pháp, trò chơi, thi thử…) phải bấm "Đăng ký bằng Google". Tiến độ học thử được gộp vào tài khoản; tiến độ đồng bộ giữa các máy và có bảng xếp hạng. Phần chặn nằm trong `js/14-dangky.js` (sửa `TRIAL_VIEWS` hoặc `trialNode` để đổi phạm vi học thử).
3. **Không có gì** (mặc định, `firebase: null`): không chặn gì, chế độ khách, tiến độ lưu trên trình duyệt; người học dùng "Sao lưu tiến độ" / "Khôi phục từ tệp" để chuyển sang máy khác.

### Bật đăng nhập Google bằng Firebase (miễn phí, khoảng 10 phút)

1. Vào <https://console.firebase.google.com> → **Add project** → đặt tên (tắt Google Analytics cũng được).
2. **Build → Authentication → Get started → Sign-in method → Google → Enable** → chọn email hỗ trợ → Save.
3. **Authentication → Settings → Authorized domains → Add domain**: `vananh2032.github.io`.
4. **Build → Firestore Database → Create database** → chọn vị trí gần Việt Nam (ví dụ `asia-southeast1`) → **Start in production mode**.
5. **Firestore → Rules**, dán đoạn sau rồi bấm **Publish**:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /progress/{uid} {
         allow read: if request.auth != null && request.auth.uid == uid;
         allow write: if request.auth != null && request.auth.uid == uid
           && request.resource.data.s is string && request.resource.data.s.size() < 1000000;
       }
       match /board/{uid} {
         function okRow() {
           let d = request.resource.data;
           return d.keys().hasOnly(['u', 'name', 'xp', 'words', 'gates', 'lv', 'at', 'h'])
             && d.u == request.auth.uid
             && d.name is string && d.name.size() <= 40
             && d.xp is int && d.xp >= 0
             && d.words is int && d.words >= 0 && d.words <= 6000
             && d.gates is int && d.gates >= 0 && d.gates <= 250
             && d.lv is int && d.lv >= 1 && d.lv <= 6
             && d.h is bool
             && d.at == request.time;
         }
         // mỗi lần ghi chỉ được tăng tối đa 3.000 XP, và không nhanh hơn khoảng 2 XP mỗi giây
         function gainCap() {
           return resource.data.at is timestamp
             ? math.min(3000, 300 + (request.time.toMillis() - resource.data.at.toMillis()) / 500)
             : 3000;
         }
         allow read: if request.auth != null;
         allow create: if request.auth != null && request.auth.uid == uid
           && okRow() && request.resource.data.xp <= 30000;
         allow update: if request.auth != null && request.auth.uid == uid
           && okRow() && request.resource.data.xp <= resource.data.xp + gainCap();
         allow delete: if false;
       }
     }
   }
   ```

6. **Project settings** (bánh răng) → **Your apps** → biểu tượng **Web `</>`** → đặt tên → **Register app** → sao chép các giá trị `apiKey`, `authDomain`, `projectId`, `appId`.
7. Mở `config.js`, thay `firebase: null` bằng:

   ```js
   firebase: {
     apiKey: "AIza...",
     authDomain: "ten-du-an.firebaseapp.com",
     projectId: "ten-du-an",
     appId: "1:123456789:web:abc123"
   }
   ```

8. Commit và push. Vào trang → Hồ sơ → **Đăng nhập bằng Google** để thử.

Các khóa trong `config.js` được phép để công khai trên GitHub: dữ liệu được bảo vệ bằng Rules ở bước 5 (mỗi người chỉ đọc và ghi tiến độ của chính mình).

Rules ở bước 5 cũng chống gian lận bảng xếp hạng: không ai tự sửa được XP thành con số khổng lồ, vì lần đầu lên bảng tối đa 30.000 XP và mỗi lần ghi sau chỉ tăng thêm có giới hạn. Người học thật có nhiều XP hơn mức đó vẫn được ghi đủ dần qua các lần học tiếp. "Ẩn tôi khỏi bảng xếp hạng" giờ đánh dấu ẩn thay vì xóa, nên không ai xóa rồi tạo lại để lách giới hạn. **Nếu đã dán Rules cũ, hãy dán lại đoạn mới này.**

## Dữ liệu người học và thẻ FSRS

Tiến độ nằm trong một đối tượng `S`, lưu ở `localStorage` khóa `hanyu-v1` (và đồng bộ lên Firestore nếu có đăng nhập). Phần liên quan đến ôn tập:

| Khóa | Ý nghĩa |
|---|---|
| `S.fs[từ]` | Trạng thái FSRS của từng từ: `d` độ khó (1–10), `s` độ ổn định (ngày), `t` ngày ôn gần nhất, `f` ngày bắt đầu học, `n` số lần ôn, `l` số lần quên, `u` hạn ôn (`0` nghĩa là vừa quên, đến hạn ngay) |
| `S.box[từ]`, `S.due[từ]` | Suy ra từ `S.fs` mỗi lần chấm (hộp 1–5 theo `s`, hạn ôn tính bằng mili giây). Các màn hình khác (đếm từ đã nhớ, thẻ đến hạn, bảng xếp hạng) vẫn đọc hai khóa này |
| `S.nlim`, `S.nd` | Số thẻ mới mỗi ngày người học chọn, và bộ đếm của hôm nay (`d` ngày, `n` đã học, `x` số thẻ học thêm) |
| `S.qd[từ]` | Từ người học tự thêm vào thẻ ôn từ thẻ tra nhanh; được học trước và không bị tính vào giới hạn thẻ mới |

- Thuật toán nằm đầu `js/02-skills.js` (công thức và tham số mặc định của FSRS-6 lấy từ [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs), giấy phép MIT). Đã đối chiếu 28.000 bước với `ts-fsrs 5.4.2`: khoảng ôn giống hệt, sai lệch ổn định dưới 0,0001.
- **Dữ liệu cũ (hộp Leitner)** không cần chuyển tay: từ nào có `box` mà chưa có `fs` sẽ được quy đổi khi cần (`fsGet`), độ ổn định lấy theo khoảng cách hộp cũ (1, 2, 4, 8, 16 ngày), rồi ghi sang `fs` ở lần chấm đầu tiên.
- **Khi gộp hai bản tiến độ** (đồng bộ, khôi phục từ tệp): với mỗi từ lấy bản có ngày ôn gần nhất, rồi ghi lại `box`/`due` cho khớp (`merge` trong `js/09-account.js`).
- Muốn đổi khóa lưu hoặc cấu trúc `S`: viết bước chuyển đổi trong `js/01-core.js` (xem `to3`), gọi trước khi `S` được dùng, và đừng bỏ khóa cũ trong lần phát hành đầu để người học quay lại vẫn thấy dữ liệu.
- Kích thước: tiến độ của người học đã ôn cả 5.383 từ khoảng 0,7 MB. Giới hạn 1 MB của một tài liệu Firestore là giới hạn cứng, nên nếu thêm dữ liệu mới vào `S.fs` hãy giữ ngắn gọn.

## Kiểm tra trước khi đẩy lên

```
node tools/kiem-tra.js                       # tệp, ?v=, sw.js, cú pháp, FSRS (không cần trình duyệt)
BASE_REF=origin/main node tools/kiem-tra.js  # thêm: nhắc nếu sửa mã mà quên tăng ?v= và V
npm i --no-save playwright && npx playwright install chromium
node tools/kiem-tra-trinh-duyet.mjs          # mở trang, vào mọi màn hình ở cỡ điện thoại và máy tính, báo lỗi JS
```

GitHub Actions (`.github/workflows/kiem-tra.yml`) chạy cả hai cho mỗi pull request và mỗi lần đẩy lên `main`. Khi gộp PR của nhiều người, nhớ tăng lại `?v=` trong `index.html` và `V` trong `sw.js` sau cùng.

## Âm thanh

Khoảng 1.700 từ vựng có **bản ghi âm người đọc thật** trong thư mục `audio/`, nên nghe được cả trên máy không có giọng tiếng Trung. 60 từ khác có bản ghép từ bản ghi từng âm tiết (đã áp dụng biến điệu), chỉ dùng khi máy không có giọng tiếng Trung. Từ chưa có bản ghi, cùng các câu và bài đọc, dùng giọng đọc có sẵn trong máy người học (Web Speech API). Nếu máy chưa có giọng này, trang hiện hướng dẫn cài cho iPhone, Android, Windows và Mac (Hồ sơ → Cài đặt → Cách cài giọng), và cho chọn giọng khi máy có nhiều giọng.

Nhận giọng nói ở phần Luyện nói dùng tính năng có sẵn của Chrome, Edge và Safari. Máy chỉ nhận ra chữ, nên có thêm nút **Chấm thanh điệu**: ghi âm bằng micro, đo cao độ giọng (F0) ngay trong trình duyệt, tách từng âm tiết rồi so với thanh mong đợi (có biến điệu 3+3, 不, 一). Âm thanh không gửi đi đâu.

- Mã: `js/17-thanh-dieu.js` (phân tích, chạy được cả trong Node) và `js/18-cham-thanh-dieu.js` (giao diện).
- Cách làm: dò F0 bằng thuật toán YIN, sửa lỗi nhảy quãng tám, lọc trung vị, đổi sang nửa cung, chia âm tiết theo đoạn có tiếng, rồi một mô hình hồi quy logistic nhỏ (12 đặc trưng) phân loại thanh 1–4. Ý tưởng tham khảo: [tonara](https://github.com/dima-xd/tonara) (MIT), [pitchy](https://github.com/ianprime0509/pitchy) (0BSD) và bài báo YIN (de Cheveigné & Kawahara, 2002). Mã viết lại từ đầu, không sao chép.
- Độ chính xác đo trên chính các bản ghi người đọc thật trong `audio/` (kiểm chéo theo từng từ): khoảng 87% mỗi âm tiết (thanh 1 95%, thanh 2 93%, thanh 3 64%, thanh 4 89%). Người học phát âm lệch sẽ khó hơn người bản ngữ, nên kết quả chỉ là gợi ý.
- Kiểm thử và huấn luyện lại: `node tools/kiem-thu-thanh-dieu.js` (cần ffmpeg), rồi `python3 tools/huan-luyen-thanh-dieu.py`.

## Nguồn dữ liệu

- Danh sách từ, ngữ pháp và chữ viết tay HSK 3.0 lấy từ [ofou/hsk](https://github.com/ofou/hsk) (MIT, dữ liệu của hệ thống tra cứu chinesetest.cn); nghĩa tiếng Việt, ví dụ cấp 5–6, bài đọc và hội thoại do trang tự biên soạn.
- Thứ tự nét: [Hanzi Writer](https://hanziwriter.org) và dữ liệu [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) (tải qua jsDelivr khi dùng).
- Bản ghi âm từ vựng: bộ [audio-cmn](https://github.com/hugolpz/audio-cmn) (giọng Yue Tan, từ dự án Shtooka), giấy phép [CC BY-SA](https://creativecommons.org/licenses/by-sa/3.0/). Các tệp trong `audio/` giữ nguyên giấy phép này.
- Âm Hán Việt: sinh tự động từ dữ liệu [hanviet-pinyin-words](https://github.com/ph0ngp/hanviet-pinyin-words) (MIT, © Phong Phan), chọn âm theo pinyin của từng từ; một số âm nhiều cách đọc được chọn tay.

## Google tìm thấy trang

Các trang `hsk1.html` … `hsk6.html` là danh sách từ tĩnh để Google đọc được. Sau khi đưa lên, vào [Google Search Console](https://search.google.com/search-console) → thêm trang `https://vananh2032.github.io/xuexi_website/` (kiểu "Tiền tố URL", xác minh bằng thẻ HTML dán vào `<head>` của `index.html`) → mục **Sơ đồ trang web** → gửi `sitemap.xml`.

## Thông báo nhắc học

Hồ sơ → Cài đặt → **Bật thông báo nhắc học**. Trên Chrome Android, khi trang đã được cài như ứng dụng, điện thoại tự nhắc sau giờ đã chọn nếu hôm nay chưa học (giờ nhắc có thể lệch vài tiếng vì Android tự chọn lúc chạy nền). Trình duyệt khác (kể cả iPhone) chỉ nhắc khi mở trang; với các máy đó, cách chắc chắn nhất là **Thêm lời nhắc vào lịch**.
