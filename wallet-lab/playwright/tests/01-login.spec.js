const { test, expect } = require('@playwright/test'); // cjs/ esm

test.beforeEach(async ({ page }) => {
  await page.goto('/login'); 
});


test('a valid sign-in lands on the dashboard', async ({ page }) => {
  await page.getByLabel('Email').fill('asha@walletlab.test');
  await page.getByLabel('Password').fill('Wallet@2026');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: 'Welcome back, Asha' })).toBeVisible();
  await expect(page.getByTestId('balance')).toHaveText('₹25,000.00');
});


test('empty fields show validation messages', async ({ page }) => {
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('email-error')).toHaveText('Enter your email.');
  await expect(page.getByTestId('password-error')).toHaveText('Enter your password.');
  await expect(page).toHaveURL('/login');
});


test('an invalid email is rejected in the browser', async ({ page }) => {
  await page.getByLabel('Email').fill('asha@walletlab');
  await page.getByLabel('Password').fill('Wallet@2026');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByTestId('email-error')).toHaveText('Enter a valid email address.');
});


test('a wrong password shows the server error', async ({ page }) => {
  await page.getByLabel('Email').fill('asha@walletlab.test');
  await page.getByLabel('Password').fill('wrong');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toHaveText('Email or password is incorrect.');
  await expect(page).toHaveURL('/login');
});
