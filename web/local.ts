// Postgres in the tab. "mine" is saved in this browser. "example" is an invented group with a clock you can skip forward.
import { PGlite } from '@electric-sql/pglite';
import schema from '../db/schema.sql?raw';
import groups from '../db/simulated-groups.sql?raw';
import sample from './sample.json';
import { makeService, Problem, type Api, type Db, type Ops } from '../shared/service.ts';
import { logit, sigmoid } from '../shared/model.ts';
const byName = (files: Record<string, unknown>) => Object.fromEntries(Object.entries(files as Record<string, string>).map(([k, v]) => [k.split('/').pop()!.replace('.sql', ''), v]));
const insights = byName(import.meta.glob('../db/insights/*.sql', { query: '?raw', import: 'default', eager: true })), site = byName(import.meta.glob('../db/site/*.sql', { query: '?raw', import: 'default', eager: true }));
const newId = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
const H = 36e5; let skipped = 0, tonight = 0;
const clock = () => tonight + skipped, live = sample.live;

async function postgres(where?: string) { const pg = new PGlite(where); // saves before it answers, so a reload can't lose anything
  await pg.waitReady; await pg.exec(schema); return pg; }
// Each action is one transaction: it all saves or none of it does, and the browser only writes to disk once.
function rules(pg: PGlite, now: () => number) {
  let line: Promise<unknown> = Promise.resolve(), tx: Db | null = null;
  const direct: Db = { query: (q, p) => pg.query(q, p as any[]) }, { ops } = makeService({ db: { query: (q, p) => (tx ?? direct).query(q, p) }, insights, site, now, newId, hash: s => s });
  const run = <T,>(fn: () => Promise<T>): Promise<T> => { const next = line.then(async () => {
    const out = await pg.transaction(async t => { tx = { query: (q, p) => t.query(q, p as any[]) }; try { return await fn(); } finally { tx = null; } });
    await pg.syncToFs(); return out as T; // PGlite doesn't save a finished transaction by itself. Without this, a reload loses it.
  }); line = next.catch(() => {}); return next as Promise<T>; };
  return { db: direct, ops, run };
}

async function load(db: Db) {
  const d = new Date(); d.setHours(18, 0, 0, 0); tonight = +d; skipped = 0; await db.query(`DELETE FROM club`);
  for (const t of ['club', 'event', 'guest'] as const) await db.query(`INSERT INTO ${t} SELECT * FROM json_populate_recordset(NULL::${t}, $1::json)`, [JSON.stringify(sample[t].map((r: any) => ({ walked_in: 0, came: false, ...Object.fromEntries(Object.entries(r).map(([k, v]: [string, any]) => [k, v?.min !== undefined ? new Date(tonight + v.min * 6e4).toISOString() : v])) })))]);
}
// Two separate databases: the example is thrown away on reload, yours is saved
type Space = ReturnType<typeof rules>;
const spaces: Partial<Record<'mine' | 'example', Promise<Space>>> = {};
export const open = (s: 'mine' | 'example') => (spaces[s] ??= (s === 'mine' ? boot() : bootExample()).catch(e => { delete spaces[s]; console.error(e); throw new Problem(0, 'This browser couldn’t start the database. Reload the page, or try a current version of Chrome, Edge, Firefox or Safari.'); }));
async function bootExample() { const r = rules(await postgres(), clock); await load(r.db); return r; }
async function boot() { return rules(await postgres('idb://showcount'), Date.now); }
export const call = async <K extends keyof Ops>(space: 'mine' | 'example', op: K, args?: Parameters<Ops[K]>[0], key: string = space): Promise<Awaited<ReturnType<Ops[K]>>> => { const s = await open(space); return s.run((): Promise<any> => (s.ops[op] as Function)(args ?? {}, key)); };
export const startGroup = async (name: string) => (await open('mine')).db.query(`INSERT INTO club (id, name, key_hash, created_at) VALUES ('mine', $1, 'mine', now()) ON CONFLICT (id) DO UPDATE SET name = $1`, [name]);

let made: Promise<Awaited<ReturnType<Ops['site']>>> | null = null;
export const health = () => (made ??= (async () => { const pg = await postgres(); await pg.exec(groups); return rules(pg, Date.now).ops.site(); })().catch(e => { made = null; throw e; }));

// Controls for the example. The people are invented, so this is where their behaviour is made up too.
let seed = 77; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
export const story = {
  live, now: clock,
  async reset() { seed = 77; await load((await open('example')).db); },
  async toDeadline() {
    const { db } = await open('example'), v = await call('example', 'event', { id: live }); skipped = v.event.order_by - 20 * 6e4 - tonight;
    for (const g of v.guests) if (g.version && !g.check_answer && rnd() < (g.version === 'B' ? .66 : .56)) await db.query('UPDATE guest SET check_answer = $2, check_at = $3 WHERE id = $1', [g.id, rnd() < (g.answer === 'maybe' ? .4 : .78) ? 'yes' : 'no', new Date(clock())]);
  },
  async toNight() {
    const { db } = await open('example'), v = await call('example', 'event', { id: live }); skipped = v.event.starts_at + H - tonight;
    const here = v.guests.filter(g => g.answer !== 'no' && rnd() < (g.check_answer === 'no' ? .02 : sigmoid(logit(g.check_answer === 'yes' ? .86 : g.answer === 'maybe' ? .28 : .4) - .1))).map(g => g.id);
    await db.query('UPDATE guest SET came = true WHERE id = ANY($1::text[])', [here]);
  },
  async guest(version: 'A' | 'B') { const { db } = await open('example'), { rows } = await db.query('SELECT token_hash FROM guest WHERE event_id = $1 AND version = $2 ORDER BY check_answer NULLS FIRST, id LIMIT 1', [live, version]); if (!rows[0]) throw new Problem(404, 'Start the check first.'); return rows[0].token_hash as string; },
  asGuest: (token: string): Api => async (op, args) => call('example', op, args, token) as any,
};
