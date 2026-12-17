const { defineConfig, devices } = require('@playwright/test');
const env = require('./utils/env');

module.exports = defineConfig({
  testDir: './tests',
  // One shared environment with shared stock and orders, so WORKERS defaults to 1.
  workers: env.workers,
  retries: env.retries,
  forbidOnly: !!process.env.CI,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
  ],
  use: {
    baseURL: env.baseURL,
    headless: env.headless,
    actionTimeout: 10_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /setup\/.*\.setup\.js/ },
    {
      name: 'ui',
      testMatch: /ui\/.*\.spec\.js/,
      testIgnore: /responsive/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: env.users.customer.storageState },
    },
    {
      name: 'mobile',
      testMatch: /ui\/responsive\.spec\.js/,
      dependencies: ['setup'],
      use: { ...devices['Pixel 7'], storageState: env.users.customer.storageState },
    },
    { name: 'api', testMatch: /api\/.*\.spec\.js/, dependencies: ['setup'] },
  ],
});
