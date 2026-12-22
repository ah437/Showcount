// A quick count packed into a link, so whoever's paying can see it and change it. Only counts travel, never names.
import type { PastRow } from './pages/Count.tsx';
export type Shared = { yes: number; maybe: number; walk_ins: number; regret: number; feeds: number; price: number; food: string; past: PastRow[] };
const hex = (s: string) => Array.from(new TextEncoder().encode(s), b => b.toString(16).padStart(2, '0')).join('');
export const pack = (q: Shared) => ['c', q.yes, q.maybe, q.walk_ins, q.regret, q.feeds, Math.round(q.price * 100), hex(q.food.slice(0, 40)), ...q.past.slice(-8).flatMap(p => [p.yes, p.maybe, p.came])].join('-');
export function unpack(text: string): Shared | null {
  const [food, ...rest] = [text.split('-')[6], ...text.split('-').filter((_, i) => i !== 6)], n = rest.map(Number);
  if (n.length < 6 || (n.length - 6) % 3 || !/^([0-9a-f]{2}){1,120}$/.test(food ?? '') || n.some(x => !Number.isInteger(x) || x < 0 || x > 1e6)) return null;
  const [yes, maybe, walk_ins, regret, feeds, cents, ...p] = n; if (yes > 500 || maybe > 500 || walk_ins > 200 || regret < 1 || regret > 20 || feeds < 1 || feeds > 100) return null;
  return { yes, maybe, walk_ins, regret, feeds, price: cents / 100, food: new TextDecoder().decode(new Uint8Array(food.match(/../g)!.map(h => parseInt(h, 16)))), past: Array.from({ length: p.length / 3 }, (_, i) => ({ yes: Math.min(500, p[3 * i]), maybe: Math.min(500, p[3 * i + 1]), came: Math.min(1000, p[3 * i + 2]) })).filter(e => e.yes) };
}
