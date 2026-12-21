# LUÂN HỒI — Hành Trình Chuyển Kiếp
Website giới thiệu board game dựa trên thiết kế **V5.1 Mystic Motion (2D)**.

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
