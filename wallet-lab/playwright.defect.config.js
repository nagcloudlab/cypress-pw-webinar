// Runs the deliberately failing demo only. It is outside the normal testDir.
const base = require('./playwright.config.js');
module.exports = { ...base, testDir: './playwright/defects' };
