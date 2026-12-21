beforeEach(() => {
  cy.visit('/login');
  cy.get('[data-cy=login-email]').type('asha@walletlab.test');
  cy.get('[data-cy=login-password]').type('Wallet@2026');
  cy.contains('button', 'Sign in').click();
  cy.get('[data-cy=welcome]').should('have.text', 'Welcome back, Asha');
});


it('wait for the outcome, not for time', () => {
  cy.get('[data-cy=payee]').select('power');
  cy.get('[data-cy=amount]').type('1850');
  cy.contains('button', 'Send money').click();

  // While the server works (about 2 s), the UI shows progress.
  cy.get('[data-cy=send-button]').should('be.disabled').and('have.text', 'Processing…');
  cy.get('[data-cy=payment-status]').should('have.text', 'Processing payment…');

  // No cy.wait(2000): the query and assertion retry until the result arrives.
  cy.get('[data-cy=payment-status]').should('contain.text', 'sent to City Power Ltd');
  cy.get('[data-cy=send-button]').should('be.enabled');
});
