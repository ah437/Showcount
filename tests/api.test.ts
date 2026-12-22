// Runs against Postgres inside the process, and against a real server too when TEST_DATABASE_URL is set.
import { describe, test, expect, beforeAll, afterAll } from 'vitest';
import { createApp } from '../server/app.ts';
import { connect } from '../server/db.ts';
import { ROUTES, type Op } from '../shared/routes.ts';
import type { Ops } from '../shared/service.ts';
const H = 36e5, targets = [['in-process Postgres', undefined], ...(process.env.TEST_DATABASE_URL ? [['Postgres server', process.env.TEST_DATABASE_URL]] : [])] as [string, string | undefined][];

describe.each(targets)('%s', (_, url) => {
  let db: Awaited<ReturnType<typeof connect>>, app: Awaited<ReturnType<typeof createApp>>, t = 1.8e12;
  beforeAll(async () => { db = await connect(url); app = await createApp({ db, now: () => t, siteKey: 'site', limit: 5000 }); });
  afterAll(async () => { await app.close(); await db.end(); });
  const raw = async (op: Op, args: any = {}, key = '') => { const [method, path] = ROUTES[op], used = new Set<string>(), p = path.replace(/:(\w+)/g, (_, k) => { used.add(k); return args[k]; }), body = Object.fromEntries(Object.entries(args).filter(([k]) => !used.has(k)));
    const r = await app.inject({ method, url: '/api' + p, headers: { authorization: 'Bearer ' + key }, ...(method === 'GET' ? {} : { payload: body }) }); return { status: r.statusCode, body: r.json() }; };
  const call = async <K extends Op>(op: K, args?: any, key?: string): Promise<Awaited<ReturnType<Ops[K]>>> => { const r = await raw(op, args, key); if (r.status !== 200) throw new Error(`${op}: ${r.status} ${r.body.error}`); return r.body; };
  const fails = async (op: Op, status: number, args?: any, key?: string) => { const r = await raw(op, args, key); expect([op, r.status]).toEqual([op, status]); expect(r.body.error).toBeTruthy(); };
  const night = () => ({ name: 'Trivia', place: 'Room 3', starts_at: t + 72 * H, order_by: t + 48 * H, food: 'Pizza', feeds: 3, price_cents: 1800, regret: 3, walk_ins: 2 });
  const person = (name: string, answer = 'going', meal = 'No preference') => ({ name, answer, meal });

  test('a whole event, from group to score', async () => {
    const start = (await raw('site', {}, 'site')).body.overview[0]; // the database may have been used before
    const { key } = await call('createClub', { name: 'Chess' }), { id } = await call('createEvent', night(), key), tokens: string[] = [];
    for (let i = 0; i < 20; i++) tokens.push((await call('rsvp', { id, ...person('P' + i, i < 16 ? 'going' : i < 19 ? 'maybe' : 'no', i % 4 ? 'No preference' : 'Vegetarian') })).token);
    let v = await call('event', { id }, key); expect(v.forecast.yes).toBe(16); expect(JSON.stringify(v)).not.toContain('token'); const before = v.forecast.mean;
    v = await call('sendCheck', { id }, key); expect(v.forecast.mean).toBeCloseTo(before, 9); expect(v.guests.filter(g => g.version)).toHaveLength(19); // silence counts for nothing at first
    for (let i = 0; i < 10; i++) await call('answer', { check: i < 7 ? 'yes' : 'no' }, tokens[i]);
    t += 47 * H; v = await call('event', { id }, key); const { packs } = v.forecast.best; v = await call('lockOrder', { id, packs }, key);
    await fails('rsvp', 409, { id, ...person('Late') }); await fails('lockOrder', 409, { id, packs }, key); await fails('close', 409, { id }, key);
    v = await call('unlockOrder', { id }, key); expect(v.event.ordered_packs).toBeNull(); await call('lockOrder', { id, packs }, key);
    for (const g of v.guests.slice(0, 7)) await call('updateGuest', { id, guest: g.id, came: true }, key);
    await call('walkIn', { id, by: 1 }, key); v = await call('close', { id }, key);
    const bad = (n: number) => Math.max(0, n - 8) + 3 * Math.max(0, 8 - n); expect(v.score).toMatchObject({ yes: 16, came: 8, plates: packs * 3, beat_usual: bad(packs * 3) < bad(18), saved_cents: (6 - packs) * 1800 });
    const r = await call('insights', {}, key); expect(r.funnel).toEqual({ created: 1, five_yeses: 1, ordered: 1, closed: 1 }); expect(r.experiment.A.asked + r.experiment.B.asked).toBe(19);
    expect(r.answers.reduce((a, x) => a + x.people, 0)).toBe(19); expect(r.answers.find(a => a.answer === 'released')!.people).toBe(3);
    await fails('updateGuest', 409, { id, guest: v.guests[0].id, came: false }, key); v = await call('reopen', { id }, key); expect(v.score).toBeNull(); await call('close', { id }, key);
    v = await call('forget', { id }, key); expect(v.guests.every(g => /^Guest \d+$/.test(g.name))).toBe(true); await fails('me', 404, {}, tokens[0]);
    t += 48 * H; const next = await call('createEvent', night(), key); await call('addGuests', { id: next.id, guests: [person('Z')] }, key); expect((await call('event', { id: next.id }, key)).forecast.club.events).toBe(1);
    const s = await raw('site', {}, 'site'); expect(s.body.overview[0]).toMatchObject({ groups: start.groups + 1, closed_events: start.closed_events + 1 }); await fails('site', 401, {}, 'nope');
  });
  test('past events and imported lists feed the forecast', async () => {
    const { key } = await call('createClub', { name: 'A' }), { id } = await call('createEvent', night(), key);
    let v = await call('addGuests', { id, guests: [...Array(42)].map((_, i) => person('g' + i)) }, key); const wide = v.forecast.high - v.forecast.low;
    const p = await call('addPast', { yes: 38, came: 22 }, key); await call('addPast', { yes: 31, came: 19 }, key); v = await call('event', { id }, key); expect(v.forecast.high - v.forecast.low).toBeLessThan(wide);
    await call('removePast', { id: p.id }, key); expect((await call('club', {}, key)).past).toHaveLength(1); await fails('addPast', 400, { yes: 0, came: 3 }, key);
    await fails('addGuests', 409, { id, guests: [...Array(470)].map(() => person('x')) }, key); await fails('addGuests', 400, { id, guests: [] }, key);
  });
  test('changing your mind counts once, with the latest answer', async () => {
    const { key } = await call('createClub', { name: 'A' }), { id } = await call('createEvent', night(), key), mo = (await call('rsvp', { id, ...person('Mo', 'no') })).token; await call('rsvp', { id, ...person('Jo') });
    await call('sendCheck', { id }, key); await call('answer', { answer: 'going' }, mo); let v = await call('event', { id }, key); expect(v.guests.find(g => g.name === 'Mo')!.status).toBe('confirmed');
    await call('answer', { answer: 'no' }, mo); v = await call('event', { id }, key); expect(v.guests.find(g => g.name === 'Mo')!.status).toBe('released'); expect(v.forecast.groups.reduce((a, g) => a + g.n, 0)).toBe(1);
  });
  test('one group can’t see or change another', async () => {
    const a = await call('createClub', { name: 'A' }), b = await call('createClub', { name: 'B' }), { id } = await call('createEvent', night(), a.key); const g = (await call('addGuests', { id, guests: [person('x')] }, a.key)).guests[0];
    for (const op of ['event', 'sendCheck', 'close', 'forget', 'reopen', 'unlockOrder'] as Op[]) await fails(op, 404, { id }, b.key); await fails('updateGuest', 404, { id, guest: g.id, came: true }, b.key); await fails('event', 401, { id });
  });
  test('bad input gets a clear answer', async () => {
    const { key } = await call('createClub', { name: 'A' }), good = night();
    for (const bad of [{ name: ' ' }, { starts_at: 5 }, { order_by: good.starts_at + 1 }, { feeds: 0 }, { price_cents: 'x' }, { regret: 99 }]) await fails('createEvent', 400, { ...good, ...bad }, key);
    const { id } = await call('createEvent', good, key); await fails('sendCheck', 409, { id }, key); await fails('lockOrder', 409, { id, packs: 3 }, key); await fails('rsvp', 400, { id, ...person('x', 'yep') }); await fails('updateEvent', 400, { id, regret: 0 }, key);
    expect((await call('updateEvent', { id, regret: 9, 'name = 1; --': 1 }, key)).event.regret).toBe(9);
    const odd = `Robert'); DROP TABLE guest;--`; await call('rsvp', { id, ...person(odd) }); expect((await call('event', { id }, key)).guests[0].name).toBe(odd);
    t += 49 * H; await fails('rsvp', 409, { id, ...person('x') });
  });
  test('two people locking at once: only one wins', async () => {
    const { key } = await call('createClub', { name: 'A' }), { id } = await call('createEvent', night(), key); await call('addGuests', { id, guests: [person('x')] }, key);
    expect((await Promise.all([1, 2, 3].map(packs => raw('lockOrder', { id, packs }, key)))).map(r => r.status).sort()).toEqual([200, 409, 409]);
  });
  test('too many requests get slowed down', async () => { const small = await createApp({ db, limit: 3 }); const codes = []; for (let i = 0; i < 5; i++) codes.push((await small.inject('/api/invites/x')).statusCode); expect(codes).toEqual([404, 404, 404, 429, 429]); expect((await small.inject('/healthz')).statusCode).toBe(200); await small.close(); });
});
