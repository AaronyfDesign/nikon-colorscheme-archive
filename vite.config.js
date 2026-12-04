import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/nikon-colorscheme-archive/' : '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
  },
}));
