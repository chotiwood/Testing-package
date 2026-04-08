import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@zxc-tess/ui-react': resolve(__dirname, '../../packages/ui-react/src/index.ts'),
      '@zxc-tess/design-tokens': resolve(__dirname, '../../packages/design-tokens'),
      'theme-engine-web': resolve(__dirname, '../../packages/theme-engine-web/src/index.ts'),
    },
  },
});
