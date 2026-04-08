import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: 'index',
    },
    cssFileName: 'styles',
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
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
