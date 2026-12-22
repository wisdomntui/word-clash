import path from 'node:path';
import {fileURLToPath} from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, searchForWorkspaceRoot} from 'vite';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@word-clash/game-engine': path.resolve(
        projectRoot,
        '../../packages/game-engine/src/index.ts',
      ),
    },
  },
  server: {
    fs: {
      allow: [searchForWorkspaceRoot(projectRoot)],
    },
  },
});
