import { test, expect } from 'vitest';
import { turnout, learn, bestOrder, costOf, quickForecast, newClub, CLUB_SD } from '../shared/model.ts';
import { wilson, compare, sampleSize, splitCheck } from '../shared/stats.ts';
const ev = (came: number) => ({ groups: [{ n: 40, p: .63 }], came });

test('chances add up to 1', () => expect(turnout([{ n: 42, p: .63 }, { n: 9, p: .3 }], newClub, 2).pmf.reduce((a, b) => a + b)).toBeCloseTo(1, 6));
test('without walk-ins, nobody extra appears', () => expect(turnout([{ n: 10, p: .6 }], newClub).pmf).toHaveLength(11));
test('the suggested order is the cheapest of every possible size', () => {
  const { pmf } = turnout([{ n: 42, p: .63 }], newClub, 2), b = bestOrder(pmf, { feeds: 3, regret: 3 });
  for (let k = 0; k < 20; k++) expect(costOf(pmf, k * 3, 1, 3)).toBeGreaterThanOrEqual(b.cost - 1e-9);
});
test('single plates match the textbook newsvendor rule', () => {
  const { pmf } = turnout([{ n: 60, p: .7 }], newClub); let s = 0, q = 0; while ((s += pmf[q]) < 0.75) q++;
  expect(bestOrder(pmf, { feeds: 1, regret: 3 }).plates).toBe(q);
});
test('caring more about running out never orders less', () => {
  const { pmf } = turnout([{ n: 42, p: .63 }], newClub); let last = 0;
  for (let r = 1; r <= 20; r++) { const p = bestOrder(pmf, { feeds: 3, regret: r }).plates; expect(p).toBeGreaterThanOrEqual(last); last = p; }
});
test('past events move the forecast the right way and narrow it', () => {
  const low = learn([ev(14), ev(14), ev(14)]), high = learn([ev(36), ev(36), ev(36)]);
  expect(low.shift).toBeLessThan(0); expect(high.shift).toBeGreaterThan(0); expect(low.sd).toBeLessThan(CLUB_SD);
  const a = quickForecast(42, 0, 0, []), b = quickForecast(42, 0, 0, [{ yes: 38, maybe: 0, came: 22 }, { yes: 31, maybe: 0, came: 19 }]);
  expect(b.high - b.low).toBeLessThan(a.high - a.low);
});
test('odd events don’t break it', () => { for (const came of [0, 5, 9]) expect(Number.isFinite(learn([{ groups: [{ n: 5, p: .63 }], came }]).shift)).toBe(true); expect(learn([{ groups: [], came: 0 }]).shift).toBe(0); expect(quickForecast(0, 0, 0, []).pmf).toEqual([expect.closeTo(1, 9)]); });
test('intervals match published worked examples', () => {
  const [l, h] = wilson(81, 263); expect(l).toBeCloseTo(.2553, 3); expect(h).toBeCloseTo(.3662, 3);
  const r = compare({ x: 48, n: 80 }, { x: 56, n: 70 })!; expect(r.low).toBeCloseTo(.0524, 3); expect(r.high).toBeCloseTo(.3339, 3);
});
test('sample size for 50% against 65%', () => expect(sampleSize(.5, .65)).toBe(170));
test('a lopsided split is caught, a normal one isn’t', () => { expect(splitCheck(101, 86)).toBeGreaterThan(.05); expect(splitCheck(150, 80)).toBeLessThan(.001); });
