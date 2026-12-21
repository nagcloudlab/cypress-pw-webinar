const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('asha@walletlab.test');
  await page.getByLabel('Password').fill('Wallet@2026');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('welcome')).toHaveText('Welcome back, Asha');
});


test('wait for the outcome, not for time', async ({ page }) => {
  await page.getByLabel('Payee').selectOption('power');
  await page.getByLabel('Amount (₹)').fill('1850');
  await page.getByRole('button', { name: 'Send money' }).click();

  // While the server works (about 2 s), the UI shows progress.
  const button = page.getByTestId('send-button');
  await expect(button).toBeDisabled();
  await expect(button).toHaveText('Processing…');
  await expect(page.getByTestId('payment-status')).toHaveText('Processing payment…');

  // No sleep: this assertion retries until the result arrives.
  await expect(page.getByTestId('payment-status')).toContainText('sent to City Power Ltd');
  await expect(button).toBeEnabled();
});
