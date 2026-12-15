import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  forbidOnly: true,
  use: {
    baseURL: 'http://127.0.0.1:1421',
    channel: 'msedge',
    viewport: { width: 1120, height: 760 },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 1421 --strictPort',
    url: 'http://127.0.0.1:1421',
    reuseExistingServer: false,
  },
})
