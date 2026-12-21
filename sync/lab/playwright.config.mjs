import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.mjs',
  timeout: 55000,
  workers: 1,
  retries: 0,
  reporter: 'list',
  forbidOnly: true,
  use: {
    locale: 'es-AR',
    timezoneId: 'America/Argentina/Mendoza',
    serviceWorkers: 'block',
    actionTimeout: 6000,
  },
  projects: ['chromium', 'firefox', 'webkit', 'movil'].map((name) => ({
    name,
    use:
      name === 'movil'
        ? {
            browserName: 'chromium',
            viewport: { width: 360, height: 780 },
            isMobile: true,
            hasTouch: true,
          }
        : { browserName: name },
  })),
});
