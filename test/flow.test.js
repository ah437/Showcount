import test from 'node:test'; import assert from 'node:assert/strict';
import { createApp } from '../server/server.js';
const H = 3600e3;
async function start(opts = {}) {
  let t = 1.8e12; const app = createApp({ now: () => t, siteKey: 'site', ...opts }); await new Promise(r => app.listen(0, r));
  const base = `http://localhost:${app.address().port}`;
  const call = async (op, body, key) => { const r = await fetch(`${base}/api/${op}`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key ?? ''}` }, body: JSON.stringify(body ?? {}) }); return { status: r.status, ...(await r.json()) }; };
  return { base, call, tick: h => { t += h * H; }, now: () => t, stop: () => { app.close(); app.closeAllConnections(); } };
}
const ev = t => ({ name: 'Trivia', place: 'Room 3', starts_at: t + 72 * H, order_by: t + 48 * H, food: 'Pizza', feeds: 3, price: 18, regret: 3, walk_ins: 2 });
test('a whole event, from group to score', async () => {
  const s = await start(); try {
    const { key } = await s.call('createClub', { name: 'Chess' }), { id } = await s.call('createEvent', ev(s.now()), key), tokens = [];
    for (let i = 0; i < 20; i++) tokens.push((await s.call('rsvp', { id, name: 'P' + i, answer: i < 16 ? 'going' : i < 19 ? 'maybe' : 'no', meal: i % 4 ? 'No preference' : 'Vegetarian' })).token);
    let v = await s.call('event', { id }, key); assert.equal(v.forecast.yes, 16); assert.ok(!JSON.stringify(v).includes('token')); const before = v.forecast.mean;
    v = await s.call('sendCheck', { id }, key); assert.ok(Math.abs(v.forecast.mean - before) < 1e-9, 'silence counts for nothing at first'); assert.equal(v.guests.filter(g => g.version).length, 19);
    for (let i = 0; i < 10; i++) assert.equal((await s.call('changeAnswer', { token: tokens[i], check: i < 7 ? 'yes' : 'no' })).status, 200);
    s.tick(47); v = await s.call('event', { id }, key); const { packs } = v.forecast.best;
    v = await s.call('lockOrder', { id, packs }, key); assert.equal(v.event.ordered_packs, packs);
    assert.equal((await s.call('rsvp', { id, name: 'Late', answer: 'going', meal: 'Vegan' })).status, 409); assert.equal((await s.call('lockOrder', { id, packs }, key)).status, 409);
    for (const g of v.guests.slice(0, 7)) v = await s.call('door', { id, guest: g.id, in: true }, key);
    v = await s.call('door', { id, in: true }, key); v = await s.call('close', { id }, key);
    assert.equal(v.result.came, 8); assert.equal(v.result.plates, packs * 3);
    const plates = packs * 3, bad = n => Math.max(0, n - 8) + 3 * Math.max(0, 8 - n); assert.equal(v.result.good, bad(plates) < bad(18));
    const r = await s.call('results', {}, key); assert.equal(r.experiment.arms.A.n + r.experiment.arms.B.n, 19); assert.deepEqual(r.funnel.map(f => f.n), [1, 1, 1, 1, 1]);
    v = await s.call('forget', { id }, key); assert.ok(v.guests.every(g => g.name.startsWith('Guest '))); assert.equal((await s.call('guest', { token: tokens[0] })).status, 404);
    const site = await s.call('siteResults', {}, 'site'); assert.equal(site.closed, 1); assert.equal((await s.call('siteResults', {}, 'nope')).status, 401);
  } finally { s.stop(); } });
test('one group cannot see or change another', async () => { const s = await start(); try {
  const a = await s.call('createClub', { name: 'A' }), b = await s.call('createClub', { name: 'B' }), { id } = await s.call('createEvent', ev(s.now()), a.key);
  for (const op of ['event', 'sendCheck', 'close', 'forget']) assert.equal((await s.call(op, { id }, b.key)).status, 404); assert.equal((await s.call('event', { id })).status, 401);
} finally { s.stop(); } });
test('changing your mind is counted once, with the latest answer', async () => { const s = await start(); try {
  const { key } = await s.call('createClub', { name: 'A' }), { id } = await s.call('createEvent', ev(s.now()), key), t1 = (await s.call('rsvp', { id, name: 'Mo', answer: 'no', meal: 'Halal' })).token; await s.call('rsvp', { id, name: 'Jo', answer: 'going', meal: 'Vegan' });
  await s.call('sendCheck', { id }, key); await s.call('changeAnswer', { token: t1, answer: 'going' }); let v = await s.call('event', { id }, key); assert.equal(v.guests.find(g => g.name === 'Mo').status, 'confirmed');
  await s.call('changeAnswer', { token: t1, answer: 'no' }); v = await s.call('event', { id }, key); assert.equal(v.guests.find(g => g.name === 'Mo').status, 'released'); assert.equal(v.forecast.groups.reduce((a, g) => a + g.n, 0), 1);
} finally { s.stop(); } });
test('bad input gets a clear answer', async () => { const s = await start(); try {
  const { key } = await s.call('createClub', { name: 'A' }), good = ev(s.now());
  for (const bad of [{ name: ' ' }, { starts_at: 5 }, { order_by: good.starts_at }, { feeds: 0 }, { price: 'x' }, { regret: 99 }]) { const r = await s.call('createEvent', { ...good, ...bad }, key); assert.equal(r.status, 400); assert.ok(r.error); }
  const { id } = await s.call('createEvent', good, key); assert.equal((await s.call('sendCheck', { id }, key)).status, 409);
  assert.equal((await s.call('rsvp', { id, name: 'x', answer: 'yep', meal: 'Vegan' })).status, 400); assert.equal((await s.call('toString', {})).status, 404); assert.equal((await s.call('event', { id }, key)).status, 200);
  s.tick(49); assert.equal((await s.call('rsvp', { id, name: 'x', answer: 'going', meal: 'Vegan' })).status, 409);
} finally { s.stop(); } });
test('files outside the site are not served, and requests are limited', async () => { const s = await start({ limit: 3 }); try {
  for (const p of ['/package.json', '/web/../package.json', '/web/%2e%2e/package.json', '/data/showcount.db']) assert.equal((await fetch(s.base + p)).status, 404);
  let last; for (let i = 0; i < 5; i++) last = await s.call('invite', { id: 'x' }); assert.equal(last.status, 429);
} finally { s.stop(); } });
