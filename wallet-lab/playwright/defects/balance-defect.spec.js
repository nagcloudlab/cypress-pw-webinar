const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('asha@walletlab.test');
  await page.getByLabel('Password').fill('Wallet@2026');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('welcome')).toHaveText('Welcome back, Asha');
});


test('DELIBERATE RED: a payment must be deducted once', async ({ page }) => {
  await page.goto('/?trainer=balance-bug');   // trainer switch: deducts twice
  await page.getByLabel('Payee').selectOption('ravi');
  await page.getByLabel('Amount (₹)').fill('1500');
  await page.getByRole('button', { name: 'Send money' }).click();
  await expect(page.getByTestId('payment-status')).toContainText('sent to Ravi Kumar');

  // Correct business expectation: 25,000 − 1,500 = 23,500.
  await expect(page.getByTestId('balance')).toHaveAttribute('data-amount', '23500');
});
