import { defineConfig } from '@playwright/test';
const browsers = ['chromium', 'firefox', 'webkit'];
export default defineConfig({
  testDir: './tests',
  timeout: 35000,
  expect: { timeout: 5000 },
  workers: process.env.CI ? 2 : 3,
  reporter: 'list',
  forbidOnly: true,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:4173/Auladoc/',
    locale: 'es-AR',
    timezoneId: 'America/Argentina/Mendoza',
    actionTimeout: 6000,
    navigationTimeout: 12000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    ...browsers.map((browserName) => ({ name: browserName, use: { browserName } })),
    {
      name: 'movil',
      use: {
        browserName: 'chromium',
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
  webServer: {
    command: 'node scripts/serve.mjs',
    url: 'http://127.0.0.1:4173/Auladoc/',
    reuseExistingServer: false,
  },
});
