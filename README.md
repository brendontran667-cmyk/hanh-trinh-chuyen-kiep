# LUÂN HỒI — Hành Trình Chuyển Kiếp
Website giới thiệu board game dựa trên thiết kế **V5 Motion (2D)**.

## Chạy local
Không cần cài dependency. Chạy `python3 -m http.server 8000` trong thư mục chứa `index.html`, sau đó mở `http://localhost:8000`.

## Triển khai GitHub Pages
Publish từ branch chứa website và thư mục root ( / ) trong Settings → Pages → Build and deployment → Deploy from a branch. Các đường dẫn tài nguyên tương đối tương thích với project site.
Source: HTML + CSS + JavaScript thuần. Artwork WebP và font được lưu nội bộ để tránh phụ thuộc CDN.

## Cấu trúc
- `index.html`: Nội dung, cấu trúc và SEO cơ bản.
- `css/site.css`: Layout responsive, artwork và animation V5.
- `js/site.js`: Chuyển cõi, modal thẻ, bộ lọc, rút Cơ Duyên, mô phỏng Đại Giác Ngộ và giảm chuyển động.
- `assets/images/`: Artwork gốc từ bản V5.
- `assets/fonts/`: Font từ bản V5.

Không sử dụng mô hình 3D hoặc phiên bản V6.
