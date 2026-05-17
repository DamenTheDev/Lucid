import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@lucid/core': path.resolve(__dirname, '../../packages/core/src/index.ts'),
      '@lucid/hooks': path.resolve(__dirname, '../../packages/hooks/src/index.ts'),
      '@lucid/discord-connector': path.resolve(__dirname, '../../packages/discord-connector/src/index.ts'),
      '@lucid/instagram-connector': path.resolve(__dirname, '../../packages/instagram-connector/src/index.ts'),
    },
  },
});
