import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2020',
    // three.js is one large module; it is loaded after the page is already usable.
    chunkSizeWarningLimit: 900,
  },
  server: { host: true },
});
