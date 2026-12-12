# MY APP

The app's shared calendar, shopping list, and chat use a Cloudflare Worker and Durable Objects. The server keeps data after everyone closes the app and delivers chat updates over WebSockets. Users you invite do not need Firebase or their own server setup.

## Set up the free server once

This deploys the server under your Cloudflare account. You need to approve the first deployment; after that, people only open the app link.

1. Make a free account at [Cloudflare](https://dash.cloudflare.com/sign-up).
2. Install Node.js on your computer, then download this repository as a ZIP and extract it.
3. Open a terminal in the extracted folder and run:

   ```sh
   npx wrangler login
   npm install
   npm run deploy
   ```

4. Approve Cloudflare's login and deployment prompts. Cloudflare prints an address ending in `.workers.dev`. Open that address to use the app.
5. In the app, choose **Settings → 最初に設定する人はこちら → 共有ルームを作る**, then send the invite link to friends in LINE.

To join a different group later, open **Settings → 共有グループを切り替える** and enter its invite code. Leaving only disconnects this device; it does not delete the old group's data or invite code.

The deployment includes the website and its storage server. Do not use the GitHub Pages address for sharing; it is only a static copy and cannot store the room data. Updating `main` on GitHub does not automatically update the Worker unless you connect GitHub Builds in Cloudflare; otherwise repeat `npm run deploy` after downloading the newest files.

[Download the complete app ZIP](https://github.com/tatsukifuuki-netizen/my-app-standalone/raw/refs/heads/main/my-app-standalone.zip)

## Important

Cloudflare provides a free usage allowance, not unlimited hosting. Charges or service limits may apply if usage exceeds the free allowance. Anyone with the room invite link can read and change that room's shared data, so only send it to people you trust. Role labels in the app do not enforce server-side access restrictions. Personal notes and diaries remain in the current browser.

The previous Firebase/P2P room data is not automatically transferred.
