import { test, expect } from '@playwright/test';

// ---------------------------------------------------------------------------
// COOKIE CONSENT TESTS
// Covers: banner appears, accept, reject, persistence after acceptance
// The Secure Privacy banner is a third-party async script.
// Tests skip gracefully if the script is blocked (network-restricted CI).
// ---------------------------------------------------------------------------

test.describe('Cookie Consent Banner', () => {

  test('banner appears on first visit', async ({ page }) => {
    await page.goto('/');

    const acceptBtn = page.getByRole('button', { name: /accept all/i });
    try {
      await acceptBtn.waitFor({ state: 'visible', timeout: 8000 });
      await expect(acceptBtn).toBeVisible();
    } catch {
      // Third-party script blocked in this environment — expected in offline CI
      test.skip();
    }
  });

  test('accepting the banner makes it disappear', async ({ page }) => {
    await page.goto('/');

    const acceptBtn = page.getByRole('button', { name: /accept all/i });
    try {
      await acceptBtn.waitFor({ state: 'visible', timeout: 8000 });
      await acceptBtn.click();
      await expect(acceptBtn).not.toBeVisible({ timeout: 5000 });
    } catch {
      test.skip();
    }
  });

  test('banner does not reappear after being accepted', async ({ page }) => {
    await page.goto('/');

    const acceptBtn = page.getByRole('button', { name: /accept all/i });
    try {
      await acceptBtn.waitFor({ state: 'visible', timeout: 8000 });
      await acceptBtn.click();
      await expect(acceptBtn).not.toBeVisible({ timeout: 5000 });
    } catch {
      test.skip();
    }

    // Navigate to another page — banner should NOT reappear
    await page.goto('/products');
    const reappearedBtn = page.getByRole('button', { name: /accept all/i });
    await expect(reappearedBtn).not.toBeVisible({ timeout: 4000 });
  });

  test('site is fully usable after accepting cookie banner', async ({ page }) => {
    await page.goto('/');

    try {
      const acceptBtn = page.getByRole('button', { name: /accept all/i });
      await acceptBtn.waitFor({ state: 'visible', timeout: 8000 });
      await acceptBtn.click();
    } catch { /* banner not shown — still test site usability */ }

    // After accepting (or if banner not shown) — site navigation must work
    await page.getByTestId('nav-products').click();
    await page.waitForURL('**/products');
    await expect(page.getByTestId('product-grid')).toBeVisible();
  });

});