// Postgres when DATABASE_URL is set. Without it, Postgres runs inside this process and saves to ./data, so trying the project takes no setup.
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import pg from 'pg';
import type { Db } from '../shared/service.ts';
const root = new URL('../db/', import.meta.url), folder = (name: string) => Object.fromEntries(readdirSync(new URL(name + '/', root)).map(f => [f.replace('.sql', ''), readFileSync(new URL(`${name}/${f}`, root), 'utf8')]));
export const schema = readFileSync(new URL('schema.sql', root), 'utf8'), insights = folder('insights'), site = folder('site');
export async function connect(url?: string, dir?: string): Promise<Db & { end(): Promise<void> }> {
  if (url) { const pool = new pg.Pool({ connectionString: url, max: 10 }); await pool.query(schema); return { query: (q, p) => pool.query(q, p as any[]), end: () => pool.end() }; }
  const { PGlite } = await import('@electric-sql/pglite'); if (dir) mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir); await db.exec(schema); return { query: (q, p) => db.query(q, p as any[]), end: () => db.close() };
}
