import { defineConfig } from '@playwright/test';

// Precisa das APIs locais em :5081 e :5082. Com E2E_URL, testa um gateway já no ar.
const external = process.env['E2E_URL'];

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: external ?? 'http://localhost:4200',
    acceptDownloads: true,
    trace: 'retain-on-failure',
  },
  webServer: external
    ? undefined
    : { command: 'npm start', url: 'http://localhost:4200', reuseExistingServer: true },
});
