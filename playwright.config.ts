import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  // Sequential: the app uses localStorage — parallel workers would share
  // the same server and potentially interfere with each other's state.
  workers: 1,
  fullyParallel: false,

  // Each test gets a fresh browser context = clean localStorage, clean cart,
  // clean auth. This is what gives us true test isolation.
  use: {
    baseURL: 'http://localhost:5173',
    storageState: undefined,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});