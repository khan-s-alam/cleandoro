import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import markdown from './plugins/markdown.js';

// https://vite.dev/config/
export default defineConfig({
  // If you deploy into a sub-folder (e.g. example.com/site/), change base to '/site/'.
  base: '/',
  plugins: [markdown(), react(), tailwindcss()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    cssCodeSplit: true,
  },
});
