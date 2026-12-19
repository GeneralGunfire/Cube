import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Vignette's WASM RAW decoder uses threads, which need cross-origin isolation.
const isolate = () => ({
  name: 'isolate',
  configureServer(s) { s.middlewares.use((q, r, n) => { r.setHeader('Cross-Origin-Opener-Policy', 'same-origin'); r.setHeader('Cross-Origin-Embedder-Policy', 'require-corp'); n(); }); },
  configurePreviewServer(s) { s.middlewares.use((q, r, n) => { r.setHeader('Cross-Origin-Opener-Policy', 'same-origin'); r.setHeader('Cross-Origin-Embedder-Policy', 'require-corp'); n(); }); }
});

export default defineConfig({
  base: './',
  plugins: [isolate()],
  build: {
    rollupOptions: {
      input: { main: resolve(__dirname, 'index.html'), cube: resolve(__dirname, 'cube/index.html'), deck: resolve(__dirname, 'deck/index.html') }
    }
  }
});
