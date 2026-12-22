// Run: npm start. Settings: PORT, DB_FILE, SITE_KEY (turns on /api/siteResults), TRUST_PROXY=1 (behind a host's proxy)
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeService, Problem } from '../core/service.js';
import { sqliteStore } from './sqlite.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const HEADERS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:" };
const sha = s => createHash('sha256').update(String(s)).digest('hex');

export function createApp({ file = ':memory:', siteKey = '', now, limit = 240, trustProxy = false } = {}) {
  const store = sqliteStore(file), service = makeService({ store, now, hash: sha, newId: n => randomBytes(n).toString('base64url').replace(/[-_]/g, 'x').slice(0, n) });
  const hits = new Map(); setInterval(() => hits.clear(), 60000).unref();
  const send = (res, status, body) => { res.writeHead(status, { ...HEADERS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x');
      if (url.pathname === '/healthz') return send(res, 200, { ok: true });
      if (url.pathname.startsWith('/api/')) {
        if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
        if (!/^application\/json/.test(req.headers['content-type'] ?? '')) return send(res, 415, { error: 'Send JSON.' });
        const ip = trustProxy ? (req.headers['x-forwarded-for'] ?? '').split(',').pop().trim() : req.socket.remoteAddress, n = (hits.get(ip) ?? 0) + 1; hits.set(ip, n);
        if (n > limit) return send(res, 429, { error: 'Too many requests. Wait a minute.' });
        let raw = ''; for await (const c of req) { raw += c; if (raw.length > 20000) return send(res, 413, { error: 'That is too much text.' }); }
        let body; try { body = JSON.parse(raw || '{}'); } catch { return send(res, 400, { error: 'That was not valid JSON.' }); }
        const op = url.pathname.slice(5), key = (req.headers.authorization ?? '').replace(/^Bearer /, '');
        if (op === 'siteResults' && !(siteKey && timingSafeEqual(Buffer.from(sha(key)), Buffer.from(sha(siteKey))))) return send(res, 401, { error: 'Not allowed.' });
        return send(res, 200, service.call(op, body, key));
      }
      const p = url.pathname === '/' ? '/web/index.html' : url.pathname, full = path.join(root, path.normalize(p));
      if (!/^\/(web|core)\/[\w.-]+$/.test(p) || !TYPES[path.extname(full)]) return send(res, 404, { error: 'Not found.' });
      const data = await readFile(full); res.writeHead(200, { ...HEADERS, 'Content-Type': TYPES[path.extname(full)], 'Cache-Control': 'no-cache' }); res.end(data);
    } catch (e) {
      if (e instanceof Problem) return send(res, e.status, { error: e.message });
      if (e.code === 'ENOENT') return send(res, 404, { error: 'Not found.' });
      console.error(e); if (!res.headersSent) send(res, 500, { error: 'Something broke on our side. Try again.' });
    }
  }).on('close', () => store.db.close());
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.env.DB_FILE || path.join(root, 'data', 'showcount.db'); await mkdir(path.dirname(file), { recursive: true });
  const port = process.env.PORT || 8080; createApp({ file, siteKey: process.env.SITE_KEY, trustProxy: process.env.TRUST_PROXY === '1' }).listen(port, () => console.log(`Showcount on http://localhost:${port}`));
}
