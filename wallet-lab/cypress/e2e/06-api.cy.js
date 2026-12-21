// cy.request calls the API directly: no page, no UI.
it('the payees API returns three payees', () => {
  cy.request('/api/payees').then(response => {
    expect(response.status).to.eq(200);
    expect(response.body).to.have.length(3);
    expect(response.body[0]).to.include({ id: 'ravi', name: 'Ravi Kumar' });
  });
});


it('a valid payment returns 201 and a reference', () => {
  cy.request('POST', '/api/payments', { payeeId: 'ravi', amount: 1500 }).then(response => {
    expect(response.status).to.eq(201);
    expect(response.body).to.include({ payee: 'Ravi Kumar', amount: 1500, status: 'SUCCESS' });
    expect(response.body.reference).to.match(/^PAY-\d{4}$/);
  });
});


it('an amount over the limit is rejected with 400', () => {
  cy.request({
    method: 'POST', url: '/api/payments', failOnStatusCode: false,
    body: { payeeId: 'ravi', amount: 10000.01 }
  }).then(response => {
    expect(response.status).to.eq(400);
    expect(response.body).to.deep.eq({ error: 'Amount must be between ₹0.01 and ₹10,000.' });
  });
});


it('the login API rejects a wrong password with 401', () => {
  cy.request({
    method: 'POST', url: '/api/login', failOnStatusCode: false,
    body: { email: 'asha@walletlab.test', password: 'wrong' }
  }).its('status').should('eq', 401);
});
