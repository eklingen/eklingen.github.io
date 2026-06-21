import { defineConfig } from 'vitest/config'

// Unit tests only cover dep-free pure logic (src/gl/*.test.ts), so the default
// node environment is enough; no jsdom/WebGL. Add an environment here when DOM or
// component tests arrive.
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
  },
})
