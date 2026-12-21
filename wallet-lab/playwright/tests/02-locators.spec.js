const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('asha@walletlab.test');
  await page.getByLabel('Password').fill('Wallet@2026');
  await page.getByRole('button', { name: 'Sign in' , exact: true }).click();
  await expect(page.getByTestId('welcome')).toHaveText('Welcome back, Asha');
});


test('find elements the way users do', async ({ page }) => {
  // Role + name: what a user perceives (and screen readers announce).
  await expect(page.getByRole('heading', { name: 'Send money' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send money' })).toBeEnabled();

  // Label: form fields by their visible label.
  await expect(page.getByLabel('Amount (₹)')).toBeEmpty();

  // Test ID: a stable contract between app and tests.
  await expect(page.getByTestId('txn-row')).toHaveCount(3);

  // Scope: one row, found by its text, then checked inside.
  const meera = page.getByRole('row').filter({ hasText: 'From Meera Shah' });
  await expect(meera).toContainText('+₹2,500.00');
});
