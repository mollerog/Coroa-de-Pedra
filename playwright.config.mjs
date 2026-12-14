// Testes no navegador (Playwright). Rodar: npm run test:browser (ou npm test, que roda tudo).
// O jogo é servido direto dos arquivos do repositório (tests/browser/fixtures.mjs), sem servidor.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/browser',
  outputDir: 'test-results',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  retries: 0,                     // falha intermitente é bug a investigar, não algo a esconder
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    browserName: 'chromium',
    viewport: { width: 1280, height: 760 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
