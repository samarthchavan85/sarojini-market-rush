import { defineConfig } from 'vite';
export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/sarojini-market-rush/' : '/',
  server: { host: '0.0.0.0' },
  build: { target: 'es2020', sourcemap: false }
});
