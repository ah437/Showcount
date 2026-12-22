import Fastify from 'fastify';
import rateLimit from '@fastify/rate-limit';
import files from '@fastify/static';
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { makeService, Problem, type Db } from '../shared/service.ts';
import { ROUTES, type Op } from '../shared/routes.ts';
import type { Rollout } from '../shared/flags.ts';
import { insights, site } from './db.ts';

const sha = (s: string) => createHash('sha256').update(s).digest('hex'), LETTERS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newId = (n: number) => Array.from({ length: n }, () => LETTERS[randomInt(LETTERS.length)]).join('');
type Settings = { db: Db; now?: () => number; siteKey?: string; rollout?: Rollout; limit?: number; trustProxy?: boolean; log?: boolean };

export async function createApp({ db, now, siteKey, rollout, limit = 240, trustProxy = false, log = false }: Settings) {
  const app = Fastify({ logger: log && { redact: ['req.headers.authorization'] }, trustProxy, bodyLimit: 2_000_000 }), { ops } = makeService({ db, insights, site, rollout, now, newId, hash: sha });
  await app.register(rateLimit, { max: limit, timeWindow: '1 minute', errorResponseBuilder: () => Object.assign(new Error('That’s a lot of requests. Give it a minute.'), { statusCode: 429 }) });
  app.addHook('onSend', async (_req, reply) => { reply.headers({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:" }); });
  app.setErrorHandler((e: any, req, reply) => {
    if (e instanceof Problem) return reply.code(e.status).send({ error: e.message });
    if (e.statusCode && e.statusCode < 500) return reply.code(e.statusCode).send({ error: e.statusCode === 413 ? 'That list is too long.' : e.message });
    req.log.error(e); return reply.code(500).send({ error: 'Something broke on our side. Try again in a minute.' });
  });
  app.get('/healthz', { config: { rateLimit: false } }, async () => { await db.query('SELECT 1'); return { ok: true }; });
  for (const [op, [method, url]] of Object.entries(ROUTES) as [Op, readonly [string, string]][])
    app.route({ method, url: '/api' + url, handler: async (req, reply) => {
      const key = (req.headers.authorization ?? '').replace(/^Bearer /, '');
      if (op === 'site' && !(siteKey && timingSafeEqual(Buffer.from(sha(key)), Buffer.from(sha(siteKey))))) throw new Problem(401, 'Not allowed.');
      reply.header('Cache-Control', 'no-store'); return (ops[op] as Function)({ ...(req.body as object ?? {}), ...(req.params as object) }, key);
    } });
  const dist = fileURLToPath(new URL('../dist', import.meta.url)); if (existsSync(dist)) await app.register(files, { root: dist });
  app.setNotFoundHandler((_req, reply) => reply.code(404).send({ error: 'Not found.' }));
  return app;
}
