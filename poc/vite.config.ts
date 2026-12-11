import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Isolated spike: its own root, its own output. It is never part of the app build.
export default defineConfig({
  root: import.meta.dirname,
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
  },
});
