import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
// Two builds from the same code. Default: talks to the server. --mode site: a static site that keeps everything in the visitor's browser.
// The in-browser Postgres comes with a 6 MB .data file. Static hosts don't compress that type, but they do compress .json, which brings it down to 2.
export default defineConfig(({ mode }) => ({
  root: 'web', base: mode === 'site' ? './' : '/', plugins: [react()], build: { outDir: '../dist', emptyOutDir: true, target: 'es2023', chunkSizeWarningLimit: 900, rolldownOptions: { checks: { eval: false }, output: { assetFileNames: a => `assets/[name]-[hash]${a.names[0]?.endsWith('.data') ? '.json' : '[extname]'}` } } },
  optimizeDeps: { exclude: ['@electric-sql/pglite'] }, worker: { format: 'es' as const }, server: { proxy: { '/api': 'http://localhost:8080' } },
  test: { root: '.', include: ['tests/*.test.ts'], testTimeout: 30_000, hookTimeout: 60_000 },
}));
