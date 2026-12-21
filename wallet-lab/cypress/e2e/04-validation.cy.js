beforeEach(() => {
  cy.visit('/login');
  cy.get('[data-cy=login-email]').type('asha@walletlab.test');
  cy.get('[data-cy=login-password]').type('Wallet@2026');
  cy.contains('button', 'Sign in').click();
  cy.get('[data-cy=welcome]').should('have.text', 'Welcome back, Asha');
});


const cases = [
  { amount: '',         message: 'Enter an amount.' },
  { amount: '0',        message: 'Enter an amount greater than zero.' },
  { amount: '12.345',   message: 'Use at most two decimal places.' },
  { amount: '10000.01', message: 'The limit per payment is ₹10,000.' }
];

cases.forEach(c => {
  it(`amount "${c.amount}" is rejected`, () => {
    cy.get('[data-cy=payee]').select('meera');
    if (c.amount) cy.get('[data-cy=amount]').type(c.amount);
    cy.contains('button', 'Send money').click();
    cy.get('[data-cy=amount-error]').should('have.text', c.message);
    cy.get('[data-cy=balance]').should('have.attr', 'data-amount', '25000');
  });
});


it('a payee is required', () => {
  cy.get('[data-cy=amount]').type('100');
  cy.contains('button', 'Send money').click();
  cy.get('[data-cy=payee-error]').should('have.text', 'Choose a payee.');
});


it('exactly ₹10,000 is accepted (boundary)', () => {
  cy.get('[data-cy=payee]').select('meera');
  cy.get('[data-cy=amount]').type('10000');
  cy.contains('button', 'Send money').click();
  cy.get('[data-cy=payment-status]').should('contain.text', '₹10,000.00 sent to Meera Shah');
  cy.get('[data-cy=balance]').should('have.attr', 'data-amount', '15000');
});
