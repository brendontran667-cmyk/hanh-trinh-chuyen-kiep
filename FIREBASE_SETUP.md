# Firebase backend setup (Luân Hồi)

The website uses Firebase Authentication and Cloud Firestore. Firestore is enabled in `asia-southeast1` (Singapore). Cloud Storage is not yet enabled because this project is on the Spark plan.

## Project configuration
1. The Firebase Web App config for `hanhtrinhchuyenkiep` is in `js/firebase-client-config.js`. It is browser configuration and is expected to be public. Never add a service-account key to this repository.
2. Email/Password Authentication is enabled in Firebase.
3. Firestore Rules were published in the Firebase Console. They allow public reads of `public/site`, restrict writes to authenticated users with the custom claim `{ "admin": true }`, and deny all other access.
4. To use the admin page at `/admin.html`, create the administrator user in Firebase Authentication and grant that user the `admin` custom claim using a trusted Firebase Admin SDK environment. Do not place Admin SDK credentials in the website or repository.
5. Add the production site hostname to Authentication > Settings > Authorized domains if Firebase rejects sign-in from that hostname.

## Site content
- The public page reads `public/site` for base price, sale price, sale label, and team profiles.
- The admin page signs in with Firebase Authentication and saves those values to Firestore.
- Team photo upload uses Firebase Storage. It remains unavailable until Storage is created after upgrading the project to Blaze. This upgrade can add usage-based charges, so it requires the project owner's decision.
- Order submissions continue through the existing Google Sheets order form. This static frontend does not yet have a server-side order processor.

## Deployment
- GitHub Pages remains the public static host.
- `firebase.json` is prepared for optional Firebase Hosting deployment, but Firebase Hosting has not been deployed from this environment because Firebase CLI is not authenticated here.
