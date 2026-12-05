import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'client',
  plugins: [react()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/chat': 'http://localhost:5000',
      '/upload': 'http://localhost:5000',
      '/static': 'http://localhost:5000',
    },
  },
});
