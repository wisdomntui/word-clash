import {mergeConfig} from 'vitest/config';
import viteConfig from './vite.config.ts';

export default mergeConfig(viteConfig, {
  test: {
    environment: 'happy-dom',
    setupFiles: ['./src/test/setup.ts'],
    include: [
      'src/test/unit/**/*.test.{ts,tsx}',
      'src/test/components/**/*.test.{ts,tsx}',
    ],
  },
});