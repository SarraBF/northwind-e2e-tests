import { test, expect } from '@playwright/test';

async function acceptCookiesIfPresent(page: any) {
  try {
    const btn = page.getByRole('button', { name: /accept all/i });
    await btn.waitFor({ state: 'visible', timeout: 6000 });
    await btn.click();
  } catch {}
}

async function addProduct(page: any) {
  await page.goto('/products/leather-card-holder');
  await acceptCookiesIfPresent(page);

  await expect(page.getByTestId('add-to-cart')).toBeEnabled();
  await page.getByTestId('add-to-cart').click();

  await expect(page.getByTestId('toast')).toContainText('Added');
}

test.describe('Cart Page', () => {

  test('cart page shows line items and subtotal', async ({ page }) => {
    await addProduct(page);
    await page.goto('/cart');

    const cart = page.getByTestId('cart-line-list');

    await expect(cart).toBeVisible();
    await expect(
      cart.getByTestId('cart-line-leather-card-holder')
    ).toBeVisible();

    await expect(
      page.getByTestId('summary-subtotal')
    ).toContainText('$35');
  });

  test('updating quantity updates total', async ({ page }) => {
    await addProduct(page);
    await page.goto('/cart');

    const cart = page.getByTestId('cart-line-list');

    await cart
      .getByTestId('cart-line-leather-card-holder-qty-increment')
      .click();

    await expect(
      cart.getByTestId('cart-line-leather-card-holder-qty-value')
    ).toHaveValue('2');

    await expect(
      cart.getByTestId('cart-line-total-leather-card-holder')
    ).toContainText('$70');
  });

  test('removing item empties cart', async ({ page }) => {
    await addProduct(page);
    await page.goto('/cart');

    const cart = page.getByTestId('cart-line-list');

    await cart
      .getByTestId('cart-line-remove-leather-card-holder')
      .click();

    await expect(
      page.getByTestId('cart-empty')
    ).toBeVisible();
  });

  test('free shipping notice below threshold', async ({ page }) => {
    await addProduct(page);
    await page.goto('/cart');

    await expect(
      page.getByTestId('free-shipping-notice')
    ).toBeVisible();
  });

  test('free shipping unlocked above threshold', async ({ page }) => {
    await addProduct(page);

    await page.goto('/products/canvas-tote-bag');
    await page.getByTestId('add-to-cart').click();

    await page.goto('/cart');

    await expect(
      page.getByTestId('free-shipping-unlocked')
    ).toBeVisible();

    await expect(
      page.getByTestId('summary-shipping')
    ).toContainText('Free');
  });

});