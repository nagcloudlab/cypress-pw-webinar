beforeEach(() => {
  cy.visit('/login');
  cy.get('[data-cy=login-email]').type('asha@walletlab.test');
  cy.get('[data-cy=login-password]').type('Wallet@2026');
  cy.contains('button', 'Sign in').click();
  cy.get('[data-cy=welcome]').should('have.text', 'Welcome back, Asha');
});


it('DELIBERATE RED: a payment must be deducted once', () => {
  cy.visit('/?trainer=balance-bug');   // trainer switch: deducts twice
  cy.get('[data-cy=payee]').select('ravi');
  cy.get('[data-cy=amount]').type('1500');
  cy.contains('button', 'Send money').click();
  cy.get('[data-cy=payment-status]').should('contain.text', 'sent to Ravi Kumar');

  // Correct business expectation: 25,000 − 1,500 = 23,500.
  cy.get('[data-cy=balance]').should('have.attr', 'data-amount', '23500');
});
