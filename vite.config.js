import { defineConfig } from 'vite';
import { readFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

export default defineConfig({
  plugins: [{
    name: 'copy-runtime-images',
    closeBundle() {
      // Images are loaded by string paths, so Vite cannot discover them as imports.
      const main = readFileSync(resolve('js/main.js'), 'utf8');
      for (const match of main.matchAll(/['"](assets\/[^'"\r\n]+\.png)['"]/g)) {
        const source = resolve(match[1]);
        if (!existsSync(source)) continue; // Optional images retain procedural fallback.
        const destination = resolve('dist', match[1]);
        mkdirSync(dirname(destination), { recursive: true });
        copyFileSync(source, destination);
      }
    }
  }],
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
