// Runs before every test file (see `test.setupFiles` in vite.config.ts).
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// Adds DOM matchers such as toBeInTheDocument() to expect().
import '@testing-library/jest-dom/vitest'

// Unmount whatever the previous test rendered.
afterEach(() => {
  cleanup()
})
