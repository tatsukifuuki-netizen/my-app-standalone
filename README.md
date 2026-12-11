# MY APP

A Japanese single-page daily utility app with real-time peer-to-peer sharing. No database or Firebase project setup is required.

## Download and run

1. Select **Code → Download ZIP** above and extract it, or download `my-app-standalone.html` and `trystero.bundle.js` into the same folder.
2. Open `my-app-standalone.html` from an HTTPS-hosted website. The P2P library is loaded from the adjacent JS file.
3. In **Settings**, create a room, then tap **LINEなどで招待** to send the invite link using your phone's share menu.

For browser security and cross-device sharing, host both files together on GitHub Pages or another HTTPS static host. Invite links open the app and join the same room automatically. P2P signaling requires an internet connection and may be restricted by some networks. Shared state is retained while at least one peer keeps the room online; this is not durable cloud storage.

Personal notes, diary, and private lists remain stored only in the current browser.

## Direct download

- [Download app bundle (ZIP)](https://github.com/tatsukifuuki-netizen/my-app-standalone/raw/refs/heads/main/my-app-standalone.zip)
- [Open app HTML](https://github.com/tatsukifuuki-netizen/my-app-standalone/blob/main/my-app-standalone.html)
- [Download P2P library](https://github.com/tatsukifuuki-netizen/my-app-standalone/raw/refs/heads/main/trystero.bundle.js)
