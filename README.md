# MY APP

A Japanese daily-utility app with real-time shared calendar events, shopping lists, and chat. Shared data is stored in Firebase Cloud Firestore, so it remains available when the person who added it closes the app.

## First-time setup

1. Open the app and go to **Settings → 最初に設定する人はこちら**.
2. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/) and add a web app.
3. Enable **Authentication → Sign-in method → Anonymous**.
4. Create **Cloud Firestore** in production mode. In the **Rules** tab, paste the rules shown in the app and publish them.
5. In Authentication settings, add `tatsukifuuki-netizen.github.io` to **Authorized domains**.
6. Paste the web app's `firebaseConfig` into the app's setup page and connect.
7. In Settings, choose **LINEなどで招待** and send the link. Friends can join by opening it.

The Firebase web configuration is included in the invite link; it is not a private key. Firestore rules control access. Firebase has free usage limits; charges may apply if usage exceeds the free tier.

Personal notes, diary, and private lists remain stored only in the current browser. Shared data created in the previous P2P-only version is not automatically transferred to Firebase.

## Download and host

Download `my-app-standalone.zip`, extract it, and upload `index.html` plus `my-app-standalone.html` to a static HTTPS host such as GitHub Pages. For GitHub Pages, open repository **Settings → Pages**, choose branch `main` and folder `/(root)`, then save. Firebase loads from Google's CDN, so no additional JavaScript bundle is required.

- [Download app bundle (ZIP)](https://github.com/tatsukifuuki-netizen/my-app-standalone/raw/refs/heads/main/my-app-standalone.zip)
- [Open the repository](https://github.com/tatsukifuuki-netizen/my-app-standalone)
