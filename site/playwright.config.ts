import { defineConfig } from '@playwright/test';

// Проверяется готовая сборка: сначала npm run build
export default defineConfig({
  testDir: 'tests',
  use: { baseURL: 'http://localhost:4322', browserName: 'chromium' },
  webServer: [
    { command: 'node scripts/serve.mjs dist 4322', url: 'http://localhost:4322', reuseExistingServer: false },
    // Вторая сборка с условным счётчиком: проверяется согласие на cookie (tests/consent.spec.ts)
    {
      command: 'npx astro build --outDir dist-metrika && node scripts/serve.mjs dist-metrika 4323',
      url: 'http://localhost:4323',
      env: { PUBLIC_METRIKA_ID: '12345678' },
      timeout: 120_000,
      reuseExistingServer: false,
    },
  ],
});
