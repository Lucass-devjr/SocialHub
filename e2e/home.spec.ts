import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test('renders the landing page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('desenvolvedores');
  });

  test('has login and register links', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /entrar/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /criar conta/i })).toBeVisible();
  });

  test('navigates to login page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /entrar/i }).click();
    await expect(page).toHaveURL('/login');
  });

  test('navigates to register page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /criar conta/i }).click();
    await expect(page).toHaveURL('/register');
  });
});

test.describe('Auth Pages', () => {
  test('login page has form fields', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/senha/i)).toBeVisible();
  });

  test('register page has form fields', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByLabel(/nome completo/i)).toBeVisible();
    await expect(page.getByLabel(/username/i)).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/senha/i)).toBeVisible();
  });
});
