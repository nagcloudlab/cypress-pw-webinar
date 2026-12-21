const { test, expect } = require('@playwright/test');

// The request fixture calls the API directly: no browser page.
test('the payees API returns three payees', async ({ request }) => {
  const response = await request.get('/api/payees');
  expect(response.status()).toBe(200);
  const payees = await response.json();
  expect(payees).toHaveLength(3);
  expect(payees[0]).toMatchObject({ id: 'ravi', name: 'Ravi Kumar' });
});


test('a valid payment returns 201 and a reference', async ({ request }) => {
  const response = await request.post('/api/payments', { data: { payeeId: 'ravi', amount: 1500 } });
  expect(response.status()).toBe(201);
  const body = await response.json();
  expect(body).toMatchObject({ payee: 'Ravi Kumar', amount: 1500, status: 'SUCCESS' });
  expect(body.reference).toMatch(/^PAY-\d{4}$/);
});


test('an amount over the limit is rejected with 400', async ({ request }) => {
  const response = await request.post('/api/payments', { data: { payeeId: 'ravi', amount: 10000.01 } });
  expect(response.status()).toBe(400);
  expect(await response.json()).toEqual({ error: 'Amount must be between ₹0.01 and ₹10,000.' });
});


test('the login API rejects a wrong password with 401', async ({ request }) => {
  const response = await request.post('/api/login', { data: { email: 'asha@walletlab.test', password: 'wrong' } });
  expect(response.status()).toBe(401);
});
