import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        preserveModules: false,
      },
    },
  },
  resolve: {
    alias: {
      'theme-engine-web': resolve(__dirname, '../theme-engine-web/src/index.ts'),
      '@zxc-tess/theme-engine-web': resolve(__dirname, '../theme-engine-web/src/index.ts'),
    },
  },
});
