# LUÂN HỒI — Hành Trình Chuyển Kiếp
Website giới thiệu board game dựa trên thiết kế **V5.3 Celestial Flight (2D)**.

## Chạy local
Không cần cài dependency. Chạy `python3 -m http.server 8000` trong thư mục chứa `index.html`, sau đó mở `http://localhost:8000`.

## Triển khai GitHub Pages
Publish từ branch chứa website và thư mục root ( / ) trong Settings → Pages → Build and deployment → Deploy from a branch. Các đường dẫn tài nguyên tương đối tương thích với project site.
Source: HTML + CSS + JavaScript thuần. Artwork WebP và font được lưu nội bộ để tránh phụ thuộc CDN.

## Cấu trúc
- `index.html`: Nội dung, cấu trúc và SEO cơ bản.
- `css/site.css`: Layout responsive, artwork và animation V5.
- `css/mystic.css`: Hoa văn, cảnh nền từ artwork, giao diện xem thẻ và hiệu ứng theo hệ.
- `js/mystic.js`: Hiệu ứng Canvas 2D theo từng thẻ, cõi, rút Cơ Duyên và Đại Giác Ngộ; chế độ giảm chuyển động.
- `js/site.js`: Chuyển cõi, modal thẻ, bộ lọc, rút Cơ Duyên, mô phỏng Đại Giác Ngộ và giảm chuyển động.
- `assets/images/`: Artwork gốc từ bản V5.
- `assets/fonts/`: Font từ bản V5.

Không sử dụng mô hình 3D hoặc phiên bản V6.

Hiệu ứng không dùng thư viện bên ngoài, Canvas chỉ chạy khi tương tác và tự dừng; tôn trọng nút dừng chuyển động và prefers-reduced-motion. Nội dung luật trò chơi của V5 được giữ nguyên.

## Đặt mua bộ bài
- Giá bán 350.000đ/bộ; miễn phí giao hàng; COD hoặc chuyển khoản sau xác nhận.
- `css/shop.css` và `js/shop.js`: khu vực mua hàng responsive, chọn số lượng, tổng tiền và biểu mẫu đặt mua chính thức.
- Biểu mẫu Google Forms được xuất bản cho khách truy cập, số lượng được điền trước. Người mua tự gửi dữ liệu qua Google Forms, không qua GitHub Pages. Google Forms chuyển phản hồi vào bảng tính riêng tư đã liên kết.
- Website không thu tiền, không chứa thông tin đơn hoặc thông tin tài khoản ngân hàng. Xác nhận đơn và thanh toán thực hiện thủ công.

## V5.3 Celestial Flight
- CSS cải thiện dấu tiếng Việt, khoảng đệm FAQ, khung cảnh Phật, hiệu ứng ánh sáng và sương nền.
- `js/celestial.js`: rồng phương Đông bay uốn lượn bằng Canvas 2D, vảy, bờm, sừng, móng, râu, ánh sáng; chỉ chạy khi khu vực hero đang hiển thị. Tôn trọng prefers-reduced-motion và nút tạm dừng.
- Góp ý sử dụng Google Forms đã xuất bản; người chơi có thể gửi ẩn danh, phản hồi về Google Sheets riêng tư của nhà phát triển. Nội dung mua hàng và luật trò chơi giữ nguyên.

## V5.4 — Adaptive Mobile
- Bố cục riêng cho điện thoại 320–650px, menu gọn cho tablet, điều hướng cảm ứng 44px, safe-area iOS, thanh mua nhanh chỉ xuất hiện ngoài hero/checkout/góp ý/dialog. Danh sách cõi vuốt ngang; thẻ, đồng hồ điểm và form vẫn giữ đầy đủ dữ liệu.
- Hero có crop artwork WebP riêng cho điện thoại và desktop; bản 300px cho preview thẻ và ảnh minh họa nén nhẹ. Ảnh gốc phục vụ modal xem chi tiết. Font WOFF2 nội bộ giữ đầy đủ dấu tiếng Việt; preload 2 font quan trọng.
- Hiệu ứng nền được tạo khi gần viewport, giảm số particle, bỏ parallax/blur trên cảm ứng, giới hạn Canvas 30 fps trên điện thoại và 20 fps ở chế độ tiết kiệm. Dragon tự giảm độ chi tiết nếu chi phí vẽ cao; dừng ngoài viewport, khi mở modal hoặc chuyển tab. Tôn trọng Reduce Motion và Data Saver. Không dùng thêm framework.
- Giữ nguyên toàn bộ nội dung luật, giá 350.000đ và luồng Google Forms (không đổi Sheet nhận đơn/góp ý).
