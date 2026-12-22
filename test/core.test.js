import test from 'node:test'; import assert from 'node:assert/strict';
import { turnout, learn, bestOrder, costOf, CLUB_SD } from '../core/model.js';
import { wilson, compare, sampleSize } from '../core/stats.js';
const fresh = { shift: 0, sd: CLUB_SD }, near = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} is not within ${t} of ${b}`);
test('chances add up to 1', () => near(turnout([{ n: 42, p: .63 }, { n: 9, p: .3 }], fresh, 2).pmf.reduce((a, b) => a + b), 1, 1e-6));
test('with no uncertainty about the club or walk-ins, nobody extra appears', () => assert.equal(turnout([{ n: 10, p: .6 }], fresh).pmf.length, 11));
test('the order is the cheapest one, checked against every other size', () => {
  const { pmf } = turnout([{ n: 42, p: .63 }], fresh, 2), f = { feeds: 3, price: 18, regret: 3 }, b = bestOrder(pmf, f);
  for (let k = 0; k < 20; k++) assert.ok(costOf(pmf, k * 3, 6, 3) >= b.cost - 1e-9);
});
test('single plates follow the textbook newsvendor rule', () => {
  const { pmf } = turnout([{ n: 60, p: .7 }], fresh), b = bestOrder(pmf, { feeds: 1, price: 5, regret: 3 });
  let s = 0, q = 0; while ((s += pmf[q]) < 0.75) q++; assert.equal(b.plates, q);
});
test('caring more about running out never orders less', () => {
  const { pmf } = turnout([{ n: 42, p: .63 }], fresh); let last = 0;
  for (let r = 1; r <= 20; r++) { const p = bestOrder(pmf, { feeds: 3, price: 18, regret: r }).plates; assert.ok(p >= last); last = p; }
});
test('history moves the forecast the right way and narrows it', () => {
  const low = learn(Array(3).fill({ groups: [{ n: 40, p: .63 }], came: 14 })), high = learn(Array(3).fill({ groups: [{ n: 40, p: .63 }], came: 36 }));
  assert.ok(low.shift < 0 && high.shift > 0 && low.sd < CLUB_SD);
  const g = [{ n: 40, p: .63 }], a = turnout(g, fresh), b = turnout(g, low); assert.ok(b.high - b.low < a.high - a.low);
});
test('odd events do not break learning', () => { for (const came of [0, 5]) assert.ok(Number.isFinite(learn([{ groups: [{ n: 5, p: .63 }], came }]).shift)); assert.equal(learn([{ groups: [], came: 0 }]).shift, 0); });
test('Wilson interval matches a published example', () => { const [l, h] = wilson(81, 263); near(l, .2553, .0005); near(h, .3662, .0005); });
test('Newcombe interval matches the published 56/70 against 48/80 example', () => { const r = compare({ x: 48, n: 80 }, { x: 56, n: 70 }); near(r.diff, .2, 1e-9); near(r.low, .0524, .0005); near(r.high, .3339, .0005); });
test('sample size for 50% against 65%', () => assert.equal(sampleSize(.5, .65), 170));
