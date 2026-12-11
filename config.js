/* Cấu hình tài khoản trực tuyến (không bắt buộc).
   - Để firebase: null → trang chạy "chế độ khách": tiến độ lưu trên trình duyệt, có Sao lưu / Khôi phục bằng tệp.
   - Muốn có đăng nhập Google, đồng bộ nhiều thiết bị và bảng xếp hạng: tạo dự án Firebase miễn phí
     rồi dán cấu hình web app vào đây (xem hướng dẫn từng bước trong README.md).
   Các khóa này được phép công khai; dữ liệu được bảo vệ bằng Firestore Security Rules trong README. */
window.XUEXI_CONFIG = {
  firebase: null
  // firebase: {
  //   apiKey: "AIza...",
  //   authDomain: "ten-du-an.firebaseapp.com",
  //   projectId: "ten-du-an",
  //   appId: "1:123456789:web:abc123"
  // }
};
