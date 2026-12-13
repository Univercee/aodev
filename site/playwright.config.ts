import { defineConfig } from '@playwright/test';

// Проверяется готовая сборка: сначала npm run build
export default defineConfig({
  testDir: 'tests',
  use: { baseURL: 'http://localhost:4322', browserName: 'chromium' },
  webServer: { command: 'node scripts/serve.mjs dist 4322', url: 'http://localhost:4322', reuseExistingServer: false },
});
