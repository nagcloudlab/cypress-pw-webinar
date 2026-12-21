# Wallet Lab: Playwright and Cypress labs

Wallet Lab is a small payments app for the webinar "Playwright & Cypress: Modern Web Test Automation Essentials".
It is a training sandbox: no real money, no database, and nothing is stored.

## What the app does

- **Sign in** at `/login` with the demo account `asha@walletlab.test` / `Wallet@2026`.
  The form checks the fields in the browser, then the server checks the password.
- **Dashboard** at `/` shows a welcome, the balance (₹25,000.00) and recent transactions.
- **Send money**: pick a payee, enter an amount and send. The server takes about 2 seconds.
  On success the balance drops, a new transaction row appears and a reference such as `PAY-4821` is shown.
- **Rules**: an amount is required, must be above zero, have at most two decimals, and be at most ₹10,000 per payment.
- **Trainer switch**: `/?trainer=balance-bug` deducts every payment twice. The `pw:defect` and `cy:defect` demos use it to fail on purpose.

## API

| Method | Path | Returns |
|---|---|---|
| POST | `/api/login` | 200 `{ user }`, 400 if a field is missing, 401 for a wrong password |
| GET | `/api/account` | `{ name, balance }` |
| GET | `/api/payees` | three payees |
| GET | `/api/transactions` | three transactions |
| POST | `/api/payments` | 201 `{ reference, payee, amount, status }` after about 2 s, 400 for a bad payee or amount |

Set `PAYMENT_DELAY_MS` to change the payment delay, for example `PAYMENT_DELAY_MS=6000 npm start`.

## Setup

```
npm install
npx playwright install chromium
npx cypress verify
npm start            # http://127.0.0.1:3000
```

## Labs (same numbers in both tools)

| # | Topic | Playwright | Cypress |
|---|---|---|---|
| 01 | Sign in and validate the landing page | `01-login.spec.js` | `01-login.cy.js` |
| 02 | Locators: role, label, test ID, scoping | `02-locators.spec.js` | `02-locators.cy.js` |
| 03 | Submit a payment, check success | `03-send-money.spec.js` | `03-send-money.cy.js` |
| 04 | Form validation, data-driven, boundary | `04-validation.spec.js` | `04-validation.cy.js` |
| 05 | Waiting for the outcome | `05-waiting.spec.js` | `05-waiting.cy.js` |
| 06 | API validation | `06-api.spec.js` (request fixture) | `06-api.cy.js` (cy.request) |
| 07 | Mocking the backend | `07-mocking.spec.js` (page.route) | `07-intercept.cy.js` (cy.intercept + fixture) |
| Defect | A failure to investigate | `defects/balance-defect.spec.js` | `defects/balance-defect.cy.js` |

## Commands

| Command | What it does |
|---|---|
| `npm run pw:ui` | Playwright UI mode |
| `npm run test:pw` | all Playwright labs, headless |
| `npm run pw:defect` then `npm run pw:report` | the deliberate failure, then the HTML report and trace |
| `npm run cy:open` | Cypress runner |
| `npm run test:cy` | all Cypress labs, headless (Electron) |
| `npm run cy:defect` | the deliberate failure, with a screenshot |

Playwright starts the app itself (`webServer` in its config). Cypress does not: run `npm start` first.

## Validation status (20 Dec 2026)

- All 20 Playwright lab tests passed, and the defect demo failed as intended (expected 23500, received 22000).
  This run used Playwright 1.66.1 with Google Chrome (`channel: 'chrome'`), not the bundled Chromium.
- The Cypress specs were written to match, but they were **not run**: the Cypress binary could not be downloaded in the build environment.
  Run `npm run test:cy` once before the webinar.
