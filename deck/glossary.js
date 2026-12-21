/* Glossary for "Playwright & Cypress: Modern Web Test Automation Essentials" (single source for the G panel). */
Deck.glossary([
  { term: 'Locator', short: 'a way to find an element', def: 'A description of how to find an element. Playwright resolves it again every time it is used, so it survives re-renders.', example: "page.getByLabel('Amount (₹)')" },
  { term: 'Test ID', short: 'a stable hook for tests', def: 'An attribute added for tests that stays stable when text or layout changes.', example: 'data-testid and data-cy on the same element' },
  { term: 'Actionability', short: 'ready to be acted on', def: 'Checks a tool makes before an action: visible, stable, enabled and able to receive the event.', example: 'click waits until Send money is enabled' },
  { term: 'Web-first assertion', short: 'a Playwright assertion that retries', def: 'An expect on a locator that re-checks until it passes or the timeout ends.', example: "await expect(status).toContainText('sent')" },
  { term: 'Retry-ability', short: 'Cypress re-runs queries and assertions', def: 'A Cypress query and the assertions after it re-run until the assertions pass or the timeout ends. Actions run once.', example: "cy.get('[data-cy=balance]').should(…)" },
  { term: 'Command queue', short: 'Cypress runs commands later, in order', def: 'When a Cypress test function runs, it only queues commands. The runner then executes them one at a time.', example: 'cy.visit, cy.get, cy.click' },
  { term: 'Subject', short: 'what one cy command yields to the next', def: 'The value a Cypress command passes along the chain, such as an element or a response.', example: "cy.get('row') yields the rows" },
  { term: 'Browser context', short: 'a fresh, isolated browser session', def: 'A Playwright session with its own cookies and storage, like a new browser profile. Each test gets one.', example: 'sessionStorage starts empty in every test' },
  { term: 'Fixture', short: 'a ready-made test input', def: 'Playwright: a test argument such as page or request. Cypress: a data file used as a stub response.', example: 'cypress/fixtures/payment-success.json' },
  { term: 'Mock', short: 'a fake response', def: 'A response the test returns instead of calling the real server, to make a case fast, predictable or reachable.', example: 'a 503 from /api/payments' },
  { term: 'Alias', short: 'a Cypress name to wait on', def: 'A name given to a command or intercept with .as(), used later with cy.wait or cy.get.', example: "cy.wait('@pay')" },
  { term: 'Trace', short: 'a recording of a Playwright test', def: 'A file with every action, DOM snapshot, network call and console message of a test run.', example: 'npm run pw:report, then open the trace' },
  { term: 'Headless', short: 'a browser with no window', def: 'A browser that runs without a visible window, as in CI.', example: 'npm run test:pw' },
  { term: 'Flaky test', short: 'passes and fails on the same code', def: 'A test whose result changes between runs although the code did not change. Usually timing, data or environment.', example: 'a fixed sleep shorter than a slow server' },
]);
