import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import { sendWaiting } from '../server/analytics.ts';
import { createApp } from '../server/app.ts';
import { connect } from '../server/db.ts';
let db: Awaited<ReturnType<typeof connect>>, app: Awaited<ReturnType<typeof createApp>>;
beforeAll(async () => { db = await connect(); app = await createApp({ db, limit: 5000 }); }); afterAll(async () => { vi.unstubAllGlobals(); await app.close(); await db.end(); });

test('Amplitude hears what happened, never who, and an outage loses nothing', async () => {
  const post = async (url: string, payload: object, key = '') => (await app.inject({ method: 'POST', url: '/api' + url, headers: { authorization: 'Bearer ' + key }, payload })).json(), { key } = await post('/clubs', { name: 'Secret film club' });
  for (let i = 0; i < 11; i++) await post('/club/past-events', { name: 'Night at Priya’s', yes: 30, maybe: 0, came: 20 }, key);
  const sent: any[] = []; let up = false; vi.stubGlobal('fetch', async (_: string, r: any) => { if (up) sent.push(JSON.parse(r.body)); return new Response('{}', { status: up ? 200 : 503 }); });
  await expect(sendWaiting({ db, key: 'k' })).rejects.toThrow('503'); up = true;
  expect(await sendWaiting({ db, key: 'k' })).toBe(10); expect(await sendWaiting({ db, key: 'k' })).toBe(2); expect(await sendWaiting({ db, key: 'k' })).toBe(0);
  const all = sent.flatMap(s => s.events), club = (await db.query('SELECT id FROM club')).rows[0].id;
  expect(all[0].event_type).toBe('club_created'); expect(new Set(all.map(e => e.insert_id)).size).toBe(12); expect(new Set(all.map(e => e.user_id)).size).toBe(1); expect(all[0].user_id.length).toBeGreaterThan(5);
  for (const private_ of ['Secret', 'Priya', key, club]) expect(JSON.stringify(sent)).not.toContain(private_);
});
test('example groups are never sent', async () => {
  await db.query("INSERT INTO club (id, name, key_hash, sample, created_at) VALUES ('demo', 'Demo', 'x', true, now())"); await db.query("INSERT INTO activity (at, name, club_id) VALUES (now(), 'club_created', 'demo')");
  expect(await sendWaiting({ db, key: 'k' })).toBe(0);
});
