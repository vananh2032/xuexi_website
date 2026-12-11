# Chinh phục tiếng Trung

Trang web học tiếng Trung kiểu trò chơi cho người Việt, từ con số 0 đến HSK 4. Thiết kế: Vân Anh.

- Lộ trình chia thành chặng theo chủ đề, mỗi chặng có ải phải vượt; ải cuối mỗi cấp là bài thi thử.
- Đủ khoảng 1.200 từ của danh sách HSK 2.0 cấp 1–4, kèm mẫu câu, 32 bài đọc, 20 hội thoại tình huống và 39 điểm ngữ pháp.
- Luyện phát âm, nghe, nói (chấm bằng nhận giọng nói), đọc, viết chữ **theo đúng thứ tự nét** (Hanzi Writer), gõ pinyin, xếp câu.
- Trang chi tiết từng từ: thứ tự nét, bộ thủ, câu ví dụ, từ có chung chữ.
- Sổ từ sai tự động, ôn ngắt quãng, chuỗi ngày học có băng giữ chuỗi, thống kê XP 14 ngày.
- Thi thử: đề nhanh 27 câu hoặc **đề chuẩn HSK** (đúng số câu, số phần, thời gian và thang điểm 200/300).
- Trò chơi: Mưa chữ, Ghép cặp tốc độ, Lắp ghép bộ thủ, Bắt thanh điệu.
- Cài được như ứng dụng trên điện thoại (PWA), mở được khi mất mạng.

## Cấu trúc tệp

| Tệp | Nội dung |
|---|---|
| `index.html` | Khung trang |
| `style.css` | Toàn bộ giao diện |
| `data.js` | Dữ liệu học: từ vựng theo chủ đề, mẫu câu, bài đọc, hội thoại, ngữ pháp bổ sung |
| `app.js` | Toàn bộ chức năng |
| `config.js` | Cấu hình tài khoản trực tuyến (không bắt buộc) |
| `sw.js`, `manifest.webmanifest`, `icons/` | Cài như ứng dụng, chạy offline, biểu tượng và ảnh xem trước khi chia sẻ link |

Muốn thêm từ: mở `data.js`, thêm vào chuỗi `w` của một chủ đề theo dạng `chữ|pinyin|nghĩa;`.

## Đưa lên GitHub Pages

Settings → Pages → Source: "Deploy from a branch", Branch: `main`, thư mục `/ (root)` → Save.
Trang sẽ có địa chỉ `https://vananh2032.github.io/xuexi_website/`.

## Tài khoản, đồng bộ và bảng xếp hạng

Trang tự chọn một trong ba chế độ:

1. **Mở bên trong Claude** (artifact): dùng tài khoản Claude như trước.
2. **Có cấu hình Firebase trong `config.js`**: người học bấm "Đăng nhập bằng Google" ở trang Hồ sơ; tiến độ đồng bộ giữa các máy và có bảng xếp hạng.
3. **Không có gì** (mặc định): chế độ khách, tiến độ lưu trên trình duyệt; người học dùng "Sao lưu tiến độ" / "Khôi phục từ tệp" để chuyển sang máy khác.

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
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
       match /board/{uid} {
         allow read: if request.auth != null;
         allow create, update: if request.auth != null && request.auth.uid == uid
           && request.resource.data.keys().hasOnly(['u', 'name', 'xp', 'words', 'gates', 'lv', 'at'])
           && request.resource.data.xp is int;
         allow delete: if request.auth != null && request.auth.uid == uid;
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

## Âm thanh

Trang dùng giọng đọc tiếng Trung có sẵn trong máy người học (Web Speech API). Nếu máy chưa có, trang hiện hướng dẫn cài giọng cho iPhone, Android, Windows và Mac (Hồ sơ → Cài đặt → Cách cài giọng), và cho chọn giọng khi máy có nhiều giọng.

Nhận giọng nói ở phần Luyện nói dùng tính năng có sẵn của Chrome, Edge và Safari.

## Nguồn dữ liệu

- Danh sách từ HSK 2.0 đối chiếu với [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary); nghĩa tiếng Việt do trang tự biên soạn.
- Thứ tự nét: [Hanzi Writer](https://hanziwriter.org) và dữ liệu [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) (tải qua jsDelivr khi dùng).
