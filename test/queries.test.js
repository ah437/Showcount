import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { sqliteStore } from '../server/sqlite.js'; import { makeService } from '../core/service.js';
test('the SQL gives the same answers as the app', () => {
  const store = sqliteStore(':memory:'); let t = 1.8e12, n = 0; const s = makeService({ store, now: () => t, newId: () => 'id' + (++n) }), { key } = s.call('createClub', { name: 'A' });
  const { id } = s.call('createEvent', { name: 'x', place: 'y', starts_at: t + 3e8, order_by: t + 2e8, food: 'Pizza', feeds: 3, price: 18, regret: 3, walk_ins: 0 }, key), tokens = [...Array(12)].map((_, i) => s.call('rsvp', { id, name: 'g' + i, answer: 'going', meal: 'Vegan' }).token);
  s.call('sendCheck', { id }, key); tokens.slice(0, 8).forEach((token, i) => s.call('changeAnswer', { token, check: i < 6 ? 'yes' : 'no' })); s.call('lockOrder', { id, packs: 3 }, key);
  s.call('event', { id }, key).guests.slice(0, 5).forEach(g => s.call('door', { id, guest: g.id, in: true }, key)); s.call('close', { id }, key);
  const q = readFileSync(new URL('../docs/queries.sql', import.meta.url), 'utf8').replace(/--.*$/gm, '').split(';').map(x => x.trim()).filter(Boolean).map(x => store.db.prepare(x).all().map(r => ({ ...r })));
  const app = s.call('results', {}, key); assert.deepEqual(Object.values(q[0][0]), app.funnel.map(f => f.n)); assert.equal(q[1][0].came_back, 0);
  for (const r of q[2]) { assert.equal(r.asked, app.experiment.arms[r.version].asked); assert.equal(r.answered, app.experiment.arms[r.version].answered); assert.equal(r.kept_their_word, app.experiment.arms[r.version].right); }
  assert.equal(q[3][0].in_range, app.done[0].inRange ? 1 : 0); assert.equal(q[3][0].changed_it + q[3][0].took_suggestion, 1);
});
