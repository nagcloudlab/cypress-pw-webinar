const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('asha@walletlab.test');
  await page.getByLabel('Password').fill('Wallet@2026');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('welcome')).toHaveText('Welcome back, Asha');
});


const cases = [
  { amount: '',         message: 'Enter an amount.' },
  { amount: '0',        message: 'Enter an amount greater than zero.' },
  { amount: '12.345',   message: 'Use at most two decimal places.' },
  { amount: '10000.01', message: 'The limit per payment is ₹10,000.' }
];


for (const c of cases) {

  test(`amount "${c.amount}" is rejected`, async ({ page }) => {
    await page.getByLabel('Payee').selectOption('meera');
    await page.getByLabel('Amount (₹)').fill(c.amount);
    await page.getByRole('button', { name: 'Send money' }).click();
    await expect(page.getByTestId('amount-error')).toHaveText(c.message);
    await expect(page.getByTestId('balance')).toHaveAttribute('data-amount', '25000');
  });

}


test('a payee is required', async ({ page }) => {
  await page.getByLabel('Amount (₹)').fill('100');
  await page.getByRole('button', { name: 'Send money' }).click();
  await expect(page.getByTestId('payee-error')).toHaveText('Choose a payee.');
});


test('exactly ₹10,000 is accepted (boundary)', async ({ page }) => {
  await page.getByLabel('Payee').selectOption('meera');
  await page.getByLabel('Amount (₹)').fill('10000');
  await page.getByRole('button', { name: 'Send money' }).click();
  await expect(page.getByTestId('payment-status')).toContainText('₹10,000.00 sent to Meera Shah');
  await expect(page.getByTestId('balance')).toHaveAttribute('data-amount', '15000');
});
