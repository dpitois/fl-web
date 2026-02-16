import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@types': path.resolve(__dirname, './src/types'),
      '@synths': path.resolve(__dirname, './src/synths'),
      '@ui': path.resolve(__dirname, './src/ui'),
      '@constants': path.resolve(__dirname, './src/constants.ts'),
    },
  },
});
