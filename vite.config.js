import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // Garante caminhos relativos para compatibilidade total com GitHub Pages
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false
  },
  server: {
    port: 3000,
    open: true
  }
});
