import { cdf } from './model.ts';
type Share = { x: number; n: number };
// Wilson interval for one share
export function wilson(x: number, n: number, z = 1.96): [number, number] {
  if (!n) return [0, 1];
  const p = x / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
  return [Math.max(0, c - h), Math.min(1, c + h)];
}
// Difference between two shares: Newcombe interval, two-sided z test
export function compare(a: Share, b: Share) {
  if (!a.n || !b.n) return null;
  const pa = a.x / a.n, pb = b.x / b.n, [la, ua] = wilson(a.x, a.n), [lb, ub] = wilson(b.x, b.n), diff = pb - pa;
  const pool = (a.x + b.x) / (a.n + b.n), se = Math.sqrt(pool * (1 - pool) * (1 / a.n + 1 / b.n));
  return { diff, low: diff - Math.sqrt((pb - lb) ** 2 + (ua - pa) ** 2), high: diff + Math.sqrt((ub - pb) ** 2 + (pa - la) ** 2), p: se ? 2 * (1 - cdf(Math.abs(diff) / se)) : 1 };
}
// People needed per version, 5% two-sided, 80% power
export function sampleSize(p1: number, p2: number) {
  const m = (p1 + p2) / 2, a = 1.959964, b = 0.841621;
  return Math.ceil((a * Math.sqrt(2 * m * (1 - m)) + b * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2 / (p1 - p2) ** 2);
}
// Did the coin flip work? A tiny p-value means the split itself is broken, so the result can't be trusted.
export function splitCheck(a: number, b: number) {
  const n = a + b; return n ? 2 * (1 - cdf(Math.abs(a - b) / Math.sqrt(n))) : 1;
}
