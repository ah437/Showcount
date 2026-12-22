import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/browser', timeout: 90_000, expect: { timeout: 20_000 }, workers: 2, reporter: process.env.CI ? 'github' : 'line', use: { trace: 'retain-on-failure', launchOptions: { executablePath: process.env.CHROME || undefined } },
  projects: [{ name: 'computer', use: { ...devices['Desktop Chrome'] } }, { name: 'phone', use: { ...devices['Pixel 7'] } }],
  webServer: [{ command: 'node scripts/serve-site.ts', url: 'http://localhost:8099/Showcount/' }, { command: 'node server/main.ts', url: 'http://localhost:8098/healthz', env: { PORT: '8098' } }],
});
