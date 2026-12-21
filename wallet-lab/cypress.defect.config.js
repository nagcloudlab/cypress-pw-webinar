// Runs the deliberately failing demo only.
const { defineConfig } = require('cypress');
const base = require('./cypress.config.js');
module.exports = defineConfig({ ...base, e2e: { ...base.e2e, specPattern: 'cypress/defects/**/*.cy.js' } });
