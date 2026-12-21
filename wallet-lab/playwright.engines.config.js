// Same labs on three browser engines: Chromium, Firefox and WebKit.
// First install the extra browsers: npx playwright install firefox webkit
const { devices } = require('@playwright/test');
const base = require('./playwright.config');

module.exports = {
  ...base,
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } }
  ]
};
