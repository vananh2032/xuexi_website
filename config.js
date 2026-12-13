/* Cấu hình tài khoản trực tuyến (không bắt buộc).
   - Để firebase: null → trang chạy "chế độ khách": tiến độ lưu trên trình duyệt, có Sao lưu / Khôi phục bằng tệp.
   - Muốn có đăng nhập Google, đồng bộ nhiều thiết bị và bảng xếp hạng: tạo dự án Firebase miễn phí
     rồi dán cấu hình web app vào đây (xem hướng dẫn từng bước trong README.md).
   Các khóa này được phép công khai; dữ liệu được bảo vệ bằng Firestore Security Rules trong README. */
window.XUEXI_CONFIG = {
  firebase: {
    apiKey: "AIzaSyD_4C96PQT-F2ejBKgp6kxdBEZXRVPF0WE",
    authDomain: "vanh-xuexi.firebaseapp.com",
    projectId: "vanh-xuexi",
    appId: "1:1052280194439:web:e51b28619abd1c7b037f22"
  }
};
