import { test, expect } from '@playwright/test';

// ---------------------------------------------------------------------------
// AUTHENTICATION TESTS
// Covers: login valid/invalid, registration, logout, protected routes
// Sources: LoginForm.tsx, RegisterForm.tsx, AuthContext.tsx,
//          ProtectedRoute.tsx, Header.tsx
// ---------------------------------------------------------------------------

async function acceptCookiesIfPresent(page: any) {
  try {
    const btn = page.getByRole('button', { name: /accept all/i });
    await btn.waitFor({ state: 'visible', timeout: 6000 });
    await btn.click();
  } catch { /* not shown — continue */ }
}

// Helper: log in with the demo account
async function loginWithDemo(page: any) {
  await page.goto('/login');
  await acceptCookiesIfPresent(page);
  await page.getByTestId('login-email').fill('test@example.com');
  await page.getByTestId('login-password').fill('Password123!');
  await page.getByTestId('login-submit').click();
  await page.waitForURL('/', { timeout: 5000 });
}

test.describe('Authentication — Login', () => {

  test('login page renders the sign-in form', async ({ page }) => {
    await page.goto('/login');
    await acceptCookiesIfPresent(page);

    // LoginPage.tsx → data-testid="page-login"
    await expect(page.getByTestId('page-login')).toBeVisible();

    // LoginForm.tsx + FormField.tsx → data-testid on the <input>
    await expect(page.getByTestId('login-email')).toBeVisible();
    await expect(page.getByTestId('login-password')).toBeVisible();
    await expect(page.getByTestId('login-submit')).toBeVisible();

    // LoginForm.tsx has a link to register
    await expect(page.getByTestId('login-link-register')).toBeVisible();
  });

  test('valid credentials log the user in and show welcome toast', async ({ page }) => {
    await loginWithDemo(page);

    // LoginForm.tsx: toast.push('Welcome back!', { variant: 'success' })
    await expect(page.getByTestId('toast')).toContainText('Welcome back!');

    // Header.tsx: account button shows first name — AuthContext: name = "Test Customer"
    await expect(
      page.getByRole('button', { name: /account menu/i })
    ).toBeVisible();
  });

  test('wrong password shows error message and stays on login page', async ({ page }) => {
    await page.goto('/login');
    await acceptCookiesIfPresent(page);

    await page.getByTestId('login-email').fill('test@example.com');
    await page.getByTestId('login-password').fill('WrongPassword1!');
    await page.getByTestId('login-submit').click();

    // LoginForm.tsx → data-testid="login-error"
    // AuthContext.tsx: returns { ok: false, error: 'Invalid email or password' }
    await expect(page.getByTestId('login-error')).toContainText('Invalid email or password');

    // Should still be on /login
    await expect(page).toHaveURL(/\/login/);
  });

  test('unknown email shows error message', async ({ page }) => {
    await page.goto('/login');
    await acceptCookiesIfPresent(page);

    await page.getByTestId('login-email').fill('nobody@unknown.com');
    await page.getByTestId('login-password').fill('Password123!');
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('login-error')).toContainText('Invalid email or password');
    await expect(page).toHaveURL(/\/login/);
  });

  test('submitting empty form shows validation errors', async ({ page }) => {
    await page.goto('/login');
    await acceptCookiesIfPresent(page);

    await page.getByTestId('login-submit').click();

    // LoginForm.tsx: validateEmail + validateRequired fire and set submitError
    await expect(page.getByTestId('login-error')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('invalid email format shows field-level validation error', async ({ page }) => {
    await page.goto('/login');
    await acceptCookiesIfPresent(page);

    await page.getByTestId('login-email').fill('notanemail');
    await page.getByTestId('login-email').blur(); // trigger onBlur validation in FormField.tsx

    // FormField.tsx → data-testid="${testId}-error" = "login-email-error"
    await expect(page.getByTestId('login-email-error')).toContainText('valid email');
  });

});

test.describe('Authentication — Registration', () => {

  test('registration page renders all form fields', async ({ page }) => {
    await page.goto('/register');
    await acceptCookiesIfPresent(page);

    // RegisterPage.tsx → data-testid="page-register"
    await expect(page.getByTestId('page-register')).toBeVisible();

    // RegisterForm.tsx → data-testid on each input
    await expect(page.getByTestId('register-name')).toBeVisible();
    await expect(page.getByTestId('register-email')).toBeVisible();
    await expect(page.getByTestId('register-password')).toBeVisible();
    await expect(page.getByTestId('register-confirm')).toBeVisible();
    await expect(page.getByTestId('register-submit')).toBeVisible();
  });

  test('registering with a new account logs in and redirects home', async ({ page }) => {
    await page.goto('/register');
    await acceptCookiesIfPresent(page);

    // Use a unique email so this test can be re-run
    const uniqueEmail = `testuser_${Date.now()}@example.com`;

    await page.getByTestId('register-name').fill('Jane Doe');
    await page.getByTestId('register-email').fill(uniqueEmail);
    await page.getByTestId('register-password').fill('Password123!');
    await page.getByTestId('register-confirm').fill('Password123!');
    await page.getByTestId('register-submit').click();

    // RegisterForm.tsx: navigate('/', { replace: true }) on success
    await page.waitForURL('/', { timeout: 5000 });

    // RegisterForm.tsx: toast.push('Account created!', { variant: 'success' })
    await expect(page.getByTestId('toast')).toContainText('Account created!');
  });

  test('registering with an existing email shows error', async ({ page }) => {
    await page.goto('/register');
    await acceptCookiesIfPresent(page);

    // AuthContext.tsx: 'test@example.com' is a seeded default user
    await page.getByTestId('register-name').fill('Test User');
    await page.getByTestId('register-email').fill('test@example.com');
    await page.getByTestId('register-password').fill('Password123!');
    await page.getByTestId('register-confirm').fill('Password123!');
    await page.getByTestId('register-submit').click();

    // RegisterForm.tsx → data-testid="register-error"
    // AuthContext.tsx: 'An account with that email already exists'
    await expect(page.getByTestId('register-error')).toContainText('already exists');
    await expect(page).toHaveURL(/\/register/);
  });

  test('mismatched passwords shows confirmation error', async ({ page }) => {
    await page.goto('/register');
    await acceptCookiesIfPresent(page);

    await page.getByTestId('register-name').fill('Jane Doe');
    await page.getByTestId('register-email').fill('jane@example.com');
    await page.getByTestId('register-password').fill('Password123!');
    await page.getByTestId('register-confirm').fill('DifferentPass1!');
    await page.getByTestId('register-confirm').blur();

    // RegisterForm.tsx validateConfirm → "Passwords do not match"
    // FormField.tsx → data-testid="register-confirm-error"
    await expect(page.getByTestId('register-confirm-error')).toContainText('do not match');
  });

  test('weak password shows password validation error', async ({ page }) => {
    await page.goto('/register');
    await acceptCookiesIfPresent(page);

    await page.getByTestId('register-password').fill('weak');
    await page.getByTestId('register-password').blur();

    // validators.ts validatePassword: must be ≥8 chars, uppercase, lowercase, number
    await expect(page.getByTestId('register-password-error')).toBeVisible();
  });

});

test.describe('Authentication — Logout & Protected Routes', () => {

  test('logout clears session and shows account/sign-in option', async ({ page }) => {
    await loginWithDemo(page);

    // Header.tsx → data-testid="account-menu-logout" (inside the account dropdown)
    // The menu appears on hover (desktop) — click the trigger first
    await page.getByRole('button', { name: /account menu/i }).click();
    await page.getByTestId('account-menu-logout').click();

    // Header.tsx: after logout, navigate('/') is called
    // Account button should no longer show the user's name
    await expect(
      page.getByTestId('account-menu-login')
    ).toBeVisible({ timeout: 5000 });
  });

  test('accessing /account without login redirects to /login', async ({ page }) => {
    // ProtectedRoute.tsx: redirects to /login?redirect=%2Faccount
    await page.goto('/account');
    await page.waitForURL(/\/login/, { timeout: 5000 });

    await expect(page.getByTestId('page-login')).toBeVisible();
  });

  test('accessing /checkout without login redirects to /login', async ({ page }) => {
    // ProtectedRoute.tsx wraps CheckoutPage
    await page.goto('/checkout');
    await page.waitForURL(/\/login/, { timeout: 5000 });

    await expect(page.getByTestId('page-login')).toBeVisible();
  });

  test('after login user is redirected back to the intended page', async ({ page }) => {
    // ProtectedRoute.tsx: stores redirect param in URL
    // e.g. /login?redirect=%2Faccount
    await page.goto('/account');
    await page.waitForURL(/\/login\?redirect/);

    await page.getByTestId('login-email').fill('test@example.com');
    await page.getByTestId('login-password').fill('Password123!');
    await page.getByTestId('login-submit').click();

    // Should redirect to /account after login
    await page.waitForURL('**/account', { timeout: 5000 });
  });

});