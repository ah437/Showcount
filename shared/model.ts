// Turns RSVPs into a range of likely turnouts, then into an order.
// Plain maths, no network or database. The slider runs it in the browser and the server runs it when an order is locked.

export type Group = { n: number; p: number }
export type Club = { shift: number; sd: number; events: number }
export type Turnout = { pmf: number[]; mean: number; low: number; mid: number; high: number }

export const logit = (p: number) => Math.log(p / (1 - p));
export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

// Share of people who turn up, by what they last told us.
// "going" comes from PheedLoop check-in data: median no-show 37% for free events of 10 to 49 people, 28% for free events overall.
// The others are my starting guesses. Real check-ins should replace them (docs/decisions.md).
export const RATES = { maybe: 0.30, confirmed: 0.85, silent: 0.40, released: 0.03 };
export const goingRate = (n: number) => (n < 50 ? 0.63 : 0.72);

// Spread, in log-odds. PheedLoop's worst quarter of free events had 47% no-shows against a 28% median,
// which is about 1.2 in total. I split it: most is one organizer differing from another, the rest is night to night.
export const CLUB_SD = 1.05, NIGHT_SD = 0.60;

// 41 equally likely points of a standard normal
const Z = (() => {
  const inv = (p: number) => { // bisection on the normal CDF; runs once
    let lo = -6, hi = 6;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; cdf(m) < p ? (lo = m) : (hi = m); }
    return (lo + hi) / 2;
  };
  return Array.from({ length: 41 }, (_, i) => inv((i + 0.5) / 41));
})();
export function cdf(x: number) { // Zelen & Severo
  const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804 * Math.exp(-x * x / 2);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x > 0 ? 1 - p : p;
}

function binomial(n: number, p: number): number[] {
  const out: number[] = new Array(n + 1), q = 1 - p, lg = [0];
  for (let i = 1; i <= n; i++) lg[i] = lg[i - 1] + Math.log(i);
  for (let k = 0; k <= n; k++) out[k] = Math.exp(lg[n] - lg[k] - lg[n - k] + k * Math.log(p) + (n - k) * Math.log(q));
  return out;
}
function poisson(m: number): number[] {
  if (!m) return [1];
  const out = [Math.exp(-m)];
  for (let k = 1; k < m + 6 * Math.sqrt(m) + 6; k++) out.push(out[k - 1] * m / k);
  const s = out.reduce((a, b) => a + b); return out.map(x => x / s);
}
function convolve(a: number[], b: number[]): number[] {
  const out: number[] = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => { if (x > 1e-12) b.forEach((y, j) => { out[i + j] += x * y; }); });
  return out;
}

// groups: [{n, p}], p is the starting rate before this club's own history is applied
export const newClub: Club = { shift: 0, sd: CLUB_SD, events: 0 };
export function learn(past: { groups: Group[]; came: number }[]): Club {
  let precision = 1 / CLUB_SD ** 2, weighted = 0;
  for (const { groups, came } of past) {
    const n = groups.reduce((a, g) => a + g.n, 0);
    if (!n) continue;
    const seen = Math.min(n - 0.5, Math.max(0.5, came)); // all or nobody would give an infinite shift
    let lo = -8, hi = 8;
    for (let i = 0; i < 50; i++) {
      const m = (lo + hi) / 2;
      groups.reduce((a, g) => a + g.n * sigmoid(logit(g.p) + m), 0) < seen ? (lo = m) : (hi = m);
    }
    const shift = (lo + hi) / 2;
    const info = groups.reduce((a, g) => { const p = sigmoid(logit(g.p) + shift); return a + g.n * p * (1 - p); }, 0);
    const w = 1 / (1 / info + NIGHT_SD ** 2);
    precision += w; weighted += w * shift;
  }
  return { shift: weighted / precision, sd: Math.sqrt(1 / precision), events: past.length };
}

export function turnout(groups: Group[], club: Club, walkIns = 0): Turnout {
  const sd = Math.sqrt(club.sd ** 2 + NIGHT_SD ** 2), size = groups.reduce((a, g) => a + g.n, 0);
  let pmf: number[] = new Array(size + 1).fill(0);
  for (const z of Z) { // one night affects everyone together: rain, exams, a rival event
    let d: number[] = [1];
    for (const g of groups) if (g.n) d = convolve(d, binomial(g.n, sigmoid(logit(g.p) + club.shift + sd * z)));
    d.forEach((x, i) => { pmf[i] += x / Z.length; });
  }
  pmf = convolve(pmf, poisson(walkIns));
  const at = (q: number) => { let s = 0; for (let i = 0; i < pmf.length; i++) if ((s += pmf[i]) >= q - 1e-9) return i; return pmf.length - 1; };
  return { pmf, mean: pmf.reduce((a, p, i) => a + p * i, 0), low: at(0.1), mid: at(0.5), high: at(0.9) };
}

// regret: how many wasted plates feel as bad as one person going without. 1 means equal.
export function costOf(pmf: number[], plates: number, plateCost: number, regret: number) {
  return pmf.reduce((a, p, d) => a + p * plateCost * (plates >= d ? plates - d : regret * (d - plates)), 0);
}
export function bestOrder(pmf: number[], { feeds, regret }: { feeds: number; regret: number }) {
  let best = { packs: 0, plates: 0, cost: Infinity };
  for (let packs = 0; packs * feeds < pmf.length + feeds; packs++) {
    const cost = costOf(pmf, packs * feeds, 1, regret);
    if (cost < best.cost - 1e-9) best = { packs, plates: packs * feeds, cost };
  }
  return { ...best, enough: chanceOfEnough(pmf, best.plates) };
}
export const chanceOfEnough = (pmf: number[], plates: number) => Math.min(1, pmf.slice(0, plates + 1).reduce((a, b) => a + b, 0));

// Everything the screen needs from two counts and a memory of past events
export const PAST = (e: { yes: number; maybe: number; came: number }) => ({ groups: [{ n: e.yes, p: goingRate(e.yes) }, { n: e.maybe, p: RATES.maybe }], came: e.came });
export function quickForecast(yes: number, maybe: number, walkIns: number, past: { yes: number; maybe: number; came: number }[]) {
  const club = learn(past.map(PAST));
  return { club, ...turnout([{ n: yes, p: goingRate(yes) }, { n: maybe, p: RATES.maybe }], club, walkIns) };
}
