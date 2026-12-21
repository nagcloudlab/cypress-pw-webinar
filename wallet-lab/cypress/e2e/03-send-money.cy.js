beforeEach(() => {
  cy.visit('/login');
  cy.get('[data-cy=login-email]').type('asha@walletlab.test');
  cy.get('[data-cy=login-password]').type('Wallet@2026');
  cy.contains('button', 'Sign in').click();
  cy.get('[data-cy=welcome]').should('have.text', 'Welcome back, Asha');
});


it('a payment succeeds and updates balance and history', () => {
  cy.get('[data-cy=payee]').select('ravi');
  cy.get('[data-cy=amount]').type('1500');
  cy.get('[data-cy=note]').type('Rent share');
  cy.contains('button', 'Send money').click();

  cy.get('[data-cy=payment-status]')
    .invoke('text').should('match', /^₹1,500.00 sent to Ravi Kumar\. Reference PAY-\d{4}\.$/);
  cy.get('[data-cy=balance]').should('have.attr', 'data-amount', '23500');

  cy.get('[data-cy=txn-row]').should('have.length', 4)
    .first().should('contain.text', 'To Ravi Kumar').and('contain.text', '−₹1,500.00');
});
