import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:4173',
    launchOptions: { executablePath: process.env.CHROME_PATH, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  webServer: { command: 'npx next build && npx serve out -l 4173', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 120_000 },
});
