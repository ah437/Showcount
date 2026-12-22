import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { chanceOfEnough, type Turnout } from '../shared/model.ts';
export const pct = (x: number) => (x > .995 ? 'over 99%' : x < .005 ? 'under 1%' : Math.round(x * 100) + '%');
export const money = (cents: number) => (cents < 0 ? '-' : '') + '$' + (Math.abs(cents) / 100).toFixed(cents % 100 ? 2 : 0);
export const when = (t: number) => new Date(t).toLocaleString('en-CA', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
export const many = (n: number, one: string, more = one + 's') => `${n} ${n === 1 ? one : more}`;

export const Loader = ({ text = 'Setting the table…' }) => <div className="wrap loader" role="status"><i className="spin" aria-hidden />{text}</div>;
export const Problem = ({ text, retry }: { text?: string | null; retry?: () => void }) => text ? <div className="problem" role="alert"><p>{text}</p>{retry && <button className="plain" onClick={retry}>Try again</button>}</div> : null;

// Loads something, keeps the old version on screen while it reloads, and turns failures into a message with a retry
export function useLoad<T>(fn: () => Promise<T>) {
  const [data, set] = useState<T>(), [error, fail] = useState<string | null>(null), latest = useRef(fn); latest.current = fn;
  const load = useCallback(() => { fail(null); latest.current().then(set, e => fail(e.message)); }, []); useEffect(load, [load]);
  return { data, set, error, load };
}
export function useAct() { // one action at a time, with its error next to the button
  const [busy, setBusy] = useState(false), [error, setError] = useState<string | null>(null);
  const act = async (fn: () => Promise<unknown>) => { if (busy) return; setBusy(true); setError(null); try { await fn(); } catch (e) { setError((e as Error).message || 'That didn’t go through. Try again.'); } finally { setBusy(false); } };
  return { busy, error, act };
}

const Slice = () => <g transform="translate(-18 -21) scale(1.45)"><path d="M27 30q13-9 26 0L40 60z" fill="#f4b942" /><path d="M25 31q15-11 30 0l-2.600 4.500q-12.400-8.500-24.800 0z" fill="#c9792b" /><circle cx="37" cy="40" r="3.600" fill="#d9402b" /><circle cx="44" cy="39.500" r="3" fill="#d9402b" /><circle cx="40.500" cy="48.500" r="3" fill="#d9402b" /></g>;
const Bun = () => <g transform="translate(-14 -16.5) scale(1.35)"><rect x="24" y="43" width="32" height="7" rx="3.500" fill="#5da04a" /><path d="M24 42q1-15 16-15t16 15z" fill="#e0a04a" /><rect x="25" y="50" width="30" height="7" rx="3.500" fill="#c9792b" /></g>;
// One plate for each person: full if there's food for them, an empty outline if you don't need to order it
export function Plates({ order, yes, food = 'pizza', done }: { order: number; yes: number; food?: string; done?: boolean }) {
  const n = Math.min(150, Math.max(order, yes)), Food = /pizza/i.test(food) ? Slice : Bun;
  return <figure className="plates"><div role="img" aria-label={`Food for ${order}. ${yes} said yes.`} className={n > 80 ? 'small' : n < 25 ? 'large' : ''}>{Array.from({ length: n }, (_, i) => <svg key={i} viewBox="0 0 80 80" className={i < order ? 'on' : ''} style={{ transitionDelay: `${Math.abs(i - order) * 12}ms` }}><circle className="ring" cx="40" cy="40" r="35" /><g className="plate"><circle cx="40" cy="40" r="38" fill="#a9baf5" /><circle cx="40" cy="40" r="34" fill="#fff" /><circle cx="40" cy="40" r="24" fill="#f1f4ff" stroke="#d3dcfb" strokeWidth="1.500" /><Food /></g></svg>)}</div>
    <figcaption>{yes > order ? <><b>{many(yes - order, 'plate')}</b> {done ? 'fewer than the people who said yes' : 'you’d have bought for people who probably won’t come'}</> : yes ? 'That covers everyone who said yes, with room for walk-ins' : 'Your plates show up here'}</figcaption></figure>;
}

export function Odds({ f, plates, yes }: { f: Turnout; plates: number; yes: number }) {
  const last = Math.max(yes, plates + 2, f.pmf.findLastIndex(p => p > .001)), top = Math.max(...f.pmf), [at, point] = useState<number | null>(null), tick = Math.max(5, Math.ceil(last / 8 / 5) * 5);
  const here = at === null ? `Most likely ${f.low} to ${f.high} people.` : `Exactly ${at}: ${pct(f.pmf[at] ?? 0)}. ${at} or more: ${pct(1 - chanceOfEnough(f.pmf, at - 1))}.`;
  return <div className="odds"><div className="key"><span><i style={{ background: 'var(--blue)' }} />Everyone eats</span><span><i style={{ background: 'var(--red)' }} />Someone goes without</span></div>
    <div className="chart" role="img" aria-label={`Chance of each turnout. Most likely ${f.low} to ${f.high} people. ${pct(1 - chanceOfEnough(f.pmf, plates))} chance that food for ${plates} isn’t enough.`} onPointerLeave={() => point(null)}>{Array.from({ length: last + 1 }, (_, i) => <div key={i} className={i > plates ? 'short' : ''} onPointerEnter={() => point(i)}><b style={{ height: `${100 * (f.pmf[i] ?? 0) / top}%` }} /></div>)}</div>
    <div className="axis" aria-hidden>{Array.from({ length: Math.floor(last / tick) + 1 }, (_, i) => <span key={i} style={{ left: `${100 * (i * tick + .5) / (last + 1)}%` }}>{i * tick}</span>)}</div><p className="soft">{here}</p></div>;
}
export function Regret({ value, set, done }: { value: number; set: (n: number) => void; done?: () => void }) {
  const id = useId();
  return <div className="regret"><label htmlFor={id}>How bad is running out?</label><input id={id} type="range" min={1} max={20} value={value} aria-valuetext={`One person going without is as bad as wasting ${many(value, 'plate')}`} onChange={e => set(+e.target.value)} onPointerUp={done} onKeyUp={done} onBlur={done} /><div className="ends" aria-hidden><span>Not a big deal</span><span>A disaster</span></div>
    <p>One person going without is as bad as wasting <b>{many(value, 'plate')}</b>.</p></div>;
}
export function Copy({ text, children = 'Copy' }: { text: string; children?: ReactNode }) {
  const [said, say] = useState(''); useEffect(() => { if (said) { const t = setTimeout(() => say(''), 2500); return () => clearTimeout(t); } }, [said]);
  return <button type="button" className="plain" onClick={() => navigator.clipboard.writeText(text).then(() => say('Copied'), () => say('Select the text to copy it'))}><span aria-live="polite">{said || children}</span></button>;
}
export function Save({ name, text, type = 'text/calendar', children }: { name: string; text: string; type?: string; children: ReactNode }) { // a file made on this page
  if (self !== top) return type === 'text/calendar' ? null : <Copy text={text}>Copy it instead</Copy>; // previews inside other sites block downloads
  return <button type="button" className="plain" onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }}>{children}</button>;
}
