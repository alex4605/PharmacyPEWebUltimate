import { defineConfig } from '@playwright/test';

const PORT = 4173;

/** iPad 7 橫向的 CSS 尺寸；webkit 為最接近 iPad Safari 的引擎 */
const IPAD_7 = { viewport: { width: 1080, height: 810 }, hasTouch: true };

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    serviceWorkers: 'block',
    ...IPAD_7,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: 'node server.ts',
    env: { PORT: String(PORT) },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
