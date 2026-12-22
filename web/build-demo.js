// Copies the demo into dist/ so any static host can serve it. No bundling.
import { cp, mkdir, rm } from 'node:fs/promises';
const at = p => new URL('../' + p, import.meta.url);
await rm(at('dist'), { recursive: true, force: true }); await mkdir(at('dist/web'), { recursive: true });
await cp(at('web/demo.html'), at('dist/index.html')); await cp(at('core'), at('dist/core'), { recursive: true });
for (const f of ['app.js', 'demo.js', 'style.css']) await cp(at('web/' + f), at('dist/web/' + f));
console.log('Demo is in dist/');
