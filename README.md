# Luân Hồi – Hành trình chuyển kiếp (V6)

Website mới được xây dựng độc lập từ thiết kế V4. HTML trình bày nội dung tĩnh, một stylesheet CSS duy nhất cho trang công khai, một JavaScript dành cho tương tác; không dùng bộ motion/layout cũ. Các section luôn nằm trong luồng tài liệu. Canvas rồng cố định, không reparent; dừng render khi hết tương tác, tab ẩn hoặc tắt motion. Card artwork dùng WebP, ảnh ngoài màn hình lazy load.

- Public: index.html, css/reborn.css, js/reborn.js, js/firebase-public-v6.js
- Admin: admin.html, css/admin-v6.css, js/admin-v6.js. Giữ Firebase Authentication custom claim admin, Firestore public/site, Storage team và config hiện có.
- Mua hàng và góp ý: Google Forms hiện hữu, biểu mẫu nhúng khi mở, có liên kết dự phòng và số lượng điền sẵn. Miễn phí vận chuyển; COD/chuyển khoản sau xác nhận.
- Nội dung luật: giữ nội dung hướng dẫn FINAL đang công bố; không tự thay đổi cân bằng game.
- Kiểm tra: tests/layout-v6.cjs, Chromium và WebKit, 320–1920px. GitHub Pages deploy từ main.

Để xem local: python3 -m http.server 8123

V6.2: Trang mở đầu giữ anchor #gioi-thieu (giới thiệu chi tiết ở #the-gioi). Ánh sáng và hạt linh khí chỉ animate trong section đang thấy; hiệu ứng thẻ theo màu; rồng điều hướng giới hạn vận tốc và độ cong giữa từng đốt, cổ dùng chung tiếp tuyến với thân.
