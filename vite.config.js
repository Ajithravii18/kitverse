import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  root: 'client',
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./client/src', import.meta.url)),
      'motion/react-client': 'framer-motion',
      'motion/react': 'framer-motion',
    },
  },
  server: {
    host: true,
    port: 5174,
    strictPort: true,
    proxy: { '/api': 'http://127.0.0.1:4000' },
  },
  build: {
    chunkSizeWarningLimit: 800,
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: { vendor: ['react', 'react-dom', 'react-router-dom'] },
      },
    },
  },
});
