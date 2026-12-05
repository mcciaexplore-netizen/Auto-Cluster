import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    environment: 'node',
    // Each test file gets its own process so `process.cwd()`-relative
    // .data/db JSON files (src/server/store.ts) never collide between
    // concurrently-running test files.
    fileParallelism: false,
    env: {
      // Keeps every test run off the real dev store (.data/db) and off
      // whatever the running dev server is reading — see src/server/store.ts.
      TEST_DATA_DIR: path.resolve(import.meta.dirname, '.data', 'test-db'),
    },
  },
})
