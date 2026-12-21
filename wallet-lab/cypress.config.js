const { defineConfig } = require('cypress');

module.exports = defineConfig({
  defaultCommandTimeout: 4000,
  retries: 0,
  video: false,
  screenshotOnRunFailure: true,
  e2e: {
    baseUrl: 'http://127.0.0.1:3000',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: false,
    fixturesFolder: 'cypress/fixtures',
    testIsolation: true
  }
});
