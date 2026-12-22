// Features that go out a little at a time. Each one says who gets it, what would make us stop, and when the flag gets deleted.
export const FLAGS = {
  slider_hint: {
    what: 'Suggests a new slider setting when your last few orders all felt too big, or all too small',
    stopIf: 'groups who take the hint run short more often than groups who don’t',
    removeBy: '2027-04-30', // a flag that outlives its release is just clutter
  },
} as const;
export type Flag = keyof typeof FLAGS;
export type Rollout = Partial<Record<Flag, number>>; // percent of groups, 0 to 100
export function readRollout(text = ''): Rollout { // "slider_hint=25"
  const out: Rollout = {};
  for (const part of text.split(',').map(s => s.trim()).filter(Boolean)) {
    const [name, pct] = part.split('='), n = Number(pct);
    if (!(name in FLAGS) || !Number.isFinite(n) || n < 0 || n > 100) throw new Error(`ROLLOUT doesn’t understand "${part}". Try slider_hint=25`);
    out[name as Flag] = n;
  }
  return out;
}
// The same group always lands in the same place, so raising 10% to 25% only adds groups. Nobody loses a feature they had.
export function bucket(flag: Flag, group: string) { let h = 2166136261; for (const c of flag + group) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) % 100; }
export const isOn = (flag: Flag, group: { id: string; early: boolean }, rollout: Rollout) => group.early || bucket(flag, group.id) < (rollout[flag] ?? 0);

export type Felt = 'too little' | 'about right' | 'too much';
// Two in a row that agree is a pattern. One is just a night.
// `used` is where the slider was for the latest of those orders. If you've already moved it, we stay quiet. Otherwise the hint
// would keep pushing, 3 then 2 then 1, until someone goes hungry.
export function sliderHint(felt: (Felt | null)[], regret: number, used = regret): { to: number; why: Felt } | null {
  const last = felt.filter(Boolean).slice(-2) as Felt[]; if (last.length < 2 || last[0] !== last[1] || last[0] === 'about right') return null;
  if (last[0] === 'too much' ? regret < used : regret > used) return null;
  const to = last[0] === 'too much' ? Math.max(1, Math.round(regret * 0.6)) : Math.min(20, Math.ceil(regret * 1.6)); return to === regret ? null : { to, why: last[0] };
}
