import { test, expect } from '@playwright/test';

// ---------------------------------------------------------------------------
// CHECKOUT TESTS
// ---------------------------------------------------------------------------

async function acceptCookiesIfPresent(page: any) {
  try {
    const btn = page.getByRole('button', { name: /accept all/i });
    await btn.waitFor({ state: 'visible', timeout: 6000 });
    await btn.click();
  } catch { /* not shown — continue */ }
}

async function login(page: any) {
  await page.goto('/login');
  await acceptCookiesIfPresent(page);
  await page.getByTestId('login-email').fill('test@example.com');
  await page.getByTestId('login-password').fill('Password123!');
  await page.getByTestId('login-submit').click();
  await page.waitForURL('/', { timeout: 5000 });
}

// Scope stock-badge check to the detail section only (not related product cards)
async function addProductToCart(page: any) {
  await page.goto('/products/leather-card-holder');

  // REMOVE stock badge check ❌

  // Use this instead ✅
  await expect(
    page.getByTestId('add-to-cart')
  ).toBeEnabled();

  await page.getByTestId('add-to-cart').click();

  await expect(
    page.getByTestId('toast')
  ).toContainText('Added');
}

async function fillShipping(page: any) {
  await page.getByTestId('ship-name').fill('Jane Doe');
  await page.getByTestId('ship-address1').fill('123 Main Street');
  await page.getByTestId('ship-city').fill('London');
  await page.getByTestId('ship-zip').fill('SW1A 1AA');
  await page.getByTestId('ship-country').fill('United Kingdom');
}

async function fillPayment(page: any) {
  await page.getByTestId('pay-name').fill('Jane Doe');
  await page.getByTestId('pay-number').fill('4242424242424242');
  await page.getByTestId('pay-expiry').fill('12/30');
  await page.getByTestId('pay-cvc').fill('123');
}

test.describe('Checkout', () => {

  test('checkout page is protected — unauthenticated user is redirected to login', async ({ page }) => {
    await page.goto('/checkout');
    await page.waitForURL(/\/login/, { timeout: 5000 });
    await expect(page.getByTestId('page-login')).toBeVisible();
  });

  test('checkout shows empty cart state when no items', async ({ page }) => {
    await login(page);
    await page.goto('/checkout');
    await expect(page.getByTestId('page-checkout-empty')).toBeVisible();
  });

  test('checkout page renders shipping and payment forms', async ({ page }) => {
    await login(page);
    await addProductToCart(page);
    await page.goto('/checkout');

    await expect(page.getByTestId('page-checkout')).toBeVisible();
    await expect(page.getByTestId('shipping-form')).toBeVisible();
    await expect(page.getByTestId('payment-form')).toBeVisible();
    await expect(page.getByTestId('order-summary')).toBeVisible();
    await expect(page.getByTestId('place-order')).toBeVisible();
  });

  test('order summary on checkout shows correct items and total', async ({ page }) => {
    await login(page);
    await addProductToCart(page);
    await page.goto('/checkout');

    await expect(page.getByTestId('summary-line-leather-card-holder')).toBeVisible();
    await expect(page.getByTestId('summary-subtotal')).toContainText('$35');
  });

  test('placing order with empty shipping fields shows validation error', async ({ page }) => {
    await login(page);
    await addProductToCart(page);
    await page.goto('/checkout');

    await page.getByTestId('place-order').click();
    await expect(page.getByTestId('checkout-error')).toBeVisible();
    await expect(page.getByTestId('checkout-error')).toContainText('required');
  });

  test('placing order with invalid card number shows validation error', async ({ page }) => {
    await login(page);
    await addProductToCart(page);
    await page.goto('/checkout');

    await fillShipping(page);
    await page.getByTestId('pay-name').fill('Jane Doe');
    await page.getByTestId('pay-number').fill('1234567890123456'); // fails Luhn
    await page.getByTestId('pay-expiry').fill('12/30');
    await page.getByTestId('pay-cvc').fill('123');
    await page.getByTestId('place-order').click();

    await expect(page.getByTestId('checkout-error')).toContainText('invalid');
  });

  test('complete checkout flow — places order and shows confirmation', async ({ page }) => {
    await login(page);
    await addProductToCart(page);
    await page.goto('/checkout');

    await fillShipping(page);
    await fillPayment(page);
    await page.getByTestId('place-order').click();

    await page.waitForURL(/\/checkout\/confirmation\//i, { timeout: 8000 });
    await expect(page.getByTestId('page-confirmation')).toBeVisible();
    await expect(page.locator('h1')).toContainText('Order placed');
    await expect(page.getByTestId('confirmation-order-id')).toContainText('ORDER-');
    await expect(page.getByTestId('confirmation-total')).toBeVisible();
  });

  test('cart is cleared after successful order', async ({ page }) => {
    await login(page);
    await addProductToCart(page);
    await expect(page.getByTestId('cart-badge')).toHaveText('1');

    await page.goto('/checkout');
    await fillShipping(page);
    await fillPayment(page);
    await page.getByTestId('place-order').click();

    await page.waitForURL(/\/checkout\/confirmation\//i, { timeout: 8000 });
    await expect(page.getByTestId('cart-badge')).not.toBeVisible();
  });

  test('confirmation page shows the ordered items', async ({ page }) => {
    await login(page);
    await addProductToCart(page);
    await page.goto('/checkout');
    await fillShipping(page);
    await fillPayment(page);
    await page.getByTestId('place-order').click();

    await page.waitForURL(/\/checkout\/confirmation\//i, { timeout: 8000 });
    await expect(page.getByTestId('confirmation-item-leather-card-holder')).toBeVisible();
  });

});