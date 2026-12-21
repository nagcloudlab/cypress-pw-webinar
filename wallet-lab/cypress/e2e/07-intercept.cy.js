beforeEach(() => {
  cy.visit('/login');
  cy.get('[data-cy=login-email]').type('asha@walletlab.test');
  cy.get('[data-cy=login-password]').type('Wallet@2026');
  cy.contains('button', 'Sign in').click();
  cy.get('[data-cy=welcome]').should('have.text', 'Welcome back, Asha');
});


it('a stubbed success is fast and predictable', () => {
  cy.intercept('POST', '/api/payments', { statusCode: 201, fixture: 'payment-success.json' }).as('pay');

  cy.get('[data-cy=payee]').select('ravi');
  cy.get('[data-cy=amount]').type('1500');
  cy.contains('button', 'Send money').click();

  cy.wait('@pay').its('request.body').should('deep.include', { payeeId: 'ravi', amount: 1500 });
  cy.get('[data-cy=payment-status]')
    .should('have.text', '₹1,500.00 sent to Ravi Kumar. Reference PAY-0001.');
});


it('a failing payment service charges nothing', () => {
  cy.intercept('POST', '/api/payments', { statusCode: 503, body: '' }).as('pay');

  cy.get('[data-cy=payee]').select('ravi');
  cy.get('[data-cy=amount]').type('1500');
  cy.contains('button', 'Send money').click();
  cy.wait('@pay');

  cy.get('[data-cy=payment-status]')
    .should('have.text', 'Payment service is unavailable. Nothing was charged.');
  cy.get('[data-cy=balance]').should('have.attr', 'data-amount', '25000');
  cy.get('[data-cy=txn-row]').should('have.length', 3);
});


it('an empty history shows the empty state', () => {
  cy.intercept('GET', '/api/transactions', []).as('txns');
  cy.reload();
  cy.wait('@txns');
  cy.get('[data-cy=txn-empty]').should('have.text', 'No transactions yet.');
});
