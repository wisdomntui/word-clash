import {defineConfig} from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    fileParallelism: false,
    globalSetup: ['./src/test/global-setup.ts'],
    setupFiles: ['./src/test/load-test-database-url.ts'],
    env: {
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
      AUTH_TOKEN_PEPPER: 'test-auth-token-pepper-value',
    },
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});