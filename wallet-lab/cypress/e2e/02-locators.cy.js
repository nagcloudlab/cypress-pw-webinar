beforeEach(() => {
  cy.visit('/login');
  cy.get('[data-cy=login-email]').type('asha@walletlab.test');
  cy.get('[data-cy=login-password]').type('Wallet@2026');
  cy.contains('button', 'Sign in').click();
  cy.get('[data-cy=welcome]').should('have.text', 'Welcome back, Asha');
});


it('find elements the way users do', () => {
  // Text inside a given element type: close to role + name.
  cy.contains('h2', 'Send money').should('be.visible');
  cy.contains('button', 'Send money').should('be.enabled');

  // Test ID: a stable contract between app and tests.
  cy.get('[data-cy=amount]').should('have.value', '');
  cy.get('[data-cy=txn-row]').should('have.length', 3);

  // Scope: one row, found by its text, then checked inside.
  cy.contains('[data-cy=txn-row]', 'From Meera Shah').within(() => {
    cy.contains('+₹2,500.00').should('be.visible');
  });
});
