import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@zxc-tess/ui-vue': resolve(__dirname, '../../packages/ui-vue/src/index.ts'),
      '@zxc-tess/design-tokens': resolve(__dirname, '../../packages/design-tokens'),
      'theme-engine-web': resolve(__dirname, '../../packages/theme-engine-web/src/index.ts'),
    },
  },
});
