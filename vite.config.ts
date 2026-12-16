import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  // Relative base so builds run seamlessly locally, on GitHub Pages (/archetype-arena/), Vercel, or Capacitor/Expo WebView
  base: './',
  resolve: {
    alias: {
      '@core': path.resolve(__dirname, 'src/core'),
      '@web': path.resolve(__dirname, 'src/web'),
      '@config': path.resolve(__dirname, 'src/config'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022',
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
