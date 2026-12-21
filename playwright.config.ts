import { defineConfig } from '@playwright/test'
export default defineConfig({
  testMatch: 'ui.spec.ts',
  timeout: 60000,
  use: { baseURL: 'http://127.0.0.1:4173', channel: 'chrome' },
  webServer: {
    command:
      'node node_modules/vite/bin/vite.js preview client --host 127.0.0.1 --port 4173 --strictPort',
    port: 4173,
    reuseExistingServer: true,
  },
})
