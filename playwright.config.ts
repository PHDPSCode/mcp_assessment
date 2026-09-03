import { defineConfig, devices } from '@playwright/test';

// Configuracao central do Playwright: os testes gerados pelo questionario
// guiado (ver flows/flows.json) sao salvos em tests/ e executados por aqui.
export default defineConfig({
  testDir: './tests',
  timeout: 120_000,
  fullyParallel: true,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
