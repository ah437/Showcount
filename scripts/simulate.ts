// SIMULATED. Checks the ordering rule against simple rules on invented groups. Not evidence from real events.
import { turnout, learn, bestOrder, sigmoid, logit } from '../shared/model.ts';
let s = 11; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
const worlds: Record<string, [number, number, number]> = { 'Groups behave as assumed': [0.63, 1.05, .6], 'Everyone flakier than assumed': [0.45, 1.05, .6], 'Everyone more reliable': [0.82, 1.05, .6], 'Nights vary twice as much': [0.63, 1.05, 1.2] };
const food = { feeds: 3, regret: 3 };
for (const [name, [base, clubSd, nightSd]] of Object.entries(worlds)) {
  const tot: Record<string, { cost: number; short: number; extra: number }> = {}, ev = [0, 1, 2, 3, 4, 5].map(() => ({ n: 0, hit: 0, width: 0 })); let N = 0; const add = (k: string, plates: number, came: number) => { const t = tot[k] ??= { cost: 0, short: 0, extra: 0 }; t.cost += 6 * (plates >= came ? plates - came : 3 * (came - plates)); t.short += +(came > plates); t.extra += Math.max(0, plates - came); };
  for (let c = 0; c < 400; c++) { const club = clubSd * gauss(), past: Parameters<typeof learn>[0] = [];
    for (let e = 0; e < 6; e++) { const n = 20 + Math.floor(rnd() * 29), p = sigmoid(logit(base) + club + nightSd * gauss()); let came = 0; for (let i = 0; i < n; i++) came += +(rnd() < p);
      const groups = [{ n, p: .63 }], t = turnout(groups, learn(past)), up = (x: number) => Math.ceil(x / 3) * 3; N++;
      add('Showcount', bestOrder(t.pmf, food).plates, came); add('Order for every yes', up(n), came); add('Yeses minus 28%', up(n * .72), came); add('Yeses minus 28%, plus 10%', up(n * .72 * 1.1), came); add('Half the yeses', up(n * .5), came);
      ev[e].n++; ev[e].hit += +(came >= t.low && came <= t.high); ev[e].width += t.high - t.low; past.push({ groups, came }); } }
  console.log('\n' + name); for (const [k, t] of Object.entries(tot)) console.log(`  ${k.padEnd(27)} cost $${(t.cost / N).toFixed(0).padStart(3)}  ran short ${(100 * t.short / N).toFixed(0).padStart(2)}%  extra plates ${(t.extra / N).toFixed(1)}`);
  console.log('  80% range was right, 1st to 6th event: ' + ev.map(x => (100 * x.hit / x.n).toFixed(0) + '%').join(' ') + ' | width: ' + ev.map(x => (x.width / x.n).toFixed(0)).join(' '));
}
