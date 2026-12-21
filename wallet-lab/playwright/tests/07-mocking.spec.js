const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('asha@walletlab.test');
  await page.getByLabel('Password').fill('Wallet@2026');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('welcome')).toHaveText('Welcome back, Asha');
});


test('a mocked success is fast and predictable', async ({ page }) => {
  await page.route('**/api/payments', route => route.fulfill({
    status: 201,
    json: { reference: 'PAY-0001', payee: 'Ravi Kumar', amount: 1500, status: 'SUCCESS' }
  }));
  const request = page.waitForRequest('**/api/payments');

  await page.getByLabel('Payee').selectOption('ravi');
  await page.getByLabel('Amount (₹)').fill('1500');
  await page.getByRole('button', { name: 'Send money' }).click();

  expect((await request).postDataJSON()).toMatchObject({ payeeId: 'ravi', amount: 1500 });
  await expect(page.getByTestId('payment-status'))
    .toHaveText('₹1,500.00 sent to Ravi Kumar. Reference PAY-0001.');
});


test('a failing payment service charges nothing', async ({ page }) => {
  await page.route('**/api/payments', route => route.fulfill({ status: 503, body: '' }));

  await page.getByLabel('Payee').selectOption('ravi');
  await page.getByLabel('Amount (₹)').fill('1500');
  await page.getByRole('button', { name: 'Send money' }).click();

  await expect(page.getByTestId('payment-status'))
    .toHaveText('Payment service is unavailable. Nothing was charged.');
  await expect(page.getByTestId('balance')).toHaveAttribute('data-amount', '25000');
  await expect(page.getByTestId('txn-row')).toHaveCount(3);
});


test('an empty history shows the empty state', async ({ page }) => {
  await page.route('**/api/transactions', route => route.fulfill({ json: [] }));
  await page.reload();
  await expect(page.getByTestId('txn-empty')).toHaveText('No transactions yet.');
});
