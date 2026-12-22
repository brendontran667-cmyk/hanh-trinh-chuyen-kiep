# Firebase backend setup (Luân Hồi)

The website uses Firebase Authentication and Cloud Firestore. Firestore is enabled in `asia-southeast1` (Singapore). The original setup did not provision Cloud Storage on the Spark plan. Team avatar uploads now work without a Storage bucket.

## Project configuration
1. The Firebase Web App config for `hanhtrinhchuyenkiep` is in `js/firebase-client-config.js`. It is browser configuration and is expected to be public. Never add a service-account key to this repository.
2. Email/Password Authentication is enabled in Firebase.
3. Firestore Rules were published in the Firebase Console. They allow public reads of `public/site`, restrict writes to authenticated users with the custom claim `{ "admin": true }`, and deny all other access.
4. To use the admin page at `/admin.html`, create the administrator user in Firebase Authentication and grant that user the `admin` custom claim using a trusted Firebase Admin SDK environment. Do not place Admin SDK credentials in the website or repository.
5. Add the production site hostname to Authentication > Settings > Authorized domains if Firebase rejects sign-in from that hostname.

## Site content
- The public page reads `public/site` for base price, sale price, sale label, and team profiles.
- The admin page signs in with Firebase Authentication and saves those values to Firestore.
- Team photo upload creates a browser-compressed square thumbnail (WebP or JPEG), at most 24,000 characters, and saves it in the existing team[].photo field of public/site. Existing HTTPS photo links remain supported. Keep the full site payload below 820 KB and team size at most 30; no rules or billing changes are required. The public page listens for changes to this document.
- Order submissions continue through the existing Google Sheets order form. This static frontend does not yet have a server-side order processor.

## Deployment
- GitHub Pages remains the public static host.
- `firebase.json` is prepared for optional Firebase Hosting deployment, but Firebase Hosting has not been deployed from this environment because Firebase CLI is not authenticated here.

## V7.0 — kho hàng

Giữ nguyên project Firebase hiện tại, Firebase Auth và `public/site`. Kho chỉ cho admin có custom claim `admin: true`. Trong Firebase Console > Firestore Database > Rules, publish nội dung file `firestore.rules` mới (kiểm tra và sao lưu rules đang chạy trước). Hoặc từ thư mục repo, khi đã đăng nhập Firebase CLI: `firebase deploy --only firestore:rules --project hanhtrinhchuyenkiep`. Không cần tạo collection thủ công. Sau khi publish, mở Admin > Kho hàng và nhập số bộ tồn thực tế như giao dịch nhập đầu tiên. Không tự tạo tồn kho 100. Kho không được đồng bộ Google Forms; mỗi lần giao hàng phải ghi nhận xuất kho. Cơ Duyên ngày được lưu riêng từng trình duyệt, không cần Firebase.
