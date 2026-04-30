import { test, expect } from '@playwright/test';

// ---------------------------------------------------------------------------
// PRODUCT DETAIL TESTS
// ---------------------------------------------------------------------------

async function acceptCookiesIfPresent(page: any) {
  try {
    const btn = page.getByRole('button', { name: /accept all/i });
    await btn.waitFor({ state: 'visible', timeout: 6000 });
    await btn.click();
  } catch {}
}

test.describe('Product Detail', () => {

  test('product detail page shows name, price and description', async ({ page }) => {
    await page.goto('/products/classic-white-tee-mens');
    await acceptCookiesIfPresent(page);

    await expect(page.getByTestId('page-product-detail')).toBeVisible();
    await expect(page.getByTestId('product-name')).toContainText('Classic White Tee');
    await expect(page.getByTestId('product-price')).toContainText('$22');
    await expect(page.getByTestId('product-description')).not.toBeEmpty();
  });

  test('in-stock product shows "In stock" badge', async ({ page }) => {
    await page.goto('/products/classic-white-tee-mens');
    await acceptCookiesIfPresent(page);

    await expect(
      page.getByTestId('stock-badge').first()
    ).toContainText('In stock');
  });

  test('out-of-stock product shows disabled button', async ({ page }) => {
    await page.goto('/products/selvedge-denim-jeans');
    await acceptCookiesIfPresent(page);

    await expect(
      page.getByTestId('stock-badge').first()
    ).toContainText('Out of stock');

    await expect(
      page.getByTestId('add-to-cart')
    ).toBeDisabled();
  });

  test('size selector is visible for products with sizes', async ({ page }) => {
    await page.goto('/products/classic-white-tee-mens');
    await acceptCookiesIfPresent(page);

    await expect(
      page.getByTestId('size-selector')
    ).toBeVisible();

    for (const size of ['XS', 'S', 'M', 'L', 'XL']) {
      await expect(
        page.getByTestId(`size-option-${size}`)
      ).toBeVisible();
    }
  });

  test('selecting a size marks it as selected', async ({ page }) => {
    await page.goto('/products/classic-white-tee-mens');
    await acceptCookiesIfPresent(page);

    await page.getByTestId('size-option-M').click();

    await expect(
      page.locator('[data-testid="size-option-M"][data-selected="true"]')
    ).toBeVisible();
  });

  test('trying to add to cart without selecting size shows warning', async ({ page }) => {
    await page.goto('/products/classic-white-tee-mens');
    await acceptCookiesIfPresent(page);

    await page.getByTestId('add-to-cart').click();

    await expect(
      page.locator('[data-testid="toast"][data-variant="warning"]')
    ).toContainText('Please select a size');
  });

  test('product with no sizes has no size selector', async ({ page }) => {
    await page.goto('/products/leather-card-holder');
    await acceptCookiesIfPresent(page);

    await expect(
      page.getByTestId('size-selector')
    ).not.toBeVisible();
  });

  test('quantity stepper increments and decrements correctly', async ({ page }) => {
    await page.goto('/products/classic-white-tee-mens');
    await acceptCookiesIfPresent(page);

    await expect(
      page.getByTestId('qty-value')
    ).toHaveValue('1');

    await page.getByTestId('qty-increment').click();

    await expect(
      page.getByTestId('qty-value')
    ).toHaveValue('2');

    await page.getByTestId('qty-decrement').click();

    await expect(
      page.getByTestId('qty-value')
    ).toHaveValue('1');
  });

  test('decrement disabled at minimum quantity', async ({ page }) => {
    await page.goto('/products/classic-white-tee-mens');
    await acceptCookiesIfPresent(page);

    await expect(
      page.getByTestId('qty-decrement')
    ).toBeDisabled();
  });

  test('non-existent product slug shows not-found state', async ({ page }) => {
    await page.goto('/products/this-product-does-not-exist');
    await acceptCookiesIfPresent(page);

    await expect(
      page.getByTestId('page-product-detail-missing')
    ).toBeVisible();

    await expect(
      page.locator('h1')
    ).toContainText('Product not found');
  });

  test('related products section shows', async ({ page }) => {
    await page.goto('/products/classic-white-tee-mens');
    await acceptCookiesIfPresent(page);

    await expect(
      page.getByTestId('product-grid')
    ).toBeVisible();
  });

});