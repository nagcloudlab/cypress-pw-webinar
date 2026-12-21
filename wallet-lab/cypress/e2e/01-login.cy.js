beforeEach(() => {
  cy.visit('/login');
});


it('a valid sign-in lands on the dashboard', () => {
  cy.get('[data-cy=login-email]').type('asha@walletlab.test');
  cy.get('[data-cy=login-password]').type('Wallet@2026');
  cy.contains('button', 'Sign in').click();

  cy.location('pathname').should('eq', '/');
  cy.contains('h1', 'Welcome back, Asha').should('be.visible');
  cy.get('[data-cy=balance]').should('have.text', '₹25,000.00');
});


it('empty fields show validation messages', () => {
  cy.contains('button', 'Sign in').click();
  cy.get('[data-cy=email-error]').should('have.text', 'Enter your email.');
  cy.get('[data-cy=password-error]').should('have.text', 'Enter your password.');
  cy.location('pathname').should('eq', '/login');
});


it('an invalid email is rejected in the browser', () => {
  cy.get('[data-cy=login-email]').type('asha@walletlab');
  cy.get('[data-cy=login-password]').type('Wallet@2026');
  cy.contains('button', 'Sign in').click();
  cy.get('[data-cy=email-error]').should('have.text', 'Enter a valid email address.');
});


it('a wrong password shows the server error', () => {
  cy.get('[data-cy=login-email]').type('asha@walletlab.test');
  cy.get('[data-cy=login-password]').type('wrong');
  cy.contains('button', 'Sign in').click();
  cy.get('[data-cy=login-error]').should('have.text', 'Email or password is incorrect.');
  cy.location('pathname').should('eq', '/login');
});
