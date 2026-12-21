const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('asha@walletlab.test');
  await page.getByLabel('Password').fill('Wallet@2026');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('welcome')).toHaveText('Welcome back, Asha');
});


test('a payment succeeds and updates balance and history', async ({ page }) => {
  await page.getByLabel('Payee').selectOption('ravi');
  await page.getByLabel('Amount (₹)').fill('1500');
  await page.getByLabel('Note (optional)').fill('Rent share');
  await page.getByRole('button', { name: 'Send money' }).click();

  await expect(page.getByTestId('payment-status'))
    .toHaveText(/^₹1,500.00 sent to Ravi Kumar\. Reference PAY-\d{4}\.$/);
  await expect(page.getByTestId('balance')).toHaveAttribute('data-amount', '23500');

  const rows = page.getByTestId('txn-row');
  await expect(rows).toHaveCount(4);
  await expect(rows.first()).toContainText('To Ravi Kumar');
  await expect(rows.first()).toContainText('−₹1,500.00');
});
