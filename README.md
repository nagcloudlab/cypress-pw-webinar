# Cypress & Playwright: Modern Web Test Automation Essentials

Slides, demo app and labs for the live webinar (Monday 21 December 2026).

| Folder | What it is |
| --- | --- |
| `deck/` | The slide deck: open `deck/index.html` in a browser |
| `deck-engine/` | The offline engine the deck needs (scripts, styles, fonts) |
| `wallet-lab/` | Wallet Lab, a small payments app, plus the Cypress and Playwright labs |
| `async-await-demo.js` | A short promises / async-await demo: `node async-await-demo.js` |

## Open the slide deck

No install and no internet needed.

```
open deck/index.html          # macOS; or double-click the file
```

Keys:

- → / Space / click: next step
- ← / Shift + click: back
- F: full screen
- S: speaker window with notes
- O: overview
- ?: all shortcuts

## Run the app and the labs

You need Node.js 20 or newer.

```
cd wallet-lab
npm install
npx playwright install chromium
npm start                     # Wallet Lab on http://127.0.0.1:3000
```

Demo sign-in: `asha@walletlab.test` / `Wallet@2026` (a fake account in a sandbox app).

With the app running, open a second terminal in `wallet-lab/`:

```
npm run cy:open               # Cypress runner
npm run test:cy               # all Cypress labs, headless

npm run pw:ui                 # Playwright UI mode
npm run test:pw               # all Playwright labs, headless
npm run pw:report             # open the last HTML report
npm run pw:engines            # labs on Chromium, Firefox and WebKit
                              # (first: npx playwright install firefox webkit)
```

`npm run cy:defect` and `npm run pw:defect` run a deliberate product defect. They are meant to fail.

See `wallet-lab/README.md` for the app's rules and API.
