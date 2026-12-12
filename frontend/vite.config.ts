/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8001',
    },
  },
  // Vitest reads this block. https://vitest.dev/config/
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Only unit/component tests live in src/. Playwright's e2e/ tests run
    // separately with `npm run test:e2e`.
    include: ['src/**/*.test.{ts,tsx}'],
    // Undo vi.spyOn / vi.stubGlobal after every test so tests can't leak
    // mocks into each other.
    restoreMocks: true,
    unstubGlobals: true,
  },
})
