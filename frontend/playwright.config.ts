import { defineConfig, devices } from '@playwright/test'

// End-to-end tests: build the site, serve it with `vite preview`, and drive
// a real browser against it. The API is mocked inside each test with
// page.route, so the backend does not need to be running.
// https://playwright.dev/docs/test-configuration

const PORT = 4173

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // Fail the CI build if someone leaves test.only in the code.
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // A phone-sized screen, to exercise the small-screen CSS.
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
