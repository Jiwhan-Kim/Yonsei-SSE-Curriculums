import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173/Yonsei-SSE-Curriculums/'
export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  use: { baseURL, channel: process.env.PW_CHANNEL || undefined, viewport: { width: 1440, height: 1000 } },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 30_000,
  },
})
